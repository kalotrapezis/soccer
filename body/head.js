/* Ποδόσφαιρο — body/head.js: a head as parameters, the hair as strands. No libraries; browser (global Head, Body.Head) and node.
   Head.make(params) → a head: its strands are made once from the seed, so the same man always has the same hair.
   Head.draw(ctx, head, x, y, r, yaw, roll)   r = head radius in px; yaw 0 = he faces the camera, + = his face turns to screen right;
                                              roll = the head's lean on screen (radians). It draws the top of the neck too (hair may hang behind it).
   params = { seed, skin, hair,                        colours as '#rrggbb'
              length:   none | buzz | short | medium | shoulder | long
              texture:  straight | wavy | curly | coily
              volume:   0–1          fringe: 0–1 (0 = swept off the forehead)
              parting:  none | left | right | centre
              tied:     none | ponytail | bun          (medium hair and longer)
              hairline: normal | receding | bald       (bald = bald on top, hair at the sides and back)
              shaved:   the sides shaved (true / false)
              beard:    0 none, 1 stubble, 2 full      tache: a moustache (true / false) }
   Units: the head is a ball of radius 1 around (0, 0, 0); x = forward (the face), y = his left, z = up. The shoulders are at z = Head.SHOULDER.
   Level of detail: below Head.LOD px of radius the silhouette (the scalp's cap and a few fat locks: two fills and a highlight);
   above it every strand is stroked. Both are painted once per head and facing (32 facings) into a sheet and copied from it. */
(function (root) {
'use strict';
const LENGTHS = ['none', 'buzz', 'short', 'medium', 'shoulder', 'long'], TEXTURES = ['straight', 'wavy', 'curly', 'coily'],
  PARTINGS = ['none', 'left', 'right', 'centre'], TIED = ['none', 'ponytail', 'bun'], HAIRLINES = ['normal', 'receding', 'bald'];
const ARC = { none: 0, buzz: .04, short: .3, medium: 2.2, shoulder: 3.4, long: 5 },   // a strand's length along itself, in head radii
  CUT = { none: 9, buzz: -9, short: -9, medium: -.8, shoulder: -1.4, long: -2.7 },    // the haircut's line: no strand hangs below it
  SHOULDER = -1.47;   // skeleton: neck bone .115 h under the head's centre, the drawn head radius .078 h
// per texture: gravity, how much a strand stands off the scalp, the hair mass's thickness, the wave (size, length), step, stroke width, fat lock radius
const TEX = {
  straight: { g: 2.4, v: .15, lift: .08, amp: 0, wl: 1, ds: .3, w: .065, fat: .24 },
  wavy: { g: 2, v: .28, lift: .14, amp: .07, wl: .9, ds: .15, w: .07, fat: .28 },
  curly: { g: 2.1, v: .5, lift: .26, amp: .1, wl: .45, ds: .09, w: .08, fat: .33 },
  coily: { g: .3, v: 1, lift: .44, amp: .07, wl: .26, ds: .07, w: .09, fat: .36 } };
// the hairline: the lowest elevation (degrees) with hair, by the angle from the front (0) round to the back (180)
const LINE = { normal: [0, 38, 45, 32, 75, 2, 110, -8, 180, -38], receding: [0, 57, 40, 68, 75, 8, 110, -8, 180, -38] }, BALD_TOP = [0, -90, 50, 8, 80, 28, 180, 36];
const lin = (t, x) => { for (let i = 2; i < t.length; i += 2) if (x <= t[i]) return t[i - 1] + (t[i + 1] - t[i - 1]) * (x - t[i - 2]) / (t[i] - t[i - 2]); return t[t.length - 1]; };
const RAD = Math.PI / 180, clamp = (x, a, b) => x < a ? a : x > b ? b : x;
function rng(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const mix = (a, b, u) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - u) + parseInt(b.substr(i, 2), 16) * u).toString(16).padStart(2, '0')).join('');
const HEX = /^#[0-9a-f]{6}$/i;

