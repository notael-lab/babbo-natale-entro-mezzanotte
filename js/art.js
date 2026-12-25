'use strict';
/* Disegni vettoriali: città, case, slitta e ostacoli. Tutto è disegnato su canvas, senza immagini. */
const TAU = Math.PI * 2;

const CITIES = [
  { name: 'Sydney', sky: ['#4b2a6b', '#e2607a', '#ffb27a'], far: '#a8486f', mid: '#6f2f5e', ground: '#d99a6c', walls: ['#f3d9b8', '#e58c6a', '#f0b98a'], roof: '#a33b46', style: 'gable' },
  { name: 'Tokyo', sky: ['#2c1f5c', '#8c3d86', '#f08c9a'], far: '#7a3d83', mid: '#4c2766', ground: '#f0e4ee', walls: ['#ead9c8', '#d8b8a4', '#c98f86'], roof: '#3a2a55', style: 'curve', snow: 1 },
  { name: 'Il Cairo', sky: ['#4a2340', '#b8543f', '#f6b45c'], far: '#b5643f', mid: '#7d3d38', ground: '#d99a52', walls: ['#eec48a', '#d99c64', '#f3d6a4'], roof: '#a8653f', style: 'flat' },
  { name: 'Roma', sky: ['#3b2358', '#a84a63', '#f3a072'], far: '#8e4562', mid: '#5b2c4e', ground: '#c99a83', walls: ['#e9a56f', '#d9774f', '#f0c491'], roof: '#8c3a34', style: 'gable' },
  { name: 'Parigi', sky: ['#1f2a5e', '#5a4f9a', '#e29bb4'], far: '#5a4a8e', mid: '#393268', ground: '#dcd9ee', walls: ['#efe3d2', '#dccbbb', '#f5ecdf'], roof: '#46507f', style: 'gable', snow: 1 },
  { name: 'Londra', sky: ['#182f4a', '#3f6480', '#b9b7b4'], far: '#456279', mid: '#2a4259', ground: '#d5dde2', walls: ['#a8483f', '#8f3a3a', '#c06a50'], roof: '#33343f', style: 'gable', snow: 1 },
  { name: 'New York', sky: ['#161c4a', '#443a86', '#c8638a'], far: '#40387c', mid: '#272558', ground: '#dfe0f0', walls: ['#9a4a45', '#6f5a78', '#b7745c'], roof: '#40304c', style: 'flat', snow: 1 },
  { name: 'Polo Nord', sky: ['#0c2b45', '#126a72', '#7fd0b4'], far: '#2f8088', mid: '#1b5667', ground: '#f3fbff', walls: ['#c8323a', '#2f7d5b', '#e0a24a'], roof: '#6b2230', style: 'gable', snow: 1 },
];

function poly(c, f, ...p) { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill(); }
function box(c, f, x, y, w, h) { c.fillStyle = f; c.fillRect(x, y, w, h); }
function disc(c, f, x, y, r, ry = r) { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, r, ry, 0, 0, TAU); c.fill(); }
function line(c, s, w, ...p) { c.strokeStyle = s; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); }
function star(c, f, x, y, r, rot = 0) { c.fillStyle = f; c.beginPath(); for (let i = 0; i < 10; i++) { const a = rot - Math.PI / 2 + i * TAU / 10, q = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); }
function rnd(i) { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); }

