import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const project = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const root = path.join(project, "dist");
const port = Number(process.env.PORT || 4173);
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webmanifest": "application/manifest+json",
};

http
  .createServer((request, response) => {
    let pathname;
    try {
      pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    } catch {
      return send(response, 400, "Petición no válida");
    }
    const safe = path.normalize(pathname).replace(/^(\.\.[/\\])+/, "");
    let file = path.join(root, safe === "/" ? "index.html" : safe);
    if (file !== root && !file.startsWith(root + path.sep)) return send(response, 403, "Acceso denegado");
    fs.stat(file, (error, stat) => {
      if (error || !stat.isFile()) {
        // Un recurso con extensión que no existe es un 404 real; el resto vuelve a la app.
        if (path.extname(safe)) return send(response, 404, "No encontrado");
        file = path.join(root, "index.html");
      }
      fs.readFile(file, (readError, data) => {
        if (readError) return send(response, 404, "No encontrado");
        response.writeHead(200, {
          "Content-Type": types[path.extname(file)] || "application/octet-stream",
          "Cache-Control": "no-cache",
        });
        response.end(data);
      });
    });
  })
  .listen(port, "127.0.0.1", () => process.stdout.write(`http://127.0.0.1:${port}\n`));

function send(response, status, body) {
  response.writeHead(status, { "Content-Type": "text/plain; charset=utf-8" });
  response.end(body);
}
