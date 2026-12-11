import { getInstrument, getInstrumentTuning } from "./instruments.js";
import {
  chordToneRole,
  createPitchSpellingMap,
  defaultNoteName,
  getChordQuality,
  intervalFromRoot,
  intervalShortName,
  parseNote,
} from "./music-theory.js";

export const FRET_COUNT = 15;

export function buildFretboardModel({
  instrumentId = "mandolin",
  tuningId = "standard",
  capo = 0,
  key = "",
  chordQualityId = "",
} = {}) {
  const instrument = getInstrument(instrumentId);
  const tuning = getInstrumentTuning(instrument, tuningId);
  const normalizedCapo = Math.max(0, Math.min(12, Number(capo) || 0));
  const quality = getChordQuality(chordQualityId);
  const rootPitchClass = key ? parseNote(key).pitchClass : null;
  const spellingMap = key ? createPitchSpellingMap(key) : null;

  const createPosition = (string, fret) => {
    const midi = string.midi + normalizedCapo + fret;
    const pitchClass = ((midi % 12) + 12) % 12;
    const noteName = spellingMap?.get(pitchClass) ?? defaultNoteName(pitchClass);
    const interval = rootPitchClass === null ? null : intervalFromRoot(pitchClass, rootPitchClass);
    const isChordTone = Boolean(quality && quality.intervals.includes(interval));

    return {
      fret,
      midi,
      pitchClass,
      noteName,
      interval,
      intervalLabel: interval === null ? "" : intervalShortName(interval),
      role: quality && isChordTone
        ? chordToneRole(interval)
        : !quality && interval === 0
          ? "root"
          : null,
      muted: Boolean(quality && !isChordTone),
    };
  };

  return {
    instrument,
    tuning,
    capo: normalizedCapo,
    key,
    quality,
    fretNumbers: Array.from({ length: FRET_COUNT }, (_, index) => index + 1),
    singleMarkers: new Set(instrument.singleMarkers),
    doubleMarkers: new Set(instrument.doubleMarkers),
    strings: tuning.strings.map((string) => ({
      ...string,
      positions: Array.from({ length: FRET_COUNT + 1 }, (_, fret) => createPosition(string, fret)),
    })),
  };
}
