import sys, json, os
# v55: שכונת העוקבים — every Instagram follower adds a building (followers.json next to the page), bridge from the showcase deck
FJ = open('followers.js', encoding='utf8').read()
try:
    FOL0 = int(json.load(open(os.path.join('..', 'www', 'followers.json'), encoding='utf8')).get('count', 0))
except Exception:
    FOL0 = 0
FOLC = ("const FOLP={x0:-966,x1:-510,z0:236,z1:526,y:3,bx:-900,bw:12};const FOL0=%d;" % FOL0 +
        "function folY(x,z){if(x<FOLP.x0-1||x>FOLP.x1+1||z<SHOW.z1-2||z>FOLP.z1+1)return null;if(x>=FOLP.x0&&x<=FOLP.x1&&z>=FOLP.z0&&z<=FOLP.z1)return FOLP.y;"
        "if(Math.abs(x-FOLP.bx)<=FOLP.bw/2+.3&&z>=SHOW.z1-1&&z<FOLP.z0)return FOLP.y;return null}")
R = [
 ("const SHOW={x0:-1000,x1:-400,z0:-120,z1:120,y:3,rl:60,ry:.15};", "const SHOW={x0:-1000,x1:-400,z0:-120,z1:120,y:3,rl:60,ry:.15};" + FOLC),
 ("function milY(x,z){{const r=rwyY(x,z);if(r!==null)return r}", "function milY(x,z){{const r=rwyY(x,z);if(r!==null)return r}{const f=folY(x,z);if(f!==null)return f}"),
 ("return 'פלטפורמת התצוגה';", "return 'פלטפורמת התצוגה';if(folY(x,z)!==null)return z<FOLP.z0?'הגשר לשכונת העוקבים':'שכונת העוקבים';"),
 ("parkCars();try{SHOWCARS()}", FJ.replace('\n', '\n') + "\nparkCars();try{FOLW.init()}catch(e){console.warn('FOLW',e)}try{SHOWCARS()}"),
 ("EXTRA.update(dt);", "EXTRA.update(dt);try{window.__FOLW&&__FOLW.update(dt)}catch(e){if(!window.__folErr){window.__folErr=1;console.warn('FOLW',e)}}"),
 ("גרסה 54 · כל דירה שונה · משפחות בבתים · מעלית וקומות · חלונות עם חדרים · מזגנים על הבניינים · ",
  "גרסה 55 · שכונת העוקבים: כל עוקב באינסטגרם = בניין חדש · "),
 ("textContent='גרסה 54 · עולם פתוח", "textContent='גרסה 55 · עולם פתוח"),
 ("vb.textContent='גרסה 54'", "vb.textContent='גרסה 55'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        c = s.count(a); assert c == 1, (fn, c, a[:70]); s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
print('build45 ok')
