/* ---------- visible car damage: crumple panels where the car is hit, crack the glass, smash the headlights ---------- */
const GLASSCRACK=new THREE.MeshStandardMaterial({color:C('#b9c4c9'),roughness:.42,metalness:.05,transparent:true,opacity:.62,depthWrite:false,side:THREE.DoubleSide,envMapIntensity:1.2});
/*@include src/cardmg.js*/
function dentCar(c,px,pz,nx,nz,amt,w){CDMG.hit(c,px,pz,nx,nz,amt,w)}
// v170: one rule for every crash. dv = how much speed this car lost in the hit (m/s), w = how wide the contact was (m).
// Metal bends about in proportion to the speed lost, and only above ~12 km/h; a pole takes the same force on a small spot, so it goes deeper but narrow, a wall spreads it.
// The car's health goes down with the energy (speed squared), so taps cost nothing and only really hard hits matter.
// What the solid behind PO looks like from the side it was hit: its width, never more than the car itself shows
function hitWidth(c,nx,nz,q){const t=c.t,s=Math.abs(nx*Math.cos(c.h)-nz*Math.sin(c.h)),face=s>.7?Math.min(t.L*.6,2.6):t.W;if(!q)return face;let w=face;
  if(q.r!==undefined)w=q.r*2;else if(q.ca!==undefined){const a=Math.abs(nx*q.ca+nz*q.sa);w=2*(a>.7?q.hd:q.hw)}else if(q.x0!==undefined)w=Math.abs(nx)>.7?q.z1-q.z0:q.x1-q.x0;return clamp(w,.15,face)}
function crashCar(c,px,pz,nx,nz,dv,w,by,k=1){if(!(dv>1.4))return 0;w=w||c.t.W;const heavy=Math.pow(1.2/Math.max(.8,c.t.m),.35),dep=Math.max(dv>2?.014:0,(dv-3.3)*.0175)*Math.pow(clamp(1.7/w,1,6),.28)*heavy;
  if(dep>0)dentCar(c,px,pz,nx,nz,dep,w);SUSP.crash(c,px,pz,nx,nz,dv,dep);const e=Math.max(0,dv-5),d=e*e*.038*heavy*k;if(d>0)hurtCar(c,d,by);return dep}
function restoreCar(c){CDMG.fix(c);SUSP.fix(c);c.headBroken=false;c.glassBroken=false}
/* ---------- police: roadblocks ahead of a fleeing car (3+ stars) ---------- */
const BLOCKS=[];
window.__BLOCKS=BLOCKS;window.__dent=dentCar;window.__crash=crashCar;window.__nodeP=(i,j)=>nodeP(i,j);function updateRoadblocks(dt){
  for(let i=BLOCKS.length-1;i>=0;i--){const b=BLOCKS[i];const far=b.cars.every(c=>c.gone||c.dead||hyp(c.x-focus.x,c.z-focus.z)>220);if(far||!player.stars){for(const c of b.cars)if(!c.gone&&!c.driver&&!onScreen(c.x,c.z))removeCar(c);if(b.cars.every(c=>c.gone||c.driver||c.dead))BLOCKS.splice(i,1)}
    else for(const c of b.cars)if(!c.gone&&!c.dead&&c.ai&&c.ai.mode==='block'){c.inT=0;c.inS=0;c.inH=true;c.siren=true}}
  if(player.stars<3||!player.car||BLOCKS.length>1)return;const pc=player.car;
  game.rbT=(game.rbT===undefined?6:game.rbT)-dt;if(game.rbT>0||Math.abs(pc.vf)<11)return;game.rbT=rnd(16,26);
  const f=fwd(pc.h),ax=Math.abs(f[0])>Math.abs(f[1]),d=ax?[Math.sign(f[0]),0]:[0,Math.sign(f[1])];
  let best=null,bs=1e9;for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){const[nx,nz]=nodeP(i,j),rx=nx-pc.x,rz=nz-pc.z,along=rx*d[0]+rz*d[1],lat=Math.abs(rx*d[1]-rz*d[0]);if(along<85||along>175||lat>6)continue;const s=Math.abs(along-120)+lat*4;if(s<bs){bs=s;best=[nx,nz]}}
  if(!best)return;const p=[-d[1],d[0]],cx=best[0]-d[0]*15,cz=best[1]-d[1]*15,hh=Math.atan2(p[0],p[1]);if(cars.some(c=>hyp(c.x-cx,c.z-cz)<7))return;
  const B={cars:[]};for(const s of[-1,1]){const x=cx+p[0]*s*2.6,z=cz+p[1]*s*2.6;const c=newCar(player.stars>=4&&s>0?'swat':s>0?'police2':'police',x,z,hh+(s>0?PI:0));c.sleep=false;c.siren=true;c.ai={mode:'block',crew:0,t:0};B.cars.push(c);
    for(const e of[-1,1]){const hx=x-d[0]*-3.2+p[0]*e*1.1,hz=z-d[1]*-3.2+p[1]*e*1.1,r=pushOut(hx,hz,.32,.1);newHuman(r.x,r.z,{kind:'cop',hp:player.stars>3?120:80,weapon:player.stars>3?'smg':'pistol',look:COPLOOK(),home:c,h:Math.atan2(-d[0],-d[1]),alert:true})}}
  BLOCKS.push(B);toast('','מחסום משטרתי לפניכם!',1.8)}
