// Harvest Hollow — crops: four original plants, each paying off on a
// different schedule, so the choice of what to plant now matters.

export const CROPS = {
  radish: {
    id: 'radish',
    name: 'Ember Radish',
    short: 'Radish',
    days: 2,
    seedCost: 5,
    sell: 12,
    fruit: '#e2543e',
    leaf: '#69a84f',
    stem: '#4c7a3d',
    blurb: 'Fast and fiery. Ready in 2 days.',
  },
  tomato: {
    id: 'tomato',
    name: 'Sun Tomato',
    short: 'Tomato',
    days: 3,
    seedCost: 8,
    sell: 22,
    fruit: '#f2a541',
    leaf: '#5da24a',
    stem: '#3f7038',
    blurb: 'Steady sun. Ready in 3 days.',
  },
  berry: {
    id: 'berry',
    name: 'Star Berry',
    short: 'Berry',
    days: 4,
    seedCost: 14,
    sell: 40,
    fruit: '#8a5cf6',
    leaf: '#4e9a51',
    stem: '#356b39',
    blurb: 'Sweet stars. Ready in 4 days.',
  },
  pumpkin: {
    id: 'pumpkin',
    name: 'Moon Pumpkin',
    short: 'Pumpkin',
    days: 5,
    seedCost: 20,
    sell: 65,
    fruit: '#e8862e',
    leaf: '#5d8f46',
    stem: '#43682f',
    blurb: 'Slow and grand. Ready in 5 days.',
  },
};

/** Planting order, used by the seed picker and the shop. */
export const CROP_ORDER = ['radish', 'tomato', 'berry', 'pumpkin'];

/** Growth stage 0..3 of a crop from days grown: sprout, growing, budding, ready. */
export function stageOf(crop, growth) {
  if (growth >= crop.days) return 3;
  if (growth >= Math.ceil(crop.days * 0.66)) return 2;
  if (growth >= 1) return 1;
  return 0;
}

export const STAGE_NAMES = ['Sprout', 'Growing', 'Budding', 'Ready!'];
