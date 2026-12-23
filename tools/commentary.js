/* The two commentators' voices (the user, 2026-12-24). Run from the repo:
     node tools/commentary.js --dry   how many clips are missing and what they cost, nothing is sent
     node tools/commentary.js         makes only the missing clips and writes voice/index.js again
   To better the commentary: change, add or take out a line below and run it again. Only that line is made anew.
   s = Sky (play by play), h = Howard (he answers), any h must fit any s of its moment. talk = fixed conversations.
   The key is read from MISTRAL_API_KEY or ~/.config/mistral/api_key, never from the repo. */
const fs=require('fs'),os=require('os'),path=require('path'),crypto=require('crypto'),{execFileSync}=require('child_process');
const VOICE={s:'voice_1786',h:'voice_3147'},MODEL='voxtral-mini-tts-3-0',DIR=path.join(__dirname,'..','voice'),DRY=process.argv.includes('--dry');
const L={
 // ---- before and around the match
 helloDay:{s:['[emotion=happy] Good afternoon, and welcome to a lovely day of football!','[emotion=happy] Good afternoon, everyone. The sun is out, and so are the teams!'],
  h:['[emotion=calm] Good afternoon. The pitch looks perfect.','[emotion=calm] Good afternoon, everyone. No excuses today.']},
 helloNight:{s:['[emotion=excited] Good evening, and welcome! A full house under the lights.','[emotion=happy] Good evening, everyone. What a night for football!'],
  h:['[emotion=calm] Good evening. You can feel it, can\'t you? Big night.','[emotion=calm] Good evening, everyone. I have been looking forward to this one.']},
 helloWet:{s:['[emotion=happy] Hello, and welcome! Not the best weather, but nobody has gone home.'],
  h:['[emotion=amused] The ball will skid on that surface. Keepers, beware.','[emotion=calm] Heavy pitch tonight. Keep it simple, that is my advice.']},
 kick:{s:['[emotion=excited] And we\'re under way!','[emotion=happy] Here we go, the ball is rolling!','[emotion=excited] There\'s the whistle, and off we go!'],
  h:['Let\'s see who settles first.','Early minutes. Nobody wants to give it away cheaply.','First touch, first tackle. That sets the tone.']},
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
 leaveEnd:{s:['The players shake hands, and that is that.','From both of us up here, thank you and goodnight.'],h:['Until the next one.','Good match, that. Now, where did I leave my coat?']},
 half2:{s:['Second half! Let\'s see if the coach has changed anything.','[emotion=happy] Second half, and we\'re off again!','[emotion=excited] Back under way. Forty-five more minutes!'],
  h:['I\'d love to know what was said in those dressing rooms.','Now we find out who has the legs.']},
 extra:{s:['[emotion=excited] Extra time! We can\'t separate them!'],h:['Tired legs now. This is where mistakes come from.']},
 restart:{s:['Back to the centre circle we go.','And they start again.'],h:['The next five minutes matter. Heads up.','Don\'t switch off now. That\'s when you get caught.']},
 halftime:{s:['That\'s half-time. Time to catch our breath!','And there\'s the whistle for half-time.'],
  h:['Plenty for both coaches to talk about.','A cup of tea, and a few hard words, I\'d say.']},
 added:{s:['[emotion=tense] Into added time now.','The board goes up. A little bit longer to play.'],h:['Long enough for one more chance.','Keep your heads. It isn\'t over.']},
 win:{s:['[emotion=excited] It\'s all over, and they\'ve won it!','[emotion=excited] Full time! What a result for them!'],
  h:['[emotion=proud] They earned that. Every bit of it.','[emotion=happy] Good win. I might even smile.']},
 bigwin:{s:['[emotion=excited] And that\'s it! What a performance!'],h:['[emotion=proud] I\'ve got nothing to criticise. Almost nothing.','[emotion=happy] That was a lesson in football.']},
 drawn:{s:['Full time, and nothing between them.','[emotion=happy] It ends level. Some lovely football along the way.'],
  h:['A fair result. Both will think they could have had more.','Neither side deserved to lose that.']},
 loss:{s:['[emotion=sad] Full time, and it wasn\'t to be.','[emotion=disappointed] It\'s all over. A hard one to take.'],
  h:['[emotion=somber] Back to the training ground.','[emotion=calm] They\'ll learn from it. You have to.']},
 // ---- goals
 goal:{s:['[emotion=excited] It\'s a goal! Oh, what a finish!','[emotion=excited] It\'s in! They\'ve done it!','[emotion=excited] Goal! Goal! Look at them celebrate!','[emotion=excited] He scores! Brilliant!','[emotion=excited] In the back of the net!','[emotion=excited] Yes! What a goal that is!'],
  h:['[emotion=excited] Oh, that\'s special!','[emotion=happy] You don\'t save those.','[emotion=happy] They deserved that. It was coming.','[emotion=proud] Calm head, clean strike. That\'s how you do it.','[emotion=excited] The keeper had no chance. None.']},
 goalTheirs:{s:['[emotion=disappointed] Oh no. They\'ve been caught.','[emotion=sad] It\'s in. And that\'s a blow.','[emotion=disappointed] They score. Silence from the bench.','[emotion=surprised] Oh, and it\'s in the net!'],
  h:['[emotion=somber] Too easy. Nobody tracked the runner. Nobody.','[emotion=frustrated] You can\'t give them that much space.','[emotion=resigned] I could see that coming.','[emotion=calm] Chins up. There\'s time to put it right.']},
 goalLevel:{s:['[emotion=excited] They\'re level! We have a match on our hands!','[emotion=excited] It\'s the equaliser! All square!'],h:['[emotion=happy] Right. Now it starts again.','[emotion=calm] And now, who wants it more?']},
 // ---- shots
 shoot:{s:['[emotion=excited] He shoots!','[emotion=urgent] He goes for it!','[emotion=excited] He hits it!'],h:[]},
 wide:{s:['[emotion=playful] He had dreamt that one a little differently.','In his head, that looked a lot better.','[emotion=happy] He went for it! Good to see him try.','[emotion=amused] Well, that one\'s landed in the third row.','Wide of the target.','Off target. Goal kick.'],
  h:['[emotion=calm] Leaning back. Get your head over the ball.','[emotion=disappointed] There was a better pass on.','He rushed it. He had more time than he thought.','[emotion=amused] The ball boy will need his running shoes.']},
 wild:{s:['[emotion=amused] Oh dear. I think he was aiming at a pigeon.','[emotion=amused] That one is still going up!','[emotion=playful] Somebody in the car park has a new ball.','[emotion=amused] Well, he hit it. That\'s about all I can say.'],
  h:['[emotion=sarcastic] The bird is fine, by the way.','[emotion=disappointed] I\'ve seen better shots from the referee.','[emotion=amused] He\'ll blame his boots.','[emotion=calm] We don\'t need to see that one again.']},
 near:{s:['[emotion=surprised] Oh, just wide! So close!','[emotion=surprised] Inches away!','[emotion=excited] Oh! That was nearly in!'],
  h:['[emotion=surprised] The keeper was beaten there.','The right idea. A foot the other way, and that\'s a goal.','[emotion=calm] He\'ll be thinking about that one tonight.']},
 wood:{s:['[emotion=surprised] Off the woodwork! How has that not gone in?','[emotion=excited] Oh, it hits the frame of the goal!','[emotion=surprised] The post! Saved by the post!'],
  h:['[emotion=surprised] Inches. Just inches.','[emotion=amused] The woodwork is having a better game than some of the defenders.','[emotion=calm] You make your own luck. Not that time.']},
 save:{s:['[emotion=excited] What a save!','[emotion=surprised] Oh, he\'s kept it out! Brilliant!','[emotion=excited] Saved! Full stretch!','[emotion=excited] The keeper says no!'],
  h:['[emotion=surprised] That\'s top class.','[emotion=proud] That\'s a proper goalkeeper.','[emotion=calm] He saw it early. That\'s the secret.','[emotion=surprised] I\'d already written that one down as a goal.']},
 easy:{s:['The keeper has it.','Safe in the keeper\'s hands.','On target, at least.','Straight at the keeper.'],
  h:['[emotion=bored] He could have caught that with his eyes closed.','Needs more than that from there.','Good hands. No drama.','Pick a corner. Any corner.']},
 // ---- the ball in play
 pass:{s:['They\'re keeping it nicely.','Patient football, this.','Across the back they go.','Side to side, looking for the gap.','Another pass. And another.','They look comfortable on the ball.','Still they keep it.','Simple, and simple is good.'],
  h:['Patient. That\'s how you pull a back four apart.','Good, yes. But somebody has to run beyond the ball.','No hurry. The ball never gets tired.','Move it quicker, and it opens up.','Nothing wrong with that.']},
 mid:{s:['Into midfield now.','Looking up for a pass.','Picking his moment.','They bring it forward.','Space to run into here.','Can they find a way through?'],
  h:['Midfield is where this will be won.','Get turned, and play it forward.','One touch fewer, and he\'s through.','He\'s got options, both sides.']},
 danger:{s:['[emotion=excited] They\'re getting closer!','[emotion=tense] Now then, this looks promising!','[emotion=excited] In a good position here!','[emotion=urgent] Is there a shot in this?','[emotion=tense] Edge of the box now!'],
  h:['[emotion=tense] Somebody close him down.','[emotion=tense] Don\'t dive in. Stay on your feet.','Now is the moment. Be brave.']},
 wing:{s:['[emotion=excited] Out wide, and there\'s room!','[emotion=excited] Down the wing he goes!','He stays close to the line.'],h:['Get it into the box early.','Look up. Who\'s arriving?','The full back needs help there.']},
 cross:{s:['[emotion=urgent] In comes the cross!','[emotion=excited] Into the box!','[emotion=urgent] The ball\'s in!'],h:[]},
 counter:{s:['[emotion=urgent] They break! Here they come!','[emotion=excited] A counter-attack, and it\'s quick!','[emotion=urgent] Away they go, with space in front of them!'],
  h:['[emotion=tense] This is dangerous.','[emotion=anxious] The defenders are all upfield. This could hurt.','[emotion=tense] Pace. You can\'t teach that.']},
 steal:{s:['[emotion=happy] Read that one early, and stole it away!','They win it back.','[emotion=happy] Nicely taken off him.','Possession changes hands.','Cut out.'],
  h:['That\'s anticipation. You don\'t teach that, you learn it.','He gave it away. You have to look first.','[emotion=proud] Good defending. Quiet, and good.','That pass was never on.']},
 again:{s:['[emotion=disappointed] And they\'ve lost it again.','Given away once more.'],h:['[emotion=frustrated] That\'s too many times now. Keep the ball!','[emotion=disappointed] You can\'t win if you never have it.']},
 tackle:{s:['[emotion=excited] Oh, what a tackle!','[emotion=excited] Great challenge! Clean as a whistle!','[emotion=happy] Slides in, and wins it!'],
  h:['[emotion=proud] Now that\'s defending. All ball.','[emotion=proud] Lovely. I felt that one in my own knees.','[emotion=calm] Timing. It\'s all timing.']},
 heavy:{s:['Oh, a heavy touch.','[emotion=playful] It got away from him there.'],h:['The first touch needs work.','[emotion=skeptical] The pitch, he\'ll say. It\'s always the pitch.']},
 trick:{s:['[emotion=excited] Oh, that\'s lovely skill!','[emotion=playful] He\'s sold him completely!'],h:['[emotion=amused] The defender is still looking for him.','[emotion=calm] When it works, it works.']},
 trickLost:{s:['[emotion=amused] He tried the trick. You\'ve got to love the confidence.'],h:['[emotion=sarcastic] I\'d love it more if it worked.']},
 clear:{s:['Cleared away.','[emotion=happy] Away it goes. No messing about.','Out of danger, for now.'],h:['Good. Strong. Simple.','If in doubt, kick it out. My old coach\'s only rule.','It\'ll come straight back, mind you.']},
 rush:{s:['[emotion=urgent] The keeper\'s off his line!','[emotion=urgent] Here comes the goalkeeper!','[emotion=tense] Out comes the keeper, quickly!'],h:['[emotion=tense] Brave or mad. We\'ll know in a second.','[emotion=calm] He had to. There was nobody else.','[emotion=anxious] My heart can\'t take this.']},
 // ---- stoppages
 foul:{s:['The referee stops play. A foul.','[emotion=surprised] Ooh, he\'s caught him there.','That\'s a free kick.','The referee has a word with him.'],h:['The referee was right on top of it.','Clumsy. No need for it there.','Late. Just late.','Soft, if you ask me. But nobody does.']},
 foulHard:{s:['[emotion=surprised] Ooh! That\'s a bad one!','[emotion=surprised] Oh, he\'s gone right through him!'],h:['[emotion=assertive] The referee has to do something about that.','[emotion=calm] He knows what he did. Look at his face.']},
 yellow:{s:['[emotion=tense] The referee calls him over. And it\'s a yellow.','[emotion=surprised] And that\'s a yellow card.','The referee reaches for his pocket. Yellow.'],h:['[emotion=assertive] No complaints. That\'s a booking.','[emotion=calm] He has to be careful now.']},
 red:{s:['[emotion=surprised] The hand goes to the back pocket. It\'s red!','[emotion=surprised] It\'s a red card! He\'s off!','[emotion=disappointed] And off he goes. Down to ten men.'],h:['[emotion=somber] He\'s let his team down badly.','[emotion=angry] There\'s no excuse for that.']},
 // one man fewer (after a red card, and again later in a quiet moment)
 tenMen:{s:['So they carry on with one man fewer.','They\'re a man short now, and that means a lot of running.','Eleven against ten, from here to the end.'],
  h:['Two lines of four, and work twice as hard. That\'s all you can do.','The gaps will come. Just wait until the legs get heavy.','I\'ve seen ten men win. Not often, but I\'ve seen it.']},
 advantage:{s:['That was a foul, but the referee waves play on!','Advantage! He lets them carry on.','There\'s a foul there, and the referee lets it go.'],
  h:['Good refereeing, that. Let the game flow.','Quite right. A free kick would only have slowed them down.']},
 advantageBack:{s:['They got nothing from it, so it\'s a free kick.','No advantage after all. He brings it back for the free kick.'],h:['Fair enough. He gave it a chance.']},
 penalty:{s:['[emotion=excited] Penalty! The referee points to the spot!'],h:['[emotion=tense] Pick your corner, and don\'t change your mind.','[emotion=anxious] I couldn\'t watch these. I still can\'t.']},
 penIn:{s:['[emotion=excited] He scores from the spot!','[emotion=happy] Sent the keeper the wrong way!','[emotion=excited] In it goes!'],h:['Ice in his veins.','No nerves at all.']},
 penMiss:{s:['[emotion=surprised] He\'s missed it!','[emotion=surprised] No! It stays out!'],h:['[emotion=somber] It\'s a long walk back from there.','[emotion=calm] It takes courage just to step up.']},
 freekick:{s:['A free kick, in a good position.','[emotion=curious] He stands over the ball.'],h:['Over the wall and down? It\'s a big ask.','Shooting distance, that.']},
 corner:{s:['[emotion=happy] Corner! Everybody up for this one!','It\'s a corner.','[emotion=excited] They win the corner.'],h:['Watch the near post.','Mark your man. Not the ball, the man.','And who\'s staying back? That\'s the question.']},
 offside:{s:['[emotion=disappointed] Oh, the flag\'s up. Offside.','Offside. He went too early.'],h:['Half a yard. That\'s all it is.','Look along the line. It\'s free.']},
 out:{s:['Out of play.','It\'s gone out for a throw.','Goal kick to come.'],h:['[emotion=amused] The ball boy is quick tonight. Fastest one out there.','A chance to get your shape back.','Take your time. Nobody\'s chasing you.']},
 sub:{s:['A change on the way.','Fresh legs coming on.'],h:['Good idea. He was running on empty.','Let\'s see what he can bring.']},
 // ---- the coaches on the touchline (the user, 2026-12-24)
 coachAngry:{s:['[emotion=surprised] Oh, the coach is furious! Look at him!','[emotion=amused] The coach is not happy. Not happy at all.','[emotion=surprised] He\'s out of his seat again, arms everywhere!'],
  h:['[emotion=amused] I\'ve had coaches like that. My ears still ring.','[emotion=calm] He has a point. This isn\'t their best day.','[emotion=amused] Somebody get that man a glass of water.']},
 coachPoint:{s:['The coach is up, pointing and shouting.','Instructions from the touchline.','He\'s waving them forward from the bench.'],
  h:['He wants them higher up the pitch.','They can\'t hear him. They never can.','[emotion=calm] He\'s been saying the same thing all match.']},
 coachHappy:{s:['[emotion=excited] And look at the coach! He\'s jumping up and down!','[emotion=happy] The coach loves that one!'],
  h:['[emotion=amused] Careful with your back at that age.','[emotion=happy] He\'ll say he planned it that way.']},
 // ---- how it stands
 level:{s:['Still all square. Who\'s going to blink first?','Nothing between these two so far.'],h:['Nobody\'s taking risks. You can understand it.','One moment decides this. Just one.']},
 up:{s:['[emotion=happy] They\'re enjoying themselves now!','In front, and in control.'],h:['When it\'s going for you, it all looks easy.','One goal is never enough. Go and get another.']},
 down:{s:['Really good effort from them. They haven\'t stopped running!','Behind, but not beaten.'],h:['Effort, yes. The final pass needs work.','They need to get higher up the pitch.']},
 lateDown:{s:['[emotion=urgent] Time is running out for them!'],h:['[emotion=resigned] They need a goal, and they need it now.','Send the big lads forward. What have you got to lose?']},
 lateUp:{s:['[emotion=tense] Can they hold on?'],h:['Keep it in the corner. Ugly, but it works.','Concentrate. Just a few more minutes.']},
 lateLevel:{s:['[emotion=tense] Next goal wins this, you feel.'],h:['Somebody\'s going to be a hero. Or not.']},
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
];
const id=(v,t)=>crypto.createHash('sha1').update(v+t).digest('hex').slice(0,8),want=new Map(),add=(v,t)=>{want.set(id(v,t),[v,t]);return id(v,t)};
const idx={};for(const k in L)idx[k]={s:L[k].s.map(t=>add('s',t)),h:L[k].h.map(t=>add('h',t))};
const talk=TALK.map(c=>c.map(x=>[x[0],add(x[0],x.slice(2))]));
const file=h=>path.join(DIR,h+'.ogg'),secs=f=>+execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',f]);
const plain=t=>t.replace(/\[[^\]]*\]\s*/g,''),words=t=>plain(t).toLowerCase().replace(/[^a-z ]/g,'').split(/\s+/).filter(Boolean);
const wait=s=>new Promise(r=>setTimeout(r,s*1000));
async function post(url,key,o){for(let n=1;;n++){let r;try{r=await fetch(url,Object.assign({method:'POST'},o,{headers:Object.assign({Authorization:'Bearer '+key},o.headers)}))}catch(e){if(n>5)throw e;await wait(2*n);continue}
  if(r.ok)return r.json();if(n>6||![429,500,502,503,504].includes(r.status))throw Error(r.status+' '+(await r.text()).slice(0,200));await wait(2*n)}}
