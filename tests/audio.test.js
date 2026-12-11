import test from "node:test";
import assert from "node:assert/strict";

import { createNotePlayer } from "../js/audio.js";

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
