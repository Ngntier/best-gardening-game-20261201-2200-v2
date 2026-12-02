// Petal & Plow — game state: what a fresh season looks like, and the
// shape of every bed, order and inventory slot. No rules live here, only data.

import {
  BED_COLS, BED_ROWS, CAN_CAPACITY, CROP_KEYS, SEASON_DAYS,
} from './config.js';

// A bed holds one crop (or nothing) plus its water.
// stage: 0 seed, 1 sprout, 2 growing, 3 ready. progress counts watered dawns.
export function newBed() {
  return { crop: null, stage: 0, progress: 0, moisture: 0, readyDays: 0 };
}

export function newOrder(id, rng) {
  const crop = CROP_KEYS[Math.floor(rng() * CROP_KEYS.length)];
  const qty = 2 + Math.floor(rng() * 3); // 2..4
  const daysLeft = 2 + Math.floor(rng() * 3); // 2..4
  return { id, crop, qty, daysLeft };
}

export function newGame(rng) {
  const beds = [];
  for (let i = 0; i < BED_COLS * BED_ROWS; i++) beds.push(newBed());
  const state = {
    day: 1,
    seasonDays: SEASON_DAYS,
    coins: 12,
    earned: 0,
    ordersFilled: 0,
    ordersExpired: 0,
    harvested: 0,
    planted: 0,
    watered: 0,
    can: CAN_CAPACITY,
    tool: 'radish', // selected seed key, or 'can', or 'hand'
    seeds: { radish: 6, carrot: 4, sunflower: 3, pumpkin: 2 },
    harvest: { radish: 0, carrot: 0, sunflower: 0, pumpkin: 0 },
    beds,
    orders: [newOrder(1, rng), newOrder(2, rng), newOrder(3, rng)],
    nextOrderId: 4,
    phase: 'play', // 'play' | 'over'
    message: 'Plant seeds, water them, fill orders!',
    messageUntil: 0,
    bees: [], // {x, y, t} animated pollinators, purely cosmetic
    justDelivered: -1,
    justDeliveredUntil: 0,
  };
  return state;
}

// A tiny deterministic RNG so demo states and playtests are repeatable.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