// a clip counts only if it says its words: the model sometimes swallows the first one after a tag, or runs on (it is heard back by the transcriber)
async function make(h,v,t,key){
  let best=null;
  for(let n=0;n<4;n++){const input=n<2?t:plain(t),mp3=Buffer.from((await post('https://api.mistral.ai/v1/audio/speech',key,{headers:{'Content-Type':'application/json'},body:JSON.stringify({model:MODEL,input,voice_id:VOICE[v],response_format:'mp3'})})).audio_data,'base64');
    const f=file(h)+'.'+n;execFileSync('ffmpeg',['-v','error','-y','-i','pipe:0','-af','silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-17:TP=-1.5,aresample=48000','-ac','1','-c:a','libopus','-b:a','16k','-application','voip','-f','ogg',f],{input:mp3});
    const fd=new FormData();fd.append('model','voxtral-mini-latest');fd.append('language','en');fd.append('file',new Blob([mp3]),'a.mp3');
    const got=words((await post('https://api.mistral.ai/v1/audio/transcriptions',key,{body:fd})).text),w=words(t),hit=w.filter(x=>got.includes(x)).length/w.length,ok=hit*(got.length>w.length*1.5+1?.5:1),long=secs(f)>2+plain(t).length*.12;
    if(!best||ok*(long?.5:1)>best.ok)best={ok:ok*(long?.5:1),d:fs.readFileSync(f),got:got.join(' ')};fs.unlinkSync(f);if(best.ok>=.85)break}
  fs.writeFileSync(file(h),best.d);if(best.ok<.85)console.log('  check by ear:',h,v,'"'+plain(t)+'" heard as "'+best.got+'"');
}
(async()=>{
  fs.mkdirSync(DIR,{recursive:true});const miss=[...want].filter(([h])=>!fs.existsSync(file(h))),ch=miss.reduce((a,[,[,t]])=>a+t.length,0);
  console.log(want.size+' lines, missing '+miss.length+', '+ch+' characters, about $'+(ch*13/1e6).toFixed(2));if(DRY)return;
  if(miss.length){const key=(process.env.MISTRAL_API_KEY||fs.readFileSync(path.join(os.homedir(),'.config/mistral/api_key'),'utf8')).trim();let bad=0;
    await Promise.all([0,1,2,3,4,5].map(async()=>{for(let m;m=miss.shift();)try{await make(m[0],...m[1],key)}catch(e){bad++;console.log('  failed:',plain(m[1][1]),e.message)}}));if(bad){console.log(bad+' failed: run it again');process.exitCode=1;return}}
  for(const f of fs.readdirSync(DIR))if(/^[0-9a-f]{8}\.ogg$/.test(f)&&!want.has(f.slice(0,8)))fs.unlinkSync(path.join(DIR,f));   // clips of lines that are gone
  const D={};for(const h of want.keys())D[h]=+secs(file(h)).toFixed(1);
  fs.writeFileSync(path.join(DIR,'index.js'),'// written by tools/commentary.js: which clips belong to which moment, and how long each lasts (s)\nconst COMM='+JSON.stringify({m:idx,talk,d:D})+';\n');
  console.log('voice/: '+want.size+' clips, '+Math.round(Object.values(D).reduce((a,b)=>a+b,0))+' s, '+Math.round([...want.keys()].reduce((a,h)=>a+fs.statSync(file(h)).size,0)/1024)+' KB');
})();
