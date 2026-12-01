// Harvest Hollow — seasons: a 28-day year, 7 days per season. Each season
// doubles the sell price of one crop, so the best plant changes with the
// calendar the player can see on screen.

export const DAYS_PER_SEASON = 7;
export const SEASONS = [
  { name: 'Spring', bonus: 'radish', sky: '#a8d8a0', ground: '#7fae62', accent: '#e2543e' },
  { name: 'Summer', bonus: 'tomato', sky: '#ffe9a8', ground: '#8fae4e', accent: '#f2a541' },
  { name: 'Autumn', bonus: 'pumpkin', sky: '#f2c48d', ground: '#a8823f', accent: '#e8862e' },
  { name: 'Winter', bonus: 'berry', sky: '#cfe0f2', ground: '#8a9a7a', accent: '#8a5cf6' },
];

/** Season object for absolute day `day` (day 1 is Spring day 1). */
export function seasonOf(day) {
  return SEASONS[Math.floor((day - 1) / DAYS_PER_SEASON) % SEASONS.length];
}

/** Day number inside its season, 1..7. */
export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

/** Season index 0..3 for absolute day `day`. */
export function seasonIndexOf(day) {
  return Math.floor((day - 1) / DAYS_PER_SEASON) % SEASONS.length;
}

/** Sell price of a crop on a day: doubled when it is the season's bonus crop. */
export function sellPrice(crop, day) {
  return seasonOf(day).bonus === crop.id ? crop.sell * 2 : crop.sell;
}

/** 'Spring · Day 3 of 7' style label for the calendar header. */
export function seasonLabel(day) {
  const s = seasonOf(day);
  return `${s.name} · Day ${dayInSeason(day)} of ${DAYS_PER_SEASON}`;
}
