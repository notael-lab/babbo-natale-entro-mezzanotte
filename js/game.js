'use strict';
/* need: regali da consegnare · v: velocità · T: secondi reali dalle 23:00 a mezzanotte
   want: quota di case in attesa · cw: larghezza camino · obs: ostacolo → secondi medi tra due comparse */
const LEVELS = [
  { need: 12, v: 185, T: 80, want: .7, cw: 60, obs: { bird: 4 }, tip: 'Stormi di gabbiani volano controvento. Passaci sopra o sotto.' },
  { need: 15, v: 200, T: 80, want: .66, cw: 58, obs: { bird: 6, lantern: 3.6 }, tip: 'Le lanterne di carta salgono lente dai tetti: non farti chiudere il passaggio.' },
  { need: 18, v: 212, T: 80, want: .62, cw: 56, obs: { bird: 4.4, lantern: 9, wind: 8 }, tip: 'Le raffiche del deserto spingono la slitta in alto o in basso: guarda le scie e contrasta.' },
  { need: 20, v: 224, T: 80, want: .6, cw: 54, obs: { bird: 4, tower: 5 }, tip: 'Tra i tetti spuntano antenne altissime: l’unica via è passarci sopra.' },
  { need: 22, v: 235, T: 80, want: .58, cw: 52, obs: { bird: 5, tower: 9, rocket: 3 }, tip: 'Fuochi d’artificio! Il cerchio tratteggiato mostra dove scoppieranno.' },
  { need: 24, v: 246, T: 80, want: .56, cw: 50, obs: { bird: 7, tower: 10, storm: 4.2, wind: 12 }, tip: 'Le nubi lanciano fulmini: quando compare la linea tratteggiata, stai per essere colpito.' },
  { need: 25, v: 258, T: 80, want: .54, cw: 48, obs: { bird: 6, tower: 7, plane: 5, rocket: 8 }, tip: 'Gli aerei sfrecciano veloci. Il triangolo rosso a destra indica a che quota arrivano.' },
  { need: 26, v: 270, T: 84, want: .54, cw: 46, obs: { snowman: 1, storm: 8, wind: 11, plane: 10, lantern: 8 }, tip: 'I pupazzi di neve sui tetti si sono ribellati e tirano palle di neve. È l’ultima fatica!' },
];
const EDGE = 14; // tolleranza ai lati del camino
const COST = { hit: 4, miss: 1 }, GRAV = 760, SIZE = { bird: 17, lantern: 26, storm: 40, plane: 15, ball: 12, cookie: 26, bell: 26 };

const $ = id => document.getElementById(id), cv = $('view'), ctx = cv.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let W = 1000, H = 600, G = 550, S = 1, dpr = 1;
let homeTop = 0, mode = 'home', lv = 0, L = LEVELS[0], g, last = 0, selected = 0;
const keys = {};
let save = [];
try { save = JSON.parse(localStorage.getItem('bn-stelle')) || []; } catch (e) {}
if (!Array.isArray(save)) save = [];
let easy = false; try { easy = localStorage.getItem('bn-facile') === '1'; } catch (e) {}
const unlocked = () => { let n = 0; while (n < LEVELS.length - 1 && save[n] > 0) n++; return n; };

function resize() {
  const r = cv.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1); cv.width = r.width * dpr; cv.height = r.height * dpr;
  const old = G; S = Math.min(r.height / 560, r.width / (mode === 'home' && r.width > 560 ? 900 : 540)); W = r.width / S; H = r.height / S; G = H - 44;
  homeTop = 0; if (mode === 'home') { G = H - $('stops').offsetHeight / S - 34; G = Math.max(G, $('start').getBoundingClientRect().bottom / S + 195); if (W < 901) homeTop = Math.min(G - 200, $('start').getBoundingClientRect().bottom / S + 70); }
  if (g) { const d = G - old; g.P.y += d; if (g.P.ty != null) g.P.ty += d; for (const l of [g.houses, g.obs, g.gifts, g.bits]) for (const o of l) { if ('y' in o) o.y += d; if ('ty' in o) o.ty += d; if ('y0' in o) o.y0 += d; if ('top' in o) o.top += d; } }
}
const yMin = () => homeTop || Math.max(122, G - 496), yMax = () => G - 195;

