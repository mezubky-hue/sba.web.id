# Mengubah isi

Setiap file: frontmatter YAML di antara `---`, lalu teks Markdown. Bisa diedit langsung dari web GitHub.

| Ingin mengubah | File |
|---|---|
| Nama, peran, email, telepon, menu, tautan sosial | `content/site.md` |
| Slogan dan angka di beranda | `content/pages/home.md` |
| Pekerjaan | `content/experience/` |
| Pendidikan | `content/education/` |
| Sertifikat | `content/certifications/` |
| Keahlian | `content/skills/` |
| Judul bagian, tombol, label, pesan, nama bulan | `content/ui.md` |

## Menambah pekerjaan

Buat `content/experience/2027-nama.md`:

```markdown
---
role: Backend Engineer
organization: PT Contoh
start: "2027-01"
end: ""
station: Contoh
summary: Satu kalimat ringkas.
skills: [Go, PostgreSQL]
---
### Tanggung jawab
- ...
```

`end: ""` berarti masih berjalan. `station` adalah label pendek di "Rute sejauh ini" (usahakan 2–3 kata). Isi `end` pada pekerjaan sebelumnya.

## Menambah sertifikat

Wajib: `title`, `issuer`, `order` (urutan). Opsional: `year`, `number`, `result`, `url`.

## Aturan penting

- Ubah hanya `content/`. Folder `tests/fixtures/` adalah data uji dan tidak tampil di situs.

- Tanggal: `"TTTT"`, `"TTTT-BB"`, atau `"TTTT-BB-HH"`; `end` tidak boleh lebih awal dari `start`.
- `whatsapp`: angka saja, diawali kode negara. Tautan harus `http(s)`, `form_endpoint` harus `https`.
- `phone_display`, `whatsapp`, dan `birth` boleh dikosongkan.
- Teks yang mengandung koma di dalam `{ ... }` atau `[ ... ]` harus diberi tanda kutip.
- Nomor dan tanggal beri tanda kutip.
- `group` pada skills: `teknis`, `proyek`, atau `nonteknis`.
- File berawalan `_` diabaikan (draf).
- Jika build gagal, pesan error menyebut file dan field-nya.
