// trials of the penalty duel (100 per level and choice): two computers by Πέναλτι and style, a person's nine places by power, a person's keeper by timing and by reading the body
// Q: L = level, W = cpu | shoot | keep, N = kicks per row
const P=+(Q.get('P')||0),PN_=+(Q.get('PN')||1);let row=0;const mine=()=>row++%PN_===P;   // P of PN: every part takes its own rows
const N=+(Q.get('N')||100),L=+(Q.get('L')||1),W=Q.get('W')||'cpu';
const begin=seed=>{game.start({level:L,mins:3,seed});if(W==='cpu')G.teams.forEach(t=>{t.human=null;t.ppl.forEach(q=>q.human=null)});G.scene=null;G.walks=false;G.closeups=false;game.set({period:5})};
// one kick by team i; inp(D) gives the person's input each step; returns goal / save / miss
function one(i,inp,prep){const pn=G.pen;pn.turn=i;pn.win=null;pn.marks=[[],[]];if(prep)prep(G.teams[i]);penSetup();const D=G.duel;G.penH=[];game.input();let post=0;
  for(let j=0;j<60*20&&pn.stage!=='pause';j++){if(inp){game.input();const o=inp(D);if(o)game.input(o)}simStep(1/60)}
  const ok=pn.marks[i][0],b=G.ball;return {ok,res:ok?'goal':D.gk.penDec&&D.gk.penDec.save?'save':'miss',D}}
const tally=()=>({n:0,goal:0,save:0,miss:0,right:0}),add=(t,r)=>{t.n++;t[r.res]++;if(r.D.gd&&r.D.gd.side===r.D.side)t.right++},say=t=>'γκολ '+(100*t.goal/t.n).toFixed(0)+' % · απόκρουση '+(100*t.save/t.n).toFixed(0)+' % · έξω/δοκάρι '+(100*t.miss/t.n).toFixed(0)+' % · ίδια πλευρά '+(100*t.right/t.n).toFixed(0)+' % (n='+t.n+')';
const lv='επίπεδο '+L+' ';
if(W==='cpu'){begin(3);for(const v of [60,70,80,90]){if(!mine())continue;const t=tally(),st={};for(let k=0;k<N;k++){const r=one(k%2,null,T=>T.players.forEach(p=>p.a.pen=v/100*KS.pen));add(t,r);add(st[r.D.st.s.n]??=tally(),r)}
    out.push(lv+'υπολογιστές, Πέναλτι '+v+': '+say(t));for(const n in st)out.push('      '+n+': '+say(st[n]))}}
if(W==='shoot'){begin(4);const names=['κάτω','μέση','πάνω'];for(const [c,nm] of [[.12,'μπλε'],[.42,'πράσινο'],[.63,'κίτρινο'],[1.08,'κόκκινο']])for(const h of [0,1,2])for(const s of [-1,0,1]){if(c>.3&&c!==.42&&s<0||!mine())continue;const t=tally();
    for(let k=0;k<N;k++)add(t,one(0,D=>{const i={x:s,y:h===2?-1:h===0?1:0};if(D.ph==='wait'&&D.w>.3||D.ph==='run'&&D.ch<c)i.shoot=true;return i}));out.push(lv+nm+', '+names[h]+' '+(s<0?'αριστερά':s?'δεξιά':'κέντρο')+': '+say(t))}}
if(W==='keep'){begin(5);const dive=(s,h)=>({x:s,y:h===2?-1:h===0?1:0,shoot:true});
  for(const [nm,when] of [['1 s πριν',1],['.5 s πριν',.5],['.2 s πριν',.2],['στο σουτ',.02],['.1 s μετά',-.1],['.2 s μετά',-.2]]){for(const good of [true,false]){if(!mine())continue;const t=tally();
    for(let k=0;k<N;k++)add(t,one(1,D=>{const now=D.air!=null?-D.air:D.ph==='run'?D.q:9;if(D.st.i===2)D.saw=true;D.saw=true;if(now<=when&&!D.gd)return dive(good?(D.side||0):(D.side?-D.side:1),D.h)}));out.push(lv+'τερματοφύλακας, '+(good?'σωστό σημείο ':'λάθος πλευρά ')+nm+': '+say(t))}}
  for(const [nm,f] of [['τυχαία πλευρά, κάτω, .15 s πριν',D=>{D.my??=rnd()<.5?-1:1;return D.ph==='run'&&D.q<.15&&!D.gd?dive(D.my,0):null}],['κοιτάει το σώμα (.2 s να αντιδράσει)',D=>{if(D.show!=null){D.t0??=G.t;if(G.t-D.t0>.2&&!D.gd)return dive(D.show,0)}else if(D.air!=null&&!D.gd)return dive(1,0)}],['δεν κάνει τίποτα',()=>null]]){if(!mine())continue;const t=tally(),st={};for(let k=0;k<N*2;k++){const r=one(1,f);add(t,r);add(st[r.D.st.s.n]??=tally(),r)}out.push(lv+'τερματοφύλακας, '+nm+': '+say(t));for(const n in st)out.push('      '+n+': '+say(st[n]))}}
game.input();
