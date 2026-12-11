export const INSTRUMENTS = [
  {
    id: "mandolin",
    name: "Mandolin",
    sampleLibrary: "mandolin",
    tunings: [
      {
        id: "standard",
        name: "Standard",
        strings: [
          { name: "E", midi: 76 },
          { name: "A", midi: 69 },
          { name: "D", midi: 62 },
          { name: "G", midi: 55 },
        ],
      },
    ],
    singleMarkers: [3, 5, 7, 10, 15],
    doubleMarkers: [12],
  },
  {
    id: "guitar",
    name: "Guitar",
    sampleLibrary: "acoustic-guitar",
    tunings: [
      {
        id: "standard",
        name: "Standard",
        strings: [
          { name: "E", midi: 64 },
          { name: "B", midi: 59 },
          { name: "G", midi: 55 },
          { name: "D", midi: 50 },
          { name: "A", midi: 45 },
          { name: "E", midi: 40 },
        ],
      },
      {
        id: "drop-d",
        name: "Drop D",
        strings: [
          { name: "E", midi: 64 },
          { name: "B", midi: 59 },
          { name: "G", midi: 55 },
          { name: "D", midi: 50 },
          { name: "A", midi: 45 },
          { name: "D", midi: 38 },
        ],
      },
      {
        id: "dadgad",
        name: "DADGAD",
        strings: [
          { name: "D", midi: 62 },
          { name: "A", midi: 57 },
          { name: "G", midi: 55 },
          { name: "D", midi: 50 },
          { name: "A", midi: 45 },
          { name: "D", midi: 38 },
        ],
      },
      {
        id: "open-d",
        name: "Open D",
        strings: [
          { name: "D", midi: 62 },
          { name: "A", midi: 57 },
          { name: "F♯", midi: 54 },
          { name: "D", midi: 50 },
          { name: "A", midi: 45 },
          { name: "D", midi: 38 },
        ],
      },
    ],
    singleMarkers: [3, 5, 7, 9, 15],
    doubleMarkers: [12],
  },
  {
    id: "bass",
    name: "Bass",
    sampleLibrary: "acoustic-guitar",
    tunings: [
      {
        id: "standard",
        name: "Standard",
        strings: [
          { name: "G", midi: 43 },
          { name: "D", midi: 38 },
          { name: "A", midi: 33 },
          { name: "E", midi: 28 },
        ],
      },
    ],
    singleMarkers: [3, 5, 7, 9, 15],
    doubleMarkers: [12],
  },
  {
    id: "ukulele",
    name: "Ukulele",
    sampleLibrary: "ukulele",
    tunings: [
      {
        id: "standard",
        name: "Standard",
        strings: [
          { name: "A", midi: 69 },
          { name: "E", midi: 64 },
          { name: "C", midi: 60 },
          { name: "G", midi: 67 },
        ],
      },
    ],
    singleMarkers: [5, 7, 10, 15],
    doubleMarkers: [12],
  },
];

export function getInstrument(instrumentId) {
  return INSTRUMENTS.find((instrument) => instrument.id === instrumentId) ?? INSTRUMENTS[0];
}

export function getInstrumentTuning(instrument, tuningId) {
  return instrument.tunings.find((tuning) => tuning.id === tuningId) ?? instrument.tunings[0];
}
