// Petal & Plow — demo states: deterministic mid-game setups chosen by the
// ?shot= query parameter, so screenshots show the real game at its best.
// These are ordinary game states, built only from the public rules in sim.js.

import { CROP_KEYS, CROPS } from './config.js';
import { newGame } from './state.js';

function setBed(state, i, crop, stage, moisture, progress) {
  const bed = state.beds[i];
  bed.crop = crop;
  bed.stage = stage;
  bed.moisture = moisture;
  bed.progress = progress;
  bed.readyDays = stage === 3 ? 0 : 0;
}

export function applyShot(state, name, rng) {
  if (name === 'cover') {
    // Mid-season, day 6: every growth stage visible, can in hand, full HUD.
    state.day = 6;
    state.coins = 87;
    state.earned = 94;
    state.ordersFilled = 7;
    state.planted = 14;
    state.watered = 22;
    state.harvested = 9;
    state.seeds = { radish: 4, carrot: 5, sunflower: 2, pumpkin: 3 };
    state.harvest = { radish: 2, carrot: 3, sunflower: 1, pumpkin: 0 };
    state.can = 60;
    state.tool = 'can';
    setBed(state, 0, 'radish', 3, 55, 2);
    setBed(state, 1, 'carrot', 2, 70, 2);
    setBed(state, 2, 'sunflower', 1, 15, 1); // thirsty — red pulse
    setBed(state, 3, 'pumpkin', 2, 80, 3);
    setBed(state, 4, 'radish', 0, 45, 0);
    setBed(state, 5, 'carrot', 3, 60, 3);
    setBed(state, 6, 'sunflower', 3, 50, 4);
    setBed(state, 7, 'pumpkin', 1, 10, 1); // thirsty too
    state.orders = [
      { id: 101, crop: 'carrot', qty: 3, daysLeft: 2 },
      { id: 102, crop: 'radish', qty: 2, daysLeft: 1 },
      { id: 103, crop: 'sunflower', qty: 2, daysLeft: 3 },
    ];
    state.message = 'Day 6 — the sunflowers are calling the bees!';
    state.messageUntil = Infinity;
    return true;
  }
  if (name === 'water') {
    // Early season, day 3: the player waters a thirsty pumpkin bed.
    state.day = 3;
    state.coins = 34;
    state.earned = 28;
    state.ordersFilled = 2;
    state.planted = 8;
    state.watered = 11;
    state.harvested = 3;
    state.seeds = { radish: 5, carrot: 4, sunflower: 3, pumpkin: 2 };
    state.harvest = { radish: 1, carrot: 2, sunflower: 0, pumpkin: 0 };
    state.can = 100;
    state.tool = 'can';
    setBed(state, 0, 'radish', 2, 65, 1);
    setBed(state, 1, 'carrot', 1, 20, 1); // thirsty
    setBed(state, 2, 'pumpkin', 1, 12, 1); // thirsty
    setBed(state, 3, 'sunflower', 0, 40, 0);
    setBed(state, 4, 'radish', 3, 45, 2);
    setBed(state, 5, null, 0, 0, 0);
    setBed(state, 6, null, 0, 0, 0);
    setBed(state, 7, 'carrot', 2, 75, 2);
    state.orders = [
      { id: 201, crop: 'radish', qty: 2, daysLeft: 3 },
      { id: 202, crop: 'pumpkin', qty: 2, daysLeft: 4 },
      { id: 203, crop: 'carrot', qty: 4, daysLeft: 2 },
    ];
    state.message = 'Water the thirsty beds before the sun sets!';
    state.messageUntil = Infinity;
    return true;
  }
  if (name === 'end') {
    // Season over: the final result screen.
    state.day = 14;
    state.coins = 171;
    state.earned = 168;
    state.ordersFilled = 14;
    state.ordersExpired = 2;
    state.planted = 26;
    state.watered = 41;
    state.harvested = 31;
    state.seeds = { radish: 3, carrot: 2, sunflower: 1, pumpkin: 1 };
    state.harvest = { radish: 1, carrot: 0, sunflower: 2, pumpkin: 1 };
    state.can = 20;
    state.tool = 'hand';
    state.orders = [
      { id: 301, crop: 'pumpkin', qty: 2, daysLeft: 2 },
      { id: 302, crop: 'carrot', qty: 3, daysLeft: 1 },
      { id: 303, crop: 'sunflower', qty: 2, daysLeft: 3 },
    ];
    setBed(state, 0, 'radish', 3, 30, 2);
    setBed(state, 1, 'carrot', 3, 25, 3);
    setBed(state, 2, 'sunflower', 3, 40, 4);
    setBed(state, 3, 'pumpkin', 2, 55, 3);
    setBed(state, 4, 'radish', 1, 35, 1);
    setBed(state, 5, null, 0, 0, 0);
    setBed(state, 6, 'sunflower', 2, 60, 2);
    setBed(state, 7, 'pumpkin', 3, 20, 5);
    state.phase = 'over';
    state.message = 'The season is over!';
    state.messageUntil = Infinity;
    return true;
  }
  return false;
}

// Fresh game with a named shot applied; used by main.js on ?shot=...
export function shotGame(name) {
  const rng = () => 0.5;
  const state = newGame(rng);
  return applyShot(state, name, rng) ? state : null;
}

export { CROP_KEYS, CROPS };
