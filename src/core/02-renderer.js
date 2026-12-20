/* ---------- renderer ---------- */
const canvas=$('view');
/* round world: built-in materials bend the scene down with distance from the camera once you are high up (planet ~40 km around) */
THREE.ShaderChunk.project_vertex=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_INSTANCING
mvPosition = instanceMatrix * mvPosition;
#endif
vec4 wcW = modelMatrix * mvPosition;
vec2 wcD = wcW.xz - cameraPosition.xz;
wcW.y -= dot( wcD, wcD ) * 0.0000785 * smoothstep( 250.0, 3000.0, cameraPosition.y );
mvPosition = viewMatrix * wcW;
gl_Position = projectionMatrix * mvPosition;`;
/* v111: less flat ambient fill from the sky probe -> deeper shade sides, more depth */
THREE.ShaderChunk.envmap_physical_pars_fragment=THREE.ShaderChunk.envmap_physical_pars_fragment.replace('return PI * envMapColor.rgb * envMapIntensity;','return PI * envMapColor.rgb * envMapIntensity * 0.72;');


if(window.__MT0==='1'){const ND=Object.getOwnPropertyDescriptor(THREE.Texture.prototype,'needsUpdate'),SH=new WeakMap();
  const shrink=t=>{if(t.isDataTexture||t.isCubeTexture||t.isVideoTexture||t.isCompressedTexture||t.isRenderTargetTexture||t.isDepthTexture)return;
    const im=t.image;if(!im||Array.isArray(im)||im.data)return;
    if(t.__wcDst&&im===t.__wcDst){const s=t.__wcSrc&&t.__wcSrc.deref&&t.__wcSrc.deref();if(s&&s.width)try{im.getContext('2d').drawImage(s,0,0,im.width,im.height)}catch(e){}return}
    const w=im.width,h=im.height;if(!w||!h)return;const M=im.__wcKeep?1024:Math.min(512,window.__TEXMAX||512);if(Math.max(w,h)<=M)return;
    let c=SH.get(im);if(!c){try{c=wcShrinkImg(im,M)}catch(e){return}SH.set(im,c)}
    if(typeof HTMLCanvasElement!=='undefined'&&im instanceof HTMLCanvasElement&&typeof WeakRef!=='undefined'){t.__wcSrc=new WeakRef(im);t.__wcDst=c}
    t.image=c};
  Object.defineProperty(THREE.Texture.prototype,'needsUpdate',{configurable:true,get:ND&&ND.get,set(v){if(v===true)try{shrink(this)}catch(e){}ND.set.call(this,v)}})}
function wcShrinkImg(im,M){const s=M/Math.max(im.width,im.height),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*s));c.height=Math.max(1,Math.round(im.height*s));c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c}
if(window.__LITE){const L0=THREE.TextureLoader.prototype.load;THREE.TextureLoader.prototype.load=function(url,onLoad,onP,onE){return L0.call(this,url,t=>{const im=t.image;const hd=/\/hd\//.test(url),M=hd?1024:(window.__TEXMAX||512);if(im&&im.width&&Math.max(im.width,im.height)>M){t.image=wcShrinkImg(im,M);t.needsUpdate=true}if(hd&&t.image)t.image.__wcKeep=1;if(onLoad)onLoad(t)},onP,onE)}}
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.outputEncoding=THREE.sRGBEncoding;
if(window.__LITE||window.__MOB){try{THREE.ShaderChunk.tonemapping_pars_fragment=THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',
  'vec3 CustomToneMapping( vec3 color ) { vec3 c=color*toneMappingExposure*.93; c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.); c=c*1.12/(1.+.12*c*c); float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(c,c*vec3(1.02,1.,.97),smoothstep(.35,.95,l)); c=mix(c,c*vec3(.96,1.,1.05),1.-smoothstep(0.,.32,l)); c=(c-.45)*1.07+.45;/* v129: neutral, like the PC grade */ return clamp(c,0.,1.); }');
  window.__wcNoPost=function(){if(window.__wcNP)return;window.__wcNP=1;renderer.toneMapping=THREE.CustomToneMapping;renderer.toneMappingExposure=1.05;
  const vg=document.createElement('div');vg.style.cssText='position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 60%,rgba(0,0,0,.22) 100%)';canvas.insertAdjacentElement('afterend',vg)};if(window.__LITE)window.__wcNoPost()}catch(e){}}
renderer.shadowMap.enabled=!window.__ULTRA;renderer.shadowMap.type=THREE.PCFShadowMap;// v112: PCF honours shadow.radius (PCFSoft ignores it in r128)
const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(62,1,.25,1100);
scene.fog=new THREE.Fog(0xbfd8e0,120,620);
window.__MAC=/Mac/.test(navigator.platform||'')&&!(navigator.maxTouchPoints>1);let pr=window.__WCQ==='med'?Math.min(window.devicePixelRatio||1,1.15):window.__WCQ==='max'?Math.min((window.devicePixelRatio||1)*1.5,2.6):Math.min(window.devicePixelRatio||1,window.__MIN?.85:window.__LITE?1:window.__MAC?1.2:1.6);
let VPW=0,VPH=0;function vpSize(){let w=0,h=0;try{const r=canvas.getBoundingClientRect();w=Math.round(r.width);h=Math.round(r.height)}catch(e){}if(!(w>1&&h>1)){w=window.innerWidth;h=window.innerHeight}return[Math.max(1,w),Math.max(1,h)]}
function resize(){const[w,h]=vpSize();VPW=w;VPH=h;renderer.setPixelRatio(pr);renderer.setSize(w,h,false);if(typeof postResize==="function")postResize();camera.aspect=w/h;camera.updateProjectionMatrix()}
window.addEventListener('resize',resize);resize();{const later=()=>{resize();setTimeout(resize,120);setTimeout(resize,450);setTimeout(resize,1000)};window.addEventListener('orientationchange',later);document.addEventListener('fullscreenchange',later);document.addEventListener('webkitfullscreenchange',later);if(window.visualViewport)visualViewport.addEventListener('resize',later)}

