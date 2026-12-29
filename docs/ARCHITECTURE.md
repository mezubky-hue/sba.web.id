# Arsitektur

`content/*.md` → `src/content.mjs` (parse + validasi) → `src/templates.mjs` (HTML) → `scripts/build.mjs` → `dist/`

- Frontmatter YAML memakai skema JSON, sehingga tanggal tetap berupa teks.
- Field wajib yang kosong menggagalkan build dengan nama file dan field.
- CSS dan JS diberi nama ber-hash, di-cache setahun (`immutable`).
- `_headers` (CSP dan lainnya), `_redirects`, `sitemap.xml`, `robots.txt` dibuat saat build.
- Rute: `/`, `/about/`, `/skills/`, `/experience/`, `/certifications/`, `/contact/`, `/cv/`, dan `404.html`.
- Tidak ada server, database, atau Worker.

Menambah halaman: buat `content/pages/x.md`, tulis fungsi di `templates.mjs`, daftarkan di `ROUTES` (`build.mjs`), tambahkan ke `nav` bila perlu.

## Formulir kontak

Pesan yang tautannya melebihi 2000 karakter disalin ke papan klip. Pengiriman ke endpoint dibatalkan setelah 15 detik.

`form_endpoint` kosong: membuka aplikasi email pengunjung (tidak ada data yang dikirim situs). Diisi: `POST` multipart dengan header `Accept: application/json`; CSP otomatis mengizinkan domain tersebut. Layanan yang butuh kunci tersembunyi memerlukan field tambahan di template.
