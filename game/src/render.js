// Petal & Plow — renderer: every pixel on screen, drawn on one canvas.
// Layout: top bar (coins / goal / day), left stall (seeds, can, harvest,
// well), centre beds, right column (orders, season calendar), bottom hints.
// No rules live here, only drawing.

import {
  BED_COLS, BED_GAP_X, BED_GAP_Y, BED_H, BED_ROWS, BED_W, BEDS_X, BEDS_Y,
  CAN_CAPACITY, CROP_KEYS, CROPS, GOAL_COINS, PALETTE, SEASON_DAYS,
  SEASON_NAME, VIEW_H, VIEW_W,
} from './config.js';
import { orderReward, starsEarned } from './sim.js';

export const LAYOUT = {
  seedRows: {},
  canBox: { x: 16, y: 348, w: 216, h: 92 },
  wellBox: { x: 16, y: 452, w: 216, h: 64 },
  harvestRows: {},
  endDayBtn: { x: 1064, y: 12, w: 108, h: 40 },
  restartBtn: { x: 1180, y: 12, w: 84, h: 40 },
  orderCards: {},
  beds: [],
};

for (let i = 0; i < CROP_KEYS.length; i++) {
  LAYOUT.seedRows[CROP_KEYS[i]] = { x: 16, y: 108 + i * 58, w: 216, h: 52 };
  LAYOUT.harvestRows[CROP_KEYS[i]] = { x: 16, y: 556 + i * 30, w: 216, h: 26 };
}
for (let r = 0; r < BED_ROWS; r++) {
  for (let c = 0; c < BED_COLS; c++) {
    LAYOUT.beds.push({
      x: BEDS_X + c * (BED_W + BED_GAP_X),
      y: BEDS_Y + r * (BED_H + BED_GAP_Y),
      w: BED_W,
      h: BED_H,
    });
  }
}
for (let i = 0; i < 3; i++) {
  LAYOUT.orderCards[i] = { x: 1010, y: 108 + i * 118, w: 254, h: 108 };
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, weight = 'bold', align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len / 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// One crop at one growth stage, centred at (cx, baseY) — the soil line.
export function drawCrop(ctx, key, stage, cx, baseY, s, t) {
  const crop = CROPS[key];
  if (stage === 0) {
    ellipse(ctx, cx - 12 * s, baseY - 4 * s, 5 * s, 3.5 * s, crop.fruitDark);
    ellipse(ctx, cx + 10 * s, baseY - 6 * s, 5 * s, 3.5 * s, crop.fruitDark);
    ellipse(ctx, cx, baseY - 2 * s, 5 * s, 3.5 * s, crop.fruit);
    return;
  }
  // Stem
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 5 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  const h = stage === 1 ? 22 : stage === 2 ? 40 : 52;
  ctx.quadraticCurveTo(cx + 4 * s, baseY - h * 0.6 * s, cx, baseY - h * s);
  ctx.stroke();
  if (stage === 1) {
    leaf(ctx, cx, baseY - 12 * s, 20 * s, -0.5, crop.sprout);
    leaf(ctx, cx, baseY - 16 * s, 20 * s, Math.PI + 0.5, crop.sprout);
    return;
  }
  leaf(ctx, cx, baseY - 18 * s, 30 * s, -0.6, crop.leaf);
  leaf(ctx, cx, baseY - 26 * s, 30 * s, Math.PI + 0.6, crop.leaf);
  leaf(ctx, cx, baseY - 34 * s, 24 * s, -1.1, crop.leaf);
  if (stage === 2) {
    ellipse(ctx, cx, baseY - (h + 4) * s, 7 * s, 7 * s, crop.fruit);
    return;
  }
  // Ready: the recognisable fruit.
  const topY = baseY - h * s;
  if (key === 'radish') {
    ellipse(ctx, cx, topY - 6 * s, 17 * s, 19 * s, crop.fruit);
    ellipse(ctx, cx - 6 * s, topY - 12 * s, 6 * s, 8 * s, '#ff7d9c');
    leaf(ctx, cx, topY - 22 * s, 26 * s, -0.7, crop.leaf);
    leaf(ctx, cx, topY - 22 * s, 26 * s, Math.PI + 0.7, crop.leaf);
  } else if (key === 'carrot') {
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.moveTo(cx - 12 * s, topY + 2 * s);
    ctx.quadraticCurveTo(cx, topY + 30 * s, cx + 12 * s, topY + 2 * s);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = crop.fruitDark;
    ctx.fillRect(cx - 10 * s, topY + 4 * s, 20 * s, 3 * s);
    ctx.fillRect(cx - 7 * s, topY + 12 * s, 14 * s, 3 * s);
    leaf(ctx, cx, topY - 2 * s, 28 * s, -0.8, crop.leaf);
    leaf(ctx, cx, topY - 2 * s, 28 * s, Math.PI + 0.8, crop.leaf);
  } else if (key === 'sunflower') {
    for (let p = 0; p < 8; p++) {
      const a = (p / 8) * Math.PI * 2 + t * 0.0002;
      ellipse(ctx, cx + Math.cos(a) * 20 * s, topY - 8 * s + Math.sin(a) * 20 * s, 9 * s, 6 * s, crop.fruit);
    }
    ellipse(ctx, cx, topY - 8 * s, 13 * s, 13 * s, crop.fruitDark);
    ellipse(ctx, cx - 4 * s, topY - 12 * s, 3 * s, 3 * s, '#5d3d22');
    ellipse(ctx, cx + 4 * s, topY - 6 * s, 3 * s, 3 * s, '#5d3d22');
  } else {
    ellipse(ctx, cx, topY + 2 * s, 24 * s, 19 * s, crop.fruit);
    ctx.strokeStyle = crop.fruitDark;
    ctx.lineWidth = 2.5 * s;
    ctx.beginPath();
    ctx.moveTo(cx, topY - 14 * s);
    ctx.quadraticCurveTo(cx - 4 * s, topY + 2 * s, cx, topY + 18 * s);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, topY - 14 * s);
    ctx.quadraticCurveTo(cx + 4 * s, topY + 2 * s, cx, topY + 18 * s);
    ctx.stroke();
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 4 * s;
    ctx.beginPath();
    ctx.moveTo(cx, topY - 14 * s);
    ctx.quadraticCurveTo(cx + 10 * s, topY - 26 * s, cx + 18 * s, topY - 22 * s);
    ctx.stroke();
  }
  // Ready sparkle.
  if (stage === 3) {
    const tw = 0.6 + 0.4 * Math.sin(t * 0.006 + cx);
    ctx.fillStyle = `rgba(255, 255, 255, ${tw})`;
    ctx.font = `${Math.round(16 * s)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('✦', cx + 30 * s, topY - 18 * s);
  }
}

function drawWateringCan(ctx, x, y, s, color = '#2a9d8f') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = color;
  rr(ctx, -16, -12, 34, 24, 6);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(18, -6);
  ctx.lineTo(38, 6);
  ctx.stroke();
  ctx.fillStyle = '#ffd23e';
  ellipse(ctx, 42, 8, 6, 4, '#7ec8e3');
  ctx.strokeStyle = '#e63946';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-16, -8);
  ctx.quadraticCurveTo(-30, -14, -28, 2);
  ctx.stroke();
  ctx.fillStyle = '#fff8e7';
  ellipse(ctx, 2, -4, 8, 5, '#fff8e7');
  ctx.restore();
}

function drawBed(ctx, state, i, t, hover) {
  const bed = state.beds[i];
  const b = LAYOUT.beds[i];
  const thirsty = bed.crop && bed.stage < 3 && bed.moisture < 25;
  // Soil
  ctx.fillStyle = bed.moisture > 40 ? PALETTE.soilWet : PALETTE.soil;
  rr(ctx, b.x, b.y, b.w, b.h, 14);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  rr(ctx, b.x + 6, b.y + b.h - 26, b.w - 12, 20, 8);
  ctx.fill();
  // Fence posts
  ctx.fillStyle = PALETTE.soilDark;
  for (const px of [b.x + 8, b.x + b.w - 14]) {
    ctx.fillRect(px, b.y - 8, 6, 14);
  }
  if (bed.crop) {
    drawCrop(ctx, bed.crop, bed.stage, b.x + b.w / 2, b.y + b.h - 34, 1.05, t);
    text(ctx, CROPS[bed.crop].name.toUpperCase(), b.x + b.w / 2, b.y + 16, 13, '#ffe9c2', 'bold', 'center');
    if (bed.stage === 3) {
      text(ctx, 'READY!', b.x + b.w / 2, b.y + b.h - 10, 13, '#ffd23e', 'bold', 'center');
    } else {
      const need = CROPS[bed.crop].growDays;
      const left = Math.max(1, need - bed.progress);
      text(ctx, thirsty ? 'THIRSTY!' : `${left} dawn${left > 1 ? 's' : ''} to ripe`, b.x + b.w / 2, b.y + b.h - 10, 12, thirsty ? '#ff8fa3' : '#d9c9a8', 'bold', 'center');
    }
  } else {
    text(ctx, 'EMPTY BED', b.x + b.w / 2, b.y + b.h / 2 - 6, 14, '#cbb98f', 'bold', 'center');
  }
  // Moisture bar
  const mw = b.w - 24;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  rr(ctx, b.x + 12, b.y + b.h - 46, mw, 8, 4);
  ctx.fill();
  ctx.fillStyle = bed.moisture >= 25 ? '#4cc9f0' : '#e63946';
  if (bed.moisture > 0) {
    rr(ctx, b.x + 12, b.y + b.h - 46, (mw * bed.moisture) / 100, 8, 4);
    ctx.fill();
  }
  // Thirsty pulse
  if (thirsty) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 0.008);
    ctx.strokeStyle = `rgba(230,57,70,${0.5 + 0.5 * pulse})`;
    ctx.lineWidth = 4;
    rr(ctx, b.x - 2, b.y - 2, b.w + 4, b.h + 4, 16);
    ctx.stroke();
    ellipse(ctx, b.x + b.w - 16, b.y + 16, 13, 13, '#e63946');
    text(ctx, '!', b.x + b.w - 16, b.y + 17, 18, '#ffffff', 'bold', 'center');
  }
  if (hover === i && state.phase === 'play') {
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 3;
    rr(ctx, b.x - 2, b.y - 2, b.w + 4, b.h + 4, 16);
    ctx.stroke();
  }
}

function drawSeedRow(ctx, state, key) {
  const crop = CROPS[key];
  const r = LAYOUT.seedRows[key];
  const selected = state.tool === key;
  ctx.fillStyle = selected ? '#ffe9a8' : PALETTE.panel;
  rr(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  ctx.strokeStyle = selected ? PALETTE.goldDark : PALETTE.panelEdge;
  ctx.lineWidth = selected ? 3 : 1.5;
  rr(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.stroke();
  drawCrop(ctx, key, 2, r.x + 26, r.y + r.h - 8, 0.62, 0);
  text(ctx, crop.name, r.x + 48, r.y + 15, 15, PALETTE.ink);
  text(ctx, `${crop.blurb} · ${crop.growDays}d`, r.x + 48, r.y + 34, 11, PALETTE.inkSoft);
  text(ctx, `×${state.seeds[key]}`, r.x + r.w - 52, r.y + 15, 16, PALETTE.ink, 'bold', 'right');
  // Buy button
  ctx.fillStyle = state.coins >= crop.seedPrice ? '#2a9d8f' : '#b9ac93';
  rr(ctx, r.x + r.w - 46, r.y + r.h - 24, 40, 18, 6);
  ctx.fill();
  text(ctx, `+1 ${crop.seedPrice}c`, r.x + r.w - 26, r.y + r.h - 14, 10, '#ffffff', 'bold', 'center');
  if (selected) text(ctx, '▶ SELECTED', r.x + 48, r.y + 46, 10, PALETTE.goldDark, 'bold');
}

function drawOrderCard(ctx, state, idx, t) {
  const order = state.orders[idx];
  const c = LAYOUT.orderCards[idx];
  if (!order) return;
  const crop = CROPS[order.crop];
  const have = state.harvest[order.crop];
  const fillable = have >= order.qty;
  const flash = state.justDelivered === order.id && t < state.justDeliveredUntil;
  ctx.fillStyle = flash ? '#d8f3dc' : fillable ? '#fff3c4' : PALETTE.panel;
  rr(ctx, c.x, c.y, c.w, c.h, 12);
  ctx.fill();
  ctx.strokeStyle = fillable ? PALETTE.goldDark : PALETTE.panelEdge;
  ctx.lineWidth = fillable ? 3 : 1.5;
  rr(ctx, c.x, c.y, c.w, c.h, 12);
  ctx.stroke();
  drawCrop(ctx, order.crop, 3, c.x + 34, c.y + 78, 0.72, t);
  text(ctx, `${order.qty}× ${crop.name}`, c.x + 62, c.y + 22, 16, PALETTE.ink);
  text(ctx, `You have ${have}`, c.x + 62, c.y + 42, 12, have >= order.qty ? '#2a9d8f' : PALETTE.inkSoft);
  text(ctx, `+${orderReward(order)} coins`, c.x + 62, c.y + 62, 14, PALETTE.goldDark, 'bold');
  // Days-left badge
  ctx.fillStyle = order.daysLeft <= 1 ? '#e63946' : '#2a9d8f';
  rr(ctx, c.x + c.w - 62, c.y + 12, 50, 22, 8);
  ctx.fill();
  text(ctx, `${order.daysLeft}d left`, c.x + c.w - 37, c.y + 24, 11, '#ffffff', 'bold', 'center');
  if (fillable) {
    text(ctx, 'CLICK TO DELIVER ▶', c.x + c.w / 2, c.y + c.h - 14, 12, PALETTE.goldDark, 'bold', 'center');
  } else {
    text(ctx, 'Harvest more first', c.x + c.w / 2, c.y + c.h - 14, 11, PALETTE.inkSoft, 'bold', 'center');
  }
}

function drawCalendar(ctx, state) {
  const x0 = 1010, y0 = 478, cw = 34, ch = 30, gap = 2;
  text(ctx, `SEASON CALENDAR — ${SEASON_NAME}`, x0, y0 - 8, 13, PALETTE.ink);
  for (let d = 1; d <= SEASON_DAYS; d++) {
    const col = (d - 1) % 7;
    const row = Math.floor((d - 1) / 7);
    const x = x0 + col * (cw + gap);
    const y = y0 + 8 + row * (ch + gap);
    const isToday = d === state.day && state.phase === 'play';
    const isPast = d < state.day || state.phase === 'over';
    ctx.fillStyle = isToday ? PALETTE.gold : isPast ? '#c9e7c0' : PALETTE.panel;
    rr(ctx, x, y, cw, ch, 7);
    ctx.fill();
    ctx.strokeStyle = isToday ? PALETTE.goldDark : PALETTE.panelEdge;
    ctx.lineWidth = isToday ? 2.5 : 1;
    rr(ctx, x, y, cw, ch, 7);
    ctx.stroke();
    text(ctx, `${d}`, x + cw / 2, y + ch / 2 + 1, 13, isToday ? '#ffffff' : PALETTE.ink, 'bold', 'center');
    if (isPast) text(ctx, '✓', x + cw - 7, y + 8, 10, '#2a9d8f', 'bold', 'center');
  }
  text(ctx, state.phase === 'over' ? 'Season complete!' : `Day ${state.day} of ${SEASON_DAYS}`, x0, y0 + 8 + 2 * (ch + gap) + 12, 12, PALETTE.inkSoft);
}

function drawBees(ctx, state, t) {
  for (let i = 0; i < state.beds.length; i++) {
    const bed = state.beds[i];
    if (bed.crop !== 'sunflower' || bed.stage < 1) continue;
    const b = LAYOUT.beds[i];
    for (let k = 0; k < 2; k++) {
      const bt = t * 0.001 + i * 2.1 + k * 2.4;
      const bx = b.x + b.w / 2 + Math.sin(bt) * 44;
      const by = b.y + 34 + Math.cos(bt * 1.3) * 12;
      ellipse(ctx, bx, by, 5, 4, '#ffd23e');
      ctx.strokeStyle = '#2b2118';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(bx - 1, by - 3);
      ctx.lineTo(bx - 1, by + 3);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ellipse(ctx, bx - 2, by - 6, 4, 2.5, 'rgba(255,255,255,0.85)');
    }
  }
}

export function render(ctx, state, ui, t) {
  // Sky + grass
  ctx.fillStyle = PALETTE.sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(0, 64, VIEW_W, VIEW_H - 64);
  // Grass speckles
  ctx.fillStyle = PALETTE.grassDark;
  for (let i = 0; i < 40; i++) {
    const gx = ((i * 173) % 1260) + 10;
    const gy = 90 + ((i * 97) % 560);
    ctx.fillRect(gx, gy, 5, 3);
  }
  // Sun
  ctx.fillStyle = '#ffd23e';
  ctx.beginPath();
  ctx.arc(1210, 46, 26, 0, Math.PI * 2);
  ctx.fill();

  // ---- Top bar ----
  ctx.fillStyle = '#2b2118';
  ctx.fillRect(0, 0, VIEW_W, 64);
  text(ctx, '🌻 PETAL & PLOW', 16, 22, 22, '#ffd23e');
  text(ctx, 'Market Garden', 16, 46, 12, '#ffe9c2');
  // Coins
  ellipse(ctx, 268, 32, 15, 15, PALETTE.gold);
  text(ctx, '¢', 268, 33, 16, '#7a4d00', 'bold', 'center');
  text(ctx, `${state.coins}`, 290, 33, 22, '#ffffff');
  text(ctx, 'coins', 290 + `${state.coins}`.length * 13, 36, 12, '#cbb98f');
  // Goal progress
  const gx = 420, gw = 260;
  text(ctx, `GOAL ${GOAL_COINS}c`, gx, 20, 12, '#ffe9c2');
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  rr(ctx, gx, 28, gw, 14, 7);
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  rr(ctx, gx, 28, (gw * Math.min(1, state.earned / GOAL_COINS)), 14, 7);
  ctx.fill();
  text(ctx, `${state.earned}/${GOAL_COINS} coins earned`, gx, 54, 11, '#ffe9c2', 'bold');
  // Day
  text(ctx, `DAY ${state.day} / ${SEASON_DAYS}`, 720, 22, 18, '#ffffff', 'bold');
  text(ctx, `${SEASON_NAME} · ${state.ordersFilled} orders filled`, 720, 44, 12, '#ffe9c2');
  // Buttons
  ctx.fillStyle = '#2a9d8f';
  rr(ctx, LAYOUT.endDayBtn.x, LAYOUT.endDayBtn.y, LAYOUT.endDayBtn.w, LAYOUT.endDayBtn.h, 9);
  ctx.fill();
  text(ctx, 'END DAY ⏾', LAYOUT.endDayBtn.x + 54, LAYOUT.endDayBtn.y + 21, 14, '#ffffff', 'bold', 'center');
  ctx.fillStyle = '#e63946';
  rr(ctx, LAYOUT.restartBtn.x, LAYOUT.restartBtn.y, LAYOUT.restartBtn.w, LAYOUT.restartBtn.h, 9);
  ctx.fill();
  text(ctx, 'RESTART', LAYOUT.restartBtn.x + 42, LAYOUT.restartBtn.y + 21, 13, '#ffffff', 'bold', 'center');

  // ---- Left column ----
  text(ctx, 'SEED STALL  (click to pick)', 16, 92, 13, '#ffffff', 'bold');
  for (const key of CROP_KEYS) drawSeedRow(ctx, state, key);
  // Watering can box
  const cb = LAYOUT.canBox;
  const canSelected = state.tool === 'can';
  ctx.fillStyle = canSelected ? '#ffe9a8' : PALETTE.panel;
  rr(ctx, cb.x, cb.y, cb.w, cb.h, 10);
  ctx.fill();
  ctx.strokeStyle = canSelected ? PALETTE.goldDark : PALETTE.panelEdge;
  ctx.lineWidth = canSelected ? 3 : 1.5;
  rr(ctx, cb.x, cb.y, cb.w, cb.h, 10);
  ctx.stroke();
  drawWateringCan(ctx, cb.x + 34, cb.y + 36, 0.92);
  text(ctx, 'WATERING CAN', cb.x + 66, cb.y + 20, 14, PALETTE.ink);
  text(ctx, `${state.can}/${CAN_CAPACITY} water`, cb.x + 66, cb.y + 40, 12, PALETTE.inkSoft);
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  rr(ctx, cb.x + 66, cb.y + 52, 136, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#4cc9f0';
  rr(ctx, cb.x + 66, cb.y + 52, (136 * state.can) / CAN_CAPACITY, 10, 5);
  ctx.fill();
  text(ctx, canSelected ? '▶ IN HAND — click a bed' : 'Click to pick up (key W)', cb.x + 66, cb.y + 78, 11, canSelected ? PALETTE.goldDark : PALETTE.inkSoft, 'bold');
  // Well
  const wb = LAYOUT.wellBox;
  ctx.fillStyle = '#cfe8ff';
  rr(ctx, wb.x, wb.y, wb.w, wb.h, 10);
  ctx.fill();
  ctx.strokeStyle = '#7ec8e3';
  ctx.lineWidth = 2;
  rr(ctx, wb.x, wb.y, wb.w, wb.h, 10);
  ctx.stroke();
  ellipse(ctx, wb.x + 32, wb.y + 32, 20, 18, '#2a6f97');
  ellipse(ctx, wb.x + 32, wb.y + 32, 13, 11, '#4cc9f0');
  text(ctx, 'WELL — click to refill', wb.x + 62, wb.y + 26, 13, PALETTE.ink, 'bold');
  text(ctx, 'Free, instant, always here', wb.x + 62, wb.y + 44, 11, PALETTE.inkSoft);
  // Harvest basket
  text(ctx, 'HARVEST BASKET', 16, 544, 13, '#ffffff', 'bold');
  for (const key of CROP_KEYS) {
    const r = LAYOUT.harvestRows[key];
    ctx.fillStyle = 'rgba(255,248,231,0.92)';
    rr(ctx, r.x, r.y, r.w, r.h, 7);
    ctx.fill();
    drawCrop(ctx, key, 3, r.x + 18, r.y + r.h - 4, 0.4, t);
    text(ctx, CROPS[key].name, r.x + 34, r.y + 13, 13, PALETTE.ink);
    text(ctx, `× ${state.harvest[key]}`, r.x + r.w - 12, r.y + 13, 14, PALETTE.ink, 'bold', 'right');
  }

  // ---- Beds ----
  text(ctx, 'YOUR GARDEN — click a bed to plant, water or harvest', BEDS_X, 92, 14, '#ffffff', 'bold');
  for (let i = 0; i < state.beds.length; i++) drawBed(ctx, state, i, t, ui.hoverBed);
  drawBees(ctx, state, t);

  // ---- Right column ----
  text(ctx, 'MARKET ORDERS — click to deliver', 1010, 92, 13, '#ffffff', 'bold');
  for (let i = 0; i < 3; i++) drawOrderCard(ctx, state, i, t);
  drawCalendar(ctx, state);
  // Bee tip
  ctx.fillStyle = 'rgba(255,248,231,0.92)';
  rr(ctx, 1010, 592, 254, 52, 10);
  ctx.fill();
  text(ctx, '🐝 TIP: Sunflowers bring bees —', 1022, 610, 12, PALETTE.ink, 'bold');
  text(ctx, 'beds next to one grow 2× faster!', 1022, 630, 12, PALETTE.ink);

  // ---- Bottom bar ----
  ctx.fillStyle = 'rgba(43,33,24,0.85)';
  ctx.fillRect(0, VIEW_H - 34, VIEW_W, 34);
  const msg = t < state.messageUntil ? state.message : 'Keys: 1–4 seeds · W can · H harvest hand · SPACE end day · R restart';
  text(ctx, msg, 16, VIEW_H - 17, 13, '#ffe9c2');
  text(ctx, `Planted ${state.planted} · Watered ${state.watered} · Harvested ${state.harvested}`, VIEW_W - 16, VIEW_H - 17, 12, '#cbb98f', 'bold', 'right');

  // Watering can in hand follows the cursor.
  if (state.tool === 'can' && ui.mouseIn && state.phase === 'play') {
    drawWateringCan(ctx, ui.mouse.x, ui.mouse.y - 8, 1.0);
    ctx.fillStyle = 'rgba(42,157,143,0.9)';
    ctx.font = 'bold 11px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('WATERING', ui.mouse.x, ui.mouse.y + 22);
  }

  // ---- Season-end overlay ----
  if (state.phase === 'over') {
    ctx.fillStyle = 'rgba(20,14,8,0.72)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.fillStyle = PALETTE.panel;
    rr(ctx, 340, 110, 600, 480, 20);
    ctx.fill();
    ctx.strokeStyle = PALETTE.goldDark;
    ctx.lineWidth = 4;
    rr(ctx, 340, 110, 600, 480, 20);
    ctx.stroke();
    text(ctx, '🌻 SEASON COMPLETE! 🌻', 640, 160, 30, PALETTE.ink, 'bold', 'center');
    const stars = starsEarned(state.earned);
    let starLine = '';
    for (let s = 0; s < 3; s++) starLine += s < stars ? '★ ' : '☆ ';
    text(ctx, starLine, 640, 208, 40, PALETTE.goldDark, 'bold', 'center');
    text(ctx, `You earned ${state.earned} coins — goal was ${GOAL_COINS}`, 640, 258, 20, PALETTE.ink, 'bold', 'center');
    text(ctx, state.earned >= GOAL_COINS ? 'Goal smashed! The market loves your garden!' : 'So close — a better plan next season wins it!', 640, 290, 15, PALETTE.inkSoft, 'bold', 'center');
    text(ctx, `Orders filled: ${state.ordersFilled}    Orders expired: ${state.ordersExpired}`, 640, 340, 16, PALETTE.ink, 'bold', 'center');
    text(ctx, `Planted ${state.planted} · Watered ${state.watered} · Harvested ${state.harvested}`, 640, 372, 16, PALETTE.ink, 'bold', 'center');
    text(ctx, `Best crop plan: pumpkins pay most, radishes pay fastest,`, 640, 420, 14, PALETTE.inkSoft, 'bold', 'center');
    text(ctx, `and sunflowers make their neighbours grow twice as fast.`, 640, 444, 14, PALETTE.inkSoft, 'bold', 'center');
    ctx.fillStyle = '#2a9d8f';
    rr(ctx, 520, 486, 240, 52, 12);
    ctx.fill();
    text(ctx, 'PLAY AGAIN  (R)', 640, 513, 18, '#ffffff', 'bold', 'center');
  }
}
