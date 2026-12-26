/* ---------- v175: reflections of what is really there (REFL, window.__REFL). One change in three's own lighting code, used by every material with the define WCREF:
   car paint, car glass, chrome, lamps, shop fronts, house windows. A mirrored ray R leaves the real point P of the surface and is answered by the best source:
     1. the picture itself (PC, WCREF 2): the ray is followed through the last picture (half size: colour + distance in alpha), so the car beside you, the kerb, you yourself
        appear where optics puts them, bent by the curve of the body;
     2. the sharp surroundings cube (cars.js draws it from the middle of the nearest car, without that car) read from P and not from its centre: the ray is cut with the
        ground and a street-wide ball first, so near things sit at the right place and move when you move;
     3. the blurred version of the same cube for rough surfaces.
   How much is reflected is Fresnel's law: little when you look straight at it, everything at a flat angle. Car glass (WCGLS) = two faces of clear glass over a tint.
   Phones: 2 and 3 only. ?noref = off. ---------- */
const REFL=(()=>{
const OFF=/[?&]noref\b/.test(location.search)||!renderer.capabilities.isWebGL2||!!window.__MIN,PCK=!OFF&&!!POST,CH=THREE.ShaderChunk,U=new Float32Array(24);
if(OFF)return{OFF:true,on(){},grab(){},swap(){},at:null,U};
let cube=null,pv=null,gm=null,vp=new THREE.Matrix4(),had=false;
// the same uniforms in every lit material (the arrays and textures are shared; three must not make copies of the textures)
const own=t=>{Object.defineProperty(t,'isTexture',{value:false});return t};
const LO=!!window.__LITE&&!PCK,SZ=LO?128:512,CT_={format:THREE.RGBAFormat,type:LO?THREE.UnsignedByteType:THREE.HalfFloatType,generateMipmaps:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter};
cube=new THREE.WebGLCubeRenderTarget(SZ,CT_);own(cube.texture);
if(PCK){pv=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,format:THREE.RGBAFormat,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:false,stencilBuffer:false});own(pv.texture)}
for(const k of['standard','physical'])Object.assign(THREE.ShaderLib[k].uniforms,{wcRF:{value:U},wcCB:{value:cube.texture}},PCK?{wcPV:{value:pv.texture}}:{});
CH.envmap_physical_pars_fragment+=`
#if defined(WCREF)&&defined(USE_ENVMAP)&&defined(ENVMAP_TYPE_CUBE_UV)
uniform vec4 wcRF[6];   // cube centre + ready | ground height, ball radius, picture march, sharpness | the last picture's camera
uniform samplerCube wcCB;
${PCK?'uniform sampler2D wcPV;':''}
vec3 wcRefl(vec3 V,vec3 N,float r,vec3 far){
  if(wcRF[0].w<.5)return far;
  vec3 R=inverseTransformDirection(normalize(mix(reflect(-V,N),N,r*r)),viewMatrix),P=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz,q=P-wcRF[0].xyz,D=R;
  float k=1.-smoothstep(9.,16.,length(q));
  if(k>0.){float b=dot(q,R),rd=wcRF[1].y*(1.+3.*max(R.y,0.)),t=-b+sqrt(max(b*b-dot(q,q)+rd*rd,0.));if(R.y<-.015)t=min(t,max(0.,(wcRF[1].x-P.y)/R.y));D=normalize(mix(R,normalize(q+R*t),k));}
  float sh=1.-smoothstep(.1,.2,r);vec3 c=vec3(0.);
  if(sh<1.)c=textureCubeUV(envMap,D,r).rgb;
  if(sh>0.)c=mix(c,textureCubeLodEXT(wcCB,D,r*wcRF[1].w).rgb,sh);
  c*=envMapIntensity;
#if WCREF>1
  float z=length(vViewPosition);if(wcRF[1].z>.5&&r<.24&&z<60.){mat4 M=mat4(wcRF[2],wcRF[3],wcRF[4],wcRF[5]);float s=.07+z*.006,l=0.;P+=inverseTransformDirection(N,viewMatrix)*(.015+z*.002);vec3 hc=vec3(0.);float hk=0.;
    for(int i=0;i<30;i++){float n=s;vec4 w=M*vec4(P+R*n,1.);if(w.w<.08)break;vec2 u=w.xy/w.w*.5+.5;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)break;float e=w.w-texture2DLodEXT(wcPV,u,0.).a,th=.32+.03*n;
      if(e>0.&&e<th+(n-l)){float A=l,B=n;vec2 h=u;for(int g=0;g<5;g++){float m=(A+B)*.5;vec4 x=M*vec4(P+R*m,1.);vec2 y=x.xy/x.w*.5+.5;if(x.w>texture2DLodEXT(wcPV,y,0.).a){B=m;h=y;}else A=m;}
        // a clean hit, or a ray that came in behind the edge of something about as thick as a person: then it shows the side we can see
        vec4 x=M*vec4(P+R*B,1.),g=texture2DLodEXT(wcPV,h,0.);float er=abs(x.w-g.a),ok=er<.05+B*.06?1.:1.-smoothstep(th*.7,th,min(er,e));if(ok>0.){if(er>=.05+B*.06&&e<er)g=texture2DLodEXT(wcPV,u,0.);
          vec2 f=smoothstep(vec2(0.),vec2(.1),h)*smoothstep(vec2(0.),vec2(.1),1.-h);hc=min(g.rgb,vec3(5.));hk=ok*f.x*f.y*(1.-smoothstep(.12,.24,r));break;}}
      l=n;s=n*1.16+.045;}
    c=mix(c,hc,hk);}
#endif
  return c;}
#endif
`;
const a0='radiance += getLightProbeIndirectRadiance( geometry.viewDir, geometry.normal, material.specularRoughness, maxMipLevel );',a1='clearcoatRadiance += getLightProbeIndirectRadiance( geometry.viewDir, geometry.clearcoatNormal, material.clearcoatRoughness, maxMipLevel );';
if(!CH.lights_fragment_maps.includes(a0)||!CH.lights_fragment_maps.includes(a1))console.warn('reflect hook');
CH.lights_fragment_maps=CH.lights_fragment_maps.replace(a0,`#if defined(WCREF)&&defined(ENVMAP_TYPE_CUBE_UV)\nwcRad=radiance=wcRefl(geometry.viewDir,geometry.normal,material.specularRoughness,getLightProbeIndirectRadiance(geometry.viewDir,geometry.normal,material.specularRoughness,maxMipLevel));\n#else\n${a0}\n#endif`)
  .replace(a1,`#if defined(WCREF)&&defined(ENVMAP_TYPE_CUBE_UV)\nclearcoatRadiance+=wcRefl(geometry.viewDir,geometry.clearcoatNormal,material.clearcoatRoughness,vec3(0.));if(wcRF[0].w<.5)${a1}\n#else\n${a1}\n#endif`);