// what is wrong with these parameters (null = nothing)
function valid(p) {
  const bad = [];
  if (!p || typeof p !== 'object') return 'not an object';
  for (const [k, list] of [['length', LENGTHS], ['texture', TEXTURES], ['parting', PARTINGS], ['tied', TIED], ['hairline', HAIRLINES]]) if (!list.includes(p[k])) bad.push(k + '=' + p[k]);
  for (const k of ['volume', 'fringe']) if (!(p[k] >= 0 && p[k] <= 1)) bad.push(k + '=' + p[k]);
  for (const k of ['skin', 'hair']) if (!HEX.test(p[k])) bad.push(k + '=' + p[k]);
  if (![0, 1, 2].includes(p.beard)) bad.push('beard=' + p.beard);
  if (!Number.isInteger(p.seed)) bad.push('seed=' + p.seed);
  if (p.tied !== 'none' && LENGTHS.indexOf(p.length) < 3) bad.push('tied hair shorter than medium');
  return bad.length ? bad.join(', ') : null;
}
// fills what is missing and drops what cannot be (tied short hair)
function norm(q) {
  const p = Object.assign({ seed: 1, skin: '#e0ac7e', hair: '#2e1d12', length: 'short', texture: 'straight', volume: .5, fringe: 0, parting: 'none', tied: 'none', hairline: 'normal', shaved: false, beard: 0, tache: false }, q);
  p.volume = clamp(+p.volume || 0, 0, 1); p.fringe = clamp(+p.fringe || 0, 0, 1); p.seed |= 0;
  if (LENGTHS.indexOf(p.length) < 3) p.tied = 'none';
  return p;
}
// random parameters from a seed (the viewer and the tests; the game's own mix is lookOf in index.html)
const R_SKIN = ['#f6d5b8', '#eec39a', '#e0ac7e', '#c98d5f', '#b07448', '#8d5a3b', '#6e4429', '#4e3020'], R_HAIR = ['#141414', '#2e1d12', '#4f3220', '#7d5634', '#c8a35e', '#9c4524', '#8c8a86'];
function random(seed) {
  const r = rng(seed * 7919 + 17), pick = a => a[r() * a.length | 0];
  const p = { seed, skin: pick(R_SKIN), hair: pick(R_HAIR), length: r() < .08 ? 'none' : pick(LENGTHS.slice(1)), texture: pick(TEXTURES), volume: Math.round(r() * 10) / 10, fringe: r() < .4 ? 0 : Math.round(r() * 10) / 10,
    parting: pick(PARTINGS), tied: 'none', hairline: r() < .75 ? 'normal' : pick(HAIRLINES), shaved: r() < .25, beard: r() < .6 ? 0 : r() < .6 ? 1 : 2, tache: r() < .1 };
  if (LENGTHS.indexOf(p.length) >= 3 && r() < .4) p.tied = r() < .6 ? 'ponytail' : 'bun';
  return p;
}
const label = p => p.length === 'none' ? 'bald' : p.tied !== 'none' ? p.tied : (p.hairline === 'normal' ? '' : p.hairline === 'bald' ? 'bald-top ' : 'receding ') + p.length + (p.length === 'buzz' ? '' : ' ' + p.texture);

// ---------- the strands ----------
const sph = (a, e) => [Math.cos(e * RAD) * Math.cos(a * RAD), Math.cos(e * RAD) * Math.sin(a * RAD), Math.sin(e * RAD)];
const unit = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; v[0] /= l; v[1] /= l; v[2] /= l; return v; };
const tang = (v, n) => { const d = v[0] * n[0] + v[1] * n[1] + v[2] * n[2]; return [v[0] - n[0] * d, v[1] - n[1] * d, v[2] - n[2] * d]; };   // the part of v along the scalp at n
function fib(N, fn) { for (let i = 0; i < N; i++) { const z = 1 - (2 * i + 1) / N, a = i * 2.399963, c = Math.sqrt(1 - z * z); fn([c * Math.cos(a), c * Math.sin(a), z]); } }   // N points spread evenly on the ball, top first
const CROWN = unit([-.35, 0, .94]);

