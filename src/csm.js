/* v145: sun light with depth. One shadow atlas (2x2 tiles) instead of one map over 150 m:
   tile 0 = 28 m in front of you (v170: 1.4 cm fine on PC, 4 cm on phones), tile 1 = 140 m (phones 192 m), tile 2 = 700 m (houses, trees and hills far away throw shadows too; redrawn
   every few frames), tile 3 = "sky map": how high everything stands around each spot, seen from above and blurred, which darkens the sky light
   under trees, beside walls and between houses. All built-in lit materials read it through getShadow() / lights_fragment_end, no extra texture units. */
const CSM=(()=>{
const LO_=!!(window.__LITE||window.__MOB)&&!/[?&]pp\b/.test(location.search)/* ?lite&pp = PC picture (tests) */,S=sun.shadow,R0=LO_?16:14,RAT=LO_?6:5/* whole numbers: the tiles share one texel grid */,DS=700,FAR=1500,HR=112,HH=300,U=new Float32Array(16);
// phones: no 896 m tile (it would push the whole town's geometry to the GPU at once)
const FARC=!LO_||/[?&]csmfar\b/.test(location.search);const EV1=LO_?4:3,EV2=60,EVH=240;let fr=0,list=[0,1],first=true,C=[0,0,0],C1=null,C2=null,HC=null,hNew=null;const Z=[0,0,0],hooks=[];
const HN=LO_?256:512;// one camera object per tile: three only re-sends camera uniforms when the camera object changes
const cams=[0,1,2].map(k=>{const R=R0*Math.pow(RAT,k),c=new THREE.OrthographicCamera(-R,R,R,-R,1,FAR);return c});S.camera=cams[0];
const top=new THREE.OrthographicCamera(-HR,HR,HR,-HR,0,HH);top.up.set(0,0,-1);
const V4=THREE.Vector4,VP=[new V4(0,0,1,1),new V4(1,0,1,1),new V4(0,1,1,1),new V4(1,1,.5,.5),new V4(1,1.5,.5,.5)],EXT=new THREE.Vector2(2,2),sc_=new V4(),pm=new THREE.Matrix4(),tv=new THREE.Vector3();
S.getFrameExtents=()=>{fr++;list=[0];if(first||!S.map||fr%EV1===0||(C1&&Math.hypot(C[0]-C1[0],C[1]-C1[1])>(LO_?20:14)))list.push(1);
  if(fr%300===1)scan();
  if(FARC&&(first||!S.map||fr%EV2===0||(C2&&Math.hypot(C[0]-C2[0],C[1]-C2[1])>40)))list.push(2);
  if(first||!S.map||fr%EVH===30||(HC&&Math.hypot(HX-HC[0],HZ-HC[1])>25&&!hNew))list.push(3);
  if(!S.map)RN.C=null;if(RN.only)list=[4];else if(rnDue())list.push(4);
  const T=S.mapSize.x;if(S.map){S.map.scissorTest=true;S.map.scissor.set(0,0,list[1]===1?2*T:T,T)}first=!S.map;return EXT};
S.getViewportCount=()=>list.length;S.getViewport=i=>VP[list[i]];
let HX=0,HZ=0,HY=0;
// v163: tile 4 (the last free quarter) = the rain map: what stands over every spot within 20 m of the camera, 4-10 cm fine, redrawn as you move. Only while it
// rains. It does not need the sun's shadows: when they are off (slow computers) it is drawn on its own. Cars and people are left out (they move; rain.js knows the cars as boxes).
const RR=20,RN={on:false,only:false,C:null,t:0,u:new THREE.Vector4(),hid:[],lead:[0,0]},rcam=new THREE.OrthographicCamera(-RR,RR,RR,-RR,0,HH);rcam.up.set(0,0,-1);
const rnDue=()=>{if(!RN.on)return false;const x=camera.position.x+RN.lead[0],z=camera.position.z+RN.lead[1],n=performance.now();return !RN.C||Math.hypot(x-RN.C[0],z-RN.C[1])>(RN.lead[2]?6:2.5)||n-RN.t>1500};
const rnBack=()=>{for(const o of RN.hid)o.visible=true;RN.hid.length=0;if(RN.gl){delete RN.gl.enable;RN.gl=null;const s=renderer.state;s.disable(2884);s.enable(2884)}};
// the shadow pass draws only the faces turned away from the light, which leaves out every roof that is a single sheet: in this tile both sides count
const both=()=>{const g=renderer.getContext(),e=g.enable;renderer.state.enable(2884);g.disable(2884);g.enable=function(k){if(k!==2884)e.call(g,k)};RN.gl=g};
{const sm=renderer.shadowMap,r0=sm.render;sm.render=function(a,b,c){try{r0.call(sm,a,b,c)}finally{for(const o of PF)o[0].geometry=o[1];PF.length=0}
  // asked for by rainMap(): three can only draw a depth map in the middle of a render call, so it is done here, in the next one of the scene
  if(RN.want&&b===scene){RN.want=false;const e=sm.enabled,n=sm.needsUpdate,u=sm.autoUpdate;RN.only=true;const sa=S.autoUpdate;S.autoUpdate=sm.enabled=sm.autoUpdate=true;try{r0.call(sm,[sun],b,c)}finally{RN.only=false;S.autoUpdate=sa;sm.enabled=e;sm.needsUpdate=n;sm.autoUpdate=u}}
  if(RN.gl)rnBack()}}
// instanced props are never frustum-culled by three: skip the ones outside the tile being drawn
const PF=[];let SC=[];const im4=new THREE.Matrix4(),iv=new THREE.Vector3();
function scan(){SC=SC.filter(q=>q.m.parent);const have=new Set(SC.map(q=>q.m));for(const m of scene.children){if(!m.isInstancedMesh||!m.castShadow||m.frustumCulled||have.has(m)||m.instanceMatrix.usage!==THREE.StaticDrawUsage||!m.count)continue;
  let s=m.userData.sph;if(!s){const g=m.geometry;if(!g.boundingSphere)g.computeBoundingSphere();const b=new THREE.Box3(),gr=g.boundingSphere.radius+g.boundingSphere.center.length();let k=1;for(let i=0;i<m.count;i++){m.getMatrixAt(i,im4);iv.setFromMatrixPosition(im4);if(iv.y<-50)continue;b.expandByPoint(iv);k=Math.max(k,im4.getMaxScaleOnAxis())}if(b.isEmpty())continue;s=b.getBoundingSphere(new THREE.Sphere());s.radius+=gr*k}
  SC.push({m,s})}}
S.updateMatrices=(light,vi)=>{const k=list[vi],T=S.mapSize.x;
  if(k>=2){const v=VP[k];sc_.set(v.x*T,v.y*T,v.z*T,v.w*T);const st=renderer.state;st.setScissorTest(true);st.scissor(sc_);if(S.map&&!first)renderer.clear()}
  for(const f of hooks)f(k);
  // v172: people throw the shadow of their simple shape (same outline, a seventh of the triangles: hair strands and seams are not seen in a shadow)
  if(!PF.length&&typeof pool!=='undefined')for(const o of pool){const m=o.m,A=o._h&&m.visible&&m.castShadow&&RBX.cache[LOOKS[(o._lk||o._h.look).g].rbn];if(A&&A.far&&m.geometry===A.geo){PF.push([m,m.geometry]);m.geometry=A.far}}
  // v180: in the wide tiles (a texel is 7 cm and more) props throw the shadow of their next simpler shape; the tile around the player keeps the full one
  if(k>=1&&k<4&&typeof LODI!=='undefined')for(const q of LODI.SETS)if(q.o.cast)for(let l=0;l<2;l++){const m=q.im[l],g=q.geos[l+1];if(m&&m.visible&&m.geometry===q.geos[l]&&g!==m.geometry){PF.push([m,m.geometry]);m.geometry=g}}
  const c=k===4?rcam:k===3?top:cams[k];S.camera=c;
  if(k===4){both();const px=2*RR/(T*.5),x=Math.round((camera.position.x+RN.lead[0])/px)*px,z=Math.round((camera.position.z+RN.lead[1])/px)*px,y=camera.position.y-60;c.position.set(x,y+HH,z);c.lookAt(x,y,z);c.updateMatrixWorld();c.updateProjectionMatrix();RN.C=[x,z];RN.t=performance.now();RN.u.set(x,z,y,1);
    const hd=o=>{if(o&&o.visible){o.visible=false;RN.hid.push(o)}};for(const q of cars)hd(q.g);for(const o of scene.children)if(o.isSkinnedMesh||o.userData&&o.userData.norain)hd(o)}
  else if(k===3){top.position.set(HX,HY+HH-60,HZ);top.lookAt(HX,HY-60,HZ);top.updateMatrixWorld();top.updateProjectionMatrix();
    hNew=[HX,HZ,HY-60]}
  else{c.position.setFromMatrixPosition(light.matrixWorld);tv.setFromMatrixPosition(light.target.matrixWorld);c.lookAt(tv);c.updateMatrixWorld();
    if(k===0){S.matrix.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);S.matrix.multiply(c.projectionMatrix);S.matrix.multiply(c.matrixWorldInverse)}
    if(k===1)C1=C.slice();if(k===2)C2=C.slice()}
  pm.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);const FS=S.getFrustum();FS.setFromProjectionMatrix(pm);for(const q of SC)q.m.castShadow=q.m.visible&&FS.intersectsSphere(q.s);
  if(C1){const r=R0*RAT*2;U[8]=(C[0]-C1[0])/r;U[9]=(C[1]-C1[1])/r;U[10]=-(C[2]-C1[2])/(FAR-1)}
  if(C2){const r=R0*RAT*RAT*2;U[0]=(C[0]-C2[0])/r;U[1]=(C[1]-C2[1])/r;U[2]=-(C[2]-C2[2])/(FAR-1);U[3]=1}};
