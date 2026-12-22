/* Ποδόσφαιρο — body/head.js: a head as parameters, the hair as strands. No libraries; browser (global Head, Body.Head) and node.
   Head.make(params) → a head: its strands are made once from the seed, so the same man always has the same hair.
   Head.draw(ctx, head, x, y, r, yaw, roll)   r = head radius in px; yaw 0 = he faces the camera, + = his face turns to screen right;
                                              roll = the head's lean on screen (radians). It draws the top of the neck too (hair may hang behind it).
   params = { seed, skin, hair,                        colours as '#rrggbb'
              length:   none | buzz | short | medium | shoulder | long
              texture:  straight | wavy | curly | coily
              volume:   0–1          fringe: 0–1 (0 = swept off the forehead)
              parting:  none | left | right | centre
              tied:     none | ponytail | bun | topknot   (medium hair and longer)
              pattern:  loose | slick | quiff | crop | twists | cornrows   how the hair is worn (twists of medium length and more = dreads)
              hairline: normal | receding | bald       (bald = bald on top, hair at the sides and back)
              shaved:   the sides shaved (true / false)     fade: the sides fade into the skin (true / false)
              band:     a headband's colour, or null
              beard:    0 none, 1 stubble, 2 full, 3 short, 4 goatee      tache: a moustache (true / false)
              the face: every key of FACE below (face, jaw, eyes, eyeSize, eyeGap, eyeCol, brows, browLine, nose, mouth, ears, cheeks, lines, freckles) }
   A parameter that is missing takes its default (for the face the first of its list), so heads saved before the face parts stay valid.
   Units: the head is a ball of radius 1 around (0, 0, 0); x = forward (the face), y = his left, z = up. The shoulders are at z = Head.SHOULDER.
   H.warp turns that ball into his skull (the face's width and length, the jaw, the chin); hair, beard and face all go through it when they are drawn.
   Level of detail: below Head.LOD px of radius the silhouette (the skull's outline, the scalp's cap, a few fat locks, a dot for each eye and a brow);
   above it every strand is stroked and the whole face is drawn. Both are painted once per head and facing (32 facings) into a sheet and copied from it. */
(function (root) {
'use strict';
const LENGTHS = ['none', 'buzz', 'short', 'medium', 'shoulder', 'long'], TEXTURES = ['straight', 'wavy', 'curly', 'coily'],
  PARTINGS = ['none', 'left', 'right', 'centre'], TIED = ['none', 'ponytail', 'bun', 'topknot'], HAIRLINES = ['normal', 'receding', 'bald'],
  PATTERNS = ['loose', 'slick', 'quiff', 'crop', 'twists', 'cornrows'];
// the parts of the face: the first of each list is the default
const FACE = { face: ['oval', 'round', 'square', 'long'], jaw: ['normal', 'pointed', 'strong', 'cleft'],
  eyes: ['almond', 'round', 'narrow', 'droopy'], eyeSize: ['normal', 'small', 'large'], eyeGap: ['normal', 'close', 'wide'], eyeCol: ['brown', 'dark', 'hazel', 'green', 'blue', 'grey'],
  brows: ['medium', 'thin', 'thick'], browLine: ['straight', 'arched', 'slanted'], nose: ['medium', 'small', 'wide', 'long', 'hooked'], mouth: ['medium', 'small', 'wide', 'full'],
  ears: ['medium', 'small', 'large'], cheeks: ['none', 'high', 'hollow'], lines: [0, 1, 2], freckles: [false, true] };
// width; length below the eyes; the width added at the jaw's corner and at the chin (JAW: added to these, then how far the chin comes forward)
const SKULL = { oval: [.9, 1.14, .1, 0], round: [1.03, .97, .3, .2], square: [.95, 1.07, 1, -.6], long: [.82, 1.3, .3, -.1] },
  JAW = { normal: [0, 0, 1, 1.1], pointed: [-.32, -.2, 1.06, 1.2], strong: [.32, .35, 1.06, 1.5], cleft: [.1, .22, 1.03, 1.3] },
  EYE = { almond: [9.4, 5.2, .4, 1.4], round: [8.6, 6.8, 0, 0], narrow: [9.6, 3.3, .2, .8], droopy: [9.2, 5.2, .2, -2.6] },   // half width, half height (degrees), how pointed, the outer corner's rise
  EYECOL = { brown: '#5b3418', dark: '#2a1810', hazel: '#8a6a2c', green: '#4d7a4a', blue: '#3f78ad', grey: '#76858e' },
  BROW = { straight: [18, 18.5, 16], arched: [16, 22.5, 16.5], slanted: [16, 18.5, 19.5] }, BROWW = { thin: .055, medium: .09, thick: .14 },
  NOSE = { medium: [.19, 9, -19, 0], small: [.12, 7, -15, 0], wide: [.16, 15, -19, 0], long: [.23, 8.5, -26, 0], hooked: [.21, 9, -24, .09] },   // how far it stands out, half width, the base (degrees), the hook
  MOUTH = { medium: [14, 2.6, 3.4], small: [10, 2.6, 3.4], wide: [19.5, 2.2, 3], full: [15, 4.6, 6] }, EARS = { medium: [1, 0], small: [.75, -.03], large: [1.25, .07] }, LIP = -34;
const ARC = { none: 0, buzz: .04, short: .3, medium: 2.2, shoulder: 3.4, long: 5 },   // a strand's length along itself, in head radii
  CUT = { none: 9, buzz: -9, short: -9, medium: -.8, shoulder: -1.4, long: -2.7 },    // the haircut's line: no strand hangs below it
  SHOULDER = -1.47;   // skeleton: neck bone .115 h under the head's centre, the drawn head radius .078 h
// per texture: gravity, how much a strand stands off the scalp, the hair mass's thickness, the wave (size, length), step, stroke width, fat lock radius
const TEX = {
  straight: { g: 2.4, v: .15, lift: .08, amp: 0, wl: 1, ds: .3, w: .065, fat: .24 },
  wavy: { g: 2, v: .28, lift: .14, amp: .07, wl: .9, ds: .15, w: .07, fat: .28 },
  curly: { g: 2.1, v: .5, lift: .26, amp: .1, wl: .45, ds: .09, w: .08, fat: .33 },
  coily: { g: .3, v: 1, lift: .44, amp: .07, wl: .26, ds: .07, w: .09, fat: .36 },
  twists: { g: 2.4, v: .32, lift: .16, amp: 0, wl: 1, ds: .16, w: .15, fat: .13 }, cornrows: { g: 2.4, v: .1, lift: 0, amp: 0, wl: 1, ds: .2, w: .1, fat: .1 } };
// the hairline: the lowest elevation (degrees) with hair, by the angle from the front (0) round to the back (180)
const LINE = { normal: [0, 38, 45, 32, 75, 2, 110, -8, 180, -38], receding: [0, 57, 40, 68, 75, 8, 110, -8, 180, -38] }, BALD_TOP = [0, -90, 50, 8, 80, 28, 180, 36],
  SIDE = [0, 20, 60, 30, 100, 26, 180, 10],                              // shaved or faded sides reach up to here
  JOWL = [0, -43, 13, -42, 24, -27, 55, -21, 80, -6, 97, 4];              // the beard's upper edge
const lin = (t, x) => { for (let i = 2; i < t.length; i += 2) if (x <= t[i]) return t[i - 1] + (t[i + 1] - t[i - 1]) * (x - t[i - 2]) / (t[i] - t[i - 2]); return t[t.length - 1]; };
const RAD = Math.PI / 180, clamp = (x, a, b) => x < a ? a : x > b ? b : x;
function rng(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const mix = (a, b, u) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - u) + parseInt(b.substr(i, 2), 16) * u).toString(16).padStart(2, '0')).join('');
const HEX = /^#[0-9a-f]{6}$/i;
const FACE0 = {}; for (const k in FACE) FACE0[k] = FACE[k][0];

