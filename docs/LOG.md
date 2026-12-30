# Log pekerjaan

Terbaru di atas. Setiap checkpoint: apa yang dikerjakan, hasil verifikasi, langkah berikutnya.

## 2026-12-30 — Checkpoint 12: QA fase 6

- T30 membuktikan QA menolak perubahan isi yang sah (Q-27, Q-28).
- Tes perilaku kini memakai `tests/fixtures/content`.

## 2026-12-29 — Checkpoint 11: QA fase 5

- T27–T29: perjalanan pengguna, kondisi gagal, formulir sulit.
- Ditemukan dan diperbaiki Q-23 s.d. Q-26.
- Dua kegagalan sisa T29 berasal dari tautan `mailto` yang tidak ditempel ke halaman; diperbaiki. 29/29 lulus.

## 2026-12-29 — Checkpoint 10: QA fase 4

- Rencana berbasis risiko (`qa/PLAN.md`), T20–T26, uji manual (`qa/MANUAL.md`).
- Putaran pertama: gagal T20, T22, T24 dan peringatan T25 (Q-18 s.d. Q-22); diperbaiki setelah sesi sempat terputus.

## 2026-12-29 — Checkpoint 9: QA fase 3

- Tambah T16 (portabilitas), T17 (Cloudflare), T18 (server pratinjau), T19 (uji terhadap QA).
- Putaran pertama 5 gagal (Q-14 s.d. Q-17); semua diperbaiki. 19/19 lulus.
- Belum diuji di Windows asli, hanya simulasi autocrlf.

## 2026-12-29 — Checkpoint 8: cek ulang T13

- T13 lulus di `main`; laporan gagal 041126 adalah putaran sebelum perbaikan. Catatan menyesatkan dirapikan (Q-13).

## 2026-12-29 — Checkpoint 7: QA fase 2

- Tambah T13 (salah edit), T14 (aksesibilitas lanjutan), T15 (performa).
- Putaran pertama: 12 pemeriksaan T13 gagal (Q-08 s.d. Q-12); semua diperbaiki. T14 dan T15 lulus.
- CI kini juga menjalankan `npm run qa` (tanpa tugas browser).

## 2026-12-29 — Checkpoint 6: nomor telepon

- Pemilik memastikan nomor 62898 1389 448 dan memberi wewenang penuh untuk keputusan lanjutan.
- Tautan telepon diperbaiki, tombol WhatsApp diaktifkan, perbedaan nomor kini menggagalkan QA.
- Laporan QA usang dihapus (masih ada di riwayat git).

## 2026-12-29 — Checkpoint 5: QA

- Folder `qa/`: runner 12 tugas, laporan bertimestamp, indeks, checkpoint, daftar temuan.
- Putaran 1: 3 gagal, 1 peringatan. Putaran 2: tinggal peringatan telepon. Lihat `qa/FINDINGS.md`.

## 2026-12-29 — Checkpoint 4: teks antarmuka ke Markdown

- Semua label pindah ke `content/ui.md`; kunci yang hilang menggagalkan build.
- Bug ditemukan dan diperbaiki: beranda menampilkan teks `${esc(ui.route_now)}` (commit 6a3f6c1); tes kini menolak `${` di HTML.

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
