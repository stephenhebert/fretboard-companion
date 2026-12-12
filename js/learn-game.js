import { getInstrument, getInstrumentTuning } from "./instruments.js";
import { defaultNoteName, mod } from "./music-theory.js";

export const LEARN_FRET_COUNT = 12;

const NATURAL_PITCH_CLASSES = [0, 2, 4, 5, 7, 9, 11];

// Piano layout on a 14-column grid: each natural key spans two columns, and each
// accidental straddles the boundary between its neighbouring natural keys.
export const NOTE_CHOICES = Array.from({ length: 12 }, (_, pitchClass) => {
  const sharp = defaultNoteName(pitchClass);
  const flat = defaultNoteName(pitchClass, true);
  const accidental = sharp !== flat;
  const keyColumn = accidental
    ? NATURAL_PITCH_CLASSES.indexOf(pitchClass - 1) * 2 + 2
    : NATURAL_PITCH_CLASSES.indexOf(pitchClass) * 2 + 1;
  return { pitchClass, label: accidental ? `${sharp}/${flat}` : sharp, accidental, keyColumn };
});

export function noteChoiceLabel(pitchClass) {
  return NOTE_CHOICES[mod(pitchClass)].label;
}

export function createQuestion({
  instrumentId,
  tuningId,
  maxFret = LEARN_FRET_COUNT,
  previous = null,
  random = Math.random,
} = {}) {
  const tuning = getInstrumentTuning(getInstrument(instrumentId), tuningId);
  const candidates = [];
  tuning.strings.forEach((string, stringIndex) => {
    for (let fret = 1; fret <= maxFret; fret += 1) {
      if (previous && previous.stringIndex === stringIndex && previous.fret === fret) continue;
      candidates.push({ stringIndex, fret, midi: string.midi + fret });
    }
  });

  const index = Math.min(candidates.length - 1, Math.floor(random() * candidates.length));
  const choice = candidates[index];
  return { ...choice, pitchClass: mod(choice.midi) };
}

export function isCorrectAnswer(question, pitchClass) {
  return question.pitchClass === mod(pitchClass);
}

export function nextStreak(streak, correct) {
  return correct ? streak + 1 : 0;
}
