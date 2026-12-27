/* Ποδόσφαιρο — body/skeleton.js: the base human body model. Pure JavaScript, no DOM.
   Units: metres, seconds; angles in a pose are degrees.
   Body frame: x forward, y to the player's own left, z up. The origin is the spot on the grass he stands on.
   Game world: x to the right, y down the screen (toward the TV camera), z up, 20 px = 1 m (Body.PPM).
   A pose is a Float64Array of the 32 numbers in DOF (root offset and rotation, then joint angles).
   Proportions: segment lengths as fractions of the height H from Drillis & Contini (1966),
   as drawn in D. A. Winter, "Biomechanics and Motor Control of Human Movement", 4th ed., fig. 4.1:
   hip (greater trochanter) .530 H, knee .285 H, ankle .039 H, shoulder .818 H, chin .870 H,
   thigh .245 H, shank .246 H, upper arm .186 H, forearm .146 H, hand .108 H, foot .152 H, shoulder width .259 H. */
(function (root) {
'use strict';
const RAD = Math.PI / 180, DEG = 180 / Math.PI, TAU = 2 * Math.PI, PPM = 20;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const smooth = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
const lerp = (a, b, u) => a + (b - a) * u;

// ---------- degrees of freedom and their anatomical limits ----------
const DOF = ['x', 'y', 'z', 'pitch', 'roll', 'yaw', 'spFlex', 'spLat', 'spTwist', 'nkFlex', 'nkLat', 'nkTwist',
  'shFlexL', 'shAbdL', 'shRotL', 'elbowL', 'shFlexR', 'shAbdR', 'shRotR', 'elbowR',
  'hipFlexL', 'hipAbdL', 'hipRotL', 'kneeL', 'ankleL', 'ankleRotL', 'hipFlexR', 'hipAbdR', 'hipRotR', 'kneeR', 'ankleR', 'ankleRotR'];
const N = DOF.length, IX = {};
DOF.forEach((n, i) => { IX[n] = i; });
// Signs: flex + = forward (spine bends forward, arm/thigh swing forward, elbow/knee bend, ankle lifts the toes);
// abd + = away from the body; rot + = external (toes / forearm turn outward); lat + = lean to his left; twist + = turn to his left.
const LIMITS = {
  x: [-4, 4], y: [-4, 4], z: [0, 1.6], pitch: [-100, 100], roll: [-100, 100], yaw: [-180, 180],   // the whole body (not a joint)
  spFlex: [-30, 90], spLat: [-35, 35], spTwist: [-45, 45],
  nkFlex: [-60, 50], nkLat: [-40, 40], nkTwist: [-70, 70],
  shFlex: [-60, 180], shAbd: [-30, 180], shRot: [-70, 90], elbow: [0, 150],
  hipFlex: [-30, 125], hipAbd: [-30, 50], hipRot: [-40, 45], knee: [0, 150], ankle: [-50, 30], ankleRot: [-30, 30],
};
const LO = new Float64Array(N), HI = new Float64Array(N);
DOF.forEach((n, i) => { const l = LIMITS[n] || LIMITS[n.slice(0, -1)]; LO[i] = l[0]; HI[i] = l[1]; });

// ---------- output points ----------
const PTS = ['pelvis', 'spine', 'neck', 'head', 'shL', 'elL', 'wrL', 'shR', 'elR', 'wrR',
  'hipL', 'knL', 'anL', 'heL', 'toL', 'hipR', 'knR', 'anR', 'heR', 'toR',
  'chestF', 'headF', 'waistL', 'waistR', 'seatL', 'seatR', 'ground', 'headGround',
  'hxL', 'hyL', 'hxR', 'hyR', 'tipL', 'tipR'];   // the last 14 are helpers for drawing (tip: the end of the toes; hx / hy: 10 cm from the wrist, forward and inward of the forearm: which way a hand is turned)
const NP = PTS.length, PI_ = {};
PTS.forEach((n, i) => { PI_[n] = i; });
const NJ = 20;   // real joints (the floor test uses these)

// ---------- the body: lengths from height, widths from weight ----------
// vary = his own proportions, all 0 when missing: { leg: longer (+) or shorter legs, as a share of his height (the trunk gives it back: he stays as tall),
//   arm, hand, foot: longer or shorter, calf: thicker or thinner, each as a share of its size }
const VARY = { leg: .016, arm: .025, hand: .08, foot: .06, calf: .14 };   // the most a man differs from the average
function vary(r, hcm) {   // r = a random stream (0–1), two draws a part: mostly near the average. A tall man's legs are a little longer for his height
  const o = {}; for (const k in VARY) o[k] = Math.round((r() + r() - 1) * VARY[k] * 1e4) / 1e4;
  o.leg = Math.round(clamp(o.leg + ((hcm || 180) - 180) * .0003, -VARY.leg, VARY.leg) * 1e4) / 1e4; return o;
}
function make(hcm, wkg, build, v) {
  hcm = hcm || 180; wkg = wkg || 75; build = build || 1;
  const h = hcm / 100, bulk = Math.sqrt(wkg / (h * h) / 23) * build, sc = h / 1.8;   // bulk 1 = BMI 23, a typical footballer
  v = v || {}; const lg = 1 + (v.leg || 0) / .491, tr = 1 - (v.leg || 0) / .288, am = 1 + (v.arm || 0), ft = 1 + (v.foot || 0), cf = 1 + (v.calf || 0);
  const B = {
    hcm, wkg, h, bulk, handK: 1 + (v.hand || 0),
    thigh: .245 * h * lg, shin: .246 * h * lg, ankleH: .039 * h, footX: .08 * h * ft, heelX: .03 * h * ft, toeTip: .045 * h * ft,
    hipHalf: .052 * h, lumbar: .10 * h * tr, chest: .188 * h * tr, neck: .115 * h, headR: .065 * h,
    shHalf: .115 * h * (.94 + .06 * bulk), shDrop: .025 * h, upperArm: .186 * h * am, forearm: .146 * h * am, hand: .108 * h,
    waist: .085 * h * (.75 + .25 * bulk), waistZ: .06 * h, seat: .085 * h * (.8 + .2 * bulk), seatZ: .025 * h,
  };
  B.hipH = B.thigh + B.shin + B.ankleH;   // .530 H: standing hip height with straight knees
  B.footL = Math.hypot(B.footX, B.ankleH); B.footB = Math.atan2(B.ankleH, B.footX);
  const w = sc * bulk;   // drawing half-widths in metres (end near the body, far end)
  B.dr = { thigh: [.085 * w, .062 * w], shin: [.056 * w * cf, .04 * sc], uarm: [.05 * w, .042 * w], farm: [.042 * w, .032 * sc],
    hand: .038 * sc, chestD: .2 * w, boot: .034 * sc, neck: .045 * w };
  const r = [.09, .1, .07, B.headR, .06, .045, .035, .06, .045, .035, .08, .05, .035, 0, 0, .08, .05, .035, 0, 0];
  B.rad = new Float64Array(NJ);
  for (let i = 0; i < NJ; i++) B.rad[i] = i === 3 ? r[i] : r[i] * w;
  return B;
}

// ---------- 3 × 3 rotations (row-major) ----------
const M = () => new Float64Array(9);
const Rr = M(), Rl = M(), Rc = M(), Rn = M(), Ru = M(), Rf = M(), Rt = M(), Rk = M(), Ra = M();
function zyx(o, a, b, c) {   // Rz(a)·Ry(b)·Rx(c)
  const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c);
  o[0] = ca * cb; o[1] = ca * sb * sc - sa * cc; o[2] = ca * sb * cc + sa * sc;
  o[3] = sa * cb; o[4] = sa * sb * sc + ca * cc; o[5] = sa * sb * cc - ca * sc;
  o[6] = -sb; o[7] = cb * sc; o[8] = cb * cc;
}
function yxz(o, b, c, a) {   // Ry(b)·Rx(c)·Rz(a)
  const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c);
  o[0] = cb * ca + sb * sc * sa; o[1] = -cb * sa + sb * sc * ca; o[2] = sb * cc;
  o[3] = cc * sa; o[4] = cc * ca; o[5] = -sc;
  o[6] = -sb * ca + cb * sc * sa; o[7] = sb * sa + cb * sc * ca; o[8] = cb * cc;
}
function ry(o, b) { const c = Math.cos(b), s = Math.sin(b); o[0] = c; o[1] = 0; o[2] = s; o[3] = 0; o[4] = 1; o[5] = 0; o[6] = -s; o[7] = 0; o[8] = c; }
function zy(o, a, b) {   // Rz(a)·Ry(b)
  const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
  o[0] = ca * cb; o[1] = -sa; o[2] = ca * sb; o[3] = sa * cb; o[4] = ca; o[5] = sa * sb; o[6] = -sb; o[7] = 0; o[8] = cb;
}
function mul(a, b, o) {
  for (let i = 0; i < 9; i += 3) {
    const x = a[i], y = a[i + 1], z = a[i + 2];
    o[i] = x * b[0] + y * b[3] + z * b[6]; o[i + 1] = x * b[1] + y * b[4] + z * b[7]; o[i + 2] = x * b[2] + y * b[5] + z * b[8];
  }
}
function put(L, j, f, R, x, y, z) {   // point j = point f + R·(x, y, z)
  const a = 3 * f, o = 3 * j;
  L[o] = L[a] + R[0] * x + R[1] * y + R[2] * z; L[o + 1] = L[a + 1] + R[3] * x + R[4] * y + R[5] * z; L[o + 2] = L[a + 2] + R[6] * x + R[7] * y + R[8] * z;
}

// ---------- forward kinematics ----------
function fk(B, q, L) {
  zyx(Rr, q[5] * RAD, q[3] * RAD, -q[4] * RAD);   // pelvis: yaw, then pitch (forward), then roll (to his left)
  L[0] = q[0]; L[1] = q[1]; L[2] = q[2];
  put(L, 1, 0, Rr, 0, 0, B.lumbar);
  zyx(Rl, q[8] * RAD, q[6] * RAD, -q[7] * RAD); mul(Rr, Rl, Rc);
  put(L, 2, 1, Rc, 0, 0, B.chest);
  zyx(Rl, q[11] * RAD, q[9] * RAD, -q[10] * RAD); mul(Rc, Rl, Rn);
  put(L, 3, 2, Rn, 0, 0, B.neck);
  put(L, 21, 3, Rn, .1, 0, 0);
  L[60] = (L[3] + L[6]) / 2; L[61] = (L[4] + L[7]) / 2; L[62] = (L[5] + L[8]) / 2;
  L[60] += Rc[0] * .1; L[61] += Rc[3] * .1; L[62] += Rc[6] * .1;   // chestF
  for (let s = 1; s >= -1; s -= 2) {
    const b = s > 0 ? 12 : 16, j = s > 0 ? 4 : 7;
    put(L, j, 2, Rc, 0, s * B.shHalf, -B.shDrop);
    yxz(Rl, -q[b] * RAD, q[b + 1] * s * RAD, q[b + 2] * s * RAD); mul(Rc, Rl, Ru);
    put(L, j + 1, j, Ru, 0, 0, -B.upperArm);
    ry(Rl, -q[b + 3] * RAD); mul(Ru, Rl, Rf);
    put(L, j + 2, j + 1, Rf, 0, 0, -B.forearm);
    const h = s > 0 ? 28 : 30; put(L, h, j + 2, Rf, .1, 0, 0); put(L, h + 1, j + 2, Rf, 0, -.1 * s, 0);
  }
  put(L, 22, 0, Rr, 0, B.waist, B.waistZ); put(L, 23, 0, Rr, 0, -B.waist, B.waistZ);
  put(L, 24, 0, Rr, 0, B.seat, -B.seatZ); put(L, 25, 0, Rr, 0, -B.seat, -B.seatZ);
  for (let s = 1; s >= -1; s -= 2) {
    const b = s > 0 ? 20 : 26, j = s > 0 ? 10 : 15;
    put(L, j, 0, Rr, 0, s * B.hipHalf, 0);
    yxz(Rl, -q[b] * RAD, q[b + 1] * s * RAD, q[b + 2] * s * RAD); mul(Rr, Rl, Rt);
    put(L, j + 1, j, Rt, 0, 0, -B.thigh);
    ry(Rl, q[b + 3] * RAD); mul(Rt, Rl, Rk);
    put(L, j + 2, j + 1, Rk, 0, 0, -B.shin);
    zy(Rl, q[b + 5] * s * RAD, -q[b + 4] * RAD); mul(Rk, Rl, Ra);
    put(L, j + 3, j + 2, Ra, -B.heelX, 0, -B.ankleH);
    put(L, j + 4, j + 2, Ra, B.footX, 0, -B.ankleH);
    // the toes: on from the sole, but flat on the grass while he pushes off over them (the foot bends at the ball)
    const o = 3 * (s > 0 ? 32 : 33), t = 3 * (j + 4), flat = Ra[6] < 0 ? 1 - smooth(L[t + 2] / (.06 * B.h)) : 0, hl = Math.hypot(Ra[0], Ra[3]) || 1, fz = Ra[6] * (1 - flat), fh = Math.sqrt(1 - fz * fz) / hl;
    L[o] = L[t] + Ra[0] * fh * B.toeTip; L[o + 1] = L[t + 1] + Ra[3] * fh * B.toeTip; L[o + 2] = L[t + 2] + fz * B.toeTip;
  }
}

// solve: pose → points in the game world (metres). place = {x, y, yaw} (metres, radians, the game's facing angle).
// A body that would sink into the grass (a fall, a slide) is lifted so nothing goes below it;
// with ground (a clip's part on the grass, as a keeper getting up) it is also brought down, so it never hangs in the air.
function solve(B, q, place, out, ground) {
  out = out || new Float64Array(NP * 3);
  fk(B, q, out);
  let lo = 0;
  for (let j = 0; j < NJ; j++) { const z = out[3 * j + 2] - B.rad[j]; if (z < lo) lo = z; }
  if (ground) { lo = 1e9; for (let j = 0; j < NJ; j++) { const z = out[3 * j + 2] - B.rad[j]; if (z < lo) lo = z; } }
  if (lo < -1e-9 || ground) for (let i = 2; i < NP * 3; i += 3) out[i] -= lo;
  out[78] = out[0]; out[79] = out[1]; out[80] = 0; out[81] = out[9]; out[82] = out[10]; out[83] = 0;
  if (place) {
    const px = place.x || 0, py = place.y || 0, c = Math.cos(place.yaw || 0), s = Math.sin(place.yaw || 0);
    for (let i = 0; i < NP * 3; i += 3) { const a = out[i], b = out[i + 1]; out[i] = px + a * c + b * s; out[i + 1] = py + a * s - b * c; }
  }
  return out;
}
// body frame ↔ world (the same map solve uses)
function toWorld(place, a, b, z) {
  const c = Math.cos(place.yaw || 0), s = Math.sin(place.yaw || 0);
  return [(place.x || 0) + a * c + b * s, (place.y || 0) + a * s - b * c, z || 0];
}
function toBody(place, X, Y) {
  const c = Math.cos(place.yaw || 0), s = Math.sin(place.yaw || 0), dx = X - (place.x || 0), dy = Y - (place.y || 0);
  return [dx * c + dy * s, dx * s - dy * c];
}

// project: world points → screen with the game's camera P(x, y, z) in px (returns [sx, sy, k]); out[3j+2] = k (scale, also depth)
function project(sk, P, ppm, out) {
  ppm = ppm || PPM; out = out || new Float64Array(NP * 3);
  for (let i = 0; i < NP * 3; i += 3) { const r = P(sk[i] * ppm, sk[i + 1] * ppm, sk[i + 2] * ppm); out[i] = r[0]; out[i + 1] = r[1]; out[i + 2] = r[2]; }
  return out;
}

// ---------- foot contact: two-bone leg IK ----------
// Puts the ball of the foot (toe point) of leg s (+1 left, −1 right) on (tx, ty, tz) in the body frame,
// the foot heading yaw° and pitched pitch° down from flat (heel up). Hip, knee and ankle angles are clamped to the limits.
function legIK(B, q, s, tx, ty, tz, yaw, pitch) {
  const b = s > 0 ? 20 : 26;
  zyx(Rr, q[5] * RAD, q[3] * RAD, -q[4] * RAD);
  const hw = s * B.hipHalf, hx = q[0] + Rr[1] * hw, hy = q[1] + Rr[4] * hw, hz = q[2] + Rr[7] * hw;
  const cy = Math.cos(yaw * RAD), sy = Math.sin(yaw * RAD), e = B.footB + pitch * RAD, ce = Math.cos(e) * B.footL;
  const fx = ce * cy, fy = ce * sy, fz = -Math.sin(e) * B.footL;   // ankle → toe
  const wx = tx - fx - hx, wy = ty - fy - hy, wz = tz - fz - hz;
  let dx = Rr[0] * wx + Rr[3] * wy + Rr[6] * wz, dy = Rr[1] * wx + Rr[4] * wy + Rr[7] * wz, dz = Rr[2] * wx + Rr[5] * wy + Rr[8] * wz;
  const L1 = B.thigh, L2 = B.shin;
  let d = Math.hypot(dx, dy, dz);
  if (d < 1e-9) { dx = 0; dy = 0; dz = -1; d = 1e-9; } else { dx /= d; dy /= d; dz /= d; }
  // soft IK: the last 2.5 % of the reach is approached smoothly, so a leg that straightens does not snap (acos is steep there)
  const Lx = L1 + L2, da = .975 * Lx;
  const dc = clamp(d > da ? da + (Lx - da) * (1 - Math.exp(-(d - da) / (Lx - da))) : d, Math.abs(L1 - L2) + 1e-4, Lx * .99999);
  // the knee cap: square to the leg in its swing plane (forward when standing, up when the thigh is raised,
  // toward the grass when he lies face down), turned with the foot's heading relative to the pelvis
  const ph = (yaw - q[5]) * RAD, cph = Math.cos(ph), sph = Math.sin(ph);
  let nx = -dz * cph, ny = -dz * sph, nz = dx;
  let k = nx * dx + ny * dy + nz * dz; nx -= k * dx; ny -= k * dy; nz -= k * dz;
  let nl = Math.hypot(nx, ny, nz);
  if (nl < 1e-6) { nx = 1 - dx * dx; ny = -dx * dy; nz = -dx * dz; nl = Math.hypot(nx, ny, nz) || 1; }
  nx /= nl; ny /= nl; nz /= nl;
  const ca = clamp((L1 * L1 + dc * dc - L2 * L2) / (2 * L1 * dc), -1, 1), sa = Math.sqrt(1 - ca * ca);
  const knee = Math.PI - Math.acos(clamp((L1 * L1 + L2 * L2 - dc * dc) / (2 * L1 * L2), -1, 1));
  let f = 0, psi = 0, r = 0;
  for (let pass = 0; pass < 3; pass++) {
    const tX = ca * dx + sa * nx, tY = ca * dy + sa * ny, tZ = ca * dz + sa * nz;   // the thigh
    psi = Math.asin(clamp(tY, -1, 1)); f = Math.atan2(tX, -tZ);
    k = nx * tX + ny * tY + nz * tZ;
    const kx = nx - k * tX, ky = ny - k * tY, kz = nz - k * tZ;   // the knee's front, square to the thigh
    const cf = Math.cos(f), sf = Math.sin(f), cp = Math.cos(psi), sp = Math.sin(psi);
    const ax = kx * cf + kz * sf, az = -kx * sf + kz * cf, by = ky * cp + az * sp;
    r = Math.atan2(by, ax);
    const rc = clamp(r * DEG * s, LO[b + 2], HI[b + 2]) * s * RAD;
    if (Math.abs(rc - r) < .02) break;
    // the hip cannot turn that far: bend the knee in the plane it can reach, and let the ankle turn the foot the rest
    yxz(Rl, -f, psi, rc);
    let mx = Rl[0], my = Rl[3], mz = Rl[6];
    k = mx * dx + my * dy + mz * dz; mx -= k * dx; my -= k * dy; mz -= k * dz;
    const ml = Math.hypot(mx, my, mz); if (ml < 1e-6) break;
    nx = mx / ml; ny = my / ml; nz = mz / ml;
  }
  q[b] = clamp(f * DEG, LO[b], HI[b]); q[b + 1] = clamp(psi * DEG * s, LO[b + 1], HI[b + 1]);
  q[b + 2] = clamp(r * DEG * s, LO[b + 2], HI[b + 2]); q[b + 3] = clamp(knee * DEG, LO[b + 3], HI[b + 3]);
  // the ankle turns the foot to the wanted heading from wherever the clamped shin ended up
  yxz(Rl, -q[b] * RAD, q[b + 1] * s * RAD, q[b + 2] * s * RAD); mul(Rr, Rl, Rt); ry(Rl, q[b + 3] * RAD); mul(Rt, Rl, Rk);
  const ux = (Rk[0] * fx + Rk[3] * fy + Rk[6] * fz) / B.footL, uy = (Rk[1] * fx + Rk[4] * fy + Rk[7] * fz) / B.footL, uz = (Rk[2] * fx + Rk[5] * fy + Rk[8] * fz) / B.footL;
  q[b + 4] = clamp((Math.asin(clamp(uz, -1, 1)) + B.footB) * DEG, LO[b + 4], HI[b + 4]);
  q[b + 5] = clamp(Math.atan2(uy, ux) * DEG * s, LO[b + 5], HI[b + 5]);
}
// plant: keep a foot on a fixed spot of the grass in the game world (metres) while the body moves. Returns false if out of reach.
function plant(B, q, place, s, X, Y, yawWorld, pitch) {
  const p = toBody(place, X, Y), yaw = (yawWorld - (place.yaw || 0)) * -DEG;   // world angles turn the other way in the body frame
  const hx = q[0], hy = q[1];
  if (Math.hypot(p[0] - hx, p[1] - hy) > (B.thigh + B.shin) * 1.05) return false;
  legIK(B, q, s, p[0], p[1], 0, yaw, pitch || 0);
  return true;
}