function make(par) {
  const p = norm(par), tx = TEX[p.texture], li = LENGTHS.indexOf(p.length), bald = p.hairline === 'bald';
  const arc0 = ARC[bald && li > 2 ? 'short' : p.length], arc = li < 3 ? arc0 : p.texture === 'coily' ? Math.min(.6, arc0 * .2) : p.texture === 'curly' ? arc0 * .55 : arc0, cut = CUT[p.length];
  const lo = th => lin(LINE[p.hairline] || LINE.normal, Math.abs(th)), hi = th => bald ? lin(BALD_TOP, Math.abs(th)) : 90;
  const tied = p.tied !== 'none', mass = li < 2 ? 0 : tx.lift * p.volume * Math.min(1, arc / .4);
  // how far the hair mass stands off the scalp at a place
  const lift = (th, el) => li === 0 ? 0 : li === 1 || p.shaved && el < 22 ? .015 : tied ? .035 : (li === 2 ? .05 : .07) + mass;
  const knot = unit(p.tied === 'bun' ? [-.8, 0, .6] : [-.9, 0, .42]);
  const H = { p, label: label(p), strands: null, locks: [], beard: [], lo, hi, lift, views: [],
    col: { skin: p.skin, ear: mix(p.skin, '#5a2a1a', .16), base: li === 1 ? mix(p.hair, p.skin, .42) : p.hair } };
  H.col.dark = mix(H.col.base, '#000000', li === 1 ? .18 : .3); H.col.light = mix(H.col.base, '#ffe6c0', li === 1 ? .1 : .2);
  H.col.beard = p.beard === 1 ? mix(p.hair, p.skin, .55) : p.hair; H.col.beardDark = mix(H.col.beard, '#000000', .18);
  H.w = tx.w;

  // one strand from a root: along the scalp's flow, pulled down by its weight, kept outside the skull, the neck and the face, waved by the texture
  function grow(r, n, o) {
    const el = Math.asin(n[2]) / RAD, th = Math.abs(Math.atan2(n[1], n[0])) / RAD, front = th < 60 && el > 20, fr = front && p.fringe > 0, lf = lift(th, el);
    let A = o.arc != null ? o.arc : p.shaved && el < 22 ? ARC.buzz : fr ? Math.min(arc, .2 + .55 * p.fringe) : arc * (.85 + .3 * r());
    const out = [n[0], n[1], n[2]];
    if (A < .06) { out.push(n[0] * (1 + A), n[1] * (1 + A), n[2] * (1 + A)); return out; }
    if (tied && !fr && !o.tail && !(p.shaved && el < 22)) {   // pulled back to the knot, sleek on the scalp
      const w = Math.acos(clamp(n[0] * knot[0] + n[1] * knot[1] + n[2] * knot[2], -1, 1)), s = Math.sin(w) || 1;
      for (let i = 1; i <= 4; i++) { const u = i / 4, a = Math.sin((1 - u) * w) / s, b = Math.sin(u * w) / s; out.push((n[0] * a + knot[0] * b) * 1.035, (n[1] * a + knot[1] * b) * 1.035, (n[2] * a + knot[2] * b) * 1.035); }
      return out;
    }
    // the flow on the scalp: down, away from the crown, away from the parting; the front falls as a fringe or is swept back or aside
    let f = tang([0, 0, -1], n);
    const c = unit(tang([n[0] - CROWN[0], n[1] - CROWN[1], n[2] - CROWN[2]], n)); f[0] += c[0] * .5; f[1] += c[1] * .5; f[2] += c[2] * .5;
    const y0 = p.parting === 'left' ? .4 : p.parting === 'right' ? -.4 : 0, sg = n[1] - y0 >= 0 ? 1 : -1, part = p.parting !== 'none';
    if (part) { const s = tang([0, sg, 0], n), w = el > 30 ? 1.1 : .15; f[0] += s[0] * w; f[1] += s[1] * w; f[2] += s[2] * w; }
    let v = clamp(.1 + tx.v * (.25 + .75 * p.volume) * .8, 0, .95);
    if (fr) { const s = tang([1, 0, -.3], n); f[0] += s[0] * (.5 + p.fringe); f[1] += s[1] * (.5 + p.fringe); f[2] += s[2] * (.5 + p.fringe); }
    else if (front && !o.tail) { const s = tang(part && y0 ? [-.5, sg, .1] : [-1, 0, .15], n); f[0] = s[0] * 1.5 + f[0] * .2; f[1] = s[1] * 1.5 + f[1] * .2; f[2] = s[2] * 1.5 + f[2] * .2; v = Math.min(.95, v + .2); }
    unit(f);
    const d = o.dir || unit([f[0] * (1 - v) + n[0] * v, f[1] * (1 - v) + n[1] * v, f[2] * (1 - v) + n[2] * v]);
    const ds = Math.max(o.fat ? .28 : tx.ds, A / 26), g = tx.g * (o.tail ? 1.2 : clamp(A / .9, .1, 1)), ph = r() * 6.283 + (p.texture === 'wavy' ? th * .05 : 0), amp = o.fat ? 0 : tx.amp;
    let x = n[0] * (o.r0 || 1), y = n[1] * (o.r0 || 1), z = n[2] * (o.r0 || 1), s = 0, px = x, py = y, pz = z;
    while (s < A - 1e-6) {
      const st = Math.min(ds, A - s); s += st;
      d[2] -= g * st; unit(d); x += d[0] * st; y += d[1] * st; z += d[2] * st;
      if (!fr && x > .22 && z < .3 && z > -1) x = .22;   // not across the face
      if (z > -.75) { const rr = Math.hypot(x, y, z), R = 1 + lf; if (rr < R) { const nx = x / rr, ny = y / rr, nz = z / rr, dn = d[0] * nx + d[1] * ny + d[2] * nz; x = nx * R; y = ny * R; z = nz * R; if (dn < 0) { d[0] -= nx * dn; d[1] -= ny * dn; d[2] -= nz * dn; unit(d); } } }
      else { const h = Math.hypot(x, y) || 1e-6, m = .62 + Math.max(0, -1.3 - z) * .25; if (h < m) { x *= m / h; y *= m / h; } }   // the neck, then it lies on the shoulders and the back
      let ox = x, oy = y, oz = z;
      if (amp) {   // the wave: across the strand (wavy), round it (curls)
        const rr = Math.hypot(x, y, z) || 1; let ax = d[1] * z / rr - d[2] * y / rr, ay = d[2] * x / rr - d[0] * z / rr, az = d[0] * y / rr - d[1] * x / rr; const al = Math.hypot(ax, ay, az);
        if (al > .05) { ax /= al; ay /= al; az /= al; const k = amp * Math.min(1, s / .35), w = ph + s * 6.283 / tx.wl, sn = Math.sin(w) * k, cs = p.texture === 'wavy' ? 0 : Math.cos(w) * k * .7;
          ox += ax * sn + (ay * d[2] - az * d[1]) * cs; oy += ay * sn + (az * d[0] - ax * d[2]) * cs; oz += az * sn + (ax * d[1] - ay * d[0]) * cs; }
      }
      if (oz < cut) { const u = (pz - cut) / (pz - oz || 1); if (pz > cut) out.push(px + (ox - px) * u, py + (oy - py) * u, cut); break; }
      out.push(ox, oy, oz); px = ox; py = oy; pz = oz;
    }
    return out;
  }
  const inHair = n => { const el = Math.asin(n[2]) / RAD, th = Math.atan2(n[1], n[0]) / RAD; return el >= lo(th) && el <= hi(th); };
  const tone = t => t < .55 ? 0 : t < .82 ? 1 : 2, tw = tx.fat * (.7 + .3 * p.volume), rb = [.3, .36, .42][Math.max(0, li - 3)], bc = [knot[0] * (1.05 + rb * .6), 0, knot[2] * (1.05 + rb * .6)];
  // every strand (close up only: made when first needed)
  H.all = () => {
    if (H.strands) return H.strands;
    const S = H.strands = [], r = rng(p.seed * 2654435761 + 11); if (li === 0) return S;
    fib(420, n => { if (inHair(n)) S.push({ pts: grow(r, n, {}), tone: tone(r()) }); });
    S.reverse();   // the top of the head last: it lies over the hair below
    if (p.tied === 'ponytail') for (let i = 0; i < 28; i++) { const j = [(r() - .5) * .2, (r() - .5) * .2, (r() - .5) * .2];
      S.push({ pts: grow(r, unit([knot[0] + j[0], knot[1] + j[1], knot[2] + j[2]]), { tail: true, arc: 3.6, r0: 1.05, dir: unit([knot[0] + j[0], j[1] * 3, .1 + j[2]]) }), tone: tone(r()) }); }
    if (p.tied === 'bun') for (let i = 0; i < 14; i++) { const q = [], rr = rb * (.45 + .55 * i / 13), off = rb * (.5 - i / 13 * .8), a0 = r() * 6.283;   // rings round the knot's direction
      for (let k = 0; k <= 9; k++) { const a = a0 + k * 6.283 / 9; q.push(bc[0] + knot[0] * off + knot[2] * Math.sin(a) * rr, Math.cos(a) * rr, bc[2] + knot[2] * off - knot[0] * Math.sin(a) * rr); }
      S.push({ pts: q, tone: i % 3 }); }
    return S;
  };
  if (li > 1) {   // the fat locks of the silhouette: fewer, smooth, from the same rule
    const r2 = rng(p.seed * 2654435761 + 12), fat0 = Math.min(tx.fat * (.75 + .5 * p.volume), .05 + arc * .17);
    fib(92, n => { if (!inHair(n)) return; const el = Math.asin(n[2]) / RAD, th = Math.abs(Math.atan2(n[1], n[0])) / RAD;
      if (p.shaved && el < 22 || tied && !(th < 60 && el > 20 && p.fringe > 0)) return;
      const fr = th < 60 && el > 20 && p.fringe > 0, w = fr ? .12 + .14 * p.fringe : fat0;   // a fringe shows at game size
      H.locks.push({ pts: grow(r2, n, { fat: true }), w0: w, w1: w * .65, tail: fr }); });
    if (p.tied === 'ponytail') for (let i = -1; i <= 1; i++) H.locks.push({ pts: grow(r2, knot, { tail: true, fat: true, arc: 3.6, r0: 1.05, dir: unit([knot[0], i * .12, .1]) }), w0: tw, w1: tw * .45, tail: true });
    if (p.tied === 'bun') H.locks.push({ pts: [bc[0], 0, bc[2], bc[0] + knot[0] * .02, 0, bc[2] + knot[2] * .02], w0: rb * 1.15, w1: rb * 1.15, tail: true });
  }
  // the beard: short strands on the jaw (full), nothing but the tinted skin (stubble); the moustache over the lip
  H.blo = -80; H.bhi = th => p.beard ? (th < 30 ? -33 : th < 60 ? -20 : th <= 95 ? -2 : -99) : -99;
  if (p.beard === 2 || p.tache) {
    const r = rng(p.seed * 2654435761 + 13);
    fib(330, n => { const el = Math.asin(n[2]) / RAD, th = Math.abs(Math.atan2(n[1], n[0])) / RAD, jaw = p.beard === 2 && el > H.blo && el < H.bhi(th), lip = (p.tache || p.beard === 2) && th < 27 && el > -29 && el < -17;
      if (!jaw && !lip) return; const L = lip ? .08 : .1 + .1 * r(), d = unit([n[0] * .6 + (r() - .5) * .3, n[1] * .6 + (lip ? Math.sign(n[1]) * .6 : 0), n[2] * .6 - 1]);
      H.beard.push({ pts: [n[0] * 1.02, n[1] * 1.02, n[2] * 1.02, n[0] * 1.03 + d[0] * L, n[1] * 1.03 + d[1] * L, n[2] * 1.03 + d[2] * L], tone: 0 }); });
  }
  // the lowest point of the hair
  H.low = () => { let mz = 0; for (const st of H.all()) for (let i = 2; i < st.pts.length; i += 3) if (st.pts[i] < mz) mz = st.pts[i]; return mz; };
  return H;
}

