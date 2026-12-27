# The body model (`body/`)

A 3D skeleton for the footballers of Ποδόσφαιρο. It is the base for more realistic movement (hips, knees, shoulders, ankles), and later for a 3D renderer. Plain JavaScript, no libraries, no images. `index.html` draws every player and official with it (Ρυθμίσεις «Γραφικά: Νέα»; «Απλά» keeps the old flat figure).

| File | What it is |
|---|---|
| `skeleton.js` | The model. Pure (no DOM). It exposes the global `Body`, and `module.exports` under node. |
| `draw2d.js` | Draws a projected skeleton in the game's flat 2D style: `Body.draw2d(ctx, pts, B, look, ppm)`. |
| `head.js` | The head as parameters, the hair as strands: `Head.make(params)`, `Head.draw(ctx, head, x, y, r, yaw, roll)`. Pure except for the drawing. |
| `head.html` | The head viewer, by keyboard: one head with every parameter, or 24 random heads; big, close up and at game size. |
| `viewer.html` | Inspects every pose by keyboard. It also measures the cost per player. |
| `reception.js` | Receiving the ball: the technique, the contact surface, the reach, the chances, and the animation with the ball. Also the kick surfaces. |
| `reception.html` | The lab for receptions and kicks, by keyboard. |
| `test.js` | `node body/test.js`: about 140 checks (`V=1` lists them all). Exit code 0 means all passed. |

## Units and frames

- **Units:** metres and seconds. Angles inside a pose are in degrees.
- **Body frame:** x forward, y to the player's own left, z up. The origin is the spot on the grass under him.
- **Game world:** x to the right, y down the screen (toward the TV camera), z up, 20 px = 1 m (`Body.PPM`). A placement is `place = {x, y, yaw}`, in metres, with `yaw` the game's facing angle `atan2(fy, fx)`.
- **The body object:** `B = Body.make(h_cm, w_kg, build = 1, v)`.
  - **Lengths** come from the height, using Drillis & Contini (1966) as drawn in Winter, *Biomechanics and Motor Control of Human Movement*, 4th ed., fig. 4.1. Fractions of the height H: thigh .245, shin .246, ankle height .039, hip height .530, lumbar .10, chest .188, neck to head centre .115, upper arm .186, forearm .146, shoulder half-width .115 (biacromial .259), hip-joint half-spacing .052.
  - **Widths** (shoulders, waist, limbs) grow with `bulk = sqrt(BMI / 23) × build`.
  - **His own proportions** (`v`, optional; none = the average man): `{leg, arm, hand, foot, calf}`, each a share more or less than the average, at most `Body.VARY` (leg 1.6 %, arm 2.5 %, hand 8 %, foot 6 %, calf 14 %). `Body.vary(r, h_cm)` draws them from a random stream `r`; tall men lean to longer legs. Longer legs shorten the trunk by as much, so he stands as tall as before. The game keeps them in `look.body`. Drawing only: the simulation never reads them.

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

**Output points (`Body.PTS`, 32):**
- **Joints:** `pelvis spine neck head`, then `shL elL wrL` and `shR elR wrR`, then `hipL knL anL heL toL` and `hipR knR anR heR toR`.
  - `to*` is the ball of the foot; `he*` is the heel.
- **Drawing helpers:** `chestF headF` (a point 10 cm in front of the chest and of the head, to tell facing), `waistL/R seatL/R` (corners of the shirt and the shorts), and `ground headGround` (for the shadow).

**Forward kinematics:** `Body.solve(B, q, place, out)` returns the 32 points in the world, in metres. A pose that would sink into the grass (a fall, a slide) is lifted until nothing goes below it.

## Clips

`Body.NAMES` lists the clips. `Body.sample(B, name, t, o, out)` gives the pose at time `t`. `o` = `{speed, side, acc, lat, w, brake}`:
- `brake` (0–1): the trunk back, the feet ahead of him, the arms out; in `idle` it is the moment after he has stopped.
- `side: -1` mirrors the clip: a left-footed kick, a dive to the right, a turn to the right.
- `acc` (m/s²) adds a forward lean.
- `lat` (m/s²) and running on a curve add a sideways lean.

**The clip kinds:**

