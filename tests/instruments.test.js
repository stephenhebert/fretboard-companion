import test from "node:test";
import assert from "node:assert/strict";

import { INSTRUMENTS, getInstrument, getInstrumentTuning } from "../js/instruments.js";

test("every instrument uses the same tuning structure", () => {
  assert.equal(new Set(INSTRUMENTS.map((instrument) => instrument.id)).size, INSTRUMENTS.length);
  for (const instrument of INSTRUMENTS) {
    assert.equal("strings" in instrument, false);
    assert.ok(instrument.tunings.length >= 1);
    assert.equal(new Set(instrument.tunings.map((tuning) => tuning.id)).size, instrument.tunings.length);
    for (const tuning of instrument.tunings) {
      assert.ok(tuning.strings.length >= 4);
      assert.ok(tuning.strings.every((string) => Number.isInteger(string.midi)));
    }
  }
});

test("guitar tunings use the expected top-to-bottom pitches", () => {
  const guitar = getInstrument("guitar");
  const expected = {
    standard: [64, 59, 55, 50, 45, 40],
    "drop-d": [64, 59, 55, 50, 45, 38],
    dadgad: [62, 57, 55, 50, 45, 38],
    "open-d": [62, 57, 54, 50, 45, 38],
  };
  for (const [tuningId, midi] of Object.entries(expected)) {
    assert.deepEqual(getInstrumentTuning(guitar, tuningId).strings.map((string) => string.midi), midi);
  }
});
