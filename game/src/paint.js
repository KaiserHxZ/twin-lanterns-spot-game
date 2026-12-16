// paint.js — every brush stroke of Twin Lanterns: theme backdrops for the
// five scenes and one small painter per object kind. Pure canvas, no images.

import { PANEL_W, PANEL_H } from './scenes.js';

function grad(ctx, top, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

function circle(ctx, x, y, r, color) { ellipse(ctx, x, y, r, r, color); }

function roundRect(ctx, x, y, w, h, r, color) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = color;
  ctx.fill();
}

function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

// ------------------------------------------------------------- backdrops
export function paintBackdrop(ctx, theme) {
  if (theme === 'market') {
    grad(ctx, '#1d1b4b', '#4a2c6d');
    ctx.fillStyle = '#241a45'; // rooftop silhouettes
    for (let i = 0; i < 6; i++) ctx.fillRect(i * 102 - 10, 196 - (i % 3) * 26, 96, 190);
    ctx.fillStyle = '#2e2154';
    ctx.fillRect(0, 404, PANEL_W, PANEL_H - 404); // plaza
    ctx.fillStyle = 'rgba(255,214,140,0.10)';
    for (let i = 0; i < 8; i++) ctx.fillRect(i * 78 + 8, 418 + (i % 2) * 26, 52, 5);
    ctx.strokeStyle = 'rgba(20,14,40,0.85)';
    ctx.lineWidth = 2;
    for (let row = 0; row < 3; row++) { // bulb strings
      ctx.beginPath();
      ctx.moveTo(8, 26 + row * 34);
      ctx.quadraticCurveTo(PANEL_W / 2, 66 + row * 34, PANEL_W - 8, 26 + row * 34);
      ctx.stroke();
    }
    ctx.beginPath(); // bunting line
    ctx.moveTo(14, 252);
    ctx.quadraticCurveTo(PANEL_W / 2, 282, PANEL_W - 14, 252);
    ctx.stroke();
  } else if (theme === 'harbor') {
    grad(ctx, '#f7c59f', '#f2e3c9');
    ctx.fillStyle = '#7fb3c8'; // sea
    ctx.fillRect(0, 300, PANEL_W, PANEL_H - 300);
    ctx.fillStyle = '#679db4';
    for (let i = 0; i < 5; i++) ctx.fillRect(0, 316 + i * 30, PANEL_W, 7);
    ctx.fillStyle = '#8a6a4f'; // dock
    ctx.fillRect(0, 434, 300, 36);
    ctx.fillStyle = '#75573f';
    for (let i = 0; i < 7; i++) ctx.fillRect(12 + i * 42, 434, 5, 36);
    ctx.fillStyle = '#5d6d7e'; // lighthouse rocks
    ctx.beginPath();
    ctx.moveTo(468, 470); ctx.lineTo(500, 356); ctx.lineTo(556, 344); ctx.lineTo(590, 380); ctx.lineTo(590, 470);
    ctx.closePath(); ctx.fill();
  } else if (theme === 'greenhouse') {
    grad(ctx, '#dff3e4', '#b7dfc2');
    ctx.strokeStyle = 'rgba(90,140,110,0.55)'; // glass panes
    ctx.lineWidth = 3;
    for (let i = 0; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(i * 98, 0); ctx.lineTo(i * 98, 410); ctx.stroke(); }
    for (let i = 0; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(0, i * 102); ctx.lineTo(PANEL_W, i * 102); ctx.stroke(); }
    ctx.fillStyle = '#8a6a4f'; // shelves
    for (let row = 0; row < 3; row++) ctx.fillRect(14, 182 + row * 104, PANEL_W - 28, 9);
    ctx.fillStyle = '#a9835f'; // floor
    ctx.fillRect(0, 424, PANEL_W, PANEL_H - 424);
  } else if (theme === 'observatory') {
    grad(ctx, '#0b1026', '#24304f');
    ctx.fillStyle = '#16281f'; // hill
    ctx.beginPath();
    ctx.moveTo(0, 470); ctx.quadraticCurveTo(295, 316, 590, 470);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1d3529';
    ctx.beginPath();
    ctx.moveTo(0, 470); ctx.quadraticCurveTo(295, 372, 590, 470);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#6d4c41'; // fence rails
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(20, 376); ctx.lineTo(570, 376); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(20, 392); ctx.lineTo(570, 392); ctx.stroke();
  } else if (theme === 'platform') {
    grad(ctx, '#33415e', '#5b6b8c');
    ctx.fillStyle = '#2b3a55'; // station wall band
    ctx.fillRect(0, 0, PANEL_W, 118);
    ctx.fillStyle = '#e8eef7'; // snowy roofline
    ctx.fillRect(0, 112, PANEL_W, 10);
    ctx.fillStyle = '#4a5568'; // platform
    ctx.fillRect(0, 352, PANEL_W, PANEL_H - 352);
    ctx.fillStyle = '#eef3fa'; // snow on the platform
    ctx.fillRect(0, 352, PANEL_W, 12);
    ctx.fillStyle = 'rgba(238,243,250,0.5)';
    for (let i = 0; i < 6; i++) ellipse(ctx, 60 + i * 100, 428 + (i % 2) * 22, 44, 8, 'rgba(238,243,250,0.35)');
  }
}

