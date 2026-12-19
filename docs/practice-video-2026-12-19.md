# Practice video: the keeper and the shots

**Video:** Screencast_20261219_192149.webm (12:10).
**Code:** soccer/index.html as of today.

## How I read it

- **Ball and keeper positions:** I tracked them from the mini-map at 15 fps (about 0.4 m per pixel), with the mini-map turned back into world px.
- **Zone of each kick:** read from the kick-bar flash, which shows for 0.4 s after a kick. It has no Q hint, and a chip shows the same flash.
- **Heights:** read from frames at 8–20 fps, using the gap between the ball and its shadow. With the day sun (dx .3, dy .4) and k ≈ 2.1 screen px per world px near the goal, z ≈ gap_y / 2.6 px. Treat these as ±25 %.
- **Units:** 20 px = 1 m. `BAR` = 34 px = 1.70 m. A player is 36 px tall.
- **Distances:** shooter to the goal centre.

## Sections of the video

- **0:10–7:04:** Free play. Ten yellow players against the keeper alone; the black figure is the referee. **12 goals.**
- **7:08–8:10:** Free kick with a wall.
- **8:14–9:22:** Corner.
- **9:30–12:10:** Throw-in, with white defenders.

Everything below is from the free-play section.

## 1. Timeline (free play)

Zones are b = blue tap, g = green, from the flash. "1v1" means the keeper rushed: the attacker came inside 22.5 m with nobody near him.

| t (s) | Event | Shooter | Zone | Ball path | Outcome |
|---|---|---|---|---|---|
| 17.06 | 1v1 shot | 18 m (D) | b | high arc, ~4 m at 0.3 s | **crossbar** at 17.80, drops out |
| 21.15 | 1v1 shot | 16 m | b | low, along the grass | **goal** (1), far post |
| 29.4 | 1v1 lob over the keeper (1–2 m from him) | 16 m | – (no flash read) | chip | wide of the post |
| 33.93 | long shot | 31 m | g | floating arc, ~3.5 m at 34.5 | over or wide (reset at 35.1) |
| 39.33 | long shot | 27 m | g | floating arc | skims the bar onto the net roof (40.25–40.40) |
| 44.93 | long shot | 26 m | g | floating arc | over at the near post (45.9) |
| 52.73 | 1v1 shot | 18 m | b | high arc | **crossbar** at 53.43, rebound |
| 54.45 / 56.20 | follow-ups | 5–7 m | b | low | saved, then wide |
| 62.20 | 1v1 lob | 16 m | b | high, drops and bounces under the bar | **goal** (2). The only high-ball goal, so the user's Q shot |
| 69.26 | 1v1 shot | 17 m | b | high | over (70.0) |
| 75.66 | 1v1 shot | 18 m | g | high | over at the near post (76.4) |
| 82.46 | 1v1 shot | 17 m | b | mid (~2 m) | **far post** at 83.05; keeper smothers the rebound |
| 90.06 | long shot | 22 m | g | high, then dips short | keeper takes it at his feet (90.98) |
| 102.00 | 1v1 shot | 13 m (in the box) | b | low | **goal** (3) |
| 107.80 | long shot | 27 m | g | floating arc | **crossbar** by the near post (108.78) |
| 120.00 | 1v1 shot | 13.5 m | b | low | **goal** (4) |
| 127.40 | 1v1 shot | 18 m | g | high | over (128.0) |
| 133.40 | 1v1 shot | 17 m | b | high arc | **crossbar** at 134.18 |
| 140.9–143 | goalmouth scramble at the near post | – | – | – | **goal** (5) |
| 178–181.5 | dribble along with the keeper to the near post, walked in | – | – | – | **goal** (6) |
| 187.86 | 1v1 shot | 20 m | g | mid | **far post** at 188.6 |
| 191.66 | 1v1 shot, keeper out at the box edge | 12 m | b | low | blocked by the diving keeper, then the post |
| 202–206.4 | dribble round the keeper on the byline, tapped in from the line (205.26 b) | – | – | – | **goal** (7) |
| 214.6–218.7 | tangle with the keeper at the penalty spot, then walked in | – | – | – | **goal** (8) |
| 237.4 / 240.3 | shots from close in | ? | – | – | loose in the six-yard box (not checked frame by frame) |
| 272.53 | shot | 19 m | g | mid-high, lands near the keeper | wide (273.4) |
| 293.8–295 | went round the keeper at the penalty spot, then shot (294.93 b) | – | – | – | **goal** (9) |
| 299.60 | 1v1 shot | 18 m | g | low | **goal** (10) |
| 347.3 / 353.33 | 1v1 shot | 12 m | b | low | **goal** (11) |
| 358.86 | long shot | 20 m | g | high | over the near post (359.6) |
| 366.33 | long shot | 27 m | g | floating arc | onto the net roof (367.3) |
| 372.60 | long shot | 20 m | g | high | over (373.4) |
| 379.40 | 1v1 shot | 16 m | b | low to mid | **goal** (12) |
| 401.9 / 411.7 | shots | 16 / 23 m | b / – | – | stopped short (keeper); not checked frame by frame |

