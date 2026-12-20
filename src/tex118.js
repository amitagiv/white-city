// ---------------------------------------------------------------- v118: no plain materials. Every mesh material that has no texture of its
// own (no map/normalMap/bumpMap) gets a world-space triplanar detail texture + normal (tools/tex/gen118.py: stucco, concrete, wood grain,
// brushed metal, fine grit, terrazzo), picked from its colour/metalness, so slabs, columns, kerbs, poles, boxes, furniture and walls that
// were flat colour now have surface. No UVs needed. Skips glass (transparent), lights/signs (emissive), car paint (clearcoat), skinned
// people, shader materials, vehicles (cars[].g, aircraft) and anything with userData.noTD. Scans the scene at start and every few seconds
// for new materials (interiors, streamed props). Off on ULTRA/MIN or ?notd. Debug window.__TD {n, cls}.
(()=>{if(!/[?&]td\b/.test(location.search)&&(window.__ULTRA||window.__MIN||window.__MOB||window.__LITE)||/[?&]notd/.test(location.search))return;// v118: desktop only, Even Yehuda's own materials (a whole-scene pass crashed the test GPU)
  const L=new THREE.TextureLoader(),B=(window.__MODEL_BASE||'')+'tex/ey/',AN=Math.min(window.__MOB?4:8,renderer.capabilities.getMaxAnisotropy());
  // class: [file key, metres per repeat, colour amount, normal amount]
  const CL={st:['st',1.6,.15,.5],cc:['cc',2.2,.22,.6],wd:['wd',1.1,.45,.45],mt:['mt',.7,.18,.25],gr:['gr',.5,.16,.4],ms:['ms',1.4,.25,.3]};
  const TX={};const tex=k=>TX[k]||(TX[k]=['d','n'].map(s=>{const t=L.load(B+'det_'+k+'_'+s+'.jpg');t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=AN;return t}));
  const hsl={h:0,s:0,l:0};
  const pick=m=>{if(m.userData&&m.userData.tdCls)return m.userData.tdCls;if((m.metalness||0)>.5)return'mt';
    if(m.vertexColors)return'st';m.color.getHSL(hsl);const h=hsl.h*360;
    if(h>=14&&h<=48&&hsl.s>.22&&hsl.l<.62&&hsl.l>.08)return'wd';if(hsl.l>.62)return'st';if(hsl.l<.1)return'gr';return'cc'};
  const VS=`
#include <worldpos_vertex>
{vec4 tdW=vec4(transformed,1.);vec3 tdN=objectNormal;
#ifdef USE_INSTANCING
tdW=instanceMatrix*tdW;tdN=mat3(instanceMatrix)*tdN;
#endif
tdW=modelMatrix*tdW;vTdP=tdW.xyz;vTdN=normalize(mat3(modelMatrix)*tdN);}`;
  const apply=(m,c)=>{const C=CL[c],[td,tn]=tex(C[0]),ob=m.onBeforeCompile,ok=m.customProgramCacheKey;const sc=(1/C[1]).toFixed(4);
    m.customProgramCacheKey=function(){return(ok?ok.call(this):'')+'|td118'+c};
    m.onBeforeCompile=function(sh,r){if(ob)ob.call(this,sh,r);sh.uniforms.tdM={value:td};sh.uniforms.tdNm={value:tn};
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vTdP;varying vec3 vTdN;').replace('#include <worldpos_vertex>',VS);
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vTdP;varying vec3 vTdN;uniform sampler2D tdM,tdNm;\nvec3 tdBw;vec3 tdQ;')
      .replace('#include <map_fragment>',`#include <map_fragment>
 tdBw=abs(vTdN);tdQ=vTdP*${sc};vec2 tdUv=tdBw.y>.6?tdQ.xz:(tdBw.x>tdBw.z?tdQ.zy:tdQ.xy);
 diffuseColor.rgb*=1.+(texture2D(tdM,tdUv).r-.5)*${(C[2]*2).toFixed(3)}*(1.-smoothstep(35.,110.,length(vTdP-cameraPosition)));`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 {vec3 t=texture2D(tdNm,tdUv).xyz*2.-1.;vec3 d=tdBw.y>.6?vec3(t.x,0.,t.y):(tdBw.x>tdBw.z?vec3(0.,t.y,t.x):vec3(t.x,t.y,0.));
  float tdF=1.-smoothstep(20.,70.,length(vViewPosition));normal=normalize(normal+normalize((viewMatrix*vec4(d,0.)).xyz+1e-6)*length(d.xy+d.z)*${C[3].toFixed(3)}*faceDirection*tdF);}`)};
    m.needsUpdate=true};
  const seen=new WeakSet(),TD=window.__TD={n:0,cls:{},apply};
  const ok=m=>{if(!m||seen.has(m))return false;seen.add(m);
    if(!(m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial))return false;
    if(m.map||m.normalMap||m.bumpMap||m.alphaMap||m.skinning||m.wireframe)return false;
    if(m.transparent&&m.opacity<.92)return false;if(m.clearcoat>0)return false;if(m.userData&&m.userData.noTD)return false;
    if(m.emissive&&m.emissiveIntensity>0&&(m.emissive.r+m.emissive.g+m.emissive.b)>.06)return false;return true};
  const skipRoots=()=>{const s=new Set();try{for(const c of (typeof cars!=='undefined'?cars:[]))if(c&&c.g)s.add(c.g)}catch(e){}
    try{const V=window.__veh;if(V&&V.LIST)for(const v of V.LIST){const g=v.m&&(v.m.G||v.m.g);if(g)s.add(g)}}catch(e){}return s};
  const walk=(o,S)=>{if(S.has(o)||o.isSkinnedMesh||(o.userData&&o.userData.noTD))return;
    if(o.isMesh&&!o.isSkinnedMesh){const ms=Array.isArray(o.material)?o.material:[o.material];for(const m of ms)if(ok(m)){const c=pick(m);apply(m,c);TD.n++;TD.cls[c]=(TD.cls[c]||0)+1}}
    const ch=o.children;for(let i=0;i<ch.length;i++)walk(ch[i],S)};
  const scan=()=>{try{for(const O of [window.__N3,window.__EYMATS])if(O)for(const k in O){const v=O[k];for(const m of (Array.isArray(v)?v:[v]))if(m&&m.isMaterial&&ok(m)){const c=pick(m);apply(m,c);TD.n++;TD.cls[c]=(TD.cls[c]||0)+1}}}catch(e){console.warn('TD',e)}};
  // Karaso and friends: tell the scan what the main plain surfaces are made of
  try{const N3=window.__N3||{},U=(m,c)=>{if(m)m.userData.tdCls=c};U(N3.k_wh,'st');U(N3.k_lid,'st');U(N3.k_rail,'mt')}catch(e){}
  let k=0;setTimeout(function f(){scan();k++;setTimeout(f,k<20?4000:10000)},2500)})();
