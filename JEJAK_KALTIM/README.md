# JEJAK KALTIM v3

Struktur: `index.html`, `css/style.css`, `js/` (config, data, media, grid-distortion, fitur, auth, modul, demo, app), `img/`, `video/`, `supabase/schema_v3.sql`.

## Menjalankan
Buka folder di VS Code, klik kanan `index.html` > **Open with Live Server**. Atau: `python3 -m http.server 8000` lalu buka http://localhost:8000. Jangan buka dengan klik ganda (file://), karena latar WebGL dan video butuh server.

## Mode demo (dipertahankan)
Di `js/config.js`, `JK_DEMO=true` (bawaan) membuat akun, modul buatan guru, dan nilai tersimpan di peramban tanpa server. Kode undangan guru untuk demo: `JEJAK-GURU-2026`. Akun contoh: siswa@contoh.id / siswa123 dan guru@contoh.id / guru123. Logika demo ada di `js/demo.js`.

## Memakai Supabase
1. Buat proyek di supabase.com. Jalankan `supabase/schema.sql` (milik Anda) lalu `supabase/schema_v3.sql`.
2. Ganti `GANTI-KODE-INI` di `schema_v3.sql` dengan kode undangan guru Anda (tabel `kode_undangan`).
3. Isi `SUPABASE_URL` dan `SUPABASE_ANON_KEY` di `js/config.js`, ubah `JK_DEMO` menjadi `false`.
4. (Demo) Authentication > Providers > Email: matikan "Confirm email".

## Pendaftaran
- Siswa: nama lengkap, email, password, konfirmasi password.
- Guru: ditambah kode undangan guru (dicek di server lewat `cek_kode_guru` dan trigger `handle_new_user`).

## Modul tambahan oleh guru
Dashboard guru > Kelola Modul. Modul bernomor 8 dan seterusnya; menghapus modul tengah menggeser nomor sesudahnya. Sertifikat tetap mensyaratkan 7 modul utama dan nilai minimal 80.

## Isi gambar dan video
Gambar di `img/`, video di `video/jejak-kaltim.mp4` (sudah dikompres). Ganti file dengan nama sama, atau ubah `IMG`/`VIDEO` di `js/media.js`. Pastikan hak pakai dan sumber gambar tercatat (halaman Kredit Gambar dan Tentang).

## Catatan keamanan forum
Siapa pun bisa menulis komentar, jadi ada kemungkinan spam. Batas panjang dan jeda 15 detik hanya ada di browser dan aturan database; guru dan pemilik komentar bisa menghapus komentar. Untuk perlindungan lebih kuat, aktifkan CAPTCHA di Supabase.
