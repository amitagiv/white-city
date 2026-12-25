/* ---------- post processing ---------- */
// v169: blur along the paths of src/moblur.js (vT = speed of every point, nT = the strongest speed nearby)
const MBG=`float jn=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;vec2 nn=texture2D(nT,v+vec2(jn,fract(jn*7.3)-.5)*nS*.45).xy;float nl=length(nn)*mbK;
    if(nl>1.){/* the speed buffer is half size: of the 4 values round this point take the one at its own depth, so outlines stay clean */float d0=texture2D(dT,v).x;d0=2.*cN*cF/(cF+cN-(d0*2.-1.)*(cF-cN));vec4 v0;float bd=1e9;for(int i=0;i<4;i++){vec4 q=texture2D(vT,v+(vec2(mod(float(i),2.),floor(float(i)*.5))*2.-1.)*rp*.9);float e_=abs(q.z-d0);if(e_<bd){bd=e_;v0=q;}}
    float lc=length(v0.xy)*mbK*.5,zc=d0,wS=1./max(lc,.75),L=nl*.5;vec3 s=min(c0,vec3(12.))*wS;vec2 dv=nn*mbK*rp*.5;
      for(int i=0;i<14;i++){float f=(float(i)+.5+jn*.9)/7.-1.,T=abs(f)*L;vec2 y=clamp(v+dv*f,rp,1.-rp);vec4 q=texture2D(vT,y);float ly=length(q.xy)*mbK*.5,zy=q.z,S=.05+.012*min(zc,zy);
        float fo=clamp(1.-(zy-zc)/S,0.,1.),ba=clamp(1.-(zc-zy)/S,0.,1.);float a=fo*clamp(1.-T/max(ly,.01),0.,1.)+ba*clamp(1.-T/max(lc,.01),0.,1.)+(1.-smoothstep(.9*ly,1.1*ly+.01,T))*(1.-smoothstep(.9*lc,1.1*lc+.01,T))*2.;s+=min(texture2D(t,y).rgb,vec3(12.))*a;wS+=a;}
      c0=s/wS;}`;
