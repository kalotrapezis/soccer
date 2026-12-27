// the computer's crosses from inside 28 m: where the chosen man is, and how hard
const sd=+Q.get('s')||0,n=+Q.get('n')||3,S={},ex=[];const add=k=>S[k]=(S[k]||0)+1,k0=kick;let cur=null;
const end=h=>{if(cur){add('πίσω 20+ → '+h);cur=null}};
kick=function(p,dx,dy,spd,vz,kind){const t=p.team,gd=(goalX(t)-G.ball.x)*t.dir/20;end('χτύπημα');k0(p,dx,dy,spd,vz,kind);
 if(kind==='cross'&&!p.gk&&!G.restart&&gd<28){add('ψηλές από 28 μ');const m=t.passTo,bk=m?(p.x-m.x)*t.dir/20:0;if(!m)add('σε κανέναν');if(bk>20){add('σε άντρα 20+ μ πίσω');cur={t};if(spd/20>38)add('πιο δυνατή από 38 m/s');if(ex.length<6)ex.push('Ν'+p.m.no+' '+gd.toFixed(0)+' μ από τη γραμμή, '+(Math.abs(p.y-CY)/20).toFixed(0)+' μ από το κέντρο → '+m.m.role+' '+bk.toFixed(0)+' μ πίσω, '+(spd/20).toFixed(0)+' m/s, στην περιοχή δικοί '+t.players.filter(q=>q!==p&&(goalX(t)-q.x)*t.dir<PBD&&Math.abs(q.y-CY)<PBH).length)}}};
for(let m=0;m<n;m++){game.start({level:m%3,mins:5,seed:900+sd*100+m,auto:true});G.teams[0].human=null;mode='match';cur=null;add('αγώνες');
 for(let i=0;i<60*330&&G.phase!=='end';i++){simStep(1/60);if(cur){const o=G.ball.owner;if(G.restart)end(G.restart.kind);else if(o)end(o.team===cur.t?'δικός':'αντίπαλος')}}}
out.push(JSON.stringify(S));out.push(...ex);
