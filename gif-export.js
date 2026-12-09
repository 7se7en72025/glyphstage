import { createGlyphRenderer } from "./src/index.js";

const FRAME_MS = 100;
const MAX_SIDE = 640;
const MAX_VIDEO_MS = 10000;

export async function encodeGif(duration, frameAt, reportProgress) {
  const { GIFEncoder, applyPalette, quantize } = await import("./vendor/gifenc/gifenc.js");
  const gif = GIFEncoder();
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { willReadFrequently: true });

  for (let elapsed = 0; elapsed < duration; elapsed += FRAME_MS) {
    const frame = await frameAt(elapsed);
    if (elapsed === 0) {
      const scale = Math.min(1, MAX_SIDE / Math.max(frame.width, frame.height));
      canvas.width = Math.max(1, Math.round(frame.width * scale));
      canvas.height = Math.max(1, Math.round(frame.height * scale));
    }
    const { width, height } = canvas;
    context.drawImage(frame, 0, 0, width, height);
    const { data } = context.getImageData(0, 0, width, height);
    const palette = quantize(data, 256, { format: "rgb444" });
    gif.writeFrame(applyPalette(data, palette, "rgb444"), width, height, {
      palette,
      delay: Math.max(20, Math.min(FRAME_MS, duration - elapsed)),
      repeat: 0,
    });
    const completed = elapsed + FRAME_MS;
    if (completed % 1000 === 0 && completed < duration) reportProgress(Math.floor(completed * 100 / duration));

    // Let the browser update the interface between frames.
    await new Promise(resolve => setTimeout(resolve, 0));
  }
  gif.finish();
  return new Blob([gif.bytesView()], { type: "image/gif" });
}

function waitForMedia(video, event, start) {
  return new Promise((resolve, reject) => {
    const handlers = new AbortController();
    const options = { once: true, signal: handlers.signal };
    const fail = () => {
      clearTimeout(timeout);
      handlers.abort();
      reject(new Error("A video frame could not be read."));
    };
    const timeout = setTimeout(fail, 15000);
    video.addEventListener("error", fail, options);
    video.addEventListener(event, () => {
      clearTimeout(timeout);
      handlers.abort();
      resolve();
    }, options);
    start();
  });
}

export async function encodeVideoGif(source, options, reportProgress) {
  let clip = source;
  if (!(source instanceof Blob)) {
    const response = await fetch(source);
    if (!response.ok) throw new Error("The video could not load.");
    clip = await response.blob();
  }

  const url = URL.createObjectURL(clip);
  const video = document.createElement("video");
  const frame = document.createElement("canvas");
  video.preload = "auto";
  video.muted = true;
  video.playsInline = true;

  try {
    await waitForMedia(video, "loadeddata", () => { video.src = url; });
    const duration = Math.min(MAX_VIDEO_MS, video.duration * 1000);
    if (!Number.isFinite(video.duration) || duration <= 0) throw new Error("The video must have a duration.");
    const render = createGlyphRenderer(video, frame, options);
    return await encodeGif(duration, async elapsed => {
      const time = elapsed / 1000;
      if (video.currentTime !== time) {
        await waitForMedia(video, "seeked", () => { video.currentTime = time; });
      }
      if (!render()) throw new Error("A video frame could not be rendered.");
      return frame;
    }, reportProgress);
  } finally {
    video.removeAttribute("src");
    video.load();
    URL.revokeObjectURL(url);
  }
}

export function bindGifExport(button, makeGif) {
  const status = button.closest(".copy-actions").querySelector(".copy-status");
  const download = document.createElement("a");
  download.className = "copy-button";
  download.textContent = "Save GIF";
  download.hidden = true;
  button.after(download);
  let ready = false;
  let exporting = false;

  button.addEventListener("click", async () => {
    if (!ready || exporting) return;
    exporting = true;
    button.disabled = true;
    status.textContent = "Exporting GIF…";
    try {
      const { blob, name } = await makeGif(percent => {
        status.textContent = `Exporting GIF… ${percent}%`;
      });
      if (download.href) URL.revokeObjectURL(download.href);
      download.href = URL.createObjectURL(blob);
      download.download = name;
      download.hidden = false;
      download.click();
      status.textContent = "GIF ready.";
    } catch {
      status.textContent = "GIF export failed. Try again.";
    } finally {
      exporting = false;
      button.disabled = !ready;
    }
  });

  return function setGifReady(value) {
    ready = value;
    button.disabled = !ready || exporting;
  };
}
