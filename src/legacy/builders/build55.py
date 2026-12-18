import sys
# v65: real 3D facades in Even Yehuda (src/ey3d.js spliced into EYC before the instanced props): near the camera the painted facades of houses,
#  apartments, schools, public buildings, shops and malls swap for plain plaster / stone / wood walls with modelled windows (reveals, frames,
#  sashes, sills, shutter boxes, 3D roller shutters, side shutters, glass with rooms behind), shop fronts, slab bands, cornices, drainpipes.
#  Karaso centre (כיכר המייסדים) and קניון ההדרים get rooftop brand signs and a café plaza.
E = open(__import__('os').path.join(__import__('os').path.dirname(__file__),'ey3d.js'), encoding='utf8').read()
R = [
 ("function roomGlass(lit){", "try{window.__roomGlass=roomGlass}catch(e){}function roomGlass(lit){"),
 ("for(const b of BL){if(b.k!=='greenhouse'&&b.k!=='shed'&&b.k!=='industrial'){const S=schOf(b);",
  "for(const b of BL)if(b.k==='sports'&&b.n&&/קניון/.test(b.n))b.k='commercial';for(const b of BL){if(b.k!=='greenhouse'&&b.k!=='shed'&&b.k!=='industrial'){const S=schOf(b);"),
 ("b.gnd=gnd;b.base=base;b.top=top;b.fk=fk;", "b.gnd=gnd;b.base=base;b.top=top;b.fk=fk;b.wc=wc;"),
 ("const shopGF=b.k==='commercial'||(b.k==='public'&&b.A>500&&hs(b.cx,1)<.4);", "const shopGF=b.k==='commercial'||(b.k==='public'&&b.A>500&&hs(b.cx,1)<.4);b.sgf=shopGF;"),
 ("  const IMS=[];const im=(g,m,list,fn,cast)=>", E + "  const IMS=[];const im=(g,m,list,fn,cast)=>"),
 ("for(const k of FK)MATS['w_'+k]=wallMat[k];", "for(const k of FK)MATS['w_'+k]=wallMat[k];Object.assign(MATS,N3);"),
 ("m.userData.ey=1;m.name='ey_'+name;scene.add(m);",
  "m.userData.ey=1;m.userData.tk=k;if(name[0]==='n'&&name[1]==='_'){NEARM.push(m);m.visible=false}else if(N3W.has(name))FARM.push(m);m.name='ey_'+name;scene.add(m);"),
 ("    for(const m of DET){const s=m.geometry.boundingSphere;",
  "    {const nd=LITE?190:340,hi=cy>260,nr=new Set();if(!hi&&N3TILE){const ks=new Set(N3TILE.keys());for(const m of NEARM)ks.add(m.userData.tk);for(const k of ks){const ix=Math.floor(k/100),iz=k-ix*100,x0=B[0]+ix*TS,z0=B[2]+iz*TS,ddx=Math.max(x0-cx,0,cx-x0-TS),ddz=Math.max(z0-cz,0,cz-z0-TS);if(Math.hypot(ddx,ddz)<nd)nr.add(k)}}\n"
  "      for(const m of NEARM)m.visible=nr.has(m.userData.tk);for(const m of FARM)m.visible=!nr.has(m.userData.tk);if(N3TILE)for(const[k,a]of N3TILE){const v=nr.has(k);for(const o of a)o.visible=v}\n"
  "      try{ROOMU.n.value=nightF;N3.glassL.userData.uLit.value=Math.min(1,nightF*1.25)}catch(e){}}\n"
  "    for(const m of DET){const s=m.geometry.boundingSphere;"),
 ("return{SCHX,dropCPU,", "return{N3TILE,NEARM,FARM,SCHX,dropCPU,"),
 ("גרסה 64 · כל אבן יהודה: בנייני אבן, חנויות עם סוככים, המועצה, הספרייה, המתנ\"ס, הקניונים, גני ילדים ותחנות דלק · ",
  "גרסה 65 · אבן יהודה בתלת־ממד אמיתי: חלונות, תריסים, אדני חלון וחזיתות חנויות מפוסלים, מרכז קרסו וקניון ההדרים · "),
 ("textContent='גרסה 64 · עולם פתוח", "textContent='גרסה 65 · עולם פתוח"),
 ("vb.textContent='גרסה 64'", "vb.textContent='גרסה 65'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
