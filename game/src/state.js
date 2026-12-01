// Sunnybrook Garden — the game state and its rules.
// Everything a day does lives here: planting, watering, harvesting, and
// what the night does to every bed. The renderer only reads this state.

import {
  PLOT_COUNT,
  SEASONS,
  DAYS_PER_SEASON,
  YEAR_DAYS,
  WATER_MAX,
  START_COINS,
  START_SEEDS,
  WITHER_DRY_DAYS,
  GROWTH_FAVOURITE,
  GROWTH_NORMAL,
  RAIN_CHANCE,
  TOOL_CAN,
} from './config.js';
import { CROPS, CROP_ORDER } from './crops.js';
import { sfx } from './audio.js';

// Which season a day falls in, with its position inside that season.
export function seasonOf(day) {
  const index = Math.min(SEASONS.length - 1, Math.floor((day - 1) / DAYS_PER_SEASON));
  return { ...SEASONS[index], index, dayInSeason: ((day - 1) % DAYS_PER_SEASON) + 1 };
}

export function newGame() {
  return {
    coins: START_COINS,
    day: 1,
    water: WATER_MAX,
    tool: TOOL_CAN,
    seeds: { ...START_SEEDS },
    harvest: { lettuce: 0, carrot: 0, tomato: 0, sunflower: 0, pumpkin: 0 },
    plots: Array.from({ length: PLOT_COUNT }, () => ({
      crop: null, stage: 0, watered: false, dryDays: 0, withered: false,
    })),
    rainToday: false,
    message: 'Welcome to Sunnybrook! Pick a seed, plant it, water it.',
    earned: 0,
    harvestedCount: 0,
    yearOver: false,
  };
}

export function isRipe(plot) {
  if (!plot.crop || plot.withered) return false;
  return plot.stage >= CROPS[plot.crop].stages - 1;
}

// Plant the selected seed in a plot. Returns a message for the player.
export function plantSeed(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (plot.crop) return 'That bed is already planted.';
  const cropId = state.tool;
  if (!CROPS[cropId]) return 'Pick a seed from the toolbar first.';
  if ((state.seeds[cropId] ?? 0) <= 0) return `No ${CROPS[cropId].name} seeds left — buy more in the shop.`;
  state.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.stage = 0;
  plot.watered = false;
  plot.dryDays = 0;
  plot.withered = false;
  sfx.plant();
  return `Planted ${CROPS[cropId].name}. Water it so it grows!`;
}

export function waterPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot.crop) return 'Nothing planted here to water.';
  if (plot.withered) return 'Withered — clear it with the hand tool.';
  if (plot.watered) return 'This bed is already watered today.';
  if (state.water <= 0) return 'The can is empty! Click the well to refill.';
  state.water -= 1;
  plot.watered = true;
  plot.dryDays = 0;
  sfx.water();
  return `Watered the ${CROPS[plot.crop].name}.`;
}

export function harvestPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (!plot.crop) return 'Nothing to harvest here.';
  if (plot.withered) {
    plot.crop = null;
    plot.stage = 0;
    plot.withered = false;
    plot.watered = false;
    plot.dryDays = 0;
    sfx.wither();
    return 'Cleared the withered plant. The bed is free again.';
  }
  if (!isRipe(plot)) {
    const crop = CROPS[plot.crop];
    return `${crop.name} is not ripe yet — ${crop.stages - 1 - plot.stage} more watered day(s).`;
  }
  const crop = CROPS[plot.crop];
  state.coins += crop.sellPrice;
  state.earned += crop.sellPrice;
  state.harvest[crop.id] += 1;
  state.harvestedCount += 1;
  plot.crop = null;
  plot.stage = 0;
  plot.watered = false;
  plot.dryDays = 0;
  sfx.harvest();
  setTimeout(() => sfx.coin(), 120);
  return `Harvested ${crop.name} for $${crop.sellPrice}!`;
}

export function refillCan(state) {
  if (state.water >= WATER_MAX) return 'The can is already full.';
  state.water = WATER_MAX;
  sfx.water();
  return 'Can refilled at the well.';
}

export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (!crop) return '';
  if (state.coins < crop.seedCost) return `Not enough coins for ${crop.name} seeds ($${crop.seedCost}).`;
  state.coins -= crop.seedCost;
  state.seeds[cropId] += 1;
  sfx.coin();
  return `Bought a ${crop.name} seed for $${crop.seedCost}.`;
}

// End the day: watered crops grow (double in their favourite season),
// dry crops count a dry day, two dry days wither a crop. Rain waters all.
export function endDay(state, rand) {
  if (state.yearOver) return 'The year is over — what a garden!';
  const season = seasonOf(state.day);
  const raining = rand() < RAIN_CHANCE;
  state.rainToday = raining;
  let grew = 0;
  let withered = 0;
  for (const plot of state.plots) {
    if (!plot.crop || plot.withered) continue;
    const crop = CROPS[plot.crop];
    if (plot.watered || raining) {
      const steps = season.name === crop.favourite ? GROWTH_FAVOURITE : GROWTH_NORMAL;
      const before = plot.stage;
      plot.stage = Math.min(crop.stages - 1, plot.stage + steps);
      if (plot.stage > before) grew += 1;
      plot.dryDays = 0;
    } else {
      plot.dryDays += 1;
      if (plot.dryDays >= WITHER_DRY_DAYS) {
        plot.withered = true;
        withered += 1;
      }
    }
    plot.watered = false;
  }
  state.day += 1;
  if (state.day > YEAR_DAYS) {
    state.yearOver = true;
    state.day = YEAR_DAYS;
    sfx.day();
    return `Year complete! You earned $${state.earned} and harvested ${state.harvestedCount} crops.`;
  }
  const next = seasonOf(state.day);
  let msg = raining ? 'Rain fell overnight — every bed is watered. ' : '';
  msg += `Day ${state.day} of ${next.name}. ${grew} crop(s) grew.`;
  if (withered > 0) msg += ` ${withered} crop(s) withered from thirst!`;
  if (next.index !== season.index) msg += ` Welcome to ${next.name}!`;
  sfx.day();
  return msg;
}

export function totalHarvested(state) {
  return CROP_ORDER.reduce((sum, id) => sum + state.harvest[id], 0);
}
