/* Ποδόσφαιρο — body/draw2d.js: draws a projected skeleton in the game's flat 2D style.
   Body.draw2d(ctx, pts, B, look, ppm)
     pts  = Body.project(...) output: [sx, sy, k] per point; k is the camera's scale at that point (bigger = nearer)
     look = { shirt, shorts, socks, skin, hair, boots, num, numCol, gloves, style, beard, beardCol, long }   (colours as CSS strings; num = shirt number;
            style = hair style, beard 0 none / 1 stubble / 2 full, long = long sleeves)
     ppm  = world px per metre (Body.PPM = 20)
   Limbs are tapered capsules, the torso a filled outline with a rounded edge (so it keeps some depth side-on),
   drawn far to near. The number shows when his back faces the camera. */
(function (root) {
'use strict';
const Body = root.Body || (typeof require !== 'undefined' && require('./skeleton.js'));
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
const TORSO = [I.shL, I.shR, I.waistR, I.waistL], SHORTS = [I.waistL, I.waistR, I.seatR, I.seatL];

function leg(ctx, p, B, L, s, m) {
  const hip = s > 0 ? I.hipL : I.hipR, kn = hip + 1, an = hip + 2, he = hip + 3, to = hip + 4, d = B.dr;
  ctx.beginPath(); cap(ctx, p, hip, W(d.thigh[0], m), kn, W(d.thigh[1], m)); fill(ctx, L.skin);
  ctx.beginPath(); capPart(ctx, p, hip, kn, 0, .42, W(d.thigh[0] * 1.12, m), W(d.thigh[0] * 1.02, m)); fill(ctx, L.shorts);
  ctx.beginPath(); capPart(ctx, p, kn, an, .14, 1, W(d.shin[0], m), W(d.shin[1], m)); fill(ctx, L.socks);
  // the boot: heel to the tip of the toes
  T[0] = p[3 * he]; T[1] = p[3 * he + 1];
  T[3] = p[3 * to] + (p[3 * to] - p[3 * an]) * .35; T[4] = p[3 * to + 1] + (p[3 * to + 1] - p[3 * an + 1]) * .35;
  ctx.beginPath(); cap(ctx, T, 0, W(d.boot, m), 1, W(d.boot * .85, m)); fill(ctx, L.boots || '#1b1b1b');
}
function arm(ctx, p, B, L, s, m) {
  const sh = s > 0 ? I.shL : I.shR, el = sh + 1, wr = sh + 2, d = B.dr;
  // the hand: a little beyond the wrist
  const hx = p[3 * wr] + (p[3 * wr] - p[3 * el]) * .2, hy = p[3 * wr + 1] + (p[3 * wr + 1] - p[3 * el + 1]) * .2, hr = W(d.hand * (L.gloves ? 1.45 : 1), m);
  ctx.beginPath(); cap(ctx, p, sh, W(d.uarm[0], m), el, W(d.uarm[1], m)); cap(ctx, p, el, W(d.farm[0], m), wr, W(d.farm[1], m));
  if (!L.gloves) { ctx.moveTo(hx + hr, hy); ctx.arc(hx, hy, hr, 0, 7); }
  fill(ctx, L.skin);
  ctx.beginPath(); if (L.long) { cap(ctx, p, sh, W(d.uarm[0] * 1.2, m), el, W(d.uarm[1] * 1.15, m)); capPart(ctx, p, el, wr, 0, .92, W(d.farm[0] * 1.15, m), W(d.farm[1] * 1.15, m)); }
  else capPart(ctx, p, sh, el, 0, .5, W(d.uarm[0] * 1.25, m), W(d.uarm[0] * 1.15, m));
  fill(ctx, L.shirt);
  if (L.gloves) { ctx.beginPath(); ctx.arc(hx, hy, hr, 0, 7); fill(ctx, L.gloves); }
}
function torso(ctx, p, B, L, m) {
  const e = B.dr.chestD * m;
  poly(ctx, p, SHORTS, L.shorts, e * .8);
  poly(ctx, p, TORSO, L.shirt, e);
  // the number on the back, when the chest faces away from the camera
  const kc = (p[3 * I.spine + 2] + p[3 * I.neck + 2]) / 2;
  // the chest's forward point is farther than the chest and, on screen, short (he faces away, not side-on)
  const off = Math.hypot(p[3 * I.chestF] - (p[3 * I.spine] + p[3 * I.neck]) / 2, p[3 * I.chestF + 1] - (p[3 * I.spine + 1] + p[3 * I.neck + 1]) / 2);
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
// hair styles (look.style): short, buzz, curly, long, tied, bald, receding; seen from the TV camera the top and back of the head tell them apart.
// The hair is the part of the head circle beyond a chord: toward the top and the back of the head, the face side left bare.
function seg(ctx, x, y, R, nx, ny, d) {   // the part of the circle (x, y, R) beyond the chord at distance d along (nx, ny)
  const th = Math.atan2(ny, nx), al = Math.acos(Math.max(-1, Math.min(1, d / R)));
  ctx.beginPath(); ctx.arc(x, y, R, th - al, th + al); ctx.closePath(); ctx.fill();
}
function head(ctx, p, B, L, m, hs) {
  const d = B.dr, r = Math.max(1.6, B.headR * 1.2 * m * (hs || 1)), hx = p[3 * I.head], hy = p[3 * I.head + 1], st = L.style || 'short';
  let fx = p[3 * I.headF] - hx, fy = p[3 * I.headF + 1] - hy; const fl = Math.hypot(fx, fy) || 1; fx /= fl; fy /= fl;
  const away = p[3 * I.headF + 2] < p[3 * I.head + 2] - 1e-9, back = st === 'long' || st === 'tied';
  if (back && !away) hang(ctx, hx, hy, fx, r, L, st);   // long hair and a knot hang behind the head: under it when he faces us
  ctx.beginPath(); cap(ctx, p, I.neck, W(d.neck, m), I.head, W(d.neck, m)); ctx.moveTo(hx + r, hy); ctx.arc(hx, hy, r, 0, 7); fill(ctx, L.skin);
  const fd = Math.max(0, fy);   // how much he faces the camera
  if (L.beard && !away) { ctx.fillStyle = L.beardCol || L.hair; const n = Math.hypot(fx * .7, 1); seg(ctx, hx, hy, r, fx * .7 / n, 1 / n, (L.beard > 1 ? .15 : .3) * r); }
  if (st === 'bald') return;
  ctx.fillStyle = L.hair;
  if (away) { if (st === 'curly') { ctx.beginPath(); ctx.arc(hx, hy - r * .15, r * 1.2, 0, 7); ctx.fill(); } else { ctx.beginPath(); ctx.arc(hx - fx * r * .06, hy - r * .04, r * (st === 'buzz' ? .97 : 1.02), 0, 7); ctx.fill(); } }
  else {
    const bk = st === 'receding' ? 1.6 : .9, n = Math.hypot(fx * bk, 1), nx = -fx * bk / n, ny = -1 / n;
    if (st === 'curly') seg(ctx, hx, hy - r * .12, r * 1.22, nx, ny, (-.3 + .3 * fd) * r);
    else seg(ctx, hx, hy, r * (st === 'buzz' ? 1 : 1.04), nx, ny, (st === 'receding' ? .3 : st === 'buzz' ? .02 : -.12) * r + .3 * fd * r);
  }
  if (back && away) hang(ctx, hx, hy, fx, r, L, st);
}
function hang(ctx, hx, hy, fx, r, L, st) {
  ctx.fillStyle = L.hair; ctx.beginPath();
  if (st === 'tied') ctx.arc(hx - fx * r * 1.02, hy - r * .2, r * .4, 0, 7);
  else { T[0] = hx - fx * r * .35; T[1] = hy; T[3] = hx - fx * r * .6; T[4] = hy + r * 1.05; cap(ctx, T, 0, r * .8, 1, r * .62); }
  ctx.fill();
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
  for (let i = 0; i < 6; i++) order[i] = i;
  for (let i = 1; i < 6; i++) { const v = order[i]; let j = i - 1; while (j >= 0 && depth[order[j]] > depth[v]) { order[j + 1] = order[j]; j--; } order[j + 1] = v; }
  for (let i = 0; i < 6; i++) {
    const o = order[i];
    if (o < 2) leg(ctx, p, B, L, o ? -1 : 1, m); else if (o < 4) arm(ctx, p, B, L, o === 2 ? 1 : -1, m);
    else if (o === 4) torso(ctx, p, B, L, m); else head(ctx, p, B, L, m);
  }
}
draw2d.LOD = 34; draw2d.shadow = true; draw2d.bulk = 1.2;   // the game draws its own shadows (sun, floodlights)
   // the game's «Κανονική» camera is 24 px per metre, «Κοντινή» 31
Body.draw2d = draw2d;
if (typeof module !== 'undefined' && module.exports) module.exports = draw2d;
})(typeof globalThis !== 'undefined' ? globalThis : this);
