// Server pratinjau lokal (tanpa dependensi). Build ulang tiap permintaan halaman.
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { build, ROOT } from "./build.mjs";

const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png", ".woff": "font/woff", ".xml": "application/xml", ".txt": "text/plain; charset=utf-8" };

// Server statis untuk folder hasil build, memakai header global dari _headers.
export function createSiteServer(dist, { rebuild } = {}) {
  return createServer((req, res) => {
    try {
      let path;
      try {
        path = decodeURIComponent(new URL(req.url, "http://x").pathname);
      } catch {
        res.writeHead(400, { "content-type": "text/plain; charset=utf-8" });
        return res.end("Alamat tidak valid");
      }
      if (path.endsWith("/")) rebuild?.();
      let file = normalize(join(dist, path));
      const outside = file !== dist && !file.startsWith(dist + sep);
      if (outside) file = join(dist, "404.html");
      if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
      const found = !outside && existsSync(file);
      if (!found) file = join(dist, "404.html");
      // Header yang sama dengan produksi agar CSP ikut teruji.
      const block = readFileSync(join(dist, "_headers"), "utf8").split("\n\n")[0].split("\n").slice(1);
      const headers = Object.fromEntries(block.map((line) => line.trim().split(/: (.*)/s).slice(0, 2)));
      delete headers["Strict-Transport-Security"];
      res.writeHead(found ? 200 : 404, { ...headers, "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
      res.end(readFileSync(file));
    } catch (error) {
      res.writeHead(500, { "content-type": "text/plain; charset=utf-8" });
      res.end(error.message);
    }
  });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const dist = join(ROOT, "dist");
  const port = Number(process.env.PORT ?? 4321);
  build(dist);
  createSiteServer(dist, { rebuild: () => build(dist) }).listen(port, "127.0.0.1", () => console.log(`Pratinjau: http://localhost:${port}`));
}
