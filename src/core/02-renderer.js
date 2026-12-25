/* ---------- renderer ---------- */
const canvas=$('view');
/* round world: built-in materials bend the scene down with distance from the camera once you are high up (planet ~40 km around) */
/* v145: the shadow passes keep three's own projection. The patched chunk needs viewMatrix, which three never sends to depth materials, so since v40
   everything except skinned people collapsed to nothing in the sun's shadow map (no building, tree or car had a shadow). */
for(const k of['depth','distanceRGBA'])THREE.ShaderLib[k].vertexShader=THREE.ShaderLib[k].vertexShader.replace('#include <project_vertex>',THREE.ShaderChunk.project_vertex);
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
    let c=SH.get(im);c=c&&(c.deref?c.deref():c);if(!c){try{c=wcShrinkImg(im,M)}catch(e){return}SH.set(im,typeof WeakRef!=='undefined'?new WeakRef(c):c)}
    if(typeof HTMLCanvasElement!=='undefined'&&im instanceof HTMLCanvasElement&&typeof WeakRef!=='undefined'){t.__wcSrc=new WeakRef(im);t.__wcDst=c}
    t.image=c};
  Object.defineProperty(THREE.Texture.prototype,'needsUpdate',{configurable:true,get:ND&&ND.get,set(v){if(v===true)try{shrink(this)}catch(e){}ND.set.call(this,v)}})}
/* v131: phones keep no CPU copy of a texture once it is on the GPU. A texture uploaded and then left unchanged for 6 s swaps its canvas/ImageBitmap for a
   32 px thumbnail and keeps only a WeakRef to the real image, so images nothing else holds are freed (iPad emulation: ~440 MB of live canvases).
   Any later needsUpdate puts the real image back first (or rebuilds it from the shrink source); dispose() of a released texture keeps its GPU copy, so
   shared textures disposed by an interior still draw. Nothing changes on screen. Avatar textures (rb/, swept and reused by rbSweep) and anything uploaded inside an interior are never released. */
/* v154: PCs too. They kept every picture twice (page memory + graphics memory). */
if(typeof WeakRef!=='undefined'&&!/[?&]norel\b/.test(location.search)){const ND2=Object.getOwnPropertyDescriptor(THREE.Texture.prototype,'needsUpdate'),Q=[];let nRel=0,bRel=0;
  const isImg=im=>im&&!im.data&&!Array.isArray(im)&&((typeof HTMLCanvasElement!=='undefined'&&im instanceof HTMLCanvasElement)||(typeof ImageBitmap!=='undefined'&&im instanceof ImageBitmap)||(typeof OffscreenCanvas!=='undefined'&&im instanceof OffscreenCanvas));
  const restore=t=>{const r=t.__wcRel;if(!r)return;t.__wcRel=null;const im=r.deref();if(im){t.image=im;if(t.__wcRelD)t.__wcDst=im;return}const s=t.__wcSrc&&t.__wcSrc.deref&&t.__wcSrc.deref();if(s&&s.width){t.image=s;t.__wcDst=null}};const TL=THREE.TextureLoader.prototype.load;THREE.TextureLoader.prototype.load=function(){const t=TL.apply(this,arguments);if(t&&/(^|\/)rb\//.test(String(arguments[0])))t.__wcNoRel=1;return t};
  Object.defineProperty(THREE.Texture.prototype,'needsUpdate',{configurable:true,get:ND2&&ND2.get,set(v){if(v===true){try{restore(this);if(window.__wcAMX&&this.anisotropy<window.__wcAMX&&this.minFilter!==THREE.NearestFilter&&!this.isDataTexture)this.anisotropy=window.__wcAMX}catch(e){}}ND2.set.call(this,v)}});
  const D0=THREE.Texture.prototype.dispose;THREE.Texture.prototype.dispose=function(){if(this.__wcRel)return;return D0.call(this)};
  const CP=THREE.Texture.prototype.copy;THREE.Texture.prototype.copy=function(src){CP.call(this,src);if(src.__wcRel){this.__wcRel=src.__wcRel;this.__wcSrc=src.__wcSrc}return this};
  const OU=function(t){t=t||this;if(t.__wcNoRel||t.isRenderTargetTexture||t.isDataTexture||t.isCubeTexture||t.isVideoTexture||t.isCompressedTexture||t.isDepthTexture)return;
    if(window.__INT&&window.__INT.on){t.__wcNoRel=1;return}const im=t.image;if(!isImg(im)||im.width*im.height<128*128||im.__wcKeep)return;t.__wcQv=t.version;t.__wcQt=performance.now();Q.push(t)};Object.defineProperty(THREE.Texture.prototype,'onUpdate',{configurable:true,get(){return this.__wcOU||OU},set(v){this.__wcOU=v}});
  const thumb=im=>{const s=32/Math.max(im.width,im.height),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*s));c.height=Math.max(1,Math.round(im.height*s));try{c.getContext('2d').drawImage(im,0,0,c.width,c.height)}catch(e){}return c};
  setInterval(()=>{const now=performance.now();let k=0;for(let i=0;i<Q.length&&k<60;i++){const t=Q[i];if(now-t.__wcQt<6000)continue;Q[i]=null;
      if(t.__wcRel||t.version!==t.__wcQv||t.__wcNoRel)continue;const im=t.image;if(!isImg(im))continue;bRel+=im.width*im.height*4;t.__wcRel=new WeakRef(im);t.__wcRelD=t.__wcDst===im;if(t.__wcRelD)t.__wcDst=null;t.image=thumb(im);nRel++;k++}
    let j=0;for(let i=0;i<Q.length;i++)if(Q[i])Q[j++]=Q[i];Q.length=j;window.__wcREL={n:nRel,MB:Math.round(bRel/1e6),q:Q.length}},1500)}
