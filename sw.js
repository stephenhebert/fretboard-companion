const APP_CACHE_NAME = "fretboard-companion-982a7a6f34ee";
const APP_CACHE_PREFIX = "fretboard-companion-";
const SAMPLE_CACHE_NAME = "fretboard-samples-5c18e046db6e";
const SAMPLE_CACHE_PREFIX = "fretboard-samples-";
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
  "./js/learn-game.js",
  "./js/learn.js",
  "./js/music-theory.js",
  "./js/offline-audio.js",
  "./js/references.js"
];
const SAMPLE_ASSETS = [
  "./samples/acoustic_guitar/A1.mp3",
  "./samples/acoustic_guitar/A2.mp3",
  "./samples/acoustic_guitar/A3.mp3",
  "./samples/acoustic_guitar/A4.mp3",
  "./samples/acoustic_guitar/A5.mp3",
  "./samples/acoustic_guitar/A6.mp3",
  "./samples/acoustic_guitar/A7.mp3",
  "./samples/acoustic_guitar/Ab1.mp3",
  "./samples/acoustic_guitar/Ab2.mp3",
  "./samples/acoustic_guitar/Ab3.mp3",
  "./samples/acoustic_guitar/Ab4.mp3",
  "./samples/acoustic_guitar/Ab5.mp3",
  "./samples/acoustic_guitar/Ab6.mp3",
  "./samples/acoustic_guitar/Ab7.mp3",
  "./samples/acoustic_guitar/B1.mp3",
  "./samples/acoustic_guitar/B2.mp3",
  "./samples/acoustic_guitar/B3.mp3",
  "./samples/acoustic_guitar/B4.mp3",
  "./samples/acoustic_guitar/B5.mp3",
  "./samples/acoustic_guitar/B6.mp3",
  "./samples/acoustic_guitar/B7.mp3",
  "./samples/acoustic_guitar/Bb1.mp3",
  "./samples/acoustic_guitar/Bb2.mp3",
  "./samples/acoustic_guitar/Bb3.mp3",
  "./samples/acoustic_guitar/Bb4.mp3",
  "./samples/acoustic_guitar/Bb5.mp3",
  "./samples/acoustic_guitar/Bb6.mp3",
  "./samples/acoustic_guitar/Bb7.mp3",
  "./samples/acoustic_guitar/C1.mp3",
  "./samples/acoustic_guitar/C2.mp3",
  "./samples/acoustic_guitar/C3.mp3",
  "./samples/acoustic_guitar/C4.mp3",
  "./samples/acoustic_guitar/C5.mp3",
  "./samples/acoustic_guitar/C6.mp3",
  "./samples/acoustic_guitar/C7.mp3",
  "./samples/acoustic_guitar/C8.mp3",
  "./samples/acoustic_guitar/D1.mp3",
  "./samples/acoustic_guitar/D2.mp3",
  "./samples/acoustic_guitar/D3.mp3",
  "./samples/acoustic_guitar/D4.mp3",
  "./samples/acoustic_guitar/D5.mp3",
  "./samples/acoustic_guitar/D6.mp3",
  "./samples/acoustic_guitar/D7.mp3",
  "./samples/acoustic_guitar/Db1.mp3",
  "./samples/acoustic_guitar/Db2.mp3",
  "./samples/acoustic_guitar/Db3.mp3",
  "./samples/acoustic_guitar/Db4.mp3",
  "./samples/acoustic_guitar/Db5.mp3",
  "./samples/acoustic_guitar/Db6.mp3",
  "./samples/acoustic_guitar/Db7.mp3",
  "./samples/acoustic_guitar/E1.mp3",
  "./samples/acoustic_guitar/E2.mp3",
  "./samples/acoustic_guitar/E3.mp3",
  "./samples/acoustic_guitar/E4.mp3",
  "./samples/acoustic_guitar/E5.mp3",
  "./samples/acoustic_guitar/E6.mp3",
  "./samples/acoustic_guitar/E7.mp3",
  "./samples/acoustic_guitar/Eb1.mp3",
  "./samples/acoustic_guitar/Eb2.mp3",
  "./samples/acoustic_guitar/Eb3.mp3",
  "./samples/acoustic_guitar/Eb4.mp3",
  "./samples/acoustic_guitar/Eb5.mp3",
  "./samples/acoustic_guitar/Eb6.mp3",
  "./samples/acoustic_guitar/Eb7.mp3",
  "./samples/acoustic_guitar/F1.mp3",
  "./samples/acoustic_guitar/F2.mp3",
  "./samples/acoustic_guitar/F3.mp3",
  "./samples/acoustic_guitar/F4.mp3",
  "./samples/acoustic_guitar/F5.mp3",
  "./samples/acoustic_guitar/F6.mp3",
  "./samples/acoustic_guitar/F7.mp3",
  "./samples/acoustic_guitar/G1.mp3",
  "./samples/acoustic_guitar/G2.mp3",
  "./samples/acoustic_guitar/G3.mp3",
  "./samples/acoustic_guitar/G4.mp3",
  "./samples/acoustic_guitar/G5.mp3",
  "./samples/acoustic_guitar/G6.mp3",
  "./samples/acoustic_guitar/G7.mp3",
  "./samples/acoustic_guitar/Gb1.mp3",
  "./samples/acoustic_guitar/Gb2.mp3",
  "./samples/acoustic_guitar/Gb3.mp3",
  "./samples/acoustic_guitar/Gb4.mp3",
  "./samples/acoustic_guitar/Gb5.mp3",
  "./samples/acoustic_guitar/Gb6.mp3",
  "./samples/acoustic_guitar/Gb7.mp3",
  "./samples/mandolin/A3.mp3",
  "./samples/mandolin/A4.mp3",
  "./samples/mandolin/A5.mp3",
  "./samples/mandolin/A6.mp3",
  "./samples/mandolin/Ab3.mp3",
  "./samples/mandolin/Ab4.mp3",
  "./samples/mandolin/Ab5.mp3",
  "./samples/mandolin/Ab6.mp3",
  "./samples/mandolin/B3.mp3",
  "./samples/mandolin/B4.mp3",
  "./samples/mandolin/B5.mp3",
  "./samples/mandolin/B6.mp3",
  "./samples/mandolin/Bb3.mp3",
  "./samples/mandolin/Bb4.mp3",
  "./samples/mandolin/Bb5.mp3",
  "./samples/mandolin/Bb6.mp3",
  "./samples/mandolin/C4.mp3",
  "./samples/mandolin/C5.mp3",
  "./samples/mandolin/C6.mp3",
  "./samples/mandolin/D4.mp3",
  "./samples/mandolin/D5.mp3",
  "./samples/mandolin/D6.mp3",
  "./samples/mandolin/Db4.mp3",
  "./samples/mandolin/Db5.mp3",
  "./samples/mandolin/Db6.mp3",
  "./samples/mandolin/E4.mp3",
  "./samples/mandolin/E5.mp3",
  "./samples/mandolin/E6.mp3",
  "./samples/mandolin/Eb4.mp3",
  "./samples/mandolin/Eb5.mp3",
  "./samples/mandolin/Eb6.mp3",
  "./samples/mandolin/F4.mp3",
  "./samples/mandolin/F5.mp3",
  "./samples/mandolin/F6.mp3",
  "./samples/mandolin/G3.mp3",
  "./samples/mandolin/G4.mp3",
  "./samples/mandolin/G5.mp3",
  "./samples/mandolin/G6.mp3",
  "./samples/mandolin/Gb4.mp3",
  "./samples/mandolin/Gb5.mp3",
  "./samples/mandolin/Gb6.mp3",
  "./samples/ukulele/A4.mp3",
  "./samples/ukulele/A5.mp3",
  "./samples/ukulele/A6.mp3",
  "./samples/ukulele/Ab4.mp3",
  "./samples/ukulele/Ab5.mp3",
  "./samples/ukulele/Ab6.mp3",
  "./samples/ukulele/B4.mp3",
  "./samples/ukulele/B5.mp3",
  "./samples/ukulele/B6.mp3",
  "./samples/ukulele/Bb4.mp3",
  "./samples/ukulele/Bb5.mp3",
  "./samples/ukulele/Bb6.mp3",
  "./samples/ukulele/C4.mp3",
  "./samples/ukulele/C5.mp3",
  "./samples/ukulele/C6.mp3",
  "./samples/ukulele/C7.mp3",
  "./samples/ukulele/D4.mp3",
  "./samples/ukulele/D5.mp3",
  "./samples/ukulele/D6.mp3",
  "./samples/ukulele/Db4.mp3",
  "./samples/ukulele/Db5.mp3",
  "./samples/ukulele/Db6.mp3",
  "./samples/ukulele/E4.mp3",
  "./samples/ukulele/E5.mp3",
  "./samples/ukulele/E6.mp3",
  "./samples/ukulele/Eb4.mp3",
  "./samples/ukulele/Eb5.mp3",
  "./samples/ukulele/Eb6.mp3",
  "./samples/ukulele/F4.mp3",
  "./samples/ukulele/F5.mp3",
  "./samples/ukulele/F6.mp3",
  "./samples/ukulele/G4.mp3",
  "./samples/ukulele/G5.mp3",
  "./samples/ukulele/G6.mp3",
  "./samples/ukulele/Gb4.mp3",
  "./samples/ukulele/Gb5.mp3",
  "./samples/ukulele/Gb6.mp3"
];
const SAMPLE_PATHS = new Set(SAMPLE_ASSETS.map((asset) => new URL(asset, self.location).pathname));
let sampleDownloadPromise = null;

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(APP_CACHE_NAME).then((cache) => cache.addAll(APP_ASSETS)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith(APP_CACHE_PREFIX) && key !== APP_CACHE_NAME)
          .map((key) => caches.delete(key)),
      ))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);

  if (SAMPLE_PATHS.has(url.pathname)) {
    if (event.request.headers.has("range")) {
      event.respondWith(handleSampleRangeRequest(event.request));
      return;
    }
    event.respondWith(
      caches.match(event.request).then(async (cached) => {
        if (cached) return cached;
        const response = await fetch(event.request);
        if (response.status === 200) {
          const cache = await caches.open(SAMPLE_CACHE_NAME);
          await cache.put(event.request, response.clone());
        }
        return response;
      }),
    );
    return;
  }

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

