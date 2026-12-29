# Checkpoint QA

Dibuat otomatis. Jangan diedit manual.

Laporan: [2026-12-29_200602_qa-penuh.md](results/2026-12-29_200602_qa-penuh.md)
Waktu: 2026-12-29 20:06 WIB. Commit: 860bc28. Hasil: **GAGAL** (29/29 tugas).

## Tugas

- [x] T01 Tes otomatis: LULUS (20:06)
- [x] T02 Ukuran hasil build: LULUS (20:06)
- [x] T03 Konten Markdown: LULUS (20:06)
- [x] T04 Struktur HTML: LULUS (20:06)
- [x] T05 SEO: LULUS (20:06)
- [x] T06 Tautan: LULUS (20:06)
- [x] T07 Keamanan: LULUS (20:06)
- [x] T08 Dokumen dan data: LULUS (20:06)
- [x] T09 Tata letak lintas ukuran dan tema: LULUS (20:06)
- [x] T10 Aksesibilitas: LULUS (20:06)
- [x] T11 Fungsi interaktif: LULUS (20:06)
- [x] T12 Cetak CV: LULUS (20:06)
- [x] T13 Ketahanan terhadap salah edit: LULUS (20:06)
- [x] T14 Aksesibilitas lanjutan: LULUS (20:06)
- [x] T15 Performa dan respons server: LULUS (20:06)
- [x] T16 Portabilitas repo: LULUS (20:06)
- [x] T17 Kesiapan Cloudflare: LULUS (20:06)
- [x] T18 Server pratinjau: LULUS (20:06)
- [x] T19 Uji terhadap QA sendiri: LULUS (20:06)
- [x] T20 Analisis statis: LULUS (20:06)
- [x] T21 Cakupan tes: LULUS (20:06)
- [x] T22 Rantai pasok: LULUS (20:06)
- [x] T23 Determinisme dan stabilitas: LULUS (20:06)
- [x] T24 Kebersihan CSS: LULUS (20:06)
- [x] T25 Fakta migrasi: LULUS (20:06)
- [x] T26 Keterlacakan: LULUS (20:06)
- [x] T27 Perjalanan pengguna: LULUS (20:06)
- [x] T28 Kondisi gagal: GAGAL (20:06)
- [x] T29 Formulir di kondisi sulit: GAGAL (20:06)

## Temuan terbuka

| Hasil | Pemeriksaan | Catatan |
|---|---|---|
| GAGAL | skrip utama gagal dimuat: menu tetap bisa diakses |  |
| GAGAL | pesan pendek: isi email utuh |  |
| GAGAL | pesan panjang: tautan email tidak melebihi 2000 karakter | 0 karakter |
| GAGAL | pesan panjang: isi lengkap disalin ke papan klip | 23 karakter |
| GAGAL | klik ganda tidak mengirim dua kali | 2 permintaan |
| GAGAL | layanan tidak menjawab: pesan gagal tampil, tombol aktif lagi, isian tidak hilang | tombol terkunci: Mengirim pesan… |

## Langkah berikutnya

Tindak lanjuti temuan di bawah, lalu jalankan `npm run qa`. Riwayatnya di [FINDINGS.md](FINDINGS.md).
