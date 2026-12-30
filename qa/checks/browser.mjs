// Pemeriksaan di Chromium (Playwright). Dilewati bila Playwright tidak tersedia.
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { build } from "../../scripts/build.mjs";
import { fixtureRoot } from "../fixture.mjs";
import { createSiteServer } from "../../scripts/serve.mjs";

const PATHS = ["/", "/about/", "/skills/", "/experience/", "/certifications/", "/contact/", "/cv/", "/404.html"];
const WIDTHS = [320, 375, 768, 1024, 1440];
const THEMES = ["light", "dark"];

async function open(ctx, options = {}) {
  const context = await ctx.browser.newContext({ viewport: { width: 1280, height: 800 }, ...options });
  return { context, page: await context.newPage() };
}
const summary = (items) => [...new Set(items)].slice(0, 6).join("; ");

async function layout(ctx, t) {
  for (const theme of THEMES) {
    for (const width of WIDTHS) {
      const { context, page } = await open(ctx, { viewport: { width, height: 800 }, colorScheme: theme });
      const problems = [];
      page.on("console", (m) => m.type() === "error" && problems.push(m.text()));
      page.on("pageerror", (e) => problems.push(e.message));
      for (const path of PATHS) {
        await page.goto(ctx.url + path);
        await page.evaluate(() => document.fonts.ready);
        const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        if (over > 0) problems.push(`${path} meluap ${over}px`);
        if (!(await page.evaluate(() => document.fonts.check('16px "Source Sans"')))) problems.push(`${path} font gagal`);
      }
      t.check(`${width}px tema ${theme}: tanpa luapan dan error konsol`, problems.length === 0, summary(problems));
      await context.close();
    }
  }
}

