# Log pekerjaan

Terbaru di atas. Setiap checkpoint: apa yang dikerjakan, hasil verifikasi, langkah berikutnya.

## 2026-12-29 — Checkpoint 3: dokumentasi
- README, AGENTS.md, CLAUDE.md, dan docs/ lengkap; tes penjaga indeks.

## 2026-12-29 — Checkpoint 2: verifikasi
- Perbaikan: label "IPK dari 4,00" terpotong (koma YAML); cetak CV gelap saat mode gelap.
- Server lokal kini mengirim header dari `_headers`; ditambah CI dan opsi Workers.
- Sesi sempat terputus saat membaca screenshot; diulang dan berhasil.

## 2026-12-29 — Checkpoint 1: fondasi rebuild
- Audit situs live (6 halaman, sitemap, robots); detail di docs/MIGRATION.md.
- Konten dipindah ke `content/**.md`; generator statis tanpa dependensi npm; aset lokal.
- Verifikasi: `npm test` 6/6 lulus. Tinjauan visual belum selesai.
- Berikutnya: tinjau screenshot, lengkapi dokumentasi.
