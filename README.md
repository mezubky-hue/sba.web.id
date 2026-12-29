# sba.web.id

Portofolio Salam Budiarto. Situs statis, seluruh data dari Markdown, di-deploy ke Cloudflare.

## Mulai cepat

Perlu Node.js 22 atau lebih baru. Tidak perlu `npm install`.

```bash
npm run dev     # pratinjau di http://localhost:4321
npm test        # tes otomatis
npm run build   # hasil di dist/
npm run qa      # QA lengkap, laporan di qa/results/
```

## Mengubah isi

Edit file di `content/`, commit, push. Panduan: [docs/CONTENT-GUIDE.md](docs/CONTENT-GUIDE.md).

## Deploy

Cloudflare Pages: build command `npm run build`, output directory `dist`. Detail: [docs/DEPLOY.md](docs/DEPLOY.md).

## Dokumentasi

Indeks lengkap: [docs/INDEX.md](docs/INDEX.md). Agent AI mulai dari [AGENTS.md](AGENTS.md).

## Lisensi pihak ketiga

marked dan js-yaml (MIT, di `vendor/`), font Source Sans 3 (SIL OFL, `public/fonts/OFL.txt`).
