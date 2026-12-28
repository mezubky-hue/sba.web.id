// Server pratinjau lokal (tanpa dependensi). Build ulang tiap permintaan halaman.
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize, sep } from "node:path";
import { build, ROOT } from "./build.mjs";

const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png", ".woff": "font/woff", ".xml": "application/xml", ".txt": "text/plain; charset=utf-8" };
const dist = join(ROOT, "dist");
const port = Number(process.env.PORT ?? 4321);
build(dist);

createServer((req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (path.endsWith("/")) build(dist);
    let file = normalize(join(dist, path));
    if (file !== dist && !file.startsWith(dist + sep)) file = join(dist, "404.html");
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
    const found = existsSync(file);
    if (!found) file = join(dist, "404.html");
    // Pakai header global dari _headers agar CSP diuji sama seperti di produksi.
    const block = readFileSync(join(dist, "_headers"), "utf8").split("\n\n")[0].split("\n").slice(1);
    const headers = Object.fromEntries(block.map((line) => line.trim().split(/: (.*)/s).slice(0, 2)));
    delete headers["Strict-Transport-Security"];
    res.writeHead(found ? 200 : 404, { ...headers, "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
    res.end(readFileSync(file));
  } catch (error) {
    res.writeHead(500, { "content-type": "text/plain; charset=utf-8" });
    res.end(error.message);
  }
}).listen(port, "127.0.0.1", () => console.log(`Pratinjau: http://localhost:${port}`));
