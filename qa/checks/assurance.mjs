// Fase 4 (qa/PLAN.md): analisis statis, cakupan tes, rantai pasok, determinisme, CSS, fakta, keterlacakan.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { build } from "../../scripts/build.mjs";
import { fixtureRoot } from "../fixture.mjs";

const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (["node_modules", ".git", "dist"].includes(e.name) ? [] : walk(join(dir, e.name))) : [join(dir, e.name)]));
const sha = (file) => createHash("sha256").update(readFileSync(file)).digest("hex");
const testFiles = (root) => readdirSync(join(root, "tests")).filter((f) => f.endsWith(".mjs")).map((f) => join("tests", f));

// Alat opsional: bila tidak terpasang, dicatat DILEWATI.
function tool(t, name, command, args, cwd) {
  const run = spawnSync(command, args, { cwd, encoding: "utf8", shell: process.platform === "win32" });
  if (run.error?.code === "ENOENT") return t.skip(name, `${command} tidak terpasang`);
  t.check(name, run.status === 0, run.status === 0 ? "" : `${run.stdout}${run.stderr}`.trim().split("\n").filter((l) => !/^(markdownlint|Finding|Linting|Summary)/.test(l)).slice(0, 5).join("; "));
}

function analysis(ctx, t) {
  const sources = walk(ctx.root).filter((f) => /\.(mjs|js|cjs)$/.test(f) && !relative(ctx.root, f).startsWith("vendor"));
  const broken = sources.filter((f) => spawnSync(process.execPath, ["--check", f]).status !== 0);
  t.check("sintaks semua berkas JavaScript", broken.length === 0, broken.map((f) => relative(ctx.root, f)).join(", ") || `${sources.length} berkas`);
  tool(t, "tipe skrip browser (tsc --checkJs)", "tsc", ["--noEmit", "--allowJs", "--checkJs", "--target", "es2022", "--lib", "es2022,dom,dom.iterable", "src/app.js", "src/theme.js"], ctx.root);
  tool(t, "lint dokumen (markdownlint)", "markdownlint-cli2", ["README.md", "AGENTS.md", "docs/*.md", "qa/*.md"], ctx.root);
}

function coverage(ctx, t) {
  const files = ["content.mjs", "templates.mjs", "build.mjs"];
  const run = spawnSync(process.execPath, ["--test", "--test-reporter=tap", "--experimental-test-coverage", ...testFiles(ctx.root)], { cwd: ctx.root, encoding: "utf8" });
  for (const file of files) {
    const percent = Number(new RegExp(`^#\\s+${file.replace(".", "\\.")}\\s*\\|\\s*([\\d.]+)`, "m").exec(run.stdout)?.[1] ?? NaN);
    t.check(`cakupan baris ${file} minimal 90%`, percent >= 90, Number.isNaN(percent) ? "tidak ada data" : `${percent.toFixed(1)}%`);
  }
}

function supply(ctx, t) {
  const manifest = JSON.parse(readFileSync(join(ctx.root, "vendor/manifest.json"), "utf8"));
  const newer = (a, b) => a.localeCompare(b, "en", { numeric: true }) >= 0;
  for (const lib of manifest.files) {
    t.check(`${lib.name}: isi sama dengan sidik jari`, sha(join(ctx.root, lib.file)) === lib.sha256);
    t.check(`${lib.name} ${lib.version}: minimal ${lib.minSafe}`, newer(lib.version, lib.minSafe) && readFileSync(join(ctx.root, lib.file), "utf8").includes(lib.version), `diperiksa ${manifest.checked}`);
  }
  const workflow = readFileSync(join(ctx.root, ".github/workflows/ci.yml"), "utf8");
  for (const [action, major] of Object.entries(manifest.actions)) {
    const used = Number(new RegExp(`${action}@v(\\d+)`).exec(workflow)?.[1]);
    t.check(`${action} minimal v${major}`, used >= major, `dipakai v${used}`);
  }
}

function determinism(ctx, t) {
  const snapshot = () => {
    const out = mkdtempSync(join(tmpdir(), "qa-det-"));
    build(out);
    const result = walk(out).sort().map((f) => `${relative(out, f)}:${sha(f)}`).join("\n");
    rmSync(out, { recursive: true, force: true });
    return result;
  };
  t.check("dua build menghasilkan berkas identik", snapshot() === snapshot());
  const runs = [1, 2, 3].map(() => spawnSync(process.execPath, ["--test", ...testFiles(ctx.root)], { cwd: ctx.root }).status);
  t.check("tes otomatis stabil 3 kali", runs.every((s) => s === 0), runs.join(", "));
}

function css(ctx, t) {
  const root = fixtureRoot(ctx.root);
  build(join(root, "dist"), root);
  const styles = readFileSync(join(ctx.root, "src/styles.css"), "utf8").replace(/\/\*[\s\S]*?\*\/|url\([^)]*\)/g, "");
  const scripts = ["src/app.js", "src/theme.js"].map((f) => readFileSync(join(ctx.root, f), "utf8")).join("");
  const defined = new Set([...styles.matchAll(/\.([a-z][\w-]*)/g)].map((m) => m[1]));
  const used = new Set(walk(join(root, "dist")).filter((f) => f.endsWith(".html")).flatMap((f) => [...readFileSync(f, "utf8").matchAll(/class="([^"]+)"/g)].flatMap((m) => m[1].split(" "))));
  const unstyled = [...used].filter((c) => !defined.has(c) && !scripts.includes(`.${c}`));
  const dead = [...defined].filter((c) => !used.has(c) && !new RegExp(`["']${c}["']`).test(scripts));
  t.check("tiap kelas di HTML punya aturan atau dipakai skrip", unstyled.length === 0, unstyled.join(", "));
  t.check("tiap kelas di CSS terpakai", dead.length === 0, dead.join(", "));
  rmSync(root, { recursive: true, force: true });
}

// Peringatan saja: pemilik boleh sengaja mengubah data.
function facts(ctx, t) {
  const baseline = JSON.parse(readFileSync(join(ctx.root, "qa/baseline/facts.json"), "utf8"));
  for (const [page, list] of Object.entries(baseline.facts)) {
    const html = readFileSync(join(ctx.dist, page), "utf8");
    const missing = list.filter((fact) => !html.includes(fact));
    t.warn(`fakta situs lama masih tampil di ${page}`, missing.length === 0, missing.join("; ") || `${list.length} fakta`);
  }
}

function traceability(ctx, t) {
  const plan = readFileSync(join(ctx.root, "qa/PLAN.md"), "utf8");
  const rows = [...plan.matchAll(/^\| (R\d+) \|[^|]*\| ([^|]+)\|$/gm)];
  t.check("rencana memuat permintaan R1–R7", rows.length === 7, `${rows.length} baris`);
  for (const [, id, tasks] of rows) {
    const unknown = tasks.match(/T\d+/g)?.filter((x) => !ctx.taskIds.includes(x)) ?? ["tanpa tugas"];
    t.check(`${id} dipetakan ke tugas yang ada`, unknown.length === 0, unknown.join(", "));
  }
}

export default [
  { id: "T20", title: "Analisis statis", run: analysis },
  { id: "T21", title: "Cakupan tes", run: coverage },
  { id: "T22", title: "Rantai pasok", run: supply },
  { id: "T23", title: "Determinisme dan stabilitas", run: determinism },
  { id: "T24", title: "Kebersihan CSS", run: css },
  { id: "T25", title: "Fakta migrasi", run: facts },
  { id: "T26", title: "Keterlacakan", run: traceability },
];
