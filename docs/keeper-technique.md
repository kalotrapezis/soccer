# Goalkeeper technique: a design note for Ποδόσφαιρο

Source: five portrait shorts in `~/Λήψεις`, studied frame by frame (contact sheets at 1–2 fps, then 5–25 fps on the key moments; frames in this folder: `cs*.jpg`, `d*.jpg`, `z*.jpg`, `e3_*.jpg`).
Engine read: `soccer-c/index.html` (`keeper`, `startDive`, `keeperTouch`, `parryOut`, the collision fouls) and the clip mapping `clipFor` in `soccer-gfx/index.html`.

Units and terms:
- **Angles:** body-model conventions (`body/README.md`): shFlex + forward, shAbd + away from the body, elbow/knee 0 = straight, hip flex + forward, `r[2]` = pelvis height as a share of standing hip height.
- **Near / far:** "near" = on the ball's side, "far" = the other side.
- **Ball height in the engine:** `BAR = 34` z-units = 2.44 m, so 1 m ≈ 14 z-units. Horizontal: 20 px = 1 m.

| # | Video | Kind | Time base |
|---|---|---|---|
| V1 | hands give with the ball | animated and generated pictures (cartoon + realistic), a physics explainer | real time, but not real footage: shape only, no timings |
| V2 | one-hand push save | training drill, real time 25 fps | exact |
| V3 | attackers pushing the keeper | six match clips | real time, broadcast |
| V4 | top-hand save | match, from behind the net, slow motion | about 3.5× slower (from his time in the air); real time = video ÷ 3.5, ±20 % |
| V5 | claiming crosses alone | drill, real time 30 fps | exact |

---

## 1. Catching with a "give" (V1)

**The point:** stiff hands make the ball bounce off. In the cartoon the boy holds rigid palms and the ball rebounds a metre up. Hands that move back with the ball stretch the stopping time, so the force on the hands drops and the ball stays.
- For a 0.43 kg ball at 25 m/s stopped over a give of d metres: stopping time ≈ 2d/v.
- Over 2 cm (rigid hands): 1.6 ms, ≈ 6.7 kN.
- Over 20 cm (the give): 16 ms, ≈ 670 N.

| Phase | Body | Arms and hands |
|---|---|---|
| **Set** | `gk-ready` as today: crouch .8, lean 14°, spine 18° | arms [45, 32, −10, 85] |
| **Step / meet** | A small two-foot hop or step forward into the ball, so he does not wait for it | hands go out in front of the face/chest |
| **Contact** | Knees about 35°, trunk upright (spine 5–10°), neck −10° (eyes on the ball) | shFlex 70–85, shAbd 15–20, shRot −20…−30 (thumbs in), elbow 25–40. **W/contour:** thumbs and index fingers nearly touch behind the ball, fingers spread up and round it. Ball 0.35–0.45 m in front of the chin. |
| **Give** | 15–25 cm of travel. Knees +10–15° (he absorbs it on landing), spine +5–10° | Hands and ball travel back toward the chest: elbow 25 → 110–130, shFlex 80 → 45 |
| **Secure** | Chin over the ball, slight hunch | Ball against the chest, forearms wrap it: shFlex 30–40, shAbd 20–25, elbow 130–140 |
| **Recovery** | Stands up with the ball; ready to distribute after about 0.4 s | |

- **When:** chest to face height, at or close to his body (under about 0.6 m off the body line), any pace up to hard. Below the waist it is the scoop/basket (not in these videos).
- **The ball:** held. Without the give, a hard one rebounds 1–3 m in front of him, which is the real "spill".

## 2. The low side dive: hold with two hands, or a one-hand push wide (V2)

The same footwork, two endings. From five repetitions at 25 fps (e.g. 1.40–2.04 s, 25.4–26.2 s, 33.6–34.4 s, 40.6–41.4 s):

