# The body model (`body/`)

A 3D skeleton for the footballers of Ποδόσφαιρο. It is the base for more realistic movement (hips, knees, shoulders, ankles), and later for a 3D renderer. Plain JavaScript, no libraries, no images. It is not yet used by `index.html`.

| File | What it is |
|---|---|
| `skeleton.js` | The model. Pure (no DOM). It exposes the global `Body`, and `module.exports` under node. |
| `draw2d.js` | Draws a projected skeleton in the game's flat 2D style: `Body.draw2d(ctx, pts, B, look, ppm)`. |
| `viewer.html` | Inspects every pose by keyboard. It also measures the cost per player. |
| `test.js` | `node body/test.js`: 80 checks. Exit code 0 means all passed. |

## Units and frames

- **Units:** metres and seconds. Angles inside a pose are in degrees.
- **Body frame:** x forward, y to the player's own left, z up. The origin is the spot on the grass under him.
- **Game world:** x to the right, y down the screen (toward the TV camera), z up, 20 px = 1 m (`Body.PPM`). A placement is `place = {x, y, yaw}`, in metres, with `yaw` the game's facing angle `atan2(fy, fx)`.
- **The body object:** `B = Body.make(h_cm, w_kg, build = 1)`.
  - **Lengths** come from the height, using Drillis & Contini (1966) as drawn in Winter, *Biomechanics and Motor Control of Human Movement*, 4th ed., fig. 4.1. Fractions of the height H: thigh .245, shin .246, ankle height .039, hip height .530, lumbar .10, chest .188, neck to head centre .115, upper arm .186, forearm .146, shoulder half-width .115 (biacromial .259), hip-joint half-spacing .052.
  - **Widths** (shoulders, waist, limbs) grow with `bulk = sqrt(BMI / 23) × build`.

## Joints and limits

A pose is a `Float64Array(32)`; `Body.DOF` holds the names and `Body.LO` / `Body.HI` the limits.

**Signs:**
- **flex +** is forward: the spine bends forward, the arm or thigh swings forward, the elbow or knee bends, the ankle lifts the toes.
- **abd +** is away from the body.
- **rot +** is external: the toes or forearm turn outward.
- **lat +** leans to his left.
- **twist +** turns to his left.

| Index | DOF | Limits | Notes |
|---|---|---|---|
| 0–2 | `x y z` | ±4, ±4, 0–1.6 m | The pelvis (between the hip joints) in the body frame; `z` is its height. |
| 3–5 | `pitch roll yaw` | ±100°, ±100°, ±180° | The whole pelvis: forward lean, lean to his left, turn to his left. This is the body, not a joint. |
| 6–8 | `spFlex spLat spTwist` | −30…90, ±35, ±45 | The lumbar joint to the chest. |
| 9–11 | `nkFlex nkLat nkTwist` | −60…50, ±40, ±70 | The neck to the head. |
| 12–14 / 16–18 | `shFlex shAbd shRot` L / R | −60…180, −30…180, −70…90 | The shoulder. |
| 15 / 19 | `elbow` L / R | 0…150 | |
| 20–22 / 26–28 | `hipFlex hipAbd hipRot` L / R | −30…125, −30…50, −40…45 | The hip. |
| 23 / 29 | `knee` L / R | 0…150 | Bends one way only. |
| 24–25 / 30–31 | `ankle ankleRot` L / R | −50…30, ±30 | Ankle: plantar −, dorsi +. `ankleRot` is the foot's turn (subtalar plus tibial rotation). |

**Output points (`Body.PTS`, 28):**
- **Joints:** `pelvis spine neck head`, then `shL elL wrL` and `shR elR wrR`, then `hipL knL anL heL toL` and `hipR knR anR heR toR`.
  - `to*` is the ball of the foot; `he*` is the heel.
- **Drawing helpers:** `chestF headF` (a point 10 cm in front of the chest and of the head, to tell facing), `waistL/R seatL/R` (corners of the shirt and the shorts), and `ground headGround` (for the shadow).

