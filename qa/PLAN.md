# Rencana QA

Disusun 2026-12-29. Berlaku untuk fase 4 dan seterusnya; fase 1–3 dipetakan di tabel keterlacakan.

## 1. Tujuan dan ruang lingkup

Memastikan situs memenuhi permintaan pemilik, aman diedit lewat Markdown, dan siap di-deploy.
Di dalam lingkup: repo ini dan hasil build. Di luar lingkup sampai ada deploy: perilaku di Cloudflare.

## 2. Pendekatan: berbasis risiko

Risiko = peluang × dampak (1–3). Skor tinggi dikerjakan lebih dulu.

| ID | Risiko | P | D | Skor | Mitigasi |
|---|---|---|---|---|---|
| K1 | Data karier salah atau hilang saat migrasi | 2 | 3 | 6 | T25, M02 |
| K2 | Pemilik salah edit lalu situs rusak | 3 | 2 | 6 | T03, T13 |
| K3 | Pustaka atau alat CI usang / rentan | 2 | 2 | 4 | T22, M01 |
| K4 | Perubahan kode merusak jalur yang tidak dites | 2 | 2 | 4 | T21, T23 |
| K5 | Tampil rusak di perangkat tertentu | 2 | 2 | 4 | T09, T10, T14, M03 |
| K6 | Deploy gagal | 1 | 3 | 3 | T17, M05 |
| K7 | Kode mati dan dokumen menyimpang | 2 | 1 | 2 | T08, T20, T24, T26 |
| K8 | Pengunjung buntu saat skrip atau jaringan gagal | 2 | 3 | 6 | T28, T29 |
| K9 | Alur antarhalaman terputus | 1 | 3 | 3 | T27 |
| K10 | CI gagal saat pemilik mengubah isi secara sah | 3 | 2 | 6 | T30 |

## 3. Keterlacakan permintaan pemilik

| ID | Permintaan | Diuji oleh |
|---|---|---|
| R1 | Semua data dari Markdown, mudah diubah | T03, T13, T30 |
| R2 | Nyaman bagi pengguna | T09, T10, T11, T12, T14, T15, T27, T28, T29 |
| R3 | Deploy Cloudflare Pages, aset ikut, tanpa R2 | T02, T17 |
| R4 | Biaya nol, tanpa kartu kredit dan nomor HP | T16, T22 |
| R5 | Dokumentasi agar konteks tidak hilang | T08, T26 |
| R6 | Commit dan push tiap checkpoint | T26 |
| R7 | Profesional dan best practice | T01, T04, T05, T06, T07, T18, T19, T20, T21, T23, T24 |

## 4. Tugas fase 4

| ID | Isi | Ambang lulus |
|---|---|---|
| T20 | Analisis statis: sintaks JS, tipe skrip browser, lint dokumen | tanpa error |
| T21 | Cakupan tes otomatis (`src/`, `build.mjs`) | baris ≥ 90% |
| T22 | Rantai pasok: sidik jari `vendor/`, versi minimum aman, versi Actions | semua cocok |
| T23 | Build deterministik dan tes stabil 3 kali | identik |
| T24 | Kebersihan CSS: kelas terpakai dan terdefinisi | tanpa selisih |
| T25 | Fakta migrasi masih tampil (`qa/baseline/facts.json`) | peringatan bila hilang |
| T26 | Keterlacakan: tiap permintaan punya tugas yang ada | lengkap |

Manual (M01–M05): [MANUAL.md](MANUAL.md).

## Tugas fase 5

| ID | Isi | Ambang lulus |
|---|---|---|
| T27 | Perjalanan pengguna: menu dan semua tautan internal, di ponsel dan desktop, tombol kembali | semua sampai tujuan |
| T28 | Kondisi gagal: skrip, gaya, atau font tidak termuat; penyimpanan browser ditolak | situs tetap bisa dipakai |
| T29 | Formulir: pesan sangat panjang, layanan tidak menjawab, klik ganda | tidak buntu, tidak terkirim ganda |

## Tugas fase 6

| ID | Isi | Ambang lulus |
|---|---|---|
| T30 | Terapkan perubahan isi yang wajar lalu jalankan pemeriksaan seperti CI | semua tetap lulus |

## 5. Kriteria

- **Masuk:** `main` sinkron, `npm test` lulus.
- **Keluar:** tanpa GAGAL; tiap PERINGATAN dan DILEWATI punya alasan; temuan tercatat di `FINDINGS.md`; laporan berlaku di-commit.
- **Berhenti:** temuan K1 (data salah) yang hanya bisa diputuskan pemilik dicatat sebagai terbuka, tidak ditebak.

## 6. Tingkat keparahan

Kritis (situs tidak bisa dipakai atau data salah), Sedang (fitur terganggu), Ringan (kerapian).

## 7. Sengaja tidak dilakukan

Uji beban (situs statis di CDN) dan perbandingan screenshot di CI (hasil render berbeda antar mesin).
