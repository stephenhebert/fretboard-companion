import { createNotePlayer } from "./audio.js";
import { buildFretboardModel } from "./fretboard-model.js";
import { INSTRUMENTS } from "./instruments.js";
import { CHORD_QUALITIES, KEYS, displayNote } from "./music-theory.js";

const FRETBOARD_STATE_KEYS = ["instrument", "tuning", "capo", "key", "chord"];

export function initFretboard(appState) {
  const instrumentSelect = document.querySelector("#instrument");
  const tuningControl = document.querySelector("#tuning-control");
  const tuningSelect = document.querySelector("#tuning");
  const keySelect = document.querySelector("#fretboard-key");
  const chordSelect = document.querySelector("#chord-quality");
  const capoSelect = document.querySelector("#capo");
  const muteButton = document.querySelector("#mute-button");
  const grid = document.querySelector("#fretboard-grid");
  const scrollRegion = document.querySelector("#fretboard-scroll");
  const legend = document.querySelector("#fretboard-legend");
  const title = document.querySelector("#fretboard-title");
  const notePlayer = createNotePlayer();

  populateControls({ instrumentSelect, keySelect, chordSelect, capoSelect });

  function render() {
    const state = appState.get();
    const model = buildFretboardModel({
      instrumentId: state.instrument,
      tuningId: state.tuning,
      capo: state.capo,
      key: state.key,
      chordQualityId: state.chord,
    });

    syncControls({ state, model, instrumentSelect, tuningControl, tuningSelect, keySelect, chordSelect, capoSelect });
    grid.replaceChildren();
    grid.style.setProperty("--string-count", String(model.strings.length));
    title.textContent = `${model.instrument.name} fretboard`;
    const tuningDescription = model.instrument.tunings.length > 1 ? `, ${model.tuning.name} tuning` : "";
    grid.setAttribute("aria-label", `${model.instrument.name} fretboard diagram${tuningDescription}`);
    scrollRegion.setAttribute("aria-label", `Horizontally scrollable ${model.instrument.name.toLowerCase()} fretboard${tuningDescription}`);
    grid.append(createCell("div", "fret-number is-label", model.capo ? `Capo ${model.capo}` : "Open"));
    for (const fret of model.fretNumbers) {
      grid.append(createCell("div", "fret-number", String(fret)));
    }

    for (const string of model.strings) {
      const [openPosition, ...frettedPositions] = string.positions;
      const label = createCell("div", "string-label");
      const openTile = createNoteTile(openPosition, model.instrument.sampleLibrary);
      openTile.setAttribute(
        "aria-label",
        `${openTile.getAttribute("aria-label")}, ${model.capo ? `capo-transposed ${string.name}` : string.name} open string`,
      );
      label.append(openTile);
      grid.append(label);

      for (const position of frettedPositions) {
        const cell = createCell("div", "fret-cell");
        cell.append(createNoteTile(position, model.instrument.sampleLibrary));
        grid.append(cell);
      }
    }

    grid.append(createCell("div", "marker-cell is-label"));
    for (const fret of model.fretNumbers) {
      const markerClass = model.doubleMarkers.has(fret)
        ? "marker-cell has-double-marker"
        : model.singleMarkers.has(fret)
          ? "marker-cell has-marker"
          : "marker-cell";
      grid.append(createCell("div", markerClass));
    }

    renderLegend(legend, model.key, model.quality);
  }

  instrumentSelect.addEventListener("change", () => appState.set({ instrument: instrumentSelect.value, tuning: "standard" }));
  tuningSelect.addEventListener("change", () => appState.set({ tuning: tuningSelect.value }));
  keySelect.addEventListener("change", () => appState.set({ key: keySelect.value }));
  chordSelect.addEventListener("change", () => appState.set({ chord: chordSelect.value }));
  capoSelect.addEventListener("change", () => appState.set({ capo: capoSelect.value }));

  grid.addEventListener("click", (event) => {
    const tile = event.target.closest(".note-tile");
    const selectedTile = grid.querySelector(".note-tile.is-selected");
    clearSelectedNote(grid, notePlayer);
    if (!tile || tile === selectedTile) return;

    tile.classList.add("is-selected");
    tile.parentElement.classList.add("is-playing");
    void notePlayer.playMidi(Number(tile.dataset.midi), tile.dataset.sampleLibrary);
  });
  grid.addEventListener("keydown", (event) => {
    if (event.key === "Escape") clearSelectedNote(grid, notePlayer);
  });

  if (!notePlayer.supported) {
    muteButton.disabled = true;
    muteButton.title = "Audio is not supported in this browser";
  }
  muteButton.addEventListener("click", () => {
    const muted = notePlayer.toggleMuted();
    muteButton.setAttribute("aria-pressed", String(muted));
    muteButton.setAttribute("aria-label", muted ? "Unmute note audio" : "Mute note audio");
    muteButton.title = muted ? "Unmute note audio" : "Mute note audio";
  });

  appState.subscribe((next, previous) => {
    if (FRETBOARD_STATE_KEYS.some((key) => next[key] !== previous[key])) render();
  });
  render();
}