## 2. One-on-ones: what the keeper does

The pattern is the same every time. The mini-map figures below are the shooter's distance, the keeper's distance off his line, and the gap between them.

| Kick | At −2 s | At −0.5 s | At the strike (−0.2 s) |
|---|---|---|---|
| 17.06 | 35 / 5.6 / 30 | 22 / 3.9 / 18 | 19 / 6.2 / 13 |
| 52.73 | 26 / 3.8 / 22 | 22 / 3.8 / 18 | 19 / 6.3 / 13 |
| 62.20 | 36 / 2.9 / 33 | 22 / 3.9 / 18 | 19 / 5.9 / 13 |
| 69.26 | 32 / 3.4 / 29 | 20 / 5.4 / 15 | 18 / 8.7 / 9 |
| 82.46 | 30 / 2.9 / 27 | 19 / 6.8 / 12 | 17 / 6.9 / 10 |
| 102.00 | 30 / 3.3 / 27 | 18 / 3.9 / 14 | 15 / 6.5 / 8 |
| 133.40 | 28 / 3.6 / 24 | 20 / 4.3 / 16 | 18 / 6.8 / 11 |
| 379.40 | 31 / 2.5 / 28 | 21 / 4.7 / 16 | 19 / 6.7 / 12 |
| 401.93 | 29 / 3.0 / 26 | 21 / 4.8 / 17 | 19 / 7.2 / 12 |

**Where he is when the attacker breaks:** on his line, 2.5–4 m out, until the attacker is about 22 m away. He does not step up and down with the ball before that.

**What he does:**
- **When he moves:** only in the last 0.5–1 s before the strike. He sprints out to 6–7 m, the edge of the six-yard box. He is still running forward, or has only just stopped, when the ball is struck from 16–19 m. So at the strike there is a 9–13 m gap between him and the shooter.
- **How close he gets:** he never closes that gap. He does not spread at the feet, and he does not set himself at 3–5 m from the ball.
- **The dive:** 0.2–0.3 s after the strike, he always does the same thing: a sideways, flat, ground-level dive from where he stands. See 21.45, 52.98, 62.45, 102.25, 120.25, 133.65 and 379.77. Against the high shots, he dives flat under a ball 3–4 m above him: 17.39–17.50, 52.98–53.26, 62.45–62.70, 127.77, 133.77. He then lies down while the ball drops onto the bar or into the net.
- **Low shots:** the ball passes beside or behind his hands (21.57, 102.5, 120.37, 300.1, 353.6).

**When he does come right out** (29.4, 191.3, 214.6–216.1, 294.2):
- After a loose touch, he sprints 10–12 m out (29.15–29.40: 12 m off his line).
- He then stands upright 1–2 m from the attacker and does not go down for the ball. The attacker chips him (29.40), or they overlap for about a second without a tackle (214.85–215.60).
- His late dive at the feet misses (216.10, 204.25, 294.55), and the attacker walks round him.