function fresh(i) {
  lv = i; L = { ...LEVELS[i] }; if (easy) L.need = Math.ceil(L.need * .75);
  g = { t: 0, min: 0, done: 0, scroll: 0, last: 0, streak: 0, inv: 0, shield: 0, cool: 0, shake: 0, over: 0, bong: 0, P: { x: W * .27, y: (yMin() + yMax()) / 2, vy: 0, ty: null, tx: null }, houses: [], obs: [], gifts: [], bits: [], next: {}, wind: null, bonus: 9, k: 0 };
  for (const o in L.obs) g.next[o] = 2 + L.obs[o] * (.4 + Math.random() * .6);
  if (i === 0) g.next.bird = 9; // partenza tranquilla per provare i comandi
  g.edge = W * .5; while (g.edge < W + 300) addHouse();
}

function addHouse() {
  const flat = CITIES[lv].style === 'flat', w = 130 + Math.random() * 70, h = 62 + Math.random() * 52, rh = flat ? 12 : 36, k = g.k++;
  const e = { x: g.edge, w, h, rh, k, cw: L.cw, cx: w * (.36 + Math.random() * .28), want: Math.random() < L.want, top: G - h - rh - 26 };
  if (g.k > 1 && !g.lastWant && !e.want) e.want = true; g.lastWant = e.want;
  if (!e.want && L.obs.snowman) { e.snowman = true; e.sx = w * .24; e.cx = w * .7; e.throwIn = .5; }
  g.houses.push(e); g.edge += w + 100 + Math.random() * 70;
}

const rand = (a, b) => a + Math.random() * (b - a);
function spawn(type) {
  const y = rand(yMin(), yMax()), x = W + 90, near = g.obs.some(o => o.x > W - 90 && SIZE[o.type] !== 26 || o.type === 'tower' && o.x > W - 160);
  if (type === 'wind') { g.wind = { t: -1, dir: Math.random() < .5 ? -1 : 1 }; Sound.fx('warn'); return true; }
  if (near) return false;
  if (type === 'bird') { const n = lv < 1 ? 1 : 1 + (Math.random() < .45); for (let i = 0; i < n; i++) g.obs.push({ type, x: x + i * 62, y: y + i * 26, vx: -70, p: Math.random() * 6, y0: y + i * 26 }); }
  if (type === 'lantern') g.obs.push({ type, x: x + rand(0, 160), y: rand(yMin() + 150, G - 100), vx: 0, vy: -rand(22, 46), p: Math.random() * 6 });
  if (type === 'tower') { // solo in uno spazio fra due case
    for (let i = 1; i < g.houses.length; i++) { const a = g.houses[i - 1], b = g.houses[i], q = (a.x + a.w + b.x) / 2; if (q > W + 30 && !g.obs.some(o => o.type === 'tower' && Math.abs(o.x - q) < 500)) { const h = rand(225, 305); g.obs.push({ type, x: q, y: G - h, h, vx: 0 }); return true; } } return false;
  }
  if (type === 'rocket') { const ty = rand(yMin() + 20, yMax()); g.obs.push({ type, x: rand(W * .75, W + 60), y: G - 20, ty, vy: -(G - ty) / 1.25, vx: 0 }); }
  if (type === 'storm') g.obs.push({ type, x, y: yMin() + rand(-20, 70), vx: 0, c: rand(0, 1), len: 230 });
  if (type === 'plane') { g.obs.push({ type, x: W + 90 + 430, y, vx: -260 }); Sound.fx('warn'); }
  return true;
}

function dropGift() {
  if (mode !== 'play' && mode !== 'home' || g.cool > 0 || g.over) return;
  g.cool = .38; g.gifts.push({ x: g.P.x - 12, y: g.P.y + 22, vy: 60, a: 0, k: g.k++ % 4 }); if (mode === 'play') Sound.fx('drop');
}
/* In modalità Facile il regalo parte da solo, ma soltanto sotto questa quota */
const lowLine = () => yMin() + (yMax() - yMin()) * .42;
const hitCost = () => easy ? COST.hit / 2 : COST.hit;
function release() { if (!easy) dropGift(); }
function autoDrop() {
  if (g.P.y < lowLine() || g.cool > 0) return;
  for (const h of g.houses) if (h.want && !h.done && !h.aim && Math.abs(h.x + h.cx - landing(h.top).x) < h.cw * .3) { h.aim = 1; dropGift(); return; }
}
/* Punto d'impatto a una data quota, nel riferimento delle case */
function landing(yTo) { const y0 = g.P.y + 22, t = (-60 + Math.sqrt(3600 + 2 * GRAV * Math.max(0, yTo - y0))) / GRAV; return { x: g.P.x - 12 + L.v * .75 * t, t }; }

