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
    FakeAudio.instances.push(this);
  }

  addEventListener() {}

  pause() {
    this.paused = true;
  }

  async play() {
    this.paused = false;
    this.currentTime = 1;
  }
}

test("selected-note playback can be explicitly stopped", async () => {
  const OriginalAudio = globalThis.Audio;
  globalThis.Audio = FakeAudio;
  try {
    const player = createNotePlayer();
    await player.playMidi(60, "ukulele");
    const voice = FakeAudio.instances.at(-1);
    assert.equal(voice.paused, false);
    player.stop();
    assert.equal(voice.paused, true);
    assert.equal(voice.currentTime, 0);
  } finally {
    globalThis.Audio = OriginalAudio;
    FakeAudio.instances.length = 0;
  }
});
