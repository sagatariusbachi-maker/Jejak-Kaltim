// Penyimpanan: hanya untuk kenyamanan per-perangkat. Akun, nilai bersama, dan dashboard guru memerlukan backend (lihat halaman Tentang).
const ld=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch(e){return d}};
const sv=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let done=ld('jk-done',[]),best=ld('jk-best',null),qs={};
const app=document.getElementById('app'),RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
let lenis,GD;
const COARSE=matchMedia('(pointer:coarse)').matches;
if(!RM&&!COARSE&&window.Lenis&&window.gsap){lenis=new Lenis();lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0)}
if(window.gsap)gsap.registerPlugin(ScrollTrigger);

const tbl=r=>`<div class="wrap"><table><thead><tr>${r[0].map(c=>`<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${r.slice(1).map(x=>`<tr>${x.map((c,i)=>i?`<td>${c}</td>`:`<th scope="row">${c}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const cards=()=>M.map((m,i)=>`<a class="card rv" href="#modul-${i+1}"><span class="num" aria-hidden="true">0${i+1}</span><span class="eyebrow">Modul ${i+1}${m.c?' · Tambahan':''}</span><b>${m.t}</b>${done.includes(i+1)?'<span class="ok">Selesai</span>':'<span>Mulai membaca</span>'}</a>`).join('');

const V={
beranda:()=>`<section class="hero"><div class="gd" aria-hidden="true"></div><div class="hcard"><p class="chip hr">${IC.leaf}<span>Menelusuri Kutai, Mahakam, dan Tradisi Dayak.</span></p><h1 id="ttl"><img src="${IMG.t}" alt="JEJAK KALTIM" width="1100" height="619"></h1><p class="desc hr">Kalimantan Timur menyimpan kekayaan budaya yang lahir dari pertemuan sungai, hutan, dan beragam suku. Ayo belajar, kerjakan latihan, dan lihat sejauh mana kamu mengenal budayamu sendiri.</p><div class="hact hr"><a class="btn pill" href="#modul-1">Mulai Belajar ${IC.arrow}</a><button class="pv" id="pv" type="button"><span class="pc">${IC.play}</span><span>Tonton Video</span></button></div></div><div class="loc hr">${IC.pin}<div><b>Kalimantan Timur</b><i>Bumi Etam, Tanah Kita</i></div></div><div class="sw"><button class="scrl hr" id="sc" type="button"><span>Scroll untuk menjelajahi</span><span class="ar">${IC.down}</span></button></div></section>
<section class="blk" id="koleksi"><p class="eyebrow rv">Ruang Koleksi</p><h2 class="rv">Tiga pintu masuk ke Kaltim</h2><div class="gal">${MEDIA.galeri.map((g,i)=>`<a class="gi" href="#modul-${g.ke}">${FR('lop'[i],g.nama,g.foto,false)}<b>${g.nama}</b><span>BUKA MODUL ${g.ke}</span></a>`).join('')}</div></section>
<section class="blk"><h2 class="rv">Tujuan belajar</h2><p class="rv">Di web ini kamu akan mengenal sejarah Kutai, meriahnya upacara Erau, ragam seni dan kerajinan, rumah panjang masyarakat Dayak, hingga cara leluhur menjaga alam.</p><p class="rv">Setelah mempelajari seluruh materi, kamu diharapkan mampu:</p><ol>${GOALS.map(g=>`<li class="rv" style="margin:.6em 0">${g}</li>`).join('')}</ol></section>
<section class="blk"><h2 class="rv">${NW()} modul</h2><div class="grid">${cards()}</div></section>`,
materi:()=>`<section class="blk" style="border:0"><p class="eyebrow">Materi</p><h2 class="rv">${NW()} Modul Pembelajaran</h2><p class="rv">Satu modul berisi tujuan, segmen pendek, rangkuman, dan tombol menuju modul berikutnya.</p>${Cloud.prof?.role==='guru'?'<p><a class="btn" href="#guru">+ Tambah modul</a></p>':''}<div class="grid" style="margin-top:2rem">${cards()}</div></section>`,
modul:n=>{const m=M[n-1],md=MEDIA.modul[n-1],cap=md.ket||m.img,land=md.tipe==='l';return `<section class="blk" style="border:0"><div class="mod"><aside class="side"><p class="eyebrow">Modul ${n} dari ${M.length}</p>${land||md.nofoto?'':FR('p',cap,md.foto)+'<p class="cap">'+cap+'</p>'}<p><a href="#materi">&larr; Semua modul</a></p></aside><article><h2 class="rv">${m.t}</h2><div class="goal rv"><b>Tujuan:</b> ${m.g}</div>${land?`<div class="lfr">${FR('l',cap,md.foto)}<p class="cap">${cap}</p></div>`:''}${m.s.map(([h,t])=>`<div class="seg rv"><h3>${h}</h3>${Array.isArray(t)?tbl(t):`<p>${t}</p>`.replace(/<p>(<ul>|<b>)/,'<div>$1').replace(/(<\/ul>|<br>.*)<\/p>$/,'$1</div>')}</div>`).join('')}<div class="sum rv"><b>Rangkuman:</b> ${m.r}</div>${Forum.html(n)}<div class="nav2"><a class="btn ghost" href="#${n>1?'modul-'+(n-1):'materi'}">&larr; ${n>1?'Modul sebelumnya':'Daftar materi'}</a><button class="btn" id="fin">${n<M.length?'Selesai &amp; ke Modul '+(n+1):'Selesai &amp; ke Latihan'}</button></div></article></div></section>`},
latihan:()=>{if(!Cloud.user)return GATE();if(qs.i==null||qs.i>=10&&qs.reset)qs={i:0,s:0,w:[]};const q=Q[qs.i];
if(qs.i>=10){const s=qs.s,msg=s>=8?'Hebat! Kamu sudah mengenal budaya Kaltim dengan baik. Lanjutkan ke materi berikutnya atau bagikan hasilmu.':s>=5?'Bagus. Beberapa bagian masih bisa diperkuat. Ulangi modul yang belum tepat lalu coba lagi.':'Ayo pelajari lagi. Mulai dari Modul 1, baca perlahan, lalu ulangi latihan.';const ws=[...new Set(qs.w)];
return `<section class="blk" style="border:0"><p class="eyebrow">Hasil latihan</p><p class="nilai">${s*10}</p><h2>Nilai kamu: ${s} dari 10 soal benar</h2><div class="sum"><p>${msg}</p>${ws.length?`<p>Ulangi: ${ws.map(w=>`<a href="#modul-${w}">Modul ${w}</a>`).join(', ')}</p>`:''}</div><p style="margin-top:2rem"><button class="btn" id="again">Ulangi Latihan</button> &nbsp; <a class="btn ghost" href="#progres">Lihat Progres</a></p>${Board.html()}</section>`}
return `<section class="blk" style="border:0"><p class="eyebrow">Latihan · Soal ${qs.i+1} dari 10</p><div class="bar"><i style="width:${qs.i*10}%"></i></div><h2 style="font-size:1.9rem">${q[0]}</h2><div id="opts">${q[1].map((o,i)=>`<button class="opt" data-i="${i}">${'ABCD'[i]}. ${o}</button>`).join('')}</div><div id="fb" role="status" aria-live="polite"></div>${qs.i===0?Board.html():''}</section>`},
progres:()=>{const pct=Math.round(dc()/7*100);return `<section class="blk" style="border:0"><p class="eyebrow">Progres</p><h2>${Cloud.user?'Hasil belajarmu (tersimpan di akunmu)':'Hasil belajarmu di perangkat ini'}</h2><p>Modul selesai: <b>${dc()} dari 7</b></p><div class="bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div><p>Nilai latihan terbaik: <b>${best==null?'belum ada':best*10+' dari 100'}</b></p><div class="grid">${cards()}</div>
<h3 style="margin-top:3rem">Rangkuman</h3><ul><li>Budaya adalah warisan yang hidup, dan kearifan lokal adalah pengetahuan dari pengalaman hidup bersama alam.</li><li>Prasasti Yupa menjadi bukti tertua kerajaan di Kaltim, dan Tenggarong menjadi pusat Kesultanan Kutai Kartanegara.</li><li>Erau adalah pesta adat Kutai yang meriah, dengan rangkaian seperti Mengulur Naga dan Belimbur.</li><li>Kaltim kaya seni dan kerajinan, antara lain Tari Jepen, Hudoq, sarung Samarinda, ulap doyo, sampe, dan mandau.</li><li>Lamin mencerminkan gotong royong, dan praktik seperti lembo menjaga alam.</li><li>Generasi muda berperan melalui belajar, dokumentasi, dan dukungan pada produk lokal.</li></ul>
<h3>Glosarium</h3>${tbl([['Istilah','Arti singkat'],...GL])}
<h3>Refleksi dan exit ticket</h3><ol><li>Bagian budaya Kaltim apa yang paling menarik bagimu, dan mengapa?</li><li>Nilai kearifan lokal apa yang bisa kamu terapkan hari ini?</li><li>Satu hal yang akan kamu lakukan untuk ikut melestarikan budaya daerah.</li><li>Bagian web mana yang masih membingungkan?</li></ol>${Cloud.user?'':'<p><button class="btn ghost" id="rst">Atur ulang progres</button></p>'}</section>`},
tentang:()=>`<section class="blk abt" style="border:0"><p class="eyebrow">Tentang</p><h2>Tentang dan Referensi</h2><p style="max-width:68ch">JEJAK KALTIM adalah prototipe multimedia pembelajaran interaktif berbasis potensi lokal Kalimantan Timur untuk Mata Kuliah Kecerdasan Buatan dalam Pembelajaran, FKIP Universitas Kutai Kartanegara. Isi materi ditulis dari pengetahuan umum yang lazim dirujuk; angka, tanggal, dan istilah perlu dicocokkan dengan sumber resmi sebelum dipublikasikan.</p><div class="ab"><div class="abc"><h3>Identitas Proyek</h3><dl class="dl"><dt>Universitas</dt><dd>Universitas Kutai Kartanegara</dd><dt>Fakultas</dt><dd>FKIP</dd><dt>Semester</dt><dd>3</dd><dt>Mata kuliah</dt><dd>Kecerdasan Buatan dalam Pembelajaran</dd><dt>Dosen pengampu</dt><dd>Sepling Paling, S.Si., M.Pd., M.Si.</dd></dl></div><div class="abc"><h3>Dibuat oleh: Kelompok 3</h3><ol class="tm"><li>Hana Nur Mahmudah</li><li>Hanifah Nur Azizah</li><li>Khairiyah Nur Jannah</li><li>Listi Nabilah Nuraini</li><li>Nur Zakiyyatul Milzar</li><li>Rana Nur Syifa</li><li>Rena Amelia</li></ol></div></div><h3>Sumber Referensi</h3><p style="max-width:68ch">JEJAK KALTIM &ndash; Media Pembelajaran Budaya Kalimantan Timur.</p><h3 style="font-size:1.3rem">Referensi Materi</h3><ul class="refl">${REFS.map(r=>`<li>${r}</li>`).join('')}</ul><h3>Sumber Referensi Foto</h3>${FOTOL()}<h3>Status prototipe</h3><p style="max-width:68ch">Materi, kuis, dan progres belajar berfungsi. Login, registrasi, progres, dan nilai tersimpan di Supabase, dengan dashboard siswa, dashboard guru, dan sertifikat; tanpa konfigurasi Supabase progres hanya tersimpan di perangkat ini. Forum diskusi serta pengelolaan modul dan soal oleh guru belum disertakan. Foto Sungai Mahakam, pesut, Ulap Doyo, dan latar beranda sudah terisi; foto lainnya dan video masih placeholder yang diisi pada objek MEDIA di js/media.js.</p></section>`};
Object.assign(V,AV);

const REFS=['Convention on the Conservation of Migratory Species of Wild Animals. (t.t.). <i>Irrawaddy dolphin (Orcaella brevirostris)</i>.','Kementerian Pendidikan dan Kebudayaan. (2013). <i>Hudoq</i>. Warisan Budaya Takbenda Indonesia.','Kementerian Pendidikan dan Kebudayaan. (2013). <i>Ulap Doyo</i>. Warisan Budaya Takbenda Indonesia.','Kementerian Pendidikan dan Kebudayaan. (2015). <i>Mandau Kalimantan Timur</i>. Warisan Budaya Takbenda Indonesia.','Kementerian Pendidikan dan Kebudayaan. (2016). <i>Erau Kartanegara</i>. Warisan Budaya Takbenda Indonesia.','Pranoto, H., Imang, N., Widiyanto, Rahayu, R., Bodro, D. K., Rahayu, S., &amp; Novia, C. Y. (2023). <i>Lembo: Kearifan lokal agroforestri khas Suku Dayak Kalimantan Timur</i>. World Agroforestry (ICRAF).'];
const KREDIT=[['Modul 1 &ndash; Tradisi Masyarakat Timur','UIN Syarif Hidayatullah Jakarta. <i>Diakui Negara, Terpinggirkan di Tanah Leluhur: Fakta Paradoks Hak Masyarakat Adat di Kalimantan Barat</i>.','https://www.uinjkt.ac.id/id/ulasan-artikel-riset-diakui-negara-terpinggirkan-di-tanah-leluhur-fakta-paradoks-hak-masyarakat-adat-di-kalimantan-barat'],['Modul 3 &ndash; Erau','Radio Republik Indonesia (RRI). (2026). <i>Erau 2026 Disebut Tarik 700 Ribu Pengunjung, Jauh di Atas Target</i>.','https://rri.co.id/samarinda/budaya/2765748/erau-2026-disebut-tarik-700-ribu-pengunjung-jauh-di-atas-target'],['Modul 5 &ndash; Rumah Lamin','Tabengan. <i>Rumah Betang Dayak, Sihir dan Hantu Kepala Terbang Tidak Berani Masuk</i>.','https://www.tabengan.co.id/bacaberita/86040/rumah-betang-dayak-sihir-dan-hantu-kepala-terbang-tidak-berani-masuk/'],['Modul 7 &ndash; Sanggar Seni Budaya','Perpustakaan.id. <i>Tarian Kalimantan Utara</i>.','https://perpustakaan.id/tarian-kalimantan-utara/']];
const KREDIT_X=[['Patung Lembuswana','Wikimedia Commons: Patung_Lembuswana_02.JPG','https://commons.wikimedia.org/wiki/File:Patung_Lembuswana_02.JPG'],['Sungai Mahakam','Prokal.co: budaya perahu tambangan, tradisi transportasi Sungai Mahakam','https://www.prokal.co/samarinda/2507140025/budaya-perahu-tambangan-tradisi-transportasi-sungai-mahakam-yang-masih-bertahan'],['Pesut Mahakam','Detik Kalimantan: Pesut Mahakam selangkah menuju punah','https://www.detik.com/kalimantan/kalimantan-lestari/d-8009925/sayang-sekali-pesut-mahakam-selangkah-menuju-punah'],['Ulap Doyo','1001 Indonesia: Ulap Doyo, kain tenun khas Suku Dayak Benuaq','https://1001indonesia.net/ulap-doyo-kain-tenun-khas-suku-dayak-benuaq-di-kalimantan-timur/']];
const LK=u=>`<a href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>`;
const FOTOL=()=>`<ul class="refl">${[...KREDIT.map(k=>[k[1],k[2]]),...KREDIT_X.map(k=>[esc(k[1]),k[2]])].map(x=>`<li>${x[0]}<br>${LK(x[1])}</li>`).join('')}</ul>`;
const AV2={
referensi:()=>`<section class="blk abt" style="border:0"><p class="eyebrow">Informasi</p><h2>Sumber Referensi</h2><p style="max-width:68ch">JEJAK KALTIM &ndash; Media Pembelajaran Budaya Kalimantan Timur.</p><h3>Referensi Materi</h3><ul class="refl">${REFS.map(r=>`<li>${r}</li>`).join('')}</ul><p class="cap">Sumber foto dan gambar dapat dilihat pada halaman <a href="#kredit">Kredit Gambar</a>.</p></section>`,
kredit:()=>`<section class="blk abt" style="border:0"><p class="eyebrow">Informasi</p><h2>Kredit Gambar</h2><p style="max-width:68ch">Daftar sumber foto yang dipakai pada JEJAK KALTIM.</p><h3>Sumber Referensi Foto</h3>${FOTOL()}<p class="cap">Daftar referensi materi ada di halaman <a href="#referensi">Sumber Referensi</a>.</p></section>`};
Object.assign(V,AV2);

function render(){
const h=(location.hash||'#beranda').slice(1);let mm=h.match(/^modul-(\d+)$/);if(mm&&(+mm[1]<1||+mm[1]>M.length))mm=null;let k=mm?'modul':(V[h]?h:'beranda');
document.querySelectorAll('nav a').forEach(a=>a.removeAttribute('aria-current'));
const nk=mm?'materi':k;const na=document.querySelector(`nav a[data-n="${nk}"]`);if(na)na.setAttribute('aria-current','page');
if(window.ScrollTrigger)ScrollTrigger.getAll().forEach(t=>t.kill());
GD?.destroy();GD=null;app.innerHTML=mm?V.modul(+mm[1]):V[k]();
document.title=(mm?M[mm[1]-1].t:k[0].toUpperCase()+k.slice(1))+' · JEJAK KALTIM';
if(lenis)lenis.scrollTo(0,{immediate:true});else scrollTo(0,0);
bind(mm?+mm[1]:0,k);anim(k);NB.ind();NB.shrink();NB.close();
if(k==='beranda'){const gd=app.querySelector('.gd');if(gd&&MEDIA.beranda.bg&&COARSE){gd.classList.add('st');gd.style.backgroundImage='url('+MEDIA.beranda.bg+')'}else if(gd&&MEDIA.beranda.bg)GD=GridDistortion(gd,{imageSrc:MEDIA.beranda.bg,grid:15,radius:.18,strength:.15,relaxation:.96,mode:'drag',softness:0,chroma:0,idle:.3,clickRipple:true,intro:true})}
}
function bind(n,k){
const $=s=>app.querySelector(s);
AB[k]?.(app);
if(k==='modul')Forum.bind(app,n);if(k==='guru')Kelola.bind(app);if(k==='latihan'||k==='dashboard')Board.load(app);if(k==='beranda')Vid.bind(app);if($('#gl'))$('#gl').onclick=()=>{Cloud.next='#latihan'};
if($('#fin'))$('#fin').onclick=()=>{if(!done.includes(n)){done.push(n);if(!Cloud.user)sv('jk-done',done);Cloud.saveModul(n)}location.hash=n<M.length?'#modul-'+(n+1):'#latihan'};
if($('#rst'))$('#rst').onclick=()=>{done=[];best=null;sv('jk-done',done);sv('jk-best',best);render()};
if($('#again'))$('#again').onclick=()=>{qs={i:0,s:0,w:[]};render()};
if(k==='latihan'&&qs.i<10&&$('#opts'))app.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{
const q=Q[qs.i],c=+b.dataset.i,ok=c===q[2];app.querySelectorAll('.opt').forEach((x,i)=>{x.disabled=true;if(i===q[2])x.classList.add('good')});
if(!ok){b.classList.add('bad');qs.w.push(q[4])}else qs.s++;
$('#fb').innerHTML=`<div class="fb"><b>${ok?'Benar.':'Belum tepat.'}</b> ${ok?q[3]+' (Modul '+q[4]+')':q[5]}</div><button class="btn" id="nx">${qs.i<9?'Soal berikutnya':'Lihat skor'}</button>`;
$('#nx').focus();$('#nx').onclick=()=>{qs.i++;if(qs.i>=10){if(best==null||qs.s>best){best=qs.s;if(!Cloud.user)sv('jk-best',best)}Cloud.saveQuiz(qs.s,qs.w)}render()}});
}
function anim(k){
if(RM||!window.gsap)return;
const g=gsap;
app.querySelectorAll('h2:not(.hr)').forEach(h=>{const t=h.textContent.trim();if(!t)return;h.classList.remove('rv');h.setAttribute('aria-label',t);h.innerHTML=t.split(/\s+/).map(w=>`<span class="mk" aria-hidden="true"><span>${esc(w)}</span></span>`).join(' ');const w=h.querySelectorAll('.mk>span');g.set(w,{yPercent:118});ScrollTrigger.create({trigger:h,start:'top 90%',once:true,onEnter:()=>g.to(w,{yPercent:0,duration:.9,stagger:.045,ease:'power3.out'})})});
if(k==='beranda'){g.from('.hcard',{opacity:0,y:40,duration:1.1,ease:'power3.out'});g.fromTo('#ttl img',{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)',duration:1.4,ease:'power3.inOut',delay:.2});g.from('.hr',{y:18,opacity:0,duration:.8,stagger:.15,delay:.7})}
document.querySelectorAll('.rv').forEach(el=>{g.set(el,{opacity:0,y:26});ScrollTrigger.create({trigger:el,start:'top 88%',once:true,onEnter:()=>g.to(el,{opacity:1,y:0,duration:.8,ease:'power2.out'})})});
document.querySelectorAll('.fw,.vid').forEach(el=>{g.set(el,{opacity:0,y:30});ScrollTrigger.create({trigger:el,start:'top 92%',once:true,onEnter:()=>g.to(el,{opacity:1,y:0,duration:1,ease:'power2.out'})})});
document.querySelectorAll('.fr .in>img,.fr .in>.phi').forEach(el=>{g.fromTo(el,{yPercent:-9,scale:1.2},{yPercent:9,scale:1.2,ease:'none',scrollTrigger:{trigger:el.closest('.fr'),start:'top bottom',end:'bottom top',scrub:true}})});
const ov=document.querySelector('.stack .ov');if(ov)g.fromTo(ov,{yPercent:6},{yPercent:-14,ease:'none',scrollTrigger:{trigger:'.stack',start:'top bottom',end:'bottom top',scrub:true}});
}
const pb=document.createElement('div');pb.className='pbar';document.body.append(pb);
addEventListener('scroll',()=>{const h=document.documentElement;pb.style.width=(scrollY/Math.max(1,h.scrollHeight-innerHeight)*100)+'%'},{passive:true});
document.addEventListener('pointermove',e=>{if(RM||e.pointerType!=='mouse')return;const f=e.target.closest&&e.target.closest('.fr');document.querySelectorAll('.fr[style]').forEach(x=>{if(x!==f)x.style.transform=''});if(!f||f.querySelector('video,iframe'))return;const r=f.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;f.style.transform=`perspective(900px) rotateY(${x*7}deg) rotateX(${-y*7}deg) scale(1.015)`});
function zoom(f){const d=document.createElement('div');d.className='lb';d.setAttribute('role','dialog');d.setAttribute('aria-label','Pratinjau foto');d.innerHTML=`<img src="${f.dataset.z}" alt="${f.dataset.c}">`;const k=e=>{if(e.key==='Escape')x()},x=()=>{d.remove();removeEventListener('keydown',k)};d.onclick=x;addEventListener('keydown',k);document.body.append(d)}
app.addEventListener('click',e=>{const f=e.target.closest('.fr[data-z]');if(f)zoom(f)});
app.addEventListener('keydown',e=>{if(e.key==='Enter'){const f=e.target.closest('.fr[data-z]');if(f)zoom(f)}});
const NB={el:document.getElementById('nb'),bg:document.getElementById('burger'),mn:document.getElementById('menu'),
ind(){const i=this.mn.querySelector('.ind'),a=this.mn.querySelector('a[aria-current=page]');if(!i)return;if(!a||innerWidth<=900){i.style.opacity=0;return}const r=a.getBoundingClientRect(),m=this.mn.getBoundingClientRect();i.style.opacity=1;i.style.width=r.width+'px';i.style.height=r.height+'px';i.style.transform='translateX('+(r.left-m.left)+'px)'},
shrink(){this.el.classList.toggle('sm',scrollY>24)},
close(){this.el.classList.remove('open');this.bg.setAttribute('aria-expanded','false');this.bg.setAttribute('aria-label','Buka menu')}};
NB.bg.onclick=()=>{const o=NB.el.classList.toggle('open');NB.bg.setAttribute('aria-expanded',String(o));NB.bg.setAttribute('aria-label',o?'Tutup menu':'Buka menu')};
NB.mn.addEventListener('click',e=>{if(e.target.closest('a'))NB.close()});
document.addEventListener('click',e=>{if(!NB.el.contains(e.target))NB.close()});
addEventListener('keydown',e=>{if(e.key==='Escape')NB.close()});
addEventListener('scroll',()=>NB.shrink(),{passive:true});
addEventListener('resize',()=>{if(innerWidth>900)NB.close();NB.ind()});
if(window.ResizeObserver)new ResizeObserver(()=>NB.ind()).observe(NB.mn);
NB.shrink();
if(window.JKDemo&&(JK_DEMO||!(SUPABASE_URL&&SUPABASE_ANON_KEY&&window.supabase)))JKDemo.install();
Cloud.init();
let tx=false,pend=false;
const ORD={beranda:0,materi:1,latihan:2,progres:3,tentang:4};
const posOf=h=>{const m=h.match(/^modul-(\d+)$/);return m?1+m[1]/10:(ORD[h]??5)};
let curPos=posOf((location.hash||'#beranda').slice(1));
function route(){
if(RM||!window.gsap){return render()}
if(tx){pend=true;return}
const np=posOf((location.hash||'#beranda').slice(1)),dir=np>=curPos?1:-1;curPos=np;tx=true;
gsap.timeline({onComplete:()=>{tx=false;gsap.set(app,{clearProps:'transform,opacity'});if(pend){pend=false;render()}}})
.to(app,{opacity:0,x:-80*dir,duration:.32,ease:'power2.in'})
.add(()=>render())
.fromTo(app,{opacity:0,x:80*dir},{opacity:1,x:0,duration:.55,ease:'power3.out'});
}
addEventListener('hashchange',route);render();Mod.boot();
