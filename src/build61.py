import sys, os
# v72: every roof in Even Yehuda like the real one. Each building's roof was measured from aerial imagery (used only as a reference,
#  tools/evenyehuda/roofs.py -> src/ext/eyroofs.js EYRF): red tile roofs (whole: hip on the min rectangle or, for L/odd footprints,
#  polyRoof = eaves rising to an inset ring), part-tiled roofs (flat roof + a tiled hip over the measured tile area), solar-panel roofs,
#  and the real colour of every flat roof and every tile roof. House styles follow the roof (tiled -> no 'mod', flat -> no 'tus').
RF = open(os.path.join(os.path.dirname(__file__), 'ext', 'eyroofs.js'), encoding='utf8').read()
R = [
 ("\nfunction groundY(x,z){", "\n" + RF + "\nfunction groundY(x,z){"),
 ("גרסה 71 · מפה חדשה:", "גרסה 72 · כל הגגות באבן יהודה כמו במציאות: רעפים, גגות שטוחים ופאנלים סולאריים בצבעים האמיתיים · מפה חדשה:"),
 ("textContent='גרסה 71 · עולם פתוח", "textContent='גרסה 72 · עולם פתוח"),
 ("vb.textContent='גרסה 71'", "vb.textContent='גרסה 72'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
