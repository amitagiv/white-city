/* v161 CRH = the damage field: a few holes, dents and scrape lines in world space, read by the shaders of the materials that opted in (CRH.tag).
   A garden wall, fence or railing can so break or bend at any spot although it is one big merged mesh or an instanced module, without touching geometry.
   H: broken boxes (fragments discarded, with a jagged edge); B: bends (vertices pushed sideways, more towards the top); S: scrapes (bare metal, glowing while hot).
   src/crashw.js decides what is hit and writes the nearest entries here; with nothing damaged the loops end at once. */
const CRH=(()=>{const LO=!!(window.__LITE||window.__MOB),NH=LO?4:10,NB=LO?4:8,NS=LO?3:6;
  const H=new Float32Array(NH*8).fill(0),B=new Float32Array(NB*8).fill(0),S=new Float32Array(NS*8).fill(0),N=new Float32Array(3);
  const VD=`#ifdef WCHOLE
varying vec3 vHoW;uniform vec4 wcBe[${NB*2}];uniform vec3 wcHn;
#endif
`,VI=`#ifdef WCHOLE
{mat4 hM=modelMatrix;
#ifdef USE_INSTANCING
hM=modelMatrix*instanceMatrix;
#endif
vec4 hw=hM*vec4(transformed,1.);
if(wcHn.y>.5){vec3 ho=vec3(0.);for(int i=0;i<${NB};i++){if(float(i)>=wcHn.y)break;vec4 a=wcBe[i*2],b=wcBe[i*2+1];float q=length(hw.xz-a.xz)/a.w;if(q>=1.)continue;float f=1.-q;f=f*f*(3.-2.*f)*smoothstep(a.y-.02,a.y+b.w,hw.y);float wv=1.+.22*sin(hw.x*4.+hw.z*5.+hw.y*3.);ho+=vec3(b.x,-b.z,b.y)*f*wv;}
hw.xyz+=ho;transformed+=vec3(dot(hM[0].xyz,ho)/max(1e-6,dot(hM[0].xyz,hM[0].xyz)),dot(hM[1].xyz,ho)/max(1e-6,dot(hM[1].xyz,hM[1].xyz)),dot(hM[2].xyz,ho)/max(1e-6,dot(hM[2].xyz,hM[2].xyz)));}
vHoW=hw.xyz;}
#endif
`,FD=`#ifdef WCHOLE
varying vec3 vHoW;uniform vec4 wcHo[${NH*2}];uniform vec4 wcSc[${NS*2}];uniform vec3 wcHn;
float hoH(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
#endif
`,FI=`#ifdef WCHOLE
if(wcHn.x>.5)for(int i=0;i<${NH};i++){if(float(i)>=wcHn.x)break;vec4 a=wcHo[i*2],b=wcHo[i*2+1];vec2 d=vHoW.xz-a.xy;float u=d.x*a.z+d.y*a.w,v=d.y*a.z-d.x*a.w;if(abs(v)>b.y||abs(u)>b.x+.02)continue;
float j=hoH(floor(vec3(u*3.4+20.,vHoW.y*5.,float(i))))*.26+hoH(floor(vec3(u*11.,vHoW.y*13.,7.)))*.06;if(abs(u)+j<b.x&&vHoW.y-j*.9>b.z&&vHoW.y<b.w)discard;}
#endif
`,FC=`#ifdef WCHOLE
float hoG=0.;if(wcHn.z>.5)for(int i=0;i<${NS};i++){if(float(i)>=wcHn.z)break;vec4 a=wcSc[i*2],b=wcSc[i*2+1];vec2 e=a.zw-a.xy,d=vHoW.xz-a.xy;float L=max(1e-4,dot(e,e)),t=clamp(dot(d,e)/L,0.,1.),r=length(d-e*t);if(r>.4)continue;
float y=abs(vHoW.y-b.x)/b.y;if(y>1.)continue;float al=t*sqrt(L),st=hoH(vec3(floor(vHoW.y*70.),floor(al*1.3),3.)),k=smoothstep(1.,.55,y)*step(.25,st)*(1.-smoothstep(.25,.4,r));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.42,.43)*(.6+.6*st),k*b.w);hoG=max(hoG,smoothstep(1.,.2,y)*b.z*(.75+.25*st)*(1.-smoothstep(.3,.4,r)));}
#endif
`,FE=`#ifdef WCHOLE
if(hoG>.005){float ho=smoothstep(.01,.3,hoG);gl_FragColor.rgb=mix(gl_FragColor.rgb*mix(vec3(1.),vec3(.34,.24,.17),smoothstep(0.,.12,hoG)),mix(vec3(.62,.09,.005),vec3(3.4,1.15,.1),smoothstep(.1,.9,hoG)),ho);}
#endif
`;
  const SL=THREE.ShaderLib,uni=s=>{s.uniforms.wcHo={value:H};s.uniforms.wcBe={value:B};s.uniforms.wcSc={value:S};s.uniforms.wcHn={value:N}};
  for(const k of['standard','physical','lambert','phong']){const s=SL[k];if(!s)continue;s.vertexShader=VD+s.vertexShader.replace('#include <project_vertex>',VI+'#include <project_vertex>');
    s.fragmentShader=FD+s.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n'+FI).replace('#include <color_fragment>','#include <color_fragment>\n'+FC).replace('#include <tonemapping_fragment>',FE+'#include <tonemapping_fragment>');uni(s)}
  // shadows and the ambient-occlusion depth pass follow the damage (PC; phones keep the old shadow of a broken bay)
  if(!LO)for(const k of['depth']){const s=SL[k];s.vertexShader='#define WCHOLE\n'+VD+s.vertexShader.replace('vec4 mvPosition',VI+'vec4 mvPosition');s.fragmentShader='#define WCHOLE\n'+FD+s.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n'+FI);uni(s)}
  const tag=(...L)=>{for(const m of L)if(m&&!window.__ULTRA&&!window.__MIN&&!(m.defines&&m.defines.WCHOLE!==undefined)){m.defines=Object.assign({},m.defines||{},{WCHOLE:''});m.needsUpdate=true}};
  // small sets that a car can move must be drawn by LODI too (it only takes sets of 48 and more unless they have a draw distance)
  LODI.RULE.push(n=>n==='ac_unit'?280:n==='solar_heater'?420:n==='pylon_hv'?1e5:0);// v187: an air conditioner 280 m away is two pixels
  LODI.RULE.push(n=>/^(hydrant|trash_bag|bench_green)$/.test(n)?170:/^(elec_cabinet|recycling_point|crossing_|sign_|hoop_rail|traffic_light)/.test(n)?260:n==='guard_rail'?420:/^lamp_(led|walk|median)$/.test(n)?700:0);
  return{H,B,S,N,NH,NB,NS,tag,LO}})();window.__CRH=CRH;
