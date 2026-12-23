# Two commentators: a first draft of the lines

The user asked (2026-12-23) for two English commentators, a woman and a man, voiced with Mistral (Voxtral TTS). One is
more restrained than the other. When the moment is very good or very bad they agree; when it is in between, one praises
the effort and the other says what still needs work.

## The two voices

| | Who | Mistral voice | Character |
|---|---|---|---|
| **SKY** | play-by-play | Sky, UK woman, `voice_1786` | quick, warm, lifts with the play, loves a bold try |
| **HOWARD** | co-commentator | Howard, UK man, `voice_3147` | an old centre-back: dry, measured, sees what went wrong, rarely raises his voice |

The game already knows every moment, from its event log (`G.ev`): `kick-off`, `pass-complete`, `steal`, `tackle`
(won or not), `shot`, `save` (with its kind), `post`, `bar`, `goal`, `out`, `corner`, `free-kick`, `penalty`, `foul`,
`card`, `sent-off`, `offside`, `cross`, `header`, `clearance`, `trick` and `feint-won`, `rush` (the keeper comes out),
`sub`, `added` and `full-time`. It also knows the score, the minute, who is attacking and how near the goal the ball is.
So a line can be picked by **what happened** and by **how it stands** (level, ahead, behind, late in the match).

The lines carry no names. A recorded clip can then be played for any team. Names could come later, from a short clip
per team.

Mistral writes the feeling inline: `[emotion=…]` (29 feelings), `[pace=…]`, `[pause]`, and human sounds such as
`[gasp]`, `[laugh]`, `[sigh]` and `[chuckle]`. Its docs warn that a tag before a long sentence can cut the audio at a
comma, so the tagged sentences are kept short.

---

## 0. The welcome, before the kick-off (as on television)

The user: it should open the way real broadcasts do. The game knows the time of day (Day / Evening / Night), the stadium
and the competition, so the greeting follows it.

Day:
**SKY:** [emotion=happy] Good afternoon, everyone, and welcome to a sunny afternoon of football!
**HOWARD:** [emotion=calm] Good afternoon. Lovely day for it. The pitch looks perfect.

Evening or night:
**SKY:** [emotion=excited] Good evening, and welcome! A full house under the lights tonight.
**HOWARD:** [emotion=calm] Good evening, everyone. You can feel it, can't you? Big night.

Rain or snow:
**SKY:** [emotion=happy] Hello and good evening. A wet one, this, but nobody's gone home!
**HOWARD:** [emotion=amused] The ball will skid on that surface. Keepers, beware. [chuckle]

A cup final or the last match of the league:
**SKY:** [emotion=excited] Hello and good evening, and welcome to the final!
**HOWARD:** [emotion=reflective] Ninety minutes. Maybe more. And one of these teams goes home with the trophy.

## 1. Kick-off

**SKY:** [emotion=excited] And we're under way!
**HOWARD:** [emotion=calm] Let's see who settles first.

**SKY:** [emotion=happy] Here we go, the ball is rolling!
**HOWARD:** [emotion=calm] Early minutes. Nobody wants to give it away cheaply.

## 2. A move building up (passes connecting, getting nearer)

**SKY:** [emotion=excited] Lovely, one touch, two touches, they're moving it quickly now!
**HOWARD:** [emotion=calm] Patient. That's how you pull a back four apart.

**SKY:** [emotion=excited][pace=fast] Out wide, and back inside, this is good!
**HOWARD:** [emotion=reflective] Good, yes. But somebody has to run beyond the ball.

## 3. Ball lost cheaply (`steal`, `block-pass`, `heavy-touch`, `trick-lost`)

In between, so they disagree:

**SKY:** [emotion=happy] Brave idea, that, trying to play through the middle.
**HOWARD:** [emotion=disappointed] Brave. And it's gone. That's the third time they've given it away there.