// ---------- a facing: the paths in head units, screen axes (x right, y down) ----------
const BINS = 32, P4 = new Float64Array(12);
function view(H, bin, lod) {
  const p = H.p, psi = bin * 2 * Math.PI / BINS, s = Math.sin(psi), c = Math.cos(psi), T = Head.tilt, C = Math.sqrt(1 - T * T), V = { lod };
  // local (x, y, z) → screen X, Y and the depth E toward the camera
  const PX = (x, y) => x * s + y * c, PY = (x, y, z) => -z * C + (x * c - y * s) * T, PE = (x, y, z) => (x * c - y * s) * C + z * T;
  const mk = () => new Path2D();
  const quad = (over, under, q) => {   // q: four corners on the ball, in order
    let e = 0, ar = 0;
    for (let i = 0; i < 4; i++) { const a = q[i]; P4[3 * i] = PX(a[0], a[1]); P4[3 * i + 1] = PY(a[0], a[1], a[2]); e += PE(a[0], a[1], a[2]); }
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; ar += P4[3 * i] * P4[3 * j + 1] - P4[3 * j] * P4[3 * i + 1]; }
    const path = e >= 0 ? over : under; if (!path || Math.abs(ar) < 1e-5) return;
    if (ar > 0) { path.moveTo(P4[0], P4[1]); for (let i = 1; i < 4; i++) path.lineTo(P4[3 * i], P4[3 * i + 1]); }   // every piece turns the same way: one fill joins them
    else { path.moveTo(P4[9], P4[10]); for (let i = 2; i >= 0; i--) path.lineTo(P4[3 * i], P4[3 * i + 1]); }
    path.closePath();
  };
  const cap = (over, under, a0, a1, ncol, nrow, lo, hi, R) => {   // the scalp between lo(θ) and hi(θ), θ from a0 to a1 degrees
    for (let j = 0; j < ncol; j++) {
      const t0 = a0 + (a1 - a0) * j / ncol, t1 = a0 + (a1 - a0) * (j + 1) / ncol, l0 = lo(t0), l1 = lo(t1), h0 = Math.max(l0, hi(t0)), h1 = Math.max(l1, hi(t1));
      if (h0 - l0 < .5 && h1 - l1 < .5) continue;
      for (let k = 0; k < nrow; k++) {
        const e = (l, h, i) => l + (h - l) * i / nrow, pt = (t, el) => { const v = sph(t, el), r = R(t, el); v[0] *= r; v[1] *= r; v[2] *= r; return v; };
        quad(over, under, [pt(t0, e(l0, h0, k)), pt(t1, e(l1, h1, k)), pt(t1, e(l1, h1, k + 1)), pt(t0, e(l0, h0, k + 1))]);
      }
    }
  };
  const fat = (over, under, L, k) => {   // a lock as a chain of capsules
    const q = L.pts, n = q.length / 3;
    for (let i = 0; i < n - 1; i++) {
      const a = 3 * i, b = a + 3, ax = PX(q[a], q[a + 1]), ay = PY(q[a], q[a + 1], q[a + 2]), bx = PX(q[b], q[b + 1]), by = PY(q[b], q[b + 1], q[b + 2]);
      const e = PE(q[a], q[a + 1], q[a + 2]) + PE(q[b], q[b + 1], q[b + 2]), path = e >= 0 ? over : under;
      const ra = (L.w0 + (L.w1 - L.w0) * i / (n - 1)) * k, rb = (L.w0 + (L.w1 - L.w0) * (i + 1) / (n - 1)) * k, g = Math.atan2(by - ay, bx - ax), h = Math.PI / 2;
      path.moveTo(ax + ra * Math.cos(g + h), ay + ra * Math.sin(g + h)); path.arc(ax, ay, ra, g + h, g + 3 * h); path.arc(bx, by, rb, g - h, g + h); path.closePath();
    }
  };
  const lines = (over, under, S, pick) => {   // strands as lines; a strand changes path where it passes behind the head
    for (const st of S) { const q = st.pts, n = q.length / 3, o = pick ? over[st.tone] : over, u = pick ? under && under[0] : under; let cur = null;
      for (let i = 0; i < n - 1; i++) { const a = 3 * i, b = a + 3, path = PE(q[a], q[a + 1], q[a + 2]) + PE(q[b], q[b + 1], q[b + 2]) >= 0 ? o : u;
        if (!path) { cur = null; continue; }
        if (path !== cur) { path.moveTo(PX(q[a], q[a + 1]), PY(q[a], q[a + 1], q[a + 2])); cur = path; }
        path.lineTo(PX(q[b], q[b + 1]), PY(q[b], q[b + 1], q[b + 2])); } }
  };
  const R = (t, el) => 1 + H.lift(Math.abs(t), el), fine = lod > 0;
  if (p.length !== 'none') {
    V.over = mk(); V.under = mk();
    cap(V.over, V.under, -180, 180, fine ? 32 : 16, fine ? 4 : 2, H.lo, H.hi, R);
    H.locks.forEach((L, i) => { if (fine || i % 2 === 0 || L.tail) fat(V.over, V.under, L, 1); });   // the silhouette: every second lock
    if (fine && p.length !== 'buzz') { V.so = [mk(), mk(), mk()]; V.su = [mk()]; lines(V.so, V.su, H.all(), true); }
    else if (!fine) { V.hi = mk(); lines(V.hi, null, H.locks.filter((x, i) => i % 6 === 0)); }   // the highlight: a few locks on the side we see
  }
  if (p.beard) { V.beard = mk(); cap(V.beard, null, -95, 95, fine ? 14 : 8, fine ? 3 : 2, () => H.blo, t => H.bhi(Math.abs(t)), () => p.beard === 2 ? 1.05 : 1.012); }
  if (H.beard.length) { if (!V.beard) V.beard = mk(); if (fine) { V.bs = mk(); lines(V.bs, null, H.beard); } else for (const b of H.beard) fat(V.beard, mk(), { pts: b.pts, w0: .09, w1: .07 }, 1); }
  if (fine) {   // ears; eyes and brows as a hint
    V.ears = mk(); V.eyes = mk(); V.brows = mk();
    for (const sd of [1, -1]) {
      if (PE(0, sd, -.05) > -.35) { const x = PX(0, sd * 1.0), y = PY(0, sd * 1.0, -.05); V.ears.moveTo(x + .2, y); V.ears.ellipse(x, y, .1 + .1 * Math.abs(s * sd > 0 ? c : c), .22, 0, 0, 7); }
      const e = sph(sd * 24, 4); if (PE(e[0], e[1], e[2]) > .12) { const x = PX(e[0], e[1]), y = PY(e[0], e[1], e[2]); V.eyes.moveTo(x + .06, y); V.eyes.arc(x, y, .06, 0, 7); }
      const b0 = sph(sd * 14, 15), b1 = sph(sd * 33, 15); if (PE(b0[0], b0[1], b0[2]) > .1 && PE(b1[0], b1[1], b1[2]) > .1) { V.brows.moveTo(PX(b0[0], b0[1]), PY(b0[0], b0[1], b0[2])); V.brows.lineTo(PX(b1[0], b1[1]), PY(b1[0], b1[1], b1[2])); }
    }
  }
  return V;
}

