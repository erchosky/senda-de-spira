import { createHash } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const project = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(project, "dist");
const RELEASE = "v11-1";

await fs.rm(dist, { recursive: true, force: true });
await fs.mkdir(dist, { recursive: true });

await Promise.all([
  copy("data"),
  copy("assets"),
  copy("manifest.webmanifest"),
  copy("404.html"),
  copy("robots.txt"),
  copy("sw.js"),
]);

await build({
  entryPoints: {
    app: path.join(project, "js/app.js"),
    "theme-bootstrap": path.join(project, "js/theme-bootstrap.js"),
  },
  outdir: path.join(dist, "js"),
  bundle: true,
  splitting: true,
  format: "esm",
  platform: "browser",
  target: ["es2022"],
  minify: true,
  entryNames: "[name]",
  chunkNames: "chunks/[name]-[hash]",
  legalComments: "none",
});
await build({
  entryPoints: { app: path.join(project, "css/app.css") },
  outdir: path.join(dist, "css"),
  bundle: true,
  minify: true,
  entryNames: "[name]",
  legalComments: "none",
});

const sourceHtml = await fs.readFile(path.join(project, "index.html"), "utf8");
await fs.writeFile(path.join(dist, "index.html"), sourceHtml);
const files = (await walk(dist))
  .map((file) => `./${path.relative(dist, file).split(path.sep).join("/")}`)
  .filter((file) => file !== "./asset-manifest.json")
  .sort();
files.push("./asset-manifest.json");

// La versión de caché deriva del contenido publicado: cualquier cambio en JS,
// CSS, datos o recursos genera un sw.js distinto y la PWA instalada se actualiza.
const hash = createHash("sha256");
for (const file of files.filter((name) => name !== "./asset-manifest.json" && name !== "./sw.js")) {
  hash.update(file);
  hash.update(await fs.readFile(path.join(dist, file)));
}
const version = `${RELEASE}-${hash.digest("hex").slice(0, 10)}`;
const worker = await fs.readFile(path.join(dist, "sw.js"), "utf8");
const versionPattern = /const CACHE_VERSION = "[^"]*";/;
if (!versionPattern.test(worker)) throw new Error("sw.js no declara CACHE_VERSION.");
await fs.writeFile(path.join(dist, "sw.js"), worker.replace(versionPattern, `const CACHE_VERSION = "${version}";`));
await fs.writeFile(path.join(dist, "asset-manifest.json"), `${JSON.stringify({ version, files }, null, 2)}\n`);
process.stdout.write(`Build ${version} · ${files.length} archivos en dist/\n`);

function copy(relative) {
  return fs.cp(path.join(project, relative), path.join(dist, relative), { recursive: true });
}
async function walk(directory) {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((entry) => {
      const target = path.join(directory, entry.name);
      return entry.isDirectory() ? walk(target) : [target];
    }),
  );
  return nested.flat();
}