async function accessibility(ctx, t) {
  for (const theme of THEMES) {
    const { context, page } = await open(ctx, { colorScheme: theme });
    const low = [];
    for (const path of PATHS) {
      await page.goto(ctx.url + path);
      low.push(...(await page.evaluate((path) => {
        const lum = (c) => c.match(/[\d.]+/g).slice(0, 3).map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
        const background = (el) => { for (; el; el = el.parentElement) { const c = getComputedStyle(el).backgroundColor; if (!/rgba\(.*, 0\)$/.test(c) && c !== "transparent") return c; } return "rgb(255,255,255)"; };
        return [...document.querySelectorAll("body *")]
          .filter((el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && el.checkVisibility() && !el.closest(".skip, script"))
          .flatMap((el) => {
            const s = getComputedStyle(el);
            const [a, b] = [lum(s.color), lum(background(el))].sort((x, y) => y - x);
            const ratio = (a + 0.05) / (b + 0.05);
            const large = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.66 && Number(s.fontWeight) >= 700);
            return ratio < (large ? 3 : 4.5) ? [`${path} "${el.textContent.trim().slice(0, 20)}" ${ratio.toFixed(2)}`] : [];
          });
      }, path)));
    }
    t.check(`kontras teks WCAG AA, tema ${theme}`, low.length === 0, summary(low));
    await context.close();
  }

  // WCAG 2.2 AA 2.5.8: target sentuh 24×24 px, kecuali tautan di dalam kalimat.
  const mobile = await open(ctx, { viewport: { width: 375, height: 800 }, hasTouch: true });
  const small = [];
  for (const path of PATHS) {
    await mobile.page.goto(ctx.url + path);
    small.push(...(await mobile.page.evaluate((path) => [...document.querySelectorAll("a, button, input, textarea")]
      .filter((el) => el.checkVisibility() && !el.closest(".skip") && !(el.matches("p > a") && el.parentElement.textContent.trim() !== el.textContent.trim()))
      .filter((el) => { const r = el.getBoundingClientRect(); return r.height < 24 || r.width < 24; })
      .map((el) => `${path} "${el.textContent.trim().slice(0, 25)}" ${Math.round(el.getBoundingClientRect().height)}px`), path)));
  }
  t.check("target sentuh minimal 24px", small.length === 0, summary(small));
  await mobile.context.close();

  const { context, page } = await open(ctx);
  await page.goto(ctx.url + "/contact/");
  await page.keyboard.press("Tab");
  t.check("Tab pertama ke tautan lewati", await page.evaluate(() => document.activeElement.matches(".skip")));
  await page.keyboard.press("Enter");
  t.check("tautan lewati memindahkan fokus ke konten", await page.evaluate(() => document.activeElement.id === "konten"));
  await page.goto(ctx.url + "/contact/");
  const total = await page.evaluate(() => [...document.querySelectorAll("a[href], button, input, textarea")].filter((e) => e.checkVisibility()).length);
  const invisible = [];
  const hidden = [];
  const seen = new Set();
  // Maju lalu mundur: saat mundur, elemen yang fokus bisa tertutup header lengket.
  for (const key of ["Tab", "Shift+Tab"]) {
    for (let i = 0; i < total; i++) {
      await page.keyboard.press(key);
      const info = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body) return null;
        const r = el.getBoundingClientRect();
        const header = document.querySelector(".top");
        return { name: `${el.tagName} ${el.textContent.trim().slice(0, 20) || el.id}`, ring: getComputedStyle(el).outlineStyle !== "none", covered: !header.contains(el) && !el.matches(".skip") && r.bottom <= header.getBoundingClientRect().bottom };
      });
      if (!info) continue;
      seen.add(info.name);
      if (!info.ring) invisible.push(info.name);
      if (info.covered) hidden.push(info.name);
    }
  }
  t.check("semua kontrol terjangkau keyboard", seen.size >= total - 2, `${seen.size} dari ${total}`);
  t.check("cincin fokus terlihat", invisible.length === 0, summary(invisible));
  t.check("fokus tidak tertutup header", hidden.length === 0, summary(hidden));
  await page.goto(ctx.url + "/experience/");
  await page.evaluate(() => { location.hash = "2019-ticketing"; });
  await page.waitForTimeout(900);
  const gap = await page.evaluate(() => document.getElementById("2019-ticketing").getBoundingClientRect().top - document.querySelector(".top").getBoundingClientRect().bottom);
  t.check("tautan jangkar tidak tertutup header", gap >= 0, `jarak ${Math.round(gap)}px`);
  await context.close();

  const noJs = await open(ctx, { javaScriptEnabled: false, viewport: { width: 375, height: 800 } });
  await noJs.page.goto(ctx.url + "/contact/");
  t.check("tanpa JavaScript: menu tampil", await noJs.page.isVisible('#menu a[href="/about/"]'));
  t.check("tanpa JavaScript: email tetap tersedia", await noJs.page.isVisible('main a[href^="mailto:"]'));
  t.check("tanpa JavaScript: tombol tak berfungsi disembunyikan", !(await noJs.page.isVisible("[data-theme-toggle]")) && !(await noJs.page.isVisible("form")));
  await noJs.context.close();
}

