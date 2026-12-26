// Tricks, defending, clashes: percentages of staged duels. Scale 20 px = 1 m. Only measures.
// ?p=trick | row | pass | cputrick | cpurow | tackle | late | clash | grass | match   which part
// &from=0&n=100   tries (seeds) of every combination      &k=0&of=1   shard: only the combinations with number % of === k
// &name=<regex>   only the combinations whose name fits
// &show=<text>&seed=<i>   the combination whose name contains the text, that one try, printed step by step
// a line: name <tab> tries <tab> sums (counts, or sums to divide by the tries); lines of shards can be added. FIND lines: something that should not happen, with its seed
const PART=Q.get('p')||'trick',FROM=+Q.get('from')||0,N=+Q.get('n')||100,K=+Q.get('k')||0,OF=+Q.get('of')||1,SHOW=Q.get('show'),ONE=Q.get('seed'),T0=performance.now();
const U=(i,k)=>{const x=Math.sin(i*127.1+k*311.7)*43758.5453;return x-Math.floor(x)},RR=(i,k,a,b)=>a+(b-a)*U(i,k);   // the scene's own chance: the same in both versions
const DT=1/60,RES=new Map(),FIND={};let CUR='',LOG=[];
const add=(name,o,n=1)=>{const r=RES.get(name)||{n:0,s:{}};r.n+=n;for(const k in o)r.s[k]=(r.s[k]||0)+(+o[k]||0);RES.set(name,r)};
const find=(kind,txt)=>{const f=FIND[kind]=FIND[kind]||{n:0,ex:[]};f.n++;if(f.ex.length<6)f.ex.push(CUR+' '+txt)};
const say=s=>{if(SHOW)LOG.push(G.t.toFixed(2)+' '+s)};
// the watch: every foul and fall with the distance to the other man, and two men on their feet inside each other
let FL=[],PASSTHRU=null;// the gap (m) between the two drawn bodies at this moment, limb to limb
const SK=new Map(),B0=bodyPose;bodyPose=function(o,...a){const r=B0(o,...a);SK.set(o,Float64Array.from(BSK));return r};
const LIMB=[['hipL','knL'],['knL','anL'],['anL','toL'],['hipR','knR'],['knR','anR'],['anR','toR'],['shL','elL'],['elL','wrL'],['shR','elR'],['elR','wrR'],['spine','head']].filter(l=>l.every(k=>BP[k]!=null));
function drawnGap(o,v){SK.clear();updateCam(1);draw();const A=SK.get(o),C=SK.get(v);if(!A||!C)return null;const pts=S=>LIMB.flatMap(([i,j])=>[0,.25,.5,.75,1].map(u=>[0,1,2].map(h=>S[3*BP[i]+h]*(1-u)+S[3*BP[j]+h]*u))),a=pts(A),c=pts(C);let m=9;for(const x of a)for(const y of c)m=Math.min(m,Math.hypot(x[0]-y[0],x[1]-y[1],x[2]-y[2]));return Math.max(0,m-.12)}   // .12: two half limbs
const F0=foul;foul=function(o,v,k){const d=dist(o,v)/20,g=d>1.05?drawnGap(o,v):0,n=G.ev.length;F0(o,v,k);const c=G.ev.slice(n).find(e=>e.type==='card');FL.push({o,v,k,d,card:c?c.card:null});add('ALL fouls '+k,{d,far:d>1.3,air:g>.3,gapSum:g||0,noDraw:g==null,byPerson:o.team.human!=null,yellow:c&&c.card==='yellow',red:c&&c.card==='red'});if(d>1.3||g>.3)find('foul, nobody touched'+(g>.3?' (drawn too)':' (only by the middles)'),(o.team.human!=null?'person ':'computer ')+k+' '+d.toFixed(2)+' m, drawn gap '+(g==null?'?':g.toFixed(2))+(c?' '+c.card:''));say('ΦΑΟΥΛ '+k+' '+d.toFixed(2)+' m '+(c?c.card:''))};
const up=p=>!p.off&&!(p.stun>0)&&!(p.fallT>0)&&!(p.lunge>0)&&!hops(p)&&!p.diving&&!(p.gk);
function stepW(){const e0=G.ev.length;simStep(DT);
  for(const e of G.ev.slice(e0)){if(SHOW)say('  '+JSON.stringify(e));
    if(e.type==='fall'){const p=G.teams[e.team].players.find(q=>q.m.no===e.no),q=p&&G.teams[1-e.team].players.filter(q=>!q.off).sort((a,c)=>dist(a,p)-dist(c,p))[0],d=q?dist(p,q)/20:99;add('ALL falls '+e.why,{d,far:d>1.3});if(d>1.3&&e.why!=='over')find('fall, nobody near',e.why+' '+d.toFixed(2)+' m')}}
  if(G.phase!=='play')return;
  for(let i=0;i<G.all.length;i++)for(let j=i+1;j<G.all.length;j++){const a=G.all[i],c=G.all[j];if(Math.abs(a.x-c.x)>7||Math.abs(a.y-c.y)>7){continue}const key=a.team.i*20+a.k+'-'+(c.team.i*20+c.k);
    if(dist(a,c)<7&&up(a)&&up(c)){const r=PASSTHRU[key]=PASSTHRU[key]||{t:-9,n:0};r.n=G.t-r.t<.02?r.n+1:1;r.t=G.t;if(r.n===3){add('ALL through each other',{});find('bodies through each other',(a.team===c.team?'mates ':'opponents ')+(a.biT>0||c.biT>0?'(body in) ':'')+(a.mk||c.mk?'(trick) ':'')+'at '+G.t.toFixed(2)+' s')}}}
}
// three mates of the defender far behind, standing: without cover every foul is the last man's red
const cover=(t,x,D,y)=>{const l=t.players.slice(6,9);l.forEach((q,k)=>{q.off=false;man(q,PRO(75));place(q,clamp(x+D*(430+k*60),L+30,R-30),clamp(y+(k-1)*90,PT+30,B-30),0,0,D>0?Math.PI:0);if(!G.all.includes(q))G.all.push(q)});SCR=l.map(p=>({p,f:()=>[0,0]}))};
const reset=()=>{FL=[];PASSTHRU={};G.walks=false;game.input();TAPS.length=0};
const other=o=>o.team===G.teams[0]?G.teams[1]:G.teams[0];
const man=(p,at)=>{striker(p,at);p.energy=p.fit=1;return p};
const place=(p,x,y,vx,vy,f)=>{Object.assign(p,{x,y,vx,vy,stun:0});setFace(p,f)};
// scripted men: they want this velocity, whatever the computer thinks
let SCR=[];const M0=move;move=function(dt){for(const s of SCR)if(!(s.p.stun>0)){const v=s.f();s.p.wx=v[0];s.p.wy=v[1];s.p.sprint=false}M0(dt)};
let CARRY=null;const C0=carrier;carrier=function(p,t,dt){if(CARRY&&CARRY(p,t,dt))return;C0(p,t,dt)};
const tail=()=>{const m=G.teams[0].sel,b=G.ball,o=b.owner;return 'μπάλα '+(o?(o.team.i?'υπολογιστή ':'ανθρώπου ')+o.m.no:'ελεύθερη')};

