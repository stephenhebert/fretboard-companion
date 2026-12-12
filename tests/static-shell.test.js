import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

test("static HTML exposes the application controls and module entry point", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  for (const id of [
    "instrument",
    "tuning",
    "fretboard-key",
    "chord-quality",
    "capo",
    "mute-button",
    "offline-audio-button",
    "offline-audio-dialog",
    "offline-audio-progress",
    "offline-audio-action",
    "offline-audio-remove",
    "fretboard-grid",
    "share-button",
    "share-status",
    "tab-learn",
    "learn-instrument",
    "learn-tuning",
    "learn-mute-button",
    "learn-grid",
    "learn-streak",
    "learn-choices",
    "learn-setup",
    "learn-start-button",
    "learn-change-button",
    "learn-game",
  ]) {
    assert.match(html, new RegExp(`id="${id}"`));
  }
  assert.match(html, /fullscreen-icon-enter/);
  assert.match(html, /fullscreen-icon-exit/);
  assert.match(html, /id="fullscreen-button"[^>]+aria-pressed="false"/);
  assert.match(html, /<script type="module" src="js\/app\.js"><\/script>/);
  assert.match(readFileSync(new URL("../js/app.js", import.meta.url), "utf8"), /is-focus-mode/);
  assert.match(readFileSync(new URL("../js/fretboard.js", import.meta.url), "utf8"), /tile === selectedTile/);
});

test("generated service worker is current", () => {
  assert.doesNotThrow(() => execFileSync("python3", ["tools/generate_service_worker.py", "--check"], {
    cwd: new URL("../", import.meta.url),
    stdio: "pipe",
  }));
});

test("service worker contains resumable offline sample caching", () => {
  const serviceWorker = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
  assert.match(serviceWorker, /SAMPLE_CACHE_NAME/);
  assert.match(serviceWorker, /PRECACHE_SAMPLES/);
  assert.match(serviceWorker, /SAMPLE_CACHE_PROGRESS/);
  assert.match(serviceWorker, /DELETE_SAMPLE_CACHE/);
  assert.equal((serviceWorker.match(/\.mp3"/g) ?? []).length, 163);
});

test("service worker supports native media byte-range requests", () => {
  const serviceWorker = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
  assert.match(serviceWorker, /event\.request\.headers\.has\("range"\)/);
  assert.match(serviceWorker, /handleSampleRangeRequest/);
  assert.match(serviceWorker, /cached\.status !== 200/);
  assert.match(serviceWorker, /status: 206/);
  assert.match(serviceWorker, /content-range/);
  assert.match(serviceWorker, /response\.status === 200/);
});
