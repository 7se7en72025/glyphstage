import { createGlyphRenderer } from "./src/index.js";
import { bindCopy } from "./copy.js";
import { bindGifExport, encodeVideoGif } from "./gif-export.js";

const video = document.querySelector("#featured-video");
const canvas = document.querySelector("#featured-frame");
const play = document.querySelector("#feature-play");
const featureError = document.querySelector("#feature-error");
const copyFrame = document.querySelector("[data-copy-frame]");
const renderOptions = { columns: 120 };
const renderFrame = createGlyphRenderer(video, canvas, renderOptions);
const setGifReady = bindGifExport(document.querySelector("[data-export-gif]"), async reportProgress => ({
  blob: await encodeVideoGif(video.currentSrc, renderOptions, reportProgress),
  name: "saturn-loop.gif",
}));

function updatePlayback() {
  play.dataset.playing = !video.paused;
  play.setAttribute("aria-label", video.paused ? "Play Saturn loop" : "Pause Saturn loop");
}

function drawNextFrame() {
  renderFrame();
  video.requestVideoFrameCallback(drawNextFrame);
}

function preparePreview() {
  if (!renderFrame()) return;
  play.disabled = false;
  bindCopy(copyFrame, () => renderFrame({ asText: true }));
  setGifReady(true);
  video.requestVideoFrameCallback(drawNextFrame);
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) video.play().catch(updatePlayback);
}

function showPreviewError() {
  featureError.hidden = false;
  play.disabled = true;
  copyFrame.disabled = true;
  setGifReady(false);
}

video.addEventListener("play", updatePlayback);
video.addEventListener("pause", updatePlayback);
video.addEventListener("error", showPreviewError);
play.addEventListener("click", () => {
  if (video.paused) video.play().catch(showPreviewError);
  else video.pause();
});
if (video.error) showPreviewError();
else if (video.readyState >= 2) preparePreview();
else video.addEventListener("loadeddata", preparePreview, { once: true });
