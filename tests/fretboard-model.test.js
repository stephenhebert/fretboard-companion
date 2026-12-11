import test from "node:test";
import assert from "node:assert/strict";

import { buildFretboardModel, FRET_COUNT } from "../js/fretboard-model.js";

test("builds a capo-relative fretboard without DOM dependencies", () => {
  const model = buildFretboardModel({ instrumentId: "mandolin", capo: 2 });
  assert.equal(model.strings.length, 4);
  assert.ok(model.strings.every((string) => string.positions.length === FRET_COUNT + 1));
  assert.deepEqual(model.strings.map((string) => string.positions[0].midi), [78, 71, 64, 57]);
  assert.equal(model.strings[0].positions[15].midi, 93);
  assert.ok(model.doubleMarkers.has(12));
});

test("derives interval labels and chord-tone presentation in the model", () => {
  const model = buildFretboardModel({
    instrumentId: "mandolin",
    key: "C",
    chordQualityId: "major",
  });
  const positions = model.strings.flatMap((string) => string.positions);
  const root = positions.find((position) => position.noteName === "C");
  const third = positions.find((position) => position.noteName === "E");
  const nonChordTone = positions.find((position) => position.noteName === "D");
  assert.equal(root.role, "root");
  assert.equal(root.intervalLabel, "R");
  assert.equal(third.role, "third");
  assert.equal(nonChordTone.muted, true);
});

test("uses a selected alternate tuning", () => {
  const model = buildFretboardModel({ instrumentId: "guitar", tuningId: "open-d" });
  assert.equal(model.tuning.id, "open-d");
  assert.deepEqual(model.strings.map((string) => string.midi), [62, 57, 54, 50, 45, 38]);
});