async function handleSampleRangeRequest(request) {
  const cached = await caches.match(request, { ignoreVary: true });
  if (!cached || cached.status !== 200) return fetch(request);

  const range = request.headers.get("range");
  const match = /^bytes=(\d*)-(\d*)$/.exec(range ?? "");
  const buffer = await cached.arrayBuffer();
  const size = buffer.byteLength;
  if (!match || size === 0) return rangeNotSatisfiable(size);

  let start;
  let end;
  if (match[1]) {
    start = Number(match[1]);
    end = match[2] ? Number(match[2]) : size - 1;
  } else {
    const suffixLength = Number(match[2]);
    if (!suffixLength) return rangeNotSatisfiable(size);
    start = Math.max(size - suffixLength, 0);
    end = size - 1;
  }

  if (start >= size || start > end) return rangeNotSatisfiable(size);
  end = Math.min(end, size - 1);
  const headers = new Headers(cached.headers);
  headers.set("accept-ranges", "bytes");
  headers.set("content-length", String(end - start + 1));
  headers.set("content-range", `bytes ${start}-${end}/${size}`);
  return new Response(buffer.slice(start, end + 1), {
    status: 206,
    statusText: "Partial Content",
    headers,
  });
}

function rangeNotSatisfiable(size) {
  return new Response(null, {
    status: 416,
    statusText: "Range Not Satisfiable",
    headers: { "content-range": `bytes */${size}` },
  });
}

