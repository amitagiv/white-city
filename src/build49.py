import sys
# v59: faster start, less memory (same game).
#  - Every device now drops the CPU copy of the big static world meshes once they are on the GPU (lite phones already did).
#    Desktop and full-tier phones held ~350-410 MB of geometry in the JS heap only to recover in place after a lost WebGL
#    context; a lost context now saves and reloads on every device, as lite phones always did.
#  - (in the modules) FAC3.init uses spatial grids (was windows x balconies, ~20 s on a slow CPU); laundry settles lazily per chunk.
R = [
 ("if(window.__LITE){const drop=function(){", "{const drop=function(){"),
 ("if(window.__LITE)location.reload();else{", "location.reload();if(0){"),
 # version label
 ("גרסה 58 · מטוסים ומכוניות אמיתיים בכל מכשיר · ",
  "גרסה 59 · טעינה מהירה יותר ופחות זיכרון · מטוסים ומכוניות אמיתיים בכל מכשיר · "),
 ("textContent='גרסה 58 · עולם פתוח", "textContent='גרסה 59 · עולם פתוח"),
 ("vb.textContent='גרסה 58'", "vb.textContent='גרסה 59'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
