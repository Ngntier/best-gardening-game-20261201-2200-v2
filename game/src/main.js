// Petal & Plow — entrypoint: canvas setup, game loop, event wiring.
// ?shot=cover|water|end opens a deterministic demo state for screenshots;
// otherwise a fresh season begins. Exposes window.__game for playtesting.

import { VIEW_H, VIEW_W } from './config.js';
import { mulberry32, newGame } from './state.js';
import { render } from './render.js';
import { createUi, handleClick, handleKey, updateHover } from './input.js';
import { sfx } from './audio.js';
import { shotGame } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || '20261202');
const rng = mulberry32(seed);

let state = shot ? shotGame(shot) || newGame(rng) : newGame(rng);
const ui = createUi();
let lastStatus = '';

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.width = VIEW_W;
  canvas.height = VIEW_H;
  canvas.style.width = `${Math.floor(VIEW_W * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_H * scale)}px`;
}

function toGameCoords(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((e.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

function restart() {
  state = newGame(mulberry32((Date.now() % 100000) + 7));
  state.message = 'A fresh season begins — good luck, gardener!';
  state.messageUntil = performance.now() + 2600;
}

canvas.addEventListener('pointermove', (e) => {
  const p = toGameCoords(e);
  updateHover(ui, p.x, p.y, true);
});

canvas.addEventListener('pointerleave', () => {
  updateHover(ui, 0, 0, false);
});

canvas.addEventListener('pointerdown', (e) => {
  const p = toGameCoords(e);
  const action = handleClick(state, ui, p.x, p.y, rng, performance.now(), sfx);
  if (action === 'restart') restart();
});

window.addEventListener('keydown', (e) => {
  if (e.key === ' ' || e.key.startsWith('Arrow')) e.preventDefault();
  const action = handleKey(state, ui, e.key, rng, performance.now(), sfx);
  if (action === 'restart') restart();
});

window.addEventListener('resize', fitCanvas);
fitCanvas();

function announce() {
  const line = state.phase === 'over'
    ? `Season over. You earned ${state.earned} coins and filled ${state.ordersFilled} orders.`
    : `Day ${state.day} of 14, ${state.coins} coins, ${state.ordersFilled} orders filled.`;
  if (line !== lastStatus) {
    statusEl.textContent = line;
    lastStatus = line;
  }
}

function frame(t) {
  render(ctx, state, ui, t);
  announce();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Playtest hook: window.__game exposes the live state and actions.
window.__game = {
  get state() { return state; },
  restart,
  version: 'petal-and-plow-v2',
};
