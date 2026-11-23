const CACHE_NAME = "hiragana-cache-v14";
const APP_SHELL = [
  "./",
  "index.html",
  "style.css?v=13",
  "i18n.js?v=13",
  "data.js?v=13",
  "app.js?v=13",
  "manifest.json",
  "fonts/m-plus-2.woff2",
  "fonts/klee-one-400.woff2",
  "fonts/klee-one-600.woff2",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-512-maskable.png",
  "icons/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

// Network-first, falling back to the cache when offline. This means updates
// (new HTML/CSS/JS) show up immediately whenever there's a connection, and
// the cached copy only kicks in when the network request fails — so the app
// still works offline without ever serving a stale version while online.
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
