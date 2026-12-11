import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { sampleForMidi } from "../js/audio.js";
import { INSTRUMENTS } from "../js/instruments.js";
import { SAMPLE_MANIFEST } from "../samples/manifest.js";

const ROOT = fileURLToPath(new URL("../", import.meta.url));

test("sample manifest describes every normalized local file", () => {
  assert.equal(SAMPLE_MANIFEST.schemaVersion, 1);
  assert.match(SAMPLE_MANIFEST.noteConvention, /Flat accidentals/);
  assert.equal(Object.values(SAMPLE_MANIFEST.libraries).reduce((sum, library) => sum + library.files.length, 0), 163);

  for (const library of Object.values(SAMPLE_MANIFEST.libraries)) {
    assert.ok(library.attribution);
    assert.ok(library.license);
    for (const sample of library.files) {
      const path = `${ROOT}${library.path.slice(2)}/${sample.file}`;
      assert.equal(existsSync(path), true, path);
      assert.equal(statSync(path).size, sample.bytes);
    }
  }
});

test("every playable position resolves to a local sample", () => {
  for (const instrument of INSTRUMENTS) {
    for (const tuning of instrument.tunings) {
      for (let capo = 0; capo <= 12; capo += 1) {
        for (const string of tuning.strings) {
          for (let fret = 0; fret <= 15; fret += 1) {
            const sample = sampleForMidi(string.midi + capo + fret, instrument.sampleLibrary);
            assert.equal(existsSync(`${ROOT}${sample.url.slice(2)}`), true, sample.url);
          }
        }
      }
    }
  }
});
