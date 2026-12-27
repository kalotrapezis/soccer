// The last moment: a ball going out, or into the empty goal, that he reaches only by going down. Scale 20 px = 1 m. Only measures; runs on versions without the move too.
// ?p=line | goal | match | feet   &n=100 tries of every combination   &k=0&of=1 shard   &lv=0,1,2   &pic=slidein|slide|hook|dive&key=pass|cross  a strip of pictures of the first such tries, 12 a second
const PART=Q.get('p')||'line',N=+Q.get('n')||100,K=+Q.get('k')||0,OF=+Q.get('of')||1,LVS=(Q.get('lv')||'0,1,2').split(',').map(Number),PIC=Q.get('pic'),KEY=Q.get('key');
const U=(i,k)=>{const x=Math.sin(i*127.1+k*311.7)*43758.5453;return x-Math.floor(x)},RR=(i,k,a,b)=>a+(b-a)*U(i,k),DT=1/60,RES=new Map();
const add=(n,o)=>{const r=RES.get(n)||{n:0,s:{}};r.n++;for(const k in o)r.s[k]=(r.s[k]||0)+(+o[k]||0);RES.set(n,r)};
const big=document.createElement('canvas');big.width=1800;big.height=1190;const x2=big.getContext('2d');x2.font='bold 13px sans-serif';let ROW=0;
// everybody still but p and three mates inside the pitch; the keepers off the picture
function stage(i,lv,cpu){
  game.start({level:lv,mins:5,seed:810000+i,auto:true,closeups:false,env:{stadium:2,time:0,weather:0}});G.phase='play';G.kickPending=null;G.scene=null;game.input();TAPS.length=0;G.autoSwitch=false;
  const t=G.teams[cpu?1:0],o=opp(t),p=t.players[4];
  for(const q of G.all)if(q!==p){q.stun=1e9;q.x=CX+(q.team.i?1:-1)*(200+q.k*25);q.y=CY+q.k*20-100}
  striker(p,PRO(75));p.energy=p.fit=1;p.stun=0;t.sel=p;return {t,o,p,D:t.dir}}
const mates=(i,s,x,y,nx,ny)=>s.t.players.slice(6,9).forEach((q,k)=>{const a=Math.atan2(ny,nx)+[-60,0,55][k]*DEG,d=RR(i,20+k,140,300);Object.assign(q,{x:x+Math.cos(a)*d,y:y+Math.sin(a)*d,stun:0,vx:0,vy:0});q.stun=0});
// one try: runs on until it is out, in, or over; what happened
function go1(s,key,name,cpu,T=3.2){
  const {p,t}=s,e0=G.ev.length;let ang=0,post=0,net=0,st=null,done='in',up=null,hit=null,held=0;
  for(let k=0;k<T*60;k++){
    if(!cpu)game.input(key?{[key]:true,chase:key==='pass',chase2:key==='shoot',slide:key==='cross',x:s.ax,y:s.ay,sprint:true}:{x:s.ax,y:s.ay,sprint:true});
    const x0=p.x,y0=p.y;simStep(DT);{const d=q=>(q-ownX(t))*s.D,w=Math.abs(p.y-CY)-GH,w0=Math.abs(y0-CY)-GH;if(d(p.x)<0!==d(x0)<0&&Math.abs(w)<3)post=1;if(d(p.x)<-6&&d(x0)<-6&&d(x0)>-NET&&w<0!==w0<0)net=1}if(PIC&&s.shot)s.shot(k,G.ev.slice(e0));
    const E=G.ev.slice(e0),me=e=>e.no===p.m.no&&e.team===t.i;st=st||E.find(e=>e.type==='last-go'&&me(e));if(!hit&&(hit=E.find(e=>e.type==='last'&&me(e))))ang=Math.abs(angD(Math.atan2(G.ball.vy,G.ball.vx),p.face))/DEG;
    if(st&&up==null&&!(typeof lastOn!=="undefined"&&lastOn(p))&&!(p.stun>0))up=G.t-st.t;
    if(!st&&!hit&&G.ball.owner===p){done='feet';break}
    if(G.phase!=='play'){done=G.phase==='goal'?'goal':'out';break}}
  const E=G.ev.slice(e0);game.input();
  add(name,{stays:done==='in'||done==='feet',feet:done==='feet',goal:done==='goal',down:!!st,hit:!!hit,mate:!!(hit&&hit.mate!=null),post,net,back:ang>140&&!!st&&st.m!=='hook',miss:E.some(e=>e.type==='last-miss'),up:up||0,upN:up!=null,...(st?{[st.m]:1}:{})});return {done,st,hit}}
function shooter(s,want){   // twelve pictures a second, from a little before he goes down
  const f=[];let from=null,cam0=null;const seen=[];
  s.shot=(k,E)=>{draw();const g=E.find(e=>e.type==='last-go');if(g&&(g.m!==want||g.no!==s.p.m.no)){s.no=true;return}
    if(!g){return}if(from==null){from=k;if(ROW>=7){s.no=true;return}s.row=ROW++}
    if((k-from)%5||s.no)return;const j=(k-from)/5;if(j>=15)return;
    G.cfocus={x:s.p.x,y:s.p.y-6,z:1.1};for(let q=0;q<60;q++)updateCam(1/30);mode='match';draw();const c=P(s.p.x,s.p.y,0),r=cv.width/VW,w=62*(+Q.get('zoom')||1);x2.drawImage(cv,(c[0]-w/2)*r,(c[1]-w*.95)*r,w*r,w*1.3*r,j*120,s.row*170,118,154);
    x2.fillStyle='#ff0';x2.fillText(((k-from)/60).toFixed(2),j*120+3,s.row*170+13)};}
