import re,sys
def patch(s):
    a=s.index('/* ---------- people: '); b=s.index("const TOPS=")
    s=s[:a]+open('people.js').read()+'\n'+s[b:]
    def r(x,y):
        nonlocal s
        assert s.count(x)==1,(x[:70],s.count(x)); s=s.replace(x,y)
    r("const addLook=(g,d)=>{LOOKS.push({def:d,geo:null});","const addLook=(g,d)=>{d.face=LOOKS.length%6;if(d.sex!=='f'&&d.stub===undefined)d.stub=sr()<.55;LOOKS.push({def:d,geo:null});")
    r("for(const L of LOOKS)L.geo=makeBody(L.def);","for(const L of LOOKS){L.geo=makeBody(L.def);L.lo=makeBody(L.def,true)}")
    old=s[s.index("const MAXB=58,bodyMat3="):s.index("for(let k=0;k<MAXB;k++){")]
    r(old,"""const MAXB=58,pool=[];
const PM=(()=>{const skin=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.58,metalness:0,envMapIntensity:.3,normalMap:PTX.skinN,normalScale:new THREE.Vector2(.25,.25),skinning:true,morphTargets:true});
  skin.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <lights_physical_pars_fragment>',THREE.ShaderChunk.lights_physical_pars_fragment.replace('reflectedLight.directDiffuse += ( 1.0 - clearcoatDHR ) * irradiance * BRDF_Diffuse_Lambert( material.diffuseColor );',
    '{float wr=dot(geometry.normal,directLight.direction);vec3 wv=vec3(.42,.2,.12);vec3 sss=directLight.color*clamp((vec3(wr)+wv)/(1.+wv),0.,1.);\\n#ifndef PHYSICALLY_CORRECT_LIGHTS\\nsss*=PI;\\n#endif\\nreflectedLight.directDiffuse += ( 1.0 - clearcoatDHR ) * sss * BRDF_Diffuse_Lambert( material.diffuseColor );}'))};
  return[new THREE.MeshStandardMaterial({vertexColors:true,roughness:.86,metalness:0,envMapIntensity:.35,normalMap:PTX.clothN,normalScale:new THREE.Vector2(.35,.35),skinning:true}),skin,
    new THREE.MeshStandardMaterial({vertexColors:true,map:PTX.hair,alphaTest:.42,side:THREE.DoubleSide,roughness:.62,metalness:0,envMapIntensity:.28,skinning:true,morphTargets:true}),
    new THREE.MeshStandardMaterial({vertexColors:true,roughness:.05,metalness:0,envMapIntensity:1.1,skinning:true})]})();
const bodyMat3=PM;
""")
    r("const m=new THREE.SkinnedMesh(LOOKS[0].geo,bodyMat3);","const m=new THREE.SkinnedMesh(LOOKS[0].geo,PM);")
    r("m.visible=true;const g=LOOKS[look.g].geo;if(m.geometry!==g)m.geometry=g;",
      "m.visible=true;const LL=LOOKS[look.g],g=d<15*15?LL.geo:LL.lo;if(m.geometry!==g)m.geometry=g;")
    r("    applyPose(o.b,h.pose);\n","""    applyPose(o.b,h.pose);
    {const tt=game.time+(h.sd||0)*3.7,per=2.6+(((h.sd||0)*13)%3.4),ph=tt%per,bl=ph<.17?Math.sin(ph/.17*PI):0;m.morphTargetInfluences[0]=h.dead?.92:h.down>0?.6:bl;
      const sq=Math.floor(tt*.8+(h.sd||0));let ey=Math.sin(sq*12.9898)*.22,ex=Math.sin(sq*78.233)*.07-.02;
      if(d<9*9&&!c){const a=Math.atan2(cp.x-h.x,cp.z-h.z);ey=clamp(wrap(a-h.h-h.pose[NY]),-.55,.55);ex=clamp(-Math.atan2(cp.y-(h.y+1.64),Math.sqrt(d))*.6,-.3,.3)}
      o.b[16].rotation.set(ex,ey,0);o.b[17].rotation.set(ex,ey,0)}
""")
    return s
for f in sys.argv[1:]:
    s=open(f).read();s=patch(s);open(f,'w').write(s)
