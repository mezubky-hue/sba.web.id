// Runner QA. Pakai: npm run qa  |  npm run qa -- --only=T09,T10  |  npm run qa:index  |  npm run qa -- --prune
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build, ROOT } from "../scripts/build.mjs";
import { createSiteServer } from "../scripts/serve.mjs";
import { STATUS, classify, listReports, overall, renderReport, stamp, writeIndex } from "./lib.mjs";
import staticTasks from "./checks/static.mjs";
import browserTasks from "./checks/browser.mjs";
import robustTasks from "./checks/robust.mjs";
import advancedTasks from "./checks/advanced.mjs";
import portabilityTasks from "./checks/portability.mjs";
import assuranceTasks from "./checks/assurance.mjs";
import journeyTasks from "./checks/journeys.mjs";
import editingTasks from "./checks/editing.mjs";

const QA = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
if (args.includes("--index")) { writeIndex(QA); process.exit(0); }
if (args.includes("--prune")) {
  const old = classify(listReports(QA)).filter((r) => r.state.startsWith("USANG"));
  for (const r of old) rmSync(join(QA, "results", r.file));
  writeIndex(QA);
  console.log(`Dihapus: ${old.length} laporan usang.`);
  process.exit(0);
}

const NOT_TESTED = [
  "Deploy nyata di Cloudflare (header, redirect, domain)",
  "Perintah Wrangler",
  "Firefox dan Safari/WebKit",
  "Pembaca layar (NVDA, VoiceOver, TalkBack)",
  "Lighthouse dan performa di jaringan nyata",
  "Tautan eksternal",
  "Kebenaran fakta konten (hanya pemilik yang bisa memeriksa)",
];

const only = args.find((a) => a.startsWith("--only="))?.slice(7).split(",");
const allTasks = [...staticTasks, ...browserTasks, ...robustTasks, ...advancedTasks, ...portabilityTasks, ...assuranceTasks, ...journeyTasks, ...editingTasks];
const tasks = allTasks.filter((t) => !only || only.includes(t.id)).map((t) => ({ ...t, checks: [] }));
if (!tasks.length) throw new Error("Tidak ada tugas yang cocok dengan --only");

const git = (...a) => execFileSync("git", a, { cwd: ROOT, encoding: "utf8" }).trim();
const dirty = git("status", "--porcelain", "--", ".", ":(exclude)qa/results", ":(exclude)qa/INDEX.md") ? " + perubahan belum di-commit" : "";
const started = stamp();
const scope = only ? `parsial-${only.join("-")}` : "penuh";
const meta = { time: started.human, commit: git("rev-parse", "--short", "HEAD") + dirty, scope };
const file = join(QA, "results", `${started.file}_qa-${scope}.md`);
// Laporan ditulis ulang setelah tiap tugas: bila terputus, checkpoint terakhir tetap ada.
const save = () => { writeFileSync(file, renderReport(meta, tasks, NOT_TESTED)); writeIndex(QA); };
save();

const temp = mkdtempSync(join(tmpdir(), "qa-dist-"));
const ctx = { taskIds: allTasks.map((t) => t.id), root: ROOT, dist: temp, stress: join(temp, "..", `${basename(temp)}-stress`) };
build(temp);
const server = createSiteServer(temp);
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
ctx.url = `http://127.0.0.1:${server.address().port}`;
let reason = "";
try {
  const require = createRequire(import.meta.url);
  ctx.browser = await require(process.env.PLAYWRIGHT_PATH ?? "playwright").chromium.launch();
} catch (error) {
  reason = `Playwright/Chromium tidak tersedia: ${error.message.split("\n")[0]}`;
}

for (const task of tasks) {
  const add = (status, name, note = "") => task.checks.push({ status, name, note });
  const t = {
    check: (name, ok, note) => add(ok ? STATUS.LULUS : STATUS.GAGAL, name, note),
    warn: (name, ok, note) => add(ok ? STATUS.LULUS : STATUS.PERINGATAN, name, note),
    skip: (name, note) => add(STATUS.DILEWATI, name, note),
  };
  try {
    if (task.browser && !ctx.browser) t.skip(task.title, reason);
    else await task.run(ctx, t);
  } catch (error) {
    t.check("pemeriksaan selesai tanpa error", false, error.message.split("\n")[0]);
  }
  task.status = task.checks.every((c) => c.status === STATUS.DILEWATI) ? STATUS.DILEWATI : overall(task.checks);
  task.at = stamp().human.slice(11, 16);
  save();
  console.log(`${task.id} ${task.status.padEnd(10)} ${task.title}`);
  for (const c of task.checks) if (c.status === STATUS.GAGAL || c.status === STATUS.PERINGATAN) console.log(`     ${c.status}: ${c.name} — ${c.note}`);
}

await ctx.browser?.close();
server.close();
rmSync(temp, { recursive: true, force: true });
rmSync(ctx.stress, { recursive: true, force: true });
console.log(`\nHasil: ${overall(tasks)}\nLaporan: ${file}`);
process.exit(overall(tasks) === STATUS.GAGAL ? 1 : 0);
