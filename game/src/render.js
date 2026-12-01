// Sunnybrook Garden — everything the canvas shows.
// One draw call per animation frame: sky and hills, the beds with their
// crops at every stage of growth, the well, the weather, the butterflies,
// and the watering-can cursor with its droplets.

import { PLOT_COLS, PLOT_ROWS } from './config.js';
import { CROPS } from './crops.js';
import { seasonOf, isRipe } from './state.js';

export const VIEW_W = 760;
export const VIEW_H = 560;

const PLOT_W = 165;
const PLOT_H = 105;
const PLOT_GAP_X = 12;
const PLOT_GAP_Y = 14;
const PLOT_X0 = 30;
const PLOT_Y0 = 200;

// The well the can refills from, drawn top-right of the garden.
export const WELL = { x: 688, y: 128, r: 34 };

function plotRect(col, row) {
  return {
    x: PLOT_X0 + col * (PLOT_W + PLOT_GAP_X),
    y: PLOT_Y0 + row * (PLOT_H + PLOT_GAP_Y),
    w: PLOT_W,
    h: PLOT_H,
  };
}

export function plotAtPoint(x, y) {
  for (let row = 0; row < PLOT_ROWS; row += 1) {
    for (let col = 0; col < PLOT_COLS; col += 1) {
      const r = plotRect(col, row);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
        return row * PLOT_COLS + col;
      }
    }
  }
  return -1;
}

export function wellAtPoint(x, y) {
  const dx = x - WELL.x;
  const dy = y - WELL.y;
  return dx * dx + dy * dy <= (WELL.r + 10) * (WELL.r + 10);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, season, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, 190);
  grad.addColorStop(0, season.sky[0]);
  grad.addColorStop(1, season.sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, 190);
  // Sun with a slow pulse.
  const sx = 90;
  const sy = 62;
  const pulse = 1 + Math.sin(time / 900) * 0.04;
  ctx.fillStyle = '#ffd60a';
  ctx.beginPath();
  ctx.arc(sx, sy, 30 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 214, 10, 0.25)';
  ctx.beginPath();
  ctx.arc(sx, sy, 44 * pulse, 0, Math.PI * 2);
  ctx.fill();
  // Rolling hills.
  ctx.fillStyle = season.grass;
  ctx.beginPath();
  ctx.moveTo(0, 190);
  ctx.quadraticCurveTo(200, 128, 420, 168);
  ctx.quadraticCurveTo(600, 196, VIEW_W, 150);
  ctx.lineTo(VIEW_W, 190);
  ctx.lineTo(0, 190);
  ctx.closePath();
  ctx.fill();
  // Picket fence along the back of the garden.
  ctx.fillStyle = '#f5efe0';
  for (let x = 8; x < VIEW_W; x += 34) {
    ctx.fillRect(x, 158, 16, 34);
    ctx.beginPath();
    ctx.moveTo(x, 158);
    ctx.lineTo(x + 8, 148);
    ctx.lineTo(x + 16, 158);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillRect(0, 172, VIEW_W, 5);
}

