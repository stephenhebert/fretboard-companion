import { SAMPLE_MANIFEST } from "../samples/manifest.js";

const SAMPLE_NOTE_NAMES = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
const MAX_VOICES_PER_SAMPLE = 6;
const DEFAULT_FADE_SECONDS = 0.17;
const IOS_FADE_SECONDS = 0;
const PLAYBACK_LEVEL = 0.8;
const SUCCESS_CHIME = [
  { frequency: 1046.5, delay: 0 },
  { frequency: 1318.51, delay: 0.07 },
  { frequency: 1567.98, delay: 0.14 },
];
const SUCCESS_LEVEL = 0.16;
const SUCCESS_DECAY_SECONDS = 0.35;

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

export function isIOSDevice(navigatorObject = globalThis.navigator) {
  if (!navigatorObject) return false;
  return /iPad|iPhone|iPod/.test(navigatorObject.userAgent ?? "")
    || (navigatorObject.platform === "MacIntel" && navigatorObject.maxTouchPoints > 1);
}

export function createNotePlayer({
  AudioClass = globalThis.Audio,
  AudioContextClass = globalThis.AudioContext ?? globalThis.webkitAudioContext,
  navigatorObject = globalThis.navigator,
  fadeSeconds = isIOSDevice(navigatorObject) ? IOS_FADE_SECONDS : DEFAULT_FADE_SECONDS,
  scheduleCleanup = globalThis.setTimeout,
  requestFrame = globalThis.requestAnimationFrame,
} = {}) {
  const supported = typeof AudioClass === "function";
  const pools = new Map();
  const activeChannels = new Set();
  const fadingChannels = new Set();
  let context = null;
  let muted = false;
  let playRequest = 0;

  function ensureContext() {
    if (!AudioContextClass) return null;
    if (!context) context = new AudioContextClass();
    return context;
  }

  function createChannel(url) {
    const element = new AudioClass(url);
    const channel = {
      element,
      gainNode: null,
      state: "idle",
      fadeGeneration: 0,
    };
    element.preload = "auto";
    element.addEventListener("ended", () => finishChannel(channel));

    const audioContext = ensureContext();
    if (audioContext) {
      try {
        const source = audioContext.createMediaElementSource(element);
        channel.gainNode = audioContext.createGain();
        channel.gainNode.gain.value = PLAYBACK_LEVEL;
        source.connect(channel.gainNode);
        channel.gainNode.connect(audioContext.destination);
        element.volume = 1;
      } catch (error) {
        channel.gainNode = null;
        element.volume = PLAYBACK_LEVEL;
        console.warn("Web Audio gain routing is unavailable; using direct media volume.", error);
      }
    } else {
      element.volume = PLAYBACK_LEVEL;
    }

    return channel;
  }

  function getChannel(url) {
    const pool = pools.get(url) ?? [];
    let channel = pool.find((candidate) => candidate.state === "idle");

    if (!channel && pool.length < MAX_VOICES_PER_SAMPLE) {
      channel = createChannel(url);
      pool.push(channel);
      pools.set(url, pool);
    } else if (!channel) {
      channel = pool.shift();
      finishChannel(channel);
      pool.push(channel);
    }

    return channel;
  }

  function resetChannelLevel(channel) {
    channel.fadeGeneration += 1;
    if (channel.gainNode && context) {
      const gain = channel.gainNode.gain;
      gain.cancelScheduledValues(context.currentTime);
      gain.setValueAtTime(PLAYBACK_LEVEL, context.currentTime);
    }
    channel.element.volume = channel.gainNode ? 1 : PLAYBACK_LEVEL;
  }

  function finishChannel(channel) {
    channel.fadeGeneration += 1;
    activeChannels.delete(channel);
    fadingChannels.delete(channel);
    channel.element.pause();
    channel.element.currentTime = 0;
    channel.state = "idle";
    resetChannelLevel(channel);
  }

  function fadeChannel(channel, duration = fadeSeconds) {
    if (channel.state !== "active") return;
    activeChannels.delete(channel);
    fadingChannels.add(channel);
    channel.state = "fading";
    channel.fadeGeneration += 1;
    const generation = channel.fadeGeneration;

    if (duration <= 0) {
      finishChannel(channel);
      return;
    }

    if (channel.gainNode && context) {
      const now = context.currentTime;
      const gain = channel.gainNode.gain;
      gain.cancelScheduledValues(now);
      gain.setValueAtTime(Math.max(gain.value, 0.0001), now);
      gain.exponentialRampToValueAtTime(0.0001, now + duration);
      scheduleCleanup(() => {
        if (channel.fadeGeneration === generation) finishChannel(channel);
      }, duration * 1000 + 25);
      return;
    }

    const initialVolume = channel.element.volume;
    const startedAt = requestFrame && globalThis.performance ? globalThis.performance.now() : Date.now();
    const animate = (timestamp) => {
      if (channel.fadeGeneration !== generation) return;
      const elapsed = (timestamp - startedAt) / 1000;
      const remaining = Math.max(0, 1 - elapsed / duration);
      channel.element.volume = initialVolume * remaining * remaining;
      if (remaining > 0) {
        if (requestFrame) requestFrame(animate);
        else scheduleCleanup(() => animate(Date.now()), 16);
      } else {
        finishChannel(channel);
      }
    };
    if (requestFrame) requestFrame(animate);
    else scheduleCleanup(() => animate(Date.now()), 16);
  }

  function fadeActiveChannels(duration = fadeSeconds) {
    for (const channel of [...activeChannels]) fadeChannel(channel, duration);
  }

  async function playMidi(midi, libraryId) {
    if (!supported || muted || !Number.isInteger(midi)) return;

    const request = ++playRequest;
    const audioContext = ensureContext();
    fadeActiveChannels();

    if (audioContext?.state === "suspended") {
      try {
        const resume = audioContext.resume();
        resume?.catch((error) => console.error("Unable to resume note audio.", error));
      } catch (error) {
        console.error("Unable to resume note audio.", error);
      }
    }
    if (request !== playRequest || muted) return;

    const sample = sampleForMidi(midi, libraryId);
    const channel = getChannel(sample.url);
    resetChannelLevel(channel);
    channel.element.pause();
    channel.element.currentTime = 0;
    channel.element.playbackRate = sample.playbackRate;
    channel.state = "active";
    activeChannels.add(channel);

    try {
      await channel.element.play();
    } catch (error) {
      finishChannel(channel);
      console.error(`Unable to play instrument sample ${sample.url}.`, error);
    }
  }

  // Call from a user gesture so a later, non-gesture playMidi (e.g. from a timer) is allowed by
  // stricter autoplay policies such as WebKit's: resumes the audio context and unlocks the sample element.
  function prime(midi, libraryId) {
    if (!supported || !Number.isInteger(midi)) return;
    const audioContext = ensureContext();
    if (audioContext?.state === "suspended") {
      try {
        audioContext.resume()?.catch(() => {});
      } catch {
        // Ignore resume failures; playMidi retries.
      }
    }

    const channel = getChannel(sampleForMidi(midi, libraryId).url);
    if (channel.state !== "idle" || channel.primed) return;
    const { element } = channel;
    element.muted = true;
    try {
      element.play()?.catch(() => {});
    } catch {
      // Ignore; priming is best-effort.
    }
    element.pause();
    element.currentTime = 0;
    element.muted = false;
    channel.primed = true;
  }

  // Synthesized so it needs no sample download; call from the answer's click so iOS allows it.
  function playSuccess() {
    if (muted) return;
    const audioContext = ensureContext();
    if (!audioContext?.createOscillator) return;
    if (audioContext.state === "suspended") {
      try {
        audioContext.resume()?.catch(() => {});
      } catch {
        // Ignore; the chime is best-effort feedback.
      }
    }

    const start = audioContext.currentTime + 0.01;
    for (const { frequency, delay } of SUCCESS_CHIME) {
      const oscillator = audioContext.createOscillator();
      const envelope = audioContext.createGain();
      const noteStart = start + delay;
      const noteEnd = noteStart + SUCCESS_DECAY_SECONDS;
      oscillator.type = "triangle";
      oscillator.frequency.setValueAtTime(frequency, noteStart);
      envelope.gain.setValueAtTime(0.0001, noteStart);
      envelope.gain.exponentialRampToValueAtTime(SUCCESS_LEVEL, noteStart + 0.012);
      envelope.gain.exponentialRampToValueAtTime(0.0001, noteEnd);
      oscillator.connect(envelope);
      envelope.connect(audioContext.destination);
      oscillator.start(noteStart);
      oscillator.stop(noteEnd + 0.02);
    }
  }

  function stop(duration = fadeSeconds) {
    playRequest += 1;
    fadeActiveChannels(duration);
  }

  function toggleMuted() {
    muted = !muted;
    if (muted) stop(Math.min(fadeSeconds, 0.08));
    return muted;
  }

  return {
    supported,
    playMidi,
    prime,
    playSuccess,
    stop,
    toggleMuted,
  };
}
