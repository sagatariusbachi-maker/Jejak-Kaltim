// Fitur v2: ikon, gerbang kuis (wajib login), forum diskusi, papan skor, video halaman utama.
const SV=(p)=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const IC={
leaf:SV('<path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14"/><path d="M5 19c3-5 6-8 10-10"/>'),
arrow:SV('<path d="M5 12h14M13 6l6 6-6 6"/>'),
play:'<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
pin:'<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="currentColor"><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.500a2.500 2.500 0 0 1 0 5z"/></svg>',
down:SV('<path d="M12 5v14M6 13l6 6 6-6"/>'),
user:SV('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>')};

const GATE=()=>`<section class="blk" style="border:0"><p class="eyebrow">Latihan</p><h2>Masuk untuk mengerjakan kuis</h2><div class="sum"><p>Kuis hanya dapat diakses setelah login, agar nilai dan progres belajarmu tersimpan dan masuk ke papan skor.</p>${Cloud.sb?'':'<div class="fb">Supabase belum dikonfigurasi. Isi <code>js/config.js</code> (lihat README).</div>'}<p><a class="btn" href="#masuk" id="gl">Masuk atau Daftar</a></p></div></section>`;

const Forum={last:0,
html(n){return `<section class="forum"><h3>Forum Diskusi Modul ${n}</h3><p class="cap">Terbuka untuk semua orang tanpa login. Jaga sopan santun dan jangan membagikan data pribadi.</p>${Cloud.sb?`<form class="af fm"><label>Nama<input name="nama" maxlength="40" required autocomplete="nickname" value="${esc(Cloud.prof?.nama||'')}"></label><label>Komentar<textarea name="isi" maxlength="500" rows="3" required></textarea></label><input class="hp" name="web" tabindex="-1" autocomplete="off" aria-hidden="true"><p><button class="btn" type="submit">Kirim komentar</button> <span class="fmsg" role="status"></span></p></form><div class="fkl" aria-live="polite">Memuat komentar...</div>`:'<div class="fb">Forum memerlukan Supabase. Isi <code>js/config.js</code> (lihat README).</div>'}</section>`},
async load(root,n){const el=root.querySelector('.fkl');if(!el||!Cloud.sb)return;
 const{data,error}=await Cloud.sb.from('komentar').select('id,nama,isi,user_id,created_at').eq('modul',n).order('created_at',{ascending:false}).limit(50);
 if(!el.isConnected)return;if(error){el.textContent='Gagal memuat komentar.';return}
 const me=Cloud.user?.id,g=Cloud.prof?.role==='guru';
 el.innerHTML=data.length?data.map(c=>`<article class="kc"><header><b>${esc(c.nama)}</b><time datetime="${esc(c.created_at)}">${new Date(c.created_at).toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short'})}</time>${g||(me&&c.user_id===me)?`<button class="del" type="button" data-id="${c.id}">Hapus</button>`:''}</header><p>${esc(c.isi)}</p></article>`).join(''):'<p class="cap">Belum ada komentar. Jadilah yang pertama.</p>';
 el.querySelectorAll('.del').forEach(b=>b.onclick=async()=>{await Cloud.sb.from('komentar').delete().eq('id',b.dataset.id);this.load(root,n)})},
bind(root,n){const f=root.querySelector('.fm');this.load(root,n);if(!f)return;const msg=f.querySelector('.fmsg');
 f.onsubmit=async e=>{e.preventDefault();if(f.web.value)return;const nama=f.nama.value.trim(),isi=f.isi.value.trim();if(!nama||!isi)return;
  if(Date.now()-this.last<15000){msg.textContent='Tunggu beberapa detik sebelum mengirim lagi.';return}
  msg.textContent='Mengirim...';const{error}=await Cloud.sb.from('komentar').insert({modul:n,nama,isi});
  if(error){msg.textContent='Gagal mengirim komentar.';return}
  this.last=Date.now();f.isi.value='';msg.textContent='Komentar terkirim.';this.load(root,n)}}};

const Board={html:()=>`<h3 style="margin-top:2.5rem">Papan Skor Tertinggi</h3><div id="bd">Memuat...</div>`,
async load(root){const el=root.querySelector('#bd');if(!el||!Cloud.sb)return;
 const{data,error}=await Cloud.sb.rpc('papan_skor',{batas:10});if(!el.isConnected)return;
 if(error){el.textContent='Gagal memuat papan skor.';return}
 el.innerHTML=data.length?tbl([['Peringkat','Nama','Nilai','Percobaan'],...data.map((r,i)=>[String(i+1),esc(r.nama),String(r.skor*10),String(r.percobaan)])]):'<p>Belum ada nilai. Jadilah yang pertama!</p>'}};

const Vid={
bind(root){const b=root.querySelector('#pv');if(b)b.onclick=()=>this.open();const s=root.querySelector('#sc');if(s)s.onclick=()=>{const t=document.getElementById('koleksi');if(!t)return;if(lenis)lenis.scrollTo(t,{offset:-90});else t.scrollIntoView({behavior:'smooth'})}},
open(){const d=document.getElementById('vd'),v=MEDIA.beranda.video;let h;
 if(!v)h='<p class="vn">Video belum ditambahkan.<br>Isi <code>MEDIA.beranda.video</code> di <code>js/media.js</code><br>(file di folder <code>video/</code> atau tautan YouTube).</p>';
 else{const y=v.match(/(?:youtu\.be\/|v=)([\w-]{11})/);h=y?`<iframe src="https://www.youtube-nocookie.com/embed/${y[1]}?autoplay=1" title="Video JEJAK KALTIM" allow="autoplay; fullscreen" allowfullscreen></iframe>`:`<video controls autoplay playsinline><source src="${esc(v)}"></video>`}
 d.querySelector('.vb').innerHTML=h;d.showModal()}};
(()=>{const d=document.getElementById('vd');if(!d)return;d.addEventListener('close',()=>{d.querySelector('.vb').innerHTML=''});d.querySelector('.vx').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d)d.close()})})();
