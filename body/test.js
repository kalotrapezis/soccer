// node body/test.js — checks for the body model. Exit code 0 = all passed.
'use strict';
const Body = require('./skeleton.js');
let fails = 0, checks = 0;
const ok = (c, msg) => { checks++; if (!c) { fails++; console.log('FAIL', msg); } };
const P = Body.PI, B = Body.make(180, 75), dt = 1 / 240;
const pt = (sk, j) => [sk[3 * j], sk[3 * j + 1], sk[3 * j + 2]];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// 1 bone lengths scale with h
{
  const a = Body.make(165, 60), b = Body.make(198, 95), r = 198 / 165;
  for (const k of ['thigh', 'shin', 'upperArm', 'forearm', 'chest', 'lumbar', 'neck', 'headR', 'footX', 'hipH'])
    ok(Math.abs(b[k] / a[k] - r) < 1e-9, 'bone ' + k + ' scales with h');
  ok(Math.abs(B.hipH - .53 * 1.8) < 1e-9, 'hip height .530 h');
  ok(b.dr.thigh[0] / b.h > a.dr.thigh[0] / a.h, 'a heavier man has thicker thighs for his height');
  const sk = Body.solve(B, Body.neutral(B), null);
  ok(Math.abs(sk[3 * P.head + 2] - .933 * 1.8) < 1e-9, 'neutral head height .933 h');
  ok(Math.abs(sk[3 * P.toL + 2]) < 1e-9 && Math.abs(sk[3 * P.heL + 2]) < 1e-9, 'neutral feet flat on the grass');
}

// 2 every pose respects the joint limits; 3 forward kinematics keeps the bone lengths
const BONES = [['hipL', 'knL', 'thigh'], ['knL', 'anL', 'shin'], ['hipR', 'knR', 'thigh'], ['knR', 'anR', 'shin'],
  ['shL', 'elL', 'upperArm'], ['elL', 'wrL', 'forearm'], ['shR', 'elR', 'upperArm'], ['elR', 'wrR', 'forearm'],
  ['spine', 'neck', 'chest'], ['neck', 'head', 'neck'], ['pelvis', 'spine', 'lumbar'], ['anL', 'toL', 'footL'], ['anR', 'toR', 'footL']];
{
  const q = new Float64Array(Body.N), sk = new Float64Array(Body.NP * 3);
  let worstBone = 0, lim = null, below = 0;
  for (const body of [Body.make(165, 60), B, Body.make(198, 95)])
    for (const n of Body.NAMES) {
      const T = Body.period(body, n, {});
      for (const side of [1, -1]) for (let i = 0; i <= 120; i++) {
        Body.sample(body, n, T * i / 120, { side }, q);
        const w = Body.within(q); if (w && !lim) lim = n + ' ' + w + ' t=' + (T * i / 120).toFixed(3);
        Body.solve(body, q, { x: 3, y: -2, yaw: .7 }, sk);
        for (const [a, b, L] of BONES) worstBone = Math.max(worstBone, Math.abs(dist(pt(sk, P[a]), pt(sk, P[b])) - body[L]));
        for (let j = 0; j < Body.NJ; j++) below = Math.min(below, sk[3 * j + 2] - body.rad[j]);
      }
    }
  ok(!lim, 'joint limits: ' + lim);
  ok(worstBone < 1e-9, 'bone lengths kept by FK (worst error ' + worstBone + ' m)');
  ok(below > -1e-6, 'nothing sinks into the grass (' + below + ')');
  // random poses inside the limits
  let wr = 0;
  for (let i = 0; i < 300; i++) {
    for (let k = 0; k < Body.N; k++) q[k] = Body.LO[k] + Math.random() * (Body.HI[k] - Body.LO[k]);
    Body.solve(B, q, { x: 1, y: 1, yaw: 2 }, sk);
    for (const [a, b, L] of BONES) wr = Math.max(wr, Math.abs(dist(pt(sk, P[a]), pt(sk, P[b])) - B[L]));
  }
  ok(wr < 1e-9, 'bone lengths kept for random poses (' + wr + ')');
}

