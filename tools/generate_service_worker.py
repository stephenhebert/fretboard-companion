#!/usr/bin/env python3
import argparse
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
STATIC_ASSETS = (
    "index.html",
    "styles.css",
    "manifest.webmanifest",
    "samples/manifest.json",
    "samples/manifest.js",
    "icons/icon.svg",
)


def asset_paths():
    return list(STATIC_ASSETS) + sorted(str(path.relative_to(ROOT)) for path in (ROOT / "js").glob("*.js"))


def sample_paths():
    manifest = json.loads((ROOT / "samples" / "manifest.json").read_text())
    paths = []
    for library in manifest["libraries"].values():
        directory = library["path"].removeprefix("./")
        paths.extend(f"{directory}/{sample['file']}" for sample in library["files"])
    return sorted(paths)


def content_revision(paths):
    digest = hashlib.sha256()
    for path in paths:
        digest.update(path.encode())
        digest.update((ROOT / path).read_bytes())
    return digest.hexdigest()[:12]


def render_service_worker():
    paths = asset_paths()
    samples = sample_paths()
    app_revision = content_revision(paths)
    sample_revision = content_revision(samples)
    assets = ["./"] + [f"./{path}" for path in paths]
    sample_assets = [f"./{path}" for path in samples]
    asset_json = json.dumps(assets, indent=2)
    sample_json = json.dumps(sample_assets, indent=2)
    return f'''const APP_CACHE_NAME = "fretboard-companion-{app_revision}";
const APP_CACHE_PREFIX = "fretboard-companion-";
const SAMPLE_CACHE_NAME = "fretboard-samples-{sample_revision}";
const SAMPLE_CACHE_PREFIX = "fretboard-samples-";
const APP_ASSETS = {asset_json};
const SAMPLE_ASSETS = {sample_json};
const SAMPLE_PATHS = new Set(SAMPLE_ASSETS.map((asset) => new URL(asset, self.location).pathname));
let sampleDownloadPromise = null;

self.addEventListener("install", (event) => {{
  event.waitUntil(caches.open(APP_CACHE_NAME).then((cache) => cache.addAll(APP_ASSETS)));
  self.skipWaiting();
}});

self.addEventListener("activate", (event) => {{
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith(APP_CACHE_PREFIX) && key !== APP_CACHE_NAME)
          .map((key) => caches.delete(key)),
      ))
      .then(() => self.clients.claim()),
  );
}});

self.addEventListener("fetch", (event) => {{
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);

  if (SAMPLE_PATHS.has(url.pathname)) {{
    if (event.request.headers.has("range")) {{
      event.respondWith(handleSampleRangeRequest(event.request));
      return;
    }}
    event.respondWith(
      caches.match(event.request).then(async (cached) => {{
        if (cached) return cached;
        const response = await fetch(event.request);
        if (response.status === 200) {{
          const cache = await caches.open(SAMPLE_CACHE_NAME);
          await cache.put(event.request, response.clone());
        }}
        return response;
      }}),
    );
    return;
  }}

  if (event.request.mode === "navigate") {{
    event.respondWith(
      fetch(event.request).catch(() => caches.match("./index.html")),
    );
    return;
  }}

  event.respondWith(
    caches.match(event.request, {{ ignoreSearch: true }}).then((cached) => cached ?? fetch(event.request)),
  );
}});

async function handleSampleRangeRequest(request) {{
  const cached = await caches.match(request, {{ ignoreVary: true }});
  if (!cached || cached.status !== 200) return fetch(request);

  const range = request.headers.get("range");
  const match = /^bytes=(\\d*)-(\\d*)$/.exec(range ?? "");
  const buffer = await cached.arrayBuffer();
  const size = buffer.byteLength;
  if (!match || size === 0) return rangeNotSatisfiable(size);

  let start;
  let end;
  if (match[1]) {{
    start = Number(match[1]);
    end = match[2] ? Number(match[2]) : size - 1;
  }} else {{
    const suffixLength = Number(match[2]);
    if (!suffixLength) return rangeNotSatisfiable(size);
    start = Math.max(size - suffixLength, 0);
    end = size - 1;
  }}

  if (start >= size || start > end) return rangeNotSatisfiable(size);
  end = Math.min(end, size - 1);
  const headers = new Headers(cached.headers);
  headers.set("accept-ranges", "bytes");
  headers.set("content-length", String(end - start + 1));
  headers.set("content-range", `bytes ${{start}}-${{end}}/${{size}}`);
  return new Response(buffer.slice(start, end + 1), {{
    status: 206,
    statusText: "Partial Content",
    headers,
  }});
}}

function rangeNotSatisfiable(size) {{
  return new Response(null, {{
    status: 416,
    statusText: "Range Not Satisfiable",
    headers: {{ "content-range": `bytes */${{size}}` }},
  }});
}}

self.addEventListener("message", (event) => {{
  if (!event.data?.type) return;
  event.waitUntil(handleSampleMessage(event.data.type, event.source));
}});

async function handleSampleMessage(type, client) {{
  if (type === "GET_SAMPLE_STATUS") {{
    await reportSampleStatus(client);
    return;
  }}

  if (type === "PRECACHE_SAMPLES") {{
    if (!sampleDownloadPromise) sampleDownloadPromise = precacheSamples(client);
    try {{
      await sampleDownloadPromise;
    }} finally {{
      sampleDownloadPromise = null;
    }}
    return;
  }}

  if (type === "DELETE_SAMPLE_CACHE") {{
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith(SAMPLE_CACHE_PREFIX)).map((key) => caches.delete(key)));
    await reportSampleStatus(client);
  }}
}}

async function reportSampleStatus(client) {{
  const cache = await caches.open(SAMPLE_CACHE_NAME);
  const cached = (await cache.keys()).length;
  const keys = await caches.keys();
  postToClient(client, {{
    type: "SAMPLE_CACHE_STATUS",
    cached: Math.min(cached, SAMPLE_ASSETS.length),
    total: SAMPLE_ASSETS.length,
    revision: SAMPLE_CACHE_NAME,
    hasOlderCache: keys.some((key) => key.startsWith(SAMPLE_CACHE_PREFIX) && key !== SAMPLE_CACHE_NAME),
  }});
}}

async function precacheSamples(client) {{
  try {{
    const cache = await caches.open(SAMPLE_CACHE_NAME);
    let completed = 0;
    let cursor = 0;

    for (const asset of SAMPLE_ASSETS) {{
      if (await cache.match(asset)) completed += 1;
    }}
    postProgress(client, completed);

    const workers = Array.from({{ length: 4 }}, async () => {{
      while (cursor < SAMPLE_ASSETS.length) {{
        const asset = SAMPLE_ASSETS[cursor];
        cursor += 1;
        if (await cache.match(asset)) continue;

        const previouslyCached = await caches.match(asset);
        if (previouslyCached) {{
          await cache.put(asset, previouslyCached.clone());
        }} else {{
          const response = await fetch(asset, {{ cache: "no-cache" }});
          if (!response.ok) throw new Error(`Failed to download ${{asset}} (${{response.status}})`);
          await cache.put(asset, response);
        }}
        completed += 1;
        postProgress(client, completed);
      }}
    }});

    await Promise.all(workers);
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter((key) => key.startsWith(SAMPLE_CACHE_PREFIX) && key !== SAMPLE_CACHE_NAME)
        .map((key) => caches.delete(key)),
    );
    postToClient(client, {{ type: "SAMPLE_CACHE_COMPLETE", cached: SAMPLE_ASSETS.length, total: SAMPLE_ASSETS.length }});
  }} catch (error) {{
    postToClient(client, {{ type: "SAMPLE_CACHE_ERROR", error: error.message }});
    throw error;
  }}
}}

function postProgress(client, completed) {{
  postToClient(client, {{ type: "SAMPLE_CACHE_PROGRESS", cached: completed, total: SAMPLE_ASSETS.length }});
}}

function postToClient(client, message) {{
  client?.postMessage(message);
}}
'''


def main():
    parser = argparse.ArgumentParser(description="Generate content-revisioned app and sample caches.")
    parser.add_argument("--check", action="store_true", help="Exit non-zero when sw.js is stale.")
    args = parser.parse_args()
    expected = render_service_worker()
    destination = ROOT / "sw.js"

    if args.check:
        if not destination.exists() or destination.read_text() != expected:
            raise SystemExit("sw.js is stale; run python3 tools/generate_service_worker.py")
        print("sw.js content revisions are current.")
        return

    destination.write_text(expected)
    print(
        "Generated sw.js with app cache revision "
        f"{content_revision(asset_paths())} and sample cache revision {content_revision(sample_paths())}."
    )


if __name__ == "__main__":
    main()
