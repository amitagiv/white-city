# v100: everything 3D, starting with the plants. Bushes and hedges were flat leaf cards (alpha-cut quads); now every bush is a lumpy
# solid shrub body (displaced sphere, leafy triplanar shading, ambient occlusion) and near the camera hundreds of real 3D leaves
# (folded along the midrib) grow out of it (src/bush3d.js, window.__BUSH3).
import os, sys
D = os.path.dirname(os.path.abspath(__file__))
B3 = open(os.path.join(D, 'bush3d.js'), encoding='utf8').read()
RL = open(os.path.join(D, 'relief.js'), encoding='utf8').read()
R = [
 ("inst(foliage(window.__MT0==='1'?16:24,.8,.1,.56,.72),NAT.bushMat,bushes,o=>TR(o[0],o[1],o[2],0,o[0]*5+o[2],0,o[3]),true).customDepthMaterial=NAT.bushDepth;",
  "{" + B3 + "\nBUSH3.init(bushes);if(window.__EYFLOW)BUSH3.add(window.__EYFLOW,{pink:1})}"),
 ("im(merge(bg),vcm({roughness:.8}),FLOW,o=>TR(o[0],o[1],o[2],0,o[0],0,o[3],o[3],o[3]),true)}", "window.__EYFLOW=FLOW}"),
 ("for(const k of FK)MATS['w_'+k]=wallMat[k];Object.assign(MATS,N3);", "for(const k of FK)MATS['w_'+k]=wallMat[k];Object.assign(MATS,N3);\n" + RL),
 ("NAT.frame(live?dt:0);", "NAT.frame(live?dt:0);if(window.__BUSH3)__BUSH3.frame();"),
 ("גרסה 99 · קרקע ישרה", "גרסה 100 · הכול בתלת-ממד: שיחים וגדרות חיות אמיתיים עם עלים תלת-ממדיים במקום כרטיסים שטוחים · גרסה 99 · קרקע ישרה"),
 ("textContent='גרסה 99 · עולם פתוח", "textContent='גרסה 100 · עולם פתוח"),
 ("vb.textContent='גרסה 99'", "vb.textContent='גרסה 100'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
