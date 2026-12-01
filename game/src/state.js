// Harvest Hollow — game state: one object holds the whole garden, and
// endDay() moves it one day forward, cleanly, with a report of the night.

import { CROPS } from './crops.js';
import { emptyPlot, overnightPlot } from './plots.js';
import { SEASONS } from './seasons.js';

export const GOAL_COINS = 400; // earn this much before the year ends to win
export const YEAR_DAYS = 28; // 4 seasons x 7 days

/** A new game: 40 coins, a few starter seeds, damp empty beds. */
export function newGame() {
  return {
    day: 1,
    coins: 40,
    plots: Array.from({ length: 12 }, () => emptyPlot()),
    seeds: { radish: 4, tomato: 2, berry: 1, pumpkin: 1 },
    produce: { radish: 0, tomato: 0, berry: 0, pumpkin: 0 },
    tool: 'water', // 'water' | 'harvest' | 'seed:<cropId>'
    selectedSeed: 'radish',
    message: 'Welcome to Harvest Hollow! Plant a seed, water it, harvest it.',
    log: ['Day 1 — Spring begins. The hollow is yours.'],
    dayReport: null, // { grew, thirsty, ready, seasonChanged } shown after End Day
    won: false,
    yearDone: false,
    totalHarvested: 0,
    totalEarned: 0,
  };
}

/**
 * End the day: every bed grows or goes thirsty overnight, the calendar
 * moves, and a short report of the night is kept for the player to read.
 */
export function endDay(state) {
  const report = { grew: 0, thirsty: 0, ready: 0, seasonChanged: false };
  for (const plot of state.plots) {
    const r = overnightPlot(plot, CROPS);
    if (r === 'grew') report.grew += 1;
    if (r === 'thirsty') report.thirsty += 1;
    if (plot.crop !== null && plot.growth >= CROPS[plot.crop].days) report.ready += 1;
  }
  const prevSeason = Math.floor((state.day - 1) / 7);
  state.day += 1;
  if (Math.floor((state.day - 1) / 7) !== prevSeason) report.seasonChanged = true;
  state.dayReport = report;
  if (state.day > YEAR_DAYS) {
    state.yearDone = true;
    state.message = state.coins >= GOAL_COINS
      ? `Year complete — ${state.coins} coins! The Hollow thrives.`
      : `Year complete — ${state.coins} coins. The Hollow sleeps; try again!`;
    state.log.push(state.message);
    return;
  }
  const season = SEASONS[Math.floor((state.day - 1) / 7) % 4];
  const parts = [];
  if (report.grew > 0) parts.push(`${report.grew} crop${report.grew > 1 ? 's' : ''} grew`);
  if (report.thirsty > 0) parts.push(`${report.thirsty} thirsty (too dry to grow)`);
  if (report.ready > 0) parts.push(`${report.ready} ready to harvest`);
  state.message = report.seasonChanged
    ? `${season.name} arrives! ${parts.join(' · ') || 'A quiet night.'}`
    : `Day ${state.day} dawns. ${parts.join(' · ') || 'A quiet night.'}`;
  state.log.push(state.message);
  if (state.log.length > 5) state.log.shift();
  if (state.coins >= GOAL_COINS && !state.won) {
    state.won = true;
    state.log.push(`Goal reached — ${GOAL_COINS} coins! Master Gardener of the Hollow.`);
  }
}

/** Harvest a ready plot into the basket. Returns a message or null. */
export function harvestPlot(state, plot) {
  if (plot.crop === null) return 'Nothing grows here yet.';
  const crop = CROPS[plot.crop];
  if (plot.growth < crop.days) return `${crop.name} is not ready yet.`;
  state.produce[plot.crop] += 1;
  state.totalHarvested += 1;
  const id = plot.crop;
  plot.crop = null;
  plot.growth = 0;
  plot.moisture = 45;
  state.message = `Harvested a ${crop.name}! It waits in your basket.`;
  return null;
}
