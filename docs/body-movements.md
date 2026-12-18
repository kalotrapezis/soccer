# How footballers use their bodies: a reference catalogue for Ποδόσφαιρο

A designer's reference for later work on movement detail, animation poses and contact physics. **Nothing here is built yet.** Each technique says what real players do, which of our attributes should decide it, where Law 12 draws the line, how it could live in the sim, and whether the game already has it.

**How to read it**

- **Status**: **έχει** (the game has it, as described in PLAN.md) · **μερικώς** (the mechanic or the pose exists in part) · **λείπει** (missing). The status is judged against PLAN.md (versions 1–5, up to the attributes v2 section), not against the code line by line.
- **Units** follow PLAN.md: 20 px = 1 m. Seconds are real seconds. `PR = 11` px is the body radius. Real speeds: a match sprint peaks near 8.5–9 m/s ≈ 170–180 px/s. (Our sprint is 165 × 1.3 ≈ 215 px/s ≈ 10.7 m/s, a little above real match peaks. That is fine for game feel, but keep it in mind when you copy real durations.)
- **Attributes** use the keys from «Player attributes v2» in PLAN.md: body `h w spd acc sta str bal jmp`; ball `ctl dri lps hps crs hdr fin pow cur fk pen wfu wfa mov`; defence `rd int tck agg`; keeper `gref dive hand gpos out kick`. Until v2 is built, the code's `str`, `tec`, `def`, `sht`, `pas`, `ref` stand in for them, following the PLAN's mapping table.
- **Poses** are written for our stick-and-shirt figures under a tilted TV camera: what the trunk, arms and legs do, in 3–5 key frames. The engine fields they would hang on are `face`, `balance`, `stun`, `lunge`, `hold`, `noBall` and the `air`/pose name.
- **Law 12** points are paraphrased from the IFAB Laws of the Game (Law 12, Fouls and Misconduct). Three levels matter everywhere. A careless challenge is just a foul. A reckless one ignores the danger to the opponent and gets a yellow. One with excessive force goes beyond the force needed, or endangers the opponent, and gets a red.
- Durations are from the sources where cited. Where a number is marked *(typical)*, it is a coaching or broadcast-observation figure, good enough for animation timing but not a measured mean.

---

## Summary: all 100 techniques

| # | Technique | Ελληνικά | Status |
|---|---|---|---|
| **1 Defending 1v1** | | | |
| D1 | Jockeying and body shape (side-on, front foot, show wide/inside) | Συνοδευτική άμυνα, πλάγια στάση | μερικώς |
| D2 | Closing down | Κλείσιμο / «βγαίνει στον παίκτη» | μερικώς |
| D3 | Delaying | Καθυστέρηση / «κρατάει τον παίκτη» | μερικώς |
| D4 | Block tackle | Μπλοκ τάκλιν / «βάζει το πόδι» | μερικώς |
| D5 | Poke tackle | Τσίμπημα | έχει |
| D6 | Slide tackle | Γλιστερό τάκλιν / «γλίστρημα» | έχει |
| D7 | Shoulder-to-shoulder charge | Ώμο με ώμο | έχει |
| D8 | Leaning in / easing a runner off the ball | Ακούμπημα με το σώμα | μερικώς |
| D9 | Tracking a runner | Παρακολούθηση παίκτη / «παίρνει τον παίκτη του» | μερικώς |
| D10 | Recovery run | Επιστροφή / τρέξιμο ανάκτησης | μερικώς |
| D11 | Body position for interceptions | Θέση σώματος για κόψιμο | μερικώς |
| D12 | Blocking shots and crosses (arms behind) | Κόντρα σε σουτ και σέντρα | μερικώς |
| D13 | Pressing triggers | Σήματα πίεσης (πρέσινγκ) | μερικώς |
| D14 | Holding and shirt pulling (foul) | Κράτημα / τράβηγμα φανέλας | έχει |
| D15 | Tripping (foul) | Τρικλοποδιά | μερικώς |
| D16 | Pushing (foul) | Σπρώξιμο | έχει |
| D17 | Impeding (foul) | Παρεμπόδιση | λείπει |
| D18 | Charging from behind / jumping at (foul) | Πέσιμο από πίσω / «πάτημα» στον αέρα | έχει |
| **2 Shielding** | | | |
| S1 | Back to goal, hold-up play | Παιχνίδι με πλάτη / «κρατάει την μπάλα» | μερικώς |
| S2 | Arm bar (legal and illegal) | Χέρι-φράχτης | λείπει |
| S3 | Using body width, side-on shield | Προστασία με το σώμα / «βάζει κορμί» | μερικώς |
| S4 | Rolling off a defender | Γύρισμα πάνω στον αμυντικό | λείπει |
| S5 | Spinning away from pressure | Περιστροφή / ρουλέτα | μερικώς |
| S6 | Lowering the centre of gravity | Χαμηλό κέντρο βάρους | λείπει |
| **3 Ball control** | | | |
| C1 | Inside-foot control | Κοντρόλ με το εσωτερικό | μερικώς |
| C2 | Outside-foot control | Κοντρόλ με το έξω φτερό | λείπει |
| C3 | Sole control | Σταμάτημα με τη σόλα | λείπει |
| C4 | Instep cushion | Κοντρόλ με το κουντεπιέ (μαλακό) | λείπει |
| C5 | Thigh control | Κοντρόλ με τον μηρό | λείπει |
| C6 | Chest control and chest-down | Κατέβασμα με το στήθος | έχει |
| C7 | Head cushion | Κοντρόλ με το κεφάλι | λείπει |
| C8 | Directional first touch | Κατευθυνόμενο κοντρόλ | λείπει |
| C9 | Receiving on the half-turn, body open | Υποδοχή με ανοιχτό σώμα | μερικώς |
| C10 | Scanning before receiving | Σκανάρισμα / «σήκωσε κεφάλι» | λείπει |
| **4 Dribbling** | | | |
| B1 | Close control, ball on the far foot | Κοντινή ντρίμπλα, μπάλα στο μακρινό πόδι | μερικώς |
| B2 | Running with the ball, knock-on | Πέταγμα της μπάλας | έχει |
| B3 | Change of pace | Αλλαγή ρυθμού | μερικώς |
| B4 | Body feint, hips sell the fake | Προσποίηση με το σώμα | έχει |
| B5 | Step-over | Ψαλίδα / ψαλίδες | έχει |
| B6 | Drag-back | Τράβηγμα με τη σόλα | έχει |
| B7 | Cruyff turn | Στροφή Κρόιφ | λείπει |
| B8 | Cut inside and cut outside | Μπαίνει μέσα / βγαίνει έξω | μερικώς |
| B9 | Deceleration and cutting mechanics | Φρενάρισμα και αλλαγή κατεύθυνσης | μερικώς |
| **5 Passing and shooting** | | | |
| K1 | Plant (support) foot | Πόδι στήριξης | μερικώς |
| K2 | Hips and shoulders square to the target | Γοφοί και ώμοι προς τον στόχο | έχει |
| K3 | Leaning back, ball rises | Γέρνει πίσω, η μπάλα φεύγει ψηλά | μερικώς |
| K4 | Striking through, follow-through | Συνέχεια της κίνησης | λείπει |
| K5 | Run-up | Φόρα | έχει |
| K6 | Side-foot pass and finish | Πλασέ με το εσωτερικό | μερικώς |
| K7 | Instep drive | Σουτ με το κουντεπιέ | έχει |
| K8 | Volley | Βολέ | έχει |
| K9 | Half-volley | Ημιβολέ | μερικώς |
| K10 | Toe-poke | Μυτιά | έχει |
| K11 | Chip | Κρεμαστό / λόμπα | έχει |
| K12 | Curled shot (wrapped foot) | Σουτ με φάλτσο | μερικώς |
| K13 | Outside-of-foot strike | Με το έξω φτερό / τρίβελα | λείπει |
| K14 | Weak foot | Αδύναμο πόδι | λείπει |
| K15 | Shooting while off balance | Σουτ εκτός ισορροπίας | έχει |
| K16 | Lofted pass and cross technique | Ψηλή μπαλιά και σέντρα | μερικώς |
| **6 Aerial play** | | | |
| A1 | Attacking header | Κεφαλιά για γκολ | έχει |
| A2 | Defensive (clearing) header | Αμυντική κεφαλιά / διώξιμο | έχει |
| A3 | Flick-on | Προέκταση με το κεφάλι | μερικώς |
| A4 | Glancing header | Ξυστή κεφαλιά | λείπει |
| A5 | The jump: one foot vs two, timing | Άλμα: ένα ή δύο πόδια, συγχρονισμός | μερικώς |
| A6 | Arms for leverage, elbows | Χέρια για στήριξη / αγκωνιά | λείπει |
| A7 | Aerial duel | Μονομαχία στον αέρα | έχει |
| A8 | Diving header | Ψαράκι | έχει |
| A9 | Bicycle (overhead) kick | Ανάποδο ψαλίδι | έχει |
| A10 | Scissor kick (side volley in the air) | Ψαλίδι (πλάγιο) | λείπει |
| A11 | Landing | Προσγείωση | μερικώς |
| **7 Goalkeeping** | | | |
| G1 | Set position | Βασική στάση / «πατάει» | έχει |
| G2 | Footwork | Κινήσεις ποδιών | μερικώς |
| G3 | Collapse dive | Πέσιμο στο πλάι | έχει |
| G4 | Extension (power) dive | Πλονζόν | έχει |
| G5 | Tip over the bar | Πάνω από το δοκάρι | έχει |
| G6 | Fingertip round the post | Με τα ακροδάχτυλα στο δοκάρι | έχει |
| G7 | Parry and its direction | Απόκρουση | έχει |
| G8 | Punch (one or two fists) | Γροθιά / μπουνιά | μερικώς |
| G9 | W (contour) catch | Μπλοκάρισμα ψηλά (W) | έχει |
| G10 | Basket / scoop catch | Μπλοκάρισμα «καλάθι» / αγκαλιά | έχει |
| G11 | Smother at the feet | Έξοδος στα πόδια | έχει |
| G12 | Spread («star») | Αστέρι | έχει |
| G13 | K-block (K-barrier) | Μπλοκ «Κ» | λείπει |
| G14 | Coming for crosses (knee up) | Έξοδος στη σέντρα | μερικώς |
| G15 | Hand distribution: roll, overarm, side-arm | Ρίξιμο με το χέρι | έχει |
| G16 | Kicks from the hands: punt, drop-kick, side-volley | Βολέ / ντροπ από τα χέρια | μερικώς |
| G17 | Goal kick and play with the feet | Άουτ και παιχνίδι με τα πόδια | έχει |
| **8 Contact and falling** | | | |
| X1 | Who stays up in a collision | Ποιος μένει όρθιος στη σύγκρουση | έχει |
| X2 | Stumble | Παραπάτημα | έχει |
| X3 | Fall and break-fall | Πτώση | μερικώς |
| X4 | Getting up | Σήκωμα | μερικώς |
| X5 | Bracing for contact | Προετοιμασία για επαφή | λείπει |
| X6 | Simulation (diving) and what referees look for | Θέατρο / βουτιά | λείπει |
| **9 Off the ball** | | | |
| O1 | Body shape when scanning | Στάση σώματος στο σκανάρισμα | λείπει |
| O2 | Checking run (away, then to the ball) | Ξεμαρκάρισμα | μερικώς |
| O3 | Curved run to stay onside | Κίνηση σε τόξο | μερικώς |
| O4 | Blocking a marker's run (screen) | Μπλοκάρισμα του μαρκαδόρου | λείπει |
| O5 | Defensive body orientation (ball and man) | Προσανατολισμός: μπάλα και παίκτης | μερικώς |
| O6 | Stance when the ball is far | Στάση όταν η μπάλα είναι μακριά | λείπει |
| O7 | Curved press and cover shadow | Πίεση σε τόξο, «σκιά» στη γραμμή πάσας | μερικώς |

**Count:** 100 techniques. **έχει 37 · μερικώς 39 · λείπει 24.**

---

## 1. Defending 1v1 (Άμυνα ένας με έναν)

### D1 · Jockeying and body shape · Συνοδευτική άμυνα, πλάγια στάση — *slang:* «τον βγάζει έξω», «τον πάει στο αδύναμο»
**Status: μερικώς.** The game has the E-jockey: goal-side, 22–26 px off, mirroring, backing off. Missing: the side-on stance and front foot, the angle that *shows* the carrier one way, and a visible low stance.
- **When / why:** whenever a carrier faces you and you cannot win the ball yet. You stay goal-side and make him go where you want: wide (away from goal, into the touchline) or onto his weaker foot. Coaches (England Football, FIFA Training Centre) teach a low, side-on body that approaches at an angle.
- **Body:** knees bent, weight on the balls of the feet, trunk slightly forward. The hips are at about 30–45° to the carrier, not square. The **front foot is on the side you are blocking**, so the open side is the one you are showing. To show him to the touchline, stand on his inside shoulder with the inside foot forward. Short, quick steps: the feet never cross, and the gap is about 1–2 m (20–40 px). A defender who stands square can be beaten either side and has to turn his hips before he can run, which takes about 0.2–0.3 s *(typical)*. A side-on one is already facing the way he will run.
- **Poses:** 1. Low crouch, side-on, front foot toward the blocked side, arms slightly out for balance · 2. Shuffle step: feet apart, then together, never crossed · 3. Hip turn: he opens to run alongside when the carrier goes past the showing side · 4. Coiled: weight on the back foot, ready to step in.
- **Attributes:** `rd` (angle and distance), `acc` and `bal` (mirroring), `agg` (patience; a high `agg` commits early). Against: the carrier's `dri`, `acc`, `wfu`.
- **Law 12:** no contact, no offence.
- **Sim:** add `showSide` (−1 inside, +1 outside), chosen by `rd` and the pitch zone: wide areas show outside, central areas show the carrier's weak foot. Offset the jockey point 6–10 px toward the blocked side and turn `face` 35° off the carrier. Turning cost: if the carrier breaks to the **showing** side, the defender turns at once. If he breaks to the **blocked** side (a cut back across), the defender needs a full hip turn: add 0.15 s and take .1 balance. Draw a crouch pose while the jockey is active.

