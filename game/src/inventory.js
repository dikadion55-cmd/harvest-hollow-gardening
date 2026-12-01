// Harvest Hollow — inventory: seed pouch, harvest basket and coins, plus
// the shop (buy seeds) and the market (sell the harvest).

import { CROP_ORDER, CROPS } from './crops.js';
import { sellPrice } from './seasons.js';

/** Buy one seed of `cropId` if the player can afford it. */
export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (state.coins < crop.seedCost) {
    state.message = `Not enough coins for a ${crop.name} seed (${crop.seedCost}c).`;
    return false;
  }
  state.coins -= crop.seedCost;
  state.seeds[cropId] += 1;
  state.message = `Bought a ${crop.name} seed for ${crop.seedCost} coins.`;
  return true;
}

/** Sell every harvested crop at today's prices (season bonus applies). */
export function sellAll(state) {
  let count = 0;
  let earned = 0;
  for (const id of CROP_ORDER) {
    const n = state.produce[id];
    if (n > 0) {
      const price = sellPrice(CROPS[id], state.day);
      earned += n * price;
      count += n;
      state.produce[id] = 0;
    }
  }
  if (count === 0) {
    state.message = 'Basket is empty — harvest something first!';
    return 0;
  }
  state.coins += earned;
  state.totalEarned += earned;
  state.message = `Sold ${count} crops for ${earned} coins.`;
  return earned;
}

/** Total coins the current basket would fetch at today's prices. */
export function basketValue(state) {
  let v = 0;
  for (const id of CROP_ORDER) v += state.produce[id] * sellPrice(CROPS[id], state.day);
  return v;
}

/** Total seeds in the pouch. */
export function seedCount(state) {
  return CROP_ORDER.reduce((n, id) => n + state.seeds[id], 0);
}

/** Total harvested crops in the basket. */
export function produceCount(state) {
  return CROP_ORDER.reduce((n, id) => n + state.produce[id], 0);
}
