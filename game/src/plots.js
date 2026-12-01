// Harvest Hollow — plots: one bed holds one crop, its growth and its soil
// moisture. Water and soil carry between days: a crop only grows overnight
// when its soil is damp, and moisture falls every day.

import { stageOf } from './crops.js';

export const MOISTURE_MAX = 100;
export const MOISTURE_GROW_MIN = 30; // below this, no growth overnight
export const MOISTURE_DAILY_LOSS = 35;
export const WATER_AMOUNT = 60;

/** A fresh, empty bed. */
export function emptyPlot() {
  return { crop: null, growth: 0, moisture: 45, plantedDay: 0 };
}

/** Plant seed `cropId` in plot, if it is empty. Returns a message or null. */
export function plantPlot(plot, cropId, day) {
  if (plot.crop !== null) return 'That bed is already planted.';
  plot.crop = cropId;
  plot.growth = 0;
  plot.plantedDay = day;
  return null;
}

/** Water a plot: moisture rises, capped at 100. */
export function waterPlot(plot) {
  plot.moisture = Math.min(MOISTURE_MAX, plot.moisture + WATER_AMOUNT);
}

/** Growth stage 0..3 of a plot's crop, or -1 when empty. */
export function plotStage(plot, crops) {
  if (plot.crop === null) return -1;
  return stageOf(crops[plot.crop], plot.growth);
}

/** True when the plot's crop is ready to harvest. */
export function plotReady(plot, crops) {
  if (plot.crop === null) return false;
  return plot.growth >= crops[plot.crop].days;
}

/**
 * Overnight step for one plot. Returns what happened: 'grew', 'thirsty'
 * (too dry to grow) or 'idle' (empty bed). Moisture always falls.
 */
export function overnightPlot(plot, crops) {
  if (plot.crop === null) {
    plot.moisture = Math.max(0, plot.moisture - 10);
    return 'idle';
  }
  const wasReady = plotReady(plot, crops);
  if (!wasReady && plot.moisture >= MOISTURE_GROW_MIN) {
    plot.growth += 1;
    plot.moisture = Math.max(0, plot.moisture - MOISTURE_DAILY_LOSS);
    return 'grew';
  }
  plot.moisture = Math.max(0, plot.moisture - MOISTURE_DAILY_LOSS);
  return wasReady ? 'idle' : 'thirsty';
}
