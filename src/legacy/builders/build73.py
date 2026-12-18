import sys, os
# v84: Amit's shop list on their real addresses (eyuser.js) with matching interiors (eshops2.js: bakery/patisserie, grill/shawarma,
#  wine & beer bar, photo shop) and street furniture; shared vehicles for real players; real buses; wider EY roads + legal parking.
D_ = os.path.dirname(os.path.abspath(__file__))
rd = lambda f: open(os.path.join(D_, f), encoding='utf8').read()
EXT_FURN = r"""if(cat==='bakery'){{const[x,z]=out(fo+.5,1.6);if(!(mask(x,z)&1)){const gy=meshY(x,z);for(const s of[-1,1])xb(.05,.55,.05,x+tx_*s*.25,gy,z+tz_*s*.25,ry,'#3b2a20');xb(.6,.75,.03,x,gy+.3,z,ry,'#1f1f1f');xb(.5,.6,.01,x+nx*.02,gy+.38,z+nz*.02,ry,'#2e3b2e')}}
          for(let k=0;k<2;k++){const[x,z]=out(fo+.2,-1.5-k*.7);xb(.55,.3,.38,x,y,z,ry,'#a87b4f');for(let q=0;q<5;q++)EXT.push({g:new THREE.SphereGeometry(.1,8,5),m:TR(x+tx_*(-.2+q*.1),y+.34,z+tz_*(-.2+q*.1),0,q,0,1.4,.7,1),c:C(['#c58a4a','#a8692f','#d9a35e'][q%3])})}
          for(const t of[-2.4,2.4]){const[x,z]=out(kar?4.4:2.8,t);if(mask(x,z)&5)continue;const gy=meshY(x,z);xc(.33,.33,.03,x,gy+.72,z,'#f1efe9',16);xc(.03,.03,.72,x,gy,z,'#2c2f31',6);for(const s of[-1,1])xb(.4,.45,.4,x+tx_*s*.62,gy,z+tz_*s*.62,ry,'#2f3236')}}
        if(cat==='grill'){for(const t of[-2.2,0,2.2]){const[x,z]=out(kar?4.2:2.6,t);if(mask(x,z)&5)continue;const gy=meshY(x,z);xb(.9,.04,.7,x,gy+.72,z,ry,'#ffffff');for(const[a,b]of[[.4,.3],[-.4,.3],[.4,-.3],[-.4,-.3]])xb(.04,.72,.04,x+tx_*a+nx*b,gy,z+tz_*a+nz*b,ry,'#d9d9d9');
            for(const s of[-1,1]){const cx=x+nx*s*.6,cz=z+nz*s*.6;xb(.42,.04,.42,cx,gy+.44,cz,ry,'#e8e8e8');xb(.42,.42,.04,cx+nx*s*.2,gy+.46,cz+nz*s*.2,ry,'#e8e8e8')}}
          {const[x,z]=out(fo,-1.7);xb(1.0,.9,.06,x,y+2.3,z,ry,bg)}}
        if(cat==='bar'){for(const t of[-2.0,2.0]){const[x,z]=out(kar?4.0:2.4,t);if(mask(x,z)&5)continue;const gy=meshY(x,z);xc(.36,.32,1.0,x,gy,z,'#6b4226',14);xc(.38,.38,.05,x,gy+.18,z,'#2b2b2b',14);xc(.38,.38,.05,x,gy+.8,z,'#2b2b2b',14);xc(.44,.44,.04,x,gy+1.0,z,'#3b2a20',14)}
          for(let i=0;i<16;i++){const t=-3.2+i*.43,[x,z]=out(.35+Math.sin(i*.8)*.05,t);EXT.push({g:new THREE.SphereGeometry(.04,6,4),m:T_(x,y+2.95-Math.abs(Math.sin(i*.7))*.12,z),c:C('#ffd27a')});GLW.push({g:new THREE.SphereGeometry(.035,6,4),m:T_(x,y+2.94-Math.abs(Math.sin(i*.7))*.12,z),c:C('#ffd27a')})}}
        if(v==='cart'){const[x,z]=out(fo+2.6,0);const gy=meshY(x,z);xb(2.2,1.0,1.1,x,gy+.35,z,ry,bg);xb(2.3,.06,1.2,x,gy+1.35,z,ry,'#d8c9a8');for(const s of[-1,1])for(const q of[-1,1])xc(.22,.22,.08,x+tx_*s*.8+nx*q*.56,gy+.14,z+tz_*s*.8+nz*q*.56,'#1b1b1b',12);
          xb(.5,.45,.4,x-tx_*.5,gy+1.38,z-tz_*.5,ry,'#b8bec4');xc(.05,.05,1.3,x+tx_*.9,gy+1.4,z+tz_*.9,'#e8e8e8',6);EXT.push({g:new THREE.CylinderGeometry(.06,1.25,.38,8),m:T_(x+tx_*.9,gy+2.85,z+tz_*.9),c:C(fg)});
          for(const t of[-2.6,2.6]){const[a,b]=out(fo+3.0,t);const g2=meshY(a,b);xb(1.6,.05,.7,a,g2+.72,b,ry,'#a87b4f');for(const s of[-1,1])xb(1.6,.05,.3,a+nx*s*.6,g2+.42,b+nz*s*.6,ry,'#a87b4f');for(const s of[-1,1])xb(.06,.72,.6,a+tx_*s*.7,g2,b+tz_*s*.7,ry,'#6b4a2e')}}
        if(v==='garden'){for(const t of[-3,0,3]){const[x,z]=out(fo+3.5,t);if(mask(x,z)&5)continue;const gy=meshY(x,z);xb(1.8,.06,.8,x,gy+.72,z,ry,'#c9a173');for(const s of[-1,1])xb(1.8,.05,.32,x+nx*s*.7,gy+.42,z+nz*s*.7,ry,'#c9a173');for(const s of[-1,1])xb(.06,.72,.7,x+tx_*s*.8,gy,z+tz_*s*.8,ry,'#7a5232');
            for(let q=0;q<5;q++)EXT.push({g:new THREE.SphereGeometry(.1,6,4),m:T_(x+tx_*(-.8+q*.4)+nx*1.2,gy+.18,z+tz_*(-.8+q*.4)+nz*1.2),c:C(['#e63946','#ffb703','#ffffff','#c77dff','#fb8500'][q])})}}
        if(cat==='barber'){"""
