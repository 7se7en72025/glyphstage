import { createGlyphRenderer } from "../src/index.js";
import { bindCopy } from "../copy.js";
import { bindGifExport, encodeVideoGif } from "../gif-export.js";

const video = document.querySelector("#video");
const canvas = document.querySelector("#output");
const viewport = document.querySelector("#viewport");
const message = document.querySelector("#preview-message");
const file = document.querySelector("#file");
const upload = document.querySelector("#upload");
const sample = document.querySelector("#sample");
const sourceName = document.querySelector("#source-name");
const sourceMeta = document.querySelector("#source-meta");
const play = document.querySelector("#play");
const copyFrame = document.querySelector("[data-copy-frame]");
const timeline = document.querySelector("#timeline");
const time = document.querySelector("#time");
const duration = document.querySelector("#duration");
const density = document.querySelector("#density");
const densityValue = document.querySelector("#density-value");
const viewButtons = document.querySelectorAll("[data-view][aria-pressed]");
const presets = document.querySelectorAll("[name=preset]");
const sampleUrl = new URL("./assets/saturn.webm", import.meta.url);

let objectUrl;
let selectedVideo;
let sampleSource;
let loadVersion = 0;
let frameId;
let renderFrame;

const setGifReady = bindGifExport(document.querySelector("[data-export-gif]"), async reportProgress => {
  const source = selectedVideo ?? video.currentSrc;
  const name = selectedVideo ? selectedVideo.name.replace(/\.[^.]+$/, "") : "saturn-loop";
  return { blob: await encodeVideoGif(source, rendererOptions(), reportProgress), name: name + "-glyphstage.gif" };
});

function setView(view) {
  viewport.dataset.view = view;
  for (const button of viewButtons) {
    button.setAttribute("aria-pressed", button.dataset.view === view);
  }
  if (view === "render") draw();
}

function rendererOptions() {
  const preset = document.querySelector("[name=preset]:checked").value;
  return { columns: Number(density.value), preset };
}

function updateRenderer() {
  densityValue.value = density.value;
  renderFrame = createGlyphRenderer(video, canvas, rendererOptions());
  draw();
}

function draw() {
  if (viewport.dataset.view === "render") renderFrame?.();
}

function onFrame() {
  draw();
  frameId = video.requestVideoFrameCallback(onFrame);
}

function playbackButton() {
  play.dataset.playing = !video.paused;
  play.setAttribute("aria-label", video.paused ? "Play video" : "Pause video");
}

function timecode(seconds) {
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

function showMessage(text) {
  message.textContent = text;
  message.hidden = !text;
}

async function loadVideo(selected) {
  const version = ++loadVersion;
  selectedVideo = selected;
  setGifReady(false);
  if (frameId !== undefined) {
    video.cancelVideoFrameCallback(frameId);
    frameId = undefined;
  }
  video.removeAttribute("src");
  video.load();
  if (objectUrl) URL.revokeObjectURL(objectUrl);
  objectUrl = selected ? URL.createObjectURL(selected) : undefined;
  sourceName.textContent = selected?.name ?? "Saturn loop";
  sourceMeta.textContent = selected ? "Local file" : "Built-in clip";
  sample.hidden = !selected;
  play.disabled = true;
  copyFrame.disabled = true;
  timeline.disabled = true;
  timeline.value = "0";
  time.value = duration.textContent = "0:00";
  canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
  showMessage("Loading preview…");
  if (objectUrl) {
    video.src = objectUrl;
    return;
  }

  // A blob supports seeking even when the local static server ignores range requests.
  sampleSource ??= fetch(sampleUrl).then(async response => {
    if (!response.ok) throw new Error("The sample could not load.");
    return URL.createObjectURL(await response.blob());
  });
  try {
    const url = await sampleSource;
    if (version === loadVersion) video.src = url;
  } catch {
    sampleSource = undefined;
    if (version === loadVersion) showMessage("The sample couldn’t load. Choose a video to continue.");
  }
}

video.addEventListener("loadeddata", () => {
  showMessage("");
  play.disabled = false;
  copyFrame.disabled = false;
  setGifReady(Number.isFinite(video.duration) && video.duration > 0);
  if (Number.isFinite(video.duration) && video.duration > 0) {
    timeline.max = video.duration;
    timeline.disabled = false;
    duration.textContent = timecode(video.duration);
  }
  draw();
  if (frameId === undefined) frameId = video.requestVideoFrameCallback(onFrame);
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    video.play().catch(playbackButton);
  }
});

video.addEventListener("error", () => {
  copyFrame.disabled = true;
  setGifReady(false);
  showMessage(objectUrl ? "This video couldn’t play. Try another file." : "The sample couldn’t load. Choose a video to continue.");
});

video.addEventListener("timeupdate", () => {
  if (!timeline.disabled) timeline.value = video.currentTime;
  time.value = timecode(video.currentTime);
});
video.addEventListener("seeked", draw);
video.addEventListener("play", playbackButton);
video.addEventListener("pause", playbackButton);
play.addEventListener("click", () => {
  if (video.paused) video.play().catch(() => showMessage("This video couldn’t play."));
  else video.pause();
});
timeline.addEventListener("input", () => {
  video.currentTime = Number(timeline.value);
});
upload.addEventListener("click", () => file.click());
file.addEventListener("change", () => {
  if (file.files[0]) loadVideo(file.files[0]);
  file.value = "";
});
sample.addEventListener("click", () => loadVideo());
density.addEventListener("input", updateRenderer);
for (const preset of presets) preset.addEventListener("change", updateRenderer);
for (const button of viewButtons) button.addEventListener("click", () => setView(button.dataset.view));

document.querySelector("#reset").addEventListener("click", () => {
  density.value = density.defaultValue;
  presets[0].checked = true;
  updateRenderer();
  setView("render");
});

bindCopy(copyFrame, () => renderFrame({ asText: true }));
updateRenderer();
loadVideo();