// what took the ball off p: the last thing that happened before it was theirs
const lostBy=(E,p)=>{const l=E.filter(e=>['steal','challenge','leg-poke','tackle','body-in','trick-lost','block-carrier','fall','knee','stagger','stumble','first-touch','fifty','heavy-touch','big-touch','push'].includes(e.type)&&!(e.won===false)).pop();return {['by_'+(l?l.type:'nothing')]:1}};
// ---------- 1: one man against one, a person's sharp turn ----------
const dirOf=a=>({x:Math.cos(a),y:Math.sin(a)});
// when: early / on / late / none (runs straight at him). f: how many seconds before the man is there, by eye
const WHEN={early:[58,.33],on:[38,.15],late:[17.5,.045]};
const near=(d,c,w,j=1)=>d<=Math.max(WHEN[w][0],20+c*WHEN[w][1]*j);
function duel(i,sk,dk,lv,when){
  let p,q;lab6(700000+i,(a,b)=>[p=a.players[9],q=b.players[3]],{level:lv});reset();const t=G.teams[0],D=t.dir;man(p,PRO(sk));man(q,PRO(dk));
  const x=ownX(t)+D*PL*[.36,.48,.6,.72][i%4],y=CY+RR(i,1,-420,420),gap=RR(i,2,150,240),off=RR(i,3,-30,30),spr=U(i,4)<.5,A=[70,90,120][i%3]*DEG,v0=spr?190:130;
  place(p,x,y,D*v0,0,D>0?0:Math.PI);place(q,x+D*gap,y+off,0,0,D>0?Math.PI:0);take(p);p.hold=0;ballStep(0);t.sel=p;
  const sg=(Math.abs(off)>8?-Math.sign(off):i%2?1:-1)*(y>B-160?-1:y<PT+160?1:1),e0=G.ev.length;let on=0,res='held',tq=null,k=0,own0=0;
  for(;k<330;k++){const d=dist(p,q),c=closing(p,q);
    if(!on&&when!=='none'&&near(d,c,when)&&(q.x-p.x)*D>0){on=k||1;say('στροφή στα '+(d/20).toFixed(2)+' m, πλησιάζουν '+(c/20).toFixed(1)+' m/s')}
    const tn=on&&k-on<22,a=on?tn?A:35*DEG:clamp((q.y-p.y)/90,-.35,.35)*sg*0+0;
    game.input(on?{x:D*Math.cos(a),y:sg*Math.sin(a),sprint:spr&&!tn}:{x:D,y:clamp((q.y-p.y)/80,-.3,.3),sprint:spr});stepW();
    if(SHOW&&k%6===0)say('απόσταση '+(dist(p,q)/20).toFixed(2)+' μπροστά του '+((p.x-q.x)*D/20).toFixed(2)+' '+tail()+' κόλπο '+(p.mk||'-')+' cm '+(q.cmT>0?q.cmT.toFixed(2):'-'));
    if(FL.length){res=FL[0].o===q?'foul':'foulby';break}
    if(G.phase!=='play'){res='out';break}
    if(G.ball.owner===q||!G.ball.owner&&G.ball.lastTeam===q.team&&dist(q,G.ball)>120){res='lost';break}
    if(G.ball.owner===p&&(p.x-q.x)*D>30){res='past';break}
    if(on&&k-on>150)break}
  const E=G.ev.slice(e0),m=E.find(e=>e.type==='move'),how=res==='lost'?lostBy(E,p):{},name=['δεξ '+sk,'αμυν '+dk,'επίπ '+lv,when].join(' · ');game.input();
  if(!on&&when!=='none'&&res==='held')return;   // the moment never came
  add('1 '+name,{past:res==='past',lost:res==='lost'||res==='out',foul:res==='foul',held:res==='held',trick:!!m,sold:E.some(e=>e.type==='feint-won'),turned:on>0,tqE:m&&m.tq===-1,tqO:m&&m.tq===0,tqL:m&&m.tq===1,bad:E.some(e=>e.type==='trick-lost'),...how,tLost:res==='lost'&&on?(k-on)/60:0});say('=> '+res)}

