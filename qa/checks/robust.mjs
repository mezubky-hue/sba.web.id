// Fase 2: kesalahan input yang wajar saat pemilik mengedit Markdown.
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { build } from "../../scripts/build.mjs";

function input(ctx, t) {
  const tmp = mkdtempSync(join(tmpdir(), "qa-input-"));
  const fresh = () => {
    rmSync(tmp, { recursive: true, force: true });
    for (const d of ["content", "src", "public"]) cpSync(join(ctx.root, d), join(tmp, d), { recursive: true });
  };
  const set = (file, key, value) => {
    const path = join(tmp, file);
    const before = readFileSync(path, "utf8");
    const line = new RegExp(`^${key}:.*$`, "m");
    writeFileSync(path, line.test(before) ? before.replace(line, () => `${key}: ${value}`) : before.replace("---\n", () => `---\n${key}: ${value}\n`));
  };
  const attempt = () => {
    try {
      build(join(tmp, "dist"), tmp);
      return { ok: true, read: (f) => readFileSync(join(tmp, "dist", f), "utf8") };
    } catch (error) {
      return { ok: false, message: error.message };
    }
  };
  const rejects = (name, file, key, value) => {
    fresh();
    set(file, key, value);
    const r = attempt();
    // Pesan yang berguna menyebut file dan field.
    const clear = !r.ok && r.message.includes(file.split("/").pop()) && r.message.includes(key);
    t.check(name, clear, r.ok ? "build lolos tanpa peringatan" : r.message.split("\n")[0]);
  };
  const job = "content/experience/2018-it-support.md";

  rejects("bulan tidak valid ditolak", job, "start", '"2018-13"');
  rejects("tanggal yang tidak ada di kalender ditolak", job, "start", '"2018-02-30"');
  rejects("format tanggal bebas ditolak", job, "start", '"Juni 2018"');
  rejects("selesai sebelum mulai ditolak", job, "end", '"2001-01"');
  rejects("daftar keahlian bukan list ditolak", job, "skills", "Go, PHP");
  rejects("order bukan angka ditolak", "content/certifications/fcns.md", "order", "pertama");
  rejects("url javascript: ditolak", "content/certifications/fcns.md", "url", '"javascript:alert(1)"');
  rejects("url situs tanpa skema ditolak", "content/site.md", "url", "sba.web.id");
  rejects("form_endpoint non-https ditolak", "content/site.md", "form_endpoint", '"contoh"');
  rejects("nomor WhatsApp berformat salah ditolak", "content/site.md", "whatsapp", '"+62 898"');
  rejects("email tidak valid ditolak", "content/site.md", "email", "salah");

  fresh();
  for (const key of ["phone_display", "phone_link", "whatsapp", "birth"]) set("content/site.md", key, '""');
  let r = attempt();
  const clean = r.ok && ["index.html", "about/index.html", "contact/index.html", "cv/index.html"].every((f) => !/href="tel:"|<dd>(<a[^>]*>)?(<\/a>)?<\/dd>/.test(r.read(f)));
  t.check("telepon dan tanggal lahir boleh dikosongkan", clean, clean ? "" : r.ok ? "tersisa tautan atau baris kosong" : r.message);

  fresh();
  for (const d of ["experience", "education", "certifications", "services", "skills"]) for (const f of readdirSync(join(tmp, "content", d))) rmSync(join(tmp, "content", d, f));
  r = attempt();
  const headings = r.ok ? ["index.html", "about/index.html", "cv/index.html"].flatMap((f) => [...r.read(f).matchAll(/<h2[^>]*>[^<]*<\/h2>\s*(<div class="columns"><\/div>|<\/section>|<p><a|<p class="actions">|<ul class="plain"><\/ul>|<ol class="route"><\/ol>)/g)].map(() => f)) : [];
  t.check("koleksi kosong tidak menyisakan judul tanpa isi", r.ok && headings.length === 0, r.ok ? [...new Set(headings)].join(", ") : r.message);

  fresh();
  set(job, "station", `"${"SangatPanjang".repeat(4)}"`);
  set("content/site.md", "name", `"${"Nama".repeat(12)}"`);
  r = attempt();
  t.check("teks sangat panjang tetap ter-build", r.ok, r.message);
  if (r.ok) cpSync(join(tmp, "dist"), ctx.stress, { recursive: true });

  fresh();
  writeFileSync(join(tmp, "content/experience/crlf.md"), '\uFEFF---\r\nrole: CRLF\r\norganization: Uji\r\nstart: "2001-01"\r\nend: "2002-01"\r\nstation: Uji\r\nsummary: Uji.\r\n---\r\nisi\r\n');
  r = attempt();
  t.check("file Windows (BOM, CRLF) diterima", r.ok && r.read("experience/index.html").includes("CRLF"), r.message);
  rmSync(tmp, { recursive: true, force: true });
}

export default [{ id: "T13", title: "Ketahanan terhadap salah edit", run: input }];