**Forward kinematics:** `Body.solve(B, q, place, out)` returns the 28 points in the world, in metres. A pose that would sink into the grass (a fall, a slide) is lifted until nothing goes below it.

## Clips

`Body.NAMES` lists 25 clips. `Body.sample(B, name, t, o, out)` gives the pose at time `t`. `o` = `{speed, side, acc, lat, w}`:
- `side: -1` mirrors the clip: a left-footed kick, a dive to the right, a turn to the right.
- `acc` (m/s²) adds a forward lean.
- `lat` (m/s²) and running on a curve add a sideways lean.

**The clip kinds:**

- **Locomotion (`kind: 'gait'`):** `walk jog run sprint jockey backpedal turn dribble shoulder celebrate`.
  - **One generator** drives all of them. Its inputs are a velocity in the body frame and a turn rate.
  - **Each foot** lands on a fixed spot of the grass: where the body will be at the middle of that foot's stance. The leg reaches it by two-bone IK, so a planted foot never skates.
  - **Speed sets the stride:**
    - Steps per second = `(1.55 + .35 v) / sqrt(h / 1.8)`. That is 2.0 walking, 3.4 running at 5.2 m/s and 4.3 sprinting at 7.8 m/s, so stride length and cadence both grow with speed.
    - Ground contact: .6 of the stride walking, .34 jogging, .26 sprinting (contact .27 s → .12 s).
    - Heel lift at toe-off: 25° to 70°. Swing height: 0.1 to 0.48 m.
    - Pelvis: height 98 % of standing hip height walking, down to 85 % at mid-stance when running.
    - Lean: 5° walking, 15° sprinting.
    - Arm swing: ±20° walking, ±68° sprinting. Elbow: 40° walking, 100° sprinting.
  - **The variants:**
    - `jockey`: side-on, low, on the balls of the feet. The left foot is forward and the feet never cross.
    - `turn`: a turn on the spot, the speed being rad/s, in pivot steps.
    - `dribble`: the right foot reaches for the ball every 2 steps, every 4 at a sprint.
    - `shoulder`: a lean and an arm bar to his left.
    - `celebrate`: arms up.
- **Standing loops (`kind: 'stand'`):**
  - `idle`: on the toes, a small bounce, a head check to each side.
  - `gk-ready`: wide stance, low, hands up.
  - `protest`: arms spread, palms up.
- **Actions (`kind: 'keys'`):**
  - **The clips:** `pass shot lofted header chest tackle slide fall gk-dive gk-catch gk-roll throw-in`.
  - **Key poses** blend with smoothstep.
  - **Authoring:** for a 1.80 m man kicking with the right foot and diving to his left.
  - **Ball paths:** `Body.ball(B, name, t, o, hands)` gives where the ball is, for the viewer.

**Other helpers:**
- `Body.period(B, name, o)` gives a cycle's period or an action's length.
- `Body.travel(B, name, t, o)` gives how far a cycle moves the body (`[x, y, yaw°]` in the body frame of `t = 0`).
- `Body.blend(a, b, u)` interpolates joint angles. Since every limit is a box, a blend of two legal poses is always legal.
- `Body.mirror(q)` mirrors a pose.
- `Body.within(q)` returns the first DOF outside its limits, or `null`.
- `Body.clampPose(q)` clamps a pose to the limits.

**Foot contact:**
- `Body.legIK(B, q, side, x, y, z, yaw, pitch)` puts the ball of the foot on a point of the body frame, with the foot heading `yaw` and the heel up by `pitch`. It uses soft IK near full extension, so a straightening knee eases in instead of snapping.
- `Body.plant(B, q, place, side, X, Y, yawWorld)` does the same for a point of the game world.

**The animator:** `new Body.Anim(B)`.
- `play(name, o)` changes the clip with a 0.15 s crossfade. Between two locomotion clips the stride phase carries on.
- `update(dt, place)` returns the pose. With `place`, a foot in contact is locked to the spot of the grass it landed on, even if the engine's speed changes between frames. The test drifts under 1 cm while accelerating from 4.4 to 6.8 m/s.

## The pose format and how to add a pose

An action is a list of key poses in `ACTIONS` (in `skeleton.js`):

