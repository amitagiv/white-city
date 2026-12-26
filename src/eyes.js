/* ---------- v176: the picture as young, healthy eyes see it, not as a camera records it ----------
   A camera has one exposure for the whole picture; an eye adapts, all over the scene and for every part of it on its own. EYE (window.__EYE, ?noeye = off, PC picture):
   1. local adaptation: the brightness of the surroundings of every point (an edge-keeping "guided" blur of the log brightness at an eighth of the size, so no
      halos round roofs and trees) is pulled toward the middle: the sky keeps its blue and its clouds while the shade under a tree still shows what is in it;
      the fine detail on top of it is untouched, or a touch stronger.
   2. slow adaptation of the whole eye: coming out of a dark room is bright for a moment, then normal (one pixel that remembers, .5 s to bright, 1.6 s to dark).
   3. colours of a clear young lens: pale colours get richer, strong ones stay; no warm/cool film tint, no dark corners.
   4. night: where it is really dark the rods see: little colour, slightly blue; lit places keep the warm lamp light.
   5. sharpness by local contrast (CAS) in the last pass. The tone curve itself is the one of v172.
   Phones have no post passes: the same colours and one curve that opens the shade sit in CustomToneMapping (core/02-renderer.js). */
const EYE=(()=>{
  const off=()=>0;if(!POST||/[?&]noeye\b/.test(location.search))return window.__EYE={run:off,K:{on:0}};
  const K=window.__EYEK=Object.assign({on:1,eps:.8,key:-1.95,ad:.35,mid:-1.2,lo:.27,hi:.35,cl:1.2,vib:.3,sat:.02,rod:.5,sh:.9},window.__EYEK||{});
  const o={type:THREE.HalfFloatType,format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,stencilBuffer:false},T=()=>new THREE.WebGLRenderTarget(4,4,o),A=T(),B=T(),X=[T(),T()];for(const x of X)x.setSize(1,1);
  const M=(fs,u)=>new THREE.ShaderMaterial({vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 v;uniform sampler2D t;uniform vec2 p;'+fs,uniforms:Object.assign({t:{value:null},p:{value:new THREE.Vector2()}},u||{}),depthTest:false,depthWrite:false});
  // log2 of the brightness and its square
  const mL=M('void main(){vec2 s=vec2(0.);for(int x=0;x<3;x++)for(int y=0;y<3;y++){float l=log2(clamp(dot(texture2D(t,v+(vec2(float(x),float(y))-1.)*p*2.6).rgb,vec3(.2126,.7152,.0722)),1e-4,64.));if(!(l>-14.&&l<7.))l=-1.7;s+=vec2(l,l*l);}s/=9.;gl_FragColor=vec4(s,0.,1.);}');
  const G=(pre)=>'uniform float ep;vec2 S(vec2 u){vec2 q=texture2D(t,u).xy;'+pre+'return q;}void main(){vec2 s=S(v)*.2;s+=(S(v+p*1.45)+S(v-p*1.45))*.17;s+=(S(v+p*3.4)+S(v-p*3.4))*.125;s+=(S(v+p*5.35)+S(v-p*5.35))*.07;s+=(S(v+p*7.3)+S(v-p*7.3))*.035;gl_FragColor=vec4(s,0.,1.);}';
  const mB=M(G(''),{ep:{value:0}}),mC=M(G('float w=max(q.y-q.x*q.x,0.),a=w/(w+ep);q=vec2(a,q.x*(1.-a));'),{ep:{value:.6}});
  // the whole eye: mean over the picture (what you look at counts more), smoothed over time
  const mX=M('uniform sampler2D q;uniform vec2 r;void main(){float s=0.,w=0.;for(int x=0;x<8;x++)for(int y=0;y<6;y++){vec2 u=vec2((float(x)+.5)/8.,(float(y)+.5)/6.);vec2 d=u-vec2(.5,.45);float k=1.2-dot(d,d)*1.6;s+=clamp(texture2D(t,u).x,-7.,3.)*k;w+=k;}s/=w;float o=texture2D(q,vec2(.5)).x;if(!(s>-14.&&s<7.))s=-1.95;if(!(o>-14.&&o<7.))o=s;/* one broken pixel must not blind the eye */gl_FragColor=vec4(mix(o,s,s>o?r.x:r.y),0.,0.,1.);}',{q:{value:null},r:{value:new THREE.Vector2(1,1)}});
  let i=0,w=0,h=0,t0=0,cut=true;const U=POST.comp.uniforms;
  const E=window.__EYE={K,cut(){cut=true},run(P,pass){if(!K.on||LAG.no.fx){U.eyK.value=0;return}
    const a=Math.max(8,P.rt.width>>3),b=Math.max(8,P.rt.height>>3);if(a!==w||b!==h){w=a;h=b;A.setSize(a,b);B.setSize(a,b)}
    mL.uniforms.t.value=P.rt.texture;mL.uniforms.p.value.set(1/P.rt.width,1/P.rt.height);pass(mL,A);
    const s=Math.max(1,h/56),bl=(m,x,y,T)=>{m.uniforms.t.value=x.texture;m.uniforms.p.value.set(T?0:s/w,T?s/h:0);pass(m,y)};
    bl(mB,A,B,0);bl(mB,B,A,1);
    const n=performance.now(),dt=Math.min(.2,(n-t0)/1e3);t0=n;mX.uniforms.t.value=A.texture;mX.uniforms.q.value=X[i].texture;i^=1;mX.uniforms.r.value.set(cut?1:1-Math.exp(-dt/lerp(.5,.9,SIGHT.k)),cut?1:1-Math.exp(-dt/lerp(1.6,3,SIGHT.k)))/* v184: in first person your own eyes, slower and stronger */;cut=false;pass(mX,X[i]);
    mC.uniforms.ep.value=K.eps;bl(mC,A,B,0);bl(mB,B,A,1);
    U.eyT.value=A.texture;U.eyX.value=X[i].texture;U.eyK.value=1;U.eA.value.set(K.key+.22*SIGHT.k,lerp(K.ad,.55,SIGHT.k),K.mid,K.lo);U.eB.value.set(K.hi,K.cl,K.vib,K.sat);U.eR.value=K.rod;P.fxaa.uniforms.sh.value=K.sh}};
  return E})();
