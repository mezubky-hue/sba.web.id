# Indeks repo

| Path | Isi |
|---|---|
| `AGENTS.md`, `CLAUDE.md` | Brief dan aturan untuk agent |
| `.markdownlint-cli2.jsonc` | Aturan lint dokumen |
| `.gitattributes` | Akhiri baris LF di semua sistem |
| `README.md` | Ringkasan dan mulai cepat |
| `content/site.md` | Data global: identitas, kontak, menu |
| `content/ui.md` | Semua teks antarmuka |
| `content/pages/` | Teks tiap halaman |
| `content/experience/`, `content/education/` | Riwayat kerja dan pendidikan |
| `content/certifications/`, `content/services/`, `content/skills/` | Sertifikasi, layanan, kemampuan |
| `src/content.mjs` | Membaca dan memvalidasi Markdown |
| `src/templates.mjs` | HTML semua halaman |
| `src/styles.css` | Desain, tema, cetak |
| `src/app.js` | Menu, tema, salin email, cetak, formulir |
| `src/theme.js` | Terapkan tema sebelum render |
| `scripts/build.mjs` | Build ke `dist/`, sitemap, `_headers`, `_redirects` |
| `scripts/serve.mjs` | Server pratinjau lokal |
| `scripts/make-images.mjs` | Buat ulang gambar OG dan ikon (perlu Playwright) |
| `tests/build.test.mjs` | Tes otomatis |
| `qa/PLAN.md` | Rencana QA: risiko, keterlacakan, kriteria |
| `qa/README.md` | Cara menjalankan dan aturan QA |
| `qa/INDEX.md` | Daftar laporan, mana berlaku dan mana usang |
| `qa/CHECKPOINT.md` | Titik terakhir QA dan temuan terbuka |
| `qa/FINDINGS.md` | Riwayat temuan dan perbaikannya |
| `qa/run.mjs`, `qa/lib.mjs` | Runner QA dan format laporan |
| `qa/checks/static.mjs`, `qa/checks/browser.mjs` | Isi pemeriksaan |
| `qa/checks/robust.mjs`, `qa/checks/advanced.mjs` | Fase 2: salah edit, aksesibilitas lanjutan, performa |
| `qa/checks/portability.mjs` | Fase 3: portabilitas, Cloudflare, server, uji QA |
| `qa/checks/assurance.mjs` | Fase 4 sesuai rencana |
| `qa/checks/journeys.mjs` | Fase 5: perjalanan pengguna dan kondisi gagal |
| `qa/checks/editing.mjs` | Fase 6: edit sah tidak menggagalkan CI |
| `qa/fixture.mjs` | Menyiapkan data uji tetap |
| `tests/fixtures/content/` | Salinan isi untuk tes perilaku; tidak tampil di situs |
| `qa/baseline/facts.json` | Fakta dari situs lama sebagai pembanding |
| `qa/MANUAL.md` | Daftar uji manual untuk pemilik |
| `vendor/manifest.json` | Versi dan sidik jari pustaka |
| `qa/results/` | Laporan berawalan waktu WIB |
| `public/` | Aset disalin apa adanya (font, ikon, gambar OG) |
| `vendor/` | marked, js-yaml |
| `wrangler.toml` | Konfigurasi Cloudflare Pages |
| `deploy/wrangler.workers.toml` | Alternatif Cloudflare Workers |
| `.github/workflows/ci.yml` | Tes dan build di tiap push |
| `docs/STATUS.md` | Keadaan sekarang dan pekerjaan tertunda |
| `docs/LOG.md` | Riwayat pekerjaan |
| `docs/ARCHITECTURE.md` | Alur build |
| `docs/CONTENT-GUIDE.md` | Cara mengubah isi |
| `docs/DEPLOY.md` | Deploy ke Cloudflare |
| `docs/DESIGN.md` | Token dan keputusan visual |
| `docs/DECISIONS.md` | Keputusan teknis dan alasannya |
| `docs/MIGRATION.md` | Inventaris situs lama dan celah data |
