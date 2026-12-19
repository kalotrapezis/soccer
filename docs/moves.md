# Moves from three videos: crosses, dribbling skills, 1v1 leg stretch

Sources: the crossing tutorial (4:56), «23 skills» (1:02), 1v1 defending (0:15), all in ~/Λήψεις. I read them from contact sheets at 0.17–2 fps and from 5–10 fps strips at the key moments. The contact sheets are in this folder (c_*, d_*, x_*).
Units: game px (20 px = 1 m, PR = 11 px), body-model keys as in body/README (metres for a 1.80 m man, x forward, y to his left, degrees). Times are real seconds unless marked «game».
Note on heights: the engine's ball z is not 20 px/m. BAR = 34 is 2.44 m, so about 14 px/m, and g = 900. A lofted ball's flight in the game is about 0.65 of real time. Heights below are given as multiples of BAR; times are real, and ×0.65 gives game time.

---

## A. Crosses

### A1. What the video shows (technique part 0:05–0:52)
The video teaches four strikes, all from the right, by a right-footer, then which one to pick against which defensive line.

| Strike | Surface | Contact point on the ball (seen from the kicker) | Body | Follow-through | Flight |
|---|---|---|---|---|---|
| **Curled on the ground** | inside of the foot, wrapping round the ball | middle height, outer half (right side) | leaning over the ball | short and low; the foot wraps round the ball and stays near the grass | rolls and skids, curls away from the keeper |
| **Whipped («normal»)** | inside, wrapping | just below the middle, outer half | leaning back slightly | normal, to about hip height | rises to 2–3 m, curls in, arrives at head height |
| **Lofted / floated** | inside, wrapping | the bottom of the ball, outer half | leaning back more | high, the foot finishes above the waist | leaves at about 30–35°, high and slow, drops steeply |
| **Cut-back (laces)** | laces, ankle locked and toes pointed | dead centre | leaning well over the ball | very short; the foot stops almost at the ball | flat and on the ground, firm, no curl |

The run-up (slow-motion strips at 10 fps):
- **Approach:** a curved run of 4–6 strides from behind and to the left of the ball, about 30–45° off the line to the target. The last stride is long (about 1.0–1.2 m) and lands the plant foot.
- **Plant foot:** about 20–25 cm to the side of the ball, toes at the target.
  - Ground cross: level with the ball.
  - Whipped: level with the ball, or 5 cm behind it.
  - Floated: about 10–15 cm behind it.
  - Laced cut-back: level and close, about 15 cm.
- **Timing:**
  - Plant to contact: about 0.12–0.15 s.
  - Peak backswing (knee bent about 100°, heel near the seat): about 0.15 s before contact.
  - Follow-through: 0.15 s (laces) to 0.35 s (floated).
  - From the last stride to recovered balance: about 0.7–0.8 s.
- **Kicking leg at contact:**
  - Inside foot: hip turned out (hipRot +35…+45), knee bent 25–40°, ankle locked and dorsiflexed (ankle +5…+10).
  - Laces: hipRot 0…−5, knee 20–30°, ankle −40…−50 (toes down).
- **Arms:** the far arm (left) is up and out at 70–90° abduction for balance. The trunk leans toward the plant side by about 10–15°.

