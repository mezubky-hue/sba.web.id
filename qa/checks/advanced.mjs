// Fase 2: aksesibilitas lanjutan dan performa di browser.
import { rmSync } from "node:fs";
import { join } from "node:path";
import { build } from "../../scripts/build.mjs";
import { createSiteServer } from "../../scripts/serve.mjs";
import { fixtureRoot } from "../fixture.mjs";

const PATHS = ["/", "/about/", "/skills/", "/experience/", "/certifications/", "/contact/", "/cv/", "/404.html"];
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

async function visit(ctx, options, each, base = ctx.url) {
  const context = await ctx.browser.newContext({ viewport: { width: 320, height: 640 }, ...options });
  const page = await context.newPage();
  const problems = [];
  for (const path of PATHS) {
    await page.goto(base + path);
    await page.evaluate(() => document.fonts.ready);
    const found = await each(page);
    if (found) problems.push(`${path} ${found}`);
  }
  await context.close();
  return problems.slice(0, 6).join("; ");
}

async function adapt(ctx, t) {
  // WCAG 1.4.12: pengguna menambah jarak teks.
  let bad = await visit(ctx, { bypassCSP: true }, async (page) => {
    await page.addStyleTag({ content: "*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}" });
    const over = await overflow(page);
    return over > 0 && `meluap ${over}px`;
  });
  t.check("jarak teks diperbesar (WCAG 1.4.12)", !bad, bad);

  // WCAG 1.4.4: ukuran huruf 200%.
  bad = await visit(ctx, { bypassCSP: true, viewport: { width: 640, height: 800 } }, async (page) => {
    await page.addStyleTag({ content: "html{font-size:200%}" });
    const over = await overflow(page);
    return over > 0 && `meluap ${over}px`;
  });
  t.check("huruf 200% pada lebar 640px", !bad, bad);

  bad = await visit(ctx, { forcedColors: "active" }, (page) =>
    page.evaluate(() => [...document.querySelectorAll(".btn, .btn-quiet, input, textarea, .route li, .job")].filter((el) => el.checkVisibility()).some((el) => {
      const s = getComputedStyle(el, el.matches(".route li") ? "::before" : null);
      return parseFloat(s.borderTopWidth) === 0 && parseFloat(s.borderLeftWidth) === 0;
    }) && "ada kontrol atau penanda tanpa garis"));
  t.check("mode kontras tinggi Windows (forced-colors)", !bad, bad);

  bad = await visit(ctx, { reducedMotion: "reduce" }, (page) =>
    page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior !== "auto" && "gulir halus masih aktif"));
  t.check("preferensi kurangi gerak dihormati", !bad, bad);

  bad = await visit(ctx, {}, async (page) => {
    const tree = await page.locator("body").ariaSnapshot();
    const unnamed = tree.split("\n").find((line) => /^\s*- (link|button|textbox|navigation)(:)?$/.test(line));
    return unnamed && `elemen tanpa nama: ${unnamed.trim()}`;
  });
  t.check("semua tautan, tombol, isian, dan navigasi bernama", !bad, bad);

  const context = await ctx.browser.newContext();
  const page = await context.newPage();
  const root = fixtureRoot(ctx.root);
  build(join(root, "dist"), root);
  const fixtureServer = createSiteServer(join(root, "dist"));
  await new Promise((ok) => fixtureServer.listen(0, "127.0.0.1", ok));
  await page.goto(`http://127.0.0.1:${fixtureServer.address().port}/`);
  const names = await page.locator("body").ariaSnapshot();
  t.check("tahun pada rute dan angka fakta terbaca", names.includes("2022") && names.includes("3,55"));
  await context.close();
  fixtureServer.closeAllConnections();
  fixtureServer.close();
  rmSync(root, { recursive: true, force: true });

  const server = createSiteServer(ctx.stress);
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  bad = await visit(ctx, {}, async (p) => {
    const over = await overflow(p);
    return over > 0 && `meluap ${over}px`;
  }, `http://127.0.0.1:${server.address().port}`);
  t.check("teks sangat panjang tidak merusak tata letak 320px", !bad, bad);
  server.close();
}

async function performance(ctx, t) {
  for (const path of ["/", "/experience/"]) {
    const context = await ctx.browser.newContext({ viewport: { width: 375, height: 800 } });
    const page = await context.newPage();
    const requests = [];
    page.on("request", (r) => requests.push(r.url()));
    await page.goto(ctx.url + path, { waitUntil: "networkidle" });
    const cls = await page.evaluate(() => new Promise((done) => {
      let total = 0;
      new PerformanceObserver((list) => { for (const e of list.getEntries()) if (!e.hadRecentInput) total += e.value; }).observe({ type: "layout-shift", buffered: true });
      setTimeout(() => done(total), 500);
    }));
    const bytes = await page.evaluate(() => [...window.performance.getEntriesByType("navigation"), ...window.performance.getEntriesByType("resource")].reduce((n, e) => n + e.decodedBodySize, 0));
    t.check(`${path}: maksimal 7 permintaan, semuanya lokal`, requests.length <= 7 && requests.every((u) => u.startsWith(ctx.url)), `${requests.length} permintaan`);
    t.warn(`${path}: di bawah 100 KB tanpa kompresi`, bytes < 100_000, `${(bytes / 1024).toFixed(0)} KB`);
    t.check(`${path}: pergeseran tata letak (CLS) di bawah 0,1`, cls < 0.1, cls.toFixed(3));
    await context.close();
  }
  const context = await ctx.browser.newContext();
  const page = await context.newPage();
  t.check("alamat tidak dikenal memberi status 404", (await page.goto(ctx.url + "/tidak-ada/")).status() === 404);
  for (const file of ["/sitemap.xml", "/favicon.svg"]) {
    await page.goto(ctx.url + file);
    t.check(`${file} adalah XML valid`, (await page.evaluate(() => document.getElementsByTagName("parsererror").length)) === 0);
  }
  await context.close();
}

export default [
  { id: "T14", title: "Aksesibilitas lanjutan", run: adapt, browser: true },
  { id: "T15", title: "Performa dan respons server", run: performance, browser: true },
];