// v185: cars had so much sky and sun on them that their colour was lost (Amit). Every shine on a car goes through wcGl: a share of it, and never brighter than a soft ceiling
CH.common+=`
#if defined(WCSX)&&WCSX>1&&WCSX<5
#define WCCAR
vec3 wcGl(vec3 c,float k,float m){c*=k;return c/(1.+max(c.r,max(c.g,c.b))/m);}
#endif
`;
CH.lights_fragment_maps+=`
#ifdef WCCAR
#if defined(USE_ENVMAP)&&defined(ENVMAP_TYPE_CUBE_UV)&&defined(RE_IndirectSpecular)
#if defined(WCREF)
wcRad=wcGl(wcRad,WCSX==4?.42:.72,WCSX==4?.55:1.1);radiance=wcRad;
#else
radiance=wcGl(radiance,WCSX==4?.42:.72,WCSX==4?.55:1.1);
#endif
#ifdef CLEARCOAT
clearcoatRadiance=wcGl(clearcoatRadiance,.30,.45);
#endif
#endif
#endif
`;
CH.lights_fragment_maps='#if defined(WCREF)&&defined(USE_ENVMAP)&&defined(ENVMAP_TYPE_CUBE_UV)\nvec3 wcRad=vec3(0.);\n#endif\n'+CH.lights_fragment_maps;
// what the ray met is already dark, wet or cloudy: the estimates of the other surfaces are not laid over it again
{const s=CH.lights_fragment_end,i=s.lastIndexOf('RE_IndirectSpecular(');const k=i<0?-1:s.lastIndexOf('\n',i)+1;if(k<1)console.warn('reflect end hook');else CH.lights_fragment_end=s.slice(0,k)+'#if defined(WCREF)&&defined(USE_ENVMAP)&&defined(ENVMAP_TYPE_CUBE_UV)\nif(wcRF[0].w>.5)radiance=wcRad;\n#endif\n'+s.slice(k)}
CH.lights_fragment_end+='\n#ifdef WCCAR\nreflectedLight.directSpecular=wcGl(reflectedLight.directSpecular,WCSX==4?.25:.5,WCSX==4?.7:.9);\n#endif\n';
CH.tonemapping_fragment=`#if defined(WCGLS)&&defined(WCREF)&&defined(USE_ENVMAP)&&defined(ENVMAP_TYPE_CUBE_UV)
{float nv=clamp(abs(dot(geometry.normal,geometry.viewDir)),0.,1.),F=.043+.957*pow(1.-nv,5.);F=2.*F/(1.+F);
#ifdef WCCAR
F*=.7;
#endif
float o=diffuseColor.a,a=1.-(1.-o)*(1.-F);vec3 S=radiance/max(envMapIntensity,.01)*F+min(reflectedLight.directSpecular,vec3(8.));
gl_FragColor=vec4(((reflectedLight.directDiffuse+reflectedLight.indirectDiffuse+totalEmissiveRadiance)*o*(1.-F)+S)/a,a);}
#endif
`+CH.tonemapping_fragment;
// copies of a material (dents, opened doors, lamps) keep it
for(const K of['MeshStandardMaterial','MeshPhysicalMaterial']){const p=THREE[K].prototype,c=p.copy;p.copy=function(s){c.call(this,s);const d=s.defines;if(d&&d.WCREF){this.defines.WCREF=d.WCREF;if(d.WCGLS)this.defines.WCGLS=1}return this}}
// a material joins when it gets the live cube
function on(m){if(m.userData.rf||!m.isMeshStandardMaterial)return;m.userData.rf=1;const g=/^(glass|car_glass)/.test(m.name||'')||m.userData.gls;if(!g&&!(m.clearcoat>.5)&&m.roughness>.4)return;m.defines=m.defines||{};m.defines.WCREF=PCK&&(g||m.clearcoat>.5||m.roughness<.2)?2:1;if(g)m.defines.WCGLS=1;m.needsUpdate=true}
// the last picture, half size, with the distance in alpha
function grab(P,pass){if(!PCK)return;const go=Q_.refl&&U[3]>.5;U[6]=0;if(!go)return;
  if(!gm)gm=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{t:{value:null},d:{value:null},nf:{value:new THREE.Vector2()}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:'varying vec2 v;uniform sampler2D t,d;uniform vec2 nf;void main(){float z=texture2D(d,v).x;gl_FragColor=vec4(min(texture2D(t,v).rgb,vec3(20.)),min(2.*nf.x*nf.y/(nf.y+nf.x-(z*2.-1.)*(nf.y-nf.x)),6e4));}'});
  const w=P.rt.width>>1,h=P.rt.height>>1;if(pv.width!==w||pv.height!==h)pv.setSize(w,h);const u=gm.uniforms;u.t.value=P.rt.texture;u.d.value=P.rt.depthTexture;u.nf.value.set(camera.near,camera.far);pass(gm,pv);
  vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);U.set(vp.elements,8);U[6]=1}
// the six new faces are finished: they change places with the ones in use, so no half-drawn mirror is ever seen
function swap(back,c,gy){const Pp=renderer.properties,gl=renderer.getContext();if(!had){renderer.setRenderTarget(cube,0);renderer.setRenderTarget(null)}
  const a=Pp.get(back),b=Pp.get(cube),ta=Pp.get(back.texture),tb=Pp.get(cube.texture);let t=ta.__webglTexture;ta.__webglTexture=tb.__webglTexture;tb.__webglTexture=t;for(const k of['__webglFramebuffer','__webglDepthbuffer']){t=a[k];a[k]=b[k];b[k]=t}
  renderer.state.bindTexture(gl.TEXTURE_CUBE_MAP,tb.__webglTexture);gl.generateMipmap(gl.TEXTURE_CUBE_MAP);gl.texParameteri(gl.TEXTURE_CUBE_MAP,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);had=true;
  U[0]=c.x;U[1]=c.y;U[2]=c.z;U[3]=1;U[4]=gy;U[5]=13;U[7]=LO?14:22}
return{OFF:false,LO,PCK,SZ,on,grab,swap,U,cube,get pv(){return pv}}})();window.__REFL=REFL;