// ---------- a hand to a point: two-bone arm IK ----------
// Brings the palm (PALM past the wrist, along the forearm) of arm s (+1 left, −1 right) to (tx, ty, tz) in the body frame, z from the grass, by the share w (0 = the clip's own arm).
// The point is moved, not the angles, so nothing flips; the elbow stays on the side the clip has it.
const PALM = .06, aI = new Float64Array(NP * 3);
function armIK(B, q, s, tx, ty, tz, w, ground) {
  const b = s > 0 ? 12 : 16, j = s > 0 ? 4 : 7;
  solve(B, q, null, aI, ground); const lift = aI[2] - q[2];
  const S = 3 * j, E = S + 3, W = S + 6, p = PALM * B.h / 1.8, L1 = B.upperArm, L2 = B.forearm + p, k0 = p / B.forearm;
  const c = [0, 1, 2].map(i => aI[W + i] + (aI[W + i] - aI[E + i]) * k0), t = [tx, ty, tz].map((v, i) => lerp(c[i], v, w));
  zyx(Rr, q[5] * RAD, q[3] * RAD, -q[4] * RAD); zyx(Rl, q[8] * RAD, q[6] * RAD, -q[7] * RAD); mul(Rr, Rl, Rc);
  const loc = v => [0, 1, 2].map(i => Rc[i] * v[0] + Rc[3 + i] * v[1] + Rc[6 + i] * v[2]);   // into the frame of the chest
  let d = loc([t[0] - aI[S], t[1] - aI[S + 1], t[2] - lift - (aI[S + 2] - lift)]), D = Math.hypot(d[0], d[1], d[2]) || 1e-6; d = d.map(v => v / D);
  D = clamp(D, .15 * (L1 + L2), .9995 * (L1 + L2));
  const e = loc([aI[E] - aI[S], aI[E + 1] - aI[S + 1], aI[E + 2] - aI[S + 2]]), pole = [e[0] - .06, e[1] + s * .06, e[2] - .04];   // where the elbow is now; a straight arm: a little back, out and down
  let k = pole[0] * d[0] + pole[1] * d[1] + pole[2] * d[2], m = pole.map((v, i) => v - k * d[i]), l = Math.hypot(m[0], m[1], m[2]) || 1; m = m.map(v => v / l);
  const ca = clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1), sa = Math.sqrt(1 - ca * ca), T = d.map((v, i) => ca * v + sa * m[i]);   // the upper arm
  k = -(m[0] * T[0] + m[1] * T[1] + m[2] * T[2]); const F = m.map((v, i) => -v - k * T[i]);   // its front: the elbow bends that way
  const psi = Math.asin(clamp(T[1], -1, 1)); let f = Math.atan2(T[0], -T[2]);
  const cf = Math.cos(f), sf = Math.sin(f), cp = Math.cos(psi), sp = Math.sin(psi), ax = F[0] * cf + F[2] * sf, az = -F[0] * sf + F[2] * cf, r = Math.atan2(F[1] * cp + az * sp, ax);
  f *= DEG; if (f < -100) f += 360;
  q[b] = clamp(f, LO[b], HI[b] + 40); q[b + 1] = clamp(psi * DEG * s, -90, 90); q[b + 2] = r * DEG * s;   // the shoulder turns freely here (and a little past straight up): a limit would throw the hand off the ball
  q[b + 3] = clamp(180 - Math.acos(clamp((L1 * L1 + L2 * L2 - D * D) / (2 * L1 * L2), -1, 1)) * DEG, LO[b + 3], HI[b + 3]);
}

// ---------- utilities on poses ----------
function neutral(B, out) { out = out || new Float64Array(N); out.fill(0); out[2] = B.hipH; return out; }
function clampPose(q) { for (let i = 0; i < N; i++) q[i] = clamp(q[i], LO[i], HI[i]); return q; }
function blend(a, b, u, out) { out = out || new Float64Array(N); for (let i = 0; i < N; i++) out[i] = a[i] + (b[i] - a[i]) * u; return out; }
const MIR = [0, 1, 0, 0, 1, 1, 0, 1, 1, 0, 1, 1];   // which of the first 12 change sign in a mirror
function mirror(q, out) {
  out = out || new Float64Array(N);
  for (let i = 0; i < 12; i++) out[i] = MIR[i] ? -q[i] : q[i];
  for (let i = 0; i < 4; i++) { const a = q[12 + i]; out[12 + i] = q[16 + i]; out[16 + i] = a; }
  for (let i = 0; i < 6; i++) { const a = q[20 + i]; out[20 + i] = q[26 + i]; out[26 + i] = a; }
  return out;
}
function within(q, eps) { eps = eps || 1e-6; for (let i = 0; i < N; i++) if (q[i] < LO[i] - eps || q[i] > HI[i] + eps) return DOF[i]; return null; }

// the last sample's foot targets and contacts (for the animator's world lock): [x, y, z, yaw, pitch, contact] × (L, R)
const LAST = new Float64Array(12);
function setLast(s, x, y, z, yaw, pitch, c) { const o = s > 0 ? 0 : 6; LAST[o] = x; LAST[o + 1] = y; LAST[o + 2] = z; LAST[o + 3] = yaw; LAST[o + 4] = pitch; LAST[o + 5] = c ? 1 : 0; }
function foot(B, q, s, x, y, z, yaw, pitch, c) { legIK(B, q, s, x, y, z, yaw, pitch); setLast(s, x, y, z, yaw, pitch, c); }

// ---------- locomotion: one generator for walk, run, sprint, jockey, backpedal, turn, dribble ----------
// The feet are fixed points of the grass: each touches down where the body will be at mid-stance, so the stance
// foot never skates as long as the body moves with the velocity (vx, vy) and turn rate w the cycle was made for.
const GAITS = {
  walk: { v: 1.4 }, jog: { v: 3.2 }, run: { v: 5.2 }, sprint: { v: 7.8 },
  jockey: { v: 1.4, dir: 200, f: 4, duty: .5, H: .07, pb: 8, crouch: .86, width: .22, stagger: .13, lean: 10, spine: 16, neck: [-12, 0, 35], arms: 'out', twist: 1, bob: .006, p0: 22, p1: 28 },
  backpedal: { v: 2.4, dir: 180, f: 3.6, duty: .5, H: .1, crouch: .92, p0: 24, p1: 32, width: .11, lean: 10, spine: 8, neck: [-14, 0, 0], armA: 22, elbow: 80 },
  turn: { v: 4, turn: true, f: 4.2, duty: .5, H: .07, crouch: .93, width: .13, lean: 6, armA: 12, elbow: 45, bob: .006, p1: 12 },
  dribble: { v: 4.5, touch: true, spine: 8, neck: [18, 0, 0] },
  shoulder: { v: 4.6, dir: 8, roll: 12, spLat: 8, arms: 'bar' },
  // knocked out of his stride toward his left: short quick steps where he really goes (o.dir, degrees from ahead to his left), the trunk over that way (o.tip, 0–1) or forward (o.nod, −1–1),
  // the far arm thrown out; o.amp 0–1 how far into it he is
  stagger: { v: 2.6, dir: 70, f: 4.6, duty: .4, H: .1, crouch: .9, width: .15, p0: 10, p1: 30, lean: 5, spine: 6, elbow: 60, arms: 'save', twist: .4 },
  celebrate: { v: 3.4, arms: 'up', spine: -8, neck: [-15, 0, 0] },
  // hurt, his right leg the bad one (side −1: the left): he limps by himself; hops on the good leg with an arm over a helper on his bad side; and that helper (limpSample, handsOn)
  limp: { v: 1, limp: 1, T: v => clamp(1.65 - .52 * v, .85, 1.5) }, limpHelp: { v: .8, limp: 2, T: v => clamp(1 - .25 * v, .6, .9) },
  helper: { v: .8, still: true, on: 'helper', lean: 5, spine: 5, roll: 2 },
  // a corner of the stretcher, the pole at his left hand (side −1: his right)
  bear: { v: 1.7, still: true, on: 'bear', lean: 4, spine: 3, roll: -3 },
};
// how a man runs at each speed (m/s): steps a second, share of the stride a foot is on the ground, swing height (m), lean, arm swing, elbow, toe-off, spine.
// In between: linear. The jog (3–5.5 m/s) stays relaxed: upright, low knees, short arms; the lean, the knees and the arms grow from 6 m/s to the sprint.
const PACE = [
  // v    f    duty  H    lean armA elb  p1  spine
  [0,    1.5, .66, .07,  1,   8,  10, 20, 0],
  [1.4,  1.95, .62, .09,  2,  15,  14, 30, 1],
  [2.2,  2.35, .56, .11,  3,  19,  24, 34, 1],
  [3.2,  2.75, .33, .14,  3,  19,  72, 38, 2],
  [5.4,  3.2, .22, .2,  5,  25,  80, 44, 3],
  [7,    3.75, .235, .35, 10,  46,  88, 58, 5],
  [9,    4.3, .225, .46, 17,  62,  94, 68, 7],
  [11,   4.7, .21, .5,  21,  68,  98, 72, 8],
  [14,   5.2, .2,  .52, 22,  70, 100, 72, 8]];
const PW = new Float64Array(9);
function pace(v) {
  let i = 0; while (i < PACE.length - 2 && v > PACE[i + 1][0]) i++;
  const a = PACE[i], b = PACE[i + 1], u = clamp((v - a[0]) / (b[0] - a[0]), 0, 1);
  for (let k = 0; k < 9; k++) PW[k] = lerp(a[k], b[k], u);
  return PW;
}
const g_ = {};
function gaitParams(B, c, o) {
  const sp = o && o.speed != null ? o.speed : c.v, sc = B.h / 1.8;
  const v = c.turn ? 0 : Math.max(0, sp), w = c.turn ? sp : (o && o.w) || 0, p = pace(v), br = c.f ? 0 : (o && o.brake) || 0;
  const f = o && o.foot && c.touch ? o.f : (c.T ? 2 / c.T(v) : c.f || p[1]) / Math.sqrt(sc), wk = g_.wk = 1 - smooth((v - 1.8) / .8);   // wk: 1 walking (one foot always down), 0 running
  g_.v = v; g_.w = w; g_.f = f; g_.T = 2 / f; g_.br = br;
  g_.duty = c.duty || p[2];
  const dir = (o && o.dir != null ? o.dir : c.dir || 0) * RAD; g_.vx = v * Math.cos(dir); g_.vy = v * Math.sin(dir);
  g_.H = (c.H || p[3]) * sc;
  g_.crouch = (c.crouch || .995 - .008 * Math.min(v, 9)) - .06 * br;
  g_.bob = (c.bob != null ? c.bob : lerp(-.026, .014, wk)) * sc;   // walking: highest at mid-stance; running: lowest (about 5 cm up and down)
  g_.lean = (c.lean != null ? c.lean : p[4]) + (br ? -16 * br : clamp(((o && o.acc) || 0) * 1.6, -4, 12));   // braking (0–1): the trunk back, the feet ahead of him
  g_.width = (c.width || clamp(.095 - .006 * v, .055, .09)) * sc;
  g_.stagger = (c.stagger || 0) * sc;
  g_.p0 = c.p0 != null ? c.p0 : clamp(3.2 * (v - 4), 0, 18) * (1 - br);   // jogging he lands flat, running he stays on the front of the foot, sprinting the heel never comes down
  g_.p1 = c.p1 != null ? c.p1 : p[7];
  g_.armA = (c.armA != null ? c.armA : p[5]) * (1 - .5 * br);
  g_.elbow = c.elbow != null ? c.elbow : p[6];
  g_.spine = c.spine != null ? c.spine : p[8] + 3 * br;
  g_.twist = (c.twist != null ? c.twist : 1) * (3 + .9 * Math.min(v, 9));
  g_.ahead = 0; g_.on = 1; if (c.still) { const a = g_.on = smooth(v / .35); g_.H *= a; g_.p1 *= a; g_.ahead = .12 * (1 - a) * sc; }   // standing: both feet stay down, under him
  g_.k = c.touch && !(o && o.foot) ? (v > 6.5 ? 2 : 1) : 1;   // dribble: one touch every gait cycle (2 steps), every 2 cycles at a sprint
  return g_;
}
const A0 = [0, 0, 0], A1 = [0, 0, 0];
function anchor(g, dt, hx, hy, o) {   // body-frame spot, relative time dt, of the point (hx, hy) carried by the body at that time
  const a = g.w * dt, c = Math.cos(a), s = Math.sin(a);
  let mx, my;
  if (Math.abs(g.w) < 1e-9) { mx = g.vx * dt; my = g.vy * dt; } else { mx = (s * g.vx + (c - 1) * g.vy) / g.w; my = ((1 - c) * g.vx + s * g.vy) / g.w; }
  o[0] = mx + c * hx - s * hy; o[1] = my + s * hx + c * hy; o[2] = a * DEG;
}
const armWave = (p, duty) => p < duty ? -Math.cos(Math.PI * p / duty) : Math.cos(Math.PI * (p - duty) / (1 - duty));   // −1 when that side's foot lands, +1 when it lifts
const TGT = new Float64Array(12);
const TOUCH = duty => duty + .725 * (1 - duty);   // the share of a foot's cycle at which it meets the ball
// keep both legs inside reach of the targets in TGT: the pelvis comes down when a foot is far ahead or behind (a swinging leg counts less)
function reachZ(B, q, close) {   // close (the clips for close-ups): the legs may straighten almost fully (a knee of 16°), and the pelvis comes down well before the foot lands, not in one frame
  zyx(Rr, q[5] * RAD, q[3] * RAD, -q[4] * RAD);
  const Lm = (B.thigh + B.shin) * (close ? .988 : .972);   // stance legs stay out of the soft-IK zone (knee ≥ about 20°), so a planted foot is exact
  for (let i = 0; i < 2; i++) {
    const s = i ? -1 : 1, o6 = i * 6, e = B.footB + TGT[o6 + 4] * RAD, ce = Math.cos(e) * B.footL, yw = TGT[o6 + 3] * RAD;
    const ax = TGT[o6] - ce * Math.cos(yw), ay = TGT[o6 + 1] - ce * Math.sin(yw), az = TGT[o6 + 2] + Math.sin(e) * B.footL;
    const hx = q[0] + Rr[1] * s * B.hipHalf, hy = q[1] + Rr[4] * s * B.hipHalf, hz0 = Rr[7] * s * B.hipHalf;
    const hd = Math.hypot(ax - hx, ay - hy), relax = TGT[o6 + 5] === 1 ? 0 : (close ? .1 : .5) * Math.sin(Math.PI * TGT[o6 + 5]);
    const zmax = az - hz0 + Math.sqrt(Math.max(0, Lm * Lm - hd * hd)) + relax;
    if (q[2] > zmax) q[2] = zmax;
  }
}
function gaitSample(B, c, t, o, q) {
  if (c.limp) return limpSample(B, c, t, o, q);
  const g = gaitParams(B, c, o), T = g.T, duty = g.duty;
  const live = c.touch && o && o.foot;   // the engine says which foot touches next (Anim.update sets the phase to it)
  const ph = ((t / T) % 1 + 1) % 1, cycR = Math.floor(t / T + .5);   // the right foot's own cycle count (its swing never straddles two)
  q.fill(0);
  const psL = ph, psR = (ph + .5) % 1;
  // whole body
  const sway = c.turn ? 0 : 1;
  q[1] = .022 * lerp(.4, 1, g.wk) * Math.cos(TAU * (psL - duty / 2)) * sway * B.h / 1.8;
  q[3] = g.lean;
  const lat = g.v * g.w + ((o && o.lat) || 0);
  q[4] = -lerp(2, 3.5, g.wk) * Math.cos(TAU * (psL - duty / 2)) + Math.atan2(lat, 9.81) * DEG * .8 + (c.roll || 0);
  q[5] = g.twist * armWave(psL, duty);
  const amp = c.arms === 'save' ? (o && o.amp != null ? o.amp : 1) : 0;
  if (amp) { q[4] += 22 * amp * (o && o.tip != null ? o.tip : 1); q[3] += 28 * amp * ((o && o.nod) || 0); }
  q[2] = B.hipH * g.crouch + g.bob * Math.cos(TAU * 2 * (ph - duty / 2));
  // feet
  // where the stance is centred: walking a little ahead (heel strike well ahead, toe-off under the hip; the ankle, not the toes, under him in the middle),
  // jogging under him, running behind the pelvis (he lands just ahead of it and pushes off well behind)
  const cx = lerp(-.1 * smooth((g.v - 5) / 3), .05, g.wk) * duty * T + .07 * g.wk / Math.max(g.v, .5) + (g.br ? .16 * g.br / Math.max(g.v, 1.5) : 0);
  for (let i = 0; i < 2; i++) {
    const s = i ? -1 : 1, ps = i ? psR : psL, hx = cx * g.vx + s * g.stagger + g.ahead, hy = s * g.width + cx * g.vy, o6 = i * 6;
    let x, y, z, yaw, pitch, contact = ps < duty, sw = 0;
    if (contact) {
      anchor(g, (duty / 2 - ps) * T, hx, hy, A0);
      x = A0[0]; y = A0[1]; z = 0; yaw = A0[2] + s * 7;
      pitch = lerp(g.p0, g.p1, smooth((ps / duty - .3) / .7));
    } else {
      sw = (ps - duty) / (1 - duty);
      anchor(g, (duty / 2 - ps) * T, hx, hy, A0); anchor(g, (1 + duty / 2 - ps) * T, hx, hy, A1);
      const e = smooth(sw);
      x = lerp(A0[0], A1[0], e); y = lerp(A0[1], A1[1], e); yaw = lerp(A0[2], A1[2], e) + s * 7;
      z = g.H * Math.sin(Math.PI * Math.pow(sw, g.v > 2.5 ? .7 : 1));
      pitch = lerp(g.p1, g.p0, e) + (c.pb != null ? c.pb : g.v > 2.5 ? 22 : -12) * g.on * Math.sin(Math.PI * sw);   // running the foot hangs toe-down, walking the toe lifts
      if (live ? sw < .725 ? s === o.foot : s === (o.two ? o.foot : -o.foot) : c.touch && s < 0 && ((cycR % g.k) + g.k) % g.k === 0) {   // the touch: the right foot reaches for the ball, inside of the foot
        const bm = Math.sin(Math.PI * clamp((sw - .45) / .55, 0, 1));
        x += .12 * B.h / 1.8 * bm; y -= s * .03 * bm; z = lerp(z, .06, bm); yaw += s * 28 * bm; pitch = lerp(pitch, 4, bm);
      }
    }
    TGT[o6] = x; TGT[o6 + 1] = y; TGT[o6 + 2] = z; TGT[o6 + 3] = yaw; TGT[o6 + 4] = pitch; TGT[o6 + 5] = contact ? 1 : sw;
  }
  reachZ(B, q, c.still);
  for (let i = 0; i < 2; i++) { const o6 = i * 6; foot(B, q, i ? -1 : 1, TGT[o6], TGT[o6 + 1], TGT[o6 + 2], TGT[o6 + 3], TGT[o6 + 4], TGT[o6 + 5] === 1); }
  // trunk, head, arms
  q[6] = g.spine + 8 * amp; q[7] = (c.spLat || 0) + 18 * amp * (o && o.tip != null ? o.tip : 1);
  q[8] = -2.3 * q[5];
  const nk = c.neck || [0, 0, 0];
  q[9] = clamp(nk[0] - .6 * (q[3] + q[6]), -55, 45); q[10] = nk[1] - .5 * (q[4] + q[7]); q[11] = nk[2] - (q[5] + q[8]);
  for (let i = 0; i < 2; i++) {
    const s = i ? -1 : 1, b = i ? 16 : 12, wv = armWave(i ? psR : psL, duty);
    if (c.arms === 'out') { q[b] = 15 + 8 * wv; q[b + 1] = 35; q[b + 2] = 0; q[b + 3] = 45; }
    else if (amp) { q[b] = lerp(g.armA * wv, s > 0 ? 38 : -8, amp); q[b + 1] = lerp(12, s > 0 ? 34 : 88, amp); q[b + 2] = 0; q[b + 3] = lerp(g.elbow, s > 0 ? 52 : 34, amp); }
    else if (c.arms === 'up') { q[b] = 150 + 15 * wv; q[b + 1] = 35; q[b + 2] = 10; q[b + 3] = 20 + 10 * wv; }
    else if (c.arms === 'bar' && s > 0) { q[b] = 15; q[b + 1] = 28; q[b + 2] = -10; q[b + 3] = 80; }
    else {   // the upper arm swings about a point a little behind the trunk while jogging (the hands stay low), about the trunk at a sprint
      const run = 1 - g.wk, hi = smooth((g.v - 5) / 4);
      q[b] = lerp(2, lerp(-9, 4, hi), run) + g.armA * wv; q[b + 1] = 7 + .8 * Math.min(g.v, 9) + 26 * g.br; q[b + 2] = -14 * run; q[b + 3] = g.elbow + lerp(7, lerp(6, 16, hi), run) * wv - 25 * g.br * run;
    }
  }
  if (c.on) handsOn[c.on](B, q, o);
  return q;
}

// ---------- hurt men and the men who carry them (seen in close-up) ----------
const POLE = .82, STAND = .16, MATE = .46;   // metres: the stretcher's poles carried and on the grass; from the middle of the hurt man to the middle of his helper
const poleZ = up => lerp(STAND, POLE, smooth(up));   // up 0–1: how far it has been lifted
const other = (B, o) => (o && o.mh || B.hcm) / 180;   // the other man's size (o.mh: his height in cm)
// a hand to a point with the elbow on the side of (flex f, abd a), eased in by the share w: the angles are blended, so nothing jumps at w = 0
function handTo(B, q, s, x, y, z, f, a, w, ground) {
  const b = s > 0 ? 12 : 16, k = [q[b], q[b + 1], q[b + 2], q[b + 3]];
  if (!(w > 0)) return; q[b] = f; q[b + 1] = a; q[b + 2] = 0; q[b + 3] = 20; armIK(B, q, s, x, y, z, 1, ground);
  for (let i = 0; i < 4; i++) q[b + i] = clamp(lerp(k[i], q[b + i], w), LO[b + i], HI[b + i]);
}
const handsOn = {
  bear(B, q) {   // the near hand on the pole; the far arm a little out, for balance
    q[16] *= .6; q[17] = 20; q[19] = 24; handTo(B, q, 1, .02, .3, POLE, 0, 14, 1);
  },
  helper(B, q, o) {   // his left arm round the other's waist, his right hand on the wrist that hangs over his shoulder
    const S = B.h / 1.8, k = other(B, o);
    handTo(B, q, 1, .04, MATE + .17 * k, 1.03 * k, -20, 40, 1);
    handTo(B, q, -1, .19 * S, -.18 * S, 1.3 * S, 30, 25, 1);
  },
};
// a closed curve through rows of [phase, values…], smooth in speed too (Hermite, slopes from the neighbours)
function loop(K, ph, out) {
  const n = K.length; let i = n - 1; while (i > 0 && ph < K[i][0]) i--;
  const at = j => K[(j + n) % n], tm = j => at(j)[0] + Math.floor(j / n), a = at(i), b = at(i + 1), h = tm(i + 1) - tm(i), u = (ph - a[0]) / h, u2 = u * u, u3 = u2 * u;
  for (let k = 1; k < a.length; k++) {
    const ma = (b[k] - at(i - 1)[k]) / (tm(i + 1) - tm(i - 1)), mb = (at(i + 2)[k] - a[k]) / (tm(i + 2) - tm(i));
    out[k] = (2 * u3 - 3 * u2 + 1) * a[k] + (u3 - 2 * u2 + u) * h * ma + (3 * u2 - 2 * u3) * b[k] + (u3 - u2) * h * mb;
  }
  return out;
}
// the trunk through one stride; phase 0 = the good (left) foot lands. The body drops on to the good leg, rises while the bad one passes, hurries over the bad one
//  phase  z(share) y(m)  pitch roll yaw  spFlex spLat spTwist nkFlex  good arm: flex abd elbow
const LIMP = [
  [0,     .925,  .01,   9,  1, -5,  17,  3,  8,  12,  -10, 26, 42],
  [.14,   .918,  .05,  13,  8, -2,  22, 10,  4,  15,    4, 36, 50],
  [.38,   .96,   .055,  8,  7,  2,  17,  6, -2,  11,   14, 28, 44],
  [.62,   .972,  .02,   6, -1,  4,  13, -3, -6,   8,   22, 20, 38],
  [.82,   .992, -.02,   6, -5,  0,  12, -7,  0,   8,    6, 28, 36]];