// ---------- 2: trick after trick against a whole team ----------
// both teams in shape, the man with the ball stands still for 1.5 s and nobody comes nearer than 9 m; then it begins
function full(i,ti,sk,lv,at=75){
  game.start({level:lv,mins:5,seed:710000+i,auto:true});reset();G.phase='play';G.kickPending=null;const t=G.teams[ti],o=opp(t),D=t.dir;for(const u of G.teams)for(const q of u.players)if(!q.gk)man(q,PRO(at));
  const p=t.players[[6,7,8,9,10][i%5]];man(p,PRO(sk));const x=ownX(t)+D*PL*RR(i,1,.38,.6),y=CY+RR(i,2,-400,400);take(p);
  for(let k=0;k<90;k++){Object.assign(p,{x,y,vx:0,vy:0});setFace(p,D>0?0:Math.PI);p.hold=.1;p.charging=p.req=null;if(G.ball.owner!==p)take(p);ballStep(0);G.phase='play';for(const q of o.players){const d=dist(q,p);if(!q.gk&&d<180){q.x=p.x+(q.x-p.x)/(d||1)*180;q.y=p.y+(q.y-p.y)/(d||1)*180}q.stealT=G.t+.2}simStep(DT)}
  FL=[];p.energy=1;p.hold=0;p.trk=p.mvC=0;p.mvL=-9;return p}
const foes=p=>opp(p.team).players.filter(q=>!q.gk&&!q.off).sort((a,c)=>dist(a,p)-dist(c,p));
const lane=(p,m)=>!opp(p.team).players.some(q=>!q.off&&!(q.stun>0)&&segDist(q,p,m)<26&&((q.x-p.x)*(m.x-p.x)+(q.y-p.y)*(m.y-p.y))>0);
const freeMates=p=>p.team.players.filter(m=>m!==p&&!m.gk&&!m.off&&!(m.stun>0)&&dist(m,p)>90&&dist(m,p)<600&&!opp(p.team).players.some(q=>!q.off&&dist(q,m)<80)&&lane(p,m)&&(m.x-ownX(p.team))*p.team.dir<=offLine(p.team));
// what stands round him now
const round=(p,s)=>{const f=foes(p),l=f.map(q=>dist(q,p)/20),m=freeMates(p),D=p.team.dir;return {['n3'+s]:l.filter(d=>d<3).length,['n5'+s]:l.filter(d=>d<5).length,['d1'+s]:l[0],['d2'+s]:l[1],['d3'+s]:l[2],['free'+s]:m.length>0,['fwd'+s]:m.some(q=>(q.x-p.x)*D>40)}};
// a person who goes at the next man in front, a sharp turn when somebody is about to reach him, always for the goal. Returns the arrow; his eye is a little off each time
function dribbler(p,i){const st={k:0,on:-99,sg:1,n:0,last:-99};
  return ()=>{const D=p.team.dir,k=st.k++,gx=goalX(p.team),f=foes(p).filter(q=>!(q.stun>0)),q=f.find(q=>dist(q,p)<140&&closing(p,q)>-20&&!(q.cmT>0))||null;
    let goalA=Math.atan2(CY-p.y,gx-p.x);const tn=k-st.on;
    if(tn<20)return {...dirOf(st.a),sprint:false};
    if(tn>34&&q&&G.ball.owner===p&&!p.mk&&near(dist(p,q),closing(p,q),'on',RR(i*31+st.n,9,.6,1.7))){   // the turn: away from him and from the next man, square to where he runs
      const a0=Math.atan2(q.y-p.y,q.x-p.x),o=[a0+Math.PI/2*1.05,a0-Math.PI/2*1.05].map(a=>{const X=p.x+Math.cos(a)*70,Y=p.y+Math.sin(a)*70;return {a,s:Math.min(200,...f.filter(g=>g!==q).map(g=>hyp(g.x-X,g.y-Y)))+40*Math.cos(angD(a,goalA))-(Y<PT+40||Y>B-40?200:0)}}).sort((a,c)=>c.s-a.s)[0];
      st.on=k;st.a=o.a;st.n++;say('στροφή '+st.n+' για τον '+q.m.no+' στα '+(dist(p,q)/20).toFixed(2)+' m');return {...dirOf(st.a),sprint:false}}
    if(tn<34)goalA=st.a+clamp(angD(goalA,st.a),-.9,.9);   // then diagonally past him
    return {...dirOf(goalA),sprint:!q&&p.energy>.4}}}
