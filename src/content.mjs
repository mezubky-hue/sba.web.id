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

const DATE = /^\d{4}(-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?)?$/;
// Tolak tanggal yang tidak ada di kalender, misalnya 2024-02-30.
const isDate = (v) => DATE.test(v) && (v.length < 10 || new Date(`${v}T00:00:00Z`).toISOString().startsWith(v));
const isUrl = (v, protocols = ["https:", "http:"]) => {
  try {
    return protocols.includes(new URL(v).protocol);
  } catch {
    return false;
  }
};
const isList = (v) => Array.isArray(v) && v.every((x) => typeof x === "string");

// [field, aturan, pesan]. Field kosong dilewati; kewajiban diatur di REQUIRED.
const RULES = {
  site: [
    ["url", (v) => isUrl(v), "harus URL lengkap, contoh https://domain.id"],
    ["email", (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "bukan alamat email yang valid"],
    ["phone_link", (v) => /^\+?\d{8,15}$/.test(v), "hanya angka dengan awalan + (8–15 digit)"],
    ["whatsapp", (v) => /^[1-9]\d{8,14}$/.test(v), "format internasional tanpa + atau spasi, contoh 628123456789"],
    ["form_endpoint", (v) => isUrl(v, ["https:"]), "harus URL https"],
    ["keywords", isList, "harus daftar: [a, b]"],
    ["nav", (v) => Array.isArray(v) && v.every((x) => x?.label && /^(\/|https:\/\/)/.test(x?.href ?? "")), "tiap item perlu label dan href (diawali / atau https://)"],
    ["links", (v) => Array.isArray(v) && v.every((x) => x?.label && isUrl(x?.url)), "tiap item perlu label dan url http(s)"],
  ],
  experience: [["skills", isList, "harus daftar: [a, b]"]],
  certifications: [["url", (v) => isUrl(v), "harus URL http(s)"]],
  pages: [["facts", (v) => Array.isArray(v) && v.every((x) => x?.label && x?.value), "tiap item perlu value dan label"]],
};

function validate(data, type, label) {
  const fail = (key, message) => {
    throw new Error(`${label}: field "${key}" ${message}`);
  };
  for (const [key, ok, message] of RULES[type] ?? []) {
    if (data[key] !== undefined && data[key] !== null && data[key] !== "" && !ok(data[key])) fail(key, message);
  }
  if (REQUIRED[type].includes("order") && typeof data.order !== "number") fail("order", "harus angka tanpa tanda kutip");
  if (type === "experience" || type === "education") {
    for (const key of ["start", "end"]) {
      if (data[key] && !isDate(String(data[key]))) fail(key, 'harus "TTTT", "TTTT-BB", atau "TTTT-BB-HH", contoh "2024-06-04"');
    }
    const end = String(data.end ?? "");
    if (end && end < String(data.start).slice(0, end.length)) fail("end", "lebih awal daripada start");
  }
}

function load(root, file, type) {
  const label = relative(root, file);
  const { data, body } = parseDocument(readFileSync(file, "utf8"), label);
  for (const key of REQUIRED[type]) {
    if (data[key] === undefined || data[key] === null || data[key] === "") {
      throw new Error(`${label}: field wajib "${key}" kosong`);
    }
  }
  validate(data, type, label);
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
