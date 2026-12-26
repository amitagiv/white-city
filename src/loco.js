/* ---------- v183: LOCO = what happens between the recorded steps (window.__LOCO) ----------
   The walks and runs are recorded from real people on a flat floor. This layer, on the finished pose of everyone near the camera, adds what was missing:
   - every foot stands on the ground that is really under it (kerbs, slopes, stairs, kerb stones), the pelvis gives way, the sole follows the slope;
   - a kerb is climbed by the legs: the body rises over a few tenths of a second instead of jumping up;
   - standing still, the feet stay where they are: turning on the spot is done with small steps, and the last step of a walk is really finished;
   - the head turns first, then the chest, then the body; a sprint starts with the body forward and stops leaning back. */
const LOCO=(()=>{const OFF=/[?&]noloco\b/.test(location.search)||!!window.__ULTRA,LO=!!(window.__LITE||window.__MOB),R=LO?16:32,MAX=LO?4:12;
  const V=()=>new THREE.Vector3(),Q=()=>new THREE.Quaternion(),T=V(),K=V(),F=V(),A=V(),n=V(),X=V(),a=V(),b_=V(),q=Q(),q1=Q(),q2=Q(),qf=Q(),e=new THREE.Euler();let used=0,fr=-1;
  const gnd=(h,x,z)=>{let g=groundY(x,z);if(h===player.hum){const t=topAt(x,z,h.y);if(t>g)g=t}if(window.__INPF)g=Math.max(g,__INPF(x,z,h.y));if(window.__KARF)g=Math.max(g,__KARF(x,z,h.y));if(INTON&&window.__INTF)g=Math.max(g,__INTF(x,z,h.y));return g};
  // turn bone B by the world rotation w
  const turn=(B,w)=>{B.parent.getWorldQuaternion(q1);q2.copy(q1).invert().multiply(w).multiply(q1);B.quaternion.premultiply(q2)};
  function step(h,o,dt,d){const b=o.b,m=o.m,f=game.time;if(f!==fr){fr=f;used=0}
    const ok=!OFF&&dt>0&&h.onG&&!h.swim&&!h.sit&&!h.dead&&!(h.down>0)&&!h.fallS&&!h.crouch&&!(h.fw>.3)&&!(h.mv&&h.mv.w>.2)&&!(Math.abs(h.tilt||0)>.05)&&h.swg===undefined&&d<R*R&&used<MAX;
    let S=h._lo;if(!ok){if(S){S.w=0;S.vy=undefined}return}used++;if(!S)S=h._lo={w:0,p:0,o:[0,0],L:[null,null],hy:0,cy:0,ph:h.h};
    const as=h.asp||0,k=r=>1-Math.exp(-dt*r);S.w+=(1-S.w)*k(8);
    // 1. head and chest lead a turn; the player's head follows the view while standing or strolling
    {const dh=wrap(h.h-S.ph)/dt;S.ph=h.h;let hy=clamp(dh*.11,-.55,.55),cy=clamp(dh*.045,-.2,.2);
      if(h===player.hum&&!FPON&&!(h.aim>.05)&&!h.emote){const v=wrap(camYaw-h.h),w=1-smooth(2.4,4,as);if(Math.abs(v)<1.9){hy+=clamp(v,-1.05,1.05)*.55*w;cy+=clamp(v,-1.05,1.05)*.16*w*(1-smooth(.3,1.2,as)*.6)}}
      S.hy+=(clamp(hy,-.85,.85)-S.hy)*k(6);S.cy+=(cy-S.cy)*k(4.5);
      if(Math.abs(S.cy)>.004)b[2].quaternion.premultiply(q.setFromEuler(e.set(0,S.cy*S.w,0)));if(Math.abs(S.hy-S.cy)>.004)b[3].quaternion.premultiply(q.setFromEuler(e.set(0,(S.hy-S.cy)*S.w,0)))}
    // 2. the body glides over steps in the ground
    if(S.vy===undefined||Math.abs(S.vy-h.y)>.6)S.vy=h.y;S.vy+=(h.y-S.vy)*k(as>3?13:9);const lift=clamp(S.vy-h.y,-.24,.24);
    m.position.y+=lift*S.w;m.updateMatrixWorld(true);
    const s=Math.sin(h.h),c=Math.cos(h.h),idle=1-smooth(.12,.5,as),ft=[];
    X.set(1,0,0).applyQuaternion(m.quaternion);
    // 3. where each foot wants to be
    for(let i=0;i<2;i++){const B=b[12+i*3];F.setFromMatrixPosition(B.matrixWorld);const up=F.y-lift*S.w-h.y;let x=F.x,z=F.z,rise=0,L=S.L[i];
      if(L&&(Math.abs(L.x-x)>.9||Math.abs(L.z-z)>.9))L=null;
      if(idle<=.02||!L){if(!L)L=S.L[i]={};L.x=x;L.z=z;L.h=h.h;L.t=-1}
      else{const od=S.L[1-i],busy=od&&od.t>=0,off=Math.hypot(x-L.x,z-L.z),dy=wrap(h.h-L.h);
        if(L.t<0&&!busy&&(off>.12||Math.abs(dy)>.42)&&(!od||off+Math.abs(dy)*.2>=Math.hypot((od.wx||0)-od.x,(od.wz||0)-od.z)*.8)){L.t=0;L.x0=L.x;L.z0=L.z;L.h0=L.h;L.sp=1/clamp(.20+off*.35,.2,.36)}
        if(L.t>=0){L.t+=dt*L.sp;const u=Math.min(1,L.t),v=u*u*(3-2*u);L.x=lerp(L.x0,x,v);L.z=lerp(L.z0,z,v);L.h=L.h0+wrap(h.h-L.h0)*v;rise=Math.sin(PI*u)*(.035+Math.min(.05,off*.2));if(L.t>=1)L.t=-1}
        L.wx=F.x;L.wz=F.z;x=lerp(x,L.x,idle*S.w);z=lerp(z,L.z,idle*S.w)}
      // sole centre is ahead of the ankle
      const g0=gnd(h,x+s*.05,z+c*.05);let g=g0-h.y;if(Math.abs(g)>.48)g=0;const air=up>.17;S.o[i]+=(g-S.o[i])*k(air?17:26);
      let pit=0;if(!air){const g1=gnd(h,x+s*.17,z+c*.17),g2=gnd(h,x-s*.07,z-c*.07),dg=g1-g2;if(Math.abs(dg)<.11)pit=-Math.atan2(dg,.24)}
      ft.push({x,z,y:F.y-lift*S.w+S.o[i]*S.w+rise*S.w,pit,yaw:L.t!==undefined&&idle>.02?wrap(L.h-h.h)*idle:0,B})}
    // 4. the pelvis comes down as far as the lower foot needs
    const pw=clamp(Math.min(S.o[0],S.o[1])-lift,-.3,.12);S.p+=(pw-S.p)*k(10);m.position.y+=S.p*S.w;m.updateMatrixWorld(true);
    // 5. two-bone legs: knee angle from the distance, then the thigh aims the foot, then the sole
    for(let i=0;i<2;i++){const t=ft[i],th=b[10+i*3],sh=b[11+i*3],B=t.B;T.setFromMatrixPosition(th.matrixWorld);K.setFromMatrixPosition(sh.matrixWorld);F.setFromMatrixPosition(B.matrixWorld);A.set(t.x,t.y,t.z);
      if(A.distanceToSquared(F)<4e-6&&Math.abs(t.pit)<.01&&Math.abs(t.yaw)<.01)continue;B.getWorldQuaternion(qf);
      const l1=a.subVectors(K,T).length(),l2=b_.subVectors(F,K).length();if(l1<.05||l2<.05)continue;n.crossVectors(a,b_).multiplyScalar(1/(l1*l2)).addScaledVector(X,.05).normalize();
      const ph=Math.acos(clamp(a.dot(b_)/(l1*l2),-1,1))*(n.dot(X)<0?-1:1),D=clamp(T.distanceTo(A),(l1+l2)*.35,(l1+l2)*.998),p1=Math.acos(clamp((D*D-l1*l1-l2*l2)/(2*l1*l2),-1,1));
      q.setFromAxisAngle(n,p1-ph);turn(sh,q);b_.applyQuaternion(q);F.copy(K).add(b_);
      a.subVectors(F,T).normalize();b_.subVectors(A,T).normalize();q.setFromUnitVectors(a,b_);turn(th,q);
      th.updateMatrixWorld(true);// the foot keeps the direction it had, plus the slope and the planted turn
      q.setFromAxisAngle(X,t.pit*S.w);q2.setFromAxisAngle(n.set(0,1,0),t.yaw*S.w);qf.premultiply(q).premultiply(q2);B.parent.getWorldQuaternion(q1);B.quaternion.copy(q1.invert().multiply(qf))}
  }
  const api={step,OFF,get used(){return used}};window.__LOCO=api;return api})();