/* Monumenti: origine al centro della base, luce da destra */
const LANDMARKS = [
  c => { // Opera House
    box(c, '#8d3f63', -170, -26, 340, 26);
    for (const [x, s] of [[-120, .75], [-55, 1.1], [20, 1.35], [100, .9]]) {
      c.save(); c.translate(x, -24); c.scale(s, s);
      c.fillStyle = '#ffe3cf'; c.beginPath(); c.moveTo(-38, 0); c.quadraticCurveTo(-30, -62, 40, -92); c.quadraticCurveTo(44, -30, 26, 0); c.fill();
      c.fillStyle = '#d98d92'; c.beginPath(); c.moveTo(-38, 0); c.quadraticCurveTo(-30, -62, 40, -92); c.quadraticCurveTo(-4, -46, -8, 0); c.fill(); c.restore();
    }
  },
  c => { // Fuji e pagoda
    poly(c, '#7d4f95', -290, 0, -120, -170, -80, -170, 100, 0);
    poly(c, '#fbe6ee', -160, -130, -120, -170, -80, -170, -38, -130, -62, -138, -82, -118, -104, -140, -128, -120);
    for (let i = 0; i < 5; i++) { const y = -i * 40, w = 58 - i * 7; box(c, '#a02f4b', 170 - w * .55, y - 30, w * 1.1, 30); box(c, '#ffcf8a', 170 - w * .25, y - 22, w * .5, 16); c.fillStyle = '#3c1f4d'; c.beginPath(); c.moveTo(170 - w - 14, y - 26); c.quadraticCurveTo(170 - w * .5, y - 32, 170 - w * .5, y - 44); c.lineTo(170 + w * .5, y - 44); c.quadraticCurveTo(170 + w * .5, y - 32, 170 + w + 14, y - 26); c.fill(); }
    line(c, '#3c1f4d', 5, 170, -200, 170, -240);
  },
  c => { // Piramidi
    for (const [x, h] of [[-150, 130], [40, 200], [210, 95]]) { poly(c, '#a9563c', x - h * .85, 0, x, -h, x + h * .25, 0); poly(c, '#f0b06a', x + h * .25, 0, x, -h, x + h * .85, 0); }
    line(c, '#6b3036', 7, -262, 0, -256, -70); for (let i = 0; i < 6; i++) { const a = Math.PI + i * Math.PI / 5; line(c, '#6b3036', 6, -256, -70, -256 + Math.cos(a) * 34, -76 + Math.sin(a) * 20 + (i % 5 ? 0 : 14)); }
  },
  c => { // Colosseo
    c.fillStyle = '#e59a78'; c.beginPath(); c.moveTo(-190, 0); c.lineTo(-184, -150); c.lineTo(10, -158); c.lineTo(50, -122); c.lineTo(90, -118); c.lineTo(120, -84); c.lineTo(184, -80); c.lineTo(190, 0); c.fill();
    c.fillStyle = '#7a3650'; for (let r = 0; r < 3; r++) for (let i = 0; i < 11; i++) { const x = -168 + i * 32; if (r === 2 && x > 0 || r === 1 && x > 180) continue; const y = -8 - r * 48, w = 16; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 20); c.arc(x + w / 2, y - 20, w / 2, Math.PI, 0); c.lineTo(x + w, y); c.fill(); }
    for (const y of [-44, -92]) box(c, '#c06f62', -188, y, y < -50 ? 250 : 374, 5);
  },
  c => { // Tour Eiffel
    c.fillStyle = '#6a4f86'; c.beginPath(); c.moveTo(-84, 0); c.quadraticCurveTo(-22, -96, -7, -290); c.lineTo(7, -290); c.quadraticCurveTo(22, -96, 84, 0); c.lineTo(50, 0); c.arc(0, 0, 46, 0, Math.PI, true); c.fill();
    c.fillStyle = '#ffcf9a'; c.beginPath(); c.moveTo(0, -46); c.lineTo(0, -290); c.lineTo(7, -290); c.quadraticCurveTo(22, -96, 84, 0); c.lineTo(50, 0); c.arc(0, 0, 46, 0, -Math.PI / 2, true); c.fill();
    box(c, '#4a3768', -48, -72, 96, 9); box(c, '#4a3768', -27, -142, 54, 8); line(c, '#6a4f86', 4, 0, -286, 0, -325);
    for (let y = -84; y > -270; y -= 22) { const w = 40 * Math.pow(1 + (y + 70) / 230, 1.6) + 5; line(c, '#6a4f86', 2, -w, y, w, y - 18); line(c, '#6a4f86', 2, w, y, -w, y - 18); }
  },
  c => { // Big Ben e Westminster
    box(c, '#6b7884', -210, -74, 220, 74); for (let i = 0; i < 9; i++) { box(c, '#f2cf8d', -200 + i * 24, -54, 8, 34); poly(c, '#6b7884', -208 + i * 24, -74, -200 + i * 24, -96, -192 + i * 24, -74); }
    box(c, '#8d8f8e', 14, -210, 52, 210); box(c, '#c9b48f', 46, -210, 20, 210); box(c, '#5c6974', 8, -214, 64, 8); box(c, '#a39c8f', 8, -272, 64, 58); disc(c, '#fff3cf', 40, -243, 23); line(c, '#33465a', 3, 40, -243, 40, -260); line(c, '#33465a', 3, 40, -243, 33, -253); poly(c, '#33465a', 6, -272, 40, -350, 74, -272);
  },
  c => { // Skyline con Empire State
    const b = [[-230, 120], [-185, 170], [-130, 110], [-85, 200], [70, 150], [125, 210], [180, 130]];
    b.forEach(([x, h], n) => { box(c, '#574c94', x, -h, 44, h); box(c, '#75599f', x + 30, -h, 14, h); c.fillStyle = '#ffd08a'; for (let y = 12; y < h - 8; y += 16) for (let i = 0; i < 3; i++) if (rnd(n * 40 + y + i) > .5) c.fillRect(x + 6 + i * 12, -h + y, 5, 7); });
    box(c, '#8a6aa8', -36, -210, 76, 210); box(c, '#c58aa9', 14, -210, 26, 210); box(c, '#8a6aa8', -24, -262, 52, 52); box(c, '#c58aa9', 10, -262, 18, 52); box(c, '#8a6aa8', -11, -290, 26, 28); line(c, '#c58aa9', 4, 2, -290, 2, -340);
    c.fillStyle = '#ffd08a'; for (let y = 14; y < 200; y += 16) for (let i = 0; i < 4; i++) if (rnd(y + i * 9) > .4) c.fillRect(-28 + i * 17, -y, 6, 8);
  },
  c => { // Officina di Babbo Natale
    poly(c, '#4aa5a6', -300, 0, -190, -170, -80, 0); poly(c, '#d9f6f0', -190, -170, -80, 0, -150, 0, -196, -80); poly(c, '#4aa5a6', 60, 0, 190, -210, 310, 0); poly(c, '#d9f6f0', 190, -210, 310, 0, 230, 0, 184, -100);
    box(c, '#a62b38', -80, -90, 160, 90); box(c, '#c83a42', 20, -90, 60, 90); poly(c, '#fff', -100, -84, 0, -162, 100, -84); poly(c, '#7a1f30', -76, -90, 0, -148, 76, -90);
    for (const x of [-60, 34]) { box(c, '#fff', x - 3, -65, 32, 32); box(c, '#ffd06b', x, -62, 26, 26); line(c, '#fff', 3, x + 13, -62, x + 13, -36); }
    c.fillStyle = '#ffd06b'; c.beginPath(); c.arc(0, -36, 16, Math.PI, 0); c.lineTo(16, 0); c.lineTo(-16, 0); c.fill();
  },
];

