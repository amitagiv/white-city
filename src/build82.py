import sys, os
# v93: קניון ההדרים from the street (Amit's photos from the bus): brick podium with terrace, coping, planters and railing, a stair along the
#  east wall, steps to both entrances, cream canopies on striped columns, brick ground floor with the red "לב אבן יהודה" sign, cream upper
#  floor with small windows, roof with the atrium's glass pyramid (src/mallout.js; entrances restyled in mallx.js). Terrace + stairs walkable.
M = open(os.path.join(os.path.dirname(__file__), 'mallout.js'), encoding='utf8').read()
CUST = ("if(b.i===1267){b.cust=2;b.fk='cust';b.gnd=gnd;b.base=flo+.3;b.top=b.base+b.h;b.wc=WHITE;b.sgf=0;"
        "{const dx=b.door[0],dz=b.door[1];let best=null,bd=1e9;for(let i=0;i<n;i++){const q=segD(dx,dz,P[i],P[(i+1)%n]);if(q[0]<bd){bd=q[0];best=i}}"
        "if(best!==null){const[nx,nz]=outN(P[best],P[(best+1)%n]);b.dn=[nx,nz];b.de=best}}"
        "collide(b,b.top,gnd);continue}")
R = [
 ("if(b.i===1115){b.cust=1;b.fk='cust';", CUST + "if(b.i===1115){b.cust=1;b.fk='cust';"),
 ("  const IMS=[];const im=(g,m,list,fn,cast)=>", M + "  const IMS=[];const im=(g,m,list,fn,cast)=>"),
 ("  {const ig=window.__INPGY;if(ig){const r=ig(x,z);if(r!==null)return r}}",
  "  {const ig=window.__INPGY;if(ig){const r=ig(x,z);if(r!==null)return r}}\n  {const mg=window.__MALLGY;if(mg){const r=mg(x,z);if(r!==null)return r}}"),
 ("גרסה 92 · קניון ההדרים כמו בסרטון",
  "גרסה 93 · קניון ההדרים מבחוץ כמו בתמונות: קיר לבנים אדום, מדרגות לאורך הקיר, מרפסת עם מעקה ואדניות, חופה שמנת על עמודים מפוספסים, שלט \"לב אבן יהודה\" · "
  "גרסה 92 · קניון ההדרים כמו בסרטון"),
 ("textContent='גרסה 92 · עולם פתוח", "textContent='גרסה 93 · עולם פתוח"),
 ("vb.textContent='גרסה 92'", "vb.textContent='גרסה 93'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
