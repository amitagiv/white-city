/* ---------- visible car damage: crumple panels where the car is hit, crack the glass, smash the headlights ---------- */
const GLASSCRACK=new THREE.MeshStandardMaterial({color:C('#b9c4c9'),roughness:.42,metalness:.05,transparent:true,opacity:.62,depthWrite:false,side:THREE.DoubleSide,envMapIntensity:1.2});
function dentCar(c,px,pz,nx,nz,amt){if(!c||c.dead||c.gone||amt<.015||c.custom)return;if(!c.dmg&&c.mB&&!c.mB.geometry.attributes.position.array)return;amt=Math.min(amt,.3);
  const s=Math.sin(c.h),k=Math.cos(c.h),dx=px-c.x,dz=pz-c.z,lx=dx*k-dz*s,lz=dx*s+dz*k,dirx=nx*k-nz*s,dirz=nx*s+nz*k;
  if(!c.dmg){c.dmg={orig:{}};for(const n of['mB','mT','mC','mL','mD','mR','mG','mLs']){const m=c[n];if(!m)continue;c.dmg.orig[n]=m.geometry;m.geometry=m.geometry.clone();m.geometry.userData.o=Float32Array.from(m.geometry.attributes.position.array)}}
  const R=.75+amt*2.2,ly=.55+Math.random()*.2;
  for(const n in c.dmg.orig){const g=c[n].geometry,P=g.attributes.position,a=P.array,o=g.userData.o;let hit=false;const moved=[];
    for(let i=0;i<a.length;i+=3){const vx=a[i]-lx,vz=a[i+2]-lz,vy=(a[i+1]-ly)*.8,d=Math.sqrt(vx*vx+vz*vz+vy*vy);if(d>=R)continue;moved.push(i/3);
      const f=(1-d/R),w=f*f*amt*(.8+.35*Math.sin(o[i]*5.3+o[i+2]*3.1)*Math.cos(o[i+1]*4.7+o[i+2]*2.3));
      a[i]+=dirx*w;a[i+2]+=dirz*w;a[i+1]-=w*.25*Math.max(0,a[i+1]-ly);
      const ex=a[i]-o[i],ey=a[i+1]-o[i+1],ez=a[i+2]-o[i+2],el=Math.sqrt(ex*ex+ey*ey+ez*ez);if(el>.45){const q=.45/el;a[i]=o[i]+ex*q;a[i+1]=o[i+1]+ey*q;a[i+2]=o[i+2]+ez*q}hit=true}
    if(hit){P.needsUpdate=true;dentNormals(g,moved);g.computeBoundingSphere()}}
  if(c.dg&&!c.dmg.door&&Math.abs(lx)>c.t.W*.3&&amt>.06){c.dmg.door=true}
  c.dmg.total=(c.dmg.total||0)+amt;
  if(lz>c.t.L/2-1.1&&amt>.07&&!c.headBroken){c.headBroken=true;c.mL.material=CM.headOff;c.mL.visible=false;c.mD.visible=false;spark(px,c.y+.6,pz,6)}
  if(!c.glassBroken&&(c.dmg.total>.45||amt>.17)){c.glassBroken=true;c.mG.material=GLASSCRACK;for(let i=0;i<10;i++)puff(px+rnd(-.4,.4),c.y+1,pz+rnd(-.4,.4),{vy:rnd(1,2.5),g:9,l:.6,s:.06,ds:0,r:.85,gr:.9,b:.95,a:.9})}}
// re-shade only the crumpled area: average the new face normals over vertices that share a position (keeps the car's hard edges elsewhere)
function dentNormals(g,moved){if(!moved.length)return;const P=g.attributes.position.array,N=g.attributes.normal,I=g.index?g.index.array:null,nt=I?I.length/3:P.length/9;
  const key=i=>Math.round(P[i*3]*400)+'_'+Math.round(P[i*3+1]*400)+'_'+Math.round(P[i*3+2]*400),mv=new Set(moved),acc=new Map(),keys=new Map();for(const i of moved)keys.set(i,key(i));
  const want=new Set(keys.values());const v=(i,k)=>P[i*3+k];
  for(let t=0;t<nt;t++){const A=I?I[t*3]:t*3,B=I?I[t*3+1]:t*3+1,Cc=I?I[t*3+2]:t*3+2;if(!mv.has(A)&&!mv.has(B)&&!mv.has(Cc))continue;
    const ux=v(B,0)-v(A,0),uy=v(B,1)-v(A,1),uz=v(B,2)-v(A,2),wx=v(Cc,0)-v(A,0),wy=v(Cc,1)-v(A,1),wz=v(Cc,2)-v(A,2),nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx;
    for(const q of[A,B,Cc]){const k=keys.get(q)||key(q);if(!want.has(k))continue;let s=acc.get(k);if(!s)acc.set(k,s=[0,0,0]);s[0]+=nx;s[1]+=ny;s[2]+=nz}}
  for(const i of moved){const s=acc.get(keys.get(i));if(!s)continue;const l=Math.hypot(s[0],s[1],s[2]);if(l<1e-9)continue;const ox=N.getX(i),oy=N.getY(i),oz=N.getZ(i);let x=s[0]/l,y=s[1]/l,z=s[2]/l;if(x*ox+y*oy+z*oz<0){x=-x;y=-y;z=-z}
    const bx=ox*.35+x*.65,by=oy*.35+y*.65,bz=oz*.35+z*.65,bl=Math.hypot(bx,by,bz)||1;N.setXYZ(i,bx/bl,by/bl,bz/bl)}N.needsUpdate=true}
function restoreCar(c){if(!c.dmg)return;for(const n in c.dmg.orig){c[n].geometry.dispose();c[n].geometry=c.dmg.orig[n]}c.dmg=null;c.headBroken=false;c.glassBroken=false;c.mG.material=CM.glass;c.mL.visible=true;c.mD.visible=true}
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
