import sys
# v52: realistic player character — full-resolution Rocketbox textures (2048 px colour + normal, roughness from the original
# specular maps) for the five player avatars on desktop, per-texel roughness on clothes/shoes, natural (less orange) skin tone
R = [
 # HD texture set for the player avatars (www/rb/hd/, converted from the original MIT Rocketbox TGAs); phones keep the small set
 ("function load(n){if(cache[n])",
  "const RBHD=new Set(['Male_Adult_08','Male_Adult_04','Male_Adult_01','Business_Male_02','Male_Adult_17']);\nfunction load(n){if(cache[n])"),
 ("const P={};for(const k in H.tex)P[k]=BASE+n+'_'+k+H.tex[k];",
  "const P={};for(const k in H.tex)P[k]=BASE+n+'_'+k+H.tex[k];if(RBHD.has(n)&&!window.__LITE&&!window.__ULTRA&&window.__WCQ!=='low'){for(const k of['head','head_n','head_r','body','body_n','body_r'])P[k]=BASE+'hd/'+n+'_'+k+'.jpg';A.hd=true}"),
 # skin material: head gets its own program with a natural skin tone
 ("const sk=(o)=>{const m=new THREE.MeshStandardMaterial(Object.assign({skinning:true,morphTargets:true,metalness:0,envMapIntensity:.3},o));m.onBeforeCompile=SKIN;m.customProgramCacheKey=()=>'rbskin2';return m};",
  "const sk=(o,hd)=>{const m=new THREE.MeshStandardMaterial(Object.assign({skinning:true,morphTargets:true,metalness:0,envMapIntensity:.3},o));m.onBeforeCompile=hd?SKINH:SKIN;m.customProgramCacheKey=()=>hd?'rbskinh':'rbskin2';return m};"),
 ("if(k==='head')return sk({map:tx(P,'head',true),normalMap:tx(P,'head_n'),normalScale:new THREE.Vector2(.7,.7),roughnessMap:tx(P,'head_r'),roughness:1});",
  "if(k==='head')return sk({map:tx(P,'head',true),normalMap:tx(P,'head_n'),normalScale:new THREE.Vector2(P.body_r?.9:.7,P.body_r?.9:.7),roughnessMap:tx(P,'head_r'),roughness:1,envMapIntensity:P.body_r?.4:.3},true);"),
 ("if(k==='body')return sk({map:tx(P,'body',true),normalMap:tx(P,'body_n'),normalScale:new THREE.Vector2(.75,.75),roughness:.86,envMapIntensity:.18});",
  "if(k==='body'){const r=tx(P,'body_r');return sk({map:tx(P,'body',true),normalMap:tx(P,'body_n'),normalScale:new THREE.Vector2(r?.95:.75,r?.95:.75),roughness:r?1:.86,roughnessMap:r,envMapIntensity:r?.32:.18})}"),
 ("גרסה 51 · 52 מכוניות אמיתיות חדשות · ", "גרסה 52 · דמות ריאליסטית HD · 52 מכוניות אמיתיות חדשות · "),
 ("textContent='גרסה 51 · עולם פתוח", "textContent='גרסה 52 · עולם פתוח"),
 ("vb.textContent='גרסה 51'", "vb.textContent='גרסה 52'"),
]
# natural skin tone for the head: pull the photo albedo's orange cast back a little before lighting
SKINH = ("const SKINH=sh=>{SKIN(sh);sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\\n"
         "{float l=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));diffuseColor.rgb=mix(vec3(l),diffuseColor.rgb,.84)*vec3(1.,.99,1.);}')};\n")
# sharper world on desktop: full anisotropic filtering on every world texture (roads, facades, ground at grazing angles)
ANISO = ("\n/* v52: max anisotropic filtering on desktop (runs after the world is built, again for streamed content) */\n"
         "if(!window.__LITE&&!window.__ULTRA&&window.__WCQ!=='low'){const AMX=Math.min(16,renderer.capabilities.getMaxAnisotropy()),K=['map','normalMap','roughnessMap','metalnessMap','aoMap','emissiveMap','bumpMap'],done=new WeakSet();"
         "const af=()=>{if(AMX<=1)return;scene.traverse(o=>{const ms=o.material;if(!ms)return;for(const m of Array.isArray(ms)?ms:[ms])for(const k of K){const t=m[k];if(!t||done.has(t))continue;done.add(t);"
         "if(t.anisotropy<AMX&&(t.image||t.isDataTexture)&&t.minFilter!==THREE.NearestFilter){t.anisotropy=AMX;t.needsUpdate=true}}})};setTimeout(af,9000);setTimeout(af,30000);setInterval(af,60000)}\n")
for fn in sys.argv[1:]:
    s = open(fn, encoding='utf8').read()
    for a, b in R:
        c = s.count(a); assert c == 1, (fn, c, a[:60]); s = s.replace(a, b)
    a = "function mats(P,M){"; assert s.count(a) == 1; s = s.replace(a, SKINH + a)
    a = "setTimeout(()=>{const seen={};for(const L of LOOKS)"; assert s.count(a) == 1; s = s.replace(a, ANISO + a)
    open(fn, 'w', encoding='utf8').write(s)
print('build42 ok')