self.addEventListener("message", (event) => {
  if (!event.data?.type) return;
  event.waitUntil(handleSampleMessage(event.data.type, event.source));
});

async function handleSampleMessage(type, client) {
  if (type === "GET_SAMPLE_STATUS") {
    await reportSampleStatus(client);
    return;
  }

  if (type === "PRECACHE_SAMPLES") {
    if (!sampleDownloadPromise) sampleDownloadPromise = precacheSamples(client);
    try {
      await sampleDownloadPromise;
    } finally {
      sampleDownloadPromise = null;
    }
    return;
  }

  if (type === "DELETE_SAMPLE_CACHE") {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith(SAMPLE_CACHE_PREFIX)).map((key) => caches.delete(key)));
    await reportSampleStatus(client);
  }
}

async function reportSampleStatus(client) {
  const cache = await caches.open(SAMPLE_CACHE_NAME);
  const cached = (await cache.keys()).length;
  const keys = await caches.keys();
  postToClient(client, {
    type: "SAMPLE_CACHE_STATUS",
    cached: Math.min(cached, SAMPLE_ASSETS.length),
    total: SAMPLE_ASSETS.length,
    revision: SAMPLE_CACHE_NAME,
    hasOlderCache: keys.some((key) => key.startsWith(SAMPLE_CACHE_PREFIX) && key !== SAMPLE_CACHE_NAME),
  });
}

async function precacheSamples(client) {
  try {
    const cache = await caches.open(SAMPLE_CACHE_NAME);
    let completed = 0;
    let cursor = 0;

    for (const asset of SAMPLE_ASSETS) {
      if (await cache.match(asset)) completed += 1;
    }
    postProgress(client, completed);

    const workers = Array.from({ length: 4 }, async () => {
      while (cursor < SAMPLE_ASSETS.length) {
        const asset = SAMPLE_ASSETS[cursor];
        cursor += 1;
        if (await cache.match(asset)) continue;

        const previouslyCached = await caches.match(asset);
        if (previouslyCached) {
          await cache.put(asset, previouslyCached.clone());
        } else {
          const response = await fetch(asset, { cache: "no-cache" });
          if (!response.ok) throw new Error(`Failed to download ${asset} (${response.status})`);
          await cache.put(asset, response);
        }
        completed += 1;
        postProgress(client, completed);
      }
    });

    await Promise.all(workers);
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter((key) => key.startsWith(SAMPLE_CACHE_PREFIX) && key !== SAMPLE_CACHE_NAME)
        .map((key) => caches.delete(key)),
    );
    postToClient(client, { type: "SAMPLE_CACHE_COMPLETE", cached: SAMPLE_ASSETS.length, total: SAMPLE_ASSETS.length });
  } catch (error) {
    postToClient(client, { type: "SAMPLE_CACHE_ERROR", error: error.message });
    throw error;
  }
}

function postProgress(client, completed) {
  postToClient(client, { type: "SAMPLE_CACHE_PROGRESS", cached: completed, total: SAMPLE_ASSETS.length });
}

function postToClient(client, message) {
  client?.postMessage(message);
}