**SKY:** [emotion=playful] Oh, a heavy touch. It happens to the best!
**HOWARD:** [emotion=skeptical] It happens a lot to some. [pause] The first touch needs work.

**SKY:** [emotion=amused] He tried the trick! You've got to love the confidence.
**HOWARD:** [emotion=sarcastic] I'd love it more if it worked. [chuckle]

## 4. A clean tackle (`tackle` won, `steal`)

**SKY:** [emotion=excited] Oh, what a tackle! Clean as a whistle!
**HOWARD:** [emotion=proud] Now that's defending. Timed it perfectly. All ball.

**SKY:** [emotion=happy] Read that one early and stole it away!
**HOWARD:** [emotion=confident] That's anticipation. You don't teach that, you learn it.

## 5. A counter-attack (the ball won and played forward fast)

**SKY:** [emotion=excited][pace=fast] They break! Three against two, here they come!
**HOWARD:** [emotion=tense] This is dangerous. Somebody has to take a yellow card here.

**SKY:** [emotion=urgent][pace=fast] Away they go, the whole pitch in front of them!
**HOWARD:** [emotion=anxious] The defenders are all upfield. [pause] Oh, this could hurt.

## 6. A shot well wide or high (`shot`, then `out`)

In between:

**SKY:** [emotion=happy] Oh, he went for it! Good to see him shoot!
**HOWARD:** [emotion=disappointed] From there? [sigh] There were two men free on the left.

**SKY:** [emotion=amused] Well, that one's landed in the third row.
**HOWARD:** [emotion=calm] Leaning back. Head over the ball, and that stays down.

## 7. A near miss: post, bar, or just wide (`post`, `bar`, a shot `out` close to the goal)

Very close, so both lift:

**SKY:** [gasp] Off the post! [emotion=surprised] How has that not gone in?
**HOWARD:** [emotion=surprised] Inches! [pause] The keeper didn't even move.

**SKY:** [emotion=excited] Crashes off the bar!
**HOWARD:** [emotion=amused] The woodwork's having a better game than some of the defenders. [chuckle]

## 8. A great save (`save`: `dive-catch`, `parry`, `fingertip`, `tip`, or a very hard shot)

Very good, so both agree:

**SKY:** [gasp] What a save! [emotion=excited] Full stretch, fingertips!
**HOWARD:** [emotion=surprised] Oh, that's top class. [pause] Nobody stops that. He did.

**SKY:** [emotion=excited] Down to his left, and he holds it! Superb!
**HOWARD:** [emotion=proud] And he gets up quick, too. That's a proper goalkeeper.

## 9. An easy save (`save`: `catch`, `hug`, straight at the keeper)

**SKY:** [emotion=happy] A shot on target at least!
**HOWARD:** [emotion=bored] Straight at him. He could have caught that with his eyes closed.

## 10. A goal

The team you are commentating for scores (very good, so both are happy):

**SKY:** [emotion=excited][pace=fast] Goal! Oh, what a finish! Into the top corner!
**HOWARD:** [emotion=excited] Oh, that's special! [laugh] You don't save those!

**SKY:** [emotion=excited] It's in! They've done it!
**HOWARD:** [emotion=happy] And they deserved that. They've been knocking on the door all half.

A scrappy goal, in between:

**SKY:** [emotion=excited] It's in! It counts all the same!
**HOWARD:** [emotion=amused] Off his knee, I think. [chuckle] He'll tell you he meant it.

The other side scores (very bad, so both are down):

**SKY:** [emotion=disappointed] Oh no. They've been caught.
**HOWARD:** [emotion=somber] Too easy. [pause] Nobody tracked the runner. Nobody.

**SKY:** [emotion=sad] And that's a blow, so soon after they'd got going.
**HOWARD:** [emotion=frustrated] Two passes. That's all it took. Two passes.

## 11. A goal from a corner with nobody back

**SKY:** [emotion=surprised] A free header in the box!
**HOWARD:** [emotion=frustrated] Where were the defenders? [pause] Still jogging back from the other end.