// the tricks of p, one after the other: what came of each a second later
function follow(name,p,drive,{T=600,stop}={}){
  const t=p.team,L=[];let last=p.mvL,end='τέλος χρόνου',k=0,x0=p.x,ti=G.t,lostT=0;
  for(;k<T;k++){if(drive)game.input(drive());stepW();const b=G.ball;
    if(p.mvL!==last&&p.mvL>0){last=p.mvL;const f=p.mq||foes(p)[0];L.push({t:G.t,q:f,a:round(p,'a'),w0:G.ev.length});say('κόλπο '+L.length+' '+(p.mk||''))}
    for(const m of L){const age=G.t-m.t;if(!m.b&&age>=1){m.b=round(p,'b');m.away=dist(m.q,p)>50;m.kept=b.owner===p||!b.owner&&b.lastTeam===t}if(!m.c&&age>=2)m.c=round(p,'c')}
    if(SHOW&&k%15===0){const r=round(p,'');say(tail()+' · 3 μ '+r.n3+' 5 μ '+r.n5+' · 2ος '+r.d2.toFixed(1)+' 3ος '+r.d3.toFixed(1)+' ελεύθερος '+r.free+' x '+((p.x-x0)*t.dir/20).toFixed(1))}
    if(FL.length){end=FL[0].v===p?'φάουλ υπέρ':'φάουλ';break}
    if(G.phase!=='play'){end=G.phase==='goal'?'γκολ':'άουτ';break}
    if(b.owner&&b.owner.team!==t){end='την έχασε';break}
    if(b.owner&&b.owner!==p){end='συμπαίκτης';break}
    if(b.kind==='shot'&&!b.owner){end='σουτ';break}
    if(hyp(goalX(t)-p.x,CY-p.y)<230){end='έφτασε στην περιοχή';break}
    if(stop&&stop(L))return {L,end:'stop'}}
  const lost=end==='την έχασε'||end==='άουτ';
  L.forEach((m,j)=>{const g=Math.min(j+1,4),after=L[j+1],fin=!m.b,ok=!(fin&&lost)&&(m.b?m.kept:true),o={sold:G.ev.slice(m.w0).some(e=>e.type==='feint-won'&&e.t<=(after?after.t:m.t+.8)),kept:ok,away:ok&&(m.b?m.away:true),foul:fin&&end==='φάουλ υπέρ',...m.a};
    add(name+' · κόλπο '+g+(g===4?'+':''),o);if(m.b)add(name+' · κόλπο '+g+(g===4?'+':'')+' · 1 s μετά',m.b);if(m.c)add(name+' · κόλπο '+g+(g===4?'+':'')+' · 2 s μετά',m.c)});
  add(name+' · όλη η προσπάθεια',{tricks:L.length,four:L.length>=4,lost,box:end==='έφτασε στην περιοχή'||end==='σουτ'||end==='γκολ',foul:end==='φάουλ υπέρ',mate:end==='συμπαίκτης',time:G.t-ti,metres:(p.x-x0)*t.dir/20});say('=> '+end+' μετά από '+L.length);return {L,end}}
function row(i,sk,lv){const p=full(i,0,sk,lv);G.autoSwitch=false;G.teams[0].sel=p;follow('2 δεξ '+sk+' · επίπ '+lv,p,dribbler(p,i))}
// n tricks, then the pass key toward a free mate
function passAfter(i,sk,lv,n){const p=full(i,0,sk,lv);G.teams[0].sel=p;let r={L:[]};const name='2π δεξ '+sk+' · επίπ '+lv+' · πάσα μετά από '+n;const D=dribbler(p,i),b=G.ball,t=p.team;
  let last=p.mvL,c=0,at=0;for(let k=0;k<600;k++){game.input(D());stepW();if(p.mvL!==last&&p.mvL>0){last=p.mvL;c++;at=G.t}
    if(FL.length||G.phase!=='play'||b.owner&&b.owner!==p)return add(name,{reached:0},1);
    const go=n?c>=n&&G.t-at>.45:dist(foes(p)[0],p)<90;if(go&&b.owner===p&&!p.mk){   // looks up and passes
      const f=freeMates(p).sort((u,v)=>(v.x-u.x)*t.dir*.5-dist(v,p)+dist(u,p)-0)[0],n3=foes(p).filter(q=>dist(q,p)<60).length;if(!f){if(G.t-at<1.6&&n)continue;return add(name,{reached:1,none:1,n3})}
      const a=Math.atan2(f.y-p.y,f.x-p.x);say('ΠΑΣΑ στον '+f.m.no+' '+(dist(f,p)/20).toFixed(1)+' m, κοντινότερος '+(dist(foes(p)[0],p)/20).toFixed(1)+' γωνία από το σώμα '+Math.round(angD(a,p.face)/DEG));game.input({x:Math.cos(a),y:Math.sin(a),sprint:false});game.tap('pass',dist(f,p)>330?.22:.08);let res='';for(let j=0;j<200;j++){if(j===12)game.input({x:0,y:0});stepW();if(G.phase!=='play'||FL.length){res='x';break}if(b.owner&&b.owner.team!==t){res='x';break}if(b.owner&&b.owner!==p){res='ok';break}}
      return add(name,{reached:1,passed:1,arrived:res==='ok',n3})}}
  add(name,{reached:0})}

