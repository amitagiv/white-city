import sys, os
# v86: כפר הנוער הדסים — the school campus from Amit's walk video (gate -> lawn path -> planters -> flagstones -> herringbone plaza ->
#  grey yard -> light-blue prefabs -> the village sign -> the narrow path by the fence -> steps -> the class, with a classroom inside).
D = os.path.dirname(__file__)
rd = lambda n: open(os.path.join(D, n), encoding='utf8').read()
PRE, HAD, CLS = rd('hadpre.js'), rd('hadassim.js'), rd('classroom.js')
R = [
 ("  surface(RA,.07,'asph',WHITE,7);", PRE + "  surface(RA,.07,'asph',WHITE,7);"),
 ("const RF=typeof EYRF!=='undefined'?EYRF[b.i]:0;let fk=facOf(b);",
  "const RF=typeof EYRF!=='undefined'?EYRF[b.i]:0;let fk=facOf(b);const HO=HADO[b.i];if(HO&&HO.skip){b.gnd=gnd;b.base=flo;b.top=flo;b.fk='cust';b.cust=1;continue}if(HO){b.k=HO.k;b.h=HO.h;b.f=HO.f;fk=HO.fk;b.hado=HO;b.sch=null}"),
 ("top=base+b.h,wc=C(pk(WALLC[fk]||WALLC.res));", "top=base+b.h,wc=b.hado?C(b.hado.c):C(pk(WALLC[fk]||WALLC.res));"),
 ("  const IMS=[];const im=(g,m,list,fn,cast)=>", HAD + "  const IMS=[];const im=(g,m,list,fn,cast)=>"),
 ("r.w>=10?Math.min(1.9,r.w/4):1.3);for(const L of l){if(L.length<8)continue;", "r.w>=10?Math.min(1.9,r.w/4):1.3);for(const L of l){if(L.length<8||L.every(p=>HADIN(p.x,p.z)))continue;"),
 ("  function name(x,z){if(!inBox(x,z))return null;", "  function name(x,z){if(!inBox(x,z))return null;if(HADIN(x,z))return 'כפר הנוער הדסים · בית הספר';"),
 ("function MALL(K,R,D,V){", CLS + "function MALL(K,R,D,V){"),
 ("if(D.k==='mall')MALL(K,R,D,V);", "if(D.k==='class')CLASSR(K,R,D,V);else if(D.k==='mall')MALL(K,R,D,V);"),
 ("גרסה 85.1 · כפתור", "גרסה 86 · כפר הנוער הדסים כמו בסרטון: מהשער עד הכיתה (שבילי לבנים, רחבות, ספסלים, הכיתה מבפנים) · כפתור"),
 ("textContent='גרסה 85.1 · עולם פתוח", "textContent='גרסה 86 · עולם פתוח"),
 ("vb.textContent='גרסה 85.1'", "vb.textContent='גרסה 86'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
