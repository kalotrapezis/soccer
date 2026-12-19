# The limits of real players: a design note for Ποδόσφαιρο

Source: a compilation of 12:45 of real match footage, 1920×1080, 60 fps. Read at 0.5 fps contact sheets (`sheet_*.jpg`), then 3–30 fps on the clips below (`sprint*.jpg`, `k1*.jpg`, `ds1c.jpg`, `cs1.jpg`, `hd.jpg`, `bk*.jpg`, `sh3*.jpg`, `gl.jpg`, `ms*.jpg`, `dr*.jpg` in this folder).
Engine: `soccer-c/index.html`, with 20 px = 1 m on the ground and `BAR = 34` z = 2.44 m in height (13.9 z = 1 m).

**How far to trust a number.** A compilation can be cut, slowed or sped up. Every time below names its time base:
- **clock**: a match clock or tracking overlay on screen. Best.
- **live**: a live wide shot with natural motion and no clock. Assumed real time, ±10–15 %.
- **slow**: a replay. The slow-down is estimated from a fall or a flight under gravity.

Scales used:
- pitch lines: six-yard box 5.5 m, penalty area 16.5 m, arc top 20.15 m;
- the goal: 7.32 × 2.44 m;
- the ball: 0.22 m;
- a player: 1.8 m (a keeper 1.9 m).

---

## 1. Clips used

