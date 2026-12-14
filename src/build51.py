import sys
# v61: אבן יהודה — the real town of Even Yehuda, 1:1, from real map data (OpenStreetMap / Overture Maps / Microsoft building footprints,
#  AWS terrain tiles): every building footprint, street (with its real name), roundabout, school, park, playground, sports court, pool,
#  bus stop and shop sign. Joined to the open land east of הרי המזרח / השרון. Oriented-box collision for the rotated real footprints.
DATA = open('ext/eydata.js', encoding='utf8').read()
GYJ = open('ey_gy.js', encoding='utf8').read()
EJ = open('evenyehuda.js', encoding='utf8').read()
OBBLOOP = ("const c=cells.get(ck(a,b));if(!c)continue;\n"
  "    if(c.o)for(const q of c.o){if(y>=q.h||y+1.5<q.y0)continue;const rx=PO.x-q.cx,rz=PO.z-q.cz,lx=rx*q.ca+rz*q.sa,lz=-rx*q.sa+rz*q.ca,qx=clamp(lx,-q.hw,q.hw),qz=clamp(lz,-q.hd,q.hd),ddx=lx-qx,ddz=lz-qz,d2=ddx*ddx+ddz*ddz;if(d2>=r*r)continue;\n"
  "      let nx,nz,p;if(d2>1e-8){const d=Math.sqrt(d2);nx=ddx/d;nz=ddz/d;p=r-d}else{const l=lx+q.hw,ri=q.hw-lx,t=lz+q.hd,bt=q.hd-lz,m=Math.min(l,ri,t,bt);nx=m===l?-1:m===ri?1:0;nz=nx?0:m===t?-1:1;p=m+r}\n"
  "      const wx=nx*q.ca-nz*q.sa,wz=nx*q.sa+nz*q.ca;PO.x+=wx*p;PO.z+=wz*p;PO.nx+=wx;PO.nz+=wz;PO.hit=true}")
R = [
 ("function groundY(x,z){", DATA + GYJ + "\nfunction groundY(x,z){"),
 ("  {const wy=wildY(x,z);if(wy!==null){if(WLG.mg(x,z))", "  {const yy=EYG.y(x,z);if(yy!==null)return yy}\n  {const wy=wildY(x,z);if(wy!==null){if(WLG.mg(x,z))"),
 ("window.__LIFE=LIFE;", "window.__LIFE=LIFE;\n" + EJ),
 ("const c=cells.get(ck(a,b));if(!c)continue;", OBBLOOP),
 ("    if(t0<best)best=t0;\n  }\n  return best;\n}", "    if(t0<best)best=t0;\n  }\n  if(window.__EYC)best=__EYC.ray(ox,oy,oz,dx,dy,dz,best);\n  return best;\n}"),
 ("WCCULL();EXTRA.update(dt);WILD.update(dt);LIFE.update(dt);", "WCCULL();EXTRA.update(dt);WILD.update(dt);LIFE.update(dt);EYC.update(dt);"),
 ("ISR.park();WILD.park();LIFE.park();INT.init();", "ISR.park();WILD.park();LIFE.park();INT.init();EYC.park();"),
 ("function lanes(f){if(!WLN.length||!WILD.inLand(f.x,f.z))return null;", "function lanes(f){if(window.__EYC){const e=__EYC.lanes(f);if(e)return e}if(!WLN.length||!WILD.inLand(f.x,f.z))return null;"),
 ("&&!(window.__WILD&&__WILD.inLand(focus.x,focus.z)))return false;", "&&!(window.__WILD&&__WILD.inLand(focus.x,focus.z))&&!(window.__EYC&&__EYC.inBox(focus.x,focus.z)))return false;"),
 ("function zone(x,z){", "function zone(x,z){{const en=window.__EYC&&__EYC.name(x,z);if(en)return en}"),
 ("const X0=-2800,X1=1750,Z0=-3500,Z1=4650,", "const X0=-2800,X1=5250,Z0=-4050,Z1=4650,"),
 ("if(window.__LIFE)__LIFE.mapDraw(g,X0,Z0,R)}catch(e){}", "if(window.__LIFE)__LIFE.mapDraw(g,X0,Z0,R)}catch(e){}try{if(window.__EYC)__EYC.mapDraw(g,X0,Z0,R)}catch(e){}"),
 # palms and benches can carry their own ground height (o[3]) — Even Yehuda sits on a hill
 ("const pf=o=>TR(o[0],.1,o[1],", "const pf=o=>TR(o[0],o[3]!==undefined?o[3]+.02:.1,o[1],"),
 ("inst(merge(bp),vc(),benches,o=>TR(o[0],.15,o[1],0,o[2],0),true)", "inst(merge(bp),vc(),benches,o=>TR(o[0],o[3]!==undefined?o[3]:.15,o[1],0,o[2],0),true)"),
 ("[1170,2002],[1066,-1500]);", "[1170,2002],[1066,-1500],[3423,-699],[3761,-1273],[3243,0],[3940,311],[2997,-2005]);"),
 # version label
 ("גרסה 60 · ארץ חיה: יבשה בכל המפה, כפרים, חיות, אנשים, שדות וכבישים · ",
  "גרסה 61.2 · אבן יהודה קלה פי 3 בזיכרון — גרפיקה מלאה גם בטלפון — כל בית, רחוב, בית ספר וגן משחקים · "),
 ("textContent='גרסה 60 · עולם פתוח", "textContent='גרסה 61.2 · עולם פתוח"),
 ("if(window.__LITE){const drop=function(){this.__dv=this.version;this.array=null};", "try{if(window.__EYC)__EYC.dropCPU()}catch(e){}if(window.__LITE){const drop=function(){this.__dv=this.version;this.array=null};"),
 ("if(window.__LITE)location.reload();", "if(window.__LITE||window.__EYDROP)location.reload();"),
 ("localStorage.getItem('wc-mtier2')", "localStorage.getItem('wc-mtier3')"),
 ("localStorage.setItem('wc-mtier2',t+'|'+ts)", "localStorage.setItem('wc-mtier3',t+'|'+ts)"),
 ("vb.textContent='גרסה 60'", "vb.textContent='גרסה 61.2'"),
 ("q.imageSmoothingEnabled=true;q.drawImage(cv,X0,Z0,W*R,H*R);", "q.imageSmoothingEnabled=true;q.drawImage(cv,X0,Z0,W*R,H*R);try{const E=window.__EYC&&__EYC.mapImg();if(E)q.drawImage(E.c,E.x,E.z,E.w,E.h)}catch(e){}"),
 ("mini(q){if(row>0)q.drawImage(cv,X0,Z0,W*R,H*R)}", "mini(q){if(row>0)q.drawImage(cv,X0,Z0,W*R,H*R);try{const E=window.__EYC&&__EYC.MIMG();if(E)q.drawImage(E.c,E.x,E.z,E.w,E.h)}catch(e){}}"),
 ("['איפה אני',()=>", "['אבן יהודה',()=>{V.s=Math.max(V.s,.32);V.cx=3330;V.cz=-760;clampV();redraw()}],['איפה אני',()=>"),
 ("const br=Math.max(4,Math.min(9,s*14));", "if(s<.35){const x=SX(3420),y=SZ(-700);q.fillStyle='#d23b3b';q.strokeStyle='#fff';q.lineWidth=2.5;q.beginPath();q.arc(x,y-22,11,PI,0);q.lineTo(x,y);q.closePath();q.fill();q.stroke();q.fillStyle='#fff';q.beginPath();q.arc(x,y-22,4,0,7);q.fill()}const br=Math.max(4,Math.min(9,s*14));"),

]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
