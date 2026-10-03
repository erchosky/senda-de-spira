import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const project = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const text = (file) => fs.readFile(path.join(project, file), "utf8");

test("HTML semántico, CSP y navegación accesible", async () => {
  const html = await text("index.html");
  for (const token of ["<header", "<nav", "<main", "<footer", "Content-Security-Policy", "aria-live", "<dialog"])
    assert.ok(html.includes(token), token);
  assert.ok(!html.includes("onclick="));
  assert.ok(html.includes("viewport-fit=cover"));
  for (const token of [
    "apple-mobile-web-app-capable",
    "apple-mobile-web-app-status-bar-style",
    "apple-mobile-web-app-title",
    "theme-bootstrap.js",
    "update-banner",
  ])
    assert.ok(html.includes(token), token);
  assert.ok(!html.includes("style-src 'self' 'unsafe-inline'"));
});

test("la CSP estricta no depende de estilos creados desde JavaScript", async () => {
  const files = await walk(path.join(project, "js"));
  const source = (await Promise.all(files.map((file) => fs.readFile(file, "utf8")))).join("\n");
  assert.ok(!source.includes("style: {"));
  assert.ok(!source.includes("node.style"));
  assert.ok(source.includes('"progress"'));
});

test("controles táctiles y áreas seguras están cubiertos", async () => {
  const checklist = await text("css/components/checklist.css");
  const navigation = await text("css/components/navigation.css");
  const allCssFiles = (await walk(path.join(project, "css"))).filter((file) => file.endsWith(".css"));
  const allCss = (await Promise.all(allCssFiles.map((file) => fs.readFile(file, "utf8")))).join("\n");
  assert.match(checklist, /\.task-toggle[\s\S]*?min-width:\s*44px/);
  assert.match(checklist, /\.capture-buttons button[\s\S]*?min-height:\s*44px/);
  assert.match(navigation, /\.main-navigation a[\s\S]*?min-height:\s*44px/);
  for (const inset of [
    "safe-area-inset-top",
    "safe-area-inset-right",
    "safe-area-inset-bottom",
    "safe-area-inset-left",
  ])
    assert.ok(allCss.includes(inset), inset);
});

test("manifest PWA válido y con iconos instalables", async () => {
  const manifest = JSON.parse(await text("manifest.webmanifest"));
  assert.equal(manifest.display, "standalone");
  assert.ok(manifest.icons.some((icon) => icon.sizes === "192x192"));
  assert.ok(manifest.icons.some((icon) => icon.purpose === "maskable"));
});

test("service worker incluye caché versionada, navegación y JSON", async () => {
  const worker = await text("sw.js");
  for (const token of [
    "CACHE_VERSION",
    "asset-manifest.json",
    'request.mode === "navigate"',
    'path.endsWith(".json")',
    "response.ok",
    "SKIP_WAITING",
  ])
    assert.ok(worker.includes(token), token);
  assert.ok(!worker.includes("await self.skipWaiting()"));
});

test("tema claro, controles sin zoom y actualización PWA tienen estilos dedicados", async () => {
  const themes = await text("css/themes.css");
  const base = await text("css/base.css");
  const dialogs = await text("css/components/dialogs.css");
  assert.ok(themes.includes('html[data-theme="light"]'));
  assert.match(base, /input,[\s\S]*?font-size:\s*1rem/);
  assert.ok(dialogs.includes(".update-banner"));
});

test("el build incorpora el arranque de tema y la caché v11", async () => {
  const build = await text("scripts/build.mjs");
  assert.ok(build.includes('"theme-bootstrap"'));
  assert.ok(build.includes('"v11-1"'));
});

test("la aplicación sigue siendo JavaScript nativo y TypeScript solo valida tipos", async () => {
  const files = await walk(project);
  const forbiddenExtensions = files.filter((file) => /\.(tsx|ts|jsx)$/.test(file));
  assert.deepEqual(forbiddenExtensions, []);
  const packageJson = await text("package.json");
  for (const name of ['"react"', '"next"']) assert.ok(!packageJson.includes(name), name);
  assert.ok(packageJson.includes('"typescript"'));
});

async function walk(directory) {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  const rows = await Promise.all(
    entries
      .filter((entry) => !["dist", "node_modules"].includes(entry.name))
      .map((entry) => {
        const target = path.join(directory, entry.name);
        return entry.isDirectory() ? walk(target) : [target];
      }),
  );
  return rows.flat();
}
