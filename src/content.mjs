// Membaca dan memvalidasi seluruh konten Markdown (content/**).
import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { createRequire } from "node:module";
import { marked } from "../vendor/marked.esm.js";

const yaml = createRequire(import.meta.url)("../vendor/js-yaml.cjs");

export const renderMarkdown = (md) => marked.parse(md.trim());

export function parseDocument(source, label = "dokumen") {
  const match = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)([\s\S]*)$/.exec(source.replace(/^\uFEFF/, ""));
  if (!match) throw new Error(`${label}: frontmatter "---" tidak ditemukan`);
  let data;
  try {
    // JSON_SCHEMA: tanggal tetap string, tidak diubah menjadi objek Date.
    data = yaml.safeLoad(match[1], { schema: yaml.JSON_SCHEMA }) ?? {};
  } catch (error) {
    throw new Error(`${label}: YAML tidak valid. ${error.message}`);
  }
  return { data, body: match[2] };
}

const REQUIRED = {
  site: ["name", "role", "url", "description", "email", "nav"],
  pages: ["title", "description"],
  experience: ["role", "organization", "start", "station", "summary"],
  education: ["degree", "institution", "start", "end", "station"],
  certifications: ["title", "issuer", "order"],
  services: ["title", "order"],
  skills: ["title", "group", "order"],
};
export const SKILL_GROUPS = ["teknis", "proyek", "nonteknis"];

function load(root, file, type) {
  const label = relative(root, file);
  const { data, body } = parseDocument(readFileSync(file, "utf8"), label);
  for (const key of REQUIRED[type]) {
    if (data[key] === undefined || data[key] === null || data[key] === "") {
      throw new Error(`${label}: field wajib "${key}" kosong`);
    }
  }
  return { ...data, body, html: renderMarkdown(body), source: label };
}

export function loadContent(root) {
  const dir = join(root, "content");
  const collection = (name) =>
    readdirSync(join(dir, name))
      .filter((f) => f.endsWith(".md") && !f.startsWith("_"))
      .sort()
      .map((f) => ({ slug: f.slice(0, -3), ...load(root, join(dir, name, f), name) }));

  const byOrder = (a, b) => a.order - b.order;
  const byStartDesc = (a, b) => String(b.start).localeCompare(String(a.start));

  const content = {
    site: load(root, join(dir, "site.md"), "site"),
    pages: Object.fromEntries(collection("pages").map((p) => [p.slug, p])),
    experience: collection("experience").sort(byStartDesc),
    education: collection("education").sort(byStartDesc),
    certifications: collection("certifications").sort(byOrder),
    services: collection("services").sort(byOrder),
    skills: collection("skills").sort(byOrder),
  };
  for (const skill of content.skills) {
    if (!SKILL_GROUPS.includes(skill.group)) {
      throw new Error(`${skill.source}: group harus salah satu dari ${SKILL_GROUPS.join(", ")}`);
    }
  }
  // Koma tanpa tanda kutip di dalam { ... } memecah teks menjadi kunci baru tanpa nilai.
  const inline = [...(content.site.nav ?? []), ...(content.site.links ?? []), ...(content.pages.home?.facts ?? [])];
  for (const item of inline) {
    for (const [key, value] of Object.entries(item)) {
      if (value === null) throw new Error(`Teks terpotong di dekat "${key}": beri tanda kutip pada teks yang mengandung koma`);
    }
  }
  const ui = parseDocument(readFileSync(join(dir, "ui.md"), "utf8"), "content/ui.md").data;
  content.ui = new Proxy(ui, {
    get(target, key) {
      if (typeof key === "string" && !target[key]) throw new Error(`content/ui.md: teks "${key}" kosong atau tidak ada`);
      return target[key];
    },
  });
  return content;
}
