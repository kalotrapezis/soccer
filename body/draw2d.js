/* Ποδόσφαιρο — body/draw2d.js: draws a projected skeleton in the game's flat 2D style.
   Body.draw2d(ctx, pts, B, look, ppm)
     pts  = Body.project(...) output: [sx, sy, k] per point; k is the camera's scale at that point (bigger = nearer)
     look = { shirt, shorts, socks, skin, hair, boots, num, numCol, gloves, head, style, beard, long }   (colours as CSS strings; num = shirt number;
            hand = what his hands do, a name in HANDS below (none = loose, half closed);
            head = the parameters of body/head.js; without it style = one of its seven named styles and beard 0 none / 1 stubble / 2 full; long = long sleeves;
            trousers = long ones in the colour of the shorts; tie = its colour: a white shirt and a tie in the opening of the jacket)
     ppm  = world px per metre (Body.PPM = 20)
   Limbs are tapered capsules, the torso a filled outline with a rounded edge (so it keeps some depth side-on),
   drawn far to near; the limbs on his far side are a shade darker, so the two legs and arms never melt together. The number shows when his back faces the camera. */
(function (root) {
'use strict';
const Body = root.Body || (typeof require !== 'undefined' && require('./skeleton.js'));
const Head = root.Head || (typeof require !== 'undefined' && require('./head.js'));
const I = Body.PI, PI2 = Math.PI / 2;
const order = [0, 1, 2, 3, 4, 5], depth = new Float64Array(6);

function cap(ctx, p, a, ra, b, rb) {   // adds a capsule from point a (radius ra) to point b (radius rb) to the current path
  const ax = p[3 * a], ay = p[3 * a + 1], bx = p[3 * b], by = p[3 * b + 1], g = Math.atan2(by - ay, bx - ax);
  ctx.moveTo(ax + ra * Math.cos(g + PI2), ay + ra * Math.sin(g + PI2));
  ctx.arc(ax, ay, ra, g + PI2, g + 3 * PI2); ctx.arc(bx, by, rb, g - PI2, g + PI2); ctx.closePath();
}
// one fill per colour: begin, add shapes, fill
const fill = (ctx, c) => { ctx.fillStyle = c; ctx.fill(); };
// a capsule from a to the point u of the way from a to b
const T = new Float64Array(6);
function capPart(ctx, p, a, b, u0, u1, ra, rb) {
  for (let i = 0; i < 2; i++) { T[i] = p[3 * a + i] + (p[3 * b + i] - p[3 * a + i]) * u0; T[3 + i] = p[3 * a + i] + (p[3 * b + i] - p[3 * a + i]) * u1; }
  cap(ctx, T, 0, ra, 1, rb);
}
const W = (v, m) => Math.max(.6, v * m);   // a width in px, never thinner than a line
function poly(ctx, p, list, fill, edge) {
  ctx.beginPath();
  for (let i = 0; i < list.length; i++) { const j = list[i]; i ? ctx.lineTo(p[3 * j], p[3 * j + 1]) : ctx.moveTo(p[3 * j], p[3 * j + 1]); }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  if (edge > 0) { ctx.strokeStyle = fill; ctx.lineWidth = edge; ctx.stroke(); }
}
const SHADES = new Map();   // a colour → the same, darker (made once)
function shade(c) {
  let d = SHADES.get(c); if (d) return d;
  if (!/^#[0-9a-f]{6}$/i.test(c)) d = c;
  else { const n = parseInt(c.slice(1), 16), f = v => Math.round(v * .82); d = '#' + ((1 << 24) + (f(n >> 16) << 16) + (f(n >> 8 & 255) << 8) + f(n & 255)).toString(16).slice(1); }
  SHADES.set(c, d); return d;
}
// a sleeve or a trouser leg: from u0 to u1 of the bone a → b, round at the joint, cut straight at the hem
function cloth(ctx, p, a, b, u1, ra, rb) {
  const ax = p[3 * a], ay = p[3 * a + 1], vx = p[3 * b] - ax, vy = p[3 * b + 1] - ay, bx = ax + vx * u1, by = ay + vy * u1, g = Math.atan2(vy, vx), c = Math.cos(g) * rb, s = Math.sin(g) * rb;
  ctx.moveTo(bx + s, by - c); ctx.lineTo(bx - s, by + c); ctx.arc(ax, ay, ra, g + PI2, g + 3 * PI2); ctx.closePath();
}
// ---------- limbs ----------
// a limb's outline as half widths (metres on a 1.80 m, 75 kg man) down the bone: [share of the bone, front, from the front (each side), back] …
const THIGH = [.42, .092, .086, .088, .62, .087, .078, .08, .8, .072, .064, .061, .93, .057, .053, .047, 1.03, .05, .049, .046],   // the quadriceps in front, narrow above the knee
  KNEE = [-.03, .05, .049, .046, .08, .049, .047, .048, .16, .044, .05, .056],
  SOCK = [.12, .047, .05, .054, .22, .043, .064, .082, .34, .04, .066, .088, .52, .036, .052, .064, .74, .032, .034, .036, .92, .03, .03, .031, 1.03, .032, .032, .034],   // the shin is straight in front, the calf highest a third of the way down
  UPPER = [.5, .05, .046, .046, .75, .046, .043, .043, 1, .037, .038, .04], FORE = [0, .037, .038, .04, .14, .046, .046, .042, .34, .045, .044, .038, .62, .036, .035, .031, .88, .027, .027, .025, 1.02, .025, .027, .024],   // the forearm is thickest just under the elbow
  MITT = [.96, .025, .027, .024, 1.1, .031, .034, .031, 1.26, .034, .037, .034, 1.38, .024, .027, .024, 1.44, .01, .012, .01],   // a hand at match size
  FOREHAND = [0, .037, .038, .04, .2, .046, .046, .042, .55, .039, .038, .034, .95, .026, .028, .025, 1.2, .034, .038, .035, 1.36, .027, .03, .027, 1.43, .01, .012, .01],   // forearm and hand in one, at match size
  THIGH_ = [.5, .09, .083, .085, .75, .077, .068, .067, 1.03, .05, .049, .046], KNEE_ = [-.03, .05, .049, .046, .16, .044, .05, .056],
  SOCK_ = [.12, .047, .05, .054, .3, .041, .067, .088, .5, .037, .053, .066, .74, .032, .034, .036, 1.03, .031, .031, .033], UPPER_ = [.55, .05, .046, .046, 1, .037, .038, .04],   // fewer points for match size
  SLEEVE = [0, .058, .06, .058, .14, .066, .066, .064, .32, .068, .068, .066, .6, .067, .066, .066];   // the round of the shoulder, then the loose hem
// adds an outline to the path. fs (−1…1) = where his front is on screen: at one edge of the limb (seen from the side) or toward us (0); k = px per metre × his build; soft = curves
function limb(ctx, p, a, b, t, fs, k, soft) {
  const ax = p[3 * a], ay = p[3 * a + 1], vx = p[3 * b] - ax, vy = p[3 * b + 1] - ay, l = Math.sqrt(vx * vx + vy * vy) || 1, nx = -vy / l * k, ny = vx / l * k, A = Math.abs(fs), n = t.length;
  let px = 0, py = 0;
  for (let side = -1; side <= 1; side += 2) {
    const e = side * fs > 0 ? 1 : 3;
    for (let j = 0; j < n; j += 4) {
      const i = side < 0 ? j : n - 4 - j, w = side * (t[i + 2] * (1 - A) + t[i + e] * A), x = ax + vx * t[i] + nx * w, y = ay + vy * t[i] + ny * w;
      if (j === 0) { if (side < 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); } else if (soft && j < n - 4) ctx.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2); else { if (soft) ctx.quadraticCurveTo(px, py, x, y); else ctx.lineTo(x, y); }
      px = x; py = y;
    }
  }
  ctx.closePath();
}
const dot = (ctx, p, j, r) => { const x = p[3 * j], y = p[3 * j + 1]; ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, 7); };
// where the front of the bone a → b points on screen, across it: (dx, dy) = something that points to his front, 1 = square to the limb
const front = (p, a, b, dx, dy) => { const vx = p[3 * b] - p[3 * a], vy = p[3 * b + 1] - p[3 * a + 1], f = (vx * dy - vy * dx) / (Math.sqrt(vx * vx + vy * vy) || 1); return f < -1 ? -1 : f > 1 ? 1 : f; };
// the boot from the side: [forward, up] from the sole under the ankle (metres, a foot of 27 cm); the last flag 1 = on the toes, which bend at the ball of the foot (forward from there)
const BOOT = [-.062, .03, 0, -.05, .002, 0, -.01, 0, 0, .135, 0, 0, 0, 0, 1, .068, .004, 1, .092, .022, 1, .08, .046, 1, .036, .062, 1, .1, .086, 0, .058, .116, 0, .046, .15, 0, -.04, .15, 0, -.046, .1, 0, -.062, .062, 0];
const SOLES = new Map();   // the sole: darker than the boot, or lighter under a black one
function sole(c) { let d = SOLES.get(c); if (!d) { const n = /^#[0-9a-f]{6}$/i.test(c) ? parseInt(c.slice(1), 16) : 0, dark = (n >> 16) + (n >> 8 & 255) + (n & 255) < 200, f = v => Math.round(dark ? v + 95 : v * .5); SOLES.set(c, d = 'rgb(' + f(n >> 16) + ',' + f(n >> 8 & 255) + ',' + f(n & 255) + ')'); } return d; }
const BX = new Float64Array(BOOT.length), PV = new Float64Array(4);
function boot(ctx, p, B, he, m, col, big) {
  const an = he - 1, to = he + 1, tp = he === I.heL ? I.tipL : I.tipR, len = B.footX + B.heelX, x0 = p[3 * he], y0 = p[3 * he + 1], fx = (p[3 * to] - x0) / len, fy = (p[3 * to + 1] - y0) / len;   // px per metre along the foot
  const ox = x0 + fx * B.heelX, oy = y0 + fy * B.heelX, ux = (p[3 * an] - ox) / B.ankleH, uy = (p[3 * an + 1] - oy) / B.ankleH, K = B.footX / .144;   // … and up through the ankle
  const gx = (p[3 * tp] - p[3 * to]) / B.toeTip, gy = (p[3 * tp + 1] - p[3 * to + 1]) / B.toeTip, bx = p[3 * to], by = p[3 * to + 1];   // along the toes
  const side = Math.min(1, Math.abs(fx * uy - fy * ux) / (m * m)), e = 1 - side;   // 1 = seen from the side, 0 = from in front or behind
  const at = (f, u, t) => { PV[0] = (t ? bx + gx * f * K : ox + fx * f * K) + ux * u * K; PV[1] = (t ? by + gy * f * K : oy + fy * f * K) + uy * u * K; };
  ctx.fillStyle = col; ctx.beginPath();
  if (side < .62) {   // short and round: narrow at the ankle, widest at the ball of the foot
    const r = m * K, r0 = .037 * r, r1 = (.034 + .02 * e) * r;
    at(0, .085, 0); T[0] = PV[0]; T[1] = PV[1]; at(.012, .034, 1); T[3] = PV[0]; T[4] = PV[1]; cap(ctx, T, 0, r0, 1, r1);
    at(-.02, .036, 0); T[3] = PV[0]; T[4] = PV[1]; cap(ctx, T, 0, r0, 1, r0);
    if (side > .25) { at(-.02, .034, 0); T[0] = PV[0]; T[1] = PV[1]; at(.05, .028, 1); T[3] = PV[0]; T[4] = PV[1]; cap(ctx, T, 0, .034 * r, 1, .03 * r); }
    return ctx.fill();
  }
  const n = BOOT.length;
  for (let i = 0; i < n; i += 3) { at(BOOT[i], BOOT[i + 1], BOOT[i + 2]); BX[i] = PV[0]; BX[i + 1] = PV[1]; }
  if (big) { let a = n - 3; ctx.moveTo((BX[a] + BX[0]) / 2, (BX[a + 1] + BX[1]) / 2); for (let i = 0; i < n; i += 3) { const j = (i + 3) % n; ctx.quadraticCurveTo(BX[i], BX[i + 1], (BX[i] + BX[j]) / 2, (BX[i + 1] + BX[j + 1]) / 2); } }
  else for (let i = 0; i < n; i += 3) i ? ctx.lineTo(BX[i], BX[i + 1]) : ctx.moveTo(BX[0], BX[1]);
  ctx.fill();
  ctx.beginPath(); ctx.moveTo(BX[3], BX[4]); ctx.lineTo(BX[9], BX[10]); ctx.lineTo(BX[15], BX[16]); ctx.strokeStyle = sole(col); ctx.lineWidth = Math.max(.6, .016 * m); ctx.stroke();
}
function leg(ctx, p, B, L, s, m, far) {
  const hip = s > 0 ? I.hipL : I.hipR, kn = hip + 1, an = hip + 2, he = hip + 3, to = hip + 4, d = B.dr, C = far ? shade : same, big = m >= draw2d.FINGERS;
  // his front: where the toes point and where a bent knee sticks out
  const g = 1 / (.1 * B.h * m), q = 1 / (.22 * B.h * m), X = i => (p[3 * to + i] - p[3 * he + i]) * g + (2 * p[3 * kn + i] - p[3 * hip + i] - p[3 * an + i]) * q, dx = X(0), dy = X(1);
  const kt = d.thigh[0] / .085 * m, ks = d.shin[0] / .056 * m, ft = front(p, hip, kn, dx, dy), fs = front(p, kn, an, dx, dy);
  if (L.trousers) {
    boot(ctx, p, B, he, m, L.boots || '#1b1b1b', big);
    ctx.beginPath(); cap(ctx, p, hip, W(d.thigh[0] * 1.1, m), kn, W(d.thigh[0] * .78, m)); cap(ctx, p, kn, W(d.thigh[0] * .78, m), an, W(d.thigh[0] * .62, m)); return fill(ctx, C(L.shorts));
  }
  ctx.beginPath(); limb(ctx, p, hip, kn, big ? THIGH : THIGH_, ft, kt, big); dot(ctx, p, kn, .05 * kt); if (big) { fill(ctx, C(L.skin)); ctx.beginPath(); }   // from close up a seam would show inside one path
  limb(ctx, p, kn, an, big ? KNEE : KNEE_, fs, kt, false); fill(ctx, C(L.skin));
  if (Math.abs(ft) < .85 && p[3 * to + 2] > p[3 * he + 2]) {   // the kneecap, when it faces us: the shade under it
    const wx = p[3 * an] - p[3 * kn], wy = p[3 * an + 1] - p[3 * kn + 1], n = 1 / (Math.sqrt(wx * wx + wy * wy) || 1), vx = wx * n, vy = wy * n, x = p[3 * kn] - vy * ft * -.018 * kt, y = p[3 * kn + 1] - vx * ft * .018 * kt, r = .03 * kt, a = Math.atan2(vy, vx);
    ctx.beginPath(); ctx.arc(x, y, r, a - 1.05, a + 1.05); ctx.strokeStyle = shade(C(L.skin)); ctx.lineWidth = Math.max(.7, .014 * m); ctx.stroke();
  }
  ctx.beginPath(); limb(ctx, p, kn, an, big ? SOCK : SOCK_, fs, ks, big); fill(ctx, C(L.socks));
  boot(ctx, p, B, he, m, L.boots || '#1b1b1b', big);
  ctx.beginPath(); cloth(ctx, p, hip, kn, .56, W(d.thigh[0] * 1.08, m), W(d.thigh[0] * 1.2, m)); fill(ctx, C(L.shorts));
}
const same = c => c;
// ---------- hands ----------
// [turn of the forearm (0 = palm to his body, 90 = palm down / forward), wrist bent back, how far the fingers spread, how far they close], degrees; the left hand, then the right one if it differs
const REST = [25, 0, 8, 36], OPEN = [85, 50, 34, 14], WIDE = [80, 30, 48, 4], FIST = [60, 0, 0, 150], WRAP = [10, 2, 26, 26], FLAT = [90, 0, 6, 8], GRIP = [10, 0, 2, 96], POINT = [70, 0, 0, 151];   // 151: closed, the first finger straight
const HANDS = {
  'gk-ready': [OPEN], 'gk-catch': [WRAP], carry: [WRAP], hold: [WRAP], fists: [FIST], spread: [WIDE], 'gk-dive': [OPEN], 'gk-smother': [WRAP], push: [WIDE], 'gk-roll': [[30, 0, 14, 30]], 'throw-in': [OPEN],
  point: [REST, POINT], pointL: [POINT, REST], raise: [REST, FLAT], arms: [[-80, 10, 10, 12]], card: [REST, FIST], red: [POINT, FIST], flag: [FIST], place: [WRAP], 'gk-throw': [[60, 20, 20, 20]],
  bear: [GRIP], hoist: [GRIP], spray: [GRIP],
};
const HD = new Float64Array(8);
// the palm as one wide stroke, the thumb and four fingers as short ones; every direction is turned in space first, so a hand seen from its edge is thin.
// big: fingers; otherwise a mitten and a thumb
function hand(ctx, p, B, col, edge, H, s, m, k, big) {
  const wr = s > 0 ? I.wrL : I.wrR, hx = s > 0 ? I.hxL : I.hxR, S = B.h / 1.8 * k * B.handK, x0 = p[3 * wr], y0 = p[3 * wr + 1];
  const f = H[0] / 57.3, w = H[1] / 57.3, cf = Math.cos(f), sf = Math.sin(f), cw = Math.cos(w), sw = Math.sin(w), cl = Math.min(H[3], 110) / 57.3;
  for (let i = 0; i < 2; i++) {   // screen px per metre along the hand (0, 1), toward the thumb (2, 3), out of the palm (4, 5)
    const o = i ? y0 : x0, D = (o - p[3 * (wr - 1) + i]) / B.forearm, X = (p[3 * hx + i] - o) * 10, Y = (p[3 * hx + 3 + i] - o) * 10, n = cf * Y - sf * X;
    HD[i] = cw * D - sw * n; HD[2 + i] = cf * X + sf * Y; HD[4 + i] = cw * n + sw * D;
  }
  const [hX, hY, tX, tY, nX, nY] = HD, wide = Math.hypot(tX, tY) / m, cc = Math.cos(cl), sc = Math.sin(cl);
  const palm = () => { ctx.moveTo(x0 + hX * .012 * S, y0 + hY * .012 * S); ctx.lineTo(x0 + hX * .06 * S, y0 + hY * .06 * S); };
  const thumb = () => { const a = H[3] > 100 ? -.2 : H[3] > 60 ? .1 : .75, bx = x0 + (hX * .03 + tX * .03) * S, by = y0 + (hY * .03 + tY * .03) * S; ctx.moveTo(bx, by); ctx.lineTo(bx + (hX * .8 + tX * a + nX * .25) * .058 * S, by + (hY * .8 + tY * a + nY * .25) * .058 * S); };
  ctx.strokeStyle = col;
  if (!big) {
    const l = .06 + .075 * Math.max(.25, cc);
    ctx.lineWidth = Math.max(1.6, m * S * (.05 + .05 * wide)); ctx.beginPath(); palm(); ctx.lineTo(x0 + (hX * l + nX * .06 * sc) * S, y0 + (hY * l + nY * .06 * sc) * S); ctx.stroke();
    ctx.lineWidth = Math.max(1, m * S * .034); ctx.beginPath(); thumb(); ctx.stroke(); return;
  }
  const fingers = () => {
    ctx.beginPath(); thumb();
    for (let i = 0; i < 4; i++) {
      const u = 1.5 - i, straight = H[3] === 151 && i === 0, a = straight ? 0 : H[2] / 57.3 * u / 1.5, c1 = straight ? 1 : cc, s1 = straight ? 0 : sc, len = (i === 3 ? .066 : i === 1 ? .088 : .08) * S;
      const bx = x0 + (hX * .085 + tX * .0215 * u) * S, by = y0 + (hY * .085 + tY * .0215 * u) * S, ca = Math.cos(a), sa = Math.sin(a);
      const ex = bx + ((hX * ca + tX * sa) * c1 + nX * s1) * len * .55, ey = by + ((hY * ca + tY * sa) * c1 + nY * s1) * len * .55, c2 = c1 * c1 - s1 * s1, s2 = 2 * s1 * c1;   // the outer joints bend twice as far
      ctx.moveTo(bx, by); ctx.lineTo(ex, ey); ctx.lineTo(ex + ((hX * ca + tX * sa) * c2 + nX * s2) * len * .45, ey + ((hY * ca + tY * sa) * c2 + nY * s2) * len * .45);
    }
    ctx.stroke();
  };
  const fw = Math.max(1, m * S * .0205), pw = m * S * (.034 + .056 * wide);
  if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = fw + Math.max(1, m * .012); fingers(); ctx.lineWidth = pw + Math.max(1, m * .012); ctx.beginPath(); palm(); ctx.stroke(); ctx.strokeStyle = col; }
  ctx.lineWidth = fw; fingers(); ctx.lineWidth = pw; ctx.beginPath(); palm(); ctx.stroke();
}
function arm(ctx, p, B, L, s, m, far, edge) {
  const sh = s > 0 ? I.shL : I.shR, el = sh + 1, wr = sh + 2, d = B.dr, C = far ? shade : same, big = m >= draw2d.FINGERS, HN = HANDS[L.hand], H = HN ? HN[s > 0 ? 0 : HN.length - 1] : REST;
  // the front of his arm: where the hand's thumb side points, and the inside of a bent elbow
  const hx = s > 0 ? I.hxL : I.hxR, g = 7 / m, q = 1 / (.13 * B.h * m), X = i => (p[3 * hx + i] - p[3 * wr + i]) * g - (2 * p[3 * el + i] - p[3 * sh + i] - p[3 * wr + i]) * q, dx = X(0), dy = X(1);
  const k = d.uarm[0] / .05 * m, fu = front(p, sh, el, dx, dy), ff = front(p, el, wr, dx, dy);
  if (!L.long) {
    ctx.beginPath(); limb(ctx, p, sh, el, big ? UPPER : UPPER_, fu, k, false); dot(ctx, p, el, .037 * k); limb(ctx, p, el, wr, big || L.gloves ? FORE : FOREHAND, ff, k, big);
    fill(ctx, C(L.skin));
  }
  if (L.gloves) hand(ctx, p, B, far ? shade(L.gloves) : L.gloves, big ? '#20242b' : null, H, s, m, 1.28, big);
  else if (big) hand(ctx, p, B, C(L.skin), null, H, s, m, 1.06, true);
  else if (L.long) { ctx.beginPath(); limb(ctx, p, el, wr, MITT, ff, m * B.handK * B.h / 1.8, false); fill(ctx, C(L.skin)); }
  ctx.beginPath();
  if (L.long) { cap(ctx, p, sh, W(d.uarm[0] * 1.2, m), el, W(d.uarm[1] * 1.15, m)); capPart(ctx, p, el, wr, 0, .92, W(d.farm[0] * 1.15, m), W(d.farm[1] * 1.15, m)); }
  else { dot(ctx, p, sh, .058 * k); limb(ctx, p, sh, el, SLEEVE, fu, k, false); }
  if (edge) { ctx.strokeStyle = shade(L.shirt); ctx.lineWidth = Math.max(1, .026 * m); ctx.stroke(); }   // a sleeve in front of a shirt of its own colour gets a darker rim (the fill covers its inner half)
  fill(ctx, C(L.shirt));
}
const TORSO = [I.shL, I.neck, I.shR, I.waistR, I.waistL], SHORTS = [I.waistL, I.waistR, I.seatR, I.seatL];
function torso(ctx, p, B, L, m) {
  // the edge gives him depth side-on (his chest); from the front the shoulders are already as wide as they should be
  const front = Math.min(1, Math.hypot(p[3 * I.shL] - p[3 * I.shR], p[3 * I.shL + 1] - p[3 * I.shR + 1]) / (2 * B.shHalf * m)), e = B.dr.chestD * m * (1.12 - .5 * front);
  poly(ctx, p, SHORTS, L.shorts, e * .9);
  poly(ctx, p, TORSO, L.shirt, e);
  // the light comes from the upper left: the right side of the shirt and the shorts a tone darker, down the shoulders, the waist and the hips, each turned its own way
  const l = p[3 * I.shL] > p[3 * I.shR] ? 0 : 1, sh = l ? I.shR : I.shL, wa = l ? I.waistR : I.waistL, se = l ? I.seatR : I.seatL, so = l ? I.shL : I.shR, wo = l ? I.waistL : I.waistR, h = e * .5;
  const X = (a, b, u) => p[3 * a] + (p[3 * b] - p[3 * a]) * u, Y = (a, b, u) => p[3 * a + 1] + (p[3 * b + 1] - p[3 * a + 1]) * u;
  ctx.beginPath(); ctx.moveTo(p[3 * sh] + h, p[3 * sh + 1]); ctx.lineTo(p[3 * wa] + h, p[3 * wa + 1]); ctx.lineTo(p[3 * se] + h, p[3 * se + 1]); ctx.lineTo(p[3 * se] - h * .1, p[3 * se + 1]); ctx.lineTo(X(wa, wo, .16), Y(wa, wo, .16)); ctx.lineTo(X(sh, so, .12), Y(sh, so, .12)); ctx.closePath();
  ctx.fillStyle = 'rgba(0,0,0,.11)'; ctx.fill();
  // the number on the back, when the chest faces away from the camera
  const kc = (p[3 * I.spine + 2] + p[3 * I.neck + 2]) / 2;
  // the chest's forward point is farther than the chest and, on screen, short (he faces away, not side-on)
  const off = Math.hypot(p[3 * I.chestF] - (p[3 * I.spine] + p[3 * I.neck]) / 2, p[3 * I.chestF + 1] - (p[3 * I.spine + 1] + p[3 * I.neck + 1]) / 2);
  if (L.tie && p[3 * I.chestF + 2] > kc - .02) {   // the opening of the jacket, when his chest faces us
    const nx = p[3 * I.neck], ny = p[3 * I.neck + 1] + e * .2, bx = (X(I.waistL, I.waistR, .5) + X(I.shL, I.shR, .5)) / 2 + (p[3 * I.chestF] - (p[3 * I.spine] + p[3 * I.neck]) / 2) * .7, by = (Y(I.waistL, I.waistR, .5) + Y(I.shL, I.shR, .5)) / 2, w = .075 * m * Math.max(.25, front);
    ctx.beginPath(); ctx.moveTo(nx - w, ny); ctx.lineTo(nx + w, ny); ctx.lineTo(bx, by); ctx.closePath(); fill(ctx, '#f6f6f6');
    ctx.beginPath(); ctx.moveTo(nx - w * .28, ny); ctx.lineTo(nx + w * .28, ny); ctx.lineTo(bx + w * .3, by - w); ctx.lineTo(bx, by); ctx.lineTo(bx - w * .3, by - w); ctx.closePath(); fill(ctx, L.tie);
  }
  if (L.num != null && p[3 * I.chestF + 2] < kc && off < .09 * m) {
    const size = .2 * B.h / 1.8 * m;
    if (size >= 5) {
      const x = (p[3 * I.shL] + p[3 * I.shR] + p[3 * I.waistL] + p[3 * I.waistR]) / 4,
        y = (p[3 * I.shL + 1] + p[3 * I.shR + 1]) * .3 + (p[3 * I.waistL + 1] + p[3 * I.waistR + 1]) * .2;
      ctx.fillStyle = L.numCol || '#fff'; ctx.font = 'bold ' + Math.round(size) + 'px Verdana,Tahoma,sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(L.num, x, y);
    }
  }
}
// the head is its own model (body/head.js): look.head = its parameters, or one of the first seven named styles (look.style)
function head(ctx, p, B, L, m, hs) {
  const r = Math.max(1.6, B.headR * 1.2 * m * (hs || 1)), hx = p[3 * I.head], hy = p[3 * I.head + 1];
  ctx.beginPath(); cap(ctx, p, I.neck, W(B.dr.neck, m), I.head, W(B.dr.neck, m)); fill(ctx, L.skin);
  let ux = hx - p[3 * I.neck], uy = hy - p[3 * I.neck + 1]; const nl = Math.hypot(ux, uy);
  if (nl > .3 * r) { ux /= nl; uy /= nl; } else { ux = 0; uy = -1; }   // the head's own «up» on screen: along the neck
  // the facing: headF is 10 cm in front of the head's centre; its sideways part on screen gives the turn, its depth front or back
  const s = Math.max(-1, Math.min(1, ((p[3 * I.headF + 1] - hy) * ux - (p[3 * I.headF] - hx) * uy) / (.1 * m))), away = p[3 * I.headF + 2] < p[3 * I.head + 2] - 1e-9;
  Head.draw(ctx, L.head ? Head.of(L.head) : Head.legacy(L), hx, hy, r, away ? Math.PI - Math.asin(s) : Math.asin(s), Math.atan2(ux, -uy));
}
function shadow(ctx, p, B, m) {
  ctx.fillStyle = 'rgba(0,0,0,.32)';
  const g = I.ground, hg = I.headGround, gx = p[3 * g], gy = p[3 * g + 1], hx = p[3 * hg], hy = p[3 * hg + 1];
  const rx = .5 * B.h / 1.8 * m, ry = rx * .38;
  ctx.beginPath(); ctx.ellipse(gx, gy, rx, ry, 0, 0, 7); ctx.fill();
  if (Math.hypot(hx - gx, hy - gy) > rx * .8) { ctx.beginPath(); ctx.ellipse((gx + hx) / 2, (gy + hy) / 2, rx * .8, ry, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(hx, hy, rx * .6, ry * .9, 0, 0, 7); ctx.fill(); }
}
// game size (less than LOD px per metre): about 10 strokes and fills instead of about 22; nothing at this size is lost
function line(ctx, p, list, w, c) {
  ctx.beginPath();
  for (let i = 0; i < list.length; i += 2) { const a = list[i], b = list[i + 1]; ctx.moveTo(p[3 * a], p[3 * a + 1]); ctx.lineTo(p[3 * b], p[3 * b + 1]); }
  ctx.lineWidth = w; ctx.strokeStyle = c; ctx.stroke();
}
const THIGHS = [I.hipL, I.knL, I.hipR, I.knR], SHINS = [I.knL, I.anL, I.knR, I.anR], BOOTS = [I.heL, I.toL, I.heR, I.toR];
function small(ctx, p, B, L, m) {
  const d = B.dr, S = draw2d.bulk;   // at this size true widths read as a stick figure: a little more mass (and head) than life
  line(ctx, p, THIGHS, W(d.thigh[0] * 1.6 * S, m), L.skin);
  // the shorts over the top of the thighs
  ctx.beginPath();
  for (let i = 0; i < 4; i += 2) { const a = THIGHS[i], b = THIGHS[i + 1]; ctx.moveTo(p[3 * a], p[3 * a + 1]); ctx.lineTo(p[3 * a] + (p[3 * b] - p[3 * a]) * .4, p[3 * a + 1] + (p[3 * b + 1] - p[3 * a + 1]) * .4); }
  ctx.lineWidth = W(d.thigh[0] * 1.9 * S, m); ctx.strokeStyle = L.shorts; ctx.stroke();
  line(ctx, p, SHINS, W(d.shin[0] * 1.7 * S, m), L.socks);
  line(ctx, p, BOOTS, W(d.boot * 1.8 * S, m), L.boots || '#1b1b1b');
  const kt = (p[3 * I.pelvis + 2] + p[3 * I.neck + 2]) / 2, wa = W(d.uarm[0] * 2 * S, m);
  const farL = (p[3 * I.shL + 2] + p[3 * I.wrL + 2]) / 2 < kt;
  arms(ctx, p, L, farL ? ARM_L : ARM_R, wa);
  // shorts and shirt: thick strokes along the body, as wide as the hips and shoulders look from here
  const hw = Math.hypot(p[3 * I.seatL] - p[3 * I.seatR], p[3 * I.seatL + 1] - p[3 * I.seatR + 1]), sw = Math.hypot(p[3 * I.shL] - p[3 * I.shR], p[3 * I.shL + 1] - p[3 * I.shR + 1]);
  line(ctx, p, SH_SEG, Math.max(hw, d.chestD * m * 1.3) * S, L.shorts);
  line(ctx, p, TR_SEG, Math.max(sw, d.chestD * m * 1.3) * S, L.shirt);
  arms(ctx, p, L, farL ? ARM_R : ARM_L, wa);
  head(ctx, p, B, L, m, 1 + (S - 1) * .8);
}
function arms(ctx, p, L, a, w) {   // game size: short sleeves show the forearm; a keeper's gloves are a dot
  if (L.long) line(ctx, p, a, w, L.shirt); else { line(ctx, p, a, w * .85, L.skin); line(ctx, p, UP(a), w, L.shirt); }
  if (L.gloves) { const j = a[3]; ctx.fillStyle = L.gloves; ctx.beginPath(); ctx.arc(p[3 * j], p[3 * j + 1], w * .75, 0, 7); ctx.fill(); }
}
const ARM_L = [I.shL, I.elL, I.elL, I.wrL], ARM_R = [I.shR, I.elR, I.elR, I.wrR], UPL = [I.shL, I.elL], UPR = [I.shR, I.elR], UP = a => a === ARM_L ? UPL : UPR;
const SH_SEG = [I.pelvis, I.spine], TR_SEG = [I.spine, I.neck];
// after the ball a keeper holds is drawn: the hand (or both, when he faces us) that is in front of it
function grip(ctx, p, B, L, ppm) {
  const m = (ppm || Body.PPM) * p[2], big = m >= draw2d.FINGERS, l = p[3 * I.wrL + 2], r = p[3 * I.wrR + 2], both = Math.abs(p[3 * I.wrL] - p[3 * I.wrR]) > .16 * m;
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  for (let s = 1; s >= -1; s -= 2) if (both || (s > 0) === (l > r)) hand(ctx, p, B, L.gloves || L.skin, big ? '#20242b' : null, WRAP, s, m, 1.28, big);
}
const avgK = (p, a, b, c) => (p[3 * a + 2] + p[3 * b + 2] + (c != null ? p[3 * c + 2] : p[3 * b + 2])) / 3;
function draw2d(ctx, p, B, L, ppm) {
  const m = (ppm || Body.PPM) * p[2];   // screen px per metre at the pelvis
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (draw2d.shadow) shadow(ctx, p, B, m);
  if (m < draw2d.LOD) return small(ctx, p, B, L, m);
  // far to near: 0 left leg, 1 right leg, 2 left arm, 3 right arm, 4 torso, 5 head
  depth[0] = avgK(p, I.hipL, I.knL, I.anL); depth[1] = avgK(p, I.hipR, I.knR, I.anR);
  depth[2] = avgK(p, I.shL, I.elL, I.wrL); depth[3] = avgK(p, I.shR, I.elR, I.wrR);
  depth[4] = avgK(p, I.pelvis, I.neck, I.spine); depth[5] = Math.max(depth[4], p[3 * I.head + 2]) + 1e-6;
  const side = Math.hypot(p[3 * I.hipL] - p[3 * I.hipR], p[3 * I.hipL + 1] - p[3 * I.hipR + 1]) < 1.5 * B.hipHalf * m;   // seen from the side: the far leg and arm darker
  for (let i = 0; i < 6; i++) order[i] = i;
  for (let i = 1; i < 6; i++) { const v = order[i]; let j = i - 1; while (j >= 0 && depth[order[j]] > depth[v]) { order[j + 1] = order[j]; j--; } order[j + 1] = v; }
  for (let i = 0; i < 6; i++) {
    const o = order[i];
    if (L.part && (o === (L.part > 0 ? 2 : 3)) !== !L.rest) continue;
    if (o < 2) leg(ctx, p, B, L, o ? -1 : 1, m, side && depth[o] < depth[1 - o]); else if (o < 4) arm(ctx, p, B, L, o === 2 ? 1 : -1, m, side && depth[o] < depth[4], depth[o] > depth[4]);
    else if (o === 4) torso(ctx, p, B, L, m); else head(ctx, p, B, L, m);
  }
}
draw2d.LOD = 40; draw2d.FINGERS = 40; draw2d.shadow = true; draw2d.bulk = 1.2;   // the game draws its own shadows (sun, floodlights)
   // from FINGERS px per metre the hands have fingers (close-ups); below, a mitten and a thumb for the keeper, a rounded end for the others
   // the game's «Κανονική» camera is 28 px per metre, «Κοντινή» 35 (40 keeps its nearest players on the cheap drawing)
Body.draw2d = draw2d; draw2d.HANDS = HANDS; draw2d.grip = grip;
if (typeof module !== 'undefined' && module.exports) module.exports = draw2d;
})(typeof globalThis !== 'undefined' ? globalThis : this);
