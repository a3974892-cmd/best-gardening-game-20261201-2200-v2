// Sunnybrook Garden — the numbers the whole game balances on.
// Plot grid, the four seasons, the watering can, and the shop prices.
// Change a number here and the whole garden rebalances.

export const PLOT_COLS = 4;
export const PLOT_ROWS = 3;
export const PLOT_COUNT = PLOT_COLS * PLOT_ROWS;

// Four seasons of eight days: a 32-day year, days numbered 1..32.
export const SEASONS = [
  { name: 'Spring', days: 8, sky: ['#a8dcf5', '#e6f5d3'], grass: '#7cc35f', accent: '#ff9ebb' },
  { name: 'Summer', days: 8, sky: ['#7ec8f7', '#fff0a8'], grass: '#58b347', accent: '#ffd60a' },
  { name: 'Autumn', days: 8, sky: ['#f7c98d', '#ffe8c2'], grass: '#a89a4e', accent: '#f4842b' },
  { name: 'Winter', days: 8, sky: ['#d8e4f2', '#f2f6fa'], grass: '#97b384', accent: '#a8d8ea' },
];
export const DAYS_PER_SEASON = 8;
export const YEAR_DAYS = SEASONS.length * DAYS_PER_SEASON;

// The can holds ten waters; a refill is always free at the well.
export const WATER_MAX = 10;
export const START_COINS = 12;

// A crop left dry for two days in a row withers and must be cleared.
export const WITHER_DRY_DAYS = 2;

// A watered crop grows one stage per day — two in its favourite season.
export const GROWTH_NORMAL = 1;
export const GROWTH_FAVOURITE = 2;

// Chance the night brings rain, which waters every bed for free.
export const RAIN_CHANCE = 0.25;

// The seed packets the garden starts with.
export const START_SEEDS = { lettuce: 4, carrot: 3, tomato: 2, sunflower: 2, pumpkin: 1 };

export const TOOL_HAND = 'hand';
export const TOOL_CAN = 'can';

// Hotkeys: 1 hand, 2 can, 3..7 seeds in crop order.
export const TOOL_ORDER = [TOOL_HAND, TOOL_CAN, 'lettuce', 'carrot', 'tomato', 'sunflower', 'pumpkin'];
