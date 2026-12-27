// the keeper went the wrong way: n staged shots, the ball passes 0.2–1.3 m behind his hips; how many his foot saves, where it goes; pic=1 pictures of the first ones
const n=+Q.get('n')||400,big=document.createElement('canvas');big.width=1700;big.height=820;const x2=big.getContext('2d'),R={};let row=0;
for(let k=0;k<n;k++){labV2(3000+k);const t=G.teams[0],kt=G.teams[1],g=kt.players[0],X=goalX(t),s=t.dir,u=k%2?1:-1,gap=4+(k%6)*4,ab=[55,75,90][k%3];pinAb(g,{ref:ab});const tt=.42,D=240,sp=D/tt;
 const passY=CY+u*(12+k%5*6);Object.assign(g,{x:X-s*12,y:passY-u*gap+(-u)*0,vx:0,vy:0,stun:0,need:null,gkT:null,dived:true,setT:0});
 g.y=passY-u*(gap+2)+u*26;startDive(g,g.x,g.y-u*50,.36,6);Object.assign(G.ball,{owner:null,x:X-s*(D+12),y:passY,z:2,vx:s*sp,vy:0,vz:(4-2)/tt+GR*tt/2,kind:'shot',lastTeam:t,net:0,chip:false,late:0,kickT:.2,tf:undefined,hi:undefined});G.noRush=true;
 const e0=G.ev.length;let res='',at=-1;const fr=[];for(let i=0;i<150&&!res;i++){simStep(1/60);const e=G.ev.slice(e0);const sv=e.find(e=>e.type==='save');if(sv&&at<0)at=i;if(e.some(e=>e.type==='goal'))res='γκολ'+(at>=0?' μετά από σωσίμα':'');else if(G.restart)res=G.restart.kind+(sv?' '+sv.kind+(sv.trail?' ΠΟΔΙ':''):'');
  if(Q.get('pic')&&row<5){G.cfocus={x:X-s*14,y:passY,z:1.12};for(let q=0;q<(i?2:40);q++)updateCam(1/30);draw();if(i>=10&&i<50&&i%4===2){const c=document.createElement('canvas');c.width=168;c.height=152;const a=P(X-s*14,passY,0),z=cv.width/VW;c.getContext('2d').drawImage(cv,(a[0]-42)*z,(a[1]-50)*z,84*z,76*z,0,0,168,152);fr.push([i,c])}}}
 res=res||'αλλού';const K=ab+' '+res;R[K]=(R[K]||0)+1;R['Σ'+ab]=(R['Σ'+ab]||0)+1;
 if(Q.get('pic')&&row<5&&(at>=0&&/ΠΟΔΙ/.test(res)||row===4&&/^γκολ$/.test(res))){fr.forEach(([i,c],j)=>{x2.drawImage(c,j*170,row*160);x2.fillStyle='#ff0';x2.font='bold 14px sans-serif';x2.fillText((i/60).toFixed(2)+(j?'':' '+res),j*170+3,row*160+14)});row++}}
out.push(JSON.stringify(R));if(Q.get('pic'))out.push(big.toDataURL('image/jpeg',.85));
