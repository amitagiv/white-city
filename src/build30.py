import sys
# v40: military jets (MIL), aircraft carrier + Nevatim airbase (extras2.js), endless ocean, curved round world
MILJS = open('milair.js').read()
EX2 = open('extras2.js').read()
J = lambda k, x, z, h: "newPlane(%s,%s,%s,{kind:'jet',mil:'%s',cfg:MIL.cfg('%s'),n:MIL.name('%s')});" % (x, z, h, k, k, k)
SP = ''.join([J('fa18', -1165, 889, '-PI/2'), J('f35', -1165, 899, '-PI/2'),
              J('f22', -1340, 914, '-PI/2'), J('f22', -1312, 914, '-PI/2'), J('f35', -1284, 914, '-PI/2'), J('fa18', -1256, 914, '-PI/2'),
              J('fa18', -1228, 914, '-PI/2'), J('f117', -1128, 914, '-PI/2'), J('f35', -1100, 914, '-PI/2'), J('f16', -1072, 914, '-PI/2')]
             + [J(k, -2250 + i * 46, -1330, '0') for i, k in enumerate(['sr71', 'f15', 'f15', 'f16', 'f16', 'f22', 'f117', 'f35', 'fa18'])])
CURVE = r"""
/* round world: built-in materials bend the scene down with distance from the camera once you are high up (planet ~40 km around) */
THREE.ShaderChunk.project_vertex=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_INSTANCING
mvPosition = instanceMatrix * mvPosition;
#endif
vec4 wcW = modelMatrix * mvPosition;
vec2 wcD = wcW.xz - cameraPosition.xz;
wcW.y -= dot( wcD, wcD ) * 0.0000785 * smoothstep( 250.0, 3000.0, cameraPosition.y );
mvPosition = viewMatrix * wcW;
gl_Position = projectionMatrix * mvPosition;`;
"""
R = [
 ("const canvas=$('view');", "const canvas=$('view');" + CURVE),
 ("function planeStep(V,dt){", MILJS + "\nfunction planeStep(V,dt){"),
 ("const m=o.kind==='jet'?makeJet(o.li):", "const m=o.mil?MIL.make(o.mil):o.kind==='jet'?makeJet(o.li):"),
 ("const AIP=newPlane(", "/* v40 military jets: carrier deck and Nevatim airbase */" + SP + "\nconst AIP=newPlane("),
 ("const g=new THREE.PlaneGeometry(14000,14000);g.rotateX(-PI/2);{const u=g.attributes.uv;for(let k=0;k<u.count;k++)u.setXY(k,u.getX(k)*14000/2600,u.getY(k)*14000/2600)}const m=new THREE.Mesh(g,waterMat);m.position.y=-.6;scene.add(m)}",
  "const g=new THREE.PlaneGeometry(40000,40000,160,160);g.rotateX(-PI/2);{const u=g.attributes.uv;for(let k=0;k<u.count;k++)u.setXY(k,u.getX(k)*40000/2600,u.getY(k)*40000/2600)}const m=new THREE.Mesh(g,waterMat);m.position.y=-.6;m.frustumCulled=false;scene.add(m);window.__WATER=m}"),
 ("window.__EXTRA=EXTRA;", "window.__EXTRA=EXTRA;\n" + EX2),
 ("WCCULL();EXTRA.update(dt);", "WCCULL();EXTRA.update(dt);EXTRA2.update(dt);"),
 ("['אילת',1030,4130]];", "['אילת',1030,4130],['נושאת המטוסים',-1200,900],['בסיס נבטים',-1900,-1000]];"),
 ("גרסה 39.1 · U שחרור דמות · עבודות בחיפה ובאילת · כביש ורכבת · משחקים עם חברים · O הגדרות", "גרסה 40 · נושאת מטוסים · מטוסי קרב · עולם עגול · U שחרור · O הגדרות"),
]
for fn in sys.argv[1:]:
    s = open(fn).read()
    for a, b in R:
        c = s.count(a); assert c == 1, (fn, c, a[:60]); s = s.replace(a, b)
    a = "CFG[V.kind||'light']"; assert s.count(a) == 3, (fn, s.count(a)); s = s.replace(a, "(V.cfg||CFG[V.kind||'light'])")
    open(fn, 'w').write(s)
print('build30 ok')