const LIMP0 = [0, .955, .05, 5, 4, 0, 14, 4, 0, 14, 2, 16, 24];   // standing on the good leg, the bad one resting on its toes
//  the hop: 0 = the good foot lands, HOPD = it leaves the grass
const HOPD = .62, HOP = [
  [0,     .93, .03,  8, 1, 0,  8, 2, 0,  8,   20, 30, 60],
  [.24,   .885, .03, 12, 1, 0, 14, 2, 0, 12,   -5, 24, 50],
  [.5,    .95, .03, 10, 1, 0, 10, 2, 0,  8,   15, 30, 60],
  [.8,   1.0, .03,  6, 1, 0,  6, 2, 0,  4,   45, 36, 75]];
const HOP0 = [0, .95, .03, 5, 1, 0, 8, 2, 0, 14, 5, 18, 30];
const LQ = new Float64Array(13), LK = new Float64Array(NP * 3);
function limpSample(B, c, t, o, q) {
  const g = gaitParams(B, c, o), T = g.T, ph = ((t / T) % 1 + 1) % 1, S = B.h / 1.8, go = smooth(g.v / .35), hop = c.limp === 2, W = hop ? HOP0 : LIMP0;
  loop(hop ? HOP : LIMP, ph, LQ);
  for (let k = 1; k < 13; k++) LQ[k] = lerp(W[k], LQ[k], go);
  q.fill(0); q[1] = LQ[2] * S; q[2] = LQ[1] * B.hipH; for (let k = 0; k < 6; k++) q[3 + k] = LQ[3 + k];
  q[9] = LQ[9]; q[10] = -.5 * (q[4] + q[7]); q[11] = -(q[5] + q[8]);
  q[12] = LQ[10]; q[13] = LQ[11]; q[14] = -5; q[15] = LQ[12];
  // a foot: lands at phase a, x = where it lands (metres ahead of him), stays for d of the stride, lies w to his side, h = how high it swings, p0 → p1 its heel while it is down
  const put = (s, a, d, x, w, h, p0, p1, yaw) => {
    const o6 = s > 0 ? 0 : 6, ps = (ph - a + 1) % 1, dn = ps < d, sw = dn ? 1 : (ps - d) / (1 - d), e = smooth(sw), at = u => { anchor(g, -u * T, x, s * w * S, A0); return A0; };
    if (dn) { at(ps); TGT[o6] = A0[0]; TGT[o6 + 1] = A0[1]; TGT[o6 + 2] = 0; } else {
      at(ps); const x0 = A0[0], y0 = A0[1]; at(ps - 1); TGT[o6] = lerp(x0, A0[0], e); TGT[o6 + 1] = lerp(y0, A0[1], e); TGT[o6 + 2] = h * go * S * Math.sin(Math.PI * sw); }
    TGT[o6 + 3] = s * yaw; TGT[o6 + 4] = dn ? lerp(p0, lerp(p0, p1, go), smooth((ps / d - .45) / .55)) : lerp(lerp(p0, p1, go), p0, e); TGT[o6 + 5] = dn ? 1 : sw;
  };
  if (hop) {
    put(1, 0, HOPD, .1 * S + .24 * g.v, .04, .05, 0, 34, 6); TGT[11] = .5; TGT[6] = 0; TGT[7] = -.1; TGT[8] = .3; TGT[9] = TGT[10] = 0;
    reachZ(B, q, true); foot(B, q, 1, TGT[0], TGT[1], TGT[2], TGT[3], TGT[4], TGT[5] === 1);
    const sw = Math.cos(TAU * (ph - .1)) * go; q[26] = 25 - 7 * sw; q[27] = 4; q[28] = 0; q[29] = 82 + 6 * sw; q[30] = -22; setLast(-1, 0, 0, 0, 0, 0, false);   // the bad leg hangs bent behind him
    const k = other(B, o); handTo(B, q, -1, .06, -MATE - .2 * k, 1.42 * k, -20, 120, 1); return q;
  }
  put(1, 0, .68, .1 * S + .4 * Math.min(g.v, .95), .075, .07, 0, 50, 7);
  put(-1, .62, .42, .14 * S + .1 * g.v, .135, .025, 7, 20, 14);
  reachZ(B, q, true);
  for (let i = 0; i < 2; i++) { const o6 = i * 6; foot(B, q, i ? -1 : 1, TGT[o6], TGT[o6 + 1], TGT[o6 + 2], TGT[o6 + 3], TGT[o6 + 4], TGT[o6 + 5] === 1); }
  // the hand of the bad side on the front of its thigh
  fk(B, q, LK);
  const H = 45, K = 48, u = .47, r = B.dr.thigh[0] * .95, dx = LK[K] - LK[H], dz = LK[K + 2] - LK[H + 2], l = Math.hypot(dx, dz) || 1;
  handTo(B, q, -1, LK[H] + dx * u - dz / l * r, lerp(LK[H + 1], LK[K + 1], u) - .02, LK[H + 2] + dz * u + dx / l * r, -30, 40, 1);
  return q;
}

// ---------- standing cycles: idle on the toes, keeper ready, protest ----------
const STANDS = {
  // waiting: the weight goes slowly from one leg to the other (the free knee gives), he breathes, he looks about; the arms hang
  idle: { period: 4.8, crouch: .974, width: .105, stagger: .06, ahead: .1, heel: 0, bounce: .004, nb: 2, lean: 1, spine: 2, shift: .045,
    arms: (ph, s) => [-5 + 3 * Math.sin(TAU * ph + s), 11 + 1.5 * Math.sin(TAU * 2 * ph), -8, 34 + 4 * Math.sin(TAU * ph + s)], scan: 32 },
  'gk-ready': { period: 1.818, crouch: .8, width: .25, heel: 12, bounce: .008, nb: 4, lean: 14, spine: 18, neck: -28,
    arms: () => [45, 32, -10, 85] },
  protest: { period: 1.6, crouch: 1, width: .13, stagger: .08, heel: 0, bounce: 0, nb: 1, lean: 0, spine: -8, neck: -10, lat: 10,
    arms: (ph, s) => [28, 70 + 10 * Math.sin(TAU * 2 * ph), 60, 20] },
};
function standSample(B, c, t, o, q) {
  const ph = ((t / c.period) % 1 + 1) % 1, sc = B.h / 1.8;
  q.fill(0);
  const sw = Math.sin(TAU * ph), sf = c.shift ? 1.35 * sw - .35 * sw * sw * sw : sw, br = (o && o.brake) || 0;   // the weight stays on a leg for a while; br 1 → 0: just stopped, he settles
  q[1] = (c.shift || .02) * sc * sf;
  q[2] = B.hipH * (c.crouch - (c.shift ? .012 * sf * sf + .07 * br : 0)) + c.bounce * sc * Math.sin(TAU * c.nb * ph);
  q[3] = c.lean - 9 * br; q[6] = c.spine + 3 * br; if (c.shift) { q[4] = -2.5 * sf; q[7] = 3.5 * sf; q[5] = 5 * sf; q[8] = -11 * sf; }   // the hips turn with the leg that carries him, the shoulders the other way
  q[9] = (c.neck || 0) - .3 * (c.lean + c.spine); q[10] = c.lat || 0;
  q[11] = (c.scan || 0) * Math.sin(TAU * ph) * Math.abs(Math.sin(TAU * ph));   // a head check to each side
  for (let i = 0; i < 2; i++) {
    const s = i ? -1 : 1, a = c.arms(ph, s), b = i ? 16 : 12;
    q[b] = a[0]; q[b + 1] = a[1] + 26 * br; q[b + 2] = a[2]; q[b + 3] = a[3] + 22 * br;
    const free = c.shift ? smooth(-s * sf) : 0;   // the unloaded foot rests on its front part
    foot(B, q, s, s * ((c.stagger || 0) + .15 * br) * sc + (c.ahead || .02) + .05 * br, s * (c.width + .04 * br) * sc, 0, s * 9, c.heel + 13 * free, br < .02);
  }
  return q;
}

