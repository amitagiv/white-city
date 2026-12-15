import sys, os
# v78: detail everywhere up close — cracks, dust, mould, chips/holes, chipped stone edges, wood grain + knots on the Even Yehuda 3D walls
#  (surf.js), car fixes, more family cars, full-body first person on foot.
D_ = os.path.dirname(__file__)
SURF = open(os.path.join(D_, 'surf.js'), encoding='utf8').read()
CAR4 = open(os.path.join(D_, 'cars4.js'), encoding='utf8').read()
R = [
 ("if(window.__MT0!=='1'){WEATH(N3.n_pl,'n3pl',.42);WEATH(N3.n_st,'n3st',.3)}",
  "if(window.__MT0!=='1'){WEATH(N3.n_pl,'n3pl',.42);WEATH(N3.n_st,'n3st',.3)}\n" + SURF),

 # full-body first person: the eye rides on the character's real (animated) head, the body stays drawn, the head is hidden
 ("{const me=FPON&&!player.veh&&!c&&h===player.hum;o.b[3].scale.setScalar(me?.001:(h.hk||1))}",
  "{const me=FPON&&!player.veh&&!c&&h===player.hum;o.b[3].scale.setScalar(me?.001:(h.hk||1));if(me)FPH.o=o}"),
 ("camX=h.x+fx*.16;camY=ey;camZ=h.z+fz*.16;",
  "camX=h.x+fx*.16;camY=ey;camZ=h.z+fz*.16;if(FPH.o&&h.down<=0&&!h.swim){FPH.o.b[3].getWorldPosition(FPH.v);const dx=FPH.v.x-h.x,dz=FPH.v.z-h.z,dy=FPH.v.y-h.y;if(Math.hypot(dx,dz)<1.2&&dy>.6&&dy<2.2){const lk=Math.max(0,Math.min(1,(-camPitch-.3)/.7)),fwd=.19+.17*lk+Math.min(.12,(h.sp||0)*.025);FPH.s.set(h.x+dx+fx*fwd,h.y+dy+.1+.04*lk,h.z+dz+fz*fwd);if(FPH.t<0)FPH.c.copy(FPH.s);FPH.c.y+=(FPH.s.y-FPH.c.y)*Math.min(1,dt*12);FPH.t=1;camX=FPH.s.x;camY=FPH.c.y;camZ=FPH.s.z}}"),
 ("function footFP(dt,moved){", "const FPH={o:null,v:new THREE.Vector3(),s:new THREE.Vector3(),c:new THREE.Vector3(),t:-1};window.__FPH=FPH;function footFP(dt,moved){"),

 # cars: the borrowed real interior only in the player's own car seen from the driver's seat (it poked through the hood/roof of
 # the procedural vans, SUVs, taxis, police cars ... from outside); darker tinted real glass (was milky); no race / open-wheel cars in traffic
 ("if(!c._real){if(own||d<nearD)attach(c,k);continue}",
  "if(!MAP[c.id]&&!(own&&(carZoom===3||FPON))){if(c._real&&c._realOn)show(c,false);continue}if(!c._real){if(own||d<nearD)attach(c,k);continue}"),
 ("m.transparent=true;m.opacity=.38;m.depthWrite=false;m.roughness=.04;m.metalness=.2;m.envMapIntensity=1.5;m.color.setRGB(.55,.6,.62)",
  "m.transparent=true;m.opacity=.52;m.depthWrite=false;m.roughness=.04;m.metalness=.2;m.envMapIntensity=1.6;m.color.setRGB(.13,.16,.18)"),
 ("s:{max:42,acc:10.5,grip:8.3,m:1.2,hp:100,w:3}", "s:{max:42,acc:10.5,grip:8.3,m:1.2,hp:100,w:5}"),
 ("MAP[id]=[k];IDS.push(id);W8.push(C.w)}", "MAP[id]=[k];IDS.push(id);W8.push(k in OPEN||c==='r'||c==='o'?0:C.w)}"),
 ("window.__CAR3=CAR3;", "window.__CAR3=CAR3;\n" + CAR4),

 # first person in ANY car: the whole real car (cockpit, dashboard, pillars, hood) replaces the procedural body while you sit in it
 ("function attach(c,k){if(!MAP[c.id])return attachInt(c,k);", "function attach(c,k){"),

 # real cars are modelled outside-only: from the driver's seat doors, floor and dashboard were culled away (see-through cabin) -> two-sided
 ("      else{m.envMapIntensity=.8}", "      else{m.envMapIntensity=.8}\n      if(p!=='glass')m.side=THREE.DoubleSide;"),
 ("clearcoat:1,clearcoatRoughness:.06,envMapIntensity:.85});", "clearcoat:1,clearcoatRoughness:.06,envMapIntensity:.85,side:THREE.DoubleSide});"),
 ("גרסה 77 · כל העסקים באבן יהודה במקום האמיתי שלהם: שלט עם השם, דלת, ופנים לכל חנות · שלט מספר בית ליד כל דלת",
  "גרסה 78 · פרטים מקרוב: סדקים, אבק, עובש, חורים, עץ עם סיבים · תיקוני מכוניות · עוד מכוניות משפחתיות · גוף ראשון עם כל הגוף"),
 ("textContent='גרסה 77 · עולם פתוח", "textContent='גרסה 78 · עולם פתוח"),
 ("vb.textContent='גרסה 77'", "vb.textContent='גרסה 78'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