```js
myMove: { dur: 1.0, ball: (t, hands) => [x, y, z], keys: [
  { t: 0,   r: [x, y, zShare, pitch, roll, yaw], sp: [flex, lat, twist], nk: [flex, lat, twist],
            aL: [shFlex, shAbd, shRot, elbow], aR: [...], fL: [x, y, z, yaw, pitch], fR: [...] },
  { t: .3,  fR: [.4, -.1, .05, -5, 40] },                        // only what changes; the rest is kept
  { t: .6,  lL: [hipFlex, hipAbd, hipRot, knee, ankle, ankleRot] }, // a leg by angles instead of a foot target
] },
```

- **Units:** positions are metres for a 1.80 m man (scaled by `h / 1.8`). `r[2]` is the pelvis height as a share of the standing hip height (0.97 = relaxed standing).
- **Fields:** a field left out keeps the previous key's value. The first key's defaults are relaxed standing.
- **A leg** is a **foot target** (`fL` / `fR`: where the ball of the foot goes, its heading and its heel lift, solved by IK) or **angles** (`lL` / `lR`).
  - Between two keys that both give a foot target, the target moves and the leg is solved again. So a plant foot that keeps the same target stays exactly where it is while the body moves over it.
  - Otherwise the two keys' joint angles are blended.
- **To add one:**
  1. Write the keys.
  2. Add the clip to `CLIPS` with `kind: 'keys'`.
  3. Add its Greek name to `GR` in `viewer.html`.
  4. Run `node body/test.js`. It fails if any sampled pose breaks a joint limit, sinks into the grass, or jumps more than 15° in 4 ms.
  5. Look at it in the viewer: `viewer.html?pose=myMove&view=2`.
- **A new locomotion style** is a line in `GAITS`, using the fields of `gaitParams`: `v`, `dir`, `f`, `duty`, `H`, `crouch`, `width`, `stagger`, `lean`, `spine`, `neck`, `arms`, `p0`, `p1`, `pb`.

## The viewer

`body/viewer.html` works by keyboard alone:

| Keys | What they do |
|---|---|
| ← / → | clip |
| ↑ / ↓ | speed |
| Space | pause |
| , / . | one frame |
| 1 / 2 / 3 | camera: game, side, front |
| Q / E | turn him |
| H / W | height 165–198 cm, weight 60–95 kg |
| K | kit |
| Tab | joint (its angles and limits are shown) |
| M | mirror |
| B | measure the cost |
| Esc | reset |

- **Timeline:** shows when each foot is on the grass, or the key poses of an action.
- **Grid:** two players side by side, at game size and big.
- **URL parameters:** `pose t view speed yaw h w kit side joint zoom strip=N` (N phases side by side) `n=N` (N players) `solo still keys=ArrowRight,2,Tab` (replays keys) `bench=1` (writes the cost to `#out`). Example: `google-chrome --headless=new --screenshot=run.png --window-size=1280,720 "viewer.html?pose=run&t=0.2&view=2&still"`.

## Cost

Measured on the development laptop (Ryzen 7 7730U) in headless Chrome, as medians over 12 runs. Today's game figure was timed in the same run for comparison.

| Per player per frame | µs |
|---|---|
| `Anim.update` + `solve` + `project` | 6–9 |
| `draw2d` at game size (below `draw2d.LOD` = 34 px/m: the «Κανονική» camera is 24, «Κοντινή» 31) | 31 |
| `draw2d` close up (all the detail: tapered limbs, sleeves, hands, number) | 73 |
| today's `drawPlayer` in `index.html` | 17–24 |

- **25 people at game size:** about 1 ms per frame on this laptop. A weak school laptop is about 4× slower: about 4 ms of the 16.7 ms frame.
- **Node, solve only:** about 5 µs per player (`node body/test.js` prints it).

## Plugging it into the game later

Each player gets `p.anim = new Body.Anim(Body.make(p.m.h, p.m.w))` once, when the squad is built (attributes v2 has `h` in cm and `w` in kg).

