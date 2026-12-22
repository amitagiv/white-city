/* ---------- extra mobility (GTA-style): crouch, dive roll, vault, climb, swim, quick stop, fall & get up — CMU mocap ---------- */
const MV=(()=>{const o={};for(const k in MOVES){const c=MOVES[k],b=atob(c.q),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);const q=new Int16Array(u.buffer),f=new Float32Array(q.length);for(let i=0;i<q.length;i++)f[i]=q[i]/32767;o[k]={q:f,h:c.h,x:c.x,z:c.z,n:c.h.length,per:c.per,loop:c.loop,dist:c.dist}}return o})();
const _vup=new THREE.Vector3(0,1,0),_vq3=new THREE.Quaternion(),_vq=new THREE.Quaternion(),_vq2=new THREE.Quaternion(),_ve=new THREE.Euler();
const mvAt=(C,u,a)=>{const t=clamp(u,0,1)*(C.n-1),i=Math.min(C.n-2,Math.floor(t)),f=t-i;return a[i]*(1-f)+a[i+1]*f};
// one-shot moves: {k, t, sp (playback rate), w, u0,u1 (clip window), path fn, lock (no player control)}
function playMove(h,k,o){h.mv=Object.assign({k,t:0,sp:1,w:h.mv?h.mv.w:0,u0:0,u1:1,px:0,pz:0,H:h.h},o||{})}
// ---- obstacles: static boxes and car roofs ahead of the player ----
function topAt(x,z,y){let top=-99;const c=cells.get(ck(Math.floor(x/CELL),Math.floor(z/CELL)));
  if(c)for(const q of c.b){if(x<q.x0||x>q.x1||z<q.z0||z>q.z1||q.h>y+.6||q.h<y-1.5||q.glass)continue;if(q.h>top)top=q.h}
  for(const v of cars){if(v.dead&&v.burn)continue;const dx=x-v.x,dz=z-v.z;if(dx*dx+dz*dz>14)continue;const s=Math.sin(v.h),k=Math.cos(v.h),a=dx*s+dz*k,b=dx*k-dz*s;
    if(Math.abs(a)<v.t.L/2-.15&&Math.abs(b)<v.t.W/2-.1){const r=v.y+v.t.roof[1];if(r<=y+.6&&r>top)top=r}}
  return top}
function obstacle(h,dir){const s=Math.sin(dir),k=Math.cos(dir);let best=null;
  for(const d of[.45,.7,.95]){const x=h.x+s*d,z=h.z+k*d,c=cells.get(ck(Math.floor(x/CELL),Math.floor(z/CELL)));
    if(c)for(const q of c.b){if(x<q.x0||x>q.x1||z<q.z0||z>q.z1||q.y0>h.y+.5||q.h<h.y+.35||q.h>h.y+3.0)continue;if(!best||q.h<best.top)best={top:q.h,q,d}}
    for(const v of cars){const dx=x-v.x,dz=z-v.z;if(dx*dx+dz*dz>16)continue;const cs=Math.sin(v.h),ck_=Math.cos(v.h),a=dx*cs+dz*ck_,b=dx*ck_-dz*cs;
      if(Math.abs(a)<v.t.L/2+.05&&Math.abs(b)<v.t.W/2+.05){const r=v.y+v.t.roof[1];if(r>h.y+.35&&r<h.y+3&&(!best||r<best.top))best={top:r,car:v,d}}}
    if(best)break}
  if(!best)return null;
  // how deep is it? walk forward until the top drops away
  let depth=0;for(let e=best.d+.2;e<best.d+3.2;e+=.2){const x=h.x+s*e,z=h.z+k*e;if(topAt(x,z,best.top+.05)<best.top-.2){break}depth=e-best.d}
  best.depth=depth;return best}
// ---- player-side controller hook: returns true if it consumed the frame ----
function moveCtl(h,dt,mx,mz,run,aiming){
  const M=h.mv;
  if(M&&M.lock){M.t+=dt*M.sp;h.h=M.H;const C=MV[M.k],U=Math.min(1,M.t/(M.dur||(C?C.per:1))/(M.u1-M.u0));
    if(M.path){M.path(U);h.vx=h.vz=0}else{const C2=MV[M.k],u=M.u0+(M.u1-M.u0)*U,x=mvAt(C2,u,C2.x),z=mvAt(C2,u,C2.z),dx=x-M.px,dz=z-M.pz;M.px=x;M.pz=z;
      const s=Math.sin(h.h),c=Math.cos(h.h),sc=M.sc||1,r=pushOut(h.x+(dx*c+dz*s)*sc,h.z+(-dx*s+dz*c)*sc,.3,h.y+.1);h.x=r.x;h.z=r.z;h.vx=h.vz=0;
      const gy=Math.max(groundY(h.x,h.z),topAt(h.x,h.z,h.y));h.y=lerp(h.y,gy,Math.min(1,dt*12));h.onG=true;h.vy=0}
    if(U>=1){if(M.end)M.end();M.lock=false;M.stop=true}
    return true}
  return false}
