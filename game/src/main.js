// Sunnybrook Garden — boot and frame loop.
// Wires the canvas, the toolbar, the shop and the calendar together, then
// draws the garden sixty times a second. The DOM holds the panels; the
// canvas holds the garden itself.

import { TOOL_ORDER, WATER_MAX, SEASONS, DAYS_PER_SEASON } from './config.js';
import { CROPS, CROP_ORDER } from './crops.js';
import { newGame, seasonOf, endDay, buySeed, refillCan, totalHarvested } from './state.js';
import { drawScene, VIEW_W, VIEW_H } from './render.js';
import { attachInput, stepParticles } from './input.js';
import { applyShot, shotSky } from './shots.js';
import { setMuted, isMuted } from './audio.js';
import { mulberry32 } from './random.js';

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') || '7', 10);

const state = newGame();
const skyRand = mulberry32(Number.isFinite(seedParam) ? seedParam : 7);
const view = {
  time: 0,
  mouse: { x: 0, y: 0, inside: false },
  particles: [],
  clouds: [
    { x: 60 + skyRand() * 200, y: 40 + skyRand() * 30, speed: 6 },
    { x: 300 + skyRand() * 200, y: 30 + skyRand() * 40, speed: 9 },
    { x: 520 + skyRand() * 150, y: 55 + skyRand() * 30, speed: 5 },
  ],
  flies: [
    { x: 180 + skyRand() * 200, y: 240 + skyRand() * 120, phase: skyRand() * 6, color: '#ff9ebb' },
    { x: 420 + skyRand() * 200, y: 300 + skyRand() * 120, phase: skyRand() * 6, color: '#ffd60a' },
  ],
};

if (shotName) {
  const fixed = shotSky(Number.isFinite(seedParam) ? seedParam : 7);
  view.clouds = fixed.clouds;
  view.flies = fixed.flies;
  applyShot(state, shotName);
  // Put the mouse over a bed so the can-in-hand shows in the shot.
  view.mouse = state.tool === 'can'
    ? { x: 330, y: 330, inside: true }
    : { x: 130, y: 280, inside: true };
}

const canvas = document.getElementById('garden');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const ctx = canvas.getContext('2d');

const $ = (id) => document.getElementById(id);

function seasonCalendarHtml() {
  let html = '';
  SEASONS.forEach((s, si) => {
    html += `<div class="season-row"><span class="season-name">${s.name}</span><span class="season-days">`;
    for (let d = 1; d <= DAYS_PER_SEASON; d += 1) {
      const dayNum = si * DAYS_PER_SEASON + d;
      const cls = dayNum === state.day ? 'today' : dayNum < state.day ? 'past' : '';
      html += `<span class="cal-day ${cls}">${d}</span>`;
    }
    html += '</span></div>';
  });
  return html;
}

function renderHud() {
  const season = seasonOf(state.day);
  $('coins').textContent = `$${state.coins}`;
  $('dayLabel').textContent = `Day ${state.day} / 32`;
  $('seasonLabel').textContent = `${season.name} · Day ${season.dayInSeason} of 8`;
  $('weatherLabel').textContent = state.rainToday ? '🌧 Rainy — beds watered!' : '☀️ Sunny';
  $('waterFill').style.width = `${(state.water / WATER_MAX) * 100}%`;
  $('waterLabel').textContent = `${state.water} / ${WATER_MAX}`;
  $('message').textContent = state.message;
  $('calendar').innerHTML = seasonCalendarHtml();
  $('harvestCount').textContent = `${totalHarvested(state)} crops · $${state.earned} earned`;
  $('muteBtn').textContent = isMuted() ? '🔇 Muted' : '🔊 Sound';
  // Seed shop rows.
  $('shop').innerHTML = CROP_ORDER.map((id) => {
    const c = CROPS[id];
    const fav = c.favourite ? ` · loves ${c.favourite}` : '';
    return `<div class="shop-row"><span class="shop-name">${c.name}</span><span class="shop-info">${c.stages - 1}d · sells $${c.sellPrice}${fav}</span><button data-buy="${id}" ${state.coins < c.seedCost ? 'disabled' : ''}>Buy $${c.seedCost}</button><span class="shop-have">have ${state.seeds[id]}</span></div>`;
  }).join('');
  // Harvest inventory.
  $('harvestList').innerHTML = CROP_ORDER.map((id) => {
    const c = CROPS[id];
    return `<div class="inv-row"><span>${c.name}</span><b>${state.harvest[id]}</b></div>`;
  }).join('');
  // Toolbar buttons.
  document.querySelectorAll('#toolbar button[data-tool]').forEach((btn) => {
    btn.classList.toggle('selected', btn.dataset.tool === state.tool);
    if (CROPS[btn.dataset.tool]) {
      const count = btn.querySelector('.count');
      if (count) count.textContent = state.seeds[btn.dataset.tool];
    }
  });
  // End-day button state.
  $('endDayBtn').disabled = state.yearOver;
  if (state.yearOver) {
    $('message').textContent = `Year complete! You earned $${state.earned} and harvested ${state.harvestedCount} crops. Refresh to play again.`;
  }
}

function buildToolbar() {
  const bar = $('toolbar');
  const tools = [
    { id: 'hand', label: '✋ Hand', hint: 'harvest / clear' },
    { id: 'can', label: '🚿 Watering can', hint: 'water a bed' },
    ...CROP_ORDER.map((id) => ({ id, label: `🌱 ${CROPS[id].name}`, hint: `seed $${CROPS[id].seedCost}` })),
  ];
  bar.innerHTML = tools.map((t, i) => {
    const count = CROPS[t.id] ? ` <span class="count">${state.seeds[t.id]}</span>` : '';
    return `<button data-tool="${t.id}" title="${t.hint} — key ${i + 1}">${t.label}${count}</button>`;
  }).join('');
  bar.addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-tool]');
    if (!btn) return;
    state.tool = btn.dataset.tool;
    if (state.tool === 'hand') state.message = 'Hand selected — click a ripe crop to harvest it.';
    else if (state.tool === 'can') state.message = 'Watering can in hand — click a bed to water it.';
    else state.message = `${CROPS[state.tool].name} seeds selected — click an empty bed to plant.`;
    renderHud();
  });
}

$('shop').addEventListener('click', (event) => {
  const btn = event.target.closest('button[data-buy]');
  if (!btn) return;
  state.message = buySeed(state, btn.dataset.buy);
  renderHud();
});

$('endDayBtn').addEventListener('click', () => {
  state.message = endDay(state, Math.random);
  renderHud();
});

$('wellBtn').addEventListener('click', () => {
  state.message = refillCan(state);
  renderHud();
});

$('muteBtn').addEventListener('click', () => {
  setMuted(!isMuted());
  renderHud();
});

$('helpBtn').addEventListener('click', () => {
  state.message = 'Plant seeds, water them daily, harvest when gold. 1-7 pick tools, Space ends the day, R refills the can.';
  renderHud();
});

buildToolbar();
attachInput(canvas, state, view, { onChange: renderHud });

function frame(now) {
  view.time = now;
  stepParticles(view);
  drawScene(ctx, state, view);
  requestAnimationFrame(frame);
}

renderHud();
requestAnimationFrame(frame);

// A hook for the screenshot driver: the page is ready to capture.
window.__shotReady = true;
