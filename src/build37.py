import sys
# v46: respawn any time (K / 🔄), character designer (L / 👤), "מקסימום" graphics preset (supersampling, falls back after a crash),
#      Quaternius CC0 walk / formal walk / jog / sprint / idle / swim / tread clips (tools/mocap/ual.py rewrote src/ext/mocap.js + moves.js)
V46 = open('v46.js', encoding='utf8').read()
R = [
 ("window.__WCQ=(function(){try{return localStorage.getItem('wc-quality')}catch(e){return null}})();",
  "window.__WCQ=(function(){try{var q=localStorage.getItem('wc-quality'),pb=localStorage.getItem('wc-boot');if(q==='max'&&pb&&Date.now()-(+pb)<15*60*1000){localStorage.removeItem('wc-quality');q=null}return q}catch(e){return null}})();"),
 ("window.__LITE=window.__WCQ==='high'?false:", "window.__LITE=(window.__WCQ==='high'||window.__WCQ==='max')?false:"),
 ("let pr=Math.min(window.devicePixelRatio||1,window.__LITE?1:1.6);", "let pr=window.__WCQ==='max'?Math.min((window.devicePixelRatio||1)*1.5,2.6):Math.min(window.devicePixelRatio||1,window.__LITE?1:1.6);"),
 ("else if(pr>(isTouch()?.6:.75)){pr=Math.max(isTouch()?.6:.75,pr*.8)", "else if(pr>(window.__WCQ==='max'?1.2:isTouch()?.6:.75)){pr=Math.max(window.__WCQ==='max'?1.2:isTouch()?.6:.75,pr*.8)"),
 ("tick.cap||9,Math.min(window.devicePixelRatio||1,2))", "tick.cap||9,Math.min(window.devicePixelRatio||1,window.__WCQ==='max'?2.6:2))"),
 ("<option value=\"high\">גבוהה</option>", "<option value=\"max\">מקסימום — סופר-דגימה (מחשב/טלפון חזק)</option><option value=\"high\">גבוהה</option>"),
 ("window.__EXTRA=EXTRA;", "window.__EXTRA=EXTRA;\n" + V46),
 ("function act(code){if(code==='KeyJ'){MP.panel(true);return}", "function act(code){if(code==='KeyK'){V46.respawnNow();return}if(code==='KeyL'){V46.panel(true);return}if(code==='KeyJ'){MP.panel(true);return}"),
 ("WCCULL();EXTRA.update(dt);EXTRA2.update(dt);", "WCCULL();EXTRA.update(dt);EXTRA2.update(dt);V46.update(dt);"),
 ("      if(j>=10){clipQ(MC.walk,h.sph*2.2,j,_vq3);_vq2.identity().slerp(_vq3,j%3===1?.25:.45)} // straight legs, flutter kick\n", ""),
 ("גרסה 45 · מטוסים אמיתיים · מבער אחורי · תצוגת כלי רכב · ", "גרסה 46 · K התחדשות · L עיצוב דמות · אנימציות חדשות · "),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        c = s.count(a); assert c == 1, (fn, c, a[:60]); s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
print('build37 ok')
