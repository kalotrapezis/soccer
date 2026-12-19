# Ball lock in a late-90s football game: a video study

A measurement of how the "lock" between ball and player behaves in a commercial football game of 1998, to calibrate our own lock (reception, `Reception.game`, PLAN.md "το κλείδωμα ξεκλειδώνει με την απόσταση"). **Measurement only**: we copy no look, names or assets.

- **Source**: a 651 s PC gameplay video, 1280×720, 30 fps, game area cropped to 960×720. One full friendly match (5–0) at the game's short match length. A human controls the red team, and a yellow ground marker shows his player. The CPU plays the yellow team.
- **Method**: a scan of the whole match at 0.5 fps, overview sheets at 2–3 fps for ~25 windows, and dense sheets at 5–10 fps (480 px tiles) for 15 events. Distances are read against the player's own height on screen. **1 bh (body height) ≈ 1.8 m.** Where the pitch lines show, the penalty box (16.5 m) and goal area (5.5 m) confirm the scale.
- **Precision**: the camera is high and tilted, it zooms and pans all the time, the ball is 3–6 px, and at 10 fps a 15 m/s ball moves 1.5 m between frames. Lock distances are therefore **±0.2 bh (±0.35 m)**, and ball heights in the air are guesses from the shadow and the arc. Shares come from a small sample (6 crosses, 4 long balls), so the ranges are wide.

## Measured events

Times are seconds into the video. *Dense* means read at 5–10 fps; *coarse* means read at 2–3 fps only.

| # | Time (s) | Kind | Outcome | Ball vs receiver | Lock distance at gain | Read |
|---|---|---|---|---|---|---|
| 1 | 37.6–38.5 | kick-off ground pass back, ~12 m | reached team-mate | arrived ~1.2 bh to his side; he ran 3–4 m to meet it | 0.3–0.6 bh | dense |
| 2 | 50.6–51.5 | keeper's kick out, ~30 m | intercepted (red) | — | ~0.5 bh | coarse |
| 3 | 54.6–55.6 | ground pass, ~15 m | intercepted, then **loose**, won by red #19 | interceptor ran across the line | 0.3 bh; his touch knocked it 1–1.5 bh away | dense |
| 4 | 72.0–72.6 | slide tackle on the dribbler | **loose**, ~2 m; nearest yellow won it in 0.4–0.6 s | — | 0.3 bh | dense |
| 5 | 73.4–74.2 | ground pass, 8–10 m | reached team-mate | on target, ~0.5 bh | ~0.3 bh | dense |
| 6 | 79.4–81.6 | forward ground pass into space, ~20 m | no red near: **loose**, a yellow chased it 1.8 s | yellow 1.3 bh behind at the start, still 0.7–1 bh behind for 1.5 s | ~0.5 bh, only once the ball slowed | dense |
| 7 | 82.1–82.6 | short pass, ~8 m | reached team-mate | on target | ~0.3 bh | dense |
| 8 | 82.5–85.4 | lofted long ball, 35–40 m | aerial duel, header, no one locked it | dropped between a red and a yellow, 0.5 bh apart | — (header) | dense |
| 9 | 85.4–87.8 | three headers in a row ("ping-pong") | yellow finally gathered it | each header sends the ball 10–15 m and high | ~0.4 bh at the end | dense |
| 10 | 105.3–107.6 | lofted cross, ~25 m, to the near post | reached the attacker, first-time goal | defender ~0.5 m from him | 0.3–0.5 bh (first time) | dense |
| 11 | 149.3–151.0 | cross from the right byline | defender's header, red chests it, ball pops **loose** 1–1.5 bh, yellow #11 wins it | dropped onto the red/yellow pair | red 0.3 bh (lost it); yellow 0.4 bh | dense |
| 12 | 173.2–174.7 | corner | reached an attacker ~11 m out, first-time goal | in a crowd | ~0.5 bh | dense |
| 13 | 233.3–234.5 | corner, low, to the box edge | reached team-mate; shot saved | defender ~1 m away | ~0.5 bh | dense |
| 14 | 235.1–236.5 | keeper's parry loops 1.4 s | **loose** in the goal area, scramble | — | — | dense |
| 15 | 374.5–376.4 | corner | cleared/loose in the box, red picked it up at the box edge | — | ~0.5 bh | coarse |
| 16 | 385.0–386.0 | corner | passed **0.3 bh from a defender, who did not get it**; reached red #19 ~2 m behind him; goal | defender in the path | 0.5–1 bh | dense |
| 17 | 620.4–623.6 | long clearance, ~35 m | to nobody: nearest red 15–20 m away; keeper collected | out of everyone's reach | — | dense |
| 18 | 146–149 | dribble along the wing, 3 s, defender 1–2 m away | kept | — | ball stays ≤0.5 bh | coarse |
| 19 | 588–592 | dribble past two defenders | kept until the shot | — | ≤0.5 bh | coarse |
| 20 | 563.3–564.6 | pass out of a duel | reached team-mate | — | ~0.5 bh | coarse |
| 21 | 342.6–343.3 | duel near the box | loose for ~0.5 s | — | — | coarse |
| 22 | 346.6–348.0 | duel near the box | attacker kept it | defender alongside | — | coarse |
| 23 | 493.6–494.3 | duel | loose ~1 bh, then a pass | defender alongside | — | coarse |
| 24 | 438.0–439.6 | duel in midfield | loose, red gathered it | — | — | coarse |
| 25 | 376.7–377.6 | shot, keeper parries over (not a pass) | corner | — | — | dense |