// ---- the sky map: raw heights (tile 3, left half) -> two blurred heights (tile 3, right half), one frame later
const q2=new THREE.Scene(),qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),qm=new THREE.Mesh(new THREE.PlaneGeometry(2,2));qm.frustumCulled=false;q2.add(qm);
const vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',PK='vec2 pk(float x){x=clamp(x,0.,.9999)*255.;return vec2(floor(x)/255.,fract(x));}float up(vec2 p){return (floor(p.x*255.+.5)+p.y)/255.;}\n';
const o={minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:false,stencilBuffer:false,generateMipmaps:false};let ra=null,rb_=null;
const mA=new THREE.ShaderMaterial({vertexShader:vs,depthTest:false,depthWrite:false,uniforms:{t:{value:null}},fragmentShader:'#include <packing>\nvarying vec2 v;uniform sampler2D t;'+PK+
  `float H(vec2 u){u=clamp(u,.002,.998);return 1.-unpackRGBAToDepth(texture2D(t,vec2(.5,.5)+u*.25));}
  void main(){float a=0.,b=0.,r0=fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.99,78.23)))*43758.5)*6.283;for(int i=0;i<20;i++){float f=(float(i)+.5)/20.,an=r0+float(i)*2.39996,s=sqrt(f);vec2 d=vec2(cos(an),sin(an))*s;a+=H(v+d*${(2.2/(2*HR)).toFixed(6)});b+=H(v+d*${(7/(2*HR)).toFixed(6)});}gl_FragColor=vec4(pk(a/20.),pk(b/20.));}`});
