import sys
# v80: מרכז קרסו no longer floats (levelled site in ey_gy.js, KP pad), 12 % bigger footprint (real size from the aerial), taller floors,
#  rounded slab/gallery/roof outline, rooftop solar arrays (eyland.js); the plaza paving no longer covers the roads (2 m cells off the
#  road/sidewalk mask, above the asphalt); zebra stripes follow the slope (evenyehuda.js) — no more half-buried crossings.
R = [
 ("גרסה 79 · תיקון קריסה באייפד: כל הטקסטורות באייפד ובאייפון קטנות יותר · ",
  "גרסה 80 · מרכז קרסו על הקרקע ובגודל האמיתי עם פאנלים סולאריים על הגג · מעברי חצייה וכבישים שלמים · תיקון קריסה באייפד · "),
 ("textContent='גרסה 79 · עולם פתוח", "textContent='גרסה 80 · עולם פתוח"),
 ("vb.textContent='גרסה 79'", "vb.textContent='גרסה 80'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
