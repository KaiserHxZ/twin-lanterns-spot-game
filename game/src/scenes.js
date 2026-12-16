// scenes.js — the five Twin Lanterns scenes: seeded procedural layouts plus
// the hidden differences planted in the right-hand panel. Each builder lays
// out many look-alike objects (lanterns, buoys, pots, stars, train windows)
// and then mutates a few of them, so every difference hides among twins.

export const PANEL_W = 590;
export const PANEL_H = 470;

// Small deterministic PRNG so both panels — and every screenshot — agree.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const jit = (rng, amt) => (rng() * 2 - 1) * amt;
const pick = (rng, arr) => arr[Math.floor(rng() * arr.length) % arr.length];

// A scene under construction: items plus the mutations for the twin panel.
function stage() {
  const items = [];
  const diffs = [];
  let seq = 0;
  const add = (kind, x, y, s, c, extra = {}) => {
    const item = { id: seq++, kind, x, y, s, c, c2: extra.c2 || null, ch: extra.ch || '', flip: !!extra.flip, rot: extra.rot || 0 };
    items.push(item);
    return item;
  };
  const hide = (item) => diffs.push({ type: 'hide', id: item.id, x: item.x, y: item.y, r: Math.max(24, item.s * 1.15) });
  const recolor = (item, c) => diffs.push({ type: 'color', id: item.id, c, x: item.x, y: item.y, r: Math.max(24, item.s * 1.15) });
  const move = (item, dx, dy) => diffs.push({ type: 'move', id: item.id, dx, dy, x: item.x + dx / 2, y: item.y + dy / 2, r: Math.max(26, item.s * 1.2 + Math.hypot(dx, dy) / 2) });
  const scale = (item, f) => diffs.push({ type: 'scale', id: item.id, f, x: item.x, y: item.y, r: Math.max(24, item.s * 1.2) });
  const letter = (item, ch) => diffs.push({ type: 'letter', id: item.id, ch, x: item.x, y: item.y, r: Math.max(24, item.s * 1.2) });
  const flip = (item) => diffs.push({ type: 'flip', id: item.id, x: item.x, y: item.y, r: Math.max(26, item.s * 1.25) });
  const extra = (kind, x, y, s, c, opts = {}) => diffs.push({ type: 'extra', item: { id: -1 - diffs.length, kind, x, y, s, c, c2: opts.c2 || null, ch: opts.ch || '', flip: !!opts.flip, rot: opts.rot || 0 }, x, y, r: Math.max(24, s * 1.15) });
  return { items, diffs, add, hide, recolor, move, scale, letter, flip, extra };
}

// ---------------------------------------------------------------- scene 1
function buildMarket(rng) {
  const st = stage();
  const warm = ['#ff5d47', '#ffb340', '#ff7ab6', '#ffd23e', '#ff8c42', '#f4536a'];
  // Three sagging strings of small bulbs across the top.
  const bulbs = [];
  for (let row = 0; row < 3; row++) {
    const yBase = 34 + row * 34;
    for (let i = 0; i < 13; i++) {
      const x = 26 + i * 45 + jit(rng, 3);
      const sag = Math.sin((i / 12) * Math.PI) * 16;
      bulbs.push(st.add('bulb', x, yBase + sag, 7, warm[(i + row * 2) % warm.length]));
    }
  }
  // A row of big paper lanterns, the market's namesakes.
  const lanterns = [];
  for (let i = 0; i < 7; i++) {
    lanterns.push(st.add('lantern', 58 + i * 80 + jit(rng, 5), 168 + jit(rng, 9), 30 + rng() * 7, warm[i % warm.length], { c2: '#fff3c4' }));
  }
  // Three stalls with striped awnings, letter signs and crate stacks.
  const signs = [];
  const crates = [];
  const stallCols = ['#c94f4f', '#3e7cb1', '#5a9367'];
  const words = ['TEA', 'RICE', 'SILK'];
  for (let i = 0; i < 3; i++) {
    const x = 105 + i * 195;
    st.add('stall', x, 392, 78, stallCols[i], { c2: '#f6e7c8' });
    signs.push(st.add('sign', x, 322, 30, '#5b3a29', { ch: words[i][0], c2: '#ffe9b0' }));
    for (let k = 0; k < 3; k++) crates.push(st.add('crate', x - 62 + k * 8, 428 - k * 26, 15, pick(rng, ['#a9744f', '#8a5a3b', '#bd8659'])));
    st.add('pot', x + 58, 432, 15, '#7a4a63');
    st.add('lantern', x + 58, 398, 13, warm[(i + 3) % warm.length], { c2: '#fff3c4' });
  }
  // Ground lanterns and bunting flags along the plaza edge.
  const ground = [];
  for (let i = 0; i < 6; i++) ground.push(st.add('lantern', 44 + i * 102 + jit(rng, 8), 452, 11, warm[(i + 1) % warm.length], { c2: '#fff3c4' }));
  for (let i = 0; i < 11; i++) st.add('flag', 34 + i * 53, 262 + Math.sin(i / 10 * Math.PI) * 10, 11, warm[i % warm.length]);

  st.recolor(lanterns[2], '#2ec4b6');            // one lantern turns teal
  st.hide(bulbs[18]);                            // a bulb goes missing
  st.letter(signs[1], 'N');                      // RICE stall sign: R -> N
  st.move(crates[4], 30, 0);                     // a crate slides sideways
  st.extra('lantern', 512, 452, 11, '#ffb340', { c2: '#fff3c4' }); // extra ground lantern
  st.scale(lanterns[5], 0.68);                   // a lantern shrinks
  st.recolor(ground[1], '#7b61c9');              // ground lantern turns violet
  return st;
}

