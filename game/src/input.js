// Sunnybrook Garden — mouse and keyboard input.
// Clicking a bed applies the selected tool; clicking the well refills the
// can. Keys 1-7 pick tools, Space ends the day, R refills, M mutes.

import { TOOL_ORDER } from './config.js';
import { plantSeed, waterPlot, harvestPlot, refillCan, endDay } from './state.js';
import { plotAtPoint, wellAtPoint } from './render.js';
import { setMuted, isMuted } from './audio.js';
import { CROPS } from './crops.js';

export function attachInput(canvas, state, view, hooks) {
  const toCanvas = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  canvas.addEventListener('mousemove', (event) => {
    const p = toCanvas(event);
    view.mouse.x = p.x;
    view.mouse.y = p.y;
    view.mouse.inside = true;
  });
  canvas.addEventListener('mouseleave', () => {
    view.mouse.inside = false;
  });

  canvas.addEventListener('click', (event) => {
    const p = toCanvas(event);
    if (wellAtPoint(p.x, p.y)) {
      state.message = refillCan(state);
      hooks.onChange();
      return;
    }
    const plotIndex = plotAtPoint(p.x, p.y);
    if (plotIndex < 0) return;
    let msg = '';
    if (state.tool === 'hand') {
      msg = harvestPlot(state, plotIndex);
    } else if (state.tool === 'can') {
      const before = state.water;
      msg = waterPlot(state, plotIndex);
      if (state.water < before) spawnDroplets(view, p.x, p.y);
    } else {
      msg = plantSeed(state, plotIndex);
    }
    state.message = msg;
    hooks.onChange();
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === ' ') {
      event.preventDefault();
      state.message = endDay(state, Math.random);
      hooks.onChange();
      return;
    }
    if (event.key === 'r' || event.key === 'R') {
      state.message = refillCan(state);
      hooks.onChange();
      return;
    }
    if (event.key === 'm' || event.key === 'M') {
      setMuted(!isMuted());
      hooks.onChange();
      return;
    }
    const digit = Number.parseInt(event.key, 10);
    if (digit >= 1 && digit <= TOOL_ORDER.length) {
      state.tool = TOOL_ORDER[digit - 1];
      let label;
      if (state.tool === 'hand') label = 'Hand';
      else if (state.tool === 'can') label = 'Watering can';
      else label = `${CROPS[state.tool].name} seeds`;
      state.message = `Selected: ${label}.`;
      hooks.onChange();
    }
  });
}

function spawnDroplets(view, x, y) {
  for (let i = 0; i < 14; i += 1) {
    view.particles.push({
      x: x - 12 + Math.random() * 36,
      y: y - 10 + Math.random() * 10,
      vx: (Math.random() - 0.5) * 0.6,
      vy: 1 + Math.random() * 1.6,
      r: 2 + Math.random() * 2.5,
      life: 1,
    });
  }
}

// Droplets fall and fade; called once per animation frame.
export function stepParticles(view) {
  for (const p of view.particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.05;
    p.life -= 0.03;
  }
  view.particles = view.particles.filter((p) => p.life > 0 && p.y < 600);
}
