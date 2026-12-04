/* ---------- v53: aircraft collisions. Every plane and helicopter (and the parked / taxiing airliners at the gates and on the new
   runways) is a set of spheres along its fuselage, wings and rotor, taken from the real model's dimensions or the procedural model's
   shape. The player's aircraft (or car) is tested against all of them each frame: a hit faster than ~7 m/s is a crash for both,
   a slow bump on the ground just stops you. Wingtips, nose and tail also hit buildings now (not only the centre of the aircraft). */
const ACOLL_LAST={};const ACOLL=(()=>{
  const SH=new Map(),_v=new THREE.Vector3(),_w=new THREE.Vector3(),_m=new THREE.Matrix4();
  // sphere list [x,y,z,r] in the model's frame (G local)
  function line(out,a,b,r0,r1){const d=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),n=Math.max(1,Math.ceil(d/(Math.min(r0,r1)*1.3)));
    for(let i=0;i<=n;i++){const t=i/n;out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,r0+(r1-r0)*t])}}
  function fromLT(t){const T=LT[t],rf=T.L*.05,fy=T.lift+.9+rf,S=[];
    line(S,[0,fy,T.tail-T.zr+rf*.8],[0,fy,T.L+T.tail-T.zr-rf*.6],rf*.85,rf);
    for(const s of[1,-1]){const tip=[s*T.tip[0],T.tip[1]+T.lift,T.tip[2]-T.zr],root=[s*rf*.8,fy-rf*.55,T.tip[2]-T.zr+T.tip[0]*.42];line(S,root,tip,rf*.42,.35)}
    line(S,[0,fy+rf,T.tail-T.zr+2],[0,T.fin+T.lift-1,T.tail-T.zr+1.2],rf*.45,.5);   // fin
    return S}
  // procedural model: bounding box + wing tips found from the vertices (cached per model kind)
  function fromModel(m,heli){const G=m.G;G.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(G.matrixWorld).invert();
    const bb=new THREE.Box3();let tip=null,tx=0;
    G.traverse(o=>{if(!o.isMesh||!o.geometry||!o.geometry.attributes.position||o.isSprite)return;if(o.userData.wcck||(m.real&&isUnderR(o,m.real.R)))return;
      const P=o.geometry.attributes.position,k=P.normalized?1/32767:1;_m.multiplyMatrices(inv,o.matrixWorld);const st=Math.max(1,Math.floor(P.count/1500));
      for(let i=0;i<P.count;i+=st){_v.set(P.getX(i)*k,P.getY(i)*k,P.getZ(i)*k).applyMatrix4(_m);bb.expandByPoint(_v);if(Math.abs(_v.x)>tx){tx=Math.abs(_v.x);tip=_v.clone()}}});
    if(bb.isEmpty())return[[0,1.5,0,3]];
    const L=bb.max.z-bb.min.z,H=bb.max.y-bb.min.y,rf=Math.max(.6,Math.min(H*.28,L*.07)),fy=bb.min.y+Math.max(rf,H*.33),S=[];
    line(S,[0,fy,bb.min.z+rf],[0,fy,bb.max.z-rf],rf,rf);
    if(heli){const ry=bb.max.y-.2,R=Math.max(3,(Math.max(bb.max.x-bb.min.x,L))/2-.5);for(let a=0;a<12;a++){const t=a/12*PI*2;S.push([Math.sin(t)*R*.92,ry,Math.cos(t)*R*.92,.45])}}
    else if(tip&&tx>rf*1.5){for(const s of[1,-1])line(S,[s*rf*.7,tip.y,tip.z+tx*.15],[s*(tx-.2),tip.y,tip.z],Math.min(1,rf*.6),.3)}
    return S}
  const isUnderR=(o,p)=>{while(o){if(o===p)return true;o=o.parent}return false};
  function shape(m,V){if(m._acs)return m._acs;let key;
    if(m.lt)key='lt:'+m.lt;else if(V)key=(V.type==='heli'?'heli':V.mil||V.kind||'light')+':'+(V.spawn&&V.spawn.o&&V.spawn.o.si||0);else key=null;
    let S=key&&SH.get(key);if(!S){S=m.lt?fromLT(m.lt):fromModel(m,V&&V.type==='heli');if(key)SH.set(key,S)}
    let R=0;for(const s of S)R=Math.max(R,Math.hypot(s[0],s[1],s[2])+s[3]);m._acs=S;m._acR=R;return S}
  // world spheres of one body
  function world(m,S,out){m.G.updateMatrixWorld();const M=m.G.matrixWorld;out.length=S.length;for(let i=0;i<S.length;i++){const s=S[i];_v.set(s[0],s[1],s[2]).applyMatrix4(M);out[i]=[_v.x,_v.y,_v.z,s[3]]}return out}
  const WA=[],WB=[];
  function bodies(){const B=[];
    for(const V of LIST){if(!V.m||!V.m.G||!V.m.G.parent||V.type==='boat')continue;B.push({m:V.m,V,vel:V.v})}
    try{for(const S of REAL.STAT){const m=S.m;if(!m.lt||!m.G.parent||!m.G.visible)continue;B.push({m,V:null,vel:m._vel||null})}}catch(e){}
    return B}
  function wreck(b,x,y,z){if(b.V){if(!b.V.dead)crash(b.V,'plane');return}const m=b.m;if(m.wrecked)return;m.wrecked=true;
    sfx('boom',x,z);for(let i=0;i<40;i++)fire(x+rnd(-4,4),y+rnd(0,3),z+rnd(-4,4),3);for(let i=0;i<20;i++)smoke(x+rnd(-4,4),y+rnd(1,4),z+rnd(-4,4),3,.12);spark(x,y,z,30);
    m.G.traverse(o=>{if(o.isMesh&&o.material&&o.material.color&&!o.material.isMeshBasicMaterial&&!o.isSprite){o.material=o.material.clone();o.material.color.multiplyScalar(.28)}});
    m._burn=game.time}
  // test body A (the player's) against every other body
  function test(A,list,dt){const SA=shape(A.m,A.V),pa=A.m.G.getWorldPosition(new THREE.Vector3());world(A.m,SA,WA);
    for(const b of list){if(b===A||b.m===A.m)continue;const SB=shape(b.m,b.V),pb=b.m.G.getWorldPosition(_w);
      if(pa.distanceTo(pb)>A.m._acR+b.m._acR)continue;world(b.m,SB,WB);
      let best=null,bo=0;
      for(const a of WA)for(const c of WB){const dx=a[0]-c[0],dy=a[1]-c[1],dz=a[2]-c[2],rr=a[3]+c[3],d2=dx*dx+dy*dy+dz*dz;if(d2<rr*rr){const d=Math.sqrt(d2)||1e-3,o=rr-d;if(o>bo){bo=o;best=[dx/d,dy/d,dz/d,(a[0]+c[0])/2,(a[1]+c[1])/2,(a[2]+c[2])/2]}}}
      if(!best)continue;
      ACOLL_LAST.t=game.time;ACOLL_LAST.o=bo;ACOLL_LAST.k=b.m.lt||(b.V&&b.V.kind);
      const va=A.vel||_v.set(0,0,0),vb=b.vel;const rv=Math.hypot(va.x-(vb?vb.x:0),va.y-(vb?vb.y:0),va.z-(vb?vb.z:0));
      if(rv>7){wreck(A,best[3],best[4],best[5]);wreck(b,best[3],best[4],best[5]);if(A.car)carHit(A,rv,best)}
      else if(A.V){const V=A.V;V.p.x+=best[0]*bo;V.p.z+=best[2]*bo;const vn=V.v.x*best[0]+V.v.z*best[2];if(vn<0){V.v.x-=vn*best[0];V.v.z-=vn*best[2]}V.v.multiplyScalar(.6);V.thr=Math.min(V.thr,.2)}
      else if(A.car)carHit(A,rv,best)}}
  function carHit(A,rv,n){const c=A.car;c.x+=n[0]*.4;c.z+=n[2]*.4;const vn=c.vx*n[0]+c.vz*n[2];if(vn<0){c.vx-=1.4*vn*n[0];c.vz-=1.4*vn*n[2]}c.vx*=.5;c.vz*=.5;
    try{if(rv>9)dentCar(c,c.x-n[0]*2,c.z-n[2]*2,-n[0],-n[2],Math.min(.3,rv*.012))}catch(e){}}
  // wingtips / nose / tail against buildings
  function buildings(V){const S=shape(V.m,V);world(V.m,S,WA);const spd=V.v.length();if(spd<2)return;
    for(let i=0;i<WA.length;i+=2){const s=WA[i];if(s[1]<-1)continue;const r=pushOut(s[0],s[2],Math.min(s[3],1.2),s[1]);if(r.hit){if(spd>9)crash(V,'building');else{V.v.multiplyScalar(.3)}return}}}
  let tmov=0;const carS=[[0,.8,1.3,1.1],[0,.8,-1.3,1.1],[0,.9,0,1.15]];
  function step(dt){if(game.mode&&game.mode!=='play'&&game.mode!=='game'){}
    const list=bodies();
    // airliners that move without physics (the animated ones): velocity from their motion
    for(const b of list)if(!b.V){const p=b.m.G.position;if(b.m._lp){b.m._vel=b.m._vel||new THREE.Vector3();b.m._vel.copy(p).sub(b.m._lp).divideScalar(Math.max(dt,1e-3));if(b.m._vel.length()>200)b.m._vel.set(0,0,0)}else b.m._lp=new THREE.Vector3();b.m._lp.copy(p)}
    const V=player.veh;
    if(V&&!V.dead&&V.type!=='boat'&&V.m){const A=list.find(b=>b.V===V)||{m:V.m,V,vel:V.v};test(A,list,dt);if(!V.dead)buildings(V)}
    else if(player.car&&!player.car.dead){const c=player.car;const m={G:c.g||null};if(m.G){const A={m:{G:m.G,_acs:carS,_acR:3},V:null,vel:_w.set(c.vx||0,0,c.vz||0).clone(),car:c};
        // the car body group may be scaled or offset: use its own frame
        test(A,list.filter(b=>b.m.G.position.distanceTo(m.G.position)<90),dt)}}
    // burning wrecks of parked airliners
    for(const b of list)if(!b.V&&b.m.wrecked&&game.time-b.m._burn<25&&Math.random()<dt*10){const p=b.m.G.position;smoke(p.x+rnd(-6,6),p.y+rnd(1,4),p.z+rnd(-8,8),3,.1);if(Math.random()<.4)fire(p.x+rnd(-5,5),p.y+rnd(.5,2),p.z+rnd(-6,6),2.4)}}
  return{step,shape,world}})();
{const _ru=REAL.update;REAL.update=function(dt){_ru(dt);try{ACOLL.step(dt)}catch(e){if(!window.__acErr){window.__acErr=1;console.warn('ACOLL',e)}}}}
window.__ACOLL=ACOLL;ACOLL.last=ACOLL_LAST;