// ---------- actions: key poses, authored for a 1.80 m man kicking with the right foot / diving to his left ----------
// key: t (s); r = root [x, y, z as a share of hip height, pitch, roll, yaw]; sp, nk = [flex, lat, twist];
// aL, aR = [shoulder flex, abd, rot, elbow]; a leg is either fL/fR = foot target [x, y, z, yaw, pitch] (IK) or lL/lR = angles
// [hip flex, abd, rot, knee, ankle, ankle rot]. A missing field keeps the previous key's value. ball(t, hands) = where the ball is.
const toward = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
// the ball of a kick: at the foot until contact (.38), then away with a bend (+ to his left) and a rise
const kickBall = (bend, rise) => t => { const u = t - .38; return t < .38 ? [.4, -.11, .11] : [.4 + 25 * u, -.11 + .5 * u + bend * 3 * u * u, .11 + 4 * rise * u]; };
const LS = new Float64Array(N), UP_X = .32, SPRAY = [1.2, 3.2], STEADY = [.69, .09, .24], CAN = [.56, -.14, .44];   // UP_X: getup ends this far ahead of where he sat; SPRAY: the clip's seconds with the spray on; the doctor's hands, in his own frame
const RUNARMS = { aL: [-35, 14, -10, 85], aR: [40, 14, -10, 85] };
const ACTIONS = {
  pass: { dur: .8, ball: t => t < .36 ? [.2, -.17, .11] : [.2 + 6 * (t - .36), -.17 + .3 * (t - .36), .11], keys: [
    { t: 0, r: [-.15, .02, .93, 5, -3, -10], sp: [10, 0, 10], nk: [15, 0, 0], aL: [20, 35, 0, 30], aR: [-20, 20, 0, 30], fL: [.22, .11, 0, 0, 0], fR: [-.35, -.16, .18, -35, 25] },
    { t: .18, r: [-.08, .03, .92, 8, -4, -5], fR: [-.42, -.18, .22, -55, 10], aL: [35, 50, 0, 30], aR: [-35, 25, 0, 30] },
    { t: .36, r: [.02, .04, .92, 8, -3, 5], sp: [12, 0, -5], fR: [.12, -.27, .04, -65, 0], aL: [30, 55, 0, 25], aR: [-10, 25, 0, 30] },
    { t: .55, r: [.1, .03, .93, 5, -2, 10], sp: [8, 0, -10], fR: [.48, -.2, .18, -40, -5], aL: [20, 45, 0, 25], aR: [10, 25, 0, 30] },
    { t: .8, r: [.15, 0, .96, 3, 0, 0], sp: [3, 0, 0], nk: [5, 0, 0], fR: [.32, -.12, 0, -8, 0], aL: [5, 12, 0, 15], aR: [5, 12, 0, 15] }] },
  // the kicks by kind (docs/shots.md §1, §6.5): contact at .38 for every one; the backswing peak at .30 (the plant foot lands), so the game's .08–.14 s wind-up shows backswing → contact
  // shot = the instep drive / power shot: laces, ankle locked, knee over the ball, the left arm wide, follow-through to waist height, landing on the kicking foot ~.9 m on
  shot: { dur: 1, ball: kickBall(1, .5), keys: [
    { t: 0, r: [-.3, .05, .92, 12, -4, -12], sp: [12, -4, 12], nk: [25, 0, 0], aL: [20, 30, 0, 40], aR: [-25, 20, 0, 55], fL: [.05, .14, .12, 0, 15], fR: [-.3, -.12, .06, -10, 40] },
    { t: .3, r: [.05, .07, .9, 14, -8, -18], sp: [10, -8, 20], nk: [28, 0, 0], aL: [40, 80, 0, 25], aR: [-30, 30, 0, 40], fL: [.36, .14, 0, 0, 0], lR: [-30, 0, 0, 115, -45, -5] },
    { t: .38, r: [.18, .06, .91, 12, -6, 0], sp: [12, -5, 0], nk: [28, 0, 0], aL: [40, 85, 0, 25], aR: [-30, 30, 0, 40], fR: [.3, -.11, .04, -5, 48] },
    { t: .52, r: [.42, .04, 1, 10, -3, 10], sp: [15, 0, -10], nk: [15, 0, 0], aL: [25, 70, 0, 20], aR: [10, 30, 0, 40], fR: [.9, -.07, .72, 0, 10], fL: [.36, .14, .02, 0, 35] },
    { t: .68, r: [.75, .02, .93, 8, 0, 5], sp: [8, 0, 0], fR: [.95, -.09, 0, -5, 0], fL: [.6, .14, .14, 0, 30], aL: [15, 40, 0, 25], aR: [15, 25, 0, 30] },
    { t: .85, r: [.95, 0, .94, 5, 0, 0], fL: [1.2, .13, 0, 0, 0] },
    { t: 1, r: [1, 0, .96, 3, 0, 0], sp: [4, 0, 0], nk: [5, 0, 0], aL: [5, 14, 0, 20], aR: [5, 14, 0, 20], fR: [.95, -.11, 0, -5, 0], fL: [1.15, .12, 0, 0, 0] }] },
  // curl = the inside-foot placed shot / curler (and the free kick over the wall): a wider approach, the plant foot further and open, the foot turned out, the leg sweeping across
  curl: { dur: .95, ball: kickBall(-1, .45), keys: [
    { t: 0, r: [-.3, .1, .92, 8, 4, -25], sp: [8, 4, 15], nk: [22, 0, 0], aL: [20, 40, 0, 40], aR: [-20, 25, 0, 50], fL: [.02, .2, .12, 10, 15], fR: [-.3, -.05, .06, -25, 40] },
    { t: .3, r: [.03, .12, .9, 6, 7, -22], sp: [6, 6, 18], nk: [25, 0, 0], aL: [30, 85, 0, 25], aR: [-30, 30, 0, 40], fL: [.33, .2, 0, 15, 0], lR: [-20, 15, 25, 100, -15, 20] },
    { t: .38, r: [.12, .11, .91, 5, 7, 5], sp: [8, 5, 0], nk: [28, 0, 0], aL: [30, 88, 0, 25], aR: [-25, 35, 0, 40], fR: [.33, -.21, .05, -55, 5] },
    { t: .52, r: [.28, .1, .95, 5, 4, 35], sp: [10, 3, -15], nk: [15, 0, 0], aL: [20, 75, 0, 25], aR: [15, 30, 0, 40], fR: [.62, .1, .42, 30, 10], fL: [.33, .2, .01, 15, 30] },
    { t: .62, r: [.45, .07, .93, 5, 2, 25], fR: [.7, .04, 0, 15, 0], fL: [.5, .22, .1, 10, 25], aL: [15, 45, 0, 25], aR: [10, 25, 0, 30] },
    { t: .8, r: [.6, .04, .94, 4, 0, 10], fL: [.85, .15, 0, 5, 0] },
    { t: .95, r: [.65, 0, .96, 3, 0, 0], sp: [4, 0, 0], nk: [5, 0, 0], aL: [5, 14, 0, 20], aR: [5, 14, 0, 20], fR: [.7, -.1, 0, 0, 0], fL: [.8, .12, 0, 0, 0] }] },
  // trivela = the outside of the boot: a straight approach, the plant foot further and level, the foot turned in, the follow-through out to the right and high, the left arm up as a counterweight
  trivela: { dur: 1, ball: kickBall(1, .3), keys: [
    { t: 0, r: [-.3, .06, .92, 10, 5, -5], sp: [10, 4, 8], nk: [24, 0, 0], aL: [25, 35, 0, 40], aR: [-25, 20, 0, 50], fL: [.05, .2, .12, 0, 15], fR: [-.3, -.1, .06, -5, 40] },
    { t: .3, r: [.05, .12, .9, 12, 10, -8], sp: [10, 8, 10], nk: [28, 0, 0], aL: [60, 60, 0, 30], aR: [-30, 30, 0, 40], fL: [.4, .27, 0, 0, 0], lR: [-25, -5, -15, 110, -40, -25] },
    { t: .38, r: [.18, .12, .91, 12, 10, -5], sp: [12, 8, 0], nk: [28, 0, 0], aL: [70, 60, 0, 30], aR: [-25, 35, 0, 40], fR: [.3, -.02, .05, 25, 45] },
    { t: .5, r: [.38, .1, .97, 10, 8, -15], sp: [14, 6, 10], nk: [15, 0, 0], aL: [60, 55, 0, 30], aR: [10, 40, 0, 40], fR: [.75, -.38, .65, -20, 10], fL: [.4, .27, .02, 0, 30] },
    { t: .71, r: [.7, 0, .93, 6, 2, -5], fR: [.85, -.28, 0, -10, 0], fL: [.62, .18, .12, 0, 25], aL: [20, 40, 0, 25], aR: [10, 25, 0, 30] },
    { t: .86, r: [.85, -.02, .94, 4, 0, 0], fL: [1.05, .05, 0, 0, 0] },
    { t: 1, r: [.9, -.05, .96, 3, 0, 0], sp: [4, 0, 0], nk: [5, 0, 0], aL: [5, 14, 0, 20], aR: [5, 14, 0, 20], fR: [.85, -.2, 0, -5, 0], fL: [1, .02, 0, 0, 0] }] },
  // knuckle = the knuckleball: straight, upright over the ball, the bony instep through the dead centre, almost no follow-through: the foot stamps down ~.4 m on
  knuckle: { dur: .85, ball: kickBall(0, .55), keys: [
    { t: 0, r: [-.25, .04, .93, 8, -3, -5], sp: [14, -3, 6], nk: [25, 0, 0], aL: [20, 30, 0, 40], aR: [-20, 20, 0, 50], fL: [.1, .13, .1, 0, 15], fR: [-.28, -.11, .06, -3, 40] },
    { t: .3, r: [.08, .06, .91, 9, -5, -10], sp: [15, -4, 12], nk: [28, 0, 0], aL: [30, 55, 0, 30], aR: [-25, 25, 0, 40], fL: [.4, .13, 0, 0, 0], lR: [-28, 0, 0, 110, -48, 0] },
    { t: .38, r: [.2, .05, .92, 8, -4, 0], sp: [15, -3, 0], nk: [28, 0, 0], aL: [30, 60, 0, 30], aR: [-25, 25, 0, 40], fR: [.3, -.11, .04, 0, 50] },
    { t: .46, r: [.27, .04, .93, 8, -2, 2], sp: [15, -2, -3], fR: [.55, -.11, .26, 0, 30], fL: [.4, .13, 0, 0, 10] },
    { t: .56, r: [.4, .02, .92, 7, 0, 0], fR: [.72, -.1, 0, 0, 0], aL: [15, 35, 0, 30], aR: [5, 20, 0, 30] },
    { t: .85, r: [.5, 0, .96, 3, 0, 0], sp: [4, 0, 0], nk: [5, 0, 0], aL: [5, 14, 0, 20], aR: [5, 14, 0, 20], fL: [.6, .12, 0, 0, 0] }] },
  // chip = a short backswing and a stab under the ball, toes up and stiff, leaning back; the leg stops at hip height 30°
  chip: { dur: .85, ball: t => { const u = t - .38; return t < .38 ? [.4, -.11, .11] : [.4 + 9 * u, -.11 + .2 * u, .11 + 13 * u - 4.9 * u * u]; }, keys: [
    { t: 0, r: [-.25, .05, .93, 6, -4, -10], sp: [8, -4, 10], nk: [22, 0, 0], aL: [20, 35, 0, 40], aR: [-20, 25, 0, 50], fL: [.08, .14, .1, 0, 15], fR: [-.25, -.11, .06, -8, 35] },
    { t: .3, r: [.03, .06, .9, -2, -6, -12], sp: [0, -5, 12], nk: [25, 0, 0], aL: [30, 55, 0, 30], aR: [-15, 50, 0, 40], fL: [.36, .15, 0, 0, 0], lR: [-15, 0, 0, 85, 5, -5] },
    { t: .38, r: [.12, .06, .91, -10, -5, 0], sp: [-8, -4, 0], nk: [25, 0, 0], aL: [30, 55, 0, 30], aR: [10, 50, 0, 40], fR: [.32, -.11, .02, -5, -15] },
    { t: .5, r: [.2, .04, .93, -8, -3, 3], sp: [-6, -2, -3], fR: [.55, -.1, .3, -3, -5], fL: [.36, .15, 0, 0, 15] },
    { t: .62, r: [.32, .02, .93, 0, 0, 0], fR: [.6, -.1, 0, 0, 0], aL: [15, 35, 0, 30], aR: [10, 30, 0, 30] },
    { t: .85, r: [.4, 0, .96, 3, 0, 0], sp: [4, 0, 0], nk: [5, 0, 0], aL: [5, 14, 0, 20], aR: [5, 14, 0, 20], fL: [.5, .12, 0, 0, 0] }] },
  lofted: { dur: 1.1, ball: t => { const u = t - .4; return t < .4 ? [.35, -.11, .11] : [.35 + 14 * u, -.11 + .3 * u, .11 + 11 * u - 4.9 * u * u]; }, keys: [
    { t: 0, r: [-.28, .12, .94, 6, -7, -16], sp: [5, -5, 15], nk: [15, 0, 0], aL: [35, 55, 0, 35], aR: [-35, 28, 0, 55], fL: [.18, .22, 0, 5, 0], fR: [-.4, -.1, .3, -10, 50] },
    { t: .22, r: [-.2, .24, .9, -2, -15, -15], sp: [0, -10, 20], fR: [-.45, -.02, .5, -15, 60], aL: [45, 95, 0, 22], aR: [-45, 45, 0, 40] },
    { t: .4, r: [-.1, .28, .87, -10, -23, 4], sp: [-10, -12, -6], nk: [18, 0, 0], fR: [.3, -.12, .01, -20, 25], aL: [30, 100, 0, 10], aR: [-40, 70, 0, 15] },
    { t: .6, r: [.0, .22, .93, -12, -15, 16], sp: [-14, -4, -14], nk: [2, 0, 0], fR: [.72, 0, 1.0, -10, 0], aL: [15, 88, 0, 15], aR: [5, 60, 0, 30], fL: [.18, .22, 0, 5, 12] },
    { t: .85, r: [.28, .1, .92, 5, -5, 8], sp: [2, 0, 0], fR: [.6, -.06, 0, -5, 0], aL: [10, 45, 0, 30], aR: [-15, 35, 0, 45], fL: [.2, .2, .06, 0, 40] },
    { t: 1.1, r: [.5, .02, .95, 6, 0, 2], sp: [4, 0, 0], aL: [-10, 16, 0, 40], aR: [15, 16, 0, 40], fL: [.86, .1, 0, 0, 0], fR: [.6, -.06, 0, -5, 25] }] },
  // the cross (docs/moves.md A, the crossing video): the plant foot beside and a little behind the ball, the whole body falling back and away over it, the foot goes under the ball and finishes high
  cross: { dur: 1.1, ball: t => { const u = t - .4; return t < .4 ? [.35, -.11, .11] : [.35 + 13 * u, -.11 + .3 * u, .11 + 9 * u - 4.9 * u * u]; }, keys: [
    { t: 0, r: [-.2, .05, .94, 5, -5, -10], sp: [5, -5, 15], nk: [15, 0, 0], aL: [30, 45, 0, 40], aR: [-30, 25, 0, 60], fL: [.12, .2, 0, 8, 0], fR: [-.35, -.1, .3, -10, 50] },
    { t: .2, r: [-.18, .12, .89, -2, -14, -22], sp: [-4, -8, 24], nk: [14, 0, 0], fL: [.12, .2, 0, 8, 0], fR: [-.5, -.16, .6, -20, 65], aL: [50, 88, 0, 20], aR: [-45, 40, 0, 40] },
    { t: .4, r: [-.12, .17, .88, -14, -20, 2], sp: [-12, -8, -2], nk: [22, 0, 0], fR: [.3, -.1, .02, -32, 20], aL: [35, 95, 0, 15], aR: [-25, 50, 0, 35] },
    { t: .62, r: [.0, .14, .92, -16, -14, 16], sp: [-12, -2, -12], nk: [14, 0, 0], fR: [.66, .04, 1.0, -8, 0], aL: [15, 85, 0, 20], aR: [25, 50, 0, 35] },
    { t: .86, r: [.2, .08, .92, 2, -4, 8], sp: [2, 0, 0], nk: [4, 0, 0], fR: [.55, -.06, 0, -5, 0], aL: [10, 45, 0, 25], aR: [10, 35, 0, 30] },
    { t: 1.1, r: [.3, .02, .96, 3, 0, 0], aL: [5, 14, 0, 20], aR: [5, 14, 0, 20], fL: [.2, .16, 0, 0, 20], fR: [.5, -.1, 0, -5, 0] }] },
  header: { dur: 1.1, ball: t => t < .62 ? [.42 + 5 * (.62 - t), 0, 2.02 + 1.5 * (.62 - t)] : [.42 + 9 * (t - .62), 0, 2.02 + 1.5 * (t - .62)], keys: [
    { t: 0, r: [0, 0, .95, 5, 0, 0], nk: [-20, 0, 0], aL: [-10, 20, 0, 40], aR: [-10, 20, 0, 40], fL: [.05, .12, 0, 7, 0], fR: [.05, -.12, 0, -7, 0] },
    { t: .2, r: [-.05, 0, .78, 20, 0, 0], sp: [15, 0, 0], nk: [-30, 0, 0], aL: [-45, 25, 0, 30], aR: [-45, 25, 0, 30] },
    { t: .35, r: [0, 0, .99, 5, 0, 0], sp: [0, 0, 0], nk: [-30, 0, 0], aL: [90, 30, 0, 40], aR: [90, 30, 0, 40], fL: [.05, .12, 0, 7, 45], fR: [.05, -.12, 0, -7, 45] },
    { t: .5, r: [.05, 0, 1.4, -5, 0, 0], sp: [-25, 0, 0], nk: [-30, 0, 0], aL: [70, 60, 0, 70], aR: [70, 60, 0, 70], fL: [-.05, .12, .45, 7, 40], fR: [-.12, -.12, .5, -7, 45] },
    { t: .62, r: [.08, 0, 1.42, 8, 0, 0], sp: [20, 0, 0], nk: [35, 0, 0], aL: [55, 60, 0, 60], aR: [55, 60, 0, 60] },
    { t: .82, r: [.1, 0, .8, 15, 0, 0], sp: [10, 0, 0], nk: [0, 0, 0], aL: [20, 40, 0, 40], aR: [20, 40, 0, 40], fL: [.1, .13, 0, 7, 0], fR: [.1, -.13, 0, -7, 0] },
    { t: 1.1, r: [.1, 0, .95, 3, 0, 0], sp: [3, 0, 0], aL: [5, 12, 0, 20], aR: [5, 12, 0, 20] }] },
  chest: { dur: 1, ball: t => t < .45 ? [.3 + 5 * (.45 - t), 0, 1.32 + 2 * (.45 - t)] : [.3 + .5 * (t - .45), 0, Math.max(.11, 1.32 - 4.9 * (t - .45) * (t - .45) - .3 * (t - .45))], keys: [
    { t: 0, r: [0, 0, .96, 3, 0, 0], aL: [10, 30, 0, 30], aR: [10, 30, 0, 30] },
    { t: .25, r: [0, 0, .93, -5, 0, 0], sp: [-20, 0, 0], nk: [25, 0, 0], aL: [20, 65, 0, 40], aR: [20, 65, 0, 40], fL: [0, .11, 0, 7, 15], fR: [0, -.11, 0, -7, 15] },
    { t: .45, r: [-.05, 0, .92, -8, 0, 0], sp: [-28, 0, 0], nk: [30, 0, 0], aL: [15, 75, 0, 35], aR: [15, 75, 0, 35] },
    { t: .7, r: [0, 0, .92, 5, 0, 0], sp: [10, 0, 0], nk: [30, 0, 0], aL: [10, 35, 0, 30], aR: [10, 35, 0, 30], fL: [0, .11, 0, 7, 0], fR: [0, -.11, 0, -7, 0] },
    { t: 1, r: [.05, 0, .95, 5, 0, 0], sp: [6, 0, 0], nk: [15, 0, 0], aL: [5, 14, 0, 20], aR: [5, 14, 0, 20], fR: [.22, -.11, 0, -7, 0] }] },
  tackle: { dur: .9, ball: t => t < .25 ? [1.05 - .8 * t, -.15, .11] : [.85 + 5 * (t - .25), -.15 + 3 * (t - .25), .11], keys: [
    { t: 0, r: [-.05, 0, .86, 15, 0, 0], sp: [15, 0, 0], nk: [-15, 0, 0], aL: [10, 30, 0, 40], aR: [10, 30, 0, 40], fL: [.25, .16, 0, 10, 10], fR: [-.1, -.15, 0, -10, 10] },
    { t: .22, r: [.25, 0, .72, 20, 0, -10], sp: [20, 0, -5], nk: [-25, 0, 0], aL: [25, 45, 0, 30], aR: [-15, 35, 0, 30], fR: [.85, -.12, .05, -25, -10] },
    { t: .42, r: [.28, 0, .72, 20, 0, -10] },
    { t: .65, r: [.24, 0, .82, 14, 0, -4], fR: [.55, -.13, .12, -12, 10] },
    { t: .9, r: [.2, 0, .92, 8, 0, 0], sp: [8, 0, 0], nk: [-5, 0, 0], aL: [8, 18, 0, 25], aR: [8, 18, 0, 25], fR: [.3, -.13, 0, -8, 0], fL: [.25, .16, 0, 10, 0] }] },
  // level with a runner on his left: the near (left) leg steps across his path, hips low, trunk leaning back into him; then the far foot plays the ball (docs/moves.md C)
  bodyin: { dur: .8, ball: t => t < .3 ? [.75, .15, .11] : [.75 + 3 * (t - .3), .15 - 1.5 * (t - .3), .11], keys: [
    { t: 0, r: [0, 0, .9, 12, 0, 0], sp: [8, 0, 0], ...RUNARMS, fL: [-.2, .1, .1, 5, 30], fR: [.25, -.1, 0, -5, 0] },
    { t: .15, r: [.12, .08, .78, 6, -8, 12], sp: [6, 0, 0], nk: [-6, 0, 0], aL: [-10, 70, 0, 45], aR: [25, 45, 0, 40], fL: [.42, .36, 0, 10, 0], fR: [-.2, -.14, .04, -10, 25] },
    { t: .3, r: [.2, .12, .75, 6, -10, 14], sp: [6, 0, 0], aL: [-20, 75, 0, 35], aR: [30, 55, 0, 30], fR: [.72, .02, .04, -25, -5] },
    { t: .45, r: [.24, .12, .77, 8, -8, 10] },
    { t: .8, r: [.35, .08, .92, 8, 0, 0], sp: [6, 0, 0], nk: [-4, 0, 0], aL: [8, 18, 0, 30], aR: [8, 18, 0, 30], fL: [.3, .14, 0, 6, 10], fR: [.5, -.05, 0, -6, 0] }] },
  // past a man (PLAN «Going past a defender», docs/moves.md B). All are for a move to his left with the right foot. The engine turns and carries him (MV in index.html: the same times and the ball's path);
  // the feet are written for that turn, so a planted foot keeps its spot of the grass
  cut: { dur: .9, keys: [
    { t: 0, r: [0, 0, .9, 6, 0, 0], sp: [8, 0, 0], nk: [14, 0, 0], aL: [25, 45, 0, 40], aR: [-25, 35, 0, 45], fL: [.2, .16, .12, 0, 15], fR: [-.35, -.16, .3, -20, 45] },
    { t: .14, r: [-.06, .04, .86, -4, -6, -8], sp: [4, -4, 12], aL: [35, 75, 0, 25], aR: [-30, 50, 0, 40], fL: [.4, .16, 0, 8, 0], fR: [.13, -.3, .28, -15, 20] },
    { t: .25, r: [-.05, .05, .83, 2, -8, 0], sp: [14, -4, 0], nk: [20, 0, 0], aL: [20, 80, 0, 25], aR: [-10, 65, 0, 30], fL: [.24, .16, 0, 8, 0], fR: [.54, -.12, .07, 25, 0] },
    { t: .41, r: [0, .05, .8, 10, -4, 0], sp: [18, 0, 10], nk: [18, 0, 10], aL: [0, 75, 0, 30], aR: [25, 65, 0, 30], fL: [.23, .09, 0, 11, 0], fR: [.06, -.04, .06, 21, 5] },
    { t: .57, r: [0, 0, .82, 14, 8, 0], sp: [12, 4, 14], nk: [10, 0, 15], aL: [-15, 60, 0, 45], aR: [40, 55, 0, 40], fL: [.21, -.14, 0, -13, 20], fR: [-.12, .19, 0, 37, 0] },
    { t: .74, r: [.02, 0, .88, 14, 3, 0], sp: [8, 0, 0], nk: [8, 0, 0], aL: [20, 30, 0, 70], aR: [-10, 25, 0, 70], fL: [.13, -.22, .22, 6, 35], fR: [-.03, .13, 0, 6, 8] },
    { t: .9, r: [0, 0, .92, 10, 0, 0], aL: [-25, 16, 0, 80], aR: [35, 16, 0, 80], fL: [.27, .08, 0, 5, 0], fR: [-.3, .03, .1, 0, 45] }] },
  pull: { dur: .9, keys: [
    { t: 0, r: [0, 0, .93, 4, 0, 0], sp: [8, 0, 0], nk: [20, 0, 0], aL: [15, 35, 0, 35], aR: [-10, 35, 0, 35], fL: [.2, .14, 0, 6, 0], fR: [-.1, -.13, .08, -5, 30] },
    { t: .16, r: [0, .05, .9, 2, -6, 0], sp: [12, 0, 0], nk: [24, 0, 0], aL: [25, 70, 0, 25], aR: [-10, 60, 0, 30], fL: [.07, .14, 0, 6, 0], fR: [.59, -.06, .2, 0, -18] },
    { t: .36, r: [-.05, .04, .88, 8, -3, 0], sp: [16, 0, 0], aL: [10, 75, 0, 25], aR: [10, 65, 0, 30], fL: [.06, .14, 0, 9, 0], fR: [.03, -.04, .2, 7, -5] },
    { t: .56, r: [0, 0, .84, 14, 8, 0], sp: [14, 4, 14], nk: [10, 0, 15], aL: [-15, 60, 0, 40], aR: [35, 55, 0, 40], fL: [.15, .01, 0, -14, 20], fR: [-.22, .22, 0, 36, 0] },
    { t: .74, r: [.02, 0, .88, 14, 3, 0], sp: [8, 0, 0], nk: [8, 0, 0], aL: [20, 30, 0, 70], aR: [-10, 25, 0, 70], fL: [.14, -.11, .22, 12, 35], fR: [.05, .21, 0, 2, 8] },
    { t: .9, r: [0, 0, .92, 10, 0, 0], aL: [-25, 16, 0, 80], aR: [35, 16, 0, 80], fL: [.16, .06, 0, 2, 0], fR: [-.18, 0, .1, -5, 45] }] },
  chop: { dur: .6, keys: [
    { t: 0, r: [0, 0, .9, 6, 0, 0], sp: [8, 0, 0], nk: [14, 0, 0], aL: [25, 40, 0, 45], aR: [-25, 30, 0, 50], fL: [.1, .14, .1, 0, 15], fR: [-.25, -.14, .2, -10, 45] },
    { t: .12, r: [-.08, -.04, .84, -4, 8, 0], sp: [6, 4, -8], nk: [18, 0, 0], aL: [20, 75, 0, 25], aR: [-15, 70, 0, 30], fL: [.19, .12, .02, 5, 0], fR: [.64, -.24, .06, 30, 0] },
    { t: .29, r: [0, .06, .82, 10, 14, 0], sp: [12, 6, 8], nk: [12, 0, 10], aL: [-10, 60, 0, 40], aR: [30, 65, 0, 30], fL: [.05, .09, 0, 15, 5], fR: [.45, .12, .06, 50, 0] },
    { t: .43, r: [.02, .02, .88, 14, 8, 0], sp: [10, 2, 4], aL: [20, 25, 0, 75], aR: [-20, 25, 0, 75], fL: [.2, .03, .16, 18, 40], fR: [.36, -.05, 0, 18, 0] },
    { t: .6, r: [0, 0, .92, 10, 0, 0], nk: [8, 0, 0], aL: [-25, 16, 0, 80], aR: [35, 16, 0, 80], fL: [.45, .12, 0, 0, 0], fR: [-.11, -.15, .1, 0, 45] }] },
  croq: { dur: .6, keys: [
    { t: 0, r: [0, 0, .91, 6, 0, 0], sp: [10, 0, 0], nk: [18, 0, 0], aL: [15, 45, 0, 35], aR: [-10, 45, 0, 35], fL: [.12, .15, 0, 5, 0], fR: [.3, -.3, .05, 15, 10] },
    { t: .1, r: [0, .02, .88, 8, 6, 0], sp: [12, 0, 0], aL: [10, 65, 0, 30], aR: [15, 60, 0, 30], fL: [-.02, .15, 0, 5, 0], fR: [.54, -.2, .05, 45, 0] },
    { t: .2, r: [0, .06, .88, 8, 10, 0], fL: [.18, .48, .1, -15, 15], fR: [.28, .03, 0, 20, 0] },
    { t: .31, r: [0, .02, .86, 10, 4, 0], sp: [12, 0, 0], aL: [10, 60, 0, 30], aR: [10, 65, 0, 30], fL: [.37, .52, .04, 10, 0], fR: [.24, -.05, 0, 30, 5] },
    { t: .45, r: [0, 0, .89, 12, 4, 0], aL: [20, 28, 0, 70], aR: [-20, 28, 0, 70], fL: [.46, .11, 0, 23, 0], fR: [.05, -.23, .16, 33, 40] },
    { t: .6, r: [0, 0, .92, 10, 0, 0], nk: [8, 0, 0], aL: [30, 16, 0, 80], aR: [-25, 16, 0, 80], fL: [-.01, -.17, .08, 0, 45], fR: [.34, -.02, 0, 0, 0] }] },
  step: { dur: .9, keys: [
    { t: 0, r: [0, 0, .91, 8, 0, 0], sp: [8, 0, 0], nk: [16, 0, 0], aL: [20, 35, 0, 50], aR: [-20, 30, 0, 50], fL: [.25, .15, 0, 3, 0], fR: [-.1, -.1, .15, 0, 40] },
    { t: .18, r: [0, .03, .89, 6, 4, 8], sp: [8, 4, -6], aL: [-10, 60, 0, 35], aR: [30, 65, 0, 30], fL: [-.24, .15, 0, 3, 15], fR: [.71, .12, .26, 10, 0] },
    { t: .36, r: [.02, -.16, .8, 10, -16, -6], sp: [10, -12, -14], nk: [10, 8, 14], aL: [30, 60, 0, 30], aR: [-10, 75, 0, 25], fL: [-.24, .1, .12, 5, 30], fR: [.34, -.5, 0, -18, 0] },
    { t: .54, r: [0, -.08, .8, 12, -4, 0], sp: [12, -2, 6], nk: [8, 0, 0], aL: [15, 65, 0, 30], aR: [10, 65, 0, 30], fL: [.45, .06, .06, -14, 20], fR: [-.06, -.5, 0, -14, 5] },
    { t: .72, r: [0, .02, .87, 14, 6, 0], sp: [8, 0, 0], aL: [-20, 25, 0, 75], aR: [30, 25, 0, 75], fL: [.36, .06, 0, 9, 0], fR: [-.33, -.21, .2, -6, 45] },
    { t: .9, r: [0, 0, .91, 12, 0, 0], aL: [-5, 16, 0, 80], aR: [15, 16, 0, 80], fL: [-.24, .07, .06, 0, 40], fR: [.39, -.19, 0, 0, 0] }] },
  feint: { dur: .75, keys: [
    { t: 0, r: [0, 0, .91, 8, 0, 0], sp: [8, 0, 0], nk: [16, 0, 0], aL: [20, 35, 0, 50], aR: [-20, 30, 0, 50], fL: [.25, .15, 0, 3, 0], fR: [-.05, -.14, .14, 0, 40] },
    { t: .26, r: [.02, -.2, .79, 10, -20, -8], sp: [10, -16, -18], nk: [10, 10, 18], aL: [35, 65, 0, 30], aR: [-15, 70, 0, 25], fL: [-.31, .12, .05, 5, 35], fR: [.34, -.5, 0, -18, 0] },
    { t: .45, r: [0, -.06, .82, 12, 2, 0], sp: [12, 0, 6], nk: [8, 0, 0], aL: [10, 60, 0, 35], aR: [15, 60, 0, 35], fL: [.38, .04, .06, -15, 15], fR: [-.14, -.5, 0, -17, 10] },
    { t: .6, r: [0, .02, .87, 14, 6, 0], sp: [8, 0, 0], aL: [-20, 25, 0, 75], aR: [30, 25, 0, 75], fL: [.25, .04, 0, 7, 0], fR: [-.34, -.21, .2, -8, 45] },
    { t: .75, r: [0, 0, .91, 12, 0, 0], aL: [-5, 16, 0, 80], aR: [15, 16, 0, 80], fL: [-.28, .07, .06, 0, 40], fR: [.28, -.2, 0, 0, 0] }] },
  snake: { dur: .7, keys: [
    { t: 0, r: [0, 0, .91, 8, 0, 0], sp: [10, 0, 0], nk: [18, 0, 0], aL: [20, 45, 0, 40], aR: [-15, 45, 0, 40], fL: [.4, .18, 0, 5, 0], fR: [.1, -.12, .1, 0, 30] },
    { t: .14, r: [0, .02, .87, 8, -4, -4], sp: [12, -6, -8], aL: [25, 75, 0, 25], aR: [-10, 70, 0, 25], fL: [.08, .18, 0, 5, 0], fR: [.6, -.12, .06, -15, 10] },
    { t: .29, r: [0, -.06, .85, 10, -12, -6], sp: [12, -8, -8], fL: [-.24, .18, 0, 5, 20], fR: [.61, -.48, .07, -25, 10] },
    { t: .43, r: [0, .02, .85, 12, 6, 0], sp: [12, 4, 8], aL: [0, 65, 0, 30], aR: [25, 60, 0, 30], fL: [.03, .34, .12, 17, 30], fR: [.54, -.08, .07, 37, 0] },
    { t: .57, r: [0, .03, .88, 14, 6, 0], sp: [8, 0, 0], aL: [25, 25, 0, 75], aR: [-25, 25, 0, 75], fL: [.18, .21, 0, 9, 0], fR: [.2, -.19, .08, 14, 10] },
    { t: .7, r: [0, 0, .91, 12, 0, 0], aL: [-15, 16, 0, 80], aR: [25, 16, 0, 80], fL: [-.17, .19, .1, 0, 45], fR: [.26, -.31, 0, 0, 0] }] },
  roul: { dur: 1.1, keys: [
    { t: 0, r: [0, 0, .91, 6, 0, 0], sp: [10, 0, 0], nk: [18, 0, 0], aL: [20, 45, 0, 40], aR: [-10, 45, 0, 40], fL: [.15, .14, 0, 8, 0], fR: [-.05, -.12, .1, 0, 30] },
    { t: .17, r: [0, .03, .88, 4, 2, 0], sp: [12, 0, 8], aL: [10, 75, 0, 25], aR: [25, 70, 0, 30], fL: [-.17, .15, 0, 27, 10], fR: [.47, -.05, .2, 17, -12] },
    { t: .4, r: [0, 0, .86, 8, 2, 0], sp: [12, 0, 8], aL: [-10, 80, 0, 25], aR: [35, 75, 0, 30], fL: [-.23, .27, .12, 36, 20], fR: [.12, .01, 0, 21, 0] },
    { t: .62, r: [0, 0, .87, 4, -2, 0], sp: [10, 0, 8], aL: [10, 75, 0, 25], aR: [20, 75, 0, 25], fL: [.15, -.03, .2, 10, -10], fR: [.25, -.22, 0, -15, 10] },
    { t: .84, r: [0, 0, .87, 10, 0, 0], sp: [10, 0, 4], aL: [15, 55, 0, 45], aR: [-10, 55, 0, 45], fL: [.09, .09, 0, -13, 0], fR: [-.23, -.28, .16, -28, 30] },
    { t: 1.1, r: [0, 0, .91, 12, 0, 0], nk: [8, 0, 0], aL: [-25, 16, 0, 80], aR: [30, 16, 0, 80], fL: [-.71, -.11, .08, 0, 45], fR: [.16, .16, 0, 0, 0] }] },
  // the sole on the ball: he stops it dead in front of a man and waits, the foot stays on it
  sole: { dur: .4, keys: [
    { t: 0, r: [0, 0, .93, 4, 0, 0], sp: [8, 0, 0], nk: [12, 0, 0], aL: [15, 35, 0, 35], aR: [-10, 35, 0, 35], fL: [.16, .14, 0, 6, 0], fR: [-.1, -.13, .1, -5, 30] },
    { t: .18, r: [-.03, .04, .91, -2, -4, 0], sp: [8, 0, 0], aL: [20, 60, 0, 30], aR: [5, 55, 0, 30], fR: [.6, -.1, .22, 0, -16] },
    { t: .4, r: [0, .05, .92, 4, -3, 0], sp: [6, 0, 0], nk: [-4, 0, 0], aL: [15, 50, 0, 35], aR: [5, 50, 0, 35], fR: [.44, -.1, .22, 0, -12] }] },
  // against a cross (PLAN 5d): the leg goes up on the ball side, comes down at once, wide and hard, and he is low on it, ready to push off the other way
  stamp: { dur: .8, keys: [
    { t: 0, r: [0, 0, .86, 10, 0, 0], sp: [10, 0, 0], nk: [-10, 0, 0], aL: [15, 40, 0, 40], aR: [15, 40, 0, 40], fL: [.05, .16, 0, 10, 0], fR: [0, -.18, .06, -10, 20] },
    { t: .13, r: [.04, -.03, .87, 4, 8, -6], sp: [6, 6, 0], aL: [-10, 75, 0, 25], aR: [-15, 60, 0, 30], fR: [.5, -.52, .42, -30, -10] },
    { t: .27, r: [.06, -.06, .84, 4, 6, -8], fR: [.56, -.6, .3, -30, -5] },
    { t: .36, r: [.04, -.16, .74, 14, -4, 0], sp: [14, 0, 0], aL: [10, 70, 0, 30], aR: [10, 65, 0, 30], fR: [.34, -.62, 0, -22, 0] },
    { t: .55, r: [.02, -.12, .74, 14, 0, 0] },
    { t: .8, r: [0, 0, .85, 10, 0, 0], sp: [10, 0, 0], aL: [15, 40, 0, 40], aR: [15, 40, 0, 40], fL: [.02, .2, 0, 10, 0], fR: [.05, -.24, 0, -10, 10] }] },
  // over a man on the ground, or over a sliding leg: off one foot, the knees up, down on the other foot running
  hop: { dur: .5, keys: [
    { t: 0, r: [0, 0, .86, 12, 0, 0], sp: [8, 0, 0], nk: [6, 0, 0], ...RUNARMS, fL: [.05, .1, 0, 0, 15], fR: [-.2, -.1, .25, 0, 40] },
    { t: .12, r: [0, 0, 1.12, 8, 0, 0], aL: [55, 45, 0, 60], aR: [30, 55, 0, 50], lR: [82, 6, 0, 95, 5, 0], lL: [-12, 4, 0, 18, -35, 0] },
    { t: .27, r: [0, 0, 1.3, 8, 0, 0], aL: [40, 65, 0, 40], aR: [40, 65, 0, 40], lR: [70, 6, 0, 60, 5, 0], lL: [35, 10, 0, 105, -20, 0] },
    { t: .4, r: [0, 0, 1.02, 10, 0, 0], fR: [.3, -.1, .03, 0, 0], lL: [40, 6, 0, 95, -10, 0] },
    { t: .5, r: [0, 0, .88, 14, 0, 0], aL: [35, 14, 0, 85], aR: [-35, 14, 0, 85], fR: [.12, -.1, 0, 0, 5], fL: [.2, .1, .2, 0, 20] }] },
  // a ball at waist height: the thigh comes up under it, gives, and the ball drops at his feet
  thigh: { dur: .8, ball: t => t < .22 ? [.42 + 5 * (.22 - t), -.1, .98 + 1.5 * (.22 - t)] : [.42 + .3 * (t - .22), -.1, Math.max(.11, .98 - 4.9 * (t - .22) * (t - .22))], keys: [
    { t: 0, r: [0, 0, .95, 4, 0, 0], nk: [15, 0, 0], aL: [10, 40, 0, 30], aR: [10, 40, 0, 30] },
    { t: .2, r: [-.05, .05, .96, -6, -5, 0], sp: [6, 0, 0], nk: [25, 0, 0], aL: [25, 80, 0, 25], aR: [10, 75, 0, 25], fL: [.02, .12, 0, 7, 0], lR: [78, 6, 0, 85, 0, 0] },
    { t: .36, r: [-.04, .04, .94, -2, -4, 0], nk: [32, 0, 0], lR: [52, 6, 0, 70, 0, 0] },
    { t: .55, r: [0, 0, .92, 6, 0, 0], sp: [12, 0, 0], aL: [10, 40, 0, 35], aR: [10, 40, 0, 35], fR: [.2, -.12, 0, -7, 0] },
    { t: .8, r: [.03, 0, .94, 6, 0, 0], sp: [6, 0, 0], nk: [15, 0, 0], aL: [5, 16, 0, 25], aR: [5, 16, 0, 25] }] },
  // a ball dropping at his feet: the foot goes up to it early and comes down with it
  trap: { dur: .6, keys: [
    { t: 0, r: [0, 0, .95, 4, 0, 0], nk: [12, 0, 0], aL: [10, 35, 0, 30], aR: [10, 35, 0, 30], fL: [.04, .12, 0, 7, 0], fR: [.12, -.12, .04, -7, 12] },
    { t: .18, r: [-.05, .05, .94, -5, -6, -6], sp: [8, 0, 6], nk: [28, 0, 0], aL: [25, 75, 0, 25], aR: [0, 62, 0, 30], fR: [.44, -.1, .36, -20, -8] },
    { t: .4, r: [0, .04, .91, 4, -3, 0], sp: [12, 0, 0], fR: [.42, -.1, .05, -15, 0] },
    { t: .6, r: [.03, 0, .95, 5, 0, 0], sp: [6, 0, 0], nk: [15, 0, 0], aL: [5, 16, 0, 25], aR: [5, 16, 0, 25], fR: [.25, -.12, 0, -7, 0] }] },
  // going past just out of reach, up to waist height: the leg nearly straight, leaning back on the other one, arms out for balance (about .15 s up, .25 s down)
  reach: { dur: .85, keys: [
    { t: 0, r: [0, 0, .94, 4, 0, 0], nk: [12, 0, 0], aL: [10, 45, 0, 30], aR: [10, 45, 0, 30], fL: [.02, .12, 0, 9, 0], fR: [.1, -.12, .05, -7, 15] },
    { t: .18, r: [-.12, .07, .94, -22, -10, -10], sp: [-6, -6, 8], nk: [28, 0, 0], aL: [15, 96, 0, 12], aR: [-20, 84, 0, 18], fR: [.86, -.1, .78, -12, -10] },
    { t: .32, r: [-.1, .07, .92, -18, -9, -8], fR: [.8, -.1, .5, -12, -8] },
    { t: .52, r: [.06, .04, .9, 0, -3, 0], sp: [6, 0, 0], aL: [15, 60, 0, 25], aR: [0, 55, 0, 25], fR: [.5, -.1, .03, -10, 0] },
    { t: .85, r: [.12, 0, .95, 5, 0, 0], sp: [6, 0, 0], nk: [12, 0, 0], aL: [5, 16, 0, 25], aR: [5, 16, 0, 25], fL: [.05, .12, 0, 7, 15], fR: [.38, -.12, 0, -7, 0] }] },
  // a ball just out of reach of a standing leg: down on the left knee, the right leg out in front, and up again at once
  kneel: { dur: .75, keys: [
    { t: 0, r: [-.05, 0, .86, 12, 0, 0], sp: [12, 0, 0], nk: [-12, 0, 0], aL: [10, 35, 0, 40], aR: [10, 35, 0, 40], fL: [.1, .16, 0, 10, 10], fR: [0, -.15, .05, -10, 10] },
    { t: .18, r: [.12, .02, .5, 4, 0, -8], sp: [14, 0, 0], nk: [-10, 0, 0], aL: [-20, 60, 0, 25], aR: [15, 70, 0, 25], lL: [2, 12, 0, 104, -45, 0], fR: [1.0, -.16, .05, -20, -8] },
    { t: .36, r: [.12, .02, .5, 4, 0, -8] },
    { t: .75, r: [.1, 0, .9, 10, 0, 0], sp: [8, 0, 0], nk: [-4, 0, 0], aL: [8, 20, 0, 30], aR: [8, 20, 0, 30], fL: [-.1, .14, 0, 8, 15], fR: [.3, -.13, 0, -8, 0] }] },
  // the diving header: flat through the air, arms out in front of him to land on
  dhead: { dur: 1, keys: [
    { t: 0, r: [0, 0, .85, 35, 0, 0], sp: [10, 0, 0], nk: [-30, 0, 0], aL: [40, 40, 0, 50], aR: [40, 40, 0, 50], fL: [.1, .12, 0, 0, 20], fR: [-.4, -.12, .1, 0, 45] },
    { t: .16, r: [0, 0, .82, 78, 0, 0], sp: [-8, 0, 0], nk: [-38, 0, 0], aL: [70, 45, 0, 45], aR: [70, 45, 0, 45], lL: [-8, 8, 0, 28, -40, 0], lR: [-16, 8, 0, 45, -40, 0] },
    { t: .42, r: [0, 0, .5, 88, 0, 0], sp: [-14, 0, 0], nk: [-30, 0, 0], aL: [100, 35, 0, 40], aR: [100, 35, 0, 40], lL: [-14, 8, 0, 30, -40, 0], lR: [-18, 10, 0, 38, -40, 0] },
    { t: .62, r: [0, 0, .17, 88, 0, 0], sp: [-10, 0, 0], nk: [-20, 0, 0], aL: [70, 50, 0, 95], aR: [70, 50, 0, 95], lL: [-6, 8, 0, 25, -40, 0], lR: [-8, 10, 0, 20, -40, 0] },
    { t: 1, r: [0, 0, .15, 90, 0, 0], sp: [-6, 0, 0] }] },
  // the overhead kick: back to goal, he falls backwards, the left leg goes up first and the right one passes it to the ball over his head; he lands on his shoulders and an arm, sits up, stands
  overhead: { dur: 1.9, keys: [
    { t: 0, r: [0, 0, .82, -8, 0, 0], sp: [0, 0, 0], nk: [-15, 0, 0], aL: [-25, 45, 0, 25], aR: [-25, 45, 0, 25], fL: [.1, .14, 0, 7, 0], fR: [0, -.14, 0, -7, 20] },
    { t: .18, r: [-.05, 0, 1.12, -50, 0, 0], sp: [15, 0, 0], nk: [20, 0, 0], aL: [-20, 85, 0, 20], aR: [-20, 85, 0, 20], lL: [95, 6, 0, 45, -20, 0], lR: [5, 6, 0, 75, -40, 0] },
    { t: .32, r: [-.1, 0, 1.2, -90, 0, 0], sp: [24, 0, 0], nk: [30, 0, 0], aL: [-30, 95, 0, 20], aR: [-30, 95, 0, 20], lL: [40, 8, 0, 70, -20, 0], lR: [108, 4, 0, 8, -35, 0] },
    { t: .5, r: [-.1, 0, .75, -92, 0, 0], sp: [30, 0, 0], nk: [35, 0, 0], aL: [-45, 75, 0, 30], aR: [-45, 75, 0, 30], lL: [50, 8, 0, 60, -20, 0], lR: [85, 6, 0, 30, -30, 0] },
    { t: .68, r: [-.1, 0, .16, -86, 0, 0], sp: [18, 0, 0], nk: [32, 0, 0], aL: [-20, 75, 0, 40], aR: [-20, 75, 0, 40], lL: [45, 10, 0, 75, -10, 0], lR: [40, 8, 0, 55, -10, 0] },
    { t: 1.1, r: [-.05, 0, .2, -30, 0, 0], sp: [45, 0, 0], nk: [10, 0, 0], aL: [-45, 35, 0, 25], aR: [-45, 35, 0, 25], lL: [75, 12, 0, 95, 0, 0], lR: [70, 10, 0, 85, 0, 0] },
    { t: 1.45, r: [.1, 0, .5, 30, 0, 0], sp: [35, 0, 0], nk: [-15, 0, 0], aL: [30, 30, 0, 40], aR: [-20, 30, 0, 20], fL: [.3, .16, 0, 5, 0], fR: [0, -.16, 0, -10, 35] },
    { t: 1.9, r: [.1, 0, .94, 5, 0, 0], sp: [4, 0, 0], nk: [0, 0, 0], aL: [5, 14, 0, 20], aR: [5, 14, 0, 20], fL: [.2, .12, 0, 5, 0], fR: [.1, -.12, 0, -5, 0] }] },
  // joy: the slide on both knees, and the leap with a fist in the air
  knees: { dur: 3, keys: [
    { t: 0, r: [0, 0, .92, 8, 0, 0], sp: [4, 0, 0], ...RUNARMS, fL: [.3, .1, 0, 0, 0], fR: [-.45, -.12, .15, -5, 40] },
    { t: .28, r: [.2, 0, .5, -6, 0, 0], sp: [-8, 0, 0], nk: [-12, 0, 0], aL: [30, 80, 0, 15], aR: [30, 80, 0, 15], lL: [2, 14, 0, 96, -45, 0], lR: [2, 14, 0, 96, -45, 0] },
    { t: .6, r: [.3, 0, .49, -16, 0, 0], sp: [-16, 0, 0], nk: [-20, 0, 0], aL: [70, 75, 0, 40], aR: [70, 75, 0, 40], lL: [-8, 14, 0, 98, -45, 0], lR: [-8, 14, 0, 98, -45, 0] },
    { t: 2.4, r: [.4, 0, .49, -10, 0, 0], sp: [-14, 0, 0], nk: [-16, 0, 0], aL: [120, 45, 0, 50], aR: [120, 45, 0, 50] },
    { t: 3, r: [.5, 0, .95, 4, 0, 0], sp: [2, 0, 0], nk: [0, 0, 0], aL: [150, 25, 0, 20], aR: [150, 25, 0, 20], fL: [.5, .12, 0, 7, 0], fR: [.5, -.12, 0, -7, 0] }] },
  // the keeper's close blocks (docs/keeper-technique.md «One against one»): the K — the far knee drops beside the near heel, no gap between the legs, chest up, hands low beside him
  'gk-k': { dur: 1.1, keys: [
    { t: 0, r: [0, 0, .82, 14, 0, 0], sp: [12, 0, 0], nk: [-20, 0, 0], aL: [30, 40, 0, 40], aR: [30, 40, 0, 40], fL: [0, .22, 0, 10, 10], fR: [0, -.22, 0, -10, 10] },
    { t: .17, r: [.02, 0, .52, 10, 0, 0], sp: [8, 0, 0], nk: [-14, 0, 0], aL: [22, 52, 0, 12], aR: [22, 52, 0, 12], fL: [.3, .24, 0, 18, 0], lR: [4, 16, 0, 98, -45, 0] },
    { t: .7, r: [.02, 0, .52, 8, 0, 0], sp: [8, 0, 0], nk: [-12, 0, 0], aL: [22, 52, 0, 12], aR: [22, 52, 0, 12], fL: [.3, .24, 0, 18, 0], lR: [4, 16, 0, 98, -45, 0] },
    { t: 1.1, r: [.12, 0, .86, 12, 0, 0], sp: [10, 0, 0], nk: [-16, 0, 0], aL: [30, 40, 0, 40], aR: [30, 40, 0, 40], fL: [.3, .22, 0, 10, 0], fR: [.05, -.2, 0, -10, 10] }] },
  // the split: the ball goes past his side — that leg shoots out along the grass, the arms wide over it
  'gk-split': { dur: 1.3, keys: [
    { t: 0, r: [0, 0, .82, 14, 0, 0], sp: [12, 0, 0], nk: [-20, 0, 0], aL: [30, 40, 0, 40], aR: [30, 40, 0, 40], fL: [0, .22, 0, 10, 10], fR: [0, -.22, 0, -10, 10] },
    { t: .18, r: [.02, .08, .34, 12, 0, 0], sp: [10, 0, 0], nk: [-16, 0, 0], aL: [30, 74, 0, 8], aR: [30, 74, 0, 8], lL: [38, 50, 30, 12, -5, 0], lR: [4, 40, 0, 110, -45, 0] },
    { t: .8, r: [.02, .08, .32, 12, 0, 0], sp: [10, 0, 0], nk: [-14, 0, 0], aL: [30, 74, 0, 8], aR: [30, 74, 0, 8], lL: [38, 50, 30, 12, -5, 0], lR: [4, 40, 0, 110, -45, 0] },
    { t: 1.3, r: [.05, .05, .84, 14, 0, 0], sp: [10, 0, 0], nk: [-16, 0, 0], aL: [30, 40, 0, 40], aR: [30, 40, 0, 40], fL: [.05, .28, 0, 10, 0], fR: [.05, -.2, 0, -10, 0] }] },
  // ---- a hard ball meets him (PLAN 5, 5b): the ball comes from in front; no one falls backwards ----
  // in the face: the head goes back for a tenth, the hands come up, he bends and turns away, the knees give, forehead on the grass; the engine holds the time at the hands, at the knees, or lets it run
  hitface: { dur: 3, ground: [1.05, 1.9], keys: [
    { t: 0, r: [0, 0, .92, 8, 0, 0], sp: [6, 0, 0], nk: [-4, 0, 0], aL: [15, 25, 0, 50], aR: [15, 25, 0, 50], fL: [.1, .14, 0, 7, 0], fR: [-.12, -.14, 0, -7, 15] },
    { t: .08, r: [-.03, 0, .92, -4, 0, 0], sp: [-14, 0, 0], nk: [-44, 0, 0], aL: [30, 45, 0, 60], aR: [30, 45, 0, 60] },
    { t: .26, r: [-.04, 0, .88, 10, 0, 18], sp: [18, 0, 4], nk: [22, 0, 4], aL: [74, 14, -34, 132], aR: [74, 14, -34, 132], fR: [-.2, -.16, 0, -7, 10] },
    { t: .46, r: [-.03, 0, .8, 26, 0, 46], sp: [36, 0, 6], nk: [34, 0, 6], fL: [.08, .16, 0, 30, 0], fR: [-.24, -.1, 0, 40, 30] },
    { t: .72, r: [0, 0, .5, 14, 0, 58], sp: [44, 0, 6], nk: [38, 0, 0], lL: [16, 12, 0, 106, -45, 0], lR: [14, 12, 0, 104, -45, 0] },
    { t: 1.0, r: [.04, .04, .4, 60, 0, 60], sp: [52, 0, 0], nk: [30, 0, 0], aL: [96, 14, -34, 134], aR: [96, 14, -34, 134], lL: [100, 12, 0, 128, -45, 0], lR: [98, 12, 0, 126, -45, 0] },
    { t: 1.75, r: [.04, .04, .4, 62, 0, 60], sp: [54, 0, 0], nk: [34, 0, 0] },
    { t: 2.2, r: [.04, .02, .52, 8, 0, 40], sp: [22, 0, 0], nk: [20, 0, 0], aL: [60, 14, -34, 128], aR: [24, 14, 0, 40], lL: [2, 8, 0, 98, -45, 0], lR: [2, 8, 0, 98, -45, 0] },
    { t: 2.55, r: [.06, 0, .6, 16, 0, 16], sp: [18, 0, 0], nk: [6, 0, 0], aL: [30, 20, 0, 60], aR: [10, 20, 0, 40], fL: [.36, .12, 0, 7, 0], lR: [-4, 8, 0, 96, -45, 0] },
    { t: 3, r: [.2, 0, .92, 8, 0, 0], sp: [6, 0, 0], nk: [0, 0, 0], aL: [5, 14, 0, 25], aR: [5, 14, 0, 25], fL: [.26, .12, 0, 7, 0], fR: [.12, -.12, 0, -7, 0] }] },
  // in the belly: he folds with both hands on it (to .45), or goes down on a knee as well
  hitbelly: { dur: 1.7, keys: [
    { t: 0, r: [0, 0, .92, 8, 0, 0], sp: [6, 0, 0], nk: [-4, 0, 0], aL: [15, 25, 0, 50], aR: [15, 25, 0, 50], fL: [.1, .14, 0, 7, 0], fR: [-.12, -.14, 0, -7, 15] },
    { t: .14, r: [-.12, 0, .86, 14, 0, 0], sp: [44, 0, 0], nk: [-12, 0, 0], aL: [44, 6, -58, 92], aR: [44, 6, -58, 92] },
    { t: .45, r: [-.1, 0, .8, 26, 0, 0], sp: [56, 0, 0], nk: [14, 0, 0], aL: [54, 4, -60, 96], aR: [54, 4, -60, 96] },
    { t: .8, r: [-.02, 0, .52, 14, 0, 0], sp: [44, 0, 0], nk: [20, 0, 0], fL: [.3, .16, 0, 8, 0], lR: [4, 8, 0, 100, -45, 0] },
    { t: 1.2, r: [-.02, 0, .52, 14, 0, 0], sp: [40, 0, 0], nk: [8, 0, 0] },
    { t: 1.7, r: [.12, 0, .9, 10, 0, 0], sp: [12, 0, 0], nk: [0, 0, 0], aL: [30, 8, -40, 70], aR: [8, 14, 0, 30], fL: [.3, .13, 0, 7, 0], fR: [.05, -.13, 0, -7, 10] }] },
  // on the chest or a shoulder: that shoulder goes with it, a step back
  hitchest: { dur: .7, keys: [
    { t: 0, r: [0, 0, .92, 8, 0, 0], sp: [6, 0, 0], nk: [-4, 0, 0], aL: [15, 25, 0, 50], aR: [15, 25, 0, 50], fL: [.1, .14, 0, 7, 0], fR: [-.12, -.14, 0, -7, 15] },
    { t: .11, r: [-.1, 0, .9, -6, 0, -12], sp: [-12, -4, -22], nk: [18, 0, 10], aL: [30, 40, 0, 50], aR: [-30, 50, 0, 40], fR: [-.3, -.18, .06, -20, 25] },
    { t: .3, r: [-.16, 0, .88, 2, 0, -10], sp: [6, 0, -12], nk: [10, 0, 6], fR: [-.42, -.18, 0, -20, 10] },
    { t: .7, r: [-.1, 0, .93, 6, 0, 0], sp: [5, 0, 0], nk: [0, 0, 0], aL: [8, 18, 0, 30], aR: [8, 18, 0, 30], fL: [.05, .14, 0, 7, 0], fR: [-.2, -.14, 0, -7, 10] }] },
  // in the back: arched, a step forward
  hitback: { dur: .7, keys: [
    { t: 0, r: [0, 0, .92, 8, 0, 0], sp: [6, 0, 0], nk: [-4, 0, 0], aL: [15, 25, 0, 50], aR: [15, 25, 0, 50], fL: [.1, .14, 0, 7, 0], fR: [-.12, -.14, 0, -7, 15] },
    { t: .1, r: [.1, 0, .9, 4, 0, 0], sp: [-26, 0, 0], nk: [-34, 0, 0], aL: [-34, 46, 0, 50], aR: [-34, 46, 0, 50], fR: [.1, -.14, .08, -7, 10] },
    { t: .32, r: [.2, 0, .88, 14, 0, 0], sp: [4, 0, 0], nk: [-10, 0, 0], aL: [10, 34, 0, 40], aR: [-30, 24, 0, 70], fR: [.4, -.14, 0, -7, 0] },
    { t: .7, r: [.24, 0, .93, 7, 0, 0], sp: [5, 0, 0], nk: [0, 0, 0], aL: [8, 18, 0, 30], aR: [8, 18, 0, 30], fL: [.18, .13, 0, 7, 0] }] },
  // on the foot or the shin: the right leg is swung away behind him, he turns half round with it
  hitleg: { dur: .75, keys: [
    { t: 0, r: [0, 0, .92, 8, 0, 0], sp: [6, 0, 0], nk: [6, 0, 0], aL: [15, 25, 0, 50], aR: [15, 25, 0, 50], fL: [.05, .13, 0, 7, 0], fR: [.12, -.14, 0, -7, 0] },
    { t: .13, r: [-.02, .06, .87, 22, 6, -16], sp: [16, 4, -6], nk: [14, 0, 0], aL: [40, 70, 0, 30], aR: [-10, 74, 0, 30], lR: [-24, 26, 0, 52, -20, 0] },
    { t: .3, r: [0, .06, .86, 20, 8, -26], sp: [18, 2, -6], aL: [30, 66, 0, 35], aR: [0, 60, 0, 40], lR: [-12, 24, 0, 66, -10, 0] },
    { t: .52, r: [.02, 0, .88, 14, 0, -12], sp: [12, 0, 0], fR: [-.05, -.2, 0, -14, 10] },
    { t: .75, r: [.05, 0, .92, 8, 0, 0], sp: [6, 0, 0], nk: [0, 0, 0], aL: [8, 18, 0, 30], aR: [8, 18, 0, 30], fL: [.12, .13, 0, 7, 0], fR: [0, -.14, 0, -7, 0] }] },
  // on the thigh or the hip: a hop on the other leg, a hand on the spot
  hitthigh: { dur: .85, keys: [
    { t: 0, r: [0, 0, .92, 8, 0, 0], sp: [6, 0, 0], nk: [6, 0, 0], aL: [15, 25, 0, 50], aR: [15, 25, 0, 50], fL: [.05, .13, 0, 7, 0], fR: [.12, -.14, 0, -7, 0] },
    { t: .14, r: [-.03, .05, .86, 18, 4, 0], sp: [18, -6, -6], nk: [16, 0, 0], aL: [30, 66, 0, 30], aR: [26, 10, -14, 34], lR: [34, 8, 0, 74, -10, 0] },
    { t: .3, r: [0, .06, 1.02, 14, 4, 0], sp: [22, -6, -6], fL: [.05, .12, .13, 7, 30], lR: [44, 8, 0, 84, -10, 0] },
    { t: .46, r: [.03, .05, .86, 16, 4, 0], fL: [.1, .13, 0, 7, 0], lR: [34, 8, 0, 70, -10, 0] },
    { t: .85, r: [.05, 0, .92, 8, 0, 0], sp: [8, 0, 0], nk: [0, 0, 0], aL: [8, 18, 0, 30], aR: [14, 10, -8, 30], fL: [.12, .13, 0, 7, 0], fR: [0, -.14, 0, -7, 0] }] },
  // ---- before it, when he sees it coming: side on, a shoulder and a hip to the ball, a knee up; the leg in the air and the hands at the face (the wrong block); hunched, his back to it ----
  brace: { dur: .6, keys: [
    { t: 0, r: [0, 0, .9, 10, 0, -10], sp: [8, 0, 0], nk: [-6, 0, 0], aL: [15, 25, 0, 50], aR: [15, 25, 0, 50], fL: [.05, .14, 0, 0, 0], fR: [0, -.14, 0, -10, 0] },
    { t: .14, r: [0, -.03, .86, 12, -8, -66], sp: [16, 0, -10], nk: [16, 0, -34], aL: [46, 4, -50, 96], aR: [40, 4, -46, 90], lL: [58, -4, 0, 74, -5, 0], fR: [0, -.02, 0, -60, 0] },
    { t: .42, r: [0, -.03, .86, 12, -8, -66] },
    { t: .6, r: [0, 0, .91, 9, 0, -14], sp: [6, 0, 0], nk: [0, 0, 0], aL: [10, 20, 0, 40], aR: [10, 20, 0, 40], fL: [.12, .13, 0, 0, 0], fR: [0, -.13, 0, -14, 0] }] },
  flinch: { dur: .6, keys: [
    { t: 0, r: [0, 0, .9, 10, 0, 0], sp: [8, 0, 0], nk: [-6, 0, 0], aL: [15, 25, 0, 50], aR: [15, 25, 0, 50], fL: [.05, .14, 0, 0, 0], fR: [0, -.14, 0, -10, 0] },
    { t: .13, r: [-.03, -.02, .87, -2, -8, -34], sp: [10, -6, -16], nk: [22, -8, -34], aL: [80, 16, -34, 124], aR: [76, 16, -34, 124], lL: [62, 8, 0, 60, 5, 0], fR: [0, -.06, 0, -30, 0] },
    { t: .36, r: [-.03, -.02, .87, 0, -8, -38] },
    { t: .6, r: [0, 0, .91, 9, 0, -8], sp: [6, 0, 0], nk: [0, 0, 0], aL: [10, 20, 0, 40], aR: [10, 20, 0, 40], fL: [.12, .13, 0, 0, 0], fR: [0, -.13, 0, -8, 0] }] },
  duck: { dur: .7, keys: [
    { t: 0, r: [0, 0, .9, 10, 0, 0], sp: [8, 0, 0], nk: [-6, 0, 0], aL: [15, 25, 0, 50], aR: [15, 25, 0, 50], fL: [.05, .14, 0, 7, 0], fR: [0, -.14, 0, -7, 0] },
    { t: .15, r: [0, 0, .8, 22, 0, 0], sp: [34, 0, 0], nk: [32, 0, 0], aL: [112, 34, -30, 136], aR: [112, 34, -30, 136], fL: [.1, .13, 0, 7, 0], fR: [-.06, -.13, 0, -7, 0] },
    { t: .45, r: [0, 0, .8, 22, 0, 0] },
    { t: .7, r: [0, 0, .91, 9, 0, 0], sp: [6, 0, 0], nk: [0, 0, 0], aL: [10, 20, 0, 40], aR: [10, 20, 0, 40] }] },
  // the wall at a free kick: knees bend, up (the engine lifts him, .16–.56 is the time in the air), an arm across the face, the head turned away; he lands and looks round
  wall: { dur: 1, keys: [
    { t: 0, r: [0, 0, .95, 3, 0, 0], sp: [3, 0, 0], nk: [0, 0, 0], aL: [22, 2, -34, 36], aR: [22, 2, -34, 36], fL: [.02, .12, 0, 7, 0], fR: [0, -.12, 0, -7, 0] },
    { t: .1, r: [-.03, 0, .82, 16, 0, 0], sp: [12, 0, 0], nk: [-14, 0, 0], aL: [26, 4, -34, 50], aR: [18, 4, -34, 40] },
    { t: .16, r: [0, 0, .99, 3, 0, 0], sp: [0, 0, 0], nk: [-4, 0, 0], aL: [70, 10, -34, 100], aR: [26, 4, -34, 50], fL: [.02, .11, .03, 7, 40], fR: [0, -.11, .03, -7, 40] },
    { t: .3, r: [0, 0, 1, -2, 0, -10], sp: [-4, 0, -8], nk: [14, 0, -38], aL: [100, 14, -44, 112], aR: [30, 4, -34, 56], fL: [-.05, .1, .06, 7, 50], fR: [.02, -.1, .03, -7, 44] },
    { t: .5, r: [0, 0, 1, 0, 0, -8], nk: [10, 0, -30], aL: [90, 14, -40, 104], aR: [30, 8, -30, 50], fL: [.02, .13, .03, 7, 40], fR: [0, -.13, .03, -7, 40] },
    { t: .62, r: [0, 0, .82, 16, 0, 0], sp: [10, 0, 0], nk: [-8, 0, 0], aL: [40, 22, -10, 60], aR: [30, 22, -10, 50], fL: [.04, .14, 0, 7, 0], fR: [0, -.14, 0, -7, 0] },
    { t: 1, r: [0, 0, .93, 6, 0, 0], sp: [5, 0, 0], nk: [-4, 0, 0], aL: [8, 14, 0, 26], aR: [8, 14, 0, 26] }] },
  // the end man: both arms up round his head, the head and the shoulders leaning away from the ball
  wallduck: { dur: 1, keys: [
    { t: 0, r: [0, 0, .95, 3, 0, 0], sp: [3, 0, 0], nk: [0, 0, 0], aL: [22, 2, -34, 36], aR: [22, 2, -34, 36], fL: [.02, .12, 0, 7, 0], fR: [0, -.12, 0, -7, 0] },
    { t: .1, r: [-.03, 0, .84, 14, 0, 0], sp: [12, 0, 0], nk: [-8, 0, 0], aL: [60, 20, -34, 90], aR: [60, 20, -34, 90] },
    { t: .28, r: [0, .06, .97, 4, 8, 0], sp: [8, 16, 0], nk: [16, 26, 20], aL: [128, 26, -30, 124], aR: [134, 30, -30, 112], fL: [.02, .13, .03, 7, 36], fR: [0, -.12, .03, -7, 40] },
    { t: .5, r: [0, .06, .97, 4, 8, 0], sp: [8, 16, 0], nk: [14, 24, 20], fL: [.02, .13, .03, 7, 30], fR: [0, -.12, .03, -7, 30] },
    { t: .64, r: [0, .02, .83, 15, 2, 0], sp: [12, 4, 0], nk: [0, 4, 0], aL: [70, 26, -20, 80], aR: [70, 26, -20, 80], fL: [.04, .14, 0, 7, 0], fR: [0, -.14, 0, -7, 0] },
    { t: 1, r: [0, 0, .93, 6, 0, 0], sp: [5, 0, 0], nk: [-4, 0, 0], aL: [8, 14, 0, 26], aR: [8, 14, 0, 26] }] },
  // he sits down on the bench: thighs level, shins upright, a little forward
  sit: { dur: 1.2, keys: [
    { t: 0, r: [0, 0, .95, 3, 0, 0], sp: [3, 0, 0], aL: [5, 12, 0, 20], aR: [5, 12, 0, 20], fL: [.05, .12, 0, 7, 0], fR: [.05, -.12, 0, -7, 0] },
    { t: .5, r: [-.12, 0, .7, 30, 0, 0], sp: [16, 0, 0], nk: [-20, 0, 0], aL: [40, 15, 0, 40], aR: [40, 15, 0, 40], fL: [.1, .13, 0, 7, 0], fR: [.1, -.13, 0, -7, 0] },
    { t: .9, r: [-.3, 0, .5, 10, 0, 0], sp: [14, 0, 0], nk: [-10, 0, 0], aL: [45, 12, -14, 50], aR: [45, 12, -14, 50] },
    { t: 1.2, r: [-.32, 0, .49, 4, 0, 0], sp: [12, 0, 0], nk: [-6, 0, 0], aL: [45, 12, -14, 50], aR: [45, 12, -14, 50], fL: [.12, .13, 0, 7, 0], fR: [.12, -.13, 0, -7, 0] }] },
  // hurt: he sits on the grass, one leg out, holds the shin of the other and rocks; and on his back on the stretcher, a hand over his eyes
  ouch: { dur: 2, ground: [0, 2], keys: [
    { t: 0, r: [0, 0, .13, -12, 0, 0], sp: [38, 0, 0], nk: [6, 0, 0], aL: [72, 4, -12, 28], aR: [72, 4, -12, 28], lL: [82, 14, 0, 14, -10, 0], lR: [118, 4, 0, 112, -10, 0] },
    { t: 1, r: [0, 0, .13, -22, 0, 0], sp: [44, 0, 0], nk: [-14, 0, 0] },
    { t: 2, r: [0, 0, .13, -12, 0, 0], sp: [38, 0, 0], nk: [6, 0, 0] }] },
  stretched: { dur: 2, keys: [
    { t: 0, r: [0, 0, .94, -88, 0, 0], sp: [4, 0, 0], nk: [10, 0, 0], aL: [4, 8, 0, 20], aR: [120, 10, 0, 118], lL: [2, 3, 0, 4, -20, 0], lR: [34, 3, 0, 62, -10, 0] },
    { t: 1, r: [0, 0, .94, -88, 0, 0], nk: [10, 0, 8] },
    { t: 2, r: [0, 0, .94, -88, 0, 0], nk: [10, 0, 0] }] },
  // … on the stretcher, holding the hurt (right) thigh with both hands
  stretchleg: { dur: 2, keys: [
    { t: 0, r: [0, 0, .94, -84, 0, 0], sp: [16, 0, 0], nk: [18, 0, 0], aL: [46, -8, -30, 24], aR: [42, 6, -20, 24], lL: [2, 3, 0, 4, -20, 0], lR: [62, 3, 0, 84, -10, 0] },
    { t: 1, r: [0, 0, .94, -84, 0, 0], sp: [19, 0, 0], nk: [6, 0, -14] },
    { t: 2, r: [0, 0, .94, -84, 0, 0], sp: [16, 0, 0], nk: [18, 0, 0] }],
  post(B, q) { fk(B, q, LK); const H = 45, K = 48, S = B.h / 1.8, at = (k, u) => lerp(LK[H + k], LK[K + k], u); for (const s of [1, -1]) handTo(B, q, s, at(0, .62) - .03 * S, at(1, .62) + s * .075 * S, at(2, .62) + .05 * S, 40, 30, 1); } },
  // from sitting (ouch) to standing on the good (left) leg: a hand on the grass, the good foot drawn in, up over it, the bad leg kept out in front
  getup: { dur: 1.2, ground: [0, .3], keys: [
    { t: 0, r: [0, 0, .13, -12, 0, 0], sp: [38, 0, 0], nk: [6, 0, 0], aL: [72, 4, -12, 28], aR: [72, 4, -12, 28], lL: [82, 14, 0, 14, -10, 0], lR: [118, 4, 0, 112, -10, 0] },
    { t: .3, r: [.02, .03, .14, 4, 8, 0], sp: [40, 6, 0], nk: [-12, 0, 0], aL: [10, 48, 0, 10], aR: [60, 14, -10, 40], fL: [.42, .075, 0, 7, 0], fR: [.7, -.2, .03, -12, -10] },
    { t: .62, r: [.17, .04, .5, 38, 8, 0], sp: [34, 4, 0], nk: [-26, 0, 0], aL: [40, 40, 0, 12], aR: [56, 12, -10, 30], fR: [.7, -.2, 0, -12, 0] },
    { t: .9, r: [.28, .05, .82, 22, 6, 0], sp: [24, 4, 0], nk: [-6, 0, 0], aL: [20, 34, 0, 34], aR: [40, 12, -10, 24], fR: [.56, -.15, .02, -13, 6] },
    { t: 1.2, r: [.32, .05, .955, 5, 4, 0], sp: [14, 4, 0], nk: [14, 0, 0], aL: [2, 16, -5, 24], aR: [18, 16, -20, 30], fR: [.46, -.135, 0, -14, 7] }],
  post(B, q, t) {
    const S = B.h / 1.8, w = smooth((t - .02) / .3) * (1 - smooth((t - .56) / .2)); handTo(B, q, 1, -.04 * S, .4 * S, .03, -30, 40, w, t < .3);
    const u = smooth((t - .85) / .35); if (u > 0) { limpSample(B, GAITS.limp, 0, { speed: 0 }, LS); LS[0] += UP_X * S; blend(q, LS, u, q); foot(B, q, 1, .42 * S, .075 * S, 0, 7, 0, true); setLast(-1, 0, 0, 0, 0, 0, false); }
  } },
  // the doctor: down on his right knee, the left hand steadies the leg, the can shaken and then sprayed (from SPRAY[0]; SPRAY repeats)
  spray: { dur: 3.2, keys: [
    { t: 0, r: [0, 0, .95, 6, 0, 0], sp: [6, 0, 0], fL: [.14, .12, 0, 6, 0], fR: [0, -.12, 0, -6, 0], aL: [10, 12, 0, 25], aR: [10, 12, 0, 40] },
    { t: .5, r: [-.06, 0, .5, 10, 0, 0], sp: [16, 0, 0], nk: [14, 0, 0], aL: [60, 8, 0, 20], aR: [50, 14, 0, 70], fL: [.24, .15, 0, 10, 0], lR: [6, 10, 0, 96, -45, 0] },
    { t: .85, r: [-.06, 0, .5, 10, 0, 0], sp: [18, 0, 0] },
    { t: 1.2, r: [-.06, 0, .5, 26, 0, 0], sp: [34, 0, -22], nk: [2, 0, 12], aR: [58, 10, 0, 40] },
    { t: 2.2, r: [-.06, 0, .5, 28, 0, 0], sp: [36, 0, -22], nk: [4, 0, 12] },
    { t: 3.2, r: [-.06, 0, .5, 26, 0, 0], sp: [34, 0, -22], nk: [2, 0, 12] }],
  post(B, q, t) {
    const w = smooth((t - .2) / .4), sh = smooth((t - .45) / .1) * (1 - smooth((t - 1) / .15)), sp = smooth((t - 1) / .2), a = TAU * (t - SPRAY[0]) / (SPRAY[1] - SPRAY[0]);
    handTo(B, q, 1, STEADY[0], STEADY[1], STEADY[2] + .3 * (1 - sp), 20, 30, w);
    handTo(B, q, -1, lerp(.42, CAN[0], sp) + .02 * sp * Math.sin(2 * a), lerp(-.3, CAN[1], sp) + .035 * sp * Math.sin(a), lerp(.95, CAN[2], sp) + .055 * sh * Math.sin(TAU * 5 * t), 0, 40, w);
  } },
  // the four lift the stretcher: down beside the pole (at his left), both hands on it, up; the far hand lets go at the end and he is a bearer
  hoist: { dur: .8, keys: [
    { t: 0, r: [-.08, 0, .46, 30, 4, 0], sp: [30, 6, 40], nk: [-20, 0, -20], aL: [30, 20, 0, 6], aR: [60, -10, 0, 10], fL: [.2, .1, 0, 6, 0], fR: [-.04, -.14, 0, -10, 32] },
    { t: .2, r: [-.06, 0, .5, 33, 4, 0], fR: [-.04, -.14, 0, -10, 28] },
    { t: .5, r: [-.02, 0, .74, 27, 2, 0], sp: [22, 6, 30], nk: [-14, 0, -14], fR: [-.04, -.14, 0, -10, 10] },
    { t: .8, r: [.04, 0, .955, 4, -3, 0], sp: [3, 0, 0], nk: [-4, 0, 0], aL: [0, 14, 0, 6], aR: [0, 20, 0, 24], fR: [.06, -.12, 0, -8, 0] }],
  post(B, q, t) { const z = poleZ(t / .8); handTo(B, q, 1, .02, .3, z, 0, 14, 1); handTo(B, q, -1, .34, .28, z, 0, 60, 1 - smooth((t - .5) / .3)); } },
  leap: { dur: 1, keys: [
    { t: 0, r: [0, 0, .95, 3, 0, 0], sp: [0, 0, 0], nk: [-6, 0, 0], aL: [100, 25, 0, 60], aR: [140, 20, 0, 60], fL: [0, .12, 0, 7, 0], fR: [0, -.12, 0, -7, 0] },
    { t: .2, r: [-.05, 0, .8, 14, 0, 0], sp: [10, 0, 0], nk: [-10, 0, 0], aL: [30, 25, 0, 60], aR: [60, 25, 0, 90] },
    { t: .33, r: [0, 0, .99, 2, 0, 0], sp: [-4, 0, 0], aL: [90, 30, 0, 60], aR: [150, 15, 0, 30], fL: [0, .12, 0, 7, 45], fR: [0, -.12, 0, -7, 45] },
    { t: .52, r: [0, 0, 1.32, -4, 0, 0], sp: [-10, 0, 0], nk: [-14, 0, 0], aL: [110, 35, 0, 55], aR: [172, 8, 0, 8], fL: [-.08, .13, .4, 7, 40], fR: [-.16, -.13, .48, -7, 45] },
    { t: .76, r: [0, 0, .84, 10, 0, 0], sp: [6, 0, 0], aL: [90, 30, 0, 60], aR: [150, 15, 0, 40], fL: [0, .12, 0, 7, 0], fR: [0, -.12, 0, -7, 0] },
    { t: 1, r: [0, 0, .95, 3, 0, 0], sp: [0, 0, 0], nk: [-6, 0, 0], aL: [100, 25, 0, 60], aR: [140, 20, 0, 60] }] },
  slide: { dur: 2.2, ball: t => t < .55 ? [2.3 - 1.2 * t, -.1, .11] : [1.64 + 7 * (t - .55), -.1 - 6 * (t - .55), .11], keys: [
    { t: 0, r: [0, 0, .92, 10, 0, 0], sp: [6, 0, 0], ...RUNARMS, fL: [.3, .1, 0, 0, 0], fR: [-.45, -.12, .15, -5, 40] },
    { t: .15, r: [.45, .1, .6, -5, 20, 10], sp: [10, 5, 0], nk: [-10, 0, 0], aL: [-20, 40, 0, 40], aR: [50, 40, 0, 50], fL: [.3, .1, 0, 10, 30], fR: [1.1, -.1, .25, -10, 0] },
    { t: .3, r: [1, .2, .16, -35, 35, 15], sp: [12, 10, -10], nk: [20, 0, 0], aL: [-40, 50, 0, 10], aR: [60, 60, 0, 40], lL: [40, 10, 30, 110, -20, 0], fR: [1.95, 0, .1, -20, -20] },
    { t: .75, r: [2, .25, .16, -35, 35, 15], fR: [2.95, .05, .08, -25, -20] },
    { t: 1.05, r: [2.05, .25, .14, -30, 40, 15], lL: [40, 10, 30, 110, -20, 0] },
    { t: 1.4, r: [2.05, .25, .52, 40, 10, 0], sp: [10, 0, 0], nk: [-15, 0, 0], aL: [20, 30, 0, 40], aR: [20, 30, 0, 40], lL: [-10, 5, 0, 100, -40, 0], fR: [2.5, .05, 0, 0, 0] },
    { t: 1.8, r: [2.3, .15, .86, 20, 0, 0], sp: [10, 0, 0], nk: [-5, 0, 0], fL: [2.15, .25, 0, 5, 30] },
    { t: 2.2, r: [2.4, .15, .96, 4, 0, 0], sp: [3, 0, 0], nk: [0, 0, 0], aL: [5, 12, 0, 20], aR: [5, 12, 0, 20], fL: [2.42, .26, 0, 7, 0], fR: [2.5, .05, 0, -7, 0] }] },
  // the last moment, a rolling ball: running after it he sits down on the folded left leg and slides on, the right foot brushes it along the line (the ball at .42), he turns over on his hand and stands
  slidein: { dur: 2.1, ball: t => [2.05 + .3 * (t - .42), -.16 + (t < .42 ? 0 : 1.6 * (t - .42)), .11], keys: [
    { t: 0, r: [0, 0, .92, 10, 0, 0], sp: [6, 0, 0], ...RUNARMS, fL: [.3, .1, 0, 0, 0], fR: [-.45, -.12, .15, -5, 40] },
    { t: .16, r: [.4, .04, .66, -4, 8, 0], sp: [14, 0, 0], nk: [6, 0, 0], aL: [-10, 45, 0, 35], aR: [30, 55, 0, 40], lL: [28, 10, 20, 95, -30, 0], fR: [.75, -.16, .2, -10, 10] },
    { t: .42, r: [1.1, .08, .17, -16, 22, 0], sp: [26, 0, -10], nk: [14, 0, 0], aL: [-45, 45, 0, 10], aR: [40, 85, 0, 30], lL: [48, 12, 40, 135, -30, 0], fR: [2, -.16, .07, -14, -8] },
    { t: .62, r: [1.5, .08, .17, -22, 26, 8], sp: [26, 0, 6], aL: [-50, 50, 0, 6], aR: [60, 70, 0, 30], fR: [2.42, .12, .16, 10, -12] },
    { t: .95, r: [1.7, .08, .17, -20, 40, 25], sp: [18, -6, 16], nk: [6, 0, -16], aL: [-20, 70, 0, 6], aR: [55, 20, 0, 40], lL: [44, 12, 40, 135, -30, 0], lR: [58, 0, 0, 62, -10, 0] },
    { t: 1.35, r: [1.75, .1, .5, 44, 14, 20], sp: [14, 0, 0], nk: [-20, 0, 0], aL: [74, 24, 0, 6], aR: [40, 24, 0, 30], lL: [40, 6, 0, 112, -40, 0], fR: [2.1, -.05, 0, 0, 0] },
    { t: 1.7, r: [1.95, .05, .86, 20, 0, 0], sp: [10, 0, 0], nk: [-5, 0, 0], aL: [20, 25, 0, 30], aR: [20, 25, 0, 30], fL: [1.8, .15, 0, 5, 30], fR: [2.1, -.05, 0, -4, 0] },
    { t: 2.1, r: [2.05, .02, .96, 4, 0, 0], sp: [3, 0, 0], nk: [0, 0, 0], aL: [5, 12, 0, 20], aR: [5, 12, 0, 20], fL: [2.06, .14, 0, 7, 0], fR: [2.1, -.1, 0, -7, 0] }] },
  // the hook on the goal line, a bouncing ball: a leap in the stride, the front leg goes up past the ball and the foot hooks it back (at .3); down on the back leg, on his side, on his belly (.6 s later), up
  hook: { dur: 1.85, ball: t => t < .3 ? [.55 + 1.5 * t, -.12, .72] : [1 - 9 * (t - .3), -.12 + 2 * (t - .3), .72 + 2.6 * (t - .3)], keys: [
    { t: 0, r: [0, 0, .92, 8, 0, 0], sp: [5, 0, 0], ...RUNARMS, fL: [.25, .1, 0, 5, 0], fR: [-.45, -.12, .2, -5, 40] },
    { t: .15, r: [.3, 0, 1, 2, 0, -4], sp: [6, 0, 6], nk: [8, 0, 0], aL: [40, 75, 0, 30], aR: [-20, 80, 0, 35], fL: [.05, .1, .04, 5, 48], lR: [62, 2, 0, 88, -8, 0] },
    { t: .3, r: [.7, 0, 1.1, -14, 0, -8], sp: [16, 0, 10], nk: [16, 0, 0], aL: [30, 118, 0, 24], aR: [-10, 108, 0, 28], lL: [-20, 8, 0, 48, -40, 0], fR: [1.5, -.12, .72, -5, -15] },
    { t: .4, r: [.95, 0, .95, -12, 4, 0], sp: [18, 0, 0], aL: [20, 105, 0, 24], aR: [0, 100, 0, 28], lL: [16, 10, 0, 62, -10, 0], lR: [66, 2, 0, 92, 15, 0] },
    { t: .54, r: [1.25, .05, .46, -14, 14, 8], sp: [24, 0, 0], nk: [8, 0, 0], aL: [-30, 75, 0, 20], aR: [30, 85, 0, 25], lL: [52, 12, 10, 124, 10, 0], lR: [62, 6, 0, 30, -10, 0] },
    { t: .7, r: [1.6, .1, .18, 10, 62, 20], sp: [18, 0, 0], nk: [-10, 0, 0], aL: [70, 60, 0, 40], aR: [60, 50, 0, 50], lL: [36, 8, 0, 80, -20, 0], lR: [40, 12, 0, 50, -20, 0] },
    { t: .92, r: [1.95, .1, .13, 86, 6, 10], sp: [-8, 0, 0], nk: [-38, 0, 0], aL: [125, 38, 0, 80], aR: [125, 38, 0, 80], lL: [0, 8, 0, 25, -40, 0], lR: [0, 8, 0, 12, -40, 0] },
    { t: 1.05, r: [2, .1, .12, 88, 0, 5] },
    { t: 1.3, r: [1.95, .05, .51, 88, 0, 0], sp: [0, 0, 0], nk: [-40, 0, 0], aL: [92, 12, 0, 5], aR: [92, 12, 0, 5], lL: [90, 5, 0, 90, -30, 0], lR: [90, 5, 0, 90, -30, 0] },
    { t: 1.52, r: [2, 0, .55, 8, 0, 0], sp: [10, 0, 0], nk: [-5, 0, 0], aL: [30, 20, 0, 40], aR: [10, 20, 0, 30], lL: [0, 5, 0, 95, -45, 0], fR: [2.45, -.11, 0, -7, 0] },
    { t: 1.85, r: [2.42, 0, .97, 3, 0, 0], sp: [3, 0, 0], nk: [0, 0, 0], aL: [5, 12, 0, 20], aR: [5, 12, 0, 20], fL: [2.45, .11, 0, 7, 0] }] },
  fall: { dur: 2.6, ground: [.7, 2.6], keys: [
    { t: 0, r: [0, 0, .9, 12, 0, 0], sp: [5, 0, 0], ...RUNARMS, fL: [.25, .09, 0, 5, 0], fR: [-.5, -.1, .2, -5, 40] },
    { t: .25, r: [.55, 0, .85, 35, 0, 0], sp: [20, 0, 0], nk: [-30, 0, 0], aL: [60, 40, 0, 30], aR: [60, 40, 0, 30], fL: [.25, .09, 0, 5, 50], fR: [.75, -.12, .1, -5, 0] },
    { t: .5, r: [1.1, 0, .55, 60, 0, 0], sp: [10, 0, 0], nk: [-40, 0, 0], aL: [100, 30, 0, 20], aR: [100, 30, 0, 20], fL: [.5, .1, .3, 5, 40], fR: [.8, -.12, 0, -5, 40] },
    { t: .75, r: [1.3, 0, .12, 88, 0, 0], sp: [-10, 0, 0], nk: [-45, 0, 0], aL: [130, 35, 0, 90], aR: [130, 35, 0, 90], lL: [0, 5, 0, 10, -40, 0], lR: [0, 5, 0, 30, -40, 0] },
    { t: 1.25, r: [1.3, 0, .12, 88, 0, 5], nk: [-40, 0, 20] },
    { t: 1.6, r: [1.25, 0, .51, 88, 0, 0], sp: [0, 0, 0], nk: [-40, 0, 0], aL: [92, 12, 0, 5], aR: [92, 12, 0, 5], lL: [90, 5, 0, 90, -30, 0], lR: [90, 5, 0, 90, -30, 0] },
    { t: 2, r: [1.3, 0, .55, 8, 0, 0], sp: [10, 0, 0], nk: [-5, 0, 0], aL: [30, 20, 0, 40], aR: [10, 20, 0, 30], lL: [0, 5, 0, 95, -45, 0], fR: [1.75, -.11, 0, -7, 0] },
    { t: 2.6, r: [1.72, 0, .97, 3, 0, 0], sp: [3, 0, 0], nk: [0, 0, 0], aL: [5, 12, 0, 20], aR: [5, 12, 0, 20], fL: [1.75, .11, 0, 7, 0] }] },
  'gk-dive': { dur: 2.5, ground: [.8, 2.2], ball: (t, H) => t < .55 ? toward([6, 2.3, 1.1], H(), t / .55) : H(), keys: [
    { t: 0, r: [0, 0, .82, 14, 0, 0], sp: [18, 0, 0], nk: [-30, 0, 0], aL: [45, 32, -10, 85], aR: [45, 32, -10, 85], fL: [0, .25, 0, 9, 12], fR: [0, -.25, 0, -9, 12] },
    { t: .15, r: [0, .1, .75, 10, 10, 0], fL: [0, .3, 0, 15, 10], fR: [0, -.2, 0, -10, 20], aL: [60, 50, 0, 50], aR: [60, 50, 0, 50] },
    { t: .35, r: [0, .65, .95, 5, 45, 0], sp: [10, 5, 0], nk: [-25, 15, 0], fL: [0, .3, 0, 15, 50], lR: [20, 25, 0, 40, -20, 0], aL: [20, 150, 0, 10], aR: [150, 20, 0, 10] },
    { t: .55, r: [0, 1.6, .85, 0, 80, 0], sp: [0, 10, 0], nk: [-10, 20, 0], aL: [10, 170, 0, 0], aR: [170, 15, 0, 0], lL: [10, 10, 0, 20, -30, 0], lR: [20, 25, 0, 30, -30, 0] },
    { t: .8, r: [0, 2, .2, 0, 85, 0], sp: [20, 0, 0], nk: [10, 0, 0], aL: [80, 40, 0, 110], aR: [80, 20, 0, 110], lL: [40, 5, 0, 60, -20, 0], lR: [45, 10, 0, 70, -20, 0] },
    { t: 1.3, r: [0, 2, .2, 5, 85, 0], sp: [25, 0, 0] },
    // getting up like a keeper, not a spring (the user, 2026-12-23, and the video «How Goalkeepers Get Up FAST» the user sent): from his side the top leg kicks over,
    // the knees come under him, he sits up on his hip with one hand on the grass (the other keeps the ball at his chest), a crouch on his feet, his set stance, up
    { t: 1.45, r: [0, 2, .22, 5, 60, 0], sp: [15, 0, 0], nk: [-20, 0, 0], aL: [70, 40, 0, 20], aR: [40, 20, 0, 100], lL: [55, 25, 0, 95, -20, 0], lR: [30, 10, 0, 100, -20, 0] },   // the top knee comes up and over a little: it brings the body round (not a leg over his head)
    { t: 1.65, r: [0, 2, .16, -5, 25, 0], sp: [30, 0, 0], nk: [-15, 0, 0], aL: [35, 45, 0, 10], aR: [40, 20, 0, 100], fL: [.45, 2.25, 0, 10, 0], fR: [-.2, 1.85, 0, -25, 0] },   // sitting up on his hip, a hand on the grass, the top knee up (the frames the user sent)
    { t: 1.85, r: [0, 2.05, .5, 40, 15, 0], sp: [20, 0, 0], nk: [-30, 0, 0], aL: [80, 15, 0, 10], aR: [40, 20, 0, 100], fL: [.1, 2.25, 0, 10, 0], fR: [-.05, 1.88, 0, -10, 0] },
    { t: 2.2, r: [0, 2.05, .82, 14, 0, 0], sp: [18, 0, 0], nk: [-30, 0, 0], aL: [45, 32, -10, 85], aR: [45, 32, -10, 85], fL: [0, 2.3, 0, 9, 12], fR: [0, 1.8, 0, -9, 12] },
    { t: 2.5, r: [0, 2.05, .96, 5, 0, 0], sp: [8, 0, 0], nk: [0, 0, 0], aL: [40, 25, 0, 120], aR: [40, 25, 0, 120], fL: [0, 2.16, 0, 7, 0], fR: [0, 1.94, 0, -7, 0] }] },
  // down at a man's feet, to his left (the user, 2026-12-25: «he does not close his arms»): set low, hands by the shins; down on his side across the ball's way, hands first;
  // the arms close round it, chin and knees over it; then up on his knees, a foot, standing, both arms on the ball all the way
  'gk-smother': { dur: 2.1, ground: [.26, 1.05], ball: (t, H) => t < .28 ? toward([1.6, .5, .11], H(), t / .28) : H(), keys: [
    { t: 0, r: [0, 0, .74, 20, 0, 0], sp: [26, 0, 0], nk: [-34, 0, 0], aL: [30, 24, 0, 14], aR: [30, 24, 0, 14], fL: [0, .27, 0, 12, 12], fR: [0, -.27, 0, -12, 12] },
    { t: .14, r: [0, .1, .42, 22, 38, 0], sp: [30, 6, 0], nk: [-30, 0, 0], aL: [84, 26, 0, 12], aR: [92, -16, 0, 18], lL: [70, 20, 0, 112, -20, 0], lR: [42, 18, 0, 76, -20, 0] },
    { t: .28, r: [0, .2, .17, 8, 84, 0], sp: [24, 4, 0], nk: [-18, 8, 0], aL: [98, 6, 0, 14], aR: [102, -28, 0, 22], lL: [48, 6, 0, 66, -20, 0], lR: [40, 14, 0, 62, -20, 0] },
    { t: .48, r: [0, .2, .17, 8, 86, 0], sp: [44, 0, 0], nk: [30, 0, 0], aL: [58, 4, -34, 108], aR: [58, 4, -34, 108], lL: [88, 4, 0, 104, -20, 0], lR: [98, 6, 0, 112, -20, 0] },
    { t: 1.05, r: [0, .2, .17, 10, 84, 0], sp: [46, 0, 0], nk: [32, 0, 0] },
    { t: 1.4, r: [0, .15, .5, 30, 10, 0], sp: [30, 0, 0], nk: [0, 0, 0], aL: [20, 6, -20, 98], aR: [20, 6, -20, 98], lL: [34, 10, 0, 98, -45, 0], lR: [34, 10, 0, 98, -45, 0] },
    { t: 1.7, r: [.05, .05, .58, 18, 0, 0], sp: [22, 0, 0], nk: [-8, 0, 0], aL: [0, 7, -16, 90], aR: [0, 7, -16, 90], fL: [.36, .14, 0, 8, 0], lR: [8, 8, 0, 100, -45, 0] },
    { t: 2.1, r: [.2, 0, .96, 4, 0, 0], sp: [6, 0, 0], nk: [0, 0, 0], aL: [-12, 8, -14, 78], aR: [-12, 8, -14, 78], fL: [.34, .12, 0, 8, 0], fR: [.16, -.13, 0, -8, 0] }] },
  'gk-catch': { dur: 1.3, ball: (t, H) => t < .3 ? toward([3, 0, 1.2], H(), t / .3) : H(), keys: [
    { t: 0, r: [0, 0, .82, 14, 0, 0], sp: [18, 0, 0], nk: [-30, 0, 0], aL: [45, 32, -10, 85], aR: [45, 32, -10, 85], fL: [0, .2, 0, 9, 12], fR: [0, -.2, 0, -9, 12] },
    { t: .28, r: [.05, 0, .86, 12, 0, 0], sp: [8, 0, 0], nk: [-10, 0, 0], aL: [78, 12, -20, 28], aR: [78, 12, -20, 28] },
    { t: .5, r: [0, 0, .85, 12, 0, 0], sp: [22, 0, 0], nk: [15, 0, 0], aL: [0, 6, -12, 92], aR: [0, 6, -12, 92] },
    { t: .85, r: [0, 0, .92, 8, 0, 0], sp: [14, 0, 0], nk: [5, 0, 0], aL: [-10, 8, -14, 84], aR: [-10, 8, -14, 84], fL: [.05, .15, 0, 9, 0], fR: [-.02, -.15, 0, -9, 0] },
    { t: 1.3, r: [0, 0, .97, 3, 0, 0], sp: [6, 0, 0], nk: [0, 0, 0], aL: [-12, 8, -14, 78], aR: [-12, 8, -14, 78], fL: [.05, .12, 0, 9, 0], fR: [-.02, -.12, 0, -9, 0] }] },
  // the overarm throw: the ball back beside his head, the other arm points, a long step, the arm comes over (release at .4)
  'gk-throw': { dur: 1.1, ball: (t, H) => t < .4 ? H() : [.6 + 16 * (t - .4), -.2, 2.05 + 4 * (t - .4) - 4.9 * (t - .4) * (t - .4)], keys: [
    { t: 0, r: [0, 0, .95, 4, 0, 0], sp: [6, 0, 0], aL: [-10, 8, -14, 84], aR: [-10, 8, -14, 84], fL: [.05, .12, 0, 9, 0], fR: [-.02, -.12, 0, -9, 0] },
    { t: .22, r: [-.08, 0, .92, -6, 0, -35], sp: [-6, 0, -15], nk: [0, 0, 35], aL: [80, 20, 0, 15], aR: [-10, 95, 70, 70], fL: [.35, .12, .15, 0, -5], fR: [-.1, -.13, 0, -40, 0] },
    { t: .4, r: [.2, 0, .88, 12, 0, 10], sp: [10, 0, 15], nk: [-5, 0, 0], aL: [10, 40, 0, 50], aR: [150, 25, 0, 20], fL: [.55, .12, 0, 5, 0], fR: [-.1, -.13, 0, -20, 35] },
    { t: .6, r: [.32, 0, .86, 24, 0, 20], sp: [22, 0, 20], nk: [-20, 0, -10], aL: [-25, 30, 0, 50], aR: [55, -10, 0, 25], fR: [0, -.13, .12, -10, 45] },
    { t: 1.1, r: [.4, 0, .95, 5, 0, 0], sp: [6, 0, 0], nk: [0, 0, 0], aL: [2, 12, 0, 20], aR: [2, 12, 0, 20], fR: [.35, -.13, 0, -7, 0] }] },
  // putting the ball down with both hands (a set piece, a goal kick)
  place: { dur: .9, keys: [
    { t: 0, r: [0, 0, .92, 12, 0, 0], sp: [15, 0, 0], nk: [10, 0, 0], aL: [35, 10, 0, 40], aR: [35, 10, 0, 40], fL: [.02, .14, 0, 9, 0], fR: [-.2, -.14, 0, -9, 25] },
    { t: .3, r: [-.08, 0, .56, 40, 0, 0], sp: [38, 0, 0], nk: [-5, 0, 0], aL: [70, 6, -8, 8], aR: [70, 6, -8, 8] },
    { t: .55, r: [-.08, 0, .56, 40, 0, 0] },
    { t: .9, r: [-.05, 0, .95, 6, 0, 0], sp: [6, 0, 0], nk: [0, 0, 0], aL: [4, 12, 0, 18], aR: [4, 12, 0, 18] }] },
  'gk-roll': { dur: 1.4, ball: (t, H) => t < .65 ? H() : [1.1 + 9 * (t - .65), -.2, .11], keys: [
    { t: 0, r: [0, 0, .95, 5, 0, 0], aL: [40, 25, 0, 120], aR: [40, 25, 0, 120] },
    { t: .15, r: [.1, 0, .92, 10, 0, 5], fL: [.3, .13, .12, 7, -10], aL: [45, 25, 0, 80], aR: [-20, 25, 0, 20] },
    { t: .32, r: [.25, 0, .84, 20, 0, 10], sp: [20, 0, 10], fL: [.62, .13, 0, 7, 0], fR: [0, -.11, 0, -7, 20], aL: [50, 25, 0, 30], aR: [-55, 20, 0, 10] },
    { t: .65, r: [.45, 0, .62, 35, 0, -5], sp: [35, 0, -10], nk: [-25, 0, 0], fR: [0, -.11, 0, -7, 45], aL: [20, 50, 0, 30], aR: [50, 10, 0, 5] },
    { t: 1, r: [.45, 0, .7, 25, 0, -10], aR: [110, 10, 0, 10] },
    { t: 1.4, r: [.32, 0, .95, 3, 0, 0], sp: [3, 0, 0], nk: [0, 0, 0], aL: [5, 14, 0, 20], aR: [5, 14, 0, 20], fR: [0, -.11, 0, -7, 0] }] },
  // the keeper's other dives (the user, 2026-12-26: his hands go where the ball will pass). The same moments as gk-dive: take-off .15, full stretch .55, on the grass .8; from there they are gk-dive's own keys (added below).
  // a low ball: no leap, the near knee gives way and he goes down along the grass on his side
  'gk-dlow': { dur: 2.5, ground: [.45, 2.2], keys: [
    { t: 0, r: [0, 0, .82, 14, 0, 0], sp: [18, 0, 0], nk: [-30, 0, 0], aL: [45, 32, -10, 85], aR: [45, 32, -10, 85], fL: [0, .25, 0, 9, 12], fR: [0, -.25, 0, -9, 12] },
    { t: .15, r: [0, .15, .6, 16, 20, 0], sp: [22, 4, 0], fL: [0, .34, 0, 20, 14], fR: [0, -.2, 0, -10, 30], aL: [55, 50, 0, 20], aR: [70, 5, 0, 25] },
    { t: .35, r: [0, .6, .32, 8, 60, 0], sp: [16, 8, 0], nk: [-24, 10, 0], lL: [35, 20, 0, 92, -20, 0], lR: [12, 26, 0, 30, -35, 0], aL: [35, 135, 0, 8], aR: [125, 5, 0, 12] },
    { t: .55, r: [0, 1.4, .18, 2, 86, 0], sp: [8, 6, 0], nk: [-16, 14, 0], lL: [28, 8, 0, 55, -30, 0], lR: [8, 26, 0, 18, -35, 0], aL: [12, 166, 0, 4], aR: [164, 8, 0, 6] }] },
  // a high one: he loads the near leg and goes up and across, the far hand on top
  'gk-dhigh': { dur: 2.5, ground: [.82, 2.2], keys: [
    { t: 0, r: [0, 0, .82, 14, 0, 0], sp: [18, 0, 0], nk: [-30, 0, 0], aL: [45, 32, -10, 85], aR: [45, 32, -10, 85], fL: [0, .25, 0, 9, 12], fR: [0, -.25, 0, -9, 12] },
    { t: .15, r: [0, .12, .7, 8, 10, 0], sp: [8, 10, 0], fL: [0, .28, 0, 15, 14], fR: [0, -.18, 0, -10, 30], aL: [70, 45, 0, 40], aR: [80, 10, 0, 40] },
    { t: .35, r: [0, .5, 1.04, 0, 28, 0], sp: [0, 12, 0], nk: [-20, 10, 0], fL: [0, .3, 0, 15, 62], lR: [42, 22, 0, 62, -30, 0], aL: [60, 115, 0, 20], aR: [158, 8, 0, 14] },
    { t: .55, r: [0, 1.1, 1.2, -4, 50, 0], sp: [-6, 12, 0], nk: [-14, 14, 0], lL: [-6, 8, 0, 14, -40, 0], lR: [26, 26, 0, 45, -35, 0], aL: [20, 138, 0, 14], aR: [174, 6, 0, 3] },
    { t: .7, r: [0, 1.6, .74, 0, 76, 0], sp: [6, 6, 0], aL: [40, 130, 0, 30], aR: [120, 10, 0, 30], lL: [16, 8, 0, 30, -30, 0], lR: [36, 20, 0, 50, -30, 0] }] },
  // on his feet: a low ball at him. One knee down beside the other heel, both hands behind the ball on the grass (.2); it rolls up his arms to his chest, and up
  'gk-scoop': { dur: 1.3, keys: [
    { t: 0, r: [0, 0, .82, 14, 0, 0], sp: [18, 0, 0], nk: [-30, 0, 0], aL: [45, 32, -10, 60], aR: [45, 32, -10, 60], fL: [0, .2, 0, 9, 12], fR: [0, -.2, 0, -9, 12] },
    { t: .2, r: [-.05, 0, .5, 34, 0, 0], sp: [40, 0, 0], nk: [-30, 0, 0], aL: [66, 2, -10, 4], aR: [66, 2, -10, 4], fL: [.16, .16, 0, 14, 0], lR: [14, 16, 0, 104, -45, 0] },
    { t: .34, r: [-.05, 0, .5, 32, 0, 0], sp: [44, 0, 0], nk: [-10, 0, 0], aL: [56, 2, -20, 30], aR: [56, 2, -20, 30] },
    { t: .62, r: [-.03, 0, .52, 18, 0, 0], sp: [34, 0, 0], nk: [6, 0, 0], aL: [10, 6, -16, 96], aR: [10, 6, -16, 96] },
    { t: .8, r: [0, 0, .56, 14, 0, 0], sp: [24, 0, 0], nk: [-4, 0, 0], aL: [-4, 7, -14, 88], aR: [-4, 7, -14, 88] },
    { t: 1.3, r: [.12, 0, .96, 4, 0, 0], sp: [6, 0, 0], nk: [0, 0, 0], aL: [-12, 8, -14, 78], aR: [-12, 8, -14, 78], fL: [.16, .13, 0, 9, 0], fR: [.05, -.13, 0, -9, 0] }] },
  // on his feet, over his head: up off one leg, the other knee raised, both arms straight up (.22); then the arms come down with it, or without
  'gk-high': { dur: 1.1, keys: [
    { t: 0, r: [0, 0, .82, 14, 0, 0], sp: [18, 0, 0], nk: [-30, 0, 0], aL: [45, 32, -10, 85], aR: [45, 32, -10, 85], fL: [0, .2, 0, 9, 12], fR: [0, -.2, 0, -9, 12] },
    { t: .22, r: [.05, 0, 1.03, 2, 0, 0], sp: [-4, 0, 0], nk: [-34, 0, 0], aL: [164, 12, 0, 12], aR: [164, 12, 0, 12], lL: [2, 4, 0, 4, -42, 0], lR: [62, 8, 0, 84, -20, 0] },
    { t: .42, r: [.05, 0, 1.02, 3, 0, 0], sp: [0, 0, 0], nk: [-26, 0, 0], aL: [140, 14, 0, 40], aR: [140, 14, 0, 40], lL: [4, 5, 0, 8, -35, 0], lR: [40, 8, 0, 60, -25, 0] },
    { t: .66, r: [.03, 0, .8, 12, 0, 0], sp: [18, 0, 0], nk: [0, 0, 0], aL: [20, 14, -10, 100], aR: [20, 14, -10, 100], fL: [.05, .15, 0, 9, 6], fR: [0, -.16, 0, -9, 10] },
    { t: 1.1, r: [0, 0, .96, 4, 0, 0], sp: [6, 0, 0], nk: [0, 0, 0], aL: [-6, 9, -12, 80], aR: [-6, 9, -12, 80], fL: [.05, .13, 0, 9, 0], fR: [0, -.13, 0, -9, 0] }] },
  'throw-in': { dur: 1.3, ball: (t, H) => t < .8 ? H() : (u => [.3 + 10 * u, 0, 2.15 + 4 * u - 4.9 * u * u])(t - .8), keys: [
    { t: 0, r: [0, 0, .96, 3, 0, 0], aL: [60, 15, 0, 100], aR: [60, 15, 0, 100], fL: [.25, .12, 0, 5, 0], fR: [-.2, -.12, 0, -5, 25] },
    { t: .35, r: [-.05, 0, .94, -5, 0, 0], sp: [-20, 0, 0], nk: [-10, 0, 0], aL: [165, 20, 0, 110], aR: [165, 20, 0, 110] },
    { t: .55, r: [-.1, 0, .92, -8, 0, 0], sp: [-28, 0, 0], aL: [175, 20, 0, 130], aR: [175, 20, 0, 130] },
    { t: .8, r: [.08, 0, .93, 8, 0, 0], sp: [15, 0, 0], nk: [5, 0, 0], aL: [125, 15, 0, 20], aR: [125, 15, 0, 20] },
    { t: 1.3, r: [.08, 0, .95, 6, 0, 0], sp: [20, 0, 0], aL: [80, 15, 0, 20], aR: [80, 15, 0, 20] }] },
  // knocked over in a clash (the engine picks by the side of the blow): on to his back — he sits down into it, the hands behind him, rolls up over a knee
  fallback: { dur: 2.6, ground: [.6, 2.2], keys: [
    { t: 0, r: [0, 0, .9, 0, 0, 0], sp: [-4, 0, 0], ...RUNARMS, fL: [.2, .1, 0, 5, 0], fR: [-.2, -.12, .1, -5, 20] },
    { t: .18, r: [-.2, 0, .76, -24, 0, 0], sp: [14, 0, 0], nk: [24, 0, 0], aL: [40, 60, 0, 30], aR: [40, 60, 0, 30], fL: [.28, .13, .06, 8, -10], fR: [.05, -.14, 0, -8, 0] },
    { t: .38, r: [-.45, 0, .34, -46, 0, 0], sp: [26, 0, 0], nk: [30, 0, 0], aL: [-45, 45, 0, 20], aR: [-45, 45, 0, 20], lL: [72, 10, 0, 50, -10, 0], lR: [58, 10, 0, 62, -20, 0] },
    { t: .6, r: [-.6, 0, .14, -80, 0, 0], sp: [14, 0, 0], nk: [30, 0, 0], aL: [-10, 70, 0, 35], aR: [-10, 70, 0, 35], lL: [58, 12, 0, 60, -20, 0], lR: [30, 10, 0, 55, -20, 0] },
    { t: .8, r: [-.6, 0, .13, -86, 0, 0], sp: [6, 0, 0], nk: [18, 0, 0], aL: [10, 60, 0, 60], aR: [10, 60, 0, 60], lL: [48, 14, 0, 80, -10, 0], lR: [18, 10, 0, 40, -20, 0] },
    { t: 1.25, r: [-.6, 0, .13, -84, 0, 0], nk: [24, 0, 0] },
    { t: 1.6, r: [-.55, 0, .18, -28, 0, 0], sp: [40, 0, 0], nk: [6, 0, 0], aL: [-42, 35, 0, 20], aR: [-42, 35, 0, 20], lL: [75, 12, 0, 95, 0, 0], lR: [64, 10, 0, 100, -10, 0] },
    { t: 2, r: [-.35, 0, .52, 26, 0, 0], sp: [30, 0, 0], nk: [-15, 0, 0], aL: [30, 30, 0, 40], aR: [-10, 30, 0, 20], fL: [-.1, .16, 0, 5, 0], lR: [0, 8, 0, 100, -45, 0] },
    { t: 2.6, r: [-.1, 0, .95, 5, 0, 0], sp: [4, 0, 0], nk: [0, 0, 0], aL: [5, 14, 0, 20], aR: [5, 14, 0, 20], fL: [-.02, .12, 0, 5, 0], fR: [-.12, -.12, 0, -5, 0] }] },
  // … on to his left side: the hip, then the shoulder, an arm out under him; up over that hip
  fallside: { dur: 2.6, ground: [.65, 2.2], keys: [
    { t: 0, r: [0, 0, .9, 10, 0, 0], sp: [5, 0, 0], ...RUNARMS, fL: [.2, .1, 0, 5, 0], fR: [-.3, -.1, .15, -5, 35] },
    { t: .2, r: [.05, .24, .78, 14, 28, 0], sp: [8, -8, 0], nk: [-10, -14, 0], aL: [35, 80, 0, 20], aR: [20, 85, 0, 30], fL: [.12, .08, 0, 5, 10], fR: [.05, .18, .16, 0, 20] },
    { t: .42, r: [.08, .55, .42, 14, 62, 0], sp: [12, 6, 0], nk: [-10, -22, 0], aL: [40, 100, 0, 15], aR: [30, 60, 0, 40], lL: [35, 0, 0, 55, -20, 0], lR: [22, 26, 0, 40, -20, 0] },
    { t: .65, r: [.1, .75, .18, 6, 84, 0], sp: [14, 0, 0], nk: [-4, -12, 0], aL: [70, 90, 0, 50], aR: [55, 10, 0, 70], lL: [38, 4, 0, 60, -20, 0], lR: [28, 12, 0, 45, -20, 0] },
    { t: 1.25, r: [.1, .75, .17, 8, 86, 0], sp: [22, 0, 0], nk: [6, 0, 0], aL: [75, 80, 0, 80], aR: [50, 12, 0, 80], lL: [46, 4, 0, 75, -20, 0], lR: [40, 10, 0, 70, -20, 0] },
    { t: 1.6, r: [.1, .78, .17, 0, 34, 0], sp: [28, 0, 0], nk: [-10, 0, 0], aL: [30, 50, 0, 12], aR: [45, 20, 0, 70], fL: [.45, 1.0, 0, 10, 0], fR: [-.2, .6, 0, -25, 0] },
    { t: 1.95, r: [.1, .82, .52, 36, 10, 0], sp: [18, 0, 0], nk: [-25, 0, 0], aL: [60, 20, 0, 10], aR: [40, 20, 0, 60], fL: [.12, 1.02, 0, 10, 0], fR: [-.05, .66, 0, -10, 10] },
    { t: 2.6, r: [.1, .82, .95, 5, 0, 0], sp: [5, 0, 0], nk: [0, 0, 0], aL: [5, 14, 0, 20], aR: [5, 14, 0, 20], fL: [.12, .94, 0, 7, 0], fR: [0, .7, 0, -7, 0] }] },
  // he does not go down: a knee and a hand on the grass, and on
  knee: { dur: .8, keys: [
    { t: 0, r: [0, 0, .88, 16, 0, 0], sp: [8, 0, 0], ...RUNARMS, fL: [.3, .1, 0, 5, 0], fR: [-.4, -.1, .15, -5, 40] },
    { t: .2, r: [.05, 0, .55, 42, 0, 8], sp: [34, 0, 8], nk: [-46, 0, 0], aL: [-35, 55, 0, 45], aR: [74, 14, 0, 6], fL: [.42, .14, 0, 8, 0], lR: [0, 8, 0, 92, -45, 0] },
    { t: .4, r: [.1, 0, .54, 42, 0, 8], sp: [34, 0, 8], nk: [-46, 0, 0], aL: [-30, 60, 0, 45], aR: [72, 14, 0, 6], fL: [.38, .14, 0, 8, 0], lR: [-2, 8, 0, 94, -45, 0] },
    { t: .6, r: [.15, 0, .74, 30, 0, 0], sp: [18, 0, 0], nk: [-28, 0, 0], aL: [10, 40, 0, 60], aR: [10, 40, 0, 50], fL: [.05, .12, 0, 5, 20], fR: [.4, -.12, .05, -5, 0] },
    { t: .8, r: [.2, 0, .88, 14, 0, 0], sp: [8, 0, 0], nk: [-8, 0, 0], aL: [35, 14, 0, 80], aR: [-30, 14, 0, 80], fL: [-.3, .1, .15, 5, 40], fR: [.35, -.1, 0, -5, 0] }] },
};
const KEYDEF = { r: [0, 0, .97, 0, 0, 0], sp: [0, 0, 0], nk: [0, 0, 0], aL: [5, 10, 0, 15], aR: [5, 10, 0, 15], fL: [0, .11, 0, 7, 0], fR: [0, -.11, 0, -7, 0] };
for (const n in ACTIONS) {   // fill each key from the one before
  let prev = KEYDEF;
  ACTIONS[n].keys = ACTIONS[n].keys.map(k => {
    const o = { t: k.t };
    for (const f of ['r', 'sp', 'nk', 'aL', 'aR']) o[f] = k[f] || prev[f];
    for (const s of ['L', 'R']) {
      if (k['f' + s]) o['f' + s] = k['f' + s]; else if (k['l' + s]) o['l' + s] = k['l' + s];
      else if (prev['f' + s]) o['f' + s] = prev['f' + s]; else o['l' + s] = prev['l' + s];
    }
    return (prev = o);
  });
}
for (const n of ['gk-dlow', 'gk-dhigh']) ACTIONS[n].keys.push(...ACTIONS['gk-dive'].keys.filter(k => k.t >= .8));   // down and up again: one way for every dive
const qa = new Float64Array(N), qb = new Float64Array(N);
function keyRoot(B, k, q) {
  const sc = B.h / 1.8, r = k.r;
  q[0] = r[0] * sc; q[1] = r[1] * sc; q[2] = r[2] * B.hipH; q[3] = r[3]; q[4] = r[4]; q[5] = r[5];
}
function keyLeg(B, k, s, q) {   // a key's leg as angles (IK when the key gives a foot target)
  const f = k[s > 0 ? 'fL' : 'fR'], b = s > 0 ? 20 : 26, sc = B.h / 1.8;
  if (f) legIK(B, q, s, f[0] * sc, f[1] * sc, f[2] * sc, f[3], f[4]);
  else { const l = k[s > 0 ? 'lL' : 'lR']; for (let i = 0; i < 6; i++) q[b + i] = l[i]; }
}
function keySample(B, c, t, o, q) {
  const K = c.keys, sc = B.h / 1.8;
  t = clamp(t, 0, c.dur);
  let i = 0;
  while (i < K.length - 2 && t > K[i + 1].t) i++;
  const a = K[i], b = K[i + 1], u = smooth((t - a.t) / (b.t - a.t));
  q.fill(0);
  for (let j = 0; j < 6; j++) q[j] = lerp(a.r[j], b.r[j], u);
  q[0] *= sc; q[1] *= sc; q[2] *= B.hipH;
  for (let j = 0; j < 3; j++) { q[6 + j] = lerp(a.sp[j], b.sp[j], u); q[9 + j] = lerp(a.nk[j], b.nk[j], u); }
  for (let j = 0; j < 4; j++) { q[12 + j] = lerp(a.aL[j], b.aL[j], u); q[16 + j] = lerp(a.aR[j], b.aR[j], u); }
  for (let s = 1; s >= -1; s -= 2) {
    const fn = s > 0 ? 'fL' : 'fR', fa = a[fn], fb = b[fn], bi = s > 0 ? 20 : 26;
    if (fa && fb) {   // both keys place the foot: move the target and solve, so a planted foot stays put
      const x = lerp(fa[0], fb[0], u) * sc, y = lerp(fa[1], fb[1], u) * sc, z = lerp(fa[2], fb[2], u) * sc;
      foot(B, q, s, x, y, z, lerp(fa[3], fb[3], u), lerp(fa[4], fb[4], u), z < .005 && fa[2] === 0 && fb[2] === 0);
    } else {   // otherwise blend the two keys' joint angles
      keyRoot(B, a, qa); keyLeg(B, a, s, qa); keyRoot(B, b, qb); keyLeg(B, b, s, qb);
      for (let j = 0; j < 6; j++) q[bi + j] = lerp(qa[bi + j], qb[bi + j], u);
      setLast(s, 0, 0, 0, 0, 0, false);
    }
  }
  return q;
}

