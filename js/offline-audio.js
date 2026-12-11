import { SAMPLE_MANIFEST } from "../samples/manifest.js";

const libraries = Object.values(SAMPLE_MANIFEST.libraries);
const totalSamples = libraries.reduce((sum, library) => sum + library.files.length, 0);
const totalBytes = libraries.reduce(
  (sum, library) => sum + library.files.reduce((librarySum, sample) => librarySum + sample.bytes, 0),
  0,
);
const promptKey = `offline-audio-prompt-${totalSamples}-${totalBytes}`;
let promptShownThisSession = false;

export function initOfflineAudio({ registration, standalone, showStatus }) {
  const button = document.querySelector("#offline-audio-button");
  const dialog = document.querySelector("#offline-audio-dialog");
  const statusText = document.querySelector("#offline-audio-status");
  const progress = document.querySelector("#offline-audio-progress");
  const sizeText = document.querySelector("#offline-audio-size");
  const actionButton = document.querySelector("#offline-audio-action");
  const removeButton = document.querySelector("#offline-audio-remove");
  let state = { name: "checking", cached: 0, total: totalSamples, hasOlderCache: false };

  progress.max = totalSamples;
  sizeText.textContent = `${formatBytes(totalBytes)} total download · stored separately from app updates`;

  if (!registration) {
    setState({ name: "error", cached: 0, total: totalSamples, error: "Offline storage is unavailable in this browser." });
    button.disabled = true;
    return;
  }

  const worker = () => registration.active ?? registration.waiting ?? registration.installing;
  const requestStatus = () => worker()?.postMessage({ type: "GET_SAMPLE_STATUS" });

  button.addEventListener("click", () => {
    showDialog(dialog);
    requestStatus();
  });

  actionButton.addEventListener("click", async () => {
    actionButton.disabled = true;
    try {
      await requestPersistentStorage(state.cached ?? 0, state.total ?? totalSamples);
      worker()?.postMessage({ type: "PRECACHE_SAMPLES" });
      setState({ ...state, name: "downloading" });
    } catch (error) {
      console.error("Unable to prepare offline sample storage.", error);
      setState({ ...state, name: "error", error: error.message });
    }
  });

  removeButton.addEventListener("click", () => {
    removeButton.disabled = true;
    worker()?.postMessage({ type: "DELETE_SAMPLE_CACHE" });
  });

  navigator.serviceWorker.addEventListener("message", (event) => {
    const message = event.data;
    if (!message?.type?.startsWith("SAMPLE_CACHE_")) return;

    if (message.type === "SAMPLE_CACHE_STATUS") {
      const name = message.cached === message.total
        ? "ready"
        : message.hasOlderCache
          ? "stale"
          : message.cached > 0
            ? "partial"
            : "idle";
      setState({ ...message, name });
      maybePrompt();
    } else if (message.type === "SAMPLE_CACHE_PROGRESS") {
      setState({ ...message, name: "downloading" });
    } else if (message.type === "SAMPLE_CACHE_COMPLETE") {
      setState({ ...message, name: "ready" });
      showStatus("Sounds are ready offline");
    } else if (message.type === "SAMPLE_CACHE_ERROR") {
      setState({ ...state, name: "error", error: message.error });
    }
  });

  navigator.serviceWorker.addEventListener("controllerchange", requestStatus);
  requestStatus();
  setTimeout(requestStatus, 1200);

  function maybePrompt() {
    if (!standalone || state.name === "ready" || promptShownThisSession || wasPromptShown()) return;
    promptShownThisSession = true;
    rememberPrompt();
    showDialog(dialog);
  }

  function setState(nextState) {
    state = nextState;
    const cached = Math.max(0, Math.min(state.total ?? totalSamples, state.cached ?? 0));
    const total = state.total ?? totalSamples;
    button.dataset.offlineState = state.name;
    button.disabled = state.name === "checking" || state.name === "downloading";
    progress.max = total;
    progress.value = cached;
    actionButton.disabled = state.name === "checking" || state.name === "downloading";
    removeButton.disabled = state.name === "downloading";
    removeButton.hidden = cached === 0 && !state.hasOlderCache;

    const presentation = {
      checking: ["Checking offline sounds", "Checking offline sounds…", "Checking…"],
      idle: ["Download sounds for offline use", "Sounds have not been downloaded.", "Download sounds"],
      partial: ["Resume offline sound download", `${cached} of ${total} sounds are available offline.`, "Resume download"],
      stale: ["Refresh offline sounds", "A newer sound library is available.", "Refresh sounds"],
      downloading: ["Downloading sounds for offline use", `Downloading sounds — ${cached} of ${total}`, "Downloading…"],
      ready: ["Offline sounds are ready", `All ${total} sounds are available offline.`, "Refresh sounds"],
      error: ["Retry offline sound download", state.error || "The sound download could not be completed.", "Retry download"],
    }[state.name];

    button.setAttribute("aria-label", presentation[0]);
    button.title = presentation[0];
    statusText.textContent = presentation[1];
    actionButton.textContent = presentation[2];
  }
}

async function requestPersistentStorage(cached, total) {
  if (!navigator.storage) return;
  if (navigator.storage.estimate) {
    try {
      const estimate = await navigator.storage.estimate();
      const available = (estimate.quota ?? 0) - (estimate.usage ?? 0);
      const remainingBytes = total ? totalBytes * (1 - cached / total) : totalBytes;
      if (estimate.quota && available < remainingBytes) {
        throw new Error(`Not enough storage is available. ${formatBytes(remainingBytes)} is required.`);
      }
    } catch (error) {
      if (error.message.startsWith("Not enough storage")) throw error;
      console.warn("Unable to estimate offline storage.", error);
    }
  }
  if (navigator.storage.persist) {
    try {
      await navigator.storage.persist();
    } catch (error) {
      console.warn("Persistent storage could not be requested.", error);
    }
  }
}

function showDialog(dialog) {
  if (dialog.open) return;
  if (typeof dialog.showModal === "function") dialog.showModal();
  else dialog.setAttribute("open", "");
}

function formatBytes(bytes) {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function wasPromptShown() {
  try {
    return localStorage.getItem(promptKey) === "shown";
  } catch (error) {
    console.warn("Unable to read the offline prompt preference.", error);
    return false;
  }
}

function rememberPrompt() {
  try {
    localStorage.setItem(promptKey, "shown");
  } catch (error) {
    console.warn("Unable to save the offline prompt preference.", error);
  }
}