if(PART==='line'||PART==='feet'){
  const V=[4,6,8,10,12],keys=KEY?[KEY]:['','pass','cross'];let c=0;
  for(const v of V)for(const key of keys)for(const h of ['low','bounce','high']){if(c++%OF!==K)continue;
    for(let i=0,shown=false;i<N;i++){if(PIC&&ROW>=7)break;const s=stage(i,1),{p,t,D}=s,sd=U(i,1)<.5?-1:1,line=sd<0?PT:B,gap=RR(i,2,20,100),far=RR(i,3,20,170),a=RR(i,4,-55,55)*DEG,ux=Math.sin(a),uy=Math.cos(a)*sd,b=G.ball;
      const bx=CX+RR(i,5,-500,500),by=line-sd*far,o=RR(i,6,-25,25);
      Object.assign(b,{owner:null,x:bx,y:by,z:h==='low'?0:h==='bounce'?RR(i,7,4,22):RR(i,7,22,50),vx:ux*v*20,vy:uy*v*20,vz:h==='low'?0:RR(i,8,-30,40),kind:null,by:null,lastTeam:s.o,kickT:1,spin:null,bend:null});
      const w=RR(i,9,130,200);Object.assign(p,{x:bx-ux*gap-uy*o,y:by-uy*gap+ux*o,vx:ux*w,vy:uy*w,wx:ux*w,wy:uy*w});setFace(p,Math.atan2(uy,ux));mates(i,s,bx,line,0,-sd);s.ax=ux;s.ay=uy;
      if(shown)shooter(s,PIC);const R=go1(s,key,'line '+v+' m/s '+h+' key '+(key||'none'),false);if(PIC){shown=!shown&&!!R.hit&&R.hit.m===PIC;if(shown)i--}}}}
if(PART==='goal'){
  let c=0;const who=KEY!=null?['person']:['computer','person'];
  for(const w of who)for(const lv of LVS)for(const v of [5,7,9,12])for(const h of ['low','bounce'])for(const key of w==='person'?[KEY||'cross']:['']){if(c++%OF!==K)continue;
    for(let i=0,shown=false;i<N;i++){if(PIC&&ROW>=7)break;const s=stage(i,lv,w==='computer'),{p,t,D}=s,gx=ownX(t),b=G.ball,gap=RR(i,2,0,60),far=RR(i,3,40,200),y0=CY+RR(i,4,-120,120),y1=CY+RR(i,5,-55,55),x=gx+D*far,l=hyp(far,y1-y0),ux=-D*far/l,uy=(y1-y0)/l,o=RR(i,6,-22,22);
      Object.assign(b,{owner:null,x,y:y0,z:h==='low'?0:RR(i,7,8,34),vx:ux*v*20,vy:uy*v*20,vz:h==='low'?0:RR(i,8,-20,90),kind:'shot',by:null,lastTeam:s.o,kickT:1,spin:null,bend:null});
      const r=RR(i,9,130,200);Object.assign(p,{x:x-ux*gap-uy*o,y:y0-uy*gap+ux*o,vx:ux*r,vy:uy*r,wx:ux*r,wy:uy*r});setFace(p,Math.atan2(uy,ux));const k=t.players[0];Object.assign(k,{x:gx+D*300,y:CY+200,off:false,stun:1e9});s.ax=ux;s.ay=uy;
      if(shown)shooter(s,PIC);const R=go1(s,key,'goal '+w+' level '+lv+' '+v+' m/s '+h,w==='computer');if(PIC){shown=!shown&&!!R.hit&&R.hit.m===PIC;if(shown)i--}}}}
if(PART==='match')for(let i=K;i<N;i+=OF){const lv=LVS[i%LVS.length];game.start({level:lv,mins:3,seed:91000+i,auto:true,cpu2:true});for(const t of G.teams){t.human=null;for(const q of t.ppl)q.human=null}const S={err:0};
  try{for(let k=0;k<60*900&&G.phase!=='end';k++)simStep(DT)}catch(e){S.err=1;out.push('ERR '+e.message+' '+(e.stack||'').split('\n')[1])}
  const c=f=>G.ev.filter(f).length,o={goals:G.teams[0].score+G.teams[1].score,throwin:c(e=>e.type==='throw-in'),corner:c(e=>e.type==='corner'),foul:c(e=>e.type==='foul'),shots:c(e=>e.type==='shot'),go:c(e=>e.type==='last-go'),hit:c(e=>e.type==='last'),miss:c(e=>e.type==='last-miss'),unfinished:G.phase!=='end',...S};
  for(const m of ['slide','slidein','hook','dive'])o[m]=c(e=>e.type==='last-go'&&e.m===m);for(const w of ['goal','touch','line','foe'])o['w_'+w]=c(e=>e.type==='last-go'&&e.w===w);
  o.foulAfter=c(e=>e.type==='foul'&&G.ev.some(g=>g.type==='last-go'&&g.team===e.team&&e.t>=g.t&&e.t-g.t<1));o.minutes=3;add('match level '+lv,o)}
for(const [n,r] of RES)out.push(n+'\t'+r.n+'\t'+Object.entries(r.s).filter(([k,v])=>v).map(([k,v])=>k+' '+(+v.toFixed(2))).join(' '));
if(PIC)out.push(big.toDataURL('image/jpeg',.88));
