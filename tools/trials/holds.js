// the keeper's hug: staged shots he can hold (100 for each way he takes it, about), how far the drawn ball is from his chest from .7 s after he took it; pic=1: a row of pictures for each way
const R={};const n=+Q.get('n')||150,W={},pic=Q.get('pic'),big=document.createElement('canvas');big.width=1700;big.height=1240;const x2=big.getContext('2d'),AT=[0,6,12,18,24,32,42,54,72,100];x2.font='bold 15px sans-serif';let row=0;const rows=[];
for(let k=0;k<n;k++){game.start({level:1,mins:3,seed:7000+k+(+Q.get('k')||0)*1000,auto:true,env:{stadium:2,time:0,weather:0}});mode='match';G.scene=null;G.phase='play';G.kickPending=null;G.noRush=true;const t=G.teams[0],o=G.teams[1],gk=o.players[0],s=t.dir,X=goalX(t);
 for(const q of G.all)if(q!==gk){q.x=X-s*(700+q.i*4||700);q.y=CY+(q.y-CY)*.8}gk.x=X-s*14;gk.y=CY;gk.vx=gk.vy=0;
 const D=300,v=[300,360,430][k%3],off=[2,14,26,38,50][k%5]*(k%2?1:-1),zt=[5,14,24,34,42][(k/5|0)%5],T=D/v;Object.assign(G.ball,{owner:null,x:X-s*D,y:CY,z:4,vx:s*v,vy:off/T,vz:(zt-4)/T+GR*T/2,kind:'shot',lastTeam:t,by:t.players[9],net:0,kickT:0});
 const e0=G.ev.length;let rec=null;for(let i=0;i<300;i++){if(gk.handT)gk.handT=.05;simStep(1/60);const p=G.ball.owner===gk&&inHands(gk)?gk:null;if(!p){if(rec||G.restart||G.phase!=='play')break;continue}
  const f=rec?rec.f:0;if(!rec)rec={how:(p.diving?'βουτιά '+(p.dvK||'')+' ':'')+(p.diving?'':p.pose),f:0,max:0,n:0,in:9};const st=pic&&rec.how&&(W[rec.how]||{n:0}).n<2&&row<8;if(f>150||p.thr)break;
  if(f<40||f%4===0||st){G.cfocus={x:p.x,y:p.y-10,z:1.12};for(let q=0;q<(st?30:1);q++)updateCam(1/30);draw();
   if(st){const j=AT.indexOf(f),a=P(p.x,p.y,0),z=cv.width/VW;if(j>=0){x2.drawImage(cv,(a[0]-34)*z,(a[1]-62)*z,68*z,80*z,j*170,row*154,168,152);x2.fillStyle='#ff0';x2.fillText((f/60).toFixed(2)+(j?'':' '+rec.how),j*170+3,row*154+14)}rec.row=1}
   drawBody(p);const c=[0,1,2].map(j=>(BSK[3*BP.spine+j]*.35+BSK[3*BP.neck+j]*.65)*20),d=p.hb?Math.hypot(p.hb.x-c[0],p.hb.y-c[1],p.hb.z+BD-c[2]):99;if(d<10){if(rec.in===9)rec.in=f/60}else if(f<42)rec.in=9;if(f>42){rec.n++;rec.max=Math.max(rec.max,d)}}
  rec.f++}
 {const e=G.ev.slice(e0).filter(e=>e.type==='save'||e.type==='goal')[0],k=rec?'κράτημα':e?e.type+' '+(e.kind||''):'τίποτα';R[k]=(R[k]||0)+1}
 if(rec&&rec.n){if(rec.row){rows.push(row+': '+rec.how);row++}const w=W[rec.how]=W[rec.how]||{n:0,bad:0,sum:0,at:0};w.n++;w.sum+=rec.max;if(rec.max>10)w.bad++;w.at+=Math.min(rec.in,2.5)}}
for(const k in W){const w=W[k];out.push(k+': '+w.n+' κρατήματα, μακριά μετά τα .7 s: '+w.bad+', μέση μέγιστη απόσταση '+(w.sum/w.n*5).toFixed(0)+' cm, στο στήθος στα '+(w.at/w.n).toFixed(2)+' s')}
out.push(JSON.stringify(R));if(pic)out.push(rows.join(' | '),big.toDataURL('image/jpeg',.85));
