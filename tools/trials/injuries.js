// whole matches, computer against computer: how often each injury, how long the match stands, the score. from=0&n=10
const from=+Q.get('from'),n=+Q.get('n');
for(let i=from;i<from+n;i++){game.start({level:i%3,mins:3,team:i%8,opponent:(i*3+1)%8,seed:9000+i,auto:true});for(const t of G.teams)t.human=null;let k=0,med=0,bad='';while(G.phase!=='end'&&k++<60*900){simStep(1/60);if(G.med)med++;if(k%30===0)for(const t of G.teams){const on=t.players.filter(p=>!p.off);if(new Set(on.map(p=>p.m)).size!==on.length)bad='dup'}}
 const E=G.ev,c=(y,kd)=>E.filter(e=>e.type===y&&(!kd||e.kind===kd)).length;
 out.push(['M',i,G.teams.map(t=>t.score).join('-'),'fouls',c('foul'),'pass',G.teams.map(t=>t.st.done).join('/'),'L',c('injury','light'),'S',c('injury','serious'),'back',c('inj-back'),'ten',c('inj-ten'),'med',(med/60).toFixed(0),'frames',k,G.phase,bad].join(' '))}