function wcShrinkImg(im,M){const s=M/Math.max(im.width,im.height),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*s));c.height=Math.max(1,Math.round(im.height*s));c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c}
if(window.__LITE){const L0=THREE.TextureLoader.prototype.load;THREE.TextureLoader.prototype.load=function(url,onLoad,onP,onE){return L0.call(this,url,t=>{const im=t.image;const hd=/\/hd\//.test(url),M=hd?1024:(window.__TEXMAX||512);if(im&&im.width&&Math.max(im.width,im.height)>M){t.image=wcShrinkImg(im,M);t.needsUpdate=true}if(hd&&t.image)t.image.__wcKeep=1;if(onLoad)onLoad(t)},onP,onE)}}
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.outputEncoding=THREE.sRGBEncoding;
{try{THREE.ShaderChunk.tonemapping_pars_fragment=THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',
  'vec3 CustomToneMapping( vec3 color ) { vec3 c=color*toneMappingExposure*.93; float l0=max(dot(c,vec3(.2126,.7152,.0722)),1e-4),L=log2(l0);/* v176: like eyes: the shade opens, the brightest part keeps its colour (the PC does this for every part of the picture on its own, src/eyes.js) */ c*=exp2(max(0.,-1.6-L)*.13*smoothstep(-9.,-5.,L)-max(0.,L+.35)*.22); c=mix(c*.98,clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.),smoothstep(vec3(0.),vec3(.18),c));/* v172: the film curve halved everything dark, so shade was black; the dark end is a straight line now (black stays black, no haze) */ c=c*1.12/(1.+.12*c*c); float l=dot(c,vec3(.2126,.7152,.0722)); float mx=max(c.r,max(c.g,c.b)),s=(mx-min(c.r,min(c.g,c.b)))/max(mx,.001); c=mix(vec3(l),c,1.02+.3*(1.-s)*smoothstep(.04,.3,s)); c.b-=max(0.,c.b-.5*(c.r+c.g))*.45*(1.-smoothstep(.24,.46,s))*(1.-smoothstep(.3,.55,l)); c=c*1.055-.022*smoothstep(vec3(0.),vec3(.16),c);/* neutral, like the PC grade */ return clamp(c,0.,1.); }');
  window.__wcNoPost=function(){if(window.__wcNP)return;window.__wcNP=1;renderer.toneMapping=THREE.CustomToneMapping;renderer.toneMappingExposure=1.05;
  };window.__NOGOV=/[?&]nogov\b/.test(location.search);// tests: the frame-rate governor stays out of it
if(window.__LITE&&!/[?&]pp\b/.test(location.search))window.__wcNoPost()}catch(e){}}
renderer.shadowMap.enabled=!window.__ULTRA;renderer.shadowMap.type=THREE.PCFShadowMap;// v112: PCF honours shadow.radius (PCFSoft ignores it in r128)
const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(62,1,.25,1100);
scene._cp=camera.position;
/*@include src/shasync.js*/
camera.layers.enable(1);   // v139: layer 1 = coloured instanced things (3D fences, shutters, animals); it was only switched on by the AO pass, so phones and medium quality never drew them
scene.fog=new THREE.Fog(0xbfd8e0,120,620);
window.__MAC=/Mac/.test(navigator.platform||'')&&!(navigator.maxTouchPoints>1);let pr=window.__WCQ==='med'?Math.min(window.devicePixelRatio||1,1.15):window.__WCQ==='max'?Math.min((window.devicePixelRatio||1)*1.5,2.6):Math.min(window.devicePixelRatio||1,window.__MIN?.85:window.__LITE?1:window.__MAC?1.2:1.6);
let VPW=0,VPH=0;function vpSize(){let w=0,h=0;try{const r=canvas.getBoundingClientRect();w=Math.round(r.width);h=Math.round(r.height)}catch(e){}if(!(w>1&&h>1)){w=window.innerWidth;h=window.innerHeight}return[Math.max(1,w),Math.max(1,h)]}
function resize(){const[w,h]=vpSize();VPW=w;VPH=h;renderer.setPixelRatio(pr);renderer.setSize(w,h,false);if(typeof postResize==="function")postResize();camera.aspect=w/h;camera.updateProjectionMatrix()}
window.addEventListener('resize',resize);resize();{const later=()=>{resize();setTimeout(resize,120);setTimeout(resize,450);setTimeout(resize,1000)};window.addEventListener('orientationchange',later);document.addEventListener('fullscreenchange',later);document.addEventListener('webkitfullscreenchange',later);if(window.visualViewport)visualViewport.addEventListener('resize',later)}