| Phase | Time (real) | Body | Arms and hands |
|---|---|---|---|
| **Set (low)** | — | Feet a bit wider than the shoulders, knees ~45°, hip flex ~45°, trunk lean 25–30°, heels just up | shFlex 20–30, shAbd 25, elbow 30: hands at knee height, palms to the ball |
| **Side step** | 0.25–0.35 s | 1–2 shuffle steps toward the ball, feet never cross, hips stay square to the ball | hands stay low and forward |
| **Load** | ~0.1 s | Near foot plants turned out 30–45°, near knee bends to ~90°, the pelvis drops (r[2] ≈ .55) | arms start toward the ball |
| **Take-off** | push to contact 0.15–0.20 s | **The near leg drives.** The far leg swings across and up. The dive goes slightly forward (toward the ball, never back toward the line). Pelvis roll toward the ball 60–80°; pelvis height at contact ≈ 0.3–0.4 m. | — |
| **Contact (hold)** | — | Ball in front of the face, never behind the head | **Bottom hand** behind the ball (palm to it, fingers to the grass); **top hand** on top, pinning it down: a two-hand clamp |
| **Contact (push)** | — | — | **Near arm long and firm** from shoulder to hand: shAbd 150–170 in the body frame (the arm along the grass above his head), elbow 0–10. The palm and the heel of the hand meet the ball, the wrist set ~20–30° turned out, so the ball is steered **wide of the post**. A firm arm, not a slap. |
| **Landing** | 0.1 s after contact | On the near side: forearm, then hip and thigh. The legs whip up and over (in the drill, 0.5 s with the top leg up to hip flex ~90°): his momentum rolling on. | the ball pinned (hold), or the ball 1–2 m wide of the post, behind the goal line or toward the corner flag (push) |
| **Recovery** | up on one knee 1.0–1.4 s after contact; on his feet 1.6–2.0 s | Drill pace. In the second rep he scrambles in 0.8–1.0 s when there is a second ball. | |

- **Hold or push.** Hold when he can get the bottom hand behind the ball (medium pace, not at full stretch). Push when the ball is at full stretch, fast or skidding, or when attackers are near (a ball left in the six-yard box is a goal).
- **Where the push goes:** wide of the post, a corner at worst. It does **not** go back into the middle.
- **The drill's main fault:** going down too early. If he dives before the ball is in range he lands short and the ball passes behind his hands (25.4–27.4: the ball is pushed only off the post).

## 3. The top-hand save (V4)

A dipping shot from range to the top corner on his left (seen from behind the net). Timings are real time (video ÷ 3.5).

| Phase | Time (real) | Body | Arms and hands |
|---|---|---|---|
| **Set** | — | wide stance, knees ~40°, upright trunk | hands at hip height |
| **Read / adjust** | ~0.05 s | one small step with the near foot | arms start to rise together |
| **Load** | ~0.2 s | Weight onto the **near (left) leg**: knee 60–70°, trunk leans toward the ball (spLat ~20–25°) | both arms up past the head |
| **Take-off** | — | Near leg extends (knee 0–10°, ankle −30…−40° plantar). Far leg swings up and out (hip flex 30–50, hipAbd ~30). Chest keeps facing the field: he does not turn his back. | — |
| **Contact** | ~0.05 s after take-off: the ball is just above and beside him, so it is a jump-stretch, not a long dive | Pelvis roll toward the ball 30–45° at contact | **The far hand is the top hand.** It goes up and over his head: shFlex 170–180, shAbd 0–10, elbow 0–10, wrist bent back, palm up, fingers spread. It meets the underside of the ball and pushes it up and back. The near arm stays lower and out: shAbd 120–140, elbow 20–30, for balance and as a second barrier. |
| **The ball** | — | It goes from dipping to rising and clears the bar: a corner. In the engine terms: vz from negative to strongly positive, about 60–80 % of the pace kept. | |
| **Flight and landing** | in the air ≈ 0.65–0.8 s | He keeps going sideways and down. Lands on hands and forearms first, then the near hip and side, slides ~1 m. | |
| **Recovery** | on his knees ≈ 0.6 s after landing | | |