function tryParkour(h,mx,mz,run){
  if(h.mv&&!h.mv.stop)return false;const moving=hyp(mx,mz)>.2,dir=moving?Math.atan2(mx,mz):h.h,ob=obstacle(h,dir);
  if(ob){const rise=ob.top-h.y,s=Math.sin(dir),k=Math.cos(dir),x0=h.x,z0=h.z,y0=h.y;h.h=dir;
    if(rise<=1.35&&ob.depth<1.6&&!ob.car){ // vault over
      const far=ob.d+ob.depth+.75,x1=x0+s*far,z1=z0+k*far,y1=Math.max(groundY(x1,z1),topAt(x1,z1,y0+.4));
      if(Math.abs(y1-y0)<1.2&&!pushOut(x1,z1,.3,y1+.1).hit){
        playMove(h,'vault',{lock:true,sp:1.15,path:u=>{const e=u*u*(3-2*u);h.x=lerp(x0,x1,e);h.z=lerp(z0,z1,e);h.y=lerp(y0,y1,u)+Math.max(0,ob.top+.12-Math.max(y0,y1)-.55)*Math.sin(PI*Math.min(1,u*1.15))},end:()=>{h.onG=true;h.vx=s*3;h.vz=k*3}});return true}}
    // climb up onto it
    const x1=x0+s*(ob.d+.45),z1=z0+k*(ob.d+.45),y1=ob.top;
    if(!pushOut(x1,z1,.28,y1+.1).hit){const tall=rise>1.4,dur=tall?1.45:1.0;
      playMove(h,tall?'climbT':'vault',{lock:true,sp:1,climb:tall,dur,u0:tall?0:0,u1:1,path:u=>{const up=smooth(0,.62,u),fw=smooth(.5,1,u);h.x=lerp(x0,x1,fw);h.z=lerp(z0,z1,fw);h.y=y0+(y1-y0)*up+(tall?Math.sin(PI*smooth(0,.25,u))*.15:0)},end:()=>{h.y=y1;h.onG=true}});
      return true}}
  return false}
// ---- pose layer (after mocap + emote) ----
function movePose(h,b,dt,car){
  if(car){h.mv=null;h.fallS=null;h.cw=0;return}
  let hipY=null,hipW=0;const blend=(C,u,w,loop,from,to)=>{if(w<.01)return;for(let j=from||0;j<(to||16);j++){if(loop)clipQ(C,u,j,_vq);else actQ(C,u,j,_vq);b[j].quaternion.slerp(_vq,w)}};
  // knocked down / dead: real fall onto the face, lie still, then get back up
  const lying=(h.dead||h.down>0)&&!h.sit&&!h.remote;
  if(lying&&!h.fallS&&h.tiltT){h.fallS={t:0,f:h.tiltT>0?'F':'B'};h.getS=null;h.mv=null;h.emote=null}
  if(h.fallS){h.tilt=0;h.tiltT=0;h.mvT=1;const FB=h.fallS.f;
    if(lying){const F=h.fallS;F.t+=dt;const C=MV['fall'+FB],u=Math.min(1,F.t/C.per*1.1),w=smooth(0,.12,F.t);blend(C,u,w,false);hipY=BP.hips[2]+actH(C,u)-MC.h0;hipW=w}
    else{if(!h.getS)h.getS={t:0};const G=h.getS;G.t+=dt;const C=MV['getup'+FB],u=Math.min(1,G.t/C.per*(FB==='F'?1.45:1.7)),w=1-smooth(.85,1,u);
      blend(C,u,w,false);hipY=BP.hips[2]+actH(C,u)-MC.h0;hipW=w;if(u>=1||((h.sp||0)>1.2&&u>.5)){h.fallS=null;h.getS=null;h.mvT=0}}}
  else h.mvT=0;
  // one-shot moves
  const M=h.mv;if(M&&!h.fallS){
    if(!M.lock&&!M.stop){M.t+=dt*M.sp}
    const C=M.k==='climbT'?null:MV[M.k];M.w=M.stop?Math.max(0,M.w-dt*6):Math.min(1,M.w+dt*14);
    if(M.stop&&M.w<=0)h.mv=null;
    else if(M.k==='climbT'){const U=Math.min(1,M.t/(M.dur||1.45)),w=M.w;
      // grab the ledge with both hands, pull up, swing a knee over (cheer = arms up, vault second half = mantle)
      if(U<.5){const E=EM.cheer;blend(E,.35,w*(1-smooth(.35,.5,U)),false,0,10);for(let j=10;j<16;j++){actQ(MV.vault,.05,j,_vq);b[j].quaternion.slerp(_vq,w)}}
      if(U>=.35){const u=.3+(U-.35)/.65*.7;blend(MV.vault,u,w*smooth(.35,.5,U),false)}
      hipY=BP.hips[2]+(U<.5?-.05:-.2*Math.sin(PI*(U-.5)/.5))-MC.h0*0;hipW=w*.6}
    else if(C){const u=M.lock?Math.min(1,M.t/C.per/(M.u1-M.u0))*(M.u1-M.u0)+M.u0:Math.min(1,M.t/C.per);
      if(!M.lock&&u>=1)M.stop=true;
      const lower=M.k==='qstop';blend(C,u,M.w,false,lower?0:0,16);hipY=BP.hips[2]+actH(C,u)-MC.h0;hipW=M.w*(M.k==='vault'?.5:1)}}
  // crouch / sneak
  h.cw=lerp(h.cw||0,h.crouch&&!h.swim&&h.onG&&!h.fallS?1:0,1-Math.exp(-dt*8));
  if(h.cw>.01&&!(M&&M.w>.5)){const C=MV.crouch,sp=h.sp||0;h.cph=(h.cph||0)+dt*sp/C.dist;const armed=h===player.hum&&GUNS[player.cur];
    const mvw=smooth(.05,.5,sp),u=h.cph;for(let j=0;j<16;j++){if(armed&&j>=4&&j<10)continue;clipQ(C,mvw>.02?u:.12,j,_vq);if(mvw<1){actQ(MV.crouch,.12,j,_vq2);_vq2.slerp(_vq,mvw);_vq.copy(_vq2)}b[j].quaternion.slerp(_vq,h.cw)}
    const y=lerp(C.h[3],clipH(C,u),mvw)-.18;hipY=lerp(b[0].position.y,BP.hips[2]+y-MC.h0,1);hipW=Math.max(hipW,h.cw)}
  // swimming: front crawl when moving, treading water when still
  h.swW=lerp(h.swW||0,h.swim?1:0,1-Math.exp(-dt*5));
  if(h.swW>.01){const sp=h.sp||0,mvw=smooth(.25,.9,sp);h.sph=(h.sph||0)+dt/(MV.swim.per*(sp>1.9?.8:1.05));h.tph=(h.tph||0)+dt/MV.tread.per;
    for(let j=0;j<16;j++){clipQ(MV.tread,h.tph,j,_vq);clipQ(MV.swim,h.sph,j,_vq2);
      _vq.slerp(_vq2,mvw);b[j].quaternion.slerp(_vq,h.swW)}
    b[0].quaternion.premultiply(_vq.setFromAxisAngle(_vup,SWIMYAW*mvw*h.swW));
    hipY=lerp(BP.hips[2]-1.0,SWIMH,mvw);hipW=h.swW}
  if(hipY!==null&&hipW>0)b[0].position.y=lerp(b[0].position.y,hipY,hipW);
  if(h.slipT>0){h.slipT=Math.max(0,h.slipT-dt);const s=Math.sin(PI*(1-h.slipT/.42));_ve.set(.32*s,0,-h.slipS*.34*s);b[1].quaternion.premultiply(_vq.setFromEuler(_ve));b[0].position.y-=.2*s;for(const k of[11,14]){_ve.set(-.5*s,0,0);b[k].quaternion.premultiply(_vq.setFromEuler(_ve))}}
  // natural foot placement: each foot stays on its own line (no crossing, no wide stance) — measured on the posed skeleton
  footLines(h,b,dt);
}
let SWIMYAW=0,SWIMH=.2;
window.__mv={playMove,obstacle,topAt,MV,set swimyaw(v){SWIMYAW=v},set swimh(v){SWIMH=v}};