// the drawing itself, as paths (lod 0 = the silhouette, 1 = every strand)
function paint(ctx, H, V, x, y, r, roll, lod) {
  const C = H.col, cr = Math.cos(roll || 0) * r, sr = Math.sin(roll || 0) * r;
  ctx.save(); ctx.transform(cr, sr, -sr, cr, x, y); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (V.under) { ctx.fillStyle = C.dark; ctx.fill(V.under); if (V.su) { ctx.lineWidth = H.w; ctx.strokeStyle = C.base; ctx.stroke(V.su[0]); } }
  // the head and the top of the neck (over the hair that hangs behind it; the rest of the neck is the body's)
  ctx.beginPath(); ctx.rect(-.32, 0, .64, 1.2); ctx.moveTo(1, 0); ctx.arc(0, 0, 1, 0, 7); ctx.fillStyle = C.skin; ctx.fill();
  if (lod) {
    ctx.fillStyle = C.ear; ctx.fill(V.ears);
    ctx.fillStyle = '#2a201b'; ctx.fill(V.eyes); ctx.lineWidth = .06; ctx.strokeStyle = H.p.length === 'none' ? C.beardDark : C.dark; ctx.stroke(V.brows);
  }
  if (V.beard) { ctx.fillStyle = C.beard; ctx.fill(V.beard); if (V.bs) { ctx.lineWidth = .05; ctx.strokeStyle = C.beardDark; ctx.stroke(V.bs); } }
  if (V.over) {
    ctx.fillStyle = C.base; ctx.fill(V.over);
    if (V.so) { ctx.lineWidth = H.w; for (let i = 0; i < 3; i++) { ctx.strokeStyle = i === 0 ? C.base : i === 1 ? C.dark : C.light; ctx.stroke(V.so[i]); } }
    else if (V.hi) { ctx.lineWidth = .2; ctx.strokeStyle = C.light; ctx.stroke(V.hi); }
  }
  ctx.restore();
}
// A fill of these paths costs far more than the whole old head, so each facing is painted once into a picture and copied from there:
// at game size a sheet of 16 facings per head; close up one picture per facing, 32 facings, kept for the last close-up size used.
// Above Head.BIG backing px of radius (the viewer, a poster) the paths are drawn as they are.
const CW = 4.8, CH = 5.1, OX = 2.4, OY = 2;   // a picture's size and the head's centre in it, in head radii
const canvas = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return cv; };
function draw(ctx, H, x, y, r, yaw, roll) {
  const px = r * Head.dpr, lod = r < Head.LOD ? 0 : 1, bin = ((Math.round((yaw || 0) * BINS / (2 * Math.PI)) % BINS) + BINS) % BINS & (lod ? 31 : 30);
  if (px > Head.BIG || typeof document === 'undefined') { const k = bin + lod * BINS; return paint(ctx, H, H.views[k] || (H.views[k] = view(H, bin, lod)), x, y, r, roll, lod); }
  const R = lod ? (px <= 14 ? 16 : px <= 28 ? 28 : Head.BIG) : Head.dpr > 1.25 ? 20 : 10, w = Math.ceil(CW * R), h = Math.ceil(CH * R), k = lod ? 'close' : 'game';
  let A = H[k], sx = 0, sy = 0, cv;
  if (!A || A.R !== R) A = H[k] = { R, pics: [], sheet: lod ? null : canvas(w * 8, h * 2) };
  if (lod) cv = A.pics[bin] || canvas(w, h); else { cv = A.sheet; sx = (bin >> 1 & 7) * w; sy = (bin >> 4) * h; }
  if (!A.pics[bin]) { A.pics[bin] = cv; const c = cv.getContext('2d'); c.save(); c.beginPath(); c.rect(sx, sy, w, h); c.clip(); paint(c, H, view(H, bin, lod), sx + OX * R, sy + OY * R, R, 0, lod); c.restore(); }
  const s = r / R;
  if (!lod && Math.abs(roll) < .12 || !roll) return ctx.drawImage(cv, sx, sy, w, h, x - OX * r, y - OY * r, w * s, h * s);   // at game size a small lean of the head does not show
  ctx.save(); ctx.translate(x, y); ctx.rotate(roll); ctx.drawImage(cv, sx, sy, w, h, -OX * r, -OY * r, w * s, h * s); ctx.restore();
}

