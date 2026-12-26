// node body/test.js — checks for the body model. Exit code 0 = all passed.
'use strict';
const Body = require('./skeleton.js');
let fails = 0, checks = 0;
const ok = (c, msg) => { checks++; if (!c) { fails++; console.log('FAIL', msg); } else if (process.env.V) console.log('ok  ', msg); };   // V=1 node body/test.js lists every check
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
for (const [n, o] of [['walk', {}], ['jog', {}], ['run', {}], ['sprint', {}], ['turn', {}], ['turn', { side: -1 }], ['backpedal', {}], ['jockey', {}], ['dribble', {}], ['stagger', {}], ['stagger', { speed: 4, dir: 20 }], ['run', { speed: 6.5 }], ['run', { acc: 3 }], ['walk', { speed: 1 }], ['walk', { speed: 2.1 }], ['jog', { speed: 5.3 }], ['sprint', { speed: 11 }], ['jog', { speed: 4, brake: 1 }]]) {
  const [w, st] = drift(n, o);
  ok(st >= 2 && w < .01, 'planted foot ' + n + ' ' + JSON.stringify(o) + ': drift ' + (w * 100).toFixed(2) + ' cm over ' + st + ' stances');
}
// the four gaits differ: walking one foot is always down, jogging not; from the jog to the sprint the knees and the lean grow; braking leans him back
{
  const look = (n, speed, brake) => {
    const o = { speed, brake }, T = Body.period(B, n, o), q = new Float64Array(Body.N); let air = 0, knee = 0;
    for (let i = 0; i < 200; i++) { Body.sample(B, n, T * i / 200, o, q); if (Body.LAST[5] !== 1 && Body.LAST[11] !== 1) air++; knee = Math.max(knee, q[Body.IX.hipFlexL]); }
    return { air: air / 200, knee, lean: q[Body.IX.pitch] + q[Body.IX.spFlex] };
  };
  const w = look('walk', 1.4), j = look('jog', 5.3), s = look('sprint', 11), b = look('jog', 4, 1);
  ok(w.air === 0 && j.air > .2, 'walking one foot is always on the grass, jogging not (' + j.air.toFixed(2) + ' of the stride in the air)');
  ok(s.knee > j.knee + 15 && s.lean > j.lean + 12, 'the sprint has higher knees and more lean than the jog (' + s.knee.toFixed(0) + ' / ' + j.knee.toFixed(0) + ' deg, ' + s.lean.toFixed(0) + ' / ' + j.lean.toFixed(0) + ' deg)');
  ok(b.lean < 0, 'braking he leans back (' + b.lean.toFixed(0) + ' deg)');
}
// his own proportions: as tall as before, the sums right, the same from the same stream; feet planted, nothing under the grass, the kicking boot on the ball
const VMAX = s => Object.fromEntries(Object.entries(Body.VARY).map(([k, v]) => [k, s * v]));
{
  const stream = s => () => { s = Math.imul(s ^ s >>> 15, 2246822507) + 1 | 0; return (s >>> 0) / 4294967296; };
  let out = null, sum = 0; for (let i = 0; i < 500; i++) { const v = Body.vary(stream(i + 1), 165 + i % 33); for (const k in Body.VARY) if (!(Math.abs(v[k]) <= Body.VARY[k])) out = out || k + ' ' + v[k]; sum += v.calf; }
  ok(!out && Math.abs(sum / 500) < .02, 'proportions: inside their limits and round the average: ' + out);
  ok(JSON.stringify(Body.vary(stream(9), 180)) === JSON.stringify(Body.vary(stream(9), 180)), 'proportions: the same from the same stream');
  let tall = 0, sink = 0, rise = 0, slip = 0, reach = 0, lim = null; const q = new Float64Array(Body.N), sk = new Float64Array(Body.NP * 3);
  for (const [h, w] of [[165, 60], [180, 75], [197, 92]]) for (const s of [-1, 1]) {
    const b = Body.make(h, w, 1, VMAX(s)), b0 = Body.make(h, w);
    Body.solve(b, Body.neutral(b), null, sk); tall = Math.max(tall, Math.abs(sk[3 * P.head + 2] - .933 * h / 100), Math.abs(sk[3 * P.toL + 2]), Math.abs(sk[3 * P.heR + 2]));
    ok((b.thigh > b0.thigh) === (s > 0) && (b.forearm > b0.forearm) === (s > 0) && (b.footX > b0.footX) === (s > 0) && (b.dr.shin[0] > b0.dr.shin[0]) === (s > 0) && b.thigh / b0.thigh < 1.04 && b.thigh / b0.thigh > .96, 'proportions: ' + h + ' cm ' + (s > 0 ? 'long' : 'short') + ' limbs');
    for (const n of ['idle', 'walk', 'jog', 'sprint', 'jockey']) { if (n !== 'idle') slip = Math.max(slip, drift(n, {}, b)[0]);
      const T = Body.period(b, n, {}); for (let i = 0; i < 60; i++) { Body.sample(b, n, T * i / 60, {}, q); lim = lim || Body.within(q) && n; Body.solve(b, q, null, sk); sink = Math.min(sink, sk[3 * P.toL + 2], sk[3 * P.toR + 2]); if (Body.LAST[5] === 1) rise = Math.max(rise, sk[3 * P.toL + 2]); } }
    for (const n of ['pass', 'shot', 'curl', 'trivela', 'knuckle', 'chip', 'lofted']) for (const t of [n === 'pass' ? .36 : n === 'lofted' ? .4 : .38]) {   // at the contact the boot is where the average man's is
      Body.solve(b, Body.sample(b, n, t, {}, q), null, sk); const p = pt(sk, P.toR); Body.solve(b0, Body.sample(b0, n, t, {}, q), null, sk); reach = Math.max(reach, dist(p, pt(sk, P.toR))); }
  }
  ok(tall < 1e-9, 'proportions: every man stands as tall as his height, his feet on the grass (' + tall + ')');
  ok(slip < .01 && sink > -1e-6 && rise < .003 && !lim, 'proportions: planted feet stay put (' + (slip * 100).toFixed(2) + ' cm), on the grass (' + (sink * 1000).toFixed(1) + ' … ' + (rise * 1000).toFixed(1) + ' mm), joints inside the limits ' + lim);
  ok(reach < .02, 'proportions: at the contact the kicking boot is within 2 cm of the average man\'s (' + (reach * 100).toFixed(2) + ' cm)');
}
for (const body of [Body.make(165, 60), Body.make(198, 95)]) {
  const [w] = drift('sprint', {}, body);
  ok(w < .01, 'planted foot sprint, ' + body.hcm + ' cm: drift ' + (w * 100).toFixed(2) + ' cm');
}