// what is wrong with these parameters (null = nothing)
function valid(p) {
  const bad = [];
  if (!p || typeof p !== 'object') return 'not an object';
  for (const [k, list] of [['length', LENGTHS], ['texture', TEXTURES], ['parting', PARTINGS], ['tied', TIED], ['hairline', HAIRLINES]]) if (!list.includes(p[k])) bad.push(k + '=' + p[k]);
  for (const k of ['volume', 'fringe']) if (!(p[k] >= 0 && p[k] <= 1)) bad.push(k + '=' + p[k]);
  for (const k of ['skin', 'hair']) if (!HEX.test(p[k])) bad.push(k + '=' + p[k]);
  for (const k in FACE) if (p[k] !== undefined && !FACE[k].includes(p[k])) bad.push(k + '=' + p[k]);
  if (p.pattern !== undefined && !PATTERNS.includes(p.pattern)) bad.push('pattern=' + p.pattern);
  if (p.band != null && !HEX.test(p.band)) bad.push('band=' + p.band);
  if (![0, 1, 2, 3, 4].includes(p.beard)) bad.push('beard=' + p.beard);
  if (!Number.isInteger(p.seed)) bad.push('seed=' + p.seed);
  if (p.tied !== 'none' && LENGTHS.indexOf(p.length) < 3) bad.push('tied hair shorter than medium');
  if (p.pattern === 'cornrows' && p.tied !== 'none') bad.push('tied cornrows');
  return bad.length ? bad.join(', ') : null;
}
// fills what is missing and drops what cannot be (tied short hair)
function norm(q) {
  const p = Object.assign({}, FACE0, { pattern: 'loose', fade: false, band: null, seed: 1, skin: '#e0ac7e', hair: '#2e1d12', length: 'short', texture: 'straight', volume: .5, fringe: 0, parting: 'none', tied: 'none', hairline: 'normal', shaved: false, beard: 0, tache: false }, q);
  p.volume = clamp(+p.volume || 0, 0, 1); p.fringe = clamp(+p.fringe || 0, 0, 1); p.seed |= 0;
  if (LENGTHS.indexOf(p.length) < 3 || p.pattern === 'cornrows') p.tied = 'none';
  return p;
}
// random parameters from a seed (the viewer and the tests; the game's own mix is lookOf in index.html)
const R_SKIN = ['#f6d5b8', '#eec39a', '#e0ac7e', '#c98d5f', '#b07448', '#8d5a3b', '#6e4429', '#4e3020'], R_HAIR = ['#141414', '#2e1d12', '#4f3220', '#7d5634', '#c8a35e', '#9c4524', '#8c8a86'];
function random(seed) {
  const r = rng(seed * 7919 + 17), pick = a => a[r() * a.length | 0];
  const p = { seed, skin: pick(R_SKIN), hair: pick(R_HAIR), length: r() < .08 ? 'none' : pick(LENGTHS.slice(1)), texture: pick(TEXTURES), volume: Math.round(r() * 10) / 10, fringe: r() < .4 ? 0 : Math.round(r() * 10) / 10,
    parting: pick(PARTINGS), tied: 'none', hairline: r() < .75 ? 'normal' : pick(HAIRLINES), shaved: r() < .25, beard: r() < .6 ? 0 : r() < .6 ? 1 : 2, tache: r() < .1 };
  if (LENGTHS.indexOf(p.length) >= 3 && r() < .4) p.tied = r() < .6 ? 'ponytail' : 'bun';
  if (r() < .4) p.pattern = pick(PATTERNS); if (p.pattern === 'cornrows') p.tied = 'none'; if (p.tied === 'bun' && r() < .5) p.tied = 'topknot';
  p.fade = r() < .3; p.band = r() < .1 ? pick(['#f2f2f2', '#1b1b1b', '#c8242b']) : null; if (p.beard === 2) p.beard = pick([2, 3, 4]);
  return Object.assign(p, face(r));
}
// a random face; r = a random stream (0–1). The defaults come up as often as the rest
function face(r) { const o = {}; for (const k in FACE) o[k] = FACE[k][r() * FACE[k].length | 0]; if (r() < .7) o.freckles = false; return o; }
const label = p => p.length === 'none' ? 'bald' : p.tied !== 'none' ? p.tied : (p.hairline === 'normal' ? '' : p.hairline === 'bald' ? 'bald-top ' : 'receding ') + p.length + (p.length === 'buzz' ? '' : ' ' + (p.pattern && p.pattern !== 'loose' ? p.pattern : p.texture));

