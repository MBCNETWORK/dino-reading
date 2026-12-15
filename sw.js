/* Star Academy: Dino Reading - offline cache. Relative paths only, so it works from /<repo>/ on GitHub Pages.
   Bump CACHE_VERSION whenever app files change. */
const CACHE_VERSION = "dino-reading-v3";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./css/style.css",
  "./js/data.js",
  "./js/speech.js",
  "./js/music.js",
  "./js/art.js",
  "./js/game.js",
  "./fonts/Andika-Regular.ttf",
  "./fonts/Andika-Bold.ttf",
  "./icons/icon.svg",
  "./icons/apple-touch-icon.png",
  "./icons/icon-180.png",
  "./icons/icon-512.png",
].concat(["a","b","c","d","e","f","g","h","i","j","k","l","m","n","o","p","qu","r","s","t","u","v","w","x","y","z"].map((l) => "./audio/" + l + ".mp3"));

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_VERSION).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE_VERSION && k.startsWith("dino-reading-")).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        if (res && res.ok) { const copy = res.clone(); caches.open(CACHE_VERSION).then((cache) => cache.put(req, copy)); }
        return res;
      }).catch(() => (req.mode === "navigate" ? caches.match("./index.html") : Response.error()));
    })
  );
});
