// game.js — Twin Lanterns rules and wiring: level flow, timer pressure,
// scoring and streaks, hints, mouse + keyboard marking, marker animation,
// overlays, and deterministic screenshot states via ?shot=… query params.

import { LEVELS, buildLevel, PANEL_W, PANEL_H } from './scenes.js';
import { paintPanel } from './paint.js';
import * as sfx from './audio.js';

const GAP = 16;
const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
canvas.width = PANEL_W * 2 + GAP;
canvas.height = PANEL_H;

const el = (id) => document.getElementById(id);
const hud = {
  level: el('hud-level'), scene: el('hud-scene'), counter: el('hud-counter'),
  dots: el('hud-dots'), timerBar: el('timer-bar'), timerText: el('hud-timer'),
  score: el('hud-score'), streak: el('hud-streak'), message: el('hud-message'),
  overlay: el('overlay'), overlayTitle: el('overlay-title'),
  overlayText: el('overlay-text'), overlayBtn: el('overlay-btn'),
  hintBtn: el('btn-hint'), restartBtn: el('btn-restart'), muteBtn: el('btn-mute'),
};

const state = {
  levelIndex: 0,
  level: null,          // { def, left, right, diffs }
  found: new Set(),     // diff indexes found
  foundAt: new Map(),   // diff index -> timestamp for the pop animation
  misses: [],           // { panel, x, y, at }
  score: 0,
  streak: 0,
  bestStreak: 0,
  mistakes: 0,
  hintsUsed: 0,
  timeLeft: 0,
  phase: 'playing',     // playing | complete | over | won
  hint: null,           // { diffIndex, until }
  cursor: { panel: 1, x: PANEL_W / 2, y: PANEL_H / 2, visible: false },
  shakeUntil: 0,
  frozen: false,        // screenshot states hold the timer still
  lastTickSecond: -1,
};

function remaining() { return state.level.diffs.length - state.found.size; }

function loadLevel(index, keepScore = true) {
  state.levelIndex = index;
  state.level = buildLevel(index);
  state.found = new Set();
  state.foundAt = new Map();
  state.misses = [];
  state.streak = 0;
  state.timeLeft = state.level.def.time;
  state.phase = 'playing';
  state.hint = null;
  state.lastTickSecond = -1;
  if (!keepScore) { state.score = 0; state.mistakes = 0; state.hintsUsed = 0; state.bestStreak = 0; }
  hideOverlay();
  say(`Level ${index + 1}: ${state.level.def.name} — find ${state.level.diffs.length} differences!`);
  syncHud();
}

function say(text) { hud.message.textContent = text; }

function syncHud() {
  const total = state.level.diffs.length;
  hud.level.textContent = `Level ${state.levelIndex + 1} / ${LEVELS.length}`;
  hud.scene.textContent = state.level.def.name;
  hud.counter.textContent = remaining() === 0 ? 'All found!' : `${remaining()} to find`;
  hud.dots.textContent = state.level.diffs.map((_, i) => (state.found.has(i) ? '●' : '○')).join(' ');
  hud.score.textContent = `Score ${state.score}`;
  hud.streak.textContent = state.streak >= 2 ? `Streak ×${state.streak}` : '';
  const secs = Math.max(0, Math.ceil(state.timeLeft));
  hud.timerText.textContent = `${secs}s`;
  const frac = Math.max(0, Math.min(1, state.timeLeft / state.level.def.time));
  hud.timerBar.style.width = `${frac * 100}%`;
  hud.timerBar.classList.toggle('low', state.timeLeft <= 15);
  hud.timerText.classList.toggle('low', state.timeLeft <= 15);
}

function showOverlay(title, text, buttonLabel) {
  hud.overlayTitle.textContent = title;
  hud.overlayText.textContent = text;
  hud.overlayBtn.textContent = buttonLabel;
  hud.overlay.classList.add('show');
}
function hideOverlay() { hud.overlay.classList.remove('show'); }

