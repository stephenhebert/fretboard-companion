import test from "node:test";
import assert from "node:assert/strict";

import { createNotePlayer, isIOSDevice } from "../js/audio.js";

class FakeAudio {
  static instances = [];

  constructor(url) {
    this.url = url;
    this.paused = true;
    this.ended = false;
    this.currentTime = 0;
    this.volume = 1;
    FakeAudio.instances.push(this);
  }

  addEventListener() {}

  pause() {
    this.paused = true;
  }

  async play() {
    this.paused = false;
  }
}

class FakeAudioParam {
  constructor() {
    this.value = 0;
    this.events = [];
  }

  cancelScheduledValues(time) {
    this.events.push(["cancel", time]);
  }

  setValueAtTime(value, time) {
    this.value = value;
    this.events.push(["set", value, time]);
  }

  exponentialRampToValueAtTime(value, time) {
    this.value = value;
    this.events.push(["ramp", value, time]);
  }
}

class FakeAudioContext {
  static instances = [];

  constructor() {
    this.currentTime = 4;
    this.state = "running";
    this.destination = {};
    this.gains = [];
    FakeAudioContext.instances.push(this);
  }

  createMediaElementSource() {
    return { connect() {} };
  }

  createGain() {
    const node = { gain: new FakeAudioParam(), connect() {} };
    this.gains.push(node);
    return node;
  }

  createOscillator() {
    const oscillator = {
      frequency: new FakeAudioParam(),
      connect() {},
      start(time) {
        this.startedAt = time;
      },
      stop(time) {
        this.stoppedAt = time;
      },
    };
    (this.oscillators ??= []).push(oscillator);
    return oscillator;
  }
}

test("a new channel starts while the previous channel fades", async () => {
  const cleanups = [];
  const player = createNotePlayer({
    AudioClass: FakeAudio,
    AudioContextClass: FakeAudioContext,
    fadeSeconds: 0.17,
    scheduleCleanup: (callback) => cleanups.push(callback),
  });

  await player.playMidi(60, "ukulele");
  const first = FakeAudio.instances[0];
  await player.playMidi(62, "ukulele");
  const second = FakeAudio.instances[1];
  const firstGain = FakeAudioContext.instances[0].gains[0].gain;

  assert.equal(first.paused, false, "outgoing note should remain alive during its fade");
  assert.equal(second.paused, false, "incoming note should start immediately");
  assert.ok(firstGain.events.some(([type, value]) => type === "ramp" && value === 0.0001));

  cleanups.shift()();
  assert.equal(first.paused, true);
  assert.equal(first.currentTime, 0);

  player.stop();
  assert.equal(second.paused, false, "deselection should also fade instead of stopping immediately");
  cleanups.shift()();
  assert.equal(second.paused, true);
});

test("iPhone synchronously stops notes on replacement, deselection, and mute", async () => {
  const cleanups = [];
  const player = createNotePlayer({
    AudioClass: FakeAudio,
    AudioContextClass: FakeAudioContext,
    navigatorObject: { userAgent: "iPhone", platform: "iPhone", maxTouchPoints: 1 },
    scheduleCleanup: (callback, delay) => cleanups.push({ callback, delay }),
  });

  await player.playMidi(60, "ukulele");
  const first = FakeAudio.instances.at(-1);
  await player.playMidi(62, "ukulele");
  const [firstGain, secondGain] = FakeAudioContext.instances.at(-1).gains.map((node) => node.gain);
  const incomingLevel = secondGain.events.find(([type, value]) => type === "set" && value === 0.8);

  assert.equal(first.paused, true);
  assert.equal(first.currentTime, 0);
  assert.equal(firstGain.events.some(([type]) => type === "ramp"), false);
  assert.deepEqual(incomingLevel, ["set", 0.8, 4]);
  assert.equal(cleanups.length, 0);

  player.stop();
  assert.equal(FakeAudio.instances.at(-1).paused, true);
  assert.equal(cleanups.length, 0);

  await player.playMidi(64, "ukulele");
  const third = FakeAudio.instances.at(-1);
  player.toggleMuted();
  assert.equal(third.paused, true);
  assert.equal(cleanups.length, 0);
});

test("iOS detection includes iPhones and touch-based iPads", () => {
  assert.equal(isIOSDevice({ userAgent: "iPhone", platform: "iPhone", maxTouchPoints: 1 }), true);
  assert.equal(isIOSDevice({ userAgent: "Safari", platform: "MacIntel", maxTouchPoints: 5 }), true);
  assert.equal(isIOSDevice({ userAgent: "Chrome", platform: "Linux x86_64", maxTouchPoints: 0 }), false);
});

test("prime unlocks a sample element silently and reuses it for playback", async () => {
  FakeAudio.instances.length = 0;
  const played = [];
  class TrackingAudio extends FakeAudio {
    async play() {
      played.push(this.muted);
      return super.play();
    }
  }
  const player = createNotePlayer({ AudioClass: TrackingAudio, AudioContextClass: FakeAudioContext });
  player.prime(69, "mandolin");
  assert.equal(FakeAudio.instances.length, 1);
  const [element] = FakeAudio.instances;
  assert.deepEqual(played, [true]);
  assert.equal(element.paused, true);
  assert.equal(element.muted, false);

  player.prime(69, "mandolin");
  assert.equal(played.length, 1);

  await player.playMidi(69, "mandolin");
  assert.equal(FakeAudio.instances.length, 1);
  assert.equal(element.paused, false);
});

test("success chime plays a rising arpeggio unless muted", () => {
  const player = createNotePlayer({ AudioClass: FakeAudio, AudioContextClass: FakeAudioContext });
  player.playSuccess();
  const context = FakeAudioContext.instances.at(-1);
  const frequencies = context.oscillators.map((oscillator) => oscillator.frequency.value);
  assert.equal(frequencies.length, 3);
  assert.ok(frequencies[0] < frequencies[1] && frequencies[1] < frequencies[2]);
  assert.ok(context.oscillators.every((oscillator) => oscillator.stoppedAt > oscillator.startedAt));

  player.toggleMuted();
  player.playSuccess();
  assert.equal(context.oscillators.length, 3);
});