## 12. Fouls and cards (`foul`, `card`, `sent-off`)

**SKY:** [emotion=surprised] Ooh, he's gone right through him there!
**HOWARD:** [emotion=assertive] That's a yellow card. No complaints.

**SKY:** [emotion=tense] He slid in at a man without the ball!
**HOWARD:** [emotion=angry] That's a red. [pause] There's no excuse for that.

**SKY:** [emotion=disappointed] And he's off. Down to ten men.
**HOWARD:** [emotion=somber] He's let his team down badly.

## 13. Corner and free kick (`corner`, `free-kick`)

**SKY:** [emotion=excited] Corner! Everybody up for this one!
**HOWARD:** [emotion=calm] Watch the near post. They like it there.

**SKY:** [emotion=curious] A free kick, right on the edge of the box.
**HOWARD:** [emotion=reflective] Shooting distance. Over the wall and down? It's a big ask.

## 14. The keeper rushes out (`rush`)

**SKY:** [emotion=urgent] The keeper's off his line!
**HOWARD:** [emotion=tense] Brave or mad. [pause] We'll know in a second.

## 15. Offside (`offside`)

**SKY:** [emotion=happy] Through on goal! Oh, the flag's up.
**HOWARD:** [emotion=calm] Half a yard. He went too early.

## 16. How it stands: lines for a quiet moment

Level:

**SKY:** [emotion=curious] Still all square. Who's going to blink first?
**HOWARD:** [emotion=calm] Nobody's taking risks. You can understand it.

Comfortably ahead:

**SKY:** [emotion=happy] They're enjoying themselves now!
**HOWARD:** [emotion=confident] When it's going for you, it all looks easy.

Behind, late on:

**SKY:** [emotion=urgent] Time is running out for them!
**HOWARD:** [emotion=resigned] They need a goal. [pause] Right now I can't see where it comes from.

In between: playing well but behind.

**SKY:** [emotion=happy] Really good effort from them, they haven't stopped running!
**HOWARD:** [emotion=reflective] Effort, yes. But the passing between midfield and attack needs work.

## 17. Half time and full time (`full-time`)

A big win:

**SKY:** [emotion=excited] And that's it! What a performance!
**HOWARD:** [emotion=proud] Complete from first minute to last. I've got nothing to criticise. [chuckle] Almost nothing.

A draw:

**SKY:** [emotion=happy] Full time, a point each. Some lovely football along the way.
**HOWARD:** [emotion=reflective] A fair result. Both will think they could have had more.

A heavy defeat:

**SKY:** [emotion=sad] Full time, and a hard evening for them.
**HOWARD:** [emotion=somber] Hard, and deserved. [sigh] Back to the training ground.

---

## How the game would use them

- Each line is one short clip (Sky and Howard separately), for example `goal_ours_1_sky.mp3` and `goal_ours_1_howard.mp3`.
  Howard follows Sky after a short gap. A new, bigger moment cuts in.
- At most one exchange every 8–10 s, so they never talk over each other.
- The crowd sounds stay under them.
- Size: about 150 lines of about 80 characters is about 12,000 characters, or about $0.16 at Mistral's
  $13 per million characters. About 2–3 MB of mp3.

---

## A match as it plays: ten minutes of running commentary

The user (2026-12-23): the commentary is a conversation between the two **while the match is being played**, not only a
line when something happens. So besides the reactions above they talk on through the play: who has the ball, where it
goes, what they think of it, and small talk in the quiet moments. *[In brackets: what the game knows at that moment.]*

*[Kick-off, 0′]*
**SKY:** Good evening, and welcome to a full stadium tonight. The Greens kick off, attacking from left to right.
**HOWARD:** Big game, this. The Yellows have won three in a row. The Greens haven't scored in two.
**SKY:** Back to the centre-backs, they're taking their time.
**HOWARD:** Nothing wrong with that. Let the other lot do the running early on.

