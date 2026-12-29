// Utilitas laporan QA: format laporan, checkpoint, dan indeks.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseDocument } from "../src/content.mjs";

export const STATUS = { LULUS: "LULUS", GAGAL: "GAGAL", PERINGATAN: "PERINGATAN", DILEWATI: "DILEWATI" };

// Waktu selalu WIB agar nama file konsisten di mesin mana pun.
export function stamp(date = new Date()) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" })
      .formatToParts(date)
      .map((x) => [x.type, x.value]),
  );
  return { file: `${p.year}-${p.month}-${p.day}_${p.hour}${p.minute}${p.second}`, human: `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute} WIB` };
}

export function overall(tasks) {
  if (tasks.some((t) => !t.status)) return "BERJALAN";
  if (tasks.some((t) => t.status === STATUS.GAGAL)) return STATUS.GAGAL;
  return tasks.some((t) => t.status === STATUS.PERINGATAN) ? STATUS.PERINGATAN : STATUS.LULUS;
}

export function renderReport(meta, tasks, notTested) {
  const done = tasks.filter((t) => t.status).length;
  const cell = (s) => String(s).replace(/\|/g, "\\|").replace(/\s+/g, " ");
  return `---
waktu: "${meta.time}"
commit: "${meta.commit}"
cakupan: "${meta.scope}"
hasil: "${overall(tasks)}"
checkpoint: "${done}/${tasks.length}"
---

# Laporan QA ${meta.time}

## Checkpoint

${tasks.map((t) => `- [${t.status ? "x" : " "}] ${t.id} ${t.title}: ${t.status ?? "belum"}${t.at ? ` (${t.at})` : ""}`).join("\n")}

## Rincian
${tasks
  .filter((t) => t.status)
  .map((t) => `### ${t.id} ${t.title} — ${t.status}\n\n${t.checks.length ? `| Hasil | Pemeriksaan | Catatan |\n|---|---|---|\n${t.checks.map((c) => `| ${c.status} | ${cell(c.name)} | ${cell(c.note)} |`).join("\n")}` : "Tidak ada pemeriksaan."}\n`)
  .join("\n")}
## Tidak diuji oleh runner

${notTested.map((n) => `- ${n}`).join("\n")}
`;
}

export function listReports(qaDir) {
  return readdirSync(join(qaDir, "results"))
    .filter((f) => /^\d{4}-\d{2}-\d{2}_\d{6}_.+\.md$/.test(f))
    .sort()
    .reverse()
    .map((file) => ({ file, ...parseDocument(readFileSync(join(qaDir, "results", file), "utf8"), file).data }));
}

// Laporan berlaku = laporan selesai terbaru per cakupan. Laporan penuh juga menggantikan laporan parsial yang lebih lama.
export function classify(reports) {
  const current = new Set();
  let fullSeen = false;
  return reports.map((r) => {
    let state = "USANG, boleh dihapus";
    if (r.hasil === "BERJALAN") {
      if (!fullSeen && !current.has(r.cakupan)) state = "BELUM SELESAI, jangan dipakai";
    } else if (!fullSeen && !current.has(r.cakupan)) {
      state = "BERLAKU";
      current.add(r.cakupan);
      if (r.cakupan === "penuh") fullSeen = true;
    }
    return { ...r, state };
  });
}

export function renderIndex(reports) {
  return `# Indeks QA

Dibuat otomatis oleh \`npm run qa\` / \`npm run qa:index\`. Jangan diedit manual.

| Laporan | Waktu | Commit | Cakupan | Hasil | Checkpoint | Status file |
|---|---|---|---|---|---|---|
${classify(reports)
  .map((r) => `| [${r.file}](results/${r.file}) | ${r.waktu} | ${r.commit} | ${r.cakupan} | ${r.hasil} | ${r.checkpoint} | **${r.state}** |`)
  .join("\n")}
`;
}

// Ringkasan titik terakhir, diambil dari laporan penuh terbaru.
export function renderCheckpoint(qaDir, reports) {
  const head = "# Checkpoint QA\n\nDibuat otomatis. Jangan diedit manual.\n\n";
  const latest = reports.find((r) => r.cakupan === "penuh");
  if (!latest) return `${head}Belum ada QA penuh. Jalankan \`npm run qa\`.\n`;
  const text = readFileSync(join(qaDir, "results", latest.file), "utf8");
  const tasks = /## Checkpoint\n+([\s\S]*?)\n\n## /.exec(text)?.[1] ?? "";
  const open = text.split("\n").filter((line) => /^\| (GAGAL|PERINGATAN) \|/.test(line));
  const next =
    latest.hasil === "BERJALAN"
      ? "Putaran terakhir terputus. Jalankan ulang `npm run qa`."
      : open.length
        ? "Tindak lanjuti temuan di bawah, lalu jalankan `npm run qa`. Riwayatnya di [FINDINGS.md](FINDINGS.md)."
        : "Tidak ada temuan terbuka.";
  return `${head}Laporan: [${latest.file}](results/${latest.file})\nWaktu: ${latest.waktu}. Commit: ${latest.commit}. Hasil: **${latest.hasil}** (${latest.checkpoint} tugas).\n\n## Tugas\n\n${tasks}\n\n## Temuan terbuka\n\n${open.length ? `| Hasil | Pemeriksaan | Catatan |\n|---|---|---|\n${open.join("\n")}` : "Tidak ada."}\n\n## Langkah berikutnya\n\n${next}\n`;
}

export function writeIndex(qaDir) {
  const reports = listReports(qaDir);
  writeFileSync(join(qaDir, "INDEX.md"), renderIndex(reports));
  writeFileSync(join(qaDir, "CHECKPOINT.md"), renderCheckpoint(qaDir, reports));
}