const mB=new THREE.ShaderMaterial({vertexShader:vs,depthTest:false,depthWrite:false,blending:THREE.NoBlending,uniforms:{t:{value:null},d:{value:new THREE.Vector2()}},fragmentShader:'varying vec2 v;uniform sampler2D t;uniform vec2 d;'+PK+
  'void main(){float a=0.,b=0.;for(int i=-3;i<=3;i++){vec4 c=texture2D(t,clamp(v+d*float(i),0.,1.));a+=up(c.xy);b+=up(c.zw);}gl_FragColor=vec4(pk(a/7.),pk(b/7.));}'});mA.blending=THREE.NoBlending;
function blurSky(){if(!hNew||!S.map)return;if(!ra){ra=new THREE.WebGLRenderTarget(HN,HN,o);rb_=new THREE.WebGLRenderTarget(HN,HN,o)}
  const T=S.mapSize.x,M=S.map,ac=renderer.autoClear,tm=renderer.toneMapping,pt=renderer.getRenderTarget(),au=renderer.shadowMap.autoUpdate;renderer.autoClear=false;renderer.toneMapping=THREE.NoToneMapping;renderer.shadowMap.autoUpdate=false;
  const go=(m,rt)=>{qm.material=m;renderer.setRenderTarget(rt);renderer.render(q2,qc)};
  mA.uniforms.t.value=M.texture;go(mA,ra);mB.uniforms.t.value=ra.texture;mB.uniforms.d.value.set(1/HN,0);go(mB,rb_);mB.uniforms.t.value=rb_.texture;mB.uniforms.d.value.set(0,1/HN);
  const v=M.viewport.clone();M.viewport.set(1.5*T,T,.5*T,.5*T);M.scissorTest=true;M.scissor.copy(M.viewport);go(mB,M);M.viewport.copy(v);
  renderer.setRenderTarget(pt);renderer.autoClear=ac;renderer.toneMapping=tm;renderer.shadowMap.autoUpdate=au;HC=hNew;hNew=null}
