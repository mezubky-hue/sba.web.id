// Pemeriksaan tanpa browser.
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { build } from "../../scripts/build.mjs";

const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (["node_modules", ".git", "dist"].includes(e.name) ? [] : walk(join(dir, e.name))) : [join(dir, e.name)]));
const pages = (ctx) => walk(ctx.dist).filter((f) => f.endsWith(".html")).map((f) => ({ name: relative(ctx.dist, f), html: readFileSync(f, "utf8") }));
const all = (ctx, t, name, test) => {
  const bad = pages(ctx).map((p) => [p.name, test(p)]).filter(([, problem]) => problem);
  t.check(name, bad.length === 0, bad.map(([n, p]) => `${n}: ${p}`).join("; "));
};

function unit(ctx, t) {
  const run = spawnSync(process.execPath, ["--test", "--test-reporter=tap", ...readdirSync(join(ctx.root, "tests")).map((f) => join("tests", f))], { cwd: ctx.root, encoding: "utf8" });
  const count = (key) => new RegExp(`^# ${key} (\\d+)`, "m").exec(run.stdout)?.[1] ?? "?";
  t.check("npm test", run.status === 0, `lulus ${count("pass")}, gagal ${count("fail")}`);
}

function budget(ctx, t) {
  const size = (f) => statSync(f).size;
  const files = walk(ctx.dist);
  const total = files.reduce((n, f) => n + size(f), 0);
  t.check("total dist di bawah 500 KB", total < 500_000, `${(total / 1024).toFixed(0)} KB, ${files.length} file`);
  const code = files.filter((f) => /\.(css|js)$/.test(f)).reduce((n, f) => n + size(f), 0);
  t.check("CSS + JS di bawah 30 KB", code < 30_000, `${(code / 1024).toFixed(1)} KB`);
  const html = Math.max(...files.filter((f) => f.endsWith(".html")).map(size));
  t.check("HTML terbesar di bawah 50 KB", html < 50_000, `${(html / 1024).toFixed(1)} KB`);
}

// Ubah salinan konten dan pastikan hasil build mengikuti.
function content(ctx, t) {
  const tmp = mkdtempSync(join(tmpdir(), "qa-content-"));
  const fresh = () => {
    rmSync(tmp, { recursive: true, force: true });
    for (const d of ["content", "src", "public"]) cpSync(join(ctx.root, d), join(tmp, d), { recursive: true });
  };
  const edit = (file, from, to) => {
    const path = join(tmp, file);
    const before = readFileSync(path, "utf8");
    if (!before.includes(from)) throw new Error(`${file}: teks uji "${from}" tidak ditemukan`);
    writeFileSync(path, before.replace(from, to));
  };
  const out = () => join(tmp, "dist");
  const read = (f) => readFileSync(join(out(), f), "utf8");
  const failsWith = (pattern) => {
    try {
      build(out(), tmp);
      return false;
    } catch (error) {
      return pattern.test(error.message);
    }
  };

  fresh();
  writeFileSync(join(tmp, "content/experience/2030-uji.md"), '---\nrole: Peran Uji\norganization: Organisasi Uji\nstart: "2030-01"\nend: ""\nstation: Stasiun Uji\nsummary: Ringkasan uji.\n---\n- butir uji\n');
  edit("content/ui.md", "route_heading: Rute sejauh ini", "route_heading: Judul Uji");
  build(out(), tmp);
  t.check("pekerjaan baru muncul di beranda, pengalaman, CV", ["index.html", "experience/index.html", "cv/index.html"].every((f) => read(f).includes("Peran Uji")));
  t.check("perubahan ui.md tampil", read("index.html").includes("Judul Uji"));

  fresh();
  writeFileSync(join(tmp, "content/experience/_draf.md"), "bukan frontmatter");
  t.check("file berawalan _ diabaikan", !failsWith(/./));

  fresh();
  edit("content/experience/2018-it-support.md", "role: IT Support", 'role: ""');
  t.check("field wajib kosong menggagalkan build dengan nama file", failsWith(/2018-it-support\.md.*role/));

  fresh();
  edit("content/ui.md", "menu: Menu\n", "");
  t.check("kunci ui.md yang hilang menggagalkan build", failsWith(/menu/));

  fresh();
  edit("content/pages/home.md", 'label: "IPK dari 4,00"', "label: IPK dari 4,00");
  t.check("teks berkoma tanpa kutip ditolak", failsWith(/terpotong/));

  fresh();
  edit("content/certifications/fcns.md", "issuer: Foresec", 'issuer: "<img src=x onerror=alert(1)>"');
  build(out(), tmp);
  t.check("HTML di frontmatter di-escape", !read("certifications/index.html").includes("<img src=x"));
  rmSync(tmp, { recursive: true, force: true });
}

