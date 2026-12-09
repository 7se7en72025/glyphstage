const presets = {
  mono: { glyphs: " .:-=+*#%@", foreground: "#f5f5f5" },
  terminal: { glyphs: " .,:;ox%#@", foreground: "#74ff9d" },
};

export function createGlyphRenderer(video, canvas, { columns = 80, preset = "mono" } = {}) {
  if (!Number.isInteger(columns) || columns < 1 || columns > 240) {
    throw new RangeError("columns must be an integer from 1 to 240.");
  }
  if (!Object.hasOwn(presets, preset)) {
    throw new RangeError("preset must be mono or terminal.");
  }

  const sampleCanvas = canvas.ownerDocument.createElement("canvas");
  const sample = sampleCanvas.getContext("2d", { willReadFrequently: true });
  const output = canvas.getContext("2d");
  if (!sample || !output) {
    throw new Error("GlyphStage requires a 2D canvas context.");
  }

  const { glyphs, foreground } = presets[preset];

  return function renderFrame(options) {
    const { readyState, videoWidth, videoHeight } = video;
    if (readyState < 2 || !videoWidth || !videoHeight) return false;
    const asText = options?.asText === true;

    const scale = Math.min(1, 1280 / Math.max(videoWidth, videoHeight));
    const width = Math.max(1, Math.round(videoWidth * scale));
    const height = Math.max(1, Math.round(videoHeight * scale));
    const gridWidth = Math.min(columns, width);
    const gridHeight = Math.min(height, Math.max(1, Math.round(gridWidth * height / width * 0.6)));

    if (!asText && (canvas.width !== width || canvas.height !== height)) {
      canvas.width = width;
      canvas.height = height;
    }
    if (sampleCanvas.width !== gridWidth || sampleCanvas.height !== gridHeight) {
      sampleCanvas.width = gridWidth;
      sampleCanvas.height = gridHeight;
    }

    sample.drawImage(video, 0, 0, gridWidth, gridHeight);
    const { data } = sample.getImageData(0, 0, gridWidth, gridHeight);
    const cellWidth = width / gridWidth;
    const cellHeight = height / gridHeight;

    if (!asText) {
      output.fillStyle = "#090b0e";
      output.fillRect(0, 0, width, height);
      output.fillStyle = foreground;
      output.font = `${Math.min(cellHeight, cellWidth / 0.61)}px monospace`;
      output.textAlign = "center";
      output.textBaseline = "middle";
    }

    const lines = asText ? [] : null;
    for (let row = 0; row < gridHeight; row++) {
      let line = "";
      for (let column = 0; column < gridWidth; column++) {
        const pixel = (row * gridWidth + column) * 4;
        const brightness = (data[pixel] * 0.2126 + data[pixel + 1] * 0.7152 + data[pixel + 2] * 0.0722) / 255;
        const glyph = glyphs[Math.round(brightness * (glyphs.length - 1))];
        if (asText) {
          line += glyph;
        } else if (glyph !== " ") {
          output.fillText(glyph, (column + 0.5) * cellWidth, (row + 0.5) * cellHeight);
        }
      }
      if (asText) lines.push(line);
    }
    return asText ? lines.join("\n") : true;
  };
}
