// Petal & Plow — sound: tiny WebAudio blips, synthesized at play time.
// No audio files, no network. Created lazily on the first user gesture.

let ctx = null;

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function blip(freq, dur, type = 'sine', vol = 0.08, slide = 0) {
  const c = ac();
  if (!c) return;
  const t0 = c.currentTime;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dur);
}

export function sfx(name) {
  try {
    if (name === 'plant') blip(320, 0.12, 'triangle', 0.07, -80);
    else if (name === 'water') { blip(520, 0.18, 'sine', 0.06, -220); blip(660, 0.14, 'sine', 0.04, -180); }
    else if (name === 'harvest') { blip(660, 0.1, 'triangle', 0.08); blip(880, 0.16, 'triangle', 0.08); }
    else if (name === 'coin') { blip(990, 0.09, 'square', 0.05); blip(1320, 0.18, 'square', 0.05); }
    else if (name === 'day') { blip(440, 0.15, 'sine', 0.06, 110); blip(554, 0.2, 'sine', 0.06, 110); }
    else if (name === 'pick') blip(740, 0.06, 'sine', 0.05);
  } catch {
    // Sound is garnish; a blocked AudioContext must never break the game.
  }
}
