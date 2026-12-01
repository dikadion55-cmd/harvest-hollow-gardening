// Harvest Hollow — render: everything the player sees, drawn on one
// canvas: the beds with crops at every growth stage, the watering can in
// hand, the seed and harvest inventory, and the season calendar.

import { CROPS, CROP_ORDER, STAGE_NAMES } from './crops.js';
import { SEASONS, seasonOf, dayInSeason, seasonIndexOf, sellPrice, seasonLabel } from './seasons.js';
import { plotStage, plotReady } from './plots.js';
import { basketValue } from './inventory.js';
import { GOAL_COINS, YEAR_DAYS } from './state.js';
import {
  CANVAS_W, CANVAS_H, BED_X, BED_Y, PLOT_W, PLOT_H, plotRect,
  PANEL_X, PANEL_W, CAL_Y, CAL_H, INV_Y, INV_H, TOOL_Y, TOOL_H,
  toolRect, END_DAY, SELL_ALL, BAR_Y, inRect,
} from './layout.js';

// ---- small drawing helpers -------------------------------------------------

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, weight = 'normal', align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

// ---- plants ----------------------------------------------------------------

/** One crop plant at (cx, baseY), drawn at its growth stage. */
export function drawPlant(ctx, crop, stage, cx, baseY, scale = 1) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(scale, scale);
  ctx.strokeStyle = crop.stem;
  ctx.fillStyle = crop.leaf;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  if (stage === 0) {
    // Sprout: two small leaves poking out of the soil.
    leaf(ctx, -7, -4, -0.7);
    leaf(ctx, 7, -4, 0.7);
  } else if (stage === 1) {
    // Growing: a stem with leaves.
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(3, -18, 0, -30); ctx.stroke();
    leaf(ctx, -8, -14, -0.8);
    leaf(ctx, 9, -20, 0.8);
    leaf(ctx, -5, -26, -0.5);
  } else if (stage === 2) {
    // Budding: taller plant, small fruit buds.
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-4, -24, 2, -44); ctx.stroke();
    leaf(ctx, -12, -18, -0.9);
    leaf(ctx, 13, -26, 0.9);
    leaf(ctx, -9, -36, -0.6);
    fruit(ctx, crop.fruit, -8, -40, 5);
    fruit(ctx, crop.fruit, 10, -34, 5);
  } else {
    // Ready: full plant, big fruit, golden sparkle.
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-5, -28, 3, -52); ctx.stroke();
    leaf(ctx, -14, -20, -0.9);
    leaf(ctx, 15, -30, 0.9);
    leaf(ctx, -11, -42, -0.6);
    leaf(ctx, 12, -46, 0.5);
    fruit(ctx, crop.fruit, -11, -46, 8);
    fruit(ctx, crop.fruit, 12, -38, 8);
    fruit(ctx, crop.fruit, 2, -56, 9);
    sparkle(ctx, -24, -58);
    sparkle(ctx, 24, -62);
  }
  ctx.restore();
}

function leaf(ctx, x, y, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function fruit(ctx, color, x, y, r) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.35, 0, Math.PI * 2);
  ctx.fill();
}

function sparkle(ctx, x, y) {
  ctx.strokeStyle = '#ffd94a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 5, y); ctx.lineTo(x + 5, y);
  ctx.moveTo(x, y - 5); ctx.lineTo(x, y + 5);
  ctx.stroke();
}

// ---- the watering can (the tool in hand) -----------------------------------

/** A watering can centred near (x, y); droplets fall when `pouring`. */
export function drawWateringCan(ctx, x, y, scale = 1, pouring = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(-0.12);
  // Body.
  ctx.fillStyle = '#5b8c5a';
  ctx.beginPath();
  ctx.moveTo(-16, -8); ctx.lineTo(14, -8); ctx.lineTo(18, 14); ctx.lineTo(-12, 14);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#4a7a49';
  ctx.fillRect(-16, -12, 30, 6);
  // Spout.
  ctx.strokeStyle = '#4a7a49';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(14, 2); ctx.lineTo(32, -12); ctx.stroke();
  ctx.fillStyle = '#6fae6d';
  ctx.beginPath(); ctx.arc(34, -13, 5, 0, Math.PI * 2); ctx.fill();
  // Handle.
  ctx.strokeStyle = '#3e6b3d';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(-14, 2, 10, Math.PI * 0.6, Math.PI * 1.5); ctx.stroke();
  // Droplets.
  if (pouring) {
    ctx.fillStyle = '#7ec8f2';
    for (const [dx, dy, r] of [[36, -4, 3], [42, 4, 2.5], [38, 12, 3], [46, 12, 2]]) {
      ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();
}

function drawSeedPouch(ctx, x, y, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath();
  ctx.moveTo(-11, -4); ctx.lineTo(11, -4); ctx.lineTo(8, 12); ctx.lineTo(-8, 12);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-11, -4); ctx.quadraticCurveTo(0, -14, 11, -4); ctx.stroke();
  fruit(ctx, color, 0, 4, 4);
  ctx.restore();
}

function drawHand(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#f2c9a0';
  roundRect(ctx, -9, -8, 18, 20, 7);
  ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  for (let i = 0; i < 4; i++) roundRect(ctx, -9 + i * 5, -14, 4, 8, 2), ctx.fill();
  ctx.restore();
}

// ---- panels ----------------------------------------------------------------

function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(20, 34, 16, 0.82)';
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(220, 240, 200, 0.25)';
  ctx.lineWidth = 1;
  ctx.stroke();
  text(ctx, title, x + 14, y + 24, 16, '#e8f2d8', 'bold');
}

