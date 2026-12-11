export const KEYS = [
  { value: "C", label: "C" },
  { value: "C#", label: "C♯" },
  { value: "D", label: "D" },
  { value: "Eb", label: "E♭" },
  { value: "E", label: "E" },
  { value: "F", label: "F" },
  { value: "F#", label: "F♯" },
  { value: "G", label: "G" },
  { value: "Ab", label: "A♭" },
  { value: "A", label: "A" },
  { value: "Bb", label: "B♭" },
  { value: "B", label: "B" },
];

export const MODES = [
  { id: "ionian", name: "Ionian", commonName: "Major", formula: [0, 2, 4, 5, 7, 9, 11] },
  { id: "dorian", name: "Dorian", commonName: "Minor ♮6", formula: [0, 2, 3, 5, 7, 9, 10] },
  { id: "phrygian", name: "Phrygian", commonName: "Minor ♭2", formula: [0, 1, 3, 5, 7, 8, 10] },
  { id: "lydian", name: "Lydian", commonName: "Major ♯4", formula: [0, 2, 4, 6, 7, 9, 11] },
  { id: "mixolydian", name: "Mixolydian", commonName: "Major ♭7", formula: [0, 2, 4, 5, 7, 9, 10] },
  { id: "aeolian", name: "Aeolian", commonName: "Natural minor", formula: [0, 2, 3, 5, 7, 8, 10] },
  { id: "locrian", name: "Locrian", commonName: "Minor ♭2 ♭5", formula: [0, 1, 3, 5, 6, 8, 10] },
];

export const CHORD_QUALITIES = [
  { id: "major", name: "Major", symbol: "", intervals: [0, 4, 7] },
  { id: "minor", name: "Minor", symbol: "m", intervals: [0, 3, 7] },
  { id: "dominant7", name: "Dominant 7", symbol: "7", intervals: [0, 4, 7, 10] },
  { id: "major7", name: "Major 7", symbol: "maj7", intervals: [0, 4, 7, 11] },
  { id: "minor7", name: "Minor 7", symbol: "m7", intervals: [0, 3, 7, 10] },
  { id: "diminished", name: "Diminished", symbol: "dim", intervals: [0, 3, 6] },
  { id: "augmented", name: "Augmented", symbol: "aug", intervals: [0, 4, 8] },
  { id: "sus2", name: "Suspended 2", symbol: "sus2", intervals: [0, 2, 7] },
  { id: "sus4", name: "Suspended 4", symbol: "sus4", intervals: [0, 5, 7] },
  { id: "power5", name: "Power chord (5)", symbol: "5", intervals: [0, 7] },
  { id: "six", name: "Major 6", symbol: "6", intervals: [0, 4, 7, 9] },
  { id: "minor6", name: "Minor 6", symbol: "m6", intervals: [0, 3, 7, 9] },
  { id: "add9", name: "Add 9", symbol: "add9", intervals: [0, 2, 4, 7] },
];

export const INTERVALS = [
  { semitones: 0, abbreviation: "R / P1", short: "R", name: "Root / Perfect unison / Tonic" },
  { semitones: 1, abbreviation: "m2", short: "m2", name: "Minor second" },
  { semitones: 2, abbreviation: "M2", short: "M2", name: "Major second" },
  { semitones: 3, abbreviation: "m3", short: "m3", name: "Minor third" },
  { semitones: 4, abbreviation: "M3", short: "M3", name: "Major third" },
  { semitones: 5, abbreviation: "P4", short: "P4", name: "Perfect fourth" },
  { semitones: 6, abbreviation: "A4 / d5", short: "TT", name: "Tritone / Augmented fourth / Diminished fifth" },
  { semitones: 7, abbreviation: "P5", short: "P5", name: "Perfect fifth" },
  { semitones: 8, abbreviation: "m6", short: "m6", name: "Minor sixth" },
  { semitones: 9, abbreviation: "M6", short: "M6", name: "Major sixth" },
  { semitones: 10, abbreviation: "m7", short: "m7", name: "Minor seventh" },
  { semitones: 11, abbreviation: "M7", short: "M7", name: "Major seventh" },
  { semitones: 12, abbreviation: "P8", short: "P8", name: "Perfect octave" },
];

const NATURAL_PITCH_CLASSES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const LETTERS = ["C", "D", "E", "F", "G", "A", "B"];
const SHARP_NAMES = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"];
const FLAT_NAMES = ["C", "D♭", "D", "E♭", "E", "F", "G♭", "G", "A♭", "A", "B♭", "B"];

export function mod(value, divisor = 12) {
  return ((value % divisor) + divisor) % divisor;
}

