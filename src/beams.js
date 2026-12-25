/* ---------- v148: light beams ----------
   PC picture (POST): real shafts. At a third of the resolution every pixel walks 20 steps through the air in front of it; each step asks the sun shadow
   atlas (csm.js) whether the sun reaches it, so trees, walls and houses cut visible beams out of the light. Strong toward a low sun, nothing at noon
   (no haze veil over the picture). At night the nearest street lamps get a cone of lit air, stronger on misty nights (WX.haze).
   Phones / no POST: soft additive cones under the lamps, and (v170) A.sun(): when the sun is in or near the picture a small copy of it (a quarter of the size) is
   smeared away from the sun, so leaves, roofs and people cut rays out of its light. Debug __BEAM */
const BEAM=(()=>{
  const A={on:!!POST&&!window.__ULTRA&&!window.__MOB&&!/nobeam/.test(location.search),k:1,L:[],near:[]};let rt=null,rb=null,mat=null,cone=null,cT=0;const NL=6,iVP=new THREE.Matrix4(),v3=new THREE.Vector3();
  const lampsNear=(n,R)=>{if(!A.src){const E=window.__EYLAMPS;if(!E)return[];A.src=E;const W=window.__WALK;A.G=new Map();const add=(x,y,z)=>{const k=Math.floor(x/60)*100000+Math.floor(z/60);if(!A.G.has(k))A.G.set(k,[]);A.G.get(k).push([x,y,z])};
        for(const o of E)add(o[0]+Math.sin(o[3])*1.36,o[2]+5.8,o[1]+Math.cos(o[3])*1.36);for(const o of lamps)if(o[4]!==false){const a=Math.atan2(o[2],o[3]);add(o[0]+Math.sin(a)*1.75,6.4,o[1]+Math.cos(a)*1.75)}}
    const cx=Math.floor(camera.position.x/60),cz=Math.floor(camera.position.z/60),r=Math.ceil(R/60),o=[];camera.getWorldDirection(v3);for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){const g=A.G.get((cx+a)*100000+cz+b);if(g)for(const l of g){const dx=l[0]-camera.position.x,dz=l[2]-camera.position.z,d=Math.hypot(dx,dz);if(d<R)o.push([d+(dx*v3.x+dz*v3.z<-6?R:0),l])}}
    o.sort((p,q)=>p[0]-q[0]);return o.slice(0,n).map(q=>q[1])};
  if(A.on){const o={type:THREE.HalfFloatType,format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,stencilBuffer:false,depthBuffer:false};rt=new THREE.WebGLRenderTarget(4,4,o);rb=new THREE.WebGLRenderTarget(4,4,o);
    const U={dT:{value:null},sm:{value:null},iVP:{value:iVP},sM:{value:sun.shadow.matrix},cp:{value:new THREE.Vector3()},sd:{value:new THREE.Vector3()},sc:{value:new THREE.Color()},sK:{value:0},su:{value:CSM.U},lp:{value:Array.from({length:NL},()=>new THREE.Vector4())},lK:{value:0}};
    mat=new THREE.ShaderMaterial({uniforms:U,depthTest:false,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`#include <packing>
varying vec2 v;uniform sampler2D dT,sm;uniform mat4 iVP,sM;uniform vec3 cp,sd,sc;uniform float sK,lK;uniform vec4 su[4];uniform vec4 lp[${NL}];
float S(vec3 P){vec4 q=sM*vec4(P,1.);vec2 p=q.xy-.5;float z=q.z;vec2 e=abs(p);if(max(e.x,e.y)<.48)return step(z-.0002,unpackRGBAToDepth(texture2D(sm,(p+.5)*.5)));
 vec2 c=p/${CSM.RAT}.+.5+su[2].xy;e=abs(c-.5);if(max(e.x,e.y)<.485)return step(z+su[2].z-.0004,unpackRGBAToDepth(texture2D(sm,(vec2(1.,0.)+c)*.5)));return 1.;}
void main(){float d=texture2D(dT,v).x;vec4 w=iVP*vec4(v*2.-1.,d*2.-1.,1.);vec3 r=w.xyz/w.w-cp;float L=length(r);vec3 n=r/L;float D=min(L,110.);float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 vec3 a=vec3(0.);float mu=dot(n,sd),ph=(1.-.49)/pow(1.49-1.4*mu,1.5)*.25+.04;
 if(sK>.002){float s=0.,wt=0.;for(int i=0;i<20;i++){float t=(float(i)+j)/20.;t=t*t*.7+t*.3;vec3 P=cp+n*(t*D);float dt=(1.4*t+.3)/20.*D;float h=exp(-max(P.y-cp.y,0.)*.03);float g=dt*h*exp(-t*D*.012);s+=S(P)*g;wt+=g;}
  float oc=1.-s/max(wt,1e-4);a+=sc*(s*sK*ph*.045*mix(.07,1.,smoothstep(.02,.40,oc)));// open air stays clear, only light cut by something shows
 }
 if(lK>.002)for(int k=0;k<${NL};k++){vec4 q=lp[k];if(q.w<=0.)continue;vec3 l=q.xyz-cp;float b=dot(l,n),h2=dot(l,l)-b*b;if(h2>49.)continue;float t0=max(b-7.,0.),t1=min(b+7.,L);if(t1<=t0)continue;float st=(t1-t0)/14.;
   for(int i=0;i<14;i++){vec3 P=cp+n*(t0+(float(i)+j)*st)-q.xyz;float dd=dot(P,P)+.05,c=-P.y/sqrt(dd);if(P.y>0.)continue;a+=vec3(1.,.80,.50)*(st*lK*q.w*.42*smoothstep(.62,.93,c)/(1.1+dd*.42)*(1.-smoothstep(4.6,6.4,-P.y)));}}
 gl_FragColor=vec4(a,1.);}`});A.U=U;A.mat=mat}
  A.resize=()=>{if(rt)rt.setSize(Math.max(2,Math.floor(POST.rt.width/3)),Math.max(2,Math.floor(POST.rt.height/3))),rb.setSize(rt.width,rt.height)};
  A.render=(P,pass)=>{const C_=P.comp.uniforms;if(!A.on||!mat||INTON||window.__INPIN){C_.vbK.value=0;return}
    const U=mat.uniforms,dy=skyU.sd.value.y,day=1-nightF,low=1-smooth(.18,.72,dy);U.sK.value=dy>0&&sun.castShadow&&sun.shadow.map?A.k*day*(low*.1+.012+WX.haze*.25)*(1-smooth(.5,.8,WX.cov)*.8):0;U.lK.value=A.k*nightF*(.14+WX.haze*.75);
    if(U.sK.value<.003&&U.lK.value<.003){C_.vbK.value=0;return}
    if(rt.width!==Math.max(2,Math.floor(P.rt.width/3)))A.resize();
    if(U.lK.value>.003&&(cT=(cT+1)%12)===1){const N=lampsNear(NL,75);for(let i=0;i<NL;i++){const q=N[i];if(q)U.lp.value[i].set(q[0],q[1],q[2],1);else U.lp.value[i].w=0}}
    camera.updateMatrixWorld();iVP.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).invert();U.dT.value=P.rt.depthTexture;U.sm.value=sun.shadow.map?sun.shadow.map.texture:null;U.cp.value.copy(camera.position);U.sd.value.copy(skyU.sd.value);U.sc.value.copy(sun.color);
    pass(mat,rt);const B=P.blur.uniforms;for(const s of[1,1.7]){B.t.value=rt.texture;B.p.value.set(s/rt.width,0);pass(P.blur,rb);B.t.value=rb.texture;B.p.value.set(0,s/rt.height);pass(P.blur,rt)}
    C_.vb.value=rt.texture;C_.vbK.value=1};
  // phones: instanced soft cones
  A.frame=()=>{if(POST&&POST.on&&A.on||window.__ULTRA){if(cone)cone.visible=false;return}const k=nightF*(.10+WX.haze*.3);if(k<.01||INTON){if(cone)cone.visible=false;return}
    if(!cone){const g=new THREE.CylinderGeometry(.16,2.7,5.6,20,1,true);g.translate(0,-2.8,0);const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{k:{value:0}},
        vertexShader:'varying vec3 n,e;varying float h;void main(){vec4 w=modelViewMatrix*instanceMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-w.xyz);h=-position.y/5.6;gl_Position=projectionMatrix*w;}',
        fragmentShader:'varying vec3 n,e;varying float h;uniform float k;void main(){float f=abs(dot(normalize(n),normalize(e)));gl_FragColor=vec4(vec3(1.,.80,.50)*(k*f*f*(1.-h)*(1.-h)*1.6/(.25+h*2.)),1.);}'});
      cone=new THREE.InstancedMesh(g,m,10);cone.frustumCulled=false;cone.castShadow=cone.receiveShadow=false;cone.renderOrder=4;scene.add(cone);A.cone=cone}
    cone.visible=true;cone.material.uniforms.k.value=k;if((cT=(cT+1)%20)===1){const N=lampsNear(10,90);cone.count=N.length;const M=new THREE.Matrix4();N.forEach((q,i)=>cone.setMatrixAt(i,M.makeTranslation(q[0],q[1],q[2])));cone.instanceMatrix.needsUpdate=true}};
  // v170: sun rays without the PC picture
  const RY=!window.__ULTRA&&!/nobeam/.test(location.search);A.rays=1;let ry=null;const s3=new THREE.Vector3();
  A.sun=P=>{A.ryk=0;if(!RY||(POST&&POST.on)!==!!P&&!!P||!A.rays||INTON||window.__INPIN||nightF>.6||game.mode==='map')return;const d=skyU.sd.value;if(d.y<=.01)return;camera.getWorldDirection(v3);const f=v3.dot(d);s3.copy(d).multiplyScalar(500).add(camera.position).project(camera);
    const o=Math.max(Math.abs(s3.x),Math.abs(s3.y)),k=(f>0?smooth(.35,.75,f)*(1-smooth(1.15,1.9,o)):0)*(1-nightF)*(1-smooth(.45,.8,WX.cov)*.85)*A.k;if(ry&&k<.02)return;const dep=P?P.rt.depthTexture:null;
    const c=renderer.domElement,W=P?P.rt.width:c.width,H=P?P.rt.height:c.height,ac=renderer.autoClear,tm=renderer.toneMapping,pt=renderer.getRenderTarget(),su=renderer.shadowMap.autoUpdate;
    if(!ry){const vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',M=(fs,u,x)=>new THREE.ShaderMaterial(Object.assign({vertexShader:vs,fragmentShader:'varying vec2 v;uniform sampler2D t;uniform vec2 sp;uniform float k,as;'+fs,uniforms:Object.assign({t:{value:null},sp:{value:new THREE.Vector2()},k:{value:0},as:{value:1}},u),depthTest:false,depthWrite:false,toneMapped:false},x));
      const o={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,stencilBuffer:false,generateMipmaps:false};ry={a:new THREE.WebGLRenderTarget(4,4,o),b:new THREE.WebGLRenderTarget(4,4,o),sc:new THREE.Scene(),c:new THREE.OrthographicCamera(-1,1,1,-1,0,1),n:0,
        // PC: the open sky (nothing in the depth picture) round the sun
        s:M('uniform vec2 p;float o(vec2 u){return step(.99999,texture2D(t,u).r);}void main(){float l=(o(v+p)+o(v-p)+o(v+vec2(p.x,-p.y))+o(v+vec2(-p.x,p.y)))*.25,e=length((v-sp)*vec2(as,1.));gl_FragColor=vec4(vec3(l*exp(-e*e*4.5)),1.);}',{p:{value:new THREE.Vector2()}}),
        // what shines: the bright part of the picture round the sun
        m:M('uniform vec2 p;void main(){vec3 c=(texture2D(t,v+p).rgb+texture2D(t,v-p).rgb+texture2D(t,v+vec2(p.x,-p.y)).rgb+texture2D(t,v+vec2(-p.x,p.y)).rgb)*.25;float l=dot(c,vec3(.3,.5,.2)),e=length((v-sp)*vec2(as,1.));gl_FragColor=vec4(vec3(smoothstep(.42,.8,l)*exp(-e*e*4.5)),1.);}',{p:{value:new THREE.Vector2()}}),
        r:M('uniform float w;void main(){vec2 d=(sp-v)*w;float s=0.,g=1.,n=0.;vec2 u=v;for(int i=0;i<9;i++){s+=texture2D(t,clamp(u,.003,.997)).r*g*step(abs(u.x-.5),.5)*step(abs(u.y-.5),.5);n+=g;u+=d;g*=.97;}gl_FragColor=vec4(vec3(s/n),1.);}',{w:{value:0}}),
        f:M(`uniform vec3 c;float R(float a){vec2 d=(v-sp)*vec2(as,1.);float s=sin(a),q=cos(a);d=vec2(d.x*q-d.y*s,d.x*s+d.y*q);vec2 u=sp+d/vec2(as,1.);return texture2D(t,clamp(u,.003,.997)).r;}
// only what differs from the light round it counts: rays, no veil over the picture
float X(){float r=R(0.),m=(R(.05)+R(-.05)+R(.13)+R(-.13)+R(.24)+R(-.24))/6.,x=max(0.,r*.12+(r-m)*5.5);return x/(1.+x*.7);}void main(){gl_FragColor=vec4(c*X()*k,1.);}`,{c:{value:new THREE.Color()}},{blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcColorFactor,transparent:true})};
      ry.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),ry.m);ry.q.frustumCulled=false;ry.sc.add(ry.q)}
    const go=(m,rt)=>{ry.q.material=m;renderer.setRenderTarget(rt);renderer.render(ry.sc,ry.c)},sx=s3.x*.5+.5,sy=s3.y*.5+.5;for(const m of[ry.m,ry.s,ry.r,ry.f]){m.uniforms.sp.value.set(sx,sy);m.uniforms.as.value=W/H}
    if(!P&&(!ry.t||ry.t.image.width!==W||ry.t.image.height!==H)){if(ry.t)ry.t.dispose();const t=ry.t=new THREE.DataTexture(null,W,H,THREE.RGBFormat);t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;t.__wcNoRel=1;t.__wcGPU=1;t.needsUpdate=true}
    if(ry.W!==W||ry.H!==H){ry.W=W;ry.H=H;ry.n=0;const w=Math.max(8,Math.min(320,W>>2)),h=Math.max(8,Math.round(w*H/W));ry.a.setSize(w,h);ry.b.setSize(w,h);ry.m.uniforms.p.value.set(.25/w,.25/h);ry.s.uniforms.p.value.set(.25/w,.25/h)}
    renderer.autoClear=false;renderer.toneMapping=THREE.NoToneMapping;renderer.shadowMap.autoUpdate=false;
    try{if(P||ry.n++%2===0){if(P){ry.s.uniforms.t.value=dep;go(ry.s,ry.a)}else{renderer.copyFramebufferToTexture(z2,ry.t);ry.m.uniforms.t.value=ry.t;go(ry.m,ry.a)}let a=ry.a,b=ry.b;for(const w of[.09,.011]){ry.r.uniforms.t.value=a.texture;ry.r.uniforms.w.value=w;go(ry.r,b);[a,b]=[b,a]}ry.o=a;A.ry=ry}
      ry.f.uniforms.t.value=ry.o.texture;ry.f.uniforms.k.value=k*.85;ry.f.uniforms.c.value.set('#ffe2b4').lerp(sun.color,.35);if(P){A.ryT=ry.o.texture;A.ryW=W/H}else go(ry.f,null);A.ryk=k}finally{renderer.setRenderTarget(pt);renderer.autoClear=ac;renderer.toneMapping=tm;renderer.shadowMap.autoUpdate=su}};const z2=new THREE.Vector2(0,0);
  A.lamps=lampsNear;return window.__BEAM=A})();
