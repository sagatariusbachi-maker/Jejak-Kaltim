const IMG={h:'img/tradisi.jpg',e:'img/erau.jpg',l2:'img/lamin.jpg',s:'img/sanggar.jpg',bg:'img/latar-museum.jpg',m:'img/mahakam.jpg',p:'img/pesut.jpg',u:'img/ulap-doyo.jpg',t:'img/judul.webp'};
const VIDEO='video/jejak-kaltim.mp4';

// ISI MEDIA DI SINI. Letakkan file di folder img/ dan video/. foto: alamat gambar (mis. 'img/museum.jpg'). video (hanya di beranda: MEDIA.beranda.video): file mp4/webm (mis. 'video/modul-1.mp4') atau tautan YouTube.
const MEDIA={
beranda:{video:VIDEO,bg:IMG.bg},
galeri:[{foto:IMG.m,nama:'Sungai Mahakam',ke:2},{foto:IMG.p,nama:'Pesut Mahakam',ke:6},{foto:IMG.u,nama:'Ulap Doyo',ke:4}],
modul:[{foto:IMG.h,ket:'Tradisi masyarakat Kalimantan Timur',tipe:'l'},{foto:IMG.m,ket:'Sungai Mahakam'},{foto:IMG.e,ket:'Festival Erau',tipe:'l'},{foto:IMG.u,ket:'Penenun Ulap Doyo'},{foto:IMG.l2,ket:'Rumah Lamin',tipe:'l'},{foto:IMG.p,ket:'Pesut Mahakam di Sungai Mahakam'},{foto:IMG.s,ket:'Sanggar seni budaya Kaltim',tipe:'l'}]};
const FR=(t,s,src,zm)=>{const z=src&&zm!==false;return `<div class="fw"><div class="fr f${t}"${z?` data-z="${src}" data-c="${s}" role="button" tabindex="0" aria-label="Perbesar foto: ${s}"`:''}><div class="in">${src?`<img src="${src}" alt="${s}" loading="lazy">`:`<div class="phi"><span>Foto asli perlu ditambahkan<br><b>${s}</b></span></div>`}</div><div class="im" aria-hidden="true"></div></div></div>`};
