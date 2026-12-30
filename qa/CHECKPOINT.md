# Checkpoint QA

Dibuat otomatis. Jangan diedit manual.

Laporan: [2026-12-30_082119_qa-penuh.md](results/2026-12-30_082119_qa-penuh.md)
Waktu: 2026-12-30 08:21 WIB. Commit: 1fefc31. Hasil: **GAGAL** (30/30 tugas).

## Tugas

- [x] T01 Tes otomatis: GAGAL (08:21)
- [x] T02 Ukuran hasil build: LULUS (08:21)
- [x] T03 Konten Markdown: LULUS (08:21)
- [x] T04 Struktur HTML: LULUS (08:21)
- [x] T05 SEO: LULUS (08:21)
- [x] T06 Tautan: LULUS (08:21)
- [x] T07 Keamanan: LULUS (08:21)
- [x] T08 Dokumen dan data: LULUS (08:21)
- [x] T09 Tata letak lintas ukuran dan tema: LULUS (08:21)
- [x] T10 Aksesibilitas: LULUS (08:21)
- [x] T11 Fungsi interaktif: LULUS (08:21)
- [x] T12 Cetak CV: LULUS (08:21)
- [x] T13 Ketahanan terhadap salah edit: LULUS (08:21)
- [x] T14 Aksesibilitas lanjutan: LULUS (08:21)
- [x] T15 Performa dan respons server: LULUS (08:21)
- [x] T16 Portabilitas repo: GAGAL (08:21)
- [x] T17 Kesiapan Cloudflare: LULUS (08:21)
- [x] T18 Server pratinjau: LULUS (08:21)
- [x] T19 Uji terhadap QA sendiri: GAGAL (08:21)
- [x] T20 Analisis statis: LULUS (08:21)
- [x] T21 Cakupan tes: LULUS (08:21)
- [x] T22 Rantai pasok: LULUS (08:21)
- [x] T23 Determinisme dan stabilitas: GAGAL (08:21)
- [x] T24 Kebersihan CSS: LULUS (08:21)
- [x] T25 Fakta migrasi: LULUS (08:21)
- [x] T26 Keterlacakan: LULUS (08:21)
- [x] T27 Perjalanan pengguna: LULUS (08:21)
- [x] T28 Kondisi gagal: LULUS (08:21)
- [x] T29 Formulir di kondisi sulit: LULUS (08:21)
- [x] T30 Edit sah tidak menggagalkan CI: LULUS (08:21)

## Temuan terbuka

| Hasil | Pemeriksaan | Catatan |
|---|---|---|
| GAGAL | npm test | lulus 10, gagal 1 |
| GAGAL | folder dengan spasi dan #: tes dan build | not ok 2 - tests/fixtures |
| GAGAL | checkout gaya Windows (autocrlf): tes dan build | not ok 2 - tests/fixtures |
| GAGAL | T05 menangkap deskripsi terlalu pendek |  |
| GAGAL | tes otomatis stabil 3 kali | 1, 1, 1 |

## Langkah berikutnya

Tindak lanjuti temuan di bawah, lalu jalankan `npm run qa`. Riwayatnya di [FINDINGS.md](FINDINGS.md).