// ---------- 3: the computer dribbles, a person defends holding the press key ----------
function cpuDuel(i,sk,dk,lv,key){   // one against one
  let p,q;lab6(720000+i,(a,b)=>[q=a.players[3],p=b.players[9]],{level:lv});reset();const t=G.teams[1],D=t.dir;man(p,PRO(sk));man(q,PRO(dk));
  const x=ownX(t)+D*PL*[.36,.45,.54,.63][i%4],y=CY+RR(i,1,-380,380),off=RR(i,3,-30,30);place(p,x,y,D*130,0,D>0?0:Math.PI);place(q,x+D*RR(i,2,88,117),y+off,0,0,D>0?Math.PI:0);take(p);p.hold=0;ballStep(0);G.teams[0].sel=q;
  let res='held',tr=0,last=p.mvL,sold=0;const e0=G.ev.length;
  for(let k=0;k<360;k++){game.input({chase:key});stepW();if(p.mvL!==last&&p.mvL>0){last=p.mvL;tr++}
    if(SHOW&&k%10===0)say((dist(p,q)/20).toFixed(2)+' m, μπροστά '+((p.x-q.x)*D/20).toFixed(2)+' '+tail()+' '+(p.mk||''));
    if(FL.length){res='foul';break}if(G.phase!=='play'){res='out';break}if(G.ball.kind==='shot'&&!G.ball.owner){res='shot';break}
    if(G.ball.owner===q){res='lost';break}if(G.ball.owner===p&&(p.x-q.x)*D>30){res='past';break}}
  const E=G.ev.slice(e0);add('3 δεξ '+sk+' · αμυν '+dk+' · επίπ '+lv,{past:res==='past',lost:res==='lost'||res==='out',foul:res==='foul',shot:res==='shot',held:res==='held',withTrick:tr>0,pastWith:res==='past'&&tr>0,tricks:tr,sold:E.filter(e=>e.type==='feint-won').length});say('=> '+res)}
function cpuRow(i,sk,lv){const p=full(i,1,sk,lv);const t=G.teams[0];G.autoSwitch=true;select(t);follow('3ο δεξ '+sk+' · επίπ '+lv,p,()=>({chase:true}))}

// ---------- 4: a person defends ----------
const MOVES={stand:0,run:115,sprint:185},DISTS=[20,30,42,60];
function tackleTry(i,sk,act,ang,mv){
  let c,d;lab6(730000+i,(a,b)=>[d=a.players[3],c=b.players[9]]);reset();const u=G.teams[1],t=G.teams[0],D=u.dir;man(c,PRO(75));man(d,PRO(sk));
  const v=MOVES[mv],gap=DISTS[i%4]*RR(i,4,.92,1.08),x=ownX(u)+D*PL*RR(i,1,.4,.7),y=CY+RR(i,2,-380,380),s=i%8<4?1:-1,j=RR(i,3,-.3,.3);
  const a=ang==='front'?j:ang==='side'?s*(Math.PI/2+j):Math.PI+j,dv=ang==='front'?60:v;   // where the defender is, seen from the carrier's run
  place(c,x,y,D*v,0,D>0?0:Math.PI);place(d,x+D*Math.cos(a)*gap,y+Math.sin(a)*gap,ang==='front'?-D*dv:D*dv,0,ang==='front'||mv==='stand'?Math.atan2(y-(y+Math.sin(a)*gap),-D*Math.cos(a)*gap):D>0?0:Math.PI);
  cover(t,x,D,y);take(c);c.hold=0;ballStep(0);t.sel=d;CARRY=(p,q,dt)=>{if(p!==c)return false;if(!v){p.wx=p.wy=0;return true}const f=v/(145*spdOf(p));steer(p,D,0,mv==='sprint'&&p.energy>0);const w=hyp(p.wx,p.wy)||1;p.wx*=v/w;p.wy*=v/w;return true};
  let res='',lag=0,md=9,end=act==='hold'?240:120;const e0=G.ev.length;
  for(let k=0;k<end+30;k++){const tx=G.ball.x-d.x,ty=G.ball.y-d.y,h=hyp(tx,ty)||1,arr={x:tx/h,y:ty/h,sprint:mv==='sprint'};
    if(act==='hold')game.input({x:0,y:0,chase:true,sprint:mv==='sprint'});
    else if(act==='tapE')game.input({x:0,y:0,sprint:mv==='sprint',chase:k<14||k>=17&&k<22||k>=60});   // follows him, lets go, presses again; then goes on following
    else if(act==='tapC')game.input(k<5?{...arr,slide:true}:{...arr,x:0,y:0,slide:false,chase:k>30});
    else game.input(k<15?{...arr,slide:true}:{...arr,x:0,y:0,slide:false,chase:k>55});
    stepW();if(k<=40)lag=(dist(c,d)-gap)/20;
    if(SHOW&&k%4===0)say((dist(c,d)/20).toFixed(2)+' m, από την μπάλα '+(dist(d,G.ball)/20).toFixed(2)+' '+tail()+' γλιστρά '+(d.lunge>0)+' κάτω '+(d.stun>0)+' '+(d.jock>0?'κρατά':''));
    if(FL.length){res='foul';break}if(G.phase!=='play'){res='out';break}
    if(G.ball.owner===d){res='won';break}if(k>=end)break}
  CARRY=null;SCR=[];const E=G.ev.slice(e0),f=FL[0],loose=!res&&!G.ball.owner,beaten=!res&&G.ball.owner===c&&(c.x-d.x)*D>30,ks=E.some(e=>['tackle','leg-poke','challenge','body-in','push','stamp'].includes(e.type));
  const o={won:res==='won',poked:res==='out'||loose,foul:res==='foul'&&f.o===d,yellow:!!f&&f.card==='yellow',red:!!f&&f.card==='red',against:res==='foul'&&f.o!==d,beaten,holds:!res&&!loose&&!beaten,tried:ks,lag};
  add('4 '+act+' · '+ang+' · '+mv+' · αμυν '+sk,o);add('4d '+act+' · '+ang+' · '+(gap/20>2.5?'3.0':gap/20>1.8?'2.1':gap/20>1.25?'1.5':'1.0')+' m',o);say('=> '+(res||(beaten?'beaten':loose?'loose':'holds')));game.input()}