// ---------- the clip list ----------
const CLIPS = {};
for (const n of ['idle']) CLIPS[n] = { kind: 'stand', c: STANDS[n] };
for (const n of ['walk', 'jog', 'run', 'sprint', 'jockey', 'backpedal', 'turn', 'dribble', 'stagger', 'limp', 'limpHelp', 'helper', 'bear']) CLIPS[n] = { kind: 'gait', c: GAITS[n] };
for (const n of ['pass', 'shot', 'curl', 'trivela', 'knuckle', 'chip', 'lofted', 'cross', 'header', 'chest', 'tackle', 'bodyin', 'cut', 'pull', 'chop', 'croq', 'step', 'feint', 'snake', 'roul', 'sole', 'stamp', 'hop', 'thigh', 'trap', 'reach', 'kneel', 'dhead', 'overhead', 'hitface', 'hitbelly', 'hitchest', 'hitback', 'hitleg', 'hitthigh', 'brace', 'flinch', 'duck', 'wall', 'wallduck', 'knees', 'leap', 'sit', 'ouch', 'stretched', 'stretchleg', 'getup', 'spray', 'hoist', 'slide', 'slidein', 'hook', 'gk-k', 'gk-split']) CLIPS[n] = { kind: 'keys', c: ACTIONS[n] };
CLIPS.shoulder = { kind: 'gait', c: GAITS.shoulder };
CLIPS.fall = { kind: 'keys', c: ACTIONS.fall };
for (const n of ['fallback', 'fallside', 'knee']) CLIPS[n] = { kind: 'keys', c: ACTIONS[n] };
CLIPS['gk-ready'] = { kind: 'stand', c: STANDS['gk-ready'] };
for (const n of ['gk-dive', 'gk-dlow', 'gk-dhigh', 'gk-scoop', 'gk-high', 'gk-smother', 'gk-catch', 'gk-roll', 'gk-throw', 'place', 'throw-in']) CLIPS[n] = { kind: 'keys', c: ACTIONS[n] };
CLIPS.celebrate = { kind: 'gait', c: GAITS.celebrate };
CLIPS.protest = { kind: 'stand', c: STANDS.protest };
const NAMES = Object.keys(CLIPS);

