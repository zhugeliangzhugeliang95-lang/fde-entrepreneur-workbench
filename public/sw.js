// Bump this app-specific version whenever a precached file changes.
const PREFIX = "fde-workbench-shell-";
const CACHE = PREFIX + "v3";
const FILES = ["/offline.html", "/manifest.json", "/icons/icon-192.png", "/icons/icon-512.png",
  "/icons/maskable-512.png", "/icons/apple-touch-icon.png"];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(
    FILES.map(path => new Request(path, { cache: "reload", credentials: "same-origin" }))
  )));
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (!url.search && FILES.includes(url.pathname)) {
    event.respondWith(caches.match(request, { cacheName: CACHE }).then(hit => hit || fetch(request)));
    return;
  }
  if (request.mode !== "navigate" || /^\/(api|auth|_next)(\/|$)/.test(url.pathname)) return;
  event.respondWith((async () => {
    try { return await fetch(request); }
    catch {
      const offline = await caches.match("/offline.html", { cacheName: CACHE });
      return offline || Response.error();
    }
  })());
});
