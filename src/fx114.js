/* ---------------------------------------------------------------- v114: small-world physics and ambient motion.
   PHYS: the green wheelie bins along the streets (eywalk BIN) and a set of traffic cones are rigid bodies: cars (yours and traffic) and the
   player knock them over, they tumble with gravity, bounce on groundY and come to rest; their collision box switches off once moved, and they
   reset when you are far away. LEAF: leaves drop from the trees near the camera, flutter down in the wind and settle on the ground for a while.
   SWAY: the strings of bulbs (Karaso courtyard, the shop strip) swing gently. Off on __ULTRA / __MIN. */
const FX114=(function(){
  const OFF=window.__ULTRA||window.__MIN||/nofx/.test(location.search),MOB=window.__MOB||window.__LITE;
  const _q=new THREE.Quaternion(),_e=new THREE.Euler(),_v=new THREE.Vector3(),_s=new THREE.Vector3(1,1,1),_m=new THREE.Matrix4(),_w=new THREE.Vector3(),_dq=new THREE.Quaternion();
  // ---------------- rigid props
  const B=[];   // {im,i,x,y,z,q,vx,vy,vz,ax,ay,az,hx,hy,hz(half size),oy(centre height over base),home:[x,y,z,ry],act,rest,obb}
  let coneIM=null;
  function addBody(im,i,x,y,z,ry,hx,hy,hz,obb,mass){const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry,0));
    B.push({im,i,x,y,z,q,vx:0,vy:0,vz:0,ax:0,ay:0,az:0,hx,hy,hz,home:[x,y,z,ry],act:false,rest:0,obb,mass:mass||1,away:0})}
  function initBodies(){
    const W=window.__WALK;if(W&&W.binIM&&W.BIN)W.BIN.forEach((o,i)=>addBody(W.binIM,i,o[0],o[2],o[1],o[3],.29,.5,.35,o.obb,1));
    const HB=window.__EYBINS;if(HB&&HB.im)HB.BN.forEach((o,i)=>addBody(HB.im,i,o[0],o[2],o[1],o[3],.29,.52,.35,o.obb,1));
    // traffic cones: a few road-work groups on the kerb near the Karaso start point and along the walk route
    const S0=typeof window.__EYSPAWN==='function'?__EYSPAWN():window.__EYSPAWN,sp=S0&&(Array.isArray(S0)?S0:[S0.x,S0.z]),M=window.__EYMASK,pts=[];
    if(sp&&M){const cx=sp[0],cz=sp[1];for(let r=6;r<40&&pts.length<8;r+=.7){for(let a=0;a<6.28&&pts.length<8;a+=.35){const x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r;if((M(x,z)&1)&&!(M(x+1.2,z)&1&&M(x-1.2,z)&1&&M(x,z+1.2)&1&&M(x,z-1.2)&1)){if(pts.every(p=>Math.hypot(p[0]-x,p[1]-z)>1.4))pts.push([x,z])}}}}
    if(W&&W.RT&&M)for(let k=1;k<5;k++){const i0=Math.floor(W.RT.length*k/5),p=W.RT[i0],q=W.RT[Math.min(W.RT.length-1,i0+1)];let dx=q[0]-p[0],dz=q[1]-p[1];const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;
      // walk sideways (right of the route) to the last asphalt cell: the cones stand 0.45 m inside the kerb, in a line along it
      let e=0;while(e<9&&(M(p[0]-dz*(e+.25),p[1]+dx*(e+.25))&1))e+=.25;if(e<1)continue;const o=e-.45;
      for(let j=0;j<4;j++)pts.push([p[0]-dz*o+dx*j*1.6,p[1]+dx*o+dz*j*1.6])}
    if(pts.length){const g=(()=>{const L=[];L.push({g:new THREE.BoxGeometry(.4,.04,.4),m:T_(0,.02,0),c:C('#202224')});L.push({g:new THREE.ConeGeometry(.15,.68,14,1,true),m:T_(0,.38,0),c:C('#ff5a14')});
        for(const y of[.3,.48])L.push({g:new THREE.CylinderGeometry(.155-.17*(y-.04)/.7+.006,.155-.17*(y-.04)/.7+.016,.08,14,1,true),m:T_(0,y,0),c:C('#f3f3ee')});return merge(L)})();
      coneIM=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.55,side:THREE.DoubleSide}),pts.length);coneIM.castShadow=true;coneIM.receiveShadow=true;coneIM.frustumCulled=false;coneIM.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      pts.forEach((p,i)=>{const y=groundY(p[0],p[1]);coneIM.setMatrixAt(i,TR(p[0],y,p[1],0,i,0));addBody(coneIM,i,p[0],y,p[1],i,.2,.36,.2,null,.25)});scene.add(coneIM)}
  }
  const corners=[[-1,-1,-1],[1,-1,-1],[-1,-1,1],[1,-1,1],[-1,1,-1],[1,1,-1],[-1,1,1],[1,1,1]];
  function lowest(b){let lo=1e9;for(const c of corners){_v.set(c[0]*b.hx,c[1]*b.hy+b.hy,c[2]*b.hz).applyQuaternion(b.q);if(_v.y<lo)lo=_v.y}return lo}
  function write(b){_m.compose(_w.set(b.x,b.y,b.z),b.q,_s);b.im.setMatrixAt(b.i,_m);b.im.instanceMatrix.needsUpdate=true}
  function hit(b,vx,vz,sp,push){b.act=true;b.rest=0;if(b.obb)b.obb.off=true;const k=1/Math.sqrt(b.mass);
    b.vx=vx*1.1*k+push[0];b.vz=vz*1.1*k+push[1];b.vy=Math.min(6,1.2+sp*.18)*k;const t=Math.min(12,sp*.9+2)*k;b.ax=(Math.random()-.5)*t;b.az=(Math.random()-.5)*t;b.ay=(Math.random()-.5)*t*.5}
  function physStep(dt){if(!B.length)return;const fx=focus.x,fz=focus.z;
    for(const b of B){const dxp=b.x-fx,dzp=b.z-fz,far=dxp*dxp+dzp*dzp>9e4;
      if(far){if(b.act||b.away){b.away+=dt;if(b.away>20)reset(b)}continue}
      // contacts: cars, then the player on foot
      for(const c of cars){if(c.dead)continue;const dx=b.x-c.x,dz=b.z-c.z;if(Math.abs(dx)>6||Math.abs(dz)>6)continue;const s=Math.sin(c.h),k=Math.cos(c.h),a=dx*s+dz*k,l=dx*k-dz*s,sp=Math.hypot(c.vx||0,c.vz||0);
        if(Math.abs(a)<c.t.L/2+b.hx&&Math.abs(l)<c.t.W/2+b.hz&&sp>1.2&&b.y<c.y+1.5){const side=l>=0?1:-1;hit(b,c.vx||0,c.vz||0,sp,[k*side*sp*.25,-s*side*sp*.25]);if(c.vf)c.vf*=1-.03*b.mass}}
      const h=player.hum;if(!player.car&&!player.veh&&h){const dx=b.x-h.x,dz=b.z-h.z,d=Math.hypot(dx,dz);if(d<b.hx+.35&&(h.sp||0)>.8&&Math.abs(b.y-h.y)<1){hit(b,dx/d*(1+h.sp*.4),dz/d*(1+h.sp*.4),h.sp*.3,[0,0]);b.vy*=.4}}
      if(!b.act)continue;
      b.vy-=9.8*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;
      const w=Math.hypot(b.ax,b.ay,b.az);if(w>1e-4){_dq.setFromAxisAngle(_v.set(b.ax/w,b.ay/w,b.az/w),w*dt);b.q.premultiply(_dq).normalize()}
      const g=groundY(b.x,b.z),lo=b.y+lowest(b);
      if(lo<g){b.y+=g-lo;if(b.vy<0)b.vy=-b.vy*.28;b.vx*=.82;b.vz*=.82;b.ax*=.8;b.ay*=.8;b.az*=.8;
        // settle: tip towards the nearest face-down orientation once slow
        if(Math.hypot(b.vx,b.vz)<.6&&Math.abs(b.vy)<.6){_e.setFromQuaternion(b.q,'YXZ');const sn=a=>Math.round(a/(Math.PI/2))*(Math.PI/2);_q.setFromEuler(new THREE.Euler(sn(_e.x),_e.y,sn(_e.z),'YXZ'));b.q.slerp(_q,Math.min(1,dt*4));b.ax*=.5;b.az*=.5}}
      const sp=Math.hypot(b.vx,b.vy,b.vz)+w*.1;if(sp<.08&&lo<=g+.02){b.rest+=dt;if(b.rest>.6){b.act=false;b.vx=b.vy=b.vz=b.ax=b.ay=b.az=0}}else b.rest=0;
      write(b)}}
  function reset(b){b.away=0;b.act=false;b.x=b.home[0];b.y=b.home[1];b.z=b.home[2];b.q.setFromEuler(_e.set(0,b.home[3],0));b.vx=b.vy=b.vz=b.ax=b.ay=b.az=0;if(b.obb)b.obb.off=false;write(b)}
  // ---------------- falling leaves
  const NL=OFF?0:MOB?110:260;let LIM=null;const LF=[];let TG=null;
  const LV=[[0,0,-.045],[.028,0,0],[0,0,.05],[-.028,0,0]];let LPA=null;
  function leafInit(){if(!NL)return;const g=new THREE.BufferGeometry(),pos=new Float32Array(NL*12),col=new Float32Array(NL*12),idx=[],nor=new Float32Array(NL*12);
    const P=['#6e8a32','#8a9a3a','#b49a3c','#a8742e','#7f5a2a','#5f7a2c'].map(C);
    for(let i=0;i<NL;i++){const c=P[i%P.length];for(let k=0;k<4;k++){col.set([c.r,c.g,c.b],i*12+k*3);nor[i*12+k*3+1]=1;pos[i*12+k*3+1]=-999}idx.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3);
      LF.push({x:0,y:-999,z:0,vy:0,ph:Math.random()*6,t:0,life:0,g:0,s:.8+Math.random()*.6})}
    LPA=new THREE.BufferAttribute(pos,3);LPA.setUsage(THREE.DynamicDrawUsage);g.setAttribute('position',LPA);g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setIndex(idx);
    LIM=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.7}));LIM.frustumCulled=false;LIM.castShadow=false;LIM.receiveShadow=true;scene.add(LIM)}
  function treeGrid(){const T=window.__TRS;if(!T||!T.length)return null;const G=new Map();for(const t of T){const k=Math.floor(t.x/24)*100003+Math.floor(t.z/24);let L=G.get(k);if(!L)G.set(k,L=[]);L.push(t)}return G}
  let spawnAcc=0;
  function leafStep(dt){if(!LIM)return;if(!TG){TG=treeGrid();if(!TG)return}const cx=camera.position.x,cz=camera.position.z,wind=UT.value;
    const vis=!(INTON||player.veh||camera.position.y>groundY(cx,cz)+60);LIM.visible=vis;if(!vis)return;
    spawnAcc+=dt*NL/7;
    for(let i=0;i<NL;i++){const L=LF[i];
      if(L.y<-900){if(spawnAcc<1)continue;// pick a tree near the camera
        const ix=Math.floor(cx/24)+Math.floor(Math.random()*5)-2,iz=Math.floor(cz/24)+Math.floor(Math.random()*5)-2,A=TG.get(ix*100003+iz);if(!A)continue;const t=A[Math.floor(Math.random()*A.length)];
        const r=Math.random()*2.6*t.s;const a=Math.random()*6.28;L.x=t.x+Math.cos(a)*r;L.z=t.z+Math.sin(a)*r;L.y=t.y+(3+Math.random()*4)*t.s;L.g=groundY(L.x,L.z);L.vy=-(.5+Math.random()*.5);L.t=0;L.life=0;spawnAcc-=1;continue}
      L.t+=dt;if(L.y>L.g+.02){L.y+=L.vy*dt;L.x+=(Math.sin(wind*.4+L.ph)*.35+.45+Math.sin(L.t*2.3+L.ph)*.5)*dt;L.z+=(Math.cos(wind*.3)*.2+Math.cos(L.t*1.9+L.ph)*.45)*dt;if(L.y<=L.g+.02)L.y=L.g+.02}
      else{L.life+=dt;if(L.life>8)L.y=-999}
      const fl=L.y>L.g+.03;_e.set(fl?Math.sin(L.t*3.1+L.ph)*1.1:0,L.ph+L.t*(fl?1.4:0),fl?Math.cos(L.t*2.7+L.ph)*.9:0);_q.setFromEuler(_e);const sc=L.s*(L.life>6?Math.max(.01,(8-L.life)/2):1);
      const A=LPA.array;for(let k=0;k<4;k++){const q=LV[k];_v.set(q[0]*sc,q[1]*sc,q[2]*sc).applyQuaternion(_q);A[i*12+k*3]=L.x+_v.x;A[i*12+k*3+1]=L.y+_v.y;A[i*12+k*3+2]=L.z+_v.z}}
    LPA.needsUpdate=true}
  // ---------------- swaying bulb strings
  function sway(){const N=window.__N3;const m=N&&N.k_bulb;if(!m||m.userData.sw114)return;m.userData.sw114=1;const ob=m.onBeforeCompile;
    m.onBeforeCompile=(sh,r)=>{if(ob)ob(sh,r);sh.uniforms.uT114=UT;sh.vertexShader='uniform float uT114;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
{vec3 ip=vec3(instanceMatrix[3]);float a=uT114*1.5+ip.x*.55+ip.z*.35;transformed.x+=sin(a)*.035+sin(a*2.3)*.01;transformed.z+=cos(a*.8+ip.x)*.03;transformed.y+=-abs(sin(a))*.01;}
#endif`)};m.customProgramCacheKey=()=>'bsw114';m.needsUpdate=true}
  let inited=false,t0=0;
  // admin panel: extra loose props (20 of each kind). geo = {g geometry, hx,hy,hz half size, mass}; bins and cones borrow the town's own shape
  const XK={};
  function spawn(k,x,z,ry,geo){let K=XK[k];if(!K){let g=geo&&geo.g,m=geo&&geo.mat,S=geo||{};if(k==='bin'){const H=(window.__EYBINS&&__EYBINS.im)||(window.__WALK&&__WALK.binIM);if(!H)return null;g=H.geometry;m=H.material;S={hx:.29,hy:.52,hz:.35,mass:1}}else if(k==='cone'){if(!coneIM)return null;g=coneIM.geometry;m=coneIM.material;S={hx:.2,hy:.36,hz:.2,mass:.25}}if(!g)return null;
      const im=new THREE.InstancedMesh(g,m||new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7}),20);im.castShadow=im.receiveShadow=true;im.frustumCulled=false;im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);for(let i=0;i<20;i++)im.setMatrixAt(i,_m.makeScale(0,0,0));scene.add(im);K=XK[k]={im,S,free:Array.from({length:20},(_,i)=>19-i)}}
    if(!K.free.length)return null;const i=K.free.pop(),S=K.S;addBody(K.im,i,x,groundY(x,z),z,ry,S.hx,S.hy,S.hz,null,S.mass);const b=B[B.length-1];b.K=K;write(b);return b}
  function unspawn(b){const i=B.indexOf(b);if(i<0||!b.K)return;B.splice(i,1);b.im.setMatrixAt(b.i,_m.makeScale(0,0,0));b.im.instanceMatrix.needsUpdate=true;b.K.free.push(b.i)}
  return{spawn,unspawn,update(dt){if(OFF)return;dt=Math.min(dt,.05);if(!inited){if(!t0)t0=performance.now();if(performance.now()-t0<4000)return;inited=true;try{const q=location.search;if(!/fxnb/.test(q))initBodies();if(!/fxnl/.test(q))leafInit();if(!/fxns/.test(q))sway()}catch(e){console.warn('FX114',e)}window.__FX114={B,LF}}
    try{physStep(dt)}catch(e){}try{leafStep(dt)}catch(e){}}}
})();
