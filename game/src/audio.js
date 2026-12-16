// audio.js — tiny WebAudio synth for Twin Lanterns: a chime on each find, a
// soft thud on a miss, a hint shimmer and a win arpeggio. No audio files.

let ctx = null;
let muted = false;

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = 'sine', gain = 0.16) {
  const ac = ensureCtx();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const env = ac.createGain();
  const t0 = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  env.gain.setValueAtTime(0, t0);
  env.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(env).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

// A bright two-note chime; pitch climbs with the streak.
export function playFind(streak = 0) {
  const base = 660 * Math.pow(2, Math.min(streak, 8) / 12);
  tone(base, 0, 0.28, 'sine', 0.18);
  tone(base * 1.5, 0.07, 0.34, 'sine', 0.15);
  tone(base * 2, 0.14, 0.3, 'triangle', 0.08);
}

export function playMiss() {
  tone(150, 0, 0.22, 'triangle', 0.2);
  tone(105, 0.03, 0.26, 'sine', 0.18);
}

export function playHint() {
  tone(1180, 0, 0.2, 'sine', 0.1);
  tone(1560, 0.09, 0.26, 'sine', 0.09);
}

export function playWin() {
  [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.11, 0.42, 'triangle', 0.16));
}

export function playLose() {
  [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.4, 'triangle', 0.14));
}

export function playTick() {
  tone(980, 0, 0.07, 'square', 0.045);
}