// ------------------------------------------------------------- objects
const PAINTERS = {
  bulb(ctx, it) {
    glow(ctx, it.x, it.y, it.s * 2.6, 'rgba(255,205,110,0.35)');
    circle(ctx, it.x, it.y, it.s, it.c);
    circle(ctx, it.x - it.s * 0.3, it.y - it.s * 0.3, it.s * 0.32, 'rgba(255,255,255,0.75)');
  },
  lantern(ctx, it) {
    glow(ctx, it.x, it.y, it.s * 1.9, 'rgba(255,190,90,0.30)');
    ctx.strokeStyle = 'rgba(20,14,40,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(it.x, it.y - it.s * 1.7); ctx.lineTo(it.x, it.y - it.s * 0.95); ctx.stroke();
    ellipse(ctx, it.x, it.y, it.s * 0.82, it.s, it.c);
    ctx.strokeStyle = 'rgba(0,0,0,0.22)';
    ctx.lineWidth = 1.6;
    for (const f of [-0.55, -0.28, 0, 0.28, 0.55]) {
      ctx.beginPath();
      ctx.ellipse(it.x, it.y, Math.abs(f) * it.s * 1.5 + 1, it.s, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ellipse(ctx, it.x, it.y, it.s * 0.4, it.s * 0.55, it.c2 || '#fff3c4');
    roundRect(ctx, it.x - it.s * 0.34, it.y - it.s * 1.12, it.s * 0.68, it.s * 0.24, 3, '#5b3a29');
    ctx.strokeStyle = '#e63946';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(it.x, it.y + it.s); ctx.lineTo(it.x, it.y + it.s * 1.42); ctx.stroke();
  },
  stall(ctx, it) {
    roundRect(ctx, it.x - it.s, it.y - 6, it.s * 2, 58, 5, '#7a5238'); // counter body
    ctx.fillStyle = '#5b3a29';
    ctx.fillRect(it.x - it.s, it.y - 6, it.s * 2, 10);
    for (let i = 0; i < 6; i++) { // striped awning
      ctx.fillStyle = i % 2 ? it.c2 : it.c;
      ctx.beginPath();
      const x0 = it.x - it.s - 8 + i * ((it.s * 2 + 16) / 6);
      ctx.moveTo(x0, it.y - 52);
      ctx.lineTo(x0 + (it.s * 2 + 16) / 6, it.y - 52);
      ctx.lineTo(x0 + (it.s * 2 + 16) / 6 - 6, it.y - 84);
      ctx.lineTo(x0 + 6, it.y - 84);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,233,176,0.9)'; // wares on the counter
    for (let i = 0; i < 5; i++) circle(ctx, it.x - it.s + 18 + i * 30, it.y - 14, 8, ['#ffb340', '#ff7ab6', '#95d5b2', '#ffd23e', '#ff8c42'][i]);
  },
  sign(ctx, it) {
    roundRect(ctx, it.x - it.s * 0.72, it.y - it.s * 0.72, it.s * 1.44, it.s * 1.44, 6, it.c);
    ctx.strokeStyle = it.c2 || '#ffe9b0';
    ctx.lineWidth = 2.4;
    ctx.strokeRect(it.x - it.s * 0.58, it.y - it.s * 0.58, it.s * 1.16, it.s * 1.16);
    ctx.fillStyle = it.c2 || '#ffe9b0';
    ctx.font = `bold ${Math.round(it.s * 0.95)}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(it.ch, it.x, it.y + 1);
  },
  crate(ctx, it) {
    roundRect(ctx, it.x - it.s, it.y - it.s * 0.8, it.s * 2, it.s * 1.6, 3, it.c);
    ctx.strokeStyle = 'rgba(60,38,20,0.65)';
    ctx.lineWidth = 2;
    ctx.strokeRect(it.x - it.s, it.y - it.s * 0.8, it.s * 2, it.s * 1.6);
    ctx.beginPath();
    ctx.moveTo(it.x - it.s, it.y - it.s * 0.8); ctx.lineTo(it.x + it.s, it.y + it.s * 0.8);
    ctx.moveTo(it.x + it.s, it.y - it.s * 0.8); ctx.lineTo(it.x - it.s, it.y + it.s * 0.8);
    ctx.stroke();
  },
  pot(ctx, it) {
    ctx.fillStyle = it.c;
    ctx.beginPath();
    ctx.moveTo(it.x - it.s, it.y - it.s * 0.7);
    ctx.lineTo(it.x + it.s, it.y - it.s * 0.7);
    ctx.lineTo(it.x + it.s * 0.72, it.y + it.s * 0.85);
    ctx.lineTo(it.x - it.s * 0.72, it.y + it.s * 0.85);
    ctx.closePath(); ctx.fill();
    roundRect(ctx, it.x - it.s * 1.08, it.y - it.s * 0.95, it.s * 2.16, it.s * 0.42, 3, it.c);
  },
  flag(ctx, it) {
    const dir = it.flip ? -1 : 1;
    ctx.strokeStyle = 'rgba(40,30,20,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(it.x, it.y - it.s); ctx.lineTo(it.x, it.y + it.s * 1.2); ctx.stroke();
    ctx.fillStyle = it.c;
    ctx.beginPath();
    ctx.moveTo(it.x, it.y - it.s);
    ctx.lineTo(it.x + dir * it.s * 1.7, it.y - it.s * 0.45);
    ctx.lineTo(it.x, it.y + it.s * 0.1);
    ctx.closePath(); ctx.fill();
  },
  sun(ctx, it) {
    glow(ctx, it.x, it.y, it.s * 2.4, 'rgba(255,209,102,0.45)');
    circle(ctx, it.x, it.y, it.s, it.c);
    circle(ctx, it.x, it.y, it.s * 0.78, '#ffe29a');
  },
  gull(ctx, it) {
    const dir = it.flip ? -1 : 1;
    ctx.strokeStyle = it.c;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(it.x - dir * it.s, it.y);
    ctx.quadraticCurveTo(it.x - dir * it.s * 0.4, it.y - it.s * 0.8, it.x, it.y);
    ctx.quadraticCurveTo(it.x + dir * it.s * 0.4, it.y - it.s * 0.8, it.x + dir * it.s, it.y);
    ctx.stroke();
  },
  lighthouse(ctx, it) {
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 ? it.c2 : it.c;
      const w = it.s * (0.62 - i * 0.07);
      ctx.fillRect(it.x - w / 2, it.y + it.s - (i + 1) * it.s * 0.62, w, it.s * 0.62);
    }
    roundRect(ctx, it.x - it.s * 0.3, it.y - it.s * 1.62, it.s * 0.6, it.s * 0.5, 4, '#2b3a55');
    glow(ctx, it.x, it.y - it.s * 1.37, it.s * 0.9, 'rgba(255,233,160,0.55)');
    circle(ctx, it.x, it.y - it.s * 1.37, it.s * 0.17, '#ffe9a0');
    ctx.fillStyle = '#2b3a55';
    ctx.beginPath();
    ctx.moveTo(it.x - it.s * 0.42, it.y - it.s * 1.62);
    ctx.lineTo(it.x, it.y - it.s * 2.05);
    ctx.lineTo(it.x + it.s * 0.42, it.y - it.s * 1.62);
    ctx.closePath(); ctx.fill();
  },
  boat(ctx, it) {
    const dir = it.flip ? -1 : 1;
    ctx.strokeStyle = '#5b3a29';
    ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(it.x, it.y - it.s * 1.5); ctx.lineTo(it.x, it.y + it.s * 0.3); ctx.stroke();
    ctx.fillStyle = it.c; // mainsail
    ctx.beginPath();
    ctx.moveTo(it.x + dir * 3, it.y - it.s * 1.45);
    ctx.lineTo(it.x + dir * it.s * 0.95, it.y + it.s * 0.22);
    ctx.lineTo(it.x + dir * 3, it.y + it.s * 0.22);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; // jib
    ctx.beginPath();
    ctx.moveTo(it.x - dir * 3, it.y - it.s * 1.3);
    ctx.lineTo(it.x - dir * it.s * 0.7, it.y + it.s * 0.22);
    ctx.lineTo(it.x - dir * 3, it.y + it.s * 0.22);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = it.c2 || '#6d4c41'; // hull
    ctx.beginPath();
    ctx.moveTo(it.x - it.s * 1.05, it.y + it.s * 0.3);
    ctx.lineTo(it.x + it.s * 1.05, it.y + it.s * 0.3);
    ctx.lineTo(it.x + it.s * 0.72, it.y + it.s * 0.78);
    ctx.lineTo(it.x - it.s * 0.72, it.y + it.s * 0.78);
    ctx.closePath(); ctx.fill();
  },
  buoy(ctx, it) {
    ellipse(ctx, it.x, it.y + it.s * 0.75, it.s * 1.25, it.s * 0.3, 'rgba(255,255,255,0.45)');
    ctx.fillStyle = it.c;
    ctx.beginPath();
    ctx.moveTo(it.x - it.s * 0.8, it.y + it.s * 0.7);
    ctx.lineTo(it.x, it.y - it.s);
    ctx.lineTo(it.x + it.s * 0.8, it.y + it.s * 0.7);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = it.c2 || '#f4f1de';
    ctx.fillRect(it.x - it.s * 0.52, it.y - it.s * 0.05, it.s * 1.04, it.s * 0.34);
    circle(ctx, it.x, it.y - it.s * 1.05, it.s * 0.26, it.c2 || '#f4f1de');
  },
  wave(ctx, it) {
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(it.x - it.s, it.y);
    ctx.quadraticCurveTo(it.x - it.s * 0.4, it.y - it.s * 0.55, it.x, it.y);
    ctx.quadraticCurveTo(it.x + it.s * 0.4, it.y - it.s * 0.55, it.x + it.s, it.y);
    ctx.stroke();
  },
  plant(ctx, it) {
    ctx.strokeStyle = it.c;
    ctx.lineWidth = 3;
    for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) {
      ctx.beginPath();
      ctx.moveTo(it.x, it.y + it.s * 0.7);
      ctx.quadraticCurveTo(it.x + Math.sin(a) * it.s, it.y, it.x + Math.sin(a) * it.s * 1.25, it.y - Math.cos(a) * it.s * 0.95);
      ctx.stroke();
      ellipse(ctx, it.x + Math.sin(a) * it.s * 1.25, it.y - Math.cos(a) * it.s * 0.95, it.s * 0.34, it.s * 0.2, it.c);
    }
    for (const [dx, dy] of [[-0.5, -0.55], [0.15, -0.95], [0.62, -0.4]]) {
      circle(ctx, it.x + dx * it.s, it.y + dy * it.s, it.s * 0.3, it.c2 || '#ff7ab6');
      circle(ctx, it.x + dx * it.s, it.y + dy * it.s, it.s * 0.13, '#fff3c4');
    }
  },
  hangplant(ctx, it) {
    ctx.strokeStyle = 'rgba(70,90,70,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(it.x, 0); ctx.lineTo(it.x, it.y - it.s * 0.4); ctx.stroke();
    ellipse(ctx, it.x, it.y, it.s * 1.05, it.s * 0.62, it.c);
    for (const dx of [-0.8, -0.35, 0.1, 0.55, 0.9]) {
      ctx.strokeStyle = it.c;
      ctx.beginPath();
      ctx.moveTo(it.x + dx * it.s, it.y + it.s * 0.3);
      ctx.quadraticCurveTo(it.x + dx * it.s * 1.2, it.y + it.s * 1.1, it.x + dx * it.s, it.y + it.s * 1.7);
      ctx.stroke();
    }
    circle(ctx, it.x - it.s * 0.4, it.y - it.s * 0.15, it.s * 0.26, it.c2 || '#ff7ab6');
    circle(ctx, it.x + it.s * 0.45, it.y + it.s * 0.1, it.s * 0.26, it.c2 || '#ff7ab6');
  },
  can(ctx, it) {
    const dir = it.flip ? -1 : 1;
    roundRect(ctx, it.x - it.s * 0.8, it.y - it.s * 0.55, it.s * 1.6, it.s * 1.15, 5, it.c);
    ctx.strokeStyle = it.c;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(it.x + dir * it.s * 0.7, it.y + it.s * 0.2);
    ctx.lineTo(it.x + dir * it.s * 1.55, it.y - it.s * 0.75);
    ctx.stroke();
    circle(ctx, it.x + dir * it.s * 1.6, it.y - it.s * 0.82, it.s * 0.3, it.c);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(it.x - dir * it.s * 0.55, it.y - it.s * 0.2, it.s * 0.55, Math.PI * 0.5, Math.PI * 1.6, dir < 0);
    ctx.stroke();
  },
  butterfly(ctx, it) {
    const dir = it.flip ? -1 : 1;
    ellipse(ctx, it.x - it.s * 0.55, it.y - it.s * 0.3, it.s * 0.62, it.s * 0.42, it.c);
    ellipse(ctx, it.x + it.s * 0.55, it.y - it.s * 0.3, it.s * 0.62, it.s * 0.42, it.c);
    ellipse(ctx, it.x - it.s * 0.45, it.y + it.s * 0.35, it.s * 0.48, it.s * 0.34, it.c);
    ellipse(ctx, it.x + it.s * 0.45, it.y + it.s * 0.35, it.s * 0.48, it.s * 0.34, it.c);
    ellipse(ctx, it.x, it.y, it.s * 0.16, it.s * 0.62, '#3a2c4a');
    ctx.strokeStyle = '#3a2c4a';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(it.x, it.y - it.s * 0.55);
    ctx.quadraticCurveTo(it.x + dir * it.s * 0.5, it.y - it.s * 1.05, it.x + dir * it.s * 0.8, it.y - it.s * 0.95);
    ctx.stroke();
  },
  star(ctx, it) {
    if (it.s > 5) glow(ctx, it.x, it.y, it.s * 3, 'rgba(255,233,176,0.4)');
    ctx.fillStyle = it.c;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const r = i % 2 ? it.s * 0.38 : it.s;
      const px = it.x + Math.cos(a) * r;
      const py = it.y + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();
  },
  moon(ctx, it) {
    glow(ctx, it.x, it.y, it.s * 2.2, 'rgba(246,231,200,0.35)');
    circle(ctx, it.x, it.y, it.s, it.c);
    circle(ctx, it.x - it.s * 0.35, it.y - it.s * 0.2, it.s * 0.16, 'rgba(190,170,130,0.55)');
    circle(ctx, it.x + it.s * 0.3, it.y + it.s * 0.35, it.s * 0.12, 'rgba(190,170,130,0.55)');
    circle(ctx, it.x + it.s * 0.45, it.y - it.s * 0.4, it.s * 0.1, 'rgba(190,170,130,0.5)');
  },
  comet(ctx, it) {
    const g = ctx.createLinearGradient(it.x, it.y, it.x - it.s * 4.4, it.y + it.s * 1.7);
    g.addColorStop(0, 'rgba(200,240,255,0.95)');
    g.addColorStop(1, 'rgba(200,240,255,0)');
    ctx.strokeStyle = g;
    ctx.lineWidth = it.s * 0.55;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(it.x, it.y);
    ctx.lineTo(it.x - it.s * 4.4, it.y + it.s * 1.7);
    ctx.stroke();
    circle(ctx, it.x, it.y, it.s * 0.42, '#eaf9ff');
  },
  dome(ctx, it) {
    roundRect(ctx, it.x - it.s * 0.85, it.y, it.s * 1.7, it.s * 0.95, 4, '#5d6d7e');
    ctx.fillStyle = it.c;
    ctx.beginPath();
    ctx.arc(it.x, it.y + 2, it.s * 0.85, Math.PI, 0);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(20,28,44,0.7)';
    ctx.lineWidth = it.s * 0.16;
    ctx.beginPath();
    ctx.moveTo(it.x + it.s * 0.18, it.y - it.s * 0.62);
    ctx.lineTo(it.x + it.s * 0.72, it.y - it.s * 1.12);
    ctx.stroke();
    roundRect(ctx, it.x - it.s * 0.16, it.y + it.s * 0.32, it.s * 0.32, it.s * 0.4, 3, it.c2 || '#ffd166');
  },
  telescope(ctx, it) {
    const dir = it.flip ? -1 : 1;
    ctx.strokeStyle = '#2b3a55';
    ctx.lineWidth = 4;
    for (const dx of [-0.55, 0, 0.55]) {
      ctx.beginPath();
      ctx.moveTo(it.x, it.y);
      ctx.lineTo(it.x + dx * it.s, it.y + it.s * 1.05);
      ctx.stroke();
    }
    ctx.save();
    ctx.translate(it.x, it.y - it.s * 0.25);
    ctx.rotate(dir * -0.62);
    roundRect(ctx, -it.s * 0.95, -it.s * 0.3, it.s * 1.9, it.s * 0.6, it.s * 0.28, it.c);
    roundRect(ctx, it.s * 0.62, -it.s * 0.38, it.s * 0.4, it.s * 0.76, 4, '#2b3a55');
    ctx.restore();
  },
  pine(ctx, it) {
    ctx.fillStyle = '#4a3428';
    ctx.fillRect(it.x - 3, it.y - it.s * 0.25, 6, it.s * 0.5);
    ctx.fillStyle = it.c;
    for (let i = 0; i < 3; i++) {
      const w = it.s * (1.05 - i * 0.27);
      const yBase = it.y - i * it.s * 0.52;
      ctx.beginPath();
      ctx.moveTo(it.x - w, yBase);
      ctx.lineTo(it.x, yBase - it.s * 0.95);
      ctx.lineTo(it.x + w, yBase);
      ctx.closePath(); ctx.fill();
    }
  },
  lamp(ctx, it) {
    ctx.strokeStyle = '#2b3a55';
    ctx.lineWidth = 4.4;
    ctx.beginPath(); ctx.moveTo(it.x, it.y + it.s * 2.1); ctx.lineTo(it.x, it.y - it.s * 0.5); ctx.stroke();
    glow(ctx, it.x, it.y - it.s * 0.85, it.s * 2.1, 'rgba(255,214,120,0.4)');
    circle(ctx, it.x, it.y - it.s * 0.85, it.s * 0.62, it.c);
    ctx.fillStyle = '#2b3a55';
    ctx.beginPath();
    ctx.moveTo(it.x - it.s * 0.85, it.y - it.s * 1.25);
    ctx.lineTo(it.x, it.y - it.s * 1.85);
    ctx.lineTo(it.x + it.s * 0.85, it.y - it.s * 1.25);
    ctx.closePath(); ctx.fill();
  },
  post(ctx, it) {
    roundRect(ctx, it.x - 4, it.y - it.s, 8, it.s * 2, 3, it.c);
    circle(ctx, it.x, it.y - it.s, 5, '#8a6a4f');
  },
  clock(ctx, it) {
    circle(ctx, it.x, it.y, it.s, it.c2 || '#2b3a55');
    circle(ctx, it.x, it.y, it.s * 0.86, it.c);
    ctx.fillStyle = it.c2 || '#2b3a55';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      circle(ctx, it.x + Math.cos(a) * it.s * 0.7, it.y + Math.sin(a) * it.s * 0.7, 2.2, it.c2 || '#2b3a55');
    }
    ctx.strokeStyle = it.c2 || '#2b3a55';
    ctx.lineCap = 'round';
    ctx.lineWidth = 4.6;
    ctx.beginPath();
    ctx.moveTo(it.x, it.y);
    ctx.lineTo(it.x + Math.cos(it.rot) * it.s * 0.52, it.y + Math.sin(it.rot) * it.s * 0.52);
    ctx.stroke();
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(it.x, it.y);
    ctx.lineTo(it.x + Math.cos(it.rot * 3.1) * it.s * 0.74, it.y + Math.sin(it.rot * 3.1) * it.s * 0.74);
    ctx.stroke();
  },
  traincar(ctx, it) {
    roundRect(ctx, it.x - it.s, it.y - it.s * 0.62, it.s * 2, it.s * 1.24, 14, it.c);
    ctx.fillStyle = it.c2 || '#d9e6f2';
    ctx.fillRect(it.x - it.s, it.y + it.s * 0.34, it.s * 2, it.s * 0.16);
    ctx.fillStyle = '#eef3fa'; // snow on the roof
    roundRect(ctx, it.x - it.s, it.y - it.s * 0.72, it.s * 2, it.s * 0.18, 8, '#eef3fa');
    ctx.fillStyle = '#22293a';
    for (const dx of [-0.68, -0.4, 0.4, 0.68]) circle(ctx, it.x + dx * it.s, it.y + it.s * 0.72, it.s * 0.17, '#22293a');
  },
  window(ctx, it) {
    if (it.c === '#ffd166') glow(ctx, it.x, it.y, it.s * 1.7, 'rgba(255,209,102,0.4)');
    roundRect(ctx, it.x - it.s * 0.78, it.y - it.s, it.s * 1.56, it.s * 2, 6, it.c);
    ctx.strokeStyle = 'rgba(30,40,60,0.75)';
    ctx.lineWidth = 2.6;
    ctx.strokeRect(it.x - it.s * 0.78, it.y - it.s, it.s * 1.56, it.s * 2);
    ctx.beginPath();
    ctx.moveTo(it.x, it.y - it.s); ctx.lineTo(it.x, it.y + it.s);
    ctx.stroke();
  },
  suitcase(ctx, it) {
    roundRect(ctx, it.x - it.s, it.y - it.s * 0.72, it.s * 2, it.s * 1.44, 6, it.c);
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(it.x - it.s * 0.45, it.y - it.s * 0.72); ctx.lineTo(it.x - it.s * 0.45, it.y + it.s * 0.72);
    ctx.moveTo(it.x + it.s * 0.45, it.y - it.s * 0.72); ctx.lineTo(it.x + it.s * 0.45, it.y + it.s * 0.72);
    ctx.stroke();
    ctx.strokeStyle = '#3a2c20';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.arc(it.x, it.y - it.s * 0.72, it.s * 0.4, Math.PI, 0);
    ctx.stroke();
    circle(ctx, it.x, it.y, it.s * 0.2, 'rgba(255,255,255,0.75)');
  },
  snowman(ctx, it) {
    circle(ctx, it.x, it.y + it.s * 0.55, it.s * 0.85, it.c);
    circle(ctx, it.x, it.y - it.s * 0.55, it.s * 0.58, it.c);
    roundRect(ctx, it.x - it.s * 0.62, it.y - it.s * 0.18, it.s * 1.24, it.s * 0.34, 6, it.c2 || '#e63946'); // scarf
    ctx.fillStyle = '#ff8c42'; // carrot nose
    ctx.beginPath();
    ctx.moveTo(it.x, it.y - it.s * 0.55);
    ctx.lineTo(it.x + it.s * 0.75, it.y - it.s * 0.42);
    ctx.lineTo(it.x, it.y - it.s * 0.38);
    ctx.closePath(); ctx.fill();
    circle(ctx, it.x - it.s * 0.2, it.y - it.s * 0.72, 3, '#2b3a55');
    circle(ctx, it.x + it.s * 0.22, it.y - it.s * 0.72, 3, '#2b3a55');
    circle(ctx, it.x, it.y + it.s * 0.4, 3.4, '#2b3a55');
    circle(ctx, it.x, it.y + it.s * 0.75, 3.4, '#2b3a55');
    ctx.strokeStyle = '#6d4c41'; // twig arms
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(it.x - it.s * 0.7, it.y + it.s * 0.3); ctx.lineTo(it.x - it.s * 1.45, it.y - it.s * 0.25);
    ctx.moveTo(it.x + it.s * 0.7, it.y + it.s * 0.3); ctx.lineTo(it.x + it.s * 1.45, it.y - it.s * 0.4);
    ctx.stroke();
  },
  bench(ctx, it) {
    ctx.fillStyle = it.c;
    for (let i = 0; i < 3; i++) ctx.fillRect(it.x - it.s, it.y - it.s * 0.75 + i * it.s * 0.34, it.s * 2, it.s * 0.2);
    ctx.fillRect(it.x - it.s, it.y + it.s * 0.28, it.s * 2, it.s * 0.22);
    ctx.fillStyle = '#3a2c20';
    ctx.fillRect(it.x - it.s * 0.85, it.y + it.s * 0.5, 6, it.s * 0.62);
    ctx.fillRect(it.x + it.s * 0.85 - 6, it.y + it.s * 0.5, 6, it.s * 0.62);
    ctx.fillStyle = 'rgba(238,243,250,0.85)'; // snow dusting
    ctx.fillRect(it.x - it.s, it.y - it.s * 0.82, it.s * 2, 4);
  },
  wreath(ctx, it) {
    ctx.strokeStyle = it.c;
    ctx.lineWidth = it.s * 0.55;
    ctx.beginPath();
    ctx.arc(it.x, it.y, it.s * 0.78, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      circle(ctx, it.x + Math.cos(a) * it.s * 0.78, it.y + Math.sin(a) * it.s * 0.78, 3.2, it.c2 || '#e63946');
    }
    circle(ctx, it.x, it.y - it.s * 1.05, 4.5, '#ffd23e');
  },
  snowdot(ctx, it) {
    circle(ctx, it.x, it.y, it.s, 'rgba(255,255,255,0.9)');
  },
};

export function paintPanel(ctx, theme, items) {
  paintBackdrop(ctx, theme);
  for (const it of items) {
    const painter = PAINTERS[it.kind];
    if (painter) painter(ctx, it);
  }
}