const _fA=new THREE.Vector3(),_fB=new THREE.Vector3(),_fC=new THREE.Vector3(),_fO=new THREE.Vector3(),_fq=new THREE.Quaternion(),_fe=new THREE.Euler();
let FOOTW=.09;
function footLines(h,b,dt){const mvg=smooth(.25,1,h.asp||0);if(h.swim||h.fallS||h.sit||h.dead||(h.mv&&h.mv.w>.3)||h.emote){h.fl=null;return}
  const cp=camera.position;if(h!==player.hum&&((h.x-cp.x)**2+(h.z-cp.z)**2)>35*35)return;
  let r=b[0];while(r.parent&&!r.isSkinnedMesh&&r.parent.type!=='Scene')r=r.parent;r.updateMatrixWorld(true);
  b[0].getWorldPosition(_fA);const fl=h.fl||(h.fl=[0,0]);
  for(const[t,f,sg,k]of[[10,12,1,0],[13,15,-1,1]]){b[t].getWorldPosition(_fB);b[f].getWorldPosition(_fC);
    _fO.copy(_fB).sub(_fA);_fO.y=0;const l=_fO.length();if(l<1e-4)continue;_fO.multiplyScalar(1/l); // outward direction for this leg
    const lat=(_fC.x-_fA.x)*_fO.x+(_fC.z-_fA.z)*_fO.z,len=Math.max(.5,_fB.y-_fC.y+.05);
    const want=clamp((lerp(FOOTW-.03,.045,smooth(2.2,3.2,h.asp||0))-lat)/len,-.05,.22)*mvg;fl[k]+=(Math.max(0,want)-fl[k])*Math.min(1,dt*40); // push out if crossing, pull in a little if too wide
    if(Math.abs(fl[k])>.002){_fe.set(0,0,sg*fl[k]);b[t].quaternion.premultiply(_fq.setFromEuler(_fe));_fe.set(0,0,-sg*fl[k]*.85);b[f].quaternion.multiply(_fq.setFromEuler(_fe))}}}
window.__footw=v=>FOOTW=v;