function drawClouds(ctx, clouds, time) {
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (const c of clouds) {
    const x = ((c.x + (time / 1000) * c.speed) % (VIEW_W + 160)) - 80;
    ctx.beginPath();
    ctx.arc(x, c.y, 18, 0, Math.PI * 2);
    ctx.arc(x + 20, c.y - 8, 15, 0, Math.PI * 2);
    ctx.arc(x + 40, c.y, 17, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawWell(ctx, time) {
  const { x, y, r } = WELL;
  ctx.fillStyle = '#8d8d8d';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6e6e6e';
  ctx.beginPath();
  ctx.arc(x, y, r - 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4aa3df';
  ctx.beginPath();
  ctx.arc(x, y, r - 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath();
  ctx.arc(x - 6, y - 6, 6 + Math.sin(time / 500) * 1.5, 0, Math.PI * 2);
  ctx.fill();
  // Roof posts and a little red roof.
  ctx.fillStyle = '#8b5a2b';
  ctx.fillRect(x - r - 4, y - r - 26, 6, 30);
  ctx.fillRect(x + r - 2, y - r - 26, 6, 30);
  ctx.fillStyle = '#b3543f';
  ctx.beginPath();
  ctx.moveTo(x - r - 12, y - r - 22);
  ctx.lineTo(x, y - r - 44);
  ctx.lineTo(x + r + 12, y - r - 22);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3d3d3d';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WELL', x, y + r + 16);
}

function leaf(ctx, x, y, size, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -size / 2, size / 3, size / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCrop(ctx, crop, stage, cx, cy, time) {
  const maxStage = crop.stages - 1;
  const frac = maxStage === 0 ? 1 : stage / maxStage;
  if (stage === 0) {
    // Freshly sown seeds: three dots in the soil.
    ctx.fillStyle = '#5b3a1e';
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.arc(cx + dx, cy + 8, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  const sway = Math.sin(time / 700 + cx) * 0.06;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(sway);
  if (crop.id === 'lettuce') {
    const size = 12 + frac * 22;
    ctx.fillStyle = crop.leaf;
    for (const [dx, dy, r] of [[-10, 4, size * 0.5], [10, 4, size * 0.5], [0, -4, size * 0.55], [0, 8, size * 0.45]]) {
      ctx.beginPath();
      ctx.arc(dx * (size / 26), dy * (size / 26), r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.32, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'carrot') {
    const h = 14 + frac * 26;
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3;
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.moveTo(dx, 10);
      ctx.quadraticCurveTo(dx * 1.4, 10 - h * 0.6, dx * 1.8, 10 - h);
      ctx.stroke();
    }
    if (frac > 0.45) {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.moveTo(-7, 10);
      ctx.lineTo(7, 10);
      ctx.lineTo(0, 10 + 12 + frac * 10);
      ctx.closePath();
      ctx.fill();
    }
  } else if (crop.id === 'tomato') {
    const s = 0.5 + frac * 0.7;
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.lineTo(0, 12 - 34 * s);
    ctx.stroke();
    leaf(ctx, -8, 0, 20 * s, -0.9, crop.leaf);
    leaf(ctx, 8, -6, 20 * s, 0.9, crop.leaf);
    leaf(ctx, -4, -16, 16 * s, -0.5, crop.leaf);
    if (frac > 0.5) {
      ctx.fillStyle = frac >= 1 ? crop.fruit : '#7cb342';
      for (const [dx, dy] of [[-12, -8], [10, -14], [0, -2]]) {
        ctx.beginPath();
        ctx.arc(dx, dy, 6.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (crop.id === 'sunflower') {
    const h = 26 + frac * 44;
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.lineTo(0, 12 - h);
    ctx.stroke();
    leaf(ctx, -6, -12, 16, -0.8, crop.leaf);
    leaf(ctx, 6, -24, 16, 0.8, crop.leaf);
    const headR = 8 + frac * 10;
    ctx.fillStyle = crop.fruit;
    for (let i = 0; i < 10; i += 1) {
      const a = (i / 10) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * headR, 12 - h + Math.sin(a) * headR, 6, 3.5, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#6d4c41';
    ctx.beginPath();
    ctx.arc(0, 12 - h, headR * 0.55, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'pumpkin') {
    const s = 0.5 + frac * 0.8;
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-20 * s, 12);
    ctx.quadraticCurveTo(0, 12 - 14 * s, 20 * s, 12);
    ctx.stroke();
    leaf(ctx, -12, 2, 14 * s, -0.7, crop.leaf);
    leaf(ctx, 12, 0, 14 * s, 0.7, crop.leaf);
    if (frac > 0.4) {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.ellipse(0, 4, 16 * s, 12 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#d35400';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -8 * s);
      ctx.lineTo(0, 16 * s);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawWithered(ctx, cx, cy) {
  ctx.strokeStyle = '#8d6e63';
  ctx.lineWidth = 3;
  for (const dx of [-10, 0, 10]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx, cy + 12);
    ctx.quadraticCurveTo(cx + dx + 6, cy - 4, cx + dx - 4, cy - 14);
    ctx.stroke();
  }
}

function drawPlot(ctx, plot, col, row, time) {
  const r = plotRect(col, row);
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2 + 8;
  // Soil: moist beds are dark, dry beds pale.
  ctx.fillStyle = plot.watered ? '#5d4037' : '#8d6e63';
  roundRect(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fill();
  ctx.fillStyle = plot.watered ? '#4e342e' : '#795548';
  for (let i = 0; i < 3; i += 1) {
    ctx.fillRect(r.x + 14, r.y + 22 + i * 30, r.w - 28, 5);
  }
  if (plot.crop) {
    if (plot.withered) {
      drawWithered(ctx, cx, cy);
    } else {
      drawCrop(ctx, CROPS[plot.crop], plot.stage, cx, cy, time);
    }
    if (isRipe(plot)) {
      // Ripe glow: a pulsing golden ring says "harvest me".
      const pulse = 1 + Math.sin(time / 300) * 0.08;
      ctx.strokeStyle = 'rgba(255, 215, 0, 0.9)';
      ctx.lineWidth = 3;
      roundRect(ctx, r.x + 4, r.y + 4, r.w - 8, r.h - 8, 10);
      ctx.stroke();
      ctx.fillStyle = '#ffd700';
      ctx.font = `bold ${Math.round(13 * pulse)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText('★ READY ★', cx, r.y + 20);
    } else if (plot.watered) {
      ctx.fillStyle = 'rgba(120, 200, 255, 0.9)';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('💧 watered', cx, r.y + r.h - 8);
    }
  }
}

function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.fillStyle = `rgba(80, 170, 255, ${Math.max(0, p.life)})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawButterflies(ctx, flies, time) {
  for (const f of flies) {
    const x = f.x + Math.sin(time / 900 + f.phase) * 30;
    const y = f.y + Math.cos(time / 700 + f.phase) * 12;
    const flap = Math.sin(time / 90 + f.phase) * 0.5;
    ctx.fillStyle = f.color;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(flap * 0.3);
    ctx.beginPath();
    ctx.ellipse(-4, 0, 5, 3, -0.5, 0, Math.PI * 2);
    ctx.ellipse(4, 0, 5, 3, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawCanCursor(ctx, mouse, tool) {
  if (!mouse.inside || tool !== 'can') return;
  // A watering can drawn at the cursor: the can is "in hand".
  const x = mouse.x;
  const y = mouse.y;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#78909c';
  roundRect(ctx, -14, -8, 26, 16, 4);
  ctx.fill();
  ctx.strokeStyle = '#78909c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(12, -2);
  ctx.quadraticCurveTo(26, -6, 30, 6);
  ctx.stroke();
  ctx.fillStyle = '#607d8b';
  ctx.beginPath();
  ctx.arc(30, 8, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#90a4ae';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-16, 0, 7, Math.PI * 0.4, Math.PI * 1.6);
  ctx.stroke();
  ctx.restore();
}

function drawRain(ctx, time) {
  ctx.strokeStyle = 'rgba(174, 214, 241, 0.7)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 40; i += 1) {
    const x = (i * 67 + (time / 12) % 120) % (VIEW_W + 40) - 20;
    const y = (i * 53 + (time / 6) % 160) % (VIEW_H + 40) - 20;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 6, y + 16);
    ctx.stroke();
  }
}

export function drawScene(ctx, state, view) {
  const season = seasonOf(state.day);
  const { time } = view;
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  drawSky(ctx, season, time);
  drawClouds(ctx, view.clouds, time);
  // Garden lawn.
  ctx.fillStyle = season.grass;
  ctx.fillRect(0, 190, VIEW_W, VIEW_H - 190);
  drawWell(ctx, time);
  for (let row = 0; row < PLOT_ROWS; row += 1) {
    for (let col = 0; col < PLOT_COLS; col += 1) {
      drawPlot(ctx, state.plots[row * PLOT_COLS + col], col, row, time);
    }
  }
  drawButterflies(ctx, view.flies, time);
  drawParticles(ctx, view.particles);
  if (state.rainToday) drawRain(ctx, time);
  drawCanCursor(ctx, view.mouse, state.tool);
  // Season label on the garden itself, so screenshots carry it.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  roundRect(ctx, 12, 12, 150, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#33691e';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${season.name} · Day ${state.day}`, 24, 32);
}
