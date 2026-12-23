/* ---------- visible car damage: crumple panels where the car is hit, crack the glass, smash the headlights ---------- */
const GLASSCRACK=new THREE.MeshStandardMaterial({color:C('#b9c4c9'),roughness:.42,metalness:.05,transparent:true,opacity:.62,depthWrite:false,side:THREE.DoubleSide,envMapIntensity:1.2});
/*@include src/cardmg.js*/
function dentCar(c,px,pz,nx,nz,amt){CDMG.hit(c,px,pz,nx,nz,amt)}
function restoreCar(c){CDMG.fix(c);c.headBroken=false;c.glassBroken=false}
/* ---------- police: roadblocks ahead of a fleeing car (3+ stars) ---------- */
const BLOCKS=[];
window.__BLOCKS=BLOCKS;window.__dent=dentCar;window.__nodeP=(i,j)=>nodeP(i,j);function updateRoadblocks(dt){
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
