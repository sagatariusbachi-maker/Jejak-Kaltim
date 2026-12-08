// Port vanilla JS dari komponen GridDistortion (React Bits, varian JS-CSS). WebGL2 murni, tanpa dependensi.
const GD_VERTEX=`#version 300 es
in vec2 aPosition;
out vec2 vUv;
void main(){vUv=aPosition*0.5+0.5;gl_Position=vec4(aPosition,0.0,1.0);}`;
const GD_FRAGMENT=`#version 300 es
precision highp float;
uniform sampler2D uImage;
uniform sampler2D uField;
uniform vec2 uGrid;
uniform vec2 uCover;
uniform float uSoftness;
uniform float uChroma;
uniform float uReveal;
in vec2 vUv;
out vec4 outColor;
vec2 fieldAt(ivec2 cell){return texelFetch(uField,clamp(cell,ivec2(0),ivec2(uGrid)-1),0).rg;}
vec3 sampleImage(vec2 uv){return texture(uImage,(uv-0.5)*uCover+0.5).rgb;}
void main(){
  vec2 uv=vec2(vUv.x,1.0-vUv.y);
  vec2 g=uv*uGrid;
  vec2 blocky=fieldAt(ivec2(floor(g)));
  vec2 p=g-0.5;
  ivec2 base=ivec2(floor(p));
  vec2 f=fract(p);
  f=f*f*(3.0-2.0*f);
  vec2 soft=mix(mix(fieldAt(base),fieldAt(base+ivec2(1,0)),f.x),mix(fieldAt(base+ivec2(0,1)),fieldAt(base+ivec2(1,1)),f.x),f.y);
  vec2 shift=mix(blocky,soft,uSoftness);
  float spread=uChroma*0.35;
  vec3 color=vec3(sampleImage(uv-shift*(1.0+spread)).r,sampleImage(uv-shift).g,sampleImage(uv-shift*(1.0-spread)).b);
  outColor=vec4(color*uReveal,uReveal);
}`;
function GridDistortion(root,o){
const MODES=['drag','push','swirl'],GAIN=18,LIFE=1.6,clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const hash=(x,y,z)=>{let h=Math.imul(x,0x27d4eb2d)^Math.imul(y,0x165667b1)^Math.imul(z,0x2c1b3c6d);h=Math.imul(h^(h>>>15),0x85ebca6b);h=Math.imul(h^(h>>>13),0xc2b2ae35);return((h^(h>>>16))>>>0)/2147483648-1};
const S={grid:clamp(Math.round(o.grid??15),2,120),radius:clamp(o.radius??.18,.01,1),strength:Math.max(0,o.strength??.15),relaxation:clamp(o.relaxation??.96,0,.995),mode:MODES.includes(o.mode)?o.mode:'drag',softness:clamp(o.softness??0,0,1),chroma:clamp(o.chroma??0,0,2),idle:clamp(o.idle??.3,0,1),clickRipple:o.clickRipple!==false,intro:o.intro!==false};
const canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');root.appendChild(canvas);
const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false});
if(!gl)return{destroy(){canvas.remove()}};
const compile=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(gl.getShaderParameter(s,gl.COMPILE_STATUS))return s;gl.deleteShader(s);return null};
const vs=compile(gl.VERTEX_SHADER,GD_VERTEX),fs=compile(gl.FRAGMENT_SHADER,GD_FRAGMENT),program=gl.createProgram();
if(!vs||!fs)return{destroy(){canvas.remove()}};
gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
if(!gl.getProgramParameter(program,gl.LINK_STATUS))return{destroy(){canvas.remove()}};
gl.useProgram(program);
const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
const pos=gl.getAttribLocation(program,'aPosition');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
const U={};for(const n of['uImage','uField','uGrid','uCover','uSoftness','uChroma','uReveal'])U[n]=gl.getUniformLocation(program,n);
gl.uniform1i(U.uImage,0);gl.uniform1i(U.uField,1);
const imgTex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,imgTex);
gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,0]));
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.MIRRORED_REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.MIRRORED_REPEAT);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
const fieldTex=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,fieldTex);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const ptr={x:0,y:0,px:0,py:0,inside:false};
const st={width:1,height:1,cols:0,rows:0,sim:new Float32Array(0),out:new Float32Array(0),ripples:[],time:0,reveal:0,loaded:false,aspect:1,req:0,lastMove:-10,phantom:1};
let raf=0,last=0,visible=true,alive=true;
const layout=()=>{const cols=S.grid,rows=Math.max(1,Math.round(cols*st.height/st.width));if(cols===st.cols&&rows===st.rows)return;st.cols=cols;st.rows=rows;st.sim=new Float32Array(cols*rows*2);st.out=new Float32Array(cols*rows*2);gl.activeTexture(gl.TEXTURE1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RG32F,cols,rows,0,gl.RG,gl.FLOAT,st.out)};
const scramble=()=>{const{sim,cols,rows,width,height}=st,reach=Math.min(width,height)*.12;for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const i=(r*cols+c)*2;sim[i]=hash(c+1,r+1,11)*reach/width;sim[i+1]=hash(c+1,r+1,23)*reach/height}};
const brush=(x,y,dx,dy,w)=>{const{sim,cols,rows,width,height}=st,reach=Math.max(1,S.radius*width),cw=width/cols,ch=height/rows,speed=Math.hypot(dx,dy),limit=(.25+S.strength)*.4*width;
const c0=Math.max(0,Math.floor((x-reach)/cw)),c1=Math.min(cols-1,Math.floor((x+reach)/cw)),r0=Math.max(0,Math.floor((y-reach)/ch)),r1=Math.min(rows-1,Math.floor((y+reach)/ch));
for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){const ox=(c+.5)*cw-x,oy=(r+.5)*ch-y,d=Math.hypot(ox,oy);if(d>=reach)continue;const t=1-(d/reach)**2,k=S.strength*GAIN*w*t*t;let vx=dx,vy=dy;
if(S.mode!=='drag'){const nx=d>0?ox/d:0,ny=d>0?oy/d:0;vx=S.mode==='push'?nx*speed:-ny*speed;vy=S.mode==='push'?ny*speed:nx*speed}
const i=(r*cols+c)*2,px=sim[i]*width+vx*k,py=sim[i+1]*height+vy*k,len=Math.hypot(px,py),sc=len>0?limit*Math.tanh(len/limit)/len:0;sim[i]=px*sc/width;sim[i+1]=py*sc/height}};
const wander=t=>[st.width*(.5+.34*Math.sin(t*.43)+.08*Math.sin(t*1.21+1.7)),st.height*(.5+.3*Math.sin(t*.61+.9)+.08*Math.cos(t*1.03+.4))];
const simulate=dt=>{const{sim}=st,decay=Math.pow(S.relaxation,dt*60);let peak=0;
for(let i=0;i<sim.length;i++){sim[i]*=decay;if(Math.abs(sim[i])<1e-5)sim[i]=0;else peak=Math.max(peak,Math.abs(sim[i]))}
if(S.strength<=0)return peak;
const dx=ptr.x-ptr.px,dy=ptr.y-ptr.py;ptr.px=ptr.x;ptr.py=ptr.y;
if(ptr.inside&&(dx||dy)){st.lastMove=st.time;brush(ptr.x,ptr.y,dx,dy,1);peak=Math.max(peak,1e-3)}
const drift=reduce?0:S.idle,resting=st.time-st.lastMove>2.5;st.phantom=clamp(st.phantom+(resting?dt:-dt*3),0,1);
if(drift>0&&st.phantom>0){const[x,y]=wander(st.time),[px,py]=wander(st.time-dt);brush(x,y,x-px,y-py,drift*.6*st.phantom*st.phantom)}
return peak};
const compose=()=>{const{sim,out,cols,rows,width,height,time}=st;out.set(sim);
if(st.ripples.length){const cw=width/cols,ch=height/rows,span=Math.hypot(width,height),band=Math.max(cw,ch)*1.2+span*.03,amount=width*(.03+S.strength*.3);
st.ripples=st.ripples.filter(r=>time-r.start<LIFE);
for(const rp of st.ripples){const age=(time-rp.start)/LIFE,front=age*span*.75,fade=(1-age)**2;
for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const ox=(c+.5)*cw-rp.x,oy=(r+.5)*ch-rp.y,d=Math.hypot(ox,oy),wave=Math.exp(-(((d-front)/band)**2))*fade;if(wave<.002||d===0)continue;const i=(r*cols+c)*2;out[i]+=ox/d*(wave*amount/width);out[i+1]+=oy/d*(wave*amount/height)}}}};
const render=()=>{const{width,height}=st,asp=width/height,cover=asp>st.aspect?[1,st.aspect/asp]:[asp/st.aspect,1];
gl.viewport(0,0,canvas.width,canvas.height);gl.activeTexture(gl.TEXTURE1);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,st.cols,st.rows,gl.RG,gl.FLOAT,st.out);
gl.uniform2f(U.uGrid,st.cols,st.rows);gl.uniform2f(U.uCover,cover[0],cover[1]);gl.uniform1f(U.uSoftness,S.softness);gl.uniform1f(U.uChroma,S.chroma);gl.uniform1f(U.uReveal,st.reveal);
gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,3)};
const frame=now=>{raf=0;if(!alive||!visible)return;const dt=last?Math.min(.05,(now-last)/1000):1/60;last=now;st.time+=dt;layout();
if(st.loaded)st.reveal=reduce?1:Math.min(1,st.reveal+dt/.6);
const peak=simulate(dt);compose();render();
if(peak>0||st.ripples.length>0||(S.idle>0&&!reduce)||st.reveal<1)raf=requestAnimationFrame(frame);else last=0};
const wake=()=>{if(raf||!alive||!visible)return;raf=requestAnimationFrame(frame)};
const load=src=>{const req=++st.req;if(!src)return;const img=new Image();img.crossOrigin='anonymous';img.decoding='async';
img.onload=()=>{if(!alive||req!==st.req)return;gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,imgTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
st.aspect=img.naturalWidth/Math.max(1,img.naturalHeight);layout();if(S.intro&&!reduce)scramble();st.loaded=true;wake()};
img.src=src};
const onMove=e=>{const r=root.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,inside=x>=0&&y>=0&&x<=r.width&&y<=r.height;if(inside&&!ptr.inside){ptr.px=x;ptr.py=y}ptr.x=x;ptr.y=y;ptr.inside=inside;if(inside)wake()};
const onDown=e=>{if(!S.clickRipple||reduce)return;const r=root.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;if(x<0||y<0||x>r.width||y>r.height)return;st.ripples.push({x,y,start:st.time});if(st.ripples.length>4)st.ripples.shift();wake()};
const resize=()=>{const dpr=Math.min(devicePixelRatio||1,2);st.width=Math.max(1,root.clientWidth);st.height=Math.max(1,root.clientHeight);canvas.width=Math.round(st.width*dpr);canvas.height=Math.round(st.height*dpr);layout();compose();render();wake()};
const ro=new ResizeObserver(resize);ro.observe(root);
const io=new IntersectionObserver(es=>{visible=es.some(e=>e.isIntersecting);if(visible){last=0;wake()}});io.observe(root);
addEventListener('pointermove',onMove,{passive:true});addEventListener('pointerdown',onDown,{passive:true});
resize();load(o.imageSrc);
return{destroy(){alive=false;cancelAnimationFrame(raf);ro.disconnect();io.disconnect();removeEventListener('pointermove',onMove);removeEventListener('pointerdown',onDown);gl.deleteTexture(imgTex);gl.deleteTexture(fieldTex);gl.deleteBuffer(buffer);gl.deleteProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);canvas.remove()}}}
