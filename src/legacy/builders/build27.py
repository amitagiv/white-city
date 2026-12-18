import sys
# v38.1: phones. The world used ~1.2 GB of JS heap (geometry builder arrays kept alive after meshing) plus a 3M-vertex laundry-line mesh,
# which makes phone browsers kill and reload the page forever. Free the builders after meshing everywhere, and on phones (window.__LITE)
# build a fifth of the laundry lines.
LITE = ("<head><script>window.__LITE=/[?&]lite\\b/.test(location.search)||/Android|iPhone|iPad|iPod|Mobile|Silk/i.test(navigator.userAgent)"
        "||(navigator.maxTouchPoints>1&&/Mac/.test(navigator.platform||''))||(navigator.deviceMemory&&navigator.deviceMemory<=4);"
        "try{var bk='wc-boot',pb=localStorage.getItem(bk);window.__ULTRA=/[?&]ultra\\b/.test(location.search)||!!(window.__LITE&&pb&&Date.now()-(+pb)<15*60*1000);if(window.__ULTRA)window.__LITE=true;localStorage.setItem(bk,String(Date.now()))}catch(e){}"
        "window.__wcErr=function(m){if(window.__wcStarted)return;var L=document.getElementById('wcload');if(!L)return;L.style.display='flex';var d=document.createElement('div');"
        "d.style.cssText='margin-top:14px;font:12px/1.4 monospace;color:#ffb25c;direction:ltr;max-width:92vw;word-break:break-word';d.textContent=String(m).slice(0,400);L.appendChild(d);"
        "if(!document.getElementById('wcrl')){var t=document.createElement('div');t.style.cssText='margin-top:14px;font-size:14px';t.textContent='משהו השתבש. צלמו מסך ושלחו ל-Claude, ואז נסו לטעון מחדש.';L.appendChild(t);"
        "var r=document.createElement('button');r.id='wcrl';r.textContent='טעינה מחדש';r.style.cssText='margin-top:10px;padding:10px 22px;border:0;border-radius:10px;background:#2a6fdb;color:#fff;font:600 16px system-ui';r.onclick=function(){location.reload()};L.appendChild(r)}};"
        "window.addEventListener('error',function(e){window.__wcErr('Error: '+(e.message||e)+(e.lineno?' @'+e.lineno+':'+e.colno:''))});"
        "window.addEventListener('unhandledrejection',function(e){var r=e.reason;window.__wcErr('Promise: '+(r&&r.message||r))});"
        "setTimeout(function(){if(!window.__wcStarted&&!document.getElementById('wcrl'))window.__wcErr('stuck: no frame after 120s ('+(navigator.userAgent||'').slice(0,120)+')')},120000);</script>")