// the slide pressed just as the ball leaves him
function lateSlide(i,del){
  let c,d,m;lab6(740000+i,(a,b)=>[d=a.players[3],c=b.players[9],m=b.players[8]]);reset();const u=G.teams[1],t=G.teams[0],D=u.dir;for(const q of [c,d,m])man(q,PRO(75));
  const x=ownX(u)+D*PL*RR(i,1,.4,.65),y=CY+RR(i,2,-250,250),gap=RR(i,3,30,90),a=[0,1.2,-1.2,2.4][i%4]+RR(i,5,-.3,.3);place(c,x,y,D*110,0,D>0?0:Math.PI);place(m,x+D*60,y+(i%2?320:-320),0,0,0);place(d,x+D*Math.cos(a)*gap,y+Math.sin(a)*gap,0,0,Math.atan2(-Math.sin(a),-D*Math.cos(a)));
  cover(t,x,D,y);take(c);c.hold=0;ballStep(0);t.sel=d;let once=true;CARRY=(p)=>{if(p!==c)return false;if(once){once=false;request(p,'pass',.4,m.x-p.x,m.y-p.y,0)}else if(p.req)windup(p,DT);return true};
  let k0=-1,md=9,sl=false;for(let k=0;k<150;k++){if(k0<0&&!G.ball.owner)k0=k;const r=k0<0?-1:k-k0-Math.round(del*60)+11,h=hyp(c.x-d.x,c.y-d.y)||1;game.input({x:(c.x-d.x)/h,y:(c.y-d.y)/h,slide:r>=0&&r<14});stepW();if(d.lunge>0)sl=true;if(!sl&&G.ball.owner===d||!sl&&G.ev.some(e=>e.type==='block-pass'))break;md=Math.min(md,dist(c,d)/20);if(SHOW&&k%4===0)say((dist(c,d)/20).toFixed(2)+' '+tail()+' '+(d.lunge>0));if(FL.length||k0>=0&&k-k0>70)break}
  CARRY=null;SCR=[];const f=FL[0];if(sl)add('4λ τάκλιν '+del.toFixed(2)+' s μετά την πάσα',{foul:!!f,offball:!!f&&f.k==='offball',yellow:!!f&&f.card==='yellow',red:!!f&&f.card==='red',dfoul:f?f.d:0,noTouch:md>1.3});game.input()}

