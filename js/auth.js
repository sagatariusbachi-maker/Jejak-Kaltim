// Autentikasi, penyimpanan progres/nilai, dashboard siswa & guru, sertifikat (Supabase).
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const Cloud={sb:null,user:null,prof:null,
init(){
 if(!SUPABASE_URL||!SUPABASE_ANON_KEY||!window.supabase)return;
 this.sb=supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);
 this.sb.auth.onAuthStateChange((_e,s)=>{setTimeout(async()=>{await this.set(s);
  const h=location.hash;
  if(this.user&&h==='#masuk'){const nx=this.next;this.next=null;location.hash=nx||(this.prof?.role==='guru'?'#guru':'#dashboard')}
  else if(!this.user&&/^#(dashboard|guru|sertifikat)$/.test(h))location.hash='#beranda';
  else render()},0)})},
async set(s){
 this.user=s?.user||null;this.prof=null;
 if(this.user){const id=this.user.id;
  const [p,a,b]=await Promise.all([
   this.sb.from('profiles').select('nama,role').eq('id',id).maybeSingle(),
   this.sb.from('module_progress').select('modul').eq('user_id',id),
   this.sb.from('quiz_results').select('skor').eq('user_id',id).order('skor',{ascending:false}).limit(1)]);
  this.prof=p.data;done=(a.data||[]).map(r=>r.modul);best=b.data?.[0]?.skor??null}
 else{done=ld('jk-done',[]);best=ld('jk-best',null)}
 this.nav()},
nav(){
 const el=document.getElementById('authnav');if(!el)return;
 if(!this.user){el.innerHTML='<a href="#masuk" data-n="masuk">'+IC.user+'<span>Masuk</span></a>';return}
 const g=this.prof?.role==='guru';
 el.innerHTML=`<a href="#${g?'guru':'dashboard'}" data-n="${g?'guru':'dashboard'}">${IC.user}<span>${g?'Dashboard Guru':'Dashboard'}</span></a><a href="#keluar" id="out"><span>Keluar</span></a>`;
 document.getElementById('out').onclick=e=>{e.preventDefault();this.sb.auth.signOut()}},
async saveModul(n){if(this.user)await this.sb.from('module_progress').upsert({user_id:this.user.id,modul:n},{onConflict:'user_id,modul',ignoreDuplicates:true})},
async saveQuiz(skor,salah){if(this.user)await this.sb.from('quiz_results').insert({user_id:this.user.id,skor,salah:[...new Set(salah)]})}};
Cloud.errId=m=>{const t=String(m||'');return /invalid login/i.test(t)?'email atau kata sandi salah.':/already registered|already been registered/i.test(t)?'email sudah terdaftar.':/password/i.test(t)&&/6/.test(t)?'kata sandi minimal 6 karakter.':/rate limit/i.test(t)?'terlalu banyak percobaan, coba lagi nanti.':/Database error/i.test(t)?'kode undangan guru tidak valid.':t};
Cloud.signIn=async(email,password)=>{const{error}=await Cloud.sb.auth.signInWithPassword({email,password});return error?error.message:null};
Cloud.checkGuru=async kode=>{const{data,error}=await Cloud.sb.rpc('cek_kode_guru',{kode});return !error&&data===true};
Cloud.signUp=async({nama,email,password,role,kode})=>{const{data,error}=await Cloud.sb.auth.signUp({email,password,options:{data:role==='guru'?{nama,kode_guru:kode}:{nama}}});return{error:error?error.message:null,session:!!data?.session}};


