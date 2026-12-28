# Checkpoint QA

Dibuat otomatis. Jangan diedit manual.

Laporan: [2026-12-29_041644_qa-penuh.md](results/2026-12-29_041644_qa-penuh.md)
Waktu: 2026-12-29 04:16 WIB. Commit: 33d1d9d + perubahan belum di-commit. Hasil: **GAGAL** (19/19 tugas).

## Tugas
- [x] T01 Tes otomatis: LULUS (04:16)
- [x] T02 Ukuran hasil build: LULUS (04:16)
- [x] T03 Konten Markdown: LULUS (04:16)
- [x] T04 Struktur HTML: LULUS (04:16)
- [x] T05 SEO: LULUS (04:16)
- [x] T06 Tautan: LULUS (04:16)
- [x] T07 Keamanan: LULUS (04:16)
- [x] T08 Dokumen dan data: LULUS (04:16)
- [x] T09 Tata letak lintas ukuran dan tema: LULUS (04:16)
- [x] T10 Aksesibilitas: LULUS (04:16)
- [x] T11 Fungsi interaktif: LULUS (04:16)
- [x] T12 Cetak CV: LULUS (04:16)
- [x] T13 Ketahanan terhadap salah edit: LULUS (04:16)
- [x] T14 Aksesibilitas lanjutan: LULUS (04:16)
- [x] T15 Performa dan respons server: LULUS (04:16)
- [x] T16 Portabilitas repo: GAGAL (04:16)
- [x] T17 Kesiapan Cloudflare: LULUS (04:16)
- [x] T18 Server pratinjau: GAGAL (04:16)
- [x] T19 Uji terhadap QA sendiri: LULUS (04:16)

## Temuan terbuka
| Hasil | Pemeriksaan | Catatan |
|---|---|---|
| GAGAL | folder dengan spasi dan #: tes dan build | not ok 9 - indeks dan checkpoint QA sesuai isi qa/results |
| GAGAL | checkout gaya Windows (autocrlf): tes dan build | not ok 9 - indeks dan checkpoint QA sesuai isi qa/results |
| GAGAL | versi Node yang diklaim sama dengan yang diuji | engines >=18, .nvmrc 22 |
| GAGAL | tidak bisa keluar folder: /..%2f..%2fpackage.json | status 200 |
| GAGAL | URL rusak tidak mematikan server | status 500 |

## Langkah berikutnya
Tindak lanjuti temuan di bawah, lalu jalankan `npm run qa`. Riwayatnya di [FINDINGS.md](FINDINGS.md).
