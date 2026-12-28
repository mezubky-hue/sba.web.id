// Membuat ulang public/og.png dan public/apple-touch-icon.png (perlu Playwright + Chromium, opsional).
// Jalankan hanya jika nama/peran berubah: node scripts/make-images.mjs
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { ROOT } from "./build.mjs";
import { loadContent } from "../src/content.mjs";
import { esc } from "../src/templates.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH ?? "playwright");
const { site } = loadContent(ROOT);
const font = readFileSync(join(ROOT, "public/fonts/source-sans-3.woff")).toString("base64");
const icon = readFileSync(join(ROOT, "public/favicon.svg"), "utf8");
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(`<style>@font-face{font-family:S;src:url(data:font/woff;base64,${font});font-weight:200 900}
body{margin:0;width:1200px;height:630px;background:#0f2235;color:#fff;font-family:S;box-sizing:border-box;padding:110px 90px}
h1{font-size:96px;font-weight:850;margin:0}p{font-size:40px;margin:8px 0;color:#8fd3f5}
.line{position:absolute;left:90px;right:90px;bottom:130px;height:12px;background:#0ea5e9}
i{position:absolute;bottom:114px;width:20px;height:20px;border-radius:50%;background:#0f2235;border:12px solid #0ea5e9}</style>
<h1>${esc(site.name)}</h1><p>${esc(site.role)}</p><p>${esc(new URL(site.url).host)}</p><div class="line"></div>
<i style="left:90px"></i><i style="left:345px"></i><i style="left:600px"></i><i style="left:855px"></i><i style="left:1066px;background:#f2a900;border-color:#f2a900"></i>`);
await page.screenshot({ path: join(ROOT, "public/og.png") });
await page.setViewportSize({ width: 180, height: 180 });
await page.setContent(`<style>body{margin:0;background:#0369a1}svg{display:block;width:180px;height:180px}</style>${icon}`);
await page.screenshot({ path: join(ROOT, "public/apple-touch-icon.png") });
await browser.close();