R = [
 # interiors
 ("/*ESHOPS2*/", rd('eshops2.js')),
 # Amit's list resolved onto buildings before the shop sets are built
 ("  const EYBIZB=new Set(EYBIZ.S.map(s=>s[0]));", rd('eyuser.js') + "  if(BL[1267])BL[1267].n='קניון ההדרים';\n  const EYBIZB=new Set(EYBIZ.S.map(s=>s[0]));"),
 # Karaso (המייסדים 62) per the list: Boutique Central is a bakery/patisserie, Little Sister pizza, Bouquet upstairs, בוטיק המייסדות;
 # קפה שטמפפר moves to its own address (ההסתדרות 2)
 ("[1115,'קפה שטמפפר במושבה','cafe','#3b2a20','#f1e4c8','בית קפה','stamp',3.6,29.8]", "[1115,'בוטיק המייסדות','fashion','#f3ede4','#4a3b2f','אופנה ואקססוריז','',3.6,29.8]"),
 ("[1115,'בוטיק סנטרל','rest','#1f1f1f','#e8d6a8','מסעדה ובר','',-10.6,28.1]", "[1115,'בוטיק סנטרל','bakery','#1f1f1f','#e8d6a8','מאפייה וקונדיטוריה','',-10.6,28.1]"),
 ("[1115,'בוקה','cafe','#f2e3c6','#7a3b1e','בית קפה ומאפה','',-22.5,19.9]", "[1115,'Bouquet בוקה','cafe','#f2e3c6','#7a3b1e','בית קפה · קומה עליונה','',-22.5,19.9]"),
 ("[1115,'האחות הקטנה','pizza','#c62828','#ffffff','פיצרייה','',-10.6,-28.1]", "[1115,'ליטל סיסטר','pizza','#c62828','#ffffff','פיצה · האחות הקטנה','',-10.6,-28.1]"),
 ("[1267,'צמרות פרדסיה','office','#5d4037','#f5e6c8','נדל\"ן','estate',23.0,-19.3]]", "[1267,'צמרות פרדסיה','office','#5d4037','#f5e6c8','נדל\"ן','estate',23.0,-19.3]]"),
 ("        if(cat==='barber'){", EXT_FURN),
 # ---- v84 buses: new hollow body + interior (bus2.js), shared seats (seats.js)
 ("function dressBus(c,oi){const op=BUSOPS", "function dressBus0(c,oi){const op=BUSOPS"),
 ("window.__spawnBus=(id,x,z,h,oi)=>", rd('bus2.js')+"\n"+rd('seats.js')+"\nwindow.__spawnBus=(id,x,z,h,oi)=>"),
 ("if(id==='bus')dressBus(c,Math.floor(Math.random()*3))", "if(id==='bus')dressBus(c,Math.floor(Math.random()*BUSOPS.length))"),
 ("function act(code){", "function act(code){if(window.SEAT&&game.mode==='play'&&SEAT.act(code))return;"),
 ("{const ep=window.__EXTRA&&window.__EXTRA.prompt();if(ep){prompt=ep;return}}", "{const sp_=window.SEAT&&SEAT.prompt();if(sp_){prompt=sp_;return}}{const ep=window.__EXTRA&&window.__EXTRA.prompt();if(ep){prompt=ep;return}}"),
 ("if(player.veh){VEH.control(dt);syncFocus();return}", "if(window.SEAT&&SEAT.upd(dt,ax,ay)){syncFocus();return}if(player.veh){VEH.control(dt);syncFocus();return}"),
 ("_pm.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);_fr.setFromProjectionMatrix(_pm);const cp=camera.position,list=[];", "if(window.SEAT)SEAT.frame(dt);_pm.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);_fr.setFromProjectionMatrix(_pm);const cp=camera.position,list=[];"),
 ("list.sort((a,b)=>a[0]-b[0]);let n=0;hiBudget", "if(window.SEAT)SEAT.pax(list,cp);list.sort((a,b)=>a[0]-b[0]);let n=0;hiBudget"),
 ("if(c){h.steer=c.steer*1.6;", "if(c){h.steer=h.pax?0:c.steer*1.6;"),
 ("sx=c.t.W*.21,sz=c.t.seat||-.05;", "sx=h.psx!=null?h.psx:c.t.W*.21,sz=h.psz!=null?h.psz:(c.t.seat||-.05);"),
 ("if(h.sit==='car'){const w=(h.steer||0);", "if(h.sit==='car'&&!h.pax){const w=(h.steer||0);"),
 ("h===player.hum&&player.seq)continue", "h===player.hum&&player.seq||h.rideC)continue"),
 ("if(!ignoreH)for(const h of humans){if(h.hide||h.dead)continue;", "if(!ignoreH)for(const h of humans){if(h.hide||h.dead||h.rideC)continue;"),
 ("function updateCamera(dt){", "function updateCamera(dt){if(window.SEAT)SEAT.sync();"),
 ("dist=aim?2.1:player.room||INTON?2.6:4.1", "dist=aim?2.1:player.room||INTON||(window.SEAT&&SEAT.inBus())?2.4:4.1"),
 ("const free=rayBoxes(px,py,pz,-d[0],-d[1],-d[2],camDist+.4,true)-.3,q=Math.max(.35,Math.min(camDist,free,camRoom(px,pz,d)));", "const free=rayBoxes(px,py,pz,-d[0],-d[1],-d[2],camDist+.4,true)-.3;let q=Math.max(.35,Math.min(camDist,free,camRoom(px,pz,d)));if(window.SEAT)q=SEAT.camQ(px,py,pz,d,q);"),
 ("if(player.car){const c=player.car;px=c.x;pz=c.z;", "const _rc=player.car||(window.SEAT&&SEAT.camVeh());if(_rc){const c=_rc;px=c.x;pz=c.z;"),
 ("if(FPON&&!player.car){footFP(dt,moved);return}", "if(FPON&&!player.car&&!(window.SEAT&&SEAT.camVeh())){footFP(dt,moved);return}"),
 # multiplayer: presence while riding / owning a shared car, friends' bodies on seats
 ("const h=player.hum;if(!h)return;const c=player.car;", "const h=player.hum;if(!h)return;const c=player.car||(window.SEAT&&SEAT.ownCar());"),
 ("s:r2(c.steer||0)}:null};", "s:r2(c.steer||0),ds:window.SEAT?SEAT.ds(c):0,bo:c.opi|0,sl:window.SEAT?SEAT.sl(c):null}:null};"),
 ("o.g=window.__wcG?window.__wcG():null;S.room.presence(o)", "o.g=window.__wcG?window.__wcG():null;if(window.SEAT)SEAT.pres(o);S.room.presence(o)"),
 ("const P=r.P,k=1-Math.exp(-dt*12);", "const P=r.P,k=1-Math.exp(-dt*12);if(window.SEAT&&SEAT.rstep(r,h,dt))return;"),
 ("c=r.car=newCar(CT[P.c.t]?P.c.t:'sedan',+P.x,+P.z,+P.h,{col:P.c.col,keep:true});c.remote=true;", "c=r.car=newCar(CT[P.c.t]?P.c.t:'sedan',+P.x,+P.z,+P.h,{col:P.c.col,keep:true});c.remote=true;if(P.c.t==='bus')try{dressBus(c,+P.c.bo||0)}catch(e){}"),
 ("c.vf=+P.sp||0}", "c.vf=+P.sp||0;if(window.SEAT)SEAT.ownerPost(r,h,c,P)}"),
 ("גרסה 83 · הקרקע עצמה היא דשא צפוף · אי אפשר לעבור דרך גדרות וחומות · דמויות מפורטות יותר · ",
  "גרסה 84.1 · קרסו מתוקן · החנויות של אבן יהודה בכתובות האמיתיות · נסיעה משותפת עם חברים (Ctrl החלפת מושב) · אוטובוסים אמיתיים עם פנים · כבישים רחבים וחניות מסומנות · "),
 ("textContent='גרסה 83 · עולם פתוח", "textContent='גרסה 84.1 · עולם פתוח"),
 ("vb.textContent='גרסה 83'", "vb.textContent='גרסה 84.1'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