function isCycle(name) { return CLIPS[name].kind !== 'keys'; }
// period of a cycle (s), or the length of an action
function period(B, name, o) {
  const cl = CLIPS[name];
  if (cl.kind === 'keys') return cl.c.dur;
  if (cl.kind === 'stand') return cl.c.period;
  const g = gaitParams(B, cl.c, o); return g.T * g.k;
}
// the default speed of a clip (m/s; rad/s for the turn), or null
function speedOf(name) { const cl = CLIPS[name]; return cl.kind === 'gait' ? cl.c.v : null; }
// sample: the pose of a clip at time t (cycles repeat; actions hold their last pose). o = {speed, side, acc, lat, w}.
// side −1 mirrors (a left-footed kick, a dive to the right; for a turn, turning right).
function sample(B, name, t, o, out) {
  out = out || new Float64Array(N);
  const cl = CLIPS[name];
  if (cl.kind === 'gait') gaitSample(B, cl.c, t, o, out);
  else if (cl.kind === 'stand') standSample(B, cl.c, t, o, out);
  else { keySample(B, cl.c, t, o, out); if (cl.c.post) cl.c.post(B, out, clamp(t, 0, cl.c.dur)); }
  if (o && o.side < 0) { mirror(out, out); for (let i = 0; i < 6; i++) { const a = LAST[i]; LAST[i] = LAST[i + 6]; LAST[i + 6] = a; } LAST[1] = -LAST[1]; LAST[7] = -LAST[7]; LAST[3] = -LAST[3]; LAST[9] = -LAST[9]; }
  return out;
}
// where the body origin has moved by time t in a cycle (body frame at t = 0): [x, y, yaw°]
function travel(B, name, t, o) {
  const cl = CLIPS[name];
  if (cl.kind !== 'gait') return [0, 0, 0];
  const g = gaitParams(B, cl.c, o), r = [0, 0, 0];
  anchor(g, t, 0, 0, r);
  if (o && o.side < 0) { r[1] = -r[1]; r[2] = -r[2]; }
  return r;
}
// where the ball is in the body frame (metres), if the clip shows one; hands() = the point between his hands
function ball(B, name, t, o, hands) {
  const cl = CLIPS[name], sc = B.h / 1.8;
  let r = null;
  if (cl.kind === 'keys' && cl.c.ball) {
    r = cl.c.ball(clamp(t, 0, cl.c.dur), () => { const h = hands(); return [h[0] / sc, h[1] / sc, h[2] / sc]; });
    r = [r[0] * sc, r[1] * sc, r[2] * sc];
  } else if (cl.c.touch) {   // dribble: the ball leaves the right foot at the touch and comes back to it by the next one
    const g = gaitParams(B, cl.c, o), touch = g.duty + .725 * (1 - g.duty), u = (((t / g.T + .5 - touch) / g.k) % 1 + 1) % 1;
    const D = (g.v > 6.5 ? 1.6 : .55) * sc;
    r = [.42 * sc + D * Math.sin(Math.PI * u), -.1 * sc, .11];
  }
  if (r && o && o.side < 0) r[1] = -r[1];
  return r;
}

