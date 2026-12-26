// what the commentators say in whole matches: how often each moment comes, how many first lines it has, the names, two at once. Query (with test&only=none): n (matches), mins, sd, en=1, log=1 (every line)
const N=+Q.get('n')||4,cnt={},evs={};OPT.comm=0;OPT.vcomm=100;if(Q.get('en'))OPT.clang=1;const B=COMM[OPT.clang===1?'en':'el'];let tot=0,over=0;const per=[];
for(let m=0;m<N;m++){game.start({level:1+m%2,mins:+(Q.get('mins')||5),seed:(+Q.get('sd')||0)*100+m+4100,auto:true,closeups:m%2===0});mode='match';if(m%2)game.bot('runner');const a=Comm.said.length;let k=0;
 for(let i=0;i<60*900&&k<1500;i++){if(G.phase!=='end')simStep(1/60);else k++;coachStep(1/60);Comm.step(1/60)}game.bot(null);
 const s=Comm.said.slice(a);tot+=s.length;for(let i=1;i<s.length;i++)if(s[i][0]<s[i-1][0]+COMM.d[s[i-1][3]]-.06)over++;
 for(const x of s){const q=cnt[x[1]+'/'+x[2]]=cnt[x[1]+'/'+x[2]]||{n:0,ids:{}};q.n++;q.ids[x[3]]=(q.ids[x[3]]||0)+1}
 for(const e of G.ev)evs[e.type]=(evs[e.type]||0)+1;
 per.push(s.length+' lines, names '+s.filter(x=>x[1][0]==='@'&&x[2]==='s').length/2+', goals '+(G.teams[0].score+G.teams[1].score));
 if(Q.get('log'))out.push(...s.map(x=>x.join(' ')))}
out.push('matches '+N+', lines '+tot+', overlapping '+over,...per);
out.push('moment/voice  a match  clips');for(const [k,q] of Object.entries(cnt).sort((a,b)=>b[1].n-a[1].n)){const [key,v]=k.split('/'),M=B.m[key];out.push(k.padEnd(18)+(q.n/N).toFixed(1).padStart(6)+String(M?(v==='s'?M.s:M.h.concat(...Object.values(M.r||{}))).length:'-').padStart(6)+'  most often '+Math.max(...Object.values(q.ids)))}
out.push(JSON.stringify(evs));