// ------------------------------------------------------------ marking
function markAt(panel, x, y) {
  if (state.phase !== 'playing') return;
  const diffs = state.level.diffs;
  let best = -1;
  let bestDist = Infinity;
  diffs.forEach((d, i) => {
    if (state.found.has(i)) return;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r + 8 && dist < bestDist) { best = i; bestDist = dist; }
  });
  if (best >= 0) {
    state.found.add(best);
    state.foundAt.set(best, performance.now());
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const gained = 100 + (state.streak - 1) * 20;
    state.score += gained;
    if (state.hint && state.hint.diffIndex === best) state.hint = null;
    sfx.playFind(state.streak);
    say(remaining() > 0 ? `Found it! +${gained} — ${remaining()} still hiding.` : 'That was the last one!');
    if (remaining() === 0) finishLevel();
  } else {
    const already = diffs.some((d, i) => state.found.has(i) && Math.hypot(x - d.x, y - d.y) <= d.r + 8);
    if (already) { say('Already marked — keep hunting.'); return; }
    state.mistakes += 1;
    state.streak = 0;
    state.score = Math.max(0, state.score - 25);
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.misses.push({ panel, x, y, at: performance.now() });
    state.shakeUntil = performance.now() + 260;
    sfx.playMiss();
    say('Not a difference — −5s. Look for its twin!');
    if (state.timeLeft <= 0) gameOver();
  }
  syncHud();
}

function useHint() {
  if (state.phase !== 'playing' || remaining() === 0) return;
  const open = state.level.diffs.map((_, i) => i).filter((i) => !state.found.has(i));
  const idx = open[Math.floor(Math.random() * open.length)];
  state.hint = { diffIndex: idx, until: performance.now() + 2200 };
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - 50);
  state.timeLeft = Math.max(0, state.timeLeft - 8);
  sfx.playHint();
  say('Hint: watch the pulsing corner of the scene (−8s).');
  if (state.timeLeft <= 0) gameOver();
  syncHud();
}

function finishLevel() {
  const timeBonus = Math.round(state.timeLeft) * 5;
  state.score += timeBonus;
  if (state.levelIndex === LEVELS.length - 1) {
    state.phase = 'won';
    sfx.playWin();
    showOverlay('🏮 Twin Lanterns lit!',
      `Every scene solved. Final score ${state.score} · best streak ×${state.bestStreak} · ${state.mistakes} misses · ${state.hintsUsed} hints.`,
      'Play again (R)');
  } else {
    state.phase = 'complete';
    sfx.playWin();
    showOverlay(`Level ${state.levelIndex + 1} complete!`,
      `${state.level.def.name} solved with ${Math.ceil(state.timeLeft)}s to spare (+${timeBonus} time bonus). Score ${state.score}.`,
      'Next level (N)');
  }
  syncHud();
}

function gameOver() {
  if (state.phase !== 'playing') return;
  state.phase = 'over';
  sfx.playLose();
  showOverlay('The lanterns went out…',
    `Time up on ${state.level.def.name} with ${remaining()} still hiding — the dashed rings show where they were. Score ${state.score}.`,
    'Retry level (R)');
  syncHud();
}

function advance() {
  if (state.phase === 'complete') loadLevel(state.levelIndex + 1);
  else if (state.phase === 'won') loadLevel(0, false);
  else if (state.phase === 'over') loadLevel(state.levelIndex);
}

