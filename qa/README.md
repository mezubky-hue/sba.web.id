# QA

```bash
npm run qa                        # 30 tugas penuh
npm run qa -- --only=T09,T10      # sebagian (laporan "parsial-…")
npm run qa:index                  # bangun ulang INDEX.md dan CHECKPOINT.md
npm run qa -- --prune             # hapus laporan yang ditandai USANG
```

Tugas browser (T09–T12, T14, T15) perlu Playwright + Chromium. Bila tidak terpasang global, set `PLAYWRIGHT_PATH`. Tanpa Playwright, tugas itu tercatat DILEWATI (bukan lulus).

## Aturan

- Pemeriksaan yang butuh nilai tertentu memakai `tests/fixtures/content`, bukan isi asli.
- Batas yang bergantung pada panjang isi hanya PERINGATAN.

- Nama laporan: `results/YYYY-MM-DD_HHMMSS_qa-<cakupan>.md`, waktu WIB.
- Laporan ditulis ulang setelah setiap tugas. Jika terputus, statusnya `BERJALAN`: jalankan ulang.
- **BERLAKU:** laporan selesai terbaru untuk cakupannya. **USANG:** sudah digantikan, aman dihapus (riwayat tetap ada di git).
- Laporan tidak diedit manual. Temuan dan tindak lanjutnya dicatat di `FINDINGS.md`.
- Temuan baru yang bisa diotomatiskan harus ditambahkan sebagai pemeriksaan di `checks/`.
- Commit laporan setelah kode yang diuji di-commit, agar hash-nya akurat.

| Hasil | Arti |
|---|---|
| LULUS | sesuai |
| GAGAL | harus diperbaiki; runner keluar dengan kode 1 |
| PERINGATAN | perlu keputusan pemilik |
| DILEWATI | tidak diuji |
