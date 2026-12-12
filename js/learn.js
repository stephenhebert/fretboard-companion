import { createNotePlayer } from "./audio.js";
import { INSTRUMENTS, getInstrument, getInstrumentTuning } from "./instruments.js";
import {
  LEARN_FRET_COUNT,
  NOTE_CHOICES,
  createQuestion,
  isCorrectAnswer,
  nextStreak,
  noteChoiceLabel,
} from "./learn-game.js";

const CORRECT_ADVANCE_MS = 1000;
const WRONG_ADVANCE_MS = 1500;

export function initLearn(appState) {
  const panel = document.querySelector("#learn");
  const instrumentSelect = document.querySelector("#learn-instrument");
  const tuningControl = document.querySelector("#learn-tuning-control");
  const tuningSelect = document.querySelector("#learn-tuning");
  const muteButton = document.querySelector("#learn-mute-button");
  const grid = document.querySelector("#learn-grid");
  const scrollRegion = document.querySelector("#learn-scroll");
  const prompt = document.querySelector("#learn-prompt");
  const feedback = document.querySelector("#learn-feedback");
  const streakValue = document.querySelector("#learn-streak");
  const choices = document.querySelector("#learn-choices");
  const notePlayer = createNotePlayer();

  const game = {
    instrumentId: INSTRUMENTS[0].id,
    tuningId: INSTRUMENTS[0].tunings[0].id,
    question: null,
    answered: false,
    streak: 0,
    advanceTimer: null,
  };

  for (const instrument of INSTRUMENTS) instrumentSelect.add(new Option(instrument.name, instrument.id));
  for (const note of NOTE_CHOICES) {
    const button = createElement("button", "choice-button", note.label);
    button.type = "button";
    button.dataset.pitchClass = String(note.pitchClass);
    choices.append(button);
  }

  const isVisible = () => !panel.hidden;
  const instrument = () => getInstrument(game.instrumentId);
  const tuning = () => getInstrumentTuning(instrument(), game.tuningId);

  function syncControls() {
    instrumentSelect.value = game.instrumentId;
    tuningSelect.replaceChildren(...instrument().tunings.map((option) => new Option(option.name, option.id)));
    tuningSelect.value = game.tuningId;
    tuningControl.hidden = instrument().tunings.length <= 1;
    tuningSelect.disabled = instrument().tunings.length <= 1;
  }

  function renderBoard() {
    const currentInstrument = instrument();
    const currentTuning = tuning();
    const singleMarkers = new Set(currentInstrument.singleMarkers);
    const doubleMarkers = new Set(currentInstrument.doubleMarkers);
    const tuningDescription = currentInstrument.tunings.length > 1 ? `, ${currentTuning.name} tuning` : "";

    grid.replaceChildren();
    grid.style.setProperty("--string-count", String(currentTuning.strings.length));
    grid.style.setProperty("--fret-count", String(LEARN_FRET_COUNT));
    grid.setAttribute("aria-label", `${currentInstrument.name} note quiz fretboard${tuningDescription}`);
    scrollRegion.setAttribute("aria-label", `Horizontally scrollable ${currentInstrument.name.toLowerCase()} quiz fretboard${tuningDescription}`);

    grid.append(createElement("div", "fret-number is-label", "Open"));
    for (let fret = 1; fret <= LEARN_FRET_COUNT; fret += 1) {
      grid.append(createElement("div", "fret-number", String(fret)));
    }

    currentTuning.strings.forEach((string, stringIndex) => {
      const label = createElement("div", "string-label");
      const openTile = createElement("button", "note-tile", string.name);
      openTile.type = "button";
      openTile.dataset.midi = String(string.midi);
      openTile.title = `Play open ${string.name} string`;
      openTile.setAttribute("aria-label", `${string.name} open string`);
      label.append(openTile);
      grid.append(label);

      for (let fret = 1; fret <= LEARN_FRET_COUNT; fret += 1) {
        const cell = createElement("div", "fret-cell");
        cell.dataset.string = String(stringIndex);
        cell.dataset.fret = String(fret);
        grid.append(cell);
      }
    });

    grid.append(createElement("div", "marker-cell is-label"));
    for (let fret = 1; fret <= LEARN_FRET_COUNT; fret += 1) {
      const markerClass = doubleMarkers.has(fret)
        ? "marker-cell has-double-marker"
        : singleMarkers.has(fret)
          ? "marker-cell has-marker"
          : "marker-cell";
      grid.append(createElement("div", markerClass));
    }
  }

  function questionTile() {
    return grid.querySelector(".note-tile.is-question");
  }

  function newQuestion({ play = true } = {}) {
    clearTimeout(game.advanceTimer);
    questionTile()?.remove();
    game.question = createQuestion({
      instrumentId: game.instrumentId,
      tuningId: game.tuningId,
      previous: game.question,
    });
    game.answered = false;

    const { stringIndex, fret } = game.question;
    const stringName = `string ${stringIndex + 1} (${tuning().strings[stringIndex].name})`;
    const cell = grid.querySelector(`.fret-cell[data-string="${stringIndex}"][data-fret="${fret}"]`);
    const tile = createElement("button", "note-tile is-question", "?");
    tile.type = "button";
    tile.dataset.midi = String(game.question.midi);
    tile.title = "Play the mystery note";
    tile.setAttribute("aria-label", `Mystery note on ${stringName}, fret ${fret}. Play note`);
    cell.append(tile);

    prompt.textContent = `Which note is on ${stringName} at fret ${fret}?`;
    feedback.textContent = "";
    feedback.className = "learn-feedback";
    for (const button of choices.children) {
      button.disabled = false;
      button.classList.remove("is-correct", "is-wrong");
    }

    if (isVisible()) {
      centerTile(scrollRegion, cell);
      if (play) playQuestion();
    }
  }

  function playQuestion() {
    if (game.question) void notePlayer.playMidi(game.question.midi, instrument().sampleLibrary);
  }

  function answer(pitchClass) {
    if (!game.question || game.answered) return;
    game.answered = true;
    const correct = isCorrectAnswer(game.question, pitchClass);
    game.streak = nextStreak(game.streak, correct);
    streakValue.textContent = String(game.streak);

    for (const button of choices.children) {
      const buttonPitch = Number(button.dataset.pitchClass);
      button.disabled = true;
      if (buttonPitch === game.question.pitchClass) button.classList.add("is-correct");
      else if (buttonPitch === pitchClass) button.classList.add("is-wrong");
    }

    const correctLabel = noteChoiceLabel(game.question.pitchClass);
    const tile = questionTile();
    tile.textContent = correctLabel;
    tile.classList.add(correct ? "is-correct" : "is-wrong");
    tile.setAttribute("aria-label", `${correctLabel}. Play note`);
    feedback.textContent = correct ? `Correct! It's ${correctLabel}.` : `Not quite — it's ${correctLabel}.`;
    feedback.className = `learn-feedback ${correct ? "is-correct" : "is-wrong"}`;

    game.advanceTimer = setTimeout(() => newQuestion(), correct ? CORRECT_ADVANCE_MS : WRONG_ADVANCE_MS);
  }

  function restart({ play = true } = {}) {
    clearTimeout(game.advanceTimer);
    notePlayer.stop();
    game.question = null;
    syncControls();
    renderBoard();
    newQuestion({ play });
  }

  instrumentSelect.addEventListener("change", () => {
    game.instrumentId = getInstrument(instrumentSelect.value).id;
    game.tuningId = instrument().tunings[0].id;
    restart();
  });
  tuningSelect.addEventListener("change", () => {
    game.tuningId = getInstrumentTuning(instrument(), tuningSelect.value).id;
    restart();
  });

  choices.addEventListener("click", (event) => {
    const button = event.target.closest(".choice-button");
    if (button) answer(Number(button.dataset.pitchClass));
  });

  grid.addEventListener("click", (event) => {
    const tile = event.target.closest(".note-tile");
    if (tile) void notePlayer.playMidi(Number(tile.dataset.midi), instrument().sampleLibrary);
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
    if (!muted && !game.answered) playQuestion();
  });

  appState.subscribe((next, previous) => {
    if (next.view === previous.view) return;
    if (next.view === "learn") {
      const cell = questionTile()?.parentElement;
      if (cell) centerTile(scrollRegion, cell);
      if (!game.answered) playQuestion();
    } else if (previous.view === "learn") {
      notePlayer.stop();
    }
  });

  restart({ play: false });
}

function centerTile(scrollRegion, cell) {
  const regionRect = scrollRegion.getBoundingClientRect();
  const cellRect = cell.getBoundingClientRect();
  scrollRegion.scrollLeft += cellRect.left + cellRect.width / 2 - (regionRect.left + regionRect.width / 2);
}

function createElement(tagName, className, text = "") {
  const element = document.createElement(tagName);
  element.className = className;
  element.textContent = text;
  return element;
}