function text(s, x, y, f = '#fff') { g.bits.push({ s, x, y, vy: -46, vx: 0, life: 1.5, f }); }
function burst(x, y, cols, n = 14) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, q = rand(50, 210); g.bits.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - 50, life: rand(.4, .9), f: cols[i % cols.length], r: rand(3, 8) }); } }
function lose(min, x, y) { g.min += min; text('+' + min + ' min', x, y, '#ffd0c8'); }

function hurt() {
  if (g.inv > 0 || g.over) return; g.inv = 1.6;
  if (g.shield > 0) { g.shield = 0; text('Scudo rotto', g.P.x, g.P.y - 70, '#ffe28a'); Sound.fx('miss'); return; }
  g.shake = calm ? 0 : .35; g.streak = 0; lose(hitCost(), g.P.x + 20, g.P.y - 72); burst(g.P.x + 40, g.P.y, ['#fff', '#e8354a', '#ffd06b']); if (mode === 'play') Sound.fx('hit');
}
/* Distanza dai due cerchi (slitta e renna) */
function touches(x, y, r) { const p = g.P; return Math.hypot(x - p.x, y - p.y + 14) < r + 32 || Math.hypot(x - p.x - 102, y - p.y + 10) < r + 22; }
function touchesBox(x, w, y1, y2) { const p = g.P; return [[0, -14, 32], [102, -10, 22]].some(([a, b, r]) => { const cx = p.x + a, cy = p.y + b; return Math.hypot(cx - Math.max(x - w, Math.min(x + w, cx)), cy - Math.max(y1, Math.min(y2, cy))) < r; }); }

/* Pilota automatico: anima la copertina */
function autopilot(dt) {
  const p = g.P; let best = 1e9, by = p.y;
  for (let i = 0; i <= 12; i++) { const y = yMin() + (yMax() - yMin()) * i / 12; let q = Math.abs(y - p.y) * .012 + Math.abs(y - (yMin() + yMax()) / 2) * .004;
    for (const o of g.obs) { const good = o.type === 'cookie' || o.type === 'bell', vx = o.vx - L.v, dx = o.x - p.x - 40, t = Math.max(0, dx / -vx); if (dx < -110 || t > 1.7) continue;
      if (o.type === 'tower') { if (y > o.y - 65) q += 60; continue; }
      const oy = o.type === 'rocket' ? o.ty : o.y + (o.vy || 0) * t, r = o.type === 'rocket' ? 62 : SIZE[o.type]; let d = Math.abs(y - 10 - oy) - r - 32; if (o.type === 'storm' && y > o.y) d = Math.min(d, y > o.y + o.len ? 30 : 0); if (good) { if (d < 0) q -= 3; } else if (d < 22) q += (24 - d) * (2.2 - t); }
    if (q < best) { best = q; by = y; } }
  p.ty = by;
  for (const h of g.houses) if (h.want && !h.done && !h.aim) { const l = landing(h.top); if (Math.abs(h.x + h.cx - l.x) < L.v * dt * 1.2 + 4 && g.cool <= 0) { h.aim = 1; dropGift(); } }
}

