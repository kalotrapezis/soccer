/* The two commentators in the match. voice/index.js (written by tools/commentary.js) has the clips of each moment, this file says when.
   It only reads the match (G), it never changes it. Comm.step(dt) runs once a frame, replays and scenes included.
   prio: 5 goal, end · 4 save, post, red, penalty · 3 card, corner of the match · 2 set pieces, tackles · 1 the run of play · 0 talk */
const Comm=(()=>{
  const GAP=[5,3.6,1.4,.4,0,0],HOT=['goal','goalTheirs','goalLevel','save','wood','near','shoot','cross','penalty','kick','helloDay','helloNight','helloWet'],TIMELY={shoot:1,cross:1,rush:1};
  let g=null,n=0,now=0,cur=null,pend=null,last=0,idle=0,bag={},el=null,phase='',scene=null,restart=null,period=0,shot=null,lost=[],seen={},talked=0,load=[],loadT=0;
  const told={};   // how many openings they have talked over at each ground
  const say_=[];   // what was said, for the tests: [s, moment, voice]
  const K=()=>COMM[OPT.clang===1?'en':'el'];   // the language of the commentary, «Ρυθμίσεις» → «Ήχος»
  const live=()=>typeof COMM!=='undefined'&&typeof OPT!=='undefined'&&OPT.comm===0&&OPT.vcomm>0;
  const vol=()=>(OPT.vcomm/100)**1.5;
  const cache={},clip=id=>cache[id]||(cache[id]=Object.assign(new Audio(),{preload:'auto',src:'voice/'+id+'.ogg'}));
  function draw_(k,list){const key=OPT.clang+k;   // every clip of the list once before any comes again, and never the same twice in a row
    let b=bag[key];if(!b||!b.a.length){const a=list.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}
      if(b&&a.length>1&&a[a.length-1]===b.l)a.unshift(a.pop());b=bag[key]={a,l:b&&b.l}}
    return b.l=b.a.pop()}
  function hush(){if(el){const e=el;let v=e.volume;const f=()=>{v-=.25;if(v<=0){e.pause();e.volume=0}else{e.volume=v;setTimeout(f,25)}};f();el=null}}
  function start(id,v,key){say_.push([+now.toFixed(1),key,v,id]);cur.end=now+COMM.d[id]+(cur.q.length?.18:0);
    if(!TEST){el=clip(id);el.currentTime=0;el.volume=vol();const p=el.play();if(p)p.catch(()=>{})}}
  function begin(key,prio,q){if(cur)hush();cur={key,prio,q};const [v,id]=cur.q.shift();start(id,v,key)}
  // h = how often Howard answers; more = moments that follow in the same breath
  function say(key,prio,h,more){
    const m=K().m[key];if(!m){if(TEST)throw Error('no commentary for '+key);return}
    // nobody is cut in the middle of a sentence (the user, 2026-12-26): the moment waits for its end. A shot is then told as something that was
    if(cur||now-last<GAP[prio]){if(key==='shoot')key='shotWas';if(prio>=2&&!TIMELY[key]&&(!pend||prio>=pend.prio))pend={key,prio,h,more,till:now+(cur&&cur.key==='ground'?15:prio>3?10:prio>2?6:2.5)};return}
    const q=[];for(const k of [key,...(more||[])]){const c=K().m[k];const i=draw_(k+'s',c.s),a=c.r&&c.r[i]||c.h;q.push(['s',i]);if(a.length&&Math.random()<(h??.7))q.push(['h',draw_(k+'h'+(c.r?i:''),a)])}   // r: the answers that belong to this line
    if(pend&&pend.prio<=prio)pend=null;begin(key,prio,q)}
  const once=(key,s)=>now-(seen[key]??-99)>s&&(seen[key]=now,true),half=p=>Math.random()<p;
  const mine=()=>{const h=g.teams.filter(t=>t.human!=null);return h.length===1?h[0]:null};   // one side played by people: they are with it. Two or none: they are with whoever does well
  const other=t=>g.teams[1-t.i];
  const late=()=>g.period===2&&g.clock<g.mins*30*.2||g.period===4;
  function stand(){if(g.teams[0].players.filter(p=>!p.off).length!==g.teams[1].players.filter(p=>!p.off).length&&half(.35))return 'tenMen';const t=mine();if(!t||!t.score&&!other(t).score||t.score===other(t).score)return late()?'lateLevel':'level';const up=t.score>other(t).score;return late()?up?'lateUp':'lateDown':up?'up':'down'}
  function event(e,prev){
    const t=e.team!=null?g.teams[e.team]:null,us=mine(),k=e.type;
    if(k==='goal'){const lv=g.teams[0].score===g.teams[1].score;say(us&&t!==us?'goalTheirs':lv?'goalLevel':'goal',5,.9,us&&t!==us?null:['celeb']);lost=[]}
    else if(k==='shot'){shot={t:now,team:t};const b=g.ball;if(Math.hypot(goalX(t)-b.x,CY-b.y)>260&&half(.6))say('shoot',3)}
    else if(k==='save'){if(e.kind!=='block')say(['dive-catch','parry','fingertip','tip'].includes(e.kind)?'save':'easy',['catch','hug'].includes(e.kind)?3:4,.7)}
    else if(k==='post'||k==='bar')say('wood',4,.8);
    else if(k==='goal-kick'){if(shot&&now-shot.t<4&&shot.team!==t&&prev&&prev.type==='out'){const y=Math.abs(prev.oy),near=y<GH+50&&prev.oz<BAR+45,wild=y>GH+240||prev.oz>BAR+130;say(near?'near':wild?'wild':'wide',near?4:3,.8)}else if(half(.4))say('out',2,.3);shot=null}
    else if(k==='throw-in'){if(half(.3))say('out',2,.4)}
    else if(k==='corner')say('corner',3,.5);
    else if(k==='foul'){if(g.adv);else if(e.card)say('foulHard',3,.6);else if(!e.box)say('foul',3,.6)}
    else if(k==='card'){if(e.card!=='red'&&!g.closeups)say('yellow',3,.8)}   // with close-ups on, at the close-up of the card
    else if(k==='sent-off'){if(!g.closeups)say('red',4,.9,['tenMen'])}
    else if(k==='advantage')say('advantage',3,.6);
    else if(k==='advantage-back')say(say_.some(x=>x[1]==='advantage'&&now-x[0]<9)?'advantageBack':'foul',3,.5);   // only if they had said «play on»
    else if(k==='penalty'&&e.scored!=null)say(e.scored?'penIn':'penMiss',4,.5);
    else if(k==='offside')say('offside',3,.5);
    else if(k==='sub'||k==='sub-on'){if(!g.closeups&&once('sub',25))say('sub',2,.5)}
    else if(k==='cross'){if(half(.6))say('cross',3)}
    else if(k==='rush'){if(once('rush',40))say('rush',3,.4)}
    else if(k==='tackle'){if(e.won&&half(.7))say('tackle',2,.5)}
    else if(k==='steal'||k==='block-pass'){const l=t&&other(t);lost=lost.filter(x=>now-x.t<50);lost.push({t:now,l});
      if(l&&(!us||l===us)&&lost.filter(x=>x.l===l).length>=4&&once('again',60))say('again',2,.8);else if(half(.5))say('steal',1,.4)}
    else if(k==='heavy-touch'){if(once('heavy',30))say('heavy',1,.6)}
    else if(k==='feint-won'){if(once('trick',20))say('trick',2,.5)}
    else if(k==='trick-lost'){if(once('trickLost',30))say('trickLost',2,.8)}
    else if(k==='clearance'){if(half(.5))say('clear',1,.3)}
    else if(k==='added')say('added',3,.5);
    else if(k==='half-time')say('halftime',5,.8);
    else if(k==='extra-time')say('extra',5,1);
    else if(k==='full-time'){const [a,b]=g.teams,w=a.score===b.score?null:a.score>b.score?a:b,d=Math.abs(a.score-b.score);say(!w?'drawn':us&&w!==us?'loss':d>=3?'bigwin':'win',5,1,[(g.env||{}).time?'leaveNight':'leaveDay'])}
  }
  function run(){   // nothing has happened: the run of play
    const b=g.ball,t=g.possTeam,o=b.owner;
    if(g.phase!=='play'){if(once('talk',35)&&g.phase==='set')talk();return}
    if(!t||!o||o.gk)return;
    const d=Math.abs(goalX(t)-b.x),side=Math.abs(b.y-CY);
    if(++talked%4===0){if(d>1000&&once('talk',40))return talk();return say(stand(),1,.7)}
    const e=g.env||{},sky=e.weather===4?'snow':e.weather>1?'rain':e.weather===0&&!e.time?'sun':null;   // the weather, now and then
    if(sky&&talked%4===2&&d>700&&once('sky',45))return say(sky,1,.8);
    if(d<560)return say('danger',1,.25);
    if(side>430&&d<1100)return say('wing',1,.35);
    say(d<1050?'mid':'pass',1,.5)}
  // what they say while the ground is shown (the user, 2026-12-26): the one word about it, the other, then a plain welcome, and round again
  const ground=()=>{const st=(g.env||{}).stadium,k=OPT.clang+'-'+st,c=K().g&&K().g[st];told[k]=told[k]==null?Math.random()*2|0:(told[k]+1)%3;return c&&told[k]<2?c[told[k]?'talk':'hi'].slice():null}
  function talk(){const i=draw_('talk',K().talk.map((_,i)=>i));begin('talk',0,K().talk[i].slice())}
  function stop(){hush();cur=pend=null}
  function fresh(){stop();n=g.ev.length;for(const e of g.ev)if(e.type!=='kick-off')n=Math.min(n,g.ev.indexOf(e));last=now-9;idle=0;phase=scene=restart=null;period=0;shot=null;lost=[];seen={};talked=0;
    const e=g.env||{},k=e.weather>1?'helloWet':e.time?'helloNight':'helloDay';   // weather 0 sun, 1 clouds, 2 rain, 3 storm, 4 snow; time 0 day, 1 evening, 2 night
    const hi=g.scene&&g.scene.kind==='walkout'&&ground();load=[];
    if(hi)begin('ground',4,hi);   // 4: a joke needs its end, the kick-off waits for it
    else if(g.scene&&g.scene.kind==='walkout')say(k,3,1,['walkout']);else say(k,3,1);
    for(const h of HOT)if(h.slice(0,5)!=='hello'||h===k)for(const v of ['s','h'])load.push(...K().m[h][v])}
  function step(dt){
    if(!live()||mode!=='match'||!G||G.auto&&!TEST||G.practice){if(cur)stop();g=null;return}
    if(G.paused){if(el&&!el.paused)el.pause();return}
    if(el&&el.paused&&cur&&!el.ended&&el.currentTime>0)el.play().catch(()=>{});
    now+=dt;if(G!==g){g=G;fresh()}
    if(!TEST&&load.length&&(loadT-=dt)<0){loadT=.12;clip(load.shift())}   // the clips that must come at once are fetched early, a few a second
    if(n>g.ev.length)n=g.ev.length;
    while(n<g.ev.length){const e=g.ev[n++];event(e,g.ev[n-2])}
    // the whistle that starts play
    const rep=typeof REP!=='undefined'&&REP;   // a replay lends the match its own scene and restart for a while
    if(!rep){if(phase==='kick'&&g.phase!=='kick'){if(g.period!==period){period=g.period;say(period===1?g.comp?'kickBig':'kick':period===2?'half2':'restart',3,.8)}else if(half(.5))say('restart',2,.7)}
    phase=g.phase;}
    const sc=g.scene&&g.scene.kind;if(!rep&&sc!==scene){scene=sc;if(sc==='leave'&&!g.scene.end)say('leave',2,.8);else if(sc==='back')say('back2',4,1);else if(sc==='card')g.scene.card==='red'?say('red',4,1,['tenMen']):say('yellow',4,1);else if(sc==='sub')say('sub',3,1);else if(sc==='trophy')say(g.scene.c.kind==='cup'?'cupWon':'leagueWon',5,1,['trophy'])}
    const r=g.restart;if(!rep&&r!==restart){restart=r;if(r&&r.kind==='penalty')say('penalty',4,1);else if(r&&r.kind==='freekick'&&Math.hypot(goalX(r.team)-r.x,CY-r.y)<620)say('freekick',2,.6)}
    if(cur&&now>=cur.end){
      const joke=cur.key==='ground'?5:cur.key==='talk'?4:0;   // a conversation is left unfinished only for this much
      if(cur.q.length&&!(pend&&pend.prio>=(joke||cur.prio))&&(joke||!(cur.prio<2&&shot&&now-shot.t<1))){const [v,id]=cur.q.shift();start(id,v,cur.key)}
      else{cur=null;el=null;last=now;idle=1.5+Math.random()*3}}
    if(!cur&&pend){if(now>pend.till)pend=null;else if(now-last>=GAP[pend.prio]*.5){const p=pend;pend=null;last=-99;say(p.key,p.prio,p.h,p.more)}}
    if(!cur&&!pend&&now-last>GAP[1]+idle)run()}
  return {step,stop,say:(k,p,h)=>g&&say(k,p,h),said:say_,get now(){return now},get cur(){return cur}};
})();
