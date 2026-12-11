import {
  KEYS,
  MODES,
  buildDiatonicChords,
  displayNote,
  getMode,
  spellScale,
} from "./music-theory.js";

export function initKeyTable() {
  const keySelect = document.querySelector("#table-key");
  const modeSelect = document.querySelector("#mode");
  const summary = document.querySelector("#mode-summary");
  const caption = document.querySelector("#chord-table-caption");
  const body = document.querySelector("#chord-table-body");

  for (const key of KEYS) {
    keySelect.add(new Option(key.label, key.value));
  }
  for (const mode of MODES) {
    modeSelect.add(new Option(`${mode.name} — ${mode.commonName}`, mode.id));
  }

  const render = () => {
    const tonic = keySelect.value;
    const mode = getMode(modeSelect.value);
    const scale = spellScale(tonic, mode.id);
    const chords = buildDiatonicChords(tonic, mode.id);

    summary.innerHTML = `
      <div class="summary-item"><span>Scale</span><strong>${scale.map(displayNote).join(" · ")}</strong></div>
      <div class="summary-item"><span>Mode character</span><strong>${mode.commonName}</strong></div>
      <div class="summary-item"><span>Semitone formula</span><strong>${mode.formula.join(" – ")}</strong></div>
    `;
    caption.textContent = `${displayNote(tonic)} ${mode.name} diatonic triads`;
    body.replaceChildren();

    for (const chord of chords) {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td class="degree">${chord.numeral}</td>
        <td class="chord-name">${chord.symbol}</td>
        <td>${chord.notes.map(displayNote).join(" – ")}</td>
        <td>${chord.quality.name}</td>
      `;
      body.append(row);
    }
  };

  keySelect.value = "C";
  modeSelect.value = "ionian";
  keySelect.addEventListener("change", render);
  modeSelect.addEventListener("change", render);
  render();
}
