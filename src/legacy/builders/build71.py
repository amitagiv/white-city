import sys
# v82: trees with fuller crowns and their own greens per species (nature.js), small-leaved bushes and hedges (nature.js BUSHT, more cards
#  per bush), real-looking lawns in Even Yehuda: dense fine-bladed 3D grass, blade texture on the ground, worn soil patches with pebbles,
#  grass tufts creeping over every sidewalk/road edge, gravel in the edge fringe (evenyehuda.js).
R = [
 ("inst(foliage(16,.75,.1,.62,.7),NAT.bushMat", "inst(foliage(window.__MT0==='1'?16:24,.8,.1,.56,.72),NAT.bushMat"),
 ("גרסה 81 · גדרות, מעקות וחומות אבן אמיתיות · מעבר רך בין מדרכה לדשא · מעברי חצייה רק בצמתים ראשיים · ",
  "גרסה 82 · עצים ושיחים אמיתיים יותר · דשא אמיתי וצפוף עם כתמי אדמה · דשא שגולש על שפת המדרכה · "),
 ("textContent='גרסה 81 · עולם פתוח", "textContent='גרסה 82 · עולם פתוח"),
 ("vb.textContent='גרסה 81'", "vb.textContent='גרסה 82'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
