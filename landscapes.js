const artworkRoot = new URL("./demo/assets/landscapes/", import.meta.url);
const viewer = new URL("./ascii/landscape/", import.meta.url);

export const landscapes = [
  {
    id: "neon-rain",
    name: "Neon Rain",
    description: "Late-night rain cuts through neon storefronts and splashes into a mirror of blue and pink light.",
    tags: "city street night rain neon cyberpunk reflections",
  },
  {
    id: "torii-moon",
    name: "Torii Moon",
    description: "Petals drift past a gate at moonrise as lanterns ripple across the lake.",
    tags: "moon torii cherry blossom petals lake water twilight mountains",
  },
  {
    id: "cloudline-express",
    name: "Cloudline Express",
    description: "A sunset train crosses a high viaduct while clouds roll beneath its tracks.",
    tags: "sunset train clouds railway viaduct golden sky",
  },
  {
    id: "aurora-cabin",
    name: "Aurora Cabin",
    description: "Aurora curtains sweep over falling snow and a warm cabin window.",
    tags: "aurora cabin northern lights snow winter mountains night",
  },
  {
    id: "skyfall-isles",
    name: "Skyfall Isles",
    description: "Waterfalls stream off suspended islands, dissolving into the clouds below.",
    tags: "floating islands fantasy waterfall sky clouds birds sunlight",
  },
  {
    id: "stormlight-coast",
    name: "Stormlight Coast",
    description: "A lighthouse sweeps a stormy coastline as waves break below it.",
    tags: "lighthouse coast storm ocean waves rain lightning",
  },
];

export function artworkUrl(scene) {
  return new URL(scene.id + ".webp", artworkRoot).href;
}

export function landscapeUrl(scene) {
  const url = new URL(viewer);
  url.searchParams.set("scene", scene.id);
  return url.href;
}
