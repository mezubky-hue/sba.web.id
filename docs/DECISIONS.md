# Keputusan

## 1. Generator statis kecil tanpa dependensi (2026-12-28)

Kandidat utama Astro (dipakai situs lama). Tidak dipakai karena lingkungan pengerjaan tidak dapat memasang paket npm, sehingga tidak bisa dibangun dan diuji. Dipilih generator Node sendiri dengan marked dan js-yaml 3.x yang disalin ke `vendor/`.
Untung: tidak ada instalasi, build cepat, sedikit yang bisa usang. Rugi: tidak ada ekosistem plugin, pembaruan vendor manual.
Tinjau ulang bila perlu blog besar, multi-bahasa, atau komponen interaktif. Pindah ke Astro: `content/` bisa dipakai lagi.

## 2. Cloudflare Pages, tanpa Worker, tanpa R2

Sesuai permintaan. Semua halaman statis, aset ikut di deployment.

## 3. Formulir membuka aplikasi email

Tidak butuh akun atau layanan tambahan. Bisa diganti lewat `form_endpoint`.

## 4. Halaman /cv/

Tambahan: versi ringkas untuk dicetak atau disimpan PDF, dibuat dari data yang sama.