function skyFill(c, i, w, h) { const g = c.createLinearGradient(0, 0, 0, h); CITIES[i].sky.forEach((s, k) => g.addColorStop([0, .55, 1][k], s)); c.fillStyle = g; c.fillRect(0, 0, w, h); }

function postcard(cv, i) {
  const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), w = r.width || 140, h = r.height || 100;
  cv.width = w * d; cv.height = h * d; const c = cv.getContext('2d'); c.scale(d, d); skyFill(c, i, w, h);
  disc(c, '#fff3d6', w * .82, h * .22, h * .1);
  const s = h / 390; c.save(); c.translate(w * .46, h * .9); c.scale(s, s); LANDMARKS[i](c); c.restore(); box(c, CITIES[i].ground, 0, h * .89, w, h);
}

/* La luna è l'orologio: min = minuti dalle 23:00 */
function moonClock(c, x, y, r, min) {
  disc(c, '#ffffff1c', x, y, r * 1.35); disc(c, '#fff1d0', x, y, r); disc(c, '#f0dab0', x - r * .4, y + r * .35, r * .2); disc(c, '#f0dab0', x + r * .45, y - r * .3, r * .13); disc(c, '#f0dab0', x + r * .2, y + r * .55, r * .1);
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12 - Math.PI / 2, k = i ? .84 : .72; line(c, i ? '#9b6a5c' : '#c8202f', i ? 3 : 6, x + Math.cos(a) * r * k, y + Math.sin(a) * r * k, x + Math.cos(a) * r * .92, y + Math.sin(a) * r * .92); }
  const m = min / 60 * TAU - Math.PI / 2, h = (11 + min / 60) / 12 * TAU - Math.PI / 2;
  line(c, '#5a2233', 7, x, y, x + Math.cos(h) * r * .46, y + Math.sin(h) * r * .46); line(c, '#5a2233', 4.5, x, y, x + Math.cos(m) * r * .74, y + Math.sin(m) * r * .74); disc(c, '#c8202f', x, y, 6);
}

