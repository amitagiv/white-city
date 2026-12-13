import sys
# v58: real planes and cars everywhere, no false "crash" downgrades.
#  - A page that is closed, hidden or reloaded on purpose (update reload, closing the app, switching apps) is no longer
#    counted as a crash: wc-boot is cleared on pagehide / hidden. Only a load that really dies keeps it.
#  - The quality ladder key moves to wc-mtier2, so every phone/iPad that was wrongly dropped to lite/ultra starts on full again.
#  - Lite tier (phones that really crashed on full) still swaps in the real aircraft within 600 m (was 240) and loads them
#    within 900 m (was 420); 72 % of its traffic/parked cars are the real models, as on PC (was 50 %).
R = [
 ("localStorage.getItem('wc-mtier')", "localStorage.getItem('wc-mtier2')"),
 ("localStorage.setItem('wc-mtier',t+'|'+ts)", "localStorage.setItem('wc-mtier2',t+'|'+ts)"),
 ("window.__TEXMAX=(", "(function(){var c=function(){try{localStorage.removeItem('wc-boot')}catch(e){}};addEventListener('pagehide',c);document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')c()})})();window.__TEXMAX=("),
 ("nearD=ULTRA?0:LITE?240:950,farD=nearD*1.12,loadD=LITE?420:1600", "nearD=ULTRA?0:LITE?600:950,farD=nearD*1.12,loadD=LITE?900:1600"),
 ("const SH=window.__LITE?.5:.72;", "const SH=.72;"),
 # version label
 ("גרסה 57 · בטלפון ובאייפד: אותה גרפיקה כמו במחשב · ",
  "גרסה 58 · מטוסים ומכוניות אמיתיים בכל מכשיר · בטלפון ובאייפד: אותה גרפיקה כמו במחשב · "),
 ("textContent='גרסה 57 · עולם פתוח", "textContent='גרסה 58 · עולם פתוח"),
 ("vb.textContent='גרסה 57'", "vb.textContent='גרסה 58'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
