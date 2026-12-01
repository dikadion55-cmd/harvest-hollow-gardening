// Harvest Hollow — layout: every rectangle the renderer draws and the
// input handler hit-tests, in one place so the two can never drift apart.

export const CANVAS_W = 1280;
export const CANVAS_H = 800;

// Garden beds: 4 columns x 3 rows of plots on the left of the screen.
export const BED_X = 36;
export const BED_Y = 118;
export const PLOT_W = 158;
export const PLOT_H = 132;
export const PLOT_GAP_X = 14;
export const PLOT_GAP_Y = 16;
export const PLOT_COLS = 4;
export const PLOT_ROWS = 3;

/** Rectangle of plot `i` (0..11), row-major. */
export function plotRect(i) {
  const col = i % PLOT_COLS;
  const row = Math.floor(i / PLOT_COLS);
  return {
    x: BED_X + col * (PLOT_W + PLOT_GAP_X),
    y: BED_Y + row * (PLOT_H + PLOT_GAP_Y),
    w: PLOT_W,
    h: PLOT_H,
  };
}

/** Which plot, if any, contains point (x, y) in canvas pixels. */
export function plotAt(x, y) {
  for (let i = 0; i < PLOT_COLS * PLOT_ROWS; i++) {
    const r = plotRect(i);
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return i;
  }
  return -1;
}

// Right-hand panel: season calendar, inventory and shop.
export const PANEL_X = 768;
export const PANEL_W = 476;
export const CAL_Y = 118;
export const CAL_H = 150;
export const INV_Y = 288;
export const INV_H = 268;
export const TOOL_Y = 576;
export const TOOL_H = 96;

// Toolbelt buttons (water, harvest, then one per seed), left to right.
export const TOOL_COUNT = 6;
export function toolRect(i) {
  const w = 104;
  const gap = 10;
  return { x: BED_X + i * (w + gap), y: TOOL_Y, w, h: TOOL_H };
}

// Bottom bar: message line, End Day button, goal meter.
// (The End Day button itself is drawn in the header bar, top right.)
export const BAR_Y = 692;
export const END_DAY = { x: 1040, y: 30, w: 200, h: 56 };
export const SELL_ALL = { x: PANEL_X + 12, y: 512, w: 220, h: 30 };

/** True when point (x, y) lies inside rectangle r. */
export function inRect(x, y, r) {
  return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}
