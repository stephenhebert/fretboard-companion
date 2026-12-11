const CACHE_NAME = "fretboard-companion-60e6139dcce2";
const CACHE_PREFIX = "fretboard-companion-";
const APP_ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./manifest.webmanifest",
  "./samples/manifest.json",
  "./samples/manifest.js",
  "./icons/icon.svg",
  "./js/app-state.js",
  "./js/app.js",
  "./js/audio.js",
  "./js/fretboard-model.js",
  "./js/fretboard.js",
  "./js/instruments.js",
  "./js/key-table.js",
  "./js/music-theory.js",
  "./js/references.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
          .map((key) => caches.delete(key)),
      ))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request).catch(() => caches.match("./index.html")),
    );
    return;
  }
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then((cached) => cached ?? fetch(event.request)),
  );
});