// 4 the planted foot stays within 1 cm during its stance (body moving along the cycle's own path)
function drift(name, o, body) {
  body = body || B;
  const T = Body.period(body, name, o), q = new Float64Array(Body.N), sk = new Float64Array(Body.NP * 3);
  let worst = 0, stances = 0;
  for (const s of [1, -1]) {
    const j = s > 0 ? P.toL : P.toR, c = s > 0 ? 5 : 11;
    let anchor = null;
    for (let t = 0; t < 2 * T; t += dt) {
      Body.sample(body, name, t, o, q);
      const tr = Body.travel(body, name, t, o), place = { x: tr[0], y: -tr[1], yaw: -tr[2] * Math.PI / 180 };
      // travel is in the body frame of t = 0 (y left); the game world has y down, so left = −y and a left turn = −yaw
      Body.solve(body, q, place, sk);
      const p = pt(sk, j);
      if (Body.LAST[c] === 1) { if (!anchor) { anchor = p; stances++; } worst = Math.max(worst, dist(p, anchor)); } else anchor = null;
    }
  }
  return [worst, stances];
}
for (const [n, o] of [['walk', {}], ['jog', {}], ['run', {}], ['sprint', {}], ['turn', {}], ['turn', { side: -1 }], ['backpedal', {}], ['jockey', {}], ['dribble', {}], ['run', { speed: 6.5 }], ['run', { acc: 3 }], ['walk', { speed: 1 }]]) {
  const [w, st] = drift(n, o);
  ok(st >= 2 && w < .01, 'planted foot ' + n + ' ' + JSON.stringify(o) + ': drift ' + (w * 100).toFixed(2) + ' cm over ' + st + ' stances');
}
for (const body of [Body.make(165, 60), Body.make(198, 95)]) {
  const [w] = drift('sprint', {}, body);
  ok(w < .01, 'planted foot sprint, ' + body.hcm + ' cm: drift ' + (w * 100).toFixed(2) + ' cm');
}

// 5 cycles loop without a jump
{
  const a = new Float64Array(Body.N), b = new Float64Array(Body.N), c = new Float64Array(Body.N);
  for (const n of Body.NAMES) {
    if (!Body.isCycle(n)) continue;
    const T = Body.period(B, n, {}), h = T / 600;
    Body.sample(B, n, 0, {}, a); Body.sample(B, n, T, {}, b);
    let wrap = 0; for (let i = 0; i < Body.N; i++) wrap = Math.max(wrap, Math.abs(a[i] - b[i]));
    ok(wrap < 1e-6, n + ' pose at t = 0 and t = period are the same (' + wrap + ')');
    // and no pop inside the cycle: the largest change in one small step stays small
    let step = 0, at = 0; Body.sample(B, n, 0, {}, a);
    for (let i = 1; i <= 600; i++) {
      Body.sample(B, n, i * h, {}, c);
      for (let k = 6; k < Body.N; k++) { const d = Math.abs(c[k] - a[k]); if (d > step) { step = d; at = i * h; } }
      for (let k = 0; k < 3; k++) { const d = Math.abs(c[k] - a[k]) * 100; if (d > step) { step = d; at = i * h; } }
      a.set(c);
    }
    ok(step < 6, n + ' has no pop inside the cycle (max ' + step.toFixed(2) + ' deg or cm per ' + (h * 1000).toFixed(2) + ' ms at t=' + at.toFixed(3) + ')');
  }
  // actions: no pop either
  for (const n of Body.NAMES) {
    if (Body.isCycle(n)) continue;
    const T = Body.period(B, n, {}), h = 1 / 240;
    let step = 0, at = 0; Body.sample(B, n, 0, {}, a);
    for (let t = h; t <= T; t += h) {
      Body.sample(B, n, t, {}, c);
      for (let k = 6; k < Body.N; k++) { const d = Math.abs(c[k] - a[k]); if (d > step) { step = d; at = t; } }
      a.set(c);
    }
    ok(step < 15, n + ' has no pop (max ' + step.toFixed(1) + ' deg per 4 ms at t=' + at.toFixed(3) + ')');
  }
}