const sec=(h)=>`<section class="blk" style="border:0">${h}</section>`;
const AV={
masuk:()=>Cloud.user?sec(`<h2>Anda sudah masuk</h2><p><a class="btn" href="#${Cloud.prof?.role==='guru'?'guru':'dashboard'}">Buka dashboard</a></p>`)
:sec(`<p class="eyebrow">Akun</p><h2>Masuk atau Daftar</h2>${Cloud.sb?'':'<div class="fb">Supabase belum dikonfigurasi. Isi <code>js/config.js</code> (lihat README).</div>'}<div class="sum"><div class="atabs" role="tablist" aria-label="Pilih formulir akun"><button type="button" role="tab" data-t="masuk" aria-selected="true">Masuk</button><button type="button" role="tab" data-t="siswa" aria-selected="false">Daftar Siswa</button><button type="button" role="tab" data-t="guru" aria-selected="false">Daftar Guru</button></div>
<form class="af" data-f="masuk" novalidate><label>Email<input name="email" type="email" required autocomplete="email"></label><label>Kata sandi<input name="password" type="password" required autocomplete="current-password"></label><p><button class="btn" type="submit">Masuk</button></p><p class="amsg" role="status"></p></form>
<form class="af" data-f="siswa" novalidate hidden><label>Nama lengkap<input name="nama" maxlength="60" required autocomplete="name"></label><label>Email<input name="email" type="email" required autocomplete="email"></label><label>Kata sandi<input name="password" type="password" minlength="6" required autocomplete="new-password"></label><label>Konfirmasi kata sandi<input name="konfirmasi" type="password" minlength="6" required autocomplete="new-password"></label><p class="hint">Kata sandi minimal 6 karakter.</p><p><button class="btn" type="submit">Daftar sebagai Siswa</button></p><p class="amsg" role="status"></p></form>
<form class="af" data-f="guru" novalidate hidden><label>Nama lengkap<input name="nama" maxlength="60" required autocomplete="name"></label><label>Email<input name="email" type="email" required autocomplete="email"></label><label>Kata sandi<input name="password" type="password" minlength="6" required autocomplete="new-password"></label><label>Konfirmasi kata sandi<input name="konfirmasi" type="password" minlength="6" required autocomplete="new-password"></label><label>Kode undangan guru<input name="kode" maxlength="60" required autocomplete="off"></label><p class="hint">Kode undangan diberikan oleh pengelola JEJAK KALTIM. Tanpa kode yang benar, akun tidak dapat dibuat sebagai guru.</p><p><button class="btn" type="submit">Daftar sebagai Guru</button></p><p class="amsg" role="status"></p></form></div>${window.JK_PREVIEW?demoBox():''}`),
dashboard:()=>!Cloud.user?AV.masuk():sec(`<p class="eyebrow">Dashboard siswa</p><h2>Halo, ${esc(Cloud.prof?.nama||Cloud.user.email)}</h2><p>Modul selesai: <b>${dc()} dari 7</b> · Nilai terbaik: <b>${best==null?'belum ada':best*10+' dari 100'}</b></p><div class="bar"><i style="width:${Math.round(dc()/7*100)}%"></i></div><p>${dc()===7&&best>=8?'<a class="btn" href="#sertifikat">Lihat Sertifikat</a>':'Sertifikat terbuka setelah 7 modul selesai dan nilai latihan minimal 80.'}</p><h3>Riwayat latihan</h3><div id="hist">Memuat...</div><h3 style="margin-top:2.5rem">Modul</h3><div class="grid">${cards()}</div>${Board.html()}`),
guru:()=>Cloud.prof?.role!=='guru'?sec(`<h2>Dashboard Guru</h2><p>Halaman ini hanya untuk akun guru. ${Cloud.user?'':'<a href="#masuk">Masuk</a> terlebih dahulu.'}</p>`):sec(`<p class="eyebrow">Dashboard guru</p><h2>Pemantauan Siswa</h2><p><button class="btn ghost" id="gotok" type="button">+ Tambah Modul</button></p><div id="gt">Memuat...</div>${Kelola.html()}`),
sertifikat:()=>!Cloud.user||dc()<7||!(best>=8)?sec(`<p>Sertifikat belum tersedia. <a href="#dashboard">Kembali ke dashboard</a></p>`):sec(`<div class="certw" role="img" aria-label="Sertifikat penyelesaian untuk ${esc(Cloud.prof?.nama||Cloud.user.email)}">${certSVG(Cloud.prof?.nama||Cloud.user.email,best*10,new Date().toLocaleDateString('id-ID',{dateStyle:'long'}))}</div><p class="nopr" style="margin-top:2rem;text-align:center"><button class="btn" type="button" onclick="print()">Cetak / Simpan PDF</button> &nbsp; <a class="btn ghost" href="#dashboard">Kembali ke dashboard</a></p>`)};
const AB={
masuk(r){const T=r.querySelectorAll('.atabs button'),F=r.querySelectorAll('form[data-f]');
 if(T.length){const show=k=>{T.forEach(b=>b.setAttribute('aria-selected',String(b.dataset.t===k)));F.forEach(f=>f.hidden=f.dataset.f!==k)};
  T.forEach(b=>b.onclick=()=>show(b.dataset.t));show('masuk');
  F.forEach(f=>{const m=f.querySelector('.amsg'),say=(t,e)=>{m.textContent=t;m.classList.toggle('err',!!e)};
   f.onsubmit=async e=>{e.preventDefault();const g=n=>f.elements[n]?f.elements[n].value:'',k=f.dataset.f,email=g('email').trim(),pw=g('password');
    if(!Cloud.sb)return say('Supabase belum dikonfigurasi.',1);
    if(!email||!pw)return say('Isi email dan kata sandi.',1);
    if(k==='masuk'){say('Memproses...');const er=await Cloud.signIn(email,pw);if(er)say('Gagal masuk: '+Cloud.errId(er),1);return}
    const nama=g('nama').trim();
    if(nama.length<3)return say('Nama lengkap minimal 3 karakter.',1);
    if(pw.length<6)return say('Kata sandi minimal 6 karakter.',1);
    if(pw!==g('konfirmasi'))return say('Konfirmasi kata sandi tidak sama.',1);
    let kode='';
    if(k==='guru'){kode=g('kode').trim();if(!kode)return say('Isi kode undangan guru.',1);say('Memeriksa kode undangan...');if(!await Cloud.checkGuru(kode))return say('Kode undangan guru tidak valid.',1)}
    say('Memproses...');const r2=await Cloud.signUp({nama,email,password:pw,role:k,kode});
    if(r2.error)say('Gagal mendaftar: '+Cloud.errId(r2.error),1);else say(r2.session?'Pendaftaran berhasil. Mengarahkan...':'Pendaftaran berhasil. Periksa email untuk konfirmasi, lalu masuk.')}})}
 r.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>demoLogin(b.dataset.d))},
