// Harvest Hollow — demo states: deterministic garden setups for the
// screenshots (?shot=cover|plant|harvest|dayend). They only arrange the
// game's own state; every pixel is still the game rendering itself.

import { emptyPlot } from './plots.js';

/** Put one plot into a chosen condition. */
function setPlot(state, i, cropId, growth, moisture) {
  state.plots[i] = cropId === null
    ? { ...emptyPlot(), moisture }
    : { crop: cropId, growth, moisture, plantedDay: 1 };
}

/** Arrange `state` (and the pointer in `ui`) for screenshot `shot`. */
export function applyDemo(state, shot, ui) {
  if (shot === 'cover') {
    // Mid-Summer garden: every growth stage visible, can in hand.
    state.day = 12;
    state.coins = 148;
    state.seeds = { radish: 6, tomato: 4, berry: 3, pumpkin: 2 };
    state.produce = { radish: 3, tomato: 2, berry: 0, pumpkin: 1 };
    setPlot(state, 0, 'pumpkin', 5, 62);
    setPlot(state, 1, 'tomato', 3, 55);
    setPlot(state, 2, 'berry', 2, 40);
    setPlot(state, 3, 'radish', 0, 70);
    setPlot(state, 4, 'tomato', 2, 25);
    setPlot(state, 5, 'pumpkin', 4, 80);
    setPlot(state, 6, 'radish', 2, 50);
    setPlot(state, 7, null, 0, 45);
    setPlot(state, 8, 'berry', 4, 58);
    setPlot(state, 9, 'tomato', 1, 35);
    setPlot(state, 10, 'pumpkin', 3, 48);
    setPlot(state, 11, 'radish', 1, 65);
    state.tool = 'water';
    state.message = 'Summer sun! The Moon Pumpkins are ready — harvest them.';
    ui.mouse = { x: 330, y: 330, inside: true };
    ui.pouring = true;
  } else if (shot === 'plant') {
    // Spring day 2: fresh sprouts, empty beds, a seed in hand.
    state.day = 2;
    state.coins = 35;
    state.seeds = { radish: 5, tomato: 3, berry: 2, pumpkin: 1 };
    state.produce = { radish: 0, tomato: 0, berry: 0, pumpkin: 0 };
    setPlot(state, 0, 'radish', 0, 70);
    setPlot(state, 1, 'radish', 1, 65);
    setPlot(state, 2, 'tomato', 1, 60);
    setPlot(state, 3, null, 0, 45);
    setPlot(state, 4, 'tomato', 0, 55);
    setPlot(state, 5, null, 0, 40);
    setPlot(state, 6, null, 0, 45);
    setPlot(state, 7, null, 0, 50);
    setPlot(state, 8, null, 0, 45);
    setPlot(state, 9, null, 0, 40);
    setPlot(state, 10, null, 0, 45);
    setPlot(state, 11, null, 0, 45);
    state.tool = 'seed:radish';
    state.selectedSeed = 'radish';
    state.message = 'Spring planting! Ember Radish seed in hand — click an empty bed.';
    ui.mouse = { x: 545, y: 330, inside: true };
  } else if (shot === 'harvest') {
    // Autumn day 5: a full harvest waiting, basket already heavy.
    state.day = 19;
    state.coins = 264;
    state.seeds = { radish: 2, tomato: 2, berry: 1, pumpkin: 1 };
    state.produce = { radish: 5, tomato: 4, berry: 2, pumpkin: 2 };
    setPlot(state, 0, 'pumpkin', 5, 60);
    setPlot(state, 1, 'pumpkin', 5, 55);
    setPlot(state, 2, 'tomato', 3, 50);
    setPlot(state, 3, 'berry', 4, 45);
    setPlot(state, 4, 'radish', 2, 40);
    setPlot(state, 5, 'pumpkin', 5, 65);
    setPlot(state, 6, 'tomato', 3, 58);
    setPlot(state, 7, 'berry', 3, 35);
    setPlot(state, 8, 'radish', 2, 48);
    setPlot(state, 9, null, 0, 45);
    setPlot(state, 10, 'tomato', 2, 52);
    setPlot(state, 11, 'pumpkin', 4, 44);
    state.tool = 'harvest';
    state.message = 'Autumn bounty! Pumpkins sell double this season — harvest them all.';
    ui.mouse = { x: 120, y: 185, inside: true };
  } else if (shot === 'dayend') {
    // The morning after: the night report over a grown garden.
    state.day = 8;
    state.coins = 96;
    state.seeds = { radish: 3, tomato: 3, berry: 2, pumpkin: 1 };
    state.produce = { radish: 1, tomato: 1, berry: 0, pumpkin: 0 };
    setPlot(state, 0, 'radish', 2, 35);
    setPlot(state, 1, 'tomato', 2, 30);
    setPlot(state, 2, 'berry', 1, 25);
    setPlot(state, 3, 'pumpkin', 2, 28);
    setPlot(state, 4, 'radish', 2, 40);
    setPlot(state, 5, 'tomato', 3, 33);
    setPlot(state, 6, 'berry', 2, 22);
    setPlot(state, 7, null, 0, 35);
    setPlot(state, 8, 'pumpkin', 1, 30);
    setPlot(state, 9, 'radish', 1, 45);
    setPlot(state, 10, null, 0, 40);
    setPlot(state, 11, 'tomato', 1, 38);
    state.tool = 'water';
    state.dayReport = { grew: 4, thirsty: 2, ready: 3, seasonChanged: true };
    state.message = 'Summer arrives! 4 crops grew · 2 thirsty · 3 ready to harvest';
    ui.mouse = { x: 640, y: 400, inside: false };
  }
}