// ------------------------------------------------------------ drawing
function drawMarker(x, y, r, pop, missed = false) {
  const scale = missed ? 1 : 1 + 0.45 * Math.exp(-pop * 6) * Math.cos(pop * 14);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = missed ? 'rgba(160,170,190,0.16)' : 'rgba(46,196,182,0.20)';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = missed ? '#aab4c8' : '#2ec4b6';
  if (missed) ctx.setLineDash([7, 6]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.arc(0, 0, r + 5, 0, Math.PI * 2);
  ctx.lineWidth = 2;
  ctx.strokeStyle = missed ? 'rgba(170,180,200,0.6)' : 'rgba(255,255,255,0.85)';
  ctx.stroke();
  if (!missed) { // check tick
    ctx.beginPath();
    ctx.moveTo(-r * 0.42, 0);
    ctx.lineTo(-r * 0.12, r * 0.36);
    ctx.lineTo(r * 0.48, -r * 0.38);
    ctx.lineWidth = 4.4;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
  }
  ctx.restore();
}

function drawPanel(panel, items, now) {
  const ox = panel * (PANEL_W + GAP);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(ox, 0, PANEL_W, PANEL_H, 14);
  ctx.clip();
  ctx.translate(ox, 0);
  paintPanel(ctx, state.level.def.theme, items);
  // hint pulse: a breathing ring around the hinted region
  if (state.hint && now < state.hint.until && state.phase === 'playing') {
    const d = state.level.diffs[state.hint.diffIndex];
    const pulse = 78 + Math.sin(now / 160) * 12;
    ctx.beginPath();
    ctx.arc(d.x, d.y, pulse, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,210,62,0.13)';
    ctx.fill();
    ctx.lineWidth = 3.4;
    ctx.setLineDash([10, 8]);
    ctx.strokeStyle = '#ffd23e';
    ctx.stroke();
    ctx.setLineDash([]);
  }
  state.level.diffs.forEach((d, i) => {
    // Hit radius can be generous (moved objects), but the ring stays tidy.
    const ringR = Math.min(44, Math.max(21, d.r * 0.92));
    if (state.found.has(i)) drawMarker(d.x, d.y, ringR, (now - (state.foundAt.get(i) || now)) / 1000);
    else if (state.phase === 'over') drawMarker(d.x, d.y, ringR, 1, true);
  });
  for (const m of state.misses) {
    if (m.panel !== panel) continue;
    const age = (now - m.at) / 1000;
    if (age > 0.9) continue;
    ctx.save();
    ctx.globalAlpha = 1 - age / 0.9;
    ctx.strokeStyle = '#ff5d47';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    const r = 13;
    ctx.beginPath();
    ctx.moveTo(m.x - r, m.y - r); ctx.lineTo(m.x + r, m.y + r);
    ctx.moveTo(m.x + r, m.y - r); ctx.lineTo(m.x - r, m.y + r);
    ctx.stroke();
    ctx.restore();
  }
  if (state.cursor.visible && state.cursor.panel === panel && state.phase === 'playing') {
    const { x, y } = state.cursor;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(x, y, 17, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#2ec4b6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 26, y); ctx.lineTo(x - 8, y);
    ctx.moveTo(x + 8, y); ctx.lineTo(x + 26, y);
    ctx.moveTo(x, y - 26); ctx.lineTo(x, y - 8);
    ctx.moveTo(x, y + 8); ctx.lineTo(x, y + 26);
    ctx.stroke();
    circleDot(x, y);
  }
  ctx.restore();
  ctx.beginPath();
  ctx.roundRect(ox + 1, 1, PANEL_W - 2, PANEL_H - 2, 14);
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.stroke();
}

function circleDot(x, y) {
  ctx.beginPath();
  ctx.arc(x, y, 2.6, 0, Math.PI * 2);
  ctx.fillStyle = '#ffd23e';
  ctx.fill();
}

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state.phase === 'playing' && !state.frozen) {
    state.timeLeft -= dt;
    const secs = Math.ceil(state.timeLeft);
    if (secs !== state.lastTickSecond) {
      state.lastTickSecond = secs;
      if (secs <= 10 && secs > 0) sfx.playTick();
      syncHud();
    }
    if (state.timeLeft <= 0) { state.timeLeft = 0; gameOver(); }
  }
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  if (now < state.shakeUntil) {
    const k = (state.shakeUntil - now) / 260;
    ctx.translate(Math.sin(now / 18) * 5 * k, Math.cos(now / 23) * 3 * k);
  }
  drawPanel(0, state.level.left, now);
  drawPanel(1, state.level.right, now);
  ctx.restore();
  requestAnimationFrame(frame);
}

// ------------------------------------------------------------ input
canvas.addEventListener('pointerdown', (ev) => {
  const rect = canvas.getBoundingClientRect();
  const px = ((ev.clientX - rect.left) / rect.width) * canvas.width;
  const py = ((ev.clientY - rect.top) / rect.height) * canvas.height;
  const panel = px > PANEL_W + GAP / 2 ? 1 : 0;
  const x = panel === 1 ? px - PANEL_W - GAP : px;
  if (x < 0 || x > PANEL_W || py < 0 || py > PANEL_H) return;
  state.cursor = { panel, x, y: py, visible: false };
  markAt(panel, x, py);
});

