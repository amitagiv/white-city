import sys, os
# v96: Even Yehuda from the 2026 GovMap orthophoto (Survey of Israel, viewed in the public viewer, reference only):
#  roofs re-measured (type + colour, footprints slid onto their leaning roofs), 16k tree crowns re-traced,
#  230 buildings that are on the photo but missing from OSM/Overture added (src/ext/eyadd.js), Survey of Israel credit.
ADD = open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'ext','eyadd.js'), encoding='utf8').read()
GND = open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'ext','eyground.js'), encoding='utf8').read()
R = [
 ("const BL=(window.__MT0==='1'&&D.NIN?D.B.slice(0,D.NIN):D.B).map((b,i)=>{",
  ADD + "\n  if(typeof EYADD!=='undefined'&&!D.N0){D.N0=D.B.length;for(const r of EYADD)D.B.push(r);if(typeof EYRF!=='undefined'&&EYRF.length===D.N0)for(const r of EYADDRF)EYRF.push(r)}\n"
  "  const BL=(window.__MT0==='1'&&D.NIN?D.B.slice(0,D.NIN).concat(D.N0?D.B.slice(D.N0):[]):D.B).map((b,i)=>{"),
 ("    // v89: like the street photos: the open town ground is dry sandy soil",
  GND + "\n    try{const W0=EYGND.w,H0=EYGND.h,oc=cvs(W0,H0),og=oc.getContext('2d'),im=og.createImageData(W0,H0),d=im.data,"
  "PAL=[null,[95,138,62],[163,154,104],[179,154,114],[143,124,92],[181,176,166],[86,112,58],[168,106,72]],rows=EYGND.r.split('|');let rs=91;"
  "for(let y=0;y<H0&&y<rows.length;y++){const r=rows[y];let x=0,i=0;while(i<r.length){const c=r.charCodeAt(i)-65;let j=i+1;while(j<r.length&&!(r.charCodeAt(j)>=65&&r.charCodeAt(j)<=72))j++;const L=parseInt(r.slice(i+1,j),36);"
  "if(c>0){const P=PAL[c];for(let k=0;k<L;k++){const o=((y*W0)+x+k)*4;rs=(rs*16807)%2147483647;const v=(rs/2147483647-.5)*14;d[o]=P[0]+v;d[o+1]=P[1]+v;d[o+2]=P[2]+v*.7;d[o+3]=255}}x+=L;i=j}}"
  "og.putImageData(im,0,0);g.imageSmoothingEnabled=true;g.drawImage(oc,0,0,W0*3/GR,H0*3/GR);window.__EYGND=1}catch(e){console.error('EY ground',e)}\n"
  "    // v89: like the street photos: the open town ground is dry sandy soil"),
 ("g.lineJoin='round';for(const b of BL){if(b.k!=='house'&&b.k!=='apartments')continue;",
  "g.lineJoin='round';if(typeof EYGND==='undefined')for(const b of BL){if(b.k!=='house'&&b.k!=='apartments')continue;"),
 ("return{i,k:KIND[b[0]]", "return{i:b[9]!==undefined?b[9]:i,k:KIND[b[0]]"),
 ("{const vb=document.createElement('div');vb.id='wcver';",
  "{const cr=document.createElement('div');cr.id='wccred';cr.textContent='מפה: OpenStreetMap, Overture · צילום אוויר 2026: המרכז למיפוי ישראל (GovMap) · תמונות רחוב: KartaView';"
  "cr.style.cssText='position:fixed;left:12px;bottom:6px;z-index:60;font:11px system-ui,sans-serif;color:#fff;opacity:.8;text-shadow:0 1px 2px #000;pointer-events:none;direction:rtl';"
  "document.body.appendChild(cr);setInterval(()=>{cr.style.display=game.mode==='menu'?'block':'none'},500)}\n "
  "{const vb=document.createElement('div');vb.id='wcver';"),
 ("גרסה 95 · רחוב העצמאות מהאוטובוס",
  "גרסה 96 · אבן יהודה לפי צילום האוויר של GovMap 2026: כל הגגות נמדדו מחדש (סוג וצבע), 34 אלף עצים במקומם האמיתי, 255 בתים שהיו חסרים נוספו · "
  "גרסה 95 · רחוב העצמאות מהאוטובוס"),
 ("textContent='גרסה 95 · עולם פתוח", "textContent='גרסה 96 · עולם פתוח"),
 ("vb.textContent='גרסה 95'", "vb.textContent='גרסה 96'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