// ---------- 5: bodies ----------
// a: the one who runs into c. v: closing pace (m/s) for head / behind / stand / cross; for the shoulder their common pace
const CL={shoulder:[4,6,8],head:[4,8,12],behind:[2,4],stand:[3,5,8],back:[3,5,8],cross:[3,5,8]};
function clashTry(i,kind,v,sa,sc,ball){
  let a,c;const w=s=>PRO(75,{str:s,bal:s}),kg={64:66,75:76,90:86};lab6(750000+i,(x,y)=>[a=x.players[5],c=y.players[5]]);reset();man(a,w(sa));man(c,w(sc));for(const [p,s] of [[a,sa],[c,sc]]){p.m.w=kg[s];equip(p);p.energy=1}
  const A=RR(i,1,0,2*Math.PI),x=CX+RR(i,2,-300,300),y=CY+RR(i,3,-250,250),off=RR(i,4,-9,9),V=v*20,ux=Math.cos(A),uy=Math.sin(A),R=(f,s)=>[x+ux*f-uy*s,y+uy*f+ux*s];
  let va,vc,pa,pc,fc=A;   // each one's pace along the line, the start, where c looks
  if(kind==='head'){va=V/2;vc=-V/2;pa=R(-V*.2-20,off);pc=R(V*.2+20,0);fc=A+Math.PI}else if(kind==='behind'){vc=80;va=80+V;pa=R(-V*.35-22,off);pc=R(0,0)}
  else if(kind==='stand'||kind==='back'){va=V;vc=0;pa=R(-V*.35-22,off);pc=R(0,0);fc=kind==='stand'?A+Math.PI:A}
  else if(kind==='cross'){va=V;vc=100;pa=R(-V*.35-22,off);pc=R(0,-100*(.35+8/V));fc=A+Math.PI/2}
  else{va=vc=V;pa=R(0,-26-Math.abs(off)*.5);pc=R(RR(i,5,-8,8),0)}
  const cu=kind==='cross'?[-uy,ux]:[ux,uy],lean=kind==='shoulder'?.22:0,da=[ux-uy*lean,uy+ux*lean],dc=kind==='shoulder'?[ux+uy*lean,uy-ux*lean]:cu;
  place(a,pa[0],pa[1],da[0]*va,da[1]*va,Math.atan2(da[1],da[0]));place(c,pc[0],pc[1],dc[0]*vc,dc[1]*vc,fc);
  const b=G.ball;if(ball){take(c);c.hold=0;ballStep(0)}else Object.assign(b,{owner:null,x:x-uy*75+ux*20,y:y+ux*75+uy*20,vx:0,vy:0,z:0,kind:null});
  G.teams[0].sel=a;let met=false;const at=(p,q,v,d0,s)=>()=>{const x=q.x+q.vx*s-p.x,y=q.y+q.vy*s-p.y,h=hyp(x,y)||1;if(dist(p,q)<21)met=true;return met?[d0[0]*v,d0[1]*v]:[x/h*Math.abs(v),y/h*Math.abs(v)]};   // he means to run into him; after the blow he goes on along his line
  SCR=[{p:a,f:kind==='shoulder'?()=>[da[0]*va,da[1]*va]:at(a,c,va,da,kind==='cross'?.12:0)},{p:c,f:kind==='head'?at(c,a,vc,dc,0):()=>[dc[0]*vc,dc[1]*vc]}];a.noBall=c.noBall=ball?0:9;const e0=G.ev.length,H={a:'',c:''},rank={'':0,stagger:1,stumble:1,knee:2,fall:3};let touch=false,md=99,sp0=[va,Math.abs(vc)],t1=0,lost=0,mv=0;
  for(let k=0;k<75;k++){game.input({x:da[0],y:da[1]});const n=G.ev.length;stepW();const d=dist(a,c);md=Math.min(md,d);if(!touch&&d<20){touch=true;t1=k}
    if(SHOW&&k%3===0)say((d/20).toFixed(2)+' m · α '+(hyp(a.vx,a.vy)/20).toFixed(1)+' γ '+(hyp(c.vx,c.vy)/20).toFixed(1)+' m/s');
    for(const e of G.ev.slice(n))if(rank[e.type]){const w=e.team===0?'a':'c';if(rank[e.type]>rank[H[w]])H[w]=e.type}
    if(touch&&k-t1<=18)mv=Math.max(mv,hyp(c.vx-dc[0]*vc,c.vy-dc[1]*vc));if(FL.length||G.phase!=='play')break}
  SCR=[];if(ball)lost=b.owner!==c;const f=FL[0],worst=Math.max(rank[H.a],rank[H.c]);game.input();
  add('5 '+kind+' · '+v+' m/s · '+sa+' σε '+sc+(ball?' · με μπάλα':' · χωρίς'),{touch,nothing:touch&&!worst&&mv<=30,push:touch&&!worst&&mv>30,stumble:worst===1,knee:worst===2,fall:worst===3,aDown:rank[H.a]===3,cDown:rank[H.c]===3,aStep:rank[H.a]>0,cStep:rank[H.c]>0,foul:!!f,foulA:!!f&&f.o===a,card:!!f&&!!f.card,ballLost:lost,md:md/20});say('=> '+H.a+' / '+H.c)}
// a man on the grass in the way
function grassTry(i,v,same,ball){
  let a,c;lab6(760000+i,(x,y)=>[a=x.players[5],c=same?x.players[4]:y.players[5]]);reset();man(a,PRO(75));man(c,PRO(75));const A=RR(i,1,0,2*Math.PI),x=CX+RR(i,2,-300,300),y=CY+RR(i,3,-250,250),off=RR(i,4,-14,14),V=v*20,ux=Math.cos(A),uy=Math.sin(A),L=RR(i,5,0,Math.PI);
  place(c,x,y,0,0,L);Object.assign(c,{fallT:3,stun:3,flT:G.t-1,flE:G.t+4,flA:L,flK:'fall',flS:1});place(a,x-ux*(V*.6+30)-uy*off,y-uy*(V*.6+30)+ux*off,ux*V,uy*V,A);G.teams[0].sel=a;
  const b=G.ball;if(ball){take(a);a.hold=0;ballStep(0)}else Object.assign(b,{owner:null,x:x-uy*150,y:y+ux*150,vx:0,vy:0,z:0});
  SCR=[{p:a,f:()=>[ux*V,uy*V]}];const e0=G.ev.length;let inside=0,h=false;for(let k=0;k<60*(V*.6+90)/V+30;k++){game.input({x:ux,y:uy});stepW();if(hops(a)||a.poseT>0&&a.pose==='hop')h=true;const dx=a.x-c.x,dy=a.y-c.y,al=dx*Math.cos(L)+dy*Math.sin(L),la=dy*Math.cos(L)-dx*Math.sin(L);if(Math.abs(al)<19&&Math.abs(la)<5&&!hops(a)&&!(a.poseT>0&&a.pose==='hop')&&!(a.fallT>0))inside++;
    if(SHOW&&k%4===0)say((dist(a,c)/20).toFixed(2)+' m, κατά μήκος '+(al/20).toFixed(2)+' πλάι '+(la/20).toFixed(2)+' '+(hyp(a.vx,a.vy)/20).toFixed(1)+' m/s '+(a.poseT>0?a.pose:''));if(FL.length||(a.x-c.x)*ux+(a.y-c.y)*uy>50)break}
  SCR=[];const E=G.ev.slice(e0),has=k=>E.some(e=>e.type===k&&e.team===0);add('5χ '+v+' m/s · '+(same?'συμπαίκτης':'αντίπαλος')+(ball?' · με μπάλα':' · χωρίς'),{jump:h,trip:has('fall')||has('knee')||has('stumble'),foul:FL.length>0,through:inside>2,passed:(a.x-c.x)*ux+(a.y-c.y)*uy>20});game.input()}

