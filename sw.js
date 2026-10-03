const CACHE_PREFIX = "senda-spira-vanilla";
// scripts/build.mjs sustituye este valor por una huella del contenido publicado.
const CACHE_VERSION = "v11-1";
const CACHE_NAME = `${CACHE_PREFIX}-${CACHE_VERSION}`;
const MANIFEST = "./asset-manifest.json";

self.addEventListener("install", (event) => {
  event.waitUntil(cacheApplication());
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names.filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME).map((name) => caches.delete(name)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET" || new URL(event.request.url).origin !== self.location.origin) return;
  if (event.request.mode === "navigate") {
    event.respondWith(networkFirst(event.request, "./index.html"));
    return;
  }
  const path = new URL(event.request.url).pathname;
  event.respondWith(path.endsWith(".json") ? networkFirst(event.request) : cacheFirst(event.request));
});

async function cacheApplication() {
  const cache = await caches.open(CACHE_NAME);
  const response = await fetch(MANIFEST, { cache: "no-store" });
  if (!response.ok) throw new Error("No se pudo leer el manifiesto offline.");
  const assets = await response.json();
  // cache: "reload" evita copiar al caché offline versiones antiguas guardadas por el navegador.
  await cache.addAll(assets.files.map((file) => new Request(file, { cache: "reload" })));
}

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) (await caches.open(CACHE_NAME)).put(request, response.clone());
  return response;
}

async function networkFirst(request, fallback) {
  try {
    const response = await fetch(request);
    if (response.ok) (await caches.open(CACHE_NAME)).put(request, response.clone());
    return response;
  } catch {
    return (await caches.match(request)) || (fallback && (await caches.match(fallback))) || Response.error();
  }
}