function drawHouse(c, h, x, G, i, t) {
  const p = CITIES[i], top = G - h.h, w = h.w, wall = p.walls[h.k % 3];
  // camino
  const cx = x + h.cx, cw = h.cw, cy = h.top;
  box(c, '#8c3b38', cx - cw / 2, cy, cw, top - cy + 14); box(c, '#b85a4a', cx + cw * .12, cy, cw * .38, top - cy + 14);
  for (let y = cy + 12; y < top; y += 11) box(c, '#0002', cx - cw / 2, y, cw, 2);
  box(c, p.snow ? '#fff' : '#d8785a', cx - cw / 2 - 5, cy - 3, cw + 10, 9); box(c, '#3a1420', cx - cw / 2 + 4, cy - 3, cw - 8, 4);
  // muri
  box(c, wall, x, top, w, h.h); box(c, '#00000026', x, top, w * .22, h.h);
  const lit = h.done ? '#ffe28a' : h.want ? '#ffc96b' : '#4a3050', cols = Math.max(2, Math.floor(w / 58));
  for (let r = 0; r < Math.floor((h.h - 20) / 46); r++) for (let k = 0; k < cols; k++) {
    const wx = x + (k + .5) * w / cols - 11, wy = top + 20 + r * 46; box(c, '#fff8', wx - 3, wy - 3, 28, 32); box(c, lit, wx, wy, 22, 26); box(c, '#0003', wx + 10, wy, 2, 26); box(c, p.snow ? '#fff' : '#0002', wx - 4, wy + 27, 30, 4);
  }
  // tetto
  if (p.style === 'flat') { box(c, p.roof, x - 6, top - 12, w + 12, 16); if (p.snow) box(c, '#fff', x - 6, top - 18, w + 12, 9); }
  else {
    const rh = h.rh; c.fillStyle = p.roof; c.beginPath(); c.moveTo(x - 16, top + 5);
    if (p.style === 'curve') { c.quadraticCurveTo(x + w * .14, top - 4, x + w * .2, top - rh); c.lineTo(x + w * .8, top - rh); c.quadraticCurveTo(x + w * .86, top - 4, x + w + 16, top + 5); }
    else { c.lineTo(x + w * .2, top - rh); c.lineTo(x + w * .8, top - rh); c.lineTo(x + w + 16, top + 5); }
    c.fill();
    if (p.snow) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x + 2, top - rh * .3); c.lineTo(x + w * .2, top - rh - 5); c.lineTo(x + w * .8, top - rh - 5); c.lineTo(x + w - 2, top - rh * .3); for (let k = 6; k >= 0; k--) c.quadraticCurveTo(x + w * (k + .5) / 7, top - rh * (k % 2 ? .1 : .5), x + 2 + (w - 4) * k / 7, top - rh * .34); c.fill(); }
  }
  if (h.want && !h.done) { const y = cy - 34 + Math.sin(t * 4 + h.k) * 5; star(c, '#8f1226', cx, y + 2, 20, Math.sin(t * 2) * .15); star(c, '#ffd84f', cx, y, 16, Math.sin(t * 2) * .15); }
  if (h.done) { c.fillStyle = '#e8354a'; const y = cy - 26; c.beginPath(); c.moveTo(cx, y + 12); c.bezierCurveTo(cx - 24, y - 4, cx - 8, y - 18, cx, y - 5); c.bezierCurveTo(cx + 8, y - 18, cx + 24, y - 4, cx, y + 12); c.fill(); }
  if (h.snowman) drawSnowman(c, x + h.sx, top - (p.style === 'flat' ? 12 : h.rh), h.arm || 0);
}

