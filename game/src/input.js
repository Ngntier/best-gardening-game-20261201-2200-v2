// Petal & Plow — input: mouse clicks and keyboard, mapped onto game actions.
// Hit-testing lives here; the rules live in sim.js.

import { CROP_KEYS } from './config.js';
import { LAYOUT as RENDER_LAYOUT } from './render.js';
import {
  buySeed, clearBed, deliverOrder, endDay, harvestBed, plantSeed,
  refillCan, say, waterBed,
} from './sim.js';

function inside(box, x, y) {
  return x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h;
}

export function createUi() {
  return { mouse: { x: 0, y: 0 }, mouseIn: false, hoverBed: -1 };
}

export function handleClick(state, ui, x, y, rng, now, sfx) {
  if (state.phase === 'over') {
    // Any click on the season-end panel restarts.
    if (x >= 340 && x <= 940 && y >= 110 && y <= 590) return 'restart';
    return null;
  }
  // Buttons
  if (inside(RENDER_LAYOUT.endDayBtn, x, y)) {
    endDay(state, rng, now);
    sfx('day');
    return 'endday';
  }
  if (inside(RENDER_LAYOUT.restartBtn, x, y)) return 'restart';
  // Seed rows: click body selects, click buy chip buys.
  for (const key of CROP_KEYS) {
    const r = RENDER_LAYOUT.seedRows[key];
    if (inside(r, x, y)) {
      const buyChip = { x: r.x + r.w - 46, y: r.y + r.h - 24, w: 40, h: 18 };
      if (inside(buyChip, x, y)) {
        if (buySeed(state, key, now)) sfx('coin');
        return 'buy';
      }
      state.tool = key;
      sfx('pick');
      return 'select';
    }
  }
  // Watering can box selects the can.
  if (inside(RENDER_LAYOUT.canBox, x, y)) {
    state.tool = 'can';
    sfx('pick');
    return 'select';
  }
  // Well refills.
  if (inside(RENDER_LAYOUT.wellBox, x, y)) {
    if (refillCan(state, now)) sfx('water');
    return 'refill';
  }
  // Order cards deliver.
  for (let i = 0; i < state.orders.length; i++) {
    const c = RENDER_LAYOUT.orderCards[i];
    if (inside(c, x, y)) {
      if (deliverOrder(state, state.orders[i].id, now)) sfx('coin');
      return 'deliver';
    }
  }
  // Beds: the tool decides the verb.
  for (let i = 0; i < state.beds.length; i++) {
    const b = RENDER_LAYOUT.beds[i];
    if (inside(b, x, y)) {
      const bed = state.beds[i];
      if (state.tool === 'can') {
        if (waterBed(state, i, now)) sfx('water');
      } else if (state.tool === 'hand') {
        if (bed.crop && bed.stage >= 3) {
          if (harvestBed(state, i, now)) sfx('harvest');
        } else if (bed.crop) {
          clearBed(state, i, now);
        }
      } else if (bed.crop && bed.stage >= 3) {
        // Clicking a ripe crop with a seed selected harvests it first.
        if (harvestBed(state, i, now)) sfx('harvest');
      } else if (plantSeed(state, i, now)) {
        sfx('plant');
      }
      return 'bed';
    }
  }
  return null;
}

export function handleKey(state, ui, key, rng, now, sfx) {
  const k = key.toLowerCase();
  if (k === 'r') return 'restart';
  if (state.phase !== 'play') return null;
  if (k >= '1' && k <= '4') {
    state.tool = CROP_KEYS[Number(k) - 1];
    sfx('pick');
    return 'select';
  }
  if (k === 'w' || k === '5') {
    state.tool = 'can';
    sfx('pick');
    return 'select';
  }
  if (k === 'h' || k === '0') {
    state.tool = 'hand';
    sfx('pick');
    return 'select';
  }
  if (k === ' ') {
    endDay(state, rng, now);
    sfx('day');
    return 'endday';
  }
  if (k === 'f') {
    if (refillCan(state, now)) sfx('water');
    return 'refill';
  }
  return null;
}

export function updateHover(ui, x, y, inCanvas) {
  ui.mouse.x = x;
  ui.mouse.y = y;
  ui.mouseIn = inCanvas;
  ui.hoverBed = -1;
  if (!inCanvas) return;
  for (let i = 0; i < RENDER_LAYOUT.beds.length; i++) {
    if (inside(RENDER_LAYOUT.beds[i], x, y)) {
      ui.hoverBed = i;
      return;
    }
  }
}