// ---------- the strands ----------
const sph = (a, e) => [Math.cos(e * RAD) * Math.cos(a * RAD), Math.cos(e * RAD) * Math.sin(a * RAD), Math.sin(e * RAD)];
const unit = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; v[0] /= l; v[1] /= l; v[2] /= l; return v; };
const tang = (v, n) => { const d = v[0] * n[0] + v[1] * n[1] + v[2] * n[2]; return [v[0] - n[0] * d, v[1] - n[1] * d, v[2] - n[2] * d]; };   // the part of v along the scalp at n
function fib(N, fn) { for (let i = 0; i < N; i++) { const z = 1 - (2 * i + 1) / N, a = i * 2.399963, c = Math.sqrt(1 - z * z); fn([c * Math.cos(a), c * Math.sin(a), z]); } }   // N points spread evenly on the ball, top first
const CROWN = unit([-.35, 0, .94]);

function make(par) {
  const p = norm(par), pat = p.pattern, tx = TEX[pat] || TEX[p.texture], twist = pat === 'twists', rows = pat === 'cornrows', li = LENGTHS.indexOf(p.length), bald = p.hairline === 'bald';
  const arc0 = ARC[bald && li > 2 ? 'short' : p.length], arc = li < 3 ? (twist && li === 2 ? .5 : arc0) : twist || rows ? arc0 * .9 : pat === 'slick' && li === 3 ? 1.1 : p.texture === 'coily' ? Math.min(.6, arc0 * .2) : p.texture === 'curly' ? arc0 * .55 : arc0, cut = CUT[p.length];
  const lo = th => lin(LINE[p.hairline] || LINE.normal, Math.abs(th)), hi = th => bald ? lin(BALD_TOP, Math.abs(th)) : 90;
  const tied = p.tied !== 'none', mass = li < 2 ? 0 : tx.lift * p.volume * Math.min(1, arc / .4);
  const side = (th, el) => (p.shaved || p.fade) && el < lin(SIDE, th);   // on the shaved or faded sides (th from the front, 0–180)
  // how far the hair mass stands off the scalp at a place
  const lift = (th, el) => li === 0 ? 0 : li === 1 || side(th, el) ? .015 : rows ? .02 : tied ? .035 : (li === 2 ? .05 : .07) + (pat === 'slick' ? mass * .3 : pat === 'crop' ? mass * .5
    : pat === 'quiff' ? mass * .4 + .3 * clamp((95 - th) / 50, 0, 1) * clamp((el - 24) / 20, 0, 1) : mass);
  const knot = unit(p.tied === 'topknot' ? [-.42, 0, .9] : p.tied === 'bun' ? [-.8, 0, .6] : [-.9, 0, .42]);
  // the ball → his skull: narrower or wider, the face longer, the jaw and the chin filled out and brought forward
  const [fw, fl, fj, fc] = SKULL[p.face], [ja, jc, jl, jx] = JAW[p.jaw];
  const warp = (x, y, z) => { const f = clamp((x + .4) / .8, 0, 1), t = clamp(-z, 0, 1), t2 = t * t * clamp((1.4 - Math.hypot(x, y, z)) * 4, 0, 1);   // hair that hangs clear of the jaw is not pushed out by it
    return [x * (x < 0 ? 1.04 : 1 + jx * t2 * t2), y * fw * (1 + ((fj + ja) * t2 + (fc + jc) * t2 * t2) * f), z < 0 ? z - t * (fl * jl - 1) * f : z]; };
  const H = { p, label: label(p), strands: null, locks: [], beard: [], lo, hi, lift, side, warp, views: [],
    col: { skin: p.skin, ear: mix(p.skin, '#5a2a1a', .16), shade: mix(p.skin, '#5a2a1a', .13), line: mix(p.skin, '#4a1f14', .34), lip: mix(p.skin, '#96383a', .42), lipLine: mix(p.skin, '#3a0f10', .62),
      frk: mix(p.skin, '#7a3a14', .4), eye: EYECOL[p.eyeCol], dot: mix(p.skin, '#1d1410', .68), browDot: mix(p.skin, '#1d1410', .42), base: li === 1 ? mix(p.hair, p.skin, .42) : p.hair } };
  const black = parseInt(p.hair.substr(1, 2), 16) + parseInt(p.hair.substr(3, 2), 16) < 90;   // black hair: a fainter highlight, or it reads as grey
  H.col.dark = mix(H.col.base, '#000000', li === 1 ? .18 : .3); H.col.light = mix(H.col.base, '#ffe6c0', li === 1 ? .1 : black ? .13 : .2);
  H.col.cap = rows ? mix(p.hair, p.skin, .5) : twist ? H.col.dark : H.col.base;
  H.col.fade = p.fade ? [.88, .68, .48].map(u => mix(p.hair, p.skin, u)) : [mix(p.hair, p.skin, .42)];
  H.col.brow = mix(p.hair, li === 0 ? '#3a2418' : '#000000', .25);
  H.col.beard = p.beard === 1 ? mix(p.hair, p.skin, .68) : p.beard === 3 ? mix(p.hair, p.skin, .22) : p.hair; H.col.beardDark = mix(H.col.beard, '#000000', .25);
  const curl = twist || rows || tied || pat === 'slick' ? 0 : p.texture === 'coily' ? .085 : p.texture === 'curly' && li === 2 ? .13 : 0;   // tight curls: the radius of a ring
  H.w = curl ? .055 : tx.w;

  // one strand from a root: along the scalp's flow, pulled down by its weight, kept outside the skull, the neck and the face, waved by the texture
  function grow(r, n, o) {
    const el = Math.asin(n[2]) / RAD, th = Math.abs(Math.atan2(n[1], n[0])) / RAD, front = th < 60 && el > 20, fr = front && p.fringe > 0, lf = lift(th, el);
    let A = o.arc != null ? o.arc : side(th, el) ? ARC.buzz : fr ? Math.min(arc, .2 + .55 * p.fringe) : pat === 'quiff' ? (th < 75 && el > 25 ? .5 : .22) : arc * (.85 + .3 * r());
    const out = [n[0], n[1], n[2]];
    if (A < .06) { out.push(n[0] * (1 + A), n[1] * (1 + A), n[2] * (1 + A)); return out; }
    if (tied && !fr && !o.tail && !side(th, el)) {   // pulled back to the knot, sleek on the scalp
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
    if (!o.tail && !fr) {
      if (pat === 'slick') { f = tang([-1, 0, -.2], n); v = .06; }
      if (pat === 'crop' && el > 15) { f = tang([1, 0, -.1], n); v = .12; }
      if (pat === 'quiff' && th < 75 && el > 25) { f = tang([-1, .4, .3], n); v = .2; }
      if (twist && li > 2) v = .15;
    }
    unit(f);
    const d = o.dir || unit([f[0] * (1 - v) + n[0] * v, f[1] * (1 - v) + n[1] * v, f[2] * (1 - v) + n[2] * v]);
    const ds = Math.max(o.fat ? .28 : tx.ds, A / 26), g = (o.tail ? Math.max(2, tx.g) : tx.g) * (o.tail ? 1.2 : clamp(A / .9, .1, 1)) * (pat === 'slick' ? 1.3 : 1), ph = r() * 6.283 + (p.texture === 'wavy' ? th * .05 : 0), amp = o.fat ? 0 : tx.amp;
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
  const cornrows = r => {   // rows from the forehead over the top to the nape; long ones hang on as braids
    const out = [], n = 9 + (r() * 3 | 0), k = 1.76 / (n - 1), j = (r() - .5) * .05;
    for (let i = 0; i < n; i++) {
      const y = -.88 + i * k + j, q = Math.sqrt(1 - y * y), pts = [];
      for (let a = 0; a <= 214; a += 8) { const v = [Math.cos(a * RAD) * q, y, Math.sin(a * RAD) * q]; if (inHair(v) && !side(Math.abs(Math.atan2(v[1], v[0])) / RAD, Math.asin(v[2]) / RAD)) pts.push(v[0] * 1.035, v[1] * 1.035, v[2] * 1.035); }
      if (pts.length < 6) continue; out.push({ pts, tone: 0, row: true, w0: .05, w1: .05 });
      if (li > 2) out.push({ pts: grow(r, unit(pts.slice(-3)), { tail: true, arc: arc * .8 }), tone: 0, w0: .09, w1: .06, tail: true });
    }
    return out;
  };
  const inHair = n => { const el = Math.asin(n[2]) / RAD, th = Math.atan2(n[1], n[0]) / RAD; return el >= lo(th) && el <= hi(th); };
  const tone = t => t < .55 ? 0 : t < .82 ? 1 : 2, tw = tx.fat * (.7 + .3 * p.volume), rb = [.3, .36, .42][Math.max(0, li - 3)], bc = [knot[0] * (1.05 + rb * .6), 0, knot[2] * (1.05 + rb * .6)];
  // every strand (close up only: made when first needed)
  H.all = () => {
    if (H.strands) return H.strands;
    const S = H.strands = [], r = rng(p.seed * 2654435761 + 11); if (li === 0) return S;
    if (rows) { S.push(...cornrows(r)); return S; }
    fib(twist ? 150 : curl ? 300 : 420, n => { if (!inHair(n)) return; const el = Math.asin(n[2]) / RAD, th = Math.abs(Math.atan2(n[1], n[0])) / RAD;
      if (!curl || side(th, el)) return side(th, el) || S.push({ pts: grow(r, n, {}), tone: tone(r()) });
      // tight curls: small open rings lying on the hair mass
      const R = 1 + lift(th, el) + r() * .05 + (.33 * tx.fat), a = unit(tang([.3, r() - .5, 1], n)), b = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]], g = r() * 6.283, c = curl * (.7 + .6 * r()), pts = [];
      for (let k = 0; k < 7; k++) { const w = g + k * .75, u = Math.cos(w) * c, v = Math.sin(w) * c; pts.push(n[0] * R + a[0] * u + b[0] * v, n[1] * R + a[1] * u + b[1] * v, n[2] * R + a[2] * u + b[2] * v); }
      S.push({ pts, tone: tone(r()) }); });
    S.reverse();   // the top of the head last: it lies over the hair below
    if (p.tied === 'ponytail') for (let i = 0; i < (twist ? 12 : 28); i++) { const j = [(r() - .5) * .2, (r() - .5) * .2, (r() - .5) * .2];
      S.push({ pts: grow(r, unit([knot[0] + j[0], knot[1] + j[1], knot[2] + j[2]]), { tail: true, arc: 3.6, r0: 1.05, dir: unit([knot[0] + j[0], j[1] * 3, .1 + j[2]]) }), tone: tone(r()) }); }
    if (p.tied === 'bun' || p.tied === 'topknot') for (let i = 0; i < 14; i++) { const q = [], rr = rb * (.45 + .55 * i / 13), off = rb * (.5 - i / 13 * .8), a0 = r() * 6.283;   // rings round the knot's direction
      for (let k = 0; k <= 9; k++) { const a = a0 + k * 6.283 / 9; q.push(bc[0] + knot[0] * off + knot[2] * Math.sin(a) * rr, Math.cos(a) * rr, bc[2] + knot[2] * off - knot[0] * Math.sin(a) * rr); }
      S.push({ pts: q, tone: i % 3 }); }
    return S;
  };
  if (rows && li > 1) H.locks = cornrows(rng(p.seed * 2654435761 + 11));
  else if (li > 1) {   // the fat locks of the silhouette: fewer, smooth, from the same rule
    const r2 = rng(p.seed * 2654435761 + 12), fat0 = Math.min(tx.fat * (.75 + .5 * p.volume), .05 + arc * .17);
    fib(92, n => { if (!inHair(n)) return; const el = Math.asin(n[2]) / RAD, th = Math.abs(Math.atan2(n[1], n[0])) / RAD;
      if (side(th, el - 9) || tied && !(th < 60 && el > 20 && p.fringe > 0)) return;
      const fr = th < 60 && el > 20 && p.fringe > 0, w = fr ? .12 + .14 * p.fringe : fat0;   // a fringe shows at game size
      H.locks.push({ pts: grow(r2, n, { fat: true }), w0: w, w1: w * .65, tail: fr || twist }); });
    if (p.tied === 'ponytail') for (let i = -1; i <= 1; i++) H.locks.push({ pts: grow(r2, knot, { tail: true, fat: true, arc: 3.6, r0: 1.05, dir: unit([knot[0], i * .12, .1]) }), w0: tw, w1: tw * .45, tail: true });
    if (p.tied === 'bun' || p.tied === 'topknot') H.locks.push({ pts: [bc[0], 0, bc[2], bc[0] + knot[0] * .02, 0, bc[2] + knot[2] * .02], w0: rb * 1.15, w1: rb * 1.15, tail: true });
  }
  // the beard covers the jaw up to JOWL (a goatee only the chin), the moustache the lip; a full beard gets short strands over it
  H.jowl = p.beard === 4 ? 24 : p.beard ? 97 : 0; H.lip = p.tache || p.beard > 0;
  if (p.beard === 2) {
    const r = rng(p.seed * 2654435761 + 13);
    fib(420, n => { const el = Math.asin(n[2]) / RAD, th = Math.abs(Math.atan2(n[1], n[0])) / RAD; if (th > 90 || el > lin(JOWL, th) - 5 || el < -78) return;
      const L = .05 + .05 * r(), d = unit([n[0] * .2 + (r() - .5) * .3, n[1] * .2, -1]);
      H.beard.push({ pts: [n[0] * 1.08, n[1] * 1.08, n[2] * 1.08, n[0] * 1.08 + d[0] * L, n[1] * 1.08 + d[1] * L, n[2] * 1.08 + d[2] * L], tone: 0 }); });
  }
  // the lowest point of the hair
  H.low = () => { let mz = 0; for (const st of H.all()) for (let i = 2; i < st.pts.length; i += 3) if (st.pts[i] < mz) mz = st.pts[i]; return mz; };
  return H;
}