**On the byline and at the near post** (178.3–181, 202.5–205.3): he jogs beside the carrier, shoulder to shoulder, and never challenges.

**Long shots (26–31 m)** (33.9, 39.3, 44.9, 107.8, 358.9, 366.3, 372.6): he stands upright on his line, arms down, and does not move while the ball floats over the bar or hits it (e.g. 40.04–40.40, 108.45–108.86).

**What looks stupid, compared with a real keeper:**
1. He leaves his line far too late, at 22 m, and then sprints during the strike. A real keeper moves out early, while the ball is in play and the attacker's head is down, and is **set** at the strike.
2. He stops at the six-yard line, 10–13 m from a shooter at 17–19 m. That is the worst spot. He is too far to block or smother, and too far off his line for the lob and the dipping shot. A real keeper is either 3–5 m from the ball and set, or near his line.
3. He dives flat under high balls every time. A real keeper stays on his feet, backpedals and tips over, or does nothing for a ball over the bar.
4. He does not attack the loose touch, or he arrives and stands upright. A real keeper smothers at the feet the moment the ball leaves the attacker's foot.
5. He shadows a dribbler to the post without a challenge.
6. **Stuck carriers at the line** (179.8–181.0, 204.5–205.3, 216.6–217.4): this is the user's "it won't let me walk into the goal". The carrier stalls at the goal line by the near post for about 1 s before scoring.

## 3. Shots

### Q shots (chips)

| t | Distance | Zone | Path | Result |
|---|---|---|---|---|
| 62.20 | 16 m | b | high, drops just in front of the line and bounces in | goal (the user confirms it is the Q one) |
| 29.4 (probably) | 16 m, keeper 1–2 m away | ? | over his head | wide |

### Non-Q shots

| t | Distance | Zone | Peak height | Height at the line | Time to the line | Result |
|---|---|---|---|---|---|---|
| 21.15 | 16 m | b | low (<0.5 m) | grass | ~0.8 s | goal |
| 102.0, 120.0, 353.3 | 12–13.5 m | b | low | grass | ~0.6 s | goals |
| 299.6 | 18 m | g | low | grass | ~0.6 s | goal |
| 379.4 | 16 m | b | ~1 m | ~0.5 m | ~0.6 s | goal |
| 82.46 | 17 m | b | ~2 m | ~1 m | ~0.6 s | far post |
| 187.86 | 20 m | g | ~1.5 m | ~1 m | ~0.7 s | far post |
| **17.06** | 18 m | b | **~4 m** at 0.3 s | **at the bar** | 0.75 s | **bar** |
| **52.73** | 18 m | b | ~4 m | **at the bar** | 0.7 s | **bar** |
| **133.40** | 17 m | b | ~3.5 m | **at the bar** | 0.75 s | **bar** |
| **107.80** | 27 m | g | ~3.5 m | **at the bar** | 1.0 s | **bar** |
| 39.33 | 27 m | g | ~3.5 m | at the bar, just over | 0.9 s | roof of the net |
| 33.93 | 31 m | g | ~3.5 m (measured 34.5) | ? | 1.05 s | out |
| 44.93, 69.26, 75.66, 127.4, 358.9, 366.3, 372.6 | 17–27 m | g / b | 3–4 m | just over the bar | 0.7–1.0 s | over |
| 90.06 | 22 m | g | ~2.5 m, then dips | lands short | – | keeper |

**The user's finding holds.**
- **From inside the box** (12–16 m): every non-Q shot was low and nearly every one scored.
- **From outside the box:** 17 non-Q shots from 17–31 m.
  - **16 of them floated: 4 crossbar, 2 post, 9 over, 1 keeper.** The one low one (299.6, at 18 m) was a goal.
  - **None scored.** Not one of these floaters hit the net.
- **The crossbar, as the user says:** 4 clean bar hits (17.80, 53.43, 108.78, 134.18), plus 39.33 skimming over onto the roof.
  - **All four came down onto the bar.** The arc peaks at about half the flight and is falling at the line. They are not rising shots that clip the bar.
  - **Arrival height:** 27–41 px (1.35–2.05 m), the code's bar band.
  - **Peaks:** ~70–90 px, about 2–2.5 × `BAR`. These look like lobs because they are lobs.