function drawSnowman(c, x, y, arm) {
  disc(c, '#fff', x, y - 14, 18, 16); disc(c, '#cfe6f2', x - 6, y - 12, 11, 12); disc(c, '#fff', x, y - 38, 13); box(c, '#c8202f', x - 12, y - 30, 24, 6);
  box(c, '#2e1a33', x - 15, y - 51, 30, 5); box(c, '#2e1a33', x - 9, y - 68, 18, 18); line(c, '#2e1a33', 3, x - 9, y - 43, x - 3, y - 40); disc(c, '#2e1a33', x - 5, y - 37, 2); disc(c, '#2e1a33', x + 5, y - 37, 2); poly(c, '#f0852e', x - 2, y - 35, x - 18, y - 32, x - 2, y - 30);
  line(c, '#5b3328', 4, x - 14, y - 20, x - 28, y - 24 - arm * 22);
}

function drawGift(c, x, y, a, k = 0, s = 1) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); const f = ['#e8354a', '#2f9a6a', '#7b4fc0', '#f08a2c'][k % 4];
  box(c, f, -12, -10, 24, 21); box(c, '#0002', -12, -10, 7, 21); box(c, '#fff6ea', -3, -10, 6, 21); box(c, '#fff6ea', -13, -11, 26, 5); line(c, '#fff6ea', 3, 0, -11, -8, -18, -3, -19, 0, -11, 8, -18, 3, -19, 0, -11); c.restore();
}

function drawReindeer(c, x, y, t, red) {
  c.save(); c.translate(x, y); const s = Math.sin(t * 9) * 9;
  for (const [lx, o] of [[-17, s], [-12, -s], [14, -s], [19, s]]) line(c, '#5e2f22', 5, lx, 8, lx + o * .6, 20, lx + o * 1.3 - 3, 31);
  disc(c, '#93532f', 0, 0, 27, 14); disc(c, '#b97545', 2, -4, 22, 8); disc(c, '#fff1df', -27, -5, 6, 5);
  poly(c, '#93532f', 14, -4, 26, -30, 38, -26, 26, 6); disc(c, '#93532f', 38, -29, 13, 8); disc(c, '#5e2f22', 25, -36, 7, 4); line(c, '#c8202f', 5, 18, -8, 30, -4);
  line(c, '#f3d3a0', 3.5, 31, -35, 27, -50, 18, -56); line(c, '#f3d3a0', 3.5, 28, -46, 35, -57); line(c, '#f3d3a0', 3.5, 35, -35, 38, -48, 46, -54);
  disc(c, '#2b1014', 39, -32, 2); disc(c, red ? '#ff3040' : '#2b1014', 50, -28, red ? 5 : 3.5); c.restore();
}

