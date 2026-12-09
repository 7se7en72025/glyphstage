import { landscapes } from "./landscapes.js";
import { createLandscapeRenderer, LOOP_MS } from "./landscape-player.js";

const previewToggle = document.querySelector("[data-preview-toggle]");
const landscapeById = new Map(landscapes.map(scene => [scene.id, scene]));
const previews = new Map();
for (const card of document.querySelectorAll("[data-landscape]")) {
  const scene = landscapeById.get(card.dataset.landscape);
  if (!scene) continue;
  card.dataset.scene += " " + scene.tags;
  const canvas = card.querySelector("canvas");
  if (canvas) {
    const poster = card.querySelector("img");
    previews.set(card, { scene, poster, canvas, offset: previews.size * 1300 });
  }
}

const search = document.querySelector("#scene-search");
const scenes = document.querySelectorAll("[data-scene]");
const count = document.querySelector("#scene-count");
const empty = document.querySelector("#no-scenes");

function filterScenes() {
  const query = search.value.trim().toLowerCase();
  let matches = 0;
  for (const scene of scenes) {
    const visible = scene.dataset.scene.includes(query);
    scene.hidden = !visible;
    if (visible) matches++;
  }

  count.textContent = `${matches} ${matches === 1 ? "scene" : "scenes"}`;
  empty.hidden = matches !== 0;
}

if (previewToggle) {
  const visible = new Set();
  let playing = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  let frame;
  let lastPaint;
  let elapsed = 0;

  function updatePlayback() {
    if (!playing || visible.size === 0) {
      cancelAnimationFrame(frame);
      frame = undefined;
      lastPaint = undefined;
    } else if (frame === undefined) {
      frame = requestAnimationFrame(paint);
    }
  }

  function paint(now) {
    frame = undefined;
    const delta = lastPaint === undefined ? 0 : now - lastPaint;
    if (lastPaint === undefined || delta >= 80) {
      lastPaint = now;
      elapsed = (elapsed + Math.min(delta, 160)) % LOOP_MS;
      for (const preview of visible) {
        if (preview.render) {
          preview.render(elapsed + preview.offset);
          preview.canvas.hidden = false;
          preview.poster.hidden = true;
        } else if (!preview.loading) {
          preview.loading = true;
          createLandscapeRenderer(preview.canvas, preview.scene, { width: 480, columns: 72 })
            .then(render => { preview.render = render; })
            .catch(() => {
              preview.failed = true;
              visible.delete(preview);
            });
        }
      }
    }
    updatePlayback();
  }

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const preview = previews.get(entry.target);
      if (entry.isIntersecting && !preview.failed) visible.add(preview);
      else visible.delete(preview);
    }
    updatePlayback();
  });
  for (const card of previews.keys()) observer.observe(card);

  function updateToggle() {
    previewToggle.textContent = playing ? "Pause previews" : "Play previews";
    updatePlayback();
  }
  previewToggle.addEventListener("click", () => {
    playing = !playing;
    updateToggle();
  });
  previewToggle.hidden = false;
  updateToggle();
}

search.addEventListener("input", filterScenes);
document.querySelector("#show-all-scenes")?.addEventListener("click", () => {
  search.value = "";
  filterScenes();
});
filterScenes();
