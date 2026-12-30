import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "../scripts/build.mjs";
import { fixtureRoot } from "../qa/fixture.mjs";
import { loadContent } from "../src/content.mjs";
import { classify, listReports, renderCheckpoint, renderIndex } from "../qa/lib.mjs";
import { parseDocument } from "../src/content.mjs";
import { esc, period } from "../src/templates.mjs";

let out, routes;
before(() => ({ out, routes } = build(mkdtempSync(join(tmpdir(), "sba-")))));
after(() => rmSync(out, { recursive: true, force: true }));

const html = () => [...routes.map((r) => `${r}index.html`), "404.html"].map((f) => [f, readFileSync(join(out, f), "utf8")]);

test("setiap halaman punya satu h1, judul, deskripsi, dan tidak ada nilai bocor", () => {
  for (const [file, page] of html()) {
    assert.equal(page.match(/<h1[ >]/g)?.length, 1, `${file}: jumlah h1`);
    assert.match(page, /<title>[^<]+<\/title>/, file);
    assert.match(page, /<meta name="description" content="[^"]+">/, file);
    assert.doesNotMatch(page, /\bundefined\b|\[object Object\]|>NaN<|\$\{/, file);
  }
});

test("semua tautan dan aset internal tersedia", () => {
  for (const [file, page] of html()) {
    for (const [, url] of page.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
      const target = join(out, url.endsWith("/") ? `${url}index.html` : url);
      assert.ok(existsSync(target), `${file}: tautan rusak ${url}`);
    }
  }
});

test("CSP dipatuhi: tidak ada script atau style inline", () => {
  for (const [file, page] of html()) {
    assert.doesNotMatch(page, /<script(?![^>]*\b(src=|type="application\/ld\+json"))/, file);
    assert.doesNotMatch(page, /<style|\sstyle="|\son\w+="/, file);
  }
});

test("URL situs lama tetap ada di sitemap", () => {
  const sitemap = readFileSync(join(out, "sitemap.xml"), "utf8");
  const { url } = loadContent(fileURLToPath(new URL("..", import.meta.url))).site;
  for (const path of ["/", "/about/", "/skills/", "/experience/", "/certifications/", "/contact/"]) {
    assert.ok(sitemap.includes(`<loc>${new URL(path, url).href}</loc>`), path);
  }
});

test("setiap file konten koleksi ikut tampil", () => {
  const all = html().map(([, p]) => p).join("");
  const root = new URL("../content/", import.meta.url);
  for (const [dir, field] of [["experience", "role"], ["certifications", "title"], ["education", "degree"], ["skills", "title"], ["services", "title"]]) {
    for (const f of readdirSync(new URL(`${dir}/`, root)).filter((n) => !n.startsWith("_"))) {
      const { data } = parseDocument(readFileSync(new URL(`${dir}/${f}`, root), "utf8"), f);
      assert.ok(all.includes(esc(data[field])), `${dir}/${f}`);
    }
  }
});

test("parser frontmatter, escape, dan periode", () => {
  assert.deepEqual(parseDocument('---\nstart: 2020-01-02\n---\nisi').data, { start: "2020-01-02" });
  assert.throws(() => parseDocument("tanpa frontmatter", "x.md"), /x\.md/);
  assert.equal(esc(`<a b="c">&'`), "&lt;a b=&quot;c&quot;&gt;&amp;&#39;");
  const ui = { months: ["Januari"], present: "sekarang" };
  assert.equal(period("2022-01", "", ui), "Januari 2022 – sekarang");
  assert.equal(period("2013", "2018", ui), "2013 – 2018");
  assert.equal(period("2018-01-04", "", ui), "4 Januari 2018 – sekarang");
});

test("label fakta tampil utuh", () => {
  const root = fixtureRoot(fileURLToPath(new URL("..", import.meta.url)));
  build(join(root, "dist"), root);
  assert.ok(readFileSync(join(root, "dist/index.html"), "utf8").includes("<dt>IPK dari 4,00</dt>"));
  rmSync(root, { recursive: true, force: true });
});

test("docs/INDEX.md mencakup semua file kode dan dokumen", () => {
  const repo = new URL("../", import.meta.url);
  const index = readFileSync(new URL("docs/INDEX.md", repo), "utf8");
  for (const dir of ["src", "scripts", "tests", "docs", "deploy", "qa", "qa/checks", "qa/baseline"]) {
    for (const f of readdirSync(new URL(`${dir}/`, repo))) {
      if (["docs/INDEX.md", "qa/results", "qa/checks", "qa/baseline", "tests/fixtures"].includes(`${dir}/${f}`)) continue;
      assert.ok(index.includes(`\`${dir}/${f}\``), `${dir}/${f} belum ada di indeks`);
    }
  }
});

test("indeks dan checkpoint QA sesuai isi qa/results", () => {
  const qa = fileURLToPath(new URL("../qa", import.meta.url));
  const reports = listReports(qa);
  assert.equal(readFileSync(join(qa, "INDEX.md"), "utf8"), renderIndex(reports), "jalankan: npm run qa:index");
  assert.equal(readFileSync(join(qa, "CHECKPOINT.md"), "utf8"), renderCheckpoint(qa, reports), "jalankan: npm run qa:index");
});

test("status laporan QA: berlaku, usang, belum selesai", () => {
  const r = (cakupan, hasil = "LULUS") => ({ cakupan, hasil });
  const states = classify([r("penuh", "BERJALAN"), r("parsial-T09"), r("penuh"), r("parsial-T09"), r("penuh")]).map((x) => x.state.split(/[ ,]/)[0]);
  assert.deepEqual(states, ["BELUM", "BERLAKU", "BERLAKU", "USANG", "USANG"]);
});
