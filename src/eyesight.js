/* ---------- v184: first person = through your own eyes ----------
   Only in first person (on foot, in houses, in a car, in a cockpit); third person is untouched. SIGHT (window.__SIGHT {k,K,L}; ?nosight = off; knob Q_.eye: 1 all, .5 without blur, 0 off).
   What an eye does and a camera does not:
   1. focus: the lens of the eye turns to whatever is in the middle of the view, in about a third of a second (one pixel that remembers a distance). Blur = pupil size x difference in dioptres,
      so it is real: your hand or a wheel close by is soft while you look down the street, the far end is soft while you look at a wall. At night the pupil is wide, so it is softer.
   2. only the middle is sharp: away from it detail and then colour fade.
   3. eyelids: blinks (more when you turn fast or get hurt), half closed against the sun with the lashes in view, opening when you go into first person.
   4. the sun: fine coloured needles round it (the fibres of the lens), and a spot that stays on the retina after you looked into it.
   5. getting used to light: coming out of a house is too bright for a moment, going in is dark at first (the slow part sits in eyes.js; phones do it here).
   6. night: grain of the rods.
   PC: one pass in place of the last one plus a 1-pixel pass. Phones: one pass over a copy of the picture that skips every point it does not change. Third person costs nothing. */
const SIGHT=(()=>{
  const OFF={on:false,k:0,frame(){},post(){},screen(){},blink(){},toggle(){return 0}};if(window.__ULTRA||/[?&]nosight\b/.test(location.search))return window.__SIGHT=OFF;
  const V2=THREE.Vector2,K={dof:1.5,per:.005,lid:1,sun:1,vig:.2,grain:1},A={on:false,k:0,K,L:0,sg:0,mis:0,B:0,D:0};
  const U={t:{value:null},dT:{value:null},fX:{value:null},rp:{value:new V2()},as:{value:1.6},tn:{value:.6},k:{value:0},L:{value:0},sp:{value:new V2()},sg:{value:0},sC:{value:new THREE.Color()},ab:{value:new THREE.Vector3(.5,.5,0)},ng:{value:0},ti:{value:0},pu:{value:0},mis:{value:0},ex:{value:1},br:{value:.5},cN:{value:.05},cF:{value:1000},kp:{value:K.per},kv:{value:K.vig},kg:{value:1},bl:{value:0},dk:{value:0},lq:{value:[0,1,2,3].map(()=>new THREE.Vector4())}};
  const FS=`varying vec2 v;uniform sampler2D t,dT,fX;uniform vec2 rp,sp;uniform float as,tn,k,L,sg,ng,ti,pu,mis,ex,br,cN,cF,kp,kv,kg,bl,dk;uniform vec3 sC,ab;uniform vec4 lq[4];
    float hs(float n){return fract(sin(n*127.1)*43758.5453);}float ns(float x){float i=floor(x),f=x-i;f=f*f*(3.-2.*f);return mix(hs(i),hs(i+1.),f);}float h2(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
    float iz(vec2 u){float d=texture2D(dT,u).x*2.-1.;return (cF+cN-d*(cF-cN))/(2.*cN*cF);}
    void main(){vec2 q=v*2.-1.;float H=1./rp.y,ec=atan(length(q*vec2(as,1.))*tn);
      float pe=smoothstep(.28,.95,ec)*k,Rp=pe*kp*H+mis*.012*H,R=Rp;
    #ifdef DEP
      float f0=texture2D(fX,vec2(.5)).x,z0=iz(v),mxC=.011*H,c0=min(abs(z0-f0)*pu,mxC),nr=0.;
      for(int i=0;i<6;i++){float a=float(i)*1.0472+.4;float z=iz(v+vec2(cos(a),sin(a))*rp*mxC*.7);if(z>z0*1.15+.02)nr=max(nr,min(abs(z-f0)*pu,mxC));}R=max(Rp,max(c0,nr));
    #endif
      /* lids and lashes */
      float yu=mix(1.8,-.62,L)-.5*q.x*q.x*(1.-.7*L),yl=mix(-1.9,-.08,L)+.34*q.x*q.x*(1.-.7*L),sf=.26;float lu=smoothstep(yu-sf,yu+sf,q.y),ld=max(lu,1.-smoothstep(yl-sf,yl+sf,q.y));
      float la=0.;if(L>.02){float a=q.x*(1.+.22*(yu-q.y))*26.,w=yu-sf*.4-q.y;la=smoothstep(.4,.85,ns(a*1.5+3.)*.6+ns(a*3.1)*.5)*smoothstep(.3,.0,w)*step(0.,w+.5)*smoothstep(.02,.2,L)*.62;}
      vec2 cn=q*vec2(.92,.98)+vec2(0.,-.05);float vg=smoothstep(.62,1.9,dot(cn,cn))*kv*k;
      /* the sun in the lens */
      vec3 gl=vec3(0.);float g1=0.,fs=1.;if(sg>.004){if(all(lessThan(abs(sp-.5),vec2(.49)))){fs=0.;for(int i=0;i<5;i++){vec2 o=i==0?vec2(0.):vec2(cos(float(i)*1.5708),sin(float(i)*1.5708))*H*.008;vec3 s_=texture2D(t,sp+o*rp).rgb;fs+=smoothstep(.72,.95,min(s_.r,min(s_.g,s_.b)))*.2;}}/* leaves and clouds in front of the sun: only what still shines counts */vec2 d=(v-sp)*vec2(as,1.);float r=length(d),a=atan(d.y,d.x)*57.3*.5;float n=pow(ns(a*1.7+9.)*.55+ns(a*4.3)*.45,5.)*3.2;g1=sg*fs*(n*exp(-r*9.)*.26+1.3*exp(-r*r*420.)+.3*exp(-r*11.));gl=g1*mix(sC,mix(vec3(1.,.62,.4),vec3(.55,.8,1.),smoothstep(.12,.42,r+.12*ns(a*2.)-.06)),smoothstep(.05,.2,r)*.6);}
      /* the same needles, short, round street lamps at night */
      if(ng>.05)for(int i=0;i<4;i++){vec4 w=lq[i];if(w.z<.01)continue;vec2 d=(v-w.xy)*vec2(as,1.);float r=length(d);if(r>.4)continue;float a=atan(d.y,d.x)*28.65+w.w;float n=pow(ns(a*1.9+9.)*.55+ns(a*4.7)*.45,5.)*1.15*exp(-r*(26.+16.*ns(a*3.)))*w.z*ng*k;g1+=n;gl+=n*mix(vec3(1.,.78,.46),vec3(1.,.6,.42),smoothstep(.03,.14,r));}
      vec2 dA=(v-ab.xy)*vec2(as,1.);float af=min(1.,ab.z*1.5)*(1.-sg)*smoothstep(.11,.05,length(dA)*(1.+.25*ns(atan(dA.y,dA.x)*2.+5.)));/* blinded: white from the sun outward, over everything if you keep staring */float bv=bl*mix(.3,1.,fs)*clamp(1.32*exp(-dot(dA,dA)*.55),0.,1.);
    #ifndef DEP
      if(R<.7&&ld<.004&&la<.004&&vg<.004&&g1<.004&&af<.004&&abs(ex-1.)<.004&&bv<.004&&dk<.004&&ng*kg*k<.05)discard;
    #endif
      vec3 c=texture2D(t,v).rgb;c*=c;
      if(R>.7){float jt=6.2832*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),W=.35,lo=max(0.,log2(R*.42));c=texture2DLodEXT(t,v,Rp>.7?max(0.,log2(Rp*.42)):0.).rgb;c*=c*W;
        for(int i=0;i<TAPS;i++){float s=sqrt((float(i)+.5)/float(TAPS)),a=float(i)*2.39996+jt,r=s*R;vec2 u=clamp(v+vec2(cos(a),sin(a))*r*rp,rp,1.-rp);float w=1.;
    #ifdef DEP
          float z=iz(u),cc=min(abs(z-f0)*pu,mxC);if(z<z0*1.1)cc=min(cc,c0);/* what lies behind never runs over a sharp edge */w=smoothstep(r-1.,r+.4,max(Rp,cc)+.3);
    #endif
          vec3 x=texture2DLodEXT(t,u,lo).rgb;c+=x*x*w;W+=w;}c/=W;}
      float l=dot(c,vec3(.2126,.7152,.0722));c=mix(c,vec3(l),pe*.2);
      c*=1.-vg;if(ex!=1.)c=1.-pow(max(1.-c,vec3(0.)),vec3(ex));
      c=mix(c,vec3(dot(c,vec3(.33)))*mix(vec3(.42,.07,.42),vec3(.05,.42,.28),smoothstep(.035,.085,length(dA))),af*.85);c*=1.-.5*dk;c=c+gl*(1.-c*.7);c=mix(c,vec3(1.,.975,.91),bv);
      if(ng*kg>.01){float g=(h2(floor(gl_FragCoord.xy/max(1.,H/620.))+fract(ti*7.3)*91.)-.5);c=max(c+g*(.012+.1*sqrt(max(l,0.)))*.22*ng*kg*k*(1.-smoothstep(.1,.4,l)),0.);}
      vec3 lc=vec3(.105,.03,.017)*(.15+br*1.1);c=mix(c,c*.12,la*(1.-ld));c=mix(c,lc*(.75+.25*ns(q.x*3.+q.y*5.)),ld);
      gl_FragColor=vec4(sqrt(clamp(c,0.,1.))+(h2(v+ti)-.5)/255.,1.);}`;
  const mk=D=>new THREE.ShaderMaterial({vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:FS,uniforms:U,defines:D,depthTest:false,depthWrite:false});
  // ---------------------------------------------------------------- what the eyes do, once a picture
  let was=false,T=0,nb=3,bt=9,yaw=0,rt=0,hp=null,ry=0,vis=0,occ=0,inn=null,ex=1,squ=0;let lt=0,LN=[],fr=0;const _s=new THREE.Vector3(),_l=new THREE.Vector3(),BL=[.07,.05,.19];
  const inside=()=>!!(INTON||window.__INPIN);
  // v185: B turns blinking off and on (kept for next time)
  A.on_=1;try{if(localStorage.getItem('wc-blink')==='0')A.on_=0}catch(e){}
  A.toggle=()=>{A.on_=A.on_?0:1;try{localStorage.setItem('wc-blink',A.on_)}catch(e){}if(A.on_)A.blink();return A.on_};
  A.blink=()=>{if(bt>.4&&A.on_)bt=0};
  const isFP=()=>{if(game.mode!=='play'||!Q_.eye||window.__ADM&&__ADM.fly)return false;if(player.veh)return!!player.veh.fpOn;if(player.car)return(carZoom===3||FPON)&&!player.car.dead;return FPON&&!(window.SEAT&&SEAT.camVeh())};
  // a tree between you and the sun
  const shade=(p,d)=>{const T=window.__TRS;if(!T)return false;for(let i=0;i<T.length;i++){const t=T[i],x=t.x-p.x,z=t.z-p.z;if(x>30||x<-30||z>30||z<-30)continue;const s=t.s||1,y=(t.y||0)+4.2*s-p.y,k=x*d.x+y*d.y+z*d.z;if(k>0&&x*x+y*y+z*z-k*k<5.5*s*s)return true}return false};
  A.frame=()=>{const on=isFP();if(!on){if(was){was=false;A.on=false;A.k=0;U.ab.value.z=0;if(window.__EYE&&__EYE.cut)inn=null}return}
    const n=game.time,dt=clamp(n-T,0,.1);T=n;A.on=true;
    if(!was){was=true;A.k=0;bt=9;A.L=1;A.mis=1;A.B=A.D=0;nb=5+Math.random()*4;yaw=camYaw;hp=player.hp;inn=inside();ex=1;vis=0;A.op=0}
    A.k=Math.min(1,A.k+dt*4);A.mis=Math.max(0,A.mis-dt*2.4);if(A.op<1)A.op=Math.min(1,A.op+dt*2.6);
    const w=Math.abs(wrap(camYaw-yaw))/Math.max(dt,.004);yaw=camYaw;rt=lerp(rt,w,Math.min(1,dt*9));
    // blinks: now and then, with a fast turn of the head, when hurt; never while aiming
    nb-=dt;const aim=inp.aim&&!player.car;if(rt>4.2&&nb<4){A.blink();nb=4+Math.random()*4}if(hp!==null&&player.hp<hp-1)A.blink();hp=player.hp;if(nb<0){if(!aim)A.blink();nb=A.B>.3?.6+Math.random()*.9:(player.car||player.veh?6:3)+Math.random()*4.5}
    let b=0;if(bt<.4){bt+=dt;const[a,h,o]=BL;b=bt<a?bt/a:bt<a+h?1:Math.max(0,1-(bt-a-h)/o);b=b*b*(3-2*b)}
    // the sun: is it in view and free
    const d=A.d=skyU.sd.value;_s.copy(d).multiplyScalar(150).add(camera.position).project(camera);const f=_s.z<1&&Math.abs(_s.x)<1.5&&Math.abs(_s.y)<1.6?1:0;occ-=dt;if(occ<=0){occ=.12;const p=camera.position;A.fr=f&&!inside()&&d.y>.01&&rayBoxes(p.x,p.y,p.z,d.x,d.y,d.z,300,true)>=299&&!shade(p,d)?1:0}
    lt-=dt;if(nightF>.05){if(lt<=0){lt=.5;LN=window.__BEAM&&__BEAM.lamps?__BEAM.lamps(8,70):[]}const p=camera.position;for(let j=0;j<4;j++){const q=U.lq.value[j],l=LN[j];let t=0;if(l){_l.set(l[0],l[1],l[2]);const D=_l.distanceTo(p);if((fr+j)%8===0||q.id!==l){q.id=l;q.fr=!inside()&&rayBoxes(p.x,p.y,p.z,(l[0]-p.x)/D,(l[1]-p.y)/D,(l[2]-p.z)/D,D,true)>=D-1.2}
      _l.project(camera);if(_l.z<1&&Math.abs(_l.x)<1.3&&Math.abs(_l.y)<1.3){q.x=_l.x*.5+.5;q.y=_l.y*.5+.5;q.w=(l[0]*.37+l[2]*.61)%40;if(q.fr)t=.06+.94*(1-smooth(6,55,D))**1.5}}q.z+=(t-q.z)*Math.min(1,dt*10)}fr++}
    const off=f?Math.max(Math.abs(_s.x),Math.abs(_s.y)):9,day=(1-nightF)*clamp(1-(window.__WX&&__WX.dark||0)*1.6,0,1)*(1-(window.__WX&&__WX.rain||0)),tg=f*A.fr*day*(1-smooth(.75,1.45,off));vis+=(tg-vis)*Math.min(1,dt*9);{/* looking straight into it: blinded in about a second, a second and a half to see again, longer until it is all back. A car or a cockpit has a visor */const t=vis*(1-smooth(.14,.75,off))*(player.car||player.veh?.5:1);A.B+=(t-A.B)*(1-Math.exp(-dt/(t>A.B?.75:.8)));if(A.B<.004)A.B=0;const k=Math.min(1,A.B*1.2)*(1-vis*.7);A.D=k>A.D?k:Math.max(0,A.D*Math.exp(-dt/2.2)-dt*.01)}A.sg=vis*K.sun;
    squ+=((vis*(1-smooth(.1,1.1,off))*.17+A.B*.17+(ex>1.05?(ex-1)*.1:0))-squ)*Math.min(1,dt*(squ<vis*.1?6:2.5));
    A.L=Math.max(b,1-A.op*A.op*(3-2*A.op),squ)*K.lid;
    U.sp.value.set(_s.x*.5+.5,_s.y*.5+.5);const q=U.ab.value;if(f&&vis>.35&&off<.8){const m=Math.min(1,dt*3);if(q.z<.05){q.x=U.sp.value.x;q.y=U.sp.value.y}q.x+=(U.sp.value.x-q.x)*m;q.y+=(U.sp.value.y-q.y)*m;q.z=Math.min(1,q.z+dt*.8)}else q.z*=Math.exp(-dt*.28);A.ai=q.z;
    // phones: the slow part of getting used to the light
    const i=inside();if(i!==inn){if(inn!==null&&nightF<.5)ex=i?.5:2;inn=i}ex+=(1-ex)*Math.min(1,dt*(ex>1?1.5:.8));if(Math.abs(ex-1)<.01)ex=1;
    U.bl.value=A.B*K.sun;U.dk.value=A.D*K.sun;U.k.value=A.k;U.L.value=A.L;U.sg.value=A.sg;U.sC.value.set('#ffe9c8').lerp(sun.color,.3);U.ng.value=nightF*(i?.4:1);U.ti.value=n%10;U.mis.value=A.mis*A.mis;U.as.value=camera.aspect;U.tn.value=Math.tan(camera.fov*PI/360);U.br.value=i?.45:1-.93*nightF;U.kp.value=Q_.eye<1?0:K.per;U.kv.value=K.vig;U.kg.value=K.grain;
  };
  // ---------------------------------------------------------------- PC
  let R2=null,F,M,mF,ix=0,t1=0;
  A.post=(P,pass)=>{const w=P.rt.width,h=P.rt.height;
    if(!R2){R2=new THREE.WebGLRenderTarget(w,h,{minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:true,depthBuffer:false,stencilBuffer:false});const o={type:THREE.HalfFloatType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:false,stencilBuffer:false};F=[new THREE.WebGLRenderTarget(1,1,o),new THREE.WebGLRenderTarget(1,1,o)];M=mk({DEP:1,TAPS:18});
      mF=new THREE.ShaderMaterial({vertexShader:M.vertexShader,depthTest:false,depthWrite:false,uniforms:{dT:U.dT,cN:U.cN,cF:U.cF,q:{value:null},r:{value:1},m:{value:3},a:{value:1}},fragmentShader:'uniform sampler2D dT,q;uniform float cN,cF,r,m,a;void main(){float s=0.,w=0.;for(int x=-2;x<=2;x++)for(int y=-2;y<=2;y++){vec2 o=vec2(float(x),float(y));float k=exp(-dot(o,o)*.35),d=texture2D(dT,vec2(.5)+o*.011*vec2(a,1.)).x*2.-1.;s+=min((cF+cN-d*(cF-cN))/(2.*cN*cF),m)*k;w+=k;}s/=w;float p=texture2D(q,vec2(.5)).x;if(!(p>=0.&&p<9.))p=s;gl_FragColor=vec4(mix(p,s,r),0.,0.,1.);}'})}
    if(R2.width!==w||R2.height!==h)R2.setSize(w,h);
    const ve=player.car||player.veh,n=game.time,dt=clamp(n-t1,0,.2);t1=n;U.dT.value=P.rt.depthTexture;U.cN.value=camera.near;U.cF.value=camera.far;
    // the road, not the wheel in front of it, unless you look down at the dials
    mF.uniforms.m.value=ve?(camPitch<-.3?1.6:.12):2.6;mF.uniforms.a.value=1/camera.aspect;mF.uniforms.r.value=A.k<=.1?1:1-Math.exp(-dt/.13);mF.uniforms.q.value=F[ix].texture;ix^=1;pass(mF,F[ix]);U.fX.value=F[ix].texture;
    U.pu.value=Q_.eye<1?0:lerp(.0015,.0027,nightF)*K.dof*(ve?.5:1)*h*.5/U.tn.value;U.ex.value=1;U.rp.value.set(1/w,1/h);pass(P.fxaa,R2);U.t.value=R2.texture;pass(M,null)};
  // ---------------------------------------------------------------- phones, and a PC without the picture steps
  let tx=null,mp=null,sc=null,cm=null,qd=null;const z0=new V2(0,0);
  A.screen=()=>{if(!A.on)return;const w=renderer.domElement.width,h=renderer.domElement.height;
    if(!mp){mp=mk({TAPS:8});sc=new THREE.Scene();cm=new THREE.OrthographicCamera(-1,1,1,-1,0,1);qd=new THREE.Mesh(new THREE.PlaneGeometry(2,2),mp);qd.frustumCulled=false;sc.add(qd)}
    if(!tx||tx.image.width!==w||tx.image.height!==h){if(tx)tx.dispose();tx=new THREE.DataTexture(null,w,h,THREE.RGBFormat);tx.minFilter=THREE.LinearMipmapLinearFilter;tx.magFilter=THREE.LinearFilter;tx.generateMipmaps=true;tx.__wcNoRel=1;tx.__wcGPU=1;tx.needsUpdate=true}
    renderer.copyFramebufferToTexture(z0,tx);U.t.value=tx;U.rp.value.set(1/w,1/h);U.ex.value=ex;U.kg.value=0;const ac=renderer.autoClear;renderer.autoClear=false;try{renderer.render(sc,cm)}finally{renderer.autoClear=ac}};
  return window.__SIGHT=A})();