## Summary numbers

| Quantity | Value | Range / note |
|---|---|---|
| Lock distance (ball to the receiver's body when it starts moving with him) | **median ~0.35 bh ≈ 0.6 m** | 0.3–1.0 bh ≈ 0.5–1.8 m. The 1 bh cases are first-time finishes and a corner that dropped behind a defender. |
| Ground passes ≤15 m that reached the team-mate | 4 of 5 | the 5th was intercepted |
| Crosses and corners ending loose or with the defence | **2 of 6 (~33 %)** | with 6 crosses the true rate could be anywhere from ~10 % to ~60 % |
| Long balls (≥20 m) ending loose or with an opponent | **3–4 of 4** | lofted balls are mostly decided by header duels, and those do not lock |
| How far off a failed ball arrived | contested: **1–2 bh (2–4 m)** from the receiver; uncontested long ball: **15–20 m** from the nearest attacker | |
| Receivers' reaction | **0.2–0.3 s** after the kick (one 10 fps frame, sometimes two) | resolution-limited |
| Loose-ball chase before a lock | 0.4–0.6 s when the ball is 1–2 m away; **1.8 s** when it ran 20 m | |
| Tackle → loose ball | slide tackle knocked it **~2 m** loose; not a clean steal | 1 dense case, 3 coarse |

## Observations

1. **The lock is short-range.** A receiver gains the ball at about half a body height (0.5–0.6 m), never at 2 m. A player chasing a rolling ball stays 0.7–1 bh behind it for 1.5 s without gaining it (event 6). He gains it only once he closes to ~0.5 bh and the ball has slowed.
2. **No visible magnet pull.** At 10 fps the ball's path stays straight and its speed does not change near the receiver. The player moves to the ball, not the ball to the player. Any bend the game adds is below what this video can show (≈0.2 bh).
3. **Receivers run to meet the ball.** The intended receiver starts moving 0.2–0.3 s after the kick, toward the ball's line rather than waiting (events 1, 10, 16). Attackers in the box arrive on the run and often finish first time, with no visible "settle" (events 10, 12, 16). The human's marker jumps to the intended receiver about when the ball is kicked. Whether the human's man is also moved for him cannot be told from video; he moves just like the CPU receivers.
4. **Proximity is not enough.** In event 16 the corner passed 0.3 bh from a defender at chest height, and the defender did not get it; the attacker 2 m behind did. The lock seems to depend on ball height and on who the ball is "for", not on distance alone.
5. **The air is not locked.** High balls end in header duels. The header sends the ball 10–15 m away as a new loose ball, and three headers in a row are common (events 8, 9). This is where the game looks most "physical" and least locked.
6. **Loose balls come from contact, almost never from dribbling.** In ~6 dribbles of 2–4 s each, the ball never left the dribbler by itself. It came loose after a tackle (about 2 m, event 4), after an interception touch (1–1.5 bh, event 3), and after a chest control under a defender's header (event 11). Each time the nearest player locked it within 0.4–0.6 s.
7. **Duels happen at 0.5–1 bh.** The defender is alongside or diagonal to the dribbler before the ball changes hands. The result is a loose bouncing ball more often than a clean steal.
8. **Bad long balls simply go to whoever is nearest.** A clearance with no attacker within 15 m (event 17) rolls on to the keeper. No one stretches for it, and the game does not bend it toward anyone.

## Recommended values for our engine

These are mapped onto the reception lab (`body/reception.js`: `reach()`, `GAP`, the contest in `gameOf`, `assistCm`/`assistDeg`). 20 px = 1 m.

| Engine value | Recommendation | Why |
|---|---|---|
| Ground-ball lock reach (from the body centre) | **0.6 m (12 px) normal, up to 1.0 m (20 px) with a stretch or sidestep pose** | the median lock is 0.35 bh ≈ 0.6 m; the far end is ~1 bh at full stretch |
| Toe at full stretch under pressure (`R.rl + .35`) | keep it, as the rare edge case | no case beyond ~1 bh was seen |
| Aerial reach (chest, head) | **1.0–1.2 m from the body axis, ≤ head height + a jump** | heading duels decide high balls |
| Header outcome | the ball does **not** lock: it is redirected 8–15 m, and the next nearest player chases it | events 8, 9 |
| Invisible assist before the touch | **keep ≤5 cm** (as `assistCm` now) | no pull is visible in the video |
| Assist after a heavy touch | **keep ≤20°** (as `assistDeg`) | loose touches go 1–2 m, not toward the player |
| Receiver run-up | start **0.25 s** after the kick, run to the ball's line, not to the kick target | observation 3 |
| Contest radius (an opponent who can contest a reception) | **≤1 m (≈0.5 bh) from the ball at contact**, plus ball height: a defender at the wrong height does not take it | observations 4 and 7 |
| Loose distance after a tackle or heavy touch | **1.5–2.5 m**, random direction weighted away from the tackler | events 3, 4, 11 |
| Cross failure share (with defenders in the box) | aim for **~30–40 %** | event sample |
| Long ball (≥25 m, lofted) failure share | aim for **~50–70 %**, mostly via header duels | event sample |
| Self-loss while dribbling at a normal pace | **~0**; only when sprinting (the PLAN's knock-ahead) or under contact | observation 6 |

The video agrees with the current PLAN rule: the lock is a short magnet that "ξεκλειδώνει με την απόσταση". In the 1998 game the lock looked like this: no visible pull, a 0.5–1 m reach, receivers who run to the ball, and air balls and contacts that create loose balls.

## Frame sheets worth looking at

They are in the session scratchpad and are not kept. To rebuild one, run ffmpeg on the video at the times given.

- **A lock at the edge of reach**
  - `d/e038_1.png` (37.4–39.1 s, crop around the receiver): the receiver runs 3–4 m to meet a back-pass and locks at ~0.5 bh.
  - `d/e079_2.png` + `d/e081_1.png` (80.4–82.6 s): a yellow chases a rolling ball for 1.8 s at 0.7–1 bh and locks only at ~0.5 bh.
  - `d/e385_1.png` (385.4–386.5 s): a corner goes past a defender at 0.3 bh and locks on the attacker behind him.
- **A ball that ran out of reach**
  - `d/e620_1.png` + `d/m620_1.png` (620.2–625.3 s): a long clearance with no attacker within 15 m; the keeper collects.
  - No cross in this match ran out of play untouched. The nearest example, a cross lost to a defender's header, is `d/e149_1.png` + `d/e150_1.png`.
- **A defender winning a loose ball**
  - `d/e150_1.png` (150.3–151.4 s): the attacker's chest control pops the ball 1–1.5 bh away and yellow #11 takes it at ~0.4 bh.
  - `d/e072_1.png` (72.0–74.2 s): a slide tackle sends the ball ~2 m loose, and the nearest defender gathers it.
  - `d/e054_1.png` (54.6–56.8 s): an interception touch goes loose and an attacker wins it back.

(All paths are under `/tmp/claude-1000/s/132005544844/scratchpad/lock/`.)

## Limits

- This is one match, against the CPU, on one difficulty level. A human-versus-human match may show more loose balls.
- No crosses went out for a throw-in or a goal kick in this match, so the "runs out of play" rate is unmeasured.
- Replays after goals are celebration close-ups, not reception replays, so they add nothing here.
- Whether the human's player is moved for him cannot be told from video. It needs the game in hand or a video with the controller on screen.
