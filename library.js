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

search.addEventListener("input", filterScenes);
filterScenes();
