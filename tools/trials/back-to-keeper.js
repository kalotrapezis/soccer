// a person points back at his own keeper with the nearest of the eight arrows: who gets the pass? Moments of automatic matches, our man on the ball in our half, 8–50 m from the keeper
const N=+(Q.get('N')||5),L=+(Q.get('L')||1),S0=+(Q.get('S')||1),R={},add=(k,w)=>{const r=R[k]=R[k]||{n:0,gk:0,mate:0,space:0};r.n++;r[w]++};
for(let i=0;i<N;i++){game.start({level:L,mins:5,seed:S0+i,auto:true});for(let j=0;j<60*330&&G.phase!=='end';j++){simStep(1/60);const p=G.ball.owner;if(j%30||!p||p.gk||G.phase!=='play'||G.restart)continue;
 const t=p.team,k=t.players.find(q=>q.gk&&!q.off),d=dist(p,k)/20;if((p.x-ownX(t))*t.dir>PL/2||d<8||d>50)continue;
 const a=Math.atan2(k.y-p.y,k.x-p.x),q=Math.round(a/(Math.PI/4))*Math.PI/4,off=Math.abs(angD(a,q))/DEG,m=pickBand(p,Math.cos(q),Math.sin(q),false,0,'pass'),w=!m?'space':m.gk?'gk':'mate';
 add((d>35?'πάνω από 35 μ':'ως 35 μ')+(off<=15?', βέλος ως 15°':', βέλος 15–22°'),w)}}
out.push(JSON.stringify(R));
