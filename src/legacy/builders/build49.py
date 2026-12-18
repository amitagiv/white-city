import sys
# v59: ארץ הנחלים — new land south of Tel Aviv where there was open sea: hills, two plateaus with cliffs, three rivers, two waterfalls,
#  a lake, dirt tracks with fords (from the southern suburbs, the forest and an exit off the Eilat highway), splat-textured terrain
#  (grass/dirt/rock/gravel, triplanar rock on cliffs), streamed 3D grass and wildflowers, boulders, river stones, forests, signs, lookouts, jeeps.
GY = open('wild_gy.js', encoding='utf8').read()
WJ = open('wild.js', encoding='utf8').read()
R = [
 ("function groundY(x,z){", GY + "\nfunction groundY(x,z){"),
 ("{const hy=hwyY(x,z);if(hy!==null)return hy}\n  {const ey=eastY(x,z);",
  "{const hy=hwyY(x,z);if(hy!==null)return hy}\n  {const wy=wildY(x,z);if(wy!==null){if(z<905){let m=wy;const ey=eastY(x,z);if(ey!==null&&ey>m)m=ey;const fy=forestY(x,z);if(fy!==null&&fy>m)m=fy;return m}return wy}}\n  {const ey=eastY(x,z);"),
 ("const leafMat=windy(", WJ + "\nconst leafMat=windy("),
 ("WCCULL();EXTRA.update(dt);", "WCCULL();EXTRA.update(dt);WILD.update(dt);"),
 ("ISR.park();INT.init();", "ISR.park();WILD.park();INT.init();"),
 ("const water=h.y<-.35", "const water=h.y<-.35||WILD.wet(h.x,h.z,h.y)"),
 ("rail(1142,690,3780);", "rail(1142,690,1990);rail(1142,2014,3780);"),
 ("function zone(x,z){", "function zone(x,z){{const wn=window.__WILD&&__WILD.name(x,z);if(wn)return wn}"),
 ("[-1120,912],[-1550,-1290]);", "[-1120,912],[-1550,-1290],[476,782],[1120,2002],[505,1800],[736,2700],[-246,2590],[600,2146]);"),
 # version label
 ("גרסה 58 · מטוסים ומכוניות אמיתיים בכל מכשיר · ",
  "גרסה 59 · ארץ הנחלים: יבשה חדשה עם נהרות, מפלים, אגם ודרכי עפר · "),
 ("textContent='גרסה 58 · עולם פתוח", "textContent='גרסה 59 · עולם פתוח"),
 ("vb.textContent='גרסה 58'", "vb.textContent='גרסה 59'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