var POST=null;
function postResize(){if(!POST)return;const w=Math.max(2,Math.floor((VPW||window.innerWidth)*pr)),h=Math.max(2,Math.floor((VPH||window.innerHeight)*pr));POST.rt.setSize(w,h);const a=Math.max(1,w>>2),b=Math.max(1,h>>2);POST.b1.setSize(a,b);POST.b2.setSize(a,b);POST.px.set(1/a,1/b);if(POST.fx){POST.fx.setSize(w,h);POST.fxaa.uniforms.rp.value.set(1/w,1/h)}}
(function(){
  if(!renderer.capabilities.isWebGL2)return;
  const gl=renderer.getContext();if(window.__LITE&&!/[?&]pp\b/.test(location.search))return;/* ?lite&pp = the light town with the PC picture (tests) */if(!gl.getExtension('EXT_color_buffer_float')&&!gl.getExtension('EXT_color_buffer_half_float'))return;
  try{
    const o={type:THREE.HalfFloatType,format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,stencilBuffer:false};
    const rt=new THREE.WebGLMultisampleRenderTarget(4,4,o);rt.samples=4;rt.depthTexture=new THREE.DepthTexture(4,4);rt.depthTexture.type=THREE.UnsignedIntType;const b1=new THREE.WebGLRenderTarget(4,4,Object.assign({depthBuffer:false},o)),b2=new THREE.WebGLRenderTarget(4,4,Object.assign({depthBuffer:false},o));
    const cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1),sc2=new THREE.Scene(),quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2));quad.frustumCulled=false;sc2.add(quad);
    const vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',px=new THREE.Vector2(1,1);
    const M=(fs,u)=>new THREE.ShaderMaterial({vertexShader:vs,fragmentShader:fs,uniforms:u,depthTest:false,depthWrite:false});
    const bright=M('varying vec2 v;uniform sampler2D t;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)c+=min(texture2D(t,v+vec2(x,y)*p*.6).rgb,vec3(8.));c/=9.;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.35,2.6,l),1.);}',{t:{value:null},p:{value:px}});
    const blur=M('varying vec2 v;uniform sampler2D t;uniform vec2 p;void main(){vec3 c=texture2D(t,v).rgb*.196;c+=(texture2D(t,v+p*1.41).rgb+texture2D(t,v-p*1.41).rgb)*.297;c+=(texture2D(t,v+p*3.29).rgb+texture2D(t,v-p*3.29).rgb)*.094;c+=(texture2D(t,v+p*5.2).rgb+texture2D(t,v-p*5.2).rgb)*.0103;gl_FragColor=vec4(c,1.);}',{t:{value:null},p:{value:new THREE.Vector2()}});
    const comp=M('varying vec2 v;uniform sampler2D t,b,ao,vb,sr;uniform float vbK,srK;uniform float e,n,ti,aoK,gSh;uniform vec3 gH,gS;uniform vec2 rp,sp;uniform float sI,mbK,as;uniform sampler2D ryT;uniform vec3 sC;uniform sampler2D vT,nT,dT,eyT,eyX;uniform vec2 nS;uniform float cN,cF,eyK,eR;uniform vec4 eA,eB;'+'float R(float a){vec2 d=(v-sp)*vec2(as,1.);float s=sin(a),q=cos(a);d=vec2(d.x*q-d.y*s,d.x*s+d.y*q);vec2 u=sp+d/vec2(as,1.);return texture2D(ryT,clamp(u,.003,.997)).r;}float X(){float r=R(0.),m=(R(.05)+R(-.05)+R(.13)+R(-.13)+R(.24)+R(-.24))/6.,x=max(0.,r*.12+(r-m)*5.5);return x/(1.+x*.7);}'+'float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}void main(){vec3 c0=texture2D(t,v).rgb;if(mbK>.001){'+MBG+'}vec3 nb=texture2D(t,v+vec2(rp.x,0.)).rgb+texture2D(t,v-vec2(rp.x,0.)).rgb+texture2D(t,v+vec2(0.,rp.y)).rgb+texture2D(t,v-vec2(0.,rp.y)).rgb;if(srK>.5){vec4 q=texture2D(sr,v)*.4+(texture2D(sr,v+rp*2.)+texture2D(sr,v-rp*2.)+texture2D(sr,v+vec2(rp.x,-rp.y)*2.)+texture2D(sr,v-vec2(rp.x,-rp.y)*2.))*.15;if(q.a>.001)c0=mix(c0,q.rgb,q.a*step(2.,texture2D(t,v).a+.0));}vec3 c=max(c0+(c0-nb*.25)*gSh,0.);{float lu=dot(c,vec3(.2126,.7152,.0722));c*=mix(1.,texture2D(ao,v).r,aoK*(1.-smoothstep(.3,1.1,lu)));}c+=texture2D(b,v).rgb*.36;if(vbK>.5)c+=texture2D(vb,v).rgb;if(sI>.001){c+=sI*X()*sC;}c*=1.+n*mix(.35,.2,eyK);if(eyK>.5){float l0=max(dot(c,vec3(.2126,.7152,.0722)),1e-4),L=log2(l0);vec2 ab=texture2D(eyT,v).xy;float B=ab.x*L+ab.y,D=L-B,x=B+clamp((eA.x-texture2D(eyX,vec2(.5)).x)*eA.y,-1.2,1.)*(1.-.75*n);float g=(x-eA.z)*(1.-(x<eA.z?eA.w*(1.-.55*n):eB.x))+eA.z;g=mix(x,g,smoothstep(-9.,-5.5,x));c*=exp2(g+D*eB.y)/l0;}{vec3 x=c*.93;c=mix(x*.98,aces(x),smoothstep(vec3(0.),vec3(.18),x));}c=c*1.12/(1.+.12*c*c);float l=dot(c,vec3(.2126,.7152,.0722)),d=(1.-n)*(1.-eyK),rk=0.;if(eyK>.5){float mx=max(c.r,max(c.g,c.b)),s=(mx-min(c.r,min(c.g,c.b)))/max(mx,.001);c=mix(vec3(l),c,1.+eB.z*(1.-s)*smoothstep(.04,.3,s)*(1.-.5*n)+eB.w);/* an eye sees grey in the shade as grey, not blue */c.b-=max(0.,c.b-.5*(c.r+c.g))*.45*(1.-smoothstep(.24,.46,s))*(1.-smoothstep(.3,.55,l))*(1.-n);rk=(1.-smoothstep(.006,.05,l))*n*eR;c=mix(c,l*vec3(.78,.98,1.35),rk);}else c=mix(vec3(l),c,1.04);c=mix(c,c*gH,smoothstep(.35,.95,l)*d);c=mix(c,c*gS,(1.-smoothstep(0.,.32,l))*d);c=c*1.055-.022*smoothstep(vec3(0.),vec3(.16),c);c*=mix(vec3(1.),mix(vec3(1.08,1.,.82),vec3(1.05,1.,.9),eyK),n*(1.-rk));vec2 q=v-.5;c*=1.-dot(q,q)*.22*(1.-eyK);c=pow(clamp(c,0.,1.),vec3(1./2.2));c+=(h(v+ti)-.5)/255.;gl_FragColor=vec4(c,1.);}',{t:{value:rt.texture},b:{value:b1.texture},ao:{value:null},sr:{value:null},srK:{value:0},vb:{value:null},vbK:{value:0},aoK:{value:0},e:{value:1},n:{value:0},ti:{value:0},rp:{value:new THREE.Vector2(1/1024,1/768)},sp:{value:new THREE.Vector2(.5,.5)},as:{value:1},ryT:{value:null},sC:{value:new THREE.Color()},sI:{value:0},mbK:{value:0},dT:{value:rt.depthTexture},cN:{value:.25},cF:{value:1000},vT:{value:null},nT:{value:null},nS:{value:new THREE.Vector2()},eyT:{value:null},eyX:{value:null},eyK:{value:0},eR:{value:0},eA:{value:new THREE.Vector4()},eB:{value:new THREE.Vector4()},gSh:{value:0},gH:{value:new THREE.Vector3(1.02,1.,.97)},gS:{value:new THREE.Vector3(.96,1.,1.05)}});window.__COMPU=comp.uniforms;
    // v112: light FXAA after the grade (the 4x MSAA misses shader aliasing and alpha edges)
    const fx=new THREE.WebGLRenderTarget(4,4,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,stencilBuffer:false});
    const fxaa=M(`varying vec2 v;uniform sampler2D t;uniform vec2 rp;uniform float sh;float L(vec3 c){return dot(c,vec3(.299,.587,.114));}
      void main(){vec3 cM=texture2D(t,v).rgb,cNW=texture2D(t,v+vec2(-1.,-1.)*rp).rgb,cNE=texture2D(t,v+vec2(1.,-1.)*rp).rgb,cSW=texture2D(t,v+vec2(-1.,1.)*rp).rgb,cSE=texture2D(t,v+vec2(1.,1.)*rp).rgb;
      float lM=L(cM),lNW=L(cNW),lNE=L(cNE),lSW=L(cSW),lSE=L(cSE),mn=min(lM,min(min(lNW,lNE),min(lSW,lSE))),mx=max(lM,max(max(lNW,lNE),max(lSW,lSE)));
      vec2 d=vec2(-((lNW+lNE)-(lSW+lSE)),((lNW+lSW)-(lNE+lSE)));float rd=max((lNW+lNE+lSW+lSE)*.03125,.0078125),rc=1./(min(abs(d.x),abs(d.y))+rd);d=clamp(d*rc,-8.,8.)*rp;
      vec3 a=.5*(texture2D(t,v+d*(1./3.-.5)).rgb+texture2D(t,v+d*(2./3.-.5)).rgb),bb=a*.5+.25*(texture2D(t,v-d*.5).rgb+texture2D(t,v+d*.5).rgb);float lb=L(bb);
      vec3 o=(lb<mn||lb>mx)?a:bb;if(sh>.001){vec3 n1=texture2D(t,v+vec2(0.,rp.y)).rgb,n2=texture2D(t,v-vec2(0.,rp.y)).rgb,n3=texture2D(t,v+vec2(rp.x,0.)).rgb,n4=texture2D(t,v-vec2(rp.x,0.)).rgb,lo=min(cM,min(min(n1,n2),min(n3,n4))),hi=max(cM,max(max(n1,n2),max(n3,n4))),w=sqrt(clamp(min(lo,1.-hi)/max(hi,vec3(.001)),0.,1.));o=clamp(o+(o-(n1+n2+n3+n4+cM)*.2)*sh*w,lo-.03,hi+.03);}gl_FragColor=vec4(o,1.);}`,{t:{value:fx.texture},sh:{value:0},rp:{value:new THREE.Vector2(1/1024,1/768)}});
    POST={rt,b1,b2,px,cam,sc2,quad,bright,blur,comp,fx,fxaa,on:true};postResize();
  }catch(e){POST=null}
})();
/*@include src/aoenv.js*/
/*@include src/beams.js*/
/*@include src/lampsh.js*/
/*@include src/reflect.js*/
/*@include src/glass.js*/
/*@include src/moblur.js*/
/*@include src/eyes.js*/
const _gv=new THREE.Vector3(),_gv2=new THREE.Vector3();function renderFrame(){
  UT.value=game.time;/*@if test*/if(window.__cam){const q=window.__cam(THREE);camera.position.copy(q[0]);camera.near=.05;camera.fov=q[2]||50;camera.updateProjectionMatrix();camera.lookAt(q[1]);camera.updateMatrixWorld()}/*@endif*/
  PERF.frame();LODI.frame();GLASS.mirror();
  if(!POST||!POST.on){renderer.setRenderTarget(null);renderer.render(scene,camera);BEAM.sun();MBLUR.screen();return}
  const P=POST,pass=(m,t)=>{P.quad.material=m;renderer.setRenderTarget(t);renderer.render(P.sc2,P.cam)};
  if(AO&&AO.on&&!INTON&&!window.__INPIN){AO.render();P.comp.uniforms.ao.value=AO.a1.texture;P.comp.uniforms.aoK.value=AO.k;scene.autoUpdate=false/* the AO pass has just updated every position */}else P.comp.uniforms.aoK.value=0;
  renderer.setRenderTarget(P.rt);try{renderer.render(scene,camera)}finally{scene.autoUpdate=true}
  if(LAG.no.fx){P.comp.uniforms.ryT.value=null;pass(P.comp,null);return}/* the lag test */P.bright.uniforms.t.value=P.rt.texture;pass(P.bright,P.b1);
  for(let k=0;k<3;k++){const s=1+k*1.1;P.blur.uniforms.t.value=P.b1.texture;P.blur.uniforms.p.value.set(P.px.x*s,0);pass(P.blur,P.b2);P.blur.uniforms.t.value=P.b2.texture;P.blur.uniforms.p.value.set(0,P.px.y*s);pass(P.blur,P.b1)}
  REFL.grab(P,pass);MBLUR.post(P,pass);GLASS.ssr(P,pass);BEAM.render(P,pass);EYE.run(P,pass);
  P.comp.uniforms.rp.value.set(1/P.rt.width,1/P.rt.height);{const d=skyU.sd.value;_gv2.copy(d).multiplyScalar(2000).add(camera.position).project(camera);P.comp.uniforms.sp.value.set(_gv2.x*.5+.5,_gv2.y*.5+.5);BEAM.sun(P);P.comp.uniforms.sI.value=BEAM.ryk*.28;P.comp.uniforms.ryT.value=BEAM.ryT||null;P.comp.uniforms.as.value=BEAM.ryW||1;P.comp.uniforms.sC.value.set('#ffe2b4').lerp(sun.color,.35)}P.comp.uniforms.n.value=nightF;P.comp.uniforms.e.value=lerp(1,1.35,nightF);P.comp.uniforms.ti.value=game.time%10;if(P.fx){pass(P.comp,P.fx);pass(P.fxaa,null)}else pass(P.comp,null);
}


/*@if test*/window.__POST=()=>POST;/*@endif*/
