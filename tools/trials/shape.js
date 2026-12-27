// the shape in possession, two computer teams. Query: g = strong | weak | mix (strong against weak), lv, s = first match, n
const pow=SQUADS.map((s,i)=>{game.start({level:1,mins:3,seed:1,auto:true,team:i});const p=G.teams[0].players.filter(x=>!x.gk);return [i,p.reduce((a,x)=>a+raw(x,'lps')+raw(x,'ctl')+raw(x,'mov')+raw(x,'rd'),0)/p.length/4]}).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
const g=Q.get('g')||'strong',lv=+(Q.get('lv')||1),S=+Q.get('s')||0,N=+Q.get('n')||4,A=g==='weak'?pow.slice(-12):pow.slice(0,12),Z=g==='strong'?pow.slice(0,12):pow.slice(-12);
const mk=()=>({n:0,pk:0,pk2:0,any:0,cb:0,cbN:0,wf:0,wfN:0,ww:0,wwN:0,wfF:0,wfX:0,sl:0,slN:0,near:0,d2m:0,brk:0,brkOk:0,pass:0,done:0,shots:0,goals:0,poss:0,att:0,attM:0,lost:0}),R=[mk(),mk()];
for(let i=0;i<N;i++){const a=A[(S+i)%12],b=Z[(S+i+5)%12];game.start({level:lv,mins:3,seed:500+S+i,auto:true,team:a,opp:b,teams:[a,b]});G.teams.forEach(t=>t.human=null);let pend=null,ball=null,seenM=false;
 for(let k=0;k<30000&&G.phase!=='end';k++){simStep(1/60);if(G.phase!=='play')continue;const w=G.ball.owner,ow=w;
  if(ow&&ow!==ball){   // who gets it: did the pass come from behind their forwards or midfield into the space after them
   if(pend){const r=R[pend.t.i];if(pend.brk){r.brk++;if(ow.team===pend.t)r.brkOk++}}pend=null;
   if(!ball||ball.team!==ow.team)seenM=false;if(ow.zone==='ΜΕ')seenM=true;ball=ow}
  if(!ow&&ball&&!pend&&G.ball.kind==='pass'&&G.ball.kickT<.05){const t=ball.team,o=opp(t),b=G.ball,T=1,x=b.x+b.vx*.8,L2=z=>{const f=o.players.filter(q=>q.zone===z&&!q.off);return f.reduce((u,q)=>u+(q.x-ownX(t))*t.dir,0)/(f.length||1)},p0=(b.x-ownX(t))*t.dir,p1=(x-ownX(t))*t.dir;
   pend={t,brk:[L2('ΕΠ'),L2('ΜΕ')].some(l=>p0<l-10&&p1>l+20)}}
  if(k%6||!ow)continue;const t=ow.team,r=R[t.i],o=opp(t),pr=q=>(q.x-ownX(t))*t.dir,avg=z=>{const f=o.players.filter(q=>q.zone===z&&!q.off);return f.reduce((u,q)=>u+pr(q),0)/(f.length||1)},side=Math.sign(G.ball.y-CY)||1;r.poss++;
  if(pr(ow)>PL*.62)continue;r.n++;const F=avg('ΕΠ'),M=avg('ΜΕ'),D=avg('ΑΜ'),free=q=>!o.players.some(e=>!e.gk&&!e.off&&dist(e,q)<90)&&!laneCut(ow,q)&&dist(q,ow)>90&&dist(q,ow)<560,me=t.players.filter(q=>q!==ow&&!q.off&&q.zone!=='ΑΜ'&&!q.gk);
  const p1=me.some(q=>pr(q)>F+15&&pr(q)<M-15&&free(q)),p2=me.some(q=>pr(q)>M+15&&pr(q)<D-15&&free(q));if(p1)r.pk++;if(p2)r.pk2++;if(p1||p2)r.any++;
  const am=t.players.filter(q=>q.zone==='ΑΜ'&&!q.off),cb=am.filter(q=>Math.abs(q.hy)<.5);if(cb.length===2){r.cb+=Math.abs(cb[0].y-cb[1].y)/20;r.cbN++}
  if(Math.abs(G.ball.y-CY)>120&&pr(ow)>PL*.3){const f=am.find(q=>Math.abs(q.hy)>=.5&&Math.sign(q.hy)===-side),wg=t.players.find(q=>q.zone!=='ΑΜ'&&!q.gk&&!q.off&&Math.abs(q.hy)>=.5&&Math.sign(q.hy)===-side);if(f){r.wf+=Math.abs(f.y-CY)/20;r.wfN++;r.wfX+=(pr(f)-pr(ow))/20;if(free(f))r.wfF++}{const q=t.players.filter(q=>!q.gk&&!q.off);r.sl+=side*q.reduce((u,q)=>u+q.y-CY,0)/q.length/Math.abs(G.ball.y-CY);r.slN++}if(wg){r.ww+=Math.abs(wg.y-CY)/20;r.wwN++}}}
 G.teams.forEach((t,j)=>{const r=R[j];r.pass+=t.st.passes;r.done+=t.st.done;r.shots+=t.st.shots;r.goals+=t.score})}
const pc=(a,b)=>b?Math.round(100*a/b)+'%':'-',row=(nm,r,n)=>out.push(nm+' | κενό1 '+pc(r.pk,r.n)+' κενό2 '+pc(r.pk2,r.n)+' ένα από τα δύο '+pc(r.any,r.n)+' | στόπερ '+(r.cb/r.cbN).toFixed(1)+' μ, αδύναμο μπακ '+(r.wf/r.wfN).toFixed(1)+' μ, εξτρέμ '+(r.ww/r.wwN).toFixed(1)+' μ | σπάνε γραμμή '+(r.brk/n).toFixed(1)+' φτάνουν '+pc(r.brkOk,r.brk)+' | πάσες '+(r.pass/n).toFixed(0)+' '+pc(r.done,r.pass)+' σουτ '+(r.shots/n).toFixed(1)+' γκολ '+(r.goals/n).toFixed(2)+' κατοχή '+r.poss+' RAW '+JSON.stringify(r));
if(g==='mix'){row('δυνατή',R[0],N);row('αδύναμη',R[1],N)}else{const r=mk();for(const k in r)r[k]=R[0][k]+R[1][k];row(g+' lv'+lv,r,2*N)}
