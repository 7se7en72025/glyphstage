const TAU = Math.PI * 2;
const fraction = value => value - Math.floor(value);

function scatter(count, seed) {
  const number = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 0x100000000;
  };
  return Array.from({ length: count }, () => ({
    x: number(), y: number(), depth: number(), sway: number(),
  }));
}

function glow(ctx, x, y, radius, color) {
  const fill = ctx.createRadialGradient(x, y, 0, x, y, radius);
  fill.addColorStop(0, color);
  fill.addColorStop(1, "transparent");
  ctx.fillStyle = fill;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function rain(ctx, phase, particles, opacity) {
  ctx.strokeStyle = "rgba(181,216,255," + opacity + ")";
  ctx.lineWidth = .0024;
  ctx.beginPath();
  for (const drop of particles) {
    const y = fraction(drop.y + phase * (3 + Math.floor(drop.depth * 6))) * 1.16 - .08;
    const x = drop.x + Math.sin(phase * TAU) * drop.sway * .02;
    const length = .017 + drop.depth * .048;
    ctx.moveTo(x, y);
    ctx.lineTo(x - length * .27, y + length);
  }
  ctx.stroke();
}

function drawNeonRain(ctx, phase, particles) {
  glow(ctx, .25, .8 + Math.sin(phase * TAU) * .055, .33, "rgba(0,194,247,.21)");
  glow(ctx, .71, .73 + Math.cos(phase * TAU) * .025, .31, "rgba(255,23,153,.24)");
  rain(ctx, phase, particles, .47);
  ctx.strokeStyle = "rgba(198,227,255,.33)";
  ctx.lineWidth = .002;
  ctx.beginPath();
  for (const drop of particles.slice(0, 44)) {
    const age = fraction(drop.y + phase * 5);
    const x = .12 + drop.x * .76;
    const y = .65 + .36 * drop.depth ** .8;
    ctx.moveTo(x - age * .013, y);
    ctx.lineTo(x + age * .013, y);
  }
  ctx.stroke();
}

function drawToriiMoon(ctx, phase, particles) {
  glow(ctx, .59, .23, .18, "rgba(181,188,255,.16)");
  for (const petal of particles) {
    const y = fraction(petal.y + phase * (petal.depth > .75 ? 2 : 1)) * 1.15 - .08;
    const x = fraction(petal.x + Math.sin(phase * TAU + y * 6) * .06 + 1);
    const size = .0015 + petal.depth * .004;
    ctx.fillStyle = petal.sway > .55 ? "rgba(255,163,211,.86)" : "rgba(255,202,218,.63)";
    ctx.beginPath();
    ctx.ellipse(x, y, size, size * .48, Math.sin(y * 14 + phase * TAU) * 1.5, 0, TAU);
    ctx.fill();
  }
  ctx.lineWidth = .002;
  for (const ripple of particles.slice(0, 26)) {
    const life = fraction(ripple.y + phase * 3);
    ctx.strokeStyle = "rgba(255,170,120," + (.47 * Math.sin(life * Math.PI)) + ")";
    const y = .72 + ripple.depth * .26;
    const x = .24 + ripple.x * .53;
    ctx.beginPath();
    ctx.moveTo(x - life * .031, y);
    ctx.lineTo(x + life * .031, y);
    ctx.stroke();
  }
}

function drawCloudline(ctx, phase, particles) {
  const drift = Math.sin(phase * TAU);
  glow(ctx, .76 + drift * .025, .31, .43, "rgba(255,149,40,.22)");
  for (const cloud of particles.slice(0, 34)) {
    const x = fraction(cloud.x + phase) * 1.4 - .2;
    const y = .66 + cloud.y * .39 + drift * cloud.sway * .02;
    glow(ctx, x, y, .075 + cloud.depth * .11, "rgba(255,126,148,.15)");
  }
  for (const spark of particles.slice(34)) {
    const x = fraction(spark.x + phase) * 1.1 - .05;
    const y = .2 + spark.y * .66 + Math.sin(x * 8 + phase * TAU) * .027;
    ctx.fillStyle = "rgba(255,220,158,.64)";
    ctx.fillRect(x, y, .003 + spark.depth * .009, .0025);
  }
}

function drawAurora(ctx, phase, particles) {
  const gradient = ctx.createLinearGradient(.03, .1, .94, .48);
  gradient.addColorStop(0, "rgba(57,147,237,.00)");
  gradient.addColorStop(.26, "rgba(78,255,151,.26)");
  gradient.addColorStop(.66, "rgba(95,229,209,.38)");
  gradient.addColorStop(.94, "rgba(187,108,232,.06)");
  ctx.strokeStyle = gradient;
  for (let band = 0; band < 19; band++) {
    ctx.globalAlpha = 1 - band / 23;
    ctx.lineWidth = band % 3 === 0 ? .012 : .006;
    ctx.beginPath();
    for (let i = 0; i <= 54; i++) {
      const x = i / 54;
      const y = .15 + band * .006 + .083 * Math.sin(x * 6.2 + phase * TAU) +
        .050 * Math.sin(x * 15 - phase * TAU + band * .10) + .11 * x;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  glow(ctx, .66, .75, .12, "rgba(255,171,68,.18)");
  for (const flake of particles) {
    const x = fraction(flake.x + Math.sin(phase * TAU + flake.sway * TAU) * .055 + 1);
    const y = fraction(flake.y + phase * (flake.depth > .75 ? 2 : 1)) * 1.07 - .03;
    const size = .001 + flake.depth * .003;
    ctx.fillStyle = "rgba(199,231,255," + (.25 + flake.depth * .60) + ")";
    ctx.fillRect(x, y, size, size * 1.8);
  }
}

function drawSkyfall(ctx, phase, particles) {
  const streams = [
    { x: .458, y: .35, length: .55, spread: .040 },
    { x: .551, y: .41, length: .44, spread: .027 },
    { x: .844, y: .38, length: .31, spread: .020 },
  ];
  for (const stream of streams) {
    glow(ctx, stream.x, stream.y + stream.length, .14, "rgba(161,243,255,.33)");
    for (const drop of particles) {
      const t = fraction(drop.y + phase * (2 + Math.floor(drop.depth * 5)));
      const x = stream.x + (drop.x - .5) * stream.spread + t ** 4 * (drop.sway - .5) * .045;
      const y = stream.y + t * stream.length;
      ctx.fillStyle = "rgba(184,253,255," + ((1 - t) * (.15 + drop.depth * .56)) + ")";
      ctx.fillRect(x, y, .0022, .013 + drop.depth * .042);
    }
  }
  for (let i = 0; i < 5; i++) {
    const x = fraction(phase + i * .037) * 1.3 - .13;
    const y = .24 + Math.sin(x * 8 + i) * .041 + i * .012;
    const wing = Math.sin(TAU * phase * 9 + i) * .012;
    ctx.strokeStyle = "rgba(44,67,117,.86)";
    ctx.lineWidth = .003;
    ctx.beginPath();
    ctx.moveTo(x - .012, y + wing);
    ctx.quadraticCurveTo(x - .006, y - .007, x, y);
    ctx.quadraticCurveTo(x + .007, y - .008, x + .014, y + wing);
    ctx.stroke();
  }
}

function drawStormlight(ctx, phase, particles) {
  const x = .687;
  const y = .327;
  const angle = Math.PI + .36 * Math.sin(TAU * phase);
  const targetX = x + Math.cos(angle) * .86;
  const targetY = y + Math.sin(angle) * .38;
  const beam = ctx.createLinearGradient(x, y, targetX, targetY);
  beam.addColorStop(0, "rgba(255,218,163,.65)");
  beam.addColorStop(1, "rgba(255,213,143,0)");
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(targetX, targetY - .045);
  ctx.lineTo(targetX, targetY + .045);
  ctx.fill();

  const flash = Math.max(0, 1 - Math.abs(phase - .58) * 32);
  if (flash > 0) {
    glow(ctx, .25, .3, .48, "rgba(164,172,250," + (flash * .24) + ")");
    ctx.strokeStyle = "rgba(218,216,255," + (flash * .88) + ")";
    ctx.lineWidth = .004;
    ctx.beginPath();
    ctx.moveTo(.24, .075);
    ctx.lineTo(.21, .148);
    ctx.lineTo(.265, .171);
    ctx.lineTo(.239, .235);
    ctx.lineTo(.307, .265);
    ctx.lineTo(.282, .333);
    ctx.stroke();
  }

  rain(ctx, phase, particles, .28);
  ctx.strokeStyle = "rgba(137,229,244,.35)";
  ctx.lineWidth = .003;
  ctx.beginPath();
  for (const foam of particles.slice(0, 50)) {
    const sx = fraction(foam.x + phase) * 1.06 - .03;
    const sy = .74 + foam.y * .26 + Math.sin(phase * TAU * 3 + foam.x * 8) * .012;
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(sx + .017, sy - .015, sx + .036, sy + .003);
  }
  ctx.stroke();
}

const weather = {
  "neon-rain": [drawNeonRain, 180],
  "torii-moon": [drawToriiMoon, 70],
  "cloudline-express": [drawCloudline, 73],
  "aurora-cabin": [drawAurora, 110],
  "skyfall-isles": [drawSkyfall, 65],
  "stormlight-coast": [drawStormlight, 115],
};

export function createMotion(sceneId) {
  const [draw, count] = weather[sceneId];
  const particles = scatter(count, sceneId.length * 701);
  return (context, phase) => {
    context.save();
    context.scale(context.canvas.width, context.canvas.height);
    context.globalCompositeOperation = "screen";
    draw(context, phase, particles);
    context.restore();
  };
}
