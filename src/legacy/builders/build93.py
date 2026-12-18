# v104 phase 5: Israeli street cars (Blender bodies, src/ilcars.js + www/models/car_il_*.glb from tools/models/ilcars.py)
import sys
IL = open('ilcars.js', encoding='utf8').read()
R = [
 ("window.__CAR4=CAR4;", "window.__CAR4=CAR4;\n" + IL),
 ("window.__RCAR=RCAR;Object.assign(RCAR.MAP,CAR3.MAP);", "window.__RCAR=RCAR;Object.assign(RCAR.MAP,CAR3.MAP);if(window.__ILC)Object.assign(RCAR.MAP,__ILC.MAP);"),
 ("גרסה 103 · שלב 3", "גרסה 104 · שלב 5 מכוניות: שש מכוניות רחוב ישראליות בגודל אמיתי (עירונית, משפחתית, סדאן, קרוסאובר, מסחרית, טנדר) עם צבע מבריק, זכוכית כהה, פנסי לד ולוחית צהובה · גרסה 103 · שלב 3"),
 ("textContent='גרסה 103 · עולם פתוח", "textContent='גרסה 104 · עולם פתוח"),
 ("vb.textContent='גרסה 103'", "vb.textContent='גרסה 104'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
