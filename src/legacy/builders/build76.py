import sys, os
# v87: real houses — the Even Yehuda houses are built in place when you walk up: the front door swings open, you walk in,
#  rooms/stairs/upper floors/furniture/family inside the real footprint, the windows look out at the street (inplace.js, INP).
D = os.path.dirname(__file__)
rd = lambda n: open(os.path.join(D, n), encoding='utf8').read()
INPJ = rd('inplace.js')
R = [
 ("ent:true,name:b.n||undefined,ey:1})}}}", "ent:true,name:b.n||undefined,ey:1,bi:b.i,inp:b.k==='house'&&b.A>35&&b.A<650&&b.h<11.5&&!b.cust?1:0})}}}"),
 ("    collide(b,top+para+(b.roof===1||b.roof===4?3:0),gnd)}", "    {const n0=OBB.length;collide(b,top+para+(b.roof===1||b.roof===4?3:0),gnd);for(let q=n0;q<OBB.length;q++)OBB[q].bi=b.i}}"),
 ("if(c.o)for(const q of c.o){if(y>=q.h||y+1.5<q.y0)continue;", "if(c.o)for(const q of c.o){if(q.off||y>=q.h||y+1.5<q.y0)continue;"),
 ("for(const q of c.o){if(seen.has(q))continue;seen.add(q);", "for(const q of c.o){if(seen.has(q)||q.off)continue;seen.add(q);"),
 ("  if(INTON&&x>2900)return INTB.y;", "  if(INTON&&x>2900)return INTB.y;\n  {const ig=window.__INPGY;if(ig){const r=ig(x,z);if(r!==null)return r}}"),
 ("let gy=Math.max(fl_,groundY(h.x,h.z),pl_?topAt(h.x,h.z,h.y):-99);", "let gy=Math.max(fl_,groundY(h.x,h.z),pl_?topAt(h.x,h.z,h.y):-99,window.__INPF?__INPF(h.x,h.z,h.y):-99);"),
 ("if(AO&&AO.on&&!INTON)", "if(AO&&AO.on&&!INTON&&!window.__INPIN)"),
 ("function prompt(){if(player.car||player.veh)return null;const h=player.hum;", "function prompt(){if(player.car||player.veh)return null;const h=player.hum;if(!cur){const q=INP.prompt();if(q)return q}"),
 ("for(const D of LIVE){const d=Math.abs(h.x-D.tx)", "for(const D of LIVE){if(D.inp)continue;const d=Math.abs(h.x-D.tx)"),
 ("function update(dt){if(!cur)return;for(const f of cur.K.anim)f(dt);", "function update(dt){try{INP.update(dt)}catch(e){console.error('INP',e)}if(!cur)return;for(const f of cur.K.anim)f(dt);"),
 ("function MALL(K,R,D,V){", INPJ + "\nfunction MALL(K,R,D,V){"),
 ("גרסה 86 · כפר הנוער הדסים כמו בסרטון: מהשער עד הכיתה (שבילי לבנים, רחבות, ספסלים, הכיתה מבפנים) · כפתור", "גרסה 87 · בתים אמיתיים: הדלת נפתחת, נכנסים בהליכה, חדרים, מדרגות וקומות, רואים את הרחוב מהחלונות · כפר הנוער הדסים · כפתור"),
 ("textContent='גרסה 86 · עולם פתוח", "textContent='גרסה 87 · עולם פתוח"),
 ("vb.textContent='גרסה 86'", "vb.textContent='גרסה 87'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
