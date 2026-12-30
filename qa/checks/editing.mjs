// Fase 6 (qa/PLAN.md): perubahan isi yang sah oleh pemilik tidak boleh membuat QA gagal.
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { build } from "../../scripts/build.mjs";
import staticTasks from "./static.mjs";
import robustTasks from "./robust.mjs";
import assuranceTasks from "./assurance.mjs";

function edits(tmp) {
  const path = (f) => join(tmp, f);
  const set = (file, key, value) => writeFileSync(path(file), readFileSync(path(file), "utf8").replace(new RegExp(`^${key}:.*$`, "m"), () => `${key}: ${value}`));
  const clear = (dir) => readdirSync(path(dir)).forEach((f) => rmSync(path(join(dir, f))));
  return {
    "ganti nomor telepon": () => {
      set("content/site.md", "phone_display", "(+62) 812-0000-1111");
      set("content/site.md", "phone_link", '"+6281200001111"');
      set("content/site.md", "whatsapp", '"6281200001111"');
    },
    "ganti pekerjaan dan sertifikat": () => {
      clear("content/experience");
      clear("content/certifications");
      writeFileSync(path("content/experience/2027-baru.md"), '---\nrole: Peran Baru\norganization: Organisasi Baru\nstart: "2027-01"\nend: ""\nstation: Baru\nsummary: Ringkasan pekerjaan baru.\n---\n- butir\n');
      writeFileSync(path("content/certifications/baru.md"), "---\ntitle: Sertifikat Baru\nissuer: Penerbit Baru\norder: 1\n---\nKeterangan.\n");
    },
    "ubah nama, judul bagian, dan angka fakta": () => {
      set("content/site.md", "name", "Nama Lain");
      set("content/ui.md", "route_heading", "Perjalanan saya");
      writeFileSync(path("content/pages/home.md"), readFileSync(path("content/pages/home.md"), "utf8").replace('label: "IPK dari 4,00"', "label: sertifikat"));
    },
    "kosongkan WhatsApp dan tanggal lahir": () => {
      set("content/site.md", "whatsapp", '""');
      set("content/site.md", "birth", '""');
    },
    "pakai layanan formulir": () => set("content/site.md", "form_endpoint", '"https://form.example/f/x"'),
    "ganti domain": () => set("content/site.md", "url", "https://contoh.id"),
  };
}

async function legitimate(ctx, t) {
  for (const name of Object.keys(edits("."))) {
    const tmp = mkdtempSync(join(tmpdir(), "qa-edit-"));
    for (const d of ["content", "src", "public", "scripts", "tests", "qa", "docs", "deploy", "vendor", ".github"]) cpSync(join(ctx.root, d), join(tmp, d), { recursive: true });
    for (const f of ["package.json", "wrangler.toml", ".nvmrc", "README.md", "AGENTS.md", "CLAUDE.md"]) if (existsSync(join(ctx.root, f))) cpSync(join(ctx.root, f), join(tmp, f));
    edits(tmp)[name]();
    const problems = [];
    // Sama seperti CI: tes otomatis, build, lalu pemeriksaan QA tanpa browser.
    const tests = spawnSync(process.execPath, ["--test", "--test-reporter=tap", ...readdirSync(join(tmp, "tests")).filter((f) => f.endsWith(".mjs")).map((f) => join("tests", f))], { cwd: tmp, encoding: "utf8" });
    problems.push(...tests.stdout.split("\n").filter((l) => l.startsWith("not ok")).map((l) => l.replace(/^not ok \d+ - /, "tes: ")));
    try {
      const dist = join(tmp, "dist");
      build(dist, tmp);
      for (const task of [...staticTasks.filter((x) => x.id !== "T01"), ...robustTasks, ...assuranceTasks.filter((x) => x.id === "T24")]) {
        const fake = { check: (n, ok) => ok || problems.push(`${task.id}: ${n}`), warn: () => {}, skip: () => {} };
        try {
          await task.run({ ...ctx, root: tmp, dist, stress: join(tmp, "stress") }, fake);
        } catch (error) {
          problems.push(`${task.id}: ${error.message.split("\n")[0].replace(tmp, "")}`);
        }
      }
    } catch (error) {
      problems.push(`build: ${error.message}`);
    }
    t.check(`sah: ${name}`, problems.length === 0, problems.slice(0, 4).join("; "));
    rmSync(tmp, { recursive: true, force: true });
  }
}

export default [{ id: "T30", title: "Edit sah tidak menggagalkan CI", run: legitimate }];
