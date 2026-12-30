# Temuan QA

| ID | Temuan | Ditemukan | Status |
|---|---|---|---|
| Q-01 | Label "IPK dari 4,00" terpotong (koma YAML) | tinjauan visual | Diperbaiki, 9bfe306; dicek T03 |
| Q-02 | CV tercetak gelap saat mode gelap | cetak PDF | Diperbaiki, 9bfe306; dicek T12 |
| Q-03 | Beranda menampilkan `${esc(ui.route_now)}` mentah | pembandingan HTML | Diperbaiki; dicek T04 |
| Q-04 | Deskripsi halaman Kontak terlalu pendek (48 karakter) | T05 | Diperbaiki |
| Q-05 | Judul tujuan tautan jangkar tertutup header lengket | T10 | Diperbaiki (`scroll-padding-top`) |
| Q-06 | Warna bilah browser tidak mengikuti tema pilihan | T11 | Diperbaiki (`app.js`) |
| Q-07 | Teks telepon berbeda satu digit dari tautannya (data situs lama) | T08 | Diperbaiki: pemilik memastikan 62898 1389 448; dicek T08 dan T11 |
| Q-08 | Tanggal salah (bulan 13, teks bebas, selesai sebelum mulai) lolos build | T13 | Diperbaiki (`content.mjs`) |
| Q-09 | URL `javascript:`, email, WhatsApp, dan `order` tidak valid lolos build | T13 | Diperbaiki (`content.mjs`) |
| Q-10 | Pesan error membingungkan untuk `skills`, `url`, `form_endpoint` | T13 | Diperbaiki: pesan menyebut file dan field |
| Q-11 | Telepon atau tanggal lahir kosong menyisakan tautan/baris kosong | T13 | Diperbaiki (`templates.mjs`) |
| Q-12 | Koleksi kosong menyisakan judul tanpa isi | T13 | Diperbaiki (`templates.mjs`) |
| Q-13 | Catatan kegagalan tampil pada pemeriksaan T13 yang lulus | tinjauan laporan | Diperbaiki (`robust.mjs`) |
| Q-14 | `npm test` gagal bila folder repo mengandung spasi | T16 | Diperbaiki (`fileURLToPath`) |
| Q-15 | `npm test` gagal pada checkout Windows (CRLF) | T16 (disimulasikan di Linux) | Diperbaiki (`.gitattributes`) |
| Q-16 | Klaim Node 18+ tidak pernah diuji | T16 | Diperbaiki: minimal Node 22 |
| Q-17 | Server pratinjau: status 200 untuk alamat keluar folder (tanpa kebocoran file), 500 untuk URL rusak | T18 | Diperbaiki: 404 dan 400 |
| Q-18 | Skrip browser tidak lolos pemeriksaan tipe | T20 | Diperbaiki (`app.js`) |
| Q-19 | Format dokumen tidak lolos lint | T20 | Diperbaiki |
| Q-20 | CI memakai `checkout` dan `setup-node` v4 (Node 20 usang) | T22 | Diperbaiki: v7 |
| Q-21 | Kelas CSS `route-block` tidak dipakai | T24 | Diperbaiki |
| Q-22 | Tanggal kerja dipangkas menjadi bulan saat migrasi | T25 | Diperbaiki: tanggal lengkap dipulihkan |
| Q-23 | Menu ponsel hilang bila skrip utama gagal dimuat | T28 | Diperbaiki (`theme.js`) |
| Q-24 | Tombol kirim terkunci selamanya bila layanan formulir diam | T29 | Diperbaiki: batas 15 detik |
| Q-25 | Pesan panjang menghasilkan tautan email di atas 2000 karakter | T29 | Diperbaiki: isi disalin ke papan klip |
| Q-26 | Pengiriman ganda lewat skrip (tidak bisa lewat klik biasa) | T29 | Diperbaiki sebagai pengaman |
| Q-27 | CI gagal saat pemilik mengganti pekerjaan, sertifikat, judul, angka fakta, atau domain | T30 | Diperbaiki: data uji dipisah dari isi asli |
| Q-28 | Batas panjang judul, deskripsi, dan halaman CV bisa menggagalkan edit sah | tinjauan saat memperbaiki Q-27 | Diperbaiki: menjadi peringatan |
