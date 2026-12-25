'use strict';
/* Effetti e Jingle Bells (melodia di pubblico dominio) generati con Web Audio. */
const Sound = (() => {
  let ac, out, timer, next = 0, i = 0, on = true;
  try { on = localStorage.getItem('bn-audio') !== '0'; } catch (e) {}
  const N = { G: 392, C: 523.25, D: 587.33, E: 659.25, F: 698.46, H: 783.99 };
  const song = 'E1 E1 E2 E1 E1 E2 E1 H1 C1.5 D.5 E4 F1 F1 F1.5 F.5 F1 E1 E1 E.5 E.5 E1 D1 D1 E1 D2 H2 E1 E1 E2 E1 E1 E2 E1 H1 C1.5 D.5 E4 F1 F1 F1 F1 F1 E1 E1 E.5 E.5 H1 H1 F1 D1 C4'.split(' ').map(s => [N[s[0]], +s.slice(1)]);
  function note(f, at, d, type = 'triangle', v = .16, to) {
    if (!ac || !on) return; const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, at); if (to) o.frequency.exponentialRampToValueAtTime(to, at + d);
    g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(.001, at + d); o.connect(g).connect(out); o.start(at); o.stop(at + d);
  }
  function tick() { while (next < ac.currentTime + .4) { const [f, b] = song[i], d = b * .27; note(f, next, d + .25, 'triangle', .07); note(f * 2, next, .22, 'sine', .035); note(f / 4, next, d, 'sine', .05); next += d; i = (i + 1) % song.length; } }
  const fx = {
    drop: t => note(520, t, .16, 'sine', .14, 240), ok: t => [784, 988, 1319].forEach((f, k) => note(f, t + k * .07, .35, 'sine', .15)), miss: t => note(210, t, .22, 'triangle', .16, 110),
    hit: t => note(170, t, .4, 'sawtooth', .13, 50), bonus: t => [1047, 1319, 1568, 2093].forEach((f, k) => note(f, t + k * .05, .3, 'sine', .11)),
    warn: t => { note(880, t, .1, 'square', .04); note(880, t + .16, .1, 'square', .04); }, win: t => [523, 659, 784, 1047, 784, 1047].forEach((f, k) => note(f, t + k * .13, .5, 'triangle', .16)),
    lose: t => [0, 1, 2, 3].forEach(k => note(262, t + k * .55, 1.1, 'sine', .22, 255)), bong: t => note(330, t, .8, 'sine', .14, 322),
  };
  return {
    get on() { return on; },
    unlock() { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); out ||= ac.destination; ac.resume(); } catch (e) {} },
    fx(n) { if (ac) fx[n](ac.currentTime); },
    music(p) { clearInterval(timer); timer = 0; if (p && ac) { next = ac.currentTime + .1; timer = setInterval(tick, 120); } },
    toggle() { on = !on; try { localStorage.setItem('bn-audio', on ? '1' : '0'); } catch (e) {} },
  };
})();
