/* ---------- v148: car damage on every body ----------
   The old dents edited vertex arrays, which real cars, buses and trucks no longer have (dropped after upload). Now a hit is a short list of
   dents per car (centre, radius, push, up to 8) and the GPU bends the shell: every mesh of a damaged car gets its own copy of its material whose
   vertex shader pushes the panel in with folds, buckles the bonnet, drops the bumper corner and re-computes the normal; the fragment shader adds
   scraped paint and creases, star cracks and holes in the glass and dead lamps. No vertex copies: a damaged car costs a few small materials.
   dentCar(c, px,pz, nx,nz, amt) as before; restoreCar(c) (respray, garage) puts the car right again. Debug: __CDMG */
const CDMG=(()=>{
  const N=8,LO=!!(window.__LITE||window.__MOB),MAXC=LO?4:12,LIVE=[],V4=THREE.Vector4,_m=new THREE.Matrix4(),_i=new THREE.Matrix4();
  const DEF=`uniform vec4 uDa[${N}],uDb[${N}];uniform vec4 uDc,uDd,uDe;uniform float uDs;uniform mat4 uDM,uDI;varying vec4 vDt;
vec3 wcDef(vec3 p,out float am){vec3 o=vec3(0.);am=0.;
 for(int i=0;i<${N};i++){vec4 a=uDa[i];if(a.w<=0.)continue;vec3 d=p-a.xyz;d.y*=.7;float q=length(d)/a.w;if(q>=1.)continue;float f=1.-q;f=f*f*(3.-2.*f);float A=length(uDb[i].xyz),k=float(i);
  float cr=1.+.34*sin(p.x*7.3+p.y*5.1+k*2.)*cos(p.z*6.1-p.y*8.3+k)+.09*sin(p.z*17.+p.x*13.-p.y*9.+k);
  o+=uDb[i].xyz*f*cr;o.y+=A*f*(.16*sin(p.x*6.+p.z*5.+k)-.14*smoothstep(.75,.3,p.y));
  o.y-=uDb[i].w*f*step(uDe.x+uDe.z,abs(p.z))*smoothstep(.62,.35,p.y)*clamp(.5+(p.x-a.x*.3)*sign(a.x+.001),0.,1.);am=max(am,min(1.,A*3.6)*f);}
 if(uDc.x>.001){float t=(p.z-uDc.y)/(uDc.z-uDc.y);if(t>0.&&t<1.1){float s=(1.-smoothstep(.72,.95,abs(p.x)/uDd.x))*smoothstep(uDd.y-.2,uDd.y-.03,p.y);float b=t<.55?t/.55:max(0.,(1.1-t)/.55);o.y+=uDc.x*s*b*b*(3.-2.*b);o.z-=uDc.x*.35*s*t;am=max(am,s*b*min(.45,uDc.x*1.6));}}
 {float w0=min(length(vec2(p.z-uDe.x,p.y-uDe.z)),length(vec2(p.z-uDe.y,p.y-uDe.z)));o*=mix(.3,1.,smoothstep(uDe.z*.95,uDe.z*1.9,w0));}
 float l=length(o);if(l>.6)o*=.6/l;return p+o*uDs;}
`;
  const FR=`varying vec4 vDt;uniform vec4 uDc;uniform vec4 uDg;uniform float uDk;uniform float uDs;
float dh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float dn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(dh(i),dh(i+vec2(1.,0.)),f.x),mix(dh(i+vec2(0.,1.)),dh(i+vec2(1.,1.)),f.x),f.y);}
`;
  const FC=`{float D=vDt.w;vec3 bp=vDt.xyz;
 if(uDs>1.01&&D>.09)discard;// the cabin lining never pokes through a pushed-in panel
 if(uDk<.5){if(D>.015){vec2 sp=vec2(bp.z+bp.x*.8,bp.y);float s1=dn(vec2(sp.x*2.,sp.y*140.)+dn(sp*5.)*3.),s2=dn(vec2(sp.x*5.+9.,sp.y*160.)),pt=dn(sp*9.)*.6+dn(sp*23.)*.4;
   float sc=smoothstep(.83-.16*D,.93-.13*D,s1)*smoothstep(.04,.5,D)*smoothstep(.35,.6,pt+D*.12);float fl=smoothstep(.72,.76,dn(sp*15.)*.65+dn(sp*37.)*.35)*smoothstep(.45,.9,D);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.35,.34),sc*.6);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.1,.095,.09),vec3(.24,.23,.22),s2),fl*.8);
   diffuseColor.rgb*=1.-.28*smoothstep(.25,.9,D)*dn(sp*4.+3.);wDR=max(sc*.35,fl*.45)+.12*D;}}
 else if(uDk<1.5){float K=uDc.w;if(K>.01){vec3 q=bp-uDg.xyz;vec2 u=abs(uDg.w)>.5?vec2(q.z,q.y*1.3):vec2(q.x,q.y*1.3);float fd=abs(uDg.w)>.5?1.-smoothstep(.2,.35,abs(q.x)):1.-smoothstep(.45,.62,abs(q.z));float r=length(u),a=atan(u.y,u.x)/6.2832;float n=dn(u*6.)*.05;
   float ra=abs(fract((a+n)*19.+dn(vec2(floor((a+n)*19.),3.))*.6)-.5)*r*.62,rb=abs(fract((a-n)*7.)-.5)*r*1.6,rg=abs(fract(r*(5.+3.*dn(vec2(floor(a*19.),1.)))+n*6.)-.5)*.2;
   float R=.35+K*1.5,w=.0022+.002*K;float ln=max(1.-smoothstep(w,w*2.4,ra),max(1.-smoothstep(w,w*2.2,rb),(1.-smoothstep(w,w*3.,rg))*step(r,R*.55)))*(1.-smoothstep(R*.6,R,r))*fd;
   float cr=smoothstep(.12+.2*K,.0,r)*.8*fd;if(K>.8&&fd>.5&&r<(K-.55)*(.35+.3*dn(vec2(a*22.,2.))))discard;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.82,.88,.9),max(ln,cr));diffuseColor.a=mix(diffuseColor.a,.95,max(ln*.9,cr));wDR=max(ln,cr)*.6;}}
 else diffuseColor.rgb*=1.-smoothstep(.12,.3,D);}
`;
  function dentMat(m,U,kind,M,Mi,sc){const n=m.clone(),ob=m.onBeforeCompile,k0=m.customProgramCacheKey.call(m);
    for(const k of['toneMapped','polygonOffset'])if(m[k]!==undefined)n[k]=m[k];if(m.defines)n.defines=Object.assign({},m.defines);
    n.onBeforeCompile=function(sh,r){if(ob)ob.call(n,sh,r);Object.assign(sh.uniforms,U,{uDk:{value:kind},uDs:{value:sc},uDM:{value:M},uDI:{value:Mi}});
      let v=sh.vertexShader,f=sh.fragmentShader;v=v.replace('#include <common>','#include <common>\n'+DEF);
      v=v.replace('#include <begin_vertex>','vec3 wP0=(uDM*vec4(position,1.)).xyz;float wA;vec3 wPd=wcDef(wP0,wA);vDt=vec4(wP0,wA);\n#include <begin_vertex>\ntransformed=(uDI*vec4(wPd,1.)).xyz;'/* v185: three's own step stays: later versions hang their own values on it (v183: without them the whole car burned white) */);
      v=v.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
{vec3 bP=(uDM*vec4(position,1.)).xyz;float a0,a1;vec3 q0=wcDef(bP,a0);if(a0>.002){vec3 nB=normalize(mat3(uDM)*objectNormal),t1=normalize(abs(nB.y)<.9?cross(vec3(0.,1.,0.),nB):cross(vec3(1.,0.,0.),nB)),t2=cross(nB,t1);
 vec3 nN=cross(wcDef(bP+t1*.05,a1)-q0,wcDef(bP+t2*.05,a1)-q0);if(dot(nN,nN)>1e-12)objectNormal=normalize(mat3(uDI)*normalize(mix(nB,normalize(nN),.9)));}}`);
      f=f.replace('#include <common>','#include <common>\n'+FR).replace('#include <color_fragment>','#include <color_fragment>\nfloat wDR=0.;\n'+FC);
      f=f.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+wDR,.04,1.);');
      f=f.replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n#ifdef CLEARCOAT\nmaterial.clearcoat*=1.-clamp(wDR*2.,0.,1.);\n#endif');
      sh.vertexShader=v;sh.fragmentShader=f};
    n.customProgramCacheKey=()=>k0+'|dent148';try{if(XENV.indexOf(m)>=0)XENV.push(n)}catch(e){}return n}
  function free(c){const D=c.dmgG;if(!D)return;for(const q of D.L){if(q.o.material===q.n)q.o.material=q.m;q.o.layers.mask=q.lay;q.n.dispose();try{const i=XENV.indexOf(q.n);if(i>=0)XENV.splice(i,1)}catch(e){}}D.L=[];D.key=''}
  const SKIP=c=>new Set([c.mL,c.mD,c.mR,c.mP,c.mLs,c.sw,c.swm,c.blob,c.beam,c.l1,c.l2,c.mI,c.bk]);
  function apply(c){const D=c.dmgG,r=c._real,key=(r&&c._realOn?r.k+(r.io?'i':''):'p')+c.b.children.length+(c._sp?'s'+c._sp.fil:'');if(D.key===key)return;free(c);D.key=key;
    const sk=SKIP(c);CPART.pose(c,0);c.b.updateMatrixWorld(true);_i.copy(c.b.matrixWorld).invert();
    const walk=o=>{if(sk.has(o)||(r&&o===r.sp)||o===c.dp||o===c.dh)return;if(o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&o.layers.mask!==(1<<31|0)&&o.material&&!Array.isArray(o.material)&&!o.material.isShaderMaterial&&o.material.colorWrite!==false){
        const m=o.material,M=new THREE.Matrix4().multiplyMatrices(_i,o.matrixWorld),Mi=M.clone().invert();const kind=m.blending===THREE.AdditiveBlending?2:m===CM.glass||m===GLASSCRACK||(m.transparent&&!m.depthWrite)?1:0;
        const n=dentMat(m,D.U,kind,M,Mi,o.userData.p==='int'||/^int/.test(o.name)||o===c.mT?1.02:/arch/.test(o.name)?.12:1);D.L.push({o,m,n,lay:o.layers.mask});o.material=n;if(o.layers.mask===1)o.layers.set(1)}
      for(const ch of o.children)walk(ch)};
    for(const ch of c.b.children)walk(ch);CPART.pose(c)}
  // v170: amt = how deep the metal goes in (m), wd = how wide the thing was (m): the dent has the size of what made it (crashCar in dmg.js)
  function hit(c,px,pz,nx,nz,amt,wd=1){if(!c||c.dead||c.gone||amt<.012)return;amt=Math.min(amt,.5);const t=c.t,s=Math.sin(c.h),k=Math.cos(c.h);if(Math.abs(nx*k-nz*s)>.7)amt=Math.min(amt,.3);const dx=px-c.x,dz=pz-c.z;
    const lx=clamp(dx*k-dz*s,-t.W/2,t.W/2),lz=clamp(dx*s+dz*k,-t.L/2,t.L/2),ux=nx*k-nz*s,uz=nx*s+nz*k;
    let D=c.dmgG;if(!D){const Z=()=>Array.from({length:N},()=>new V4());D=c.dmgG={d:[],L:[],key:'',hood:0,crack:0,total:0,U:{uDa:{value:Z()},uDb:{value:Z()},uDc:{value:new V4()},uDd:{value:new V4()},uDe:{value:new V4()},uDg:{value:new V4(0,1,0,0)}},wheel:[0,0]};LIVE.push(c);
      while(LIVE.length>MAXC){let b=-1,bd=0;LIVE.forEach((o,i)=>{if(o===c||o.driver===player)return;const q=hyp(o.x-focus.x,o.z-focus.z);if(q>=bd){bd=q;b=i}});if(b<0)break;const o=LIVE.splice(b,1)[0];free(o);o.dmgG=null}}
    const ly=clamp(.5+Math.random()*.22-SUSP.bodyAt(c,px,pz)*1.6,.3,.95),front=uz<-.5&&lz>t.L*.22,back=uz>.5&&lz<-t.L*.22;
    const R0=clamp(wd*.42,.17,.95)*(.62+.38*Math.min(1,amt/.12))+amt*.9;let e=D.d.find(q=>Math.hypot(q.x-lx,q.z-lz)<.55);
    if(e){const a=Math.min(.5,Math.hypot(e.ux,e.uz,amt))/* energies add up, not depths: ten taps are not one big crash */,vx=e.ux+ux*amt,vz=e.uz+uz*amt,l=Math.hypot(vx,vz)||1;e.ux=vx/l*a;e.uz=vz/l*a;e.r=Math.min(1.5,Math.max(e.r,R0))}
    else{e={x:lx,y:ly,z:lz,r:R0,ux:ux*amt,uz:uz*amt,sag:(front||back)&&amt>.17?amt*(.2+Math.random()*.35):0};if(D.d.length<N)D.d.push(e);else{let w=0;D.d.forEach((q,i)=>{if(Math.hypot(q.ux,q.uz)<Math.hypot(D.d[w].ux,D.d[w].uz))w=i});D.d[w]=e}}
    D.total+=amt;if(front&&amt>.15&&!c.custom)D.hood=Math.min(.4,Math.hypot(D.hood,(amt-.11)*1.05*Math.min(1,.45+wd*.35)));
    const cr=clamp((amt-.24)*3.4,0,1);if(cr>.02){D.crack=Math.min(1,D.crack+cr);const G=D.U.uDg.value;if(!D.cs){D.cs=1;const h=t.roof?t.roof[1]:1.3;
        if(Math.abs(ux)>.7)G.set(Math.sign(lx)*t.W*.44,h-.28,clamp(lz,-t.L*.18,t.L*.12),1);else G.set(clamp(lx,-t.W*.3,t.W*.3)*.7,h-.26,lz>0?t.L*.16:-t.L*.36,0)}
      if(!c.glassBroken&&amt>.26){c.glassBroken=true;for(let i=0;i<14;i++)puff(px+rnd(-.4,.4),c.y+1,pz+rnd(-.4,.4),{vy:rnd(1,2.8),g:9,l:.7,s:.05,ds:0,r:.85,gr:.9,b:.95,a:.9})}}
    if(front&&amt>.09&&Math.abs(lx)+R0*.6>t.W*.36&&!c.headBroken){c.headBroken=true;spark(px,c.y+.6,pz,6)}
    if(amt>.24){const i=lx>0?0:1;if(front||Math.abs(ux)>.6&&lz>0)D.wheel[i]=clamp(D.wheel[i]+(ux>0?-1:1)*((amt-.18)*.9),-.3,.3)}
    if(amt>.1)for(let i=0;i<Math.round(amt*26);i++)puff(px+rnd(-.3,.3),c.y+rnd(.3,.9),pz+rnd(-.3,.3),{vx:rnd(-2,2)+nx*2,vz:rnd(-2,2)+nz*2,vy:rnd(1,3.5),g:10,l:rnd(.6,1.2),s:rnd(.04,.1),ds:0,r:.1,gr:.1,b:.11,a:1});
    const A=D.U.uDa.value,B=D.U.uDb.value;D.d.forEach((q,i)=>{A[i].set(q.x,q.y,q.z,q.r);B[i].set(q.ux,0,q.uz,q.sag)});
    const cab=t.cab,z0=cab&&cab.length?Math.max(...cab.map(q=>q[0]))+.0:t.L*.18;D.U.uDc.value.set(D.hood,Math.min(z0,t.L*.3),t.L/2-.05,D.crack);D.U.uDd.value.set(t.W/2,D.hy||(D.hy=hoodY(c)),0,0);{const w=c.wF[0],g=t.geo&&t.geo.wz||(w?w.position.z:1.3);D.U.uDe.value.set(w?w.position.z:g,c.wR?c.wR.position.z:-g,t.wr||.33,0)}
    apply(c)}
  // bonnet height: just under the base of the windscreen
  function hoodY(c){const t=c.t,L=t.low,z=t.L*.3;if(L){let y=0;for(let i=0;i+1<L.length;i++){const a=L[i],b=L[i+1];if(Math.min(a[0],b[0])<=z&&Math.max(a[0],b[0])>=z&&a[0]!==b[0])y=Math.max(y,a[1]+(b[1]-a[1])*(z-a[0])/(b[0]-a[0]))}if(y>.4)return y-.04}return(t.roof?t.roof[1]:1.45)*.6}
  let tk=0;
  function frame(dt){tk+=dt;for(let i=LIVE.length-1;i>=0;i--){const c=LIVE[i],D=c.dmgG;if(!D){LIVE.splice(i,1);continue}if(c.gone||c.dead){free(c);if(c.gone){LIVE.splice(i,1);c.dmgG=null}continue}
      if(c.g.visible){apply(c);for(let j=0;j<c.wF.length;j++){const w=c.wF[j],a=D.wheel[w.position.x>0?0:1];if(a){if(Math.abs(w.rotation.z)<Math.abs(a))w.rotation.z=a;w.rotation.y+=a*.5}}
        if(D.hood>.26&&c.driver&&Math.random()<dt*5)smoke(c.x+Math.sin(c.h)*c.t.L*.38,c.y+1,c.z+Math.cos(c.h)*c.t.L*.38,.55,.75)}}}
  function fix(c){if(!c.dmgG)return;free(c);for(const w of c.wF)w.rotation.z=0;c.dmgG=null;const i=LIVE.indexOf(c);if(i>=0)LIVE.splice(i,1)}
  return window.__CDMG={hit,frame,fix,reset:free,LIVE,N}
})();