// ---- shaders
{const CH=THREE.ShaderChunk,s=CH.shadowmap_pars_fragment,i=s.indexOf('float getShadow('),j=s.indexOf('vec2 cubeToUV(');
// v170: real sun shadows. Every tile is read with a filter that weighs each texel by how much of it the 2-texel window covers, so edges are straight lines
// instead of stairs. Close up on PC the softness is that of the real sun (its disc is half a degree wide): sharp where a thing touches the ground,
// softer the further the light had to travel past it. Phones: the 9-sample filter only.
const ring=[[0,0],[1,0],[-1,0],[0,1],[0,-1],[.5,.5],[-.5,.5],[.5,-.5],[-.5,-.5]],disk=[...Array(16)].map((_,i)=>{const a=i*2.39996,q=Math.sqrt((i+.5)/16);return[Math.cos(a)*q,Math.sin(a)*q]}),v2=t=>`vec2(${t[0].toFixed(3)},${t[1].toFixed(3)})`,TXM=2*R0/2048;
CH.shadowmap_pars_fragment=s.slice(0,i)+`
 float wcT(sampler2D m,vec2 u,float z){return step(z,unpackRGBAToDepth(texture2D(m,u)));}
 // v182: G = how the depth of this surface changes across the map. Every sample is compared with the surface's own depth at that spot, so the safety distance
 // (it used to push shadows 4-6 cm away: a gap of light under every shoe and tyre) is down to half a centimetre
 vec2 wcG;float wcSl=0.;float wcC(sampler2D m,vec2 org,vec2 c,float z,float t,float k){vec2 u0=(org+c)*.5,x=u0/t-1.,j=floor(x),f=x-j,g=wcG*2.*k;j=(j+.5)*t;vec3 a=vec3(1.-f.x,1.,f.x);z+=dot(g,j-u0);float X=g.x*t,Y=g.y*t;
  return ((1.-f.y)*dot(a,vec3(wcT(m,j,z),wcT(m,j+vec2(t,0.),z+X),wcT(m,j+vec2(2.*t,0.),z+2.*X)))+dot(a,vec3(wcT(m,j+vec2(0.,t),z+Y),wcT(m,j+vec2(t),z+X+Y),wcT(m,j+vec2(2.*t,t),z+2.*X+Y)))+f.y*dot(a,vec3(wcT(m,j+vec2(0.,2.*t),z+2.*Y),wcT(m,j+vec2(t,2.*t),z+X+2.*Y),wcT(m,j+vec2(2.*t),z+2.*X+2.*Y))))*.25;}
 ${LO_?'':`float wcN(sampler2D m,vec2 u,float z,float t){vec2 g=wcG*2.;u*=.5;float n=0.,s=0.,d,o;${ring.map(q=>`d=unpackRGBAToDepth(texture2D(m,u+t*7.*${v2(q)}));o=step(d,z+dot(g,t*7.*${v2(q)})-.00001);n+=o;s+=o*d;`).join('')}
  if(n<.5)return wcC(m,vec2(0.),u*2.,z,t,1.);float r=clamp((z-s/n)*${(FAR*.0072/TXM/4096).toFixed(5)},.95*t,7.*t);return (${disk.map(q=>`wcT(m,u+r*${v2(q)},z+dot(g,r*${v2(q)}))`).join('+')})/16.;}`}
 float wcS2(sampler2D m,vec2 p,float z,float t){${FARC?'':'return 1.;'}vec2 c=p/${(RAT*RAT).toFixed(1)}+.5+wcSU[0].xy;vec2 e=abs(c-.5);float k=max(e.x,e.y);if(k>.49)return 1.;
  return mix(wcC(m,vec2(0.,1.),c,z+wcSU[0].z-.00025,t,${(RAT*RAT).toFixed(1)}),1.,smoothstep(.4,.49,k));}
 float wcS1(sampler2D m,vec2 p,float z,float t){vec2 c=p/${RAT.toFixed(1)}+.5+wcSU[2].xy;z+=wcSU[2].z;vec2 e=abs(c-.5);float k=max(e.x,e.y);if(k>.485)return wcS2(m,p,z-wcSU[2].z,t);
  float s=wcC(m,vec2(1.,0.),c,z-${LO_?'.00005':'.00002'},t,${RAT.toFixed(1)});if(k>.43)s=mix(s,wcS2(m,p,z-wcSU[2].z,t),smoothstep(.43,.485,k));return s;}
 float wcGS(sampler2D m,vec2 sz,float bias,float rad,vec4 q){
  vec2 p=q.xy/q.w-.5;float z=q.z/q.w;vec3 dx=dFdx(q.xyz),dy=dFdy(q.xyz);float dt=dx.x*dy.y-dx.y*dy.x;wcG=abs(dt)<1e-14?vec2(0.):vec2(dy.y*dx.z-dx.y*dy.z,dx.x*dy.z-dy.x*dx.z)/dt;float wl=max(length(wcG),1e-6);wcSl=wl*${(FAR/2/R0).toFixed(3)};wcG*=min(1.,${(9*2*R0/FAR).toFixed(5)}/wl);
  if(z>1.)return 1.;float t=.5/sz.x;vec2 e=abs(p);float k=max(e.x,e.y);
  if(k>.485)return wcS1(m,p,z,t);float s=${LO_?'wcC(m,vec2(0.),p+.5,z-.000008,t,1.);':'0.;{/* steep to the light: the 16 soft samples would show as blocks stretched along the surface, the area filter does not */float kS=smoothstep(1.3,2.4,wcSl);if(kS<1.)s=wcN(m,p+.5,z-.0000035,t);if(kS>0.)s=mix(s,wcC(m,vec2(0.),p+.5,z-.0000035,t,1.),kS);}'}if(k>.41)s=mix(s,wcS1(m,p,z,t),smoothstep(.41,.485,k));return s;}
 float getShadow(sampler2D m,vec2 sz,float bias,float rad,vec4 q){float l=wcGS(m,sz,bias,rad,q);
  #ifdef CLEARCOAT
  l*=1.-smoothstep(4.5,9.,wcSl);/* a car side the sun only grazes: no map can say which bit is lit */
  #endif
  return wcLS=mix(l,1.,wcSU[2].w);}
`+s.slice(j).replace(/#endif\s*$/,`
 #if NUM_DIR_LIGHT_SHADOWS > 0
 vec4 wcHt(vec2 g){return texture2D(directionalShadowMap[0],vec2(.75,.5)+(clamp(g,0.,${HN-1}.)+.5)/${HN*4}.);}
 // v148: shadow of the clouds (clouds.js draws it into the free quarter of tile 3)
 float wcCl(vec3 P){if(wcSU[3].w<.01)return 1.;vec2 u=(P.xz-wcSU[3].xy)*wcSU[3].z;u.x+=.5;u.y=u.y+.5;vec2 e=abs(u-.5);if(max(e.x,e.y)>.49)return 1.;return mix(1.,texture2D(directionalShadowMap[0],vec2(.75)+clamp(u,.004,.996)*.25).r,wcSU[3].w);}
 // sky visibility at a world position (1 = open sky)
 float wcSky(vec3 P){if(wcSU[1].w<.5)return 1.;vec2 u=vec2(P.x-wcSU[1].x,wcSU[1].y-P.z)/${(2*HR).toFixed(1)}+.5;vec2 e=abs(u-.5);float k=max(e.x,e.y);if(k>.49)return 1.;
  vec2 g=u*${HN}.-.5,f=fract(g);g=floor(g);const vec4 w=vec4(1.,1./255.,1.,1./255.);
  vec4 a=wcHt(g)*w,b=wcHt(g+vec2(1.,0.))*w,c=wcHt(g+vec2(0.,1.))*w,d=wcHt(g+vec2(1.,1.))*w;
  vec4 h=mix(mix(a,b,f.x),mix(c,d,f.x),f.y);vec2 H=vec2(h.x+h.y,h.z+h.w)*${HH.toFixed(1)}+wcSU[1].z-P.y;
  float o=max(H.y,0.)/7.*WCSK_A+max(H.x-.15,0.)/2.2*WCSK_B;return mix(max(1./(1.+o),.44),1.,smoothstep(.38,.49,k));}
 #endif
#endif
`);
CH.shadowmap_pars_fragment='float wcLS=1.;\n#define WCSK_A .6\n#define WCSK_B .2\nuniform vec4 wcSU[4];\n'+CH.shadowmap_pars_fragment;
CH.shadowmask_pars_fragment=CH.shadowmask_pars_fragment;
{const a='getShadow( directionalShadowMap[ i ]',f=CH.lights_fragment_begin,i=f.indexOf(a);if(i<0)console.warn('cloud shadow hook');else CH.lights_fragment_begin=f.slice(0,i)+'(wcLS=wcCl(cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz)*'+f.slice(i).replace(/vDirectionalShadowCoord\[ i \] \)/,'vDirectionalShadowCoord[ i ] ))')}
CH.lights_fragment_end=`#if defined( USE_SHADOWMAP ) && defined( RE_IndirectDiffuse ) && ! defined( WCIN )
#if NUM_DIR_LIGHT_SHADOWS > 0
 {float wv=wcSky(cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz);
 #ifdef WCLEAF
 wv=mix(wv,1.,.7)*1.75;
 #endif
irradiance*=wv;iblIrradiance*=wv;
 #if defined( RE_IndirectSpecular )
 radiance*=mix(1.,wv,.8);
 #ifdef WCLEAF
 radiance*=.12;reflectedLight.directSpecular*=.3;// no white sky glint on crown edges
 #endif
 #endif
 }
#endif
#endif
`+CH.lights_fragment_end;
for(const k of['standard','physical','phong','lambert','shadow','toon']){const l=THREE.ShaderLib[k];if(l)l.uniforms.wcSU={value:U}}}
return window.__CSM={U,hooks,RN,RR,HH,
  // the rain map on its own, for when the sun throws no shadows
  rainMap(){const sm=renderer.shadowMap;if(RN.on&&!(S.autoUpdate&&sun.castShadow&&sm.enabled&&sm.autoUpdate)&&rnDue())RN.want=true},
  // v164: shadows off without a single new shader (switching castShadow recompiles everything): the sun tiles are wiped to "lit everywhere" and no longer drawn
  mute(b){if(S.autoUpdate===!b)return;S.autoUpdate=!b;if(!b){first=true;C1=C2=null;return}
    const T=S.mapSize.x,M=S.map,R=renderer,pt=R.getRenderTarget(),cc=R.getClearColor(new THREE.Color()).clone(),ca=R.getClearAlpha(),st=M.scissorTest,sc=M.scissor.clone();R.setClearColor(0xffffff,1);M.scissorTest=true;
    for(const q of[[0,0,2*T,T],[0,T,T,T]]){M.scissor.set(...q);R.setRenderTarget(M);R.clear()}M.scissorTest=st;M.scissor.copy(sc);R.setClearColor(cc,ca);R.setRenderTarget(pt)},
  R1:R0*RAT,RAT,R:R0*RAT*RAT,snap:()=>R0*RAT*RAT*2/S.mapSize.x,D:DS,
  // called from updateSky with the shadow centre in light space
  set(u,w,d){C=[u,w,d]},
  frame(px,pz,on){HX=px;HZ=pz;HY=groundY(px,pz);blurSky();if(HC){U[4]=HC[0];U[5]=HC[1];U[6]=HC[2]}U[7]=HC&&on?1:0;U[11]=.5*nightF/* under street lamps the moon's shadow is faint */}}
})();
