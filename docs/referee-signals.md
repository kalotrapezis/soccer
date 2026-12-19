# Referee and assistant signals: design note for «Ποδόσφαιρο»

Source: the video "Every Football Referee Hand Signal Explained in 6 Minutes" (6:13), studied from frames. It covers 12 signals, mostly referee ones (summary chart at 0:59). Items marked **[Laws]** are not in the video. They come from the Laws of the Game and their practical guidelines (Law 5 and Law 6), and the game needs them. Items marked **[conv.]** are common practice but not written in the Laws.

## Angle conventions

These follow body/README.md:
- `shFlex`: arm forward from hanging. 90 is horizontal forward and 180 is straight up.
- `shAbd`: arm out to the side. 90 is horizontal to the side and 180 is straight up past the ear.
- `elbow`: 0 is straight.
- "Right" means the signalling arm. Use the other arm with `side:-1`, or the L indices.

**Rule for diagonals.** For a horizontal point at an angle between forward and side, the exact flex and abd pair depends on `Body.solve`'s rotation order. The existing `ARMS.point = [85,60]` is such a diagonal. Check any diagonal in body/viewer.html.

**TV camera tip.** On our camera the attack runs left to right across the screen. A pure side point (abd 90, the body facing the pitch or the camera) reads clearly. A forward point (flex 90) is foreshortened and almost disappears. So the official turns to make the arm side-on. Do not twist the arm to reach the target.

## A. Referee signals

### 1. Advantage / play on (Πλεονέκτημα / συνεχίστε)
- **When:** a foul against a team that keeps a useful attack (our `ev('advantage')`).
- **Video:** 0:25–0:58.
- **Body:** runs on with play and faces the direction of the attack.
- **Arms:** both arms swing forward and a little apart, then hold:
  - shFlex 70–90, shAbd 20–35, elbow 10–20, shRot slightly external (palms up).
  - The hands are open, palms up or forward.
  - Some referees use one arm only; the other stays loose while running.
- **Movement:** a scooping sweep from low (shFlex about 30) up to shoulder height, over about 0.3 s, pushed toward the attack.
- **Whistle:** none.
- **Held:** about 1–1.5 s while running, then the arms drop into the run.

### 2. Direct free kick (Άμεσο ελεύθερο λάκτισμα)
- **When:** a foul punished by a direct free kick.
- **Video:** 1:00–1:02, 1:23–1:25.
- **Body:** stands still and faces across the attack, so the arm is side-on.
- **Arm:** one arm points straight in the direction the kick goes (the attack of the team taking it).
  - It sits horizontal or a touch above: shAbd 90–100 side-on, or shFlex 90–100 facing that way. Elbow 0.
  - The hand is open, or points with the index finger.
  - The other hand often holds the whistle at the mouth: shFlex about 40, elbow about 130.
- **Whistle:** one short, firm blast first, to stop play. A more serious foul gets a longer, stronger blast.
- **Held:** about 1.5–2 s. Then the referee walks off to manage the wall.

### 3. Indirect free kick (Έμμεσο ελεύθερο λάκτισμα)
- **When:** offside, time-wasting at a restart, dangerous play without contact, a goalkeeper's handling offence, and similar.
- **Video:** 1:25–1:29.
- **Arm:** one arm straight up above the head.
  - shFlex 170–180, shAbd 0–10, elbow 0.
  - The hand is open, palm forward.
- **Whistle:** a short blast to stop play, if play was not already stopped.
- **Held:** **[Laws]** from before the kick until the ball, after the kick, touches another player or goes out of play. This is the only signal held through the restart. The referee may jog and turn with the arm still up.

### 4. Penalty kick (Πέναλτι)
- **When:** a direct-free-kick foul by the defenders inside their own penalty area.
- **Video:** 1:32–1:35.
- **Body:** faces the penalty mark and often runs a few steps toward it, or toward the goal line.
- **Arm:** points at the mark, forward and down.
  - shFlex 50–65 (25–40° below horizontal), shAbd 0–15, elbow 0.
  - Index finger extended.
- **Whistle:** one long, strong blast.
- **Held:** about 2 s, then the arm drops. The referee goes to stand near the goal line or the penalty mark.

### 5. Goal kick (Κλωτσιά από το τέρμα / «άουτ»)
- **When:** the ball goes over the goal line, last touched by an attacker.
- **Video:** 1:57–2:09.
- **Arm:** points at the goal area, horizontal or slightly down.
  - shAbd 80–90 side-on (or shFlex 80–90), elbow 0.
  - Hand pointing.
- **Whistle:** none. **[Laws]** No whistle is needed for a goal kick, a corner or a throw-in.
- **Held:** about 1–1.5 s.