Which cross to pick (the video's second half, broadcast clips), by the state of the defensive line:
- **Line running back toward its own goal (a high line caught out):** a low, curled ball into the gap between the line and the keeper («crash the six»).
- **Line set and holding:** an early, whipped cross from deep, into the same gap, before they drop.
- **Line dropped deep into the six-yard box, forwards holding back:** a cut-back to the penalty spot or the top of the box.
- **Line shifted toward one post (the full-back blocking, men stacked at one post):** play to the other post. Shifted to the back post means low or whipped to the near post. Shifted to the near post means a whipped or floated ball to the back post. Cutting inside and using the other foot is an option.

### A2. The kinds, for the game
| Kind | Launch | Peak | Arrival height | Speed (real) | Curl (sideways accel.) | Where it drops | Flight 20–25 m (real) |
|---|---|---|---|---|---|---|---|
| driven low / curled on the ground | 0–5° | ≤ 0.3 m | ground to shin | 18–22 m/s | 3–5 m/s², toward goal then away from the keeper | near post, six-yard box | 1.1–1.4 s rolling |
| whipped in-swinger | 12–16° | 2.5–3.5 m (≈1.2 BAR) | head, 1.7–2.1 m | 22–26 m/s | 4–6 m/s² | between the line and the keeper: near post, six-yard box | 0.9–1.1 s |
| floated | 28–35° | 5–7 m (≈2.5 BAR) | head or lower, dropping steeply | 15–19 m/s | 1–2 m/s² | far post, penalty spot | 1.5–1.8 s |
| cut-back | 0° | 0 | ground | 14–18 m/s | 0 | penalty spot or top of the box, 8–16 m back from the byline | 0.7–1.0 s |
| early cross from deep (30–40 m out) | 15–20° | 3–4 m | head | 25–28 m/s | 4–6 m/s² | 8–12 m from goal, between the line and the keeper | 1.3–1.6 s |
| cross on the run | as whipped | | | | | | accuracy × 0.85 more; the target must be within 60° of the run, or another × 0.8 |

### A3. What decides accuracy
- **Ability:** Σέντρα (crs), and for a floated ball also Ψηλή πάσα (hps). For curl, Φάλτσο (cur) scales the curl's size.
- **The weak foot:** WF_ACC already does this.
- **The plant foot and the run-up:** a full angled run beats a standing kick.
  - Running straight at the ball: × 0.9.
  - Ball under the feet or behind the plant foot: × 0.75 (shotQual's `along` test can be reused).
- **Speed and pressure:**
  - Sprinting: × 0.7 and pressed: × 0.8. accuracy() already has both.
  - Over the line on the run (a byline cross at full sprint): × 0.85 more.
- **Body angle:** a target more than 70° from his facing means he wraps across his body. The existing `fac` covers it.
- **Balance and tiredness:** already in accuracy().

How each kind spreads:
- **Floated:** wider on distance than on direction.
- **Whipped:** wider on direction.
- **Cut-back:** the tightest.

### A4. Today in the engine
- In `doKick`, a cross gets `tg = kickTarget(...)`, which calls `pickBand` (or `pickMate`) and aims `ang` straight at the mate.
- `inBox` gives it a head-height arrival with ft = 0.8, and the speed is `need` with only a small `acc` wobble. The result is «100 % to the point».
- The bar's charge for a cross runs as fast as a pass (`dt/.28`). So the three bands (`bandOf`: < .32 / < .64 / rest) are each about 0.09 s of hold.
- Near the box `pickBand` uses `cone .45` and `c[band]`, and band 2 takes **the farthest mate in a ±63° cone**. A press a little long therefore picks the opposite winger 40–50 m away and the ball «flies to the far side».
- Away from the box (`nearBox` false, more than 26.5 m from the goal line) the bands are the long-pass ranges of 25–60 m, so a switch of play is possible.

### A5. Proposal: 5 steps to points, not to men
**Scope.** In `doKick`, when `r.kind==='cross'`, the human is kicking, and `(goalX−b.x)·dir < PBD+300` (the final 31 m), aim at a **point**:
- Choose the point by step. The mate nearest the point within 6 m becomes `passTo`, for the run and the header.
- The CPU picks a step by the line's state (below).

**The points.** s = sign(b.y − CY) is the crosser's side. gx is the goal line, and d(x) = gx − dir·x.

| Step | Bar | Point (x from goal line, y) | Default kind |
|---|---|---|---|
| 1 near post | 0–.2 | d(100), CY + s·60 (5 m out, 1 m inside the near post) | whipped low |
| 2 six-yard box | .2–.4 | d(90), CY | whipped |
| 3 middle / penalty spot | .4–.6 | d(PEN)=d(220), CY + s·20 | whipped (cut-back if he is within 6 m of the byline and aiming back) |
| 4 far post | .6–.8 | d(110), CY − s·100 | floated |
| 5 overhit | .8–1 | d(rr(60,260)), CY − s·(PBH + rr(40,220)) | the step-4 ball hit too hard: out for a goal kick or a throw, or to a defender |

**The bar.**
- Charge a cross at `dt/.9`, so the full bar takes 0.9 s and each step 0.18 s. That is readable for a child.
- Draw five segments labelled 1–5 and colour the fifth red. Keep the blue «short» start out of crosses: step 1 is the short one.

**The error.** It comes from the crosser, not from the child's stop position:
- The landing point moves by a Gaussian draw (`rr` sum), with σ_long = 20·(0.6 + 4·(1−acc)) px and σ_lat = 20·(0.4 + 2.5·(1−acc)) px.
  - acc 0.9 gives σ_long ≈ 20 px (1 m).
  - acc 0.5 gives σ_long ≈ 52 px (2.6 m).
- Then a **step slip:** with probability `clamp(.35·(1−acc)−.05, 0, .25)` the ball goes to the next step up (or down, one time in three). A poor crosser now and then finds the far post or the keeper's hands instead of the six-yard box.
- The floated kind uses σ_long × 1.3, the cut-back σ × 0.6.

**The flight.** Compute it from the point:
- Ground kinds: speed so that the ball's roll (decay 1.15) stops 2–4 m past the point. `need = 1.15·D + 60`, with curl `b.bend = s·sideways(3–5 m/s²)·(.4+.6·cur)` toward goal.
- Whipped: arrives at z = 45 (head) after ft_game = 0.62 + D/2400, so `vz = (45 + 450·ft²)/ft` and `spd = D/ft`. Bend size .5.
- Floated: peak 2.4·BAR ≈ 82 px, so `vz = sqrt(2·900·82) ≈ 385`. ft from vz, `spd = D/ft`. Bend size .2.
- Overhit: as step 4 with speed × 1.25 and vz × 1.1.

**Keys.**
- **D** (cross): tap or hold for the step.
- **Lift** (Q/L2) + D: floated for any step.
- **W** held + D: driven low (the ground curl) to steps 1–3. Step 4+ stays floated.
- **D aimed backward** (more than 100° from the goal direction) within 6 m of the byline: the cut-back. The steps then mean 6 / 10 / 14 / 18 m back, and step 5 is behind everyone.
- **Early cross:** automatic when he is 26–40 m from the goal line. The same steps with flight × 1.3 and σ × 1.2.

**The CPU** picks the step by the line:
- Line running back (its mean velocity toward its own goal over 150 px/s): step 1 or 2, low.
- Line deep (inside 140 px of the goal line): step 3, as a cut-back.
- Line shifted (the mean y of their defenders more than 60 px to one side): the far point from the shift, 1 or 4.
- Otherwise: 2 or 4 by where his best header stands.
- Then the same error rules apply.

**The animation keys.** These are variants of `lofted` for a right foot. The approach is the gait. The plant fL key at t=.22, contact at t=.38.
```js
cross-whip:  t:.22 r:[-.12,.07,.92, 4,-10,-15] sp:[0,-8,20] fL:[.0,.22,0,10,10] fR:[-.35,-.12,.55,-15,65] aL:[40,85,0,30]
             t:.38 r:[.02,.06,.92,-4,-8,0] sp:[-8,-5,0] lR:[30,5,40,30,8,10]            // inside foot: hipRot +40, ankle locked
             t:.6  fR:[.65,-.02,.7,-10,0]                                                  // follow to hip height
cross-low:   as whip, but t:.38 r pitch +8, sp:[12,-5,0]; t:.55 fR:[.5,-.05,.22,-5,0]      // over the ball, short low finish
cross-float: as whip, but plant fL x −.12 (behind), t:.38 r pitch −12, sp:[-15,-5,0]; t:.62 fR:[.7,0,1.05,-10,0]
cutback:     t:.22 fR:[-.3,-.1,.5,-5,75]; t:.38 r:[.05,.05,.9,12,-6,0] sp:[18,-4,0] lR:[20,0,0,25,-45,0]   // laces: ankle −45
             t:.5 fR:[.35,-.1,.15,-5,40] (short stop)
```

---

## B. Dribbling skills (video 2)

### B1. The 23 skills
The sheets are at 4 fps and the feet are small, so a «?» marks a guess at the motion. The names are the usual football terms.

| # | Time | What the feet do | Length | Ball goes |
|---|---|---|---|---|
| 1 | 0.0–2.6 | receives with the inside across his body, then drags it back behind the standing leg as the man charges, and turns away | ~1.0 s | across, then back and away at 90° |
| 2 | 2.7–5.3 | back to the man: shields, spins off his shoulder | ~1.0 s | round the man's side |
| 3 | 5.5–8.5 | dips and feints at speed, then a chop with the inside to cut back | ~0.8 s | cut 90–120° |
| 4 | 8.7–11.6 | a step and an outside touch on the diagonal, then a cut? | ~0.8 s | sideways |
| 5 | 11.7–12.9 | close-up: sole roll sideways under the body | ~0.5 s | 0.5 m sideways |
| 6 | 13.0–15.4 | facing the man: a step-over and a wide lunge to his left, then an outside push to the right and away | ~1.1 s | 1–1.5 m to the right, then forward |
| 7 | 15.5–18.0 | back camera, a step-over and a cut | ~0.8 s | sideways |
| 8 | 18.2–20.5 | facing the man: a body feint, then a push past on the right | ~0.9 s | past the man's side |
| 9 | 20.7–22.4 | scissors (a leg circles the ball outside-in)? | ~0.7 s | forward-side |
| 10 | 22.5–24.9 | back to the man: spins to face him with the ball under the sole, then cuts it across to the other side | ~1.2 s | 90° away |
| 11 | 25.0–28.0 | back to the man: a sole roll and a spin (roulette), going round his side | ~1.0 s | round him |
| 12 | 28.2–31.0 | facing: a lean one way, the ball the other (V-move)? | ~0.9 s | back, then forward-side |
| 13 | 31.0–34.0 | inside-outside flick (elastico)? Then a burst | ~0.6 s | sideways and out |
| 14 | 34.2–36.8 | slow approach, a big shoulder drop to the left, then takes it right past him | ~1.0 s | 1 m to the right, then on |
| 15 | 37.0–38.9 | close to the man: shifts it between his feet (nutmeg)? | ~0.6 s | through or past him |
| 16 | 39.0–42.8 | the ball flicked up over the man's head (rainbow or lift) and run onto | ~2 s | high, over him |
| 17 | 43.0–45.6 | side by side, shoulder to shoulder: shields, then rolls away behind | ~1.0 s | behind and away |
| 18 | 45.7–48.0 | **knock and run round:** he pokes the ball past one side of the man and runs round the other | ~1.0 s | 2–3 m past him |
| 19 | 48.2–51.0 | facing: step-overs, then a lunge, then away to the other side | ~1.2 s | sideways and on |
| 20 | 51.2–53.4 | a pass ahead, then a chop and away | ~0.8 s | cut back |
| 21 | 53.5–56.3 | the ball lifted over the man (sombrero) and collected behind him | ~1.0 s | over him |
| 22 | 56.5–59.0 | facing: a high step-over (scissors), then a shift and away | ~1.0 s | sideways and on |
| 23 | 59.2–62.0 | rainbow flick: the ball rolled up the back of the leg, over his own head and the man's | ~1.5 s | high, forward |

### B2. The eight that read at TV size, in priority order
Each gets a G + direction (held relative to his run) or a run-key tap. The trick keys in the table are relative to his run.

| Move | Key poses (right-footed; mirror with `side`) | Length | Ball | Trigger | Success reads |
|---|---|---|---|---|---|
| **Step-over and go** (6, 7, 19, 22) | t0 the ball at the right foot. t.25: the right foot circles over the ball outside→in (fR:[.25,-.05,.18], hipRot −30, hipAbd +10). t.4: lands wide left with the hips and shoulder dropped left (r roll +12, pelvis .85). t.6: pushes off the left, and the right **outside** touches the ball to the right (ball 1.2–1.5 m at 45°). t.8: the burst. | 0.8–1.1 s | sideways 45°, 1.2–1.5 m | **G + side** (45–135° from his run); a double tap for two step-overs | dri vs the man's rd and bal (the feint formula); acc for the burst |
| **Body feint / shoulder drop** (8, 14) | no foot on the ball until the end. t.2: a big lean and shoulder dip to one side (roll ±15, spTwist ±20, head with it), the near foot stepping out. t.45: pushes back. t.6: the far foot's outside takes the ball the other way. | 0.6–0.9 s | 1 m the other way | **G, no direction** (or forward) | dri − .75·rd − .25·bal (today's feint) |
| **Drag-back / pull-back turn** (1, 10, 20) | t.15: the sole on top of the ball (fR:[.2,-.12,.12, 0, -20], knee 70). t.3: pulls it back 0.5 m while hopping on the left. t.45: turns 90–180° (yaw) and the inside pushes it away. | 0.5–0.8 s | back 0.5 m, then 90–180° away | **G + back** (more than 150°) | ctl first, then dri; fails into the man's feet if he is within 1 m |
| **Roulette / spin** (2, 11, 17) | t.1: the right sole stops the ball. Turns 180° on the left foot, back to the man. t.35: the left sole rolls it on. t.6: through 360°, facing the run. Arms out, shielding. | 0.6–0.9 s | stays at his feet, then 1 m on | **G + back diagonal** (100–150°), or G + back with a man behind | bal and str (shielding), dri |
| **Croqueta / inside-inside shift** (5, 13) | t0 the ball at the right foot. t.12: the right inside taps it 0.4 m to the left. t.25: the left inside carries it on. Head up, hips square. | 0.3–0.4 s | 0.5–0.8 m sideways | **G double-tap + side** | ctl, dri; it beats a man who lunges (his lunge > 0) |
| **Knock and run round** (18) | t0 the ball poked 2–3 m past one side of the man. He runs round the other side; meets it 0.6–0.9 s later. | 0.8–1.0 s | 2–3 m past the man | **run-key tap** with a man 2–5 m in front and the direction to his side (touch() already bends it by up to 23°) | spd and acc vs the man's spd, turn and bal; fails if the man is goal-side within 2 m |
| **Chop / cut** (3, 20) | at a run: the plant foot past the ball. The inside of the other foot cuts across behind it. The body turns 90–120°. | 0.4–0.6 s | 90–120° cut, 0.5 m | **G + side at a sprint** (today's `step`) | dri, bal; acc for the restart |
| **Flick over (sombrero or rainbow)** (16, 21, 23) | the rainbow: the ball between the heels, the back heel rolls it up the calf, a flick over his head. Peak 2.5–3 m (≈1.1 BAR), lands 3–4 m ahead. | 1.0–1.5 s | over the man's head | **G held 0.3 s + forward**; only for (dri + cur)/2 ≥ .8, otherwise a lost ball | dri, cur; fails against a man within 1.5 m who jumps (air()) |

### B3. Compared with today's `trick()`
- **Kinds:** today there are four, by direction: feint (forward or none), step (side), drag (back), roulette (back diagonal). That is the right set; add the step-over, the croqueta, the knock-round and the flick.
- **Timing:**
  - Every trick lasts `trickT = poseT = .35 s`, about half of the real length (0.6–1.2 s).
  - The ball does not move during the trick: the man's velocity is set and the ball stays owned.
  - The real moves have **a vulnerable moment** (the ball 0.5–1.5 m from his feet, 0.2–0.4 s), and then the release.
  - Proposal: add the real lengths, move the ball by the key-frame impulses (as `touch()` does), and run the success roll at the feint key (t ≈ .4–.6), not at the press.
- **Drawing:** the trick poses still use the old flat drawing (`OLDP` / `clipFor` returns null for `trick-*`). They need clips in the format above.
- **Success:** today one roll at the press: lost `.3 − .35·dri (+.15 within 25 px)`, then the feint formula.
  - That is fine as the base.
  - Add the defender's state at the key moment: a man lunging (`lunge>0`) or in a challenge now loses more often to the drag, croqueta and step-over; a man standing off (jockeying at more than 2 m) is barely affected by a feint.

---

## C. 1v1 defending: the leg stretch (video 3)

### C1. What the video shows
**Wrong (0:00–2.5):**
- The attacker dribbles toward the camera with the ball at his outside foot. The defender runs level with him on his left, shoulder to shoulder.
- The defender reaches with his **near leg** (the one beside the attacker) while still in his stride, toward a ball on the attacker's **far** side.
- The leg arrives among the attacker's feet, not at the ball. The ball stays with the attacker, and the defender is off balance and behind.

**Right (0:04–7.0):**
- Same chase. The moment the attacker's touch puts the ball about 0.7–1 m ahead of his feet, the defender:
  1. **drops his hips** and steps his **near leg across the attacker's path**, in front of the attacker's legs, so his hip and body come between the man and the ball;
  2. reaches the ball with his **far leg**, the foot turned out (inside of the foot to the ball). The ball ends between the defender's feet.
- The stance is very wide (feet about 1.2–1.4 m apart). The pelvis is low (about 0.75–0.8 of standing hip height). The trunk is upright, leaning a little back into the attacker, the arms out.
- Contact is hip and shoulder against the attacker's chest and hip. It is fair, because the defender got to the ball's line first.
- In real time the cut across takes about 0.2–0.3 s from the touch to his foot at the ball.

**Match (0:10–15):**
- The carrier knocks it 1.5–2 m ahead, running fast. The defender running beside him gets his hip in front.
- The attacker runs into the defender's back and hip and tumbles. The defender leaves with the ball and no foul is given.
- The lesson: **get the body to the ball's line in the window, then play it**. Strength and balance decide the collision.

### C2. Phases and numbers
| Phase | What | Numbers |
|---|---|---|
| Jockey | side-on, about 1.5–2 m goal-side (or level when chasing), on the balls of the feet | stance 0.45–0.55 m; pelvis 0.84–0.88; knees 30–40° |
| **The window** | from the carrier's touch until his next foot reaches the ball | ball 0.5–1.2 m ahead of his foot; open 0.25–0.45 s in a normal dribble (one touch every 2–3 strides at about 0.3 s a stride). A knock-on of 2–5 m (`touch()`) opens it for 0.5–1.0 s. Ball at his feet (under 0.3 m): no window. |
| Step across | the near leg into the carrier's path (when level or ahead), the hips lowered | 0.12–0.18 s; pelvis to 0.74–0.8; the near foot 0.3–0.5 m ahead of his own line |
| Stretch | the far leg (or the near one if the ball is on the near side) reaches | foot reach from the pelvis about 1.0 m (the README lunge) plus 0.2 m from the step: **1.0–1.3 m × h/1.8**; hipAbd 35–45, knee 10–20, ankle +10, foot turned out (ankleRot +20) |
| Contact | the inside of the foot blocks or hooks the ball | the ball stops or leaves at 2–4 m/s toward his far side |
| Recover | gathers or shields; or he is committed | 0.3 s to stand up; a miss costs 0.4–0.6 s (he cannot turn) |

### C3. A bad-timed lunge
- **Too early** (the ball still at the carrier's feet): the leg meets the foot or the ball under it.
  - Either the attacker drags it away (he goes past with 0.5 s of free running) or a trip.
- **Too late** (the touch done, the ball gone past): the leg sweeps behind the ball, the attacker is through, and the defender is turned.
- **From behind or with the near leg into his stride:** a trip and a foul, likeliest on the attacker's next step.
  - Aggression (agg, `aggF`) and the angle (behind) raise it.

### C4. Today in the engine
- **`challenge(p,c,1)`** (E or S again near the carrier):
  - A step of up to 26 px toward the ball, then `rnd < .28 + .27·tck − .1·dri` if `dist(p,b) < PR+24` (35 px = 1.75 m).
  - **No timing term, no reach from height, no side or angle term** except fouls.
  - Losing it costs `stumT .25` only.
  - The won ball goes 200 px/s in the defender's facing ±0.6 rad.
- **`legPoke`** (D tap):
  - `rnd < (.25 + .3·tck − .3·dri) · (behind ? .5 : 1)` if `dist < PR+16` (27 px).
  - Foul .25 or .35 × aggF. Again no window.
- **The CPU:**
  - Pokes (`challenge 1`) with probability [.06,.14,.2] each 0.2 s think when the ball is within 32 px.
  - Calls `legPoke`/`tackle` by `LV.tackle`.
  - Random, not timed to the carrier's touch.
- **The clip:** `tackle` from t=.12 (the reach t=.22: pelvis .72, fR [.85,−.12,.05]). That is a forward poke, not the side-on step-across stretch.

### C5. Proposal
One rule, `stretch(p,c)`, used by S/✕ (the first press in reach) and by D tap (it replaces `legPoke`'s roll), for human and CPU alike.

**1. Reach.**
- `R = 20·(1.0 + .25·p.a.acc)·(p.a.h/180) + 4` px, so about 24–29 px (1.2–1.45 m) from the defender's centre to the ball.
- If `dist(p,b) > R + 12` the press is a chase or jockey (as now). Between R and R+12 he takes one step (0.15 s, the current 26 px step capped at 12) and then stretches.

**2. The window.**
- `g` = the ball's distance from the carrier's lead foot, `dist(b,c) − 8` px.
- `w = clamp((g − 6)/12, 0, 1)`: 0 under 0.3 m (at his feet), 1 from 0.9 m.
- Also `w = 1` while `b.owner == null && b.kind==='touch' && b.lastTeam === c.team` (a knock-on in flight).

**3. Side.**
- `lv` = the defender's along-run position relative to the carrier.
- Level or ahead (goal-side): `side = +.1`. Up to half a body behind: 0. Further behind: `−.25` (and fouls ×2).
- If the ball is on the carrier's far side and the defender is not level, the step-across is impossible: `w ×= .5`.

**4. The chance to win it.**
```
P = clamp( .08 + .52·w + .30·(tck − .7) + .15·(rd − .7) − .30·((c.dri + c.ctl)/2 − .7) − .10·(c.bal − .7) + side, .03, .92 )
```
- A good tackler (tck .85, rd .8) in the window (w=1), level, against an average dribbler (.7) gets **P ≈ .80**.
- The same man pressing with the ball at the attacker's feet (w=0) gets **≈ .28**.
- A poor tackler (.5) early against a fine dribbler (.9) gets **≈ .03**.

**5. The collision after a win.**
- Contact if `dist(p,c) < 2·PR+4` and the carrier's speed > 150 px/s:
  - `unbalance(c, .15 + .35·max(0, mass(p) − mass(c) + .3·(p.a.str − c.a.str)), 'shoulder-in')`.
  - He can fall. It is **not a foul when the defender won the ball** (`b.lastTeam === p.team` at contact).
- The ball leaves at 120–180 px/s toward the defender's far side (`fx` turned 40° away from the carrier), or stays at his feet (`b.owner = p`) when `w > .7 && rnd < .5 + .4·ctl`.

**6. A miss.**
- `p.stumT = .25 + .25·(1 − w)` and `p.noBall = .3`; the carrier gets `burstT = .4·(1 − w)`.
- Foul if the leg met the man (`dist(p,c) < PR+12`): `rnd < (.06 + .30·(1 − w))·aggF(p)·(behind ? 2 : 1)`, type `'trip'`.
  - That is about 6 % in the window and 36 % lunging at the feet from level, before aggF.

**7. Escalation is unchanged.**
- S again within 0.5 s: level 2, the shoulder push. Mashing: level 3, the pull, always a foul.
- In this proposal level 1 *is* the stretch.

**8. The CPU, with the same rule.**
- Each frame within R + 12, it fires when `w` rises above its trigger and its reaction lag has passed since the window opened.
- The reaction lag is `lag = [.35, .22, .12][G.level] − .15·(rd − .7)` seconds after the carrier's touch (`b.kind==='touch'`, or the moment `g` passes 6 px).
- Trigger and fallback by level:
  - Easy fires at w ≥ .3; Medium waits for w ≥ .6; Hard for w ≥ .8.
  - If the window closes first, Easy lunges anyway 30 % of the time (into the feet, w ≈ 0); the others go back to the jockey.
- This replaces the random `[.06,.14,.2]` poke roll.

**9. Animation keys:** a new clip `stretch` (right leg reaching to his right; `side: −1` mirrors it).
```js
stretch: { dur: .8, keys: [
 { t: 0,   r:[0,0,.86,8,0,0], sp:[10,0,0], aL:[15,35,0,40], aR:[15,35,0,40], fL:[.12,.2,0,15,15], fR:[-.1,-.22,0,-15,15] },   // jockey, 0.45 m stance
 { t: .15, r:[.12,-.05,.78,6,8,-15], fL:[.38,.05,0,-20,5], aL:[10,70,0,30] },                                            // near leg steps across, hips drop
 { t: .28, r:[.1,-.12,.74,4,12,-25], sp:[5,10,-10], lR:[25,40,15,15,10,20], aL:[5,85,0,20], aR:[20,55,0,30] },          // far leg stretched: hipAbd 40, knee 15, foot out
 { t: .45, r:[.1,-.12,.75,4,10,-25] },                                                                                     // holding the ball
 { t: .8,  r:[.15,-.05,.88,6,0,-10], fR:[.1,-.25,0,-10,0], aL:[15,35,0,40], aR:[15,35,0,40] } ] }                         // gather
```
- At game speed play it at about 1.3× (the contact key lands at 0.21 s).
- The failed version freezes at t=.28 and blends into `fall` t=0 for `stumT`.

---

### Short list for the engine
1. Crosses near the box aim at 5 points (near post, six-yard box, spot, far post, overhit). Use a 0.9 s bar and an error from the crosser (σ in metres) plus a step slip. Remove the «farthest mate» band 2.
2. Give the cross kinds their surfaces, curl and heights. Add the cut-back on a backward aim at the byline.
3. Give `trick()` real lengths (0.4–1.2 s), the ball moved by key-frame impulses and the roll at the feint key. Add the step-over, croqueta, knock-round and flick.
4. Add `stretch()`: reach from height and acc, the window from the ball–foot gap, side, attributes, strength at contact. The same rule for S/✕, D tap and the CPU (lag by level).