- **Locomotion (`kind: 'gait'`):** `walk jog run sprint jockey backpedal turn dribble shoulder celebrate`.
  - **One generator** drives all of them. Its inputs are a velocity in the body frame and a turn rate.
  - **Each foot** lands on a fixed spot of the grass: where the body will be at the middle of that foot's stance. The leg reaches it by two-bone IK, so a planted foot never skates.
  - **Speed sets the stride:**
    - The table `PACE` in `skeleton.js` gives, for each speed, the steps per second, the ground contact, the swing height, the lean, the arm swing, the elbow and the heel lift; between its rows it is linear.
    - Walking (to 2.2 m/s): 2 short steps a second, one foot always down. Jogging (to about 5.5 m/s, the game's speed without the run key): upright, low knees, short arms at the waist, 3.2 steps a second. From there to the sprint (11 m/s, 4.7 steps a second) the knees, the lean and the arms grow.
    - Ground contact: .62 of the stride walking, .22 jogging at 5.4 m/s, .21 sprinting. Swing height: 0.09 to 0.5 m.
    - Pelvis: height 98 % of standing hip height walking, down to 85 % at mid-stance when running.
    - Lean: 2° walking, 5° jogging, 21° sprinting.
    - Arm swing: ±15° walking, ±25° jogging, ±68° sprinting. Elbow: 14° walking, 80° jogging, 98° sprinting.
  - **The variants:**
    - `jockey`: side-on, low, on the balls of the feet. The left foot is forward and the feet never cross.
    - `turn`: a turn on the spot, the speed being rad/s, in pivot steps.
    - `dribble`: the right foot reaches for the ball every 2 steps, every 4 at a sprint.
    - `shoulder`: a lean and an arm bar to his left.
    - `celebrate`: arms up.
- **Standing loops (`kind: 'stand'`):**
  - `idle`: the weight goes from one leg to the other, he breathes, a head check to each side. Every man starts at another point of the loop.
  - `gk-ready`: wide stance, low, hands up.
  - `protest`: arms spread, palms up.
- **Actions (`kind: 'keys'`):**
  - **The clips:** `pass shot lofted header chest tackle slide fall gk-dive gk-catch gk-roll gk-throw place throw-in`.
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

## The head (`head.js`, `head.html`)

A head is parameters, not a picture. `draw2d` draws it for `look.head` (the parameters); a look without it uses one of the seven named styles of the first version (`look.style`: short, buzz, curly, long, tied, bald, receding), mapped to parameters by `Head.legacy`.

| Parameter | Values |
|---|---|
| `seed` | an integer: the same seed always gives the same strands |
| `skin`, `hair` | `#rrggbb`. The hair is drawn in three tones made from `hair`: the colour, a darker shade, a lighter highlight |
| `length` | `none` `buzz` `short` `medium` (to the jaw) `shoulder` `long` |
| `texture` | `straight` `wavy` `curly` `coily` (coily + medium + volume = an afro) |
| `volume` | 0–1: how far the hair stands off the scalp |
| `parting` | `none` `left` `right` `centre` |
| `fringe` | 0–1: 0 = swept off the forehead, more = a longer fringe |
| `tied` | `none` `ponytail` `bun` `topknot` (medium hair and longer; not cornrows) |
| `pattern` | how the hair is worn: `loose` `slick` (combed back) `quiff` (the front up) `crop` (combed forward, with a fringe) `twists` (from `medium` on: dreads) `cornrows` (rows; long ones hang on as braids) |
| `hairline` | `normal` `receding` `bald` (bald on top, hair at the sides and back) |
| `shaved`, `fade` | the sides shaved; the sides fade into the skin in three steps |
| `band` | a headband's colour `#rrggbb`, or `null` |
| `beard`, `tache` | 0 none, 1 stubble, 2 full, 3 short, 4 goatee (the numbers 0–2 are the old ones); a moustache |

**The face** (`Head.FACE`, the first option is the default; `Head.face(r)` draws a random face from a random stream). A head without these keys is valid and gets the defaults, so older heads keep working.

| Part | Options |
|---|---|
| `face` | `oval` `round` `square` `long` |
| `jaw` | `normal` `pointed` `strong` `cleft` |
| `eyes`, `eyeSize`, `eyeGap` | `almond` `round` `narrow` `droopy`; `normal` `small` `large`; `normal` `close` `wide` |
| `eyeCol` | `brown` `dark` `hazel` `green` `blue` `grey` |
| `brows`, `browLine` | `medium` `thin` `thick`; `straight` `arched` `slanted` |
| `nose` | `medium` `small` `wide` `long` `hooked` |
| `mouth` | `medium` `small` `wide` `full` |
| `ears` | `medium` `small` `large` |
| `cheeks` | `none` `high` `hollow` |
| `lines` | 0, 1 (beside the mouth), 2 (also the forehead and the eyes) |
| `freckles` | `true` / `false` |

Any part goes with any other. Some common styles: skin fade with a longer top = `short` + `fade`; crop = `crop` + `fringe` .35 + `fade`; side part = `parting` left or right; curly top = `short` + `curly` + `fade`; afro = `medium` + `coily` + volume .9; dreads = `shoulder` + `twists`.

**To add an option:** a word in `FACE` and its numbers in the table under it (`SKULL`, `JAW`, `EYE`, `BROW`, `NOSE`, `MOUTH`, `EARS`). The viewer, `valid`, `random` and the test read the lists.

**In the game** `lookOf` in `index.html` gives skin, hair colour, length and texture as before, and `faceOf` the new parts from a random stream of its own: of 16 random faces a man gets the one least like his mates'. Age gives the lines, freckles only on light skin.

- **Units:** the head is a ball of radius 1; x forward (the face), y his left, z up. The shoulders are at `Head.SHOULDER` (−1.47).
- **The skull:** `H.warp(x, y, z)` turns the ball into his own head: the width, the length below the eyes, the jaw's corners, the chin forward. The scalp, the strands, the beard and the face are all placed on the ball and pass through it when drawn, so every hair fits every skull. The skull is painted as the outline round its projected points.
- **Strands:** roots spread evenly over the scalp inside the hairline. Each strand follows the scalp's flow (down, away from the crown, away from the parting; the front falls as a fringe or is swept back), is pulled down by its weight, stays outside the skull, the neck and the face, and is waved by the texture. A haircut line stops it: the jaw for `medium`, just above the shoulders for `shoulder`, below them for `long`. Tied hair runs sleek to a knot at the back; a ponytail hangs from it, a bun is rings round it.
- **Two levels of detail.** Below `Head.LOD` (6.5 px of radius; the game's cameras give 4.5–6) the *silhouette*: the scalp's cap and about 20 fat locks made by the same rule, the far side in the dark tone, the near side in the hair colour, one highlight stroke, plus the skull's shape, the beard, the fade, the ears, a dot for each eye and a faint brow. Above it every strand is stroked over that mass (about 200 strands; `H.all()` makes them when first needed), with the whole face. Tight curls are small open rings on the mass. From the front, hair that hangs down his back stops at the neck (his body hides it).
- **Facing:** `yaw` 0 = he faces the camera; the camera looks down at `Head.tilt` (.62, the game's `TILT`); close up `Head.tiltClose` (.35, the player page's), or his face would be a brow and a chin. `roll` leans the head on screen; `draw2d` takes it from the neck, and the yaw from `headF`.
- **Cost.** Filling these paths costs far more than the whole old head (about 90 µs a head at game size, 700 µs close up), so each facing is painted once into a small picture and copied from there: at game size a sheet of 16 facings per head (10 px of radius, 20 on a dense screen: `Head.dpr`, the game's `SCALE`), close up one picture per facing of 32, for the last close-up size used. Above `Head.BIG` (56 backing px: the viewer's big head) the paths are drawn as they are. A copy costs what the old head's three fills did: 25 heads about 0.18 ms with the rasterising, the old head the same; the neck is one fill more. Painting a facing the first time costs about 0.5 ms (game size; 0.36 before the face parts, measured interleaved), making a head about 0.3 ms. The copies cost the same as before, so `draw()` does too (1.3 ms, old and new).
- **The viewer** `head.html`: ↑ ↓ choose a parameter, ← → change it (or its letter; Shift = back), Q E turn, Space spins, R a random head, G the grid of 24 random heads (N the next 24, Z the grid at game size), B the cost, Esc starts again. URL: `?seed=N&grid=1&game=1&yaw=deg&keys=…&bench=1` and any parameter (`?length=long&texture=wavy`).

## Cost

Measured on the development laptop (Ryzen 7 7730U) in headless Chrome, as medians over 12 runs. Today's game figure was timed in the same run for comparison.

| Per player per frame | µs |
|---|---|
| `Anim.update` + `solve` + `project` | 6–9 |
| `draw2d` at game size (below `draw2d.LOD` = 40 px/m: the «Κανονική» camera is 28, «Κοντινή» 35) | 31 |
| `draw2d` close up (all the detail: tapered limbs, sleeves, hands, number) | 73 |
| today's `drawPlayer` in `index.html` | 17–24 |

- **25 people at game size:** about 1 ms per frame on this laptop. A weak school laptop is about 4× slower: about 4 ms of the 16.7 ms frame.
- **Node, solve only:** about 5 µs per player (`node body/test.js` prints it).

## Plugging it into the game (done: `drawBody`, `clipFor` and `bodyPose` in `index.html`)

What the game does differs from the plan below in a few places: the `Anim` is made lazily on the first drawing (and again when the man in the slot changes), the time step is the match time `G.t`, an action clip's own travel is taken out (the engine moves him), and some poses are arm angles laid over a standing clip (`fists`, `spread`, the keeper's `throw` uses `gk-roll`, `wave`, the referee's card, point and advantage, the assistant's flag).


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
| < 2.2 / < 5.9 / < 8.4 / faster | `walk` / `jog` / `run` / `sprint` (one clip with `speed` is enough: the gait changes smoothly) |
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
| `ls` (the last moment, `lastTry`) | `slide`, `slidein` (soft, along the touchline) or `hook` (a bouncing ball), the clip's time set by the engine: the ball at .4 / .42 / .3; `dhead` for a high one |
| `pullT`, `leanT` (push), close duels | `shoulder` |
| `stumT`, `fallT`, `stun` lying, `ground` | `fall` (the first 0.5 s is the stumble; jump to `t = .75` when he is already down) |
| keeper `diving`, `gkdive`, `fingertip`, `tip` | `gk-dive` (sideways along the dive, the chest to the field; `fingertip` and `tip` with one hand) |
| `catch`, `hug`, `hold` | `gk-catch` |
| `carry` | the gait, with the arms round the ball |
| `roll` / `throw` | `gk-roll` / `gk-throw` |
| `bend` (he puts the ball down) | `place` |
| `throwUp` (throw-in) | `throw-in` |
| `wave`, the scorer after a goal | `celebrate` |
| `protest`, `plead`, `palms` | `protest` |

**Not built yet** (the game's own drawing stays for those frames): `dive` (diving header), `overhead` and the `trick-*` moves. `fists` and `spread` are arm angles over `gk-ready`.

**Hands** (`look.hand`, a name in `HANDS` of `draw2d.js`): the turn of the forearm, the wrist, the spread and the closing of the fingers, for each hand. From `draw2d.FINGERS` px per metre they have a palm, a thumb and four fingers; below that a keeper's glove is a mitten with a thumb. `Body.draw2d.grip` draws the hands in front of a held ball, after the ball.

**Limbs** (`draw2d.js`): a limb is an outline, not a line: tables of half widths (`THIGH`, `KNEE`, `SOCK`, `UPPER`, `FORE`, `SLEEVE`) as `[along, front, side, back]` for a man of 1.80 m and 75 kg, blended by how far his front is turned to a side of the screen. So the thigh is wider than the knee, and the calf bulges at the back, through the sock. The tables ending in `_` (and `FOREHAND`) have fewer points, for match size.

**Boots:** `BOOT` is the outline from the side (heel, ankle opening, instep, toe) with a sole line; from in front or behind it is short and round. The toes (`tipL` / `tipR`) stay flat on the grass while he pushes off.

**The look** (`look` in `draw2d`): `style` short / buzz / curly / long / tied / bald / receding (the hair is the part of the head circle beyond a chord, toward the top and back; long hair and a knot hang behind), `beard` 0–2 with `beardCol`, `long` sleeves, `gloves`. At game size the widths are × `draw2d.bulk` (1.2) and the head a little larger, so the figure does not read as a stick man; `draw2d.shadow = false` in the game, which draws its own sun and floodlight shadows.

## Hurt men, the doctor and the stretcher

Made for close-ups (`nearView` 5.6). In `index.html` a man in a scene gets one by `p.cel`; every clip is made for a hurt **right** leg, `p.bad = 'L'` mirrors it (none = `'R'`). `celClip` chooses, 20 px = 1 m.

| `cel` | Clip | What it is |
|---|---|---|
| `limp` | `limp` | Walks by his real `vx, vy`: 0.3–1.3 m/s, best at 1 m/s = 20 px/s (above 2 m/s the feet slide). At 0 he stands on the good leg, the bad one on its toes. Good foot down .68 of the stride, bad foot .42; good step long and quick; the head up over the bad leg, down and to the good side as the good foot lands. |
| `limpHelp` | `limpHelp` | Hops on the good leg, the bad foot 10 cm or more off the grass, an arm over the helper's shoulders. Best 0.8 m/s = 16 px/s. |
| `helper` | `helper` | That helper, walking. Give him the **same** `bad`, `face`, `vx`, `vy` as the hurt man, and `mate` on both (`a.mate = b; b.mate = a`): it fits the arms to the other's height and draws them behind or in front of the two bodies. |
| `ouch` | `ouch` | Sits and holds the shin (as before); now with `bad`. |
| `spray` | `spray` | The doctor: kneels (0–.5 s), shakes the can (to 1.2 s), sprays until the `cel` changes. |
| `getup` | `getup` | From `ouch` to standing on the good leg, 1.2 s from the frame the `cel` is set; then `limp`. |
| `stretched` | `stretched`, `stretchleg` | On the stretcher, a hand over the eyes; `legHold: true` = both hands on the hurt thigh; `blanket: true` = covered from the chest down. |
| `lift` + `side` | `hoist` | A bearer crouched, both hands on the pole, up in .8 s. **Without `side` it is still the captain who lifts the cup.** |
| `bear` + `side` | `bear` | A bearer walking (or standing), one hand on the pole. Without `side`: the old one, both arms down. |

**Where they stand:**
- **Helper:** 9.2 px (`Body.MATE` = .46 m) from the hurt man, on his hurt side: `h.x = m.x - m.fy * 9.2 * s; h.y = m.y + m.fx * 9.2 * s`, with `s = m.bad === 'L' ? -1 : 1`. Seen from the side, the hurt side should be away from the camera, or the helper hides him; from the front and from behind both are seen.
- **Doctor:** `Object.assign(doc, sprayAt(o)); setFace(doc, doc.face)`: 24 px in front of the sitting man, facing him, `bad` copied. For the camera let the hurt man face right when it is the right leg (`face` about `.1π`), left when it is the left (`.9π`): the leg, the can and the cloud are then on the near side.
- **`drawSpray(doc, o, t)`:** after both men are drawn (an entry in `draw()` with a depth just over the nearer one); `t` any running clock in seconds. It draws nothing while he shakes the can. 16 small circles.
- **Stretcher:** `bearPos(o)` gives the four `{x, y, side}` round the man on it, in front right, front left, behind right, behind left: 11 px to each side of the middle (the poles at 5, the hand 6 from the bearer), 22 px ahead and behind, and 4.5 px farther apart for the pair near the camera, so that all four are seen. `side` 1 = he walks on the right of the stretcher, the pole at his left hand. All face as `o.face`, and `vx, vy` are the stretcher's. Every frame: `bearPos(o).forEach((q, i) => { Object.assign(b[i], q); setFace(b[i], o.face) })`.
- **Lifting:** `o.up` from 0 (on the grass) to 1 (carried; none = 1) on the man **and** on the four moves the stretcher, the body and the hands together; .8 s from 0 to 1 is right, and back to 0 puts it down. Without `up` on the bearers the clip runs by itself.
- **`drawStretcher(s)`** takes `s.o` (`x, y, face, up`) and lies the way he faces. Bearers from 1.65 to 1.86 m reach the pole.
- **`drawHospitalSign(x, y, w)`:** the yellow cross on a blue board; `x, y` its middle on the screen, `w` its width (18 px still reads).

**How they are made:** `limpSample` in `skeleton.js`: the trunk and the free arm through one stride are the rows of `LIMP` (and `HOP`), a smooth closed curve; `LIMP0` / `HOP0` is standing, blended in below .35 m/s; the feet are spots of the grass, as in the other gaits. An action may have `post(B, q, t)`: it puts hands on things (`handTo`) after the key poses. `getup` ends `Body.UP_X` (.32 m) ahead of where he sat; the drawing takes that back over his first steps, the engine moves nobody.

## Receiving the ball (`reception.js`, `reception.html`)

- **Physics:** real metres and real gravity, 9.81 m/s².
  - A rolling ball slows by e^(−0.7 t).
  - A bounce keeps 55 % of the vertical speed and 80 % of the pace.
- **Frame:** the receiver starts at the origin facing +x. His left is −y, as in the game.
- **Usage:**
  1. `Reception.plan(sit)` gives the technique, the surface, the contact time `tc` and point, the reach and the four chances.
  2. `Reception.play(plan, outcome)` gives the frames at 60 fps. The contact frame is exactly `tc`.

**The situation:**
- `dir`: where the ball comes from, in degrees (0 front, 90 his left, 180 behind).
- `speed`: 6 / 11 / 17 m/s.
- `height`: `ground` / `bounce` / `knee` / `waist` / `chest` / `head` / `drop` (steep).
- `off`: how far from his body it arrives, with `side`.
- `run`: his speed, 0 / 3.5 / 7 m/s.
- `a`: the attributes `ctl dri bal acc jmp cur foot wfa h w`.
- `press`: the nearest opponent's distance in m, or 0 for none.
- `next`: the intended direction, `forward` / `left` / `right` / `back`, or none.
- `line`: a touchline this many m to his right.

### The reach envelope (from the skeleton)

| What | Value (for 1.80 m) | From |
|---|---|---|
| Foot, standing (`rc`) | 0.50 m | Hip at 0.9 × hip height; leg reach `sqrt(L² − Δz²)` + hip offset + half the foot. |
| Foot, lunge (`rl`) | about 1.0 m | Pelvis down to 0.64 × hip height and 0.3 m toward the ball. |
| One adjustment step | `(0.5 + 0.25 acc) h / 1.8` m, taking `0.3 − 0.1 acc` s | Up to 2 steps, after a 0.25 s reaction. |
| Direction | × `1 − 0.45 ((1 − cos θ) / 2)^1.5`: 1 ahead, 0.84 to the side, 0.55 behind | |
| Thigh | 0.32–0.58 h | |
| Chest | 0.56–0.78 h | Knees bend, he goes up on his toes. |
| Head | 0.84–0.95 h + jump `(0.25 + 0.35 jmp)` m | |

- **The moment of contact:** the planner searches every frame. It looks for when the ball is in a body part's height band and the move needed (shuffle + lunge + steps) is inside the envelope. Then it builds the real contact pose with the skeleton.
- **If the surface doesn't meet the ball** (beyond ±5 cm of its designed gap), that moment is dropped and the next is tried. So **a ball the skeleton cannot reach is never touched**; the test checks this over 400 random situations.
- **Turning:** he turns at `(8 − 0.6 run)(0.8 + 0.4 acc)` rad/s. Time he lacks to face the ball counts against him.

### Technique and surface

| Situation | Technique | Surface |
|---|---|---|
| Head high | header down to the feet | forehead |
| Chest high | chest to the feet, or chest toward the next direction (if it is 40° or more off) | chest |
| Waist high | thigh | thigh |
| Knee high, bouncing or dropping | instep cushion (from behind: over the shoulder) | instep (the laces) |
| On the grass, in reach | inside cushion; with a next direction, a directional first touch | inside |
| … the next direction on the contact foot's side, ball from in front | outside touch, taking it away | outside |
| … under pressure, a firm or hard ball, no next direction | sole stop | sole |
| … from behind | half-turn: side-on, received across the body by the back foot | inside |
| … from behind or the side, already going his way, no pressure | lets it run (dummy) | none |
| Beyond `rc` | stretch (lunge); with steps sideways, a side step | inside |
| Beyond `rl` + steps | not touched; under pressure, a toe at full stretch if the skeleton can reach | toe / none |

**The foot at contact:**
- **Inside:** toes out up to 75°, using the hip's external rotation (to 45°) plus the ankle's turn (30°), so the arch is square to the ball's path.
- **Outside:** toes in up to 60° (internal rotation 40° plus the ankle).
- **Sole:** foot raised, toes up.
- **Instep:** foot stretched, laces under the ball.

The lab shows the hip rotation and the ankle at contact.

### The chances

```
clean = clamp(Pc · tech · speed · orient · press · reach · weak · bal · flair · bounce · run, .01, .97)
miss  = (1 − clean) · clamp(.06 + .55 smooth((u − .6) / .4) + .15 if bouncing, 0, .9)        u = share of the reach used
rest  = 1 − clean − miss;   deflect = rest · clamp(.2 + .4 hv + .2 if pressed + .4 for a toe poke, 0, .9)   hv = (vrel − 6) / 11
heavy = rest − deflect
```

| Factor | Formula | Numbers |
|---|---|---|
| `Pc` (ctl) | `.55 + .45 (ctl − 50) / 45` | 50 → .55, 65 → .70, 80 → .85, 92 → .97 |
| `tech` | per technique | inside 1, sole .96, directional .93, outside .9, sidestep .9, thigh .86, chest .86, half-turn .84, instep .82, stretch .82, chest to direction .78, over the shoulder .70, header .62 |
| `speed` | `1 − (1.3 − ctl/100) · .0016 · (vrel − 5)²` | `vrel` = the ball's speed against his run. 17 m/s: .83 at ctl 50, .91 at ctl 92. |
| `orient` | `1 − .2 (dir/180)^1.5 − .3 · (turn he lacked / 90°)` | from behind .8 |
| `press` | `1 − .3 · clamp((3 − d) / 2.5)` | opponent at 1.2 m: .78 |
| `reach` | `1 − .45 smooth((u − .5) / .5)` | full stretch .55 |
| `weak` | `.7 + .075 wfa` (weak foot only) | wfa 1 → .78, 4 → 1 |
| `bal` | `.8 + .2 bal` | stretch, toe, half-turn, side step, over the shoulder, header |
| `flair` | outside: `.75 + .25 · ((ctl + dri)/2 − 50)/45`; directional: `.92 + .08 dri` | |
| `bounce` | bouncing .85; a steep drop .9 (not the chest) | |
| `run` | `1 − .012 · run speed` | sprinting .92 |

**After the touch:**
- **Clean:** the ball settles `0.25 + 0.85 (1 − ctl)` m ahead of him, in the next direction (0.32 m at ctl 92, 0.68 m at ctl 50).
- **Heavy:** it runs `1.5 + 2.5 · clamp(vrel/17 · (1.25 − ctl) · 1.4)` m beyond him.
- **Deflection:** it bounces off at 45 % of its pace, 40–80° off its line.
- **Miss:** it runs on.

If its path crosses the touchline, the lab says «βγαίνει πλάγιο» (out for a throw-in).

**Reference** (the lab's numbers: clean / heavy / deflect / miss %):

| Situation | Technique | ctl 50 | 65 | 80 | 92 |
|---|---|---|---|---|---|
| firm ground pass, front | inside | 52 / 28 / 17 / 3 | 67 / 19 / 12 / 2 | 83 / 10 / 6 / 1 | 95 / 3 / 2 / 0 |
| hard ground pass, front | inside | 45 / 21 / 31 / 3 | 60 / 15 / 23 / 2 | 75 / 9 / 14 / 1 | 89 / 4 / 6 / 1 |
| firm, from behind | halfTurn | 33 / 39 / 24 / 4 | 42 / 34 / 21 / 3 | 52 / 28 / 17 / 3 | 59 / 24 / 15 / 2 |
| firm, from the left, 1.6 m ahead | stretch | 27 / 39 / 24 / 10 | 34 / 35 / 22 / 9 | 42 / 31 / 19 / 8 | 49 / 27 / 17 / 7 |
| firm, front, opponent at 1.2 m | sole | 39 / 24 / 33 / 4 | 51 / 19 / 27 / 3 | 62 / 15 / 21 / 2 | 71 / 11 / 16 / 2 |
| take it right with the outside | outside | 35 / 38 / 23 / 4 | 49 / 29 / 18 / 3 | 66 / 20 / 12 / 2 | 82 / 11 / 7 / 1 |
| bouncing | instep | 37 / 31 / 19 / 13 | 47 / 26 / 16 / 11 | 58 / 21 / 13 / 9 | 66 / 17 / 10 / 7 |
| waist high | thigh | 45 / 32 / 20 / 3 | 58 / 24 / 15 / 3 | 71 / 17 / 10 / 2 | 82 / 11 / 7 / 1 |
| chest high | chest | 45 / 32 / 20 / 3 | 58 / 24 / 15 / 3 | 71 / 17 / 10 / 2 | 82 / 11 / 7 / 1 |
| head high | header | 30 / 41 / 25 / 4 | 39 / 36 / 22 / 4 | 48 / 30 / 19 / 3 | 55 / 26 / 16 / 3 |
| sprinting, ball from the front | inside | 39 / 23 / 34 / 4 | 53 / 18 / 27 / 3 | 67 / 12 / 18 / 2 | 80 / 8 / 11 / 1 |

### What the engine does today (16cb6da), and the proposed changes

| Today | Proposed |
|---|---|
| **Ground pickup:** any ground ball within PR + 9 = 20 px (1.0 m) of his centre and below 16 px (0.8 m) is `take()`n at once. That is 100 % clean, from any side, at any speed. | Use the envelope: reach from `h` (leg length), steps from `acc`, and the time to turn. |
| **Placement:** the ball is snapped 13 px (0.65 m) ahead in his **facing**, wherever it came from. | **Directional first touch:** the ball settles `0.25 + 0.85(1 − ctl)` m in the next direction, which is the stick direction for the human and the AI's next action. A half-turn costs the turn time. |
| **Bouncing off:** only passes over 720 px/s bounce off a poor first touch, with p = `.5 (1 − tec)`. The game's passes are 250–600 px/s, so it almost never happens. | A continuous speed term (`speed` above) and the four outcomes, with `ctl` as the main attribute and `dri` for the outside / directional touches. |
| **Heavy touch:** only when turning more than 100° at a sprint with the ball, and the ball is always 23 px (1.15 m) away. | Heavy touches on reception too, 1.5–4 m by speed and `ctl`, and possibly out of play near a line. |
| **Chest:** an unpressed man at z ≥ 30 px (1.5 m) always chest-cushions (×0.15 speed, dropped at his feet); a pressed one heads. | The chest band at 0.56–0.78 h, with chances by `ctl`. Heading by height and `jmp` (attributes v2). |
| **0.4–1.5 m:** nothing happens without a shoot intent (then a volley); the ball passes through him. | Thigh (0.32–0.58 h) and instep cushion (up to 0.34 h), with chances. |
| **Toe poke:** 1.0–2.1 m, only on a key press (the human) or rarely for the CPU. | The same idea at the very end of the reach, chosen by pressure: mostly deflections (`tech` .15, +.4 deflect). |
| **Gravity:** 900 px/s² = 45 m/s², about 4.6 × real, so high balls drop fast. | Unchanged in the engine, but when porting these bands, convert heights, not times. |

**To port:**
- Each frame of a free ball, run the planner for the nearest 1–2 players of each team (about 0.2–0.7 ms per plan in node, so not for all 22).
- Roll the outcome once at the contact moment, using the engine's seeded `rnd()`.
- Apply the post-touch velocity from `afterBall`.
- Units: the engine's px/s are about 1.8 × these m/s × 20, so scale `vrel` by the game's ball scale before the `speed` term.

### The weather (`ENV_FX`, the same names and numbers as index.html on branch `weather`)

| Weather | Ball | Reception (multiplies clean) |
|---|---|---|
| Καθαρός (`dry`) | as above | 1 |
| Βροχή (`wet`) | rolling friction × .9 (it skids on: a 15 m pass arrives at 8.9 m/s instead of 7.8); a bounce keeps × .7 of its height and × .85 of its pace, and turns ± 4° | × .96, the sole and the instep × .9 more; half-turn / lunge / side step × (.85 + .15 bal) for the footing; heavy touches run further (the same physics) |
| Δυνατή βροχή (`heavy`) | as rain, plus puddles: the engine's 12 per pitch, laid along the ball's path. Inside one: friction 5 /s, a turn of 3–6° on entering, a landing keeps .6 of its pace, and it stops dead under 70 px/s (≈ 1.9 m/s here). | as rain; a ball that dies in a puddle before him is «σταμάτησε» (he walks to it) |
| Χιόνι (`snow`, a cleared cold pitch) | rolling friction × 1.12 (the 15 m pass arrives at 6.5 m/s), a bounce × .85 | the chest and thigh × .93 (a hard cold ball) |

**The passer calibrates his pace for a dry pitch,** so rain and snow change how the ball really arrives. That arrival, not a factor, changes the reception.

### The pass: its distance, kind and passer (the lab: M, D, B, F, G, J)

Lab time 0 is the strike. The passer stands `dist` m away in the chosen direction.

| Kind | Distances | How it is struck |
|---|---|---|
| short ground | 5 / 10 / 15 m | arrival pace `7 + 0.1 D` m/s; `v0 = v_arr + 0.7 · distance` (the roll law) |
| long ground | 25 / 32 / 40 m | arrival 6.5 m/s: it has slowed; bobbles 1.8 × more often |
| driven | 10 / 20 / 30 m | `14 + 0.25 D` m/s at 4°: fast and low, skipping |
| lofted | 30 / 45 / 60 m | 47°, aimed to drop at his waist; backspin: it keeps only .45 of its pace at the first bounce |
| cross | 15 / 25 / 35 m | 24°, aimed at his head |

**The passer** (`q` = lps for ground passes, hps / crs for lofted ones, 50–92; `qn = (q − 50)/42`):

| Error | Formula |
|---|---|
| arrival point σ (each of along and across) | `D · (0.015 + 0.055 (1 − qn)) · kSurf · kType`; e.g. 15 m: 0.25 m at q 92, 0.98 m at q 50 |
| `kSurf` | inside 1 · instep 1.25 · outside 1.15 + .6 (1 − qn) · toe 1.8; × 1.35 weak foot; × 1.35 when the passer is pressed |
| `kType` | ground 1 · driven 1.1 · cross 1.3 · lofted 1.4 |
| pace σ | `0.04 + 0.2 (1 − qn)` × kSurf (over- or under-hit) |
| bobble chance (ground) | `(0.04 + 0.18 (1 − qn))` × 1.8 long × 2.5 toe: a 1.2–2.6 m/s hop 0.15–0.5 s before arrival |
| lead | he aims `0.4 + 0.6 qn` of the way to where a running receiver will be: a poor passer plays it behind him |
| side | aimed at the receiver's strong-foot side (0.18 m); the errors put some on his weak side |
| curl | outside-foot pass 1.2 m/s² across the path, inside 0.4 the other way, halved by a good passer |
| lofted angle | ± 6° × (1 − qn) |

**On the reception:** the receiver's chances follow from where and how the ball really arrives: hopping, steep, fast, off to the side. A spin factor also applies: outside-foot pass .95, toe .93, lofted backspin .92, driven .96. «100 φορές» draws a new pass each time.

A long flight leaves time to run: beyond 1.1 s of flight he can cover `(3.5 + 2 acc)` m/s on top of the two adjustment steps. Under a steep, dropping ball with nobody on him, he goes under it for the chest or thigh rather than heading.

### The game's view: lock to lock (PLAN «The ball as a real body, with a soft lock»)

In the game the ball locks to the receiver, as in every football game. Possession changes only when:
- **an opponent contests it.** The opponent arrives in `0.25 + d/6` s. The share he wins is `min(.85, smooth((cost + 0.1 − t_opp) / 0.7))`;
- **the ball is truly beyond his reach.** It runs past or out; the lab's `none`.

The raw outcome only chooses **how the lock looks**, and each look has a time cost:

| Raw outcome | The look | Time cost (s) |
|---|---|---|
| clean | a clean cushion | 0 |
| heavy | a heavy-looking touch, then he gathers it | 0.55 |
| deflect | an awkward touch, then he gathers it (it pops 15–30° off at 30 % of the pace) | 0.70 |
| miss | it gets past him, he turns and collects it | 0.90 |

- **Technique time added:** stretch 0.15, side step 0.2, half-turn 0.25, chest 0.25, thigh 0.2, header 0.35, over the shoulder 0.3, toe 0.3; a ball that died in a puddle +1.
- **The weather, distance and passer** change the weights and the times, never possession by themselves.
- **The invisible assist:**
  - before the touch, the ball's last part is moved so the chosen surface meets it exactly: at most 5 cm, shown in the lab's panel;
  - after it, a heavy touch is bent up to 20° toward where he is going.

**Reference:** clean % raw / his ball % in the game, receiver ctl 65, nobody near him, 100 passes each.

| Pass (passer 75) | dry | rain | heavy rain | snow |
|---|---|---|---|---|
| short 15 m | 60 / 100 | 55 / 99 | 53 / 99 (3 stopped short) | 61 / 100 |
| long ground 32 m | 56 / 100 | 52 / 100 | 48 / 98 (5 stopped short) | 57 / 99 |
| driven 20 m | 58 / 100 | 52 / 99 | 50 / 98 | 58 / 100 |
| lofted 45 m | 40 / 93 | 40 / 93 | 40 / 93 | 39 / 93 |
| cross 25 m | 28 / 78 | 26 / 78 | 26 / 78 | 27 / 78 |

| Pass (dry) | passer 55 | 75 | 90 |
|---|---|---|---|
| short 15 m | 53 / 97 | 60 / 100 | 66 / 100 |
| long ground 32 m | 52 / 97 | 56 / 100 | 61 / 100 |
| lofted 45 m | 31 / 71 | 40 / 93 | 47 / 100 |
| cross 25 m | 24 / 57 | 28 / 78 | 40 / 99 |

With an opponent 1.2 m from the receiver, the short 15 m pass from a 75 passer is his in 71 % of tries; the rest are contested.

### Tiredness (energy 0–1, the engine's `p.energy`, capped by `fit`; the lab: Y receiver, U passer)

| Who | Effect | As in the engine |
|---|---|---|
| passer | arrival errors (point and pace) ÷ (.8 + .2 e) | pass accuracy × (.8 + .2 energy) |
| receiver, running | `spdF(e)`: 1 above .6, then linear to .55 at .1. It multiplies the run to a long ball and the step length; step time ÷ (.5 + .5 spdF). No sprint below .35. | the engine's new speed curve (top speed and acceleration) and its no-sprint rule |
| receiver, touch | ctl × (.9 + .1 e), bal × (.85 + .15 e), acc × (.85 + .15 e); reaction +0.05 s at e = .3 | |

- **Running matters most.** Tired players run about half what they run fresh (the user), and running is what decides whether he reaches a lofted ball or a cross in time.
- **Age:** not modelled in the lab. The engine drains energy 2 % a year faster over 30; set the energy to match.

**Reference:** clean % raw / his ball in the game %, receiver ctl 65, passer 75, nobody near unless stated, 100 passes each.

| Pass | dry, fresh | dry, both at 30 % | rain, fresh | rain, both at 30 % |
|---|---|---|---|---|
| short 15 m | 60 / 100 | 53 / 98 | 55 / 99 | 48 / 97 |
| long ground 32 m | 56 / 100 | 51 / 99 | 52 / 100 | 46 / 99 |
| lofted 45 m | 40 / 93 | 30 / 78 | 40 / 93 | 29 / 78 |
| cross 25 m | 28 / 78 | 21 / 58 | 26 / 78 | 19 / 58 |
| short 15 m, opponent at 1.2 m | 46 / 71 | 40 / 65 | 40 / 67 | 35 / 62 |

How much of that the speed curve alone causes, at 30 % energy in the dry:
- lofted 45 m: his ball falls from 87 % to 78 %;
- cross 25 m: from 68 % to 58 %.

### Dribbling with a soft lock (a sketch for the engine)

- **The carrier's ball is a free body**, drawn where it is.
- **Touches:** every 2–3 strides, a touch with a foot surface at the gait's touch frame. The inside or outside of the foot steers; the laces push it on at a sprint. Each touch is an impulse that sends the ball `0.5–1.2 m` ahead (more at a sprint, less for high dri / ctl).
- **The invisible steer:** before each touch, the impulse is chosen so the ball's roll (the same law, with the weather) arrives where his next touch foot will be at the next touch frame. Any error after that is corrected by bending the ball's path by at most a few cm, so he never loses it on his own.
- **What breaks it:** only an opponent's challenge (a duel), the knock-on (still catchable), or a deliberate release (pass, shot).
- **What the weather changes:** in rain the touches run further, so the steer chooses smaller impulses; in puddles a touch can check, and the steer then waits for the ball (a visibly shorter stride).

### Kick surfaces (the lab's «Λακτίσματα» mode, key K)

The surface is chosen automatically. The player presses nothing extra; the model shows it at the contact frame: the plant foot beside the ball, the hip rotation, the ankle locked.

| Surface | Accuracy × | Pace × | Curl | Size | Attributes |
|---|---|---|---|---|---|
| inside (πλασέ) | 1 · (.85 + .15 lps or fin) | .72 | inward (to the left for a right foot) | .45 | lps / fin; cur for the size |
| instep (κόντρα) | .86 · (.85 + .15 fin) · (.85 + .15 bal) · .9 when pressed | 1 | almost none | .08 | pow, fin / hps, bal |
| outside (έξω φάλτσο) | .55 + .4 · ((cur + dri)/2 − 50)/45, so .55 → .95 | .85 | outward (to the right for a right foot) | .55 | cur, dri |
| toe | .5 | .65 | none | 0 | none; 0.1 s quicker |

- **Shared terms:**
  - pace is also × `(.75 + .25 pow)`;
  - curl size is × `(.4 + .6 cur)`;
  - the weak foot is × `(.7 + .075 wfa)`.
- **Curl in the lab:** a sideways acceleration of `6 m/s² × size`, aimed outside the target so it bends back onto it at 20 m.
- **The choice rule:**
  1. At the end of a stretch: the toe.
  2. Power over 0.7 and the target within 40° of his facing: the instep.
  3. A target more than 25° to the strong foot's outside (to the right for a right-footer):
     - the outside, if he is a flair player ((cur + dri)/2 ≥ 80), or has no time (under 0.35 s, or pressed within 1.5 m);
     - else the weak foot's inside, if wfu ≥ 3;
     - else he opens his body (+0.15 s) and uses the inside.
  4. Otherwise the inside (accuracy), or the instep for power.
- **Engine parameters to add:**
  - `kick.surface` from the rule above;
  - accuracy and pace multiply the existing `acc` and `pw` in `kick()` / `airKick()`;
  - the curl sign and size feed the existing `b.bend` (sideways acceleration), which today is used only by the Μπανάνα move and free kicks.

## Roadmap (more detail later)

- **Spine segments:** lumbar plus thoracic plus a separate pelvis tilt, so the trunk curls in a slide or a catch instead of bending at one point.
- **The knee's screw-home:** a few degrees of tibial rotation locked to knee extension (now it lives in `ankleRot`).
- **Foot roll:** heel strike → flat → ball → toe, with a toe joint, so walking lands on the heel. Now the planted point is the ball of the foot, which is right for running.
- **Shoulder girdle:** shrug and reach (scapula), for throw-ins, protests and arm bars.
- **Real ball contact:** IK the kicking foot to the engine's ball at the contact time, and time the dribble touch to the real ball.
- **Reaction poses** from physics: falls toward the momentum (body-movements X3), arms behind the back when blocking (D12), the braking step before a cut (B9).
- **3D meshes:** a low-poly mesh per segment (a few hundred polygons in all), skinned rigidly to these same joints. The skeleton, the clips and the tests stay as they are; only the renderer is new (the «3D look, later» plan). Fingers: no.