### 6. Corner kick (Κόρνερ)
- **When:** the ball goes over the goal line, last touched by a defender.
- **Video:** 2:25–2:33.
- **Arm:** points at the corner arc on that side.
  - The video's chart shows it about horizontal. The Laws' diagram shows the arm angled **up** about 45° toward the corner, and that difference is the visual cue against the goal kick.
  - Use shAbd 120–135 side-on toward the corner, elbow 0, hand pointing.
- **Whistle:** none.
- **Held:** about 1–1.5 s.

### 7. Throw-in (Πλάγιο άουτ)
- **When:** the ball crosses the touchline.
- **Video:** 2:55–2:59.
- **Arm:** points along the touchline in the attacking direction of the team taking the throw.
  - Horizontal: shAbd 90, shFlex 0–10, elbow 0.
  - Flat open hand, palm down.
- **Whistle:** none.
- **Held:** about 1 s. Usually it backs up or copies the assistant's flag.

### 8. Yellow card (Κίτρινη κάρτα)
- **When:** a cautionable offence, shown at the next stoppage or after the advantage ends.
- **Video:** 4:44–4:49.
- **Body:** stops about 2–4 m from the player and faces him.
- **Arm:** the card arm goes straight up and a little forward, toward the player.
  - shFlex 155–175, shAbd 5–15, elbow 0–10.
  - The card is held upright between fingers and thumb, face toward the player and the crowd.
  - The other arm hangs, or is held a little away to keep players back.
- **Whistle:** none. Play is already stopped.
- **Held:** about 2–3 s. **[conv.]** Before or after showing it, the referee writes in a notebook. This is a pause of a few seconds with both hands at the chest: shFlex about 40, elbows about 110.

### 9. Red card (Κόκκινη κάρτα)
- **When:** a sending-off offence, or a second yellow. A second yellow means the yellow is shown first, then the red.
- **Video:** 5:02–5:30.
- **Arms:** the card is raised as for the yellow card, about 2 s. Then one of two things follows:
  - The **other arm** points away toward the touchline or the tunnel: shAbd 90–100, elbow 0, index finger.
  - Or the card arm stays up while the other arm points.
- **Whistle:** none.
- **Held:** the point lasts about 1–2 s while the player starts to leave.

### 10. Goal (Γκολ) [the video shows it only briefly, at about 5:49]
- **When:** a goal is scored.
- **Arm:** **[conv.]** one arm points back toward the centre mark, horizontal (shAbd 90 toward halfway), for about 1.5 s. Then the referee jogs back toward halfway.
- **Whistle:** **[Laws]** not required when the goal is obvious. **[conv.]** Often one short blast.

### 11. No goal / goal disallowed (Ακυρωμένο γκολ)
- **When:** the ball enters the goal but the goal does not stand. Examples: offside flagged, a foul, straight from a throw-in, straight from an indirect free kick.
- **Video:** 5:39–5:41.
- **Arms:** the forearms cross in front of the chest, wrists crossed, open hands.
  - shFlex 60–80, shAbd −20 to −30 (across the body), elbows 60–90.
- **Movement:** **[conv.]** often followed by a sideways "wipe": both arms swing apart, palms down, at waist height.
- This is not one of the Laws' diagrams. Use it only as a readable gesture.
- **Whistle:** a short blast, if play has not stopped.
- **Held:** about 1–1.5 s.

### 12. VAR review (the "screen" rectangle) and the finger to the earpiece
- **Video:** 3:49–3:52.
- Both hands draw a rectangle in the air above the head. This is skipped: the game has no VAR.

### 13. Kick-off, half-time, full time [Laws and conv.]
- **Kick-off:** one blast. No arm signal is required.
- **End of a half:** **[conv.]** two blasts.
- **Full time:** **[conv.]** three blasts (short, short, long).
- In both cases the referee may point toward the tunnel or the centre. No set gesture.

## B. Assistant referee signals (flag)

Rules for every assistant signal:
- **[Laws]** The assistant stops, faces the pitch, and looks at the referee.
- The flag is raised in a deliberate motion, not a flick, and is held as a straight extension of the arm: the stick runs along the forearm line and the cloth hangs at the end.
- While he runs the flag is held down and unfurled, in the hand nearer the referee or in the hand the next signal will use.
- If the referee does not see the flag, the assistant waves it in small side-to-side shakes.

**Hand.** In the usual diagonal system each assistant, facing the pitch, has the goal line he watches on his **right**. That is why the Laws draw the corner, goal kick and offside signals with the right hand. If our `G.asst` positions are the other way round, mirror every signal below.

