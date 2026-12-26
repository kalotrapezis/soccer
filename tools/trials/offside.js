// the forwards in whole matches: how often and how long each stands offside while his team has the ball, by his Επιθ. αντίληψη. Query: lv (level), n (matches), sd
const B0=[[0,65,'κάτω από 65'],[65,75,'65–74'],[75,85,'75–84'],[85,101,'85+']],acc=B0.map(()=>({men:0,t:0,off:0,ep:0,len:[],slow:0,whist:0}));
const N=+Q.get('n')||6;const F0=new Map();
for(let m=0;m<N;m++){game.start({level:+(Q.get('lv')||1),mins:3,seed:(+Q.get('sd')||0)*100+m+7000,auto:true});for(const t of G.teams)t.human=null;
 const men=[];for(const t of G.teams)for(const p of t.players)if(p.zone==='ΕΠ'){const v=[50,62,70,80,92][(m+p.k)%5];p.m=Object.assign({},p.m,{at:Object.assign({},p.m.at,{mov:v})});equip(p);men.push({p,t,g:B0.findIndex(z=>raw(p,'mov')>=z[0]&&raw(p,'mov')<z[1]),s:-1})}
 for(const q of men)if(q.g>=0)acc[q.g].men++;let e0=G.ev.length;
 for(let i=0;i<60*200&&G.phase!=='end';i++){simStep(1/60);if(G.phase!=='play'||G.restart){for(const q of men)q.s=-1;continue}
  for(;e0<G.ev.length;e0++){const e=G.ev[e0];if(e.type==='offside'){const q=men.find(q=>q.t.i===e.team&&q.p.m.no===e.no);if(q&&q.g>=0)acc[q.g].whist++}}
  const w=G.ball.owner;for(const q of men){if(q.g<0||q.p.off)continue;const A=acc[q.g],t=q.t,ours=(w?w.team===t:G.ball.lastTeam===t)&&w!==q.p;if(!ours){q.s=-1;continue}
   const d=t.dir,x=(q.p.x-ownX(t))*d,bp=(G.ball.x-ownX(t))*d,over=Math.min(x-offLine(t),x-bp,x-PL/2);A.t++;
   if(over>4){A.off++;if(q.s<0){q.s=0;A.ep++}q.s++}else if(q.s>=0){A.len.push(q.s/60);q.s=-1}}}}
acc.forEach((A,i)=>{A.len.sort((a,b)=>a-b);const L=A.len.length;if(A.t)out.push(['αντίληψη '+B0[i][2],'επιθετικοί '+A.men,'σε οφσάιντ '+(100*A.off/A.t).toFixed(1)+'% του χρόνου','φορές '+A.ep,'γυρίζει σε '+(L?A.len[L>>1].toFixed(2):'—')+' δλ. (οι πιο αργές 10%: '+(L?A.len[Math.floor(L*.9)].toFixed(1):'—')+')','σφυρίχτηκε '+A.whist].join(' | '))});
