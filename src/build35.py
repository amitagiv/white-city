import sys
# v44: better flying — expo on the touch stick, bigger stick with a yoke / fighter-stick drawing, moving yoke or stick in the 3D cockpit,
# fighter jets get fly-by-wire roll (rate command, holds bank, full rolls) and a turn coordinator that works inverted
R = [
 ("x=clamp((e.clientX-r.left-65)/52,-1,1),y=clamp((e.clientY-r.top-65)/52,-1,1)", "x=clamp((e.clientX-r.left-r.width/2)/(r.width*.4),-1,1),y=clamp((e.clientY-r.top-r.height/2)/(r.height*.4),-1,1)"),
 ("x*38+'px,'+y*38+'px)'", "x*r.width*.29+'px,'+y*r.height*.29+'px)'"),
 ("wz=cl((c.a*cf.mb-bf)*7,-cf.rr,cf.rr)*Math.max(eff,.6)", "wz=(V.kind==='jet'?(Math.abs(c.a)>.04?c.a*cf.rr:(Math.abs(bf)<.14?-bf*2.5:0)):cl((c.a*cf.mb-bf)*7,-cf.rr,cf.rr))*Math.max(eff,.6)"),
 ("const om=-cl(bf/cf.mb,-1.2,1.2)*cf.tr", "const om=-(V.kind==='jet'?cl(Math.sin(bf)/Math.sin(cf.mb),-1.2,1.2)*(up.y>0?1:.3):cl(bf/cf.mb,-1.2,1.2))*cf.tr"),
 ("גרסה 43.1 · הדודה תיקווה · ", "גרסה 44 · שליטה בטיסה: הגה ומקל · "),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        c = s.count(a); assert c == 1, (fn, c, a[:60]); s = s.replace(a, b)
    # expo curve on the touch stick (fine control near the centre, full authority at the edge) for planes and helicopters
    a = "(st?-st.y*(window.__wcInv?__wcInv():1):e)"; assert s.count(a) == 2; s = s.replace(a, "(st?-st.y*(.4+.6*st.y*st.y)*(window.__wcInv?__wcInv():1):e)")
    a = "(st?st.x:a)"; assert s.count(a) == 2, s.count(a); s = s.replace(a, "(st?st.x*(.4+.6*st.x*st.x):a)")
    open(fn, 'w', encoding='utf8').write(s)
print('build35 ok')
