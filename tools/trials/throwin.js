// throw-ins by a person: n for every level and press, at different places; who has the ball 3 s after it left. Query: lv, n
const lv=+Q.get('lv')||0,N=+Q.get('n')||100,pc=(a,b)=>b?Math.round(100*a/b)+'%':'-';
for(const [nm,h] of [['ελαφρύ',.08],['μεσαίο',.22],['μακρύ',.45]]){const c={mate:0,opp:0,out:0,none:0},ds=[];let n=0,first=0;
 for(let i=0;i<N;i++){game.start({level:lv,mins:3,seed:900+i,auto:true,rules:2,closeups:false});G.phase='play';G.kickPending=null;G.scene=null;const t=G.teams[0],o=G.teams[1];
  startRestart('throwin',t,L+(R-L)*(.2+.72*((i*37%100)/100)),i%2?PT:B);const r=G.restart,x=G.ball.x,y=G.ball.y;for(let k=0;k<140;k++)simStep(1/60);if(G.restart!==r)continue;n++;
  game.input({pass:true});for(let k=0;k<Math.round(h*60);k++)simStep(1/60);game.input();for(let k=0;k<90&&G.restart===r;k++)simStep(1/60);
  let got=null;for(let k=0;k<180;k++){simStep(1/60);if(G.ball.owner&&!got){got=G.ball.owner.team;ds.push(hyp(G.ball.x-x,G.ball.y-y)/20)}if(G.restart||G.phase!=='play')break}
  if(got)c[got===t?'mate':'opp']++;else c[G.restart?'out':'none']++}
 ds.sort((a,b)=>a-b);out.push(['Εύκολο','Μέτριο','Δύσκολο'][lv]+' '+nm+' n '+n+': δικός μας '+pc(c.mate,n)+', αντίπαλος '+pc(c.opp,n)+', έξω/φάουλ '+pc(c.out,n)+', κανείς '+pc(c.none,n)+' · μέση απόσταση '+(ds[ds.length>>1]||0).toFixed(1)+' μ')}
