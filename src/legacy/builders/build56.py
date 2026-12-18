import sys, os
# v66: landmarks from Amit's photos (src/eyland.js spliced into EYC right after ey3d): Karaso centre with curved floors, glass gallery and the
#  floating saucer roof; the American school's round domed hall and sand-coloured roofs; the landscaped roundabout on דרך רבין.
E = open(os.path.join(os.path.dirname(__file__), 'eyland.js'), encoding='utf8').read()
A0 = "for(const b of BL){const P=b.P,n=P.length;let gnd=1e9,flo=-1e9;for(const q of P){const y=meshY(q[0],q[1]);gnd=Math.min(gnd,y);flo=Math.max(flo,y)}"
CUST = ("if(b.i===1115){b.cust=1;b.fk='cust';b.gnd=gnd;b.base=flo+.3;b.top=b.base+11.4;b.wc=WHITE;b.sgf=0;"
        "{const dx=b.door[0],dz=b.door[1];let best=null,bd=1e9;for(let i=0;i<n;i++){const q=segD(dx,dz,P[i],P[(i+1)%n]);if(q[0]<bd){bd=q[0];best=i}}"
        "if(best!==null){const a=P[best],c=P[(best+1)%n],[nx,nz]=outN(a,c);b.dn=[nx,nz];b.de=best;"
        "LIVE_ADD.push({x:b.cx,z:b.cz,w:b.rect?b.rect[2]:Math.sqrt(b.A),d:b.rect?b.rect[3]:Math.sqrt(b.A),y:GY(dx+nx*1.1,dz+nz*1.1),floors:2,style:4,kind:'office',k:'office',nx,nz,fx:dx,fz:dz,tx:dx+nx*1.1,tz:dz+nz*1.1,seed:Math.floor(hs(b.cx,b.cz)*1e6),ent:true,name:'המרכז של קרסו',ey:1})}}"
        "collide(b,b.top,gnd);continue}")
R = [
 (A0, A0 + CUST),
 ("  const IMS=[];const im=(g,m,list,fn,cast)=>", E + "  const IMS=[];const im=(g,m,list,fn,cast)=>"),
 ("N3.glassL.userData.uLit.value=Math.min(1,nightF*1.25)", "N3.glassL.userData.uLit.value=Math.min(1,nightF*1.25);if(N3.k_glass)N3.k_glass.emissiveIntensity=.04+nightF*1.2;if(N3.k_dl)N3.k_dl.emissiveIntensity=.4+nightF*2.5"),
 ("גרסה 65 · אבן יהודה בתלת־ממד אמיתי: חלונות, תריסים, אדני חלון וחזיתות חנויות מפוסלים, מרכז קרסו וקניון ההדרים · ",
  "גרסה 66 · מרכז קרסו כמו בתמונות: קומות מעוגלות, גלריה עם מעקה זכוכית וגג \"צלחת\" לבן · כיפת בית הספר האמריקאי · הכיכר בדרך רבין · "),
 ("textContent='גרסה 65 · עולם פתוח", "textContent='גרסה 66 · עולם פתוח"),
 ("vb.textContent='גרסה 65'", "vb.textContent='גרסה 66'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
