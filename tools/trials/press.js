// passes with a man on the passer and without: how many arrive; and what comes of «press him, he is alone». Query: g strong|weak|mix, lv, s, n
const pow=SQUADS.map((s,i)=>{game.start({level:1,mins:3,seed:1,auto:true,team:i});const p=G.teams[0].players.filter(x=>!x.gk);return [i,p.reduce((a,x)=>a+raw(x,'lps')+raw(x,'ctl')+raw(x,'mov')+raw(x,'rd'),0)/p.length/4]}).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
const g=Q.get('g')||'mix',lv=+(Q.get('lv')||1),S=+Q.get('s')||0,N=+Q.get('n')||3,A=g==='weak'?pow.slice(-12):pow.slice(0,12),Z=g==='strong'?pow.slice(0,12):pow.slice(-12),mk=()=>({p:0,pk:0,f:0,fk:0,tr:0,trw:0,am:0,amM:0,bt:0,btk:0,goals:0,shots:0}),R=[mk(),mk()];
for(let i=0;i<N;i++){game.start({level:lv,mins:3,seed:700+S+i,auto:true,team:A[(S+i)%12],opp:Z[(S+i+5)%12]});G.teams.forEach(t=>t.human=null);let ball=null,w=null,e=0,tr=null;
 for(let k=0;k<30000&&G.phase!=='end';k++){simStep(1/60);const b=G.ball,ow=b.owner;
  for(;e<G.ev.length;e++){const v=G.ev[e],j=typeof v.team==='number'?v.team:v.team&&v.team.i;if(v.type==='trap-press'){R[j].tr++;tr={j,t:G.t}}if(v.type==='between'){R[j].bt++;if(w)w.bt=true;else ball&&(ball._bw=G.t)}}
  if(tr&&G.t-tr.t>4)tr=null;if(G.phase!=='play'){w=null;ball=null;continue}
  if(ow){if(w){const r=R[w.t.i],ok=ow.team===w.t;r[w.near?'p':'f']++;if(ok)r[w.near?'pk':'fk']++;if(w.bt&&ok)r.btk++;if(w.z==='ΑΜ'&&ok){r.am++;if(ow.zone==='ΜΕ')r.amM++}w=null}if(tr&&ow.team.i===tr.j){R[tr.j].trw++;tr=null}ball=ow}
  else if(ball&&!w&&b.kind==='pass'&&b.kickT<.05){const p=ball;w={t:p.team,z:p.zone,near:opp(p.team).players.some(q=>!q.gk&&!q.off&&dist(q,p)<60),bt:Math.abs(G.t-(p._bw??-9))<.6};ball=null}}
 G.teams.forEach((t,j)=>{R[j].goals+=t.score;R[j].shots+=t.st.shots})}
const pc=(a,b)=>b?Math.round(100*a/b)+'%':'-';
R.forEach((r,j)=>out.push((g==='mix'?['δυνατή','αδύναμη'][j]:g)+' lv'+lv+' | '+JSON.stringify(r)));