// 6 blending never passes through a limit (between any two clips, and through the animator)
{
  const a = new Float64Array(Body.N), b = new Float64Array(Body.N), m = new Float64Array(Body.N);
  let bad = null;
  for (const x of Body.NAMES) for (const y of Body.NAMES) {
    Body.sample(B, x, .37 * Body.period(B, x, {}), {}, a); Body.sample(B, y, .61 * Body.period(B, y, {}), { side: -1 }, b);
    for (let u = 0; u <= 1; u += .1) { Body.blend(a, b, u, m); const w = Body.within(m); if (w && !bad) bad = x + '→' + y + ' ' + w; }
  }
  ok(!bad, 'blends stay inside the limits: ' + bad);
  const an = new Body.Anim(B);
  let bad2 = null, pop = 0;
  const prev = new Float64Array(Body.N);
  an.play('idle', {}); an.update(0, { x: 0, y: 0, yaw: 0 });
  const seq = ['walk', 'run', 'sprint', 'shot', 'jockey', 'slide', 'idle', 'gk-dive', 'protest'];
  for (let f = 0; f < 60 * 9; f++) {
    if (f % 60 === 0) an.play(seq[f / 60], {});
    prev.set(an.q);
    const q = an.update(1 / 60, null), w = Body.within(q); if (w && !bad2) bad2 = seq[Math.floor(f / 60)] + ' ' + w;
    if (f % 60 === 0) for (let k = 6; k < Body.N; k++) pop = Math.max(pop, Math.abs(q[k] - prev[k]));
  }
  ok(!bad2, 'animator crossfades stay inside the limits: ' + bad2);
  ok(pop < 25, 'animator switches clips without a pop (largest one-frame change ' + pop.toFixed(1) + ' deg)');
}

// 7 the animator's world lock keeps a foot planted even when the engine's speed differs from the cycle's
{
  const an = new Body.Anim(B), sk = new Float64Array(Body.NP * 3), place = { x: 0, y: 0, yaw: 0 };
  const o = { speed: 4.4 }; an.play('run', o);
  let worst = 0, n = 0; const anc = [null, null];
  for (let f = 0; f < 240; f++) {
    const v = 4.4 + 2.4 * f / 240;   // the engine accelerates from 4.4 to 6.8 m/s and tells the animator its speed each frame
    o.speed = v; o.acc = 2.4 / 4; place.x += v / 60;
    const q = an.update(1 / 60, place);
    Body.solve(B, q, place, sk);
    for (let i = 0; i < 2; i++) {
      const p = pt(sk, i ? P.toR : P.toL);
      if (an.lock[i]) { if (!anc[i]) { anc[i] = p; n++; } else worst = Math.max(worst, dist(p, anc[i])); } else anc[i] = null;
    }
  }
  ok(n > 4 && worst < .01, 'world lock: planted foot drift ' + (worst * 100).toFixed(2) + ' cm over ' + n + ' stances while accelerating');
}

// 8 projection of a known pose matches the expected screen points (the game's Κανονική camera: zoom 1.2, D 1300, TILT .62)
{
  const cam = { x: 0, yn: 0 }, c = { zoom: 1.2, D: 1300 }, TILT = .62;
  const Pg = (x, y, z) => { const u = cam.yn - y, k = c.zoom * c.D / (c.D + u); return [480 + (x - cam.x) * k, 500 - u * k * TILT - (z || 0) * k, k]; };
  const sk = Body.solve(B, Body.neutral(B), { x: 0, y: 0, yaw: 0 }), s2 = Body.project(sk, Pg);
  const near = (a, b) => Math.abs(a - b) < 1e-6;
  // head centre: x 0, y 0, z .933·1.8 = 1.6794 m = 33.588 px → screen (480, 500 − 33.588·1.2) = (480, 459.6944)
  ok(near(s2[3 * P.head], 480) && near(s2[3 * P.head + 1], 459.6944), 'head projects to (480, 459.69): ' + s2[3 * P.head].toFixed(4) + ', ' + s2[3 * P.head + 1].toFixed(4));
  // left toe: x = .08·1.8 = .144 m, y = −.052·1.8 = −.0936 m (his left is up the screen when he faces right), z 0
  // u = 1.872 px, k = 1.2·1300/1301.872, sx = 480 + 2.88·k, sy = 500 − 1.872·k·.62
  const k = 1.2 * 1300 / (1300 + 1.872);
  ok(near(s2[3 * P.toL], 480 + 2.88 * k) && near(s2[3 * P.toL + 1], 500 - 1.872 * k * TILT), 'left toe projects to (' + (480 + 2.88 * k).toFixed(4) + ', ' + (500 - 1.872 * k * TILT).toFixed(4) + ')');
  // facing the camera (yaw = π/2, toward +y): his left hand is on the screen's right
  const sk2 = Body.solve(B, Body.neutral(B), { x: 0, y: 0, yaw: Math.PI / 2 }), s3 = Body.project(sk2, Pg);
  ok(s3[3 * P.wrL] > 480 && s3[3 * P.wrR] < 480, 'facing the camera, the left hand is on the right of the screen');
  ok(s3[3 * P.chestF + 2] > s3[3 * P.neck + 2], 'facing the camera, the chest is nearer than the spine (number hidden)');
}

