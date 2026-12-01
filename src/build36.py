import sys
# v45: real aircraft (FlightGear models converted to GLB, www/models), realistic afterburners, showcase platform in the sea (first load starts there)
GLTF = open('ext/GLTFLoader.js', encoding='utf8').read()
REALJS = open('realair.js', encoding='utf8').read()
SHOWJS = open('showcase.js', encoding='utf8').read()
SHOWC = "const SHOW={x0:-1000,x1:-400,z0:-120,z1:120,y:3,rl:60,ry:.15};"
MILC = ("if(x>SHOW.x0-1&&x<SHOW.x1+SHOW.rl&&z>SHOW.z0-1&&z<SHOW.z1+1){if(x<=SHOW.x1)return z>=SHOW.z0&&z<=SHOW.z1?SHOW.y:null;"
        "if(Math.abs(z)<=8)return SHOW.y+(x-SHOW.x1)/SHOW.rl*(SHOW.ry-SHOW.y);return null}")
R = [
 ("const VEH=(()=>{", "/* three.js r128 GLTFLoader (MIT) */\n" + GLTF + "\nconst VEH=(()=>{"),
 ("window.__veh={LIST,enter,exit,P0,J0,BZ0,H0,MAT,LN0};", REALJS + "\n" + SHOWJS + "\nwindow.__REAL=REAL;window.__SHOWP=SHOWP;\nwindow.__veh={LIST,enter,exit,P0,J0,BZ0,H0,MAT,LN0};"),
 ("// windsock follows the wind", "try{REAL.update(dt);if(SHOWP.S.lm)SHOWP.S.lm.emissiveIntensity=.6+night*3}catch(e){if(!window.__realErr){window.__realErr=1;console.warn('REAL',e)}}\n  // windsock follows the wind"),
 ("for(const m of[MAT.paint,MAT.jskin,MAT.bskin,MAT.glass,MAT.winDk,MAT.metal])if(m.envMap!==want){m.envMap=want;m.needsUpdate=true}}",
  "for(const m of[MAT.paint,MAT.jskin,MAT.bskin,MAT.glass,MAT.winDk,MAT.metal])if(m.envMap!==want){m.envMap=want;m.needsUpdate=true}try{REAL.envSync(want)}catch(e){}}"),
 ("const AB={x0:-2470,x1:-1330,z0:-1580,z1:-700,y:.5};", "const AB={x0:-2470,x1:-1330,z0:-1580,z1:-700,y:.5};" + SHOWC),
 ("function milY(x,z){", "function milY(x,z){" + MILC),
 ("{const my=milY(x,z);if(my!==null&&my>0)return x>-1500?'נושאת המטוסים':'בסיס נבטים'}",
  "if(x>SHOW.x0-1&&x<SHOW.x1+SHOW.rl&&z>SHOW.z0-1&&z<SHOW.z1+1&&milY(x,z)!==null)return 'פלטפורמת התצוגה';{const my=milY(x,z);if(my!==null&&my>0)return x>-1500?'נושאת המטוסים':'בסיס נבטים'}"),
 ("p.c=newCar(p.id,p.x,p.z,p.h,p.col?{col:p.col}:{});p.c.sleep=true", "p.c=newCar(p.id,p.x,p.z,p.h,p.col?{col:p.col}:{});p.c.sleep=true;if(p.dress)p.dress(p.c)"),
 ("const a=curb(3,5,-4);player.hum=newHuman(a.x,a.z,", "const a=(window.__SHOWSPAWN&&__SHOWSPAWN())||curb(3,5,-4);player.hum=newHuman(a.x,a.z,"),
 ("camYaw=0;camPitch=-.15;syncFocus();updateParked();game.warm=true;", "camYaw=window.__SHOWYAW!=null?__SHOWYAW:0;window.__SHOWYAW=null;camPitch=-.15;syncFocus();updateParked();game.warm=true;"),
 ("parkCars();ISR.park();", "parkCars();try{SHOWCARS()}catch(e){console.warn('show',e)}ISR.park();"),
 ("גרסה 44 · שליטה בטיסה: הגה ומקל · ", "גרסה 45 · מטוסים אמיתיים · מבער אחורי · תצוגת כלי רכב · "),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        c = s.count(a); assert c == 1, (fn, c, a[:60]); s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
print('build36 ok')
