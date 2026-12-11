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


def content_revision(paths):
    digest = hashlib.sha256()
    for path in paths:
        digest.update(path.encode())
        digest.update((ROOT / path).read_bytes())
    return digest.hexdigest()[:12]


def render_service_worker():
    paths = asset_paths()
    revision = content_revision(paths)
    assets = ["./"] + [f"./{path}" for path in paths]
    asset_json = json.dumps(assets, indent=2)
    return f'''const CACHE_NAME = "fretboard-companion-{revision}";
const CACHE_PREFIX = "fretboard-companion-";
const APP_ASSETS = {asset_json};

self.addEventListener("install", (event) => {{
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_ASSETS)));
  self.skipWaiting();
}});

self.addEventListener("activate", (event) => {{
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
          .map((key) => caches.delete(key)),
      ))
      .then(() => self.clients.claim()),
  );
}});

self.addEventListener("fetch", (event) => {{
  if (event.request.method !== "GET") return;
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
'''


def main():
    parser = argparse.ArgumentParser(description="Generate a content-revisioned service worker.")
    parser.add_argument("--check", action="store_true", help="Exit non-zero when sw.js is stale.")
    args = parser.parse_args()
    expected = render_service_worker()
    destination = ROOT / "sw.js"

    if args.check:
        if not destination.exists() or destination.read_text() != expected:
            raise SystemExit("sw.js is stale; run python3 tools/generate_service_worker.py")
        print("sw.js content revision is current.")
        return

    destination.write_text(expected)
    print(f"Generated sw.js with cache revision {content_revision(asset_paths())}.")


if __name__ == "__main__":
    main()
