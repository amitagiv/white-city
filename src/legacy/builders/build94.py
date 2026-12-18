# v105 phase 4: מרכז קרסו from Amit's two night videos + the GovMap 2026 aerial (src/karaso2.js): the sunken courtyard that opens to the
#  street (café, bulbs, stair, escalator, "שוק הרצל" banner, bar railing), angular/curved chamfered white slabs, slat soffits with LED strips,
#  lit shop interiors, planters/poles/bins on the terrace. The courtyard is walkable (`__KARGY` in groundY) and cut out of the terrain (`__KHOLE`).
import sys
K = open('karaso2.js', encoding='utf8').read()
R = [
 ("if(b.i===1115){b.cust=1;b.fk='cust';",
  "if(b.i===1115){b.cust=1;b.fk='cust';b.pit=[0,1,2,3].map(i=>P[i].slice());b.pitS=(meshY(P[0][0],P[0][1])+meshY(P[3][0],P[3][1]))/2+.05;b.pitY=b.pitS-3.4;window.__KPIT=(x,z)=>pip(b.pit,x,z);"),
 ("{const b=BL[1115];if(b&&b.cust){const P=b.P,y=b.base,G=tb(b.cx,b.cz,'det')", "{const b=BL[1115];if(b&&b.cust&&!b.pit){const P=b.P,y=b.base,G=tb(b.cx,b.cz,'det')"),
 ("console.log('EY karaso centre: columns',cols.length,'downlights',DL.length)}}", "console.log('EY karaso centre: columns',cols.length,'downlights',DL.length)}}\n" + K),
 ("if(N3.k_dl)N3.k_dl.emissiveIntensity=.4+nightF*2.5", "if(N3.k_dl)N3.k_dl.emissiveIntensity=.4+nightF*2.5;if(N3.k_shop)N3.k_shop.emissiveIntensity=.12+nightF*.85;if(N3.k_bulb)N3.k_bulb.emissiveIntensity=.2+nightF*3.2;if(N3.k_ban)for(const q of N3.k_ban)q.emissiveIntensity=.1+nightF*.5"),
 ("{const mg=window.__MALLGY;if(mg){const r=mg(x,z);if(r!==null)return r}}", "{const mg=window.__MALLGY;if(mg){const r=mg(x,z);if(r!==null)return r}}\n  {const kg=window.__KARGY;if(kg){const r=kg(x,z);if(r!==null)return r}}"),
 (r"s.fragmentShader='uniform sampler2D tDet,tLawn,tDM,tSoil;uniform vec3 uLM;varying vec3 vEyW;\n'+s.fragmentShader.replace(",
  r"s.uniforms.uKH=(window.__KHOLE=window.__KHOLE||{value:[0,1,2,3].map(()=>new THREE.Vector4(0,0,-1e9,0))});s.fragmentShader='uniform vec4 uKH[4];uniform sampler2D tDet,tLawn,tDM,tSoil;uniform vec3 uLM;varying vec3 vEyW;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(dot(uKH[0].xy,vEyW.xz)<uKH[0].z&&dot(uKH[1].xy,vEyW.xz)<uKH[1].z&&dot(uKH[2].xy,vEyW.xz)<uKH[2].z&&dot(uKH[3].xy,vEyW.xz)<uKH[3].z)discard;').replace("),
 # nothing of the street furniture inside the courtyard: plaza paving, plaza café sets, shop café sets; the bus shelter stays on the sidewalk
 ("{const c=L_((gx+.5)/NU,(gz+.5)/NV);if(mask(c[0],c[2])&3)continue}", "{const c=L_((gx+.5)/NU,(gz+.5)/NV);if(mask(c[0],c[2])&3||window.__KPIT&&__KPIT(c[0],c[2]))continue}"),
 ("const x=a[0]+dx*t+nx*off,z=a[1]+dz*t+nz*off;if(mask(x,z)&5)continue;", "const x=a[0]+dx*t+nx*off,z=a[1]+dz*t+nz*off;if(mask(x,z)&5||window.__KPIT&&__KPIT(x,z))continue;"),
 ("const[x,z]=out(kar?4.4:3.0,t);if(mask(x,z)&5)continue;const gy=meshY(x,z);", "const[x,z]=out(kar?4.4:3.0,t);if(mask(x,z)&5||window.__KPIT&&__KPIT(x,z))continue;const gy=meshY(x,z);"),
 ("const x=r.x+nx*(r.R.w/2+2.6),z=r.z+nz*(r.R.w/2+2.6);", "let o_=r.R.w/2+2.6;for(let k_=0;k_<16&&window.__KPIT&&(__KPIT(r.x+nx*(o_+1.8),r.z+nz*(o_+1.8))||__KPIT(r.x+nx*o_,r.z+nz*o_));k_++)o_-=.3;const x=r.x+nx*o_,z=r.z+nz*o_;"),
 ("גרסה 104 · שלב 5", "גרסה 105 · שלב 4 מרכז קרסו מהסרטונים: חצר שקועה עם בית קפה, שרשראות נורות, מדרגות ודרגנוע, שלט שוק הרצל ומעקה שחור, תקרות עץ עם פסי לד, חזית שבורה ופינה מעוגלת · גרסה 104 · שלב 5"),
 ("textContent='גרסה 104 · עולם פתוח", "textContent='גרסה 105 · עולם פתוח"),
 ("vb.textContent='גרסה 104'", "vb.textContent='גרסה 105'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
