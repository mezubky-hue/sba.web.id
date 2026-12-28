// Build statis: content/ + src/ + public/ -> dist/
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { loadContent } from "../src/content.mjs";
import * as t from "../src/templates.mjs";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

const ROUTES = [
  ["/", "home", t.home],
  ["/about/", "about", t.about],
  ["/skills/", "skills", t.skills],
  ["/experience/", "experience", t.experience],
  ["/certifications/", "certifications", t.certifications],
  ["/contact/", "contact", t.contact],
  ["/cv/", "cv", t.cv],
];

export function build(out = join(ROOT, "dist"), root = ROOT) {
  const content = loadContent(root);
  const { site } = content;
  rmSync(out, { recursive: true, force: true });
  mkdirSync(join(out, "assets"), { recursive: true });
  cpSync(join(root, "public"), out, { recursive: true });

  const asset = (file, ext) => {
    const data = readFileSync(join(root, "src", file));
    const hash = createHash("sha256").update(data).digest("hex").slice(0, 10);
    const url = `/assets/${file.replace(/\.\w+$/, "")}.${hash}.${ext}`;
    writeFileSync(join(out, url), data);
    return url;
  };
  const assets = { css: asset("styles.css", "css"), theme: asset("theme.js", "js"), js: asset("app.js", "js") };
  const year = new Date().getFullYear();

  const write = (file, html) => {
    mkdirSync(dirname(join(out, file)), { recursive: true });
    writeFileSync(join(out, file), html);
  };
  for (const [path, key, render] of ROUTES) {
    const page = content.pages[key];
    if (!page) throw new Error(`content/pages/${key}.md tidak ada`);
    write(`${path}index.html`, t.layout({ site, ui: content.ui, page, path, main: render(content), assets, year }));
  }
  write("404.html", t.layout({ site, ui: content.ui, page: content.pages["404"], path: "/404.html", main: t.notFound(content), assets, year, noindex: true }));

  const urls = ROUTES.map(([path]) => `<url><loc>${t.esc(new URL(path, site.url).href)}</loc></url>`).join("");
  write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>\n`);
  write("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${new URL("/sitemap.xml", site.url).href}\n`);
  write("_redirects", "/sitemap-index.xml /sitemap.xml 301\n/sitemap-0.xml /sitemap.xml 301\n");

  const endpoint = site.form_endpoint ? ` ${new URL(site.form_endpoint).origin}` : "";
  const csp = [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    `form-action 'self'${endpoint}`,
    `connect-src 'self'${endpoint}`,
  ].join("; ");
  write(
    "_headers",
    `/*
  Content-Security-Policy: ${csp}
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Strict-Transport-Security: max-age=31536000

/assets/*
  Cache-Control: public, max-age=31536000, immutable

/fonts/*
  Cache-Control: public, max-age=2592000
`,
  );
  return { out, routes: ROUTES.map(([p]) => p) };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  try {
    const { out, routes } = build();
    console.log(`Build selesai: ${routes.length} halaman + 404 -> ${out}`);
  } catch (error) {
    console.error(`Build gagal: ${error.message}`);
    process.exit(1);
  }
}
