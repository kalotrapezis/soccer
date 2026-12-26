// passes: whom the press picks, where the ball goes, who gets it. The keys are pressed as a person does (arrow first, then the key held), the kick is never called.
//   part=ground|noarrow|through|hpass|loft|long|cross   scene=lab (passer, 2–3 mates, a marker on most of them) | match (22 men on their spots, mate chosen by eye, arrow to the nearest of 8; ground: half of the running men keep the arrow they run with)
//   lv=64|75|90 the passer's level (all others 75)   h=0..5 hold (list)   n kicks for each hold   sd shard (n new scenes each)   raw=1 one JSON line per try   one=<i> that try step by step
// The scene of try i is the same for every hold, level and game version (its own random numbers), only what the game does with it differs.
// For long series give run.sh a frozen copy of the game (git archive HEAD … | tar -x), not a folder where somebody is working: the numbers would mix versions.
const part=Q.get('part')||'ground',scene=part==='noarrow'?'lab':part==='cross'?'match':Q.get('scene')||'lab',LVP=+Q.get('lv')||75,N=+Q.get('n')||100,SD=+Q.get('sd')||0,ONE=Q.get('one'),HOLDS=[.05,.12,.2,.3,.45,.6],hs=(Q.get('h')||'0,1,2,3,4,5').split(',').map(Number);
const KEYS={ground:['pass','chase'],noarrow:['pass','chase'],hpass:['pass','chase'],through:['through'],loft:['through'],long:['cross','slide'],cross:['cross','slide']}[part],LIFT=part==='hpass'||part==='loft',CONE=part==='ground'||part==='noarrow'||part==='hpass'?38:40;
let ACT=null,REC=null,TG=null;
const kt0=kickTarget;kickTarget=function(...a){const r=kt0(...a);if(TG&&!TG.length)TG.push(r);return r};   // the first look inside doKick is the one the kick uses
const men=t=>t.players.filter(q=>!q.off);
const dk0=doKick;doKick=function(p,r){if(!ACT||REC||p!==ACT.P)return dk0(p,r);
  const t=p.team,b=G.ball,a=ACT.a??p.face,f=p.face,sn=men(t).map(q=>({q,x:q.x,y:q.y,vx:q.vx,vy:q.vy})),P0={x:p.x,y:p.y,v:hyp(p.vx,p.vy)},nd=Math.min(...opp(t).players.filter(q=>!q.off&&!q.gk).map(q=>dist(q,p))),nk=G.ev.length;TG=[];dk0(p,r);const tg=TG[0]||{};TG=null;
  if(b.owner)return;
  REC={kind:r.kind,c:r.c,a,f,sn,P0,nd,tg,m:t.passTo,bx:b.x,by:b.y,vx:b.vx,vy:b.vy,vz:b.vz,v:hyp(b.vx,b.vy),t0:G.t,joy:G.ev.slice(nk).some(e=>e.type==='kick-hit'),first:null}};
