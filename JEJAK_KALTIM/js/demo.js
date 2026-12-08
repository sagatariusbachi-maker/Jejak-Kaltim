// Mode demo: berjalan hanya bila JK_DEMO=true atau Supabase belum diisi. Hapus berkas ini (dan tag <script>-nya) untuk produksi.
window.JKDemo={install(){
// ===== PRATINJAU: akun demo tanpa Supabase (data contoh, tidak tersimpan). Tidak ada di paket proyek. =====
Cloud.init=()=>{};Cloud.sb={auth:{signOut:()=>{Cloud.user=null;Cloud.prof=null;done=[];best=null;Cloud.nav();location.hash='#beranda'}}};
Cloud.saveModul=async()=>{};Cloud.saveQuiz=async()=>{};

// --- pratinjau: forum dan papan skor di memori (tidak tersimpan, tidak dibagi) ---
const MK={km:[{id:1,modul:2,nama:'Rani',isi:'Mahakam memang urat nadi kehidupan. Terima kasih materinya!',user_id:null,created_at:new Date(Date.now()-3600e3).toISOString()}],id:2};
Cloud.sb={auth:{signOut:()=>{Cloud.user=null;Cloud.prof=null;done=[];best=null;Cloud.nav();location.hash='#beranda'}},
from(){const q={};const api={select(){return api},eq(c,v){q.c=c;q.v=v;return api},order(){return api},limit(){return api},delete(){q.d=1;return api},
insert(o){MK.km.unshift({id:MK.id++,user_id:Cloud.user?.id||null,created_at:new Date().toISOString(),...o});return Promise.resolve({error:null})},
then(res,rej){let out;if(q.d){MK.km=MK.km.filter(c=>c.id!=q.v);out={error:null}}else out={data:MK.km.filter(c=>c[q.c]==q.v),error:null};return Promise.resolve(out).then(res,rej)}};return api},
rpc(){return Promise.resolve({data:[{nama:'Siti Rahma',skor:10,percobaan:2},{nama:'Budi Santoso',skor:9,percobaan:3},{nama:'Dewi Lestari',skor:8,percobaan:1}],error:null})}};
// ===== PRATINJAU: akun dan modul tersimpan di peramban ini (localStorage). Hapus blok ini saat memakai Supabase. =====
window.JK_PREVIEW=true;
const svs=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
const DEMO_KODE='JEJAK-GURU-2026';
const SEED=[{id:'s',email:'siswa@contoh.id',pw:'siswa123',nama:'Siti Rahma',role:'siswa'},{id:'g',email:'guru@contoh.id',pw:'guru123',nama:'Bapak Guru',role:'guru'}];
const DU={all:()=>[...SEED,...ld('jk-demo-users',[])],add:u=>svs('jk-demo-users',[...ld('jk-demo-users',[]),u])};
function demoStart(u,quiet){Cloud.user={id:u.id,email:u.email};Cloud.prof={nama:u.nama,role:u.role};
 if(u.role==='siswa'){if(u.id==='s'){done=[1,2,3,4,5,6,7];best=9}else{done=ld('jk-done-'+u.id,[]);best=ld('jk-best-'+u.id,null)}}else{done=[];best=null}
 svs('jk-demo-sess',u.id);Cloud.nav();if(!quiet){const nx=Cloud.next;Cloud.next=null;location.hash=nx||(u.role==='guru'?'#guru':'#dashboard')}}
function demoLogin(k){demoStart(SEED.find(x=>x.id===k))}
function demoBox(){return `<p class="cap">PRATINJAU: data akun hanya tersimpan di peramban ini. Kode undangan guru untuk pratinjau: <b>${DEMO_KODE}</b>. Akun contoh: siswa@contoh.id / siswa123 dan guru@contoh.id / guru123.</p><p><button class="btn ghost" data-d="s" type="button">Masuk demo sebagai siswa</button> &nbsp; <button class="btn ghost" data-d="g" type="button">Masuk demo sebagai guru</button></p>`}
Cloud.checkGuru=async k=>k.trim()===DEMO_KODE;
Cloud.signIn=async(em,pw)=>{const u=DU.all().find(x=>x.email===em.toLowerCase()&&x.pw===pw);if(!u)return 'Invalid login credentials';demoStart(u);return null};
Cloud.signUp=async({nama,email,password,role})=>{const em=email.toLowerCase();if(DU.all().some(x=>x.email===em))return{error:'User already registered'};const u={id:'u'+Date.now(),email:em,pw:password,nama,role:role==='guru'?'guru':'siswa'};if(!DU.add(u))return{error:'Penyimpanan peramban penuh.'};demoStart(u);return{error:null,session:true}};
Cloud.saveModul=async()=>{if(Cloud.user&&Cloud.user.id!=='s')svs('jk-done-'+Cloud.user.id,done)};
Cloud.saveQuiz=async()=>{if(Cloud.user&&Cloud.user.id!=='s')svs('jk-best-'+Cloud.user.id,best)};
{const so=Cloud.sb.auth.signOut;Cloud.sb.auth.signOut=()=>{svs('jk-demo-sess',null);so()}}
Mod.io={async list(){return ld('jk-demo-mod',[])},
 async save(r){const a=ld('jk-demo-mod',[]),o={judul:r.judul,tujuan:r.tujuan,segmen:r.segmen,rangkuman:r.rangkuman,foto:r.foto||null};
  if(r.id){const i=a.findIndex(x=>x.id===r.id);if(i<0)return 'Modul tidak ditemukan.';a[i]={...a[i],...o}}else a.push({...o,id:'m'+Date.now(),created_by:Cloud.user.id,created_at:new Date().toISOString()});
  return svs('jk-demo-mod',a)?null:'Penyimpanan peramban penuh. Gunakan foto yang lebih kecil.'},
 async del(id){svs('jk-demo-mod',ld('jk-demo-mod',[]).filter(x=>x.id!==id));return null}};
AB.dashboard=r=>{const e=r.querySelector('#hist');if(!e)return;e.innerHTML=Cloud.user?.id==='s'?tbl([['Tanggal','Nilai'],['5 Desember 2026','90 dari 100'],['3 Desember 2026','70 dari 100']]):best==null?'<p>Belum ada percobaan latihan.</p>':tbl([['Tanggal','Nilai'],[new Date().toLocaleDateString('id-ID',{dateStyle:'long'}),best*10+' dari 100 (terbaik)']])};
AB.guru=r=>{const e=r.querySelector('#gt');if(!e)return;
 const reg=ld('jk-demo-users',[]).filter(x=>x.role==='siswa').map(u=>{const d=ld('jk-done-'+u.id,[]).filter(x=>x<=7).length,b=ld('jk-best-'+u.id,null);return[esc(u.nama),d+' / 7',b==null?'-':b*10+' / 100',b==null?'-':b*10+' / 100','-','-']}),
 rows=[['Siti Rahma','7 / 7','90 / 100','90 / 100','2','5/12/2026'],['Andi Pratama','4 / 7','70 / 100','70 / 100','1','4/12/2026'],['Dewi Lestari','2 / 7','-','-','0','-'],['Budi Santoso','7 / 7','80 / 100','80 / 100','3','3/12/2026'],...reg];
 e.innerHTML=`<p>${rows.length} siswa terdaftar (data contoh dan akun pratinjau).</p>`+tbl([['Siswa','Modul selesai','Nilai terbaik','Nilai terakhir','Percobaan','Latihan terakhir'],...rows])};
{const id=ld('jk-demo-sess',null),u=id&&DU.all().find(x=>x.id===id);if(u)demoStart(u,true)}
window.demoBox=demoBox;window.demoLogin=demoLogin;
}};
