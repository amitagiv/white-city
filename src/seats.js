/* ---------- v84: shared vehicles — friends ride together; one driver (seat 0), everyone else in a passenger seat; Ctrl switches seat ----------
   Rider state lives on the human: h._rs={v (car or aircraft), s (seat, -1 = standing in a bus), lx,lz,lh (bus-local walk pos), rem, o (owner peer)}.
   A friend who takes seat 0 of someone else's car sends their sticks in presence (rd.i); the owner's game drives the car with them. */
const SEAT=(()=>{
  const RD={remote:1};let me=null,btn=null;const PV=new Map();
  const M=()=>window.__MP&&__MP.S&&__MP.on?__MP.S:null;
  const isBus=v=>!!(v&&v.bus2);
  function seatsOf(v){if(!v)return[];if(v.t){if(v.seats)return v.seats;const t=v.t;if(t._seats)return t._seats;const W=t.W,L=t.L,z0=t.seat||-.05,id=v.id||'',S=[{x:W*.21,z:z0,drv:1},{x:-W*.21,z:z0}];
      if(/truck/.test(id))S.push({x:0,z:z0});else if(!(/super|sport|kart|f1|race/.test(id)||L<3.4)){const z1=z0-.88;S.push({x:W*.23,z:z1},{x:-W*.23,z:z1});if(W>1.72)S.push({x:0,z:z1});if(/minivan|7seat|mpv|van|swat|cross|tucson/.test(id)&&L>4.5)S.push({x:W*.22,z:z1-.85},{x:-W*.22,z:z1-.85})}
      return t._seats=S}
    const n=v.type==='heli'?6:v.type==='boat'?6:v.kind==='liner'?180:v.kind==='biz'?8:v.kind==='jet'?2:4;const S=[];for(let i=0;i<n;i++)S.push({x:0,z:0});return S}
  function riders(){const L=[];const h=player.hum;if(h&&h._rs)L.push(h);const S=M();if(S)for(const r of S.R.values())if(r.h&&r.h._rs)L.push(r.h);return L}
  function ownerOf(v){const S=M();if(!S)return null;for(const r of S.R.values())if(r.car===v)return r;return null}
  function ownVeh(){return player.veh||player.car||(me&&!me.rem?me.v:null)}
  function occ(v){const o=new Set();if(v.t){if(!v.remote){if(v.driver===player||v.driver===RD||v.ai)o.add(0)}else{const r=ownerOf(v),ds=r&&r.P.c&&r.P.c.ds!=null?r.P.c.ds|0:0;o.add(ds)}}else o.add(0);
    for(const h of riders())if(h._rs.v===v&&h._rs.s>=0)o.add(h._rs.s);return o}
  function freeSeat(v,from,skipDrv){const S=seatsOf(v),o=occ(v),n=S.length;for(let k=1;k<=n;k++){const i=((from<0?0:from)+k)%n;if(i===0&&(skipDrv||v.ai||!v.t))continue;if(!o.has(i))return i}return -2}
  const toW=(v,lx,lz)=>{const s=Math.sin(v.h),k=Math.cos(v.h);return[v.x+k*lx+s*lz,v.z-s*lx+k*lz]},toL=(v,wx,wz)=>{const s=Math.sin(v.h),k=Math.cos(v.h),dx=wx-v.x,dz=wz-v.z;return[k*dx-s*dz,s*dx+k*dz]};
  function clampWalk(v,x,z){let bx=x,bz=z,bd=1e9;for(const R of v.walk){const qx=clamp(x,R[0],R[1]),qz=clamp(z,R[2],R[3]),d=(qx-x)**2+(qz-z)**2;if(d<bd){bd=d;bx=qx;bz=qz}}return[bx,bz]}
  function vehPos(v){if(v.t)return v;const yaw=v.type==='heli'?v.yaw:v.type==='boat'?v.hd:new THREE.Euler().setFromQuaternion(v.q,'YXZ').y;return{x:v.p.x,y:v.p.y,z:v.p.z,h:yaw||0}}
  // place a riding human (me or a friend) where its seat / standing spot is
  function place(h){const R=h._rs,v=R.v;if(!v)return;
    if(isBus(v)){let lx,lz,f,lh;if(R.s>=0){const st=seatsOf(v)[R.s]||seatsOf(v)[1];lx=st.x;lz=st.z-.1;f=st.f;lh=0;h.sit='bench';h.sp=0}else{lx=R.lx;lz=R.lz;f=v.FY;lh=R.lh||0;h.sit=null}
      const w=toW(v,lx,lz);h.x=w[0];h.z=w[1];h.y=v.y+f+(v.hv||0);h.h=v.h+lh;h.hide=false;h.onG=true;h.vy=0;h.tilt=0;h.rideC=v;return}
    const p=vehPos(v);h.x=p.x;h.z=p.z;h.y=p.y;h.h=p.h||0;h.hide=true;h.rideC=v.t?v:null}
  function sync(){for(const h of riders())place(h)}
  // ---- boarding / leaving
  function board(v,s,rem,o){const h=player.hum;cancelSeq&&player.seq&&cancelSeq();h.act=null;h.aim=0;h.sp=0;h.emote&&stopEmote(h);
    const bus=isBus(v);me={v,s,rem:!!rem,o:o||null,lx:0,lz:0,lh:0,it:0,is:0,ih:0};h._rs=me;
    if(bus&&s<0){const ds=v.busDoors||[4.95];let bd=1e9,dz=ds[0];const l=toL(v,h.x,h.z);for(const d of ds){const q=Math.abs(l[1]-d);if(q<bd){bd=q;dz=d}}me.lx=-v.t.W/2+.55;me.lz=dz;me.lh=PI/2;v.dHold=1.6;if(v.ai)v.held=Math.max(v.held||0,1.6)}
    place(h);sfx('door');syncFocus();camPitch=-.12;
    toast('',bus?(s<0?'עליתם לאוטובוס · E לשבת · Ctrl החלפת מושב · F ירידה':'Ctrl · החלפת מושב  ·  F · ירידה'):'נסיעה משותפת · Ctrl החלפת מושב · F יציאה',2.6)}
  function leave(force){if(!me)return;const v=me.v,h=player.hum;
    if(v.t){if(!force&&Math.abs(v.vf||0)>6){toast('','עצרו לפני הירידה',1.4);return}}
    else{const p=vehPos(v);if(!force&&(p.y-groundY(p.x,p.z)>3||(v.spd||0)>4)){toast('','אי אפשר לרדת באוויר או בתנועה',1.6);return}}
    let x,z,y;
    if(isBus(v)){const ds=v.busDoors;const lz=me.s>=0?seatsOf(v)[me.s].z:me.lz;let dz=ds[0],bd=1e9;for(const d of ds){const q=Math.abs(lz-d);if(q<bd){bd=q;dz=d}}const w=toW(v,-v.t.W/2-.7,dz);x=w[0];z=w[1];v.dHold=1.6;if(v.ai)v.held=Math.max(v.held||0,1.6)}
    else if(v.t){const st=seatsOf(v)[Math.max(0,me.s)]||{x:1,z:0},w=toW(v,(st.x>=0?1:-1)*(v.t.W/2+.6),st.z);x=w[0];z=w[1]}
    else{const p=vehPos(v),s=Math.sin(p.h),k=Math.cos(p.h),o=v.type==='plane'?5:3.2;x=p.x+k*o;z=p.z-s*o}
    try{const r=pushOut(x,z,.32,h.y);x=r.x;z=r.z}catch(e){}
    y=Math.max(groundY(x,z),v.t?v.y:groundY(x,z));
    if(v.t&&v.driver===RD){v.driver=null;v.inT=v.inS=0;v.inH=true}
    me=null;h._rs=null;h.rideC=null;Object.assign(h,{x,z,y,vx:0,vz:0,vy:0,hide:false,sit:null,tilt:0,tiltT:0,onG:false,sp:0});sfx('door');syncFocus()}
  function toSeat(s){if(!me)return;const v=me.v;
    if(s===0&&!me.rem&&v.t){const h=player.hum;me=null;h._rs=null;h.rideC=null;h.sit=null;h.hide=true;if(v.driver===RD)v.driver=null;enterCar(v);toast('','אתם הנהגים · Ctrl החלפת מושב',1.6);return}
    me.s=s;place(player.hum);toast('',s===0?'אתם הנהגים':'מושב '+s,1.1)}
  function cycle(){if(!me)return;const s=freeSeat(me.v,me.s,me.rem&&!me.v.t);if(s<0){toast('','אין מושב פנוי',1.2);return}toSeat(s)}
  function sitNear(){if(!me||!isBus(me.v))return;const v=me.v,S=seatsOf(v),o=occ(v);let bi=-1,bd=1.8;for(let i=0;i<S.length;i++){if(o.has(i)||(i===0&&(v.ai||me.rem&&false)))continue;const d=hyp(S[i].x-me.lx,S[i].z-me.lz);if(d<bd){bd=d;bi=i}}
    if(bi<0){toast('','אין מושב פנוי קרוב',1.2);return}toSeat(bi)}
  function stand(){if(!me||!isBus(me.v)||me.s<0)return;const st=seatsOf(me.v)[me.s],q=clampWalk(me.v,st.x*.2,st.z+.3);me.s=-1;me.lx=q[0];me.lz=q[1];me.lh=st.x>0?-PI/2:PI/2;place(player.hum)}
  // ---- near-by things to board
  function nearBusDoor(){const h=player.hum;let best=null,bd=2.3;for(const c of cars){if(!c.bus2||c.gone||c.dead||c.driver===player)continue;if(Math.abs(c.x-h.x)>9||Math.abs(c.z-h.z)>9)continue;if(Math.abs(c.vf||0)>3.5)continue;
      for(const d of c.busDoors){const w=toW(c,-c.t.W/2-.5,d),q=hyp(w[0]-h.x,w[1]-h.z);if(q<bd){bd=q;best=c}}}return best}
  function nearFriend(){const S=M();if(!S)return null;const h=player.hum;let best=null,bd=1e9;
    for(const r of S.R.values()){const P=r.P;if(!P||P.rd)continue;let v=r.car,d;if(v&&!v.gone){const l=toL(v,h.x,h.z),a=Math.max(0,Math.abs(l[1])-v.t.L/2),b=Math.max(0,Math.abs(l[0])-v.t.W/2);d=hyp(a,b);if(d<2.8&&d<bd){bd=d;best={v,r}}}
      else if(P.c&&(P.c.t==='plane'||P.c.t==='heli'||P.c.t==='boat')){const V=VEH.LIST.find(q=>q.ghostKey===r.key);if(V){d=hyp(V.p.x-h.x,V.p.z-h.z)-(P.c.t==='plane'?6:3.5);if(d<1.5&&Math.abs(V.p.y-h.y)<4&&d<bd){bd=d;best={v:V,r}}}}}
    return best}
  function prompt(){if(game.mode!=='play')return null;
    if(me){const v=me.v;if(isBus(v)){if(me.s<0)return{k:'E',t:'לשבת · F ירידה · Ctrl החלפת מושב',f:sitNear};return{k:'E',t:'לקום · F ירידה · Ctrl מושב אחר',f:stand}}
      return{t:(me.s===0?'אתם הנהגים':'מושב '+me.s)+' · Ctrl החלפת מושב · F יציאה'}}
    if(player.car||player.veh||player.seq||INTON)return null;
    const b=nearBusDoor();if(b)return{k:'E',t:b.ai?'עלייה לאוטובוס קו '+(b.route?b.route[0]:''):'עלייה לאוטובוס',f:()=>board(b,-1,!!b.remote,b.remote?(ownerOf(b)||{}).key:null)};
    const f=nearFriend();if(f)return{k:'F',t:'נסיעה משותפת עם '+(f.r.tag?f.r.tag.textContent:'חבר')};
    return null}
  function sAct(code){
    if(code==='ControlLeft'||code==='ControlRight'){if(me){cycle();return true}
      if(player.car&&!player.seq&&!player.veh){const c=player.car,s=freeSeat(c,0,true);if(seatsOf(c).length<2)return false;if(s<0){toast('','אין מושב פנוי',1.2);return true}
        const h=player.hum;c.driver=null;c.inT=c.inS=0;c.inH=true;player.car=null;me={v:c,s,rem:false,o:null,lx:0,lz:0,lh:0};h._rs=me;place(h);toast('','מושב '+s+' · Ctrl החלפת מושב',1.4);return true}
      return false}
    if(code==='KeyF'||code==='Enter'){if(me){leave(false);return true}
      if(!player.car&&!player.veh&&!player.seq&&!INTON){const f=nearFriend();if(f){const s=freeSeat(f.v,0,true);if(s<0){toast('','הרכב מלא',1.4);return true}board(f.v,s,true,f.r.key);return true}}
      return false}
    if(code==='KeyE'&&me){const p=prompt();if(p&&p.f)p.f();return true}
    return false}
  // ---- my own frame: walk inside a bus, drive someone else's car through presence
  function upd(dt,ax,ay){if(!me)return false;const v=me.v,h=player.hum;
    if(me.rem&&v.t&&(v.gone||!cars.includes(v))){const r=M()&&M().R.get(me.o);if(r&&r.car&&!r.car.gone)me.v=r.car;else{leave(true);toast('','הנהג יצא מהרכב',1.6);return false}}
    if(!v.t&&!VEH.LIST.includes(v)){leave(true);return false}
    if(v.t&&(v.gone||v.dead&&!me.rem)){leave(true);return false}
    if(me.rem&&me.s===0){me.it=ay;me.is=ax;me.ih=(inp.k.Space||inp.tb.jump)?1:0}
    if(isBus(me.v)&&me.s<0){const f=fwd(camYaw);let mx=f[0]*ay-f[1]*ax,mz=f[1]*ay+f[0]*ax;const l=hyp(mx,mz);let sp=0;
      if(l>.05){mx/=Math.max(1,l);mz/=Math.max(1,l);const s=Math.sin(me.v.h),k=Math.cos(me.v.h),lmx=k*mx-s*mz,lmz=s*mx+k*mz,run=inp.k.ShiftLeft||inp.k.ShiftRight||inp.tb.run,V=run?2.4:1.45;
        const q=clampWalk(me.v,me.lx+lmx*V*dt,me.lz+lmz*V*dt);sp=hyp(q[0]-me.lx,q[1]-me.lz)/Math.max(dt,1e-3);me.lx=q[0];me.lz=q[1];me.lh=wrap(me.lh+wrap(Math.atan2(lmx,lmz)-me.lh)*Math.min(1,dt*10))}
      h.sp=lerp(h.sp||0,sp,Math.min(1,dt*10));h.ph=(h.ph||0)+h.sp*dt*1.9}
    h.vx=me.v.vx||0;h.vz=me.v.vz||0;place(h);return true}
  // presence: what I send while riding
  function pres(o){if(!me)return;if(me.rem){const k=n=>Math.round(n*100)/100;o.c=null;o.rd={p:me.o,s:me.s,lx:k(me.lx),lz:k(me.lz),lh:k(me.lh)};if(me.s===0)o.rd.i=[k(me.it),k(me.is),me.ih];o.sp=k(player.hum.sp||0)}else if(me.v.ai)o.si=me.s>=0?1:0}
  const ds=c=>player.car===c?0:me&&me.v===c?me.s:0;
  const sl=c=>me&&me.v===c&&isBus(c)&&me.s<0?[Math.round(me.lx*100)/100,Math.round(me.lz*100)/100,Math.round(me.lh*100)/100]:null;
  const ownCar=()=>me&&!me.rem&&me.v.t&&!me.v.ai?me.v:null;
  // a friend's body while they ride (called from MP.step)
  function rstep(r,h,dt){const P=r.P,rd=P.rd;h._rs=null;h.rideC=null;
    if(!rd){h.sit=P.si?'bench':null;return false}
    const S=M();let v=null;if(S&&rd.p===S.me)v=ownVeh();else if(S){const o=S.R.get(rd.p);if(o){v=o.car&&!o.car.gone?o.car:VEH.LIST.find(q=>q.ghostKey===rd.p)||null}}
    if(!v)return false;
    if(r.car){const c=r.car;c.gone=true;scene.remove(c.g);const i=cars.indexOf(c);if(i>=0)cars.splice(i,1);r.car=null}if(r.vg){VEH.unghost(r.key);r.vg=0}
    const wantLook=(P.o|0)%5;if(h.lookO!==wantLook){h.lookO=wantLook;h.look=PLAYERLOOK(wantLook)}
    h.hp=1e6;h.dead=false;h.down=0;h.weapon=null;h._rs={v,s:rd.s|0,lx:+rd.lx||0,lz:+rd.lz||0,lh:+rd.lh||0,rem:true};h.sp=+P.sp||0;if(!isBus(v)||rd.s>=0)h.sp=0;h.ph=(h.ph||0)+h.sp*dt*1.9;place(h);return true}
  // the owner of a ghost car sits somewhere other than the wheel
  function ownerPost(r,h,c,P){const d=P.c.ds==null?0:P.c.ds|0;c.hideDrv=d!==0;if(d===0){h._rs=null;h.rideC=null;return}const sl=P.c.sl;h._rs={v:c,s:d,lx:sl?+sl[0]:0,lz:sl?+sl[1]:0,lh:sl?+sl[2]:0,rem:true};if(isBus(c)&&d<0)h.sp=+P.sp||0}
  // passengers drawn in cars (not buses: bus riders are ordinary humans placed on their seats)
  function pax(list,cp){for(const h of riders()){const R=h._rs,v=R.v;if(!v||!v.t||isBus(v)||R.s<0)continue;const d=(v.x-cp.x)**2+(v.z-cp.z)**2;if(d>48*48)continue;const st=seatsOf(v)[R.s];if(!st)continue;
      let p=PV.get(h);if(!p){p={sd:h.sd||Math.random()*100,ph:0,sp:0,kind:'drv',sit:'car',onG:true,aim:0,punch:0,flinch:0,recoil:0,down:0,vy:0,pitch:0};PV.set(h,p)}
      p.look=h.look;p.pax=R.s!==0;p.psx=R.s===0?null:st.x;p.psz=R.s===0?null:st.z;list.push([d,p,v])}}
  function frame(dt){sync();try{BUS2.update(dt)}catch(e){}
    // a friend at the wheel of my car
    const S=M(),oc=ownCar();if(oc){let r0=null;if(S)for(const r of S.R.values()){const rd=r.P&&r.P.rd;if(rd&&rd.p===S.me&&(rd.s|0)===0&&rd.i&&performance.now()-r.seen<1500){r0=r;break}}
      if(r0&&me.s!==0){oc.driver=RD;oc.sleep=false;const i=r0.P.rd.i;oc.inT=clamp(+i[0]||0,-1,1);oc.inS=clamp(+i[1]||0,-1,1);oc.inH=!!i[2]}else if(oc.driver===RD){oc.driver=null;oc.inT=oc.inS=0;oc.inH=true}}
    if(!btn&&document.body){btn=document.createElement('button');btn.id='wcseat';btn.textContent='💺 מושב';btn.style.cssText='position:fixed;right:14px;top:46%;z-index:40;display:none;padding:10px 14px;border-radius:14px;border:1px solid #fff6;background:#0009;color:#fff;font:600 15px system-ui';
      const go=e=>{e.preventDefault();e.stopPropagation();sAct('ControlLeft')};btn.addEventListener('touchstart',go,{passive:false});btn.addEventListener('click',go);document.body.appendChild(btn)}
    if(btn){const on=game.mode==='play'&&isTouch()&&(!!me||!!player.car&&seatsOf(player.car).length>1);if(btn._on!==on){btn._on=on;btn.style.display=on?'block':'none'}}}
  // keep the camera inside the bus
  function camQ(px,py,pz,d,q){if(!me||!isBus(me.v))return q;const v=me.v,s=Math.sin(v.h),k=Math.cos(v.h),dx=px-v.x,dz=pz-v.z,ox=k*dx-s*dz,oz=s*dx+k*dz,oy=py-v.y,rx=-(k*d[0]-s*d[2]),rz=-(s*d[0]+k*d[2]),ry=-d[1];
    const hw=v.t.W/2-.18,B=[[-hw,hw],[v.FY+.25,2.5],[-v.t.L/2+.35,v.t.L/2-.25]],O=[ox,oy,oz],D=[rx,ry,rz];let t=q;
    for(let a=0;a<3;a++){if(Math.abs(D[a])<1e-6)continue;const t1=(B[a][0]-O[a])/D[a],t2=(B[a][1]-O[a])/D[a],te=Math.max(t1,t2);if(te>0)t=Math.min(t,te-.08)}return Math.max(.15,t)}
  const camVeh=()=>{if(!me||isBus(me.v))return null;const v=me.v;if(v.t)return v;const p=vehPos(v);return{x:p.x,y:p.y,z:p.z,h:p.h,t:{L:v.type==='plane'?14:8,roof:[0,2.5]},vf:v.spd||0,vx:Math.sin(p.h)*(v.spd||0),vz:Math.cos(p.h)*(v.spd||0)}};
  return{act:sAct,prompt,upd,sync,frame,pax,pres,ds,sl,ownCar,rstep,ownerPost,camQ,camVeh,inBus:()=>!!(me&&isBus(me.v)),me:()=>me,board,leave,seatsOf,occ,RD}})();
window.SEAT=SEAT;
