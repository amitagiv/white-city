import re,sys
def patch(s):
    a=s.index('/* ---------- people: '); b=s.index("const TOPS=")
    s=s[:a]+open('ext/mocap.js').read()+open('people2.js').read()+'\n'+open('anim.js').read()+'\n'+s[b:]
    def r(x,y):
        nonlocal s
        assert s.count(x)==1,(x[:70],s.count(x)); s=s.replace(x,y)
    r("const addLook=(g,d)=>{LOOKS.push({def:d,geo:null});","const addLook=(g,d)=>{d.face=LOOKS.length%6;if(d.sex!=='f'&&d.stub===undefined)d.stub=sr()<.55;LOOKS.push({def:d,geo:null});")
    r("for(const L of LOOKS)L.geo=makeBody(L.def);","for(const L of LOOKS){L.geo=makeBody(L.def);L.lo=makeBody(L.def,true)}")
    r("for(const L of LOOKS){L.geo=makeBody(L.def);L.lo=makeBody(L.def,true)}","""{let q=91;const rr=()=>{q=(q*16807)%2147483647;return q/2147483647};const PCS=['#e8e2d0','#d9a23a','#c23a2e','#f2f0ea','#1d2023','#3a6aa5'];
  for(const L of LOOKS){const d=L.def;if(LK.ped.indexOf(LOOKS.indexOf(L))<0)continue;
    if(d.sleeve==='long'&&!d.open)d.topType=rr()<.55?'hoodie':'long';else if(d.sleeve==='none')d.topType='tank';else d.topType='tee';
    if(d.topType==='tee'&&rr()<.45){d.print=1+Math.floor(rr()*3);d.pc=C(PCS[Math.floor(rr()*PCS.length)])}
    if(d.open)d.leather=rr()<.5;if(rr()<.3&&!d.open&&d.topType==='tee'){d.open=true;d.top2=d.top;d.top=C(['#1d2023','#3b2a20','#2b3a52','#4a4f45'][Math.floor(rr()*4)]);d.leather=rr()<.6}}}
{const P=LK.player.map(i=>LOOKS[i].def);if(P[1])P[1].leather=true;if(P[4])P[4].topType='hoodie';if(P[0]){P[0].jeans=true}}
for(const L of LOOKS){L.geo=null;L.lo=makeBody(L.def,true)}
const HIQ=[];let hiBudget=1;
function hiGeo(L){if(L.geo){L.used=game.time;return L.geo}if(hiBudget<=0)return L.lo;hiBudget--;L.geo=makeBody(L.def);L.used=game.time;HIQ.push(L);if(HIQ.length>14){HIQ.sort((a,b)=>a.used-b.used);const o=HIQ.shift();if(game.time-o.used>2){o.geo.dispose();o.geo=null}else HIQ.push(o)}return L.geo}""")
    old=s[s.index("const MAXB=58,bodyMat3="):s.index("for(let k=0;k<MAXB;k++){")]
    r(old,"""const MAXB=58,pool=[];
const PM=(()=>{const skin=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.58,metalness:0,envMapIntensity:.3,normalMap:PTX.skinN,normalScale:new THREE.Vector2(.25,.25),skinning:true,morphTargets:true});
  skin.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <lights_physical_pars_fragment>',THREE.ShaderChunk.lights_physical_pars_fragment.replace('reflectedLight.directDiffuse += ( 1.0 - clearcoatDHR ) * irradiance * BRDF_Diffuse_Lambert( material.diffuseColor );',
    '{float wr=dot(geometry.normal,directLight.direction);vec3 wv=vec3(.42,.2,.12);vec3 sss=directLight.color*clamp((vec3(wr)+wv)/(1.+wv),0.,1.);\\n#ifndef PHYSICALLY_CORRECT_LIGHTS\\nsss*=PI;\\n#endif\\nreflectedLight.directDiffuse += ( 1.0 - clearcoatDHR ) * sss * BRDF_Diffuse_Lambert( material.diffuseColor );}'))};
  return[new THREE.MeshStandardMaterial({vertexColors:true,roughness:.88,metalness:0,envMapIntensity:.3,normalMap:PTX.clothN,normalScale:new THREE.Vector2(.4,.4),skinning:true,side:THREE.DoubleSide}),skin,
    new THREE.MeshStandardMaterial({vertexColors:true,map:PTX.hair,alphaTest:.42,side:THREE.DoubleSide,roughness:.62,metalness:0,envMapIntensity:.28,skinning:true,morphTargets:true}),
    new THREE.MeshStandardMaterial({vertexColors:true,roughness:.05,metalness:0,envMapIntensity:1.1,skinning:true}),new THREE.MeshStandardMaterial({map:EYETEX,alphaTest:.5,roughness:.06,metalness:0,envMapIntensity:1,skinning:true}),(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#808080';g.fillRect(0,0,128,128);for(let i=-128;i<256;i+=4){g.strokeStyle=i%8?'#a8a8a8':'#5a5a5a';g.lineWidth=2;g.beginPath();g.moveTo(i,0);g.lineTo(i+128,128);g.stroke()}const t=new THREE.CanvasTexture(normalFrom(c,1.2));t.wrapS=t.wrapT=THREE.RepeatWrapping;return new THREE.MeshStandardMaterial({vertexColors:true,roughness:.93,metalness:0,envMapIntensity:.3,normalMap:t,normalScale:new THREE.Vector2(.45,.45),skinning:true,side:THREE.DoubleSide})})(),
    new THREE.MeshStandardMaterial({vertexColors:true,roughness:.36,metalness:0,envMapIntensity:.7,normalMap:PTX.skinN,normalScale:new THREE.Vector2(.3,.3),skinning:true,side:THREE.DoubleSide})]})();
const bodyMat3=PM;
""")
    r("const m=new THREE.SkinnedMesh(LOOKS[0].geo,bodyMat3);","const m=new THREE.SkinnedMesh(LOOKS[0].lo,PM);")
    r("list.sort((a,b)=>a[0]-b[0]);let n=0;","list.sort((a,b)=>a[0]-b[0]);let n=0;hiBudget=game.mode==='play'?1:0;")
    r("m.scale.setScalar(look.k);","m.scale.setScalar(look.k*(LOOKS[look.g].def.sex==='f'?.93:1));")
    r("m.visible=true;const g=LOOKS[look.g].geo;if(m.geometry!==g)m.geometry=g;",
      "m.visible=true;const LL=LOOKS[look.g],g=d<15*15?hiGeo(LL):LL.lo;if(m.geometry!==g)m.geometry=g;")
    r("    applyPose(o.b,h.pose);\n","""    applyPose(o.b,h.pose);mocapPose(h,o.b,dt,c);
    {const tt=game.time+(h.sd||0)*3.7,per=2.6+(((h.sd||0)*13)%3.4),ph=tt%per,bl=ph<.17?Math.sin(ph/.17*PI):0;m.morphTargetInfluences[0]=h.dead?.92:h.down>0?.6:bl;m.morphTargetInfluences[1]=c?1:(h.fistW||.22);
      const sq=Math.floor(tt*.8+(h.sd||0));let ey=Math.sin(sq*12.9898)*.22,ex=Math.sin(sq*78.233)*.07-.02;
      if(d<9*9&&!c){const a=Math.atan2(cp.x-h.x,cp.z-h.z);ey=clamp(wrap(a-h.h-h.pose[NY]),-.55,.55);ex=clamp(-Math.atan2(cp.y-(h.y+1.64),Math.sqrt(d))*.6,-.3,.3)}
      o.b[16].rotation.set(ex,ey,0);o.b[17].rotation.set(ex,ey,0)}
""")
    r("const TOPS=['#d9483b','#2b7f9e','#f2eee2','#e8b23f','#3d6b4f','#8a5aa8','#26363f','#ee8fa0','#7fb5c9','#c9c2ae','#e2703a','#4a8f86','#f7f7f4','#b23a5a'],BOTS=['#2d3f55','#4a4a48','#8a7a5c','#1f2428','#5c7288','#b7a98c','#394b3c','#6a4a3a']",
      "const TOPS=['#1d2023','#f2f0ea','#2b3a52','#5a5f63','#7a2830','#3d4a3a','#c9c2ae','#2f5a7a','#8a8478','#b5523b','#d8d4c8','#43414a','#6b7f8e','#a63d4a'],BOTS=['#2d3f55','#1f2428','#3a4a60','#c2ad85','#5b5e57','#4a4a48','#263448','#7a6a52']")
    return s
for f in sys.argv[1:]:
    s=open(f).read();s=patch(s);open(f,'w').write(s)
