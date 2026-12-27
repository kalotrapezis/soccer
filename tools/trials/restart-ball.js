// goal kicks, corners, throw-ins in computer matches with the walks on: who brings the ball, how long, and is there ever a second ball on the grass
const sd=+(Q.get('s')||1),n=+(Q.get('n')||4),K={};let two=0,twoAny=0,jumps=0,maxJ=0,stuck=0;const ex=[];
for(let m=0;m<n;m++){game.start({level:m%3,mins:3,seed:sd*100+m,auto:true});G.scene=null;G.phase='play';G.kickPending=null;G.walks=true;mode='match';G.teams[0].human=null;
 let R=null,rec=null,last=null;
 for(let i=0;i<60*200&&G.phase!=='end';i++){simStep(1/60);const r=G.restart;
  if(r!==R){if(rec){const k=rec.kind+(rec.old?' επέστρεψε':' παιδί');(K[k]=K[k]||[]).push(rec.t);if(rec.two){two++;if(ex.length<8)ex.push(sd*100+m+':'+rec.kind+' t='+rec.t.toFixed(1)+' old='+rec.old)}if(rec.t>14)stuck++}
   R=r;last=null;rec=r&&r.su&&(r.su.boy||r.su.old)?{kind:r.kind,old:!!r.su.old,t:0,two:0}:null}
  if(rec&&r){rec.t+=1/60;const su=r.su,d=G.dead,f=su.fb;if(!su.old&&d&&d.x>L-5&&d.x<2255&&d.y>PT-5&&d.y<B+5&&(!su.boy||su.t>su.walk-1))rec.two=1;
   if(f&&!su.done){if(last){const j=Math.hypot(f.x-last.x,f.y-last.y);if(j>maxJ)maxJ=j;if(j>14&&!su.old)jumps++}last={x:f.x,y:f.y}}else last=null}
 }}
for(const k in K){const a=K[k];out.push(k+': '+a.length+', μέσος '+(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1)+' s, μέγιστο '+Math.max(...a).toFixed(1))}
out.push('δεύτερη μπάλα μέσα στο γήπεδο: '+two+' · άλματα '+jumps+' (μέγιστο '+maxJ.toFixed(0)+' px) · πάνω από 14 s: '+stuck,...ex);
