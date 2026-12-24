/* ---------- weathering: world-space grime, stains, rain streaks and tone variation so surfaces stop looking brand-new and repeated ---------- */
const WNOISE=`varying vec3 vWP;
float wh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float wn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(wh(i),wh(i+vec3(1.,0.,0.)),f.x),mix(wh(i+vec3(0.,1.,0.)),wh(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(wh(i+vec3(0.,0.,1.)),wh(i+vec3(1.,0.,1.)),f.x),mix(wh(i+vec3(0.,1.,1.)),wh(i+vec3(1.,1.,1.)),f.x),f.y),f.z);}
float wf(vec3 p){return wn(p)*.5+wn(p*2.03)*.25+wn(p*4.1)*.125+wn(p*8.3)*.0625;}`;
const WCODE=[
// 0 facades: tone variation per building area, rain streaks under ledges, dirty base
`float g1=wf(vWP*vec3(.05,.025,.05));float st=wn(vec3(vWP.x*2.3+vWP.z*2.3,vWP.y*.09,7.));float db=1.-smoothstep(.1,1.8,vWP.y+wn(vWP*1.3)*.4);
 float wk=(.86+.26*g1)*(1.-.16*smoothstep(.5,.95,st)*smoothstep(1.,5.,vWP.y))*(1.-.33*db);diffuseColor.rgb*=wk;wR=.18*db+.1*(1.-g1);`,
// 1 sidewalks: stains, chewing-gum dots, worn paths
`float s1=wf(vWP*vec3(.32,0.,.32)+3.);float gm=step(.992,wh(floor(vWP*vec3(9.,0.,9.))))*.35;float mac=wf(vWP*.03);
 diffuseColor.rgb*=(.9+.17*mac)*(1.-.2*smoothstep(.56,.82,s1))*(1.-gm);wR=.05*(1.-s1);`,
// 2 asphalt: oil stains, bleached worn patches, darker fresh patches, wet-ish smooth spots
`float s2=wf(vWP*vec3(.18,0.,.18));float s3=wf(vWP*vec3(.9,0.,.9)+11.);float mac=wf(vWP*.02+5.);
 float oil=smoothstep(.6,.8,s3)*.28;float worn=smoothstep(.45,.7,s2)*.12;diffuseColor.rgb*=(.88+.2*mac)*(1.-oil)*(1.+worn);wR=-.25*oil;`,
// 3 generic painted surfaces: gentle tone variation and dirty base
`float g1=wf(vWP*.05+2.);float db=1.-smoothstep(.1,1.2,vWP.y+wn(vWP*1.7)*.3);diffuseColor.rgb*=(.92+.14*g1)*(1.-.2*db);wR=.1*db;`];
function weather(m,kind){if(kind===1||kind===2)return WALLX.apply(m,kind===1?6:5);if(kind===0||kind===3)return WALLX.apply(m,kind?2:3,{keep:1,base:1,ns:kind?.6:1});// v167: walls and painted parts of every town take the shared wall maps (cheaper than the old noise)
  const ob=m.onBeforeCompile;m.customProgramCacheKey=()=>'weather'+kind+(ob?ob.toString().length:0);
  m.onBeforeCompile=s=>{if(ob)ob(s);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;').replace('#include <fog_vertex>','#include <fog_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+WNOISE).replace('#include <map_fragment>','#include <map_fragment>\nfloat wR=0.;{'+WCODE[kind]+'}').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+wR,.04,1.);')};
  return m}
