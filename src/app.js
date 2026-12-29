// Peningkatan progresif: situs tetap terbaca tanpa JavaScript.
const root = document.documentElement;
/** @param {string} s @returns {any} */
const $ = (s) => document.querySelector(s);

// Samakan warna bilah browser dengan tema yang dipilih pengguna.
const syncBar = () => {
  if (!root.dataset.theme) return;
  const paper = getComputedStyle(root).getPropertyValue("--paper").trim();
  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => meta.setAttribute("content", paper));
};
syncBar();

const themeButton = $("[data-theme-toggle]");
if (themeButton) {
  const dark = () => (root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches);
  const label = () => (themeButton.textContent = dark() ? themeButton.dataset.light : themeButton.dataset.dark);
  themeButton.hidden = false;
  label();
  themeButton.addEventListener("click", () => {
    root.dataset.theme = dark() ? "light" : "dark";
    try { localStorage.setItem("theme", root.dataset.theme); } catch {}
    label();
    syncBar();
  });
}

const menuButton = $("[data-menu]");
if (menuButton) {
  const set = (/** @type {boolean} */ open) => {
    menuButton.setAttribute("aria-expanded", String(open));
    $("#menu").classList.toggle("open", open);
  };
  menuButton.addEventListener("click", () => set(menuButton.getAttribute("aria-expanded") !== "true"));
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
      set(false);
      menuButton.focus();
    }
  });
}

const copyButton = $("[data-copy]");
if (copyButton && navigator.clipboard) {
  copyButton.hidden = false;
  copyButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(copyButton.dataset.copy);
      copyButton.textContent = copyButton.dataset.done;
    } catch {
      copyButton.textContent = copyButton.dataset.failed;
    }
  });
}

const printButton = $("[data-print]");
if (printButton) {
  printButton.hidden = false;
  printButton.addEventListener("click", () => print());
}

const form = $("[data-contact]");
if (form) {
  form.hidden = false;
  const status = form.querySelector(".status");
  form.addEventListener("submit", async (/** @type {Event} */ event) => {
    event.preventDefault();
    const data = new FormData(form);
    const { email, endpoint } = form.dataset;
    if (!endpoint) {
      const body = `${data.get("message")}\n\n${data.get("name")}\n${data.get("email")}`;
      location.href = `mailto:${email}?subject=${encodeURIComponent(String(data.get("subject")))}&body=${encodeURIComponent(body)}`;
      status.textContent = form.dataset.draft;
      return;
    }
    const button = form.querySelector("[type=submit]");
    button.disabled = true;
    status.textContent = form.dataset.sending;
    try {
      const response = await fetch(endpoint, { method: "POST", body: data, headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error(String(response.status));
      form.reset();
      status.textContent = form.dataset.sent;
    } catch {
      status.textContent = form.dataset.failed;
    } finally {
      button.disabled = false;
    }
  });
}
