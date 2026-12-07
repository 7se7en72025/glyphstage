# GlyphStage

Render an HTML video as animated text on a canvas. GlyphStage is a dependency-free JavaScript library with monochrome and terminal-green presets.

## Try it locally

Clone this repository and start a static server from its root, for example with `python -m http.server 8000 --bind 127.0.0.1`. Open `http://localhost:8000/ascii/` to browse the motion library or `http://localhost:8000/app/` to open the editor. Use **Choose video** to try your own file, then adjust the preset and density. The editor processes the file in your browser.

## Use the renderer

Give the renderer a video element and a canvas. Call the returned function once for each frame you want to draw.

```js
import { createGlyphRenderer } from "./src/index.js";

const video = document.querySelector("video");
const canvas = document.querySelector("canvas");
const renderFrame = createGlyphRenderer(video, canvas, {
  columns: 80,
  preset: "terminal",
});

function draw() {
  renderFrame();
  video.requestVideoFrameCallback(draw);
}

video.requestVideoFrameCallback(draw);
```

Use `preset: "mono"` for monochrome output. For a video hosted on another origin, set `crossorigin="anonymous"` on the video and serve the file with a CORS header that allows your page to read it.