### D2 · Closing down · Κλείσιμο — *slang:* «βγαίνει στον παίκτη», «του κλείνει»
**Status: μερικώς.** The game has a chaser that runs at the ball and a CPU that closes down a carrier who stands still. Missing: the fast-then-slow approach and the curved line.
- **When / why:** a pass is travelling to a man you mark, or a carrier has time. You use the ball's travel time to cover ground, then arrive under control so you cannot be beaten by one touch.
- **Body:** sprint while the ball is in flight, then **brake over the last 3–5 m** with short steps, sink the hips and land in the D1 stance about 1.5–2 m away. Close on a curve so you arrive goal-side and cut off one passing lane (see O7). Arriving at full speed is the classic error: the attacker simply touches it past.
- **Poses:** 1. Upright sprint · 2. Braking: trunk leans back, short choppy steps · 3. Low arrival in the side-on stance · 4. (If he arrives late) a stretched step-in, i.e. D4/D5.
- **Attributes:** `spd` and `acc` (ground covered), `rd` (when to start braking), `bal` and `agg` (an aggressive man brakes late).
- **Law 12:** none.
- **Sim:** a state `closing` with two phases. Phase 1 is a sprint to the point 30–40 px goal-side of where the receiver will be. Phase 2 starts at a braking distance of `(speed²)/(2·decel)`, with decel 6–8 m/s² (≈ 120–160 px/s²). A defender who arrives faster than 120 px/s inside 30 px is "overrun": a carrier touch beats him automatically, and he loses .15 balance.

### D3 · Delaying · Καθυστέρηση — *slang:* «κρατάει τον παίκτη», «τον καθυστερεί»
**Status: μερικώς.** Jockeying contains the carrier and the F double team brings help. Missing: an explicit decision to *wait* when outnumbered rather than engage, and backing off toward the box.
- **When / why:** on a counter-attack when your team is outnumbered, or when the cover is not yet in place. The aim is to slow the attack down and buy seconds for team-mates to recover, not to win the ball.
- **Body:** the D1 stance with a bigger gap (2–3 m). He backs off at the carrier's speed, and slower when the carrier slows. He shows the carrier sideways, away from goal and toward the support.
- **Poses:** as D1, plus a backpedal: trunk upright, short steps back, eyes on the ball.
- **Attributes:** `rd` (when to delay rather than tackle), `bal` and `acc` (backpedal), `sta`.
- **Law 12:** none.
- **Sim:** if the attackers near the ball outnumber our defenders goal-side, and our nearest cover is more than 1 s away, the jockey gap grows to 40–55 px and the defender gives ground. A defender with low `rd` or high `agg` ignores the rule some of the time (`p = .5·(1 − rd) + .3·agg`) and dives in.

### D4 · Block tackle · Μπλοκ τάκλιν — *slang:* «βάζει το πόδι», «κόντρα στη μπάλα»
**Status: μερικώς.** The foot-in by contact, the leg stretch (tap C) and the 50/50 shoulder contest exist. Missing: the block itself, where two players strike the ball at the same moment and power and weight decide who wins.
- **When / why:** when the carrier is about to touch or pass and the ball is between you. You meet the ball with the inside of the foot and put your full weight behind it.
- **Body:** the plant foot is beside the ball and the knee is bent over it. The tackling foot is the inside of the foot, with a locked ankle. The **body weight goes through the ball**: hips and trunk forward, low, shoulders over the knee. Both players often strike together, so the ball squirts out or stays.
- **Poses:** 1. Plant step beside the ball · 2. Tackling leg swings across, foot side-on · 3. Contact: trunk over the ball, both arms out · 4. Drive through, or ricochet upright.
- **Attributes:** `tck`, `str`, `w` (weight behind it), `bal`. Against: the carrier's `str`, `ctl`.
- **Law 12:** fair if it plays the ball. If it misses the ball and takes the leg it is a trip or kick. A raised sole (studs) above the ball is reckless or excessive.
- **Sim:** an event when both players' feet reach the ball within 0.1 s. Score `tck + .5·str + .3·w − (opp ctl + .5·str + .3·w)`, plus luck. The winner keeps the ball. A near tie sends the ball off at 150–250 px/s in a random direction ±60° (a loose ball, like the existing squirt-off), and both lose .1–.2 balance.

### D5 · Poke tackle · Τσίμπημα — *slang:* «τσίμπησε τη μπάλα»
**Status: έχει.** This is the level-1 E challenge (leg out, win chance from Άμυνα vs Τεχνική, a miss leaves the defender off balance for .25 s).
- **When / why:** the carrier lets the ball get a little away from his feet, or is side-on to you. You jab the ball away with the toe without committing your body.
- **Body:** stay on your feet. The near leg extends quickly from the D1 stance, and the toe or the inside of the foot flicks the ball. The weight stays on the standing leg, so you can recover. The leg extends in about 0.15–0.25 s *(typical)*.
- **Poses:** 1. Side-on crouch · 2. Leg darts out, trunk leans back to counter it · 3. Contact with the toe · 4. Leg recovers, or (if missed) balance wobble.
- **Attributes:** `tck`, `acc` (speed of the jab), `rd` (timing). Against: `ctl`, `dri`.
- **Law 12:** fair when it touches the ball first. Clipping the ankle is a trip.
- **Sim:** keep it as it is. Later, add the arm counterweight to the pose, and make a missed poke from the **blocked** side of D1 cost less than one from the open side.

### D6 · Slide tackle · Γλιστερό τάκλιν — *slang:* «γλίστρημα», «τάκλιν»
**Status: έχει.** `lunge` 340 px/s for .26 s with no steering, reach `PR + 11`, a foul when it hits the man first or comes from behind (> 110°), and the cards by the Laws.
- **When / why:** last resort or a race to the ball: the ball is out of standing reach, or you must stop a cross or shot. It commits you to the ground for about a second.
- **Body:** the approach is at an angle from the **side**, not from behind. The take-off leg bends and the body drops sideways onto the hip and thigh (the bent leg tucked under). The tackling leg slides along the ground with the foot hooked or side-on, to strike or hook the ball. Arms trail for balance. Slide 1.5–3 m, about 0.4–0.6 s from drop to stop, and 0.5–0.8 s to get up *(typical)*. Two-footed, studs-up, or high slides that reach the shin are dangerous. Sliding from behind through the legs almost always takes the man.
- **Poses:** 1. Last running stride, drop on the near hip · 2. Sliding: one leg bent under, the other straight out, trunk leaning back, one arm on the ground · 3. Contact: foot hooks or blocks the ball · 4. On the ground, then a roll to the knees.
- **Attributes:** `tck` (clean contact), `rd` (timing and angle), `spd` (reach), `agg` (how often), `bal` (getting up).
- **Law 12:** the Laws have no blanket ban on tackling from behind. The test is careless, reckless or excessive force. Studs showing, two feet, both feet off the ground at pace, or a late slide that catches the shin are reckless or excessive. Hitting the man first is a foul even if the ball is touched afterwards. *Note for design:* the game's "from behind = foul unless clean" is fine as an abstraction, because real slides from behind are rarely clean.
- **Sim:** as built. Possible additions: a "trailing leg" check (a slide that wins the ball can still take the man 20–30 % of the time if the man is running at speed through the slide line), and a slide that rises off the ground (z) when made at sprint speed, which raises it to reckless.

### D7 · Shoulder-to-shoulder charge · Ώμο με ώμο — *slang:* «σώμα με σώμα», «του έβαλε ώμο»
**Status: έχει.** A continuous contest when two players run the same way, side by side, with the ball near. The stronger man (Δύναμη, balance) eases the other aside.
- **When / why:** two players chase the same ball side by side, and one wants to get across in front of the other.
- **Body:** the shoulder and upper arm stay **close to the body**. The hit is at the moment the near foot of the charger is on the ground, so he has a base, and the other's near foot is in the air. The trunk leans slightly into the opponent and the head stays up. The arms are not used.
- **Poses:** 1. Running side by side, inside arm tucked · 2. Lean in, shoulder to shoulder · 3. Push off the near foot · 4. The loser's trunk tilts away, one arm out for balance, short stagger.
- **Attributes:** `str`, `w`, `bal`, `spd` (being half a body ahead counts a lot), and the timing of the stride (luck).
- **Law 12:** a fair charge needs the ball within playing distance, the shoulder used, arms close to the body, and no more force than necessary. Charging when the ball is far away, into the back, or with a leading elbow is an offence.
- **Sim:** as built. Add a "half a body ahead" term: the man whose chest is ahead along the run gets +.15 in the contest. Charge only when the charger's foot is planted: randomise the moment over a 0.3 s stride cycle so it looks rhythmic. Arm visibly tucked.

### D8 · Leaning in / easing a runner off the ball · Ακούμπημα με το σώμα — *slang:* «τον κόλλησε», «τον έσπρωξε με το κορμί»
**Status: μερικώς.** The level-1 E challenge includes "leans in with the shoulder", and the shoulder contest covers it at speed. Missing: a continuous lean while jockeying beside a carrier at jogging pace, with no ball won but the carrier steered.
- **When / why:** the carrier has got level with you. You cannot tackle, but you can use your body to push him toward the touchline or slow him, until the ball runs away from him or help arrives.
- **Body:** hip-to-hip and shoulder-to-shoulder contact, with the weight pressed into him and the near arm low. The defender is half a step ahead of the carrier's hip, steering on a curve.
- **Poses:** 1. Beside the carrier, inside shoulder dropped · 2. Lean: trunk tilted 10–20° into him · 3. Carrier's path bends away · 4. Separation.
- **Attributes:** `str`, `w`, `bal` vs `str`, `bal`, `dri`.
- **Law 12:** fair if the shoulder is used with the ball within playing distance. Using the hands or arm to push is a push (D16), and the arm across the chest is a hold (D14).
- **Sim:** while a defender is within 18 px beside the carrier and both are moving, bend the carrier's velocity by `k·(str_d − str_c + .2)` degrees per second away from the defender, capped at 25°/s, and slow him by up to 10 %. It costs both a little energy.

### D9 · Tracking a runner · Παρακολούθηση παίκτη — *slang:* «παίρνει τον παίκτη του», «τον ακολουθεί»
**Status: μερικώς.** Man-marking keeps goal-side at 30–45 px. The `rd` reaction time (.35 s at 60, .08 s at 90) is planned in the attributes v2 section. Missing: running *with* the runner when he goes in behind, and the "hand-over" to a team-mate.
- **When / why:** an opponent without the ball makes a run (in behind, across, into the box). The marker follows him, keeping goal-side and able to see the ball.
- **Body:** he runs half-turned, so he can see both the man and the ball (see O5). He stays a little goal-side and ball-side of the runner. He uses glances over his shoulder, not a full turn. When the runner crosses into a team-mate's zone, the defender points or calls the pass-over and then holds his position.
- **Poses:** 1. Half-turned run, head toward the ball · 2. Head check over the shoulder toward the runner · 3. Arm pointing (hand-over) · 4. Hips flip when the runner changes side.
- **Attributes:** `rd` (reaction, staying goal-side), `spd`, `acc`, `sta` (late in the match).
- **Law 12:** keeping a hand on the runner is allowed as light contact, but grabbing is holding. Running across his path with no ball near is impeding (D17).
- **Sim:** the marker's target lags the runner by a reaction delay from `rd`, then follows. If the runner's speed exceeds his, the gap grows. A "hand-over" flag passes the runner to the zone owner when he crosses zones, and the delay at the swap is where low-`rd` teams leak runners.

### D10 · Recovery run · Επιστροφή, τρέξιμο ανάκτησης — *slang:* «γυρίζει», «κάλυψη»
**Status: μερικώς.** Players sprint back when they are not goal-side, and rest defence keeps men behind the ball. Missing: the real recovery line, which aims at a point on the line to the goal, not at the ball.
- **When / why:** after your team loses the ball, or when you are beaten. You sprint toward your own goal on a line that will put you between ball and goal, not at the ball, which would let him go past again.
- **Body:** a full sprint with the head turning to track the ball every 1–2 s. Coaches teach running toward the near post (or the "recovery line") and then turning back out to face the ball when goal-side.
- **Poses:** 1. Hips turn, first explosive step · 2. Full sprint, head turned to the ball · 3. Curve back in, decelerating · 4. Turn to face, into D1.
- **Attributes:** `spd`, `acc`, `sta`, `rd` (choice of line).
- **Law 12:** none, except fouls committed from behind once he arrives (D6, D14).
- **Sim:** the recovery target is the point on the line from the ball to the centre of our goal that is `max(25 px, 0.35·dist)` goal-side of the ball. Sprint there and switch to D1 once reached. A lazy defender (low `sta`, or `rd < 60`) chases the ball instead 20–30 % of the time.

### D11 · Body position for interceptions · Θέση σώματος για κόψιμο — *slang:* «κόψιμο», «διάβασε την πάσα»
**Status: μερικώς.** Lane cover and the CPU reading a pass `.42 − .12·Άμυνα` s late exist, and `int` is planned. Missing: the body that is ready to step into the lane (side-on, weight forward), and the step-in itself as a visible move.
- **When / why:** you cover a passing lane, or anticipate a pass to your man. You stand so that one step takes you into the lane, while the passer still thinks it is open.
- **Body:** open hips toward the lane, weight on the front foot, slightly behind or beside the receiver (not right on him, so the pass is tempting). On reading the pass, he takes an explosive first step, then stretches a leg or the body. The window is about 0.3–0.6 s for a 10–15 m pass *(typical)*.
- **Poses:** 1. Coiled, open hips · 2. Explosive first step · 3. Leg stretch into the lane, or a chest block · 4. Control and turn upfield.
- **Attributes:** `int` (reading, reaction), `acc`, `rd`.
- **Law 12:** none, unless the arm is out (handball, see D12).
- **Sim:** a defender within 35 px of a pass line when the pass is struck gets an intercept attempt. Reach is `PR + 10 + 10·acc`, and the reaction delay is `.35 − .25·int`. On a miss, a visible stretch pose is drawn, and the receiver gets the ball with a slower first touch (the ball was deflected 20 % of the time).

### D12 · Blocking shots and crosses · Κόντρα σε σουτ και σέντρα — *slang:* «έπεσε σε κόντρα», «κοντράρει»
**Status: μερικώς.** Blocks and deflections exist (55 % deflect, 30 % off poor shins). Missing: the block posture with the arms behind the back, the turned body, and the handball risk.
- **When / why:** a shot or cross is coming through your area. You throw your body into the line to block it.
- **Body:** stand side-on or front-on with a wide base, or a stretched leg or a slide across the line. The **arms are behind the back or tight to the body**, so a deflection off the arm is not handball. Players often turn their face away. The leg block is a sideways stretch of the near leg with the foot flat.
- **Poses:** 1. Sprint into the line · 2. Plant: wide base, arms clasped behind · 3. Leg thrown out or body square · 4. Ball hits shin or chest, body jolts.
- **Attributes:** `rd` (being in line), `acc`, `str` (taking a hard shot), and courage (≈ `agg`).
- **Law 12:** handball is an offence when the arm has made the body **unnaturally bigger** in a way the movement does not justify, or when the hand or arm deliberately touches the ball. Arms behind the back or close to the body are the defence against this.
- **Sim:** when the defender's body is within `PR + 6` of the shot line, enter a `block` pose (arms behind). A block chance from `rd` and the distance to the line. Arms that are out (for example during a jockey with arms spread, or a slide) give a handball risk of 10–25 % per contact. A handball in the box is a penalty. This is a direct reason for the pose, and kids will see why defenders do it.