function put(p,x,y,vx=0,vy=0,f){Object.assign(p,{x,y,vx,vy,stun:0,bal:1,energy:1,mk:null});setFace(p,f??(hyp(vx,vy)>20?Math.atan2(vy,vx):p.team.dir>0?0:Math.PI))}
const inP=(x,y,m)=>x>L+m&&x<R-m&&y>PT+m&&y<B-m;
function stage(i){   // → {P, a: the arrow (null: none), w: the way he runs before it (null: stands)}
  const r=lrng(7e4+SD*1e5+i*7),U=(a,b)=>a+(b-a)*r(),near=(i>>3)%2,mov=(i>>4)%2,f3=(i>>5)%3;   // 8 arrows × near or not × moving or not, then the facing
  game.start({level:1,mins:5,seed:7000+SD*1000+i,auto:true,offside:scene==='match'});G.phase='play';G.kickPending=null;
  const t=G.teams[0],o=G.teams[1];for(const u of G.teams)for(const q of u.players)if(!q.gk)striker(q,PRO(75));
  let P,a,w=null;
  if(scene==='lab'){
    P=t.players[5+i%4];const ms=t.players.filter(q=>!q.gk&&q!==P).sort((x,y)=>(x.k*37+i*11)%10-(y.k*37+i*11)%10).slice(0,i%4===3?2:3),D=[[130,230],[250,370],[390,540]];
    a=part==='noarrow'?U(-Math.PI,Math.PI):part==='through'||part==='loft'?[0,1,-1][i%3]*45*DEG:(i%8)*45*DEG;let x,y,sp;
    for(let k=0;k<4000;k++){x=U(L+60,R-60);y=U(PT+60,B-60);sp=ms.map((m,j)=>{const d=U(...D[j]),g=a+U(-28,28)*DEG;return [x+d*Math.cos(g),y+d*Math.sin(g)]});if(sp.every(q=>inP(...q,40)&&(CONE!==40||q[0]<R-300)))break}
    for(const u of G.teams)for(const q of u.players)if(!q.gk&&q!==P&&!ms.includes(q))q.off=true;
    ms.forEach((m,j)=>{const k=part==='through'||part==='loft'?[0,1,1,2][r()*4|0]:r()*4|0,v=U(90,150),g=k===1?0:k===2?(r()<.5?1:-1)*Math.PI/2:Math.atan2(y-sp[j][1],x-sp[j][0]);put(m,sp[j][0],sp[j][1],k?v*Math.cos(g):0,k?v*Math.sin(g):0,k?null:g)});   // stands, runs forward, across, comes to the ball
    const df=o.players.filter(q=>!q.gk);let n=0;ms.forEach((m,j)=>{if(r()<.75){const q=df[n++],e=U(-1.2,1.2),d=U(45,130);q.off=false;put(q,Math.min(R-60,m.x+d*Math.cos(e)),clamp(m.y+d*Math.sin(e),PT+20,B-20),m.vx*.8,m.vy*.8,Math.PI)}});
    if(near){const q=df[n++],e=U(-Math.PI,Math.PI),d=U(45,75);q.off=false;put(q,x+d*Math.cos(e),y+d*Math.sin(e),0,0,e+Math.PI)}
    for(const u of G.teams)for(const q of u.players)if(q.off)Object.assign(q,{x:CX+260,y:PT-50,vx:0,vy:0});G.all=G.all.filter(q=>!q.off);
    if(mov&&part!=='noarrow')w=a+[0,(i&1?1:-1)*45,(i&1?1:-1)*90][f3]*DEG;const f=part==='noarrow'?a:w??a+[0,90,180][f3]*DEG;
    put(P,x,y,w!=null||mov?130*Math.cos(f):0,w!=null||mov?130*Math.sin(f):0,f);
  }else{
    const wing=part==='cross',sd=i%2?1:-1,bx=wing?R-U(90,480):part==='through'||part==='loft'?U(L+500,R-550):U(L+250,R-350),by=wing?CY+sd*U(400,620):U(PT+150,B-150),b=G.ball;
    Object.assign(b,{owner:null,x:bx,y:by,z:0,vx:0,vy:0,vz:0,kind:'touch',lastTeam:t});P=t.players[wing?(sd<0?5:8):6];b.owner=P;G.possTeam=t;
    const so=t.players.filter(q=>!q.gk).map(q=>[q,spot(q,t)]);P=so.sort((c,d)=>hyp(c[1].x-bx,c[1].y-by)-hyp(d[1].x-bx,d[1].y-by))[0][0];b.owner=P;
    for(const u of G.teams)for(const q of u.players)if(!q.gk&&q!==P){const s=spot(q,u);let x=s.x+U(-40,40),y=s.y+U(-40,40);if(u===o){const d=hyp(x-bx,y-by);if(d<95){x=bx+(x-bx)/d*95;y=by+(y-by)/d*95}}put(q,clamp(x,L+30,R-30),clamp(y,PT+30,B-30))}
    if(wing){const at=t.players.filter(q=>!q.gk&&q!==P).sort((c,d)=>d.x-c.x).slice(0,3);at.forEach((q,j)=>{put(q,R-U(230,380),CY+[-1,0,1][j]*110+U(-50,50),U(40,130),0);const m=o.players.filter(z=>!z.gk&&!z.mkd).sort((c,d)=>dist(c,q)-dist(d,q))[0];m.mkd=true;put(m,q.x+U(25,70),q.y+U(-40,40),40,0,Math.PI)});for(const z of o.players)z.mkd=false}
    if(near){const q=o.players.filter(q=>!q.gk).sort((c,d)=>hyp(c.x-bx,c.y-by)-hyp(d.x-bx,d.y-by))[0],e=U(-1.3,1.3);put(q,bx+100*Math.cos(e),clamp(by+100*Math.sin(e),PT+15,B-15),0,0,Math.PI)}
    if(mov)w=wing?0:[0,45,-45][f3]*DEG;put(P,bx,by,mov?130*Math.cos(w):0,mov?130*Math.sin(w):0,w??[0,sd*90,180][f3]*DEG);
    a=wing?[0,-sd*45,-sd*90][i%3]*DEG:null;   // running up the line, inside and forward, straight across; else he looks up after the warm-up
  }
  striker(P,PRO(LVP));t.sel=P;take(P);P.hold=0;ballStep(0);return {P,a,w,r,t,o}}
