# Checkpoint QA

Dibuat otomatis. Jangan diedit manual.

Laporan: [2026-12-30_082017_qa-penuh.md](results/2026-12-30_082017_qa-penuh.md)
Waktu: 2026-12-30 08:20 WIB. Commit: aef1971. Hasil: **GAGAL** (30/30 tugas).

## Tugas

- [x] T01 Tes otomatis: LULUS (08:20)
- [x] T02 Ukuran hasil build: LULUS (08:20)
- [x] T03 Konten Markdown: LULUS (08:20)
- [x] T04 Struktur HTML: LULUS (08:20)
- [x] T05 SEO: LULUS (08:20)
- [x] T06 Tautan: LULUS (08:20)
- [x] T07 Keamanan: LULUS (08:20)
- [x] T08 Dokumen dan data: LULUS (08:20)
- [x] T09 Tata letak lintas ukuran dan tema: LULUS (08:20)
- [x] T10 Aksesibilitas: LULUS (08:20)
- [x] T11 Fungsi interaktif: LULUS (08:20)
- [x] T12 Cetak CV: LULUS (08:20)
- [x] T13 Ketahanan terhadap salah edit: LULUS (08:20)
- [x] T14 Aksesibilitas lanjutan: LULUS (08:20)
- [x] T15 Performa dan respons server: LULUS (08:20)
- [x] T16 Portabilitas repo: LULUS (08:20)
- [x] T17 Kesiapan Cloudflare: LULUS (08:20)
- [x] T18 Server pratinjau: LULUS (08:20)
- [x] T19 Uji terhadap QA sendiri: LULUS (08:20)
- [x] T20 Analisis statis: LULUS (08:20)
- [x] T21 Cakupan tes: LULUS (08:20)
- [x] T22 Rantai pasok: LULUS (08:20)
- [x] T23 Determinisme dan stabilitas: LULUS (08:20)
- [x] T24 Kebersihan CSS: LULUS (08:20)
- [x] T25 Fakta migrasi: LULUS (08:20)
- [x] T26 Keterlacakan: LULUS (08:20)
- [x] T27 Perjalanan pengguna: LULUS (08:20)
- [x] T28 Kondisi gagal: LULUS (08:20)
- [x] T29 Formulir di kondisi sulit: LULUS (08:20)
- [x] T30 Edit sah tidak menggagalkan CI: GAGAL (08:20)

## Temuan terbuka

| Hasil | Pemeriksaan | Catatan |
|---|---|---|
| GAGAL | sah: ganti pekerjaan dan sertifikat | T03: ENOENT: no such file or directory, open '/tmp/qa-content-GGLQTm/content/experience/2018-it-support.md'; T13: ENOENT: no such file or directory, open '/tmp/qa-input-5xvSVF/content/experience/2018-it-support.md' |
| GAGAL | sah: ubah nama, judul bagian, dan angka fakta | tes: label fakta tampil utuh; T03: content/ui.md: teks uji "route_heading: Rute sejauh ini" tidak ditemukan |
| GAGAL | sah: ganti domain | tes: URL situs lama tetap ada di sitemap |

## Langkah berikutnya

Tindak lanjuti temuan di bawah, lalu jalankan `npm run qa`. Riwayatnya di [FINDINGS.md](FINDINGS.md).