function update(dt) {
  g.t += dt; const p = g.P, v = L.v;
  if (g.over) { g.over -= dt; if (g.over <= 0) return finish(); } else g.min += dt * 60 / L.T;
  if (mode === 'home') { g.min %= 60; }
  g.scroll += v * dt; g.edge -= v * dt; for (const k of ['inv', 'shield', 'cool', 'shake']) g[k] = Math.max(0, g[k] - dt);

  // volo
  const dy = (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0), dx = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
  if (dy) p.ty = null; if (dx || dy) p.tx = null;
  if (mode === 'play' && easy) autoDrop();
  const want = p.ty != null ? Math.max(-430, Math.min(430, (p.ty - p.y) * 9)) : dy * 370; p.vy += (want - p.vy) * Math.min(1, dt * 10);
  let push = 0; if (g.wind) { g.wind.t += dt; if (g.wind.t > 2) g.wind = null; else if (g.wind.t > 0) push = g.wind.dir * 150; }
  p.y += (p.vy + push) * dt; if (p.ty != null) p.ty += push * .6 * dt; p.x = mode === 'home' ? W * (W < 901 ? cv.clientWidth > 560 ? .5 : .3 : .7) : Math.max(80, Math.min(W * .55, p.x + (p.tx != null ? Math.max(-420, Math.min(420, (p.tx - p.x) * 7)) : dx * 260) * dt));
  if (p.y < yMin()) { p.y = yMin(); p.vy = 0; } if (p.y > yMax()) { p.y = yMax(); p.vy = 0; }

  // case e pupazzi
  while (g.edge < W + 420) addHouse();
  for (const h of g.houses) {
    h.x -= v * dt; if (!h.snowman) continue; h.arm = Math.max(0, (h.arm || 0) - dt * 3); const sx = h.x + h.sx; if (sx < p.x + 150 || sx > W - 10) continue;
    h.throwIn -= dt; if (h.throwIn < 0 && !g.over) { h.throwIn = 2.1; h.arm = 1; const y = G - h.h - h.rh - 46, T = .95; g.obs.push({ type: 'ball', x: sx - 26, y, vx: (p.x + 50 - sx) / T + v, vy: (p.y - 10 - y) / T - 150 * T, g: 300 }); }
  }
  g.houses = g.houses.filter(h => h.x + h.w > -60);

  // ostacoli
  if (!g.over) for (const o in g.next) { if (o === 'snowman') continue; g.next[o] -= dt; if (g.next[o] <= 0) g.next[o] = spawn(o) ? L.obs[o] * rand(.7, 1.3) : .35; }
  g.bonus -= dt; if (g.bonus <= 0) { g.bonus = rand(13, 18); g.obs.push({ type: Math.random() < .6 ? 'cookie' : 'bell', x: W + 60, y: rand(yMin() + 20, yMax() - 10), vx: 0 }); }
  for (const o of g.obs) {
    o.x += (o.vx - v) * dt; if (o.g) o.vy += o.g * dt; if (o.vy) o.y += o.vy * dt; if (o.type === 'bird') o.y = o.y0 + Math.sin(g.t * 2.4 + o.p) * 16;
    if (o.type === 'cookie' || o.type === 'bell') { if (touches(o.x, o.y, 26)) { o.dead = 1; burst(o.x, o.y, ['#ffd06b', '#fff'], 10); if (mode === 'play') Sound.fx('bonus'); if (o.type === 'bell') { g.shield = 9; text('Scudo!', o.x, o.y - 30, '#ffe28a'); } else { g.min = Math.max(0, g.min - 3); text('−3 min', o.x, o.y - 30, '#d8ffd9'); } } continue; }
    if (o.type === 'tower') { if (touchesBox(o.x, 12, o.y - 24, G)) hurt(); }
    else if (o.type === 'rocket') { if (o.boom == null) { if (o.y <= o.ty) { o.y = o.ty; o.vy = 0; o.boom = 0; } else if (touches(o.x, o.y, 8)) hurt(); } else { o.boom += dt; if (o.boom < .5 && touches(o.x, o.y, 54)) hurt(); if (o.boom > .9) o.dead = 1; } }
    else {
      if (o.type === 'storm') { o.c += dt; const c = o.c % 2.4; o.warn = c > 1.1 && c <= 1.8; o.zap = c > 1.8; if (o.zap && touchesBox(o.x, 10, o.y, o.y + o.len)) hurt(); }
      if (touches(o.x, o.y, SIZE[o.type])) { if (o.type === 'ball') o.dead = 1; hurt(); }
    }
    if (o.x < -140 || o.y < -120 || o.y > G) o.dead = 1;
  }
  g.obs = g.obs.filter(o => !o.dead);

  // regali
  for (const q of g.gifts) {
    const y0 = q.y; q.vy += GRAV * dt; q.y += q.vy * dt; q.x -= v * .25 * dt; q.a += dt * 3;
    for (const h of g.houses) {
      const cx = h.x + h.cx, d = Math.abs(q.x - cx); if (q.dead) break;
      if (h.want && !h.done && q.y < h.top && q.y > h.top - 120 && d < h.cw / 2 + 28) q.x += (cx - q.x) * Math.min(1, dt * 7); // scivola verso il camino
      if (y0 <= h.top && q.y >= h.top && d < h.cw / 2 + EDGE && h.want && !h.done) { q.dead = 1; h.done = true; g.done++; g.streak++; burst(cx, h.top - 8, ['#ffd84f', '#fff', '#e8354a', '#5fd39a'], 18); if (mode === 'play') Sound.fx('ok');
        if (g.streak % 4 === 0) { g.min = Math.max(0, g.min - 2); text(g.streak + ' di fila! −2 min', cx, h.top - 50, '#d8ffd9'); }
        if (mode === 'play' && g.done >= L.need && !g.over) { g.win = true; g.over = 1.2; Sound.music(false); Sound.fx('win'); } }
      else if (q.x > h.x && q.x < h.x + h.w && q.y > G - h.h - h.rh + 6) miss(q);
    }
    if (q.y > G) miss(q);
  }
  g.gifts = g.gifts.filter(q => !q.dead);
  for (const b of g.bits) { b.life -= dt; b.x += (b.vx - (b.s ? 0 : v * .4)) * dt; b.y += b.vy * dt; if (!b.s) b.vy += 260 * dt; } g.bits = g.bits.filter(b => b.life > 0);

  if (mode === 'play' && !g.over) { if (g.min > 50 && Math.floor(g.min / 2) !== g.bong) { g.bong = Math.floor(g.min / 2); Sound.fx('bong'); } if (g.min >= 60) { g.min = 60; g.win = false; g.over = 1.6; Sound.music(false); Sound.fx('lose'); } }
}
function miss(q) { if (q.dead) return; q.dead = 1; g.streak = 0; burst(q.x, q.y, ['#fff', '#d9c5c9'], 6); if (!g.over) { lose(COST.miss, q.x, q.y - 22); if (mode === 'play') Sound.fx('miss'); } }