### 14. Offside (Οφσάιντ)
- **When:** a player in an offside position becomes involved.
- **Video:** 3:22–3:39.
- **Stage 1, raise:**
  - The flag goes straight up overhead: shFlex 160–175, elbow 0, flag vertical.
  - The body is square to the pitch and stands **still** in line with the offside position.
  - Held until the referee whistles: in practice 0.5–2 s.
- **Stage 2, position:** after the whistle, the arm lowers to point across the pitch. **[Laws]** The angle shows where the offence was:
  - **far side:** up 45° (shFlex about 135);
  - **middle:** horizontal (shFlex about 90). The video's photos mostly show this one;
  - **near side:** down 45° (shFlex about 45).
  - Held about 2 s, then the flag drops.
- **Whistle:** the **referee** gives a short blast after he sees the flag, then raises the indirect-free-kick arm (signal 3).

### 15. Throw-in (Πλάγιο, by the assistant)
- **When:** the ball crosses the touchline on his side.
- **Video:** 2:54–2:57, 3:03–3:06.
- **Body:** faces the pitch.
- **Arm:** the flag arm on the side of the direction goes up 45° sideways, pointing along the touchline toward the attack of the team taking the throw.
  - shAbd about 135, elbow 0, flag in line.
  - The animation in the video shows 45°; the photos show it nearer horizontal.
- **Movement:** **[Laws]** if the ball went out on the far side, first a short vertical raise. Then the point.
- **Whistle:** none.
- **Held:** about 1.5–2 s, or until the referee repeats it.

### 16. Corner kick (Κόρνερ, by the assistant) [Laws, partly in video]
- **When:** the ball crosses his goal line, last touched by a defender.
- **Movement:** a short raise (shFlex about 170), then the flag in the right hand points **down 45°** at the corner arc.
  - The body faces the pitch. The arc is to his right, so the right arm goes out and down: shAbd about 45, shFlex 0–15.
- **Held:** about 2 s.

### 17. Goal kick (Άουτ, by the assistant) [Laws]
- **When:** the ball crosses his goal line, last touched by an attacker.
- **Movement:** a short raise, then the flag points **horizontally** toward the goal area.
  - Right arm, shFlex about 60 and shAbd about 60 (forward-right diagonal), elbow 0.
  - He then walks toward the goal-kick position, level with the goal area.
- **Held:** about 2 s.

### 18. Goal (Γκολ, by the assistant) [Laws]
- **When:** the ball fully crosses the goal line between the posts.
- **Body:** the flag stays **down**. He makes eye contact with the referee, then runs 25–30 m up the touchline toward halfway.
- If he thinks the goal must not stand, he keeps the flag raised (signal 14 or 19) and does **not** run.

### 19. Foul seen by the assistant [Laws]
- The flag goes up vertically (shFlex about 170) with a small **wave**: about 3 shakes at roughly 4 Hz, the forearm rotating, shAbd ±10.
- Then he points 45° upward along the line toward the team that gets the free kick, as for the throw-in.
- **Penalty by the assistant:** after the wave, the flag goes horizontally **across the chest** (right arm shFlex about 60, shAbd about −40, elbow about 90), and he walks toward the corner flag.

### 20. Substitution (Αλλαγή)
- **The assistant [Laws]:** both hands hold the flag horizontally above the head, ends in each hand, to tell the referee a substitution is waiting. Both arms shFlex 165–175, shAbd about 15, elbows about 10.
- **The fourth official (video 4:13–4:17):** stands at halfway, facing the pitch.
  - He holds the board overhead with both hands: shFlex 160–170, shAbd about 20, elbows 20–40.
  - The leaving number shows in red and the entering number in green.
  - Held about 5–10 s while the players change.
- **Added-time board:** the same pose at the end of each half, held about 5 s.

## C. Event in our game → signal

