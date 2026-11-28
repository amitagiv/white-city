import sys
FP=open('fp.js').read()
FOOT=r"""let lastCk=null;const ckMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7,emissive:new THREE.Color('#2a2c2f'),emissiveIntensity:.7});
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
function footFP(dt,moved){const h=player.hum,d=camDir();const ey=h.y+(h.down>0?.45:h.sit?1.15:1.64-(h.cw||0)*.55)+(h.swim?.15:0);const fx=Math.sin(camYaw),fz=Math.cos(camYaw);
  camX=h.x+fx*.16;camY=ey;camZ=h.z+fz*.16;fov=lerp(fov,inp.aim&&GUNS[player.cur]?55:72,Math.min(1,dt*7));if(Math.abs(camera.fov-fov)>.05||camera.near!==.05){camera.fov=fov;camera.near=.05;camera.updateProjectionMatrix()}
  shake=Math.max(0,shake-dt*1.8);const k=shake*shake*.4,bob=(h.onG&&!player.seq?Math.sin(h.ph*2)*.025*Math.min(1,(h.sp||0)/3):0);camera.up.set(0,1,0);
  camera.position.set(camX+rnd(-k,k),camY+bob+rnd(-k,k),camZ+rnd(-k,k));camera.lookAt(camX+d[0],camY+bob+d[1],camZ+d[2]);
  if(!player.seq&&h.down<=0&&!h.dead&&!h.sit&&!h.swim)h.h=camYaw}
"""
R=[
("let INTON=false;","let INTON=false,FPON=false;"),
("if(camera.near!==.25){camera.near=.25;camera.updateProjectionMatrix()}","if(FPON&&!player.car){footFP(dt,moved);return}\n  if(camera.near!==.25){camera.near=.25;camera.updateProjectionMatrix()}"),
("/* =========================================================== HELICOPTER",FP+"\n/* =========================================================== HELICOPTER"),
("function camera_(dt,moved){const V=player.veh,","function camera_(dt,moved){if(FPON&&!player.veh.dead){fpCam(dt,moved);return}if(player.veh.fpOn)fpOff(player.veh);const V=player.veh,"),
("player.veh=null;V.driver=false;V.m.pil.visible=false;camera.up.set(0,1,0);V.cq=n","fpOff(V);player.veh=null;V.driver=false;V.m.pil.visible=false;camera.up.set(0,1,0);V.cq=n"),
("return{blips,update,frame,control,act:vAct,camera:camera_,","return{fpOff,blips,update,frame,control,act:vAct,camera:camera_,"),
("V.m.pil.visible=false;player.hum.hide=false}","V.m.pil.visible=false;player.hum.hide=false;VEH.fpOff(V)}"),
("function act(code){if(VEH.act(code))return;","function act(code){if(code==='KeyN'){FPON=!FPON;toast('',FPON?'מבט גוף ראשון  (N)':'מבט מגוף שלישי  (N)',1.4);return}if(VEH.act(code))return;"),
("else if(code==='KeyC'){carZoom=(carZoom+1)%4;","else if(code==='KeyC'&&player.veh){FPON=!FPON;toast('',FPON?'מבט מתא הטייס':'מבט מבחוץ',1.2)}\n  else if(code==='KeyC'){carZoom=(carZoom+1)%4;"),
("if(player.car&&carZoom===3){cockpitCam(dt,moved);return}","if(player.car&&(carZoom===3||FPON)){cockpitCam(dt,moved);return}"),
("function cockpitCam(dt,moved){",FOOT+"function cockpitCam(dt,moved){"),
("_va.set(c.t.W*.21,c.t.roof[1]-.24,","_va.set(c.t.W*.21,c.id==='bus'?2.2:c.t.roof[1]-.24,"),
("if(c&&carZoom===3&&!c.dead){","if(c&&(carZoom===3||FPON)&&!c.dead){if(c.custom){if(!c.fpIn)c.fpIn=busCk(c);c.fpIn.visible=true;if(lastCk&&lastCk!==c.fpIn)lastCk.visible=false;lastCk=c.fpIn}"),
("else if(CLU.mesh.parent){CLU.mesh.parent.remove(CLU.mesh)}","else{if(CLU.mesh.parent)CLU.mesh.parent.remove(CLU.mesh);if(lastCk){lastCk.visible=false;lastCk=null}}"),
("const o=pool[n++],m=o.m,look=c&&c.driver===player?player.hum.look:h.look;","const o=pool[n++],m=o.m,look=c&&c.driver===player?player.hum.look:h.look;{const me=FPON&&!player.veh&&!c&&h===player.hum;o.b[3].scale.setScalar(me?.001:1)}"),
("if(p&&carZoom===3)continue;","if(p&&(carZoom===3||FPON))continue;"),
]
for fn in sys.argv[1:]:
    s=open(fn).read()
    for a,b in R:
        c=s.count(a);assert c==1,(fn,c,a[:60]);s=s.replace(a,b)
    open(fn,'w').write(s)
print('build24 ok')
