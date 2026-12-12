import { initFretboard } from "./fretboard.js";
import { initKeyTable } from "./key-table.js";
import { initReferences } from "./references.js";
import { initLearn } from "./learn.js";
import { initOfflineAudio } from "./offline-audio.js";
import { createAppState, readStateFromUrl } from "./app-state.js";

const tabs = [...document.querySelectorAll('[role="tab"]')];
const panels = [...document.querySelectorAll('[role="tabpanel"]')];
const fullscreenButton = document.querySelector("#fullscreen-button");
const shareButton = document.querySelector("#share-button");
const shareStatus = document.querySelector("#share-status");
const installDialog = document.querySelector("#install-dialog");
const appState = createAppState(readStateFromUrl());
let shareStatusTimer;

function activateTab(tab, updateState = true) {
  for (const candidate of tabs) {
    const active = candidate === tab;
    candidate.classList.toggle("is-active", active);
    candidate.setAttribute("aria-selected", String(active));
    candidate.tabIndex = active ? 0 : -1;
  }
  for (const panel of panels) {
    panel.hidden = panel.id !== tab.getAttribute("aria-controls");
  }
  tab.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  if (updateState) appState.set({ view: tab.getAttribute("aria-controls") });
}

for (const tab of tabs) {
  tab.addEventListener("click", () => activateTab(tab));
  tab.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const currentIndex = tabs.indexOf(tab);
    let nextIndex = currentIndex;
    if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % tabs.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = tabs.length - 1;
    activateTab(tabs[nextIndex]);
    tabs[nextIndex].focus();
  });
}

function isIos() {
  return /iPad|iPhone|iPod/.test(navigator.userAgent)
    || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

function isStandalone() {
  return window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
}

function showInstallDialog() {
  if (installDialog.open) return;
  if (typeof installDialog.showModal === "function") {
    installDialog.showModal();
  } else {
    installDialog.setAttribute("open", "");
  }
}

function updateFullscreenButton() {
  const focusMode = document.body.classList.contains("is-focus-mode");
  const nativeFullscreen = Boolean(document.fullscreenElement);
  const active = focusMode || nativeFullscreen;
  fullscreenButton.setAttribute("aria-pressed", String(active));
  fullscreenButton.setAttribute("aria-label", active ? "Exit full screen" : "Enter full screen");
  fullscreenButton.setAttribute("title", active ? "Exit full screen" : "Enter full screen");
}

fullscreenButton.addEventListener("click", async () => {
  if (isIos()) {
    if (!isStandalone()) {
      showInstallDialog();
      return;
    }
    document.body.classList.toggle("is-focus-mode");
    updateFullscreenButton();
    return;
  }

  if (document.fullscreenElement) {
    await document.exitFullscreen();
    return;
  }

  if (document.documentElement.requestFullscreen) {
    try {
      await document.documentElement.requestFullscreen({ navigationUI: "hide" });
      return;
    } catch (error) {
      console.error("Unable to enter full screen.", error);
    }
  }

});

shareButton.addEventListener("click", async () => {
  appState.syncUrl();
  try {
    await copyText(location.href);
    showShareStatus("Copied to clipboard");
  } catch (error) {
    console.error("Unable to copy share link.", error);
    showShareStatus("Unable to copy link");
  }
});

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.append(textarea);
  textarea.select();
  let copied = false;
  try {
    copied = document.execCommand("copy");
  } finally {
    textarea.remove();
  }
  if (!copied) throw new Error("Clipboard API and copy fallback are unavailable.");
}

function showShareStatus(message) {
  clearTimeout(shareStatusTimer);
  shareStatus.textContent = message;
  shareStatus.classList.add("is-visible");
  shareStatusTimer = setTimeout(() => {
    shareStatus.classList.remove("is-visible");
  }, 2400);
}

document.addEventListener("fullscreenchange", updateFullscreenButton);

if (isIos() && !isStandalone()) {
  fullscreenButton.setAttribute("aria-label", "How to open full-screen on iPhone");
  fullscreenButton.setAttribute("title", "Install for full-screen on iPhone");
}

const initialTab = tabs.find((tab) => tab.getAttribute("aria-controls") === appState.get().view) ?? tabs[0];
activateTab(initialTab, false);

initFretboard(appState);
initKeyTable();
initReferences();
initLearn(appState);
appState.syncUrl();

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  navigator.serviceWorker.register("./sw.js")
    .then(() => navigator.serviceWorker.ready)
    .then((registration) => {
      initOfflineAudio({ registration, standalone: isStandalone(), showStatus: showShareStatus });
    })
    .catch((error) => {
      console.error("Service worker registration failed.", error);
      initOfflineAudio({ registration: null, standalone: isStandalone(), showStatus: showShareStatus });
    });
} else {
  initOfflineAudio({ registration: null, standalone: isStandalone(), showStatus: showShareStatus });
}
