# Checkpoint QA

Dibuat otomatis. Jangan diedit manual.

Laporan: [2026-12-29_042525_qa-penuh.md](results/2026-12-29_042525_qa-penuh.md)
Waktu: 2026-12-29 04:25 WIB. Commit: 0b9519f + perubahan belum di-commit. Hasil: **GAGAL** (26/26 tugas).

## Tugas

- [x] T01 Tes otomatis: LULUS (04:25)
- [x] T02 Ukuran hasil build: LULUS (04:25)
- [x] T03 Konten Markdown: LULUS (04:25)
- [x] T04 Struktur HTML: LULUS (04:25)
- [x] T05 SEO: LULUS (04:25)
- [x] T06 Tautan: LULUS (04:25)
- [x] T07 Keamanan: LULUS (04:25)
- [x] T08 Dokumen dan data: LULUS (04:25)
- [x] T09 Tata letak lintas ukuran dan tema: LULUS (04:25)
- [x] T10 Aksesibilitas: LULUS (04:25)
- [x] T11 Fungsi interaktif: LULUS (04:25)
- [x] T12 Cetak CV: LULUS (04:25)
- [x] T13 Ketahanan terhadap salah edit: LULUS (04:25)
- [x] T14 Aksesibilitas lanjutan: LULUS (04:25)
- [x] T15 Performa dan respons server: LULUS (04:25)
- [x] T16 Portabilitas repo: LULUS (04:25)
- [x] T17 Kesiapan Cloudflare: LULUS (04:25)
- [x] T18 Server pratinjau: LULUS (04:25)
- [x] T19 Uji terhadap QA sendiri: LULUS (04:25)
- [x] T20 Analisis statis: GAGAL (04:25)
- [x] T21 Cakupan tes: LULUS (04:25)
- [x] T22 Rantai pasok: GAGAL (04:25)
- [x] T23 Determinisme dan stabilitas: LULUS (04:25)
- [x] T24 Kebersihan CSS: GAGAL (04:25)
- [x] T25 Fakta migrasi: PERINGATAN (04:25)
- [x] T26 Keterlacakan: LULUS (04:25)

## Temuan terbuka

| Hasil | Pemeriksaan | Catatan |
|---|---|---|
| GAGAL | tipe skrip browser (tsc --checkJs) | src/app.js(3,12): error TS7006: Parameter 's' implicitly has an 'any' type.; src/app.js(9,81): error TS2339: Property 'content' does not exist on type 'Element'.; src/app.js(29,16): error TS7006: Parameter 'open' implicitly has an 'any' type.; src/app.js(65,42): error TS7006: Parameter 'event' implicitly has an 'any' type.; src/app.js(71,69): error TS2345: Argument of type 'FormDataEntryValue \| null' is not assignable to parameter of type 'string \| number \| boolean'. |
| GAGAL | lint dokumen (markdownlint) | AGENTS.md:5 error MD022/blanks-around-headings Headings should be surrounded by blank lines [Expected: 1; Actual: 0; Below] [Context: "## Proyek"]; AGENTS.md:8 error MD022/blanks-around-headings Headings should be surrounded by blank lines [Expected: 1; Actual: 0; Below] [Context: "## Permintaan pemilik"]; AGENTS.md:9 error MD032/blanks-around-lists Lists should be surrounded by blank lines [Context: "- Semua data dari Markdown aga..."]; AGENTS.md:15 error MD022/blanks-around-headings Headings should be surrounded by blank lines [Expected: 1; Actual: 0; Below] [Context: "## Aturan"]; AGENTS.md:16 error MD032/blanks-around-lists Lists should be surrounded by blank lines [Context: "1. Data hanya di `content/`. J..."] |
| GAGAL | actions/checkout minimal v7 | dipakai v4 |
| GAGAL | actions/setup-node minimal v7 | dipakai v4 |
| GAGAL | tiap kelas di HTML punya aturan atau dipakai skrip | route-block |
| PERINGATAN | fakta situs lama masih tampil di experience/index.html | 31 Desember 2019; 31 Desember 2021; 4 Juni 2018; 23 November 2019 |

## Langkah berikutnya

Tindak lanjuti temuan di bawah, lalu jalankan `npm run qa`. Riwayatnya di [FINDINGS.md](FINDINGS.md).
