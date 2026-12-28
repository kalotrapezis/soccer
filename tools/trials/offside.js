// offside: every kick judged as the rule says; who then takes the ball from an offside place, and was it whistled. By kind of kick; goals that came within 10 s
const N=+(Q.get('N')||6),L=+(Q.get('L')||1),S0=+(Q.get('S')||1);let S=null;const n={},g={},ex=[];let after=null,goals=0;
const k0=kick,t0=take;
kick=function(p,dx,dy,spd,vz,kind){const t=p.team,r=G.restart&&G.restart.kind,b=G.ball;S=null;
 if(rulesOn()&&G.offside&&!(r==='throwin'||r==='corner'||r==='goalkick')&&kind!=='shot'){const ln=offLine(t),bp=(b.x-ownX(t))*t.dir,m=new Map();for(const q of t.players){if(q===p||q.off)continue;const pq=(q.x-ownX(t))*t.dir;if(pq>PL/2&&pq>bp+2&&pq>ln+2)m.set(q,(pq-ln)/20)}
  if(m.size)S={m,t,who:p.gk?'τερματοφύλακας '+kind:kind+(b.z>22?' κεφαλιά':''),at:G.t}}
 return k0.apply(this,arguments)};
take=function(p){const s=S;S=null;const e=G.ev.length;const w=t0.apply(this,arguments);if(s&&p.team===s.t&&s.m.has(p)&&G.phase==='play'){const f=G.ev.slice(e).some(x=>x.type==='offside'),o=n[s.who]=n[s.who]||[0,0];o[f?0:1]++;if(!f){ex.push(s.who+' '+s.m.get(p).toFixed(1)+' m');after={t:p.team.i,at:G.t,who:s.who}}}return w};
let g0=0;for(let i=0;i<N;i++){game.start({level:L,mins:5,seed:S0+i,auto:true});after=null;S=null;let ei=0;for(let j=0;j<60*330&&G.phase!=='end';j++){simStep(1/60);for(;ei<G.ev.length;ei++){const e=G.ev[ei];if(e.type==='goal'){goals++;if(after&&e.team===after.t&&G.t-after.at<10){g[after.who]=(g[after.who]||0)+1}after=null}}}}
out.push('επίπεδο '+L+', '+N+' αγώνες, γκολ '+goals);for(const k in n)out.push('  '+k+': σφυρίχτηκε '+n[k][0]+', ΔΕΝ σφυρίχτηκε '+n[k][1]+', γκολ μετά '+(g[k]||0));out.push('  μέτρα: '+ex.slice(0,14).join(' | '));
