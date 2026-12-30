// Fase 3: repo di komputer lain, kesiapan Cloudflare, server pratinjau, dan uji terhadap QA sendiri.
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { request } from "node:http";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { createSiteServer } from "../../scripts/serve.mjs";
import staticTasks from "./static.mjs";

const git = (cwd, ...args) => execFileSync("git", ["-c", "user.name=qa", "-c", "user.email=qa@localhost", ...args], { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });

// Salin file repo (terlacak dan baru, tanpa yang diabaikan git).
function copyRepo(root, target) {
  for (const file of git(root, "ls-files", "-co", "--exclude-standard").split("\n").filter(Boolean)) {
    mkdirSync(dirname(join(target, file)), { recursive: true });
    try {
      cpSync(join(root, file), join(target, file));
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
  }
}

function runProject(cwd) {
  const env = { ...process.env, NODE_PATH: "" };
  const files = readdirSync(join(cwd, "tests")).filter((f) => f.endsWith(".mjs")).map((f) => join("tests", f));
  const tests = spawnSync(process.execPath, ["--test", "--test-reporter=tap", ...files], { cwd, env, encoding: "utf8" });
  const build = spawnSync(process.execPath, ["scripts/build.mjs"], { cwd, env, encoding: "utf8" });
  const failed = tests.stdout.split("\n").filter((l) => /^not ok/.test(l)).join("; ");
  return { tests: tests.status === 0, build: build.status === 0, note: failed || build.stderr.split("\n")[0] };
}

function elsewhere(ctx, t) {
  const tmp = mkdtempSync(join(tmpdir(), "qa-port-"));
  const spaced = join(tmp, "Folder Saya #1", "sba web");
  copyRepo(ctx.root, spaced);
  let r = runProject(spaced);
  t.check("folder dengan spasi dan #: tes dan build", r.tests && r.build, r.tests && r.build ? "" : r.note);

  // Git di Windows lazim memakai autocrlf=true.
  const origin = join(tmp, "asal");
  copyRepo(ctx.root, origin);
  git(origin, "init", "-q");
  git(origin, "add", "-A");
  git(origin, "commit", "-qm", "qa");
  const windows = join(tmp, "windows");
  git(tmp, "-c", "core.autocrlf=true", "clone", "-q", "--config", "core.autocrlf=true", origin, windows);
  r = runProject(windows);
  t.check("checkout gaya Windows (autocrlf): tes dan build", r.tests && r.build, r.tests && r.build ? "" : r.note);
  rmSync(tmp, { recursive: true, force: true });

  const pkg = JSON.parse(readFileSync(join(ctx.root, "package.json"), "utf8"));
  const node = readFileSync(join(ctx.root, ".nvmrc"), "utf8").trim();
  t.check("versi Node yang diklaim sama dengan yang diuji", pkg.engines.node === `>=${node}`, `engines ${pkg.engines.node}, .nvmrc ${node}`);
  t.check("tanpa dependensi npm", !pkg.dependencies && !pkg.devDependencies);
}

function cloudflare(ctx, t) {
  const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
  const files = walk(ctx.dist);
  t.check("batas paket gratis: jumlah dan ukuran file", files.length <= 20_000 && files.every((f) => statSync(f).size <= 25 * 1024 * 1024), `${files.length} file`);
  const headers = readFileSync(join(ctx.dist, "_headers"), "utf8").split("\n");
  t.check("_headers: format dan panjang baris", headers.every((l) => l === "" || /^\/\S*$/.test(l) || /^  [A-Za-z-]+: .+$/.test(l)) && headers.every((l) => l.length <= 2000));
  const redirects = readFileSync(join(ctx.dist, "_redirects"), "utf8").trim().split("\n");
  t.check("_redirects: format dan tujuan tersedia", redirects.every((l) => { const [from, to, code] = l.split(" "); return from.startsWith("/") && ["301", "302"].includes(code) && files.includes(join(ctx.dist, to)); }));
  for (const [file, key, expected] of [["wrangler.toml", "pages_build_output_dir", "dist"], ["deploy/wrangler.workers.toml", "directory", "../dist"]]) {
    const toml = readFileSync(join(ctx.root, file), "utf8");
    const date = /compatibility_date = "([\d-]+)"/.exec(toml)?.[1];
    t.check(`${file}: folder keluaran dan compatibility_date`, toml.includes(`${key} = "${expected}"`) && date <= new Date().toISOString().slice(0, 10), date);
  }
  t.skip("build dan deploy di Cloudflare", "perlu akun Cloudflare pemilik");
}

async function preview(ctx, t) {
  const server = createSiteServer(ctx.dist);
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const get = (path) => new Promise((done) => {
    request({ host: "127.0.0.1", port: server.address().port, path }, (res) => {
      let body = "";
      res.on("data", (d) => (body += d));
      res.on("end", () => done({ status: res.statusCode, body }));
    }).on("error", (e) => done({ status: 0, body: e.message })).end();
  });
  for (const path of ["/../package.json", "/..%2f..%2fpackage.json", "/%2e%2e/%2e%2e/etc/passwd", "/..%5c..%5cpackage.json"]) {
    const r = await get(path);
    t.check(`tidak bisa keluar folder: ${path}`, r.status === 404 && !/sba-web-id|root:/.test(r.body), `status ${r.status}`);
  }
  const bad = await get("/%E0%A4%A");
  t.check("URL rusak tidak mematikan server", [400, 404].includes(bad.status) && (await get("/")).status === 200, `status ${bad.status}`);
  server.close();
}

// Sengaja merusak salinan hasil build, lalu pastikan pemeriksaan terkait GAGAL.
async function selftest(ctx, t) {
  const cases = [
    ["T04 menangkap teks templat mentah", "T04", "index.html", "</h1>", "</h1><p>${x}</p>"],
    ["T04 menangkap id ganda", "T04", "contact/index.html", 'id="f-email"', 'id="f-name"'],
    ["T05 menangkap deskripsi terlalu pendek", "T05", "about/index.html", /name="description" content="[^"]*"/, 'name="description" content="x"'],
    ["T06 menangkap tautan rusak", "T06", "index.html", 'href="/contact/"', 'href="/kontak-hilang/"'],
    ["T07 menangkap CSP yang dilonggarkan", "T07", "_headers", "default-src 'self'", "default-src 'self' 'unsafe-inline'"],
  ];
  for (const [name, id, file, from, to] of cases) {
    const tmp = mkdtempSync(join(tmpdir(), "qa-self-"));
    cpSync(ctx.dist, tmp, { recursive: true });
    const before = readFileSync(join(tmp, file), "utf8");
    const after = before.replace(from, () => to);
    writeFileSync(join(tmp, file), after);
    let caught = false;
    const catches = (_, ok) => (caught ||= !ok);
    const fake = { check: catches, warn: catches, skip: () => {} };
    await staticTasks.find((x) => x.id === id).run({ ...ctx, dist: tmp }, fake);
    t.check(name, before !== after && caught, before === after ? "cacat uji tidak tersisipkan" : "");
    rmSync(tmp, { recursive: true, force: true });
  }
}

export default [
  { id: "T16", title: "Portabilitas repo", run: elsewhere },
  { id: "T17", title: "Kesiapan Cloudflare", run: cloudflare },
  { id: "T18", title: "Server pratinjau", run: preview },
  { id: "T19", title: "Uji terhadap QA sendiri", run: selftest },
];
