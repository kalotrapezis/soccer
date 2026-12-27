// the long throw of the computer from the moment it is set up: 12 pictures a second, run-up and throw
const big=document.createElement('canvas');big.width=1836;big.height=570;const x2=big.getContext('2d');x2.font='bold 14px sans-serif';
game.start({level:1,mins:3,seed:11,team:0,auto:true,closeups:false,env:{stadium:2,time:0,weather:0}});mode='match';G.scene=null;G.phase='play';G.kickPending=null;const t=G.teams[0];t.human=null;
startRestart('throwin',t,goalX(t)-t.dir*240,PT);const r=G.restart,x0=r.x;let n=0,go=null,min=99,lbs=[];
for(let i=0;i<900&&n<54;i++){simStep(1/60);if(G.restart===r){lbs.push(r.lb);if(r.go&&go==null)go=i}
 if(go!=null||r.lb>66){if(i%3===0){G.cfocus={x:x0,y:PT+10,z:1.12};for(let q=0;q<(n?3:80);q++)updateCam(1/30);draw();const a=P(x0,PT,0),z=cv.width/VW;x2.drawImage(cv,(a[0]-60)*z,(a[1]-88)*z,92*z,96*z,(n%18)*102,Math.floor(n/18)*190,100,186*.56);x2.fillStyle='#ff0';x2.fillText((i/60).toFixed(2),(n%18)*102+2,Math.floor(n/18)*190+13);n++}}}
out.push('long '+r.long+' go '+(go/60).toFixed(2)+' max lb '+Math.max(...lbs).toFixed(0)+' far '+!!r.far,big.toDataURL('image/jpeg',.88));