function hills(col, base, amp, par, step) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-10, G); const o = g.scroll * par; for (let x = -10; x <= W + step; x += step) { const q = (x + o) / 190; ctx.lineTo(x, G - base - Math.sin(q) * amp - Math.sin(q * 2.3 + 1) * amp * .5); } ctx.lineTo(W + step, G); ctx.fill(); }
function skyline(col, par, seed, hmin, hmax) { const o = g.scroll * par, w = 64, a = Math.floor(o / w); for (let i = a - 1; i < a + W / w + 2; i++) { const h = hmin + rnd(i + seed) * (hmax - hmin), x = i * w - o; box(ctx, col, x, G - h, w + 1, h); if (rnd(i * 3 + seed) > .5) poly(ctx, col, x, G - h + 1, x + w / 2, G - h - 24, x + w, G - h + 1); if (rnd(i * 7 + seed) > .45) box(ctx, '#ffd08a88', x + 14 + rnd(i) * 26, G - h + 16, 7, 10); } }

function render() {
  const c = ctx, t = g.t, p = g.P, C = CITIES[lv]; c.setTransform(dpr * S, 0, 0, dpr * S, 0, 0);
  if (g.shake) c.translate(Math.sin(t * 90) * g.shake * 16, Math.cos(t * 70) * g.shake * 12);
  c.save(); skyFill(c, lv, W + 20, H); c.restore();
  for (let i = 0; i < 70; i++) { const x = ((rnd(i) * (W + 40) - g.scroll * .01) % (W + 40) + W + 40) % (W + 40); c.globalAlpha = .3 + .5 * Math.abs(Math.sin(t * .8 + i)); disc(c, '#fff', x, rnd(i + 99) * H * .5, 1 + rnd(i + 7) * 1.4); } c.globalAlpha = 1;
  if (lv === 7) for (let k = 0; k < 2; k++) { c.fillStyle = k ? '#7dffc822' : '#b48cff22'; c.beginPath(); for (let x = -20; x <= W + 40; x += 40) c.lineTo(x, 90 + k * 60 + Math.sin(x / 170 + t * .3 + k) * 34); for (let x = W + 40; x >= -20; x -= 40) c.lineTo(x, 230 + k * 60 + Math.sin(x / 130 + t * .25 + k) * 40); c.fill(); }
  const r = Math.min(84, W * .11), home = mode === 'home'; moonClock(c, W * (home ? .8 : W < 700 ? .5 : .7), home ? (W < 901 ? yMin() + 5 : 125) : yMin() > 260 ? yMin() - 70 : yMin() + 48, r, g.min);
  hills(C.far, 74, 20, .05, 24);
  const span = W + 760, lx = span - 380 - ((g.scroll * .09 + W * .22) % span); c.save(); c.translate(lx, G - 40); c.scale(.95, .95); LANDMARKS[lv](c); c.restore();
  if (lv === 2 || lv === 7) hills(C.mid, 46, 16, .2, 20); else skyline(C.mid, .2, lv * 50, 34, 96);
  box(c, C.ground, 0, G, W + 20, H - G + 20); box(c, '#0000001f', 0, G + 26, W + 20, 40);
  for (const o of g.obs) if (o.type === 'tower') { c.save(); c.translate(o.x, o.y); DRAW.tower(c, o, t); c.restore(); }
  for (const h of g.houses) if (h.x < W + 40) drawHouse(c, h, h.x, G, lv, t);

  if (easy && mode === 'play' && !g.over) { const y = lowLine() + 34; c.globalAlpha = p.y < lowLine() ? .75 : .25; c.setLineDash([4, 14]); line(c, '#fff', 3, 0, y, W, y); c.setLineDash([]); c.globalAlpha = 1; }
  if (!g.over && !(easy && p.y < lowLine() && mode === 'play')) {
    let end = G - 150, hit = null; for (const h of g.houses) { const d = Math.abs(h.x + h.cx - landing(h.top).x); if (d < h.w * .6) { end = h.top; hit = h.want && !h.done && !h.aim && d < h.cw / 2 + EDGE ? h : null; } }
    if (hit) { const x = hit.x + hit.cx, w = hit.cw / 2 + 12; c.globalAlpha = .45; poly(c, '#8dffb0', x - w, end, x + w, end, x + w + 26, end - 74, x - w - 26, end - 74); c.globalAlpha = 1; line(c, '#8dffb0', 6, x - w, G - hit.h - hit.rh, x - w, end - 5, x + w, end - 5, x + w, G - hit.h - hit.rh); }
    for (let i = 1; i < 12; i++) { const y = p.y + 22 + (end - p.y - 22) * i / 11, e = i === 11; c.globalAlpha = .85; disc(c, e ? hit ? '#5fe08f' : '#ffd84f' : '#fff', landing(y).x, y, e ? hit ? 11 : 7 : 3); }
  } c.globalAlpha = 1;
  for (const q of g.gifts) drawGift(c, q.x, q.y, q.a, q.k);
  for (const o of g.obs) { if (o.type === 'tower') continue; if (o.type === 'plane' && o.x > W + 60) { const y = o.y; if (Math.sin(t * 16) > -.4) { poly(c, '#fff', W - 52, y, W - 12, y - 24, W - 12, y + 24); poly(c, '#e8203a', W - 45, y, W - 16, y - 17, W - 16, y + 17); } continue; } c.save(); c.translate(o.x, o.y); DRAW[o.type](c, o, t); c.restore(); }
  if (!(g.inv > 0 && Math.sin(t * 28) > .3)) drawSleigh(c, p.x, p.y, Math.max(-.22, Math.min(.22, p.vy / 1700)), t, { shield: g.shield });

  if (g.wind) { const w = g.wind, a = w.t < 0 ? .4 : .75; c.globalAlpha = a; for (let i = 0; i < 22; i++) { const s = (rnd(i) + t * (w.t < 0 ? .5 : 1.3) + i * .1) % 1, y = w.dir > 0 ? s * H : (1 - s) * H, x = ((rnd(i + 40) * W - t * 120) % W + W) % W; line(c, '#fff3d0', 3, x, y, x - 16, y + w.dir * 52); } c.globalAlpha = 1; }
  if (C.snow) for (let i = 0; i < 60; i++) { const z = .5 + rnd(i) * 1.2, x = ((rnd(i + 5) * W - t * 60 * z - g.scroll * .15) % W + W) % W, y = (rnd(i + 9) * H + t * 55 * z) % H; disc(c, '#ffffffcc', x, y, z * 2); }
  c.textAlign = 'center'; c.font = '800 23px Figtree,sans-serif'; c.lineJoin = 'round';
  for (const b of g.bits) { c.globalAlpha = Math.min(1, b.life * 2); if (b.s) { c.lineWidth = 6; c.strokeStyle = '#3a0f1c'; const x = Math.max(80, Math.min(W - 80, b.x)); c.strokeText(b.s, x, b.y); c.fillStyle = b.f; c.fillText(b.s, x, b.y); } else star(c, b.f, b.x, b.y, b.r, b.life * 5); } c.globalAlpha = 1;
}

