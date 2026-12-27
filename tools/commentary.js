/* The two commentators' voices (the user, 2026-12-24). Run from the repo:
     node tools/commentary.js --dry   how many clips are missing and what they cost, nothing is sent
     node tools/commentary.js         makes only the missing clips and writes voice/index.js again
   To better the commentary: change, add or take out a line below and run it again. Only that line is made anew.
   s = Sky (play by play), h = Howard (he answers), any h must fit any s of its moment. talk = fixed conversations.
   The Greek lines are in tools/commentary-el.js (Δανάη, Φάνης), with the same moments. Mistral has no Greek voice: two American ones read them.
   The key is read from MISTRAL_API_KEY or ~/.config/mistral/api_key, never from the repo. */
const fs=require('fs'),os=require('os'),path=require('path'),crypto=require('crypto'),{execFileSync}=require('child_process');
const VOICE={s:'voice_1786',h:'voice_3147',els:'voice_447',elh:'voice_3147'},MODEL='voxtral-mini-tts-3-0',DIR=path.join(__dirname,'..','voice'),DRY=process.argv.includes('--dry');
const BYE={s:['The players shake hands, and that is that.','Thank you for watching, and see you at the next one!'],h:['Until the next one.','Good match, that. Now, where did I leave my coat?']};
const L={
 // ---- before and around the match
 helloDay:{s:['[emotion=happy] Good afternoon, and welcome to a lovely day of football!','[emotion=happy] Good afternoon, everyone. The sun is out, and so are the teams!','[emotion=happy] Hello, everyone! What a day to be at the football!'],
  h:['[emotion=calm] Good afternoon. The pitch looks perfect.','[emotion=calm] Good afternoon, everyone. No excuses today.','[emotion=amused] Good afternoon. I brought my sandwiches.']},
 helloNight:{s:['[emotion=excited] Good evening, and welcome! A full house under the lights.','[emotion=happy] Good evening, everyone. What a night for football!'],
  h:['[emotion=calm] Good evening. You can feel it, can\'t you? Big night.','[emotion=calm] Good evening, everyone. I have been looking forward to this one.','[emotion=amused] Good evening. I brought two coats, just in case.']},
 helloWet:{s:['[emotion=happy] Hello, and welcome! Not the best weather, but nobody has gone home.'],
  h:['[emotion=amused] The ball will skid on that surface. Keepers, beware.','[emotion=calm] The pitch is heavy. Keep it simple, that is my advice.']},
 // who they are: after the welcome, or as soon as somebody skips the ground
 intro:[['[emotion=happy] I\'m Sky, and this is Howard.','[emotion=amused] She\'s the sky. I\'m the clouds.'],['[emotion=happy] With you for this one, Sky and Howard.','[emotion=amused] I\'m Howard. The one who complains.'],['[emotion=happy] I\'m Sky. Howard, say hello.','[emotion=amused] Hello. There, my work is done.']],
 kick:{s:['[emotion=excited] And we\'re under way!','[emotion=happy] Here we go, the ball is rolling!','[emotion=excited] There\'s the whistle, and off we go!'],
  h:['Let\'s see who settles first.','Early minutes. Nobody wants to give it away cheaply.','First touch, first tackle. That sets the tone.','[emotion=happy] I love this moment. Anything can happen.']},
 kickBig:{s:['[emotion=excited] The whistle goes! The big match is on!','[emotion=excited] And the show begins!'],h:['[emotion=calm] All the talking stops now.','[emotion=happy] This is the one everybody wanted to see.']},
 // over the opening scene, while the teams walk out (after the welcome)
 walkout:{s:['Here come the teams, out of the tunnel.','The players are walking out. Listen to that welcome!','The teams line up. Not long to go now.'],
  h:['Look at their faces. You can tell who slept well.','I like a team that walks out with its head up.','Both coaches have picked their men. Now it\'s up to the players.']},
 // half-time, while they leave and while they come back
 leave:{s:['The players head for the dressing rooms.','Off they go, for a drink and a word with the coach.'],h:['Fifteen minutes to fix it, or to keep it going.','The next words belong to the coaches.']},
 back2:{s:['Here they come again for the second half.','The players are back out. Will the coach change his plan, or stay with it and wait?'],
  h:['If it isn\'t working, change it. Too many coaches wait too long.','I\'d leave it as it is. Give it time.','Watch the first five minutes. They\'ll tell you what he said.']},
 // the wild celebrations after a goal (said after the goal lines)
 celeb:{s:['[emotion=happy] Look at them go! They\'re all over him!','[emotion=excited] What a celebration! The whole team is there!','[emotion=playful] He\'s off! Nobody can catch him now!'],
  h:['[emotion=amused] He runs faster now than he did all match.','[emotion=amused] In my day we shook hands.','[emotion=happy] Let them enjoy it. That\'s what it\'s for.']},
 cupWon:{s:['[emotion=excited] The cup is theirs! Up it goes, and just listen to that noise!','[emotion=excited] They\'ve done it! Cup winners!'],
  h:['[emotion=reflective] One bad day and you\'re out. They never had one.','[emotion=happy] That cup will be heavy in the morning. It always is.']},
 leagueWon:{s:['[emotion=excited] Champions! The best team over the whole season!','[emotion=excited] The league trophy! Weeks and weeks of work, for this!'],
  h:['[emotion=proud] A cup can be luck. A league never is.','[emotion=reflective] Rain, mud, sore legs. And then a day like this.']},
 trophy:{s:['[emotion=excited] And there it is! They lift the trophy!','[emotion=excited] The champions! What a moment!'],h:['[emotion=reflective] You remember a day like this all your life.','[emotion=happy] Enjoy it, lads. You\'ve earned it.']},
 // the goodbye fits the hour (the user, 2026-12-25: a match opened with «good afternoon» and closed with «goodnight»)
 leaveDay:{s:[...BYE.s,'That\'s all from us. Enjoy the rest of your day!'],h:[...BYE.h,'[emotion=happy] Now, who is buying the ice cream?']},
 leaveNight:{s:[...BYE.s,'From both of us up here, thank you and goodnight.'],h:[...BYE.h,'[emotion=amused] Home, slippers, and a cup of tea.']},
 half2:{s:['Second half! Let\'s see if the coach has changed anything.','[emotion=happy] Second half, and we\'re off again!','[emotion=excited] Back under way. Forty-five more minutes!'],
  h:['I\'d love to know what was said in those dressing rooms.','Now we find out who has the legs.']},
 extra:{s:['[emotion=excited] Extra time! We can\'t separate them!'],h:['Tired legs now. This is where mistakes come from.']},
 restart:{s:['Back to the centre circle we go.','And they start again.'],h:['The next five minutes matter. Heads up.','Don\'t switch off now. That\'s when you get caught.','Right. Start again from zero.']},
 halftime:{s:['That\'s half-time. Time to catch our breath!','And there\'s the whistle for half-time.'],
  h:['Plenty for both coaches to talk about.','A cup of tea, and a few hard words, I\'d say.']},
 added:{s:['[emotion=tense] Into added time now.','The board goes up. A little bit longer to play.'],h:['Long enough for one more chance.','Keep your heads. It isn\'t over.']},
 win:{s:['[emotion=excited] It\'s all over, and they\'ve won it!','[emotion=excited] Full time! What a result for them!'],
  h:['[emotion=calm] The other side fought for it too. They deserve a hand.','[emotion=proud] They earned that. Every bit of it.','[emotion=happy] Good win. I might even smile.']},
 bigwin:{s:['[emotion=excited] And that\'s it! What a performance!'],h:['[emotion=calm] The other side should forget this one quickly. Everybody has a bad day.','[emotion=proud] I\'ve got nothing to criticise. Almost nothing.','[emotion=happy] That was a lesson in football.']},
 drawn:{s:['Full time, and nothing between them.','[emotion=happy] It ends level. Some lovely football along the way.'],
  h:['A fair result. Both will think they could have had more.','Neither side deserved to lose that.']},
 loss:{s:['[emotion=sad] Full time, and it wasn\'t to be.','[emotion=disappointed] It\'s all over. A hard one to take.'],
  h:['And well done to the other side. They earned it.','[emotion=somber] Back to the training ground.','[emotion=calm] They\'ll learn from it. You have to.']},
 // ---- goals
 goal:{s:['[emotion=excited] It\'s a goal! Oh, what a finish!','[emotion=excited] It\'s in! They\'ve done it!','[emotion=excited] Goal! Goal! Look at them celebrate!','[emotion=excited] He scores! Brilliant!','[emotion=excited] In the back of the net!','[emotion=excited] Yes! What a goal that is!','[emotion=excited] And the whole stadium is on its feet!','[emotion=excited] Goal! You\'ll want to see that again!'],
  h:['[emotion=frustrated] But look at the defending. Everybody watched the ball, and nobody watched him.','Give a player that much room, and he\'ll punish you.','[emotion=calm] Heads up, the other side. It\'s only a goal.','[emotion=excited] Oh, that\'s special!','[emotion=happy] You don\'t save those.','[emotion=happy] They deserved that. It was coming.','[emotion=proud] Calm head, clean strike. That\'s how you do it.','[emotion=excited] The keeper had no chance. None.','[emotion=happy] That started with one good pass. Remember that.','[emotion=excited] I\'m dancing up here!']},
 goalTheirs:{s:['[emotion=disappointed] Oh no. They\'ve been caught.','[emotion=sad] It\'s in. And that\'s a blow.','[emotion=disappointed] They score. Silence from the bench.','[emotion=surprised] Oh, and it\'s in the net!','[emotion=disappointed] And the other side celebrate.','[emotion=disappointed] That one hurts. It\'s in.'],
  h:['You have to be fair. That was well played.','[emotion=somber] Too easy. Nobody tracked the runner. Nobody.','[emotion=frustrated] You can\'t give them that much space.','[emotion=resigned] I could see that coming.','[emotion=calm] Chins up. There\'s time to put it right.','[emotion=calm] Forget it, and think about the next one.','[emotion=calm] Deep breath, and go again.']},
 goalLevel:{s:['[emotion=excited] They\'re level! We have a match on our hands!','[emotion=excited] It\'s the equaliser! All square!'],h:['The other side had it in their hands, and they let it slip.','[emotion=happy] Right. Now it starts again.','[emotion=calm] And now, who wants it more?']},
 // ---- shots
 shoot:{s:['[emotion=excited] He shoots!','[emotion=urgent] He goes for it!','[emotion=excited] He hits it!','[emotion=excited] He tries his luck!','[emotion=excited] He doesn\'t wait. He shoots!'],h:[]},
 // the shot came while they were talking: told as soon as the sentence is over
 shotWas:[['What a shot that was, just now!','[emotion=amused] I had only just picked up my tea.'],['I never got to say it, but did you see that shot?','[emotion=amused] I saw it. You were talking.'],['He certainly went for it there, a moment ago.','He did. I felt the wind of it up here.'],['In all that chat, somebody had a shot.','[emotion=amused] Rude of him. We were in the middle of something.'],['Before I forget, there was a shot a moment ago.','You\'d forget your own umbrella.']],
 wide:{s:['[emotion=playful] He had dreamt that one a little differently.','In his head, that looked a lot better.','[emotion=happy] He went for it! Good to see him try.','[emotion=amused] Well, that one\'s landed in the third row.','Wide of the target.','Off target. Goal kick.','Not this time.'],
  h:['Credit to the defence. They didn\'t leave him much to aim at.','They still let him shoot, though. The defence should look at that.','[emotion=calm] Leaning back. Get your head over the ball.','[emotion=disappointed] There was a better pass on.','He rushed it. He had more time than he thought.','[emotion=amused] The ball boy will need his running shoes.','[emotion=calm] Right idea, wrong direction.']},
 wild:{s:['[emotion=amused] Oh dear. I think he was aiming at a pigeon.','[emotion=amused] That one is still going up!','[emotion=playful] Somebody in the car park has a new ball.','[emotion=amused] Well, he hit it. That\'s about all I can say.'],
  h:['[emotion=sarcastic] The bird is fine, by the way.','[emotion=disappointed] I\'ve seen better shots from the referee.','[emotion=amused] He\'ll blame his boots.','[emotion=calm] We don\'t need to see that one again.']},
 near:{s:['[emotion=surprised] Oh, just wide! So close!','[emotion=surprised] Inches away!','[emotion=excited] Oh! That was nearly in!','[emotion=surprised] It shaves the post!','[emotion=surprised] Oh, a coat of paint in it!'],
  h:['They have to close that space down. You can\'t give the other side chances like that.','[emotion=frustrated] Where were the defenders? He had all day to pick his spot.','[emotion=surprised] The keeper was beaten there.','The right idea. A foot the other way, and that\'s a goal.','[emotion=calm] He\'ll be thinking about that one tonight.','[emotion=calm] So close. Keep trying, lad.','[emotion=amused] I spilled my tea on that one.','The defenders have gone very quiet.']},
 wood:{s:['[emotion=surprised] Off the woodwork! How has that not gone in?','[emotion=excited] Oh, it hits the frame of the goal!','[emotion=surprised] The post! Saved by the post!','[emotion=surprised] It clips the post! So close!'],
  h:['A warning for the defence, that. I hope they heard it.','Somebody has to step out to him. They just stood and watched.','[emotion=surprised] Inches. Just inches.','[emotion=amused] The woodwork is having a better game than some of the defenders.','[emotion=calm] You make your own luck. Not that time.','The other side of that post, and we\'re all on our feet.']},
 save:{s:['[emotion=excited] What a save!','[emotion=surprised] Oh, he\'s kept it out! Brilliant!','[emotion=excited] Saved! Full stretch!','[emotion=excited] The keeper says no!','[emotion=excited] The goalkeeper again! Wonderful!'],
  h:['[emotion=frustrated] Yes, but how long can he save them on his own? He needs some help back there.','The striker did everything right. Sometimes the keeper is just better.','[emotion=surprised] That\'s top class.','[emotion=proud] That\'s a proper goalkeeper.','[emotion=calm] He saw it early. That\'s the secret.','[emotion=surprised] I\'d already written that one down as a goal.','[emotion=amused] His mother will be very proud.']},
 easy:{s:['The keeper has it.','Safe in the keeper\'s hands.','On target, at least.','Straight at the keeper.','No trouble for the goalkeeper.','Gathered by the keeper.','Comfortable, that one, for the keeper.','The keeper was waiting for it.'],
  h:['The defence is keeping them far out, so they shoot from anywhere.','[emotion=bored] He could have caught that with his eyes closed.','Needs more than that from there.','Good hands. No drama.','Pick a corner. Any corner.','He was standing in the right place. That makes it look simple.','[emotion=amused] He had time to comb his hair.','That\'s a back-pass with ideas above its station.']},
 // ---- the ball in play
 pass:{s:['They\'re keeping it nicely.','Patient football, this.','Across the back they go.','Side to side, looking for the gap.','Another pass. And another.','They look comfortable on the ball.','Still they keep it.','Simple, and simple is good.','No rush at all. They wait for the right moment.','They move it from one side to the other.','Good movement all over the pitch.','Good passing game, this.','Slow and steady. They\'re in no hurry.','A quiet spell. Pass, and pass again.','Back, across, and start again.','[emotion=happy] I like this. Everybody gets a touch.','The ball goes for a walk along the defence.','Short passes, one after another.','No way through, so back they come.'],
  h:['Somebody on the other side should go and press. They\'re just watching.','The defence is standing well, though. There\'s no way through.','The other side is doing all the running. They\'ll feel that later.','Patient. That\'s how you pull a back four apart.','Good, yes. But somebody has to run beyond the ball.','No hurry. The ball never gets tired.','Move it quicker, and it opens up.','Nothing wrong with that.','Always look before you pass. That\'s half the job.','Three simple passes are worth more than one clever one.','Slow and steady. The tortoise beat the hare, remember.','Good football isn\'t always loud.','It\'s like chess. You wait for your move.','[emotion=amused] I\'ve got time for a sip of tea.','[emotion=amused] Like me in the supermarket, looking for the jam.']},
 mid:{s:['Into midfield now.','Looking up for a pass.','Picking his moment.','They bring it forward.','Space to run into here.','Can they find a way through?','He looks left, he looks right.','A real battle in the middle of the park.','They build it slowly, step by step.','Nothing much happening yet, but it\'s nicely played.'],
  h:['Somebody has to close him down. They\'ve rolled out the carpet for him.','The other side is sitting back and waiting. That\'s a plan too.','Midfield is where this will be won.','Get turned, and play it forward.','One touch fewer, and he\'s through.','He\'s got options, both sides.','The best midfielders know the next pass before the first one arrives.','Give him a choice. Two, if you can.','He needs options. What can he do on his own?','Quiet, isn\'t it? That\'s when you have to watch.']},
 danger:{s:['[emotion=excited] They\'re getting closer!','[emotion=tense] Now then, this looks promising!','[emotion=excited] In a good position here!','[emotion=urgent] Is there a shot in this?','[emotion=tense] Edge of the box now!','[emotion=excited] The defenders are running back!','[emotion=tense] The goalkeeper is shouting at everybody!'],
  h:['The defence has to get tighter. There are gaps everywhere.','[emotion=urgent] Somebody go out to him! Don\'t let him look up!','[emotion=tense] Somebody close him down.','[emotion=tense] Don\'t dive in. Stay on your feet.','Now is the moment. Be brave.','[emotion=tense] Watch the runner on the far side.']},
 wing:{s:['[emotion=excited] Out wide, and there\'s room!','[emotion=excited] Down the wing he goes!','He stays close to the line.','[emotion=excited] He\'s flying along the touchline!','The full back runs across to meet him.'],h:['Why is he so free out there? Somebody has to shut that side.','Get it into the box early.','Look up. Who\'s arriving?','The full back needs help there.','Go past him, or pass. Just decide.']},
 cross:{s:['[emotion=urgent] In comes the cross!','[emotion=excited] Into the box!','[emotion=urgent] The ball\'s in!'],h:[]},
 counter:{s:['[emotion=urgent] They break! Here they come!','[emotion=excited] A counter-attack, and it\'s quick!','[emotion=urgent] Away they go, with space in front of them!'],
  h:['They all went up together, and nobody stayed at home.','[emotion=tense] This is dangerous.','[emotion=anxious] The defenders are all upfield. This could hurt.','[emotion=tense] Pace. You can\'t teach that.']},
 steal:{s:['[emotion=happy] Read that one early, and stole it away!','They win it back.','[emotion=happy] Nicely taken off him.','Possession changes hands.','Cut out.','[emotion=happy] Clever. He saw that pass before it was made.','And now it\'s the other team\'s turn.'],
  h:['He held on to it too long. The pass was there earlier.','Nobody warned him. You have to talk to each other out there.','That\'s anticipation. You don\'t teach that, you learn it.','He gave it away. You have to look first.','[emotion=proud] Good defending. Quiet, and good.','That pass was never on.','He read that like a morning newspaper.']},
 again:{s:['[emotion=disappointed] And they\'ve lost it again.','Given away once more.'],h:['[emotion=happy] The other side is pressing really well, though. They give them no time to think.','[emotion=frustrated] That\'s too many times now. Keep the ball!','[emotion=disappointed] You can\'t win if you never have it.']},
 tackle:{s:['[emotion=excited] Oh, what a tackle!','[emotion=excited] Great challenge! Clean as a whistle!','[emotion=happy] Slides in, and wins it!','[emotion=excited] He slides, and he takes the ball!','[emotion=surprised] Look at that challenge! Only the ball!'],
  h:['He kept it one touch too long. He had a man free.','[emotion=proud] Now that\'s defending. All ball.','[emotion=proud] Lovely. I felt that one in my own knees.','[emotion=calm] Timing. It\'s all timing.','Be late with that, and it\'s a foul. He wasn\'t late.','[emotion=amused] Textbook. Somebody should put a frame round it.']},
 heavy:{s:['Oh, a heavy touch.','[emotion=playful] It got away from him there.'],h:['The first touch needs work.','[emotion=skeptical] The pitch, he\'ll say. It\'s always the pitch.']},
 trick:{s:['[emotion=excited] Oh, that\'s lovely skill!','[emotion=playful] He\'s sold him completely!','[emotion=happy] Now you see it, now you don\'t!','[emotion=excited] A little shimmy, and he\'s away!'],h:['You can\'t dive in like that. Stand up, and make him wait.','[emotion=amused] The defender is still looking for him.','[emotion=calm] When it works, it works.','[emotion=amused] He\'s sent him to the wrong platform.','Lovely. Now pass it to somebody.']},
 trickLost:{s:['[emotion=amused] He tried the trick. You\'ve got to love the confidence.'],h:['[emotion=happy] Good defending. He watched the ball, not the feet.','[emotion=sarcastic] I\'d love it more if it worked.']},
 clear:{s:['Cleared away.','[emotion=happy] Away it goes. No messing about.','Out of danger, for now.','And the defence can breathe again.'],h:['But they\'ve given it straight back to the other side.','Good. Strong. Simple.','If in doubt, kick it out. My old coach\'s only rule.','It\'ll come straight back, mind you.','Not pretty. But nobody will remember that tomorrow.']},
 rush:{s:['[emotion=urgent] The keeper\'s off his line!','[emotion=urgent] Here comes the goalkeeper!','[emotion=tense] Out comes the keeper, quickly!','[emotion=tense] The keeper has to come for this!','[emotion=excited] He\'s charging out of his goal!'],h:['[emotion=tense] Brave or mad. We\'ll know in a second.','[emotion=calm] He had to. There was nobody else.','[emotion=anxious] My heart can\'t take this.','[emotion=amused] Like a man chasing his hat along the pier.','No half measures. All the way, or not at all.']},
 // ---- stoppages
 foul:{s:['The referee stops play. A foul.','[emotion=surprised] Ooh, he\'s caught him there.','That\'s a free kick.','The referee has a word with him.','Free kick. No arguments.','The whistle goes. A foul.','He\'s brought him down.'],h:['He was already past him. The defender had no other way to stop him.','The referee was right on top of it.','Clumsy. No need for it there.','Late. Just late.','Soft, if you ask me. But nobody does.','One second too late. That\'s all it takes.','[emotion=amused] Like the first day of the sales, that.','The referee had a good view. Better than mine.']},
 foulHard:{s:['[emotion=surprised] Ooh! That\'s a bad one!','[emotion=surprised] Oh, he\'s gone right through him!'],h:['[emotion=assertive] The referee has to do something about that.','[emotion=calm] He knows what he did. Look at his face.']},
 yellow:{s:['[emotion=tense] The referee calls him over. And it\'s a yellow.','[emotion=surprised] And that\'s a yellow card.','The referee reaches for his pocket. Yellow.'],h:['[emotion=assertive] No complaints. That\'s a booking.','[emotion=calm] He has to be careful now.']},
 red:{s:['[emotion=surprised] The hand goes to the back pocket. It\'s red!','[emotion=surprised] It\'s a red card! He\'s off!','[emotion=disappointed] And off he goes. Down to ten men.'],h:['[emotion=somber] He\'s let his team down badly.','[emotion=angry] There\'s no excuse for that.']},
 // one man fewer (after a red card, and again later in a quiet moment)
 tenMen:{s:['So they carry on with one man fewer.','They\'re a man short now, and that means a lot of running.','Eleven against ten, from here to the end.'],
  h:['Two lines of four, and work twice as hard. That\'s all you can do.','The gaps will come. Just wait until the legs get heavy.','I\'ve seen ten men win. Not often, but I\'ve seen it.']},
 advantage:{s:['That was a foul, but the referee waves play on!','Advantage! He lets them carry on.','There\'s a foul there, and the referee lets it go.'],
  h:['Good refereeing, that. Let the game flow.','Quite right. A free kick would only have slowed them down.']},
 advantageBack:{s:['They got nothing from it, so it\'s a free kick.','No advantage after all. He brings it back for the free kick.'],h:['Fair enough. He gave it a chance.']},
 penalty:{s:['[emotion=excited] Penalty! The referee points to the spot!'],h:['You have to be careful inside the box. They tell you that when you\'re six.','[emotion=tense] Pick your corner, and don\'t change your mind.','[emotion=anxious] I couldn\'t watch these. I still can\'t.']},
 penIn:{s:['[emotion=excited] He scores from the spot!','[emotion=happy] Sent the keeper the wrong way!','[emotion=excited] In it goes!'],h:['Ice in his veins.','No nerves at all.']},
 penMiss:{s:['[emotion=surprised] He\'s missed it!','[emotion=surprised] No! It stays out!'],h:['[emotion=happy] Credit to the goalkeeper, though. He made that goal look small.','[emotion=somber] It\'s a long walk back from there.','[emotion=calm] It takes courage just to step up.']},
 freekick:{s:['A free kick, in a good position.','[emotion=curious] He stands over the ball.'],h:['You don\'t give away a foul there. The wall has to stand still now.','Over the wall and down? It\'s a big ask.','Shooting distance, that.']},
 corner:{s:['[emotion=happy] Corner! Everybody up for this one!','It\'s a corner.','[emotion=excited] They win the corner.','The tall players walk up for this one.','Another ball to swing in, from the corner.'],h:['If the defence clears this well, they can break. Careful.','Watch the near post.','Mark your man. Not the ball, the man.','And who\'s staying back? That\'s the question.','Somebody always forgets his man. Let\'s see who.','[emotion=amused] It\'s like the last train home in there.']},
 offside:{s:['Offside! The flag is up.','Offside! He went too early.','The flag goes up. Offside.','He\'s strayed offside.'],h:['[emotion=happy] Well done, the defence. They stepped up together, all in one line.','Half a yard. That\'s all it is.','Look along the line. It\'s free.','He\'ll want that yard back.','[emotion=amused] A nice run, though. Good for the heart.']},
 out:{s:['Out of play.','It\'s gone out for a throw.','Goal kick to come.'],h:['[emotion=amused] The ball boy is quick. Fastest one out there.','A chance to get your shape back.','Take your time. Nobody\'s chasing you.','A good moment to look around and think.']},
 sub:{s:['A change on the way.','Fresh legs coming on.'],h:['Good idea. He was running on empty.','Let\'s see what he can bring.']},
 // ---- the coaches on the touchline (the user, 2026-12-24)
 coachAngry:{s:['[emotion=surprised] Oh, the coach is furious! Look at him!','[emotion=amused] The coach is not happy. Not happy at all.','[emotion=surprised] He\'s out of his seat again, arms everywhere!'],
  h:['[emotion=amused] I\'ve had coaches like that. My ears still ring.','[emotion=calm] He has a point. This isn\'t their best day.','[emotion=amused] Somebody get that man a glass of water.']},
 coachPoint:{s:['The coach is up, pointing and shouting.','Instructions from the touchline.','He\'s waving them forward from the bench.'],
  h:['He wants them higher up the pitch.','They can\'t hear him. They never can.','[emotion=calm] He\'s been saying the same thing all match.']},
 coachHappy:{s:['[emotion=excited] And look at the coach! He\'s jumping up and down!','[emotion=happy] The coach loves that one!'],
  h:['[emotion=amused] Careful with your back at that age.','[emotion=happy] He\'ll say he planned it that way.']},
 // ---- how it stands
 level:{s:['Still all square. Who\'s going to blink first?','Nothing between these two so far.','The score is still the same, and so is the noise!'],h:['Nobody\'s taking risks. You can understand it.','One moment decides this. Just one.','The next mistake could be the expensive one.']},
 up:{s:['[emotion=happy] They\'re enjoying themselves now!','In front, and in control.','The scoreboard looks good for them.'],h:['The other side has to take some risks now. There\'s nothing to lose.','When it\'s going for you, it all looks easy.','One goal is never enough. Go and get another.','Now the difficult part. Stay serious.']},
 down:{s:['Really good effort from them. They haven\'t stopped running!','Behind, but not beaten.','There is still time to turn this around.'],h:['The other side is in no hurry at all. The clock is on their side.','Effort, yes. The final pass needs work.','They need to get higher up the pitch.','Heads up. One goal changes everything.']},
 lateDown:{s:['[emotion=urgent] Time is running out for them!'],h:['[emotion=resigned] They need a goal, and they need it now.','Send the big lads forward. What have you got to lose?']},
 lateUp:{s:['[emotion=tense] Can they hold on?'],h:['Keep it in the corner. Ugly, but it works.','Concentrate. Just a few more minutes.']},
 lateLevel:{s:['[emotion=tense] Next goal wins this, you feel.'],h:['Somebody\'s going to be a hero. Or not.']},
 // ---- the weather, in a quiet moment (the user, 2026-12-25)
 rain:{s:['Still raining. And nobody is leaving.','The ball runs quicker on the wet grass.','[emotion=amused] Umbrellas everywhere. From up here they look like mushrooms.'],
  h:['[emotion=amused] I\'ve got a roof, thank goodness.','In rain like this, shoot low. Keepers hate it.','[emotion=calm] Good for the grass. Bad for the socks.','[emotion=amused] Somebody\'s mother has a lot of washing tomorrow.']},
 snow:{s:['It\'s snowing! The pitch is turning white.','[emotion=happy] What a picture, with all this snow!','It\'s cold out there. You can see their breath.'],
  h:['[emotion=amused] They\'ll build a snowman at half-time.','[emotion=amused] I can\'t feel my fingers. Neither can they, I suppose.','Nothing fancy in the snow. Pass, and keep moving to stay warm.','[emotion=amused] A hot chocolate, please. For me, not for the referee.']},
 sun:{s:['Plenty of sunshine today. Not a cloud in the sky.','[emotion=happy] What sunshine! A day for a walk, and for football.','That sun is strong. They\'ll need plenty of water.','Not a coat in sight today. Glorious.'],
  h:['[emotion=amused] I forgot my hat. I\'ll look like a tomato.','With the sun in your eyes, a high ball is hard to judge.','On a day like this, let the ball do the running.','[emotion=amused] Did they put sun cream on, I wonder?','[emotion=amused] My neighbour will be cutting his grass. He always is.']},
 // ---- somebody is hurt (the user, 2026-12-26): caring, no joke about him
 hurtLight:[['He\'s down, and he\'s holding his leg.','[emotion=calm] Give him a minute. No rush.'],['He\'s taken a knock there.','I hope it\'s only a bruise.']],
 hurtBad:[['[emotion=tense] He\'s down, and this doesn\'t look good.','[emotion=calm] Forget the football for a moment.'],['[emotion=tense] They\'re all waving to the bench. He needs help.','[emotion=calm] Both teams are standing round him. That\'s how it should be.']],
 spray:[['The doctor is on, with the ice spray.','That takes the sting away. I remember it well.'],['A bit of cold spray on that leg.','Magic spray, we used to call it.']],
 limp:[['He\'s up, but he\'s limping. He goes off for now.','[emotion=calm] Good lad. Take your time.'],['He\'s on his feet, and he walks slowly to the touchline.','Better a few minutes off than a few weeks.']],
 hurtBack:[['[emotion=happy] He\'s coming back on! Listen to that applause!','[emotion=happy] That\'s what we all wanted to see.'],['[emotion=happy] He\'s back, and he\'s running freely.','[emotion=happy] Welcome back, son.']],
 stretcher:[['Four of them, with the stretcher.','[emotion=calm] Nice and gently, please.'],['They lift him onto the stretcher, very carefully.','[emotion=calm] The whole ground is clapping him. Quite right.']],
 hospital:[['[emotion=somber] This is serious. He\'s on his way to hospital.','[emotion=calm] Get well soon, son. We\'re all with you.'],['[emotion=somber] He\'s being taken to hospital, to be looked after.','[emotion=calm] He\'s in good hands now. The rest can wait.']],
 hurtSub:[['He can\'t go on. The coach has to make a change.','And hard on the lad coming on. He\'s had no time to think.'],['A change, and not the one the coach wanted.','[emotion=calm] You look after the player first. Always.']],
 tenNow:[['They\'re down to ten for the moment.','Keep the ball, and keep your shape. That\'s all.'],['Ten men, until we know more.','Everybody does a bit of his running now.']],
 hurtTen:[['There are no changes left. They carry on with ten.','They\'ll do it for him now.'],['Ten men from here. There\'s nobody left to send on.','Ten pairs of legs, and one very good reason.']],
 hurtTime:[['All of this goes on at the end.','[emotion=calm] As long as it takes.'],['The referee has his watch. We\'ll get this time back.','Nobody minds waiting for this.']],
};
// ---- a name and what he does (the user, 2026-12-26): «Yannis…» + «plays it through!». The forty names of the Greek league are recorded once each, the game joins them. No mood on the action
const ACT={
 ball:['is on the ball.',['has a look round.','Take your pick, son.'],'looks up for a pass.'],
 run:['brings it forward.',['picks it up, and off he goes!','Go on, son!'],['has room to run!','He\'ll want to use it, before somebody builds on it.']],
 long:['goes long.',['sends it a long, long way.','That one needed a stamp.']],
 through:['plays it through!',['slips it in behind them!','Straight through the letterbox.'],'threads it into space!'],
 switch:['switches the play.',['sends it right across the pitch.','Much quieter over there. Like the village on a Sunday.']],
 dribble:['goes past his man!',['leaves him standing!','[emotion=amused] Like a man who\'s just missed the bus.'],'skips away from him!'],
 cross:['whips in the cross!',['swings it into the box!','Right, who wants it?'],'puts it into the middle!'],
 shoot:['has a go!','goes for goal!','lets fly!','tries his luck!','goes for it himself!'],
 score:[['is the man who scored it!','His phone won\'t stop ringing tonight.'],'puts his name on the scoresheet!',['gets the goal!','He\'ll sleep with that ball tonight.']],
 saved:['hit it well, but the keeper was there.',['is denied by the goalkeeper.','He can\'t do much more than that.']],
 miss:['puts it wide.',['can\'t keep it on target.','Never mind. Head up, and go again.']],
 gkHold:['gathers it in.',['holds on to it.','Safe as the biscuit tin on the top shelf.'],'has it in his arms.'],
 gkSave:['gets a hand to it! What a stop!',['keeps it out!','That\'s worth a goal, that is.']],
 tackle:['slides in, and takes the ball!',['goes to ground, and wins it clean!','[emotion=amused] Grass stains. His mum won\'t thank him.']],
 steal:['wins it back.',['takes it off his toes!','[emotion=amused] I wouldn\'t leave my chips next to him.'],'gets a foot in, and it\'s his.'],
 head:['gets his head to it!',['climbs highest, and heads it!','He was up there long enough to see the sea.']],
 clear:['clears it away.',['gets rid of it.','No fuss. Good.']],
 sub:['comes off the bench.',['is on, with fresh legs.','First thing he\'ll do is ask somebody the score.']],
 down:['is down, and he\'s hurt.','is down, and he\'s not getting up.'],
};
const TALK=[
 ['s:Howard, did you ever score from there?','h:[emotion=amused] I scored twice in my whole career. One was in my own net.'],
 ['s:[emotion=playful] How many passes is that now? I\'ve lost count.','h:[emotion=amused] I\'ll do the counting. You do the shouting.'],
 ['s:What would you tell them right now?','h:Width. Use the whole pitch. It\'s free.'],
 ['s:You were a defender, Howard. What do you see?','h:Gaps. Everywhere I look, gaps.','s:[emotion=playful] You always say that.','h:[emotion=amused] And I\'m always right.'],
 ['h:Watch the players without the ball. That\'s where the game is.','s:[emotion=playful] I\'ll try. The ball keeps distracting me.'],
 ['s:The coach is on his feet again.','h:He\'s been on his feet all match. Somebody get him a chair.'],
 ['h:That lad hasn\'t stopped running.','s:What does he have for breakfast?','h:[emotion=amused] Whatever it is, I want some.'],
 ['s:It\'s a fine stadium, this.','h:Good pies, too. I checked.'],
 ['h:Talk to each other, lads. I can\'t hear anybody talking.','s:[emotion=playful] I think only you could hear that from up here.'],
 ['s:So who\'s your man of the match so far?','h:Ask me at the end. I don\'t like to be wrong twice.'],
 ['s:Do you still play, Howard?','h:[emotion=amused] Only chess. My knees decided.'],
 ['s:Which of these players would you want in your team?','h:The one who runs back. Always the one who runs back.'],
 ['h:Have you heard how much that goalkeeper talks?','s:[emotion=playful] He\'d make a good commentator.','h:[emotion=amused] Don\'t give him ideas.'],
 ['s:I can see somebody asleep in row seven.','h:[emotion=amused] That\'s my brother. Leave him.'],
 ['h:A good team is like a good clock.','s:Always on time?','h:[emotion=amused] No. You only notice it when it stops.'],
 ['s:What\'s in your notebook, Howard?','h:Arrows. Mostly arrows.','s:[emotion=playful] And a shopping list. I can see it from here.'],
 ['s:A quiet spell, this.','h:The sea is quiet too, before the storm.','s:You think so?','h:[emotion=amused] No. It just sounds good.'],
 ['s:Slow and steady today.','h:Like my grandmother at the market. She always came home with the best tomatoes.'],
 ['h:That\'s a good passing game.','s:[emotion=playful] Praise? From you?','h:[emotion=amused] Don\'t get used to it.'],
];
// the grounds, in the game's order: both are said while the ground is shown, once the one, once the other. Not the Greek jokes over again (the user, 2026-12-26). Stars yes, names no, and nobody is insulted
const GROUNDS=[
 {hi:['s:[emotion=happy] Hello from the Old Town Ground! Twelve thousand seats, and every one of them creaks.','h:[emotion=amused] Mine creaks the loudest. Or that might be my knees.'],
  talk:['s:They say a great star once carved his name in the dressing room here.','h:He did. And then the groundsman made him sand the whole bench.','s:[emotion=playful] Good for the groundsman!','h:[emotion=amused] They still send each other a card at Christmas.']},
 {hi:['s:[emotion=excited] Welcome to the Harbour Stadium! Twenty-eight thousand seats, and a good sea breeze.','h:[emotion=amused] Guard your chips. The seagulls here play a very high press.'],
  talk:['h:A great star took a penalty here once, and the ferry blew its horn.','s:Did he miss?','h:[emotion=amused] No, he scored. But the goalkeeper caught the ferry.']},
 {hi:['s:[emotion=happy] Hello from the Mountain Ground! Six thousand seats, and some of them are above the clouds.','h:[emotion=amused] My tea was cold before I reached the top.'],
  talk:['s:It\'s a long climb for the visitors.','h:One great star came up here on a donkey.','s:And how did he play?','h:[emotion=amused] Very well. But the donkey was better in the air.']},
 {hi:['s:[emotion=excited] Welcome to the New Arena! Fifty-five thousand seats!','h:[emotion=amused] And one queue for the tea.'],
  talk:['s:The biggest stars in the game have played on this grass.','h:It\'s in better shape than my garden.','s:[emotion=playful] What\'s wrong with your garden?','h:[emotion=amused] Nothing grows there but the neighbour\'s cat.']},
 {hi:['s:[emotion=happy] Hello from the Plain Ground! Nine thousand seats, and a running track all the way round.','h:[emotion=amused] If you\'re in the back row, bring a telescope.'],
  talk:['h:I watched a great sprinter on that track once.','s:He must have been quick.','h:[emotion=amused] Quick? His own shadow came second.']},
 {hi:['s:[emotion=happy] Welcome to the Stone Stadium! Thirty-five thousand seats, all cut from stone.','h:[emotion=amused] Good for the voice. Bad for the trousers.'],
  talk:['s:How old is this place, Howard?','h:So old that the first team sheet was carved on the wall.','s:And if the coach wanted a change?','h:[emotion=amused] He had to ask for a hammer.']},
 {hi:['s:[emotion=happy] Hello from the Lake Stadium! Twenty-four thousand seats, right beside the water.','h:[emotion=amused] The ducks get in for free.'],
  talk:['h:A great star once put his shot over the stand, and straight into the lake.','s:Did they get the ball back?','h:[emotion=amused] The swan headed it in. Best goal of the season.']},
 {hi:['s:[emotion=happy] Welcome to the Forest Ground! Seven and a half thousand seats, in among the trees.','h:[emotion=amused] The owl in the corner has had a season ticket for years.'],
  talk:['s:Is it true that a great star got lost in these woods?','h:He went to fetch the ball, and he came back with mushrooms.','s:[emotion=surprised] And the ball?','h:[emotion=amused] Nobody asked. The soup was wonderful.']},
];
// now and then: he leaves before the end, and she says goodbye alone (the Greek one is about a long weekend)
const FRIDAY={hi:['s:[emotion=happy] Hello, everyone, and welcome! I\'m Sky, and beside me is Howard, with his coat already on.','h:[emotion=amused] It\'s quiz night at the pub. I\'m only saying.'],
 go:['h:Right, that\'s me. I\'m off, before the car park fills up.','s:[emotion=surprised] Howard! There\'s still football to play!','h:[emotion=amused] Tell me how it ends. The quiz won\'t win itself.'],
 bye:['s:[emotion=amused] So, just me, then. Howard, if you can hear me in the pub, you forgot your scarf.','s:[emotion=happy] From me, goodbye, everyone, and have a lovely weekend!']};
