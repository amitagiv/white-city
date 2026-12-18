/* ---------- materials ---------- */
const UT={value:0};           // shared animation clock for wind / water
const UG={value:0};           // interior glow strength
const vc=o=>new THREE.MeshStandardMaterial(Object.assign({vertexColors:true,roughness:.86,metalness:0,envMapIntensity:.42},o));
const mk=(c,o)=>new THREE.MeshStandardMaterial(Object.assign({color:C(c),roughness:.8,metalness:0,envMapIntensity:.42},o));
function glowMat(o){const m=vc(o);m.onBeforeCompile=s=>{s.uniforms.uG=UG;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uG;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*uG;')};return m}
function windy(m,amt){m.onBeforeCompile=s=>{s.uniforms.uT=UT;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;').replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat wp=uT*1.5+instanceMatrix[3].x*.31+instanceMatrix[3].z*.17;float wk=max(0.,position.y-1.6)*'+amt.toFixed(3)+';transformed.x+=(sin(wp)+.5*sin(wp*2.3+position.z*2.))*wk;transformed.z+=(cos(wp*.8)+.4*sin(wp*2.9+position.x*2.))*wk*.7;\n#endif')};return m}

