# v102 phase 2 (textures): Poly Haven CC0 PBR sets (colour, normal, roughness; displacement for the tiles) for the Even Yehuda plaster
# and Jerusalem-stone walls, clay roof tiles and garden walls (src/pbrey.js, files in www/tex/ey made by tools/tex/ph_prep.py).
# Roof uv now spans 2.5 m per repeat (the scanned tile sheet's real size) instead of the 1.1 m canvas.
import os, sys
D = os.path.dirname(os.path.abspath(__file__))
PB = open(os.path.join(D, 'pbrey.js'), encoding='utf8').read()
R = [
 ("    window.__RELIEF={HW,HP,HT,RU}}", "    window.__RELIEF={HW,HP,HT,RU}}\n" + PB),
 ("cap(G,I,y+rh,col,1.1)", "cap(G,I,y+rh,col,2.5)"),
 ("גרסה 101 · שלב 1", "גרסה 102 · שלב 2 טקסטורות: טיח, אבן ירושלמית ורעפי חרס מסריקות צילום אמיתיות (Poly Haven, CC0) עם מפות נורמל וחספוס · גרסה 101 · שלב 1"),
 ("textContent='גרסה 101 · עולם פתוח", "textContent='גרסה 102 · עולם פתוח"),
 ("vb.textContent='גרסה 101'", "vb.textContent='גרסה 102'"),
]
UV = ("(q[0]*ex+q[2]*ez)/el/1.1,(q[1]-y)/1.1*1.6", "(q[0]*ex+q[2]*ez)/el/2.5,(q[1]-y)*.8")
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    assert s.count(UV[0]) == 2, (fn, 'roof uv', s.count(UV[0]))
    s = s.replace(UV[0], UV[1])
    open(fn, 'w', encoding='utf8').write(s)
