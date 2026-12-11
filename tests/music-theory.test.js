import test from "node:test";
import assert from "node:assert/strict";

import {
  CHORD_QUALITIES,
  KEYS,
  MODES,
  buildDiatonicChords,
  parseNote,
  spellScale,
} from "../js/music-theory.js";

test("spells representative major scales and chords correctly", () => {
  assert.deepEqual(spellScale("C", "ionian"), ["C", "D", "E", "F", "G", "A", "B"]);
  assert.deepEqual(spellScale("F", "ionian"), ["F", "G", "A", "Bb", "C", "D", "E"]);
  assert.deepEqual(spellScale("C#", "ionian"), ["C#", "D#", "E#", "F#", "G#", "A#", "B#"]);
  assert.deepEqual(
    buildDiatonicChords("C", "ionian").map((chord) => `${chord.numeral}:${chord.symbol}`),
    ["I:C", "ii:Dm", "iii:Em", "IV:F", "V:G", "vi:Am", "vii°:B°"],
  );
});

test("every supported key and mode produces seven distinct note letters", () => {
  for (const key of KEYS) {
    for (const mode of MODES) {
      const scale = spellScale(key.value, mode.id);
      assert.equal(scale.length, 7);
      assert.equal(new Set(scale.map((note) => parseNote(note).letter)).size, 7);
      assert.equal(buildDiatonicChords(key.value, mode.id).length, 7);
    }
  }
  assert.equal(MODES.length, 7);
  assert.equal(CHORD_QUALITIES.length, 13);
});
