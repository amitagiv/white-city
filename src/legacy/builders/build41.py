import sys
# v51: 52 more real cars (VDrift + Speed Dreams models, own car types sized from each model), car fixes, water never over land
DATA = open('ext/cars3data.js', encoding='utf8').read()
CAR3 = open('cars3.js', encoding='utf8').read()
R = [
 ("window.__CT=CT;", "window.__CT=CT;\n" + DATA + "\n" + CAR3),
 ("window.__RCAR=RCAR;", "window.__RCAR=RCAR;Object.assign(RCAR.MAP,CAR3.MAP);"),
 ("גרסה 50 · גלים אמיתיים · צלילה, שוניות, דגים וכרישים · תפריט פתיחה · תאי טייס אמיתיים · ", "גרסה 51 · 52 מכוניות אמיתיות חדשות · תיקוני רכבים · גלים לא עולים על היבשה · "),
 ("vb.textContent='גרסה 50'", "vb.textContent='גרסה 51'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        c = s.count(a); assert c == 1, (fn, c, a[:60]); s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
print('build41 ok')