function hint() {
  const show = mode === 'play' && lv === 0 && !g.over && g.t < 14 && g.done < 2, el = $('hint'); el.hidden = !show; if (!show) return;
  const touch = matchMedia('(pointer:coarse)').matches, s = easy ? 'Scendi sotto la linea: i regali partono da soli' : g.t < 4 ? touch ? 'Trascina il dito per volare' : 'Muovi il mouse o usa le frecce' : touch ? 'Camino verde? Tocca lo schermo!' : 'Camino verde? Clic o Spazio!';
  if (el.textContent !== s) el.textContent = s;
}
const clockText = m => m >= 60 ? '00:00' : '23:' + String(Math.floor(m)).padStart(2, '0');
function hud() { $('count').textContent = Math.min(g.done, L.need) + '/' + L.need; $('time').textContent = clockText(g.min); $('fill').style.transform = `scaleX(${Math.max(0, 1 - g.min / 60)})`; $('clock').classList.toggle('late', g.min > 50); }

const starSvg = f => `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="${f ? '#e8a01c' : '#dcb9ab'}" d="m12 1 3.2 7.2 7.8.8-5.9 5.2 1.7 7.8L12 18l-6.8 4 1.7-7.8L1 9l7.800-.8z"/></svg>`;
const stars = n => [1, 2, 3].map(i => starSvg(i <= n)).join('');

