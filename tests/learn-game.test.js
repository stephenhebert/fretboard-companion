import test from "node:test";
import assert from "node:assert/strict";
import {
  LEARN_FRET_COUNT,
  NOTE_CHOICES,
  createQuestion,
  isCorrectAnswer,
  nextStreak,
  noteChoiceLabel,
} from "../js/learn-game.js";

test("note choices cover all 12 pitch classes with enharmonic labels", () => {
  assert.equal(NOTE_CHOICES.length, 12);
  assert.deepEqual(NOTE_CHOICES.map((choice) => choice.pitchClass), [...Array(12).keys()]);
  assert.equal(noteChoiceLabel(0), "C");
  assert.equal(noteChoiceLabel(1), "C♯/D♭");
  assert.equal(noteChoiceLabel(10), "A♯/B♭");
  assert.equal(noteChoiceLabel(11), "B");
});

test("note choices are laid out like a piano keyboard", () => {
  const naturals = NOTE_CHOICES.filter((choice) => !choice.accidental);
  const accidentals = NOTE_CHOICES.filter((choice) => choice.accidental);
  assert.deepEqual(naturals.map((choice) => choice.keyColumn), [1, 3, 5, 7, 9, 11, 13]);
  assert.deepEqual(accidentals.map((choice) => [choice.pitchClass, choice.keyColumn]), [[1, 2], [3, 4], [6, 8], [8, 10], [10, 12]]);
});

test("questions land on frets 1-12 of the selected tuning", () => {
  let seed = 0;
  const random = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < 500; i += 1) {
    const question = createQuestion({ instrumentId: "guitar", tuningId: "drop-d", random });
    assert.ok(question.fret >= 1 && question.fret <= LEARN_FRET_COUNT);
    assert.ok(question.stringIndex >= 0 && question.stringIndex < 6);
  }
  const lowest = createQuestion({ instrumentId: "guitar", tuningId: "drop-d", random: () => 0.9999 });
  assert.deepEqual(lowest, { stringIndex: 5, fret: 12, midi: 50, pitchClass: 2 });
});

test("questions compute the note from the tuning", () => {
  const question = createQuestion({ instrumentId: "mandolin", random: () => 0 });
  assert.deepEqual(question, { stringIndex: 0, fret: 1, midi: 77, pitchClass: 5 });
  assert.ok(isCorrectAnswer(question, 5));
  assert.ok(!isCorrectAnswer(question, 4));
});

test("questions never repeat the previous position", () => {
  const previous = { stringIndex: 0, fret: 1 };
  const question = createQuestion({ instrumentId: "mandolin", previous, random: () => 0 });
  assert.deepEqual([question.stringIndex, question.fret], [0, 2]);
});

test("streak increments on correct answers and resets on misses", () => {
  assert.equal(nextStreak(0, true), 1);
  assert.equal(nextStreak(4, true), 5);
  assert.equal(nextStreak(4, false), 0);
});