// ---------- a facing: the paths in head units, screen axes (x right, y down) ----------
const BINS = 32, P4 = new Float64Array(12);
function view(H, bin, lod) {
  const p = H.p, psi = bin * 2 * Math.PI / BINS, s = Math.sin(psi), c = Math.cos(psi), T = lod ? Head.tiltClose : Head.tilt, C = Math.sqrt(1 - T * T), V = { lod };
  // local (x, y, z) → screen X, Y and the depth E toward the camera
  const PX = (x, y) => x * s + y * c, PY = (x, y, z) => -z * C + (x * c - y * s) * T, PE = (x, y, z) => (x * c - y * s) * C + z * T;
  const mk = () => new Path2D(), back = c > .55 ? 1.15 : 9;   // from the front his body hides the hair that hangs down his back
  const wp = st => { if (!st.wp) { st.wp = []; for (let i = 0; i < st.pts.length; i += 3) st.wp.push(...H.warp(st.pts[i], st.pts[i + 1], st.pts[i + 2])); } return st.wp; };   // a strand on his own skull
  const at = (th, el, k) => { const v = sph(th, el), w = H.warp(v[0] * (k || 1), v[1] * (k || 1), v[2] * (k || 1)); return [PX(w[0], w[1]), PY(w[0], w[1], w[2]), PE(w[0], w[1], w[2])]; };   // a place on the face → screen X, Y, depth
  const poly = (path, q) => { if (q.length < 3) return; path.moveTo(q[0][0], q[0][1]); for (let i = 1; i < q.length; i++) path.lineTo(q[i][0], q[i][1]); path.closePath(); };
  const hull = q => {   // the outline round some points
    q.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const half = list => { const h = []; for (const v of list) { while (h.length > 1) { const a = h[h.length - 2], b = h[h.length - 1]; if ((b[0] - a[0]) * (v[1] - a[1]) - (b[1] - a[1]) * (v[0] - a[0]) > 0) break; h.pop(); } h.push(v); } h.pop(); return h; };
    return half(q).concat(half(q.slice().reverse()));
  };
  const line = (path, q) => { for (let i = 1; i < q.length; i++) if (q[i - 1][2] > 0 && q[i][2] > 0) { path.moveTo(q[i - 1][0], q[i - 1][1]); path.lineTo(q[i][0], q[i][1]); } };   // only what faces us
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
        const e = (l, h, i) => l + (h - l) * i / nrow, pt = (t, el) => { const v = sph(t, el), r = R(t, el); return H.warp(v[0] * r, v[1] * r, v[2] * r); };
        quad(over, under, [pt(t0, e(l0, h0, k)), pt(t1, e(l1, h1, k)), pt(t1, e(l1, h1, k + 1)), pt(t0, e(l0, h0, k + 1))]);
      }
    }
  };
  const fat = (over, under, L, k) => {   // a lock as a chain of capsules
    const q = wp(L), n = q.length / 3;
    for (let i = 0; i < n - 1; i++) {
      const a = 3 * i, b = a + 3, ax = PX(q[a], q[a + 1]), ay = PY(q[a], q[a + 1], q[a + 2]), bx = PX(q[b], q[b + 1]), by = PY(q[b], q[b + 1], q[b + 2]);
      const e = PE(q[a], q[a + 1], q[a + 2]) + PE(q[b], q[b + 1], q[b + 2]), path = e >= 0 ? over : under; if (e < 0 && Math.max(ay, by) > back) continue;
      const ra = (L.w0 + (L.w1 - L.w0) * i / (n - 1)) * k, rb = (L.w0 + (L.w1 - L.w0) * (i + 1) / (n - 1)) * k, g = Math.atan2(by - ay, bx - ax), h = Math.PI / 2;
      path.moveTo(ax + ra * Math.cos(g + h), ay + ra * Math.sin(g + h)); path.arc(ax, ay, ra, g + h, g + 3 * h); path.arc(bx, by, rb, g - h, g + h); path.closePath();
    }
  };
  const lines = (over, under, S, pick) => {   // strands as lines; a strand changes path where it passes behind the head
    for (const st of S) { const q = wp(st), n = q.length / 3, o = pick ? over[st.tone] : over, u = pick ? under && under[0] : under; let cur = null;
      for (let i = 0; i < n - 1; i++) { const a = 3 * i, b = a + 3, path = PE(q[a], q[a + 1], q[a + 2]) + PE(q[b], q[b + 1], q[b + 2]) >= 0 ? o : PY(q[b], q[b + 1], q[b + 2]) > back ? null : u;
        if (!path) { cur = null; continue; }
        if (path !== cur) { path.moveTo(PX(q[a], q[a + 1]), PY(q[a], q[a + 1], q[a + 2])); cur = path; }
        path.lineTo(PX(q[b], q[b + 1]), PY(q[b], q[b + 1], q[b + 2])); } }
  };
  const R = (t, el) => 1 + H.lift(Math.abs(t), el), fine = lod > 0;
  const cut = (p.shaved || p.fade) && p.length !== 'none' && p.hairline !== 'bald', top = t => cut ? Math.max(H.lo(t), lin(SIDE, Math.abs(t))) : H.lo(t), rows = p.pattern === 'cornrows';
  { const q = []; for (let e = -90; e <= 90; e += fine ? 9 : 15) for (let t = -180; t < 180; t += fine ? 12 : 20) q.push(at(t, e)); V.skull = mk(); poly(V.skull, hull(q)); }
  if (p.length !== 'none') {
    V.over = mk(); V.under = mk();
    cap(V.over, V.under, -180, 180, fine ? 32 : 16, fine ? 4 : 2, top, H.hi, R);
    if (cut) { const n = H.col.fade.length; V.fade = H.col.fade.map((x, i) => { const b = mk(), f = k => t => H.lo(t) + (top(t) - H.lo(t)) * k; cap(b, null, -180, 180, fine ? 32 : 16, 1, f(i / n), f((i + 1) / n + .02), () => 1.012); return b; }); }
    H.locks.forEach((L, i) => { if (!L.row && (fine || i % 2 === 0 || L.tail)) fat(V.over, V.under, L, 1); });   // the silhouette: every second lock
    if (fine && p.length !== 'buzz') { V.so = [mk(), mk(), mk()]; V.su = [mk()]; lines(V.so, V.su, H.all(), true); }
    else if (!fine) { V.hi = mk(); lines(V.hi, null, H.locks.filter((x, i) => rows ? x.row : i % 6 === 0)); }   // the highlight: a few locks on the side we see (cornrows: every row)
    if (p.band) { const b = t => 6 + 24 * (1 + Math.cos(t * RAD)) / 2, k = (t, el) => 1.03 + H.lift(Math.abs(t), el) * .8; V.band = mk(); cap(V.band, null, -180, 180, fine ? 32 : 16, 1, t => b(t) - 6, t => b(t) + 6, k); }
  }
  if (H.jowl || H.lip) {
    const k = [1, 1.01, 1.1, 1.035, 1.05][p.beard]; V.beard = mk(); V.chinSkin = mk(); cap(V.chinSkin, null, -26, 26, fine ? 10 : 4, 2, () => -80, () => -22, () => k);   // skin under the gap round the mouth
    if (H.jowl) cap(V.beard, null, -H.jowl, H.jowl, fine ? 26 : 10, fine ? 4 : 2, () => -89, t => lin(JOWL, Math.abs(t)), () => k);
    if (H.lip) cap(V.beard, null, -24, 24, fine ? 10 : 4, 1, t => LIP + 3 - Math.abs(t) * .16, t => -22 - Math.abs(t) * .22, () => Math.max(1.03, k));
    if (fine && H.beard.length) { V.bs = mk(); lines(V.bs, null, H.beard); }
  }
  // the ears: behind the face from the front, over the side of the head from the side
  V.earU = mk(); V.earO = mk(); V.earL = mk();
  const [ek, eo] = EARS[p.ears];
  for (const sd of [1, -1]) { const e = at(sd * 92, -5, 1.02 + eo); if (e[2] < -.6) continue;
    const w = (.07 + .1 * Math.abs(s) + eo * .5) * ek, h = .24 * ek, path = e[2] > .3 ? V.earO : V.earU; path.moveTo(e[0] + w, e[1]); path.ellipse(e[0], e[1], w, h, 0, 0, 7);
    if (e[2] > .3) { V.earL.moveTo(e[0] + w * .5, e[1] - h * .35); V.earL.ellipse(e[0], e[1], w * .5, h * .55, 0, -.9, 3.6); } }
  // the face. Match size: a dot for each eye and a brow
  V.eyes = mk(); V.brows = mk();
  const EY = 3, gap = { close: 19, normal: 22.5, wide: 26 }[p.eyeGap], big = { small: .82, normal: 1, large: 1.22 }[p.eyeSize], [rw, rh, pt, up] = EYE[p.eyes];
  if (fine) { V.white = mk(); V.pupil = mk(); V.lid = mk(); V.shade = mk(); V.line = mk(); V.nose = mk(); V.side = mk(); V.lips = mk(); V.lipLine = mk(); V.frk = mk(); }
  for (const sd of [1, -1]) {
    const e = at(sd * gap, EY); if (e[2] < .14) continue;
    const b = BROW[p.browLine], bq = [gap - 13, gap, gap + 13].map((t, i) => at(sd * t, b[i], 1.01));
    line(V.brows, bq);
    if (!fine) { V.eyes.moveTo(e[0] + .09 * big, e[1]); V.eyes.arc(e[0], e[1], .09 * big, 0, 7); continue; }
    const ring = (x, y, lim) => { const q = []; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, u = Math.cos(a), o = u * x / (rw * big), h = rh * big * Math.sqrt(Math.max(0, 1 - o * o)) * (1 - pt * o * o); q.push(at(sd * (gap + u * x), EY + (lim ? clamp(Math.sin(a) * y, -h, h) : Math.sign(Math.sin(a)) * h) + up * o)); } return q; };
    const w = ring(rw * big, 0, false); poly(V.white, w); line(V.lid, w.slice(0, 9)); poly(V.eyes, ring(4.5 * big, 4.8 * big, true)); poly(V.pupil, ring(2.2 * big, 2.4 * big, true));
  }
  if (!fine) return V;
  if (at(0, 0)[2] > -.35) {
    const [nh, nw, nb, hook] = NOSE[p.nose], tip = at(0, nb + 5, 1 + nh), mid = at(0, -5, 1.01 + nh * .45 + hook), base = at(0, nb, 1 + nh * .4), br = at(0, 7, 1), wing = [at(nw, nb + 3, 1.03), at(-nw, nb + 3, 1.03)];
    poly(V.nose, hull([br, mid, tip, base, ...wing, at(nw * .85, nb, 1.02), at(-nw * .85, nb, 1.02)]));
    const far = wing[0][0] > wing[1][0] ? wing[0] : wing[1], near = far === wing[0] ? wing[1] : wing[0];   // the light comes from the upper left
    if (far[2] > 0) poly(V.side, [br, mid, tip, base, far]); else if (near[2] > 0) line(V.line, [near, at(near === wing[0] ? nw * .8 : -nw * .8, nb, 1.02), base]);
    poly(V.side, [near[2] > -.1 ? near : base, tip, far[2] > -.1 ? far : base, base]);
    const [mw, mu, md] = MOUTH[p.mouth], us = [-1, -.8, -.55, -.3, -.1, 0, .1, .3, .55, .8, 1], lipAt = (u, d) => at(u * mw, LIP + d + .9 * u * u, 1.025), upL = us.map(u => lipAt(u, mu * Math.sqrt(1 - u * u) * (Math.abs(u) < .05 ? .78 : 1))), dn = us.map(u => lipAt(u, -md * Math.sqrt(1 - u * u)));
    poly(V.lips, upL.concat(dn.reverse()).filter(q => q[2] > -.03)); line(V.lipLine, us.map(u => lipAt(u, 0)));
    if (p.jaw === 'cleft') line(V.line, [at(0, -57), at(0, -66)]); if (p.jaw === 'strong') line(V.line, [at(-8, -48), at(0, -46.5), at(8, -48)]);
    for (const sd of [1, -1]) {
      const L = (...q) => line(V.line, q.map(a => at(sd * a[0], a[1])));
      if (p.cheeks === 'high') poly(V.shade, [[70, -8], [52, -15], [33, -18], [50, -21], [68, -17]].map(a => at(sd * a[0], a[1])).filter(q => q[2] > 0));
      if (p.cheeks === 'hollow') poly(V.shade, [[78, -14], [44, -19], [30, -30], [34, -44], [60, -40]].map(a => at(sd * a[0], a[1])).filter(q => q[2] > 0));
      if (p.lines) L([nw + 5, nb + 1], [nw + 9, -29], [nw + 10, -37]);
      if (p.lines > 1) { L([gap + 13, 5], [gap + 18, 8]); L([gap + 13, 1], [gap + 18, 0]); L([0, 25], [10, 25.5], [20, 24]); L([0, 31], [9, 31.5], [17, 30]); }
      if (p.freckles) for (let i = 0; i < 9; i++) { const q = at(sd * (12 + i * 7 % 26), -8 - i * 5 % 13); if (q[2] > .1) { V.frk.moveTo(q[0] + .025, q[1]); V.frk.arc(q[0], q[1], .025, 0, 7); } }
    }
    V.chin = c > .2;
  }
  return V;
}

