import sys
# v38.1: phones. The world used ~1.2 GB of JS heap (geometry builder arrays kept alive after meshing) plus a 3M-vertex laundry-line mesh,
# which makes phone browsers kill and reload the page forever. Free the builders after meshing everywhere, and on phones (window.__LITE)
# build a fifth of the laundry lines.
LITE = ("<head><script>window.__LITE=/[?&]lite\\b/.test(location.search)||/Android|iPhone|iPad|iPod|Mobile|Silk/i.test(navigator.userAgent)"
        "||(navigator.maxTouchPoints>1&&/Mac/.test(navigator.platform||''))||(navigator.deviceMemory&&navigator.deviceMemory<=4);</script>")
R = [
 ("<head>", LITE),
 ('margin-left:-22px">II</div>', 'margin-left:-22px">II</div>\n      <div class="tb" data-k="friends" style="left:50%;top:max(12px,env(safe-area-inset-top));width:44px;height:44px;margin-left:30px;font-size:20px">🌐</div>'),
 ("else if(k==='enter')act('KeyF');", "else if(k==='enter')act('KeyF');else if(k==='friends'){MP.panel(true)}"),
 ("<body>", '<body><div id="wcload" style="position:fixed;inset:0;z-index:999999;background:#0d1622;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;font:600 18px system-ui,sans-serif;direction:rtl;text-align:center;padding:20px">'
   '<div style="font-size:30px;margin-bottom:10px">עיר לבנה</div><div>בונים את העיר…</div><div style="opacity:.65;font-size:14px;margin-top:8px">בטלפון זה יכול לקחת עד דקה. לא לסגור את הדף.</div></div>'),
 ("requestAnimationFrame(t=>{last=t;tick(t+1)});", "requestAnimationFrame(t=>{last=t;tick(t+1);const L_=document.getElementById('wcload');if(L_)L_.remove()});"),
 ("for(const b of laundryBal){const[x,y,z,nx,nz,len,dep,cols,sty]=b,", "for(const b of laundryBal){if(window.__LITE&&rr()>.2)continue;const[x,y,z,nx,nz,len,dep,cols,sty]=b,"),
 ("for(const r of roofs){if(rr()>.55)continue;", "for(const r of roofs){if(rr()>.55)continue;if(window.__LITE&&rr()>.2)continue;"),
 ("m.castShadow=true;m.receiveShadow=true;scene.add(m)}\n  // garments -> spatial chunks", "m.castShadow=true;m.receiveShadow=true;scene.add(m);lineB.p=[];lineB.n=[];lineB.c=[]}\n  // garments -> spatial chunks"),
 ("function hoodName(x,z){", "for(const G of[hRoof,hWalk,hPool,hRoad]){G.p=[];G.c=[];G.u=[];G.i=[]}\nfunction hoodName(x,z){"),
 ("parkCars();ISR.park();INT.init();FAC3.init();initPicks();",
  "parkCars();ISR.park();INT.init();FAC3.init();initPicks();\nfor(const b of[...bFac,bPlain,bPave,bGrass,bMark,bSign,bLot,bFront,bRail,bGlass,bInt,bTile,bWood,bGlow,bRed,bLum,bShopSign,bAtlas,bLeaf]){b.p=[];b.n=[];b.u=[];b.c=[];b.i=[]}\nif(window.__LITE){const drop=function(){this.array=null};for(const o of scene.children){if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh)continue;const G=o.geometry,A=G.attributes;if(!A.position||A.position.count<20000)continue;let ok=true;for(const k in A)if(A[k].usage!==THREE.StaticDrawUsage||A[k].isInterleavedBufferAttribute)ok=false;if(!ok)continue;G.computeBoundingSphere();G.computeBoundingBox();for(const k in A)A[k].onUpload(drop);if(G.index)G.index.onUpload(drop)}}"),
]
for fn in sys.argv[1:]:
    s = open(fn).read()
    for a, b in R:
        c = s.count(a); assert c == 1, (fn, c, a[:60]); s = s.replace(a, b)
    open(fn, 'w').write(s)
print('build27 ok')