const wh=p=>!p?'-':(p.team.i?'αντ':'δικ')+p.k+(p.gk?'Τ':'');
function trial(i,hold,log){
  ACT=REC=null;const s=stage(i),{P,r,t}=s,b=G.ball;let a=s.a,eye=0;const step=()=>{simStep(1/60);if(log)log()};
  const arrow=g=>game.input({x:g==null?0:Math.cos(g),y:g==null?0:Math.sin(g)});
  arrow(s.w);for(let k=scene==='match'?15:8;k--;)step();
  if(b.owner!==P||G.phase!=='play')return {i,res:'lost0'};
  if(a==null&&part==='ground'&&s.w!=null&&i&1)a=s.w;   // half of the running men just keep the arrow they run with
  else if(a==null&&part!=='noarrow'){eye=1;   // he looks up, sees a mate, and points at him with the nearest of the eight arrows
    const lo=part==='long',fw=part==='through'||part==='loft',c=t.players.filter(q=>!q.gk&&q!==P).filter(q=>{const d=dist(q,P);return lo?d>450&&d<1000:d>90&&d<(fw?600:550)&&(!fw||q.x-P.x>40)});
    if(!c.length)return {i,res:'none'};const m=c[r()*c.length|0];a=Math.round(Math.atan2(m.y-P.y,m.x-P.x)/(45*DEG))*45*DEG}
  arrow(a);if(LIFT)game.input({lift:true});for(let k=6;k--;)step();
  if(b.owner!==P)return {i,res:'lost0'};
  ACT={P,a};const tp=G.t,on=Object.fromEntries(KEYS.map(k=>[k,true])),off=Object.fromEntries(KEYS.map(k=>[k,false]));
  game.input(on);for(let k=Math.round(hold*60);k--;)step();game.input(off);
  for(let k=45;k--&&!REC;)step();
  game.input({lift:false});
  if(!REC){const o=b.owner===P?'nokick':'lost1';ACT=null;game.input();return {i,res:o}}
  const R0=REC,g=Math.atan2(R0.vy,R0.vx),ux=Math.cos(g),uy=Math.sin(g),m=R0.m,m0=m&&R0.sn.find(q=>q.q===m),lead=Math.round((R0.t0-tp)*60),e0=G.ev.length;R0.P=P;let gap=0,res=null,own=null,x=b.x,y=b.y,still=0;
  for(let k=0;k<420&&!res;k++){if(k===15)arrow(null);const v0=hyp(b.vx,b.vy),a0=Math.atan2(b.vy,b.vx);step();
    if(!R0.first&&!b.owner&&k>1&&(Math.abs(hyp(b.vx,b.vy)-v0)>60||v0>60&&Math.abs(angD(Math.atan2(b.vy,b.vx),a0))>6*DEG)){const q=G.all.filter(q=>!q.off&&(q!==P||k>20)&&dist(q,b)<55).sort((c,d)=>dist(c,b)-dist(d,b))[0];if(q)R0.first=q}   // the first touch: the ball suddenly changes its way or speed beside a man (the same rule for every version)
    if(b.owner&&b.owner!==P||b.owner===P&&k>20){own=b.owner;R0.first=R0.first||own;x=own.x;y=own.y;res=own===P?'self':own.team!==t?(own.gk?'ogk':'opp'):own===m?'man':'mate';break}
    const E=G.ev.slice(e0);if(E.some(e=>e.type==='offside'))res='offs';else if(E.some(e=>e.type==='goal'))res='goal';else if(G.phase!=='play')res='out';
    x=b.x;y=b.y;if(m&&!res){const q=(b.x-m.x)*ux+(b.y-m.y)*uy;if(q>=0)gap=Math.max(gap,dist(b,m))}
    if(hyp(b.vx,b.vy)<8&&b.z<=0){if(++still>45)res='dead'}else still=0}
  const E=G.ev.slice(e0),bd=q=>q&&(q.team===t?'m':q.gk?'k':'o');ACT=REC=null;game.input();
  const deg=v=>Math.round(Math.abs(v)/DEG),cone=R0.sn.filter(q=>q.q!==P&&!q.q.gk&&dist(q,R0.P0)>40&&Math.abs(angD(Math.atan2(q.y-R0.P0.y,q.x-R0.P0.x),R0.a))<CONE*DEG).sort((c,d)=>dist(c,R0.P0)-dist(d,R0.P0));
  const z={i,eye,res:res||'dead',fst:bd(R0.first),kind:R0.kind,lead,nd:Math.round(R0.nd/2)/10,pv:Math.round(R0.P0.v/2)/10,ang:deg(angD(g,R0.a)),face:deg(angD(R0.a,R0.f)),jo:R0.joy?1:0,v:+(R0.v/20).toFixed(1),len:+(hyp(x-R0.bx,y-R0.by)/20).toFixed(1),nc:cone.length,ad:Math.round(R0.a/DEG),k:P.k};
  if(m){const mv=hyp(m0.vx,m0.vy),c=(m0.vx*ux+m0.vy*uy)/(mv||1),fx=mv>40?m0.vx/mv:1,fy=mv>40?m0.vy/mv:0;
    Object.assign(z,{to:wh(m),rk:cone.findIndex(q=>q.q===m)+1,ma:deg(angD(Math.atan2(m0.y-R0.by,m0.x-R0.bx),R0.a)),td:+(dist(m0,R0.P0)/20).toFixed(1),err:deg(angD(g,Math.atan2(R0.tg.ty-R0.by,R0.tg.tx-R0.bx))),run:mv<40?'st':c>.5?'aw':c<-.5?'to':'ac',mv:+(mv/20).toFixed(1),
      ld:+(((R0.tg.tx-m0.x)*fx+(R0.tg.ty-m0.y)*fy)/20).toFixed(1),ah:+((R0.tg.tx-m0.x)/20).toFixed(1),ta:+((own===m?(m.x-m0.x)*fx+(m.y-m0.y)*fy:0)/20).toFixed(1),tx:+((own===m?m.x-m0.x:0)/20).toFixed(1),gap:+(gap/20).toFixed(1)})}
  else z.space=1;
  if(R0.vz>0){const zz=36,q=R0.vz**2-2*GR*zz,T1=q>0?(R0.vz+Math.sqrt(q))/GR:2*R0.vz/GR,D=flyD(R0.v,T1),lx=R0.bx+ux*D,ly=R0.by+uy*D,sy=Math.sign(R0.by-CY)||1;   // where it comes down to head height (1.8 m), untouched
    Object.assign(z,{ld2:+(D/20).toFixed(1),gx:+((R-lx)/20).toFixed(1),cy:+((ly-CY)*-sy/20).toFixed(1),box:lx>R-PBD&&lx<R&&Math.abs(ly-CY)<PBH?1:0,near:m?+(hyp(lx-m0.x,ly-m0.y)/20).toFixed(1):null})}
  if(E.some(e=>e.type==='header'&&e.team===0))z.hd=1;if(res==='goal')z.goal=1;
  return z}