// the drawing itself, as paths (lod 0 = the silhouette, 1 = every strand)
function paint(ctx, H, V, x, y, r, roll, lod) {
  const C = H.col, cr = Math.cos(roll || 0) * r, sr = Math.sin(roll || 0) * r;
  ctx.save(); ctx.transform(cr, sr, -sr, cr, x, y); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (V.under) { ctx.fillStyle = C.dark; ctx.fill(V.under); if (V.su) { ctx.lineWidth = H.w; ctx.strokeStyle = C.base; ctx.stroke(V.su[0]); } }
  // the head and the top of the neck (over the hair that hangs behind it; the rest of the neck is the body's)
  const F = (path, col) => { ctx.fillStyle = col; ctx.fill(path); }, L = (path, w, col) => { ctx.lineWidth = w; ctx.strokeStyle = col; ctx.stroke(path); };
  ctx.fillStyle = C.skin; ctx.fillRect(-.32, 0, .64, 1.2); if (V.chin) { ctx.fillStyle = C.ear; ctx.fillRect(-.32, .8, .64, .4); }   // the chin's shadow on the neck
  F(V.earU, C.ear); F(V.skull, C.skin);
  const shortSides = H.p.length === 'none' || H.p.length === 'buzz' || H.p.length === 'short' || H.p.shaved || H.p.fade || H.p.tied !== 'none', ears = () => { F(V.earO, C.ear); if (lod) L(V.earL, .035, C.line); };
  if (!shortSides) ears();
  if (lod) { F(V.shade, C.shade); F(V.frk, C.frk); }
  if (V.beard) { F(V.chinSkin, C.skin); F(V.beard, C.beard); if (V.bs) L(V.bs, .035, C.beardDark); }
  if (lod) {
    L(V.line, .035, C.line); F(V.lips, C.lip); L(V.lipLine, .035, C.lipLine);
    F(V.nose, C.skin); F(V.side, C.ear);
    F(V.white, '#f4efe8'); F(V.eyes, C.eye); F(V.pupil, '#120c0a'); L(V.lid, .045, '#2a1a14'); L(V.brows, BROWW[H.p.brows], C.brow);
  } else { F(V.eyes, C.dot); L(V.brows, BROWW[H.p.brows] * 1.2, C.browDot); }
  if (V.over) {
    if (V.fade) V.fade.forEach((b, i) => F(b, C.fade[i]));
    F(V.over, C.cap);
    if (V.so) for (let i = 0; i < 3; i++) L(V.so[i], H.w, i === 0 ? C.base : i === 1 ? (H.p.pattern === 'twists' ? C.base : C.dark) : C.light);
    else if (V.hi) L(V.hi, H.p.pattern === 'cornrows' ? .11 : H.p.pattern === 'twists' ? .12 : .2, H.p.pattern === 'cornrows' ? C.base : C.light);
  }
  if (shortSides) ears();
  if (V.band) F(V.band, H.p.band);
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

const Head = { make, of, legacy, draw, valid, norm, random, face, label, mix, LENGTHS, TEXTURES, PARTINGS, TIED, HAIRLINES, PATTERNS, FACE, SHOULDER, BINS,
  tilt: .62,   // the camera looks down: the sine of its angle (the game's TILT)
  tiltClose: .35,   // close up he looks nearer to the camera, or his face is only a chin and a brow
  LOD: 6.5,    // below this radius (the caller's px): the silhouette
  BIG: 56,     // above this radius in backing px: drawn as paths, not copied from a picture
  dpr: 1 };    // backing pixels per px of the caller's coordinates (the game's SCALE)
if (root.Body) root.Body.Head = Head;
root.Head = Head;
if (typeof module !== 'undefined' && module.exports) module.exports = Head;
})(typeof globalThis !== 'undefined' ? globalThis : this);
