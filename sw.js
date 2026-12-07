// Talenrij service worker.
// The app page itself is fetched network-first (short timeout, cache as fallback), so a change to index.html
// shows up on the next launch without touching this file. Icons, manifest and fonts are cache-first and refreshed
// in the background. Bump VERSION only when SHELL changes (new data or font files) or when you want every phone to re-download everything.
const VERSION = "talenrij-v8";
// Everything the app needs offline: the page, icons, every word list and the self-hosted fonts.
// Add new files in data/ or fonts/ here and bump VERSION.
const DATA_FILES = ["aus.json", "cjk.json", "ger.json", "rom.json", "sla.json", "patterns.json"];
const FONT_FILES = ["atkinson-hyperlegible-latin-400.woff2",
  "atkinson-hyperlegible-latin-700.woff2",
  "atkinson-hyperlegible-latin-ext-400.woff2",
  "atkinson-hyperlegible-latin-ext-700.woff2",
  "be-vietnam-pro-latin-500.woff2",
  "be-vietnam-pro-latin-700.woff2",
  "be-vietnam-pro-latin-ext-500.woff2",
  "be-vietnam-pro-latin-ext-700.woff2",
  "be-vietnam-pro-vietnamese-500.woff2",
  "be-vietnam-pro-vietnamese-700.woff2",
  "bricolage-grotesque-latin-500.woff2",
  "bricolage-grotesque-latin-ext-500.woff2",
  "onest-cyrillic-500.woff2",
  "onest-latin-500.woff2",
  "onest-latin-ext-500.woff2"];
const SHELL = ["./", "index.html", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "icons/apple-touch-icon.png", "icons/favicon-32.png",
  ...DATA_FILES.map(f => "data/" + f), ...FONT_FILES.map(f => "fonts/" + f)];
const PAGE_TIMEOUT = 3000;

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION)
    .then(c => c.addAll(SHELL.map(u => new Request(u, { cache: "reload" }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// stale-while-revalidate: answer from cache at once, fetch a fresh copy for next time
function swr(req, cacheName) {
  return caches.open(cacheName).then(async cache => {
    const hit = await cache.match(req);
    const fresh = fetch(req).then(res => {
      if (res && (res.ok || res.type === "opaque")) cache.put(req, res.clone());
      return res;
    }).catch(() => hit);
    return hit || fresh;
  });
}

// network-first for the app page: the newest version when online, the cached one when offline or slow
function page(req) {
  return caches.open(VERSION).then(cache => new Promise(resolve => {
    let done = false;
    const fallback = () => cache.match("index.html").then(hit => hit || fetch(req));
    const timer = setTimeout(() => { if (!done) { done = true; resolve(fallback()); } }, PAGE_TIMEOUT);
    fetch(req, { cache: "no-cache" }).then(res => {
      if (res && res.ok) cache.put("index.html", res.clone());
      if (!done) { done = true; clearTimeout(timer); resolve(res && res.ok ? res : fallback()); }
    }).catch(() => { if (!done) { done = true; clearTimeout(timer); resolve(fallback()); } });
  }));
}

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    const isPage = req.mode === "navigate" || url.pathname.endsWith("/") || url.pathname.endsWith("/index.html");
    e.respondWith(isPage ? page(req) : swr(req, VERSION));
  }
});
