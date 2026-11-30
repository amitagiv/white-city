import sys
# v39: extras.js (side jobs, highways + trains, airport life, settings, progress transfer, games with friends) and its hooks
EX = open('extras.js').read()
R = [
 ("if(window.__LITE){const drop=function(){", EX + "\nif(window.__LITE){const drop=function(){"),
 ("WCCULL();", "WCCULL();EXTRA.update(dt);"),
 ("function target(){", "function target(){{const ft=window.__wcTarget&&window.__wcTarget();if(ft)return ft}"),
 ("prompt=null;const kb=k=>isTouch()?'פעולה':k;", "prompt=null;const kb=k=>isTouch()?'פעולה':k;{const ep=window.__EXTRA&&window.__EXTRA.prompt();if(ep){prompt=ep;return}}"),
 ("else if(k==='friends'){MP.panel(true)}", "else if(k==='friends'){MP.panel(true)}else if(k==='settings'){window.__EXTRA&&window.__EXTRA.settings(true)}"),
 ("function act(code){if(code==='KeyJ'){MP.panel(true);return}", "function act(code){if(code==='KeyJ'){MP.panel(true);return}if(code==='KeyO'){window.__EXTRA&&window.__EXTRA.settings(true);return}if(code==='KeyU'){window.__EXTRA&&window.__EXTRA.unstuck();return}"),
 ("function sfx(n,x,z){", "function sfx(n,x,z){if(window.__VIBF&&x===undefined)window.__VIBF(n);"),
 ("const s=.0023*(inp.aim?.65:1);", "const s=.0023*(inp.aim?.65:1)*(window.__SENS||1);"),
 ("AU.master.gain.value=AU.on?.6:0;AU.master.connect", "AU.master.gain.value=AU.on?.6*(window.__VOL===undefined?1:window.__VOL):0;AU.master.connect"),
 ("if(AU.master)AU.master.gain.value=AU.on?.6:0;", "if(AU.master)AU.master.gain.value=AU.on?.6*(window.__VOL===undefined?1:window.__VOL):0;"),
 ("window.__LITE=/[?&]lite", "window.__WCQ=(function(){try{return localStorage.getItem('wc-quality')}catch(e){return null}})();window.__LITE=window.__WCQ==='high'?false:(window.__WCQ==='low'||window.__WCQ==='ultra')?true:/[?&]lite"),
 ("window.__ULTRA=/[?&]ultra", "window.__ULTRA=window.__WCQ==='ultra'||/[?&]ultra"),
 ("||!!(window.__LITE&&pb&&", "||!!(!window.__WCQ&&window.__LITE&&pb&&"),
 ("גרסה 38.4 · חיפה ואילת · עוד מטוסים", "גרסה 39.1 · U שחרור דמות · עבודות בחיפה ובאילת · כביש ורכבת · משחקים עם חברים · O הגדרות"),
]
for fn in sys.argv[1:]:
    s = open(fn).read()
    for a, b in R:
        c = s.count(a); assert c == 1, (fn, c, a[:60]); s = s.replace(a, b)
    open(fn, 'w').write(s)
print('build29 ok')