export function parseNote(note) {
  const match = /^([A-G])([#b]*)$/.exec(note);
  if (!match) {
    throw new Error(`Invalid note: ${note}`);
  }

  let pitchClass = NATURAL_PITCH_CLASSES[match[1]];
  for (const accidental of match[2]) {
    pitchClass += accidental === "#" ? 1 : -1;
  }

  return { letter: match[1], accidental: match[2], pitchClass: mod(pitchClass) };
}

export function displayNote(note) {
  return note.replaceAll("#", "♯").replaceAll("b", "♭");
}

export function defaultNoteName(pitchClass, preferFlats = false) {
  return (preferFlats ? FLAT_NAMES : SHARP_NAMES)[mod(pitchClass)];
}

function accidentalForDifference(difference) {
  if (difference === 0) return "";
  if (difference === 1) return "#";
  if (difference === 2) return "##";
  if (difference === -1) return "b";
  if (difference === -2) return "bb";
  return difference > 0 ? "#".repeat(difference) : "b".repeat(Math.abs(difference));
}

export function spellPitchForLetter(pitchClass, letter) {
  const naturalPitch = NATURAL_PITCH_CLASSES[letter];
  let difference = mod(pitchClass - naturalPitch);
  if (difference > 6) difference -= 12;
  return `${letter}${accidentalForDifference(difference)}`;
}

export function getMode(modeId) {
  return MODES.find((mode) => mode.id === modeId) ?? MODES[0];
}

export function getChordQuality(qualityId) {
  return CHORD_QUALITIES.find((quality) => quality.id === qualityId);
}

export function spellScale(tonic, modeId = "ionian") {
  const tonicData = parseNote(tonic);
  const mode = getMode(modeId);
  const tonicLetterIndex = LETTERS.indexOf(tonicData.letter);

  return mode.formula.map((interval, index) => {
    const letter = LETTERS[(tonicLetterIndex + index) % LETTERS.length];
    return spellPitchForLetter(mod(tonicData.pitchClass + interval), letter);
  });
}

export function createPitchSpellingMap(tonic, modeId = "ionian") {
  const mode = getMode(modeId);
  const scale = spellScale(tonic, modeId);
  const tonicPitch = parseNote(tonic).pitchClass;
  const map = new Map();

  mode.formula.forEach((interval, index) => {
    map.set(mod(tonicPitch + interval), displayNote(scale[index]));
  });

  const preferFlats = tonic.includes("b");
  for (let pitchClass = 0; pitchClass < 12; pitchClass += 1) {
    if (!map.has(pitchClass)) {
      map.set(pitchClass, defaultNoteName(pitchClass, preferFlats));
    }
  }
  return map;
}

export function intervalFromRoot(pitchClass, rootPitchClass) {
  return mod(pitchClass - rootPitchClass);
}

export function intervalShortName(semitones) {
  return INTERVALS.find((interval) => interval.semitones === mod(semitones))?.short ?? "";
}

function triadQuality(intervals) {
  const signature = intervals.join(",");
  if (signature === "0,4,7") return { id: "major", name: "Major", symbol: "", romanCase: "upper" };
  if (signature === "0,3,7") return { id: "minor", name: "Minor", symbol: "m", romanCase: "lower" };
  if (signature === "0,3,6") return { id: "diminished", name: "Diminished", symbol: "°", romanCase: "lower", romanSuffix: "°" };
  if (signature === "0,4,8") return { id: "augmented", name: "Augmented", symbol: "+", romanCase: "upper", romanSuffix: "+" };
  throw new Error(`Unsupported diatonic triad: ${signature}`);
}

const ROMAN_NUMERALS = ["I", "II", "III", "IV", "V", "VI", "VII"];

export function buildDiatonicChords(tonic, modeId) {
  const mode = getMode(modeId);
  const scale = spellScale(tonic, modeId);

  return scale.map((root, degree) => {
    const rootOffset = mode.formula[degree];
    const degreeIndices = [degree, degree + 2, degree + 4];
    const notes = degreeIndices.map((index) => scale[index % 7]);
    const intervals = degreeIndices.map((index) => {
      const octave = index >= 7 ? 12 : 0;
      return mod(mode.formula[index % 7] + octave - rootOffset, 12);
    });
    const quality = triadQuality(intervals);
    const numeralBase = quality.romanCase === "lower"
      ? ROMAN_NUMERALS[degree].toLowerCase()
      : ROMAN_NUMERALS[degree];

    return {
      degree: degree + 1,
      numeral: `${numeralBase}${quality.romanSuffix ?? ""}`,
      root,
      notes,
      quality,
      symbol: `${displayNote(root)}${quality.symbol}`,
    };
  });
}

export function chordToneRole(interval) {
  if (interval === 0) return "root";
  if ([3, 4].includes(interval)) return "third";
  if ([6, 7, 8].includes(interval)) return "fifth";
  return "extension";
}
