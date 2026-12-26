/* ---------- camera ---------- */
let camX=0,camY=3,camZ=0,carZoom=1,fov=50;const CHC={c:null,px:0,pz:0,py:0,yv:0,roll:0,hp:0,dd:0};/*@if test*/window.__setZoom=v=>{carZoom=v};/*@endif*/
function camRoom(px,pz,d){const S=player.room;if(!S||player.car)return 99;const b=S.loc(px,pz)[1],v=-(d[0]*S.n[0]+d[2]*S.n[1]);return v>.02?Math.max(.4,(S.H-.75-b)/v):99}
function updateCamera(dt){if(window.__ADM&&__ADM.fly){__ADM.cam(dt);return}if(window.SEAT)SEAT.sync();
  const moved=game.time-inp.lastMouse;const s=.0023*(inp.aim?.65:1)*(window.__SENS||1);camYaw=wrap(camYaw-inp.mx*s);camPitch=clamp(camPitch-inp.my*s,-1.25,player.car?.3:.95);inp.mx=inp.my=0;
  let px,py,pz,dist,side=0,want=50;/* v151: 50 degrees like a normal lens, so sizes read true (was 62) */
  if(player.veh){VEH.camera(dt,moved);return}
  if(player.car&&(carZoom===3||FPON)){cockpitCam(dt,moved);return}
  if(FPON&&!player.car&&!(window.SEAT&&SEAT.camVeh())){footFP(dt,moved);return}
  if(camera.near!==.25){camera.near=.25;camera.updateProjectionMatrix()}
  const _rc=player.car||(window.SEAT&&SEAT.camVeh());if(_rc){const c=_rc,C=CHC;
    // v137: new chase camera. Spring-damped yaw that follows the direction of travel, pulls back and widens with speed,
    // looks ahead of the car, leans a little into turns, and the pivot lags the car by a few cm so it feels heavy.
    const spd=hyp(c.vx,c.vz),fw=c.vf>-1;if(C.c!==c){C.c=c;C.px=C.pz=0;C.py=c.y;C.yv=0;C.roll=0;C.hp=c.h;C.dd=0}
    const kp=1-Math.exp(-dt*3.5);C.px+=(c.vx*.07-C.px)*kp;C.pz+=(c.vz*.07-C.pz)*kp;   // look-ahead that builds up with speed (a vector, so uneven frames never shake the car)
    C.py+=(c.y-C.py)*Math.min(1,dt*9);
    let ty=c.h;if(spd>3&&fw)ty=c.h+wrap(Math.atan2(c.vx,c.vz)-c.h)*.55;if(c.vf<-3)ty=c.h;
    const free=Math.max(moved>.9?1:moved>.35?(moved-.35)/.55:0,.38*Math.min(1,Math.abs(c.vf)/12));
    if(free>0){const e=wrap(ty-camYaw),w=4.8*free;C.yv+=(e*w*w-2*w*C.yv)*Math.min(.05,dt);C.yv=clamp(C.yv,-4,4);camYaw=wrap(camYaw+C.yv*dt);
      camPitch=lerp(camPitch,-.13-Math.min(.06,spd*.002),Math.min(1,dt*2.6*free))}else C.yv=0;
    const yr=wrap(c.h-C.hp)/Math.max(dt,1e-3);C.hp=c.h;C.roll=lerp(C.roll,clamp(-yr*.035*Math.min(1,spd/12),-.05,.05),Math.min(1,dt*4));
    {const L=hyp(C.px,C.pz),q=L>1.6?1.6/L:1;px=c.x+C.px*q*.6;pz=c.z+C.pz*q*.6}py=C.py+1.2+c.t.roof[1]*.28;
    C.dd=lerp(C.dd,Math.min(2.6,spd*.06),Math.min(1,dt*1.5));dist=((4.1+c.t.L*.76)*[.78,1,1.45][carZoom])+C.dd;want=52+clamp(spd*.16,0,6)}
  else{const h=player.hum;px=h.x;pz=h.z;py=h.y+(h.down>0?.8:1.52-(h.cw||0)*.45);const aim=inp.aim&&!!GUNS[player.cur];dist=aim?2.3:player.room||INTON||(window.SEAT&&SEAT.inBus())?2.5:4.5;if(h.swim)py+=.5;side=aim?.62:.3;want=aim?42:50;
    if(isTouch()&&moved>2.5&&h.sp>1)camYaw=wrap(camYaw+wrap(h.h-camYaw)*Math.min(1,dt*.8))}
  fov=lerp(fov,want,Math.min(1,dt*7));if(Math.abs(camera.fov-fov)>.05){camera.fov=fov;camera.updateProjectionMatrix()}
  camDist=lerp(camDist,dist,Math.min(1,dt*8));
  const d=camDir(),rx=-Math.cos(camYaw)*side,rz=Math.sin(camYaw)*side;px+=rx;pz+=rz;
  const free=rayBoxes(px,py,pz,-d[0],-d[1],-d[2],camDist+.4,true)-.3;let q=Math.max(.35,Math.min(camDist,free,camRoom(px,pz,d)));if(window.SEAT)q=SEAT.camQ(px,py,pz,d,q);
  camX=px-d[0]*q;camY=py-d[1]*q;camZ=pz-d[2]*q;const gy=Math.max(groundY(camX,camZ),-.55)+.3;if(camY<gy)camY=gy;
  shake=Math.max(0,shake-dt*1.8);const k=shake*shake*.6;
  camera.position.set(camX+rnd(-k,k),camY+rnd(-k,k),camZ+rnd(-k,k));_va.set(camX+d[0],camY+d[1],camZ+d[2]);camera.up.set(0,1,0);camera.lookAt(_va);
  if(_rc&&CHC.roll)camera.rotateZ(CHC.roll);else CHC.roll=0;
}
let lastCk=null;const ckMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7,emissive:new THREE.Color('#2a2c2f'),emissiveIntensity:.7});
function busCk(c){const t=c.t,W=t.W,L=t.L,E={x:W*.21,y:c.id==='bus'?2.2:t.roof[1]-.24,z:(t.seat||0)-.07},fr=L/2,isBus=c.id==='bus',Lst=[],G=new THREE.Group();
  const b=(w,h,d,x,y,z,col,rx)=>Lst.push({g:new THREE.BoxGeometry(w,h,d),m:TR(x,y,z,rx||0,0,0),c:C(col)}),cy=(r,h,x,y,z,col,rx)=>Lst.push({g:new THREE.CylinderGeometry(r,r,h,10),m:TR(x,y,z,rx||0,0,0),c:C(col)});
  const fy=isBus?.62:1.15,roof=t.roof[1]-.06,sill=isBus?1.32:E.y-.55;
  b(W-.15,.55,.75,0,E.y-.95,fr-.55,'#2b2e32');b(W-.2,.06,.8,0,E.y-.66,fr-.6,'#1d2023',.18);
  const wh=new THREE.TorusGeometry(.27,.028,10,28);wh.rotateX(isBus?-1.05:-.55);wh.translate(E.x,E.y-.58,E.z+.48);Lst.push({g:wh,m:T_(0,0,0),c:C('#1a1b1d')});b(.5,.04,.04,E.x,E.y-.58+.02,E.z+.48,'#1a1b1d',isBus?-1.05:-.55);cy(.035,.6,E.x,E.y-.75,E.z+.62,'#222',isBus?-.5:-1.0);
  for(const s of[-1,1]){Lst.push({g:new THREE.BoxGeometry(.13,1,.13),m:new THREE.Matrix4().compose(new THREE.Vector3(s*(W/2-.07),(sill+roof)/2,fr-.12),new THREE.Quaternion(),new THREE.Vector3(1,roof-sill,1)),c:C('#202225')})}
  b(W-.1,.14,.12,0,sill,fr-.12,'#202225');b(W-.1,.22,.14,0,roof-.1,fr-.14,'#202225');
  if(isBus){b(W-.1,.04,L-.4,0,fy,0,'#4d5156');b(W-.1,.04,L-.4,0,roof,0,'#d9dcde');for(let z=-L/2+.8;z<L/2-.6;z+=1.3)b(.08,.03,.9,0,roof-.03,z,'#fff7e0');
    for(const s of[-1,1]){b(.06,sill-fy,L-.4,s*(W/2-.05),(sill+fy)/2,0,'#c9ccd0');b(.05,.05,L-.6,s*(W/2-.12),roof-.35,0,'#9aa0a6')}
    for(let z=fr-3.2;z>-L/2+.9;z-=.86)for(const s of[-1,1])for(const k of[0,1]){const x=s*(W/2-.32-k*.46);b(.42,.12,.42,x,fy+.45,z,'#2d4f8a');b(.42,.5,.08,x,fy+.75,z-.2,'#2d4f8a');b(.42,.06,.06,x,fy+1.02,z-.2,'#c9ccd0')}
    for(let z=fr-2.6;z>-L/2+1;z-=2.6)cy(.02,roof-fy,.62,(roof+fy)/2,z,'#e8b923');b(.25,.3,.18,E.x-.65,E.y-.65,E.z+.15,'#1d2b3c');b(.16,.1,.02,E.x-.65,E.y-.58,E.z+.25,'#4dd6ff')}
  else{b(W-.1,.04,1.6,0,fy,E.z+.2,'#3d4146');b(W-.1,roof-fy,.08,0,(roof+fy)/2,E.z-.75,'#4a4e53');b(W-.1,.04,1.6,0,roof,E.z+.2,'#8d9196');for(const s of[-1,1])b(.06,sill-fy,1.6,s*(W/2-.05),(sill+fy)/2,E.z+.2,'#55595e')}
  const m=new THREE.Mesh(merge(Lst),ckMat);m.receiveShadow=true;G.add(m);c.b.add(G);return G}
