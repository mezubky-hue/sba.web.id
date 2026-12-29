// Template HTML. Semua teks dari frontmatter wajib lewat esc().
export const esc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export function formatDate(value, ui) {
  const [year, month, day] = String(value).split("-");
  if (!month) return year;
  return `${day ? `${Number(day)} ` : ""}${ui.months[Number(month) - 1]} ${year}`;
}
export const period = (start, end, ui) => `${formatDate(start, ui)} – ${end ? formatDate(end, ui) : ui.present}`;
const fill = (text, values) => text.replace(/\{(\w+)\}/g, (match, key) => values[key] ?? match);

// Telepon boleh kosong: tanpa tautan bila phone_link kosong, hilang bila teksnya kosong.
const phone = (site) => {
  if (!site.phone_display) return "";
  return site.phone_link ? `<a href="tel:${esc(site.phone_link)}">${esc(site.phone_display)}</a>` : esc(site.phone_display);
};
const when = (value, html) => (value && (!Array.isArray(value) || value.length) ? html : "");

const list = (items, cls) => `<ul class="${cls}">${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`;

export function layout({ site, ui, page, path, main, assets, year, noindex = false }) {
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
<a class="skip" href="#konten">${esc(ui.skip_link)}</a>
<header class="top">
  <div class="wrap top-row">
    <a class="brand" href="/">${esc(site.name)}</a>
    <div class="top-actions">
      <button class="btn-quiet" type="button" data-theme-toggle data-light="${esc(ui.theme_light)}" data-dark="${esc(ui.theme_dark)}" hidden>${esc(ui.theme_toggle)}</button>
      <button class="btn-quiet menu-button" type="button" data-menu aria-expanded="false" aria-controls="menu">${esc(ui.menu)}</button>
    </div>
    <nav id="menu" aria-label="${esc(ui.nav_label)}"><ul>${nav}</ul></nav>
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
      ${when(phone(site), `<li>${phone(site)}</li>`)}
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
function route({ experience, education, ui }) {
  const stops = [...education, ...experience].sort((a, b) => String(a.start).localeCompare(String(b.start)));
  if (!stops.length) return "";
  return `<section class="wrap" aria-labelledby="rute">
  <h2 id="rute">${esc(ui.route_heading)}</h2>
  <ol class="route">${stops
    .map((s) => {
      const now = s.role !== undefined && !s.end;
      return `<li${now ? ' class="now"' : ""}><span class="year">${esc(String(s.start).slice(0, 4))}</span><span class="stop">${esc(s.station)}</span>${now ? `<span class="here">${esc(ui.route_now)}</span>` : ""}</li>`;
    })
    .join("")}</ol>
</section>`;
}

const jobSummary = (job, ui) => `<article class="row">
  <p class="when">${esc(period(job.start, job.end, ui))}</p>
  <div><h3>${esc(job.role)}</h3><p class="org">${esc(job.organization)}</p><p>${esc(job.summary)}</p></div>
</article>`;

export function home(c) {
  const { ui } = c;
  const page = c.pages.home;
  return `<section class="wrap hero">
  <h1>${esc(c.site.name)}</h1>
  <p class="role">${esc(fill(ui.role_location, { role: c.site.role, city: c.site.location.split(",")[0] }))}</p>
  <p class="tagline">${esc(page.tagline)}</p>
  <p class="actions"><a class="btn" href="/contact/">${esc(ui.contact_me)}</a><a class="btn btn-line" href="/about/">${esc(ui.about_me)}</a></p>
</section>
${route(c)}
${when(c.services, `<section class="wrap" aria-labelledby="layanan">
  <h2 id="layanan">${esc(ui.services_heading)}</h2>
  <div class="columns">${c.services.map((s) => `<div><h3>${esc(s.title)}</h3>${s.html}</div>`).join("")}</div>
</section>`)}
<section class="wrap split">
  <div class="prose">${page.html}</div>
  <dl class="facts">${(page.facts ?? []).map((f) => `<div><dt>${esc(f.label)}</dt><dd>${esc(f.value)}</dd></div>`).join("")}</dl>
</section>
${when(c.experience, `<section class="wrap" aria-labelledby="terbaru">
  <h2 id="terbaru">${esc(ui.recent_heading)}</h2>
  ${c.experience.slice(0, 2).map((j) => jobSummary(j, ui)).join("")}
  <p><a href="/experience/">${esc(ui.all_experience)}</a></p>
</section>`)}`;
}

export function about(c) {
  const { site, ui } = c;
  const info = [
    [esc(ui.full_name), esc(site.name)],
    [esc(ui.profession), esc(site.role)],
    [esc(ui.birth), esc(site.birth)],
    [esc(ui.location), esc(site.location)],
    [esc(ui.email), `<a href="mailto:${esc(site.email)}">${esc(site.email)}</a>`],
    [esc(ui.phone), phone(site)],
  ].filter(([, v]) => v);
  return `${pageHead(c.pages.about)}
<section class="wrap" aria-labelledby="data"><h2 id="data">${esc(ui.personal_heading)}</h2>
<dl class="info">${info.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl></section>
<section class="wrap">
${when(c.education, `<h2>${esc(ui.education_heading)}</h2>${educationRows(c)}`)}
<p class="actions"><a class="btn" href="/skills/">${esc(ui.see_skills)}</a><a class="btn btn-line" href="/cv/">${esc(ui.open_cv)}</a></p></section>`;
}

const educationRows = (c) =>
  c.education
    .map(
      (e) => `<article class="row"><p class="when">${esc(period(e.start, e.end, c.ui))}</p>
<div><h3>${esc(e.degree)}</h3><p class="org">${esc(e.institution)}</p>${e.detail ? `<p>${esc(e.detail)}</p>` : ""}</div></article>`,
    )
    .join("");

const skillRows = (skills) =>
  skills.map((s) => `<div class="row"><h3>${esc(s.title)}</h3><div class="${s.group === "teknis" ? "chips" : "prose"}">${s.html}</div></div>`).join("");

export function skills(c) {
  const { ui } = c;
  const groups = ["teknis", "proyek", "nonteknis"].map((key) => [key, esc(ui[`skills_${key}`])]);
  return `${pageHead(c.pages.skills)}
${groups
  .map(([key, label]) => {
    const items = c.skills.filter((s) => s.group === key);
    return items.length ? `<section class="wrap" aria-labelledby="g-${key}"><h2 id="g-${key}">${label}</h2>${skillRows(items)}</section>` : "";
  })
  .join("")}
<p class="wrap actions"><a class="btn" href="/certifications/">${esc(c.ui.see_certifications)}</a></p>`;
}

const jobDetail = (job, ui) => `<article class="job" id="${esc(job.slug)}">
  <p class="when">${esc(period(job.start, job.end, ui))}</p>
  <div><h2>${esc(job.role)}</h2><p class="org">${esc(job.organization)}</p><p class="summary">${esc(job.summary)}</p>
  <div class="prose">${job.html}</div>
  ${job.skills?.length ? `<h3>${esc(ui.job_skills)}</h3>${list(job.skills, "tags")}` : ""}</div>
</article>`;

export function experience(c) {
  return `${pageHead(c.pages.experience)}<div class="wrap timeline">${c.experience.map((j) => jobDetail(j, c.ui)).join("")}</div>`;
}

const certRow = (cert, ui) => {
  const meta = [[ui.cert_issuer, cert.issuer], [ui.cert_year, cert.year], [ui.cert_number, cert.number], [ui.cert_result, cert.result]].filter(([, v]) => v);
  return `<article class="row cert" id="${esc(cert.slug)}">
  <h2>${esc(cert.title)}</h2>
  <div><dl class="meta">${meta.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
  <div class="prose">${cert.html}</div>
  ${cert.url ? `<p><a href="${esc(cert.url)}" rel="noopener">${esc(ui.cert_proof)}</a></p>` : ""}</div>
</article>`;
};

export function certifications(c) {
  return `${pageHead(c.pages.certifications)}<div class="wrap">${c.certifications.map((x) => certRow(x, c.ui)).join("")}</div>`;
}

export function contact(c) {
  const { site, ui } = c;
  return `${pageHead(c.pages.contact)}
<div class="wrap split">
  <section aria-labelledby="langsung"><h2 id="langsung">${esc(ui.direct_heading)}</h2>
    <dl class="info stacked">
      <div><dt>${esc(ui.email)}</dt><dd><a href="mailto:${esc(site.email)}">${esc(site.email)}</a> <button class="btn-quiet" type="button" data-copy="${esc(site.email)}" data-done="${esc(ui.copied)}" data-failed="${esc(ui.copy_failed)}" hidden>${esc(ui.copy)}</button></dd></div>
      ${when(phone(site), `<div><dt>${esc(ui.phone)}</dt><dd>${phone(site)}</dd></div>`)}
      <div><dt>${esc(ui.location)}</dt><dd>${esc(site.location)}</dd></div>
    </dl>
    ${site.whatsapp ? `<p><a class="btn" href="https://wa.me/${esc(site.whatsapp)}" rel="noopener">${esc(ui.whatsapp)}</a></p>` : ""}
  </section>
  <section aria-labelledby="pesan"><h2 id="pesan">${esc(ui.form_heading)}</h2>
    <noscript><p>${esc(fill(ui.form_noscript, { email: site.email }))}</p></noscript>
    <form data-contact data-email="${esc(site.email)}" data-endpoint="${esc(site.form_endpoint ?? "")}"
      data-draft="${esc(fill(ui.status_draft, { email: site.email }))}" data-long="${esc(fill(ui.status_long, { email: site.email }))}" data-sending="${esc(ui.status_sending)}" data-sent="${esc(ui.status_sent)}" data-failed="${esc(fill(ui.status_failed, { email: site.email }))}" hidden>
      <label for="f-name">${esc(ui.form_name)}</label><input id="f-name" name="name" autocomplete="name" required maxlength="100">
      <label for="f-email">${esc(ui.form_email)}</label><input id="f-email" name="email" type="email" autocomplete="email" required maxlength="150">
      <label for="f-subject">${esc(ui.form_subject)}</label><input id="f-subject" name="subject" required maxlength="150">
      <label for="f-message">${esc(ui.form_message)}</label><textarea id="f-message" name="message" rows="6" required maxlength="1500"></textarea>
      <button class="btn" type="submit">${esc(site.form_endpoint ? ui.form_send : ui.form_open_mail)}</button>
      <p class="status" role="status" aria-live="polite"></p>
    </form>
  </section>
</div>`;
}

export function cv(c) {
  const { site, ui } = c;
  return `<div class="wrap cv">
  <header class="page-head"><h1>${esc(site.name)}</h1>
  <p class="role">${esc(site.role)}</p>
  <p>${esc(site.location)}<br><a href="mailto:${esc(site.email)}">${esc(site.email)}</a>${when(phone(site), `<br>${phone(site)}`)}</p>
  <div class="lead">${c.pages.cv.html}</div>
  <p class="actions"><button class="btn" type="button" data-print hidden>${esc(ui.print_cv)}</button></p></header>
  ${when(c.experience, `<section><h2>${esc(ui.cv_experience)}</h2>${c.experience.map((j) => `<article class="row"><p class="when">${esc(period(j.start, j.end, ui))}</p><div><h3>${esc(j.role)}</h3><p class="org">${esc(j.organization)}</p><p>${esc(j.summary)}</p></div></article>`).join("")}</section>`)}
  ${when(c.education, `<section><h2>${esc(ui.education_heading)}</h2>${educationRows(c)}</section>`)}
  ${when(c.skills.some((s) => s.group === "teknis"), `<section><h2>${esc(ui.skills_teknis)}</h2>${c.skills.filter((s) => s.group === "teknis").map((s) => `<div class="row"><h3>${esc(s.title)}</h3><div class="chips">${s.html}</div></div>`).join("")}</section>`)}
  ${when(c.certifications, `<section><h2>${esc(ui.cv_certifications)}</h2><ul class="plain">${c.certifications.map((x) => `<li><strong>${esc(x.title)}</strong>, ${esc(x.issuer)}${x.number ? `, ${esc(ui.cert_number_short)} ${esc(x.number)}` : ""}</li>`).join("")}</ul></section>`)}
</div>`;
}

export const notFound = (c) => pageHead(c.pages["404"]);
