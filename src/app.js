// Peningkatan progresif: situs tetap terbaca tanpa JavaScript.
const root = document.documentElement;
const $ = (s) => document.querySelector(s);

const themeButton = $("[data-theme-toggle]");
if (themeButton) {
  const dark = () => (root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches);
  const label = () => (themeButton.textContent = dark() ? "Mode terang" : "Mode gelap");
  themeButton.hidden = false;
  label();
  themeButton.addEventListener("click", () => {
    root.dataset.theme = dark() ? "light" : "dark";
    try { localStorage.setItem("theme", root.dataset.theme); } catch {}
    label();
  });
}

const menuButton = $("[data-menu]");
if (menuButton) {
  const set = (open) => {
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
      copyButton.textContent = "Tersalin";
    } catch {
      copyButton.textContent = "Gagal menyalin";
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
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const { email, endpoint } = form.dataset;
    if (!endpoint) {
      const body = `${data.get("message")}\n\n${data.get("name")}\n${data.get("email")}`;
      location.href = `mailto:${email}?subject=${encodeURIComponent(data.get("subject"))}&body=${encodeURIComponent(body)}`;
      status.textContent = `Draf email dibuka. Tekan kirim di aplikasi email Anda. Jika tidak terbuka, kirim ke ${email}.`;
      return;
    }
    const button = form.querySelector("[type=submit]");
    button.disabled = true;
    status.textContent = "Mengirim pesan…";
    try {
      const response = await fetch(endpoint, { method: "POST", body: data, headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error(response.status);
      form.reset();
      status.textContent = "Pesan terkirim.";
    } catch {
      status.textContent = `Pesan gagal terkirim. Silakan kirim email langsung ke ${email}.`;
    } finally {
      button.disabled = false;
    }
  });
}
