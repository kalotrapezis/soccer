/* The two commentators in the match. voice/index.js (written by tools/commentary.js) has the clips of each moment, this file says when.
   It only reads the match (G), it never changes it. Comm.step(dt) runs once a frame, replays and scenes included.
   prio: 5 goal, end · 4 save, post, red, penalty · 3 card, corner of the match · 2 set pieces, tackles · 1 the run of play · 0 talk */
const Comm=(()=>{
  const GAP=[5,3.6,1.4,.4,0,0],HOT=['goal','goalTheirs','goalLevel','save','wood','near','shoot','cross','penalty','kick','intro','helloDay','helloNight','helloWet'],TIMELY={shoot:1,cross:1,rush:1};
  let g=null,n=0,now=0,cur=null,pend=null,last=0,idle=0,bag={},el=null,phase='',scene=null,restart=null,period=0,shot=null,lost=[],seen={},talked=0,load=[],loadT=0;
  // a name and what he does, two clips joined into one (the user, 2026-12-26). JOIN: s of silence between them. REST: s between two such lines, in the run of play and at a moment that counts
  const JOIN=.07,REST=[12,7],BIG=/^(shoot|head|score|saved|miss|cross|gkSave|sub|down)$/,raw={};let opens=0,wo=null,fri=0,nmT=-99,nmL=null,car={p:null,x:0},hurt=[-99,-99],subP=null,url=null;
  const told={};   // how many openings they have talked over at each ground
  const say_=[];   // what was said, for the tests: [s, moment, voice]
  const K=()=>COMM[OPT.clang===1?'en':'el'];   // the language of the commentary, «Ρυθμίσεις» → «Ήχος»
  const live=()=>typeof COMM!=='undefined'&&typeof OPT!=='undefined'&&OPT.comm===0&&OPT.vcomm>0;
  const vol=()=>(OPT.vcomm/100)**1.5;
  // two players in turn, the clips wait as bytes: Chrome on a phone or tablet opens only 40 sounds, and forty lines of the first voice left none for the second (the user's tablet, 2026-12-27)
  const au=[new Audio(),new Audio()];let ai=0;
  const sound=b=>{if(url)URL.revokeObjectURL(url);url=b.size?URL.createObjectURL(b):null;const e=au[ai^=1];e.src=url||b;e.volume=vol();return e};   // b: a Blob, or an address
  function draw_(k,list){const key=OPT.clang+k;   // every clip of the list once before any comes again, and never the same twice in a row
    let b=bag[key];if(!b||!b.a.length){const a=list.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}
      if(b&&a.length>1&&a[a.length-1]===b.l)a.unshift(a.pop());b=bag[key]={a,l:b&&b.l}}
    return b.l=b.a.pop()}
  function hush(){if(el){const e=el;let v=e.volume;const f=()=>{v-=.25;if(v<=0){e.pause();e.volume=0}else{e.volume=v;setTimeout(f,25)}};f();el=null}}
  // the names need fetch and a decoder. Opened as a file, or without them, no name is ever ready and the older lines are said
  function get(id){if(raw[id]===undefined){raw[id]=null;fetch('voice/'+id+'.ogg').then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(b=>raw[id]=b).catch(()=>{})}}
  const ready=id=>COMM.d[id]>0&&(TEST||!!raw[id]);
  const pcm=id=>new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,1,48000).decodeAudioData(raw[id].slice(0)).then(b=>{const x=b.getChannelData(0),q=v=>Math.abs(v)<.006;let i=0,j=x.length;while(i<j&&q(x[i]))i++;while(j>i&&q(x[j-1]))j--;return x.subarray(i,j)});
  // both clips and the short silence as one WAV: pause, volume and end work as for any other clip, and the joint cannot slip on a slow machine
  const join=(n,a)=>Promise.all([pcm(n),pcm(a)]).then(([x,y])=>{const at=x.length+Math.round(JOIN*48000),N=at+y.length,h=new DataView(new ArrayBuffer(44+N*2)),w=(o,t)=>[...t].forEach((c,i)=>h.setUint8(o+i,c.charCodeAt(0))),u=(o,v)=>h.setUint32(o,v,true);
    w(0,'RIFF');u(4,36+N*2);w(8,'WAVEfmt ');u(16,16);u(20,0x10001);u(24,48000);u(28,96000);u(32,0x100002);w(36,'data');u(40,N*2);
    const put=(z,o)=>{for(let i=0;i<z.length;i++)h.setInt16(44+(o+i)*2,Math.max(-1,Math.min(1,z[i]))*32767,true)};put(x,0);put(y,at);return new Blob([h.buffer],{type:'audio/wav'})});
  // a clip that starts late (first time from the network, a slow machine) ends late: the next one waits for it. If its moment is over before it could start, it is not heard at all
  function play(e,len,c){const tail=c.q.length?.18:0,p=e.play();if(p)p.then(()=>{if(el!==e)e.pause();else if(cur===c)cur.end=now+len+tail}).catch(()=>{})}
  function start(id,v,key){if(Array.isArray(id)){const [n,a]=id,c=cur,t1=now+COMM.d[n]+JOIN;nmT=now;nmL=n;if(key[0]!=='@')key='@score';say_.push([+now.toFixed(1),key,v,n],[+t1.toFixed(1),key,v,a]);cur.end=t1+COMM.d[a]+(cur.q.length?.18:0);
      if(!TEST){el=null;join(n,a).then(b=>{if(cur!==c)return;el=sound(b);play(el,COMM.d[n]+JOIN+COMM.d[a],c)}).catch(()=>{raw[n]=null;if(cur===c&&!el){cur.q=[];cur.end=now}})}return}
    say_.push([+now.toFixed(1),key,v,id]);cur.end=now+COMM.d[id]+(cur.q.length?.18:0);
    if(!TEST){el=sound(raw[id]?new Blob([raw[id]],{type:'audio/ogg'}):'voice/'+id+'.ogg');play(el,COMM.d[id],cur)}}
  function begin(key,prio,q){if(cur)hush();cur={key,prio,q};const [v,id]=cur.q.shift();start(id,v,key)}
  // h = how often Howard answers; more = moments that follow in the same breath
  function say(key,prio,h,more){
    const m=K().m[key];if(!m){if(TEST)throw Error('no commentary for '+key);return}
    // nobody is cut in the middle of a sentence (the user, 2026-12-26): the moment waits for its end. A shot is then told as something that was
    if(cur||now-last<GAP[prio]){if(key==='shoot')key='shotWas';if(prio>=2&&!TIMELY[key]&&(!pend||prio>=pend.prio))pend={key,prio,h,more,till:now+(cur&&/^(ground|friday)$/.test(cur.key)?15:prio>3?10:prio>2?6:2.5)};return}
    const q=[];for(let k of [key,...(more||[])]){if(Array.isArray(k)){q.push(...k);continue}if(k==='intro'&&K().i.includes(q[0][1])){if(!wo)continue;k='walkout'}const c=K().m[k];const i=draw_(k+'s',c.s),a=fri===2?[]:c.r&&c.r[i]||c.h;q.push(['s',i]);if(a.length&&Math.random()<(h??.7))q.push(['h',draw_(k+'h'+(c.r?i:''),a)])}   // r: the answers that belong to this line
    if(pend&&pend.prio<=prio)pend=null;begin(key,prio,q)}
  // «Ο Σπύρος…» «πετάει προωθημένη!», now and then with an answer. null: no clip of this name (the foreign leagues), or not here yet
  function nameQ(p,act){const n=p&&p.m&&K().n[p.m.name],A=K().a[act];if(!n||!ready(n))return null;const i=draw_('@'+act,A.s),r=A.r[i];if(!ready(i))return null;return [['s',[n,i]],...(r&&!(fri===2||fri&&act==='switch')&&half(.6)?[['h',draw_('@h'+i,r)]]:[])]}
  // only at the moment itself: if they are talking, or something waits, or a name was just said, the caller says the older line instead. c: how often
  function by(p,act,prio,c){const big=BIG.test(act);if(cur||pend||now-last<GAP[prio]||now-nmT<REST[+big]||!half(c)||!p||!big&&now-nmT<60&&K().n[p.m.name]===nmL)return false;const q=nameQ(p,act);if(!q)return false;begin('@'+act,prio,q);return true}
  const man=(t,no)=>{const m=t.roster.find(m=>m.no===no);return m&&{m}};
  const once=(key,s)=>now-(seen[key]??-99)>s&&(seen[key]=now,true),half=p=>Math.random()<p;
  const mine=()=>{const h=g.teams.filter(t=>t.human!=null);return h.length===1?h[0]:null};   // one side played by people: they are with it. Two or none: they are with whoever does well
  const other=t=>g.teams[1-t.i];
  const late=()=>g.period===2&&g.clock<g.mins*30*.2||g.period===4;
  function stand(){if(g.teams[0].players.filter(p=>!p.off).length!==g.teams[1].players.filter(p=>!p.off).length&&half(.35))return 'tenMen';const t=mine();if(!t||!t.score&&!other(t).score||t.score===other(t).score)return late()?'lateLevel':'level';const up=t.score>other(t).score;return late()?up?'lateUp':'lateDown':up?'up':'down'}
  function event(e,prev){
    const t=e.team!=null?g.teams[e.team]:null,us=mine(),k=e.type;
    if(k==='goal'){const lv=g.teams[0].score===g.teams[1].score;const q=g.goals[g.goals.length-1],nq=q&&!q.og&&half(.65)&&nameQ({m:{name:q.name}},'score');say(us&&t!==us?'goalTheirs':lv?'goalLevel':'goal',5,.9,nq?[nq]:us&&t!==us?null:['celeb']);lost=[]}
    else if(k==='shot'){const b=g.ball;shot={t:now,team:t,p:b.by};if(by(b.by,g.ev.slice(-6).some(x=>/^(diving-)?header$/.test(x.type)&&e.t-x.t<.1)?'head':'shoot',3,.5));else if(Math.hypot(goalX(t)-b.x,CY-b.y)>260&&half(.6))say('shoot',3)}
    else if(k==='save'){const big=['dive-catch','parry','fingertip','tip'].includes(e.kind),sh=shot&&shot.team!==t&&now-shot.t<5&&shot.p,w=sh&&half(big?.4:.2);
      if(e.kind!=='block'&&!by(w?sh:t.players[0],w?'saved':big?'gkSave':'gkHold',big?4:3,.45))say(big?'save':'easy',['catch','hug'].includes(e.kind)?3:4,.7)}
    else if(k==='post'||k==='bar')say('wood',4,.8);
    else if(k==='goal-kick'){if(shot&&now-shot.t<4&&shot.team!==t&&prev&&prev.type==='out'){const y=Math.abs(prev.oy),near=y<GH+50&&prev.oz<BAR+45,wild=y>GH+240||prev.oz>BAR+130;if(wild||!by(shot.p,'miss',3,.35))say(near?'near':wild?'wild':'wide',near?4:3,.8)}else if(half(.4))say('out',2,.3);shot=null}
    else if(k==='throw-in'){if(half(.3))say('out',2,.4)}
    else if(k==='corner')say('corner',3,.5);
    else if(k==='foul'){if(g.adv);else if(e.card)say('foulHard',3,.6);else if(!e.box)say('foul',3,.6)}
    else if(k==='card'){if(e.card!=='red'&&!g.closeups)say('yellow',3,.8)}   // with close-ups on, at the close-up of the card
    else if(k==='sent-off'){if(!g.closeups)say('red',4,.9,['tenMen'])}
    else if(k==='advantage')say('advantage',3,.6);
    else if(k==='advantage-back')say(say_.some(x=>x[1]==='advantage'&&now-x[0]<9)?'advantageBack':'foul',3,.5);   // only if they had said «play on»
    else if(k==='penalty'&&e.scored!=null)say(e.scored?'penIn':'penMiss',4,.5);
    else if(k==='offside')say('offside',3,fri?0:.5);   // his Friday joke is for the other matches
    else if(k==='sub-on'&&now-hurt[e.team]<60){hurt[e.team]=-99;say('hurtSub',3,.8)}
    else if(k==='sub'||k==='sub-on'){if(k==='sub-on')subP=man(t,e.in);if(k==='sub-on'&&!g.closeups&&by(subP,'sub',2,.6));else if(!g.closeups&&once('sub',25))say('sub',2,.5)}
    else if(k==='cross'){const b=g.ball,l=t.passLand||b,d=Math.hypot(l.x-b.x,l.y-b.y),box=Math.abs(goalX(t)-l.x)<PBD+60&&Math.abs(l.y-CY)<PBH;   // a high ball anywhere on the pitch has this event
      if(e.lofted==='loft')by(b.by,'through',2,.7);else if(!box)d>450&&by(b.by,Math.abs(l.y-b.y)>560?'switch':'long',2,.6);else if(!by(b.by,'cross',3,.5)&&half(.6))say('cross',3)}
    else if(k==='pass'){const b=g.ball,q=t.passTo;if(e.through)by(b.by,'through',2,.6);else if(q&&!e.keeper&&Math.abs(q.y-b.y)>560)by(b.by,'switch',2,.6);else if(q&&!e.keeper&&(q.x-b.x)*t.dir>450)by(b.by,'long',2,.6)}
    else if(k==='rush'){if(once('rush',40))say('rush',3,.4)}
    else if(k==='tackle'){const b=g.ball;if(e.won&&by(t.players.filter(p=>p.won&&!p.off).sort((p,q)=>Math.hypot(p.x-b.x,p.y-b.y)-Math.hypot(q.x-b.x,q.y-b.y))[0],'tackle',2,.5));else if(e.won&&half(.7))say('tackle',2,.5)}
    else if(k==='steal'||k==='block-pass'){const l=t&&other(t);lost=lost.filter(x=>now-x.t<50);lost.push({t:now,l});
      if(l&&(!us||l===us)&&lost.filter(x=>x.l===l).length>=4&&once('again',60))say('again',2,.8);else if(k==='steal'&&g.ball.owner&&g.ball.owner.team===t&&by(g.ball.owner,'steal',1,.5));else if(half(.5))say('steal',1,.4)}
    else if(k==='heavy-touch'){if(once('heavy',30))say('heavy',1,.6)}
    else if(k==='feint-won'){const o=g.ball.owner||g.ball.by;if(o&&o.team===t&&by(o,'dribble',2,.5));else if(once('trick',20))say('trick',2,.5)}
    else if(k==='trick-lost'){if(once('trickLost',30))say('trickLost',2,.8)}
    else if(k==='clear-header')by(g.ball.by,'head',1,.6);
    else if(k==='clearance'){if(by(g.ball.by,'clear',1,.5));else if(half(.5))say('clear',1,.3)}
    // somebody is hurt. kind 'light' or 'serious'; without a kind it is the scene of 2026-12-25: he cannot go on
    else if(k==='injury'){const bad=e.kind!=='light';if(bad)hurt[e.team]=now;if(!by(man(t,e.no),'down',bad?4:3,.5))say(bad?'hurtBad':'hurtLight',bad?4:3,.9,bad&&!e.kind?['hurtTime']:null)}
    else if(k==='inj-spray')say('spray',3,.8);
    else if(k==='inj-limp')say('limp',3,.8);
    else if(k==='inj-back')say('hurtBack',3,.9);
    else if(k==='stretcher'){hurt[e.team]=now;say('stretcher',4,.9)}
    else if(k==='hospital')say('hospital',4,1,['hurtTime']);
    else if(k==='inj-ten')say(t.players.filter(p=>p.off).length>1?'tenMen':t.subsLeft>0?'tenNow':'hurtTen',3,.8);
    else if(k==='added')say('added',3,.5);
    else if(k==='half-time')say('halftime',5,.8);
    else if(k==='extra-time')say('extra',5,1);
    else if(k==='full-time'){const [a,b]=g.teams,w=a.score===b.score?null:a.score>b.score?a:b,d=Math.abs(a.score-b.score);say(!w?'drawn':us&&w!==us?'loss':d>=3?'bigwin':'win',5,1,[fri===2?K().f.bye:(g.env||{}).time?'leaveNight':'leaveDay'])}
  }
  function run(){   // nothing has happened: the run of play
    const b=g.ball,t=g.possTeam,o=b.owner;
    if(g.phase!=='play'){if(once('talk',35)&&g.phase==='set')talk();return}
    if(!t||!o||o.gk)return;
    const d=Math.abs(goalX(t)-b.x),side=Math.abs(b.y-CY);
    if(++talked%4===0){if(d>1000&&once('talk',40))return talk();return say(stand(),1,.7)}
    const e=g.env||{},sky=e.weather===4?'snow':e.weather>1?'rain':e.weather===0&&!e.time?'sun':null;   // the weather, now and then
    if(sky&&talked%4===2&&d>700&&once('sky',45))return say(sky,1,.8);
    if(by(o,'ball',1,.45))return;
    if(d<560)return say('danger',1,.25);
    if(side>430&&d<1100)return say('wing',1,.35);
    say(d<1050?'mid':'pass',1,.5)}
  // what they say while the ground is shown (the user, 2026-12-26): the one word about it, next time the other
  const ground=()=>{const st=(g.env||{}).stadium,k=OPT.clang+'-'+st,c=K().g&&K().g[st];told[k]=told[k]==null?Math.random()*2|0:1-told[k];return c?c[told[k]?'talk':'hi'].slice():null}
  function talk(){if(fri===2)return;const i=draw_('talk',K().talk.map((_,i)=>i));begin('talk',0,K().talk[i].slice())}
  function stop(){hush();cur=pend=null}
  function fresh(){stop();n=g.ev.length;for(const e of g.ev)if(e.type!=='kick-off')n=Math.min(n,g.ev.indexOf(e));last=now-9;idle=0;phase=scene=restart=null;period=0;shot=null;lost=[];seen={};talked=0;nmL=null;nmT=-99;car={p:null,x:0};hurt=[-99,-99];
    const e=g.env||{},k=e.weather>1?'helloWet':e.time?'helloNight':'helloDay';   // weather 0 sun, 1 clouds, 2 rain, 3 storm, 4 snow; time 0 day, 1 evening, 2 night
    // every second match opens with who they are, the first one always (the user, 2026-12-27). Now and then it is Friday: he leaves before the end, and she says goodbye alone. g.friday: for the tests
    wo=g.scene&&g.scene.kind==='walkout'?g.scene:null;fri=+(g.friday??Math.random()<1/8);const hi=!fri&&opens++%2&&wo&&ground();load=[];
    if(fri)begin('friday',4,K().f.hi.slice());else if(hi)begin('ground',4,hi);   // 4: a joke needs its end, the kick-off waits for it
    else say(k,3,1,['intro']);
    for(const h of HOT)if(h.slice(0,5)!=='hello'||h===k){const m=K().m[h];load.push(...m.s,...m.h,...Object.values(m.r||{}).flat())}
    for(const a of Object.values(K().a))load.push(...a.s);for(const t of g.teams)for(const m of t.roster)if(K().n[m.name])load.push(K().n[m.name])}   // only the men of the two teams
  function step(dt){
    if(!live()||mode!=='match'||!G||G.auto&&!TEST||G.practice){if(cur)stop();g=null;return}
    if(G.paused){if(el&&!el.paused)el.pause();return}
    if(el&&el.paused&&cur&&!el.ended&&el.currentTime>0)el.play().catch(()=>{});
    now+=dt;if(G!==g){g=G;fresh()}
    if(!TEST&&load.length&&(loadT-=dt)<0){loadT=.12;get(load.shift())}   // the clips that must come at once are fetched early, a few a second
    if(n>g.ev.length)n=g.ev.length;
    while(n<g.ev.length){const e=g.ev[n++];event(e,g.ev[n-2])}
    // the whistle that starts play
    const rep=typeof REP!=='undefined'&&REP;   // a replay lends the match its own scene and restart for a while
    if(!rep){if(phase==='kick'&&g.phase!=='kick'){if(g.period!==period){period=g.period;say(period===1?g.comp?'kickBig':'kick':period===2?'half2':'restart',3,.8)}else if(half(.5))say('restart',2,.7)}
    phase=g.phase;
    const o=g.ball.owner;if(o&&o!==car.p)car={p:o,x:o.x};else if(o&&!o.gk&&g.phase==='play'&&(o.x-car.x)*o.team.dir>170){car.x=1e6*o.team.dir;by(o,'run',1,.6)}}   // eight and a half metres forward with it: a run, told once
    const sc=g.scene&&g.scene.kind;if(!rep&&sc!==scene){scene=sc;
      if(wo&&!sc){if(wo.t<wo.dur&&cur&&/^(ground|hello)/.test(cur.key)){const m=K().m.intro,j=cur.q.findIndex(x=>m.s.includes(x[1]));if(j>=0)cur.q.splice(0,j);else if(cur.key==='ground'){const i=draw_('intros',m.s);cur.q=[['s',i],['h',draw_('introh'+i,m.r[i])]]}else cur.q=cur.q.filter(x=>x[0]==='h').slice(0,1)}wo=null}   // skipped: no more about the ground or the tunnel, only who they are
      if(sc==='leave'&&!g.scene.end)say('leave',2,.8);else if(sc==='back')say('back2',4,1);else if(sc==='card')g.scene.card==='red'?say('red',4,1,['tenMen']):say('yellow',4,1);else if(sc==='sub'){if(!by(subP,'sub',3,.6))say('sub',3,1)}else if(sc==='trophy')say(g.scene.c.kind==='cup'?'cupWon':'leagueWon',5,1,['trophy'])}
    const r=g.restart;if(!rep&&r!==restart){restart=r;if(r&&r.kind==='penalty')say('penalty',4,1);else if(r&&r.kind==='freekick'&&Math.hypot(goalX(r.team)-r.x,CY-r.y)<620)say('freekick',2,.6)}
    if(cur&&now>=cur.end){
      const joke=/^(ground|friday|hello.*)$/.test(cur.key)?5:cur.key==='talk'?4:0;   // a conversation is left unfinished only for this much
      if(cur.q.length&&!(pend&&pend.prio>=(joke||cur.prio))&&(joke||!(cur.prio<2&&shot&&now-shot.t<1))){const [v,id]=cur.q.shift();start(id,v,cur.key)}
      else{cur=null;el=null;last=now;idle=1.5+Math.random()*3}}
    if(!cur&&pend){if(now>pend.till)pend=null;else if(now-last>=GAP[pend.prio]*.5){const p=pend;pend=null;last=-99;say(p.key,p.prio,p.h,p.more)}}
    if(fri===1&&!cur&&!pend&&g.phase==='play'&&now-last>1&&g.period===2&&g.clock>9&&g.clock<Math.max(16,g.mins*6)){fri=2;begin('friday',4,K().f.go.slice())}
    if(!cur&&!pend&&now-last>GAP[1]+idle)run()}
  return {step,stop,join,get,say:(k,p,h)=>g&&say(k,p,h),said:say_,get now(){return now},get cur(){return cur}};
})();
