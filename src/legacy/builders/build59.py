import sys
# v70 (from PR #2, was v59 on its branch): faster start, less memory (same game).
#  - Every device now drops the CPU copy of the big static world meshes once they are on the GPU (lite phones already did).
#    Desktop and full-tier phones held ~350-410 MB of geometry in the JS heap only to recover in place after a lost WebGL
#    context; a lost context now saves and reloads on every device, as lite phones always did.
#  - (in the modules) FAC3.init uses spatial grids (was windows x balconies, ~20 s on a slow CPU); laundry settles lazily per chunk;
#    real-car templates drop their vertex arrays after upload; makeBody ~20% faster.
R = [
 ("if(window.__LITE){const drop=function(){", "{const drop=function(){"),
 ("if(window.__LITE||window.__EYDROP)location.reload();else{", "location.reload();if(0){"),
 # version label
 ("גרסה 69 · מתחילים תמיד במרכז קרסו",
  "גרסה 70 · טעינה מהירה יותר ופחות זיכרון · מתחילים תמיד במרכז קרסו"),
 ("textContent='גרסה 69 · עולם פתוח", "textContent='גרסה 70 · עולם פתוח"),
 ("vb.textContent='גרסה 69'", "vb.textContent='גרסה 70'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