**When:** a high ball (head height to the bar) that he cannot catch cleanly:
- it is dipping under the bar, or
- it is at the end of his reach, or
- it is hard and rising.
Tipping over gives a corner, which is safe. A ball he reaches with both hands at a normal pace is caught (section 1, with the hands above the head).

## 4. Claiming a cross (V5)

Three drills: the ball thrown up, the ball kicked up, the ball over his head after a cone. Real time.

| Phase | Time (real) | Body | Arms and hands |
|---|---|---|---|
| **Read** | — | Head back (nkFlex −40…−50), eyes on the ball the whole time. Side-on to the flight when it is behind him. | arms low and a little out (shAbd 30–45) for balance |
| **Approach** | 2–3 steps, last stride 0.1 s | Ball over him: a drop step and a crossover run back. Ball in front: a short run. The last stride is long and lowers the hips. | — |
| **Take-off** | — | **One leg.** The take-off knee goes from ~50° to 0–10°. **The other knee drives up hard:** hip flex 90–110, knee 90–110, the thigh about level. | Both arms swing from low (shFlex ≈ −20) to straight up (≈ 170) in ~0.2 s: they add to the height |
| **Contact** | 0.30–0.45 s after take-off, **at the top of the jump** (9.15→9.5; 12.4→12.85; 16.6→16.95) | — | Arms almost straight: shFlex 165–180, shAbd 10–20, elbow 5–20. Hands in the **W** a little in front of the forehead (so he sees the ball into the gloves). Reach ≈ standing reach + 0.5 m, about 2.9–3.2 m for a 1.85–1.95 m keeper. |
| **Pull down** | 0.15–0.3 s, while falling | — | Elbows 20 → 130+, shFlex 170 → 40, the ball to the chest, chin over it |
| **Landing** | 0.6–0.8 s after take-off | Take-off foot first, then the other, knees 40–60° | ball already at the chest |

**The raised knee does two jobs:**
- It lifts the centre of mass, so he jumps higher off one leg.
- It shields his stomach and ribs from a man jumping at him.

It is legal when it is part of the jump, not a strike.

## 5. Attackers pushing or blocking the keeper (V3)

Six incidents, no names. What the bodies do:

| Clip | What happens |
|---|---|
| **A** (0–3.6 s) | A corner at the near post. The keeper goes up off one leg with the other knee raised. He takes the ball high, by the bar, first with one hand, then two. An attacker leans his back and side into him on the way up. The knee and the hip take the contact, and the keeper keeps the ball against the post. |
| **B** (4–6.8 s, overhead) | At a corner an attacker stands right in front of the keeper, facing him, and moves with him to stay in his path (screening). As the ball comes he backs into him. The keeper can only get one hand up. |
| **C** (9–16 s) | A cross to the near post. An attacker pushes the keeper with both hands just before the ball arrives. The keeper falls into his own net and the goal stands: a missed foul. |
| **D** (18–27 s) | The keeper stops a low shot at the near post and ends up with the ball pinned between his glove and the post, on the line. An attacker pushes and leans on him for several seconds, trying to force the ball over the line. |
| **E** (28–36 s) | The keeper dives at the feet and gathers a loose ball (a smother). An attacker slides in late with his studs into the keeper's body. A melee follows. |
| **F** (37–44 s) | A high ball into the goalmouth. The keeper jumps straight up with both arms (the catching window of section 4). An attacker jumps into him from the side, and the ball comes loose. The referee gives the goal. |

**The rules (Law 12), as the game should judge them.** Every foul on a keeper is judged as for any other player; there is no special "goal-area" law. In practice referees protect a keeper in the air.