// 9 jockey: the feet never cross
{
  const q = new Float64Array(Body.N), sk = new Float64Array(Body.NP * 3); let gap = 9;
  for (let i = 0; i < 200; i++) { Body.sample(B, 'jockey', i / 200 * Body.period(B, 'jockey', {}), {}, q); Body.solve(B, q, null, sk); gap = Math.min(gap, sk[3 * P.anL + 1] - sk[3 * P.anR + 1]); }
  ok(gap > .1, 'jockey: the left ankle always stays left of the right one (min gap ' + gap.toFixed(3) + ' m)');
}

// 10 cost per player per frame (solve only; drawing is measured in viewer.html)
{
  const an = [], sk = new Float64Array(Body.NP * 3), cam = (x, y, z) => [x, y - z, 1], pr = new Float64Array(Body.NP * 3);
  for (let i = 0; i < 24; i++) { an.push(new Body.Anim(B)); an[i].play(Body.NAMES[i % Body.NAMES.length], {}); }
  const F = 2000, t0 = process.hrtime.bigint();
  for (let f = 0; f < F; f++) for (let i = 0; i < 24; i++) { const q = an[i].update(1 / 60, { x: i, y: 0, yaw: 0 }); Body.solve(B, q, { x: i, y: 0, yaw: 0 }, sk); Body.project(sk, cam, 20, pr); }
  const us = Number(process.hrtime.bigint() - t0) / 1e3 / F / 24;
  console.log('cost: sample + solve + project = ' + us.toFixed(2) + ' µs per player per frame (node)');
  ok(us < 50, 'solve is cheap');
}

