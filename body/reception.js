/* Ποδόσφαιρο — body/reception.js: receiving the ball, and the foot's contact surface for kicks.
   Uses Body (skeleton.js). Pure, no DOM. Units: metres, seconds, real gravity.
   The lab world is the game's frame: x to the right, y down the screen; the receiver starts at (0, 0) facing +x,
   so his left is −y and his right is +y.

   Reception.plan(sit)          → technique, surface, contact time and point, reach, probabilities
   Reception.play(plan, outcome) → frames at 60 fps: pose, place, ball (the contact frame is plan.tc exactly)
   Reception.kickPlan(k)        → the kick surface (inside / instep / outside / toe), its contact pose and engine factors */
(function (root) {
'use strict';
const Body = root.Body || require('./skeleton.js');
const G = 9.81, KROLL = .7, REST = .55, BR = .11, FPS = 60, DT = 1 / 240, RAD = Math.PI / 180, DEG = 180 / Math.PI;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, u) => a + (b - a) * u;
const smooth = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
const angD = (a, b) => { let d = (a - b) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return d; };
const hyp = Math.hypot;
function rng(seed) { let s = seed >>> 0 || 1; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ---------- the menus of the lab ----------
const DIRS = [['front', 'μπροστά', 0], ['front-left', 'μπροστά αριστερά', 45], ['left', 'αριστερά', 90], ['behind-left', 'πίσω αριστερά', 135],
  ['behind', 'πίσω', 180], ['behind-right', 'πίσω δεξιά', -135], ['right', 'δεξιά', -90], ['front-right', 'μπροστά δεξιά', -45]];
const SPEEDS = [['soft', 'μαλακή', 6], ['firm', 'κανονική', 11], ['hard', 'δυνατή', 17]];
const HEIGHTS = [['ground', 'χαμηλή'], ['bounce', 'αναπηδά'], ['knee', 'στο γόνατο'], ['waist', 'στη μέση'], ['chest', 'στο στήθος'], ['head', 'στο κεφάλι'], ['drop', 'πέφτει απότομα']];
const RUNS = [['stand', 'στάσιμος', 0], ['jog', 'τροχάδην', 3.5], ['sprint', 'σπριντ', 7]];
const NEXTS = { forward: [1, 0], left: [0, -1], right: [0, 1], back: [-1, 0] };
const TECH = {   // name: [Greek, surface, base factor]
  inside: ['κοντρόλ με το εσωτερικό', 'inside', 1], directional: ['κοντρόλ-κατεύθυνση με το εσωτερικό', 'inside', .93],
  sole: ['σταμάτημα με τη σόλα', 'sole', .96], outside: ['κοντρόλ με το έξω φτερό', 'outside', .9],
  instep: ['μαξιλάρι με το κουντεπιέ', 'instep', .82], thigh: ['κοντρόλ με τον μηρό', 'thigh', .86],
  chest: ['στήθος, κάτω στα πόδια', 'chest', .86], chestDir: ['στήθος προς την κατεύθυνση', 'chest', .78],
  halfTurn: ['μισή στροφή, κοντρόλ με το πίσω πόδι', 'inside', .84], overShoulder: ['πάνω από τον ώμο, με το κουντεπιέ', 'instep', .7],
  stretch: ['τέντωμα του ποδιού', 'inside', .82], sidestep: ['πλάγιο βήμα και κοντρόλ', 'inside', .9],
  toe: ['μύτη στο τέντωμα', 'toe', .15], header: ['κεφαλιά κάτω στα πόδια', 'forehead', .62], dummy: ['την αφήνει να περάσει', 'none', .97],
  none: ['δεν τη φτάνει', 'none', 0],
};
const SURF = { inside: 'εσωτερικό (πλασέ)', outside: 'έξω φτερό', sole: 'σόλα', instep: 'κουντεπιέ (κόντρα)', toe: 'μύτη', thigh: 'μηρός', chest: 'στήθος', forehead: 'μέτωπο', none: '—' };

// ---------- the ball: one simulator for before and after the touch ----------
// state {t, x, y, z (centre), vx, vy, vz}; rolling slows by e^(−0.7 t); a bounce keeps 55 % of the drop and 80 % of the pace
function simBall(s, tEnd, line, stopAt) {
  const out = []; let { t, x, y, z, vx, vy, vz } = s, isOut = false;
  while (t <= tEnd + 1e-9) {
    out.push([t, x, y, z]);
    if (stopAt && stopAt(x, y, z, t)) break;
    if (z > BR + 1e-6 || vz > 0) { vz -= G * DT; z += vz * DT; if (z <= BR) { z = BR; if (vz < -1) { vz = -vz * REST; vx *= .8; vy *= .8; } else vz = 0; } }
    else { const f = Math.exp(-KROLL * DT); vx *= f; vy *= f; }
    x += vx * DT; y += vy * DT; t += DT;
    if (line != null && y > line + BR) { isOut = true; out.push([t, x, y, z]); break; }
  }
  return { pts: out, out: isOut, end: out[out.length - 1] };
}
function at(path, t) {   // the ball at time t on a sampled path (null before it starts)
  const p = path.pts; if (!p.length || t < p[0][0] - 1e-9) return null;
  const i = Math.min(p.length - 1, Math.max(0, Math.round((t - p[0][0]) / DT)));
  return [p[i][1], p[i][2], p[i][3]];
}

// ---------- the situation ----------
function makeSit(o) {
  o = o || {};
  const a = Object.assign({ ctl: 65, dri: 65, bal: 65, acc: 65, jmp: 65, cur: 65, foot: 'R', wfa: 2, h: 180, w: 75 }, o.a || {});
  return { dir: o.dir != null ? o.dir : 0, speed: o.speed != null ? o.speed : 11, height: o.height || 'ground', off: o.off || 0, side: o.side || 1,
    run: o.run || 0, a, press: o.press || 0, next: o.next || null, line: o.line != null ? o.line : null, T: o.T || 1.2 };
}
// the ball's start: it arrives at A (where he will be at T, moved by the offset) with the chosen speed and height
function launch(sit, B) {
  const h = B.h, T = sit.T, ar = sit.dir * RAD, from = [Math.cos(ar), -Math.sin(ar)], d = [-from[0], -from[1]];
  let w = [-d[1], d[0]]; if (w[0] * .7 + w[1] * .3 < 0) w = [-w[0], -w[1]];   // the offset points ahead of him, or to his right
  const A = [sit.run * T + w[0] * sit.off * sit.side, w[1] * sit.off * sit.side], v = sit.speed;
  const zA = { ground: BR, bounce: .3, knee: .26 * h, waist: .55 * h, chest: .72 * h, head: .95 * h, drop: .5 * h }[sit.height];
  let s;
  if (sit.height === 'ground') {
    const v0 = v * Math.exp(KROLL * T), D = v0 / KROLL * (1 - Math.exp(-KROLL * T));
    s = { t: 0, x: A[0] - d[0] * D, y: A[1] - d[1] * D, z: BR, vx: d[0] * v0, vy: d[1] * v0, vz: 0 };
  } else {
    const steep = sit.height === 'drop', vh = steep ? .35 * v : Math.min(v, 14);
    let tA = T, xA = A, zz = zA - BR, vzA = steep ? -8.5 : -2.5;
    if (sit.height === 'bounce') {   // it bounced 0.12 s before reaching him and is rising
      const tb = .12, vzUp = (zz + G / 2 * tb * tb) / tb; tA = T - tb; zz = 0; vzA = -vzUp / REST;
      xA = [A[0] - d[0] * vh * tb, A[1] - d[1] * vh * tb];
      const vhB = vh / .8;   // faster before the bounce
      const tau = Math.max(-T + .01, 2 * vzA / G), ts = tA + tau, back = -tau;
      s = { t: ts, x: xA[0] - d[0] * vhB * back, y: xA[1] - d[1] * vhB * back, z: BR + vzA * tau - G / 2 * tau * tau, vx: d[0] * vhB, vy: d[1] * vhB, vz: vzA - G * tau };
      s.z = Math.max(BR, s.z);
    } else {
      let tau = (vzA - Math.sqrt(vzA * vzA + 2 * G * zz)) / G;   // when it left the grass (negative: before arrival)
      tau = Math.max(tau, -tA);
      s = { t: tA + tau, x: xA[0] + d[0] * vh * tau, y: xA[1] + d[1] * vh * tau, z: BR + zz + vzA * tau - G / 2 * tau * tau, vx: d[0] * vh, vy: d[1] * vh, vz: vzA - G * tau };
    }
  }
  return { s, d, A, from };
}

// ---------- reach envelope from the skeleton ----------
function reach(B, a, run) {
  const sc = B.h / 1.8, L = (B.thigh + B.shin) * .95, acc = a.acc / 100;
  const leg = hz => B.hipHalf + Math.sqrt(Math.max(0, L * L - (hz - .09) ** 2)) + .5 * B.footX;
  return {
    rc: leg(.9 * B.hipH),                    // a foot, standing: no lunge
    rl: leg(.64 * B.hipH) + .18 * sc,        // a lunge: the pelvis drops and shifts toward the ball
    sl: (.5 + .25 * acc) * sc,               // one adjustment step
    ts: .3 - .1 * acc,                       // its time
    tr: .25,                                 // reaction
    turn: (8 - .6 * run) * (.8 + .4 * acc),  // rad/s
    jump: (.25 + .35 * a.jmp / 100) * Math.sqrt(sc),
    chest: [.56 * B.h, .78 * B.h], head: [.84 * B.h, .95 * B.h], thigh: [.32 * B.h, .58 * B.h], instep: [.14, .34 * B.h], foot: [0, .26],
  };
}
// how far the contact point may be from where he would be anyway: steps cost time; reaching backward is harder than forward
const fdir = c => 1 - .45 * Math.pow((1 - c) / 2, 1.5);
function steps(R, t) { return clamp(Math.floor((t - R.tr - .12) / R.ts), 0, 2); }

// ---------- the plan ----------
// the distance from the ball's centre to the surface's reference point at contact (arch and outer edge: the foot's centre line)
const GAP = { arch: .15, outer: .15, sole: .05, toe: .14, laces: .06, thigh: .11, chest: .11, forehead: .11 };
const PART = { inside: 'arch', directional: 'arch', halfTurn: 'arch', stretch: 'arch', sidestep: 'arch', outside: 'outer', sole: 'sole', toe: 'toe',
  instep: 'laces', overShoulder: 'laces', thigh: 'thigh', chest: 'chest', chestDir: 'chest', header: 'forehead' };
function plan(sitIn) {
  const sit = makeSit(sitIn), a = sit.a, B = Body.make(a.h, a.w), R = reach(B, a, sit.run), L = launch(sit, B);
  const tEnd = sit.T + 1.4, pre = simBall(L.s, tEnd + 2, null), d = L.d;
  const Rt = t => [sit.run * t, 0];
  const strongS = a.foot === 'L' ? 1 : -1;
  const nextV = sit.next ? NEXTS[sit.next] : null;
  // the moment the ball passes closest to him (on the grass plane)
  let tClose = sit.T, best = 1e9;
  for (let i = Math.ceil(L.s.t * FPS); i <= tEnd * FPS; i++) { const t = i / FPS, b = at(pre, t); if (!b) continue; const r = hyp(b[0] - Rt(t)[0], b[1] - Rt(t)[1]); if (r < best) { best = r; tClose = t; } }
  const zClose = at(pre, tClose)[2];
  // a technique's best moment: the ball in its height band, the needed move within his envelope
  const excl = new Set();
  function search(band, horiz, zNat) {
    let bestC = null;
    for (let i = Math.ceil(Math.max(L.s.t, R.tr + .1) * FPS); i <= tEnd * FPS; i++) {
      const t = i / FPS, b = at(pre, t); if (!b || excl.has(i) || b[2] < band[0] - .02 || b[2] > band[1] + .02) continue;
      const R0 = Rt(t), dx = b[0] - R0[0], dy = b[1] - R0[1], r = hyp(dx, dy) + horiz, c = r > .05 ? dx / hyp(dx, dy) : 1;
      const n = steps(R, t), env = fdir(c) * ((horiz ? .3 : R.rl) + n * R.sl);
      if (r > env) continue;
      const cost = r / env + (zNat != null ? 2 * Math.abs(b[2] - zNat) / (band[1] - band[0] + .01) : 0) + .15 * Math.abs(t - tClose);
      if (!bestC || cost < bestC.cost) bestC = { t, C: b, r, env, n, c, cost, u: r / env };
    }
    return bestC;
  }
  const S = {
    foot: () => search(R.foot, 0, null), instep: () => search(R.instep, .02, .22 * B.h), thigh: () => search(R.thigh, .02, .47 * B.h),
    chest: () => search(R.chest, .02, .72 * B.h), head: () => search([R.head[0], R.head[1] + R.jump], .02, .93 * B.h),
  };
  // the part by the ball's height when it reaches him, with fallbacks; a choice the skeleton cannot actually reach is dropped and he tries again
  let P;
  for (let tries = 0; tries < 40; tries++) {
    const z = zClose, h = B.h;
    const order = z >= .84 * h ? ['head', 'chest'] : z >= .56 * h ? ['chest', 'head', 'thigh'] : z >= .32 * h ? ['thigh', 'chest', 'instep'] :
      z >= .26 ? ['instep', 'thigh', 'foot'] : ['foot', 'instep'];
    let part = null, hit = null;
    for (const p of order) { hit = S[p](); if (hit) { part = p; break; } }
    const behind = Math.abs(sit.dir) > 112.5;
    let tech = 'none', s = strongS;
    if (hit) {
      const R0 = Rt(hit.t), lat = (hit.C[1] - R0[1]);   // + = to his right
      s = Math.abs(lat) < .12 ? strongS : lat > 0 ? -1 : 1;
      const travelNext = nextV ? nextV[0] * d[0] + nextV[1] * d[1] : 0;
      if (part === 'head') tech = 'header';
      else if (part === 'chest') tech = nextV && Math.abs(angD(Math.atan2(nextV[1], nextV[0]), Math.atan2(-d[1], -d[0]) + Math.PI)) > 40 * RAD ? 'chestDir' : 'chest';
      else if (part === 'thigh') tech = 'thigh';
      else if (part === 'instep') tech = behind ? 'overShoulder' : 'instep';
      else {   // on the grass
        if (travelNext > .7 && !sit.press && sit.off >= .3) tech = 'dummy';
        else if (behind) tech = 'halfTurn';
        else if (hit.r > R.rc * fdir(hit.c) + .02) tech = hit.n > 0 && Math.abs(hit.c) < .5 ? 'sidestep' : sit.press && hit.u > .8 ? 'toe' : 'stretch';
        else if (sit.press && sit.speed >= 11 && !sit.next && Math.abs(sit.dir) < 60) tech = 'sole';
        else if (nextV) {
          // the next direction on the side of the contact foot: the outside takes it that way across the line of the ball
          const sideNext = -nextV[1];   // + = his left
          tech = sideNext * s > .5 && sit.dir * s <= 50 ? 'outside' : 'directional';
        } else tech = 'inside';
      }
    } else if (best < R.rl + .35 && zClose < .3 && sit.press) {   // just beyond his reach under pressure: a toe at full stretch, sometimes
      hit = S.foot(); tech = hit ? 'toe' : 'none';
    }
    if (tech === 'halfTurn') {   // side-on to the ball's path: it crosses his body to the back foot, which is on the side it travels to
      const opts = [-1, 1].map(ss => ({ ss, yaw: Math.atan2(d[1], d[0]) + ss * 90 * RAD }));
      const want = nextV ? Math.atan2(nextV[1], nextV[0]) : 0;
      const o = opts.reduce((x, y) => Math.abs(angD(x.yaw, want)) < Math.abs(angD(y.yaw, want)) ? x : y);
      s = o.ss;
    }
    P = { sit, B, R, L, pre, d, tech, part, s, weak: s !== strongS && TECH[tech][1] !== 'none' && ['inside', 'outside', 'sole', 'instep', 'toe'].includes(TECH[tech][1]),
      surface: TECH[tech][1], hit, tClose, zClose, tEnd };
    if (hit) { P.tc = hit.t; P.C = hit.C; }
    P.yawC = contactYaw(P);
    if (!hit || tech === 'dummy' || tech === 'none') break;
    const qq = new Float64Array(Body.N), pl = contactPose(P, qq), pp = partPoint(P, Body.solve(B, qq, pl)), gap = hyp(pp[0] - hit.C[0], pp[1] - hit.C[1], pp[2] - hit.C[2]);
    P.gap = gap;
    if (Math.abs(gap - GAP[PART[tech]]) <= .05) break;
    excl.add(Math.round(hit.t * FPS));
    if (tries === 39) { P.tech = 'none'; P.surface = 'none'; P.hit = null; P.tc = undefined; }
  }
  probs(P);
  return P;
}
// the body's heading at contact (game angle): face the ball, opened a little for the contact foot or toward the next direction
function contactYaw(P) {
  const d = P.d, th = Math.atan2(d[1], d[0]), s = P.s, sit = P.sit, nv = sit.next ? NEXTS[sit.next] : null;
  let beta;   // the ball's direction of travel seen from his body (degrees, + = toward his left)
  switch (P.tech) {
    case 'halfTurn': beta = s * 90; break;
    case 'dummy': case 'none': case 'overShoulder': return nv ? Math.atan2(nv[1], nv[0]) * .5 : 0;
    case 'chest': case 'chestDir': case 'header': case 'thigh': case 'instep': beta = 180; break;
    case 'outside': beta = 180 + s * 40; break;   // turned so the outer edge faces the ball
    case 'toe': beta = 180 - s * 60; break;
    default: beta = 180 - s * 20;
  }
  let y = th + beta * RAD;   // the body sees a world angle θ at yaw − θ, so yaw = θ + β
  if (P.tech === 'directional' || P.tech === 'chestDir') { const want = Math.atan2(nv[1], nv[0]); y += clamp(angD(want, y), -.45, .45); }
  // limited by how fast he can turn in the time he has
  if (P.tc != null) { const can = P.R.turn * Math.max(0, P.tc - P.R.tr); const dy = angD(y, 0); P.turnShort = Math.max(0, Math.abs(dy) - can); y = clamp(dy, -can, can); }
  return y;
}

// ---------- the chances ----------
function probs(P) {
  const sit = P.sit, a = sit.a, ctl = a.ctl / 100, tech = P.tech, f = {};
  if (tech === 'none') { P.p = { clean: 0, heavy: 0, deflect: 0, miss: 1 }; P.f = f; return; }
  // the ball's speed against him: a ball met while running at it is faster
  const vb = stateAt(P.pre, P.tc != null ? P.tc : P.tClose), vr = sit.run, vrel = hyp(vb.vx - vr, vb.vy);
  f.ctl = clamp(.55 + .45 * (a.ctl - 50) / 45, .3, 1);
  f.tech = TECH[tech][2];
  f.speed = clamp(1 - (1.3 - ctl) * .0016 * Math.max(0, vrel - 5) ** 2, .3, 1);
  f.orient = 1 - .2 * Math.pow(Math.abs(sit.dir) / 180, 1.5) - .3 * clamp((P.turnShort || 0) / (90 * RAD), 0, 1);
  f.press = sit.press ? 1 - .3 * clamp((3 - sit.press) / 2.5, 0, 1) : 1;
  f.reach = P.hit ? 1 - .45 * smooth((P.hit.u - .5) / .5) : 1;
  f.weak = P.weak ? .7 + .075 * a.wfa : 1;
  f.bal = ['stretch', 'toe', 'halfTurn', 'sidestep', 'overShoulder', 'header'].includes(tech) ? .8 + .2 * a.bal / 100 : 1;
  f.flair = tech === 'outside' ? .75 + .25 * clamp(((a.ctl + a.dri) / 2 - 50) / 45, 0, 1) : tech === 'directional' ? .92 + .08 * a.dri / 100 : 1;   // the outside needs ctl and dri
  f.bounce = sit.height === 'bounce' ? .85 : sit.height === 'drop' && !['chest', 'chestDir'].includes(tech) ? .9 : 1;
  f.run = 1 - .012 * vr;
  let pc = 1; for (const k in f) pc *= f[k];
  pc = clamp(pc, .01, .97);
  if (tech === 'dummy') pc = clamp(f.ctl * f.press * .98, .01, .97);
  const u = P.hit ? P.hit.u : 1, hv = clamp((vrel - 6) / 11, 0, 1);
  const pm = (1 - pc) * clamp(.06 + .55 * smooth((u - .6) / .4) + (sit.height === 'bounce' ? .15 : 0), 0, .9);
  const rest = 1 - pc - pm, pd = rest * clamp(.2 + .4 * hv + (sit.press ? .2 : 0) + (tech === 'toe' ? .4 : 0), 0, .9);
  P.p = { clean: pc, heavy: rest - pd, deflect: pd, miss: pm }; P.f = f; P.vrel = vrel;
}
function roll(P, r) { const p = P.p; let u = r(); for (const k of ['clean', 'heavy', 'deflect', 'miss']) { if (u < p[k]) return k; u -= p[k]; } return 'miss'; }
function hundred(P, seed) {
  const r = rng(seed || 7), c = { clean: 0, heavy: 0, deflect: 0, miss: 0, out: 0 };
  for (let i = 0; i < 100; i++) { const o = roll(P, r); c[o]++; if (o !== 'clean' && afterBall(P, o, r).out) c.out++; }
  return c;
}

// ---------- the ball after the touch ----------
function afterBall(P, outcome, r) {
  const sit = P.sit, d = P.d, line = sit.line;
  if (P.tech === 'none' || outcome === 'miss') return simBall(P.pre.pts.length ? stateAt(P.pre, P.tc != null ? P.tc : P.tClose) : P.L.s, P.tEnd + 3, line);
  const C = P.C, tc = P.tc, ctl = sit.a.ctl / 100, nv = sit.next ? NEXTS[sit.next] : [Math.cos(P.yawC), Math.sin(P.yawC)];
  const runV = [sit.run, 0], s0 = { t: tc, x: C[0], y: C[1], z: C[2], vx: 0, vy: 0, vz: 0 };
  if (outcome === 'clean') {
    // it settles at his feet: dc = 0.25 + 0.85 (1 − ctl) m ahead of him in the next direction (with a sole stop: under him)
    const dc = P.tech === 'sole' ? .15 : .25 + .85 * (1 - ctl), hold = .6;
    const tx = C[0] + runV[0] * hold + nv[0] * dc, ty = C[1] + nv[1] * dc;
    const dist = hyp(tx - C[0], ty - C[1]), sp = KROLL * dist / (1 - Math.exp(-KROLL * hold)) * .7;
    s0.vx = (tx - C[0]) / (dist || 1) * sp; s0.vy = (ty - C[1]) / (dist || 1) * sp;
    if (['chest', 'chestDir', 'header', 'thigh'].includes(P.tech)) { s0.vx *= .5; s0.vy *= .5; s0.vz = P.tech === 'header' ? .5 : 0; }
    return simBall(s0, P.tEnd + 3, line);
  }
  if (outcome === 'heavy') {   // it runs on 1.5–4 m past him
    const Lh = 1.5 + 2.5 * clamp((P.vrel / 17) * (1.25 - ctl) * 1.4, 0, 1) + (r ? (r() - .5) * .6 : 0);
    const hx = lerp(d[0], nv[0], .5), hy = lerp(d[1], nv[1], .5), hl = hyp(hx, hy) || 1, dist = Lh + sit.run * .6;
    const sp = KROLL * dist * 1.05;
    s0.vx = hx / hl * sp; s0.vy = hy / hl * sp; s0.vz = C[2] > .3 ? 1.5 : 0;
    return simBall(s0, P.tEnd + 3, line);
  }
  // a deflection: it bounces off him at 45 % of its pace, 40–80° off its line
  const sg = r ? (r() < .5 ? -1 : 1) : 1, ang = Math.atan2(d[1], d[0]) + sg * (40 + 40 * (r ? r() : .5)) * RAD, sp = .45 * hyp(P.L.s.vx, P.L.s.vy);
  s0.vx = Math.cos(ang) * sp; s0.vy = Math.sin(ang) * sp; s0.vz = C[2] > .3 ? 2 : .8;
  return simBall(s0, P.tEnd + 3, line);
}
function stateAt(path, t) {   // position and velocity on a sampled path
  const p = path.pts, i = clamp(Math.round((t - p[0][0]) / DT), 1, p.length - 1), a = p[i - 1], b = p[i];
  return { t, x: b[1], y: b[2], z: b[3], vx: (b[1] - a[1]) / DT, vy: (b[2] - a[2]) / DT, vz: (b[3] - a[3]) / DT };
}

// ---------- the contact pose ----------
const toB = (place, X, Y) => Body.toBody(place, X, Y);
function bodyVec(yaw, x, y) { const c = Math.cos(yaw), s = Math.sin(yaw); return [x * c + y * s, x * s - y * c]; }
function contactPose(P, q) {
  const B = P.B, sc = B.h / 1.8, s = P.s, sp = -s, tech = P.tech, C = P.C, yaw = P.yawC, hip = B.hipH;
  const db = bodyVec(yaw, P.d[0], P.d[1]), dbA = Math.atan2(db[1], db[0]) * DEG;
  q.fill(0); q[2] = hip * .93; q[3] = 8; q[6] = 8; q[9] = 22;
  const arms = (l, r) => { q.set(l, 12); q.set(r, 16); };
  arms([10, 22, 0, 30], [10, 22, 0, 30]);
  // where his body stands: the needed move, partly with steps (the origin) and partly a lunge (the pelvis)
  const R0 = [P.sit.run * P.tc, 0];
  let place = { x: R0[0], y: R0[1], yaw };
  const feet = ['inside', 'directional', 'halfTurn', 'stretch', 'sidestep', 'outside', 'sole', 'toe', 'instep', 'overShoulder'].includes(tech);
  if (feet) {
    // the ball should meet the contact foot beside and ahead of him; what he cannot cover by a shuffle he covers by a lunge, then steps
    const n0 = tech === 'instep' || tech === 'overShoulder' ? [.42 * sc, s * .1 * sc] : tech === 'sole' ? [.32 * sc, s * .12 * sc] : [.3 * sc, s * .17 * sc];
    const c = Math.cos(yaw), sn = Math.sin(yaw), W = v => [v[0] * c + v[1] * sn, v[0] * sn - v[1] * c];   // body → world vector
    const w0 = W(n0), O0 = [C[0] - w0[0], C[1] - w0[1]], D = [O0[0] - R0[0], O0[1] - R0[1]], m = hyp(D[0], D[1]);
    const maxLunge = P.R.rl - P.R.rc, lungeD = clamp(m - .25 * sc, 0, maxLunge);
    const k0 = m > 1e-6 ? (m - lungeD) / m : 1;
    place = { x: R0[0] + D[0] * k0, y: R0[1] + D[1] * k0, yaw };
    const Cb = toB(place, C[0], C[1]), cd = hyp(Cb[0], Cb[1]) || 1;
    if (lungeD > 0) {   // the lunge: the pelvis drops and moves toward the ball, he leans over the plant leg
      const k = smooth(lungeD / maxLunge);
      q[0] = Cb[0] / cd * .3 * sc * k; q[1] = Cb[1] / cd * .3 * sc * k; q[2] = hip * lerp(.9, .64, k); q[3] = 8 + 10 * k; q[4] = s * 14 * k; q[6] = 10 + 8 * k;
      if (s > 0) arms([20, 55 * k + 20, 0, 25], [5, 30, 0, 30]); else arms([5, 30, 0, 30], [20, 55 * k + 20, 0, 25]);
    }
    // the plant foot under him, the other one to the ball with the right surface
    Body.legIK(B, q, sp, -.03 * sc + q[0] * .3, sp * .13 * sc + q[1] * .3, 0, sp * 10, 10);
    const lim = s > 0 ? [-60, 75] : [-75, 60];   // foot heading vs the pelvis: hip rotation (−40…45) plus the ankle's turn (±30)
    let fy, tgt, pitch = -5;
    const fwd = a => [Math.cos(a * RAD), Math.sin(a * RAD)];
    if (P.surface === 'inside') {   // the arch square to the ball's path, toes pointing out
      fy = clamp(dbA - s * 90, lim[0], lim[1]);
      const arch = [Cb[0] + db[0] * (BR + .035), Cb[1] + db[1] * (BR + .035)], f = fwd(fy);
      tgt = [arch[0] + f[0] * .5 * B.footX, arch[1] + f[1] * .5 * B.footX, .02];
    } else if (P.surface === 'outside') {   // toes turned in, the outer edge in the ball's path
      fy = clamp(dbA + s * 90, lim[0], lim[1]);
      const e = [Cb[0] + db[0] * (BR + .04), Cb[1] + db[1] * (BR + .04)], f = fwd(fy);
      tgt = [e[0] + f[0] * .5 * B.footX, e[1] + f[1] * .5 * B.footX, .03]; pitch = 10;
    } else if (P.surface === 'sole') {   // the foot raised, toes up, the sole on top of the ball
      fy = clamp(dbA + 180, lim[0], lim[1]); const f = fwd(fy);
      tgt = [Cb[0] + f[0] * .06, Cb[1] + f[1] * .06, BR * 2 + .02]; pitch = -25;
    } else if (P.surface === 'toe') {   // pointing at the ball, the toes reach it at full stretch
      fy = clamp(Math.atan2(Cb[1], Cb[0]) * DEG, lim[0], lim[1]); const f = fwd(fy);
      tgt = [Cb[0] - f[0] * (BR + .03), Cb[1] - f[1] * (BR + .03), .03]; pitch = 15;
    } else {   // instep: the laces under the dropping ball, the foot stretched
      fy = clamp(Math.atan2(Cb[1], Cb[0]) * DEG, lim[0], lim[1]); const f = fwd(fy);
      tgt = [Cb[0] + f[0] * .03, Cb[1] + f[1] * .03, Math.max(.05, C[2] - BR - .05)]; pitch = 35;
      if (tgt[2] > .1) { q[2] = hip * .95; Body.legIK(B, q, sp, -.03 * sc, sp * .13 * sc, 0, sp * 10, 15); }
    }
    Body.legIK(B, q, s, tgt[0], tgt[1], tgt[2], fy, pitch);
    P.footYaw = fy;
  } else {
    // thigh, chest, head: the part is put under / in front of the ball; the body origin follows from it
    if (tech === 'thigh') { q[2] = hip * .97; q[6] = -6; q[9] = 30; arms([15, 40, 0, 30], [15, 40, 0, 30]); }
    else if (tech === 'chest' || tech === 'chestDir') { q[3] = -2; q[6] = -18; q[9] = 30; arms([15, 55, 0, 40], [15, 55, 0, 40]); if (tech === 'chestDir') { const nv = NEXTS[P.sit.next]; q[8] = clamp(angD(Math.atan2(nv[1], nv[0]), yaw) * -DEG, -30, 30); } }
    else { q[3] = 5; q[6] = 12; q[9] = 25; arms([60, 55, 0, 60], [60, 55, 0, 60]); }
    for (const ss of [1, -1]) Body.legIK(B, q, ss, .02 * sc, ss * .12 * sc, 0, ss * 9, 14);
    if (tech === 'thigh') {   // raise the contact thigh so its top meets the ball
      const b = s > 0 ? 20 : 26, hz = q[2] - .03, want = C[2] - BR - .07, fl = Math.acos(clamp((hz - want) / (.65 * B.thigh), -1, 1)) * DEG;
      q[b] = clamp(fl, 30, 115); q[b + 1] = 8; q[b + 2] = 10; q[b + 3] = clamp(q[b] + 10, 40, 120); q[b + 4] = -20; q[b + 5] = 0;
    }
    const sk = Body.solve(B, q, { x: 0, y: 0, yaw }), pp = partPoint(P, sk);
    // height: chest and head by bending the knees or a jump; then the origin so the part meets the ball
    if (tech !== 'thigh') {
      const dz = C[2] - pp[2], lo = -.25 * B.hipH;
      q[2] += clamp(dz, lo, tech === 'header' ? P.R.jump : .25);
      if (dz > .04) for (const ss of [1, -1]) { const b = ss > 0 ? 20 : 26; q.set([15, 6, 5, 45, -35, 0], b); }   // in the air: the feet off the grass
    }
    const sk2 = Body.solve(B, q, { x: 0, y: 0, yaw }), pp2 = partPoint(P, sk2), off = ['thigh'].includes(tech) ? 0 : BR;
    place = { x: C[0] + P.d[0] * off - pp2[0], y: C[1] + P.d[1] * off - pp2[1], yaw };
  }
  return place;
}
// the contact surface's point in the world (from a solved skeleton)
function partPoint(P, sk) {
  const I = Body.PI, s = P.s, g = j => [sk[3 * j], sk[3 * j + 1], sk[3 * j + 2]], mix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
  const an = g(s > 0 ? I.anL : I.anR), to = g(s > 0 ? I.toL : I.toR), hp = g(s > 0 ? I.hipL : I.hipR), kn = g(s > 0 ? I.knL : I.knR);
  switch (PART[P.tech]) {
    case 'arch': case 'outer': return mix(an, to, .5);
    case 'sole': return [lerp(an[0], to[0], .5), lerp(an[1], to[1], .5), Math.min(an[2], to[2]) - .02];
    case 'toe': return mix(to, [2 * to[0] - an[0], 2 * to[1] - an[1], 2 * to[2] - an[2]], .25);
    case 'laces': return [lerp(an[0], to[0], .5), lerp(an[1], to[1], .5), lerp(an[2], to[2], .5) + .03];
    case 'thigh': { const m = mix(hp, kn, .65); return [m[0], m[1], m[2] + .07]; }
    case 'chest': { const c = mix(g(I.spine), g(I.neck), .55), f = g(I.chestF), m = mix(g(I.spine), g(I.neck), .5); return [c[0] + (f[0] - m[0]) * 1.2, c[1] + (f[1] - m[1]) * 1.2, c[2]]; }
    case 'forehead': { const h = g(I.head), f = g(I.headF); return [h[0] + (f[0] - h[0]) * .75, h[1] + (f[1] - h[1]) * .75, h[2] + .03]; }
  }
  return g(I.pelvis);
}

// ---------- the animation ----------
function play(P, outcome, seed) {
  const r = rng(seed || 1), B = P.B, sit = P.sit, frames = [];
  outcome = P.tech === 'none' ? 'miss' : outcome || roll(P, r);
  const post = afterBall(P, outcome, r);   // a ball he never touches still runs on, and may go out
  const qc = new Float64Array(Body.N), qf = new Float64Array(Body.N), qb = new Float64Array(Body.N);
  let Pc = null;
  if (P.tc != null && P.tech !== 'dummy') {
    Pc = contactPose(P, qc);
    // the follow-through: a cushion gives with the ball, a heavy touch does not
    qf.set(qc);
    if (outcome === 'clean') { if (P.part === 'foot') { qf[2] -= .02; qf[3] += 4; } else if (P.tech === 'chest' || P.tech === 'chestDir') { qf[6] = 12; qf[9] = 35; } else if (P.tech === 'header') qf[9] = 40; else if (P.tech === 'thigh') { const b = P.s > 0 ? 20 : 26; qf[b] -= 25; } }
  }
  const tc = P.tc != null ? P.tc : P.tClose, tw = P.tech === 'header' ? .45 : P.tech === 'stretch' || P.tech === 'sidestep' || P.tech === 'toe' ? .35 : .28;
  const target = Pc || { x: sit.run * tc, y: 0, yaw: P.yawC };
  const an = new Body.Anim(B), sk = new Float64Array(Body.NP * 3);
  let place = { x: 0, y: 0, yaw: 0 }, prev = { x: 0, y: 0 };
  const ic = P.tc != null ? Math.round(P.tc * FPS) : -1;
  const end = (post ? Math.min(post.end[0], P.tEnd + 1) : P.tEnd) + .2;
  const ballEnd = post ? post.end : P.pre.pts[P.pre.pts.length - 1];
  for (let i = 0; i <= Math.round(end * FPS); i++) {
    const t = i / FPS;
    // where he is: along his run, bending toward the contact place; after it, he goes with the ball
    if (i <= ic || ic < 0 && t <= tc) {
      const u = smooth((t - P.R.tr) / Math.max(.05, tc - P.R.tr)), nat = [sit.run * t, 0];
      place = { x: nat[0] + (target.x - sit.run * tc) * u, y: nat[1] + (target.y) * u, yaw: lerp(0, target.yaw, u) };
    } else {
      const b = at(post || P.pre, t) || [ballEnd[1], ballEnd[2]], dx = b[0] - place.x, dy = b[1] - place.y, dd = hyp(dx, dy);
      const vmax = Math.max(sit.run, outcome === 'clean' ? 2 : outcome === 'miss' ? 1.5 : 4), go = Math.max(0, dd - .55);
      const step = Math.min(go, vmax / FPS * smooth((t - tc) / .4));
      if (dd > .01) place = { x: place.x + dx / dd * step, y: place.y + dy / dd * step, yaw: place.yaw + clamp(angD(Math.atan2(dy, dx), place.yaw), -4 / FPS, 4 / FPS) * (dd > .8 ? 1 : 0) };
    }
    const v = i ? hyp(place.x - prev.x, place.y - prev.y) * FPS : sit.run;
    prev = { x: place.x, y: place.y };
    an.play(v < .4 ? 'idle' : 'run', { speed: Math.max(.8, v) });
    const q = an.update(1 / FPS, place);
    let w = 0, qt = qc;
    if (Pc) {
      if (i <= ic) w = smooth((t - (tc - tw)) / tw);
      else if (t <= tc + .06) w = 1;
      else if (t <= tc + .3) { w = 1; qt = Body.blend(qc, qf, smooth((t - tc - .06) / .24), qb); }
      else { w = 1 - smooth((t - tc - .3) / .35); qt = qf; }
    }
    const t0 = post.pts[0][0], ball = t < t0 - 1e-9 ? at(P.pre, t) : at(post, t) || [ballEnd[1], ballEnd[2], ballEnd[3]];
    frames.push({ t, q: i === ic && Pc ? qc.slice() : Body.blend(q, qt, w), place: Object.assign({}, place), ball, contact: i === ic });
  }
  return { frames, outcome, out: post ? post.out : false, tc: P.tc, contactFrame: P.tc != null ? Math.round(P.tc * FPS) : -1, post };
}

// ---------- the engine of today, for comparison (index.html 16cb6da, units 20 px = 1 m) ----------
function engineToday(P) {
  const sit = P.sit, tec = (sit.a.ctl + sit.a.dri) / 200, z = P.zClose, dmin = hyp(at(P.pre, P.tClose)[0] - sit.run * P.tClose, at(P.pre, P.tClose)[1]);
  if (z < .8 && dmin < 1.0) {   // within PR + 9 = 20 px and below 16 px: take() at once, the ball snapped 13 px (0.65 m) ahead in his facing
    const bounce = sit.speed * 20 > 720 && sit.height === 'ground' ? .5 * (1 - tec) : 0;
    return { what: 'το παίρνει αμέσως, 0,65 m μπροστά του όπου κοιτάει', clean: 1 - bounce, note: 'αναπηδά μόνο πάνω από 36 m/s (720 px/s), με .5(1 − τεχνική)' };
  }
  if (z >= 1.5 && dmin < .55 + .6 + .3 * sit.a.dri / 100) return { what: sit.press ? 'κεφαλιά (διώξιμο ή πάσα)' : 'στήθος: κόβει 85 % της ταχύτητας, πέφτει στα πόδια', clean: 1, note: 'πάντα καθαρό, χωρίς πιθανότητα' };
  if (z >= .4 && z < 1.5) return { what: 'τίποτα: περνάει ανάμεσα (μόνο βολέ αν πατηθεί σουτ)', clean: 0, note: 'κανένα κοντρόλ ανάμεσα σε 0,4 και 1,5 m' };
  if (dmin < 2.1 && sit.press) return { what: 'μύτη, μόνο αν πατηθεί πάσα ή σουτ', clean: 0, note: '1,0–2,1 m' };
  return { what: 'δεν τη φτάνει', clean: 0, note: '' };
}

// ---------- kicks: the contact surface ----------
// k = {target: angle° of the target from his facing (+ = his left), kind: 'pass'|'shot', power: 0..1, foot, wfa, wfu,
//      cur, dri, lps, fin, pow (0–100), time: s before he must strike, press: m or 0, stretched: bool, flair}
const KSURF = {
  inside: { gr: 'εσωτερικό (πλασέ)', acc: 1, pace: .72, curl: 1, size: .45, attrs: 'lps / fin, cur για το φάλτσο' },
  instep: { gr: 'κουντεπιέ (κόντρα)', acc: .86, pace: 1, curl: 0, size: .08, attrs: 'pow, fin / hps, bal (εκτός ισορροπίας −15 %)' },
  outside: { gr: 'έξω φτερό (έξω φάλτσο)', acc: .55, pace: .85, curl: -1, size: .55, attrs: 'cur και dri: .55 → .95' },
  toe: { gr: 'μύτη', acc: .5, pace: .65, curl: 0, size: 0, attrs: 'καμία· γρήγορη (−0,1 s)' },
};
function kickPlan(kIn) {
  const k = Object.assign({ target: 0, kind: 'pass', power: .5, foot: 'R', wfa: 2, wfu: 2, cur: 65, dri: 65, lps: 65, fin: 65, pow: 65, bal: 65, time: .6, press: 0, stretched: false, h: 180, w: 75 }, kIn);
  const strong = k.foot === 'L' ? 1 : -1;   // body side: +1 left, −1 right; the strong foot's outside faces his strong side
  const tgtSide = Math.sign(k.target) || 0, far = Math.abs(k.target);
  let surface, s = strong, why;
  if (k.stretched) { surface = 'toe'; why = 'στο τέντωμα, δεν προλαβαίνει άλλο'; }
  else if (k.power > .7 && far < 40) { surface = 'instep'; why = 'δύναμη, ο στόχος μπροστά'; }
  else if (tgtSide === strong && far > 25) {
    // the target on the strong foot's outside (to the right for a right-footer)
    const flair = (k.cur + k.dri) / 2 >= 80;
    const noTime = k.time < .35 || (k.press && k.press < 1.5);
    if (flair || noTime) { surface = 'outside'; why = flair ? 'παίκτης με φαντασία: έξω φτερό' : 'δεν υπάρχει χρόνος να ανοίξει το σώμα ή να αλλάξει πόδι'; }
    else if (k.wfu >= 3) { surface = 'inside'; s = -strong; why = 'αλλάζει πόδι: εσωτερικό με το αδύναμο'; }
    else { surface = 'inside'; why = 'ανοίγει το σώμα (+0,15 s) και πλασέ'; k.open = true; }
  } else { surface = k.power > .7 ? 'instep' : 'inside'; why = k.power > .7 ? 'δύναμη' : 'ακρίβεια: πλασέ'; }
  const S = KSURF[surface], weak = s !== strong;
  const q01 = x => clamp((x - 50) / 45, 0, 1);
  let acc = S.acc;
  if (surface === 'inside') acc *= .85 + .15 * q01(k.kind === 'shot' ? k.fin : k.lps);
  if (surface === 'instep') acc *= (.85 + .15 * q01(k.fin)) * (k.press ? .9 : 1) * (.85 + .15 * k.bal / 100);
  if (surface === 'outside') acc = .55 + .4 * q01((k.cur + k.dri) / 2);
  if (weak) acc *= .7 + .075 * k.wfa;
  const pace = S.pace * (.75 + .25 * q01(k.pow));
  const curlSide = S.curl * (s > 0 ? -1 : 1);   // + = it curves to his left: a right foot's inside curls left, its outside curls right
  const size = S.size * (.4 + .6 * q01(k.cur));
  return { k, surface, s, weak, why, acc, pace, curlSide, size, delay: (k.open ? .15 : 0) + (surface === 'toe' ? -.1 : 0) };
}
// the contact frame of a kick: plant foot beside the ball, hip turned, ankle locked
function kickPose(KP, B, q) {
  q = q || new Float64Array(Body.N);
  const s = KP.s, sp = -s, sc = B.h / 1.8, tgt = KP.k.target;
  q.fill(0); q[2] = B.hipH * .92; q[3] = 10; q[6] = 10; q[9] = 28; q[4] = -s * 4; q[5] = s * -6;
  q.set([20, 50, 0, 25], s > 0 ? 16 : 12); q.set([-15, 25, 0, 35], s > 0 ? 12 : 16);   // the arm on the plant side out for balance
  const ball = [.36 * sc, s * .1 * sc];
  Body.legIK(B, q, sp, ball[0] - .02, sp * .16 * sc + ball[1] * .3, 0, sp * 2 + tgt * .3, 5);
  let fy, pitch, p;
  if (KP.surface === 'inside') { fy = clamp(tgt + s * 80, s > 0 ? -35 : -75, s > 0 ? 75 : 35); pitch = -4; p = [ball[0] - BR - .03, ball[1] - s * .02]; const f = [Math.cos(fy * RAD), Math.sin(fy * RAD)]; p = [p[0] + f[0] * .5 * B.footX, p[1] + f[1] * .5 * B.footX, .03]; }
  else if (KP.surface === 'instep') { fy = tgt * .5; pitch = 48; p = [ball[0] - .05, ball[1], .02]; }
  else if (KP.surface === 'outside') { fy = clamp(tgt - s * 90, s > 0 ? -60 : -75, s > 0 ? 75 : 60); pitch = 35; p = [ball[0] - .02, ball[1] + s * .06, .03]; }
  else { fy = tgt * .5; pitch = 12; p = [ball[0] - BR - .02, ball[1], .02]; }
  Body.legIK(B, q, s, p[0], p[1], p[2], fy, pitch);
  return { q, ball: [ball[0], ball[1], BR], footYaw: fy, pitch };
}
// the ball's path: aimed at the target, with sideways acceleration for the curl (6 m/s² × size)
function kickPath(KP, sc) {
  const v = (KP.k.kind === 'shot' ? 26 : 16) * KP.pace, pts = [], lat = KP.curlSide * KP.size * 6;
  const a = KP.k.target * RAD - .5 * lat * 20 / (v * v);   // aimed outside the target so the curl brings it back at 20 m
  let x = .36 * sc, y = 0, vx = v * Math.cos(a), vy = -v * Math.sin(a);   // world: his left is −y
  for (let t = 0; t <= 1.6; t += 1 / 60) {
    pts.push([x, y]);
    const sp = hyp(vx, vy) || 1, nx = vy / sp, ny = -vx / sp;   // the normal to his left of the path
    vx += nx * lat / 60; vy += ny * lat / 60; x += vx / 60; y += vy / 60;
  }
  return pts;
}

const Reception = { GAP, PART, DIRS, SPEEDS, HEIGHTS, RUNS, NEXTS, TECH, SURF, KSURF, BR, FPS, makeSit, plan, play, probs, roll, hundred, afterBall, reach, partPoint, contactPose,
  engineToday, kickPlan, kickPose, kickPath, at, rng };
if (typeof module !== 'undefined' && module.exports) module.exports = Reception;
root.Reception = Reception;
})(typeof globalThis !== 'undefined' ? globalThis : this);
