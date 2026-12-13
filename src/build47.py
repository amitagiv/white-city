import sys
# v57: phones and iPads look like the PC version.
#  Touch devices now start on the full desktop renderer (post-processing, bloom, colour grade, HD skins, full-size textures,
#  3D window frames, real aircraft/car models at PC distances). A fallback ladder keeps weak devices alive:
#  tier 0 = full (PC) -> tier 1 = lite (old phone path) -> tier 2 = ultra. A load that didn't survive (wc-boot still set)
#  moves one tier down; after 3 days the device tries full again. Settings ▸ quality (wc-quality) and ?full/?lite/?ultra override.
#  If the frame-rate governor has to switch post-processing off on a touch device, the PC colour grade carries on as a
#  tone-mapping shader (the phone look from v43) so the picture keeps the same colours.
R = [
 ("window.__LITE=(window.__WCQ==='high'||window.__WCQ==='max')?false:(window.__WCQ==='low'||window.__WCQ==='ultra')?true:/[?&]lite\\b/.test(location.search)||/Android|iPhone|iPad|iPod|Mobile|Silk/i.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&/Mac/.test(navigator.platform||''))||(navigator.deviceMemory&&navigator.deviceMemory<=4);",
  "window.__MOB=/Android|iPhone|iPad|iPod|Mobile|Silk/i.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&/Mac/.test(navigator.platform||''));"
  "window.__MTIER=(function(){if(!window.__MOB||window.__WCQ||/[?&](lite|ultra|full)\\b/.test(location.search))return -1;try{var v=(localStorage.getItem('wc-mtier')||'0|0').split('|'),t=+v[0]||0,ts=+v[1]||0,pb=localStorage.getItem('wc-boot');"
  "if(pb&&Date.now()-(+pb)<15*60*1000){t=Math.min(2,t+1);ts=Date.now()}else if(t>0&&Date.now()-ts>3*864e5){t=0;ts=0}localStorage.setItem('wc-mtier',t+'|'+ts);return t}catch(e){return 1}})();"
  "window.__LITE=(window.__WCQ==='high'||window.__WCQ==='max')?false:(window.__WCQ==='low'||window.__WCQ==='ultra')?true:/[?&]full\\b/.test(location.search)?false:/[?&]lite\\b/.test(location.search)||(window.__MTIER>=0?window.__MTIER>=1:(window.__MOB||(navigator.deviceMemory&&navigator.deviceMemory<=4)));"),
 ("||!!(!window.__WCQ&&window.__LITE&&pb&&Date.now()-(+pb)<15*60*1000);",
  "||(window.__MTIER>=0?window.__MTIER===2:!!(!window.__WCQ&&window.__LITE&&pb&&Date.now()-(+pb)<15*60*1000));"),
 # PC colour grade as a tone-mapping fallback whenever post-processing is off on a touch device
 ("if(window.__LITE){try{THREE.ShaderChunk.tonemapping_pars_fragment=",
  "if(window.__LITE||window.__MOB){try{THREE.ShaderChunk.tonemapping_pars_fragment="),
 ("  renderer.toneMapping=THREE.CustomToneMapping;renderer.toneMappingExposure=1.05;\n  const vg=document.createElement('div');",
  "  window.__wcNoPost=function(){if(window.__wcNP)return;window.__wcNP=1;renderer.toneMapping=THREE.CustomToneMapping;renderer.toneMappingExposure=1.05;\n  const vg=document.createElement('div');"),
 ("canvas.insertAdjacentElement('afterend',vg)}catch(e){}}",
  "canvas.insertAdjacentElement('afterend',vg)};if(window.__LITE)window.__wcNoPost()}catch(e){}}"),
 ("else if(POST&&POST.on&&isTouch()){POST.on=false}",
  "else if(POST&&POST.on&&isTouch()){POST.on=false;if(window.__wcNoPost)window.__wcNoPost()}"),
 # version label
 ("גרסה 56 · באפליקציה: הדמות ב־HD, טקסטורות חדות ועדכון מיידי · ",
  "גרסה 57 · בטלפון ובאייפד: אותה גרפיקה כמו במחשב · "),
 ("textContent='גרסה 56 · עולם פתוח", "textContent='גרסה 57 · עולם פתוח"),
 ("vb.textContent='גרסה 56'", "vb.textContent='גרסה 57'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
