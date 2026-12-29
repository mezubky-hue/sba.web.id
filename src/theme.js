// Dijalankan sebelum render agar tema tidak berkedip.
document.documentElement.classList.add("js");
try {
  const saved = localStorage.getItem("theme");
  if (saved === "light" || saved === "dark") document.documentElement.dataset.theme = saved;
} catch {}

// Bila skrip utama gagal dimuat, lepaskan kelas "js" agar menu tidak tersembunyi selamanya.
addEventListener("load", () => {
  if (!document.documentElement.dataset.ready) document.documentElement.classList.remove("js");
});
