import { INSTRUMENTS, getInstrument, getInstrumentTuning } from "./instruments.js";
import { CHORD_QUALITIES, KEYS } from "./music-theory.js";

const VIEWS = new Set(["fretboard", "key-table", "references", "learn"]);
const KEY_IDS = new Set(KEYS.map((key) => key.value));
const CHORD_IDS = new Set(CHORD_QUALITIES.map((quality) => quality.id));
const INSTRUMENT_IDS = new Set(INSTRUMENTS.map((instrument) => instrument.id));

export const DEFAULT_STATE = Object.freeze({
  view: "fretboard",
  instrument: "mandolin",
  tuning: "standard",
  capo: 0,
  key: "",
  chord: "",
});

export function normalizeState(candidate = {}) {
  const instrumentId = INSTRUMENT_IDS.has(candidate.instrument) ? candidate.instrument : DEFAULT_STATE.instrument;
  const instrument = getInstrument(instrumentId);
  const tuning = getInstrumentTuning(instrument, candidate.tuning);
  const capoValue = Number.parseInt(candidate.capo, 10);
  const capo = Number.isInteger(capoValue) ? Math.max(0, Math.min(12, capoValue)) : DEFAULT_STATE.capo;
  const key = KEY_IDS.has(candidate.key) ? candidate.key : "";

  return {
    view: VIEWS.has(candidate.view) ? candidate.view : DEFAULT_STATE.view,
    instrument: instrument.id,
    tuning: tuning.id,
    capo,
    key,
    chord: key && CHORD_IDS.has(candidate.chord) ? candidate.chord : "",
  };
}

export function readStateFromUrl(url = new URL(globalThis.location?.href ?? "http://localhost/")) {
  const fallbackView = VIEWS.has(url.hash.slice(1)) ? url.hash.slice(1) : undefined;
  return normalizeState({
    view: url.searchParams.get("view") ?? fallbackView,
    instrument: url.searchParams.get("instrument"),
    tuning: url.searchParams.get("tuning"),
    capo: url.searchParams.get("capo"),
    key: url.searchParams.get("key"),
    chord: url.searchParams.get("chord"),
  });
}

export function stateUrl(state, baseUrl = new URL(globalThis.location?.href ?? "http://localhost/")) {
  const normalized = normalizeState(state);
  const url = new URL(baseUrl);
  url.search = "";
  url.hash = "";
  url.searchParams.set("view", normalized.view);
  url.searchParams.set("instrument", normalized.instrument);
  url.searchParams.set("tuning", normalized.tuning);
  url.searchParams.set("capo", String(normalized.capo));
  if (normalized.key) url.searchParams.set("key", normalized.key);
  if (normalized.chord) url.searchParams.set("chord", normalized.chord);
  return url;
}

export function createAppState(initialState, { syncUrl = true } = {}) {
  let current = normalizeState(initialState);
  const listeners = new Set();

  const writeUrl = () => {
    if (!syncUrl || !globalThis.history || !globalThis.location) return;
    const url = stateUrl(current);
    globalThis.history.replaceState(null, "", `${url.pathname}${url.search}`);
  };

  return {
    get() {
      return current;
    },
    set(patch, { updateUrl = true } = {}) {
      const previous = current;
      current = normalizeState({ ...current, ...patch });
      if (updateUrl) writeUrl();
      for (const listener of listeners) listener(current, previous);
      return current;
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    syncUrl: writeUrl,
  };
}
