/* ---------------------------------------------------------------- v169 MBLUR: motion blur of every moving thing along its own path.
   Every mover (car body, each wheel, each arm and leg, rotor, aircraft, boat, cat, animal, bird, flying piece) is one instanced volume (box or short cylinder)
   that knows where it was one picture ago. No model is drawn twice.
   PC picture (POST): the volumes paint "how far did this point move on the screen" into a half-size buffer, using the depth of the finished picture to find the
     points inside them; everything else gets the movement of the camera. The comp shader smears along the strongest movement nearby and looks at the depth, so a
     fast car also blurs over its own outline while a sharp thing in front stays sharp. What moves along with the camera (your own car) stays sharp by itself.
   Without POST (phones, iPad): only when something close is fast: a copy of the finished picture, and the volumes smear their own pixels (exact outline by stencil).
   The length follows time (an open shutter of SH seconds), not the frame rate. Knob Q_.mb, ?nomb = off, debug window.__MB {n,on,K}. New mover: add it in collect()
   or, for an InstancedMesh with steady numbering, (window.__MBIM=window.__MBIM||[]).push(im). */
const MBLUR=(()=>{
  const OFF=window.__ULTRA||window.__MIN||!renderer.capabilities.isWebGL2||/[?&]nomb\b/.test(location.search),NX=OFF?1:420,SH=1/60,PH=!POST;
  const A={on:!OFF,n:0,K:1.3,SH,foot:.3,maxK:.028,cut:0};window.__MB=A;if(OFF){A.frame=()=>false;A.post=()=>{};A.screen=()=>{};return A}
  const V3=THREE.Vector3,M4=THREE.Matrix4,Q4=THREE.Quaternion,E=new Float32Array(NX*28),IB=new THREE.InstancedInterleavedBuffer(E,28,1);IB.setUsage(THREE.DynamicDrawUsage);
  const g=new THREE.InstancedBufferGeometry(),bx=new THREE.BoxGeometry(2,2,2);g.index=bx.index;g.setAttribute('position',bx.attributes.position);['a0','a1','a2','d0','d1','d2','k0'].forEach((n,i)=>g.setAttribute(n,new THREE.InterleavedBufferAttribute(IB,4,i*4)));g.instanceCount=0;
  const U={dT:{value:POST?POST.rt.depthTexture:null},sz:{value:new THREE.Vector2(1,1)},rp:{value:new THREE.Vector2(1,1)},iV:{value:new M4()},cV:{value:new M4()},pV:{value:new M4()},M:{value:22},s:{value:1},cN:{value:.25},cF:{value:1000},tC:{value:null}};
  const ATT='attribute vec4 a0,a1,a2,d0,d1,d2,k0;uniform mat4 cV,pV;',HD='precision highp float;';
  // speed in full pixels / M, never longer than 1
  const VEL='uniform vec2 rp;uniform float M,s,cN,cF;uniform mat4 pV;uniform sampler2D dT;uniform mat4 iV;uniform vec2 sz;float lz(float d){return 2.*cN*cF/(cF+cN-(d*2.-1.)*(cF-cN));}vec2 vel(vec2 uv,vec4 q){vec4 p=pV*q;if(p.w<.01)return vec2(0.);vec2 v=(uv-(p.xy/p.w*.5+.5))/rp*s/M;float l=length(v);return l>1.?v/l:v;}';
  const quadV='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',RM=(o)=>new THREE.ShaderMaterial(Object.assign({uniforms:U,depthTest:false,depthWrite:false,blending:THREE.NoBlending},o));
  let vR,tR,nR,camM,volM,tileM,nbM,vsc,vm;
  vsc=new THREE.Scene();vsc.autoUpdate=false;const dummy=new THREE.Camera();
  if(!PH){const o={type:THREE.HalfFloatType,format:THREE.RGBAFormat,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:false,stencilBuffer:false};vR=new THREE.WebGLRenderTarget(4,4,o);tR=new THREE.WebGLRenderTarget(4,4,o);nR=new THREE.WebGLRenderTarget(4,4,o);
    camM=RM({vertexShader:quadV,fragmentShader:HD+'varying vec2 v;'+VEL+'void main(){float d=texture2D(dT,v).x;vec4 w=iV*vec4(v*2.-1.,d*2.-1.,1.);gl_FragColor=vec4(vel(v,vec4(w.xyz/w.w,1.)),lz(d),1.);}'});
    volM=RM({side:THREE.BackSide,vertexShader:HD+ATT+`varying vec3 i0,i1,i2,t0;varying vec4 e0,e1,e2;varying float kk;
      void main(){vec4 p=vec4(position,1.);vec3 w=vec3(dot(a0,p),dot(a1,p),dot(a2,p));mat3 R=inverse(transpose(mat3(a0.xyz,a1.xyz,a2.xyz)));i0=vec3(R[0][0],R[1][0],R[2][0]);i1=vec3(R[0][1],R[1][1],R[2][1]);i2=vec3(R[0][2],R[1][2],R[2][2]);t0=vec3(a0.w,a1.w,a2.w);e0=d0;e1=d1;e2=d2;kk=k0.x;gl_Position=cV*vec4(w,1.);gl_Position.z=0.;}`,
      fragmentShader:HD+'varying vec3 i0,i1,i2,t0;varying vec4 e0,e1,e2;varying float kk;'+VEL+`void main(){vec2 v=gl_FragCoord.xy/sz;float d=texture2D(dT,v).x;vec4 w=iV*vec4(v*2.-1.,d*2.-1.,1.);w=vec4(w.xyz/w.w,1.);vec3 r=w.xyz-t0,q=vec3(dot(i0,r),dot(i1,r),dot(i2,r));vec3 a=abs(q);
        if(max(a.x,max(a.y,a.z))>1.)discard;if(kk>.5){vec2 c=kk<1.5?q.yz:kk<2.5?q.xz:q.xy;if(dot(c,c)>1.)discard;}gl_FragColor=vec4(vel(v,vec4(dot(e0,w),dot(e1,w),dot(e2,w),1.)),lz(d),1.);}`});
    const tu={t:{value:vR.texture},p:{value:new THREE.Vector2()}},nu={t:{value:tR.texture},p:{value:new THREE.Vector2()}};
    tileM=RM({uniforms:tu,vertexShader:quadV,fragmentShader:HD+'varying vec2 v;uniform sampler2D t;uniform vec2 p;void main(){vec2 b=vec2(0.);float m=0.;for(int x=0;x<8;x++)for(int y=0;y<8;y++){vec2 q=texture2D(t,v+(vec2(x,y)/8.-.4375)*p).xy;float l=dot(q,q);if(l>m){m=l;b=q;}}gl_FragColor=vec4(b,0.,1.);}'});
    nbM=RM({uniforms:nu,vertexShader:quadV,fragmentShader:HD+'varying vec2 v;uniform sampler2D t;uniform vec2 p;void main(){vec2 b=vec2(0.);float m=0.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec2 q=texture2D(t,v+vec2(x,y)*p).xy;float l=dot(q,q);if(l>m){m=l;b=q;}}gl_FragColor=vec4(b,0.,1.);}'});
    vm=new THREE.Mesh(g,volM);A.vel=vR.texture;A.nb=nR.texture}
  else vm=new THREE.Mesh(g,null);
  vm.frustumCulled=false;vsc.add(vm);
  // ---------------------------------------------------------------- who moved
  let fr=0,n=0,dt=0,sc=1,foc=600,far2=0,cx=0,cy=0,cz=0,lastT=-1;const cP=new V3(),cQ=new Q4(),fP=new V3(),lF=new V3(),pQ=new Q4(),pP=new V3(),_a=new M4(),_b=new M4(),_c=new M4(),_q=new Q4(),_v=new V3(),_o=new V3(1,1,1),MIN=PH?2.2:.6,CAPD=PH?45:0;
  // o = the object that carries the memory, m = its place now, box c/h in its own space, sh 0 box / 1,2,3 cylinder along x,y,z, spin = how far it turned round that axis
  function emit(o,m,x,y,z,hx,hy,hz,sh,spin,own,again){const e=m.elements;let P=o._mb;if(!P){P=o._mb={m:new Float64Array(16),f:-9,c:new Float64Array(16),g:-9,o:null}}
    if(P.g!==fr){// first use this picture: what was "now" becomes "before"
      P.ok=P.g===fr-1&&P.o===own;if(P.ok)P.m.set(P.c);P.c.set(e);P.g=fr;P.o=own;const p=P.m;P.mv=0;P.D=null;
      if(P.ok){const dx=e[12]-p[12],dy=e[13]-p[13],dz=e[14]-p[14],d=Math.sqrt(dx*dx+dy*dy+dz*dz);if(d>Math.max(3,1300*dt))P.ok=false;else{let r=0;for(let i=0;i<11;i++)r+=Math.abs(e[i]-p[i]);P.mv=d;P.rv=r*.5}}}
    if(!P.ok||n>=NX||hx<=0)return;const wx=e[0]*x+e[4]*y+e[8]*z+e[12]-cx,wy=e[1]*x+e[5]*y+e[9]*z+e[13]-cy,wz=e[2]*x+e[6]*y+e[10]*z+e[14]-cz,R=Math.max(hx,hy,hz),sp=Math.abs(spin||0),dd=Math.max(.6,Math.sqrt(wx*wx+wy*wy+wz*wz)-R);
    if((P.mv+P.rv*(R+Math.abs(x)+Math.abs(y)+Math.abs(z))+sp*R)*foc/dd*sc<MIN)return;if(CAPD&&dd>CAPD+R)return;
    if((wx*_f.x+wy*_f.y+wz*_f.z)<-R*1.8)return;// behind the camera
    if(!P.D){for(let i=0;i<16;i++)_a.elements[i]=P.m[i];_b.copy(m).invert();P.D=(P.D_||(P.D_=new M4())).multiplyMatrices(_a,_b)}let D=P.D;
    if(sp){const a=clamp(-spin,-.95/sc,.95/sc);for(let i=0;i<16;i++)_a.elements[i]=P.m[i];_c.makeTranslation(x,y,z);_a.multiply(_c);if(sh===1)_c.makeRotationX(a);else if(sh===2)_c.makeRotationY(a);else _c.makeRotationZ(a);_a.multiply(_c);_c.makeTranslation(-x,-y,-z);_a.multiply(_c);D=_a.multiply(_b.copy(m).invert())}
    const d=D.elements,k=n*28;n++;
    for(let r=0;r<3;r++){const j=k+r*4;E[j]=e[r]*hx;E[j+1]=e[4+r]*hy;E[j+2]=e[8+r]*hz;E[j+3]=r===0?wx:r===1?wy:wz;const q=j+12;E[q]=d[r];E[q+1]=d[4+r];E[q+2]=d[8+r];E[q+3]=d[r]*cx+d[4+r]*cy+d[8+r]*cz+d[12+r]-(r===0?cx:r===1?cy:cz)}
    E[k+24]=sh||0}
  const _f=new V3(),near=(x,y,z,r)=>{const a=x-cx,b=y-cy,c=z-cz;return a*a+b*b+c*c<r*r},mk={};
  const LIMB=[[0,1,.17],[1,2,.17],[2,3,.2],[4,5,.08],[5,6,.065],[7,8,.08],[8,9,.065],[10,11,.115],[11,12,.085],[13,14,.115],[14,15,.085]];
  function body(o){const m=o.m;if(!m.visible)return;const e=m.matrixWorld.elements,x=e[12]-cx,y=e[13]+.9-cy,z=e[14]-cz,d=x*x+y*y+z*z,R=PH?16:42;if(d>8100||PH&&d>900||m.renderOrder===-1)return;const h=o._h,b=o.b;
    emit(m,m.matrixWorld,0,.98,0,.5,.93,.5,0,0,h);if(d>R*R)return;
    for(const[i,j,r]of LIMB){const c=b[j].position;emit(b[i],b[i].matrixWorld,c.x*.5,c.y*.5,c.z*.5,Math.abs(c.x)*.5+r,Math.abs(c.y)*.5+r*.8,Math.abs(c.z)*.5+r,0,0,h)}
    if(b[3].scale.x>.1)emit(b[3],b[3].matrixWorld,0,.1,.02,.14,.18,.16,0,0,h);for(const i of[6,9])emit(b[i],b[i].matrixWorld,0,-.08,.02,.08,.12,o.p.visible&&i===9?.3:.08,0,0,h);for(const i of[12,15])emit(b[i],b[i].matrixWorld,0,-.03,.08,.075,.08,.19,0,0,h)}
  function car(c){if(!c.g.visible||c.sleep&&!c.vf&&!c._mbL)return;const t=c.t,W=t.W/2,wr=t.wr;let dw=c.wr-(c._mbw===undefined?c.wr:c._mbw);c._mbw=c.wr;const big=c.custom||t.L>7;const top=big?3.5:(t.roof?t.roof[1]:1.5)+.16;
    emit(c.g,c.g.matrixWorld,0,top/2+.035,0,W+.16,top/2-.035,t.L/2+.1,0,0,c);if(!near(c.x,c.y,c.z,PH?30:70)||!c.wF[0])return;const F=c.wF[0].position,B=c.wR.position,wx=Math.abs(F.x)||W-.12,wh=big?.2:.15;for(const s of[1,-1]){emit(c.g,c.g.matrixWorld,s*wx,F.y,F.z,wh,wr*1.02,wr*1.02,1,dw,c);emit(c.g,c.g.matrixWorld,s*wx,B.y,B.z,wh,wr*1.02,wr*1.02,1,dw,c)}}
  const _bx=new THREE.Box3(),_b1=new THREE.Box3();
  function boxOf(G){let B=G._mbB;if(B&&B.t>game.time)return B;_bx.makeEmpty();_b.copy(G.matrixWorld).invert();G.traverse(o=>{if(!o.isMesh||!o.geometry||!o.visible||o.layers.mask===(1<<31)||o.material&&(o.material.transparent||o.material.isShaderMaterial))return;const q=o.geometry;if(!q.boundingBox){if(!q.attributes.position||!q.attributes.position.array)return;q.computeBoundingBox()}_c.multiplyMatrices(_b,o.matrixWorld);_bx.union(_b1.copy(q.boundingBox).applyMatrix4(_c))});
    B=G._mbB={t:game.time+4,c:new V3(),h:new V3(),e:_bx.isEmpty()};if(!B.e){_bx.min.y=Math.max(_bx.min.y,.2);_bx.getCenter(B.c);_bx.getSize(B.h).multiplyScalar(.5);B.h.addScalar(.03)}return B}
  function air(m,own){const G=m.G;if(!G||!G.visible||!G.parent)return;const M=G.matrixWorld,e=M.elements;if(!near(e[12],e[13],e[14],PH?90:700))return;emit(G,M,0,0,0,0,0,0,0,0,own);if(G._mb.ok&&G._mb.mv+G._mb.rv>1e-5){/* measured only while it moves */const B=boxOf(G);if(!B.e)emit(G,M,B.c.x,B.c.y,B.c.z,B.h.x,B.h.y,B.h.z,0,0,own)}
    const S=m._mbs||(m._mbs=[0,0,0]);let i=0;for(const[r,ax]of[[m.mr,'y'],[m.tr,'x'],[m.pr,'z']]){const a=r&&r.rotation?r.rotation[ax]:0,d=a-S[i];S[i++]=a;if(!r||!d||!r.position)continue;if(i===1&&m.bl&&!m.bl.visible||i===3&&m.pm&&!m.pm.visible)continue;const p=r.position,R=i===1?5.4:i===2?1:1.05;emit(G,M,p.x,p.y+(i===1?.2:0),p.z,i===2?.12:R,i===1?.35:R,i===3?.14:R,i===1?2:i===2?1:3,d,own)}}
  function inst(im){let c=Math.min(im.count,im.instanceMatrix.count);const a=im.instanceMatrix.array,Z=im._mbL||(im._mbL=[]);if(!im.visible||!c)return;const q=im.geometry;if(!q.boundingBox)q.computeBoundingBox();const B=q.boundingBox,x=(B.min.x+B.max.x)/2,y=(B.min.y+B.max.y)/2,z=(B.min.z+B.max.z)/2,hx=(B.max.x-B.min.x)/2+.02,hy=(B.max.y-B.min.y)/2+.02,hz=(B.max.z-B.min.z)/2+.02,R=PH?16:45;
    for(let i=0;i<c;i++){const j=i*16;if(!near(a[j+12],a[j+13],a[j+14],R))continue;_m.fromArray(a,j);emit(Z[i]||(Z[i]={}),_m,x,y,z,hx,hy,hz,0,0,im)}}
  const _m=new M4();
  function pose(o,x,y,z,q,hx,hy,hz){_m.compose(_v.set(x,y,z),q,_o);emit(o,_m,0,0,0,hx,hy,hz,0,0,o)}
  const UP=new V3(0,1,0);
  function collect(){
    for(const c of cars)car(c);
    if(typeof VEH!=='undefined'&&window.__veh){for(const V of __veh.LIST)air(V.m,V);if(__veh.POLH)for(const m of __veh.POLH)air(m,m)}if(window.__PLN)for(const p of __PLN)air(p.m,p);
    for(const o of pool)body(o);
    if(window.__MBIM)for(const im of __MBIM)inst(im);
    if(window.__FX114&&__FX114.B)for(const b of __FX114.B)if(b.act&&near(b.x,b.y,b.z,50))pose(b,b.x,b.y+(b.oy||0),b.z,b.q,b.hx*1.2+.04,b.hy*1.2+.04,b.hz*1.2+.04);
    if(window.__CATS)for(const c of __CATS.L)if(c.st!=='rest'&&near(c.x,c.y,c.z,25))pose(c,c.x,c.y+.17,c.z,_q.setFromAxisAngle(UP,c.ry),.09,.16,.32)}
  // ---------------------------------------------------------------- once a picture, after the scene is in place. true = there is something to blur
  A.frame=()=>{const T=game.time;dt=T-lastT;const was=lastT;lastT=T;fr++;A.n=n=0;camera.matrixWorld.decompose(pP,pQ,_v);const nP=_np.copy(pP),nQ=_nq.copy(pQ);cx=nP.x;cy=nP.y;cz=nP.z;const e=camera.matrixWorld.elements;_f.set(-e[8],-e[9],-e[10]);
    fP.set(focus.x,player.veh?player.veh.p.y:player.car?player.car.y:player.hum.y,focus.z);const mode=(player.veh?2:player.car?1:0)+'|'+game.mode+(FPON?1:0)+INTON;
    let ok=was>=0&&dt>1e-5&&dt<.4&&A.md===mode&&!!Q_.mb&&(game.mode==='play'||game.mode==='dead')&&nP.distanceTo(cP)<Math.max(4,1300*dt)&&nQ.dot(cQ)*nQ.dot(cQ)>.72;A.md=mode;
    const h=(PH?renderer.domElement.height:POST.rt.height),w=(PH?renderer.domElement.width:POST.rt.width);sc=ok?SH/dt*A.K:1;foc=camera.projectionMatrix.elements[5]*h*.5;
    if(Q_.mb){collect();if(!ok)n=0}
    if(ok){// the camera one picture ago. On foot only a part of a turn of the view counts (calm picture), the walk itself counts in full
      const sp=player.veh?99:player.car?Math.abs(player.car.vf||0):0,k=player.veh?1:player.car?lerp(A.foot,1,clamp(sp/12,0,1)):A.foot;
      _v.copy(nP).sub(fP).add(lF);pP.copy(_v).lerp(cP,k);pQ.copy(nQ).slerp(cQ,k);
      _a.makeRotationFromQuaternion(nQ).invert();U.cV.value.multiplyMatrices(camera.projectionMatrix,_a);U.iV.value.copy(U.cV.value).invert();
      _a.compose(_v.copy(pP).sub(nP),pQ,_o).invert();U.pV.value.multiplyMatrices(camera.projectionMatrix,_a);
      A.still=n===0&&pP.distanceToSquared(nP)<1e-8&&1-Math.abs(pQ.dot(nQ))<1e-9;
      U.rp.value.set(1/w,1/h);U.M.value=Math.max(10,h*A.maxK);U.s.value=sc;U.cN.value=camera.near;U.cF.value=camera.far;if(n){IB.updateRange.count=n*28;IB.needsUpdate=true}}
    g.instanceCount=n;A.n=n;cP.copy(nP);cQ.copy(nQ);lF.copy(fP);return A.live=ok&&!(PH?n===0:A.still)};
  const _np=new V3(),_nq=new Q4();
  // PC: speed buffer, then the strongest speed per tile and of its neighbours
  A.post=(P,pass)=>{const C=P.comp.uniforms;if(!A.frame()){C.mbK.value=0;if(A.w||!Q_.mb)return;const vn=n;n=0;U.sz.value.set(4,4);pass(camM,vR);const ac=renderer.autoClear;renderer.autoClear=false;renderer.render(vsc,dummy);renderer.autoClear=ac;pass(tileM,tR);pass(nbM,nR);A.w=1;n=vn;return}A.w=1;const w=Math.max(2,P.rt.width>>1),h=Math.max(2,P.rt.height>>1),T=U.M.value/2,tw=Math.ceil(w/T),th=Math.ceil(h/T);
    if(vR.width!==w||vR.height!==h||tR.width!==tw||tR.height!==th){vR.setSize(w,h);tR.setSize(tw,th);nR.setSize(tw,th);tileM.uniforms.p.value.set(1/tw,1/th);nbM.uniforms.p.value.set(1/tw,1/th)}
    U.sz.value.set(w,h);pass(camM,vR);if(n){const ac=renderer.autoClear;renderer.autoClear=false;try{renderer.render(vsc,dummy)}finally{renderer.autoClear=ac}}pass(tileM,tR);pass(nbM,nR);
    C.mbK.value=U.M.value;C.cN.value=camera.near;C.cF.value=camera.far;C.vT.value=vR.texture;C.nT.value=nR.texture;C.nS.value.set(1/tw,1/th)};
  // phones: right after the picture is on the screen
  let tex=null,m1=null,m2=null;
  A.screen=()=>{if(!PH&&POST.on)return;const go=A.frame()&&n;if(!go&&m1||!Q_.mb)return;/* the very first picture runs it once with nothing in it, so the shaders are ready before they are needed */const gl=renderer.getContext();if(A.st===undefined)A.st=!!gl.getContextAttributes().stencil;if(!A.st)return;const w=renderer.domElement.width,h=renderer.domElement.height;
    if(!m1){const vs=HD+ATT+'varying vec4 c1,c0;varying vec3 q;varying float kk;void main(){vec4 p=vec4(position,1.);q=position;kk=k0.x;vec4 w=vec4(dot(a0,p),dot(a1,p),dot(a2,p),1.);c1=cV*w;c0=pV*vec4(dot(d0,w),dot(d1,w),dot(d2,w),1.);gl_Position=c1;}',CUT='if(kk>.5){vec2 c=kk<1.5?q.yz:kk<2.5?q.xz:q.xy;if(dot(c,c)>1.02)discard;}';
      const st={stencilWrite:true,stencilRef:1};m1=RM(Object.assign({vertexShader:vs,fragmentShader:'void main(){gl_FragColor=vec4(0.);}',side:THREE.BackSide,depthTest:true,depthFunc:THREE.GreaterDepth,colorWrite:false,stencilFunc:THREE.AlwaysStencilFunc,stencilZPass:THREE.ReplaceStencilOp},st));
      m2=RM(Object.assign({vertexShader:vs,side:THREE.FrontSide,depthTest:true,depthFunc:THREE.LessEqualDepth,stencilFunc:THREE.EqualStencilFunc,fragmentShader:HD+'varying vec4 c1,c0;varying vec3 q;varying float kk;uniform sampler2D tC;uniform vec2 rp;uniform float M,s;void main(){'+CUT+
        'vec2 u=gl_FragCoord.xy*rp;if(c0.w<.05)discard;vec2 v=(c1.xy/c1.w-c0.xy/c0.w)*.5*s/rp;float l=length(v);if(l<1.5)discard;v*=min(1.,M/l)*rp;float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;vec3 c=vec3(0.);for(int i=0;i<8;i++)c+=texture2D(tC,u+v*((float(i)+.5+j*.8)/8.-.5)).rgb;gl_FragColor=vec4(c/8.,1.);}'},st))}
    if(!tex||tex.image.width!==w||tex.image.height!==h){if(tex)tex.dispose();tex=new THREE.DataTexture(null,w,h,THREE.RGBFormat);tex.minFilter=tex.magFilter=THREE.LinearFilter;tex.generateMipmaps=false;tex.__wcNoRel=1;tex.__wcGPU=1;U.tC.value=tex;tex.needsUpdate=true}
    renderer.copyFramebufferToTexture(_z,tex);const ac=renderer.autoClear;renderer.autoClear=false;try{vm.material=m1;renderer.render(vsc,dummy);vm.material=m2;renderer.render(vsc,dummy)}finally{renderer.autoClear=ac;A.k=(A.k|0)+1}};
  const _z=new THREE.Vector2(0,0);if(!PH)A.t=[vR,tR,nR];
  if(!PH){const s0=A.screen,vol=volM;A.screen=()=>{s0();vm.material=vol}}
  return A})();