// one head per parameters object (the game keeps the parameters in the man's look)
const made = new WeakMap(), old = new Map();
function of(par) { let H = made.get(par); if (!H) made.set(par, H = make(par)); return H; }
// the seven named styles of the first look (the viewer, the labs, the officials): style, hair, skin, beard
const STYLE = { short: { length: 'short' }, buzz: { length: 'buzz' }, curly: { length: 'medium', texture: 'coily', volume: .8 }, long: { length: 'shoulder', parting: 'centre' },
  tied: { length: 'medium', tied: 'ponytail' }, bald: { length: 'none' }, receding: { length: 'short', hairline: 'receding' } };
function legacy(L) {
  const k = (L.style || 'short') + L.hair + L.skin + (L.beard | 0); let H = old.get(k);
  if (!H) { let h = 0; for (let i = 0; i < k.length; i++) h = h * 31 + k.charCodeAt(i) | 0; old.set(k, H = make(Object.assign({ seed: h, skin: L.skin, hair: L.hair, beard: L.beard | 0 }, STYLE[L.style] || STYLE.short))); }
  return H;
}

const Head = { make, of, legacy, draw, valid, norm, random, label, mix, LENGTHS, TEXTURES, PARTINGS, TIED, HAIRLINES, SHOULDER, BINS,
  tilt: .62,   // the camera looks down: the sine of its angle (the game's TILT)
  LOD: 6.5,    // below this radius (the caller's px): the silhouette
  BIG: 56,     // above this radius in backing px: drawn as paths, not copied from a picture
  dpr: 1 };    // backing pixels per px of the caller's coordinates (the game's SCALE)
if (root.Body) root.Body.Head = Head;
root.Head = Head;
if (typeof module !== 'undefined' && module.exports) module.exports = Head;
})(typeof globalThis !== 'undefined' ? globalThis : this);
