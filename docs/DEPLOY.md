# Deploy ke Cloudflare

## Pages lewat Git (disarankan untuk repo ini)

1. Dashboard Cloudflare → Workers & Pages → Create → Pages → Connect to Git → `mezubky-hue/sba.web.id`.
2. Production branch `main`, build command `npm run build`, output `dist`. Versi Node dibaca dari `.nvmrc`.
3. Deploy, lalu periksa alamat `*.pages.dev`.
4. Pindahkan domain: lepaskan `sba.web.id` dari proyek lama, lalu tambahkan di proyek baru → Custom domains.

Setiap push ke `main` akan deploy otomatis. Rollback: menu Deployments → pilih deployment lama → Rollback.

## Pages lewat CLI (unggah langsung)

```bash
npm run build
npx wrangler pages deploy dist --project-name sba-web-id
```

Proyek unggah langsung tidak bisa diubah menjadi proyek Git di kemudian hari; pilih salah satu.

## Alternatif: Workers Static Assets

Dokumentasi Pages (diperbarui 28 November 2026) menyarankan Workers untuk situs baru: <https://developers.cloudflare.com/pages/>
Pages tetap dipakai di sini sesuai permintaan pemilik. Untuk memakai Workers:

```bash
npm run build
npx wrangler deploy --config deploy/wrangler.workers.toml
```

Belum diuji dengan Wrangler.

## Setelah deploy

- [ ] Semua halaman terbuka; alamat acak menampilkan 404.
- [ ] Tombol tema, menu ponsel, salin email, cetak CV berfungsi.
- [ ] Konsol browser bebas error CSP. (Fitur yang menyisipkan script, mis. Web Analytics, perlu ditambahkan ke CSP di `scripts/build.mjs`.)
- [ ] `/sitemap.xml` terbuka.
