import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { SAMPLE_MANIFEST } from "../samples/manifest.js";

test("offline audio UI uses the generated sample manifest", () => {
  const totalSamples = Object.values(SAMPLE_MANIFEST.libraries)
    .reduce((sum, library) => sum + library.files.length, 0);
  const totalBytes = Object.values(SAMPLE_MANIFEST.libraries)
    .reduce(
      (sum, library) => sum + library.files.reduce((librarySum, sample) => librarySum + sample.bytes, 0),
      0,
    );
  const source = readFileSync(new URL("../js/offline-audio.js", import.meta.url), "utf8");
  assert.equal(totalSamples, 163);
  assert.ok(totalBytes > 10 * 1024 * 1024);
  assert.match(source, /SAMPLE_CACHE_STATUS/);
  assert.match(source, /SAMPLE_CACHE_PROGRESS/);
  assert.match(source, /navigator\.storage\.persist/);
  assert.match(source, /standalone/);
});