const FPH={o:null,v:new THREE.Vector3(),s:new THREE.Vector3(),c:new THREE.Vector3(),t:-1};window.__FPH=FPH;function footFP(dt,moved){const h=player.hum;if(player.seq)GET.look(dt,moved);const d=camDir();const ey=h.y+(h.down>0?.45:h.sit?1.15:1.64-(h.cw||0)*.55)+(h.swim?.15:0);const fx=Math.sin(camYaw),fz=Math.cos(camYaw);
  camX=h.x+fx*.16;camY=ey;camZ=h.z+fz*.16;if(FPH.o&&h.down<=0&&!h.swim){FPH.o.b[3].getWorldPosition(FPH.v);const dx=FPH.v.x-h.x,dz=FPH.v.z-h.z,dy=FPH.v.y-h.y;if(Math.hypot(dx,dz)<1.2&&dy>.6&&dy<2.2){const lk=Math.max(0,Math.min(1,(-camPitch-.3)/.7)),fwd=.19+.17*lk+Math.min(.12,(h.sp||0)*.025);const lat=dx*fz-dz*fx,lon=dx*fx+dz*fz,ld=lat*.35;// v115: head offset relative to the body, side sway damped and low-passed so walking is not shaky
FPH.s.set(fz*ld+fx*(lon+fwd),dy+.1+.04*lk,-fx*ld+fz*(lon+fwd));if(FPH.t<0)FPH.c.copy(FPH.s);const kx=Math.min(1,dt*7),ky=Math.min(1,dt*10);FPH.c.x+=(FPH.s.x-FPH.c.x)*kx;FPH.c.z+=(FPH.s.z-FPH.c.z)*kx;FPH.c.y+=(FPH.s.y-FPH.c.y)*ky;FPH.t=1;camX=h.x+FPH.c.x;camY=h.y+FPH.c.y;camZ=h.z+FPH.c.z}}if(player.seq)GET.eye();fov=lerp(fov,inp.aim&&GUNS[player.cur]?46:64,Math.min(1,dt*7));if(Math.abs(camera.fov-fov)>.05||camera.near!==.05){camera.fov=fov;camera.near=.05;camera.updateProjectionMatrix()}
  shake=Math.max(0,shake-dt*1.8);const k=shake*shake*.4,bob=(h.onG&&!player.seq?Math.sin(h.ph*2)*.025*Math.min(1,(h.sp||0)/3):0);camera.up.set(0,1,0);
  /* v184: the head moves, the eyes stay on what they look at (6 m ahead): bobbing and breathing shift near things and leave the view itself still. The head leans a little into a turn */
  const br=Math.sin(game.time*1.55)*.0035,yr=wrap(camYaw-(FPH.y===undefined?camYaw:FPH.y))/Math.max(dt,.005);FPH.y=camYaw;FPH.r=lerp(FPH.r||0,clamp(-yr*.0045,-.014,.014),Math.min(1,dt*5));
  camera.position.set(camX+rnd(-k,k),camY+bob+br+rnd(-k,k),camZ+rnd(-k,k));camera.lookAt(camX+d[0]*6,camY+d[1]*6,camZ+d[2]*6);camera.rotateZ(FPH.r);
  if(!player.seq&&h.down<=0&&!h.dead&&!h.sit&&!h.swim)h.h=camYaw}
