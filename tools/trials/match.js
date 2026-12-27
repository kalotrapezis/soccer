// whole computer matches: goals, shots, saves by kind, corners, throw-ins, fouls
const sd=+Q.get('s')||0,n=+Q.get('n')||6,S={};const add=(k,v=1)=>S[k]=(S[k]||0)+v;
for(let m=0;m<n;m++){game.start({level:m%3,mins:3,seed:sd*100+m,auto:true});G.teams[0].human=null;mode='match';let R=null;for(let i=0;i<60*420&&G.phase!=='end';i++){simStep(1/60);if(G.restart&&G.restart!==R)add(G.restart.kind);R=G.restart}
 add('αγώνες');add('γκολ',G.teams[0].score+G.teams[1].score);for(const t of G.teams)for(const k of ['shots','saves','passes','done'])add(k,t.st[k]||0);for(const e of G.ev){if(e.type==='save')add('σωσ:'+e.kind+(e.trail?' ΠΟΔΙ':''));if(e.type==='second-save')add('δεύτερο')}}
out.push(JSON.stringify(S));