function structure(ctx, t) {
  all(ctx, t, "tidak ada teks templat mentah", (p) => /\$\{|\bundefined\b|\[object Object\]/.exec(p.html)?.[0]);
  all(ctx, t, "atribut lang", (p) => !/<html lang="\w+">/.test(p.html) && "tidak ada");
  all(ctx, t, "tepat satu h1 dan satu main", (p) => (p.html.match(/<h1[ >]/g)?.length !== 1 || p.html.match(/<main[ >]/g)?.length !== 1) && "jumlah salah");
  all(ctx, t, "urutan heading tidak melompat", (p) => {
    const levels = [...p.html.matchAll(/<h([1-6])[ >]/g)].map((m) => Number(m[1]));
    const jump = levels.findIndex((l, i) => i && l > levels[i - 1] + 1);
    return jump > 0 && `h${levels[jump - 1]} ke h${levels[jump]}`;
  });
  all(ctx, t, "id unik", (p) => {
    const ids = [...p.html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    return ids.find((id, i) => ids.indexOf(id) !== i);
  });
  all(ctx, t, "setiap input punya label", (p) => [...p.html.matchAll(/<(?:input|textarea)[^>]*\sid="([^"]+)"/g)].find((m) => !p.html.includes(`for="${m[1]}"`))?.[1]);
}

function seo(ctx, t) {
  const get = (html, re) => re.exec(html)?.[1] ?? "";
  const indexed = (p) => p.name !== "404.html";
  all(ctx, t, "judul 10–65 karakter", (p) => {
    const n = get(p.html, /<title>([^<]*)/).replace(/&amp;/g, "&").length;
    return (n < 10 || n > 65) && `${n} karakter`;
  });
  all(ctx, t, "deskripsi 50–160 karakter", (p) => {
    const n = get(p.html, /name="description" content="([^"]*)/).length;
    return indexed(p) && (n < 50 || n > 160) && `${n} karakter`;
  });
  all(ctx, t, "canonical dan Open Graph", (p) => indexed(p) && !["rel=\"canonical\"", "og:title", "og:description", "og:image", "og:url"].every((k) => p.html.includes(k)) && "tidak lengkap");
  all(ctx, t, "404 noindex", (p) => !indexed(p) && !p.html.includes('content="noindex"') && "tidak ada");
  all(ctx, t, "JSON-LD valid", (p) => {
    try {
      return JSON.parse(get(p.html, /ld\+json">([^<]*)/))["@type"] !== "Person" && "bukan Person";
    } catch (error) {
      return error.message;
    }
  });
  const sitemap = readFileSync(join(ctx.dist, "sitemap.xml"), "utf8");
  t.check("sitemap memuat semua halaman terindeks", sitemap.match(/<loc>/g).length === pages(ctx).filter(indexed).length);
  t.check("gambar OG 1200×630", (() => { const b = readFileSync(join(ctx.dist, "og.png")); return b.readUInt32BE(16) === 1200 && b.readUInt32BE(20) === 630; })());
}

function links(ctx, t) {
  const external = new Set();
  all(ctx, t, "tautan, aset, dan jangkar internal tersedia", (p) => {
    for (const [, url] of p.html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (/^https?:/.test(url)) { if (!url.startsWith("https://sba.web.id")) external.add(url); continue; }
      if (/^(mailto|tel):/.test(url)) continue;
      const [path, hash] = url.split("#");
      const file = path ? join(ctx.dist, path.endsWith("/") ? `${path}index.html` : path) : join(ctx.dist, p.name);
      if (!existsSync(file)) return url;
      if (hash && !readFileSync(file, "utf8").includes(`id="${hash}"`)) return url;
    }
  });
  t.skip("tautan eksternal dapat dibuka", `periksa manual: ${[...external].join(", ")}`);
}

function security(ctx, t) {
  const headers = readFileSync(join(ctx.dist, "_headers"), "utf8");
  for (const h of ["Content-Security-Policy", "X-Content-Type-Options", "Referrer-Policy", "Strict-Transport-Security", "frame-ancestors 'none'"]) t.check(`header ${h}`, headers.includes(h));
  t.check("CSP tanpa unsafe-inline/eval", !/unsafe-(inline|eval)/.test(headers));
  const secret = /(AKIA[0-9A-Z]{16}|ghp_[A-Za-z0-9]{36}|-----BEGIN [A-Z ]*PRIVATE KEY|sk_live_[A-Za-z0-9]+)/;
  const hits = walk(ctx.root).filter((f) => !relative(ctx.root, f).startsWith("vendor") && !/\.(png|woff)$/.test(f) && secret.test(readFileSync(f, "utf8")));
  t.check("tidak ada pola rahasia di repo", hits.length === 0, hits.map((f) => relative(ctx.root, f)).join(", "));
}

function docs(ctx, t) {
  const broken = [];
  for (const f of walk(ctx.root).filter((x) => x.endsWith(".md") && !/^(content|vendor)/.test(relative(ctx.root, x)))) {
    for (const [, url] of readFileSync(f, "utf8").matchAll(/\]\(([^)#\s]+)/g)) {
      if (!/^(https?:|\/|mailto:)/.test(url) && !existsSync(join(dirname(f), url))) broken.push(`${relative(ctx.root, f)} → ${url}`);
    }
  }
  t.check("tautan antar dokumen valid", broken.length === 0, broken.join("; "));
  const tel = /phone_display: (.*)\n/.exec(readFileSync(join(ctx.root, "content/site.md"), "utf8"))[1].replace(/\D/g, "");
  const link = /phone_link: "?([+\d]*)/.exec(readFileSync(join(ctx.root, "content/site.md"), "utf8"))[1].replace(/\D/g, "");
  t.check("teks telepon sama dengan tautannya", tel === link, `teks ${tel}, tautan ${link}`);
  const wa = /^whatsapp: "?(\d*)/m.exec(readFileSync(join(ctx.root, "content/site.md"), "utf8"))?.[1];
  t.warn("nomor WhatsApp sama dengan telepon", !wa || wa === link, `WhatsApp ${wa}, telepon ${link}`);
}

export default [
  { id: "T01", title: "Tes otomatis", run: unit },
  { id: "T02", title: "Ukuran hasil build", run: budget },
  { id: "T03", title: "Konten Markdown", run: content },
  { id: "T04", title: "Struktur HTML", run: structure },
  { id: "T05", title: "SEO", run: seo },
  { id: "T06", title: "Tautan", run: links },
  { id: "T07", title: "Keamanan", run: security },
  { id: "T08", title: "Dokumen dan data", run: docs },
];