| Game event (code) | Referee | Assistant | Whistle |
|---|---|---|---|
| Kick-off (`phase 'kick'` → `'play'`) | none (stand) | none | 1 normal |
| Foul, direct free kick (`foul`, `startRestart('freekick')`) | 2: side point toward the attack, 1.5–2 s | none | 1 short or strong |
| Advantage (`ev('advantage')`) | 1: two-arm forward sweep, about 1.2 s, running | none | none |
| Advantage called back (`startRestart('freekick')` after `G.adv`) | 2 at the original spot | none | 1 short |
| Penalty (`startRestart('penalty')`) | 4: point down at the mark, run toward it | none (or 19, penalty variant) | 1 long |
| Offside (`offsideTaken` → `'ifreekick'`) | 3: arm up, held until the next touch | 14: raise → whistle → far/middle/near point | 1 short, after the flag |
| Time-wasting (`timeWasted` → `'ifreekick'`) | 3: arm up, held | none | 1 short |
| Throw-in (`outOfPlay`, kind `throwin`) | 7: flat side point | 15: 45° along the line | none |
| Corner (kind `corner`) | 6: up-diagonal toward the arc | 16: raise, then 45° down at the arc | none |
| Goal kick (kind `goalkick`) | 5: point at the goal area | 17: raise, then horizontal at the goal area | none |
| Goal (`ev('goal')`) | 10: point to the centre | 18: flag down, runs to halfway | optional short |
| Goal not allowed (throw-in or indirect into the net, offside goal) | 11 | 14 if offside | short |
| Yellow card (`ref.card`, `raise`) | 8: card up about 2.5 s, facing him at about 3 m | none | none |
| Red card / second yellow | 9: card up, then the other arm points off | none | none |
| Substitution (`applySubs`) | beckons the player in (optional) | 20: flag across above the head | none |
| Added time (`#added`) | none | 4th official: 20, the board raised | none |
| Half-time / full time (`whistleHalf` / `whistleFull`) | none, or points to the tunnel | none | 2 / 3 blasts **[conv.]** |

## D. What our game gets wrong or lacks

This is read from `drawOfficial`, `ARMS`, `setUp` and the event code in soccer-gfx/index.html.

1. **The free-kick point ignores the direction.**
   - `ARMS.point = [85,60]` is always the right arm, diagonal forward-right of a body that faces the **ball**, so half the time it points the wrong way.
   - `ref.point` holds a sign (±1), but `drawOfficial` never uses it; only the old `drawPerson` does.
   - Fix: turn the referee side-on (or pick the arm by the sign) and use shAbd 90–100 toward the attack.
   - It also starts only during the set-up pacing (`setUp`), not at the whistle.
2. **No indirect-free-kick arm.** Neither offside nor time-wasting raises the referee's arm, and nothing holds it until the second touch. The `raise` preset (170/10) already exists; only the card uses it today. The arm must stay up through the kick and drop on the next touch or when the ball goes out.
3. **The assistant has a single pose.**
   - `ARMS.flag = [150,20]` is used for every flag: offside, throw-in, corner and goal kick look the same, and the yellow and red colour is the only cue.
   - Missing:
     - the vertical offside raise and the lowered far/middle/near point;
     - the 45° throw-in direction along the line;
     - the corner (down) and goal-kick (horizontal) points;
     - the wave;
     - standing still and squaring to the pitch while flagging. Today `a.flag` counts down while he keeps moving.
4. **No referee signal for restarts after the ball goes out.** The throw-in, corner and goal-kick points are missing. No whistle there is correct.
5. **No penalty point.** `setUp` points only for free kicks, and the penalty whistle is not the longer, stronger blast.
6. **The advantage pose is also used at kick-off.** `ref.arms = 1` at the kick-off whistle is not a kick-off signal; drop it. The advantage pose itself (80/25 both arms) is right, but static. Add the low-to-high sweep and palms up (shRot +), and keep the referee running.
7. **Cards.**
   - The red card lacks the send-off point with the other arm.
   - The referee should stop and face the player (the scene walks him to about 3 m, which is good).
   - The notebook pause is optional flavour.
8. **No goal signals.** After a goal: no referee point to the centre, and no assistant run toward halfway. After a disallowed goal (offside goal, throw-in or indirect into the net): no crossed arms or wipe.
9. **Substitutions and added time have no person.** `#added` is a screen widget, so no fourth official or board is drawn, and the assistant does not do the two-hands overhead flag for a waiting substitution.
10. **Timing.** Every signal should start after the whistle, not with it. Delays:
    - about 0.2–0.4 s for the referee's arm;
    - for offside, the flag goes up first, then the whistle about 0.5 s later, then the referee's raised arm.
    - Hold times are listed per signal above.
    - Clips that pass through the joint limits are fine. Every angle above is within `Body.LO`/`HI` except crossed arms, where shAbd −30 is exactly at the limit.

**Implementation note.** The existing `ARMS` overrides (8 arm DOF over a gait clip) can carry every static pose above. Add these:
- `raise` for the indirect free kick;
- `flat` (abd 90) for the throw-in;
- `corner` (abd 130);
- `penalty` (flex 55);
- `cross` (no goal);
- `board` / `flagX` (both arms up);
- the three flag levels (flex 135, 90, 45);
- `fcorner` (abd 45);
- `fthrow` (abd 135).

Pick left or right per signal; the other arm stays on the clip. Only the advantage sweep, the flag wave and the offside raise-then-lower need a short time curve, of the same kind as the existing `wave`.
