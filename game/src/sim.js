// Petal & Plow — simulation: the rules of planting, watering, growing,
// harvesting, delivering orders and ending the day. No drawing lives here.

import {
  BED_COLS, CAN_CAPACITY, CROP_KEYS, CROPS, DRY_PER_DAY, GROW_MOISTURE,
  MAX_ORDERS, POUR_AMOUNT, SEASON_DAYS,
} from './config.js';
import { newBed, newOrder } from './state.js';

export function say(state, text, now) {
  state.message = text;
  state.messageUntil = now + 2600;
}

function bedAt(state, index) {
  return state.beds[index];
}

function neighboursOf(index) {
  const row = Math.floor(index / BED_COLS);
  const col = index % BED_COLS;
  const out = [];
  if (col > 0) out.push(index - 1);
  if (col < BED_COLS - 1) out.push(index + 1);
  if (row > 0) out.push(index - BED_COLS);
  if (row < 1) out.push(index + BED_COLS);
  return out;
}

export function plantSeed(state, index, now) {
  if (state.phase !== 'play') return false;
  const bed = bedAt(state, index);
  const crop = CROPS[state.tool];
  if (!crop) return false;
  if (bed.crop) { say(state, 'That bed is already planted!', now); return false; }
  if (state.seeds[state.tool] <= 0) { say(state, `No ${crop.name} seeds left — buy more below!`, now); return false; }
  state.seeds[state.tool] -= 1;
  bed.crop = state.tool;
  bed.stage = 0;
  bed.progress = 0;
  bed.readyDays = 0;
  state.planted += 1;
  say(state, `${crop.name} planted! Water it to wake it up.`, now);
  return true;
}

export function waterBed(state, index, now) {
  if (state.phase !== 'play') return false;
  const bed = bedAt(state, index);
  if (!bed.crop) { say(state, 'Nothing planted here yet.', now); return false; }
  if (state.can < POUR_AMOUNT) { say(state, 'Can is empty — click the well to refill!', now); return false; }
  state.can -= POUR_AMOUNT;
  bed.moisture = Math.min(100, bed.moisture + POUR_AMOUNT);
  state.watered += 1;
  say(state, 'Splish! Soil is nicely damp now.', now);
  return true;
}

export function harvestBed(state, index, now) {
  if (state.phase !== 'play') return false;
  const bed = bedAt(state, index);
  if (!bed.crop) { say(state, 'Nothing to harvest here.', now); return false; }
  if (bed.stage < 3) { say(state, `${CROPS[bed.crop].name} is not ripe yet — keep watering!`, now); return false; }
  state.harvest[bed.crop] += 1;
  state.harvested += 1;
  const name = CROPS[bed.crop].name;
  state.beds[index] = newBed();
  say(state, `Harvested a ${name}! Fill an order to sell it.`, now);
  return true;
}

export function clearBed(state, index, now) {
  if (state.phase !== 'play') return false;
  const bed = bedAt(state, index);
  if (!bed.crop || bed.stage >= 3) return false;
  state.beds[index] = newBed();
  say(state, 'Bed cleared.', now);
  return true;
}

export function refillCan(state, now) {
  if (state.phase !== 'play') return false;
  if (state.can >= CAN_CAPACITY) { say(state, 'The can is already full.', now); return false; }
  state.can = CAN_CAPACITY;
  say(state, 'Can refilled at the well. Glug glug!', now);
  return true;
}

export function buySeed(state, cropKey, now) {
  if (state.phase !== 'play') return false;
  const crop = CROPS[cropKey];
  if (state.coins < crop.seedPrice) { say(state, `Not enough coins for ${crop.name} seeds (${crop.seedPrice}c).`, now); return false; }
  state.coins -= crop.seedPrice;
  state.seeds[cropKey] += 1;
  say(state, `Bought 1 ${crop.name} seed for ${crop.seedPrice} coins.`, now);
  return true;
}

export function orderReward(order) {
  return order.qty * CROPS[order.crop].price + 2;
}

export function deliverOrder(state, orderId, now) {
  if (state.phase !== 'play') return false;
  const order = state.orders.find((o) => o.id === orderId);
  if (!order) return false;
  if (state.harvest[order.crop] < order.qty) {
    say(state, `Need ${order.qty} ${CROPS[order.crop].name} — you have ${state.harvest[order.crop]}.`, now);
    return false;
  }
  state.harvest[order.crop] -= order.qty;
  const reward = orderReward(order);
  state.coins += reward;
  state.earned += reward;
  state.ordersFilled += 1;
  state.justDelivered = order.id;
  state.justDeliveredUntil = now + 1200;
  state.orders = state.orders.filter((o) => o.id !== orderId);
  say(state, `Order filled! +${reward} coins. The customer is delighted!`, now);
  return true;
}

// Dawn: crops with damp soil grow; thirsty ones stall. Orders age.
// Sunflowers lend bees to neighbours. Then a new day begins — or the season ends.
export function endDay(state, rng, now) {
  if (state.phase !== 'play') return false;
  // Bee boost is judged from the garden as dawn breaks, before anything grows.
  const beeBeds = new Set();
  for (let i = 0; i < state.beds.length; i++) {
    const bed = state.beds[i];
    if (bed.crop === 'sunflower' && bed.stage >= 1) {
      for (const n of neighboursOf(i)) beeBeds.add(n);
    }
  }
  for (let i = 0; i < state.beds.length; i++) {
    const bed = state.beds[i];
    if (bed.crop && bed.stage < 3) {
      if (bed.moisture >= GROW_MOISTURE) {
        bed.progress += beeBeds.has(i) ? 2 : 1;
        const need = CROPS[bed.crop].growDays;
        bed.stage = bed.progress >= need ? 3 : Math.floor((bed.progress / need) * 3);
      }
    } else if (bed.crop && bed.stage === 3) {
      bed.readyDays += 1;
    }
    bed.moisture = Math.max(0, bed.moisture - DRY_PER_DAY);
  }
  // Orders age; expired ones are replaced at dawn.
  const kept = [];
  for (const order of state.orders) {
    order.daysLeft -= 1;
    if (order.daysLeft <= 0) {
      state.ordersExpired += 1;
    } else {
      kept.push(order);
    }
  }
  state.orders = kept;
  while (state.orders.length < MAX_ORDERS) {
    state.orders.push(newOrder(state.nextOrderId++, rng));
  }
  // Morning seed delivery: the stall tops every packet up a little.
  for (const key of CROP_KEYS) state.seeds[key] += 1;
  if (state.day >= SEASON_DAYS) {
    state.phase = 'over';
    say(state, 'The season is over!', now);
  } else {
    state.day += 1;
    say(state, `Day ${state.day} — fresh orders at the market stall!`, now);
  }
  return true;
}

export function starsEarned(earned) {
  if (earned >= 150) return 3;
  if (earned >= 110) return 2;
  if (earned >= 60) return 1;
  return 0;
}
