# v103 phase 3 (building details):
#  * window bars (סורגים): ground-floor windows of ~55 % of houses and ~70 % of apartment blocks get a projecting steel grille
#    (kit variants '<kit>B' in ey3d: vertical bars every 12 cm, three rails, side returns to the wall);
#  * entrance pergolas on ~30 % of houses (src/eydet.js);
#  * the solar water heater (דוד שמש) rebuilt to real size: 150 l enamel tank (0.54 x 1.3 m) with domed ends and straps on a galvanised
#    stand, two 0.95 x 1.9 m flat collectors tilted 40 deg to the south with aluminium frames, dark glass and absorber fins, copper pipes.
import os, sys
D = os.path.dirname(os.path.abspath(__file__))
DET = open(os.path.join(D, 'eydet.js'), encoding='utf8').read()
SOL_OLD = "const sol=merge([{g:new THREE.CylinderGeometry(.32,.32,1.3,14),m:TR(0,1.5,-.4,0,0,PI/2),c:C('#f4f4f0')},{g:new THREE.BoxGeometry(1.3,.06,1.7),m:TR(0,.75,.55,.7,0,0),c:C('#1c3a5a')},{g:new THREE.BoxGeometry(1.36,.03,1.76),m:TR(0,.73,.55,.7,0,0),c:C('#c9d0d2')},{g:new THREE.BoxGeometry(.08,1.4,.08),m:T_(-.5,.7,-.4),c:C('#8a8f90')},{g:new THREE.BoxGeometry(.08,1.4,.08),m:T_(.5,.7,-.4),c:C('#8a8f90')}]);"
SOL_NEW = r"""const sol=(()=>{const L=[],A=.70,ca=Math.cos(A),sa=Math.sin(A),GAL='#9ea4a6',AL='#c9cdcf';
  const bx=(w,h,d,x,y,z,rx,c)=>L.push({g:new THREE.BoxGeometry(w,h,d),m:TR(x,y,z,rx||0,0,0),c:C(c)});
  // tank: enamel cylinder with domed ends, two straps
  L.push({g:new THREE.CylinderGeometry(.27,.27,1.22,20,1,true),m:TR(0,1.62,-.78,0,0,PI/2),c:C('#efeee9')});
  for(const s of[-1,1])L.push({g:new THREE.SphereGeometry(.27,16,8,0,PI*2,0,PI/2),m:TR(s*.61,1.62,-.78,0,0,-s*PI/2,1,.35,1),c:C('#e6e5df')});
  for(const s of[-.38,.38])L.push({g:new THREE.TorusGeometry(.28,.018,5,20),m:TR(s,1.62,-.78,0,PI/2,0),c:C(GAL)});
  // stand under the tank and the collectors
  for(const s of[-.85,.85]){bx(.05,1.36,.05,s,.68,-.78,0,GAL);bx(.05,.3,.05,s,.15,1.18,0,GAL);
    const ln=Math.hypot(1.96,1.2);L.push({g:new THREE.BoxGeometry(.045,.045,ln),m:TR(s,.88,.2,Math.atan2(1.2,1.96),0,0),c:C(GAL)})}
  bx(1.76,.045,.045,0,1.34,-.78,0,GAL);bx(1.76,.045,.045,0,.3,1.18,0,GAL);bx(1.76,.045,.045,0,.03,-.2,0,GAL);
  // two collectors, tilted to the south (+z), lower edge at the front
  for(const s of[-.49,.49]){const cy=.94,cz=.22;
    bx(.95,.08,1.9,s,cy,cz,A,AL);bx(.89,.012,1.84,s,cy+.045*ca,cz+.045*sa,A,'#132232');
    for(let k=-3;k<=3;k++)bx(.012,.012,1.78,s+k*.12,cy+.034*ca,cz+.034*sa,A,'#26384c')}
  // copper pipes from the collectors' top manifold to the tank
  for(const s of[-.6,.6])L.push({g:new THREE.CylinderGeometry(.022,.022,.5,6),m:TR(s,1.62,-.42,PI/2,0,0),c:C('#b0703f')});
  return merge(L)})();"""
R = [
 ("      if(o.arch){", "      if(o.bars){const n=Math.max(4,Math.round(w/.12)),z=(o.D||.17)+.07,bc=o.barc||'#3a3d40';for(let k=0;k<=n;k++)b(.022,h+.14,.022,-w/2+w*k/n,0,z,bc);for(const yy of[-h/2+.06,0,h/2-.06])b(w+.06,.03,.03,0,yy,z,bc);for(const sx of[-1,1])for(const yy of[-h/2+.06,h/2-.06])b(.03,.03,.09,sx*(w/2+.02),yy,z-.045,bc)}\n      if(o.arch){"),
 ("    const KD={house:1,houseD:1,modG:1,balD:1};", "    for(const k of['house','houseS','stoneW','tus','old','apt','aptS'])kit(k+'B',Object.assign({},KIT[kitId[k]].o,{bars:1,barc:k==='old'||k==='tus'?'#e9e8e3':'#3a3d40'}));\n    const KD={house:1,houseD:1,modG:1,balD:1};"),
 ("const put=(kn,t,y,f)=>{const id=kitId[kn]", "const put=(kn,t,y,f)=>{if(f===0&&kitId[kn+'B']!==undefined&&hs(b.cx*1.37+i*.1,b.cz*.71)<(b.k==='apartments'?.7:.55))kn=kn+'B';const id=kitId[kn]"),
 ("||!inEY(b.cx,b.cz)||rc()>.3)continue;const n=1+Math.floor(rc()*2.6);", "||!inEY(b.cx,b.cz)||rc()>.09)continue;const n=1+Math.floor(rc()*1.6);"),
 ("const b=nearB(x,z,16);if(rc()>.4)return false;", "const b=nearB(x,z,16);if(rc()>.12)return false;"),
 ("const R=['#8a5a4c','#835447','#90604f','#7f5246','#966654','#7c4f44','#8c5c4e','#8f8a82','#9a948b','#85807a']", "const R=['#927267','#8a6a61','#977a6e','#866a62','#9c7e72','#83685f','#917469','#8f8a82','#9a948b','#85807a','#948e86']"),
 (SOL_OLD, SOL_NEW),
 ("  // ---------------------------------------------------------------- v94: traffic signs", DET + "  // ---------------------------------------------------------------- v94: traffic signs"),
 ("גרסה 102 · שלב 2", "גרסה 103 · שלב 3 פרטי בניינים: סורגים בחלונות הקומה הראשונה, פרגולות בכניסות, דודי שמש בגודל אמיתי · גרסה 102 · שלב 2"),
 ("textContent='גרסה 102 · עולם פתוח", "textContent='גרסה 103 · עולם פתוח"),
 ("vb.textContent='גרסה 102'", "vb.textContent='גרסה 103'"),
]
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        assert s.count(a) == 1, (fn, a[:70], s.count(a))
        s = s.replace(a, b)
    open(fn, 'w', encoding='utf8').write(s)
