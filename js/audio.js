import { SAMPLE_MANIFEST } from "../samples/manifest.js";

const SAMPLE_NOTE_NAMES = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
const MAX_VOICES_PER_SAMPLE = 4;

export function sampleForMidi(midi, libraryId) {
  const library = SAMPLE_MANIFEST.libraries[libraryId];
  if (!library) {
    throw new Error(`Unknown sample library: ${libraryId}`);
  }
  const sampleMidi = Math.max(library.minimumMidi, Math.min(library.maximumMidi, midi));
  const noteName = SAMPLE_NOTE_NAMES[sampleMidi % 12];
  const octave = Math.floor(sampleMidi / 12) - 1;
  return {
    url: `${library.path}/${noteName}${octave}.mp3`,
    playbackRate: 2 ** ((midi - sampleMidi) / 12),
  };
}

export function createNotePlayer() {
  const AudioClass = globalThis.Audio;
  const supported = typeof AudioClass === "function";
  const pools = new Map();
  const activeVoices = new Set();
  let muted = false;

  function createVoice(url) {
    const voice = new AudioClass(url);
    voice.preload = "auto";
    voice.addEventListener("ended", () => activeVoices.delete(voice));
    return voice;
  }

  function getVoice(url) {
    const pool = pools.get(url) ?? [];
    let voice = pool.find((candidate) => candidate.paused || candidate.ended);

    if (!voice && pool.length < MAX_VOICES_PER_SAMPLE) {
      voice = createVoice(url);
      pool.push(voice);
      pools.set(url, pool);
    } else if (!voice) {
      voice = pool.shift();
      voice.pause();
      activeVoices.delete(voice);
      pool.push(voice);
    }

    return voice;
  }

  function stopActiveVoices() {
    for (const voice of activeVoices) {
      voice.pause();
      voice.currentTime = 0;
    }
    activeVoices.clear();
  }

  async function playMidi(midi, libraryId) {
    if (!supported || muted || !Number.isInteger(midi)) return;

    stopActiveVoices();
    const sample = sampleForMidi(midi, libraryId);
    const voice = getVoice(sample.url);
    voice.pause();
    voice.currentTime = 0;
    voice.playbackRate = sample.playbackRate;
    voice.volume = 0.8;
    activeVoices.add(voice);

    try {
      await voice.play();
    } catch (error) {
      activeVoices.delete(voice);
      console.error(`Unable to play instrument sample ${sample.url}.`, error);
    }
  }

  function toggleMuted() {
    muted = !muted;
    if (muted) {
      stopActiveVoices();
    }
    return muted;
  }

  return {
    supported,
    playMidi,
    stop: stopActiveVoices,
    toggleMuted,
  };
}