if(ONE!=null){const i=+ONE;let k=0,last='';const log=()=>{const b=G.ball,t=G.teams[0],s=[b.owner?wh(b.owner):b.kind,wh(t.passTo),wh(t.sel),G.phase,G.ev.length].join(' ');if(k++%10===0||s!==last){last=s;const P=ACT&&ACT.P||b.owner||t.sel,I=INPUT[0];
    out.push((k/60).toFixed(2)+' '+s+' μπάλα '+(b.x/20).toFixed(1)+','+(b.y/20).toFixed(1)+','+(b.z/20).toFixed(1)+' v'+(hyp(b.vx,b.vy)/20).toFixed(0)+' βέλος '+I.x.toFixed(1)+','+I.y.toFixed(1)+(I.pass||I.through||I.cross?' ΠΛΗΚΤΡΟ':'')+' πρόσωπο '+Math.round(P.face/DEG)+' '+(P.charging||P.req&&P.req.kind||'')+(k%30===1?' | '+G.all.filter(q=>dist(q,b)<650).map(q=>wh(q)+' '+(q.x/20).toFixed(0)+','+(q.y/20).toFixed(0)).join(' '):''))}};
  const z=trial(i,HOLDS[hs[0]],log);out.push(...G.ev.slice(-8).map(e=>JSON.stringify(e)),JSON.stringify(z));
}else{const med=(l,q=.5)=>l.length?l.slice().sort((a,c)=>a-c)[Math.min(l.length-1,Math.floor(q*l.length))]:'-',pc=(a,n)=>n?Math.round(100*a/n)+'%':'-';
  for(const h of hs){const l=[];for(let i=0,n=0;n<N&&i<3*N;i++){let z;try{z=trial(i,HOLDS[h])}catch(e){z={i,res:'ERR',e:e.message}}l.push(z);if(z.kind)n++;if(Q.get('raw'))out.push(JSON.stringify(Object.assign({part,scene,lv:LVP,h,sd:SD},z)))}
    const k=l.filter(z=>z.kind),c=f=>k.filter(f).length,n=k.length;
    out.push(['#',part,scene,'επίπεδο '+LVP,'κράτημα '+HOLDS[h],'κλοτσιές '+n+' από '+l.length,'1ος/2ος/3ος/εκτός/κενό '+[1,2,3,0].map(q=>c(z=>z.rk===q)).join('/')+'/'+c(z=>z.space),'μήκος '+med(k.map(z=>z.len))+' m','v '+med(k.map(z=>z.v)),'συμπαίκτης '+pc(c(z=>z.res==='man'||z.res==='mate'),n),'αντίπαλος '+pc(c(z=>z.res==='opp'||z.res==='ogk'),n),'γωνία '+med(k.map(z=>z.ang))+'/'+med(k.map(z=>z.ang),.9)].join(' · '))}
}
