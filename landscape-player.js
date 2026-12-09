import { artworkUrl, landscapeUrl, landscapes } from "./landscapes.js";
import { createMotion } from "./landscape-motion.js";
import { bindCopy } from "./copy.js";
import { bindGifExport, encodeGif } from "./gif-export.js";

export const LOOP_MS = 10000;
const GLYPHS = " .,:;-=+*#%@";

function makeCanvas(width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

export async function createLandscapeRenderer(canvas, scene, { width = 960, columns = 120 } = {}) {
  const height = Math.round(width * 9 / 16);
  const rows = Math.round(columns * 9 / 16 * .6);
  const artWidth = Math.min(640, width);
  const art = makeCanvas(artWidth, Math.round(artWidth * 9 / 16));
  const artCtx = art.getContext("2d");
  const sample = makeCanvas(columns, rows);
  const sampleCtx = sample.getContext("2d", { willReadFrequently: true });
  const output = canvas.getContext("2d");
  const backdrop = new Image();
  const motion = createMotion(scene.id);
  canvas.width = width;
  canvas.height = height;
  backdrop.src = artworkUrl(scene);
  await backdrop.decode();

  const cellWidth = width / columns;
  const cellHeight = height / rows;

  function drawText(asText) {
    sampleCtx.drawImage(art, 0, 0, columns, rows);
    const data = sampleCtx.getImageData(0, 0, columns, rows).data;
    if (!asText) {
      output.fillStyle = "#080b12";
      output.fillRect(0, 0, width, height);
      output.imageSmoothingEnabled = false;
      output.globalAlpha = .20;
      output.drawImage(sample, 0, 0, width, height);
      output.globalAlpha = 1;
      output.font = Math.round(cellHeight) + "px monospace";
      output.textAlign = "center";
      output.textBaseline = "middle";
    }

    const lines = asText ? [] : null;
    for (let row = 0; row < rows; row++) {
      let line = "";
      for (let column = 0; column < columns; column++) {
        const index = (row * columns + column) * 4;
        const red = data[index];
        const green = data[index + 1];
        const blue = data[index + 2];
        const luminance = .2126 * red + .7152 * green + .0722 * blue;
        const density = Math.min(1, (luminance / 245) ** .73);
        const glyph = GLYPHS[Math.round(density * (GLYPHS.length - 1))];
        if (asText) {
          line += glyph;
          continue;
        }
        if (glyph === " ") continue;
        output.fillStyle = "rgb(" + (red + 32) + "," + (green + 32) + "," + (blue + 32) + ")";
        output.fillText(glyph, (column + .5) * cellWidth, (row + .5) * cellHeight);
      }
      if (asText) lines.push(line);
    }
    if (asText) return lines.join("\n");
  }

  return function render(elapsed, mode = "text") {
    const phase = (elapsed % LOOP_MS) / LOOP_MS;
    const pan = Math.sin(phase * Math.PI * 2);
    const scale = 1.045 + .014 * pan;
    const scaledWidth = art.width * scale;
    const scaledHeight = art.height * scale;
    artCtx.drawImage(backdrop, (art.width - scaledWidth) / 2 + pan * art.width * .0094, (art.height - scaledHeight) / 2, scaledWidth, scaledHeight);
    motion(artCtx, phase);
    if (mode === "text" || mode === "snapshot") return drawText(mode === "snapshot");
    else {
      output.imageSmoothingEnabled = true;
      output.drawImage(art, 0, 0, width, height);
    }
  };
}

async function mountLandscape(container, scene) {
  const canvas = container.querySelector("canvas");
  const poster = container.querySelector(".landscape-poster");
  const play = container.querySelector("[data-landscape-play]");
  const modes = [...container.querySelectorAll("[data-landscape-mode]")];
  const status = container.querySelector("[data-landscape-status]");
  poster.src = artworkUrl(scene);

  let render;
  try {
    render = await createLandscapeRenderer(canvas, scene);
  } catch {
    status.textContent = "This scene could not load.";
    status.hidden = false;
    return;
  }

  let mode = "text";
  let playing = false;
  let elapsed = 0;
  let lastFrame;
  let scheduled;

  function tick(now) {
    if (!playing) return;
    if (lastFrame === undefined || now - lastFrame >= 32) {
      elapsed = (elapsed + (lastFrame === undefined ? 0 : Math.min(now - lastFrame, 95))) % LOOP_MS;
      render(elapsed, mode);
      lastFrame = now;
    }
    scheduled = requestAnimationFrame(tick);
  }

  function setPlaying(value) {
    playing = value;
    play.dataset.playing = value;
    play.setAttribute("aria-label", (value ? "Pause " : "Play ") + scene.name);
    if (value) {
      lastFrame = undefined;
      scheduled = requestAnimationFrame(tick);
    } else {
      cancelAnimationFrame(scheduled);
    }
  }

  for (const button of modes) {
    button.disabled = false;
    button.addEventListener("click", () => {
      mode = button.dataset.landscapeMode;
      for (const control of modes) control.setAttribute("aria-pressed", control === button);
      render(elapsed, mode);
    });
  }
  play.disabled = false;
  play.addEventListener("click", () => setPlaying(!playing));
  render(elapsed, mode);
  bindCopy(container.querySelector("[data-copy-frame]"), () => render(elapsed, "snapshot"));
  const setGifReady = bindGifExport(container.querySelector("[data-export-gif]"), async reportProgress => {
    const exportMode = mode;
    const frame = document.createElement("canvas");
    const renderFrame = await createLandscapeRenderer(frame, scene, { width: 640 });
    const blob = await encodeGif(LOOP_MS, time => {
      renderFrame(time, exportMode);
      return frame;
    }, reportProgress);
    return { blob, name: scene.id + ".gif" };
  });
  setGifReady(true);
  canvas.hidden = false;
  poster.hidden = true;
  setPlaying(!matchMedia("(prefers-reduced-motion: reduce)").matches);
}

const scenePage = document.querySelector("[data-landscape-page]");
if (scenePage) {
  const requested = new URLSearchParams(location.search).get("scene");
  const index = requested ? landscapes.findIndex(scene => scene.id === requested) : 0;
  const scene = landscapes[index];
  if (scene) {
    document.title = scene.name + " — GlyphStage";
    scenePage.querySelector("h1").textContent = scene.name;
    scenePage.querySelector("[data-landscape-description]").textContent = scene.description;
    scenePage.querySelector("[data-landscape-name]").textContent = scene.name;
    const canvas = scenePage.querySelector("canvas");
    canvas.setAttribute("aria-label", "Animated " + scene.name + " landscape");
    const previous = landscapes[(index + landscapes.length - 1) % landscapes.length];
    const next = landscapes[(index + 1) % landscapes.length];
    const pagination = scenePage.querySelector(".scene-pagination");
    pagination.querySelector("[data-landscape-prev]").href = landscapeUrl(previous);
    pagination.querySelector("[data-landscape-next]").href = landscapeUrl(next);
    pagination.hidden = false;
    mountLandscape(scenePage, scene);
  } else {
    scenePage.querySelector("h1").textContent = "Scene unavailable";
    scenePage.querySelector("[data-landscape-description]").textContent = "Choose a scene from the landscape gallery.";
    scenePage.querySelector("figure").hidden = true;
    scenePage.querySelector(".copy-actions").hidden = true;
  }
}
