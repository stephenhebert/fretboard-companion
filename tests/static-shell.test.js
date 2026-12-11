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
    "fretboard-grid",
    "share-button",
    "share-status",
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