/** Seed-pouch row rectangles inside the inventory panel (for hit-testing). */
export function seedRowRect(i) {
  return { x: PANEL_X + 12, y: INV_Y + 34 + i * 34, w: PANEL_W - 24, h: 30 };
}

function drawCalendar(ctx, state) {
  panel(ctx, PANEL_X, CAL_Y, PANEL_W, CAL_H, 'Season Calendar');
  const season = seasonOf(state.day);
  text(ctx, seasonLabel(state.day), PANEL_X + 14, CAL_Y + 48, 14, '#ffe9a8', 'bold');
  const bonus = CROPS[season.bonus];
  text(ctx, `★ Bonus: ${bonus.name} ×2`, PANEL_X + 14, CAL_Y + 68, 13, '#ffd94a');
  // Compact calendar: a 7x4 grid, one row per season, one cell per day.
  const cellW = 26;
  const cellH = 20;
  const gx = PANEL_X + 220;
  const gy = CAL_Y + 30;
  for (let s = 0; s < 4; s++) {
    text(ctx, SEASONS[s].name.slice(0, 3), gx - 34, gy + s * 24 + 15, 12, SEASONS[s].accent, 'bold');
    for (let d = 1; d <= 7; d++) {
      const absDay = s * 7 + d;
      const cx = gx + (d - 1) * (cellW + 3);
      const cy = gy + s * 24;
      const isCurrent = absDay === state.day;
      const isPast = absDay < state.day;
      ctx.fillStyle = isCurrent ? '#ffd94a' : isPast ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.08)';
      roundRect(ctx, cx, cy, cellW, cellH, 4);
      ctx.fill();
      if (isCurrent) {
        ctx.strokeStyle = '#fff2b0';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      text(ctx, String(d), cx + cellW / 2, cy + 15, 12, isCurrent ? '#3a2c00' : '#e8f2d8', isCurrent ? 'bold' : 'normal', 'center');
    }
    if (SEASONS[s].bonus) {
      ctx.fillStyle = CROPS[SEASONS[s].bonus].fruit;
      ctx.beginPath();
      ctx.arc(gx + 7 * (cellW + 3) + 8, gy + s * 24 + 10, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  text(ctx, 'Today is gold. ★ = season bonus crop.', PANEL_X + 14, CAL_Y + CAL_H - 10, 11, '#b9cfa4');
}

function drawInventory(ctx, state) {
  panel(ctx, PANEL_X, INV_Y, PANEL_W, INV_H, 'Seed Pouch & Harvest Basket');
  // Seeds.
  for (let i = 0; i < CROP_ORDER.length; i++) {
    const id = CROP_ORDER[i];
    const crop = CROPS[id];
    const r = seedRowRect(i);
    const selected = state.tool === `seed:${id}`;
    ctx.fillStyle = selected ? 'rgba(255, 217, 74, 0.25)' : 'rgba(255,255,255,0.06)';
    roundRect(ctx, r.x, r.y, r.w, r.h, 6);
    ctx.fill();
    drawSeedPouch(ctx, r.x + 16, r.y + 15, crop.fruit);
    text(ctx, crop.name, r.x + 34, r.y + 20, 14, '#f2f7e8', selected ? 'bold' : 'normal');
    text(ctx, `x${state.seeds[id]}`, r.x + 190, r.y + 20, 14, '#ffe9a8', 'bold');
    text(ctx, `buy ${crop.seedCost}c  ·  sells ${sellPrice(crop, state.day)}c`, r.x + 240, r.y + 20, 12, '#b9cfa4');
    text(ctx, `[${i + 1}]`, r.x + r.w - 30, r.y + 20, 12, '#8fae7a');
  }
  // Harvest basket.
  const by = INV_Y + 34 + 4 * 34 + 8;
  text(ctx, 'Basket:', PANEL_X + 14, by + 14, 13, '#e8f2d8', 'bold');
  let bx = PANEL_X + 80;
  for (const id of CROP_ORDER) {
    const n = state.produce[id];
    if (n === 0) continue;
    fruit(ctx, CROPS[id].fruit, bx, by + 8, 7);
    text(ctx, `x${n}`, bx + 12, by + 14, 13, '#f2f7e8');
    bx += 52;
  }
  if (bx === PANEL_X + 80) text(ctx, 'empty — harvest ripe crops!', PANEL_X + 80, by + 14, 13, '#8fae7a');
  const value = basketValue(state);
  ctx.fillStyle = value > 0 ? '#ffd94a' : 'rgba(255,255,255,0.15)';
  roundRect(ctx, SELL_ALL.x, SELL_ALL.y, SELL_ALL.w, SELL_ALL.h, 6);
  ctx.fill();
  text(ctx, value > 0 ? `Sell all (${value}c) [S]` : 'Sell all [S]', SELL_ALL.x + SELL_ALL.w / 2, SELL_ALL.y + 20, 13, '#3a2c00', 'bold', 'center');
}

function drawToolbelt(ctx, state, ui) {
  panel(ctx, BED_X, TOOL_Y, 690, TOOL_H, 'Tools — click or press a key');
  const tools = [
    { key: 'water', label: 'Watering Can', hotkey: 'W' },
    { key: 'harvest', label: 'Harvest Hand', hotkey: 'H' },
    ...CROP_ORDER.map((id) => ({ key: `seed:${id}`, label: `${CROPS[id].short} Seed`, hotkey: String(CROP_ORDER.indexOf(id) + 1) })),
  ];
  for (let i = 0; i < tools.length; i++) {
    const r = toolRect(i);
    const active = state.tool === tools[i].key;
    ctx.fillStyle = active ? '#ffd94a' : 'rgba(255,255,255,0.08)';
    roundRect(ctx, r.x, r.y + 32, r.w, r.h - 32, 8);
    ctx.fill();
    if (active) {
      ctx.strokeStyle = '#fff2b0';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    const cx = r.x + r.w / 2;
    if (tools[i].key === 'water') drawWateringCan(ctx, cx - 6, r.y + 58, 0.9, false);
    else if (tools[i].key === 'harvest') drawHand(ctx, cx, r.y + 58);
    else drawSeedPouch(ctx, cx, r.y + 58, CROPS[tools[i].key.slice(5)].fruit);
    text(ctx, tools[i].label, cx, r.y + 88, 11, active ? '#3a2c00' : '#dfeeda', 'bold', 'center');
    text(ctx, `[${tools[i].hotkey}]`, r.x + r.w - 8, r.y + 40, 10, '#8fae7a', 'normal', 'right');
  }
  void ui;
}

function drawBeds(ctx, state, ui) {
  for (let i = 0; i < 12; i++) {
    const r = plotRect(i);
    const plot = state.plots[i];
    const hover = ui.mouse.inside && inRect(ui.mouse.x, ui.mouse.y, r);
    // Soil.
    ctx.fillStyle = hover ? '#6b4a2f' : '#5d3f27';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    roundRect(ctx, r.x + 6, r.y + 6, r.w - 12, r.h - 12, 8);
    ctx.fill();
    // Furrows.
    ctx.strokeStyle = 'rgba(0,0,0,0.22)';
    ctx.lineWidth = 3;
    for (let f = 1; f <= 3; f++) {
      ctx.beginPath();
      ctx.moveTo(r.x + 10, r.y + (r.h / 4) * f);
      ctx.lineTo(r.x + r.w - 10, r.y + (r.h / 4) * f);
      ctx.stroke();
    }
    if (plot.crop !== null) {
      const crop = CROPS[plot.crop];
      const stage = plotStage(plot, CROPS);
      const ready = plotReady(plot, CROPS);
      if (ready) {
        ctx.strokeStyle = '#ffd94a';
        ctx.lineWidth = 3;
        roundRect(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 10);
        ctx.stroke();
      }
      drawPlant(ctx, crop, stage, r.x + r.w / 2, r.y + r.h - 34, 1.15);
      text(ctx, crop.short, r.x + 10, r.y + 22, 13, '#f2f7e8', 'bold');
      text(ctx, ready ? 'READY!' : STAGE_NAMES[stage], r.x + r.w - 10, r.y + 22, 12, ready ? '#ffd94a' : '#cfe3b8', 'bold', 'right');
      if (plot.moisture < 30 && !ready) {
        text(ctx, 'THIRSTY', r.x + r.w / 2, r.y + 42, 11, '#f2a541', 'bold', 'center');
      }
    } else {
      text(ctx, 'empty bed', r.x + r.w / 2, r.y + r.h / 2 - 4, 13, 'rgba(240,230,200,0.55)', 'normal', 'center');
      text(ctx, 'plant a seed!', r.x + r.w / 2, r.y + r.h / 2 + 14, 11, 'rgba(240,230,200,0.4)', 'normal', 'center');
    }
    // Moisture bar.
    const mw = r.w - 20;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    roundRect(ctx, r.x + 10, r.y + r.h - 16, mw, 7, 3);
    ctx.fill();
    ctx.fillStyle = plot.moisture >= 30 ? '#6db7e8' : '#e8a04c';
    roundRect(ctx, r.x + 10, r.y + r.h - 16, Math.max(7, (mw * plot.moisture) / 100), 7, 3);
    ctx.fill();
  }
}

function drawHeader(ctx, state) {
  const season = seasonOf(state.day);
  ctx.fillStyle = 'rgba(20, 34, 16, 0.85)';
  roundRect(ctx, 24, 16, CANVAS_W - 48, 84, 12);
  ctx.fill();
  text(ctx, 'HARVEST HOLLOW', 44, 52, 34, '#ffe9a8', 'bold');
  text(ctx, 'a quiet garden of seasons', 44, 78, 14, '#b9cfa4');
  text(ctx, `${season.name} — Day ${dayInSeason(state.day)} of 7`, 560, 50, 20, '#f2f7e8', 'bold');
  text(ctx, `Year day ${state.day} / ${YEAR_DAYS}`, 560, 76, 13, '#b9cfa4');
  text(ctx, `🪙 ${state.coins} coins`, 830, 50, 20, '#ffd94a', 'bold');
  const pct = Math.min(1, state.coins / GOAL_COINS);
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  roundRect(ctx, 830, 60, 180, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#ffd94a';
  roundRect(ctx, 830, 60, Math.max(10, 180 * pct), 10, 5);
  ctx.fill();
  text(ctx, `Goal: ${GOAL_COINS} coins ${state.won ? '★ reached!' : ''}`, 830, 88, 12, '#b9cfa4');
  ctx.fillStyle = season.accent;
  roundRect(ctx, 1040, 30, 200, 56, 8);
  ctx.fill();
  text(ctx, 'END DAY [Space]', 1140, 65, 17, '#fff', 'bold', 'center');
}

function drawBottomBar(ctx, state) {
  text(ctx, state.message, BED_X, BAR_Y + 24, 15, '#f2f7e8');
  const recent = state.log.slice(-2);
  recent.forEach((line, i) => text(ctx, line, BED_X, BAR_Y + 46 + i * 18, 12, '#8fae7a'));
}

function drawDayReport(ctx, state) {
  const rep = state.dayReport;
  if (rep === null) return;
  const w = 460;
  const h = 190;
  const x = (CANVAS_W - w) / 2;
  const y = (CANVAS_H - h) / 2;
  ctx.fillStyle = 'rgba(10, 18, 8, 0.72)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#243d1f';
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = '#ffd94a';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'The night passes…', x + 24, y + 36, 22, '#ffe9a8', 'bold');
  const lines = [
    rep.grew > 0 ? `🌱 ${rep.grew} crop${rep.grew > 1 ? 's' : ''} grew overnight` : null,
    rep.thirsty > 0 ? `💧 ${rep.thirsty} bed${rep.thirsty > 1 ? 's' : ''} too dry to grow — water them!` : null,
    rep.ready > 0 ? `✨ ${rep.ready} crop${rep.ready > 1 ? 's' : ''} ready to harvest` : null,
    rep.seasonChanged ? `🍂 A new season begins` : null,
  ].filter(Boolean);
  if (lines.length === 0) lines.push('A quiet night in the Hollow.');
  lines.forEach((line, i) => text(ctx, line, x + 24, y + 70 + i * 26, 16, '#f2f7e8'));
  text(ctx, 'Click anywhere to keep gardening', x + 24, y + h - 18, 13, '#b9cfa4');
}

// ---- master draw -----------------------------------------------------------

/** Draw the whole game. `ui` carries the mouse and any transient effects. */
export function drawGame(ctx, state, ui) {
  const season = seasonOf(state.day);
  // Sky and ground wash, tinted by the season.
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  sky.addColorStop(0, season.sky);
  sky.addColorStop(0.55, '#55703f');
  sky.addColorStop(1, '#3c5a2e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  drawHeader(ctx, state);
  drawBeds(ctx, state, ui);
  drawCalendar(ctx, state);
  drawInventory(ctx, state);
  drawToolbelt(ctx, state, ui);
  drawBottomBar(ctx, state);
  drawDayReport(ctx, state);

  // The tool in hand: a watering can (or pouch, or hand) follows the mouse.
  if (ui.mouse.inside && state.dayReport === null) {
    const { x, y } = ui.mouse;
    if (state.tool === 'water') drawWateringCan(ctx, x + 6, y - 6, 1, ui.pouring);
    else if (state.tool === 'harvest') drawHand(ctx, x, y);
    else drawSeedPouch(ctx, x, y, CROPS[state.selectedSeed].fruit);
  }
}
