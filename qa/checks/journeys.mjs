// Fase 5 (qa/PLAN.md): perjalanan pengguna dan kondisi gagal.
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { build } from "../../scripts/build.mjs";
import { fixtureRoot } from "../fixture.mjs";
import { createSiteServer } from "../../scripts/serve.mjs";

const PHONE = { width: 375, height: 700 };

async function open(ctx, options = {}) {
  const context = await ctx.browser.newContext({ viewport: PHONE, ...options });
  return { context, page: await context.newPage() };
}

async function journeys(ctx, t) {
  for (const [label, viewport] of [["ponsel", PHONE], ["desktop", { width: 1280, height: 800 }]]) {
    const { context, page } = await open(ctx, { viewport });
    await page.goto(ctx.url + "/");
    const items = await page.locator("#menu a").evaluateAll((all) => all.map((a) => a.getAttribute("href")));
    const failed = [];
    for (const href of items) {
      if (await page.isVisible("[data-menu]")) await page.click("[data-menu]");
      await page.click(`#menu a[href="${href}"]`);
      await page.waitForURL(ctx.url + href);
      const current = await page.getAttribute('#menu a[aria-current="page"]', "href");
      if (current !== href || !(await page.isVisible("main h1"))) failed.push(href);
    }
    t.check(`${label}: semua menu sampai tujuan dan ditandai`, failed.length === 0, failed.join(", ") || `${items.length} menu`);

    const targets = new Set();
    for (const path of items.concat("/cv/")) {
      await page.goto(ctx.url + path);
      for (const href of await page.locator('a[href^="/"]').evaluateAll((all) => all.filter((a) => a.checkVisibility()).map((a) => a.getAttribute("href")))) targets.add(href);
    }
    const dead = [];
    for (const href of targets) if ((await page.goto(ctx.url + href))?.status() === 404) dead.push(href);
    t.check(`${label}: semua tautan internal yang terlihat terbuka`, dead.length === 0, dead.join(", ") || `${targets.size} tujuan`);

    await page.goto(ctx.url + "/");
    if (await page.isVisible("[data-menu]")) {
      await page.click("[data-menu]");
      await page.click('#menu a[href="/about/"]');
      await page.waitForURL(ctx.url + "/about/");
      await page.goBack();
      t.check(`${label}: menu tertutup setelah tombol kembali`, !(await page.isVisible('#menu a[href="/about/"]')));
    }
    await context.close();
  }
}

async function degraded(ctx, t) {
  const without = async (pattern) => {
    const r = await open(ctx);
    await r.page.route(pattern, (route) => route.abort());
    await r.page.goto(ctx.url + "/contact/", { waitUntil: "load" });
    return r;
  };

  let r = await without("**/assets/app.*.js");
  t.check("skrip utama gagal dimuat: menu tetap bisa diakses", await r.page.isVisible('#menu a[href="/about/"]'));
  t.check("skrip utama gagal dimuat: email tetap tersedia", await r.page.isVisible('main a[href^="mailto:"]'));
  await r.context.close();

  r = await without("**/assets/theme.*.js");
  await r.page.click("[data-theme-toggle]");
  t.check("skrip tema gagal dimuat: tombol tema dan menu tetap jalan", (await r.page.evaluate(() => !!document.documentElement.dataset.theme)) && ((await r.page.isVisible('#menu a[href="/about/"]')) || (await r.page.isVisible("[data-menu]"))));
  await r.context.close();

  r = await without("**/assets/styles.*.css");
  t.check("gaya gagal dimuat: judul dan menu tetap terbaca", (await r.page.isVisible("main h1")) && (await r.page.isVisible('#menu a[href="/about/"]')));
  await r.context.close();

  r = await without("**/fonts/*");
  const over = await r.page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  t.check("font gagal dimuat: tata letak tidak meluap", over <= 0, `${over}px`);
  await r.context.close();

  r = await open(ctx, { colorScheme: "light" });
  const errors = [];
  r.page.on("pageerror", (e) => errors.push(e.message));
  await r.page.addInitScript(() => {
    for (const method of ["getItem", "setItem"]) Storage.prototype[method] = () => { throw new Error("ditolak"); };
  });
  await r.page.goto(ctx.url + "/");
  await r.page.click("[data-theme-toggle]");
  t.check("penyimpanan browser ditolak: tema tetap bisa diganti", errors.length === 0 && (await r.page.evaluate(() => document.documentElement.dataset.theme === "dark")), errors.join("; "));
  await r.context.close();
}

