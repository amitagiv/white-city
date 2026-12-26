/* ---------- v185: getting in and out of cars, throwing a driver out, opening things by hand (window.__GET) ----------
   Everything happens in the car's own space, so it fits every car: standing height at the door, the height of the seat, the sill, the real door handle.
   A move is a table of keys (time -> place of the body, bend of the back, where each foot stands); arms and legs reach their points with two-bone chains after
   the pose is made (ik, called from drawPeople). h.cs = what the body is doing: {m:'f'} the whole body is ours, {m:'s'} it stands or walks as always and only the arms are.
   The tables are written for the left side of a car and mirrored for the right: x 0 = middle of the seat, 1 = side of the body, more = metres beside it. */
const GET=(()=>{
  const V=()=>new THREE.Vector3(),Q=()=>new THREE.Quaternion(),A=V(),B=V(),C=V(),D=V(),P=V(),u=V(),w_=V(),T1=V(),T2=V(),q=Q(),qa=Q(),qb=Q(),ax=V(),UP=new THREE.Vector3(0,1,0);
  const SHOW={actors:[]};
  // smooth curve through the keys without overshoot
  function cur(T,K,t){const n=T.length;if(t<=T[0])return K[0];if(t>=T[n-1])return K[n-1];let i=0;while(t>T[i+1])i++;const d=j=>(K[j+1]-K[j])/(T[j+1]-T[j]),m=j=>{if(j<=0||j>=n-1)return 0;const a=d(j-1),b=d(j);return a*b<=0?0:2*a*b/(a+b)},h=T[i+1]-T[i],s=(t-T[i])/h,s2=s*s,s3=s2*s;
    return K[i]*(2*s3-3*s2+1)+h*m(i)*(s3-2*s2+s)+K[i+1]*(3*s2-2*s3)+h*m(i+1)*(s3-s2)}
  // e: 1 = standing on the ground, 0 = as low as the seat; a: turn from the car's direction, + = out of the car; fo/fi: outer and inner foot [x, on the floor 0..1, lift, z], wo/wi: 1 = foot simply where the sitting pose has it
  const IN={t:[0,.26,.50,.76,1.0,1.26],x:[1.36,1.24,1.02,.50,.10,0],z:[.24,.22,.13,.04,0,0],e:[1,.98,.88,.36,.03,0],a:[-.62,-.42,-.24,-.04,.12,0],SX:[.10,.36,.54,.52,.10,-.12],SZ:[.04,.20,.40,.36,.10,0],CX:[.02,.08,.12,.10,.02,0],NX:[.12,.02,-.12,-.05,.04,.06],NY:[-.2,-.25,-.2,-.1,-.15,0],
    ox:[1.44,1.44,1.44,1.42,.98,.4],of:[0,0,0,0,1,1],ol:[0,0,0,.02,.20,.02],oz:[.30,.30,.30,.32,.52,.55],wo:[0,0,0,0,.15,1],ix:[1.26,1.04,.45,.2,.1,0],if_:[0,.9,1,1,1,1],il:[0,.24,.05,0,0,0],iz:[.14,.40,.60,.62,.6,.55],wi:[0,0,.1,.7,1,1],
    ho:[.2,1,1,.75,.1,0],IX:[-.25,-.85,-1.15,-1.05,-.95,-.95],IE:[-.4,-.7,-.45,-.55,-.62,-.62]};
  const rev=(S,T)=>{const o={},n=S.t.length,E=S.t[n-1];for(const k in S)o[k]=S[k].slice().reverse();o.t=S.t.map(v=>(E-v)/E*T).reverse();return o};
  const OUT=rev(IN,1.12);OUT.ho=[0,.3,.9,1,.8,.2];
  // dragged out by somebody: sideways, bent over, stumbling onto the road
  const VIC={t:[0,.22,.48,.72,.95],x:[0,.22,.95,1.75,2.35],z:[0,.02,.06,.02,-.02],e:[0,.05,.42,.86,.92],a:[0,.45,1.05,1.35,1.45],SX:[-.05,.25,.62,.85,1.0],SZ:[-.05,-.45,-.40,-.1,0],CX:[0,.1,.2,.25,.3],NX:[.0,-.2,-.35,-.3,-.35],NY:[.35,.4,.1,0,0],
    TL:[-1.5,-1.45,-1.0,-.75,-.35],KL:[1.45,1.4,1.3,1.2,.9],TR:[-1.5,-1.5,-1.35,-.2,-.9],KR:[1.45,1.5,1.5,.9,1.2],AX:[-1,-1.5,-1.7,-1.9,-2.2],AE:[-.6,-.9,-.7,-.5,-.3]};
  // kicked out from the seat beside
  const VKO={t:[0,.10,.30,.52,.72],x:[0,.10,.95,1.85,2.45],z:[0,0,.02,.0,-.05],e:[0,.05,.45,.72,.95],a:[-.35,-.1,.55,1.2,1.45],SX:[.05,-.15,.2,.7,1.0],SZ:[.1,-.55,-.75,-.3,0],CX:[0,0,.1,.25,.3],NX:[0,.2,-.2,-.35,-.35],NY:[-.6,-.3,0,0,0],
    TL:[-1.5,-1.35,-1.1,-.9,-.4],KL:[1.45,1.2,1.1,1.2,.9],TR:[-1.5,-1.6,-1.4,-.5,-.9],KR:[1.45,1.2,1.1,.9,1.2],AX:[-1,-1.4,-2.0,-2.1,-2.3],AE:[-.6,-.5,-.4,-.5,-.3]};
  // the kick itself, on the passenger seat: turn to the driver, knees up, both feet out
  const KCK={t:[0,.26,.40,.50,.66,.9],x:[0,.16,.20,.12,.10,0],e:[0,0,0,0,0,0],u:[0,.10,.13,.14,.10,.02],a:[0,1.15,1.45,1.5,1.4,.55],SX:[-.12,-.34,-.42,-.55,-.40,-.1],SZ:[0,0,0,0,0,0],CX:[0,.12,.2,.1,.1,0],NX:[.06,.3,.42,.38,.3,.05],NY:[0,0,0,0,0,0],
    TL:[-1.5,-2.0,-2.35,-1.62,-1.75,-1.5],KL:[1.45,2.05,2.3,.10,1.0,1.45],TR:[-1.5,-1.95,-2.3,-1.55,-1.7,-1.5],KR:[1.45,2.0,2.25,.16,1.1,1.45],AX:[-.95,-.2,.35,.45,.2,-.6],AE:[-.62,-.9,-.9,-.7,-.8,-.7]};

  // the car's measures on one side (sd 1 = left, driver)
  function dim(c,sd){const r=c._real,T=r&&!r.io&&c._realOn&&RCAR.TPL[r.k]||null,R=r?r.R.scale:null,p=sd>0?'FL':'FR',X=T&&T.pt&&T.pt[p],H=T&&T.E.hinge&&T.E.hinge[p],g=c.t.geo,hw=c.t.W/2,sx=c.t.W*.21,sz=c.t.seat||-.05;
    if(X&&H)return{sd,p,hw,sx,sz,zr:X.lo[2]*R.z,zf:X.hi[2]*R.z,hd:[X.h[0]*R.x,X.h[1]*R.y,X.h[2]*R.z],H:[H[0]*R.x,H[1]*R.y,H[2]*R.z,H[4]*H[6],H[3]||H[4]||H[5]?0:H[6]*R.z]};
    const zr=g?g.dz-g.dl:sz-.55,zf=g?g.dz:sz+.55,y=c.t.roof[1]*.6;return{sd,p,hw,sx,sz,zr,zf,hd:[sd*(hw+.02),y,zr+.13],H:[sd*hw,y,zf,sd>0&&g?-1.1:0,0],no:!(sd>0&&g)}}
  const up=(c,x,y,z,o)=>{const s=Math.sin(c.h),k=Math.cos(c.h);return o.set(c.x+x*k+z*s,c.y+y,c.z-x*s+z*k)};
  const opn=(c,M)=>{const a=M.p==='FL'?c.door:0,o=c.op&&c.op[M.p],v=Math.max(a,o?o.v:0);return v*v*(3-2*v)};
  const isOpen=(c,M)=>opn(c,M)>.75;
  // a point of the door, moving with it
  function onDoor(c,M,x,y,z,o){const v=opn(c,M),H=M.H;if(H[4])return up(c,x+M.sd*.13*Math.min(1,v*5),y+(c.hv||0),z-H[4]*Math.max(0,v*1.15-.15),o);const a=H[3]*v,s=Math.sin(a),k=Math.cos(a),dx=x-H[0],dz=z-H[2];return up(c,H[0]+dx*k+dz*s,y+(c.hv||0),H[2]-dx*s+dz*k,o)}
  const handle=(c,M,o)=>onDoor(c,M,M.hd[0],M.hd[1],M.hd[2],o),pull_=(c,M,o)=>onDoor(c,M,M.hd[0]-M.sd*.11,M.hd[1]-.02,(M.zr+M.zf)/2,o),edge=(c,M,o)=>onDoor(c,M,M.hd[0]-M.sd*.05,M.hd[1]+.10,M.zr+.05,o);
  function door(c,p,on,rate){if(c.gone||c.dead)return;CPART.split(c);if(p==='FL'){c.doorT=on?1:0;c.doorR=rate||0;if(!on&&c.op&&c.op.FL)c.op.FL.t=0}else{const H=CPART.has(c,p);if(!H)return;c.op=c.op||{};const o=c.op[p]=c.op[p]||{t:0,v:0,b:0};o.t=on?1:0}sfx(on?'copen':'door',c.x,c.z)}

  // where the body is on a table at time t
  const mapx=(M,x)=>x<=1?M.sx+(M.hw-M.sx)*x:M.hw+(x-1);
  const seatY=(c,h)=>(c._realOn&&c._real&&c._real.eye&&(c.id==='truck'||c._real.own&&c.t.roof[1]-c._real.eye.y>.75)?c._real.eye.y+(c.id==='truck'?.1:.22):c.t.roof[1])-1.74*h.look.k+(c.hv||0);   // a truck's cab is much taller than whoever sits in it
  const gy=(c,x,z)=>{const g=groundY(x,z);return Math.abs(g-c.y)<1.2?g:c.y};
  function put(h,c,M,S,t,o){o=o||{};const sd=M.sd,at=n=>S[n]?cur(S.t,S[n],t):0,x=mapx(M,at('x')),z=M.sz+at('z')+(o.dz||0);up(c,sd*x,0,z,P);h.x=P.x;h.z=P.z;const g=gy(c,P.x,P.z);h.y=lerp(c.y+seatY(c,h),g,at('e'))+at('u');h.h=wrap(c.h+sd*at('a'));h.tilt=h.tiltT=0;h.vx=h.vz=h.vy=0;h.sp=0;h.onG=true;
    const s=h.cs=h.cs&&h.cs.m==='f'?h.cs:{m:'f'};s.c=c;s.M=M;s.S=S;s.t=t;s.g=g;s.in=clamp(1.15-at('x'),0,1);h.sit='cs'}
  // pose numbers for targetPose
  function pose(h,o){const s=h.cs,S=s.S,t=s.t,sd=s.M.sd,at=n=>S[n]?cur(S.t,S[n],t):0;o.fill(0);o[SX]=at('SX');o[SZ]=at('SZ')*sd;o[CX]=at('CX');o[NX]=at('NX');o[NY]=at('NY')*sd;o[TLZ]=.12;o[TRZ]=-.12;
    if(S.TL){const l=sd>0;o[TL]=at(l?'TL':'TR');o[KL_]=at(l?'KL':'KR');o[TR_]=at(l?'TR':'TL');o[KR]=at(l?'KR':'KL');const j=Math.sin(game.time*17+h.sd)*.12*(S===KCK?0:1);o[LX]=at('AX')+j;o[RX]=at('AX')-j;o[LE]=o[RE]=at('AE');o[LZ]=.3;o[RZ]=-.3;return}
    const e=at('e'),k=smooth(1,.35,e);o[TL]=o[TR_]=-1.5*k;o[KL_]=o[KR]=1.45*k;
    const IX=at('IX'),IE=at('IE'),OX=lerp(-.5,-.95,at('wo')),OE=-.62;if(sd>0){o[RX]=IX;o[RE]=IE;o[RY]=.16;o[LX]=OX;o[LE]=OE;o[LY]=-.16}else{o[LX]=IX;o[LE]=IE;o[LY]=-.16;o[RX]=OX;o[RE]=OE;o[RY]=.16}}

  /* ---------- chains ---------- */
  function turn(b,r){b.parent.getWorldQuaternion(qa);qb.copy(qa).invert().multiply(r).multiply(qa);b.quaternion.premultiply(qb);b.updateMatrixWorld(true)}
  // upper, lower, end bone; goal; the side the joint bends to; how much
  function limb(b,i,G,pole,w){if(w<.01)return;const U=b[i],L=b[i+1],E=b[i+2];A.setFromMatrixPosition(U.matrixWorld);B.setFromMatrixPosition(L.matrixWorld);C.setFromMatrixPosition(E.matrixWorld);D.copy(C).lerp(G,w);const l1=A.distanceTo(B),l2=B.distanceTo(C);if(l1<.03||l2<.03)return;
    u.subVectors(D,A);let d=u.length();if(d<1e-4)return;u.multiplyScalar(1/d);d=clamp(d,Math.abs(l1-l2)+.02,(l1+l2)*.995);w_.copy(pole).addScaledVector(u,-pole.dot(u));if(w_.lengthSq()<1e-5)w_.subVectors(B,A).addScaledVector(u,-w_.dot(u));w_.normalize();
    // the joint keeps some of its own bend direction, so nothing flips when the reach begins
    T1.subVectors(B,A);T1.addScaledVector(u,-T1.dot(u));if(T1.lengthSq()>1e-5)w_.lerp(T1.normalize(),(1-w)*.8).normalize();
    const ca=clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1),sa=Math.sqrt(1-ca*ca);P.copy(A).addScaledVector(u,ca*l1).addScaledVector(w_,sa*l1);D.copy(A).addScaledVector(u,d);
    T1.subVectors(B,A).normalize();T2.subVectors(P,A).normalize();turn(U,q.setFromUnitVectors(T1,T2));B.setFromMatrixPosition(L.matrixWorld);C.setFromMatrixPosition(E.matrixWorld);T1.subVectors(C,B).normalize();T2.subVectors(D,B).normalize();turn(L,q.setFromUnitVectors(T1,T2))}
  const G1=V(),PO=V(),FQ=Q(),SV=V();
  function foot(o,h,s,left,n){const S=s.S,c=s.c,M=s.M,t=s.t,at=k=>cur(S.t,S[k],t),wf=at(n==='o'?'wo':'wi');if(wf>.99)return;const b=o.b,i=left?10:13,F=at(n==='o'?'of':'if_'),x=mapx(M,at(n+'x'));up(c,M.sd*x,0,M.sz+at(n+'z'),G1);const g=gy(c,G1.x,G1.z)+.09,fl=c.y+seatY(c,h)+.52*h.look.k;G1.y=lerp(g,Math.max(g+.05,fl),F)+at(n+'l');
    PO.set(Math.sin(h.h)*1,.55,Math.cos(h.h)*1);limb(b,i,G1,PO,1-wf);const E=b[i+2];E.parent.getWorldQuaternion(qa);FQ.setFromAxisAngle(UP,h.h+(left?.12:-.12));qa.invert().multiply(FQ);E.quaternion.slerp(qa,1-wf);E.updateMatrixWorld(true)}
  // called for every person near the camera, after the pose, the build and the feet
  function ik(o,h,c0){const s=h.cs;if(!s)return;h._go=o;const m=o.m,b=o.b;m.updateMatrixWorld(true);
    if(s.m==='f'){const c=s.c;
      {const top=c.y+(c.hv||0)+c.t.roof[1]-.35,dy=top-b[3].matrixWorld.elements[13];s.dy=lerp(s.dy||0,clamp(dy,-.9,0)*s.in,.35);if(s.S===IN&&s.t>1.2)s.dy=Math.max(-1,Math.min(0,dy+0))*s.in;if(s.dy<0){m.position.y+=s.dy;m.updateMatrixWorld(true)}}
      if(s.in>.75&&(s.S!==VIC&&s.S!==VKO||s.t<.2))feet(o,h,c,smooth(.75,1,s.in));if(s.S.ox){foot(o,h,s,s.M.sd>0,'o');foot(o,h,s,s.M.sd<0,'i')}
      else if(s.S!==KCK)for(const i of[12,15]){const e=b[i].matrixWorld.elements,g=gy(c,e[12],e[14])+.08;if(e[13]<g&&s.in<.6){G1.set(e[12],g,e[14]);PO.set(Math.sin(h.h),.4,Math.cos(h.h));limb(b,i-2,G1,PO,1)}}}
    else if(s.sx){ax.set(Math.cos(h.h),0,-Math.sin(h.h));turn(b[1],q.setFromAxisAngle(ax,s.sx))}
    for(const L of[1,0]){const f=L?s.L:s.R;if(!f)continue;const w=f.w=lerp(f.w||0,f.on,1-Math.exp(-(f.dt||.016)*(f.k||13)));if(w<.02)continue;if(!f.f(G1))continue;const i=L?4:7,sg=L?1:-1;
      // the palm holds it, not the wrist
      SV.setFromMatrixPosition(b[i+1].matrixWorld);SV.sub(G1);const l=SV.length()||1;G1.addScaledVector(SV,Math.min(.075,l*.5)/l);PO.set(Math.cos(h.h)*sg*.55-Math.sin(h.h)*.35,-.9,-Math.sin(h.h)*sg*.55-Math.cos(h.h)*.35);limb(b,i,G1,PO,w)}}
  const arm=(s,L,f,on,k,dt)=>{const n=L?'L':'R',a=s[n]||(s[n]={w:0});if(f)a.f=f;a.on=a.f?on:0;a.k=k;a.dt=dt};
  // a bone of somebody as a goal
  const bone=(n,i,dy)=>o=>{const g=n._go;if(!g||g._h!==n)return false;o.setFromMatrixPosition(g.b[i].matrixWorld);o.y+=dy||0;return true};
  const st=(h,m)=>h.cs&&h.cs.m===m?h.cs:(h.cs=Object.assign({m},h.cs&&{L:h.cs.L,R:h.cs.R}));
  function free(h){if(!h)return;h.cs=null;if(h.sit==='cs')h.sit=null}

  /* ---------- other people ---------- */
  // the driver becomes a person of their own, still sitting in the car
  function victim(c){const cop=c.cop,lk=c.drv&&c.drv.look;crime(cop?1.6:.9,c.x,c.z,cop||undefined);const n=newHuman(c.x,c.z,cop?{kind:'cop',hp:80,weapon:'pistol',look:lk||COPLOOK(),alert:true}:{look:lk||newLook()});n._cop=cop;if(c.drv&&c.drv.sd!==undefined)n.sd=c.drv.sd;c.ai=null;c.siren=false;return n}
  function play(n,c,sd,S,o){put(n,c,dim(c,sd),S,0,o);SHOW.actors.push(Object.assign({n,c,S,t:0,M:dim(c,sd),T:S.t[S.t.length-1]},o||{}))}
  function step(dt){for(const a of SHOW.actors.slice()){const n=a.n;a.t+=dt;if(n.dead||n.down>0||a.c.gone||n.gone||n.cs===null){free(n);SHOW.actors.splice(SHOW.actors.indexOf(a),1);continue}
      put(n,a.c,a.M,a.S,clamp(a.t,0,a.T),a);if(a.t>=a.T){SHOW.actors.splice(SHOW.actors.indexOf(a),1);free(n);const r=pushOut(n.x,n.z,.3,a.c.y);n.x=r.x;n.z=r.z;n.y=groundY(n.x,n.z);if(a.end)a.end(n)}}}
  function thrown(n,c,sd,v){return()=>{const x=Math.cos(c.h)*sd,z=-Math.sin(c.h)*sd;FIGHT.down(n,x,z,v,n._cop?1.1:1.8);sfx('punch',n.x,n.z);if(!n._cop){n.state='flee';n.flee=9;n.ai.fx=c.x;n.ai.fz=c.z}}}
  // somebody climbs out by themselves (police)
  function leave(n,c,sd){if(c.custom||Math.hypot(n.x-camera.position.x,n.z-camera.position.z)>60)return;const M=dim(c,sd);if(M.p==='FL'){CPART.split(c)}else door(c,M.p,true);play(n,c,sd,OUT,{end:()=>{if(M.p!=='FL')door(c,M.p,false)}});SHOW.actors[SHOW.actors.length-1].t=-.32}   // the door swings first

  /* ---------- the player ---------- */
  const spot=(c,M,x,z,o)=>up(c,M.sd*(M.hw+x),0,z,o);
  const clear=(c,M)=>{spot(c,M,.42,M.sz+.2,P);const r=pushOut(P.x,P.z,.28,c.y);return!(r.hit&&hyp(r.x-P.x,r.z-P.z)>.3)};
  function start(c){const h=player.hum;if(player.seq||h.down>0||h.hands)return;if(c.locked){toast('','הרכב הזה נעול',1.6);return}h.act=null;h.fm=null;h.gd=false;
    if(c.id!=='truck'&&c.custom||c.id==='bus'||!c.t.geo&&!c._real){player.seq={k:'old',c,t:0};if(c.ai)c.held=2.6;return}
    const s=Math.sin(c.h),k=Math.cos(c.h),lat=(h.x-c.x)*k-(h.z-c.z)*s,ML=dim(c,1),MR=dim(c,-1),okL=clear(c,ML),okR=!MR.no&&clear(c,MR);let sd=1;
    if(!okL&&!okR){if(c.ai)eject(c);enterCar(c);return}
    if(!okL||okR&&c.ai&&lat<-.2)sd=-1;
    player.seq={k:'walk',c,t:0,sd,all:0,j:!!c.ai};if(c.ai)c.held=2.6}
  function cancel(){const s=player.seq;if(!s)return;player.seq=null;const h=player.hum,c=s.c;if(s.k!=='part'){if(!s.keepD){c.doorT=0;c.doorR=0}c.held=0}if(h.cs&&h.cs.m==='f'){const M=dim(c,s.sd||1);spot(c,M,.55,M.sz,P);const r=pushOut(P.x,P.z,.32,c.y);h.x=r.x;h.z=r.z;h.y=groundY(h.x,h.z)}free(h);h.act=null}
  const face=(h,a,dt,k)=>{h.h=wrap(h.h+wrap(a-h.h)*Math.min(1,dt*(k||10)))};
  // walk a short way with real steps
  function go(h,x,z,sp,dt){const dx=x-h.x,dz=z-h.z,d=hyp(dx,dz);if(d<.015){h.vx=h.vz=0;h.sp=0;return d}const v=Math.min(sp,d/Math.max(dt,.001)*.35);const l=v*dt/d;h.x+=dx*l;h.z+=dz*l;h.sp=v;h.vx=h.vz=0;h.y=lerp(h.y,groundY(h.x,h.z),.4);h.ph+=v*dt*2.2;return d-v*dt}
  function update(dt){dt*=1.15;const s=player.seq,h=player.hum,c=s.c;s.t+=dt;s.all=(s.all||0)+dt;h.aim=0;h.aimHold=0;h.weapon=null;h.onG=true;
    if(s.k==='part')return part_(s,h,c,dt);
    if(s.k==='exit'||s.k==='out'||s.k==='shut')return exit_(s,h,c,dt);
    if(c.dead||c.gone||h.down>0||c.driver||s.all>14){cancel();return}
    if(c.ai)c.held=Math.max(c.held||0,.6);
    if(s.k==='old'){const p=doorPos(c),d=go(h,p[0],p[1],4,dt);if(d<.3||s.t>1.4){player.seq=null;c.held=0;enterCar(c)}return}
    const M=dim(c,s.sd),sd=s.sd,L=sd>0;
    if(s.k==='walk'){spot(c,M,.50,M.zr-.02,P);const px=P.x,pz=P.z,dx=px-h.x,dz=pz-h.z,d=hyp(dx,dz);if(d>9||s.t>5){cancel();return}
      if(d>.12&&s.t<4.2){let mx=dx/d,mz=dz/d,turn_=0;const S=Math.sin(c.h),k=Math.cos(c.h),rx=h.x-c.x,rz=h.z-c.z,lat=(rx*k-rz*S)*sd,lon=rx*S+rz*k;
        if(lat<M.hw+.12){const e=lon>=0?1:-1,ho=c.t.L/2+.5;let gl_,gn;if(Math.abs(lon)<c.t.L/2+.22){gl_=lat<-M.hw?-.2:0;gn=e}else{gl_=1;gn=(e*ho-lon)*.8}turn_=1;const X=sd*gl_;mx=X*k+gn*S;mz=-X*S+gn*k;const q_=hyp(mx,mz)||1;mx/=q_;mz/=q_}
        const sp=turn_?4.6:Math.min(4.8,1.15+d*2.6);h.asp=h.asp||0;face(h,Math.atan2(mx,mz),dt,d<.5?5:12);h.vx=mx*sp;h.vz=mz*sp;h.onG=true;if(turn_||d>.7)moveHuman(h,dt);else{h.x+=h.vx*dt;h.z+=h.vz*dt;h.y=lerp(h.y,groundY(h.x,h.z),.4)}h.sp=sp;h.ph+=sp*dt*1.9;if(d<.55){const z=st(h,'s');z.sx=0;if(!isOpen(c,M))arm(z,L,o=>handle(c,M,o),.6,9,dt)}return}
      h.vx=h.vz=0;s.t=0;s.k=isOpen(c,M)?'step':'open';s.op=0;st(h,'s')}
    if(s.k==='open'){const z=st(h,'s'),fa=c.h-sd*PI/2;
      // hand on the handle, then the body goes back with the door
      const k=smooth(.26,.72,s.t);spot(c,M,lerp(.50,.62,k),M.zr+lerp(-.02,-.20,k),P);go(h,P.x,P.z,1.3,dt);face(h,fa+sd*lerp(.12,.42,k),dt,9);z.sx=lerp(.10,-.06,k);arm(z,L,o=>k<.75?handle(c,M,o):edge(c,M,o),1,s.t<.2?16:26,dt);
      if(!s.op&&s.t>.24){s.op=1;door(c,M.p,true,M.p==='FL'?2.1:0)}
      if(s.t>.74||M.no&&s.t>.3){s.k='step';s.t=0}return}
    if(s.k==='step'){const z=st(h,'s');h.act=null;
      if(c.ai){if(sd>0){if(!s.v){s.v=victim(c);const n=s.v;put(n,c,M,VIC,0)}s.k='grab';s.t=0;return}}
      // into the opening
      spot(c,M,.36,M.sz+.24,P);const d=go(h,P.x,P.z,1.7,dt);face(h,c.h-sd*.62,dt,9);z.sx=.08;arm(z,L,o=>edge(c,M,o),1,16,dt);
      if(d<.05||s.t>.75){s.k='in';s.t=0;s.x0=h.x;s.z0=h.z;s.h0=h.h}return}
    if(s.k==='grab'){const n=s.v,z=st(h,'s');if(n.dead||n.gone){s.k='step';s.t=0;c.ai=null;return}
      // reach in with both hands, then drag them out past yourself
      const a=smooth(0,.26,s.t),b=smooth(.36,1.0,s.t);spot(c,M,lerp(lerp(.45,.34,a),.72,b),M.sz+lerp(lerp(.0,.10,a),-.55,b),P);go(h,P.x,P.z,2.4,dt);face(h,c.h-sd*lerp(PI/2-.12,2.15,b),dt,9);z.sx=.05+.5*a*(1-b);
      const on=s.t>.95?0:1;arm(z,true,bone(n,sd>0?1:7,sd>0?.10:0),on,s.t<.4?14:30,dt);arm(z,false,bone(n,sd>0?4:1,sd>0?0:.10),on,s.t<.4?14:30,dt);
      if(s.t<.34)put(n,c,M,VIC,Math.min(.10,s.t*.3));else if(!s.pl){s.pl=1;play(n,c,sd,VIC,{end:thrown(n,c,sd,2.0)});SHOW.actors[SHOW.actors.length-1].t=.10;sfx('punch',c.x,c.z)}
      if(s.t>1.2){s.k='step';s.t=.0}return}
    if(s.k==='in'){const t=s.t*1.06,T=IN.t[5];put(h,c,M,IN,Math.min(t,T));{const k=smooth(.22,0,s.t);if(k>0){h.x=lerp(h.x,s.x0,k);h.z=lerp(h.z,s.z0,k);h.h=wrap(h.h+wrap(s.h0-h.h)*k)}}const z=h.cs;arm(z,L,o=>edge(c,M,o),cur(IN.t,IN.ho,t),18,dt);arm(z,!L,null,0,10,dt);
      if(t>=T){if(sd>0){seated(c,h,'FL')}else if(c.ai){s.k='kick';s.t=0;if(!s.v)s.v=victim(c);put(s.v,c,dim(c,1),VKO,0)}else{s.k='slide';s.t=0;door(c,'FR',false)}}return}
    if(s.k==='kick'){const ML=dim(c,1);put(h,c,M,KCK,Math.min(.9,s.t));h.cs.S=KCK;const n=s.v;
      if(s.t<.44)put(n,c,ML,VKO,0);else if(!s.pl){s.pl=1;door(c,'FL',true,6);play(n,c,1,VKO,{end:thrown(n,c,1,3.2)});sfx('punch',c.x,c.z);shake=Math.max(shake,.35)}
      if(s.t>=.9){s.k='slide';s.t=0;s.a0=-1;door(c,'FR',false)}return}
    if(s.k==='slide'){const ML=dim(c,1),k=smooth(0,.55,s.t);put(h,c,ML,IN,9);up(c,lerp(-M.sx,ML.sx,k),0,M.sz,P);h.x=P.x;h.z=P.z;h.y+=Math.sin(k*PI)*.07;h.cs.in=1;h.h=wrap(c.h+(1-k)*.5*(s.a0?1:.4));if(s.t>=.58)seated(c,h,'FL')}}
  function seated(c,h,p){player.seq=null;free(h);h.act=null;c.held=0;enterCar(c);if(player.car===c&&(c.door>.1||c.op&&c.op.FL&&c.op.FL.v>.1))c._ov={k:'shut',t:0};else c.doorT=0}

  // driving seat: hands leave the wheel for the door (drawPeople draws the driver from c.drv)
  function wheel(c,dt){const s=c._ov;s.t+=dt;if(s.k==='shut'&&s.t>.20&&!s.d){s.d=1;door(c,'FL',false,2.3)}if(s.t>1.1){c._ov=null;if(c.drv)c.drv.cs=null}}
  // shoes of somebody who sits stand on the floor of the car, never through it
  function feet(o,h,c,k){const b=o.b,fl=c.y+(c.hv||0)+.29,s=Math.sin(h.h),q_=Math.cos(h.h);for(const i of[10,13]){G1.setFromMatrixPosition(b[i+2].matrixWorld);if(G1.y>fl)continue;G1.y=fl;PO.set(s*.5,.9,q_*.5);limb(b,i,G1,PO,k)}}
  function driver(o,v,c,dt){const s=c._ov;v._go=o;{const e=o.m.position,g=camera.position;if(!c.custom&&(e.x-g.x)*(e.x-g.x)+(e.z-g.z)*(e.z-g.z)<900){o.m.updateMatrixWorld(true);feet(o,v,c,1)}}if(!s)return;const M=dim(c,1),z=v.cs||(v.cs={m:'c'});
    if(s.k==='shut'){z.sx=0;arm(z,true,q=>pull_(c,M,q),s.t<.62?1:0,16,dt);const l=smooth(0,.2,s.t)*(1-smooth(.3,.62,s.t));if(l>.01){ax.set(Math.sin(c.h),0,Math.cos(c.h));o.m.updateMatrixWorld(true);turn(o.b[1],q.setFromAxisAngle(ax,-.34*l))}}
    else if(s.k==='push'){arm(z,true,q=>pull_(c,M,q),1,18,dt)}
    ik(o,v,c)}

  /* ---------- out ---------- */
  function startOut(){const c=player.car;if(!c||player.seq)return;if(Math.abs(c.vf)>14){toast('','מהר מדי. האטו לפני היציאה',1.4);return}
    if(Math.abs(c.vf)>4.5){const v=c.vf;exitCar(true);const h=player.hum;h.down=.9;h.tiltT=-PI/2;h.vx=c.vx*.6;h.vz=c.vz*.6;hurtPlayer(v*.6);return}
    const M=dim(c,1);if(c.id!=='truck'&&c.custom||c.id==='bus'||!clear(c,M)||Math.abs(c.y-groundY(c.x,c.z))>1){exitCar(true);return}
    player.seq={k:'exit',c,t:0,sd:1};c._ov={k:'push',t:0}}
  function exit_(s,h,c,dt){c.inT=0;c.inS=0;c.inH=true;if(c.gone||c.dead||h.down>0){if(player.car===c)exitCar(true);cancel();return}const M=dim(c,1);
    if(s.k==='exit'){if(!s.op&&s.t>.12){s.op=1;door(c,'FL',true,2.6)}if(s.t>.40){c._ov=null;if(c.drv)c.drv.cs=null;c.driver=null;player.car=null;h.hide=false;h.act=null;h.cs=null;h.pose=null;s.k='out';s.t=0;s.keepD=1;FPH.t=-1;put(h,c,M,OUT,0);syncFocus()}return}
    c.vx*=Math.exp(-6*dt);c.vz*=Math.exp(-6*dt);
    if(s.k==='out'){const T=OUT.t[5];put(h,c,M,OUT,Math.min(T,s.t));arm(h.cs,true,o=>edge(c,M,o),cur(OUT.t,OUT.ho,s.t),14,dt);if(s.t>=T){h.cs=Object.assign({m:'s'},{L:h.cs.L,R:h.cs.R});h.sit=null;h.y=groundY(h.x,h.z);s.k='shut';s.t=0;const[ax_,ay]=axis();if(ax_||ay)done(h)}return}
    // step clear of the door and push it shut; whoever walks away leaves it open
    const[a,b]=axis();if((a||b)&&s.t>.05&&!s.op2){done(h);return}
    const k=smooth(0,.42,s.t),z=st(h,'s');spot(c,M,lerp(.42,.62,k),lerp(M.sz+.24,M.zr-.16,k),P);go(h,P.x,P.z,2.2,dt);face(h,c.h-lerp(.9,PI/2-.1,k),dt,9);z.sx=.06;arm(z,true,o=>edge(c,M,o),s.t<.95?1:0,16,dt);if(s.t>.42&&!s.op2){s.op2=1;door(c,'FL',false,2.6)}if(s.t>1.05||s.op2&&(a||b)&&s.t>.75)done(h)}
  function done(h){player.seq=null;free(h);h.act=null}

  // first person: the eyes follow what the hands do, unless the player looks somewhere themselves
  function look(dt,moved){const s=player.seq,h=player.hum,c=s.c;if(moved<.35||s.k==='old')return;const M=dim(c,s.sd||1),E=G1;let ok=true,k=6;
    if(s.k==='part')ok=ptAt(c,s.p,s.X,0,E);else if(s.k==='walk'||s.k==='open')handle(c,M,E);
    else if(s.k==='grab'){if(!s.v||!bone(s.v,3,0)(E))up(c,M.sd*M.sx,1.1,M.sz,E)}
    else if(s.k==='kick'){if(!s.v||s.t>.7||!bone(s.v,2,0)(E))up(c,M.sx*-M.sd,1.1,M.sz,E)}
    else if(s.k==='step')up(c,M.sd*M.sx,.75,M.sz+.25,E);else if(s.k==='shut')handle(c,M,E);
    else if(s.k==='out')up(c,M.sd*(M.hw+2.4),.5,M.sz+1.2,E);
    else if(s.k==='in'){const j=smooth(.3,1.05,s.t);k=3+4*j;up(c,M.sd*M.sx,lerp(.7,h.y-c.y+1.5,j),M.sz+lerp(.7,7,j),E)}
    else{up(c,0,1.3,8,E)}
    if(!ok)return;const dx=E.x-camX,dy=E.y-camY,dz=E.z-camZ,l=hyp(dx,dz);if(l<.12)return;const a=1-Math.exp(-dt*k);camYaw=wrap(camYaw+wrap(Math.atan2(dx,dz)-camYaw)*a);camPitch+=(clamp(Math.atan2(dy,l),-1,.3)*.85-camPitch)*a}

  // the eyes never look out through the windscreen frame or the roof while the body goes through the door
  function eye(){const s=player.seq,c=s.c;if(s.k==='old'||s.k==='walk'||s.k==='part')return;const M=dim(c,s.sd||1),S=Math.sin(c.h),k=Math.cos(c.h),dx=camX-c.x,dz=camZ-c.z,x=dx*k-dz*S;let z=dx*S+dz*k,y=camY-c.y;const w=smooth(M.hw+.32,M.hw+.02,Math.abs(x));if(w<=0)return;
    z=lerp(z,Math.min(z,M.sz+.15+.30*smooth(M.sx,M.hw,Math.abs(x))),w);const top=(c.id==='truck'?2.35:Math.min(c.t.roof[1],c._real&&c._real.eye?c._real.eye.y+.5:9))+(c.hv||0)-.20;y=lerp(y,Math.min(y,top),w);camX=c.x+x*k+z*S;camZ=c.z-x*S+z*k;camY=c.y+y}

  /* ---------- opening one part by hand ---------- */
  function part(c,p){const h=player.hum;if(player.seq||player.car||h.down>0||h.fm){return CPART.set(c,p)}const T=c._real&&RCAR.TPL[c._real.k],X=T&&T.pt&&T.pt[p];if(!X)return CPART.set(c,p);h.act=null;player.seq={k:'part',c,p,t:0,X,on:!(c.op&&c.op[p]&&c.op[p].t)};return true}
  function ptAt(c,p,X,dx,o){const T=c._real&&RCAR.TPL[c._real.k];if(!T)return false;const R=c._real.R.scale,h=T.E.hinge[p],v0=c.op&&c.op[p]?c.op[p].v:0,v=v0*v0*(3-2*v0);o.set(X.h[0]+dx,X.h[1],X.h[2]);if(h){if(h[3]||h[4]||h[5]){T1.set(h[0],h[1],h[2]);o.sub(T1).applyAxisAngle(T2.set(h[3],h[4],h[5]),h[6]*v).add(T1)}else o.z-=h[6]*Math.max(0,v*1.15-.15)}up(c,o.x*R.x,o.y*R.y+(c.hv||0),o.z*R.z,o);return true}
  function part_(s,h,c,dt){const p=s.p,X=s.X;h.sp=0;h.vx=h.vz=0;if(c.gone||c.dead||h.down>0){done(h);return}const[a,b]=axis();if((a||b)&&s.t>.12){if(!s.op)CPART.set(c,p);done(h);return}
    const lid=p==='hood'||p.indexOf('boot')===0,z=st(h,'s');ptAt(c,p,X,0,SV);const an=Math.atan2(SV.x-h.x,SV.z-h.z),d=hyp(SV.x-h.x,SV.z-h.z);face(h,lid?c.h+(p==='hood'?PI:0):an,dt,8);
    // close enough to reach, and clear of what swings
    const want=lid?.45:.55;if(Math.abs(d-want)>.06){const k=(d-want)/d;go(h,h.x+(SV.x-h.x)*k,h.z+(SV.z-h.z)*k,1.1,dt)}
    z.sx=lerp(lid?.32:.14,0,smooth(.3,.9,s.t));const on=s.t<(lid?1.05:.8)?1:0,w=Math.min(.24,(X.hi[0]-X.lo[0])*.3);if(lid){arm(z,true,o=>ptAt(c,p,X,p==='hood'?-w:w,o),on,14,dt);arm(z,false,o=>ptAt(c,p,X,p==='hood'?w:-w,o),on,14,dt)}else arm(z,p[1]==='L',o=>ptAt(c,p,X,0,o),on,14,dt);
    if(!s.op&&s.t>.28){s.op=1;CPART.set(c,p)}if(s.t>(lid?1.25:1.0))done(h)}
  // a hand on a door of a building as you walk through it
  function touch(x,y,z){const h=player.hum;if(player.seq||player.car||player.veh||h.cs||h.fm||h.hands||h.aim>.1)return;h.cs={m:'s',sx:0,tt:0,to:[x,y,z]}}
  function frame(dt){step(dt);if(player.car&&player.car._ov)wheel(player.car,dt);const h=player.hum,s=h&&h.cs;if(s&&s.to&&!player.seq){s.tt+=dt;const a=wrap(Math.atan2(s.to[0]-h.x,s.to[2]-h.z)-h.h),d=hyp(s.to[0]-h.x,s.to[2]-h.z),L=a>0,on=d<.95&&Math.abs(a)<1.5&&s.tt<1.3?1:0;if(s.side===undefined&&on)s.side=L;arm(s,s.side===undefined?L:s.side,o=>{o.set(s.to[0],s.to[1],s.to[2]);return true},on,9,dt);if(s.tt>1.8)h.cs=null}}
  const api={look,eye,seatY,start,update,cancel,startOut,part,touch,pose,ik,driver,frame,leave,victim,dim,IN,OUT,VIC,VKO,KCK,put,free,actors:SHOW.actors};window.__GET=api;return api})();