function clearSelectedNote(grid, notePlayer) {
  grid.querySelector(".note-tile.is-selected")?.classList.remove("is-selected");
  grid.querySelector(".is-playing")?.classList.remove("is-playing");
  notePlayer.stop();
}

function populateControls({ instrumentSelect, keySelect, chordSelect, capoSelect }) {
  for (const instrument of INSTRUMENTS) instrumentSelect.add(new Option(instrument.name, instrument.id));
  for (const key of KEYS) keySelect.add(new Option(key.label, key.value));
  for (const quality of CHORD_QUALITIES) chordSelect.add(new Option(quality.name, quality.id));
  for (let fret = 0; fret <= 12; fret += 1) {
    capoSelect.add(new Option(fret === 0 ? "None" : `Fret ${fret}`, String(fret)));
  }
}

function syncControls({
  state,
  model,
  instrumentSelect,
  tuningControl,
  tuningSelect,
  keySelect,
  chordSelect,
  capoSelect,
}) {
  instrumentSelect.value = state.instrument;
  if (tuningSelect.dataset.instrument !== model.instrument.id) {
    tuningSelect.replaceChildren(...model.instrument.tunings.map((tuning) => new Option(tuning.name, tuning.id)));
    tuningSelect.dataset.instrument = model.instrument.id;
  }
  tuningSelect.value = model.tuning.id;
  tuningControl.hidden = model.instrument.tunings.length <= 1;
  tuningSelect.disabled = model.instrument.tunings.length <= 1;
  keySelect.value = state.key;
  chordSelect.value = state.chord;
  chordSelect.disabled = !state.key;
  capoSelect.value = String(state.capo);
}

function createNoteTile(position, sampleLibrary) {
  const tile = createCell("button", "note-tile");
  tile.type = "button";
  tile.dataset.midi = String(position.midi);
  tile.dataset.sampleLibrary = sampleLibrary;
  tile.title = `Play ${position.noteName}`;
  tile.append(document.createTextNode(position.noteName));

  if (position.interval !== null) {
    const intervalLabel = createCell("small", "", position.intervalLabel);
    tile.classList.add("has-interval");
    tile.append(intervalLabel);
    tile.setAttribute("aria-label", `${position.noteName}, ${position.intervalLabel}`);
  } else {
    tile.setAttribute("aria-label", position.noteName);
  }
  if (position.role) tile.classList.add(`is-${position.role}`);
  if (position.muted) tile.classList.add("is-muted");
  return tile;
}

function createCell(tagName, className, text = "") {
  const element = document.createElement(tagName);
  element.className = className;
  element.textContent = text;
  return element;
}

function renderLegend(legend, selectedKey, quality) {
  legend.replaceChildren();
  if (!selectedKey) {
    legend.innerHTML = '<span><i class="swatch swatch-note"></i>Note</span><span class="legend-key-help">Choose a key to show intervals</span>';
    return;
  }

  if (!quality) {
    legend.innerHTML = `<span><i class="swatch swatch-root"></i>${displayNote(selectedKey)} root</span><span>Note + interval</span>`;
    return;
  }

  const legendItems = [
    ["root", "Root"],
    ["third", "Third / suspended tone"],
    ["fifth", "Fifth"],
  ];
  if (quality.intervals.some((interval) => ![0, 3, 4, 6, 7, 8].includes(interval))) {
    legendItems.push(["extension", "Extension"]);
  }
  for (const [role, label] of legendItems) {
    const item = document.createElement("span");
    item.innerHTML = `<i class="swatch swatch-${role}"></i>${label}`;
    legend.append(item);
  }
}