- **The rest go just over:** arrival 42–74 px.
- **Zones used:** the user used only blue and green. There was no yellow or red in the whole free-play section, so no power or "rocket" shot was ever struck.

## 4. Diagnosis from the code

### The floating non-Q shots and the bar hits

Everything happens in `strike()`.

**(a) The height error is large, symmetric and grows with flight time.** Line 1170:
`ez = 1350·max(0, 1 − acc − .12)·T·SH_EH(.3)·(green 1 | blue .5)`, then line 1171: `z = rr(k.z) + ez·rr(−1, 1)`.
- `acc` here is the situational accuracy, with the sprint ×.85, the angle and the balance penalties. It is often 0.55–0.7 when running at goal.
- The error at the goal line is then:
  - blue from 17 m: ±26–47 px;
  - green from 17 m: ±40–73 px;
  - green from 27 m: ±63–116 px.
- Half of that error is upward, so the aim point at the line is often 30–80 px, around and above the 34 px bar.

**(b) Line 1173 folds every big miss into "just over".** `if (z > BAR + 50) z = BAR + rr(8, 40)` sends z = 42–74, so every big upward miss ends just over the bar. With the bar-hit test (|z − 34| < 7, `ballStep`), I simulated the mix:
- bar band 6–20 %, and over 3–38 % (with a placed shot at acc .7 from 12–17 m, 0 %);
- per shot, by distance and accuracy.

Over the 17 outside shots that predicts roughly 2 bar hits and 4–5 overs. The video had 4 and 9. So the bias is real, and the player's accuracy in play is lower than the cases I simulated.

**(c) A blue "placed" shot stops being low once the error lifts z to 22 px or more.** Line 1176: `low = kind==='placed' && z<22`. The shot is then solved by the launch at line 1177 with `lc = 0`, which is full gravity: 900 px/s², 4.6 × real.
- To reach z = 34 at 17 m it needs vz ≈ 373 px/s, which peaks at ~77 px (3.9 m) halfway and then falls onto the bar.
- I simulated this: a blue tap from 17 m at acc .55 is lofted 36 % of the time, and from 27 m 41 %.
- This is exactly the 17.06, 52.73 and 133.40 shape: a tap that becomes a lob.

**(d) Even with no error, the drive arcs high from long range.** For the drive, `lc = 520` leaves g_eff = 380. Aimed at 13 px at the line:
- from 25 m it peaks at 37 px (1.1 × bar);
- from 30 m at 53 px (1.5 × bar);
- from 35 m at 70 px (2 × bar), at 55 % of the path.

Against a bar drawn at 1.70 m, lower than a 1.82 m player, any 25 m+ drive passes over a standing man and looks like a lob. The camera tilt (`TILT` .62) also shows height 1.6 × larger than ground depth.

**(e) Why the box edge is the boundary.** Line 1174 forces `z ≤ 2–8` (blue/green) when the keeper is within 160 px (8 m) of the ball and more than 2 m off his line. The keeper stops at 6–7 m from goal, so this applies only to shots from about 14 m or closer, which is inside the box. Outside it, (a)–(c) act.

**Not the cause:**
- **No automatic chip:** `request(p, 'chip')` exists only in the CPU `carrier()`, at line 2191–2192.
- **No stale lift flag:** `inp.lift` is read once on key-down, at line 1897.
- **Not a Q chip:** a blue or green chip cannot hit the bar. It lands at 82–98 % of the distance (`chipShot`: vz 285/340). A yellow chip crosses the line at ~23 px. The bar hits are therefore real shots.

### The keeper