**What the engine passes each frame:**
- **Position** `p.x, p.y` (px), as `place = {x: p.x / 20, y: p.y / 20, yaw: atan2(p.fy, p.fx)}`.
- **Velocity** `p.vx, p.vy`:
  - speed `v = hypot / 20` (m/s, capped at 9.5);
  - its direction relative to the facing chooses forward / backpedal / sideways;
  - its change over the frame gives `acc` (forward) and `lat` (sideways, for the lean).
- **Facing:** `p.fx, p.fy`.
- **The ball:** `G.ball.x, y, z`, for the touch timing of the dribble and the side of the plant foot (later: to place the kicking foot on it).
- **The pose:** `p.pose` and `p.poseT` (and `stun`, `lunge`, `diving`, `stumT`, `pullT`, `leanT`, `fallT`), mapped below.
- **The body:** `p.m.h` and `p.m.w`.

**Then:**
1. `p.anim.play(clip, {speed, side, acc, lat})`.
2. `q = p.anim.update(dt, place)`.
3. `Body.solve(B, q, place, sk)`.
4. `Body.project(sk, P, 20, pts)` with the game's own `P()`.
5. `Body.draw2d(ctx, pts, B, look, 20)` in place of `drawPlayer`.

The look comes from `t.color`, `t.shorts`, `GK_SHIRT`, `SKIN`, `HAIR` and `p.m.no`. Sort by `y` as now.

**Mapping from the game's state to clips:**

| Game state | Clip |
|---|---|
| speed < 0.3 m/s | `idle` (keeper: `gk-ready`) |
| < 2.2 / < 4 / < 6.5 / faster | `walk` / `jog` / `run` / `sprint` (one clip with `speed` is enough: the gait changes smoothly) |
| has the ball and moving | `dribble` |
| moving against the facing | `backpedal` |
| the E-jockey (`jockey()`) | `jockey` |
| turning fast while slow | `turn` |
| `pose` `pass`, `cross`, short kicks | `pass` |
| `pose` `shot`, `volley`, `turn` (turn-shot) | `shot` |
| `chip`, lifted balls, a long clearance | `lofted` |
| `header`, `clear-header` | `header` |
| `chest` | `chest` |
| `toe`, `leg` | `tackle` |
| `lunge > 0` (the slide) | `slide` (`poseT` → `t`) |
| `pullT`, `leanT` (push), close duels | `shoulder` |
| `stumT`, `fallT`, `stun` lying, `ground` | `fall` (the first 0.5 s is the stumble; jump to `t = .75` when he is already down) |
| keeper `diving`, `gkdive`, `fingertip`, `tip` | `gk-dive` (`side` from `p.dy` vs `p.y`) |
| `catch`, `hug`, `hold`, `smother` | `gk-catch` |
| `roll` | `gk-roll` |
| `throwUp` (throw-in) | `throw-in` |
| `wave`, the scorer after a goal | `celebrate` |
| `protest`, `plead`, `palms` | `protest` |

**Not built yet** (the game's own drawing can stay for them): `dive` (diving header), `overhead`, `fists` (punch), `spread`, `bend`, `throw` (overarm) and the `trick-*` moves.

## Roadmap (more detail later)

- **Spine segments:** lumbar plus thoracic plus a separate pelvis tilt, so the trunk curls in a slide or a catch instead of bending at one point.
- **The knee's screw-home:** a few degrees of tibial rotation locked to knee extension (now it lives in `ankleRot`).
- **Foot roll:** heel strike → flat → ball → toe, with a toe joint, so walking lands on the heel. Now the planted point is the ball of the foot, which is right for running.
- **Shoulder girdle:** shrug and reach (scapula), for throw-ins, protests and arm bars.
- **Real ball contact:** IK the kicking foot to the engine's ball at the contact time, and time the dribble touch to the real ball.
- **Reaction poses** from physics: falls toward the momentum (body-movements X3), arms behind the back when blocking (D12), the braking step before a cut (B9).
- **3D meshes:** a low-poly mesh per segment (a few hundred polygons in all), skinned rigidly to these same joints. The skeleton, the clips and the tests stay as they are; only the renderer is new (the «3D look, later» plan). Fingers: no.
