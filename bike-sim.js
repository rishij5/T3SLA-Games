/* Physics and levels for Canyon Flip. No drawing in here, so levels can be tested without a browser. */
(function (root) {
'use strict';
const DT = 1 / 240, G = 1100, WR = 17, HR = 11, BASE = 62;
const REST = { rf: BASE, h: Math.hypot(BASE / 2 - 4, 44), hf: Math.hypot(BASE / 2 + 4, 44) };
const VMAX = 700, ease = t => t * t * (3 - 2 * t);

/* ---- level builder: a pen that draws ground from left to right ---- */
function build(def) {
  const L = { name: def.name, segs: [], polys: [], loops: [], hazards: [], pads: [], planks: [], lifts: [], checks: [{ x: 120, y: 0 }], end: 0, low: 0 };
  let x = -1600, y = 0, poly = [[x, y]];
  const to = (nx, ny) => { L.segs.push({ x1: x, y1: y, x2: nx, y2: ny }); poly.push([nx, ny]); x = nx; y = ny; L.low = Math.max(L.low, y); };
  const gap = (w, dy) => { L.polys.push(poly); x += w; y += dy; poly = [[x, y]]; };
  const curve = (dx, dy, f) => { const n = Math.max(6, Math.ceil(dx / 22)), sx = x, sy = y; for (let i = 1; i <= n; i++) to(sx + dx * i / n, sy + dy * f(i / n)); };
  const pen = {
    flat: w => to(x + w, y), drop: h => to(x + 1, y + h), hill: (w, dy) => curve(w, dy, ease), kick: (w, h) => curve(w, -h, t => t * t), land: (w, h) => curve(w, h, t => 1 - (1 - t) * (1 - t)),
    bumps: (n, w, h) => { for (let i = 0; i < n; i++) { curve(w / 2, -h, ease); curve(w / 2, h, ease); } }, gap,
    spikes: w => { L.hazards.push({ k: 'spikes', x, y, w }); to(x + w, y); },
    saw: (dx, up, r, ax = 0, ay = 0, T = 2, ph = 0) => L.hazards.push({ k: 'saw', x: x + dx, y: y - up, r, ax, ay, T, ph }),
    boost: () => { L.pads.push({ k: 'boost', x, y, w: 90 }); to(x + 90, y); },
    spring: v => { L.pads.push({ k: 'spring', x, y, w: 80, v }); to(x + 80, y); },
    planks: n => { const y0 = y; L.polys.push(poly); for (let i = 0; i < n; i++) L.planks.push({ x1: x + i * 46, x2: x + i * 46 + 45, y: y0 }); x += n * 46; poly = [[x, y]]; },
    lift: (w, up, T) => { L.lifts.push({ x1: x + 14, x2: x + w - 14, y, up, T }); gap(w, 70); to(x, y - 70 - up); },
    loop: r => { L.loops.push({ x: x + r * .35, y: y - r, r, i: L.loops.length }); to(x + r * .7, y); },
    check: () => L.checks.push({ x: x + 40, y }),
  };
  pen.flat(2020); def.draw(pen); L.end = x + 60; pen.flat(1700); L.polys.push(poly);
  for (const lp of L.loops) {
    const n = 44; lp.halves = [[], []];                    // right half going up, left half coming down
    for (let i = 0; i < n; i++) {
      const a = Math.PI / 2 - i / n * Math.PI * 2, b = Math.PI / 2 - (i + 1) / n * Math.PI * 2;
      lp.halves[i < n / 2 ? 0 : 1].push({ x1: lp.x + Math.cos(a) * lp.r, y1: lp.y + Math.sin(a) * lp.r, x2: lp.x + Math.cos(b) * lp.r, y2: lp.y + Math.sin(b) * lp.r });
    }
  }
  return L;
}

const LEVELS = [
  { name: 'First light', draw: p => { p.hill(300, 60); p.flat(260); p.kick(200, 50); p.gap(130, 20); p.land(260, 60); p.flat(300); p.bumps(3, 260, 30); p.check(); p.flat(420); p.kick(240, 70); p.gap(210, 20); p.land(320, 90); p.flat(300); p.check(); p.flat(260); p.kick(180, 45); p.drop(45); p.flat(300); p.bumps(2, 340, 55); p.flat(200); p.kick(260, 90); p.gap(260, 30); p.land(340, 110); p.flat(320); } },
  { name: 'Dry wash', draw: p => { p.hill(500, 190); p.kick(260, 80); p.gap(260, 30); p.land(340, 100); p.flat(320); p.check(); p.flat(420); p.kick(180, 50); p.drop(50); p.spikes(110); p.flat(320); p.hill(300, -50); p.flat(260); p.boost(); p.flat(80); p.kick(260, 100); p.gap(440, 60); p.land(420, 140); p.flat(300); p.check(); p.flat(240); p.bumps(3, 300, 45); p.flat(200); p.kick(200, 60); p.drop(60); p.spikes(170); p.flat(400); p.kick(240, 80); p.gap(260, 20); p.land(320, 90); p.flat(320); } },
  { name: 'Loose planks', draw: p => { p.hill(300, 80); p.flat(120); p.planks(8); p.flat(300); p.kick(220, 65); p.gap(200, 20); p.land(300, 80); p.flat(200); p.check(); p.flat(240); p.planks(14); p.flat(300); p.bumps(2, 320, 45); p.flat(260); p.kick(200, 60); p.drop(60); p.spikes(150); p.flat(400); p.check(); p.flat(200); p.planks(6); p.flat(140); p.planks(6); p.flat(140); p.planks(10); p.flat(300); p.kick(220, 70); p.gap(220, 20); p.planks(9); p.flat(320); } },
  { name: 'Round trip', draw: p => { p.hill(620, 280); p.boost(); p.flat(100); p.loop(125); p.flat(560); p.check(); p.flat(260); p.hill(340, 110); p.kick(260, 100); p.gap(300, 40); p.land(360, 120); p.flat(120); p.boost(); p.flat(110); p.loop(145); p.flat(460); p.check(); p.flat(220); p.kick(200, 60); p.gap(200, 20); p.land(300, 80); p.flat(200); p.boost(); p.flat(120); p.loop(140); p.flat(420); p.boost(); p.flat(120); p.loop(155); p.flat(420); } },
  { name: 'Sawmill', draw: p => { p.flat(200); p.saw(160, 10, 34, 0, 120, 2.4); p.flat(460); p.hill(240, -50); p.saw(110, 10, 34, 0, 130, 2, .5); p.flat(420); p.check(); p.flat(380); p.kick(220, 70); p.saw(140, -110, 44, 0, 40, 1.8); p.gap(280, 40); p.land(320, 80); p.flat(300); p.saw(120, 190, 40, 130, 0, 2.6); p.kick(160, 40); p.drop(40); p.spikes(110); p.flat(440); p.check(); p.flat(300); p.saw(200, 10, 34, 0, 125, 1.9); p.flat(420); p.saw(100, 10, 34, 0, 125, 2.3, .3); p.flat(420); p.planks(8); p.saw(120, 175, 40, 160, 0, 2.2); p.flat(460); } },
  { name: 'High lift', draw: p => { p.flat(200); p.lift(260, 170, 5); p.flat(420); p.kick(200, 55); p.gap(240, 60); p.land(280, 70); p.flat(120); p.check(); p.flat(340); p.spring(820); p.gap(330, -110); p.flat(480); p.hill(500, 260); p.flat(300); p.check(); p.flat(240); p.lift(260, 200, 5.5); p.flat(460); p.spring(860); p.gap(360, -120); p.flat(420); p.kick(260, 90); p.gap(380, 80); p.land(420, 140); p.flat(320); } },
  { name: 'Backflip gulch', draw: p => { p.hill(700, 330); p.kick(300, 150); p.gap(560, 90); p.land(520, 220); p.flat(260); p.check(); p.flat(260); p.boost(); p.kick(280, 140); p.saw(300, 40, 40, 0, 60, 2.2); p.gap(560, 60); p.land(520, 200); p.flat(320); p.check(); p.flat(300); p.boost(); p.flat(80); p.kick(300, 150); p.gap(540, 80); p.land(560, 230); p.flat(320); } },
  { name: 'Mesa run', draw: p => { p.hill(560, 260); p.boost(); p.flat(120); p.loop(130); p.flat(300); p.planks(9); p.flat(300); p.kick(220, 80); p.gap(300, 20); p.land(340, 100); p.flat(120); p.check(); p.flat(260); p.saw(160, 10, 34, 0, 125, 2.2); p.flat(460); p.boost(); p.kick(260, 120); p.gap(500, 60); p.land(460, 180); p.flat(140); p.check(); p.flat(260); p.planks(12); p.flat(200); p.hill(420, 180); p.boost(); p.flat(120); p.loop(150); p.flat(460); p.check(); p.flat(260); p.lift(260, 180, 5); p.flat(420); p.kick(200, 60); p.drop(60); p.spikes(150); p.flat(420); p.boost(); p.kick(300, 150); p.gap(600, 80); p.land(520, 220); p.flat(320); } },
];

const sawPos = (h, t) => { const s = Math.sin((t / h.T + h.ph) * Math.PI * 2); return [h.x + h.ax * s, h.y + h.ay * s]; };
// lifts pause at the bottom and at the top
const liftY = (l, t) => l.y - l.up * ease(Math.max(0, Math.min(1, ((.5 - .5 * Math.cos(t / l.T * Math.PI * 2)) - .3) / .4)));

/* ---- one ride ---- */
class Ride {
  constructor(level) { this.L = level; this.t = 0; this.check = 0; this.flips = 0; this.crashes = 0; this.done = false; this.spawn(); }
  spawn() {
    const c = this.L.checks[this.check], x = c.x, y = c.y - WR;
    const P = (px, py) => ({ x: px, y: py, vx: 0, vy: 0, g: false });
    this.r = P(x, y); this.f = P(x + BASE, y); this.h = P(x + BASE / 2 - 4, y - 44);
    this.pts = [this.r, this.f, this.h];
    this.dead = 0; this.air = 0; this.spin = 0; this.gone = {}; this.phase = this.L.loops.map(l => x > l.x ? 1 : 0); this.springT = 0; this.events = [];
  }
  get angle() { return Math.atan2(this.f.y - this.r.y, this.f.x - this.r.x); }
  get speed() { return Math.hypot(this.r.vx + this.f.vx, this.r.vy + this.f.vy) / 2; }
  near(x) {
    const L = this.L, out = [];
    for (const s of L.segs) if (s.x2 > x - 120 && s.x1 < x + 120) out.push(s);
    for (let i = 0; i < L.planks.length; i++) { const p = L.planks[i]; if (p.x2 > x - 120 && p.x1 < x + 120 && !(this.t - this.gone[i] > .22)) out.push({ x1: p.x1, y1: p.y, x2: p.x2, y2: p.y, plank: i }); }
    for (const l of L.lifts) if (l.x2 > x - 120 && l.x1 < x + 120) { const y = liftY(l, this.t); out.push({ x1: l.x1, y1: y, x2: l.x2, y2: y }); }
    for (const l of L.loops) if (Math.abs(x - l.x) < l.r + 140) out.push(...l.halves[this.phase[l.i]]);
    return out;
  }
  hit(p, rad, segs) {
    for (const s of segs) {
      const dx = s.x2 - s.x1, dy = s.y2 - s.y1, u = Math.max(0, Math.min(1, ((p.x - s.x1) * dx + (p.y - s.y1) * dy) / (dx * dx + dy * dy || 1)));
      const nx = p.x - s.x1 - dx * u, ny = p.y - s.y1 - dy * u, d = Math.hypot(nx, ny);
      if (d >= rad || d === 0) continue;
      p.x += nx / d * (rad - d); p.y += ny / d * (rad - d); p.g = true; p.nx = nx / d; p.ny = ny / d;
      if (s.plank != null && this.gone[s.plank] == null) this.gone[s.plank] = this.t;
    }
  }
  crash() { if (!this.dead) { this.dead = 1e-6; this.crashes++; this.events.push('crash'); for (const p of this.pts) { p.vx += (Math.random() - .5) * 260; p.vy -= 120 + Math.random() * 200; } } }
  step(inp) {
    if (this.done) return;
    this.t += DT;
    const { r, f, h, pts, L } = this, alive = !this.dead;
    if (this.dead && (this.dead += DT) > .9) return this.spawn();
    const a0 = this.angle, ground = r.g || f.g;
    for (const p of pts) p.vy += G * DT;
    if (alive) {
      if (inp.gas && r.g) { const tx = -r.ny, ty = r.nx, v = r.vx * tx + r.vy * ty; if (v < VMAX) { const a = 1900 * (1 - Math.max(0, v) / VMAX * .55) * DT; r.vx += tx * a; r.vy += ty * a; f.vx += tx * a * .35; f.vy += ty * a * .35; } }
      if (inp.brake) for (const p of [r, f]) if (p.g) { const tx = -p.ny, ty = p.nx, v = p.vx * tx + p.vy * ty, a = v > 0 ? -1700 : v > -150 ? -500 : 0, dv = Math.max(a * DT, v > 0 ? -v - 1 : -99); p.vx += tx * dv; p.vy += ty * dv; }
      const cx = (r.x + f.x + h.x) / 3, cy = (r.y + f.y + h.y) / 3, mvx = (r.vx + f.vx + h.vx) / 3, mvy = (r.vy + f.vy + h.vy) / 3;
      let I = 0, W = 0; for (const p of pts) { const X = p.x - cx, Y = p.y - cy; I += X * X + Y * Y; W += X * (p.vy - mvy) - Y * (p.vx - mvx); }
      const w = W / I, lean = Math.max(-1, Math.min(1, inp.lean || 0));
      let dw = lean ? lean * (ground ? 17 : 26) * DT : 0;
      if (Math.abs(w + dw) > 7.5 && Math.sign(dw) === Math.sign(w)) dw = 0;
      if (!lean && !ground) dw = -w * 3.2 * DT;
      for (const p of pts) { p.vx -= (p.y - cy) * dw; p.vy += (p.x - cx) * dw; }
    }
    for (const p of pts) { p.px = p.x; p.py = p.y; p.x += p.vx * DT; p.y += p.vy * DT; p.g = false; }
    const segs = this.near(r.x + BASE / 2);
    const link = (a, b, len) => { const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, k = (d - len) / d / 2; a.x += dx * k; a.y += dy * k; b.x -= dx * k; b.y -= dy * k; };
    for (let i = 0; i < 6; i++) {
      if (alive) { link(r, f, REST.rf); link(r, h, REST.h); link(f, h, REST.hf); } else link(r, f, REST.rf);
      this.hit(r, WR, segs); this.hit(f, WR, segs); if (!alive) this.hit(h, HR, segs);
    }
    for (const p of pts) { p.vx = (p.x - p.px) / DT; p.vy = (p.y - p.py) / DT; }
    if (!alive) return;
    const probe = { x: h.x, y: h.y, g: false }; this.hit(probe, HR, segs); if (probe.g) return this.crash();
    const mx = (r.x + f.x) / 2, my = (r.y + f.y) / 2;
    for (const l of L.loops) {
      if (this.phase[l.i] === 0 && my < l.y - l.r * .45 && mx < l.x + 12 && Math.abs(mx - l.x) < l.r) this.phase[l.i] = 1;
      else if (this.phase[l.i] === 1 && mx < l.x - l.r - 90) this.phase[l.i] = 0;
    }
    for (const z of L.hazards) {
      if (z.k === 'spikes') { for (const p of [r, f]) if (p.x > z.x + 4 && p.x < z.x + z.w - 4 && Math.abs(p.y - z.y) < WR + 9) return this.crash(); }
      else { const [sx, sy] = sawPos(z, this.t); if (Math.hypot(r.x - sx, r.y - sy) < z.r + WR - 5 || Math.hypot(f.x - sx, f.y - sy) < z.r + WR - 5 || Math.hypot(h.x - sx, h.y - sy) < z.r + HR - 3) return this.crash(); }
    }
    for (const z of L.pads) if (f.x > z.x && r.x < z.x + z.w && Math.abs(r.y + WR - z.y) < 14) {
      if (z.k === 'boost') { if (r.vx < 1080) for (const p of pts) p.vx += 2600 * DT; if (!(this.t - this.boostT < .5)) this.events.push('boost'); this.boostT = this.t; }
      else if (this.t > this.springT) { for (const p of pts) { p.vy = -z.v; p.vx = Math.max(p.vx, 420); } this.springT = this.t + .6; this.events.push('spring'); }
    }
    let da = this.angle - a0; da = Math.atan2(Math.sin(da), Math.cos(da));
    if (!r.g && !f.g) { this.air += DT; this.spin += da; }
    else { if (this.air > .25) { const n = Math.floor((Math.abs(this.spin) + .9) / (Math.PI * 2)); if (n) { this.flips += n; this.events.push('flip'); } else if (this.air > .5) this.events.push('land'); } this.air = 0; this.spin = 0; }
    for (let i = this.check + 1; i < L.checks.length; i++) if (mx > L.checks[i].x) { this.check = i; this.events.push('check'); }
    if (my > L.low + 700) return this.crash();
    if (mx > L.end) { this.done = true; this.events.push('done'); }
  }
  get time() { return Math.max(0, this.t - this.flips * .5); }
}
const api = { DT, WR, HR, LEVELS, build, Ride, sawPos, liftY };
if (typeof module !== 'undefined') module.exports = api; else root.BikeSim = api;
})(this);
