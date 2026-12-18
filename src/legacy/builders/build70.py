import sys
# v81: real garden boundaries in Even Yehuda (textured plaster and Jerusalem-stone walls with copings and pillars, metal bar railings,
#  wood / aluminium slat fences, stone-pillar gates; alpha-cut panels with matching shadows), plaster grain on every detail box and
#  stone blocks on the kerbs, soft soil fringes where sidewalks/paving/roads meet grass, crosswalks only at main-street junctions
#  (sidewalk at both ends, ≥45 m apart) — all in evenyehuda.js.
R = [
 ("גרסה 80 · מרכז קרסו על הקרקע ובגודל האמיתי עם פאנלים סולאריים על הגג · מעברי חצייה וכבישים שלמים · ",
  "גרסה 81 · גדרות, מעקות וחומות אבן אמיתיות · מעבר רך בין מדרכה לדשא · מעברי חצייה רק בצמתים ראשיים · "),
 ("textContent='גרסה 80 · עולם פתוח", "textContent='גרסה 81 · עולם פתוח"),
 ("vb.textContent='גרסה 80'", "vb.textContent='גרסה 81'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
