# Checkpoint QA

Dibuat otomatis. Jangan diedit manual.

Laporan: [2026-12-29_041126_qa-penuh.md](results/2026-12-29_041126_qa-penuh.md)
Waktu: 2026-12-29 04:11 WIB. Commit: 13390e6 + perubahan belum di-commit. Hasil: **GAGAL** (15/15 tugas).

## Tugas
- [x] T01 Tes otomatis: LULUS (04:11)
- [x] T02 Ukuran hasil build: LULUS (04:11)
- [x] T03 Konten Markdown: LULUS (04:11)
- [x] T04 Struktur HTML: LULUS (04:11)
- [x] T05 SEO: LULUS (04:11)
- [x] T06 Tautan: LULUS (04:11)
- [x] T07 Keamanan: LULUS (04:11)
- [x] T08 Dokumen dan data: LULUS (04:11)
- [x] T09 Tata letak lintas ukuran dan tema: LULUS (04:11)
- [x] T10 Aksesibilitas: LULUS (04:11)
- [x] T11 Fungsi interaktif: LULUS (04:11)
- [x] T12 Cetak CV: LULUS (04:11)
- [x] T13 Ketahanan terhadap salah edit: GAGAL (04:11)
- [x] T14 Aksesibilitas lanjutan: LULUS (04:11)
- [x] T15 Performa dan respons server: LULUS (04:11)

## Temuan terbuka
| Hasil | Pemeriksaan | Catatan |
|---|---|---|
| GAGAL | bulan tidak valid ditolak | build lolos tanpa peringatan |
| GAGAL | format tanggal bebas ditolak | build lolos tanpa peringatan |
| GAGAL | selesai sebelum mulai ditolak | build lolos tanpa peringatan |
| GAGAL | daftar keahlian bukan list ditolak | items.map is not a function |
| GAGAL | order bukan angka ditolak | build lolos tanpa peringatan |
| GAGAL | url javascript: ditolak | build lolos tanpa peringatan |
| GAGAL | url situs tanpa skema ditolak | Invalid URL |
| GAGAL | form_endpoint non-https ditolak | Invalid URL |
| GAGAL | nomor WhatsApp berformat salah ditolak | build lolos tanpa peringatan |
| GAGAL | email tidak valid ditolak | build lolos tanpa peringatan |
| GAGAL | telepon dan tanggal lahir boleh dikosongkan | tersisa tautan atau baris kosong |
| GAGAL | koleksi kosong tidak menyisakan judul tanpa isi | index.html, about/index.html, cv/index.html |

## Langkah berikutnya
Tindak lanjuti temuan di bawah, lalu jalankan `npm run qa`. Riwayatnya di [FINDINGS.md](FINDINGS.md).