// ---------------------------------------------------------------- scene 2
function buildHarbor(rng) {
  const st = stage();
  const sailCols = ['#f6e7c8', '#e8b4b8', '#a8dadc', '#f4d58d'];
  st.add('sun', 96, 84, 34, '#ffd166');
  const gulls = [];
  for (let i = 0; i < 9; i++) gulls.push(st.add('gull', 60 + rng() * 470, 40 + rng() * 90, 9 + rng() * 5, '#ffffff', { flip: rng() > 0.5 }));
  // Lighthouse on the right rocks.
  const light = st.add('lighthouse', 528, 238, 58, '#e63946', { c2: '#f1faee' });
  const boats = [];
  const flags = [];
  for (let i = 0; i < 4; i++) {
    const x = 84 + i * 118 + jit(rng, 10);
    const y = 268 + (i % 2) * 44 + jit(rng, 6);
    boats.push(st.add('boat', x, y, 42 + rng() * 8, sailCols[i % sailCols.length], { c2: pick(rng, ['#6d4c41', '#455a64', '#7a4a3a']), flip: i % 2 === 1 }));
    flags.push(st.add('flag', x + (i % 2 === 1 ? -6 : 6), y - 74, 10, ['#e63946', '#ffb340', '#2ec4b6', '#ff7ab6'][i]));
  }
  const buoys = [];
  for (let i = 0; i < 7; i++) buoys.push(st.add('buoy', 48 + i * 80 + jit(rng, 9), 392 + (i % 2) * 26, 13, i % 2 ? '#e63946' : '#f4f1de', { c2: i % 2 ? '#f4f1de' : '#e63946' }));
  const crates = [];
  for (let i = 0; i < 5; i++) crates.push(st.add('crate', 60 + i * 34, 448, 14, pick(rng, ['#a9744f', '#8a5a3b', '#bd8659'])));
  for (let i = 0; i < 6; i++) st.add('wave', 70 + i * 92 + jit(rng, 14), 330 + (i % 3) * 34, 17, '#ffffff');

  st.recolor(boats[1], '#8ecae6');               // a sail turns blue
  st.hide(buoys[3]);                             // a buoy vanishes
  st.extra('gull', 300, 66, 11, '#ffffff');      // one more gull
  st.move(boats[3], -34, 6);                     // a boat drifts left
  st.recolor(light, '#3e7cb1');                  // lighthouse stripes turn blue
  st.recolor(flags[2], '#ffd23e');               // a mast flag changes colour
  st.scale(crates[2], 1.45);                     // a dock crate grows
  st.scale(st.items[0], 0.72);                   // the sun shrinks
  return st;
}