function card(o) {
  mode = o.mode; document.body.classList.remove('play'); $('card').hidden = false; $('ct').textContent = o.title; $('cs').innerHTML = o.stars == null ? '' : stars(o.stars); $('cs').hidden = o.stars == null; $('cb').innerHTML = o.body; $('cf').innerHTML = '';
  o.btn.forEach(([label, fn], i) => { const b = document.createElement('button'); b.textContent = label; b.className = i ? 'alt' : 'big'; b.onclick = fn; $('cf').append(b); }); postcard($('pic'), o.city ?? lv); $('cf').firstChild.focus({ preventScroll: true });
}
function intro(i) {
  Sound.unlock(); Sound.music(false); mode = 'intro'; g = null; resize(); fresh(i); $('home').hidden = true; $('hud').hidden = false; hud(); const touch = matchMedia('(pointer:coarse)').matches;
  card({ mode: 'intro', title: CITIES[i].name, body: `<p>Consegna <b>${L.need} regali</b> nei camini con la stella.</p><p>${L.tip}</p>` + (i ? '' : `<p>Un urto ti costa ${hitCost()} minuti${easy ? '' : `, un regalo sprecato ${COST.miss}`}. Il biscotto regala 3 minuti, la campana uno scudo.</p><p>${touch ? 'Trascina il dito per volare.' : 'Vola con il <b>mouse</b> o le <kbd>frecce</kbd>.'} ${easy ? 'I regali partono da soli: scendi sotto la linea tratteggiata e passa sopra i camini.' : (touch ? 'Tocca dove vuoi, anche con l’altro pollice, per lasciare un regalo.' : '<b>Clic</b> o <kbd>Spazio</kbd> per lasciare un regalo.') + ' Quando il camino si illumina di verde, è il momento!'}</p>`), btn: [['Decolla', play], ['Città', home]] });
}
function play() { Sound.unlock(); $('card').hidden = true; mode = 'play'; document.body.classList.add('play'); document.activeElement?.blur(); drag = null; for (const k in keys) keys[k] = false; resize(); Sound.music(true); last = 0; }
function pause() { if (mode !== 'play') return; Sound.music(false); card({ mode: 'pause', title: 'In pausa', body: `<p>${clockText(g.min)} a ${CITIES[lv].name}, ${g.done} regali su ${L.need}.</p>`, btn: [['Riprendi', play], ['Ricomincia', () => intro(lv)], ['Città', home]] }); }
function finish() {
  const i = lv, left = Math.floor(60 - g.min);
  if (!g.win) return card({ mode: 'end', title: 'È mezzanotte', body: `<p>A ${CITIES[i].name} hai consegnato ${g.done} regali su ${L.need}. Il sacco non è ancora vuoto: riprova!</p>`, btn: [['Riprova', () => intro(i)], ['Città', home]] });
  const n = left >= 20 ? 3 : left >= 10 ? 2 : 1; save[i] = Math.max(save[i] || 0, n); try { localStorage.setItem('bn-stelle', JSON.stringify(save)); } catch (e) {}
  const end = i === LEVELS.length - 1;
  card({ mode: 'end', stars: n, title: end ? 'Buon Natale!' : 'Sacco vuoto!', body: `<p>Ultimo regalo alle <b>${clockText(g.min)}</b>, con ${left} ${left === 1 ? 'minuto' : 'minuti'} di anticipo.</p>` + (end ? '<p>Tutto il mondo ha i suoi regali. Babbo Natale può togliersi gli stivali.</p>' : n < 3 ? `<p>Per la ${n + 1}ª stella servono ${n === 1 ? 10 : 20} minuti di anticipo.</p>` : ''), btn: [end ? ['Torna alle città', home] : ['Vola a ' + CITIES[i + 1].name, () => intro(i + 1)], ['Rigioca', () => intro(i)], ...(end ? [] : [['Città', home]])] });
}
function home() {
  Sound.music(false); mode = 'home'; document.body.classList.remove('play'); $('card').hidden = $('hud').hidden = true; $('home').hidden = false; selected = unlocked();
  modeButtons();
  $('go').textContent = selected || save[0] ? 'Continua: ' + CITIES[selected].name : 'Parti';
  $('stops').innerHTML = CITIES.map((c, i) => `<button data-i="${i}" ${i > selected ? 'disabled' : ''} aria-label="${c.name}, ${i > selected ? 'bloccata' : (save[i] || 0) + ' stelle su 3'}"><canvas></canvas><span>${c.name}</span><span class="stars">${i > selected ? 'Bloccata' : stars(save[i] || 0)}</span></button>`).join('');
  $('stops').querySelectorAll('canvas').forEach(postcard); g = null; resize(); fresh(selected);
}