### D13 · Pressing triggers · Σήματα πίεσης — *slang:* «πρέσινγκ», «πάμε πάνω τους»
**Status: μερικώς.** The stance and Πίεση settings move the block, the CPU waits in shape until a line, and a defender commits on a touch more than 18 px. Missing: the classic triggers as rules for the *whole* nearby group.
- **When / why:** a team presses together at moments when the opponent is weakest. Common triggers: a back pass, a bad or heavy touch, a receiver with his back to goal, a pass toward the touchline (the line acts as an extra defender), a slow square pass, a receiver who looks down at the ball.
- **Body:** the nearest man sprints on a curve (O7) to cut the backward lane. The next ones squeeze to cover the short passes. Full speed in 1–2 s, then braking (D2).
- **Poses:** 1. Lean and burst on the trigger · 2. Curved run with an arm pointing (organising) · 3. Arrival in the D1 stance.
- **Attributes:** `rd` (reading the trigger), `acc`, `sta`, `agg`. Team: the stance.
- **Law 12:** none.
- **Sim:** a `trigger` flag set for 1.5 s when: the ball goes back, a touch is above 16 px, the receiver faces his own goal, or the ball is within 60 px of the touchline. While it is set, the nearest 2–3 players switch from shape to press, and the line steps up by 40–80 px. Costs `sta`.

### D14 · Holding and shirt pulling (foul) · Κράτημα / τράβηγμα φανέλας — *slang:* «φανέλα», «τον τράβηξε»
**Status: έχει.** The level-3 barge-or-pull, the beaten defender's pull on a runner, and the cards (SPA yellow, DOGSO red, red in the box without a try for the ball).
- **When / why:** a beaten defender who cannot recover holds on, or a marker at a corner holds to stop a run. It is almost always a foul when seen.
- **Body:** the hand grabs the shirt at the shoulder or waist, the arm extends, and the defender leans back. The attacker's shirt stretches and his upper body twists back. Shirt pulls are often hidden behind the body (the far hand).
- **Poses:** 1. Hand reaches the shirt · 2. Arm straight, defender leans back · 3. Attacker's trunk pulled back, arms flail · 4. Release, attacker stumbles.
- **Attributes:** `agg` (more often), `rd` (a good defender does not need it), `str`.
- **Law 12:** holding is a direct free kick. In the box, with no attempt to play the ball, and denying an obvious goal-scoring chance, it is a red card.
- **Sim:** as built. Add a "hidden" pull at set pieces (G14 and O4 territory): when two players jostle in the box, a hold chance per second from `agg`, seen by the referee with a probability that drops with distance from the ball and with the number of bodies near.

### D15 · Tripping (foul) · Τρικλοποδιά
**Status: μερικώς.** A failed foot-in or knock-on trip exists in the card rules. Missing: the trip as its own visible event with its own pose (the man stumbling forward over a leg).
- **When / why:** usually accidental, a failed tackle or a leg left out as the carrier passes. Sometimes tactical: a deliberate trip to stop a counter.
- **Body:** the defender's leg or foot is in the carrier's path, below the ball or behind it. The carrier's trailing foot catches it and he pitches forward, arms out, often with a dive-roll.
- **Poses:** 1. Leg across the path · 2. Carrier's foot catches the shin · 3. Carrier pitches forward, arms out · 4. Hands down, roll.
- **Attributes:** `tck` (fewer accidental trips), `agg`, `rd`.
- **Law 12:** tripping or attempting to trip is a direct free kick, and its colour depends on careless, reckless or excessive. A tactical trip on a promising attack is a yellow (SPA).
- **Sim:** whenever a tackle (D4, D5, D6) misses the ball and the carrier's path crosses the defender's foot within 8 px in the next 0.15 s, it becomes a trip: a fall pose for the carrier, the foul event, and the card rule.

### D16 · Pushing (foul) · Σπρώξιμο
**Status: έχει.** The level-2 push with its foul chance by angle, and pushes from behind as fouls.
- **When / why:** at close quarters, out of frustration, or to unbalance a man before the ball arrives.
- **Body:** both hands, or one, on the back or side. Arms extend fast and the pushed player's trunk jerks forward or sideways.
- **Poses:** 1. Hands on back · 2. Arms extend · 3. Opponent's trunk jolts, steps to keep balance.
- **Attributes:** `agg`, `str`; the victim's `bal`.
- **Law 12:** pushing is a direct free kick. Distinct from the fair charge (shoulder, arms in, ball near).
- **Sim:** as built. Draw a hands-forward pose to distinguish it from the D7 shoulder.

### D17 · Impeding (foul) · Παρεμπόδιση — *slang:* «του έκλεισε τον δρόμο»
**Status: λείπει.**
- **When / why:** a player steps into an opponent's path to stop him reaching the ball or a space, when the ball is not within playing distance of either. It also covers blocking a keeper's release (standing in front of him to stop him throwing).
- **Body:** stepping sideways into the runner's line with the arms out or the body square, often with no contact.
- **Poses:** 1. Sidestep into path, body square · 2. Runner checks his stride, arms up.
- **Attributes:** `agg`, `rd` (avoids it).
- **Law 12:** without contact it is an **indirect** free kick. With contact it is a direct free kick. Shielding the ball (S3) is allowed when the ball is within playing distance. "Playing distance" is about one stride (roughly 1–1.5 m, *typical* referee guidance), i.e. 20–30 px.
- **Sim:** a check when a player moves into an opponent's path while the ball is more than 30 px from both and the opponent is running for the ball. A low-chance foul (5–15 % per incident, from `agg`), giving an indirect free kick. Its main use is with O4 (blocking a marker) and with players letting a ball run out under shielding.

### D18 · Charging from behind / jumping at (foul) · Πέσιμο από πίσω — *slang:* «τον πάτησε», «του έπεσε από πίσω»
**Status: έχει.** A collision from behind with the ball close is a foul 25 % of the time, running into a man in the air is a foul, and so is charging a keeper.
- **When / why:** a defender arriving late at a man with his back turned, or jumping into a header from behind.
- **Body:** the chest or knees hit the back of the opponent. In the air, the jumper's chest lands on the other's back or he uses the opponent as a step.
- **Poses:** 1. Late arrival · 2. Chest into the back · 3. Victim pitched forward, arms out.
- **Attributes:** `agg`, `rd`, `bal`.
- **Law 12:** charging, jumping at, and pushing are direct free kick offences. Any challenge from behind is judged by the same careless, reckless or excessive test. A keeper holding the ball in his hands may not be challenged.
- **Sim:** as built. *Design note:* the Laws give the keeper no special protection in the goal area beyond "do not challenge him when he controls the ball with his hands". The game's goal-area foul is a reasonable simplification (referees often give it), but it is not the Law.

---

## 2. Shielding and protecting the ball (Προστασία της μπάλας)

### S1 · Back to goal, hold-up play · Παιχνίδι με πλάτη — *slang:* «κρατάει την μπάλα», «κάνει πλάτη»
**Status: μερικώς.** Turning the back makes robbing harder (4 px from behind), and the target-man playing style (Φορ-κολόνα) is planned. Missing: a hold-up state, the lay-off and the contact posture.
- **When / why:** a forward receives with a defender on his back. He keeps it until team-mates arrive, then lays it off or turns.
- **Body:** knees bent, a wide base, the backside and back into the defender. The ball is on the foot **farthest from the defender**. The arms are out a little for balance and to feel where the defender is. Head on a swivel to see the support.
- **Poses:** 1. Receiving, back turned, hips low · 2. Ball under the far foot, backside into the defender · 3. Looking over the shoulder · 4. Lay-off pass with the inside foot, or a turn (S4, S5).
- **Attributes:** `str`, `w`, `bal`, `ctl`, `h` (some); against: `str`, `tck`.
- **Law 12:** shielding is fair while the ball is within playing distance and the arms do not hold the opponent off. The defender may challenge, but not through the man's back.
- **Sim:** a `hold` state for a carrier with his back to goal and a defender within 22 px behind. Speed drops to 0–40 px/s. Each 0.4 s the defender tries a poke around the body (D5 with reach −6 px). The holder loses balance from contact by `str` difference. The lay-off goes to the nearest mate facing the play with lps accuracy +10 %.

### S2 · Arm bar · Χέρι-φράχτης — *slang:* «βάζει το χέρι»
**Status: λείπει.**
- **When / why:** a dribbler or a man shielding the ball holds the defender at a distance with a forearm, to make space and to feel where he is.
- **Body:** the near arm is bent, forearm across, elbow low, the palm or forearm on the defender's chest or hip. It is a lever, not a push. The body behind it is low (S6).
- **Poses:** 1. Arm comes up, bent at 90° · 2. Forearm touches the chest · 3. Defender held at about 0.5–0.7 m · 4. (Illegal) arm straightens and pushes, or the hand grabs.
- **Attributes:** `str`, `bal`; the defender's `str`.
- **Law 12:** the Laws allow shielding without using the hands or arms to hold off. In practice, referees accept a bent arm used for balance and to feel the opponent, and penalise a straight arm that pushes, a hand that grabs, and an elbow swung back (that last one can be violent conduct). This distinction comes from referee practice, not word for word from the Law.
- **Sim:** a pose flag on S1 and B1. The arm bar adds 4 px to the defender's needed reach. A foul chance arises only if `str` is used actively (the arm straightens): 3–8 % per second of holding, more with `agg`. An elbow swung back is a rare red, for very high `agg`.

### S3 · Using body width, side-on shield · Προστασία με το σώμα — *slang:* «βάζει κορμί»
**Status: μερικώς.** A ball won near an opponent is shielded (he turns his back). Missing: shielding while running alongside, and the side-on body as a wall between ball and defender.
- **When / why:** a ball running toward the touchline or goal line (to win a goal kick or throw-in), or a carrier running with a defender beside him.
- **Body:** side-on, with the body between ball and defender. The shoulder and hip lean into the opponent. Some players shepherd a ball out of play this way.
- **Poses:** 1. Side-on shuffle beside the ball · 2. Hip into the defender, arm bent · 3. Ball runs over the line, arms up to claim it.
- **Attributes:** `str`, `w`, `bal`, `rd` (choice to let it run out).
- **Law 12:** fair while the ball is within playing distance. Once it is not, it becomes impeding (D17).
- **Sim:** if a player is between the ball and an opponent (angle > 120° seen from the ball) and within 20 px of the ball, the opponent's path is blocked. He must go round (+10–20 px) or charge (D7). Defenders letting the ball run out is an AI choice when the ball is moving at < 120 px/s and will cross a line within 1.5 s.

### S4 · Rolling off a defender · Γύρισμα πάνω στον αμυντικό — *slang:* «ρολάρει», «γύρισε πάνω του»
**Status: λείπει.**
- **When / why:** a forward with his back to goal feels the defender press tight on one side. He uses that contact as a pivot and spins the other way, out of the defender's reach.
- **Body:** contact on one hip, then a sharp step and turn around the defender's body. The first touch takes the ball across with the outside or inside of the foot as he turns.
- **Poses:** 1. Back to goal, contact on the right hip · 2. Plant the left foot, shoulder rolls round · 3. Touch with the outside of the right foot · 4. Facing goal, away.
- **Attributes:** `dri`, `ctl`, `bal`, `acc`; against: `rd`, `acc`.
- **Law 12:** fair. Pushing off with the arm is a foul.
- **Sim:** a variant of the roulette (S5) that triggers automatically from S1 when the defender is tight (< 14 px) and leaning, with the turn toward his weak side. Success from `dri` vs `rd` plus the defender's commitment: a defender who just leaned in is beaten 60–70 % of the time.

### S5 · Spinning away from pressure · Περιστροφή / ρουλέτα — *slang:* «ρουλέτα», «Μαρσέιγ»
**Status: μερικώς.** The roulette trick exists (back-diagonal G/R3, harder to rob for .5 s). Missing: the full 360° spin with the sole drag, its two phases, and its use out of the S1 state.
- **When / why:** a defender closes from one side. The carrier turns his back to him during the turn so the body stays between ball and defender all the way round.
- **Body:** sole of the first foot drags the ball back, body spins 180°, the second foot's sole drags it on, and the body completes the turn. About 0.5–0.8 s *(typical)*.
- **Poses:** 1. Sole on the ball · 2. Half-spin, back to the defender · 3. Other sole on the ball · 4. Facing the new direction, going.
- **Attributes:** `dri`, `bal`, `ctl`; against: `rd`, `tck`.
- **Law 12:** none.
- **Sim:** keep the trick. Add 4 frames of pose for the two sole touches. During the spin the rob radius from behind is −6 px and from the front +6 px.

### S6 · Lowering the centre of gravity · Χαμηλό κέντρο βάρους — *slang:* «χαμηλώνει», «κάθεται»
**Status: λείπει.** Balance exists as a number, but no stance changes it.
- **When / why:** before and during contact: shielding, a charge, a duel, a jockey. A lower centre of mass over a wider base is harder to push over.
- **Body:** knees bent (about 30–60° of knee flexion), feet wider than the shoulders, trunk forward, arms out. A short player with low weight has an advantage in turning, and a heavy one in contact.
- **Poses:** 1. Upright · 2. Sink: hips drop, feet widen · 3. Stable base during contact.
- **Attributes:** `bal`, `str`, `h` (taller men have a higher centre), `w`.
- **Law 12:** none.
- **Sim:** a `low` flag set in S1, S3, D1, D7 and before an expected contact (X5). While low: speed × .85, turn rate × .9, and the balance lost in contact × .7. Taller players (h > 188 cm) get × 1.1 on balance loss. Draw the hips 2–3 px lower.

---

## 3. Ball control and first touch (Κοντρόλ, πρώτη επαφή)

General rule for all controls: the controlling surface **moves back with the ball** at contact to take its speed away (the cushion), or meets it at an angle to send it somewhere (the directional touch). A stiff surface sends the ball away. A good first touch ends with the ball about one stride away, in the direction the player will go next.

### C1 · Inside-foot control · Κοντρόλ με το εσωτερικό — *slang:* «σταμάτημα», «το κοντρόλ»
**Status: μερικώς.** First touch is a chance from ability (a hard pass bounces 14–30 px off a low-ability player). Missing: which surface is used and the cushion pose.
- **When / why:** the standard reception of a ground pass. It is the most reliable surface because it is the widest.
- **Body:** the standing knee is slightly bent and the receiving foot is turned out 90°, ankle locked, a few centimetres off the ground. At contact the foot moves back with the ball. The trunk is over the ball.
- **Poses:** 1. Opening: foot turned out, knee bent · 2. Contact · 3. Foot withdraws, ball stops · 4. Ball set for the next action.
- **Attributes:** `ctl`; the pass speed; pressure; `bal`.
- **Sim:** keep the chance model; draw the pose. Later, link the receiving surface to C8: the inside foot is the default for a ball arriving at the player's front.

