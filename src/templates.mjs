// Template HTML. Semua teks dari frontmatter wajib lewat esc().
export const esc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

export function formatDate(value) {
  const [year, month] = String(value).split("-");
  return month ? `${MONTHS[Number(month) - 1]} ${year}` : year;
}
export const period = (start, end) => `${formatDate(start)} – ${end ? formatDate(end) : "sekarang"}`;

const list = (items, cls) => `<ul class="${cls}">${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`;

export function layout({ site, page, path, main, assets, year, noindex = false }) {
  const isHome = path === "/";
  const title = isHome ? page.title : `${page.title} – ${site.name}`;
  const canonical = new URL(path, site.url).href;
  const image = new URL("/og.png", site.url).href;
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: site.name,
    jobTitle: site.role,
    url: site.url,
    email: `mailto:${site.email}`,
    address: { "@type": "PostalAddress", addressLocality: site.location },
    sameAs: (site.links ?? []).map((l) => l.url),
  };
  const nav = site.nav
    .map((n) => `<li><a href="${esc(n.href)}"${n.href === path ? ' aria-current="page"' : ""}>${esc(n.label)}</a></li>`)
    .join("");
  return `<!doctype html>
<html lang="${esc(site.lang ?? "id")}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(page.description)}">
<meta name="keywords" content="${esc((site.keywords ?? []).join(", "))}">
<meta name="author" content="${esc(site.name)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${esc(canonical)}">`}
<meta property="og:type" content="website">
<meta property="og:locale" content="id_ID">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(page.description)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="${esc(image)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#f5f8fb" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0b1a2b" media="(prefers-color-scheme: dark)">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/fonts/source-sans-3.woff" as="font" type="font/woff" crossorigin>
<link rel="stylesheet" href="${assets.css}">
<script src="${assets.theme}"></script>
<script src="${assets.js}" defer></script>
<script type="application/ld+json">${JSON.stringify(person).replace(/</g, "\\u003c")}</script>
</head>
<body>
<a class="skip" href="#konten">Lewati ke konten</a>
<header class="top">
  <div class="wrap top-row">
    <a class="brand" href="/">${esc(site.name)}</a>
    <div class="top-actions">
      <button class="btn-quiet" type="button" data-theme-toggle hidden>Ganti tema</button>
      <button class="btn-quiet menu-button" type="button" data-menu aria-expanded="false" aria-controls="menu">Menu</button>
    </div>
    <nav id="menu" aria-label="Utama"><ul>${nav}</ul></nav>
  </div>
</header>
<main id="konten" tabindex="-1">
${main}
</main>
<footer class="foot">
  <div class="wrap foot-grid">
    <div><p class="foot-name">${esc(site.name)}</p><p>${esc(site.role)}<br>${esc(site.location)}</p></div>
    <ul>
      <li><a href="mailto:${esc(site.email)}">${esc(site.email)}</a></li>
      <li><a href="tel:${esc(site.phone_link)}">${esc(site.phone_display)}</a></li>
      ${(site.links ?? []).map((l) => `<li><a href="${esc(l.url)}" rel="me noopener">${esc(l.label)}</a></li>`).join("")}
    </ul>
    <p class="copyright">© ${year} ${esc(site.name)}</p>
  </div>
</footer>
</body>
</html>
`;
}

const pageHead = (page, extra = "") =>
  `<div class="wrap page-head"><h1>${esc(page.title)}</h1><div class="lead">${page.html}</div>${extra}</div>`;

// Elemen khas: riwayat pendidikan dan kerja sebagai jalur dengan stasiun.
function route({ experience, education }) {
  const stops = [...education, ...experience].sort((a, b) => String(a.start).localeCompare(String(b.start)));
  return `<section class="wrap route-block" aria-labelledby="rute">
  <h2 id="rute">Rute sejauh ini</h2>
  <ol class="route">${stops
    .map((s) => {
      const now = s.role !== undefined && !s.end;
      return `<li${now ? ' class="now"' : ""}><span class="year">${esc(String(s.start).slice(0, 4))}</span><span class="stop">${esc(s.station)}</span>${now ? '<span class="here">posisi sekarang</span>' : ""}</li>`;
    })
    .join("")}</ol>
