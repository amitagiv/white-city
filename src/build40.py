import sys
# v50: start menu (cinematic coast flight, character / settings / controls buttons), real waves (Gerstner patch), diving, sea floor, reefs, fish, sharks
MENU = open('menu.js', encoding='utf8').read()
OCEAN = open('ocean.js', encoding='utf8').read()
R = [
 ("window.__EXTRA=EXTRA;", "window.__EXTRA=EXTRA;\n" + MENU + "\n" + OCEAN),
 ("swim){h.y=lerp(h.y,-.8+.05*Math.sin(game.time*1.3+h.x*.13),Math.min(1,dt*3))",
  "swim){h.dv=OCEAN.dive(h,dt);h.y=lerp(h.y,-.8-(h.dv||0)+(h.dv>.5?0:.05*Math.sin(game.time*1.3+h.x*.13)+OCEAN.h(h.x,h.z)),Math.min(1,dt*3))"),
 ("function place(V){V.m.G.position.copy(V.p);if(V.type==='boat'){V.q.setFromEuler(_e.set(-V.pitch,V.hd,V.roll,'YXZ'))}",
  "function place(V){V.m.G.position.copy(V.p);if(V.type==='boat'){let wp=0,wr=0;try{const w=OCEAN.hs(V.p.x,V.p.z),s=Math.sin(V.hd),c=Math.cos(V.hd);V.m.G.position.y+=w[0];wp=Math.atan(w[1]*s+w[2]*c);wr=Math.atan(w[1]*c-w[2]*s)}catch(e){}V.q.setFromEuler(_e.set(-V.pitch-wp,V.hd,V.roll+wr,'YXZ'))}"),
 ("גרסה 48.1 · תא נהג אמיתי בכל רכב · ", "גרסה 50 · גלים אמיתיים · צלילה, שוניות, דגים וכרישים · תפריט פתיחה · תאי טייס אמיתיים · "),
 ("vb.textContent='גרסה 49'", "vb.textContent='גרסה 50'"),
 ("wet=C('#a58f68')", "wet=C('#d8c7a0')"),
 ("const fx=game.mode==='menu'?0:focus.x,fz=game.mode==='menu'?0:focus.z", "const fx=game.mode==='menu'?MENU.t.x:focus.x,fz=game.mode==='menu'?MENU.t.z:focus.z"),
 ("set('coast_sand_01',gSand,2.6,new THREE.Color(1.28,1.2,1.06))", "set('coast_sand_01',gSand,2.6,new THREE.Color(1.8,1.68,1.45))"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        c = s.count(a); assert c == 1, (fn, c, a[:60]); s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
print('build40 ok')