// ---------------------------------------------------------------- scene 3
function buildGreenhouse(rng) {
  const st = stage();
  const leafCols = ['#4c956c', '#74c69d', '#2d6a4f', '#95d5b2'];
  const bloomCols = ['#ff7ab6', '#ffd23e', '#ff5d47', '#c77dff', '#ff9e6d'];
  const pots = [];
  const plants = [];
  const tags = [];
  // Three long shelves crowded with potted plants.
  for (let row = 0; row < 3; row++) {
    const y = 168 + row * 104;
    for (let i = 0; i < 8; i++) {
      const x = 52 + i * 70 + jit(rng, 6);
      plants.push(st.add('plant', x, y - 26, 20 + rng() * 7, leafCols[(i + row) % leafCols.length], { c2: bloomCols[(i * 2 + row) % bloomCols.length] }));
      pots.push(st.add('pot', x, y, 15, pick(rng, ['#b5654a', '#9c6644', '#c17c5e', '#7f5539'])));
      if ((i + row) % 3 === 0) tags.push(st.add('sign', x + 17, y + 4, 11, '#f6e7c8', { ch: 'ABCDEFGH'[(i + row * 3) % 8], c2: '#5b3a29' }));
    }
  }
  // Hanging planters along the glass roof.
  const hangers = [];
  for (let i = 0; i < 5; i++) hangers.push(st.add('hangplant', 74 + i * 112 + jit(rng, 8), 66 + (i % 2) * 18, 19, leafCols[i % leafCols.length], { c2: bloomCols[i % bloomCols.length] }));
  const cans = [];
  for (let i = 0; i < 3; i++) cans.push(st.add('can', 110 + i * 190 + jit(rng, 14), 448, 17, ['#3e7cb1', '#c94f4f', '#5a9367'][i], { flip: i === 1 }));
  const flies = [];
  for (let i = 0; i < 6; i++) flies.push(st.add('butterfly', 70 + rng() * 450, 96 + rng() * 280, 11 + rng() * 4, bloomCols[i % bloomCols.length], { flip: rng() > 0.5 }));

  // One plant's blossoms turn teal (the 'bloom' mutation recolours c2).
  st.diffs.push({ type: 'bloom', id: plants[9].id, c: '#2ec4b6', x: plants[9].x, y: plants[9].y - 8, r: 26 });
  st.hide(pots[14]);                             // a pot is gone (plant floats — spot it!)
  st.extra('butterfly', 428, 128, 12, '#ffd23e');
  st.move(cans[0], 44, 0);                       // watering can slides over
  st.scale(plants[19], 0.62);                    // a plant shrinks
  st.letter(tags[2], 'Q');                       // a plant tag changes letter
  st.recolor(hangers[3], '#c77dff');             // hanging planter turns violet
  st.recolor(flies[1], '#2ec4b6');               // a butterfly changes colour
  return st;
}

// ---------------------------------------------------------------- scene 4
function buildObservatory(rng) {
  const st = stage();
  const stars = [];
  for (let i = 0; i < 70; i++) stars.push(st.add('star', 16 + rng() * 558, 14 + rng() * 250, 2.4 + rng() * 3.4, rng() > 0.85 ? '#ffe9b0' : '#ffffff'));
  const bright = st.add('star', 188, 74, 8, '#ffe9b0');
  const moon = st.add('moon', 492, 76, 30, '#f6e7c8');
  const domes = [];
  domes.push(st.add('dome', 150, 330, 66, '#8d99ae', { c2: '#ffd166' }));
  domes.push(st.add('dome', 448, 348, 50, '#7d8aa0', { c2: '#ffd166' }));
  const scopes = [];
  for (let i = 0; i < 3; i++) scopes.push(st.add('telescope', 96 + i * 196 + jit(rng, 16), 418, 30, ['#c94f4f', '#3e7cb1', '#e0a458'][i], { flip: i === 1 }));
  const pines = [];
  for (let i = 0; i < 11; i++) pines.push(st.add('pine', 30 + i * 54 + jit(rng, 7), 452 - (i % 3) * 7, 24 + rng() * 10, pick(rng, ['#1d4a38', '#265c46', '#173d2e'])));
  const lamps = [];
  for (let i = 0; i < 5; i++) lamps.push(st.add('lamp', 70 + i * 114, 404 + (i % 2) * 16, 15, '#ffd166'));
  const posts = [];
  for (let i = 0; i < 9; i++) posts.push(st.add('post', 44 + i * 63, 382, 12, '#6d4c41'));

  st.hide(bright);                               // the brightest star is out
  st.scale(moon, 0.74);                          // the moon shrinks
  st.flip(scopes[0]);                            // a telescope points the other way
  st.hide(pines[6]);                             // a pine is missing
  st.recolor(lamps[2], '#ff7ab6');               // a path lamp glows pink
  st.diffs.push({ type: 'bloom', id: domes[1].id, c: '#2b3a55', x: domes[1].x, y: domes[1].y + 16, r: 28 }); // dome window goes dark
  st.extra('comet', 330, 58, 15, '#a8dadc');     // a comet appears
  st.move(posts[4], 26, 0);                      // a fence post shifts
  st.recolor(stars[12], '#ff7ab6');              // one star turns pink (bigger via scale twin)
  st.diffs[st.diffs.length - 1].r = 22;
  return st;
}