function cockpitCam(dt,moved){
  const c=player.car,g=c.t.geo;
  if(c._fh===undefined)c._fh=c.h;let rel=wrap(camYaw-c._fh);if(moved>1.1){rel*=Math.exp(-dt*5);camPitch=lerp(camPitch,-.07,Math.min(1,dt*4))}rel=clamp(rel,-2.1,2.1);camYaw=wrap(c.h+rel);c._fh=c.h;camPitch=clamp(camPitch,-.7,.35);
  syncCar(c,0);c.g.updateMatrixWorld(true);
  if(c._realOn&&c._real&&c._real.eye)_va.copy(c._real.eye).setY(c._real.own?c._real.eye.y:Math.min(c._real.eye.y,c.t.roof[1]*.795));/* real driver eye: 1.15 m in a sedan */else _va.set(c.t.W*.21,c.id==='bus'?2.2:c.t.roof[1]-.24,(c.t.seat||-.05)-.07);c.b.localToWorld(_va);
  const want=59;fov=lerp(fov,want+clamp(Math.abs(c.vf)*.06,0,3),Math.min(1,dt*5));if(Math.abs(camera.fov-fov)>.05||camera.near!==.06){camera.fov=fov;camera.near=.06;camera.updateProjectionMatrix()}
  shake=Math.max(0,shake-dt*1.8);const k=shake*shake*.3+(c.onG?Math.min(.004,Math.abs(c.vf)*.00008):0);
  const d=camDir();camX=_va.x;camY=_va.y;camZ=_va.z;camera.position.set(camX+rnd(-k,k),camY+rnd(-k,k),camZ+rnd(-k,k));
  camera.up.set(0,1,0);const q=c.roll||0;camera.lookAt(camX+d[0],camY+d[1],camZ+d[2]);camera.rotateZ(-q*.6);
}
function cockpitFrame(dt){
  const c=player.car;
  if(c&&(carZoom===3||FPON)&&!c.dead){if(c.custom&&!(c._tk&&c._realOn)){/* v152: a modelled truck has its own cab */if(!c.fpIn)c.fpIn=busCk(c);c.fpIn.visible=true;if(lastCk&&lastCk!==c.fpIn)lastCk.visible=false;lastCk=c.fpIn}const g=c.t.geo,rl=c._realOn&&c._real&&c._real.own?c._real:null,cl=rl&&rl.clu,to=cl?rl.R:c.b;if(CLU.mesh.parent!==to||CLU.o!==cl){to.add(CLU.mesh);CLU.o=cl;if(cl){CLU.mesh.position.copy(cl.p);CLU.mesh.rotation.set(-.18,PI,0);CLU.mesh.position.z-=.0012;CLU.mesh.scale.set(cl.w/.34,cl.h/.13,1)}else{CLU.mesh.position.set(c.t.W*.21,g.belt+.035,g.dashZ-.075);CLU.mesh.rotation.set(-.15,PI,0);CLU.mesh.scale.setScalar(.85)}}CLU.mesh.visible=!rl||!!cl;/* v168: scanned dashboards have their own dials */CLU.t-=dt;if(CLU.t<=0){CLU.t=1/15;drawCluster(c)}}
  else{if(CLU.mesh.parent)CLU.mesh.parent.remove(CLU.mesh);if(lastCk){lastCk.visible=false;lastCk=null}}
}