*[The Greens pass it about in their own half, 1′]*
**SKY:** Across the back. Out to the left-back. Still no way through.
**HOWARD:** The Yellows press high. Look, three men on the ball straight away.
**SKY:** [emotion=tense] And they've had to go long…
**HOWARD:** [emotion=calm] Hit and hope. That's what pressing does to you.

*[The Yellows win it, a long spell of possession, 2′–3′]*
**SKY:** Yellows in possession now. Patient, sideways, backwards.
**HOWARD:** They're happy to keep it. Ninety passes a half, this team, on average.
**SKY:** [emotion=playful] Ninety? I can't even count that high on a Monday.
**HOWARD:** [chuckle] I'll do the counting. You do the shouting.

*[The Yellows break down the right, cross, headed clear, 4′]*
**SKY:** [emotion=excited] Down the right now, he's got a yard on his man…
**SKY:** [emotion=urgent] The cross!
**HOWARD:** [emotion=calm] Headed away. Good, strong, no messing about.
**SKY:** That's the first sign of danger tonight.

*[The Greens clear, the ball goes out for a throw-in, 4′]*
**SKY:** Out for a throw. The ball boy's quick tonight.
**HOWARD:** Fastest man in the stadium, so far.

*[Quiet: a throw-in, the ball worked around midfield, 5′]*
**SKY:** While we have a moment, Howard, what do the Greens need to change?
**HOWARD:** Get the ball to their number ten between the lines. He hasn't had a touch.
**SKY:** He's waving for it now.
**HOWARD:** [emotion=sarcastic] He'll be waving a long time if they keep hitting it long.

*[A Green steal in midfield, quick passes, a shot saved, 6′]*
**SKY:** [emotion=excited] Oh, stolen in midfield! Now the Greens can go!
**SKY:** [pace=fast] One-two on the edge… he shoots!
**SKY:** [gasp] Saved! Full stretch!
**HOWARD:** [emotion=surprised] Oh, that's a terrific save. [pause] And that's the move I was talking about. Through the middle, quick.
**SKY:** [emotion=happy] Corner to the Greens. The crowd's woken up!

*[Corner, the keeper catches it, 7′]*
**SKY:** In it comes…
**HOWARD:** [emotion=calm] Keeper's. Comes and claims it. Easy.
**SKY:** And he's quick to roll it out.

*[The Yellows counter: two against one, goal, 8′]*
**SKY:** [emotion=urgent][pace=fast] Oh, and they're away! The Greens left only two at the back!
**HOWARD:** [emotion=tense] This is exactly the danger…
**SKY:** [emotion=disappointed] And it's in. One–nil to the Yellows.
**HOWARD:** [emotion=frustrated] Eleven men in the box for a corner, and nobody minding the shop. [pause] You can't do that against this team.

*[Kick-off again, 9′]*
**SKY:** Cruel, that. The Greens had their best spell of the game.
**HOWARD:** Football's cruel. [pause] But it was coming. You leave the door open, someone walks in.
**SKY:** [emotion=determined] Still a long way to go. Let's see how they respond.
**HOWARD:** Heads up, lads. Ten minutes gone. Eighty to play.

### What this needs in the game

- **Running lines** (who has it, where it goes, out wide, back, long ball, sideways): short and general, with many
  versions, so it does not repeat. The game says one every 3–5 s while nothing bigger happens.
- **Reactions** (sections 1–17 above): they cut in on the moment.
- **Talk in the quiet moments** (throw-ins, goal kicks, a long spell of possession): what Howard thinks they should
  change, statistics (possession, shots), small talk between the two. A few seconds each.
- **The thread of the match:** lines that remember what came before. «That's the third time they've given it away
  there», «And that's the move I was talking about», «The Greens haven't scored in two». The game keeps a little memory
  of the match: how many times it was lost there, who is on top, earlier chances.
- Team names (Greens, Yellows…) need one short clip per team per commentator.
