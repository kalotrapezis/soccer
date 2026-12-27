// midfielders: first-time passes, how long he waits, where the passes go, where the three styles stand; how the look round reads.
//   part=nums  lv=0|1|2  k0= first match  n= matches (computer against computer, 3 minutes, other clubs each time)      part=kid  the child on «Εύκολο», k0, n
// run it on the live version and the new one with the same numbers: the seeds are the same. One JSON line of sums, so that shards can be added up
const part=Q.get('part')||'nums',lv=+(Q.get('lv')||1),K0=+(Q.get('k0')||0),N=+(Q.get('n')||6),S={},add=(k,v=1)=>S[k]=(S[k]||0)+v;PREP=null;
let R=null,cur=null;const ok=kick,ot=take,FTT=.25;
kick=function(p,dx,dy,spd,vz,kind){const b=G.ball,set=G.restart||G.kickPending||p.gk,own=b.owner===p,v=ok.apply(this,arguments);cur=null;
  if(!set&&(kind==='pass'||kind==='cross')){cur={t:p.team,x:p.x,dir:p.team.dir,p,ft:0};add('pass');
    if(R&&R.p===p&&own){const w=G.t-R.t,q=raw(p,'lps'),c=p.zone==='ΜΕ'?q>=74?'good':q<66?'weak':'mean':null;cur.ft=w<=FTT;add('rcv');add('wait',w);if(cur.ft)add('ft');add('h'+Math.min(9,w/.1|0));if(c){add('m_'+c);add('mw_'+c,w);if(w<=.1)add('m1_'+c);if(cur.ft)add('mft_'+c)}cur.c=c;
      if(R.near)add('mark'),cur.ft&&add('markft')}
    add('sty_'+p.m.style+'_p')}
  R=null;return v};
take=function(p){const b=G.ball,got=b.lastTeam===p.team&&(b.kind==='pass'||b.kind==='cross');
  if(cur){const same=p.team===cur.t;if(same){add('done');if(cur.ft)add('ftdone');if(cur.c){add('mdone_'+cur.c)}const g=(p.x-cur.x)*cur.dir;add(g>120?'fw':g<-120?'bk':'sq')}cur=null}
  const r=ot.apply(this,arguments);R=got&&!p.gk&&!G.restart?{p,t:G.t,near:opp(p.team).players.some(q=>!q.off&&!(q.stun>0)&&dist(q,p)<110)}:null;return r};
if(part==='nums'||part==='kid'){
  for(let i=K0;i<K0+N;i++){game.start({level:part==='kid'?0:lv,mins:3,seed:91000+i,team:i%8,opponent:(i*3+1)%8===i%8?(i+4)%8:(i*3+1)%8,auto:true});if(part==='kid')game.bot('kid');else G.teams[0].human=null;let n=0,pt=null,t0=0;
    while(G.phase!=='end'){simStep(1/60);if(G.possTeam!==pt){if(pt){add('spell',G.t-t0);add('spells')}pt=G.possTeam;t0=G.t}
      if(++n%30===0&&G.phase==='play')for(const t of G.teams){const has=ourBall(t)?'on':'off';for(const p of t.players)if(!p.off&&!p.gk&&p.zone==='ΜΕ'&&/Κόφτης|Παντού|Δημιουργός/.test(p.m.style)){const q='sty_'+p.m.style+'_'+has;add(q);add(q+'x',(p.x-ownX(t))*t.dir/20);add(q+'h',p.hx*105);add(q+'b',dist(p,G.ball)/20);
        if(has==='on'&&(goalX(t)-p.x)*t.dir<PBD)add(q+'box');if(has==='off'&&(p.x-ownX(t))*t.dir<PBD)add(q+'box')}}}
    game.bot(null);add('games');add('min',G.t/60);const e=G.ev;add('first_ev',e.filter(x=>x.type==='first-time').length);
    G.teams.forEach((t,k)=>{for(const f of ['shots','passes','done'])add('st_'+f+(part==='kid'?k:''),t.st[f]);add('goals'+(part==='kid'?k:''),t.score)});
    if(part==='kid')add(G.teams[0].score>G.teams[1].score?'win':G.teams[0].score<G.teams[1].score?'loss':'draw')}
  for(const k in S)S[k]=+S[k].toFixed(3);out.push(JSON.stringify(S))}
