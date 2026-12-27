// he stands just outside the line, the loose ball lies inside: he may take it by hand; nobody pushes him out
const N=60;for(const inp of [null,{x:1,y:0},{x:1,y:1}]){let hand=0,took=0,goal=0,maxJ=0,out2=0;for(let i=0;i<N;i++){game.start({level:i%3,mins:3,seed:900+i});mode='match';for(let j=0;j<40;j++)simStep(1/60);G.scene=null;G.phase='play';G.restart=null;G.kickPending=null;const t=G.teams[0],K=t.players[0],lx=ownX(t),d=t.dir,b=G.ball,side=i%2;
for(const q of G.all)if(q!==K){q.x=lx+d*(900+q.team.players.indexOf(q)*20+(q.team===t?0:300))}
if(side){K.x=lx+d*200;K.y=CY+PBH+6+i%5;b.x=K.x+4;b.y=CY+PBH-4}else{K.x=lx+d*(PBD+6+i%5);K.y=CY+60;b.x=lx+d*(PBD-4);b.y=K.y+3}
K.vx=K.vy=0;K.inA=false;Object.assign(b,{owner:null,z:3,vx:0,vy:0,vz:0,lastTeam:G.teams[1],by:G.teams[1].players[9],last:G.teams[1].players[9],kind:'loose',net:0,kickT:-9});const e0=G.ev.length;let px=K.x,py=K.y,w=false;
for(let j=0;j<150;j++){game.input();if(inp)game.input({x:inp.x*d,y:inp.y*Math.sign(K.y-CY)});simStep(1/60);if(b.owner===K&&inHands(K))w=true;maxJ=Math.max(maxJ,hyp(K.x-px,K.y-py));px=K.x;py=K.y}
if(w)took++;const e=G.ev.slice(e0);if(e.some(x=>x.type==='foul'&&x.kind==='hand'))hand++;if(e.some(x=>x.type==='goal'))goal++}
out.push(JSON.stringify(inp)+' took by hand '+took+'/'+N+' handball '+hand+' goals '+goal+' biggest step '+maxJ.toFixed(1)+' px')}