R = [
 ("<head>", LITE),
 ("renderer.shadowMap.enabled=true", "renderer.shadowMap.enabled=!window.__ULTRA"),
 ("g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setIndex(this.i);return g}\n}", "g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setIndex(this.i);if(window.__LITE&&this.p.length>30000){this.p=[];this.n=[];this.u=[];this.c=[];this.i=[]}return g}\n}"),
 ("let pr=Math.min(window.devicePixelRatio||1,1.6);", "let pr=Math.min(window.devicePixelRatio||1,window.__LITE?1:1.6);"),
 ("const canvas=$('view');", "const canvas=$('view');\nfunction wcShrinkImg(im,M){const s=M/Math.max(im.width,im.height),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*s));c.height=Math.max(1,Math.round(im.height*s));c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c}\nif(window.__LITE){const L0=THREE.TextureLoader.prototype.load;THREE.TextureLoader.prototype.load=function(url,onLoad,onP,onE){return L0.call(this,url,t=>{const im=t.image;if(im&&im.width&&Math.max(im.width,im.height)>512){t.image=wcShrinkImg(im,512);t.needsUpdate=true}if(onLoad)onLoad(t)},onP,onE)}}"),
 ("NAT.laundry();", "if(!window.__LITE)NAT.laundry();"),
 ("im.castShadow=!!cast;im.receiveShadow=true;im.frustumCulled=false;scene.add(im);return im}", "im.castShadow=!!cast;im.receiveShadow=true;im.frustumCulled=false;im.userData.wcInst=1;scene.add(im);return im}"),
 ("const li=d<40?0:d<115?1:2,G=treeIM[t.v]", "if(window.__LITE&&d>300)continue;const li=window.__LITE?(d<22?0:d<70?1:2):(d<40?0:d<115?1:2),G=treeIM[t.v]"),
 ("INT.update(dt);FAC3.update(dt);NAV.update(dt);", "INT.update(dt);FAC3.update(dt);NAV.update(dt);WCCULL();"),
 ("if(!gl.getExtension('EXT_color_buffer_float')&&!gl.getExtension('EXT_color_buffer_half_float'))return;", "if(window.__LITE)return;if(!gl.getExtension('EXT_color_buffer_float')&&!gl.getExtension('EXT_color_buffer_half_float'))return;"),
 ("CENV.rt=new THREE.WebGLCubeRenderTarget(256,{format:THREE.RGBAFormat,type:THREE.HalfFloatType,", "CENV.rt=new THREE.WebGLCubeRenderTarget(window.__LITE?128:256,{format:THREE.RGBAFormat,type:window.__LITE?THREE.UnsignedByteType:THREE.HalfFloatType,"),
 ('margin-left:-22px">II</div>', 'margin-left:-22px">II</div>\n      <div class="tb" data-k="friends" style="left:50%;top:max(12px,env(safe-area-inset-top));width:44px;height:44px;margin-left:30px;font-size:20px">🌐</div>'),
 ("else if(k==='enter')act('KeyF');", "else if(k==='enter')act('KeyF');else if(k==='friends'){MP.panel(true)}"),
 ("<body>", '<body><div id="wcload" style="position:fixed;inset:0;z-index:999999;background:#0d1622;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;font:600 18px system-ui,sans-serif;direction:rtl;text-align:center;padding:20px">'
   '<div style="font-size:30px;margin-bottom:10px">עיר לבנה</div><div>בונים את העיר…</div><div style="opacity:.65;font-size:14px;margin-top:8px">בטלפון זה יכול לקחת עד דקה. לא לסגור את הדף.</div></div>'),
 ("requestAnimationFrame(t=>{last=t;tick(t+1)});", "requestAnimationFrame(t=>{last=t;tick(t+1);window.__wcStarted=true;const L_=document.getElementById('wcload');if(L_)L_.style.display='none';setTimeout(()=>{try{localStorage.removeItem('wc-boot')}catch(e){}},25000)});"
  "canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();console.warn('LOG webgl context lost');try{save()}catch(x){}const L_=document.getElementById('wcload');if(L_){L_.style.display='flex';L_.children[1].textContent='המסך הגרפי אופס, טוענים מחדש…'}});"
  "canvas.addEventListener('webglcontextrestored',()=>{console.warn('LOG webgl context restored');if(window.__LITE)location.reload();else{const L_=document.getElementById('wcload');if(L_)L_.style.display='none'}});"),
 ("for(const b of laundryBal){const[x,y,z,nx,nz,len,dep,cols,sty]=b,", "for(const b of laundryBal){if(window.__LITE&&rr()>.2)continue;const[x,y,z,nx,nz,len,dep,cols,sty]=b,"),
 ("for(const r of roofs){if(rr()>.55)continue;", "for(const r of roofs){if(rr()>.55)continue;if(window.__LITE&&rr()>.2)continue;"),
 ("m.castShadow=true;m.receiveShadow=true;scene.add(m)}\n  // garments -> spatial chunks", "m.castShadow=true;m.receiveShadow=true;scene.add(m);lineB.p=[];lineB.n=[];lineB.c=[]}\n  // garments -> spatial chunks"),
 ("function hoodName(x,z){", "for(const G of[hRoof,hWalk,hPool,hRoad]){G.p=[];G.c=[];G.u=[];G.i=[]}\nfunction hoodName(x,z){"),
 ("parkCars();ISR.park();INT.init();FAC3.init();initPicks();",
  "parkCars();ISR.park();INT.init();FAC3.init();initPicks();\nfor(const b of[...bFac,bPlain,bPave,bGrass,bMark,bSign,bLot,bFront,bRail,bGlass,bInt,bTile,bWood,bGlow,bRed,bLum,bShopSign,bAtlas,bLeaf]){b.p=[];b.n=[];b.u=[];b.c=[];b.i=[]}\n"+open("chunks.js").read()+"\nif(window.__LITE){const drop=function(){this.__dv=this.version;this.array=null};for(const o of [...scene.children,...__CHUNKS]){if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh)continue;const G=o.geometry,A=G.attributes;if(!A.position||A.position.count<(o.parent===scene?20000:2000))continue;let ok=true;for(const k in A)if(A[k].usage!==THREE.StaticDrawUsage||A[k].isInterleavedBufferAttribute)ok=false;if(!ok)continue;G.computeBoundingSphere();G.computeBoundingBox();for(const k in A)A[k].onUpload(drop);if(G.index)G.index.onUpload(drop)}}"),
]
for fn in sys.argv[1:]:
    s = open(fn).read()
    for a, b in R:
        c = s.count(a); assert c == 1, (fn, c, a[:60]); s = s.replace(a, b)
    open(fn, 'w').write(s)
print('build27 ok')