/* Slitta: origine al centro della slitta, muso a destra */
function drawSleigh(c, x, y, tilt, t, o = {}) {
  c.save(); c.translate(x, y); c.rotate(tilt);
  line(c, '#ffd06b', 2.5, 34, 0, 72, -6, 100, -9);
  drawReindeer(c, 100, -4 + Math.sin(t * 5) * 3, t, true);
  disc(c, '#7a4a2c', -24, -26, 25, 27); disc(c, '#a5683d', -19, -30, 17, 20); drawGift(c, -36, -51, -.3, 1, .85); drawGift(c, -14, -55, .2, 2, .85); // sacco
  // Babbo Natale
  disc(c, '#c8202f', 14, -20, 17, 20); disc(c, '#e5404c', 19, -23, 10, 14); box(c, '#fff', -3, -12, 34, 5);
  disc(c, '#f6c3a0', 19, -42, 11); disc(c, '#fff', 19, -34, 12, 10); poly(c, '#fff', 8, -34, 31, -34, 22, -18); disc(c, '#f0907f', 28, -41, 3.5); disc(c, '#2b1014', 23, -45, 1.8);
  c.fillStyle = '#c8202f'; c.beginPath(); c.moveTo(7, -49); c.quadraticCurveTo(12, -70, 0, -66 + Math.sin(t * 8) * 2); c.quadraticCurveTo(-12, -62, -14, -54); c.quadraticCurveTo(-4, -76, 16, -69); c.quadraticCurveTo(28, -64, 30, -49); c.fill(); disc(c, '#fff', -14, -53, 5.5); line(c, '#fff', 7, 8, -49, 30, -49);
  line(c, '#c8202f', 9, 16, -24, 30, -14, 39, -13); disc(c, '#2f7d5b', 41, -13, 5);
  // scafo
  c.fillStyle = '#a3162a'; c.beginPath(); c.moveTo(-54, -32); c.quadraticCurveTo(-46, -8, -28, -9); c.lineTo(28, -9); c.quadraticCurveTo(46, -9, 47, -24); c.quadraticCurveTo(58, 16, 28, 18); c.lineTo(-30, 18); c.quadraticCurveTo(-56, 14, -54, -32); c.fill();
  c.fillStyle = '#d9303f'; c.beginPath(); c.moveTo(-50, -14); c.quadraticCurveTo(-40, -2, -28, -3); c.lineTo(30, -3); c.quadraticCurveTo(44, -3, 48, -12); c.quadraticCurveTo(48, 6, 28, 8); c.lineTo(-28, 8); c.quadraticCurveTo(-46, 6, -50, -14); c.fill(); star(c, '#ffd06b', 0, 3, 8);
  line(c, '#ffd06b', 4, -28, 18, -30, 28); line(c, '#ffd06b', 4, 24, 18, 26, 28); line(c, '#ffd06b', 5, -50, 28, 40, 28, 54, 22, 56, 12);
  if (o.shield) { c.strokeStyle = '#ffe28a'; c.lineWidth = 4; c.globalAlpha = o.shield < 1.5 ? .35 + .5 * Math.abs(Math.sin(t * 9)) : .85; c.beginPath(); c.ellipse(38, -14, 112, 62, 0, 0, TAU); c.stroke(); }
  c.restore();
}