// ---------- 6: whole matches of the computer, for the same watch ----------
function matchTry(i,lv){game.start({level:lv,mins:3,seed:770000+i,auto:true});reset();G.teams[0].human=null;const runs=[0,0,0,0];let L={},n=0;while(G.phase!=='end'&&n++<60*420){CUR='6 επίπ '+lv+' seed '+i;stepW();for(const p of G.all)if(p.mvL>0&&p.mvL!==p.mySeen){const c=G.t-(p.myT??-9)<6?p.myN+1:1;p.mySeen=p.mvL;p.myT=G.t;p.myN=c;runs[Math.min(c,4)-1]++}}
  const E=G.ev,c=k=>E.filter(e=>e.type===k).length;add('6 αγώνας · επίπ '+lv,{goals:G.teams[0].score+G.teams[1].score,fouls:FL.length,cards:c('card'),falls:c('fall'),knees:c('knee'),staggers:c('stagger'),stumbles:c('stumble'),trod:c('trod'),t1:runs[0],t2:runs[1],t3:runs[2],t4:runs[3],tackles:G.stats.tackles})}

// ---------- the combinations ----------
const S=[64,75,90],LV3=[0,1,2],C=[],mk=(name,f)=>C.push([name,f]);
if(PART==='trick'){for(const sk of S)for(const lv of LV3)for(const w of ['early','on','late','none'])mk(`1 ${sk} ${lv} ${w}`,i=>duel(i,sk,75,lv,w));for(const sk of S)for(const dk of [64,90])for(const w of ['on','none'])mk(`1 ${sk} v ${dk} ${w}`,i=>duel(i,sk,dk,1,w))}
if(PART==='row')for(const sk of S)for(const lv of LV3)mk(`2 ${sk} ${lv}`,i=>row(i,sk,lv));
if(PART==='pass')for(const sk of S)for(const n of [0,1,2,3])mk(`2p ${sk} ${n}`,i=>passAfter(i,sk,1,n));
if(PART==='cputrick')for(const sk of S)for(const dk of S)for(const lv of LV3)mk(`3 ${sk} v ${dk} ${lv}`,i=>cpuDuel(i,sk,dk,lv,true));
if(PART==='cpurow')for(const sk of S)for(const lv of LV3)mk(`3r ${sk} ${lv}`,i=>cpuRow(i,sk,lv));
if(PART==='tackle')for(const act of ['hold','tapE','tapC','slide'])for(const ang of ['front','side','behind'])for(const mv in MOVES)for(const sk of S)mk(`4 ${act} ${ang} ${mv} ${sk}`,i=>tackleTry(i,sk,act,ang,mv));
if(PART==='late')for(const d of [.05,.15,.3,.5])mk(`4l ${d}`,i=>lateSlide(i,d));
if(PART==='clash')for(const k in CL)for(const v of CL[k])for(const [a,c] of [[90,64],[75,75],[64,90]])for(const b of [0,1])mk(`5 ${k} ${v} ${a}-${c} ${b}`,i=>clashTry(i,k,v,a,c,b));
if(PART==='grass')for(const v of [2,5,8])for(const s of [0,1])for(const b of [0,1])mk(`5g ${v} ${s} ${b}`,i=>grassTry(i,v,s,b));
if(PART==='match')for(const lv of LV3)mk(`6 ${lv}`,i=>matchTry(i,lv));
let done=0;C.forEach(([name,f],j)=>{if(SHOW?!name.includes(SHOW):Q.get('name')?!new RegExp(Q.get('name')).test(name):j%OF!==K)return;for(let i=ONE!=null?+ONE:FROM;i<(ONE!=null?+ONE+1:FROM+N);i++){CUR=name+' seed '+i;try{f(i)}catch(e){find('ERROR',e.stack.split('\n').slice(0,3).join(' '))}done++}});
for(const [k,r] of RES)out.push(k+'\t'+r.n+'\t'+Object.entries(r.s).map(([a,v])=>a+'='+(Math.round(v*100)/100)).join(' '));
for(const k in FIND)out.push('FIND\t'+k+'\t'+FIND[k].n+'\t'+FIND[k].ex.join(' | '));
if(SHOW)out.push(...LOG);
out.push('TIME\t'+done+' tries '+((performance.now()-T0)/1000).toFixed(1)+' s');