</section>`;
}

const jobSummary = (job) => `<article class="row">
  <p class="when">${esc(period(job.start, job.end))}</p>
  <div><h3>${esc(job.role)}</h3><p class="org">${esc(job.organization)}</p><p>${esc(job.summary)}</p></div>
</article>`;

export function home(c) {
  const page = c.pages.home;
  return `<section class="wrap hero">
  <h1>${esc(c.site.name)}</h1>
  <p class="role">${esc(c.site.role)} di ${esc(c.site.location.split(",")[0])}</p>
  <p class="tagline">${esc(page.tagline)}</p>
  <p class="actions"><a class="btn" href="/contact/">Hubungi saya</a><a class="btn btn-line" href="/about/">Tentang saya</a></p>
</section>
${route(c)}
<section class="wrap" aria-labelledby="layanan">
  <h2 id="layanan">Yang saya kerjakan</h2>
  <div class="columns">${c.services.map((s) => `<div><h3>${esc(s.title)}</h3>${s.html}</div>`).join("")}</div>
</section>
<section class="wrap split">
  <div class="prose">${page.html}</div>
  <dl class="facts">${(page.facts ?? []).map((f) => `<div><dt>${esc(f.label)}</dt><dd>${esc(f.value)}</dd></div>`).join("")}</dl>
</section>
<section class="wrap" aria-labelledby="terbaru">
  <h2 id="terbaru">Pengalaman terbaru</h2>
  ${c.experience.slice(0, 2).map(jobSummary).join("")}
  <p><a href="/experience/">Lihat semua pengalaman</a></p>
</section>`;
}

export function about(c) {
  const { site } = c;
  const info = [
    ["Nama lengkap", esc(site.name)],
    ["Profesi", esc(site.role)],
    ["Tempat, tanggal lahir", esc(site.birth)],
    ["Lokasi", esc(site.location)],
    ["Email", `<a href="mailto:${esc(site.email)}">${esc(site.email)}</a>`],
    ["Telepon", `<a href="tel:${esc(site.phone_link)}">${esc(site.phone_display)}</a>`],
  ].filter(([, v]) => v);
  return `${pageHead(c.pages.about)}