const MOVE_KEYS = {
  ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
  a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1],
};
window.addEventListener('keydown', (ev) => {
  const key = ev.key.length === 1 ? ev.key.toLowerCase() : ev.key;
  if (MOVE_KEYS[key]) {
    const step = ev.shiftKey ? 4 : 15;
    const [dx, dy] = MOVE_KEYS[key];
    state.cursor.x = Math.max(8, Math.min(PANEL_W - 8, state.cursor.x + dx * step));
    state.cursor.y = Math.max(8, Math.min(PANEL_H - 8, state.cursor.y + dy * step));
    state.cursor.visible = true;
    ev.preventDefault();
  } else if (key === 'q' || key === 'e') {
    state.cursor.panel = key === 'q' ? 0 : 1;
    state.cursor.visible = true;
  } else if (key === 'Enter' || key === ' ') {
    if (state.phase === 'playing') markAt(state.cursor.panel, state.cursor.x, state.cursor.y);
    else advance();
    ev.preventDefault();
  } else if (key === 'h') useHint();
  else if (key === 'r') { if (state.phase === 'won') loadLevel(0, false); else loadLevel(state.levelIndex); }
  else if (key === 'n') advance();
  else if (key === 'm') toggleMute();
});

function toggleMute() {
  sfx.setMuted(!sfx.isMuted());
  hud.muteBtn.textContent = sfx.isMuted() ? '🔇 Sound off (M)' : '🔊 Sound on (M)';
}
hud.hintBtn.addEventListener('click', useHint);
hud.restartBtn.addEventListener('click', () => loadLevel(state.levelIndex));
hud.muteBtn.addEventListener('click', toggleMute);
hud.overlayBtn.addEventListener('click', advance);

// ------------------------------------------------- screenshot states
// ?shot=cover|harbor|greenhouse|win sets up a deterministic mid-game board
// (timer frozen) so the entry screenshots show real play. Normal loads play.
function applyShot(name) {
  const now = performance.now();
  const presetFound = (indexes) => indexes.forEach((i) => { state.found.add(i); state.foundAt.set(i, now - 4000); });
  state.frozen = true;
  if (name === 'cover') {
    loadLevel(0, false);
    presetFound([0, 3, 5]);
    state.score = 340; state.streak = 3; state.timeLeft = 63;
    say('Found it! +140 — 4 still hiding.');
  } else if (name === 'harbor') {
    loadLevel(1, false);
    presetFound([0, 5]);
    state.score = 1150; state.streak = 2; state.timeLeft = 71;
    state.hint = { diffIndex: 1, until: now + 600000 };
    state.cursor = { panel: 1, x: 300, y: 210, visible: true };
    say('Hint: watch the pulsing corner of the scene (−8s).');
  } else if (name === 'greenhouse') {
    loadLevel(2, false);
    presetFound([0, 2, 4, 7]);
    state.score = 2380; state.streak = 4; state.timeLeft = 41;
    say('Found it! +160 — 4 still hiding.');
  } else if (name === 'observatory') {
    loadLevel(3, false);
    presetFound([1, 4, 6]);
    state.score = 3420; state.streak = 3; state.timeLeft = 52;
    say('Found it! +140 — 6 still hiding.');
  } else if (name === 'win') {
    loadLevel(4, false);
    presetFound(state.level.diffs.map((_, i) => i));
    state.score = 5210; state.bestStreak = 9; state.mistakes = 4; state.hintsUsed = 2;
    state.timeLeft = 37;
    state.phase = 'won';
    say('That was the last one — every twin scene solved!');
    showOverlay('🏮 Twin Lanterns lit!',
      'Every scene solved. Final score 5210 · best streak ×9 · 4 misses · 2 hints.',
      'Play again (R)');
  }
  syncHud();
}

const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) applyShot(shot);
else loadLevel(0, false);
requestAnimationFrame(frame);