async function behaviour(real, t) {
  const root = fixtureRoot(real.root);
  build(join(root, "dist"), root);
  const fixtureServer = createSiteServer(join(root, "dist"));
  await new Promise((ok) => fixtureServer.listen(0, "127.0.0.1", ok));
  const ctx = { ...real, root, url: `http://127.0.0.1:${fixtureServer.address().port}` };
  const { context, page } = await open(ctx, { viewport: { width: 375, height: 800 }, colorScheme: "light", permissions: ["clipboard-read", "clipboard-write"] });
  await page.goto(ctx.url + "/");
  await page.click("[data-theme-toggle]");
  await page.goto(ctx.url + "/about/");
  t.check("pilihan tema tersimpan antar halaman", await page.evaluate(() => document.documentElement.dataset.theme === "dark"));
  const bar = await page.evaluate(() => [...document.querySelectorAll('meta[name="theme-color"]')].filter((m) => !m.media || matchMedia(m.media).matches).map((m) => m.content)[0]);
  t.check("warna bilah browser mengikuti tema pilihan", bar === "#0b1a2b", `theme-color ${bar}`);
  await page.click("[data-menu]");
  t.check("menu ponsel terbuka", await page.isVisible('#menu a[href="/contact/"]'));
  await page.keyboard.press("Escape");
  t.check("Escape menutup menu", !(await page.isVisible('#menu a[href="/contact/"]')));
  await page.goto(ctx.url + "/contact/");
  await page.click("[data-copy]");
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  t.check("salin email", copied.includes("@"), copied);
  const wa = await page.getAttribute('a[href^="https://wa.me/"]', "href");
  const tel = await page.getAttribute('main a[href^="tel:"]', "href");
  t.check("tombol WhatsApp memakai nomor telepon yang sama", wa?.replace(/\D/g, "") === tel?.replace(/\D/g, ""), `${wa} / ${tel}`);
  await page.click("form [type=submit]");
  t.check("formulir kosong ditahan validasi", (await page.textContent(".status")) === "");
  await context.close();

  // Jalur formulir dengan layanan eksternal: konfigurasi sementara + respons tiruan.
  const tmp = mkdtempSync(join(tmpdir(), "qa-form-"));
  for (const d of ["content", "src", "public"]) cpSync(join(ctx.root, d), join(tmp, d), { recursive: true });
  const site = join(tmp, "content/site.md");
  writeFileSync(site, readFileSync(site, "utf8").replace('form_endpoint: ""', 'form_endpoint: "https://form.example/f/uji"'));
  build(join(tmp, "dist"), tmp);
  const server = createSiteServer(join(tmp, "dist"));
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  for (const [code, key] of [[200, "status_sent"], [500, "status_failed"]]) {
    const form = await open(ctx);
    await form.page.route("https://form.example/**", (r) => r.fulfill({ status: code, headers: { "access-control-allow-origin": "*" }, body: "{}" }));
    await form.page.goto(`http://127.0.0.1:${server.address().port}/contact/`);
    for (const [id, value] of [["name", "Uji"], ["email", "uji@example.com"], ["subject", "Uji"], ["message", "Uji"]]) await form.page.fill(`#f-${id}`, value);
    await form.page.click("form [type=submit]");
    await form.page.waitForFunction(() => !document.querySelector("form [type=submit]").disabled && document.querySelector(".status").textContent);
    const text = await form.page.textContent(".status");
    const expected = await form.page.getAttribute("form", `data-${key.replace("status_", "")}`);
    t.check(`formulir endpoint, respons ${code}`, text === expected, text);
    await form.context.close();
  }
  server.close();
  fixtureServer.closeAllConnections();
  fixtureServer.close();
  rmSync(tmp, { recursive: true, force: true });
  rmSync(root, { recursive: true, force: true });
}

async function printing(ctx, t) {
  for (const theme of THEMES) {
    const { context, page } = await open(ctx, { colorScheme: theme });
    await page.goto(ctx.url + "/cv/");
    await page.evaluate(() => document.fonts.ready);
    const pdf = await page.pdf({ format: "A4", margin: { top: "14mm", bottom: "14mm", left: "14mm", right: "14mm" }, printBackground: true });
    const count = pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)?.length ?? 0;
    t.warn(`CV cetak maksimal 2 halaman A4, tema ${theme}`, count > 0 && count <= 2, `${count} halaman`);
    await page.emulateMedia({ media: "print" });
    const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    t.check(`CV cetak berlatar putih, tema ${theme}`, bg === "rgb(255, 255, 255)", bg);
    await context.close();
  }
}

export default [
  { id: "T09", title: "Tata letak lintas ukuran dan tema", run: layout, browser: true },
  { id: "T10", title: "Aksesibilitas", run: accessibility, browser: true },
  { id: "T11", title: "Fungsi interaktif", run: behaviour, browser: true },
  { id: "T12", title: "Cetak CV", run: printing, browser: true },
];