- **Pushing, holding, charging carelessly, or jumping at the keeper** (C, F, the lean in A): direct free kick to the defending team. Reckless: yellow card.
- **Impeding his movement without playing the ball** (the screen in B): indirect free kick. With contact (backing into him) it becomes a direct free kick.
- **Challenging a keeper who controls the ball with his hand(s)** (D): an offence. That covers holding it, bouncing it, throwing it up, or pinning it against the ground, the post or his body with a hand.
  - Kicking at it, or pushing him to free it, gives an indirect free kick for the playing of it.
  - It is a direct free kick plus a card for the contact.
  - The ball is "his" from the moment his hand controls it.
- **A late slide into a keeper who is smothering** (E): direct free kick, and serious foul play (red) when it endangers him.
- **How he protects himself:**
  - the raised knee on the take-off (A, section 4);
  - taking the ball at the highest point, before the attacker arrives;
  - gathering the ball into his chest at once;
  - for the low smother, landing side-on with his body behind his hands.

---

## 6. What the game does today

| Topic | Today (`soccer-c`) |
|---|---|
| **Reaction** | `gkT` = rr(.85, 1.2) × (.30 − .16·Αντανακλαστικά) × LV: 0.13–0.26 s for Αντανακλαστικά .5–.9. Feet set for 0.2 s: × .55, so 0.07–0.15 s. Plus `b.late`, plus .45 s for a chip. |
| **Moving across** | `go()` at `gkSpeed` = 340 × (.8 + .4·Βουτιά) px/s: **16–20 m/s**, twice an outfield sprint (`sp()`: ~12 m/s). |
| **Dive** | `startDive`: 1.5 × that (**24–30 m/s**), lasting clamp(d/s or arrival + .08, .15, .8) s. |
| **Reach** | `stretch` = 40 + 55·Βουτιά + 10·(h − 155)/45 px: 2.0–5.25 m; 4.3 m for Βουτιά .7 at 1.90 m. The half-goal is 80 px = 4 m. |
| **Choice of save** | It is set by `need` (distance from him when he reacted) and pace: soft < 300 + 100·Πιάσιμο px/s, hard > 520 + 100·Πιάσιμο. |
| — `need` < 14 px (0.7 m) | soft: catch; medium: hug; hard: **punch** (30–100 %) or spill |
| — `need` < 45 px (2.25 m) | soft: catch; medium: smother (low) or catch; hard: parry |
| — beyond | soft: dive-catch; medium: parry; hard: fingertip (round the post 20–45 %, otherwise bent 8–20° keeping 60–85 % of its pace, and it may still go in) |
| **`parryOut`** | 70 % back into play (half of those across the six-yard box), 30 % wide |
| **High balls** (z 22–50, within 24 px) | Any rising shot (vz > −200) is **tipped over**, whatever its pace. A cross: punched if an opponent is within 30 px (1.5 m), otherwise caught. |
| **Claiming a cross** | He runs to where the ball **lands** (z = 0) if he gets there before every attacker (his 200 px/s against their 220). He catches it when it is below `zl` = 45 (≈ 3.2 m) within reach. |
| **Fouls on the keeper** | Only from a collision: closing speed > 200 px/s, the attacker the faster by 80, and the keeper in his goal area or holding the ball. |
| — not modelled | No screening at corners; no contact in the air during a claim. The slide-tackle code skips a keeper with the ball (`!ow.gk`). |
| **Down after a save** | parry .7 s, fingertip .9, dive-catch .5, smother .5 (+ the dive time) |
| **Clips** (`clipFor`, `soccer-gfx`) | Every dive is one mid-height `gk-dive` (ball at 1.1 m), started at t = .15 at rate 1.7: stretch after ~.24 s, the arms always pulled in on landing (a hold), lying until t = 1.7. Every catch is `gk-catch` from t = .25: arms forward, pulled in by .5, then **a kneel at .85**, even for a chest-high catch. No claim jump, no top-hand dive, no low collapse dive, no push or tip ending. |

