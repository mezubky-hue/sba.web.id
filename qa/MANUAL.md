# Uji manual

Runner tidak bisa mengerjakan ini. Centang dan beri tanggal bila sudah dilakukan.

## M01 Peringatan keamanan pustaka

- [x] 2026-12-29: marked 18.1.0 tidak termasuk rentang CVE-2026-41680 (18.0.0–18.0.1). js-yaml 3.15.3 memuat perbaikan terbaru yang ditemukan (GHSA-2xrw-5p2q-h55j). Dicari lewat web, bukan audit resmi. Ada marked yang lebih baru (18.4.x), belum dipasang.
- [ ] Ulangi tiap 3 bulan; perbarui `vendor/manifest.json`.

## M02 Kesesuaian dengan situs lama

- [x] 2026-12-29: halaman pengalaman dan sertifikasi dibandingkan ulang (lewat pembaca web yang merangkum).
- [ ] Pemilik membaca seluruh teks situs baru.
- [ ] Pemilik memutuskan klaim "6+ sertifikasi": daftar berisi 5 entri (BNSP memuat dua skema). Situs lama sama.

## M03 Browser (setelah deploy)

- [ ] Chrome Android
- [ ] Safari iPhone
- [ ] Firefox desktop

## M04 Pembaca layar

- [ ] TalkBack atau NVDA: menu, rute karier, formulir

## M05 Setelah deploy

- [ ] Semua halaman di `*.pages.dev`; alamat acak menampilkan 404
- [ ] Header keamanan terkirim; konsol tanpa error CSP
- [ ] `/sitemap-index.xml` dialihkan
- [ ] WhatsApp, telepon, email, Credly terbuka
- [ ] Domain `sba.web.id` dipindahkan