async function fillForm(page, message) {
  for (const [id, value] of [["name", "Uji"], ["email", "uji@example.com"], ["subject", "Uji"], ["message", message]]) await page.fill(`#f-${id}`, value);
}

async function form(real, t) {
  const root = fixtureRoot(real.root);
  build(join(root, "dist"), root);
  const fixtureServer = createSiteServer(join(root, "dist"));
  await new Promise((ok) => fixtureServer.listen(0, "127.0.0.1", ok));
  const ctx = { ...real, root, url: `http://127.0.0.1:${fixtureServer.address().port}` };
  // Tanpa endpoint: tangkap tautan mailto yang dibuka.
  const mail = await open(ctx, { permissions: ["clipboard-read", "clipboard-write"] });
  const capture = async (message) => {
    await mail.page.goto(ctx.url + "/contact/");
    await mail.page.evaluate(() => {
      window.opened = "";
      document.addEventListener("click", (e) => {
        const link = e.target.closest?.('a[href^="mailto:"]');
        if (link) { window.opened = link.href; e.preventDefault(); }
      }, true);
    });
    await fillForm(mail.page, message);
    await mail.page.click("form [type=submit]");
    await mail.page.waitForTimeout(200);
    return mail.page.evaluate(() => window.opened);
  };
  let url = await capture("Halo & salam?\nBaris 2 #1");
  t.check("pesan pendek: isi email utuh", url.startsWith("mailto:") && decodeURIComponent(url).includes("Halo & salam?\nBaris 2 #1"), url.slice(0, 60));
  const long = "kata panjang ".repeat(115);
  url = await capture(long);
  const clipboard = await mail.page.evaluate(() => navigator.clipboard.readText());
  t.check("pesan panjang: tautan email tidak melebihi 2000 karakter", url.length > 0 && url.length <= 2000, `${url.length} karakter`);
  t.check("pesan panjang: isi lengkap disalin ke papan klip", clipboard.includes(long.trim()), `${clipboard.length} karakter`);
  await mail.context.close();

  const tmp = mkdtempSync(join(tmpdir(), "qa-hang-"));
  for (const d of ["content", "src", "public"]) cpSync(join(ctx.root, d), join(tmp, d), { recursive: true });
  const site = join(tmp, "content/site.md");
  writeFileSync(site, readFileSync(site, "utf8").replace('form_endpoint: ""', 'form_endpoint: "https://form.example/f/uji"'));
  build(join(tmp, "dist"), tmp);
  const server = createSiteServer(join(tmp, "dist"));
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const hang = await open(ctx);
  let sent = 0;
  await hang.page.clock.install();
  await hang.page.route("https://form.example/**", () => { sent++; });
  await hang.page.goto(`http://127.0.0.1:${server.address().port}/contact/`);
  await fillForm(hang.page, "Uji");
  await hang.page.evaluate(() => { const f = document.querySelector("form"); f.requestSubmit(); f.requestSubmit(); });
  await hang.page.waitForTimeout(300);
  t.check("klik ganda tidak mengirim dua kali", sent === 1, `${sent} permintaan`);
  await hang.page.clock.runFor(30_000);
  await hang.page.waitForTimeout(300);
  const state = await hang.page.evaluate(() => ({ disabled: document.querySelector("form [type=submit]").disabled, text: document.querySelector(".status").textContent, failed: document.querySelector("form").dataset.failed, kept: document.querySelector("#f-message").value }));
  t.check("layanan tidak menjawab: pesan gagal tampil, tombol aktif lagi, isian tidak hilang", !state.disabled && state.text === state.failed && state.kept === "Uji", `tombol ${state.disabled ? "terkunci" : "aktif"}: ${state.text}`);
  await hang.context.close();
  server.closeAllConnections();
  server.close();
  fixtureServer.closeAllConnections();
  fixtureServer.close();
  rmSync(tmp, { recursive: true, force: true });
  rmSync(root, { recursive: true, force: true });
}

export default [
  { id: "T27", title: "Perjalanan pengguna", run: journeys, browser: true },
  { id: "T28", title: "Kondisi gagal", run: degraded, browser: true },
  { id: "T29", title: "Formulir di kondisi sulit", run: form, browser: true },
];