// ---------- animator: crossfades between clips and keeps planted feet on their spot of the grass ----------
// const a = new Body.Anim(B); each frame: a.play(name, {speed, side}); q = a.update(dt, {x, y, yaw}); Body.solve(B, q, place, sk)
function Anim(B) {
  this.B = B; this.name = null; this.t = 0; this.ph = 0; this.q = new Float64Array(N); this.from = new Float64Array(N);
  this.own = (Anim.n = (Anim.n || 0) + .618) % 1;   // where in a standing loop he begins, so that a line of men never moves as one
  this.bt = 0; this.bd = .15; this.lock = [null, null]; this.o = {};
}
Anim.prototype.play = function (name, o, fade) {
  if (o) this.o = o;
  if (name === this.name) return;
  const settle = this.name && CLIPS[this.name].kind === 'gait' && CLIPS[name].kind === 'stand';   // he stops: a little longer, he comes to rest
  this.from.set(this.q); this.bd = fade != null ? fade : settle ? .24 : .15; this.bt = this.name ? this.bd : 0;
  // between two locomotion cycles the phase carries on (walk → run does not restart the stride)
  if (!(this.name && CLIPS[this.name].kind === 'gait' && CLIPS[name].kind === 'gait')) this.ph = CLIPS[name].kind === 'stand' ? this.own : 0;
  this.name = name; this.t = 0; this.lock[0] = this.lock[1] = null;
};
// place = where the engine has the player now {x, y, yaw} (metres, radians). Returns the pose.
Anim.prototype.update = function (dt, place) {
  const B = this.B, o = this.o, cyc = isCycle(this.name);
  let t;
  if (cyc) { const P = period(B, this.name, o); if (o.foot) this.ph = ((o.foot < 0 ? .5 : 0) + TOUCH(gaitParams(B, CLIPS[this.name].c, o).duty) - (1 - o.u) * (o.two ? 1 : .5) + 1) % 1; else this.ph = (this.ph + dt / P) % 64; t = this.ph * P; } else t = this.t += dt;
  sample(B, this.name, t, o, this.q);
  if (this.bt > 0) { this.bt = Math.max(0, this.bt - dt); blend(this.from, this.q, smooth(1 - this.bt / this.bd), this.q); this.lock[0] = this.lock[1] = null; return this.q; }
  if (place) for (let i = 0; i < 2; i++) {   // the world lock: a foot in contact stays on the spot it landed on
    const o6 = i * 6;
    if (LAST[o6 + 5] !== 1) { this.lock[i] = null; continue; }
    const p = this.lock[i] && toBody(place, this.lock[i][0], this.lock[i][1]);
    if (!p || Math.hypot(p[0] - LAST[o6], p[1] - LAST[o6 + 1]) > .3 * B.h / 1.8) { const w = toWorld(place, LAST[o6], LAST[o6 + 1], 0); this.lock[i] = [w[0], w[1]]; continue; }
    legIK(B, this.q, i ? -1 : 1, p[0], p[1], 0, LAST[o6 + 3], LAST[o6 + 4]);
  }
  return this.q;
};

const Body = {
  PPM, DOF, N, IX, LIMITS, LO, HI, PTS, NP, NJ, PI: PI_, NAMES, CLIPS, GAITS, STANDS, ACTIONS,
  make, vary, VARY, fk, solve, project, legIK, armIK, plant, neutral, clampPose, blend, mirror, within,
  sample, period, travel, ball, isCycle, speedOf, toWorld, toBody, Anim, LAST, poleZ, UP_X, SPRAY, MATE,
};
if (typeof module !== 'undefined' && module.exports) module.exports = Body;
root.Body = Body;
})(typeof globalThis !== 'undefined' ? globalThis : this);
