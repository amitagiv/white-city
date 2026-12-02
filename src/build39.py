import sys
# v48: real cars (VDrift models: Dacia Logan, Dacia Supernova, Trabant, Mini, Nissan 350Z, Ferrari 360, Dodge Challenger) with full interiors
RC = open('realcars.js', encoding='utf8').read()
R = [
 ("window.__EXTRA=EXTRA;", "window.__EXTRA=EXTRA;\n" + RC),
 ("V46.update(dt);", "V46.update(dt);try{RCAR.update(dt)}catch(e){if(!window.__rcErr){window.__rcErr=1;console.warn('RCAR',e)}}"),
 ("גרסה 47.1 · הליכה טבעית · ", "גרסה 48 · מכוניות אמיתיות עם פנים · הליכה טבעית · "),
 ("vb.textContent='גרסה 47.1'", "vb.textContent='גרסה 48'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        c = s.count(a); assert c == 1, (fn, c, a[:60]); s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
print('build39 ok')