function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
  if (mode === 'play' || mode === 'home' && !calm) { if (mode === 'home') autopilot(dt); for (let i = 0; i < 2 && (mode === 'play' || mode === 'home'); i++) update(dt / 2); if (mode === 'play') hud(); }
  hint(); render();
}

addEventListener('keydown', e => {
  if (e.code === 'Escape' || e.code === 'KeyP') { if (mode === 'play') pause(); else if (mode === 'pause') play(); return; }
  if (mode !== 'play') return; keys[e.code] = true; if (/^(Arrow|Space)/.test(e.code)) e.preventDefault(); if (e.code === 'Space' && !e.repeat) release();
});
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
/* Tocco: il primo dito guida (trascinamento relativo), un secondo dito o un tocco breve lascia il regalo.
   Mouse: la slitta segue il puntatore, il clic lascia il regalo. */
let drag = null;
const clampX = x => Math.max(80, Math.min(W * .55, x)), clampY = y => Math.max(yMin(), Math.min(yMax(), y));
cv.addEventListener('pointerdown', e => {
  if (mode !== 'play') return; e.preventDefault(); if (e.pointerType === 'mouse' || drag) return release();
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, px: g.P.x, py: g.P.y, t: performance.now(), far: 0 }; try { cv.setPointerCapture(e.pointerId); } catch (x) {}
});
cv.addEventListener('pointermove', e => {
  if (mode !== 'play') return; const p = g.P;
  if (e.pointerType === 'mouse') { const r = cv.getBoundingClientRect(); p.tx = clampX((e.clientX - r.left) / S - 40); p.ty = clampY((e.clientY - r.top) / S); return; }
  if (!drag || drag.id !== e.pointerId) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.far = Math.max(drag.far, Math.hypot(dx, dy));
  if (drag.far > 8) { p.ty = clampY(drag.py + dy / S * 1.4); p.tx = clampX(drag.px + dx / S * 1.2); }
});
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, e => {
  if (!drag || drag.id !== e.pointerId) return; const tap = n === 'pointerup' && drag.far <= 12 && performance.now() - drag.t < 280; drag = null; if (tap && mode === 'play') release();
});
function modeButtons() { $('normal').setAttribute('aria-pressed', !easy); $('easy').setAttribute('aria-pressed', easy); $('about').textContent = easy ? 'I regali partono da soli: tu pensa a volare basso.' : 'Voli e scegli tu quando lasciare i regali.'; }
for (const [id, v] of [['normal', false], ['easy', true]]) $(id).onclick = () => { easy = v; try { localStorage.setItem('bn-facile', v ? '1' : '0'); } catch (e) {} modeButtons(); };
$('pause').onclick = pause; $('go').onclick = () => intro(selected);
$('stops').onclick = e => { const b = e.target.closest('button'); if (b && !b.disabled) intro(+b.dataset.i); };
function soundIcon() { $('sound').innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 9h4l6-5v16l-6-5H3z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="${Sound.on ? 'M16 8q4 4 0 8M19 5q7 7 0 14' : 'm16 9 6 6m0-6-6 6'}"/></svg>`; $('sound').setAttribute('aria-pressed', Sound.on); }
$('sound').onclick = () => { Sound.toggle(); soundIcon(); $('sound').blur(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
new ResizeObserver(resize).observe(cv);
resize(); soundIcon(); home(); requestAnimationFrame(frame);
