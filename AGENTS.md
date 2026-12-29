# Brief untuk agent AI

Baca berurutan: **file ini → [docs/STATUS.md](docs/STATUS.md) → [docs/INDEX.md](docs/INDEX.md)**.

## Proyek

Rebuild sba.web.id (portofolio Salam Budiarto). Bahasa situs dan dokumentasi: Indonesia.

## Permintaan pemilik

- Semua data dari Markdown agar mudah diubah.
- Deploy Cloudflare Pages (Worker hanya bila perlu); aset ikut di Pages, tanpa R2.
- Biaya nol, tanpa kartu kredit, tanpa verifikasi nomor HP.
- Kerja langsung di `main`: commit dan push di tiap checkpoint.
- Nyaman bagi pengguna, profesional, mengikuti praktik terbaik.

## Aturan

1. Data hanya di `content/`. Jangan menulis data pribadi di template.
2. Jangan mengarang fakta (tanggal, jabatan, angka, sertifikat). Tanyakan pemilik.
3. Tanpa dependensi npm. Alasan di [docs/DECISIONS.md](docs/DECISIONS.md).
4. CSP ketat: tidak ada script atau style inline, tidak ada CDN.
5. `npm test` harus lulus sebelum commit.
6. Sebelum menyatakan pekerjaan selesai, jalankan `npm run qa` dan commit laporannya (lihat [qa/README.md](qa/README.md)). Mulai dari [qa/CHECKPOINT.md](qa/CHECKPOINT.md).

## Setiap checkpoint

1. `npm test && npm run build`
2. Tambah entri di `docs/LOG.md` (terbaru di atas).
3. Perbarui `docs/STATUS.md`; perbarui `docs/INDEX.md` bila ada file baru.
4. `git commit` lalu `git push origin main`.