### C2 · Outside-foot control · Κοντρόλ με το έξω φτερό
**Status: λείπει.**
- **When / why:** a pass to the far side, or when the player wants to take the ball away from a defender on the near side without opening up.
- **Body:** the foot is turned in, ankle locked, the outside of the boot meets the ball and pushes it away diagonally. It is harder than the inside, so the error is larger.
- **Poses:** 1. Foot turned in across the body · 2. Contact with the outside · 3. Ball moves diagonally away · 4. First step after it.
- **Attributes:** `ctl` (× .85), `dri`.
- **Sim:** when the ball arrives on the far side and C8 wants it carried away from a defender on the near side. Error × 1.2.

### C3 · Sole control · Σταμάτημα με τη σόλα
**Status: λείπει.** (The sole is used for the drag-back trick B6, not for receiving.)
- **When / why:** to stop a ball dead, typically when receiving under pressure on a tight pitch or a fast pass along the ground. Common in futsal-trained players.
- **Body:** the foot is raised, toes up, the sole comes down on the top of the ball. It stops dead, under the body.
- **Poses:** 1. Foot raised, toes up · 2. Sole on the ball · 3. Ball dead under the foot.
- **Attributes:** `ctl`, `dri`.
- **Sim:** a variant with a dead stop (0 px forward) at the cost of 0.1 s, chosen when an opponent is within 25 px in front. Being under the foot, the next shot gets the "under his feet" power penalty × .75 (already in the shot model).

### C4 · Instep cushion · Κοντρόλ με το κουντεπιέ
**Status: λείπει.**
- **When / why:** a ball dropping from height (a long pass, a clearance). The top of the foot meets it and withdraws, so it drops dead.
- **Body:** the knee is raised, foot horizontal and toes pointed, the foot meets the ball at the top of its fall and drops with it. Balance on the standing leg with arms out.
- **Poses:** 1. Knee raised under the falling ball · 2. Contact on the laces · 3. Foot drops with the ball to the grass · 4. Ball at the feet.
- **Attributes:** `ctl` (the hardest control: × .8), `bal`.
- **Sim:** for a ball dropping at a steep angle (vz < −250 px/s) at z < 12. A bad touch makes it bounce 20–40 px.

### C5 · Thigh control · Κοντρόλ με τον μηρό
**Status: λείπει.**
- **When / why:** a ball arriving at waist height. The thigh is a broad surface, easier than the foot.
- **Body:** the thigh is raised to near horizontal, the ball meets its middle, and the thigh drops with it. The ball falls at the feet.
- **Poses:** 1. Thigh raised · 2. Contact · 3. Thigh drops · 4. Ball at the feet.
- **Attributes:** `ctl` (× .95), `bal`.
- **Sim:** for a ball at z 12–30. 0.3 s until it is at the feet. Easier than the foot, harder than the chest.

### C6 · Chest control and chest-down · Κατέβασμα με το στήθος
**Status: έχει.** A dropping ball is controlled on the chest (z drops, ball at the feet after .3 s), with a chest pose.
- **When / why:** a ball at chest height. Either it is killed dead down to the feet, or it is pushed forward or to the side into stride.
- **Body:** the back is arched, the arms are wide, and at contact the chest pulls back (cushion). To push it forward, the chest comes forward and the body leans over it. Arms wide also give the defender a harder job (but not a push).
- **Poses:** 1. Arms wide, back arched, chest up · 2. Contact · 3. Chest withdraws, shoulders forward · 4. Ball drops at the feet.
- **Attributes:** `ctl`, `bal`, `str` (with a defender at the back).
- **Sim:** as built. Possible: a "chest into stride" variant pushed 20–30 px forward when there is space ahead.

### C7 · Head cushion · Κοντρόλ με το κεφάλι
**Status: λείπει.**
- **When / why:** rare. A high, soft ball that the player wants down but cannot reach with the chest.
- **Body:** the forehead meets the ball and the neck gives, so it drops in front.
- **Poses:** 1. Head back, eyes on the ball · 2. Contact on the forehead · 3. Neck gives · 4. Ball drops.
- **Attributes:** `ctl` (× .7), `hdr`.
- **Sim:** a low-priority variant for a soft (< 200 px/s) ball at z 30–45 with no one to head it to. Bounce 10–30 px.

### C8 · Directional first touch · Κατευθυνόμενο κοντρόλ — *slang:* «κοντρόλ-προσανατολισμός», «με το πρώτο κοντρόλ τον πέρασε»
**Status: λείπει.**
- **When / why:** a good player's first touch takes the ball into the space he wants to use next: away from the defender, into stride, toward goal. It saves a whole action.
- **Body:** the receiving foot meets the ball at an angle and moves *through* it in the new direction (rather than back against it). The trunk is already turned the new way. The ball goes 1–2 m ahead (20–40 px).
- **Poses:** 1. Body open, foot angled · 2. Contact, foot moves across · 3. Ball rolls into the space · 4. First stride after it.
- **Attributes:** `ctl` (accuracy of the angle), `dri`, `rd` vs `mov` (where the space is); pressure.
- **Sim:** a receiver chooses a touch direction from: the held direction (human), or for the AI away from the nearest opponent and toward goal. The touch sends the ball 25–40 px that way with an angle error `(1 − ctl)·30°`. A touch more than 90° from the incoming direction costs `ctl` × .85. *This is the cheapest single thing that makes our players look like footballers rather than ball magnets.*

### C9 · Receiving on the half-turn, body open · Υποδοχή με ανοιχτό σώμα — *slang:* «ανοιχτό σώμα»
**Status: μερικώς.** The `face` and turn-rate system already punishes a closed body (a receiver facing his own goal must turn). Missing: receivers who choose to stand side-on before the pass arrives.
- **When / why:** a midfielder receiving from a defender stands side-on (half-turned), so he can see both the passer and the pitch ahead. He can then play forward with his first or second touch without turning his back.
- **Body:** before the pass, he stands at 45–90° to the passer, receives on the **back foot** (the one farther from the passer), and the ball travels across his body. That gains about one step and 0.3–0.5 s *(typical)* over receiving square-on and turning.
- **Poses:** 1. Side-on, looking over the front shoulder · 2. The ball runs across the body · 3. Back foot takes it forward · 4. Facing forward.
- **Attributes:** `mov` (choosing to stand open), `ctl`.
- **Sim:** the AI receiver turns `face` toward the bisector of "passer" and "opponent goal" while the pass travels, at the normal turn rate, weighted by `mov`. Then C8 is cheaper (no 90° penalty) and the next pass forward has a small wind-up.

### C10 · Scanning before receiving · Σκανάρισμα — *slang:* «σήκωσε κεφάλι», «κοίτα πριν πάρεις»
**Status: λείπει.** The `rd` and `mov` awareness rules in the PLAN are close to it in spirit, but nothing models where the player is looking.
- **When / why:** before the ball arrives, good players turn their heads to see what is behind and around them. Jordet's studies of Premier League midfielders found that players who scanned more often before receiving completed more forward passes. Scanning is usually counted over the 10 s before receiving. *(Caveat: a 2024 replication found the effect weaker than first reported.)*
- **Body:** a quick head turn (0.2–0.5 s) away from the ball and back, often while jogging. Elite midfielders do several in the last 10 s. The trunk barely moves; it is the head.
- **Poses:** 1. Watching the ball · 2. Head snaps over the shoulder · 3. Back to the ball · 4. (Repeat.)
- **Attributes:** `mov` (attacking), `rd` (defending); `int`.
- **Sim:** cosmetic and functional at once. Cosmetic: draw head turns at a rate of `.2 + .5·mov` per second for players near the play. Functional: the AI receiver's "knowledge" of opponents behind him is refreshed only on a scan. A player who has not scanned in the last 1.5 s does not know about a defender behind him, so his first touch can go into that defender. That gives a visible, causal reason for a lost ball, as the PLAN asks.

---

## 4. Running with the ball and dribbling (Ντρίμπλα)

### B1 · Close control at speed, ball on the far foot · Κοντινή ντρίμπλα — *slang:* «κολλημένη μπάλα»
**Status: μερικώς.** Close control keeps the ball 13 px in front, at 150 px/s. Missing: the ball on the foot farther from the defender, and touches in rhythm with the stride.
- **When / why:** dribbling near a defender. A touch every stride or every second stride keeps the ball within reach. Keeping it on the far foot puts the body between ball and defender.
- **Body:** short strides, a slight forward lean, the head up between touches. Touches with the outside or inside of the far foot, about every 1–2 strides (0.25–0.5 s). The near arm is out (S2).
- **Poses:** 1. Stride with the ball on the far side · 2. Touch with the outside of the far foot · 3. Head up, arm out · 4. Repeat.
- **Attributes:** `dri`, `ctl`, `acc`, `bal`.
- **Sim:** offset the owned ball 4–6 px sideways to the side away from the nearest opponent within 40 px. The rob radius from the near side drops by 3 px. Animate the touch every 0.3 s at dribble speed.

### B2 · Running with the ball, knock-on · Πέταγμα της μπάλας — *slang:* «την πέταξε μπροστά και έφυγε»
**Status: έχει.** Shift held = steady run, tapped = knock-on 45–75 px, big first touch 110 px, the ball is free while away.
- **When / why:** open space ahead. One long touch every few strides lets the player run at full sprint.
- **Body:** a full sprint, touches with the laces or the outside of the foot in stride, 3–10 m apart. The body is upright and the eyes are up.
- **Poses:** 1. Sprint · 2. Long touch with the laces in stride · 3. Sprint after the ball · 4. Repeat.
- **Attributes:** `spd`, `acc`, `dri` (length control).
- **Sim:** as built.

### B3 · Change of pace · Αλλαγή ρυθμού — *slang:* «άλλαξε ταχύτητα»
**Status: μερικώς.** The feint gives a .5–.7 s burst, Shift runs, and `acc` is planned. Missing: the slow-slow-fast pattern as the dribbler's main weapon.
- **When / why:** a dribbler slows down to draw the defender in or make him settle, then explodes past. Many great dribblers beat a man this way without a trick at all.
- **Body:** slowing with short steps and the body upright (inviting), then a sharp forward lean and a long push-off. The burst lasts 1–2 s *(typical)*.
- **Poses:** 1. Slow, upright, ball close · 2. Lean forward, weight on the front foot · 3. Explosive push-off · 4. Long stride past.
- **Attributes:** `acc` (the most), `spd`, `dri`; against: the defender's `acc`, `rd`.
- **Sim:** if the carrier has been below 60 % of top speed for at least 0.5 s and then accelerates, the jockeying defender's reaction lags by `.1 + .2·(acc_c − acc_d)` s, so he backs off late and the carrier gets alongside.

### B4 · Body feint, hips sell the fake · Προσποίηση — *slang:* «τον έβγαλε για καφέ», «τον πούλησε»
**Status: έχει.** The feint trick shifts the defender 14 px the wrong way, slows him, and gives the carrier a burst.
- **When / why:** to make a defender move his weight one way, then go the other. Defenders read the **hips** and the trunk (they move first and carry the body mass); a good feint drops the shoulder and moves the hips without moving the ball.
- **Body:** shoulder dip and a lean of the trunk to one side, sometimes a half-step, with the ball unmoved; then a push off the outside foot the other way. A feint takes 0.2–0.4 s *(typical)*.
- **Poses:** 1. Shoulder and hips dip one way · 2. Defender's weight shifts · 3. Carrier pushes off the other way · 4. Away.
- **Attributes:** `dri`, `bal`, `acc`; against: `rd` (reading the hips), `bal`.
- **Sim:** as built. Draw the trunk tilt and the shoulder dip so the human sees the cause.

### B5 · Step-over · Ψαλίδα — *slang:* «ψαλίδες»
**Status: έχει.** A side direction with G/R3 makes a step-over and a 70° turn.
- **When / why:** a feint with the leg: the foot circles over the ball as if to push it one way, and the other foot takes it the other way.
- **Body:** the foot swings from inside to outside over the front of the ball, the weight follows it, then the outside of the other foot pushes the ball the opposite way. 0.3–0.5 s *(typical)* per step-over.
- **Poses:** 1. Foot lifts beside the ball · 2. Circles over it, trunk leaning that way · 3. Other foot plants · 4. Outside of the foot pushes the ball away.
- **Attributes:** `dri`, `bal`, `acc`.
- **Sim:** as built. Add the circling leg frame.

### B6 · Drag-back · Τράβηγμα με τη σόλα
**Status: έχει.** Back with G/R3: pulls the ball back under the sole and stops; a slide at him misses.
- **When / why:** to stop dead when a defender commits (slides or lunges), or to change direction by 180°.
- **Body:** the sole is on the top of the ball and rolls it back, and the body turns as it comes.
- **Poses:** 1. Sole on the ball · 2. Ball rolls back under the body · 3. Turn · 4. Go.
- **Attributes:** `dri`, `ctl`, `bal`.
- **Sim:** as built.

### B7 · Cruyff turn · Στροφή Κρόιφ
**Status: λείπει.**
- **When / why:** a feint to pass or cross, then the inside of the same foot drags the ball behind the standing leg and the player turns 180° away from the defender. Very common on the wings.
- **Body:** the kicking leg winds up as if to cross, the foot goes round the ball, and the inside of the foot pushes it back behind the standing leg; the body turns over the standing leg. 0.4–0.6 s *(typical)*.
- **Poses:** 1. Wind-up as for a cross · 2. Foot goes round and in front of the ball · 3. Inside of the foot pulls it behind the standing leg · 4. Body turns, away.
- **Attributes:** `dri`, `bal`; against: `rd` (reading the fake cross).
- **Sim:** a new trick direction: "back" while a cross or pass is charged (or as the drag-back when near the touchline). A defender who was already moving to block the cross (`rd` check failed) is turned the wrong way, like a successful feint.

### B8 · Cut inside and cut outside · Μπαίνει μέσα / βγαίνει έξω — *slang:* «κόβει στο καλό του πόδι», «το κόψιμο»
**Status: μερικώς.** The turn model, step-overs to the side, and the planned "Επιθετικό εξτρέμ cuts inside" style. Missing: the chop and the stronger-foot logic.
- **When / why:** a winger runs at the full-back, then cuts the ball sharply across with the inside of the foot (inside) or the outside (outside), changing direction 45–90°. Inverted wingers cut in onto their stronger foot to shoot or pass.
- **Body:** the braking (B9) penultimate step, then the plant, and the ball is "chopped" across with the inside or outside of the foot. The trunk leans into the new direction.
- **Poses:** 1. Run at the defender · 2. Braking step, body low · 3. Chop with the inside of the foot across the body · 4. Lean and push away.
- **Attributes:** `dri`, `acc`, `bal`, `wfu` (which way he prefers).
- **Sim:** the AI chooses the direction from foot (cut toward the strong foot) and space. A cut after a braking step keeps the ball close (no heavy touch) when `dri` is good; a cut at sprint speed without braking gets the heavy-touch rule.

