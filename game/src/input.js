// Harvest Hollow — input: mouse and keyboard. Clicking a bed uses the tool
// in hand; keys pick tools, buy seeds, sell the harvest and end the day.

import { CROPS, CROP_ORDER } from './crops.js';
import { plantPlot, waterPlot } from './plots.js';
import { buySeed, sellAll } from './inventory.js';
import { endDay, harvestPlot } from './state.js';
import { plotAt, toolRect, END_DAY, SELL_ALL, inRect } from './layout.js';
import { seedRowRect } from './render.js';
import { sfx } from './audio.js';

/** Wire the canvas and the keyboard to the game. `ui` is shared with render. */
export function attachInput(canvas, state, ui) {
  canvas.addEventListener('mousemove', (e) => {
    ui.mouse.x = e.offsetX;
    ui.mouse.y = e.offsetY;
    ui.mouse.inside = true;
  });
  canvas.addEventListener('mouseleave', () => {
    ui.mouse.inside = false;
  });
  canvas.addEventListener('mousedown', () => {
    ui.pouring = state.tool === 'water';
  });
  canvas.addEventListener('mouseup', () => {
    ui.pouring = false;
  });

  canvas.addEventListener('click', (e) => {
    const x = e.offsetX;
    const y = e.offsetY;
    // A night report covers the screen: any click dismisses it.
    if (state.dayReport !== null) {
      state.dayReport = null;
      return;
    }
    if (inRect(x, y, END_DAY)) {
      endDay(state);
      sfx.day();
      return;
    }
    if (inRect(x, y, SELL_ALL)) {
      if (sellAll(state) > 0) sfx.coin();
      return;
    }
    for (let i = 0; i < 6; i++) {
      if (inRect(x, y, toolRect(i))) {
        pickTool(state, i);
        return;
      }
    }
    for (let i = 0; i < CROP_ORDER.length; i++) {
      if (inRect(x, y, seedRowRect(i))) {
        state.selectedSeed = CROP_ORDER[i];
        state.tool = `seed:${CROP_ORDER[i]}`;
        state.message = `${CROPS[CROP_ORDER[i]].name} seed in hand — click an empty bed.`;
        return;
      }
    }
    const plotIndex = plotAt(x, y);
    if (plotIndex >= 0) {
      useToolOnPlot(state, plotIndex);
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === ' ') {
      e.preventDefault();
      if (state.dayReport !== null) state.dayReport = null;
      else endDay(state), sfx.day();
      return;
    }
    if (state.dayReport !== null) {
      state.dayReport = null;
      return;
    }
    const k = e.key.toLowerCase();
    if (k >= '1' && k <= '4') {
      const id = CROP_ORDER[Number(k) - 1];
      state.selectedSeed = id;
      state.tool = `seed:${id}`;
      state.message = `${CROPS[id].name} seed in hand — click an empty bed.`;
    } else if (k === 'w') {
      state.tool = 'water';
      state.message = 'Watering can in hand — click a bed to water it.';
    } else if (k === 'h') {
      state.tool = 'harvest';
      state.message = 'Harvest hand ready — click a ripe crop.';
    } else if (k === 'b') {
      if (buySeed(state, state.selectedSeed)) sfx.coin();
    } else if (k === 's') {
      if (sellAll(state) > 0) sfx.coin();
    } else if (k === 'escape') {
      state.tool = 'water';
    }
  });
}

function pickTool(state, i) {
  if (i === 0) {
    state.tool = 'water';
    state.message = 'Watering can in hand — click a bed to water it.';
  } else if (i === 1) {
    state.tool = 'harvest';
    state.message = 'Harvest hand ready — click a ripe crop.';
  } else {
    const id = CROP_ORDER[i - 2];
    state.selectedSeed = id;
    state.tool = `seed:${id}`;
    state.message = `${CROPS[id].name} seed in hand — click an empty bed.`;
  }
}

function useToolOnPlot(state, plotIndex) {
  const plot = state.plots[plotIndex];
  if (state.tool === 'water') {
    waterPlot(plot);
    sfx.water();
    state.message = plot.crop === null
      ? 'Watered an empty bed — the soil is ready for seed.'
      : `Watered the ${CROPS[plot.crop].name}. It will drink overnight.`;
  } else if (state.tool === 'harvest') {
    const err = harvestPlot(state, plot);
    if (err !== null) {
      state.message = err;
      sfx.error();
    } else {
      sfx.harvest();
    }
  } else if (state.tool.startsWith('seed:')) {
    const id = state.tool.slice(5);
    if (state.seeds[id] <= 0) {
      state.message = `No ${CROPS[id].name} seeds left — buy more (B) or pick another.`;
      sfx.error();
      return;
    }
    const err = plantPlot(plot, id, state.day);
    if (err !== null) {
      state.message = err;
      sfx.error();
      return;
    }
    state.seeds[id] -= 1;
    state.message = `Planted a ${CROPS[id].name} seed. Water it so it grows!`;
    sfx.plant();
  }
}
