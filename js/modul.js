// ===== v3: hitung modul utama, modul tambahan oleh guru, sertifikat =====
const NW=()=>M.length===7?'Tujuh':M.length,dc=()=>done.filter(x=>x<=7).length;
const okFoto=u=>/^(https:\/\/|data:image\/(png|jpe?g|webp|gif);base64,)/i.test(u||'');
const imgData=f=>new Promise((ok,no)=>{const fr=new FileReader();fr.onerror=()=>no();fr.onload=()=>{const im=new Image();im.onerror=()=>no();im.onload=()=>{const k=Math.min(1,900/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',.78))};im.src=fr.result};fr.readAsDataURL(f)});

const Mod={custom:[],
io:{async list(){const{data,error}=await Cloud.sb.from('modul_kustom').select('*').order('created_at');return error?null:data},
 async save(r){const o={judul:r.judul,tujuan:r.tujuan,segmen:r.segmen,rangkuman:r.rangkuman,foto:r.foto||null};
  if(r.id){const{error}=await Cloud.sb.from('modul_kustom').update(o).eq('id',r.id);return error?error.message:null}
  const{error}=await Cloud.sb.from('modul_kustom').insert({...o,created_by:Cloud.user.id});return error?error.message:null},
 async del(id){const{error}=await Cloud.sb.from('modul_kustom').delete().eq('id',id);return error?error.message:null}},
apply(rows){M.length=7;MEDIA.modul.length=7;this.custom=rows;
 rows.forEach(r=>{const seg=(r.segmen||[]).filter(x=>x&&x.t).map(x=>[esc(x.h||'Materi'),String(x.t).split(/\n+/).filter(Boolean).map(esc).join('</p><p>')]),ok=okFoto(r.foto);
  M.push({t:esc(r.judul),g:esc(r.tujuan||'memahami materi pada modul ini.'),img:'',s:seg,r:esc(r.rangkuman||'Pelajari kembali isi modul ini sebagai bekal.'),c:1,id:r.id,by:r.created_by});
  MEDIA.modul.push({foto:ok?esc(r.foto):undefined,ket:esc(r.judul),nofoto:!ok})})},
nav(){const d=document.querySelector('.ddm');if(d)d.innerHTML=M.map((m,i)=>`<a href="#modul-${i+1}">${i+1}. ${m.t}</a>`).join('')},
async reload(){const rows=await this.io.list();if(!rows)return false;this.apply(rows);this.nav();return true},
async boot(){const had=this.custom.length;if(!await this.reload())return;if((this.custom.length||had)&&scrollY<120&&/^#(materi|progres|dashboard|guru|beranda|modul-\d+)?$/.test(location.hash))render()}};

const Kelola={flash:'',
html:()=>`<section class="kl" id="kl"><h3>Kelola Modul</h3><p class="cap">Modul tambahan tampil setelah tujuh modul utama dan dapat dibaca semua siswa. Modul tambahan tidak memengaruhi syarat sertifikat.</p><div id="kml"></div><form class="af" id="kf" novalidate><h3 id="kft" style="margin-top:1.6rem">Tambah Modul Baru</h3><input type="hidden" name="id"><label>Judul modul<input name="judul" maxlength="100" required></label><label>Tujuan pembelajaran<textarea name="tujuan" rows="2" maxlength="300" placeholder="Siswa mampu ..."></textarea></label><div id="sgs"></div><p><button class="btn ghost" id="addseg" type="button">+ Tambah segmen</button></p><label>Rangkuman<textarea name="ring" rows="2" maxlength="400"></textarea></label><label>Foto modul (opsional)<input name="file" type="file" accept="image/png,image/jpeg,image/webp"></label><label>atau tautan foto<input name="foto" type="url" placeholder="https://..."></label><p class="hint">Foto diperkecil otomatis. Gunakan foto yang hak pakainya jelas dan catat sumbernya di halaman Kredit Gambar.</p><p><button class="btn" type="submit">Simpan modul</button> <button class="btn ghost" id="kcancel" type="button" hidden>Batal ubah</button></p><p class="amsg" role="status"></p></form></section>`,
seg:(i,h,t)=>`<fieldset class="sg"><legend>Segmen ${i}</legend><label>Judul segmen<input name="sh" maxlength="100" value="${esc(h)}"></label><label>Isi (tekan Enter dua kali untuk paragraf baru)<textarea name="st" rows="4" maxlength="2000">${esc(t)}</textarea></label><button class="del rm" type="button">Hapus segmen</button></fieldset>`,
bind(r){const f=r.querySelector('#kf');if(!f)return;const sg=r.querySelector('#sgs'),msg=f.querySelector('.amsg'),say=(t,e)=>{msg.textContent=t;msg.classList.toggle('err',!!e)},
 renum=()=>[...sg.children].forEach((x,i)=>x.querySelector('legend').textContent='Segmen '+(i+1)),
 addSeg=(h='',t='')=>{sg.insertAdjacentHTML('beforeend',this.seg(sg.children.length+1,h,t))},
 toK=()=>{const t=r.querySelector('#kl');if(lenis)lenis.scrollTo(t,{offset:-90});else t.scrollIntoView({behavior:'smooth'})};
 sg.addEventListener('click',e=>{const b=e.target.closest('.rm');if(!b)return;if(sg.children.length<2)return say('Minimal satu segmen.',1);b.closest('fieldset').remove();renum()});
 r.querySelector('#addseg').onclick=()=>{if(sg.children.length>=12)return say('Maksimal 12 segmen.',1);addSeg()};
 const go=r.querySelector('#gotok');if(go)go.onclick=toK;
 const reset=()=>{f.reset();f.elements.id.value='';sg.innerHTML='';addSeg();r.querySelector('#kft').textContent='Tambah Modul Baru';r.querySelector('#kcancel').hidden=true};
 reset();r.querySelector('#kcancel').onclick=()=>{reset();say('')};
 const list=r.querySelector('#kml'),mine=Mod.custom.filter(x=>x.created_by===Cloud.user?.id),no=x=>8+Mod.custom.indexOf(x);
 list.innerHTML=mine.length?mine.map(x=>`<div class="mrow"><b>Modul ${no(x)}: ${esc(x.judul)}</b><div class="bt"><a href="#modul-${no(x)}">Lihat</a><button type="button" data-e="${esc(x.id)}">Ubah</button><button type="button" data-d="${esc(x.id)}">Hapus</button></div></div>`).join(''):'<p class="cap">Belum ada modul tambahan buatan Anda.</p>';
 list.onclick=async e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.e){const x=Mod.custom.find(y=>y.id===b.dataset.e);if(!x)return;reset();const el=f.elements,dat=/^data:/.test(x.foto||'');el.id.value=x.id;el.judul.value=x.judul;el.tujuan.value=x.tujuan||'';el.ring.value=x.rangkuman||'';el.foto.value=x.foto&&!dat?x.foto:'';sg.innerHTML='';(x.segmen||[]).forEach(z=>addSeg(z.h,z.t));if(!sg.children.length)addSeg();renum();r.querySelector('#kft').textContent='Ubah Modul';r.querySelector('#kcancel').hidden=false;say(dat?'Foto lama dipertahankan kecuali Anda memilih foto baru.':'');f.scrollIntoView({behavior:'smooth',block:'start'});return}
  if(b.dataset.d){if(!b.dataset.arm){b.dataset.arm=1;b.textContent='Klik lagi untuk hapus';setTimeout(()=>{if(b.isConnected){b.textContent='Hapus';delete b.dataset.arm}},4000);return}
   const er=await Mod.io.del(b.dataset.d);if(er)return say('Gagal menghapus: '+er,1);Kelola.flash='Modul dihapus.';await Mod.reload();render()}};
 f.onsubmit=async e=>{e.preventDefault();if(Cloud.prof?.role!=='guru')return say('Hanya akun guru yang dapat mengelola modul.',1);
  const el=f.elements,judul=el.judul.value.trim();if(judul.length<3)return say('Judul modul minimal 3 karakter.',1);
  const segmen=[...sg.children].map(x=>({h:x.querySelector('[name=sh]').value.trim(),t:x.querySelector('[name=st]').value.trim()})).filter(x=>x.t);
  if(!segmen.length)return say('Isi minimal satu segmen materi.',1);
  const id=el.id.value,old=id?Mod.custom.find(y=>y.id===id):null,url=el.foto.value.trim(),file=el.file.files[0];let foto=old?.foto||'';
  try{if(file){if(file.size>8e6)return say('Berkas foto terlalu besar (maksimal 8 MB).',1);say('Memperkecil foto...');foto=await imgData(file)}else if(url){if(!/^https:\/\//i.test(url))return say('Tautan foto harus diawali https://',1);foto=url}}catch(_){return say('Foto tidak dapat dibaca.',1)}
  say('Menyimpan...');const er=await Mod.io.save({id,judul,tujuan:el.tujuan.value.trim(),segmen,rangkuman:el.ring.value.trim(),foto});
  if(er)return say('Gagal menyimpan: '+er,1);Kelola.flash=id?'Modul diperbarui.':'Modul ditambahkan. Siswa dapat langsung membacanya.';await Mod.reload();render()};
 if(Kelola.flash){say(Kelola.flash);Kelola.flash='';setTimeout(toK,60)}}};

// ===== Sertifikat: desain bingkai klasik (emas dan cokelat) =====
function certSVG(name,score,tgl){
 const n=esc(name),fs=name.length<=18?78:name.length<=26?62:name.length<=34?50:40;
 let rays='';for(let i=0;i<90;i++){const a=i*Math.PI/45;rays+=`<line x1="550" y1="390" x2="${(550+1200*Math.cos(a)).toFixed(1)}" y2="${(390+1200*Math.sin(a)).toFixed(1)}"/>`}
 let sc='';for(let i=0;i<28;i++){const a=i*Math.PI/14;sc+=`<circle cx="${(550+57*Math.cos(a)).toFixed(1)}" cy="${(575+57*Math.sin(a)).toFixed(1)}" r="9"/>`}
 const F='font-family="Cormorant Garamond,Georgia,serif"',S='font-family="Great Vibes,Brush Script MT,cursive"';
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1100 778" preserveAspectRatio="xMidYMid meet">
<defs>
<linearGradient id="jkg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a6416"/><stop offset=".25" stop-color="#f3dd8f"/><stop offset=".5" stop-color="#b8892a"/><stop offset=".75" stop-color="#f6e7ac"/><stop offset="1" stop-color="#8d6a1b"/></linearGradient>
<linearGradient id="jkt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1d98a"/><stop offset=".55" stop-color="#b8892a"/><stop offset="1" stop-color="#8a6416"/></linearGradient>
<radialGradient id="jkbg" cx=".5" cy=".5" r=".75"><stop offset="0" stop-color="#fffdf6"/><stop offset="1" stop-color="#efe4c9"/></radialGradient>
<pattern id="jklat" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="12" fill="#3c2e1c"/><path d="M0 0H12M0 0V12" stroke="#6b5538" stroke-width="2"/></pattern>
<clipPath id="jkclip"><rect x="44" y="44" width="1012" height="690"/></clipPath>
<g id="jkcn"><path d="M10 10H150C128 12 108 20 94 34C82 46 76 60 76 76C60 74 46 80 40 94C34 108 38 124 46 134C34 130 20 140 10 150Z" fill="url(#jkg)" stroke="#5e430c" stroke-width="1.6" stroke-linejoin="round"/><path d="M30 30H108C96 34 84 42 76 54C64 52 52 58 46 70C40 82 42 96 50 108C40 104 34 96 30 86Z" fill="#4a3a26" opacity=".3"/><circle cx="52" cy="52" r="20" fill="#4a3a26" stroke="url(#jkg)" stroke-width="4"/><circle cx="52" cy="52" r="8" fill="url(#jkg)"/><g fill="none" stroke="#5e430c" stroke-width="1.8" stroke-linecap="round"><path d="M96 34c-6 8-6 16 2 20 6 3 12 0 12-6"/><path d="M34 96c8-6 16-6 20 2 3 6 0 12-6 12"/></g></g>
<g id="jkcr"><path d="M430 12C470 12 490 30 510 42C526 50 540 52 550 66C560 52 574 50 590 42C610 30 630 12 670 12Z" fill="url(#jkg)" stroke="#5e430c" stroke-width="1.6" stroke-linejoin="round"/><circle cx="550" cy="34" r="12" fill="#4a3a26" stroke="url(#jkg)" stroke-width="3"/><path d="M468 20c20 2 34 12 44 22M632 20c-20 2-34 12-44 22" stroke="#5e430c" fill="none" stroke-width="1.6" stroke-linecap="round"/></g>
</defs>
<rect width="1100" height="778" fill="#f4ecd8"/>
<rect x="12" y="12" width="1076" height="754" fill="#4a3a26" stroke="url(#jkg)" stroke-width="3"/>
<rect x="22" y="22" width="1056" height="734" fill="none" stroke="url(#jkg)" stroke-width="2"/>
<rect x="28" y="28" width="1044" height="722" fill="url(#jklat)"/>
<rect x="44" y="44" width="1012" height="690" fill="url(#jkbg)" stroke="url(#jkg)" stroke-width="3.5"/>
<g clip-path="url(#jkclip)" stroke="#cfc19f" stroke-width="1" opacity=".5">${rays}</g>
<rect x="53" y="53" width="994" height="672" fill="none" stroke="#b08d3a" stroke-width=".9"/>
<use href="#jkcn"/><use href="#jkcn" transform="translate(1100 0) scale(-1 1)"/><use href="#jkcn" transform="translate(0 778) scale(1 -1)"/><use href="#jkcn" transform="translate(1100 778) scale(-1 -1)"/>
<use href="#jkcr"/><use href="#jkcr" transform="translate(0 778) scale(1 -1)"/>
<g fill="url(#jkg)" stroke="#5e430c" stroke-width="1.2"><path d="M10 389l22-30 12 30-12 30z"/><path d="M1090 389l-22-30-12 30 12 30z"/></g>
<text x="550" y="172" text-anchor="middle" ${F} font-weight="700" fill="url(#jkt)" stroke="#6e4f10" stroke-width="1.2" paint-order="stroke" letter-spacing="3"><tspan font-size="112">S</tspan><tspan font-size="80">ERTIFIKAT</tspan></text>
<text x="550" y="218" text-anchor="middle" ${F} font-weight="600" font-size="25" letter-spacing="7" fill="#3b2f22">PENYELESAIAN PEMBELAJARAN</text>
<g stroke="#8a6416" fill="#8a6416"><path d="M330 246H520M580 246H770" stroke-width="1.4"/><path d="M550 238l8 8-8 8-8-8z"/><circle cx="526" cy="246" r="2.6"/><circle cx="574" cy="246" r="2.6"/></g>
<text x="550" y="290" text-anchor="middle" ${F} font-weight="600" font-size="19" letter-spacing="4" fill="#3b2f22">SERTIFIKAT INI DIBERIKAN DENGAN BANGGA KEPADA</text>
<text x="550" y="378" text-anchor="middle" ${S} font-size="${fs}" fill="#8e1f2f">${n}</text>
<path d="M240 398H860" stroke="#8a6416" stroke-width="1.2"/>
<g ${F} font-size="21" font-weight="600" fill="#3a2f22" text-anchor="middle"><text x="550" y="440">telah menyelesaikan seluruh tujuh modul pembelajaran Budaya dan Kearifan Lokal</text><text x="550" y="468">Kalimantan Timur pada media pembelajaran JEJAK KALTIM</text><text x="550" y="496">dengan nilai latihan ${score} dari 100.</text></g>
<path d="M522 590L492 692L516 684L528 708L552 600Z" fill="#b8892a" stroke="#5e430c" stroke-width="1.3" stroke-linejoin="round"/><path d="M578 590L608 692L584 684L572 708L548 600Z" fill="#d6aa43" stroke="#5e430c" stroke-width="1.3" stroke-linejoin="round"/>
<g fill="url(#jkg)" stroke="#5e430c" stroke-width="1.2">${sc}</g>
<circle cx="550" cy="575" r="57" fill="url(#jkg)" stroke="#5e430c" stroke-width="1.5"/><circle cx="550" cy="575" r="46" fill="none" stroke="#5e430c" stroke-width="2"/><circle cx="550" cy="575" r="40" fill="#b8892a" stroke="#f6e7ac" stroke-width="1.5"/>
<text x="550" y="590" text-anchor="middle" ${F} font-weight="700" font-size="42" fill="#4a3310">JK</text>
<g ${S} font-size="28" fill="#b0382f"><text x="140" y="608">Tanggal</text><text x="720" y="608">Tanda tangan</text></g>
<path d="M130 618H400M700 618H970" stroke="#8a6416" stroke-width="1.2"/>
<g ${F} font-size="18" font-weight="600" fill="#3a2f22" text-anchor="middle"><text x="265" y="644">${esc(tgl)}</text><text x="835" y="644">Pengelola JEJAK KALTIM</text></g>
</svg>`}
