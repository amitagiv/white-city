/* ---------- v153: real glass (GLASS, window.__GLASS). One system for every pane in Even Yehuda, included after the post processing.
   patch(m,o)   gives any glass material: live reflections of the surroundings (XENV -> the CENV cube of cars.js), Fresnel, a slightly wavy pane,
                a true mirror image of the people and cars standing in front of it, cracks and holes. o.solid = opaque glass (painted room behind).
   pane(..)     registers a pane (centre, inward/outward normal, size) so the mirror, bullets, fists and cars can find it.
   mirror()     once a frame: the pane plane nearest to the camera gets a small render of only the people + cars near it (three's Reflector maths, the main
                scene with its child list swapped for a moment, so no material is recompiled).
   hit(x,y,z,p) a crack (p < .5) or a hole with falling shards. Holes are uniforms, no geometry is touched. ---------- */
const XENV=[];   // materials that get the live reflection cube (filled all over the game; used by cars.js)
const GLASS=(()=>{
const LO=!!window.__LITE,OFF=!!(window.__ULTRA||window.__MIN),NH=LO?4:6,V=()=>new THREE.Vector4();
const U={gM:{value:null},gT:{value:new THREE.Matrix4()},gP:{value:new THREE.Vector4(0,1,0,1e6)},gPk:{value:0},gH:{value:Array.from({length:NH},V)},gK:{value:Array.from({length:NH},V)},gX:{value:[V(),V()]}};
const SRGB=LO&&!/[?&]pp\b/.test(location.search);
const PARS=`uniform sampler2D gM;uniform mat4 gT;uniform vec4 gP;uniform float gPk;uniform vec4 gH[${NH}];uniform vec4 gK[${NH}];uniform vec4 gX[2];
float gh1(float n){return fract(sin(n*91.345+1.7)*47453.545);}
// inside the walk-in building that is open right now: its own panes take over
bool gIn(vec3 w){if(gX[1].x<=0.)return false;vec2 d=w.xz-gX[0].xy;return abs(d.x*gX[0].z+d.y*gX[0].w)<gX[1].x&&abs(d.y*gX[0].z-d.x*gX[0].w)<gX[1].y&&w.y>gX[1].z&&w.y<gX[1].w;}
// x: inside a hole, y: crack line or broken edge
vec2 gBreak(vec3 w,vec3 n){vec2 r=vec2(0.);for(int i=0;i<${NH};i++){float R=gH[i].w;if(R<=0.)continue;vec3 d=w-gH[i].xyz;if(dot(d,d)>R*R*9.||abs(dot(d,n))>.2)continue;
  vec3 t=normalize(vec3(-n.z,1e-5,n.x));float x=dot(d,t),l=length(vec2(x,d.y))+1e-4,sd=gK[i].y,N=13.,fa=(atan(d.y,x)/6.28318+.5)*N,s=floor(fa),f=fa-s,s1=mod(s+1.,N);
  float j=.28+.44*gh1(s+sd)+.025*sin(l*(9.+5.*gh1(s+sd+5.))+s)*step(.0,l),dl=abs(f-j)*l*6.28318/N,rl=R*(1.+1.7*gh1(s+sd+3.)),px=max(fwidth(l),.0012);
  float ln=(1.-smoothstep(px*.6,px*1.5,dl))*step(l,rl);
  for(int q=0;q<3;q++){float rr=R*(.22+.36*float(q))*(.8+.4*mix(gh1(s+sd+float(q)*7.),gh1(s1+sd+float(q)*7.),f));ln=max(ln,(1.-smoothstep(px*.6,px*1.5,abs(l-rr)))*step(.35,gh1(s+sd*2.+float(q))));}
  if(gK[i].x>1.5){float e=R*(.5+.5*mix(gh1(s+sd+31.),gh1(s1+sd+31.),f))*(1.-.35*smoothstep(.0,.5,abs(f-.5)));if(l<e)r.x=1.;ln=max(ln*.8,1.-smoothstep(.006,.012,abs(l-e)));}
  else ln=max(ln,1.-smoothstep(.006,.016,l));
  r.y=max(r.y,ln);}return r;}
vec4 gMir(vec3 w,vec3 n){if(gPk<.01||abs(dot(gP.xyz,w)+gP.w)>.1||abs(dot(gP.xyz,n))<.97)return vec4(0.);vec4 q=gT*vec4(w,1.);if(q.w<=0.)return vec4(0.);
  vec2 u=q.xy/q.w+.0022*vec2(sin(w.y*5.+w.x*2.),sin((w.x+w.z)*4.));if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return vec4(0.);
  vec4 c=texture2D(gM,u);c.a=clamp(c.a,0.,1.);${SRGB?'c.rgb=pow(c.rgb,vec3(2.2));':''}if(c.a>.001)c.rgb/=c.a;c.a*=gPk;return c;}
`;
const VERT='#include <begin_vertex>\n#ifdef USE_INSTANCING\nvGW=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;\n#else\nvGW=(modelMatrix*vec4(position,1.)).xyz;\n#endif';
const bind=s=>{for(const k in U)s.uniforms[k]=U[k]};
function patch(m,o){o=o||{};const pb=m.onBeforeCompile,pk=m.customProgramCacheKey,T=(o.solid?1:o.tint===undefined?.06:o.tint).toFixed(3),F0=(o.f0||.13).toFixed(3),own=o.own?1:0;
  m.onBeforeCompile=(s,r)=>{if(pb)pb.call(m,s,r);bind(s);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vGW;').replace('#include <begin_vertex>',VERT);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vGW;\n'+PARS)
      .replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );',`{vec3 gV=normalize(cameraPosition-vGW),gN=normalize(cross(dFdx(vGW),dFdy(vGW)));${own?'':'if(gIn(vGW))discard;'}
  vec2 br=gBreak(vGW,gN);${o.solid?'':'if(br.x>.5)discard;'}
  float F=${F0}+(1.-${F0})*pow(1.-clamp(abs(dot(gV,gN)),0.,1.),5.);F*=1.-br.x;vec4 mr=gMir(vGW,gN);vec3 rf=mix(radiance,mr.rgb,mr.a),bd=reflectedLight.directDiffuse+reflectedLight.indirectDiffuse+totalEmissiveRadiance;
  float a=${T}+F*(1.-${T});vec3 c=(bd*${T}*(1.-F)+rf*F+reflectedLight.directSpecular)/a;float lt=dot(irradiance,vec3(.1));c=mix(c,vec3(clamp(lt*2.4+.05,.05,1.6)),br.y*.75);a=max(a,br.y*.8);
  outgoingLight=c;gl_FragColor=vec4(c,${o.solid?'1.':'a'});}`)};
  m.customProgramCacheKey=()=>(pk?pk.call(m):'')+'|gl153'+T+F0+own;if(!o.solid){m.transparent=true;m.depthWrite=false}m.opacity=1;m.envMapIntensity=o.env||1;if(m.roughness>.08)m.roughness=.05;m.metalness=0;XENV.push(m);m.needsUpdate=true;return m}
// the reflection part for the windows with a painted room (winrooms.js): same functions, its own mix
const ROOM={PARS,bind,VERT};
// ---------------------------------------------------------------- the panes: packed, indexed by 16 m cells on first use
let N=0,A=new Float32Array(7*4096),IDX=null,DYN=[];const DS={};const CS=16,key=(a,b)=>(a+2048)*4096+b+2048;
function pane(x,y,z,nx,nz,w,h){if(N*7+7>A.length){const B=new Float32Array(A.length*2);B.set(A);A=B}A.set([x,y,z,nx,nz,w/2,h/2],N*7);N++;IDX=null}
function dyn(list,slot){DS[slot||'i']=list||[];DYN=[].concat(...Object.values(DS))}   // panes of the building that is open right now: [x,y,z,nx,nz,hw,hh]
function index(){IDX=new Map();for(let i=0;i<N;i++){const k=key(Math.floor(A[i*7]/CS),Math.floor(A[i*7+2]/CS));let a=IDX.get(k);if(!a)IDX.set(k,a=[]);a.push(i)}}
const Q=new Float32Array(7);
// calls f(x,y,z,nx,nz,hw,hh) for the panes around a point
function near(x,z,r,f){if(!IDX)index();for(let a=Math.floor((x-r)/CS);a<=Math.floor((x+r)/CS);a++)for(let b=Math.floor((z-r)/CS);b<=Math.floor((z+r)/CS);b++){const L=IDX.get(key(a,b));if(L)for(const i of L){const k=i*7;f(A[k],A[k+1],A[k+2],A[k+3],A[k+4],A[k+5],A[k+6])}}for(const d of DYN)f(d[0],d[1],d[2],d[3],d[4],d[5],d[6])}
// ---------------------------------------------------------------- the mirror
let rt=null,vc=null,cur=null,frame=0;const v1=new THREE.Vector3(),dir=new THREE.Vector3(),bias=new THREE.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),cc=new THREE.Color(),none=()=>{};
function pick(){const c=camera.position,R=LO?6.5:15;camera.getWorldDirection(dir);let best=null,bs=R;
  near(c.x,c.z,R+4,(x,y,z,nx,nz,hw,hh)=>{const d=(c.x-x)*nx+(c.z-z)*nz,ad=Math.abs(d);if(ad<.12||ad>R||Math.abs(c.y-y)>hh+6)return;const s=d<0?-1:1,t=(c.x-x)*nz-(c.z-z)*nx,ex=Math.max(0,Math.abs(t)-hw),ey=Math.max(0,Math.abs(c.y-y)-hh);
    // the closest point of the pane must not be behind the camera
    const tc=Math.max(-hw,Math.min(hw,t)),px=x+nz*tc-c.x,pz=z-nx*tc-c.z;if(px*dir.x+pz*dir.z<-.3*Math.hypot(px,pz))return;let q=Math.hypot(ad,ex,ey)-Math.min(.6,hw*.2);if(cur&&Math.abs(cur.nx-nx*s)+Math.abs(cur.nz-nz*s)<.02&&Math.abs(cur.x*nx+cur.z*nz-x*nx-z*nz)<.03)q-=.5;if(q<bs){bs=q;best=best||{};best.x=x;best.y=y;best.z=z;best.nx=nx*s;best.nz=nz*s;best.q=q}});return best}
// made at the start: a glass shader must not change its texture format while the game runs
function mkRT(){const o={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,type:POST?THREE.HalfFloatType:THREE.UnsignedByteType,stencilBuffer:false};rt=new THREE.WebGLRenderTarget(LO?384:960,LO?216:540,o);if(SRGB)rt.texture.encoding=renderer.outputEncoding;U.gM.value=rt.texture;vc=new THREE.PerspectiveCamera()}
if(!OFF)mkRT();
function mirror(){if(OFF||!Q_.refl||game.mode!=='play'||!pool.length){U.gPk.value=0;return}
  if(LO&&(++frame&1)&&cur)return;const p=cur=pick();if(!p){U.gPk.value=0;return}
  const c=camera.position,L=[],R2=LO?36:200,on=(x,z)=>(x-p.x)*p.nx+(z-p.z)*p.nz;let n=0;const me=player.hum;
  let head=null;for(const o of pool){const m=o.m;if(!m.visible)continue;const x=m.position.x,z=m.position.z,mine=o._h===me;if(on(x,z)<.08||(x-p.x)**2+(z-p.z)**2>R2*1.6&&!mine)continue;if(LO&&!mine&&n>=2)continue;if(mine&&o.b[3].scale.x<.5){head=o;o.b[3].scale.setScalar(1)}L.push(m);n++}
  let k=0;for(const q of cars){if(!q.g||!q.g.visible||on(q.x,q.z)<.5)continue;const d=(q.x-p.x)**2+(q.z-p.z)**2;if(d>R2*1.3||k>=(LO?1:4))continue;k++;L.push(q.g)}
  if(!L.length){U.gPk.value=0;return}
  // the camera behind the glass (position and target reflected, the picture itself is not flipped)
  const d=on(c.x,c.z);camera.getWorldDirection(dir);const dn=dir.x*p.nx+dir.z*p.nz;vc.up.set(0,1,0);vc.position.set(c.x-2*d*p.nx,c.y,c.z-2*d*p.nz);v1.set(dir.x-2*dn*p.nx,dir.y,dir.z-2*dn*p.nz).add(vc.position);vc.lookAt(v1);vc.near=camera.near;vc.far=60;vc.projectionMatrix.copy(camera.projectionMatrix);vc.projectionMatrixInverse.copy(camera.projectionMatrixInverse);vc.updateMatrixWorld();vc.matrixWorldInverse.copy(vc.matrixWorld).invert();
  U.gT.value.copy(bias).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);U.gP.value.set(p.nx,0,p.nz,-(p.nx*p.x+p.nz*p.z));U.gPk.value=1-Math.min(1,Math.max(0,p.q-(LO?4.5:11))/(LO?2:4));
  const ch=scene.children,li=[];for(const o of ch)if(o.isLight)li.push(o);const au=renderer.shadowMap.autoUpdate,ob=scene.onBeforeRender,bg=scene.background,pt=renderer.getRenderTarget(),ca=renderer.getClearAlpha();renderer.getClearColor(cc);
  scene.children=li.concat(L);scene.onBeforeRender=none;scene.background=null;renderer.shadowMap.autoUpdate=false;renderer.setClearColor(0,0);renderer.setRenderTarget(rt);
  try{renderer.clear();renderer.render(scene,vc)}finally{scene.children=ch;scene.onBeforeRender=ob;scene.background=bg;renderer.shadowMap.autoUpdate=au;renderer.setClearColor(cc,ca);renderer.setRenderTarget(pt);if(head){head.b[3].scale.setScalar(.001)}}}
// ---------------------------------------------------------------- breaking
const HO=[];let hn=0;const SN=LO?28:70,SH=[];let sm=null,si=0;const m4=new THREE.Matrix4(),q4=new THREE.Quaternion(),e3=new THREE.Euler(),s3=new THREE.Vector3();
function shards(x,y,z,nx,nz,r,n){if(!sm){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-.5,-.4,0,.5,-.3,0,-.1,.6,0],3));g.setAttribute('normal',new THREE.Float32BufferAttribute([0,0,1,0,0,1,0,0,1],3));
    const m=new THREE.MeshStandardMaterial({color:C('#dfeef0'),roughness:.05,metalness:.1,transparent:true,opacity:.62,side:THREE.DoubleSide,envMapIntensity:1.6});XENV.push(m);sm=new THREE.InstancedMesh(g,m,SN);sm.frustumCulled=false;sm.castShadow=false;sm.name='glass_shards';sm.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m4.makeScale(0,0,0);for(let i=0;i<SN;i++){sm.setMatrixAt(i,m4);SH.push({t:0})}scene.add(sm)}
  for(let k=0;k<n;k++){const a=Math.random()*6.3,l=Math.sqrt(Math.random())*r,s=SH[si++%SN];s.x=x+nz*Math.cos(a)*l;s.z=z-nx*Math.cos(a)*l;s.y=y+Math.sin(a)*l;const v=(Math.random()-.35)*2.2;s.vx=nx*v+(Math.random()-.5);s.vz=nz*v+(Math.random()-.5);s.vy=Math.random()*1.4;s.a=Math.random()*6;s.b=Math.random()*6;s.w=(Math.random()-.5)*14;s.s=.035+Math.random()*.1*(.6+r);s.t=7;s.g=groundY(s.x,s.z)+.012;if(s.g>y)s.g=y-1.2}sm.visible=true}
function hit(x,y,z,pw,quiet){if(OFF)return false;let b=null,bd=.7;near(x,z,3.5,(px,py,pz,nx,nz,hw,hh)=>{const d=(x-px)*nx+(z-pz)*nz,t=(x-px)*nz-(z-pz)*nx;if(Math.abs(d)>bd||Math.abs(t)>hw+.02||Math.abs(y-py)>hh+.02)return;bd=Math.abs(d);b=[x-nx*d,y,z-nz*d,nx,nz,Math.min(hw,hh)]});if(!b)return false;
  let h=HO.find(q=>(q.x-b[0])**2+(q.y-b[1])**2+(q.z-b[2])**2<Math.max(.12,q.R*q.R*.8));const now=game.time;
  if(h){if(h.st>1&&now-h.t<.08)return true;h.pw+=pw}else{if(HO.length<NH)HO.push(h={i:HO.length});else h=HO.reduce((a,q)=>q.t<a.t?q:a);h.x=b[0];h.y=b[1];h.z=b[2];h.pw=pw;h.st=0;h.sd=Math.random()*50;h.R=0}
  h.t=now;const st=h.pw>=.5?2:1,R=Math.min(b[5]*1.1+.12,st>1?.24+h.pw*.34:.2+h.pw*.3),big=st>1&&(h.st<2||R>h.R+.03);h.st=st;h.R=Math.max(h.R,R);U.gH.value[h.i].set(h.x,h.y,h.z,h.R);U.gK.value[h.i].set(st,h.sd,0,0);
  if(big)shards(h.x,h.y,h.z,b[3],b[4],h.R*.7,Math.round((LO?9:20)*Math.min(1.4,.6+h.R)));if(!quiet)sfx(big?'glass':'crackg',x,z);return true}
// a car or a body thrown against a wall: every pane it touches
function bump(x,y,z,v){if(v<3.5)return;for(const h of[.75,1.5])hit(x,y+h,z,Math.min(1.6,v*.12),h>1)}
function update(dt){if(sm&&sm.visible){let on=false;for(let i=0;i<SN;i++){const s=SH[i];if(s.t<=0)continue;on=true;s.t-=dt;if(s.y>s.g||s.vy>0){s.vy-=9.81*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;s.a+=s.w*dt;s.b+=s.w*.7*dt;if(s.y<=s.g){s.y=s.g;if(s.vy<-1.6){s.vy*=-.22;s.vx*=.5;s.vz*=.5;s.w*=.4}else{s.vy=0;s.a=Math.PI/2;s.b*=1}}}
      const k=s.s*Math.min(1,s.t);q4.setFromEuler(e3.set(s.a,s.b,0));m4.compose(v1.set(s.x,s.y,s.z),q4,s3.set(k,k,k));if(s.t<=0)m4.makeScale(0,0,0);sm.setMatrixAt(i,m4)}sm.instanceMatrix.needsUpdate=true;if(!on)sm.visible=false}
  // new panes are fitted while nobody is around
  if((hn+=dt)>4){hn=0;for(const h of HO)if(h.R>0&&game.time-h.t>90&&hyp(h.x-focus.x,h.z-focus.z)>70){h.R=0;h.t=-1e9;h.x=h.y=h.z=1e6;U.gH.value[h.i].set(0,0,0,0)}}}
const open=b=>{if(!b){U.gX.value[1].x=0;return}U.gX.value[0].set(b[0],b[1],Math.cos(b[2]),Math.sin(b[2]));U.gX.value[1].set(b[3],b[4],b[5],b[6])};
// ---------------------------------------------------------------- polished floors and counters (PC picture only): the material writes how shiny it is into the alpha of
// the HDR picture (2 + 2 x shine), a half-size pass then walks every reflected ray through the depth buffer (level surfaces only) and comp mixes the result in
function floor(m,rough,k){const s=k||(rough<.2?1:rough<.32?.8:rough<.45?.5:rough<.6?.28:0);if(!POST||!s||m.userData.ssr)return m;m.userData.ssr=s;const pb=m.onBeforeCompile,pk=m.customProgramCacheKey;
  m.onBeforeCompile=(a,r)=>{if(pb)pb.call(m,a,r);a.fragmentShader=a.fragmentShader.replace('#include <dithering_fragment>',`#include <dithering_fragment>\n{vec3 uN=normalize((vec4(normal,0.)*viewMatrix).xyz);if(uN.y>.9)gl_FragColor.a=${(2+2*s).toFixed(3)};}`)};m.customProgramCacheKey=()=>(pk?pk.call(m):'')+'|ssr'+s;m.needsUpdate=true;return m}
let sr=null;const sVP=new THREE.Matrix4();
function ssr(P,pass){const C_=P.comp.uniforms;if(!C_.sr)return;const on=!OFF&&(WET.on||INTON||window.__INPIN||(window.__SHOPG&&__SHOPG.ON.size));C_.srK.value=on?1:0;if(!on)return;
  if(!sr){const rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,stencilBuffer:false});
    const m=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{t:{value:null},d:{value:null},iVP:{value:new THREE.Matrix4()},VP:{value:sVP},c:{value:new THREE.Vector3()},nf:{value:new THREE.Vector2()}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:`varying vec2 v;uniform sampler2D t,d;uniform mat4 iVP,VP;uniform vec3 c;uniform vec2 nf;float ld(float z){return 2.*nf.x*nf.y/(nf.y+nf.x-(z*2.-1.)*(nf.y-nf.x));}
      void main(){gl_FragColor=vec4(0.);float a=texture2D(t,v).a;if(a<2.05)return;vec4 q=iVP*vec4(v*2.-1.,texture2D(d,v).x*2.-1.,1.);vec3 p=q.xyz/q.w,V=normalize(p-c);if(V.y>-.004)return;vec3 R=vec3(V.x,-V.y,V.z);float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))),s=.05,l=0.;vec2 hu=vec2(-1.);
        for(int i=0;i<30;i++){float n=s*(1.+.06*j);vec4 w=VP*vec4(p+R*n,1.);if(w.w<=0.)break;vec2 u=w.xy/w.w*.5+.5;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)break;float z=ld(texture2D(d,u).x),e=w.w-z;
          if(e>0.&&e<.12+(n-l)*1.4){float A=l,B=n;for(int k=0;k<5;k++){float m=(A+B)*.5;vec4 x=VP*vec4(p+R*m,1.);vec2 y=x.xy/x.w*.5+.5;if(x.w>ld(texture2D(d,y).x))B=m;else A=m;hu=y;}s=B;break;}l=n;s=n*1.2+.03;}
        if(hu.x<0.)return;vec2 g=smoothstep(vec2(0.),vec2(.09),hu)*smoothstep(vec2(0.),vec2(.09),1.-hu);float F=.045+.955*pow(1.-clamp(-V.y,0.,1.),5.),k=(a-2.)*.5;gl_FragColor=vec4(min(texture2D(t,hu).rgb,vec3(6.)),clamp(F*1.7*k,0.,.85)*g.x*g.y*exp(-s*.12));}`});sr={rt,m}}
  const w=P.rt.width>>1,h=P.rt.height>>1;if(sr.rt.width!==w||sr.rt.height!==h)sr.rt.setSize(w,h);const u=sr.m.uniforms;u.t.value=P.rt.texture;u.d.value=P.rt.depthTexture;sVP.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);u.iVP.value.copy(sVP).invert();u.c.value.copy(camera.position);u.nf.value.set(camera.near,camera.far);pass(sr.m,sr.rt);C_.sr.value=sr.rt.texture}
return{floor,ssr,patch,ROOM,U,pane,dyn,near,mirror,hit,bump,update,open,OFF,LO,get n(){return N},HO,get cur(){return cur}}})();window.__GLASS=GLASS;