// ---------- reception (reception.js) ----------
{
  const Rc = require('./reception.js'), r = Rc.rng(11), pick = a => a[Math.floor(r() * a.length)];
  const sits = [];
  for (let i = 0; i < 400; i++) sits.push({ dir: pick(Rc.DIRS)[2], speed: pick(Rc.SPEEDS)[2], height: pick(Rc.HEIGHTS)[0], off: pick([0, .3, .6, .9, 1.2, 1.6, 2.2, 3]),
    side: pick([1, -1]), run: pick(Rc.RUNS)[2], press: pick([0, 1.2]), next: pick([null, 'forward', 'left', 'right', 'back']), a: { ctl: pick([50, 65, 80, 92]), h: pick([168, 180, 192]) }, line: pick([null, 4]) });
  let sumBad = 0, touchedFar = 0, gapBad = null, frameBad = null, limBad = null, nTouched = 0, nNone = 0;
  for (const c of sits) {
    const P = Rc.plan(c), p = P.p, sum = p.clean + p.heavy + p.deflect + p.miss;
    if (Math.abs(sum - 1) > 1e-9 || Object.values(p).some(v => v < 0)) sumBad++;
    const pl = Rc.play(P);
    if (P.tech === 'none') {   // never touched: no contact frame, and the ball keeps the path it had
      nNone++;
      if (pl.contactFrame >= 0 || pl.frames.some(f => f.ball && f.t < P.tClose + .5 && f.t < pl.post.end[0] - .02 && Rc.at(P.pre, f.t) && Math.hypot(f.ball[0] - Rc.at(P.pre, f.t)[0], f.ball[1] - Rc.at(P.pre, f.t)[1]) > .02)) touchedFar++;
      continue;
    }
    if (P.tech === 'dummy') continue;
    nTouched++;
    const f = pl.frames[pl.contactFrame];
    if (Math.abs(f.t - P.tc) > 1 / 60 + 1e-9 || Math.hypot(f.ball[0] - P.C[0], f.ball[1] - P.C[1], f.ball[2] - P.C[2]) > 1e-9) frameBad = frameBad || JSON.stringify(c);
    const sk = Body.solve(P.B, f.q, f.place), pp = Rc.partPoint(P, sk), gap = Math.hypot(pp[0] - f.ball[0], pp[1] - f.ball[1], pp[2] - f.ball[2]);
    if (Math.abs(gap - Rc.GAP[Rc.PART[P.tech]]) > .05) gapBad = gapBad || P.tech + ' ' + gap.toFixed(3) + ' ' + JSON.stringify(c);
    if (Body.within(f.q)) limBad = limBad || P.tech + ' ' + Body.within(f.q);
  }
  ok(!sumBad, 'reception: the four outcomes sum to 1 (' + sits.length + ' situations, ' + sumBad + ' bad)');
  ok(nNone > 20 && !touchedFar, 'reception: an unreachable ball is never touched (' + nNone + ' out of reach, ' + touchedFar + ' touched)');
  ok(!gapBad, 'reception: at the contact frame the chosen surface meets the ball (' + nTouched + ' touches): ' + gapBad);
  ok(!frameBad, 'reception: the contact frame is the ball\'s arrival within one frame: ' + frameBad);
  ok(!limBad, 'reception: every contact pose is inside the joint limits: ' + limBad);
  ok(Rc.plan({ dir: 0, off: 4 }).tech === 'none', 'reception: a ball 4 m to his side is not reached by a standing man');
  const pc = o => Rc.plan(o).p.clean, base = { dir: 0, speed: 11 };
  const byCtl = [50, 65, 80, 92].map(ctl => pc(Object.assign({}, base, { a: { ctl } })));
  ok(byCtl[0] < byCtl[1] && byCtl[1] < byCtl[2] && byCtl[2] < byCtl[3], 'reception: clean control rises with ctl ' + byCtl.map(v => v.toFixed(2)).join(' < '));
  const bySpd = [6, 11, 17].map(speed => pc({ dir: 0, speed }));
  ok(bySpd[0] > bySpd[1] && bySpd[1] > bySpd[2], 'reception: and falls with ball speed ' + bySpd.map(v => v.toFixed(2)).join(' > '));
  ok(pc({ dir: 0, speed: 6, press: 1.2 }) < pc({ dir: 0, speed: 6 }), 'reception: and with pressure ' + pc({ dir: 0, speed: 6, press: 1.2 }).toFixed(2) + ' < ' + pc({ dir: 0, speed: 6 }).toFixed(2));
  ok(pc({ dir: 180 }) < pc({ dir: 0 }) && pc({ dir: 135 }) < pc({ dir: 45 }), 'reception: a ball from behind is harder than from the front (' + pc({ dir: 180 }).toFixed(2) + ' < ' + pc({ dir: 0 }).toFixed(2) + ')');
  const tq = o => Rc.plan(o).tech;
  ok(['chest', 'chestDir'].includes(tq({ height: 'chest' })) && tq({ height: 'waist' }) === 'thigh' && tq({ height: 'head' }) === 'header',
    'reception: chest for a chest-high ball, thigh at the waist, header at the head (' + tq({ height: 'chest' }) + ', ' + tq({ height: 'waist' }) + ', ' + tq({ height: 'head' }) + ')');
  ok(['inside', 'directional', 'sole', 'outside'].includes(tq({})) && tq({ press: 1.2 }) === 'sole' && tq({ next: 'right', dir: -45 }) === 'outside',
    'reception: inside by default, sole under pressure, outside to take it away on the foot\'s side (' + tq({}) + ', ' + tq({ press: 1.2 }) + ', ' + tq({ next: 'right', dir: -45 }) + ')');
  // kicks: the surface
  const kin = Rc.kickPlan({ target: 10 }), kout = Rc.kickPlan({ target: -50, time: .2 });
  ok(kin.surface === 'inside' && kout.surface === 'outside' && kin.s === kout.s && Math.sign(kin.curlSide) === -Math.sign(kout.curlSide) && kin.curlSide !== 0,
    'kicks: the curl flips between the inside and the outside of the same foot (' + kin.curlSide + ', ' + kout.curlSide + ')');
  const kl = Rc.kickPlan({ foot: 'L', target: -10 });
  ok(kl.curlSide === -kin.curlSide, 'kicks: a left foot\'s inside curls the other way from a right foot\'s');
  const lo = Rc.kickPlan({ target: -50, time: .2, cur: 50, dri: 50 }), hi = Rc.kickPlan({ target: -50, time: .2, cur: 90, dri: 90 });
  ok(lo.surface === 'outside' && lo.acc < hi.acc - .2, 'kicks: low cur/dri makes the outside clearly less accurate (' + lo.acc.toFixed(2) + ' vs ' + hi.acc.toFixed(2) + ')');
  let kbad = null;
  for (const o of [{ target: 10 }, { target: 0, power: .9 }, { target: -50, time: .2 }, { stretched: true }, { foot: 'L', target: 50, time: .2 }]) {
    const KP = Rc.kickPlan(o), kp = Rc.kickPose(KP, B), w = Body.within(kp.q); if (w) kbad = KP.surface + ' ' + w;
  }
  ok(!kbad, 'kicks: every surface\'s contact pose is inside the joint limits: ' + kbad);
}

console.log((fails ? 'FAIL' : 'PASS') + ': ' + (checks - fails) + '/' + checks + ' checks');
process.exit(fails ? 1 : 0);
