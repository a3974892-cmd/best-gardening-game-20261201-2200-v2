// Sunnybrook Garden — the five crops.
// Each one pays on its own schedule: lettuce is tomorrow's money, pumpkin
// is the slow Autumn prize, and a favourite season doubles the growth, so
// the calendar on the wall is a real planting decision.

export const CROPS = {
  lettuce: {
    id: 'lettuce',
    name: 'Lettuce',
    seedCost: 2,
    sellPrice: 4,
    stages: 2,
    favourite: null,
    leaf: '#7bc950',
    fruit: '#a8e063',
    blurb: 'Ready tomorrow. Cheap, quick, always welcome.',
  },
  carrot: {
    id: 'carrot',
    name: 'Carrot',
    seedCost: 3,
    sellPrice: 7,
    stages: 3,
    favourite: 'Spring',
    leaf: '#4caf50',
    fruit: '#ff8c42',
    blurb: 'Sweetest in Spring. Two days in the ground.',
  },
  tomato: {
    id: 'tomato',
    name: 'Tomato',
    seedCost: 5,
    sellPrice: 12,
    stages: 4,
    favourite: 'Summer',
    leaf: '#388e3c',
    fruit: '#e63946',
    blurb: 'Loves the Summer sun. Three days, big basket.',
  },
  sunflower: {
    id: 'sunflower',
    name: 'Sunflower',
    seedCost: 4,
    sellPrice: 11,
    stages: 4,
    favourite: 'Summer',
    leaf: '#558b2f',
    fruit: '#ffd60a',
    blurb: 'Tall and cheerful. Three Summer days.',
  },
  pumpkin: {
    id: 'pumpkin',
    name: 'Pumpkin',
    seedCost: 6,
    sellPrice: 18,
    stages: 5,
    favourite: 'Autumn',
    leaf: '#2e7d32',
    fruit: '#f4842b',
    blurb: 'The Autumn prize. Four slow days, best price.',
  },
};

export const CROP_ORDER = ['lettuce', 'carrot', 'tomato', 'sunflower', 'pumpkin'];

// Watered days to ripen outside its favourite season.
export function daysToRipe(crop) {
  return crop.stages - 1;
}