<section class="wrap" aria-labelledby="data"><h2 id="data">Data diri</h2>
<dl class="info">${info.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl></section>
<section class="wrap" aria-labelledby="pendidikan"><h2 id="pendidikan">Pendidikan</h2>
${educationRows(c)}
<p class="actions"><a class="btn" href="/skills/">Lihat kemampuan</a><a class="btn btn-line" href="/cv/">Buka CV</a></p></section>`;
}

const educationRows = (c) =>
  c.education
    .map(
      (e) => `<article class="row"><p class="when">${esc(period(e.start, e.end))}</p>
<div><h3>${esc(e.degree)}</h3><p class="org">${esc(e.institution)}</p>${e.detail ? `<p>${esc(e.detail)}</p>` : ""}</div></article>`,
    )
    .join("");

const skillRows = (skills) =>
  skills.map((s) => `<div class="row"><h3>${esc(s.title)}</h3><div class="${s.group === "teknis" ? "chips" : "prose"}">${s.html}</div></div>`).join("");

export function skills(c) {
  const groups = [["teknis", "Kemampuan teknis"], ["proyek", "Di proyek nyata"], ["nonteknis", "Kemampuan non-teknis"]];
  return `${pageHead(c.pages.skills)}
${groups
  .map(([key, label]) => {
    const items = c.skills.filter((s) => s.group === key);
    return items.length ? `<section class="wrap" aria-labelledby="g-${key}"><h2 id="g-${key}">${label}</h2>${skillRows(items)}</section>` : "";
  })
  .join("")}
<p class="wrap actions"><a class="btn" href="/certifications/">Lihat sertifikasi</a></p>`;
}

const jobDetail = (job) => `<article class="job" id="${esc(job.slug)}">
  <p class="when">${esc(period(job.start, job.end))}</p>
  <div><h2>${esc(job.role)}</h2><p class="org">${esc(job.organization)}</p><p class="summary">${esc(job.summary)}</p>
  <div class="prose">${job.html}</div>
  ${job.skills?.length ? `<h3>Keahlian</h3>${list(job.skills, "tags")}` : ""}</div>
</article>`;

export function experience(c) {
  return `${pageHead(c.pages.experience)}<div class="wrap timeline">${c.experience.map(jobDetail).join("")}</div>`;
}

const certRow = (cert) => {
  const meta = [["Penerbit", cert.issuer], ["Tahun", cert.year], ["Nomor", cert.number], ["Hasil", cert.result]].filter(([, v]) => v);
  return `<article class="row cert" id="${esc(cert.slug)}">
  <h2>${esc(cert.title)}</h2>
  <div><dl class="meta">${meta.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
  <div class="prose">${cert.html}</div>
  ${cert.url ? `<p><a href="${esc(cert.url)}" rel="noopener">Lihat bukti sertifikat</a></p>` : ""}</div>
</article>`;
};

export function certifications(c) {
  return `${pageHead(c.pages.certifications)}<div class="wrap">${c.certifications.map(certRow).join("")}</div>`;
}

export function contact(c) {
  const { site } = c;
  return `${pageHead(c.pages.contact)}
<div class="wrap split">
  <section aria-labelledby="langsung"><h2 id="langsung">Langsung</h2>
    <dl class="info stacked">
      <div><dt>Email</dt><dd><a href="mailto:${esc(site.email)}">${esc(site.email)}</a> <button class="btn-quiet" type="button" data-copy="${esc(site.email)}" hidden>Salin</button></dd></div>
      <div><dt>Telepon</dt><dd><a href="tel:${esc(site.phone_link)}">${esc(site.phone_display)}</a></dd></div>
      <div><dt>Lokasi</dt><dd>${esc(site.location)}</dd></div>
    </dl>
    ${site.whatsapp ? `<p><a class="btn" href="https://wa.me/${esc(site.whatsapp)}" rel="noopener">Chat WhatsApp</a></p>` : ""}
  </section>
  <section aria-labelledby="pesan"><h2 id="pesan">Kirim pesan</h2>
    <noscript><p>Formulir ini memerlukan JavaScript. Silakan kirim email ke ${esc(site.email)}.</p></noscript>
    <form data-contact data-email="${esc(site.email)}" data-endpoint="${esc(site.form_endpoint ?? "")}" hidden>
      <label for="f-name">Nama lengkap</label><input id="f-name" name="name" autocomplete="name" required maxlength="100">
      <label for="f-email">Email</label><input id="f-email" name="email" type="email" autocomplete="email" required maxlength="150">
      <label for="f-subject">Subjek</label><input id="f-subject" name="subject" required maxlength="150">
      <label for="f-message">Pesan</label><textarea id="f-message" name="message" rows="6" required maxlength="1500"></textarea>
      <button class="btn" type="submit">${site.form_endpoint ? "Kirim pesan" : "Buka di aplikasi email"}</button>
      <p class="status" role="status" aria-live="polite"></p>
    </form>
  </section>
</div>`;
}

export function cv(c) {
  const { site } = c;
  return `<div class="wrap cv">
  <header class="page-head"><h1>${esc(site.name)}</h1>
  <p class="role">${esc(site.role)}</p>
  <p>${esc(site.location)}<br><a href="mailto:${esc(site.email)}">${esc(site.email)}</a><br><a href="tel:${esc(site.phone_link)}">${esc(site.phone_display)}</a></p>
  <div class="lead">${c.pages.cv.html}</div>
  <p class="actions"><button class="btn" type="button" data-print hidden>Cetak atau simpan PDF</button></p></header>
  <section><h2>Pengalaman</h2>${c.experience.map((j) => `<article class="row"><p class="when">${esc(period(j.start, j.end))}</p><div><h3>${esc(j.role)}</h3><p class="org">${esc(j.organization)}</p><p>${esc(j.summary)}</p></div></article>`).join("")}</section>
  <section><h2>Pendidikan</h2>${educationRows(c)}</section>
  <section><h2>Kemampuan teknis</h2>${c.skills.filter((s) => s.group === "teknis").map((s) => `<div class="row"><h3>${esc(s.title)}</h3><div class="chips">${s.html}</div></div>`).join("")}</section>
  <section><h2>Sertifikasi</h2><ul class="plain">${c.certifications.map((x) => `<li><strong>${esc(x.title)}</strong>, ${esc(x.issuer)}${x.number ? `, no. ${esc(x.number)}` : ""}</li>`).join("")}</ul></section>
</div>`;
}

export const notFound = (c) => pageHead(c.pages["404"]);