**Where it differs from the videos:**
1. The keeper is too fast and reaches too far. In the drills, side step plus dive to a ball ~2 m away takes 0.45–0.6 s from the first move. The engine covers 4 m in 0.15–0.25 s, so a hard shot into the bottom corner is nearly always reachable.
2. A hard shot at his body is punched. Real keepers catch it with the give, or spill it short. Punching is for crosses in traffic.
3. Parries go back into the middle 70 % of the time. The taught push goes wide of the post.
4. Every rising ball is tipped, even a soft one he could catch.
5. Crosses are judged at the landing spot, not at the keeper's jump reach. He has no take-off and no knee. Attackers never block or lean on him.
6. The animation shows one dive and a kneeling catch for everything.

## 7. Changes for the engine

### 7.1 Time to reach a ball (`keeper`, `startDive`, `stretch`)

**Rule:** t_reach(d) = gkT + t_move(d_move) + t_load + d_dive / v_hand. The ball is reachable only if t_reach ≤ the ball's time to arrive.

| Part | Value | In px |
|---|---|---|
| t_load (the power step before a dive) | 0.10–0.15 s, less 0.05 with feet set (`setT` > .2) | — |
| v_hand (the hand's speed in the dive) | 5–7 m/s, Βουτιά scaling it ±15 % | 100–140 px/s |
| Shuffle / crossover before the dive | 3–4 m/s / 5–6 m/s; keep `gkSpeed` only for running out | 60–80 / 100–120 px/s |
| Full stretch (hand from his start spot) | 2.0 + 0.6·Βουτιά + 0.35·(h − 155)/45 m, capped at 3.0 m. Βουτιά .7 at 1.90 m: 2.7 m. | 54 px |

Ways to do it:
- Keep the dive's *drawn* path fast if needed for the look, but decide the touch by t_reach.
- Simplest: set `p.need` from the spot he *can reach by tt*, and let `keeperTouch` reject `need > stretch`.
- The drill's fault becomes a rule: a dive started before the ball is within stretch + 1 shuffle-step lands short (`noBall` until he is up).

Then rerun the keeper save-rate tests and retune SV1V1 / LV.react / `dive`. Targets: about 70 % of shots on target saved overall, and placed hard shots in the bottom corners from 16 m+ mostly beaten.

### 7.2 Which save, from the ball's height, distance off his body and pace (`keeperTouch`)

| Ball | Close (< 0.6 m off his body line) | In reach with a step (0.6–1.8 m) | At stretch (> 1.8 m) |
|---|---|---|---|
| **Ground / low (z < 10)** | scoop/basket, held | low dive, two-hand hold. If hard or traffic near: **one-hand push wide** | one-hand push wide; a fingertip only at the very end |
| **Waist to chest (10–25)** | W + give, held. Hard and Πιάσιμο low: spill short (1–2 m in front, as today) | mid dive: hold if soft or medium; hard: push wide | push wide / fingertip round the post |
| **Head to bar (25–BAR+6)** | W above the head, held (soft or medium). Hard: parry up and over | top-hand jump-stretch: catch if soft, **tip over** if dipping, rising hard, or at stretch | top-hand tip over or round the post |

Specific code changes:
- **`need < 14`, hard:** replace `punch` with a catch-with-give chance: rnd < .45 + .5·Πιάσιμο − .3·max(0, (spd − 520)/300). Otherwise spill short. Keep `punch` for crosses only.
- **High balls:** tip only if (hard, or `need` ≥ 45, or z > BAR − 6 and dipping). Otherwise `hold('catch')`.
- **`parryOut`:**
  - One-hand push (`need` 14–45, medium or hard): 65 % wide of the post (a corner, or out past the post along the byline); 25 % to the side outside the six-yard box; 10 % back across.
  - Scale the "back across" share by (1.4 − Πιάσιμο) and by the wet-ball factor `EF.spill`.
  - A two-hand hold that fails (a spill) drops within 1–2 m.
- **Down time after a save:**
  - push or low dive: 0.9 s
  - top-hand dive with a fall: 1.2 s
  - mid dive with a hold: 0.7 s
  - a catch on his feet: 0
  - During the down time he can only block with a leg, as today.

### 7.3 Claiming crosses (`keeper`: the high-ball branch, `keeperTouch`)

- **Where he takes it:** the point on the flight where z falls through his **jump reach**: about 2.9–3.2 m (40–45 z-units) for a 1.85–1.95 m keeper, plus 0.3 m for Βουτιά/Θέση, minus 0.3 m running back. Not the landing spot.
- **Who gets there first:**
  - He races attackers to that point; their head reach is ≈ 2.6–2.8 m (36–39 z-units), lower than his.
  - Inside the goal area he wins ties.
  - He goes when t_him ≤ t_ball − 0.35 s: the take-off is 0.3–0.45 s before contact, with 2–3 steps before it.
- **Once he takes off he is committed.** If he misjudged (Θέση ΤΦ low, wind, wet), he is stranded as with `chipBeat`.
- **Catch or punch:**
  - Catch if no attacker is within 1.0 m at contact (20 px).
  - Punch if one is: two fists for a ball coming straight at him, one fist to carry it on across.
  - Either way it gets a "contested" penalty when someone leans in (7.4).

### 7.4 Attackers on the keeper (new, small)

- **Screening at corners and free kicks.**
  - One attacker may take a spot 1 m in front of the keeper and shadow him.
  - The keeper's path to the claim point is slowed (×.7) while that man is in the way.
  - When the ball comes, the attacker may back in (p = .3 for a "dirty" tactic or a low-discipline player).
- **Contact while the keeper is in the air (claiming):**
  - The referee gives a direct free kick with p ≈ .85; lower at the easy level is not needed.
  - If he does not give it, the keeper's catch becomes a spill (p .5) or a weak punch.
  - **The raised knee:** if the keeper took off with the knee (always, in a claim), the attacker is unbalanced as by a charge and the keeper's spill chance halves.
- **Ball under the keeper's hand:**
  - Smother, dive-catch, or a ball pinned at the post: treat as the keeper's ball (`owner`) from contact.
  - Any attacker playing at it or pushing him is a foul: indirect free kick, plus a card if reckless.
  - A late slide into a smothering keeper: direct free kick, yellow; red if from behind or with studs at speed (the `behind` test).
- **Pushing the keeper before a cross** (both hands, standing): a foul whenever the referee sees it (p ≈ .9). Unseen, the keeper is `unbalance`d and misses the claim.

## 8. Changes for the animation (`body/skeleton.js` clips, `clipFor`)

Angles below are for a 1.80 m man diving or turning to his left; `side: −1` mirrors.

### Changed clips

**`gk-catch` → chest catch, no kneel:**

| t | pose |
|---|---|
| 0 | ready |
| .10 | meet: shFlex 80, shAbd 18, shRot −25, elbow 30; knees 35 |
| .10 → .22 | **contact at .10**, then the give: elbow → 125, shFlex → 45, spine +8, r[2] .82 → .78 |
| .45 | secure: shFlex 35, shAbd 22, elbow 135, nk 15 |
| .8 | stand |

The current .85 kneel moves to `gk-scoop`. Start it so that t = .10 falls on the contact frame (now it starts at .25, after the reach).

**`gk-dive` stays the mid dive.**
- Start it at the engine's dive start and time-warp it so its .55 key (full stretch) lands on the touch: rate = (.55 − start) / tt.
- Give it two endings, chosen by the save:
  - **hold:** today's .8 key, arms pulled in;
  - **push:** the near arm stays straight, shAbd 160, elbow 5, with no pull-in. The legs whip over (lR hip flex 90 at t ≈ 1.0), then a quicker get-up to match the 0.9 s down time.

### New clips

| Clip | Keys |
|---|---|
| **`gk-dive-low`** (collapse dive, ball under 0.4 m) | t0 low set (r[2] .7, arms [25, 25, 0, 30]). .12 load: near knee 90, r[2] .55, near foot turned out 35°. .22 contact: pelvis y .9, z share .3, roll 75–85; bottom (near) arm shFlex 90 / shAbd 150 / elbow 10, hand on the grass behind the ball; top arm shFlex 120 / elbow 40 over the ball. .35 on the ground. .4–.9 legs whip over (far hip flex 90, knee 30), then lie. Get-up keys at 1.0 (one knee) and 1.5 (stand). Push ending: the near arm stays long and the wrist turns out. |
| **`gk-dive-high`** (top hand) | t0 set. .2 load: near knee 65, spLat 22 toward the ball, both arms up. .25 take-off: near knee 5, ankle −35; far hip flex 40, abd 30. .3 contact: pelvis z share 1.15–1.3, roll 35–45; **far arm** shFlex 178 / shAbd 5 / elbow 5 / palm up; near arm shAbd 130, elbow 25. .65 falling: roll 80, both arms reach down for the grass. .85 landing on forearms and hip. Get-up from 1.4. Ending: tip, the ball over the bar. |
| **`gk-claim`** (cross) | .0 read: neck −45, arms out 35. .25 last long stride: pelvis .85. .35 take-off: one leg; free hip flex 100, knee 100; arms swing from −20 to 170. .7 contact at the top: pelvis z ≈ +0.45 m, arms [175, 15, 0, 10], W hands in front of the forehead. .9 pull-down: elbows 130, shFlex 40. 1.05 landing on the take-off foot, knees 50. 1.3 stand with the ball. Ball path: through the hands at .7, at the chest by .95. |
| **`gk-punch`** | From the `gk-claim` take-off. Two fists: both arms drive from shFlex 120 / elbow 90 to shFlex 165 / elbow 5 in 0.08 s at contact. One fist: the far arm only, across the face. Replaces the `fists` arm overlay on `gk-ready`. |
| **`gk-scoop`** (ground ball) | Today's kneel from `gk-catch`. One knee down on the far side, hands as a basket: palms up, little fingers together, forearms then chest behind the ball. |
| **`gk-smother`** | A forward-side dive at the feet: body long across the ball's path, hands first, near forearm on the grass, the ball into the chest. The `smother` pose maps here, not to `gk-dive` at .8. |

### The mapping in `clipFor`

| Engine state | Clip |
|---|---|
| ball z < 10 | `gk-dive-low` |
| 10 ≤ z < 25 | `gk-dive` |
| z ≥ 25 | `gk-dive-high` |
| fingertip, tip | the push / tip ending |
| catch, hug | `gk-catch` |
| a ground ball held on his feet | `gk-scoop` |
| a claim | `gk-claim` |
| punch | `gk-punch` |
| smother | `gk-smother` |

### Checks

- `node body/test.js` already guards the limits, sinking into the grass, and 15° jumps.
- Add one test per new clip:
  - the contact key's hand point lies within 0.15 m of the clip's ball path at that key;
  - the far hand is the highest point in `gk-dive-high` at .3.

---

## What these videos do not show

- The reaction from the strike: the drills feed the ball off screen, and V4 starts after the kick. Keep `gkT` as it is until it can be measured.
- Punching technique.
- The basket/scoop on a ground ball.
- The one-on-one spread ("star").
- The real timings of V1: the clip is generated pictures, so I took only the shapes from it.
- The real-time scale of V4 is estimated from his time in the air (±20 %).

## One against one: which block (goalkeeper tutorial video, 2026-12-23)
- Ball loose or a heavy touch: he goes down at it with the hands first (smother).
- Attacker close, shot near his body: the «K»: far knee down beside the near heel, chest up, hands low.
- Attacker close, ball going wider: the split, leg out, chest up.
- Attacker farther: big set stance, wait, no early dive.