// ---------------------------------------------------------------- scene 5
function buildPlatform(rng) {
  const st = stage();
  const clock = st.add('clock', 295, 74, 30, '#f4f1de', { c2: '#2b3a55', rot: 0.9 });
  const signs = [];
  signs.push(st.add('sign', 96, 78, 34, '#2b3a55', { ch: 'N', c2: '#f4f1de' }));
  signs.push(st.add('sign', 494, 78, 34, '#2b3a55', { ch: 'S', c2: '#f4f1de' }));
  // The train: two cars of lit windows.
  const windows = [];
  for (let car = 0; car < 2; car++) {
    st.add('traincar', 152 + car * 288, 252, 138, car ? '#3e5c76' : '#46617c', { c2: '#d9e6f2' });
    for (let i = 0; i < 5; i++) {
      windows.push(st.add('window', 62 + car * 288 + i * 52, 224, 17, rng() > 0.25 ? '#ffd166' : '#9fc5e8'));
    }
  }
  const lamps = [];
  for (let i = 0; i < 4; i++) lamps.push(st.add('lamp', 66 + i * 154, 356, 17, '#ffe9b0'));
  const cases = [];
  const caseCols = ['#c94f4f', '#3e7cb1', '#5a9367', '#e0a458', '#7b61c9'];
  for (let i = 0; i < 5; i++) cases.push(st.add('suitcase', 84 + i * 106 + jit(rng, 12), 442, 19, caseCols[i]));
  const snowman = st.add('snowman', 528, 408, 30, '#ffffff', { c2: '#e63946' });
  const benches = [];
  for (let i = 0; i < 3; i++) benches.push(st.add('bench', 128 + i * 172, 398, 34, '#6d4c41'));
  const wreaths = [];
  for (let i = 0; i < 3; i++) wreaths.push(st.add('wreath', 128 + i * 168, 140, 16, '#2d6a4f', { c2: '#e63946' }));
  for (let i = 0; i < 46; i++) st.add('snowdot', 12 + rng() * 566, 12 + rng() * 430, 2 + rng() * 2.6, '#ffffff');

  st.recolor(windows[3], '#9fc5e8');             // a lit window goes dark-blue
  st.letter(signs[0], 'M');                      // platform sign N -> M
  st.recolor(cases[2], '#ff7ab6');               // a suitcase turns pink
  st.recolor(lamps[1], '#5b6b82');               // a platform lamp is out
  st.diffs.push({ type: 'bloom', id: snowman.id, c: '#2ec4b6', x: snowman.x, y: snowman.y - 6, r: 28 }); // scarf turns teal
  st.diffs.push({ type: 'spin', id: clock.id, rot: 2.4, x: clock.x, y: clock.y, r: 34 }); // clock hands move
  st.extra('wreath', 466, 140, 16, '#2d6a4f', { c2: '#e63946' });
  st.move(benches[1], 38, 0);                    // a bench slides
  st.hide(windows[7]);                           // a window is missing entirely
  st.scale(snowman, 0.78);                       // the snowman shrinks a little
  return st;
}

export const LEVELS = [
  { name: 'Lantern Night Market', theme: 'market', seed: 1101, time: 100, build: buildMarket },
  { name: 'Harbor at Dawn', theme: 'harbor', seed: 2202, time: 95, build: buildHarbor },
  { name: 'The Glass Greenhouse', theme: 'greenhouse', seed: 3303, time: 90, build: buildGreenhouse },
  { name: 'Observatory Hill', theme: 'observatory', seed: 4404, time: 85, build: buildObservatory },
  { name: 'Snowy Train Platform', theme: 'platform', seed: 5505, time: 80, build: buildPlatform },
];

// Build both panels for a level: left is the original, right carries the
// planted differences. Returns items for each side plus the diff list.
export function buildLevel(index) {
  const def = LEVELS[index];
  const st = def.build(mulberry32(def.seed));
  const right = st.items.map((it) => ({ ...it }));
  const byId = new Map(right.map((it) => [it.id, it]));
  for (const d of st.diffs) {
    if (d.type === 'extra') { right.push({ ...d.item }); continue; }
    const it = byId.get(d.id);
    if (!it) continue;
    if (d.type === 'hide') it.hidden = true;
    if (d.type === 'color') it.c = d.c;
    if (d.type === 'bloom') it.c2 = d.c;
    if (d.type === 'move') { it.x += d.dx; it.y += d.dy; }
    if (d.type === 'scale') it.s *= d.f;
    if (d.type === 'letter') it.ch = d.ch;
    if (d.type === 'flip') it.flip = !it.flip;
    if (d.type === 'spin') it.rot = d.rot;
  }
  return { def, left: st.items, right: right.filter((it) => !it.hidden), diffs: st.diffs };
}