// the leg reads as thigh, knee, shin and foot: standing the knees give, jogging they bend; pushing off, the toes stay flat on the grass while the heel is up; the shoulders turn against the hips
{
  const q = new Float64Array(Body.N), sk = new Float64Array(Body.NP * 3); let kn = 180, el = 180, kj = 0, tw = 0, off = 0, tip = 0;
  for (let i = 0; i < 200; i++) { Body.sample(B, 'idle', 4.8 * i / 200, {}, q); kn = Math.min(kn, q[Body.IX.kneeL], q[Body.IX.kneeR]); el = Math.min(el, q[Body.IX.elbowL], q[Body.IX.elbowR]); }
  const T = Body.period(B, 'jog', {});
  for (let i = 0; i < 200; i++) { Body.sample(B, 'jog', T * i / 200, {}, q); kj = Math.max(kj, q[Body.IX.kneeL]); tw = Math.max(tw, -q[Body.IX.yaw] * (q[Body.IX.yaw] + q[Body.IX.spTwist]));
    const c = Body.LAST[5] === 1; Body.solve(B, q, null, sk); if (c && sk[3 * P.heL + 2] > .06) { off++; tip = Math.max(tip, Math.abs(sk[3 * P.tipL + 2] - sk[3 * P.toL + 2])); } }
  ok(kn > 8 && el > 20, 'standing, the knees and the elbows are never straight (' + kn.toFixed(0) + ', ' + el.toFixed(0) + ' deg)');
  ok(kj > 60 && tw > 20, 'jogging, the knee bends ' + kj.toFixed(0) + ' deg and the shoulders turn against the hips');
  ok(off > 5 && tip < .005, 'pushing off, the toes stay flat on the grass (' + (tip * 1000).toFixed(1) + ' mm over ' + off + ' frames)');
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
    side: pick([1, -1]), run: pick(Rc.RUNS)[2], press: pick([0, 1.2]), next: pick([null, 'forward', 'left', 'right', 'back']), a: { ctl: pick([50, 65, 80, 92]), h: pick([168, 180, 192]) }, line: pick([null, 4]),
    weather: pick(['dry', 'wet', 'heavy', 'snow']), pass: r() < .5 ? null : { type: pick(Object.keys(Rc.PASSES)), dist: 0, q: pick([50, 65, 80, 92]), surf: pick(['inside', 'instep', 'outside', 'toe']), weak: r() < .3, press: r() < .3 } });
  for (const c of sits) if (c.pass) c.pass.dist = pick(Rc.PASSES[c.pass.type][1]);
  let sumBad = 0, touchedFar = 0, gapBad = null, frameBad = null, limBad = null, nTouched = 0, nNone = 0;
  for (const [ci, c] of sits.entries()) {
    const P = Rc.plan(c, ci + 1), p = P.p, sum = p.clean + p.heavy + p.deflect + p.miss;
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
  // the weather, the pass's distance and kind, and the passer
  const mean = (o, n) => { let c = 0; for (let i = 0; i < n; i++) c += Rc.plan(o, i + 1).p.clean; return c / n; };
  const q55 = mean({ pass: { type: 'short', dist: 15, q: 55 } }, 150), q90 = mean({ pass: { type: 'short', dist: 15, q: 90 } }, 150);
  ok(q90 > q55 + .07, 'pass: the same reception is clearly cleaner from a 90 passer than a 55 one at 15 m (' + q90.toFixed(2) + ' vs ' + q55.toFixed(2) + ')');
  const lo40 = mean({ pass: { type: 'lofted', dist: 40, q: 75 } }, 150), gr10 = mean({ pass: { type: 'short', dist: 10, q: 75 } }, 150);
  ok(lo40 < gr10 - .1, 'pass: a 40 m lofted ball is harder than a 10 m ground pass (' + lo40.toFixed(2) + ' vs ' + gr10.toFixed(2) + ')');
  const arr = w => { const P = Rc.plan({ weather: w, pass: { type: 'short', dist: 15, q: 92 } }, 3), v = Rc.at(P.pre, P.tClose), v2 = Rc.at(P.pre, P.tClose - .05); return Math.hypot(v[0] - v2[0], v[1] - v2[1]) / .05; };
  ok(arr('wet') > arr('dry') * 1.03, 'weather: in rain the ground pass arrives faster (' + arr('wet').toFixed(2) + ' vs ' + arr('dry').toFixed(2) + ' m/s)');
  ok(arr('snow') < arr('dry'), 'weather: on snow it arrives a little slower (' + arr('snow').toFixed(2) + ' m/s)');
  const sole = w => Rc.plan({ weather: w, press: 1.2 }).p.clean;
  ok(Rc.plan({ press: 1.2, weather: 'wet' }).tech === 'sole' && sole('wet') < sole('dry') - .03, 'weather: rain lowers the clean share of a sole stop (' + sole('wet').toFixed(2) + ' vs ' + sole('dry').toFixed(2) + ')');
  let short = 0, checked = 0;
  for (let i = 0; i < 300; i++) { const P = Rc.plan({ weather: 'heavy', pass: { type: 'long', dist: 40, q: 75 } }, i + 1); if (P.short) short++; if (P.checked) checked++; }
  ok(short > 0 && short < 150, 'weather: heavy rain sometimes stops a ball short in a puddle (' + short + ' of 300; checked in a puddle ' + checked + ')');
  const c100 = Rc.hundredSit({ pass: { type: 'short', dist: 15, q: 90 } }, 3), c55 = Rc.hundredSit({ pass: { type: 'short', dist: 15, q: 55 } }, 3);
  ok(c100.clean + c100.heavy + c100.deflect + c100.miss === 100 && c100.clean > c55.clean, '100 tries sample the pass too: a 90 passer ' + c100.clean + ' clean, a 55 passer ' + c55.clean);

  // the game's view: lock to lock. Nobody near → he gets every ball he can reach; an opponent near → the look's time decides
  let own = 0; for (let i = 0; i < 200; i++) own += Rc.gameProbs(Rc.plan({ a: { ctl: 75, dri: 75 }, pass: { type: 'short', dist: 15, q: 75 } }, i + 1)).own;
  ok(own / 200 >= .95, 'lock: an easy 15 m pass ends at his feet ' + (100 * own / 200).toFixed(1) + ' % (raw clean ' + (100 * mean({ a: { ctl: 75, dri: 75 }, pass: { type: 'short', dist: 15, q: 75 } }, 200)).toFixed(0) + ' %)');
  let gbad = 0, free = 0, freeOwn = 0, unreach = 0, unOwn = 0;
  for (const [ci, c] of sits.entries()) {
    const P = Rc.plan(c, ci + 1), g = Rc.gameProbs(P);
    if (Math.abs(g.own + g.loose + g.lost - 1) > 1e-9) gbad++;
    if (!c.press && (P.tech !== 'none' || P.short)) { free++; if (g.own > 1 - 1e-9) freeOwn++; }
    if (P.tech === 'none' && !P.short) { unreach++; if (g.own > 0) unOwn++; }
  }
  ok(!gbad, 'lock: the game view sums to 1');
  ok(free > 50 && freeOwn === free, 'lock: with nobody near, every reachable ball is his, however hard or badly aimed (' + freeOwn + ' of ' + free + ')');
  ok(unreach > 20 && unOwn === 0, 'lock: a ball truly beyond his reach is not his (' + unreach + ' cases)');
  const hardP = Rc.gameProbs(Rc.plan({ press: 1.2, speed: 17, dir: 135 })), easyP = Rc.gameProbs(Rc.plan({ press: 1.2, speed: 6 }));
  ok(hardP.loose > easyP.loose + .03, 'lock: with an opponent near, an awkward reception is contested more often (' + (100 * hardP.loose).toFixed(0) + ' % vs ' + (100 * easyP.loose).toFixed(0) + ' %)');
  let maxCm = 0, maxDeg = 0;
  for (const [ci, c] of sits.entries()) { const P = Rc.plan(c, ci + 1); if (P.tech === 'none' || P.tech === 'dummy') continue; for (const o of ['heavy', 'deflect']) { Rc.play(P, o, 3, true); maxCm = Math.max(maxCm, P.assistCm); maxDeg = Math.max(maxDeg, P.assistDeg); } }
  ok(maxCm <= 5.01 && maxDeg <= 20.01, 'lock: the invisible assist stays small (at most ' + maxCm.toFixed(1) + ' cm before the touch, ' + maxDeg.toFixed(0) + '° after)');

  // tiredness: never better than fresh; tired in rain is the worst
  {
    const cases = [['short', 15], ['long', 32], ['lofted', 45], ['cross', 25]];
    let worse = null, rainWorst = true;
    for (const [type, dist] of cases) {
      const val = (w, e) => { let c = 0, g = 0; for (let i = 0; i < 80; i++) { const P = Rc.plan({ weather: w, a: { energy: e }, pass: { type, dist, q: 75, energy: e } }, i + 1); c += P.p.clean; g += Rc.gameProbs(P).own; } return [c / 80, g / 80]; };
      const df = val('dry', 1), dt = val('dry', .3), wf = val('wet', 1), wt = val('wet', .3);
      if (dt[0] > df[0] + .005 || dt[1] > df[1] + .005 || wt[0] > wf[0] + .005) worse = worse || type;
      if (!(wt[0] <= Math.min(df[0], dt[0], wf[0]) + .005)) rainWorst = false;
    }
    ok(!worse, 'tired: never better than fresh (raw clean and his ball in the game): ' + worse);
    ok(rainWorst, 'tired: tired in rain is the worst of the four');
    const pr = e => { let g = 0; for (let i = 0; i < 80; i++) g += Rc.gameProbs(Rc.plan({ press: 1.2, a: { energy: e }, pass: { type: 'short', dist: 15, q: 75, energy: e } }, i + 1)).loose; return g / 80; };
    ok(pr(.3) > pr(1), 'tired: with an opponent near, a tired pair loses more balls (' + (100 * pr(.3)).toFixed(0) + ' % vs ' + (100 * pr(1)).toFixed(0) + ' % contested)');
  }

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

// the head (head.js): the same seed gives the same hair; every parameter valid; strands stay above the shoulders unless the hair is long
{
  const Head = require('./head.js'), flat = H => JSON.stringify(H.all().map(s => Array.from(s.pts))) + JSON.stringify(H.locks.map(s => Array.from(s.pts)));
  let invalid = null, moved = 0, same = 0, low = null, nan = 0, short = 0, nLong = 0;
  for (let i = 0; i < 300; i++) {
    const p = Head.random(i), e = Head.valid(p); if (e) invalid = invalid || i + ': ' + e;
    const H = Head.make(p), z = H.low();
    for (const s of H.all().concat(H.locks, H.beard)) if (!s.pts.every(Number.isFinite)) nan++;
    if (i < 40) { if (flat(H) !== flat(Head.make(p))) moved++; if (H.all().length && flat(H) === flat(Head.make(Object.assign({}, p, { seed: p.seed + 1 })))) same++; }
    if (p.length !== 'long' && z < Head.SHOULDER) low = low || Head.label(p) + ' ' + z.toFixed(2);
    if (p.length === 'long' && !['bun', 'topknot'].includes(p.tied) && p.hairline !== 'bald' && p.texture !== 'coily') { nLong++; if (z > Head.SHOULDER) short++; }
    if (p.length === 'none' && H.all().length) low = low || 'a bald head with strands';
  }
  ok(!invalid, 'head: 300 random heads have valid parameters: ' + invalid);
  ok(!nan, 'head: every strand point is finite');
  ok(!moved && !same, 'head: the same seed gives the same strands, another seed other strands (' + moved + ' moved, ' + same + ' the same)');
  ok(!low, 'head: no strand below the shoulders unless the hair is long: ' + low);
  ok(nLong > 5 && !short, 'head: long hair hangs below the shoulders (' + (nLong - short) + ' of ' + nLong + ')');
  ok(Head.valid({ seed: 1, skin: '#e0ac7e', hair: '#2e1d12', length: 'huge', texture: 'straight', volume: 2, fringe: 0, parting: 'none', tied: 'none', hairline: 'normal', beard: 0 }) !== null
    && Head.valid({ seed: 1, skin: '#e0ac7e', hair: '#2e1d12', length: 'short', texture: 'straight', volume: .5, fringe: 0, parting: 'none', tied: 'bun', hairline: 'normal', beard: 0 }) !== null, 'head: wrong parameters are refused');
  // the face parts: a head saved before them is still valid and gets the defaults; each option is valid and unknown ones are refused; the skull stays finite and keeps the hair at the sides in place
  const old = { seed: 5, skin: '#e0ac7e', hair: '#2e1d12', length: 'long', texture: 'wavy', volume: .5, fringe: 0, parting: 'none', tied: 'none', hairline: 'normal', shaved: false, beard: 2, tache: false }, h0 = Head.make(old).p;
  ok(!Head.valid(old) && Object.keys(Head.FACE).every(k => h0[k] === Head.FACE[k][0]) && h0.pattern === 'loose' && !h0.fade && h0.band === null, 'head: an old head without face parts is valid and takes the defaults');
  let badPart = '', skulls = new Set(), wild = 0;
  for (const [k, list] of Object.entries(Object.assign({ pattern: Head.PATTERNS, beard: [0, 1, 2, 3, 4], tied: Head.TIED }, Head.FACE))) {
    for (const v of list) if (Head.valid(Object.assign({}, old, { [k]: v }))) badPart = badPart || k + '=' + v;
    if (!Head.valid(Object.assign({}, old, { [k]: 'x' }))) badPart = badPart || k + ' accepts x';
  }
  for (const face of Head.FACE.face) for (const jaw of Head.FACE.jaw) {
    const H = Head.make(Object.assign({}, old, { face, jaw })), P = [[1, 0, 0], [.8, .1, -.59], [.4, .3, -.86], [0, 0, -1], [0, 0, 1]].map(v => H.warp(...v)), far = H.warp(.2, .9, -1.6);
    if (!P.flat().every(Number.isFinite) || P[3][2] > -.95 || P[3][2] < -1.45 || P[4][2] !== 1 || Math.abs(far[1]) > .95) wild++; skulls.add(P.flat().map(x => x.toFixed(2)).join());
  }
  ok(!badPart, 'head: every option of every part is valid, unknown ones are refused: ' + badPart);
  ok(!wild && skulls.size === Head.FACE.face.length * Head.FACE.jaw.length, 'head: every face shape with every jaw is another skull, its chin above the shoulders (' + skulls.size + ')');
  ok(JSON.stringify(Head.random(77)) === JSON.stringify(Head.random(77)), 'head: a random head comes from its seed alone');
  for (const st of ['short', 'buzz', 'curly', 'long', 'tied', 'bald', 'receding']) ok(!Head.valid(Head.legacy({ style: st, skin: '#e0ac7e', hair: '#2e1d12', beard: 1 }).p), 'head: the named style ' + st + ' is a valid head');
}

// armIK: the palm gets to a point in front of him within arm's length; a share of 0 leaves the clip's own hand
{
  let worst = 0; const at = (q, s) => { const m = Body.solve(B, q, null), w = 3 * (s > 0 ? P.wrL : P.wrR); return [0, 1, 2].map(i => m[w + i] + (m[w + i] - m[w - 3 + i]) * .06 * B.h / 1.8 / B.forearm); };
  for (const s of [1, -1]) for (const y of [0, .2, .4]) for (const z of [.9, 1.3, 1.7]) { const q = Body.sample(B, 'gk-ready', 0, {}); Body.armIK(B, q, s, .4, s * y, z, 1); worst = Math.max(worst, dist(at(q, s), [.4, s * y, z])); }
  const q = Body.sample(B, 'gk-dive', .55, {}), a = at(q, 1); Body.armIK(B, q, 1, 0, 0, 0, 0);
  ok(worst < .03 && dist(a, at(q, 1)) < .01, 'arm IK: the palm is on the ball (worst ' + (worst * 100).toFixed(1) + ' cm)');
}

// hurt men and their carriers (seen in close-up): planted feet, a real limp, the two sides alike, the hands where they hold
{
  const q = new Float64Array(Body.N), m = new Float64Array(Body.N), X = Body.IX;
  for (const [n, vs] of [['limp', [.3, .7, 1, 1.3]], ['limpHelp', [.5, .8, 1.1]], ['helper', [.5, .8, 1.1]], ['bear', [.6, 1.2, 1.7]]]) {
    let w = 0, pop = 0, mir = 0, still = 0;
    for (const h of [168, 180, n === 'bear' ? 186 : 194]) { const b = Body.make(h, 75);   // the staff are 1.78–1.82 m
      for (const speed of vs) for (const side of [1, -1]) w = Math.max(w, drift(n, { speed, side }, b)[0]);
      for (const speed of [0, ...vs]) { const T = Body.period(b, n, { speed }), k = Math.round(T * 60); let p = null;   // at 60 frames a second no joint jumps
        for (let i = 0; i <= k; i++) { Body.sample(b, n, i / 60, { speed }, q); if (p) for (let j = 6; j < Body.N; j++) pop = Math.max(pop, Math.abs(q[j] - p[j])); p = q.slice();
          Body.sample(b, n, i / 60, { speed, side: -1 }, m); Body.mirror(m, m); for (let j = 0; j < Body.N; j++) mir = Math.max(mir, Math.abs(q[j] - m[j]));
          if (!speed) { const s = Body.solve(b, q, null); still = Math.max(still, s[3 * P.toL + 2], n === 'limpHelp' ? 0 : s[3 * P.toR + 2]); } } } }
    ok(w < .01, n + ': the planted foot does not slide (' + (w * 100).toFixed(2) + ' cm)');
    ok(pop < 25, n + ': no joint jumps between two frames (' + pop.toFixed(1) + ' deg)');
    ok(mir < 1e-9, n + ': the left side is the mirror of the right (' + mir + ')');
    ok(still < .005, n + ': standing, his feet stay on the grass (' + (still * 1000).toFixed(1) + ' mm)');
  }
  const o = { speed: 1 }, T = Body.period(B, 'limp', o); let good = 0, bad = 0, air = 0, kn = 0, lean = [0, 0], hi = 0, lo = 9;
  for (let i = 0; i < 200; i++) { Body.sample(B, 'limp', T * i / 200, o, q); const G = Body.LAST[5] === 1, R = Body.LAST[11] === 1, s = Body.solve(B, q, null), y = s[3 * P.head + 1]; good += G / 200; bad += R / 200; if (!G && !R) air++;
    if (R && !G) { kn = Math.max(kn, q[X.kneeR]); lean[0] = Math.min(lean[0], y); } if (G && !R) lean[1] = Math.max(lean[1], y); hi = Math.max(hi, s[3 * P.head + 2]); lo = Math.min(lo, s[3 * P.head + 2]); }
  ok(bad < good - .2 && !air && kn < 45 && lean[1] > .15 && lean[0] < 0 && hi - lo > .1, 'limp: the bad leg is down ' + bad.toFixed(2) + ' of the stride, the good one ' + good.toFixed(2) + '; the bad knee at most ' + kn.toFixed(0) + ' deg while it carries him; the head swings ' + ((lean[1] - lean[0]) * 100).toFixed(0) + ' cm sideways, ' + ((hi - lo) * 100).toFixed(0) + ' cm up and down');
  let up = 9; for (let i = 0; i < 60; i++) { const s = Body.solve(B, Body.sample(B, 'limpHelp', Body.period(B, 'limpHelp', { speed: .8 }) * i / 60, { speed: .8 }, q), null); up = Math.min(up, s[3 * P.toR + 2], s[3 * P.heR + 2]); }
  ok(up > .06, 'limpHelp: the bad foot stays off the grass (' + (up * 100).toFixed(0) + ' cm)');
  const palm = (b, s, g) => { const a = Body.solve(b, q, null, null, g), w = 3 * (s > 0 ? P.wrL : P.wrR); return [0, 1, 2].map(i => a[w + i] + (a[w + i] - a[w - 3 + i]) * .06 * b.h / 1.8 / b.forearm); };
  let pole = 0; for (const h of [168, 180, 186]) { const b = Body.make(h, 76), Tb = Body.period(b, 'bear', { speed: 1.2 });
    for (let i = 0; i < 40; i++) { Body.sample(b, 'bear', Tb * i / 40, { speed: 1.2 }, q); pole = Math.max(pole, dist(palm(b, 1), [.02, .3, Body.poleZ(1)])); Body.sample(b, 'hoist', .8 * i / 40, {}, q); pole = Math.max(pole, dist(palm(b, 1), [.02, .3, Body.poleZ(i / 40)])); } }
  ok(pole < .03, 'the bearers\' near hand stays on the pole, lifting and walking (' + (pole * 100).toFixed(1) + ' cm)');
  Body.sample(B, 'getup', 0, {}, q); Body.sample(B, 'ouch', 0, {}, m); let a = 0; for (let j = 0; j < Body.N; j++) a = Math.max(a, Math.abs(q[j] - m[j]));
  const s0 = Body.solve(B, Body.sample(B, 'getup', 1.2, {}, q), null), x0 = s0[3 * P.toL], z0 = s0[2], s1 = Body.solve(B, Body.sample(B, 'limp', 0, { speed: 0 }, m), null);
  ok(a < 1 && z0 > .93 * B.hipH && Math.abs(x0 - s1[3 * P.toL] - Body.UP_X) < .02, 'getup starts as he sits and ends as he stands to limp (' + a.toFixed(1) + ' deg, ' + ((x0 - s1[3 * P.toL] - Body.UP_X) * 100).toFixed(1) + ' cm)');
}

console.log((fails ? 'FAIL' : 'PASS') + ': ' + (checks - fails) + '/' + checks + ' checks');
process.exit(fails ? 1 : 0);
