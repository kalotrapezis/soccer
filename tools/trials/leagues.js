// what a strong and a weak pair of teams do today, both sides the computer. Query: g = strong | weak, s = first match, n
const pow=SQUADS.map((s,i)=>{game.start({level:1,mins:3,seed:1,auto:true,team:i});const p=G.teams[0].players.filter(x=>!x.gk);return [i,p.reduce((a,x)=>a+raw(x,'lps')+raw(x,'ctl')+raw(x,'rd')+raw(x,'spd'),0)/p.length/4]}).sort((a,b)=>b[1]-a[1]);
const set=Q.get('g')==='weak'?pow.slice(-12):pow.slice(0,12),S=+Q.get('s')||0,N=+Q.get('n')||4,c={pass:0,done:0,held:0,holds:0,press:0,pn:0,sprint:0,sn:0,shots:0,goals:0,tack:0};
for(let i=0;i<N;i++){const a=set[(S+i)%12][0],b=set[(S+i+5)%12][0];game.start({level:1,mins:3,seed:300+S+i,auto:true,team:a,opp:b,teams:[a,b]});G.teams.forEach(t=>t.human=null);let own=null,t0=0;
 for(let k=0;k<30000&&G.phase!=='over'&&G.phase!=='end'&&mode!=='over';k++){simStep(1/60);const o=G.ball.owner;if(o!==own){if(own&&!own.gk){c.held+=G.t-t0;c.holds++}own=o;t0=G.t}
  if(k%6===0&&G.phase==='play'){if(o&&!o.gk){c.press+=Math.min(...o.team===G.teams[0]?G.teams[1].players.filter(q=>!q.gk).map(q=>dist(q,o)):G.teams[0].players.filter(q=>!q.gk).map(q=>dist(q,o)))/20;c.pn++}for(const p of G.all)if(!p.gk){c.sn++;if(hyp(p.vx,p.vy)>150)c.sprint++}}
  if(G.clock!=null&&G.over)break}
 for(const t of G.teams){c.pass+=t.st.passes;c.done+=t.st.done;c.shots+=t.st.shots;c.goals+=t.score}}
out.push(Q.get('g')+' δύναμη '+set.map(x=>x[1].toFixed(0)).join(',')+' · '+N+' αγώνες: φτάνουν '+(100*c.done/c.pass).toFixed(0)+'% από '+(c.pass/N).toFixed(0)+' πάσες, την κρατά '+(c.held/c.holds).toFixed(2)+' s, πιο κοντινός αντίπαλος '+(c.press/c.pn).toFixed(1)+' μ, σπριντ '+(100*c.sprint/c.sn).toFixed(1)+'% του χρόνου, σουτ '+(c.shots/N).toFixed(1)+', γκολ '+(c.goals/N).toFixed(1)+' ph '+G.phase);
