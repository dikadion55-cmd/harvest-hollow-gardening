// Harvest Hollow — bootstrap: build a fresh garden, stage a screenshot
// setup when asked (?shot=...), then draw every animation frame.

import { newGame } from './state.js';
import { drawGame } from './render.js';
import { attachInput } from './input.js';
import { applyDemo } from './demo.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const state = newGame();

// Pointer state shared with the renderer: where the mouse is, and whether
// the watering can is pouring right now.
const ui = {
  mouse: { x: 0, y: 0, inside: false },
  pouring: false,
};

// A screenshot setup only arranges the game's own state (?shot=cover,
// plant, harvest or dayend); without one the player starts a fresh game.
const shot = new URLSearchParams(window.location.search).get('shot');
if (shot !== null) applyDemo(state, shot, ui);

attachInput(canvas, state, ui);

// One draw per animation frame: plants, water and the calendar are all
// canvas-drawn, so the game needs no network and no assets.
function frame() {
  drawGame(ctx, state, ui);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
