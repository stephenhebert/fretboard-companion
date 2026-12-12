import test from "node:test";
import assert from "node:assert/strict";

import {
  createAppState,
  normalizeState,
  readStateFromUrl,
  stateUrl,
} from "../js/app-state.js";

test("normalizes invalid and instrument-specific state", () => {
  assert.deepEqual(
    normalizeState({ view: "bad", instrument: "guitar", tuning: "bad", capo: 99, key: "bad", chord: "major" }),
    { view: "fretboard", instrument: "guitar", tuning: "standard", capo: 12, key: "", chord: "" },
  );
});

test("round-trips shareable state through URL parameters", () => {
  const state = normalizeState({
    view: "references",
    instrument: "guitar",
    tuning: "dadgad",
    capo: 4,
    key: "D",
    chord: "minor7",
  });
  const url = stateUrl(state, new URL("https://example.test/app/"));
  assert.deepEqual(readStateFromUrl(url), state);
});

test("state store notifies subscribers and clears chords without a key", () => {
  const store = createAppState({ key: "C", chord: "major" }, { syncUrl: false });
  let notifications = 0;
  store.subscribe(() => notifications += 1);
  store.set({ key: "" });
  assert.equal(store.get().chord, "");
  assert.equal(notifications, 1);
});

test("accepts the learn view", () => {
  assert.equal(normalizeState({ view: "learn" }).view, "learn");
  assert.equal(readStateFromUrl(new URL("https://example.test/?view=learn")).view, "learn");
});
