import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const serviceWorkerSource = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
const sampleUrl = "https://example.test/samples/ukulele/C4.mp3";

function createWorker({ cachedResponse = null, networkResponse = null } = {}) {
  const listeners = {};
  const calls = { cacheOpen: 0, fetch: 0 };
  const context = {
    URL,
    Headers,
    Response,
    console,
    self: {
      location: "https://example.test/",
      addEventListener(type, listener) {
        listeners[type] = listener;
      },
      skipWaiting() {},
    },
    caches: {
      async match() {
        return cachedResponse?.clone() ?? null;
      },
      async open() {
        calls.cacheOpen += 1;
        return { addAll() {}, put() {} };
      },
    },
    async fetch() {
      calls.fetch += 1;
      return networkResponse?.clone() ?? new Response(null, { status: 404 });
    },
  };
  vm.runInNewContext(serviceWorkerSource, context);
  return { listeners, calls };
}

async function dispatchRangeRequest(worker, range) {
  let responsePromise;
  worker.listeners.fetch({
    request: {
      method: "GET",
      url: sampleUrl,
      headers: new Headers({ range }),
    },
    respondWith(value) {
      responsePromise = Promise.resolve(value);
    },
  });
  return responsePromise;
}

test("uncached sample ranges stream from the network without caching a partial response", async () => {
  const networkResponse = new Response(Uint8Array.from([2, 3, 4, 5]), {
    status: 206,
    headers: { "content-range": "bytes 2-5/8" },
  });
  const worker = createWorker({ networkResponse });

  const response = await dispatchRangeRequest(worker, "bytes=2-5");

  assert.equal(response.status, 206);
  assert.deepEqual([...new Uint8Array(await response.arrayBuffer())], [2, 3, 4, 5]);
  assert.equal(worker.calls.fetch, 1);
  assert.equal(worker.calls.cacheOpen, 0);
});

test("offline sample ranges are sliced from the complete cached response", async () => {
  const cachedResponse = new Response(Uint8Array.from([0, 1, 2, 3, 4, 5, 6, 7]), {
    status: 200,
    headers: { "content-type": "audio/mpeg" },
  });
  const worker = createWorker({ cachedResponse });

  const response = await dispatchRangeRequest(worker, "bytes=2-5");

  assert.equal(response.status, 206);
  assert.equal(response.headers.get("content-range"), "bytes 2-5/8");
  assert.equal(response.headers.get("content-length"), "4");
  assert.equal(response.headers.get("accept-ranges"), "bytes");
  assert.deepEqual([...new Uint8Array(await response.arrayBuffer())], [2, 3, 4, 5]);
  assert.equal(worker.calls.fetch, 0);
});
