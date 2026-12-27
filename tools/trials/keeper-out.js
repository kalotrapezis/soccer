// our keeper and a loose ball, or a man alone with it, outside the area: with the key held and without; how far he comes, who gets it
const N=+(Q.get('N')||12),LV=+(Q.get('L')||1),GL=60;
for(const kind of Q.get('K')?[Q.get('K')]:['μόνη μπάλα','μόνη μπάλα, αντίπαλος 30 μ μακριά','επιθετικός, κανείς κοντά','επιθετικός, δικός μας 2 μ πίσω'])for(const X of [+Q.get("X")])for(const key of [false,true]){
 let far=0,outn=0,first=0,hand=0,goal=0,ko=0,kick=0,foulN=0,cards=0;
 for(let i=0;i<N;i++){game.start({level:LV,mins:5,seed:5000+i});mode='match';for(let j=0;j<GL;j++)simStep(1/60);
  const t=G.teams[0],o=G.teams[1],lx=ownX(t),d=t.dir,K=t.players[0],b=G.ball;G.restart=null;G.phase='play';G.kickPending=null;
  t.players.forEach((q,k)=>{if(k)Object.assign(q,{x:lx+d*(1100+k*20),y:CY-300+k*60,vx:0,vy:0,stun:0,req:null})});o.players.forEach((q,k)=>{if(k)Object.assign(q,{x:lx+d*(1300+k*20),y:CY-300+k*60,vx:0,vy:0,stun:0,req:null})});
  const A=o.players[9];Object.assign(K,{x:lx+d*30,y:CY,vx:0,vy:0,stun:0,rush:false});
  if(kind.startsWith('μόνη')){Object.assign(A,{x:lx+d*(X+(kind.includes('30')?30:16))*20,y:CY+60});Object.assign(b,{owner:null,x:lx+d*X*20,y:CY+40,z:0,vx:-d*30,vy:0,vz:0,lastTeam:o,kind:'pass',by:A,kickT:1,net:null})}
  else{Object.assign(A,{x:lx+d*(X+6)*20,y:CY+40,vx:-d*180,vy:0});b.owner=null;take(A);if(kind.includes('2 μ'))Object.assign(t.players[4],{x:A.x+d*40,y:A.y,vx:-d*180,vy:0})}
  t.sel=t.players[5];t.passTo=o.passTo=null;let mx=0,done=null,e0=G.ev.length;
  for(let j=0;j<240&&!done;j++){game.input(key?{through:true}:{});simStep(1/60);mx=Math.max(mx,(K.x-lx)*d/20);if(b.owner===K){if((b.x-lx)*d>PBD&&!K.feet)hand++;done='gk'}else if(G.ev.slice(e0).some(e=>e.type==='gk-out')){kick++;done='kick'}else if(G.ev.slice(e0).some(e=>e.type==='foul'&&e.team===0)){foulN++;done='foul';if(G.ev.slice(e0).some(e=>e.type==='foul'&&e.kind==='hand'))hand++}else if(G.ev.slice(e0).some(e=>e.type==='goal'))done='goal'}
  game.input();far+=mx;if(mx>16.5)outn++;if(done==='gk')ko++;if(done==='goal')goal++}
 out.push('επίπεδο '+LV+' '+kind+' '+X+' μ, πλήκτρο '+(key?'ναι':'όχι')+': φτάνει κατά μέσο όρο '+(far/N).toFixed(1)+' μ, βγήκε από την περιοχή '+outn+'/'+N+', την πήρε '+ko+', τη διώχνει έξω '+kick+', φάουλ '+foulN+', με τα χέρια έξω '+hand+', γκολ '+goal)}