const id=(v,t)=>crypto.createHash('sha1').update(v+t).digest('hex').slice(0,8),want=new Map(),add=(v,t,cut)=>{want.set(id(v,t),[v,t,cut]);return id(v,t)};
// The names and their English spelling come from the game itself. A name and an action are each said inside a whole sentence and cut out at its comma, so that the voice of the one goes on into the other
const HTML=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');global.window={};require('../leagues.js');
const NAMES=new Function('return '+HTML.match(/const NAMES=(\[[^\]]*\])/)[1])(),PN=new Function('LANG','EN',HTML.match(/const TLM=[\s\S]*?\n  return o\.charAt\(0\).*\}/)[0]+';return PN')(1,window.LEAGUES2.en),SAY={Charis:'Haris',Michalis:'Mihalis',Achilleas:'Ahilleas'};   // SAY: spelt as it sounds
const FRAME={els:{n:t=>t+', έχει την μπάλα.',a:t=>'Ο Γιάννης, '+t},s:{n:t=>t+', on the ball.',a:t=>'Yannis, '+t}};
// the Greek script marks the mood with a face
const MOOD={'🔥':'excited','😊':'happy','😄':'amused','😏':'playful','😌':'calm','😬':'tense','😮':'surprised','😞':'disappointed','😠':'frustrated'};
const mood=t=>t.replace(/^\p{Extended_Pictographic}/u,m=>{if(!MOOD[m])throw Error('unknown face: '+t);return '[emotion='+MOOD[m]+'] '});
// a moment is {s:[…],h:[…]} (any h after any s) or a list of 'line' and ['line','his answer',…]: r keeps each line's own answers
const book=({L,ACT,TALK,GROUNDS,FRIDAY},p,nm)=>{const chat=c=>c.map(x=>[x[0],add(p+x[0],mood(x.slice(2)))]);const m={};for(const k in L)if(Array.isArray(L[k])){const r={};m[k]={s:L[k].map(x=>{const [t,...a]=[].concat(x),i=add(p+'s',mood(t));if(a.length)r[i]=a.map(t=>add(p+'h',mood(t)));return i}),h:[],r}}
  else m[k]={s:L[k].s.map(t=>add(p+'s',mood(t))),h:L[k].h.map(t=>add(p+'h',mood(t)))};
  
  const a={};for(const k in ACT){const r={};a[k]={s:ACT[k].map(x=>{const [t,...q]=[].concat(x),i=add(p+'s',t,'a');if(q.length)r[i]=q.map(t=>add(p+'h',mood(t)));return i}),r}}
  // i: the welcomes that already say their names
  return {m,a,i:['helloDay','helloNight','helloWet'].flatMap(k=>m[k].s.filter(i=>/I'm Sky|η Δανάη/.test(want.get(i)[1]))),f:{hi:chat(FRIDAY.hi),go:chat(FRIDAY.go),bye:chat(FRIDAY.bye)},n:Object.fromEntries(NAMES.map(x=>[x,add(p+'s',nm(x),'n')])),talk:TALK.map(chat),g:GROUNDS.map(g=>({hi:chat(g.hi),talk:chat(g.talk)}))}};
const EL=require('./commentary-el.js'),en=book({L,ACT,TALK,GROUNDS,FRIDAY},'',x=>SAY[PN(x)]||PN(x)),el=book(EL,'el',x=>'Ο '+x);
{const ks=o=>Object.keys(o.L).concat(Object.keys(o.ACT)).sort().join();if(ks({L,ACT})!==ks(EL))throw Error('the two scripts do not have the same moments');if(EL.GROUNDS.length!==GROUNDS.length)throw Error('a ground is missing from one script');}
const file=h=>path.join(DIR,h+'.ogg'),secs=f=>+execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',f]);
const plain=t=>t.replace(/\[[^\]]*\]\s*/g,''),words=t=>plain(t).toLowerCase().replace(/[^a-z ]/g,'').split(/\s+/).filter(Boolean);
// Greek comes back from the transcriber in Latin, Cyrillic or Greek letters: compared by its consonants, whatever the alphabet
const CONS=[['p','πпpφфfвvβbб'],['t','τтtθδдdћ'],['k','κкkcqγгgхχhξx'],['l','λлl'],['m','μмm'],['n','νнnñ'],['r','ρрr'],['s','σςсszζзшщжчψj']],bones=t=>[...plain(t).toLowerCase().normalize('NFD')].map(c=>{const r=CONS.find(r=>r[1].includes(c));return r?r[0]:''}).join('').replace(/(.)\1+/g,'$1');
function alike(a,b){let p=Array(b.length+1).fill(0);for(const x of a){const q=[0];for(let j=0;j<b.length;j++)q.push(x===b[j]?p[j]+1:Math.max(p[j+1],q[j]));p=q}return p[b.length]/Math.max(1,a.length)*(b.length>a.length*1.5+3?.5:1)}
const wait=s=>new Promise(r=>setTimeout(r,s*1000));
async function post(url,key,o){for(let n=1;;n++){let r;try{r=await fetch(url,Object.assign({method:'POST'},o,{headers:Object.assign({Authorization:'Bearer '+key},o.headers)}))}catch(e){if(n>5)throw e;await wait(2*n);continue}
  if(r.ok)return r.json();if(n>6||![429,500,502,503,504].includes(r.status))throw Error(r.status+' '+(await r.text()).slice(0,200));await wait(2*n)}}
// lines the transcriber wrote down translated, or in another alphabet, but with the right words (read one by one, 2026-12-25)
const HEARD=new Set(['Και τι άλλο θέλει ο άνθρωπος.','Ισοπαλία, και μάλλον έτσι έπρεπε.','Γκολάρα! Τι έκανε ο άνθρωπος!','Γυρίζουν την μπάλα από τη μία πλευρά στην άλλη.','Έχει ανοιχτό δρόμο στην πλευρά του!','Η σέντρα, και τι θα γίνει;','Θέλει χάδι η μπάλα, όχι κλωτσιά.','Τώρα πρέπει ο καθένας να τρέξει για δύο.','Ένα ακόμα γκολ, και θα καθίσω πιο αναπαυτικά.','Αν σταματήσουν να τρέχουν, θα παγώσουν.',
 // the number came back in figures, which have no consonants to compare (2026-12-26)
 'Γεια σας από το Στάδιο του Λιμανιού! Είκοσι οχτώ χιλιάδες θέσεις, και όλες με αεράκι.','Καλώς ήρθατε στη Νέα Αρένα! Πενήντα πέντε χιλιάδες κόσμο χωράει αυτό το γήπεδο.','Γεια σας από το Στάδιο της Λίμνης! Είκοσι τέσσερις χιλιάδες θέσεις, δίπλα στο νερό.','Καλώς ήρθατε στο Γήπεδο του Δάσους! Εφτά χιλιάδες πεντακόσιες θέσεις, μέσα στα δέντρα.',
 // right words in another alphabet, or a number in figures (2026-12-26, the second time)
 'Μπαίνουν τέσσερις με το φορείο.','Δέκα, αλλά με ψυχή. Το έχουμε ξαναδεί.','Κάποιος να του κουνήσει το χέρι.','Ο Γιάννης, μπλοκάρει την μπάλα.']);
// a clip counts only if it says its words: the model sometimes swallows the first one after a tag, or runs on (it is heard back by the transcriber)
// the piece of the sentence before its first comma ('n') or after it ('a'), as samples at 48 kHz without the silence. null: no clear pause there
function piece(mp3,cut){
  const d=execFileSync('ffmpeg',['-v','error','-i','pipe:0','-ac','1','-ar','48000','-f','f32le','-'],{input:mp3,maxBuffer:1e8}),x=new Float32Array(d.buffer.slice(d.byteOffset,d.byteOffset+(d.length&~3))),W=240,e=[];
  for(let i=0;i+W<=x.length;i+=W){let s=0;for(let k=i;k<i+W;k++)s+=x[k]*x[k];e.push(Math.sqrt(s/W))}
  const lim=Math.max(...e)*.018,on=e.map(v=>v>lim),a=on.indexOf(true),z=on.lastIndexOf(true);let best=null;   // −35 dB; steps of 5 ms
  for(let i=a+60;i<Math.min(z,a+260);i++)if(!on[i]){let j=i;while(!on[j])j++;if(j-i>=24&&(!best||cut==='n'&&j-i>best[1]-best[0]))best=[i,j];i=j}   // the pause begins .3–1.3 s after the first sound and lasts .12 s or more. An action has commas of its own: the first pause; a name may have a stop inside: the longest
  if(!best)return null;const [p,q]=cut==='n'?[a,best[0]]:[best[1],z+1],y=x.slice(Math.max(0,p*W-W),q*W+W),F=240;for(let k=0;k<F;k++){y[k]*=k/F;y[y.length-1-k]*=k/F}
  return Buffer.from(y.buffer)}
async function make(h,v,t,cut,key){
  if(cut)t=FRAME[v][cut](t);
  const gr=v.length>1,bare=plain(t),TRY=cut?[t,t,t,t.replace(/[.!]$/,m=>m==='.'?'!':'.'),t]:[t,t,bare,bare,bare.replace(/[.!]$/,'...'),bare.replace(/[.]$/,'!')];let best=null,no;
  for(let n=0;n<TRY.length;n++){let mp3;
    try{mp3=Buffer.from((await post('https://api.mistral.ai/v1/audio/speech',key,{headers:{'Content-Type':'application/json'},body:JSON.stringify({model:MODEL,input:TRY[n],voice_id:VOICE[v],response_format:'mp3'})})).audio_data,'base64')}
    catch(e){if(!/guardrail/.test(e.message))throw e;no=e;continue}   // Mistral's filter stops innocent lines at random: another spelling
    const pcm=cut&&piece(mp3,cut);if(cut&&!pcm)continue;
    const f=file(h)+'.'+n;execFileSync('ffmpeg',['-v','error','-y',...(cut?['-f','f32le','-ar','48000','-ac','1']:[]),'-i','pipe:0','-af',(cut?'':'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,')+'loudnorm=I=-17:TP=-1.5,aresample=48000','-ac','1','-c:a','libopus','-b:a','16k','-application','voip','-f','ogg',f],{input:pcm||mp3});
    const fd=new FormData();fd.append('model','voxtral-mini-latest');if(!gr)fd.append('language','en');fd.append('file',new Blob([mp3]),'a.mp3');
    const text=(await post('https://api.mistral.ai/v1/audio/transcriptions',key,{body:fd})).text,got=words(text),w=words(t),ok=gr||cut?/[\u0590-\u06ff\u0900-\u0dff\u3000-\u9fff\uac00-\ud7af]/.test(text)?0:alike(bones(t),bones(text)):w.filter(x=>got.includes(x)).length/w.length*(got.length>w.length*1.5+1?.5:1),long=secs(f)>2+bare.length*.12,sc=ok*(long?.5:1);
    if(!best||sc>best.ok)best={ok:sc,d:fs.readFileSync(f),got:text};fs.unlinkSync(f);if(best.ok>=(gr?.75:.85)||!gr&&n>=3)break}
  if(!best)throw no||Error('no pause to cut at, write it another way');
  if((gr||cut)&&best.ok<.7&&!HEARD.has(bare))throw Error('never heard right, write it another way: '+best.ok.toFixed(2)+' «'+best.got+'»');
  fs.writeFileSync(file(h),best.d);if(best.ok<(gr?.75:.85))console.log('  check by ear:',h,v,best.ok.toFixed(2),'"'+bare+'" heard as "'+best.got+'"');
}
(async()=>{
  fs.mkdirSync(DIR,{recursive:true});const miss=[...want].filter(([h])=>!fs.existsSync(file(h))),ch=miss.reduce((a,[,[v,t,cut]])=>a+(cut?FRAME[v][cut](t):t).length,0);
  console.log(want.size+' lines, missing '+miss.length+', '+ch+' characters, about $'+(ch*13/1e6).toFixed(2));if(DRY)return;
  if(miss.length){const key=(process.env.MISTRAL_API_KEY||fs.readFileSync(path.join(os.homedir(),'.config/mistral/api_key'),'utf8')).trim();let bad=0;
    await Promise.all([0,1,2,3,4,5].map(async()=>{for(let m;m=miss.shift();)try{await make(m[0],...m[1],key)}catch(e){bad++;console.log('  failed:',plain(m[1][1]),e.message)}}));if(bad){console.log(bad+' failed: run it again');process.exitCode=1;return}}
  for(const f of fs.readdirSync(DIR))if(/^[0-9a-f]{8}\.ogg$/.test(f)&&!want.has(f.slice(0,8)))fs.unlinkSync(path.join(DIR,f));   // clips of lines that are gone
  const D={};for(const h of want.keys())D[h]=+secs(file(h)).toFixed(1);
  fs.writeFileSync(path.join(DIR,'index.js'),'// written by tools/commentary.js: which clips belong to which moment, and how long each lasts (s)\nconst COMM='+JSON.stringify({en,el,d:D})+';\n');
  console.log('voice/: '+want.size+' clips, '+Math.round(Object.values(D).reduce((a,b)=>a+b,0))+' s, '+Math.round([...want.keys()].reduce((a,h)=>a+fs.statSync(file(h)).size,0)/1024)+' KB');
})();