### B9 · Deceleration and cutting mechanics · Φρενάρισμα και αλλαγή κατεύθυνσης
**Status: μερικώς.** Turning slows the body (`cos^.5`), a sprint turn costs balance, and turn rates depend on speed. Missing: the visible braking step, and the angle–speed trade-off as a rule.
- **When / why:** every sharp turn. The research on cutting (Dos'Santos and colleagues) shows that players brake mostly on the **penultimate** foot contact, then plant and push off on the final contact. Sharper angles need more braking, so they cannot be done as fast (the "angle–velocity trade-off").
- **Body:** for a 90° side-step in the lab: approach ~4.6 m/s, about 3.5 m/s at the final plant, exit ~3.3 m/s. Ground contact on the penultimate step is about 0.2 s and on the final one about 0.3 s. The trunk leans toward the new direction, the plant foot lands wide, and the knee bends. For a 180° turn, players often use a two-foot turn with a long penultimate contact (around 0.45 s in one study).
- **Poses:** 1. Penultimate step: trunk back, foot ahead, braking · 2. Final plant: foot wide, knee bent, trunk leaning into the turn · 3. Push off · 4. First stride in the new direction.
- **Attributes:** `acc`, `bal`, `dri` (with the ball), `w` and `h` (heavier and taller turn slower).
- **Sim:** for any change of direction above 45° at > 60 % of top speed: speed drops to `(1 − angle/180)·.8` of entry over 0.2–0.3 s (two steps), then accelerates out by `acc`. Draw the lean. The existing turn-rate model mostly gives this, but the *braking step* pose makes it legible. It also gives defenders an honest tell (the trunk leans back before the cut).

---

## 5. Passing and shooting mechanics (Πάσα και σουτ)

### K1 · Plant (support) foot · Πόδι στήριξης
**Status: μερικώς.** The shot model rewards a ball 14–30 px in front and penalises one under the feet or too far ahead. Missing: the visible plant and the link from plant position to height and direction.
- **When / why:** every kick. The support foot decides the strike's direction and height.
- **Body:** for an instep kick, the support foot is placed beside and a little behind the ball: an older text cited by Kellis & Katis says about 5–10 cm behind and 5–28 cm to the side, and Scurr & Hall measured about 31–35 cm to the side in penalty kicks. The toe points at the target. A plant too far behind the ball makes the ball rise; too far ahead, the strike is smothered and low.
- **Poses:** 1. Last stride, long · 2. Support foot lands beside the ball, knee slightly bent · 3. Kicking leg swings.
- **Attributes:** `fin` and `lps` (precision), `bal`.
- **Sim:** the "ball position to his feet" factor already covers this. For animation, place the plant foot 3–4 px beside the ball's drawn position for 0.1 s before contact.

### K2 · Hips and shoulders square to the target · Γοφοί και ώμοι προς τον στόχο
**Status: έχει.** The facing factor (turn needed vs body facing) and the wind-up turn.
- **When / why:** the hips and shoulders point the strike. Kicking across the body (a big angle between hips and target) loses accuracy and power.
- **Body:** the pelvis rotates toward the target during the swing. Wider approaches give more pelvic rotation.
- **Poses:** as K5 and K7.
- **Attributes:** as the kick.
- **Sim:** as built.

### K3 · Leaning back, the ball rises · Γέρνει πίσω — *slang:* «την έστειλε στα σύννεφα», «στην εξέδρα»
**Status: μερικώς.** Over-hit shots rise (yellow, red bands). Missing: leaning back as a visible cause of a high shot.
- **When / why:** a classic shooting error. When the trunk leans back at contact (often from a short plant or from tiredness or rushing), the foot strikes under the ball's centre and it rises over the bar. Coaches teach "knee and chest over the ball" for a low drive.
- **Body:** the trunk is behind the vertical at contact, and the kicking foot meets the lower half of the ball.
- **Poses:** 1. Plant behind the ball · 2. Trunk leaning back, arms up · 3. Ball rising · 4. Head goes back watching it.
- **Attributes:** `fin`, `bal`, `sta` (tired men lean back more).
- **Sim:** draw the trunk angle from the shot's vz: a yellow or red shot is drawn leaning back 10–20°. Add a small "lean" term to the vz of shots by players with balance < .6 or energy < .3, so a visible cause becomes a real one.

### K4 · Striking through, follow-through · Συνέχεια της κίνησης
**Status: λείπει** (as a pose).
- **When / why:** a good strike keeps the foot moving through the ball. The foot moves with the ball for about two-thirds of its diameter during contact (Kellis & Katis), and contact lasts on the order of 10 ms. After it, the leg swings up toward the target and the player often lands on the kicking foot.
- **Body:** after contact the kicking leg continues forward and up, and the body moves forward onto it. A low drive has a low follow-through, a lofted ball a high one.
- **Poses:** 1. Contact · 2. Leg continues forward toward the target · 3. Land on the kicking foot · 4. Recovery step.
- **Attributes:** cosmetic.
- **Sim:** a 0.25 s follow-through pose after every kick, its height from the ball's vz. During it the player cannot change direction sharply (already partly true through `noBall`).

### K5 · Run-up · Φόρα
**Status: έχει.** Running onto the ball gives power × 1.1; standing × .95; a flat-out sprint costs accuracy.
- **When / why:** a few steps toward the ball give momentum and let the hips rotate. Scurr & Hall found 30–45° the best approach angle for an instep kick (maximum shank speed at 30°, maximum ball speed at 45°).
- **Body:** the last stride is longest. The approach is angled, not straight.
- **Poses:** 1. Two or three steps at an angle · 2. Long last stride · 3. Plant · 4. Swing.
- **Attributes:** `pow`, `fin`.
- **Sim:** as built. For set pieces: draw the run-up from 30–45° off the line of the kick.

### K6 · Side-foot pass and finish · Πλασέ — *slang:* «πλασέ», «με το εσωτερικό στη γωνία»
**Status: μερικώς.** The "light tap = low and placed" band is the placed finish. Missing: a different strike surface (and pose) with higher accuracy and lower power.
- **When / why:** short passes, and finishing when accuracy matters more than power (close to goal, one-on-one, into the corner).
- **Body:** the foot is turned out 90°, ankle locked, the inside of the foot meets the middle of the ball, and the follow-through goes toward the target. Power is lower, accuracy higher.
- **Poses:** 1. Plant beside the ball · 2. Foot turned out, swing from the hip · 3. Contact with the inside of the foot · 4. Short follow-through toward the target.
- **Attributes:** `lps` (pass), `fin` (finish); low `pow` weight.
- **Sim:** the light tap is already the placed shot. Mark it with the side-foot pose, error × .8 and power × .7.

### K7 · Instep drive · Σουτ με το κουντεπιέ — *slang:* «κανονιά», «σουτάρα», «με το κουντεπιέ»
**Status: έχει.** The basic shot, with power and accuracy from the situation.
- **When / why:** power: shots from distance, driven passes, clearances.
- **Body:** a 30–45° approach, plant beside the ball, the toe pointed down and the ankle locked, the laces meet the centre of the ball. The knee is over the ball at contact for a low drive. Maximum ball speeds in studies range from about 18 to 35 m/s depending on skill and the kick.
- **Poses:** 1. Long last stride · 2. Plant, kicking leg drawn back (knee bent, heel up) · 3. Knee whips forward over the ball, toe down · 4. Contact and follow-through.
- **Attributes:** `pow`, `fin`, `bal`.
- **Sim:** as built.

### K8 · Volley · Βολέ
**Status: έχει.** A volley with power × 1.15, accuracy × .7.
- **When / why:** striking a ball before it bounces, at knee height or so.
- **Body:** for a front volley: the knee is over the ball, toe down, and the body leans forward. For a side volley: the body leans away and the kicking leg swings round horizontally.
- **Poses:** 1. Eyes on the dropping ball · 2. Knee high, toe down · 3. Contact · 4. Follow-through.
- **Attributes:** `fin`, `bal`, `ctl` (timing).
- **Sim:** as built. Add the side-volley pose for a ball arriving from the side (see A10).

### K9 · Half-volley · Ημιβολέ — *slang:* «στο αναπήδημα»
**Status: μερικώς.** The PLAN table lists half-volley × .85, but the built numbers only describe the volley.
- **When / why:** the ball is struck just as it rises from a bounce. It gives a low, fast shot.
- **Body:** like a drive, with the knee over the ball and timing at the bounce.
- **Poses:** as K7, with the ball at the grass.
- **Attributes:** `fin`, `ctl` (timing).
- **Sim:** when the ball has bounced in the last 0.08 s and z < 8: accuracy × .85, power × 1.05. Lower vz than a volley.

### K10 · Toe-poke · Μυτιά — *slang:* «με τη μύτη», «μυτούλα»
**Status: έχει.** A stretched toe-poke at half speed with balance −.25.
- **When / why:** a ball just out of reach; a quick shot with no backswing (futsal finish).
- **Body:** the foot stabs at the ball with the toe, no backswing. Fast, unpredictable to the keeper, but inaccurate.
- **Poses:** 1. Stretch · 2. Toe stab · 3. Off balance.
- **Attributes:** `fin`, `acc`.
- **Sim:** as built. *Possible:* a toe-poke with no stretch has no wind-up, so the keeper's reaction is reduced (−.05 s).

### K11 · Chip · Κρεμαστό / λόμπα
**Status: έχει.** Q+F chip, with the keeper's read and backpedal.
- **When / why:** a keeper off his line, or a ball over a defender.
- **Body:** a short backswing, the foot "digs" under the ball with little follow-through, giving backspin and a steep rise and fall. The trunk leans back slightly.
- **Poses:** 1. Plant close to the ball · 2. Short swing · 3. Foot under the ball, stops · 4. Body leans back, watching.
- **Attributes:** `fin`, `ctl`, `hps`.
- **Sim:** as built.

### K12 · Curled shot (wrapped foot) · Σουτ με φάλτσο — *slang:* «φάλτσο στο παραθυράκι»
**Status: μερικώς.** Swerve at set pieces (from the shot and pass ability) and `cur` planned. Missing: curl in open play.
- **When / why:** a shot from the edge of the box bending away from the keeper into the far corner, or a pass curved round a defender.
- **Body:** the inside of the foot strikes the ball off-centre, and the foot wraps round it (the follow-through goes across the body). Spin makes the ball curve by the Magnus effect. The approach is wider and the body leans away.
- **Poses:** 1. Wide approach · 2. Body leaning away, arms out · 3. Inside of the foot wraps across the ball · 4. Follow-through across the body.
- **Attributes:** `cur`, `fin`, `bal`.
- **Sim:** a sideways acceleration on the ball (`ay = spin·v`, decaying). In open play: a placed shot from 14–25 m toward the far corner gets curl from `cur`, which lets it start outside the keeper's reach and come back on target. It needs the ball's flight model to carry a spin term.

### K13 · Outside-of-foot strike · Με το έξω φτερό — *slang:* «τρίβελα», «με το έξω»
**Status: λείπει.**
- **When / why:** a pass or shot that curls outward, played without opening the body (no time to set). Rare and flashy, but common in passes.
- **Body:** the foot is turned in, and the outside of the boot strikes the ball off-centre; the follow-through goes outward.
- **Poses:** 1. Foot turned in · 2. Contact with the outside · 3. Follow-through outward.
- **Attributes:** `cur`, `lps`, `dri`; a strong `wfu` reduces its use.
- **Sim:** an alternative when the target is on the strong foot's outside and turning would cost a wind-up: no wind-up, accuracy × .8, outward curl. The AI uses it with probability from `cur`.

### K14 · Weak foot · Αδύναμο πόδι — *slang:* «το άλλο πόδι», «κουτσός» (one-footed)
**Status: λείπει.** `wfu` and `wfa` (1–4) are planned in attributes v2.
- **When / why:** a ball on the weak side. Players either use the weak foot (worse) or take an extra touch to shift it onto the strong one (slower, gives the defender time).
- **Body:** the same technique with a less coordinated swing: less power, more error. The extra touch is a short sideways push.
- **Poses:** as the kick. The shift: 1. Short sideways touch · 2. Body adjusts · 3. Kick.
- **Attributes:** `wfu` (how often), `wfa` (how well).
- **Sim:** each player has a strong foot. A kick where the ball is on the other side uses the weak foot with probability from `wfu`. Otherwise he takes a shift touch (+0.25 s, a block chance for a defender within 30 px). Weak-foot kicks: error × (1.6 − .15·wfa), power × (.8 + .05·wfa). This fits the PLAN's "you see why it went wrong" rule perfectly.

### K15 · Shooting while off balance · Σουτ εκτός ισορροπίας
**Status: έχει.** Awkward shots cost balance (.15–.45, may stumble), and accuracy is scaled by balance.
- **When / why:** shots under contact, on the stretch, or at a sprint across the body.
- **Body:** the trunk leans away, the arms fling out, the support foot slides.
- **Poses:** 1. Stretch · 2. Contact with the body leaning · 3. Fall or stumble.
- **Attributes:** `bal`, `fin`.
- **Sim:** as built.

### K16 · Lofted pass and cross technique · Ψηλή μπαλιά και σέντρα — *slang:* «σέντρα», «κρεμαστή», «φάλτσο στο δεύτερο δοκάρι»
**Status: μερικώς.** Lofted passes, crosses, switches and corners exist, and `crs` and `cur` are planned. Missing: types of cross (whipped low and fast, floated, driven, cut-back) and their body mechanics.
- **When / why:** a long pass or cross. A **floated** cross hangs to give attackers time; a **whipped** cross is fast and curls away from the keeper; a **driven** low cross goes across the six-yard box; a **cut-back** goes back from the goal line to the penalty spot.
- **Body:** the plant is a little further from the ball and slightly behind it; the foot strikes below the centre. For a whipped cross, the inside of the foot wraps round the ball (K12). The body leans back a little (K3 deliberately).
- **Poses:** 1. Wide approach · 2. Plant away from the ball, body leaning back · 3. Swing under the ball · 4. High follow-through.
- **Attributes:** `crs`, `cur`, `hps`, `pow`.
- **Sim:** the cross type from the tap length and the situation: light = cut-back along the ground, normal = whipped at head height (flight .6–.8 s), long = floated to the far post (1.0–1.3 s). Whipped crosses get curl from `cur`.

---

## 6. Aerial play (Παιχνίδι στον αέρα)

### A1 · Attacking header · Κεφαλιά για γκολ
**Status: έχει.** Header at goal, power from the ball's speed and Δύναμη, accuracy from Σουτ × .8.
- **When / why:** a cross into the box. The attacker heads it **down** toward the goal line, which is hardest for the keeper.
- **Body:** the forehead (the frontal bone, the flattest and strongest part) meets the ball. Eyes stay open and the mouth closed. The power comes from the trunk: the back arches and then whips forward, the neck locked so head and trunk act as one mass. To head down, contact is on the top half of the ball, chin toward the chest.
- **Poses:** 1. Eyes on the ball, approach · 2. Jump (A5), back arched, arms up · 3. Trunk whips forward, forehead meets the ball · 4. Land (A11).
- **Attributes:** `hdr`, `jmp`, `h`, `str`, `mov` (getting there).
- **Law 12:** see A6, A7.
- **Sim:** as built. Add the downward angle: an attacking header aimed at goal comes off at vz −80 to −30 more often for high `hdr`.

### A2 · Defensive (clearing) header · Αμυντική κεφαλιά — *slang:* «διώξιμο με το κεφάλι»
**Status: έχει.** The clearing header, done automatically by AI defenders.
- **When / why:** a cross or long ball into our area. The aim is **high, far and wide**, away from danger.
- **Body:** contact under the ball's centre, the head moving up and through. The trunk drives from below.
- **Poses:** 1. Arms up, jump · 2. Head goes up into the lower half of the ball · 3. Ball goes high and wide · 4. Landing.
- **Attributes:** `hdr`, `jmp`, `h`, `str`, `rd`.
- **Sim:** as built. Make sure the clear goes high (vz 250–350) and wide (toward the touchline).

### A3 · Flick-on · Προέκταση με το κεφάλι
**Status: μερικώς.** The headed through ball (R) exists. Missing: the backward flick-on to a runner behind.
- **When / why:** a long ball to a target man, who glances it on with the top or back of the head to a runner behind him.
- **Body:** the head tilts back and the ball skims off the top of the head, keeping its direction and losing little speed.
- **Poses:** 1. Jump with the back to goal · 2. Head tilts back · 3. Ball skims off the top · 4. Land.
- **Attributes:** `hdr`, `jmp`, `h`; the runner's `mov`.
- **Sim:** a header with the ball going on in roughly its own direction (±25°), at 70–85 % of its speed, rising slightly. The AI target man (Φορ-κολόνα) uses it when a mate is running beyond him.

### A4 · Glancing header · Ξυστή κεφαλιά
**Status: λείπει.**
- **When / why:** a cross arriving across the face of goal. The attacker redirects it with the side of the forehead into the far corner, using the ball's own pace.
- **Body:** the head turns to the side at the last moment, and the ball glances off the side of the forehead.
- **Poses:** 1. Run across the near post · 2. Head turns · 3. Glance · 4. The ball goes on at an angle.
- **Attributes:** `hdr`, `mov` (the near-post run).
- **Sim:** for a ball arriving across the attacker (angle 60–120° to his run), the header keeps 70–90 % of the ball's speed and redirects it by up to 50°. Harder to aim (error × 1.2), but fast. Pairs with the "attacks the near post" behaviour under `mov`.

### A5 · The jump: one foot vs two, timing · Άλμα — *slang:* «σηκώθηκε ψηλά», «κρεμάστηκε στον αέρα»
**Status: μερικώς.** Jumping is automatic for whoever goes for the ball, and `jmp` is planned. Missing: two take-off styles and the timing of the jump (reaching the top as the ball arrives).
- **When / why:** a **one-foot** take-off is used on the run (like a high jumper): more height from the run's momentum, and the knee of the free leg drives up. A **two-foot** take-off is used from standing (a defender waiting under the ball, a wall at a free kick): less height but more stable and harder to push off. The jumper's aim is to meet the ball at the top of the jump, so he must time the take-off about 0.3–0.4 s before the ball arrives *(typical; a vertical jump of 40–60 cm takes about 0.3 s to the peak)*.
- **Body:** one-foot: the last stride is long, the take-off leg plants, and the opposite knee drives up with both arms swinging up. Two-foot: a quick dip, then both legs extend with the arms swinging up. The peak hang time is short, about 0.1 s near the top.
- **Poses:** 1. Approach or a waiting crouch · 2. Take-off (one or two feet), arms swinging up · 3. Peak: back arched, arms forward or out · 4. Contact · 5. Landing.
- **Attributes:** `jmp`, `h`, `acc` (one-foot run-up), `rd` and `mov` (timing).
- **Law 12:** jumping at an opponent is a foul. Using the arms is covered by A6.
- **Sim:** reach height = `h·.6 + jmp·k + 8 px if one-foot with a run-up`. Timing error from `rd` or `mov`: a mistimed jump (peak more than 0.12 s off the ball) loses 30–60 % of the extra height. A one-foot jumper is weaker in the duel (A7) against a two-foot one at the same height.

### A6 · Arms for leverage, elbows · Χέρια για στήριξη / αγκωνιά — *slang:* «αγκωνιά», «σήκωσε τον αγκώνα»
**Status: λείπει.**
- **When / why:** in a jump, the arms swing up to gain height and spread to keep balance and hold position. In a duel, players use them to gain leverage over the opponent (a forearm on the shoulder). The elbow is dangerous: in a Norwegian video study of head injuries in elite football (Andersen et al., 2004), the most common mechanism was elbow-to-head contact in heading duels, followed by head-to-head.
- **Body:** the arms are up and bent at take-off; at the top they are wide for balance. A forearm can lie on the opponent's shoulder. Leading with the elbow (arm bent, elbow toward the face) or swinging it back is the offence.
- **Poses:** 1. Arms swing up · 2. Arms wide at the peak · 3. (Fair) forearm on the shoulder · 4. (Foul) elbow out toward the head.
- **Attributes:** `agg`, `str`, `bal`.
- **Law 12:** a challenge with the arms used for natural movement and balance is fair. Using the arm or elbow as a tool or weapon against the opponent is not. A deliberate elbow to the head is violent conduct (red); since 2006 referees have been told to treat it that way. A reckless arm in the face is a yellow.
- **Sim:** in each aerial duel, a chance that one jumper uses the arm: `.05 + .2·agg`. Of those, most are "leverage" (+.1 in the duel score, a foul 15 % of the time if seen), and a few are "elbow" (a foul, a yellow, and a red if `agg` is very high: 1 in 200 duels at most). The victim gets a fall pose with a hand to the head.

### A7 · Aerial duel · Μονομαχία στον αέρα — *slang:* «διεκδίκηση», «την πήρε ψηλά»
**Status: έχει.** The winner is decided by distance to the landing point, Δύναμη and a little luck, and the loser lands with balance −.3; jumping into a man from behind is a foul.
- **When / why:** two players go for the same high ball. The one who gets the first contact wins. Position (being in front, goal-side or under the ball first) matters as much as height.
- **Body:** both jump, bodies touching shoulder to shoulder or chest to back. The one in front usually wins if he jumps well. The one behind must go higher to reach over, which risks a foul (A6, D18).
- **Poses:** 1. Jostle for position (arms, hips, S6) · 2. Both jump · 3. Bodies touch at the peak, one heads it · 4. Both land, the loser off balance.
- **Attributes:** `jmp`, `h`, `str`, `w` (holding position before the jump), `hdr` (what happens after), `rd` and `mov` (getting the spot).
- **Law 12:** fair if both go for the ball with no arm used as a tool. Jumping into the back of an opponent is a foul.
- **Sim:** as built. Add `h` and `jmp` (when v2 arrives), the jostle before the jump (S6 and D7 rules apply while waiting under the ball), and the "in front" bonus.

### A8 · Diving header · Ψαράκι
**Status: έχει.** Reach +30 px, below z 22, on the ground .7 s.
- **When / why:** a low cross, just too low for a normal header and too high for the feet.
- **Body:** a horizontal dive, head first, eyes open, the arms going out and down to land on. The neck is locked and the forehead hits the ball.
- **Poses:** 1. Last stride · 2. Horizontal dive, arms forward · 3. Contact · 4. Landing on the hands and chest · 5. Slide and get up.
- **Attributes:** `hdr`, `acc`, `bal`; courage (`agg`).
- **Law 12:** a diving header into a defender's raised boot is the defender's dangerous play; a diving header that heads into a kicking leg is not the kicker's foul unless he is reckless.
- **Sim:** as built.

### A9 · Bicycle (overhead) kick · Ανάποδο ψαλίδι
**Status: έχει.** The overhead with the back > 110° to the goal, power × 1.15, accuracy × .5, on the ground .8 s. *(The PLAN calls it «ψαλίδι»; in Greek football the overhead kick is usually «ανάποδο ψαλίδι», and plain «ψαλίδι» is the sideways scissor, see A10.)*
- **When / why:** the ball is above and behind the player's head, his back to goal.
- **Body:** a one-foot take-off, the non-kicking leg swings up first, the body falls back horizontally, then the kicking leg swings up past the first (the "scissor"), striking the ball over the head. The arms brace the fall. About 0.6–0.8 s from take-off to landing *(typical)*.
- **Poses:** 1. Back to goal, eyes on the ball · 2. Free leg swings up, body falls back · 3. Horizontal, kicking leg strikes over the head · 4. Landing on the back and arms · 5. Roll and up.
- **Attributes:** `fin`, `bal`, `jmp`, `acc`.
- **Law 12:** a high foot near an opponent's head is dangerous play (indirect free kick), and with contact it is a kick (direct, and the card from the force).
- **Sim:** as built. Add the dangerous-play check: an overhead within 20 px of an opponent's head = dangerous play.

### A10 · Scissor kick (side volley in the air) · Ψαλίδι (πλάγιο)
**Status: λείπει.**
- **When / why:** a ball at waist or chest height arriving from the side (a cross), struck on the volley while the body is in the air and leaning sideways.
- **Body:** a one-foot take-off, the body leans sideways almost horizontal, the kicking leg swings round over the free leg, and the player lands on the hip and arm.
- **Poses:** 1. Side-on to the ball · 2. Take-off, body falls sideways · 3. Leg swings round, contact · 4. Landing on the side.
- **Attributes:** `fin`, `bal`, `jmp`.
- **Law 12:** as A9.
- **Sim:** for a ball at z 25–50 arriving from a cross, goal 60–120° off: an alternative to the turn shot. Power × 1.1, accuracy × .55, down .6 s.

### A11 · Landing · Προσγείωση
**Status: μερικώς.** The duel loser loses .3 balance, and landing from a jump costs balance. Missing: landing poses and the different landings by situation.
- **When / why:** every jump. A good landing is on both feet with bent knees. After a duel, often one foot and a stagger. After contact in the air, it can be a fall.
- **Body:** knees bend 30–60° on touchdown, the arms come out, and it takes 0.1–0.3 s to be able to move again.
- **Poses:** 1. Feet reach for the ground · 2. Knees bend · 3. Arms out · 4. (If pushed) a stagger step, or a fall (X3).
- **Attributes:** `bal`, `str`.
- **Sim:** after any jump: 0.15 s of "landing" (no sprint, no kick). If balance was hit in the air, then stumble or fall rules.

---

## 7. Goalkeeping (Τερματοφύλακας)

### G1 · Set position · Βασική στάση — *slang:* «πατάει», «στήθηκε»
**Status: έχει.** He sets his feet when a shot is being charged within 350 px, and reacts faster (× .55) when set.
- **When / why:** the moment before a shot, the keeper stops moving and balances, so he can push off either way. Moving at the moment of the shot is the classic reason a keeper is beaten.
- **Body:** feet about shoulder width or a bit wider, knees bent, weight on the balls of the feet, hands at waist height in front, palms forward. In a lab study of elite keepers, the preferred stance was about 40–50 % of leg length wide with about 58° of knee bend; an imposed wider stance (about 75 % of leg length) made dives slightly faster. A small "set hop" as the striker plants is common.
- **Poses:** 1. Moving across · 2. Small hop · 3. Set: low, hands ready · 4. Push off.
- **Attributes:** `gpos` (where and when he sets), `gref`.
- **Sim:** as built. Add the set hop as a pose 0.1–0.2 s before the shot.

### G2 · Footwork · Κινήσεις ποδιών
**Status: μερικώς.** He moves along an arc on the line from the ball to the goal centre and covers the near post. Missing: the steps themselves (side shuffle, cross-over) and their speed limits.
- **When / why:** short adjustments with a side shuffle (feet never cross, stays set); longer ones (a cross to the far post) with a cross-over step or turning and running.
- **Body:** shuffle: low, the feet apart and together, the hands ready. Cross-over: the hips turn, the trailing leg crosses in front.
- **Poses:** 1. Shuffle · 2. Cross-over step · 3. Recovery to the set position.
- **Attributes:** `gpos`, `acc`, `bal`.
- **Sim:** shuffle speed up to 3 m/s (60 px/s) with no loss of "set". Faster moves use a cross-over: the keeper is "unset" while doing it (reaction penalty).

### G3 · Collapse dive · Πέσιμο στο πλάι
**Status: έχει.** «πέσιμο πάνω στη μπάλα»: a step away and low, he drops on it and holds.
- **When / why:** a ball close to the body but too low or quick to get the feet behind (within about 1 m to the side).
- **Body:** the near leg collapses (the knee drops), the body falls sideways onto the side (not the shoulder, not the stomach). Hands go behind and on top of the ball, pinning it to the ground; the ground is the third hand. Arms extended so he does not land on the shoulder.
- **Poses:** 1. Set · 2. Near leg folds · 3. Side lands, hands behind and on top of the ball · 4. Ball pulled into the chest.
- **Attributes:** `hand`, `gref`, `dive`.
- **Sim:** as built.

### G4 · Extension (power) dive · Πλονζόν
**Status: έχει.** Full dive at dive speed, reach from Αντανακλαστικά and Δύναμη, catch, parry or fingertip by ball speed.
- **When / why:** a ball beyond step reach. The keeper pushes off and flies.
- **Body:** a step toward the ball with the near foot (a "power step"), push-off with the near leg (sequential: the far leg pushes first, then the near). Body horizontal or slightly up, arms reaching, the top hand leading for high balls. Lab movement times from dive start to contact were about 1.0 s for high and 0.97 s for low dives; a penalty takes about 0.6 s to arrive. So against a well-struck ball near the post, a keeper who waits to see it cannot get there. This is why he guesses at penalties.
- **Poses:** 1. Power step · 2. Push-off, arms swinging up · 3. Flight, body horizontal, hands to the ball · 4. Landing on the side, ball in the hands or pushed away · 5. On the ground.
- **Attributes:** `dive`, `gref`, `h`, `str`, `hand`.
- **Sim:** as built. Note the real timing when tuning penalties: the keeper must commit before the strike to reach a corner.

### G5 · Tip over the bar · Πάνω από το δοκάρι — *slang:* «την έβγαλε κόρνερ»
**Status: έχει.** Balls above 22 px within reach are tipped over.
- **When / why:** a rising shot under the bar or a looping ball he cannot catch safely.
- **Body:** a step back (or a backpedal), a one-foot jump, the hand **farthest from the goal** (or the top hand) pushes the ball up and over. The palm or fingertips touch under the ball.
- **Poses:** 1. Backpedal · 2. Jump, arm stretched · 3. Fingers push it over · 4. Land, often falling into the net.
- **Attributes:** `gref`, `jmp`, `h`, `dive`.
- **Sim:** as built.

### G6 · Fingertip round the post · Με τα ακροδάχτυλα — *slang:* «με τα ακροδάχτυλα»
**Status: έχει.** At full stretch, the ball keeps most of its speed, is bent 8–20°, and may go round the post.
- **When / why:** the last-centimetre save.
- **Body:** full extension, fingertips touching the ball's side.
- **Poses:** as G4, with the arm and fingers fully stretched.
- **Attributes:** `dive`, `gref`.
- **Sim:** as built.

### G7 · Parry and its direction · Απόκρουση
**Status: έχει.** Parried wide at 40 % speed, corner side; 40 % past the post.
- **When / why:** a shot too hard to hold. The keeper pushes it away. Coaches teach parrying to **safe zones**: wide of the goal and away from attackers, ideally out of play, never back into the middle.
- **Body:** strong wrists, palms angled so the ball goes wide. Two hands at the body, one hand at full stretch.
- **Poses:** 1. Hands up, palms angled · 2. Contact · 3. Ball deflected wide · 4. Recovery or on the ground.
- **Attributes:** `hand` (control of the direction), `gref`, `gpos` (where the danger is).
- **Sim:** as built. *Possible:* the parry angle from `hand`: good hands send it toward the corner of the box or out of play, poor hands into the middle (more rebound goals). That is a cheap, causal difference between keepers.

### G8 · Punch · Γροθιά / μπουνιά
**Status: μερικώς.** A two-fisted punch exists (at him, hard) and high balls are punched with a challenger near. Missing: the one-fisted punch to keep a cross going in its own direction.
- **When / why:** a high ball with bodies around him (he cannot catch safely). **Two fists** when the ball comes toward him (back where it came from, high and far). **One fist** to help a cross on across the box when it is going past him (the far side).
- **Body:** two fists: the fists together (knuckles flat), a jump off one foot with the knee up, the arms punch through the ball's centre. One fist: the far hand reaches across and punches through the ball in its direction of travel.
- **Poses:** 1. Run out, knee up (G14) · 2. Fists together, arms bent · 3. Punch through · 4. Land.
- **Attributes:** `out`, `hand`, `jmp`, `h`, `str`.
- **Sim:** a one-fist punch for a cross passing across him: the ball continues 20–40° from its direction at 50–70 % speed. Two fists for a ball arriving at him: back out 30–50 % speed.

### G9 · W (contour) catch · Μπλοκάρισμα ψηλά (W) — *slang:* «μπλοκάρισμα»
**Status: έχει.** The standing catch and the catch above the head.
- **When / why:** a ball at chest height or above.
- **Body:** the thumbs and index fingers form a "W" behind the ball, the fingers spread, the elbows a little bent to absorb. Then the ball is brought into the chest.
- **Poses:** 1. Hands up in the W · 2. Ball in the hands · 3. Elbows give · 4. Ball tucked to the chest.
- **Attributes:** `hand`.
- **Sim:** as built. A poor `hand` keeper spills from this catch (event `spill`).

### G10 · Basket / scoop catch · Μπλοκάρισμα «καλάθι» — *slang:* «αγκαλιά»
**Status: έχει.** The «αγκαλιά» hug for a medium-hard ball at him.
- **When / why:** a ball at the stomach or below, or a ground ball straight at him (the scoop).
- **Body:** basket: the arms and hands form a cradle, the ball goes into the stomach and the forearms close. Scoop for a ground ball: he bends (or kneels on one knee sideways, so the leg is a second barrier), the palms face forward, the ball is scooped up the arms into the chest.
- **Poses:** 1. Bend or kneel · 2. Palms forward, hands under the ball · 3. Scoop up · 4. Ball hugged into the chest.
- **Attributes:** `hand`.
- **Sim:** as built. Add the kneeling scoop pose for ground balls.

### G11 · Smother at the feet · Έξοδος στα πόδια — *slang:* «έπεσε στα πόδια»
**Status: έχει.** A smother when the attacker's touch is loose or he gets close; chance from reflexes vs technique.
- **When / why:** the attacker's ball is away from his feet in a one-on-one. The keeper attacks the ball with his hands and body.
- **Body:** a quick run out, then a dive sideways at the ball, the hands to the ball, the body forming a long barrier behind the hands. The head is behind the hands. Studs facing the attacker is reckless.
- **Poses:** 1. Run out low · 2. Dive sideways, hands first · 3. Hands on the ball, body behind it · 4. Curl around the ball.
- **Attributes:** `out`, `gref`, `dive`, `hand`, and courage.
- **Law 12:** a keeper who goes for the ball and takes the man is fouling, like an outfield player (a penalty, cards by DOGSO rules).
- **Sim:** as built. *Possible:* a smother that comes after the attacker has knocked the ball past becomes a foul (penalty) 20–40 % of the time.

### G12 · Spread («star») · Αστέρι
**Status: έχει.** When the attacker is about to shoot from close, he spreads to block low shots.
- **When / why:** an attacker very close (2–5 m) who is going to shoot. The keeper makes himself as big as possible and stays on his feet as long as possible.
- **Body:** arms and legs spread wide, a jump or a lunge toward the ball, the body square. Used by modern keepers as a last resort.
- **Poses:** 1. Approach · 2. Jump out with arms and legs wide · 3. Ball hits the body or limbs · 4. Land.
- **Attributes:** `out`, `gref`, `h`.
- **Sim:** as built.

### G13 · K-block (K-barrier) · Μπλοκ «Κ»
**Status: λείπει.**
- **When / why:** a close-range shot, often from a tight angle, when the keeper has no time to dive. He drops one knee to the ground with the other leg out to the side, closing the gap between the legs, and keeps his hands ready on that side. From above it looks like the letter K.
- **Body:** one knee down on the side of the shot, the other leg out wide with the foot planted; the trunk upright and the hands ready at the sides. It covers the low area and the gap between the legs.
- **Poses:** 1. Set · 2. Drop the near knee · 3. Other leg out, the hands low and wide · 4. Ball hits the shin or hands.
- **Attributes:** `out`, `gpos`, `gref`.
- **Sim:** an alternative to the spread for a close shot (within 100 px) from a tight angle (> 35° from the goal centre line). Covers low shots (z < 18) within `PR + 22` of him, the near post better. The high corner stays open.

### G14 · Coming for crosses (knee up) · Έξοδος στη σέντρα — *slang:* «βγήκε στον αέρα», «βγήκε στη σέντρα»
**Status: μερικώς.** He claims a high ball landing inside the goal area if first to it, and punches when challenged. Missing: the decision range by `out`, the knee-up and its protection, and the highest catch point (keepers can use hands, so they win aerial duels against equal-height players).
- **When / why:** a cross the keeper can reach before the attackers. Coming and catching relieves all pressure; coming and missing leaves an open goal. Keepers call ("keeper!") and come.
- **Body:** a run out, a one-foot take-off, the **knee of the free leg up** (protection and height), the arms reaching up to catch at the highest point (above the heads of the outfield players: a keeper's reach is about 50–60 cm more than a header's).
- **Poses:** 1. Call and run out · 2. Take-off, knee up · 3. Catch at full height (W) · 4. Land and tuck the ball.
- **Attributes:** `out` (when to come and how far), `hand`, `jmp`, `h`.
- **Law 12:** a keeper who has the ball in his hands may not be challenged. Contact with the knee raised into an opponent may be a foul (reckless) when he goes for a man, not the ball.
- **Sim:** claim range from `out` (keeper reach + run time to the landing point). The catch point is z + 25 px above an outfield header. Bump into a keeper in the air: a foul on the bumper.

### G15 · Hand distribution: roll, overarm, side-arm · Ρίξιμο με το χέρι
**Status: έχει.** Roll-out under 250 px, overarm up to 600 px.
- **When / why:** the roll (bowling action) for a short pass to a defender's feet. The overarm throw for distance (a "javelin" throw, 30–40 m for strong keepers) and quick counter-attacks. The side-arm throw (a flat, fast ball) for 15–25 m.
- **Body:** roll: a low step forward, the ball released near the ground. Overarm: the arm straight, swinging over the top, the body following through. Side-arm: the arm swings flat at shoulder height.
- **Poses:** 1. Ball held · 2. Step and wind-up · 3. Release · 4. Follow-through.
- **Attributes:** `kick` (in the PLAN, the keeper's distribution), `hps`, `str`.
- **Sim:** as built. A side-arm option for 250–400 px.

### G16 · Kicks from the hands: punt, drop-kick, side-volley · Βολέ / ντροπ από τα χέρια
**Status: μερικώς.** A drop-kick volley exists (beyond 600 px). Missing: the punt (high, long) vs the drop-kick (lower and faster) vs the side-volley (flat and fast, modern keepers).
- **When / why:** a punt: the ball is dropped and kicked before it hits the ground, high and far. A drop-kick: the ball is kicked just as it hits the ground, lower and flatter. A side-volley: the ball is struck from the side, with a flat trajectory to a wide player.
- **Body:** the ball is dropped from the hands in front of the kicking foot, the leg swings (as K7 or K8).
- **Poses:** 1. Ball held at the waist · 2. Drop · 3. Kick (front, ground, or side) · 4. Follow-through.
- **Attributes:** `kick`, `pow`.
- **Sim:** three options by tap: punt (vz high, 55–65 m), drop-kick (vz medium, 45–55 m, faster), side-volley (vz low, flat, 35–45 m, to the wing).

### G17 · Goal kick and play with the feet · Άουτ — *slang:* «άουτ»
**Status: έχει.** Goal kicks (with «όλοι μπροστά»), back-pass rules.
- **When / why:** goal kicks; back passes; sweeper-keeper clearances.
- **Body:** as an outfield player's kick (K7, K16).
- **Attributes:** `kick`, `lps`, `hps`.
- **Sim:** as built.

---

## 8. Contact, balance and falling (Επαφή, ισορροπία, πτώση)

### X1 · Who stays up in a collision · Ποιος μένει όρθιος
**Status: έχει.** Collision impulse scaled by closing speed and mass `.8 + .4·Δύναμη`, a balance hit up to .45, and a "charge" above 320 px/s that can floor.
- **What decides it (physics):**
  - **Momentum** (mass × speed): the heavier and faster man pushes the other. `w` is the mass; speed is the closing speed component along the contact line.
  - **Centre of gravity height**: a lower centre (S6) is harder to tip. Taller men topple more easily under the same push.
  - **Base of support**: feet wide, one foot planted at contact (D7). A man hit when both feet are off the ground, or in mid-stride with only one foot down and his weight forward, goes down easily.
  - **Body angle**: a man leaning into the contact (bracing, X5) absorbs; one leaning away or turned (contact from behind or the side he is not looking at) falls.
  - **Balance** before the contact and the trained skill of staying up (`bal`).
- **Sim:** current model fine. Improvements: mass from `w` (60–95 kg → .85–1.25), a stance bonus from S6 and X5, a penalty for being hit while in the air or mid-kick (× 1.5 balance loss), a bonus for being half a body ahead (D7).

### X2 · Stumble · Παραπάτημα
**Status: έχει.** Below .45 balance: speed × .6, no kick .35 s, heavy touch.
- **When / why:** after a push, a clip, a sharp turn at speed. The player stays up but loses speed and control.
- **Body:** one or two quick, short steps; the trunk pitches forward or sideways; the arms fling out.
- **Poses:** 1. Trunk pitches · 2. Quick catch-up step, arms out · 3. Second step · 4. Upright.
- **Attributes:** `bal`, `str`.
- **Sim:** as built.

### X3 · Fall and break-fall · Πτώση
**Status: μερικώς.** Below .15 balance he falls for .7–1.0 s; the ball rolls free. Missing: different falls (forward, sideways, backward) and the break-fall roll.
- **When / why:** after a trip, a slide, a strong charge, or a lost duel in the air.
- **Body:** players fall the way they are pushed. A trip sends them forward: the arms go out, the hands land first, then a forward roll over the shoulder. A charge from the side: they fall sideways onto the hip and roll. Pulled from behind: backward, onto the bottom. A natural fall follows the physics: the body keeps going in the direction of its momentum.
- **Poses:** forward: 1. Pitched forward, arms out · 2. Hands land · 3. Roll over the shoulder · 4. On the back or side. Sideways: 1. Hip goes · 2. Lands on the side · 3. Roll. Backward: 1. Feet go forward · 2. Sit down · 3. On the back.
- **Attributes:** `bal`.
- **Sim:** the fall direction = the player's velocity + the impulse at the contact. Slide the body along that direction for 0.2–0.4 s with friction. This is the same rule used to tell real falls from fake ones (X6).

### X4 · Getting up · Σήκωμα
**Status: μερικώς.** Fixed down time; get-up facing the ball for keepers; players get up before restarts. Missing: get-up variants and their timing as a pose sequence.
- **When / why:** after a fall or slide. Quick ones (0.5–1 s) when the ball is live; slow ones after a foul (to win the free kick, recover, or waste time).
- **Body:** a roll onto the hands and knees, one foot forward, push up. After a slide: the bent leg is already underneath, he pushes off it.
- **Poses:** 1. On the ground · 2. Roll to the hands and knees · 3. One knee up · 4. Push up · 5. First step.
- **Attributes:** `bal`, `acc`, `sta`.
- **Sim:** the get-up time `.5 + .5·(1 − bal)` s when the ball is near, longer after a foul (1–3 s, while the referee whistles). Four-frame get-up pose.

### X5 · Bracing for contact · Προετοιμασία για επαφή
**Status: λείπει.**
- **When / why:** a player who sees contact coming lowers his centre (S6), widens his base and tenses, which cuts the effect of a push. One who does not see it (contact from behind, X1) is easily knocked over.
- **Body:** knees bend, feet widen, the trunk leans toward the contact, the near arm comes in.
- **Poses:** as S6, with the trunk leaning into the opponent.
- **Attributes:** `bal`, `str`, `rd`/`mov` (seeing it).
- **Sim:** if a contact comes from within ±100° of `face` and was predictable for ≥ 0.2 s (the opponent closing), the player is "braced": balance loss × .7. From behind: × 1.3.

### X6 · Simulation (diving) and what referees look for · Θέατρο / βουτιά — *slang:* «θέατρο», «βουτιά», «θεατρίνος»
**Status: λείπει.** (The game has no simulation at all, which fits a children's game; this entry is mostly about making *real* falls read as real.)
- **What it is:** a player falls without real contact (or exaggerates a little contact) to win a free kick or penalty.
- **What referees and studies look for:** a fall that does not follow the physics of the contact: falling **before** contact or in the wrong direction (backward from a push in the back); legs taken out **by the player himself** (a "double trip": the trailing foot clips the standing leg); a delayed fall; a dramatic reaction to minor contact; looking at the referee while falling. Morris and Lewis's study of video clips found that observers could reliably spot faked falls, and they pointed to one sign: both arms flung up above the shoulders in a bow-like arch ("archer's bow"), which they found only in faked falls. (A natural fall throws the arms forward to break it.)
- **Law 12:** attempting to deceive the referee by pretending to have been fouled is a yellow card (unsporting behaviour).
- **Sim:** two options. (a) None: the game stays honest. (b) Optional, for the AI on «Δύσκολο»: a carrier in the box with a defender within 20 px dives with chance from `agg` (tiny); the referee "sees" it with a chance that rises with distance from the ball's true contact (no contact = 70–85 %), giving a yellow for simulation. Either way, **real falls should look real**: arms forward, in the direction of the momentum (X3), never "both arms up", so a child learns what a real foul looks like.

---

## 9. Off the ball (Χωρίς μπάλα)

### O1 · Body shape when scanning · Στάση σώματος στο σκανάρισμα
**Status: λείπει.**
- **When / why:** players without the ball keep their bodies half-turned so a head turn can see both the ball and the space behind (C10). Midfielders "check the shoulder" before every reception.
- **Body:** side-on or half-turned, jogging, the head turning left and right; it is the head, not the trunk.
- **Poses:** 1. Half-turned jog · 2. Head left · 3. Head right · 4. Back to the ball.
- **Attributes:** `mov` and `rd` (how often), `sta`.
- **Sim:** a head-angle variable on each player, drawn as a small offset of the head circle. Turned toward the ball most of the time, with scan flicks at rate from `mov`/`rd`. Very cheap, very TV-like.

### O2 · Checking run · Ξεμαρκάρισμα — *slang:* «ξεμαρκαρίστηκε», «ήρθε να ζητήσει»
**Status: μερικώς.** Two short options show at open angles. Missing: the check away then toward the ball, which is what creates the space.
- **When / why:** a receiver goes away from the ball (dragging his marker), then sharply comes back toward the ball, creating 2–3 m of separation for the pass to his feet. Or the reverse: shows short, then spins in behind.
- **Body:** 3–5 strides away, a braking step (B9), then an explosive change of direction with the arm pointing where he wants it.
- **Poses:** 1. Jog away · 2. Plant · 3. Push off back toward the ball · 4. Arm pointing to the feet.
- **Attributes:** `mov`, `acc`, `bal`; against: `rd`.
- **Sim:** an off-ball pattern for the attacker nominated as the short option: move 40–60 px away, then return. The marker follows with a reaction delay from `rd`, so separation = `delay·speed`.

### O3 · Curved run to stay onside · Κίνηση σε τόξο — *slang:* «κίνηση στην πλάτη», «στον ώμο του τελευταίου»
**Status: μερικώς.** The AI holds runs onside most of the time, and `mov` decides it (planned). Missing: the curved shape of the run.
- **When / why:** a forward wanting to run in behind starts by running **across** the line (parallel to it), staying onside, then bends his run forward at the moment the pass is played. This way he keeps moving at full speed without being ahead of the line too early.
- **Body:** a curved sprint, the head turned toward the passer; the arm points the space.
- **Poses:** 1. Run across, level with the last defender · 2. Look to the passer · 3. Bend forward into the space · 4. Sprint in behind.
- **Attributes:** `mov`, `spd`, `acc`.
- **Sim:** the run target is a point on an arc: first along the line (x = the second-last defender's x − 5 px), then forward when the carrier's pass is struck (or when he looks up). The bend gives the timing; `mov` sets how often the runner is early (offside).

### O4 · Blocking a marker's run (screen) · Μπλοκάρισμα του μαρκαδόρου
**Status: λείπει.**
- **When / why:** at set pieces (and sometimes in open play), an attacker stands in the path of the defender who marks the main threat, so his team-mate is free. It is a legal "screen" if he only holds his position; it becomes impeding or holding if he moves into the defender or grabs.
- **Body:** a wide stance, arms tucked, standing still in the line of the defender's run.
- **Poses:** 1. Stand in the line · 2. Brace (X5) · 3. Contact.
- **Attributes:** `str`, `w`, `mov` (the right place); against: `rd`.
- **Law 12:** players are entitled to their position. Moving into an opponent's path to impede him when the ball is not near is impeding (D17), and holding is holding.
- **Sim:** at corners, one attacker gets a "block" job on the defender of the best header. The defender's path is delayed while he goes round (0.2–0.5 s), with an impeding chance of 5–10 %.

### O5 · Defensive body orientation (ball and man) · Προσανατολισμός: μπάλα και παίκτης
**Status: μερικώς.** Markers stay goal-side. Missing: the body angle that keeps both the ball and the man in view.
- **When / why:** a marker who looks only at the ball loses his man ("ball-watching"); one who looks only at the man loses the ball. Coaches teach an open stance, side-on, so that both are in vision.
- **Body:** side-on, between the man and the goal, facing a point between the ball and the man, with head turns.
- **Poses:** 1. Side-on, looking at the ball · 2. Head check to the man · 3. Shuffle to adjust.
- **Attributes:** `rd`.
- **Sim:** the marker's `face` is the bisector of the ball and his man. A low-`rd` marker faces the ball more (and loses runners in behind, the planned awareness rule). Drawing it makes the awareness number visible.

### O6 · Stance when the ball is far · Στάση όταν η μπάλα είναι μακριά
**Status: λείπει.**
- **When / why:** most of a match, most players are far from the ball. They walk or jog, adjust position, stand with hands on hips, pull up their socks, point and talk. They do not stand perfectly still or run constantly.
- **Body:** walking with a relaxed upright trunk, the arms loose; hands on hips when the ball is stopped; pointing and calling to team-mates.
- **Poses:** 1. Walking, arms loose · 2. Hands on hips · 3. Pointing and calling · 4. Small jog to adjust.
- **Attributes:** `sta` (tired men walk more), `rd`/`mov` (shape discipline).
- **Sim:** a speed band: when a player's target is close (< 30 px) and the ball is far (> 500 px), he walks at 40–60 px/s with a walking pose, not a run. A random "idle" pose when the ball is out of play. Cheap, and it takes away the robotic look more than any single mechanic.

### O7 · Curved press and cover shadow · Πίεση σε τόξο, «σκιά»
**Status: μερικώς.** The F helper comes from the side away from the blocker; lanes are covered. Missing: the curved approach that hides a passing lane behind the presser's body.
- **When / why:** the presser runs on a curve, so his body stays between the carrier and the receiver he wants to cut off (the "cover shadow"). The carrier then has only one way to go, into the next presser.
- **Body:** a curved sprint, the arm out toward the lane being cut off, braking into D1 at the end.
- **Poses:** 1. Curved run, arm out · 2. Braking · 3. D1 stance.
- **Attributes:** `rd`, `acc`, `sta`.
- **Sim:** the press target is not the carrier but a point 25–35 px from him on the line toward the most dangerous receiver. Passes along that line are blocked by the shadow (pass lane check already exists).

---

## Priority list: the 10 that look and feel most like football for the least work

| # | Technique | Why it is high value and cheap |
|---|---|---|
| 1 | **O6 Stance when the ball is far** | Players walking, hands on hips at stoppages: a speed band and one pose. Nothing else removes the "robots" look as cheaply. |
| 2 | **C8 Directional first touch** | One touch that pushes the ball into space instead of stopping it dead. It makes every reception look intentional, and it reuses the existing receive code. |
| 3 | **D1 Side-on jockey that shows him wide** | The jockey already exists. An angle offset, a crouch pose and the "blocked side costs a hip turn" rule make defending look coached. |
| 4 | **O1 + C10 Head checks and scanning** | A head-angle variable and flicks timed by `mov`/`rd`. It looks like TV football, and with C10 it gives a visible cause for a lost ball. |
| 5 | **D12 Arms behind the back when blocking (+ handball risk)** | One pose and one small rule. Children see why real defenders do it, and it adds a real Law 12 situation. |
| 6 | **B9 Braking step before a sharp turn** | The turn model already exists. Drawing the lean-back braking step makes cuts readable and gives defenders an honest tell. |
| 7 | **X3 Falls in the direction of the momentum (+ X4 get-up)** | Falls that follow physics, with a forward roll or a sideways fall, replace one generic "fall". They are honest by design, so simulation never needs to be modelled. |
| 8 | **S1 + S2 Back-to-goal hold-up with the arm bar** | The rob radius from behind already exists. A low stance with the arm bar and a lay-off gives target men a recognisable job. |
| 9 | **K3 + K4 Lean-back high shots and follow-through** | Two poses tied to numbers that already exist (vz, band). Every shot then shows *why* it went over, as the PLAN asks. |
| 10 | **O3 Curved runs onside** | The AI already holds its line. Bending the run across, then forward on the pass, gives real-looking runs in behind and fewer offsides, from a change to the target point only. |

Next in line, a little more work: K14 weak foot (planned in v2 already), G7 parry direction by `hand`, A5 one-foot vs two-foot jumps, B7 Cruyff turn, D2 braking when closing down.

---

## Sources

**Laws of the Game**
- IFAB, Laws of the Game, Law 12 Fouls and Misconduct: https://www.theifab.com/laws/latest/fouls-and-misconduct/
- The FA, Law 12 (2026-27 text): https://www.thefa.com/football-rules-governance/laws/football-11-11/law-12---fouls-and-misconduct
- UEFA refereeing, holding and pushing in the penalty area: https://www.uefa.com/running-competitions/refereeing/clear-line/penalties/holding-pushing/

**Coaching (defending, shielding, goalkeeping)**
- The FA Boot Room, Why 1v1 defending matters: https://www.thefa.com/bootroom/resources/coaching/why-1v1-defending-matters
- The FA Boot Room, How to defend like England: an overview: https://www.thefa.com/bootroom/resources/coaching/how-to-defend-like-england-an-overview
- England Football Learning, Jonny Evans on body shape: https://learn.englandfootball.com/articles/resources/2022/Jonny-Evans-developing-my-defending-skills
- FIFA Training Centre, Defending in 1v1: orientating attackers away from goal: https://www.fifatrainingcentre.com/en/practice/talent-coach-programme/deny-and-protect/defending-in-1v1-orientating-attackers-away-from-goal.php
- FIFA Training Centre, Aerial duel (football language): https://www.fifatrainingcentre.com/en/resources-tools/football-language/in-contest/aerial-duel/index.php
- The FA Boot Room, Goalkeeping fundamentals: https://www.thefa.com/bootroom/resources/coaching/goalkeeping---fundamentals
- Human Kinetics, Stop goals with proper diving technique: https://us.humankinetics.com/blogs/excerpt/stop-goals-with-proper-diving-technique
- Coaches Insider, Goalkeeper handling, footwork, collapse dive and hand distribution: https://coachesinsider.com/soccer/goalkeeper-handling-footwork-collapse-dive-and-hand-distribution-article
- Soccer Coach Weekly, The shield: https://www.soccercoachweekly.net/practiceplans/the-shield/
- University of Georgia open text, Soccer: Defending: https://open.online.uga.edu/soccer/chapter/defending

**Biomechanics and sports science**
- Dos'Santos T. et al. (2021), Biomechanical determinants of performance and injury risk during cutting: a performance–injury conflict? *Sports Medicine*: https://pmc.ncbi.nlm.nih.gov/articles/PMC8363537
- Dos'Santos T. et al., The role of the penultimate foot contact during change of direction: https://e-space.mmu.ac.uk/626016/3/The%20role%20of%20the%20PFC%20-%20R2.pdf
- Dos'Santos T. et al. (2021), cutting performance and injury review, *Sports Medicine*: https://link.springer.com/article/10.1007/s40279-021-01448-3
- Kellis E., Katis A. (2007), Biomechanical characteristics and determinants of instep soccer kick, *J Sports Sci Med*: https://pmc.ncbi.nlm.nih.gov/articles/PMC3786235
- Scurr J., Hall B. (2009), The effects of approach angle on penalty kicking accuracy and kick kinematics, *J Sports Sci Med*: https://pmc.ncbi.nlm.nih.gov/articles/PMC3761486
- Lees A. et al. (2010), The biomechanics of kicking in soccer: a review, *J Sports Sci* (via a shared copy): https://es.slideshare.net/DanielPawlowski/the-biomechanics-of-kicking-in-soccer-a-review
- Ibrahim R. et al. (2019), Effect of preparatory posture on goalkeeper's diving save, *Front Sports Act Living*: https://pmc.ncbi.nlm.nih.gov/articles/PMC7739625
- Ibrahim R. et al. (2020), Kinetic and kinematic analysis of goalkeeper diving saves, *Front Sports Act Living*: https://pmc.ncbi.nlm.nih.gov/articles/PMC7739716
- Goalkeeper dive (wearables, preferred vs non-preferred side), 2022: https://pmc.ncbi.nlm.nih.gov/articles/PMC9571326
- Heading: impact forces and neck activity, standing vs jumping headers: https://pmc.ncbi.nlm.nih.gov/articles/PMC5969009
- Heading: head–neck mechanics and neck strength: https://pmc.ncbi.nlm.nih.gov/articles/PMC3899908
- Andersen T.E. et al. (2004), Mechanisms of head injuries in elite football, *Br J Sports Med*: https://bjsm.bmj.com/content/38/6/690.full.pdf
- Huber et al. (2024), Video analysis of heading and head-injury situations in elite football: https://epub.uni-regensburg.de/58293/1/European%20Journal%20of%20Sport%20Science%20-%202024%20-%20Huber%20-%20Video%20analysis%20of%20heading%20and%20risk%20of%20head%20injury%20situations%20in%20elite.pdf
- Peak match sprinting speed during soccer matches (Biology of Sport): https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11694206/
- To measure peak velocity in soccer, let the players sprint: https://pubmed.ncbi.nlm.nih.gov/31800476

**Match analysis and perception**
- Jordet G. et al., scanning and performance in Premier League footballers: https://napier-repository.worktribe.com/output/2698912/scanning-contextual-factors-and-association-with-performance-in-english-premier-league-footballers-an-investigation-across-a-season
- Visual exploratory activity in football, review: https://pmc.ncbi.nlm.nih.gov/articles/PMC8378692
- McGuckian et al. (2024), No evidence that visual exploratory activity distinguishes super elite from elite: https://acuresearchbank.acu.edu.au/download/6c302e14f19b9687e7ae4c72b6b8f12a5d7501447369dd608eccb4cc085ddfe5/2009672/OA_McGuckian_2024_No_evidence_that_visual_exploratory_activity.pdf
- Morris P., Lewis D. (2010), Tackling diving: the perception of deceptive intentions in association football, *J Nonverbal Behav*: https://researchportal.port.ac.uk/en/publications/tackling-diving-the-perception-of-deceptive-intentions-in-associa/
- Science Daily summary of the same study: https://www.sciencedaily.com/releases/2009/09/090915202242.htm

**Game reference**
- PLAN.md in this folder (versions 1–5, «Player attributes v2», «Good player vs bad player»).