async dashboard(r){if(!Cloud.user)return;const{data,error}=await Cloud.sb.from('quiz_results').select('skor,created_at').eq('user_id',Cloud.user.id).order('created_at',{ascending:false});const el=r.querySelector('#hist');if(!el)return;
 el.innerHTML=error?'Gagal memuat riwayat.':data.length?tbl([['Tanggal','Nilai'],...data.map(x=>[new Date(x.created_at).toLocaleString('id-ID'),x.skor*10+' dari 100'])]):'<p>Belum ada percobaan latihan.</p>'},
async guru(r){if(Cloud.prof?.role!=='guru')return;const q=t=>Cloud.sb.from(t).select('*');
 const[p,m,z]=await Promise.all([q('profiles').eq('role','siswa'),q('module_progress'),q('quiz_results').order('created_at')]);const el=r.querySelector('#gt');if(!el)return;
 if(p.error||m.error||z.error){el.textContent='Gagal memuat data.';return}
 const rows=p.data.map(s=>{const zs=z.data.filter(x=>x.user_id===s.id),l=zs[zs.length-1];return[esc(s.nama||'-'),m.data.filter(x=>x.user_id===s.id&&x.modul<=7).length+' / 7',zs.length?Math.max(...zs.map(x=>x.skor))*10+' / 100':'-',l?l.skor*10+' / 100':'-',zs.length,l?new Date(l.created_at).toLocaleDateString('id-ID'):'-']});
 el.innerHTML=rows.length?`<p>${rows.length} siswa terdaftar.</p>`+tbl([['Siswa','Modul selesai','Nilai terbaik','Nilai terakhir','Percobaan','Latihan terakhir'],...rows]):'<p>Belum ada siswa terdaftar.</p>'}};