const DRAW = {
  bird(c, e, t) { const f = Math.sin(t * 9 + e.p) * 16; line(c, '#5a2a4a', 9, -26, -f, -10, -6 - f * .3, 0, 0, 10, -6 - f * .3, 26, -f); line(c, '#fff', 6, -26, -f - 1, -10, -7 - f * .3, 0, -1, 10, -7 - f * .3, 26, -f - 1); disc(c, '#fff', -2, 2, 17, 8); disc(c, '#fff', -17, -2, 8); poly(c, '#ffa43a', -23, -4, -35, 0, -23, 2); disc(c, '#2b1014', -19, -4, 1.8); },
  lantern(c, e, t) { disc(c, '#ffd06b33', 0, 0, 44); box(c, '#5e1a2c', -12, -30, 24, 6); disc(c, '#f04a3e', 0, 0, 25, 26); disc(c, '#ff8a50', 5, 0, 13, 24); disc(c, '#ffd06b', 4, 2, 5, 19); box(c, '#5e1a2c', -12, 23, 24, 6); line(c, '#ffd06b', 3, 0, 30, Math.sin(t * 3 + e.p) * 5, 46); },
  tower(c, e, t) { const h = e.h; for (let y = 0, k = 0; y < h; y += 28, k++) { const a = 17 - 9 * y / h, b = 17 - 9 * Math.min(h, y + 28) / h, q = Math.min(28, h - y); line(c, k % 2 ? '#fff' : '#d8303f', 5, -a, h - y, -b, h - y - q); line(c, k % 2 ? '#fff' : '#d8303f', 5, a, h - y, b, h - y - q); line(c, k % 2 ? '#fff' : '#d8303f', 3, -a, h - y, b, h - y - q); } line(c, '#d8303f', 5, 0, 0, 0, -26); disc(c, '#ff304055', 0, -28, 16); disc(c, Math.sin(t * 6) > 0 ? '#ffe28a' : '#ff3040', 0, -28, 7); line(c, '#fff', 4, -24, 10, 24, 10); },
  rocket(c, e, t) { if (e.boom == null) { line(c, '#ffd06b', 5, 0, 12, 0, 40 + Math.sin(t * 40) * 8); box(c, '#e8354a', -6, -14, 12, 28); poly(c, '#fff', -9, -13, 0, -28, 9, -13); c.setLineDash([5, 9]); c.strokeStyle = '#ffe28aaa'; c.lineWidth = 3; c.beginPath(); c.arc(0, e.ty - e.y, 62, 0, TAU); c.stroke(); c.setLineDash([]); } else { const k = Math.min(1, e.boom / .25), a = Math.max(0, 1 - Math.max(0, e.boom - .45) * 2.4); c.globalAlpha = a; for (let i = 0; i < 16; i++) { const q = i * TAU / 16, r = 66 * k; line(c, ['#ffd84f', '#ff5a78', '#fff'][i % 3], 5, Math.cos(q) * r * .45, Math.sin(q) * r * .45, Math.cos(q) * r, Math.sin(q) * r); } c.globalAlpha = 1; } },
  storm(c, e, t) {
    if (e.zap) { const b = [0, 20]; for (let i = 1; i < 7; i++) b.push((rnd(i + Math.floor(t * 14)) - .5) * 38, 20 + i * e.len / 6); line(c, '#ffd84f', 11, ...b); line(c, '#fffbe0', 4, ...b); }
    else if (e.warn) { c.setLineDash([6, 12]); line(c, '#ffe28a', 3, 0, 34, 0, e.len); c.setLineDash([]); }
    const f = e.warn || e.zap ? '#6f6a8c' : '#4a4d68'; disc(c, '#2f3350', 0, 12, 60, 21); disc(c, f, -30, 2, 30, 24); disc(c, f, 4, -12, 36, 31); disc(c, f, 38, 4, 26, 21); disc(c, '#8b8fab', 10, -22, 22, 13);
  },
  plane(c) { poly(c, '#b9c2dd', 34, -4, 62, -34, 70, -34, 60, 2); disc(c, '#f4f1ff', 0, 0, 62, 15); disc(c, '#b9c2dd', 0, 6, 58, 8); poly(c, '#7e88b4', -6, 4, 26, 34, 40, 34, 22, 4); for (let i = 0; i < 6; i++) disc(c, '#2a2f62', -28 + i * 12, -4, 3.2); poly(c, '#2a2f62', -55, -6, -42, -10, -40, -3, -59, -2); disc(c, '#ff3040', 70, -34, 4); disc(c, '#fff7c2', -62, 2, 5); },
  ball(c) { disc(c, '#fff', 0, 0, 12); disc(c, '#cfe6f2', -3, 3, 7); },
  cookie(c, e, t) { disc(c, '#ffe9b833', 0, 0, 32); c.rotate(Math.sin(t * 2) * .3); line(c, '#b8682f', 15, 0, 4, 0, 6); disc(c, '#c67a3a', 0, -13, 10); line(c, '#c67a3a', 11, -15, -1, 15, -1); line(c, '#c67a3a', 12, 0, 0, -9, 17); line(c, '#c67a3a', 12, 0, 0, 9, 17); disc(c, '#fff', -3, -15, 1.8); disc(c, '#fff', 4, -15, 1.8); line(c, '#fff', 2, -4, -9, 0, -7, 4, -9); disc(c, '#e8354a', 0, 1, 2.4); disc(c, '#e8354a', 0, 8, 2.4); },
  bell(c, e, t) { disc(c, '#fff2', 0, 0, 34); c.rotate(Math.sin(t * 7) * .25); disc(c, '#c8801f', 0, 17, 6); c.fillStyle = '#ffcf4f'; c.beginPath(); c.moveTo(-20, 14); c.quadraticCurveTo(-12, 6, -12, -6); c.quadraticCurveTo(-10, -20, 0, -20); c.quadraticCurveTo(10, -20, 12, -6); c.quadraticCurveTo(12, 6, 20, 14); c.fill(); line(c, '#fff3c0', 4, 5, -13, 7, 4); disc(c, '#e8354a', -5, -22, 6, 4); disc(c, '#e8354a', 5, -22, 6, 4); },
};