| What I saw | Cause in `keeper()` |
|---|---|
| He waits on his line until 22 m | The rush starts only at `hyp(ow − goal) < PBD + 120` = 450 px (line 2284). Before that, line 2302 puts him `clamp(20 + (bd − 150)·.05, 20, 55)` px out (1–2.75 m), with no stepping out as the attacker comes. |
| He stops at 6–7 m, 10–13 m from the shooter | Line 2292: `k = max(set ? PR+12 : 120, dd − (dd > 300 ? 130 : 999))`. With the attacker beyond 15 m, he goes to 130 px from the goal centre. Inside 15 m, he goes to 120 px (6 m) in front of the attacker. "Set" and closing (150 px/s to his feet) start only at d < 160 (line 2291). The shooter strikes at 17–19 m, before any of this. |
| He is still moving at the strike | The sprint out starts ~0.5 s before the strike. The wind-up freeze (line 2282) holds him only .08–.14 s. `svDec` then gives −.1 for a keeper still moving (line 2262). |
| A flat dive under high balls | With `oneOut` (set at line 2259), the dive at line 2266 goes to `(p.x, b.y + b.vy·tt2)`, sideways from where he stands. It never looks at `b.z` or at the ball's height when it reaches him. Only `b.chip` balls get the backpedal (line 2253). The high non-chip shots of 4(c) are treated like ground shots. |
| He does not smother the loose touch, and stands 1–2 m away | The smother (line 2286) needs the ball loose **and** `dist(p, b) < reach + 40` ≈ 83 px. While coming out he aims at 120 px in front of the man, so he arrives as a blocker, not at the ball. Once close, `p.spread = d < 110` (line 2290) stands him still and spread only when the shooter is charging. Otherwise he walks at 150 px/s. |
| A carrier stalls at the goal line by the post | This is not the keeper. In `ballStep`, a carried ball is clamped to `L+BR … R−BR` (line 1088), so a dribbler cannot take it over the line between the posts. |

## 5. Recommended fixes, ranked

1. **Make the shot height error small, mostly downward, and keep blue low** (`strike`, lines 1170–1177).
   - Cap `ez` at about ±12 px and drop the `T` factor, or use √T.
   - A blue shot stays `low`, whatever the error.
   - Remove the fold to `BAR + rr(8, 40)` for blue and green, so over-the-bar misses come from red or from a bad situation, not from every long shot.
   - This alone removes most floaters and bar hits.
2. **Flatten the long drive** so its peak stays under the bar (≤ 30 px) up to 30 m.
   - Either raise the drive's `lc` (520 → ~650), or solve vz for the apex at or past the goal line, as `power` already nearly does.
   - Give yellow (`power`) a genuine "rocket": z 24–32, still rising at the line. Tell the user that a held bar (yellow) gives it, because nobody pressed it in this video.
3. **The keeper's one-on-one approach** (lines 2284–2292).
   - Start the advance earlier: from ~30 m, or whenever the carrier is clear. Step out on the line of the ball as it comes.
   - Be **set** (feet still, weight forward) at about 3–5 m from the ball when a shot is possible. A shot at ~16 m should find him about 10–12 m off his line and set, not halfway and sprinting.
   - Keep the "stop at 6.5 m" only for a carrier still far out and wide.
4. **Make the keeper's dive height-aware off his line.**
   - In the `oneOut` branch, take the ball's z when it reaches him (flySim or z + vz·t − 450t²).
   - Above his reach (~45 px): backpedal and tip, or stay up. Do not do the flat ground dive.
   - Dive toward where the ball passes in front of him, not sideways in place.
5. **Smother the loose touch.** When `dist(b, ow) > 16` and he can reach the ball first (his speed against the carrier's), go at the ball, not at 120 px in front of the man. Widen the smother window beyond `reach + 40`.
6. **Let a carried ball cross the goal line inside the goal mouth.** In `ballStep` line 1088, clamp x to `R + NET` when |y − CY| < GH. This fixes "it won't let me walk it in".

## Not checked

- The free-kick, corner and throw-in sections.
- Frame by frame: 237–241, 347, 401.9 and 411.7.
- I cannot tell Q from no-Q from the screen. The two Q shots are named from the user's hint and the chip physics.
- Heights are ±25 % (a shadow-gap estimate).
