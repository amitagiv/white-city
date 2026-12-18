import sys, os
# v42: whole-world map with zoom/pan (and terrain under the minimap); jets: real FS-595 colour schemes, countershading, F-16I CFTs/spine/2-seat canopy
WMJS = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'worldmap.js'), encoding='utf8').read()
R = [
 ("function drawBig(){\n", "function drawBig(){WM.open();return;\n"),
 ("let hudT=0,miniT=0;", WMJS + "\nlet hudT=0,miniT=0;"),
 ("mini.translate(-focus.x,-focus.z);mini.drawImage(mapBase,-MR,-MR,MR*2,MR*2);", "mini.translate(-focus.x,-focus.z);WM.mini(mini);mini.drawImage(mapBase,-MR,-MR,MR*2,MR*2);"),
 ("גרסה 41 · מטוסי קרב חדשים · תיקון גוף ראשון · ", "גרסה 42 · מפת עולם מלאה · צבעי מטוסים אמיתיים · "),
]
R += [
 # no stretching: size the renderer from the canvas' real on-screen box (innerWidth/innerHeight lag behind on phones after rotating / going full screen)
 ("function resize(){const w=Math.max(1,window.innerWidth),h=Math.max(1,window.innerHeight);",
  "let VPW=0,VPH=0;function vpSize(){let w=0,h=0;try{const r=canvas.getBoundingClientRect();w=Math.round(r.width);h=Math.round(r.height)}catch(e){}if(!(w>1&&h>1)){w=window.innerWidth;h=window.innerHeight}return[Math.max(1,w),Math.max(1,h)]}\nfunction resize(){const[w,h]=vpSize();VPW=w;VPH=h;"),
 ("window.addEventListener('resize',resize);resize();",
  "window.addEventListener('resize',resize);resize();{const later=()=>{resize();setTimeout(resize,120);setTimeout(resize,450);setTimeout(resize,1000)};window.addEventListener('orientationchange',later);document.addEventListener('fullscreenchange',later);document.addEventListener('webkitfullscreenchange',later);if(window.visualViewport)visualViewport.addEventListener('resize',later)}"),
 ("function postResize(){if(!POST)return;const w=Math.max(2,Math.floor(window.innerWidth*pr)),h=Math.max(2,Math.floor(window.innerHeight*pr));",
  "function postResize(){if(!POST)return;const w=Math.max(2,Math.floor((VPW||window.innerWidth)*pr)),h=Math.max(2,Math.floor((VPH||window.innerHeight)*pr));"),
 # watchdog: if the on-screen size ever differs from what we render at, fix it at once; faster automatic quality drop when frames are slow
 ("requestAnimationFrame(tick);const real=(t-last)/1000;last=t;if(real<=0)return;const dt=Math.min(.06,real);",
  "requestAnimationFrame(tick);const real=(t-last)/1000;last=t;if(real<=0)return;const dt=Math.min(.06,real);if((tick.vc=(tick.vc||0)+1)%20===0){const[vw,vh]=vpSize();if(vw!==VPW||vh!==VPH)resize()}"),
 ("if(slow>3){slow=0;", "if(slow>(isTouch()?1.4:2.5)){slow=0;"),
 ("else if(pr>.75){pr=Math.max(.75,pr*.8);resize()}", "else if(pr>(isTouch()?.6:.75)){pr=Math.max(isTouch()?.6:.75,pr*.8);resize()}"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        c = s.count(a); assert c == 1, (fn, c, a[:60]); s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
print('build32 ok')
