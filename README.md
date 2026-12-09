<p align="center">
  <img src="demo/assets/glyphstage-logo.png" width="48" height="72" alt="">
</p>

<h1 align="center">GlyphStage</h1>

<p align="center">
  <strong>Turn video into animated text.</strong><br>
  Browse looping scenes or render your own clips in the browser.
</p>

<p align="center">
  <a href="https://glyphstage.vercel.app/app/"><strong>Open the editor</strong></a>
  · <a href="https://glyphstage.vercel.app/ascii/">Browse scenes</a>
  · <a href="https://github.com/7se7en72025/glyphstage">★ Star on GitHub</a>
</p>

<p align="center">
  <a href="https://glyphstage.vercel.app/ascii/landscape/?scene=neon-rain">
    <img src="demo/assets/neon-rain-preview.gif" width="576" alt="Pink and blue text characters animate a rain-soaked street">
  </a>
  <br>
  <em>Neon Rain, rendered in moving characters.</em>
</p>

## Try it

- **Browse the motion library.** Start with Neon Rain or Saturn Loop. Animated landscapes let you switch between the artwork and its text rendering.
- **Make a loop from a video.** In the editor, use the built-in Saturn clip or select **Choose video**. Adjust density and pick a monochrome or terminal-green preset. Your video stays in your browser.
- **Copy or export.** Copy a frame as plain text, share a scene link, or download the animation as a looping GIF. The editor exports up to the first 10 seconds of a clip.

## Run locally

Clone the repository and start a static server with Python 3. The site runs without a build step.

```sh
git clone https://github.com/7se7en72025/glyphstage.git
cd glyphstage
python -m http.server 8000 --bind 127.0.0.1
```

Open the [motion library](http://localhost:8000/ascii/) or the [video editor](http://localhost:8000/app/).

## Use the renderer

The dependency-free JavaScript renderer samples a video frame, maps each cell's brightness to a character, and draws the resulting grid on a canvas. Save this example as `preview.html` at the repository root, open it through the local server, and play the clip.

```html
<video src="./demo/assets/saturn.webm" controls muted loop playsinline></video>
<canvas aria-label="Video rendered as text"></canvas>

<script type="module">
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

  renderFrame();
  video.requestVideoFrameCallback(draw);
</script>
```

| Option | Default | Values |
| --- | --- | --- |
| `columns` | `80` | An integer from 1 to 240 |
| `preset` | `"mono"` | `"mono"` for monochrome or `"terminal"` for green |

Call `renderFrame({ asText: true })` to get the current frame as plain text. The renderer returns `false` until the video has a frame to read. For videos on another origin, set `crossorigin="anonymous"` on the video and use a source that allows cross-origin requests.
