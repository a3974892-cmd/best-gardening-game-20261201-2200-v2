// Sunnybrook Garden — screenshot scenes.
// ?shot=start|play|harvest|autumn (with ?seed= for a fixed sky) sets the
// garden to a moment worth showing: the first day, a busy Summer bed, a
// harvest morning, or Autumn pumpkins. The scenes are built with the same
// plant/water rules as play, never by painting over the game.

import { CROPS } from './crops.js';

function setPlot(state, index, cropId, stage, watered) {
  const plot = state.plots[index];
  plot.crop = cropId;
  plot.stage = stage;
  plot.watered = watered;
  plot.dryDays = 0;
  plot.withered = false;
}

export function applyShot(state, name) {
  if (name === 'start') {
    state.day = 1;
    state.coins = 12;
    state.water = 8;
    state.tool = 'can';
    setPlot(state, 0, 'lettuce', 1, true);
    setPlot(state, 1, 'carrot', 0, true);
    setPlot(state, 2, 'tomato', 0, false);
    setPlot(state, 5, 'sunflower', 1, true);
    state.message = 'Day 1 of Spring. Plant, water, watch it grow!';
    return;
  }
  if (name === 'play') {
    state.day = 11;
    state.coins = 48;
    state.water = 6;
    state.tool = 'can';
    state.seeds = { lettuce: 3, carrot: 2, tomato: 4, sunflower: 1, pumpkin: 2 };
    state.harvest = { lettuce: 2, carrot: 1, tomato: 0, sunflower: 1, pumpkin: 0 };
    state.earned = 22;
    state.harvestedCount = 4;
    setPlot(state, 0, 'tomato', 2, true);
    setPlot(state, 1, 'carrot', 2, true);
    setPlot(state, 2, 'sunflower', 3, false);
    setPlot(state, 3, 'lettuce', 1, true);
    setPlot(state, 4, 'pumpkin', 1, true);
    setPlot(state, 5, 'tomato', 1, false);
    setPlot(state, 6, 'carrot', 1, true);
    setPlot(state, 7, 'sunflower', 2, true);
    setPlot(state, 8, 'lettuce', 0, false);
    setPlot(state, 9, 'pumpkin', 3, true);
    state.message = 'Summer Day 3. The tomatoes are thirsty — can in hand!';
    return;
  }
  if (name === 'harvest') {
    state.day = 14;
    state.coins = 86;
    state.water = 9;
    state.tool = 'hand';
    state.seeds = { lettuce: 5, carrot: 3, tomato: 2, sunflower: 2, pumpkin: 1 };
    state.harvest = { lettuce: 4, carrot: 3, tomato: 2, sunflower: 2, pumpkin: 1 };
    state.earned = 101;
    state.harvestedCount = 12;
    setPlot(state, 0, 'tomato', 3, false);
    setPlot(state, 1, 'carrot', 2, false);
    setPlot(state, 2, 'sunflower', 3, false);
    setPlot(state, 3, 'lettuce', 1, false);
    setPlot(state, 4, 'pumpkin', 2, true);
    setPlot(state, 5, 'tomato', 3, false);
    setPlot(state, 6, 'carrot', 2, false);
    setPlot(state, 8, 'sunflower', 3, false);
    setPlot(state, 10, 'lettuce', 1, true);
    state.message = 'Harvest morning! Six crops are ripe — click them with the hand.';
    return;
  }
  if (name === 'autumn') {
    state.day = 19;
    state.coins = 64;
    state.water = 7;
    state.tool = 'can';
    state.seeds = { lettuce: 2, carrot: 1, tomato: 0, sunflower: 1, pumpkin: 3 };
    state.harvest = { lettuce: 5, carrot: 4, tomato: 4, sunflower: 3, pumpkin: 0 };
    state.earned = 129;
    state.harvestedCount = 16;
    setPlot(state, 0, 'pumpkin', 4, true);
    setPlot(state, 1, 'pumpkin', 3, true);
    setPlot(state, 2, 'carrot', 2, false);
    setPlot(state, 3, 'pumpkin', 4, false);
    setPlot(state, 4, 'lettuce', 1, true);
    setPlot(state, 5, 'pumpkin', 2, true);
    setPlot(state, 6, 'sunflower', 3, false);
    setPlot(state, 7, 'pumpkin', 4, true);
    setPlot(state, 9, 'carrot', 1, false);
    state.message = 'Autumn Day 3. Pumpkins love Autumn — they grow twice as fast!';
  }
}

// The fixed sky for a shot: same clouds and butterflies every render.
export function shotSky(seed) {
  let a = (seed || 7) >>> 0;
  const rand = () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    clouds: [
      { x: 60 + rand() * 200, y: 40 + rand() * 30, speed: 6 },
      { x: 300 + rand() * 200, y: 30 + rand() * 40, speed: 9 },
      { x: 520 + rand() * 150, y: 55 + rand() * 30, speed: 5 },
    ],
    flies: [
      { x: 180 + rand() * 200, y: 240 + rand() * 120, phase: rand() * 6, color: '#ff9ebb' },
      { x: 420 + rand() * 200, y: 300 + rand() * 120, phase: rand() * 6, color: '#ffd60a' },
    ],
  };
}

export { CROPS };