| # | Time | What it shows | Base | Measured |
|---|---|---|---|---|
| C1 | 4:36–4:45 | A long counter-attack carry, with the ball, from his own half to a goal. A defender slides and misses on the way. | clock (tracking overlay: time and distance) | 71 m in 9.3 s. Per second, from 1.8 s: 9, 10, 9, 8, 9, 8, 9, 8 m/s. **Average 8.8 m/s over 66 m, peak 10 m/s ±1** (overlay rounded to 1 m / 0.1 s). The first counted second is only ~5 m. The ball goes 4–6 m ahead per touch (scale: player height), about 1 touch per second. |
| C2 | 7:56–8:06 | A carry from deep, past several men, with yard marks drawn on the grass | live, with the editor's yard marks | 5→30 yd: 22.9 m in 2.67 s = **8.6 m/s**. 31→59 yd: 25.6 m in 2.67 s = **9.6 m/s ±0.6**. From ~5.5 m/s (already moving) to ~9 m/s takes **about 2 s**. A cut at 8:01–8:03 is a second camera on the same run; it is left out. |
| C3 | 6:37–6:48 | A keeper sweeps ~30 m out and slides to clear (6:40.2). He gets up and runs back to his goal as the ball is lobbed at the empty net. He finishes with a full-length dive at the post (6:46.8). | clock (match clock ticks once per video second) | Down at 400.2, **up and running ~1.7 s later**. The run back: ~25 m in ~3.9 s, average 6.4 m/s including getting up. The last 1.6 s: ~15 m, **≈ 9 m/s ±1.5** (side-on view, perspective). Takeoff at the six-yard line; ball met ~0.25 s later. |
| C4 | 5:11–5:16 | Double save. A low dive at the near post from close range; on his feet; a second dive to the other side. | live | 1st contact ~312.0 s. **On his feet +1.4 s; set in stance +1.9 s; 2nd dive and contact +2.8–2.9 s** (±0.15). |
| C5 | 5:19.4–5:20.8 | A scissor volley from ~2.5 m in front of the keeper; he saves low with one hand. | slow, 1.3–1.5× (from the volleyer's ~0.75 s video airtime vs ~0.5–0.57 s real for a 0.3–0.4 m jump) | Ball off the foot 320.12. Keeper's first move 320.47: **reaction 0.22–0.33 s real.** Hand from the hip to full stretch, ~1.3 m in 0.25 s video: **hand ≈ 5–8 m/s**. Ball ≈ 5–7 m/s (a mishit; scale: player height). |
| C6 | 9:46–9:52 | The highest header in the video: he climbs above a defender who is jumping too. | slow, ≈ 4–5× (rise to apex 1.7 s video; real ≈ 0.38 s for a 0.7 m rise) | Head at contact **≈ 2.56 m** (editor's mark). My cross-check: his waist at the defender's head height, so the body rose ~0.7–0.8 m; with a 1.87 m head height that gives 2.5–2.6 m. **Ball centre ≈ 2.6–2.7 m; CoM rise ≈ 0.7 m ±0.1; hang ≈ 0.75 s.** |
| C7 | 0:06–0:12 | A bicycle kick from a cross, about 15 m out, into the far top corner | live; the replay is slow (~2×) | Takeoff 6.98, contact ~7.2, back on the grass ~7.5: **airtime ≈ 0.5 s**. Ball in the net 7.92–8.0: **flight ≈ 0.75 s over 15–17 m → 20–23 m/s average (±3)**. **Contact ≈ 1.9–2.2 m** (the foot at the head height of a standing 1.9 m team-mate in the replay; ±0.2). The keeper goes late and does not reach it. |
| C8 | 8:46–8:51 | A long-range goal, ~25 m (arc + six-yard lines), low to the post | **rejected** | Contact 530.19, over the line 530.63: 0.44 s = 57 m/s, which no human kick reaches. This clip is probably sped up by the edit. Not used. It is a warning: trust only C1/C3-type time bases for speeds. |
| C9 | 11:04–11:10 | The keeper is rounded far out. The shot rolls toward the empty net and a defender sprints back and slides it off the line at the post. | live | Defender ~10–12 m in ~1.4 s (≈ 8 m/s ±1.5). His slide covers the last **1.5–2 m**, leg reaching across the line, and he ends inside the goal. The shot: ~12 m in ~1 s (a soft finish). |
| C10 | 11:37–11:42 | A scramble after a free kick: a keeper dive, then 2–3 blocks on or near the line by defenders, the keeper still down | live | Keeper down at 697.9, **standing again at ~700.3 (2.4 s)**, with bodies on him. Blocks at ~698.5, 699.1 and 699.6: **three in ~1.2 s**. |
| C11 | 5:26–5:31 | A close dribble along the edge of the box through 4–5 men | live; the edit freezes ~1.25 s | Ball within 0.5–1 m of the feet, a touch almost every step. **~15 m in ~3.7 s ≈ 4 m/s.** |
| — | not measured | 0:16–0:32 keeper beaten far out; 1:14–1:20 flying volley; 2:04–2:12 and 8:28–8:36 keeper multi-saves; 7:26–7:32 a save with hand then foot; 10:32–10:44 a recovery slide tackle; 12:14–12:26 a keeper's 61 m throw (editor caption, a record) | | They show the same kinds of limit; no scale or time base good enough to add numbers. |

---

## 2. The limits

"Normal top" = what good professionals do every match. "Peak" = a 90+ attribute on a good day, a few times a season.

| Limit | Normal top | Peak (seen here) | Needs | Risk / cost |
|---|---|---|---|---|
| Sprint speed (no ball) | 8.5–9.5 m/s | 9.8–10.3 (≈10.5 the very fastest) | speed | Fatigue; a hamstring later in the game |
| Carry at speed (ball pushed 4–6 m ahead, ~1 touch/s) | 8–9 m/s | 9.5–10 (C1, C2) | speed, dribbling, space ahead | A long touch is easy to steal; a slide from the side |
| Close dribble (touch every step, ball < 1 m) | 3–5 m/s | 5–6 | dribbling, balance, agility | Bumps, falls, fouls |
| Acceleration (0 → 95 % of top speed) | 3–4 s (τ ≈ 1.1–1.3 s) | 2.5–3 s (τ ≈ 0.9) | acceleration | — |
| Goal-line recovery + slide clearance | arrives in time when ≥1–2 m ahead of the ball's path | slide reach 1.5–2 m, ends in the net (C9) | speed, reading, tackling | Own goal, a penalty, collision with the post |
| Header contact height (ball centre) | 2.2–2.4 m | 2.6–2.7 m (C6), CoM rise 0.7 m, hang 0.75 s | jumping, height, timing | Head clashes, elbows, a fall on landing |
| Bicycle / overhead kick | contact 1.5–2.0 m, ball 15–20 m/s, on target rarely | contact ~2.0–2.2 m, 20–23 m/s, top corner (C7) | technique, balance, jumping | Lands on the back; a dangerous-play foul if a head is near; most go wide |
| Shot ball speed | 22–28 m/s (hard shot) | 30–35 m/s; above ~37 is not credible from match footage (C8 rejected) | power, technique | Over the bar or wide with full power |
| Keeper reaction (first move after the strike) | 0.20–0.28 s | 0.16–0.20 s; close range 0.22–0.33 measured (C5) | reflexes | Going early: wrong way |
| Keeper hand speed in a dive | 5–7 m/s | 7–9 m/s | diving, reflexes | — |
| Keeper lateral reach from the start spot (no step) | hand 2.3–2.7 m | 2.9–3.3 m (big keeper, a pre-step) | diving, height | A post; landing on the elbow; spilling it |
| Keeper sprint (run back, rush out) | 6.5–8 m/s | ~9 (C3) | speed | Left out of the goal |
| Keeper up after a dive | knees 0.6–0.9 s, standing 1.2–1.5, set 1.6–2.0 | second contact 2.8 s after the first (C4); from the knees ~1 s | agility, reflexes | Bodies on him: 2–2.5 s (C10) |
| Close-range save (≤ 3 m) | needs the ball within ~1 m of a hand or leg | one-hand low save at ~2.5 m (C5) | reflexes, positioning | Mostly luck; a foot or leg does most |
| Several blocks in a scramble | 1–2 | 3 in 1.2 s (C10) | bravery, positioning | Handball, own goal |

---

## 3. The engine against these limits

| Engine number (`soccer-c`) | Today | Verdict | Normal top | Peak (90+, good day) |
|---|---|---|---|---|
| Sprint `sp()` = 165·(.82+.3·spd)·1.3 px/s (AI ×LV.spd up to 1.03) | spd .5–.95: **10.4–11.9 m/s**, AI up to 12.2 | **too high** (+1.5–2 m/s) | 8.5–9.5 m/s | 9.8–10.3 m/s. Sprint ×1.3 → ×1.12 gives 9.0–10.2 m/s. |
| With the ball, sprinting: 150·(…)·1.15 | 8.4–9.5 m/s | realistic for a carry with long touches (C1, C2) | 8–9 | 9.5–10 |
| Burst ×(1+.38·acc) | up to ×1.36: **~12.9 m/s with the ball** | **too high** | ≤ ×1.05 | ≤ ×1.08, capped at the peak above |
| Acceleration: v += (target−v)·10·dt, so τ = **0.1 s** (95 % of top speed in 0.3 s; first-step ≈ 100 m/s²) | — | **much too high** (~10×) | τ 1.1–1.3 s speeding up (5→9 m/s takes ~2 s, C1/C2); slowing down quicker, τ ≈ 0.4–0.5 s | τ ≈ 0.85–0.9 s for acc .9+ |
| Slide `lunge`: 340 px/s × EF.slide | **17 m/s** flat | **too high** | starts at the runner's speed (6–9 m/s), slows to 0 over 1.5–3 m | reach 2 m (C9) |
| `gkSpeed` = 340·(.8+.4·dive) px/s (×1.1 «Δύσκολο») | **17–20 m/s** (to 22) | **too high ×2–2.5** (as the other study found) | run 6.5–8 m/s; side-shuffle 3–4.5 m/s | 8.5–9 m/s run (C3) |
| Dive speed `startDive` = 1.5 × gkSpeed | **25–30 m/s** | **too high ×4–5** | body 4–5 m/s, hand 5–7 | hand 7–9 m/s |
| `stretch` = 40+55·dive+10·(h−155)/45 px | **3.8–4.9 m** (dive .5–.9, 1.90 m) | **too high** (~1.5×) | 2.3–2.7 m hand from the start spot | 2.9–3.3 m. A bottom corner from the centre (3.5 m) needs a side step first (~0.3 s more). |
| `gkT` = rr(.85,1.2)·(.30−.16·gref); feet set ×.55 | 0.13–0.26 s; **0.07–0.15 set** | **too low when set**; a bit low otherwise | 0.20–0.28 s | 0.16–0.19 s (the floor of human visual reaction ≈ 0.15). Set feet ×.85–.9, not ×.55; screened or deflected +0.1–0.2 s. |
| Down after a save: parry .7, fingertip .9, dive-catch .5, smother .5 (+ the dive) | ~1.0–1.5 s to act again | **a bit short** | standing 1.2–1.5 s, set 1.6–2.0 s; a second dive from the knees possible at ~1.0 s | second save 2.8 s after the first (C4); in a crowd 2–2.5 s (C10) |
| Header window `airTouch`: z 30–64, d < PR+7+13·air px | ball **2.15–4.6 m**; reach 0.9–1.55 m sideways | **top far too high**; the sideways reach is fine | top z ≈ 33–34 (2.4 m) | z ≈ 37–38 (2.65–2.7 m), only when air() ≥ .9 |
| Overhead: z ≤ 55 (in the head window, so 2.15–3.95 m); pw = shotSpd(.6)·1.15 | contact up to **3.95 m**; ball **~36–39 m/s** | **too high** on both | contact z 20–28 (1.5–2.0 m), ball 15–20 m/s | z ≈ 31 (2.2 m), ~23 m/s |
| Volley: shotSpd(.6)·1.15 | ~36–39 m/s | too high | 22–28 m/s | ~32 |
| `shotSpd` = (360+460c)·(.85+.25·pow)·(.75+.25·fac), × q.pw × (.9+.2·str) | full power c = 1, pow .9: **44 m/s, up to ~48**; c .6: 34; c .35: 26 | **full power too high by ~35 %**; placed shots OK | hard 26–30; placed 18–24 | 33–35, cap 37. (300+330c) in place of (360+460c) gives ≈ 22 / 27 / 34–37 m/s for c = .35 / .6 / 1. |
| Header pace: max(260, .45·sp)+200·hdr+135 px/s | ~25–29 m/s for hdr .5–.9 (to ~34 off a fast ball) | **too high** (header 10–18 m/s; very hard ~20) | 12–16 m/s | ~20 |

---

## 4. What to change, in order

1. **Keeper and shot together.**
   - Bring the keeper to human numbers: run 7–9 m/s, dive hand 5–9 m/s, reach 2.3–3.3 m, reaction 0.16–0.28 s.
   - In the same change, bring the shots down: full power 26–35 m/s, overhead/volley/header as in the table.
   - Lowering only one makes keepers either useless or walls. With both real, a hard low shot inside the post from 16 m (~0.55 s flight) is saved only by a keeper who is set and already near it. That matches real goal rates.
2. **Acceleration.**
   - τ = 0.1 s is the single biggest "arcade" number: players reach full speed in a third of a second.
   - Real: 2–3 s to top speed, so a defender with a 1–2 m head start keeps it. That is what makes the run in C1 work: nobody who starts behind a 9–10 m/s carrier catches up.
   - Speeding up and slowing down should differ (slowing down is ~2–3× quicker).
3. **Sprint cap** at 9–10.3 m/s, **burst** at ≤ ×1.08, the **slide** at the runner's own speed slowing to 0 over 1.5–3 m.
4. **Air play:** header top ≈ 2.4 m (peak 2.7 for air() ≥ .9), overhead contact 1.5–2.2 m.
5. **The peaks as rare events, not as the ceiling.** A 90+ attribute should give the peak column on maybe 1 in 5–10 tries. Each try has its risk:
   - a fall after an overhead (stun .8 is fine);
   - a keeper slow to get up after a full stretch (≥ 1.2 s);
   - a carrier's long touch that a defender can step in to.

Note on the rejected clip (C8): edited compilations are often sped up. For any number that tunes the engine, use only clock or overlay clips (C1, C3) or gravity-checked replays (C6).
