/* ---------- v45: real aircraft models + afterburners + showcase platform ----------
   Real 3D models (www/models/*.glb) were converted from FlightGear aircraft (GPL-2.0, credits in www/models/CREDITS.txt) by tools/models/ac2glb.py:
   +z nose, +y up, origin on the ground under the main wheels, metres, real length. Parts: gear (hidden with the gear up), mrotor/trotor/prop
   (spun here), glass, body cells (first person hides only the cell around the eye).
   REAL swaps the procedural model for the real one near the camera (LOD); far away the light procedural model stays.
   ABX: afterburner / exhaust: nozzle glow, plume shells with flicker, Mach diamonds, heat halo (HDR values so the bloom catches them). */
const REAL=(()=>{
  const LITE=!!window.__LITE,ULTRA=!!window.__ULTRA,HIDE=31;
  // nozzles [x,y,z,r,flat] measured on the real models; z = main-gear z of the game's model frame (physics contact points)
  const SPEC={
    f16:{noz:[[0,2.05,-4.1,.42]]},f16g:{noz:[[0,2.05,-4.1,.42]]},
    f15:{noz:[[.7,2.11,-5.3,.45],[-.7,2.11,-5.3,.45]]},
    f22:{noz:[[.48,1.82,-5.3,.42,.62],[-.48,1.82,-5.3,.42,.62]]},
    f35:{noz:[[0,2.25,-3.1,.46]]},
    fa18:{noz:[[.5,1.67,-5.0,.4],[-.5,1.67,-5.0,.4]]},
    sr71:{noz:[[4.14,2.56,-6.3,.7],[-4.14,2.56,-6.3,.7]]},
    f117:{noz:[]},c172:{},biz:{},a320:{},ec135:{}};
  const keyOf=V=>V.type==='heli'?'ec135':V.type!=='plane'?null:V.mil?V.mil:V.kind==='jet'?'f16g':V.kind==='biz'?'biz':V.kind==='liner'?(V.lt||'a320'):'c172';
  const zOf=(V,k)=>{if(!V)return 0;if(V.mil){try{return MIL.T[V.mil].gear[1][2]}catch(e){return 0}}return V.kind==='jet'?-1.2:V.kind==='biz'?-.6:V.kind==='liner'?0:-.55};
  const TPL={},LD={},MATS=[];let loader=null;
  const nearD=ULTRA?0:LITE?600:950,farD=nearD*1.12,loadD=LITE?900:1600;
  function load(k){if(TPL[k]||LD[k]||!THREE.GLTFLoader)return;LD[k]=1;loader=loader||new THREE.GLTFLoader();
    loader.load((window.__MODEL_BASE||'models/')+k+'.glb',g=>{try{TPL[k]=prep(k,g.scene)}catch(e){LD[k]='err';console.warn('model',k,e)}},undefined,e=>{LD[k]='err';console.warn('model',k,e&&e.message)})}
  const mcache=new Map();
  function prep(k,S){const mil=!!(SPEC[k]||SPEC[k.slice(3)]||{}).noz;const bb=new THREE.Box3(),hub={mrotor:null,trotor:null,prop:null};
    S.traverse(o=>{if(!o.isMesh)return;const part=o.name.split('_')[0];o.userData.part=part;
      let m=mcache.get(o.material);
      if(!m){m=o.material;if(part==='glass'){m.transparent=true;m.opacity=Math.min(m.opacity,.42);m.depthWrite=false;m.roughness=.06;m.metalness=.25;m.envMapIntensity=1.6;m.color.multiplyScalar(.85)}
        else{m.roughness=cl(m.roughness,mil?.42:.24,mil?.78:.6);m.metalness=mil?.22:.18;m.envMapIntensity=mil?.6:.95}
        if(m.map){m.map.anisotropy=LITE?2:8}m.needsUpdate=true;mcache.set(o.material,m);MATS.push(m)}
      o.material=m;o.castShadow=!LITE||part==='body';o.receiveShadow=true;o.frustumCulled=true;
      if(hub[part]!==undefined){o.geometry.computeBoundingBox();const b=o.geometry.boundingBox.clone();b.min.multiply(o.scale);b.max.multiply(o.scale);hub[part]=hub[part]?hub[part].union(b):b}});
    for(const p in hub)if(hub[p]){const c=hub[p].getCenter(new THREE.Vector3());if(p==='mrotor')c.y=hub[p].min.y+(hub[p].max.y-hub[p].min.y)*.5;hub[p]=c}
    bb.setFromObject(S);S.userData={hub,bb};return S}
  // ---------------- attach / detach the real model on one procedural model m
  function isUnder(o,p){while(o){if(o===p)return true;o=o.parent}return false}
  function attach(V,m,k){const T=TPL[k],R=T.clone(true);R.userData={};const hub=T.userData.hub;
    if(k==='ec135'){const hb=hub.mrotor||new THREE.Vector3();R.position.set(-hb.x,0,-.1-hb.z)}else if(m.lt&&LT[m.lt])R.position.set(0,LT[m.lt].lift,-LT[m.lt].zr);else R.position.set(0,0,zOf(V,k));
    const piv={};for(const p of['mrotor','trotor','prop'])if(hub[p]){const g=new THREE.Group();g.position.copy(hub[p]);R.add(g);piv[p]=g}
    let gh=null;if(m.gear){gh=new THREE.Group();gh.position.copy(R.position);m.gear.add(gh)}
    for(const o of R.children.slice()){const p=o.userData.part;if(piv[p]){o.position.sub(hub[p]);piv[p].add(o)}else if(p==='gear'&&gh)gh.add(o)}
    const keep=new Set();for(const n in m.lights||{})keep.add(m.lights[n]);
    const hid=[];m.G.traverse(o=>{if(!(o.isMesh||o.isSprite)||keep.has(o)||isUnder(o,R)||(gh&&isUnder(o,gh))||(m.pil&&isUnder(o,m.pil))||(m.abfx&&isUnder(o,m.abfx.G)))return;
      if(o===m.disc||o===m.fl||o===m.fl2)return;if((m.lt&&m.gear&&isUnder(o,m.gear))||o.userData.wckeep)return;if(V&&V.fp&&isUnder(o,V.fp.G))return;if(m._ck&&isUnder(o,m._ck))return;hid.push([o,o.layers.mask]);o.layers.set(HIDE)});
    if(m.disc&&m.disc.position&&(piv.mrotor||piv.prop)){const d=m.disc;m._dp=d.position.clone();const pv=piv.mrotor||piv.prop;d.position.copy(pv.position).add(R.position);if(piv.mrotor)d.position.y+=.05;else d.position.z+=.06}
    m.G.add(R);m.real={R,gh,piv,hid,k};m.realOn=true}
  function show(m,on){const r=m.real;if(!r||m.realOn===on)return;m.realOn=on;r.R.visible=on;if(r.gh)r.gh.visible=on;for(const[o,mask]of r.hid){if(on)o.layers.set(HIDE);else o.layers.mask=mask}
    if(m._dp&&m.disc){if(!on){m._dp2=m.disc.position.clone();m.disc.position.copy(m._dp)}else if(m._dp2)m.disc.position.copy(m._dp2)}}
  // ---------------- afterburner / exhaust
  const ABX=(()=>{
    const VS=`#include <common>
varying vec2 vU;varying vec3 vN;varying vec3 vV;
void main(){vU=uv;vec3 transformed=position;vec4 wp=modelMatrix*vec4(position,1.);vN=normalize(mat3(modelMatrix)*normal);vV=normalize(cameraPosition-wp.xyz);
#include <project_vertex>
}`;
    const NOISE=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}`;
    // plume: s = 0 at the nozzle -> 1 at the tip; brightness from a fake volume (|N.V|), Mach diamonds, flicker, colour ramp hot core -> orange -> red
    const PFS=`uniform float uT,uI,uDia,uK,uSeed;uniform vec3 uC1,uC2,uC3;varying vec2 vU;varying vec3 vN;varying vec3 vV;
${NOISE}
void main(){float s=vU.y,a=vU.x*6.2832;float ndv=abs(dot(normalize(vN),normalize(vV)));float body=pow(ndv,uK);
  float d=0.;for(int i=0;i<7;i++){float c=.06+float(i)*.1;d+=exp(-pow((s-c)/.018,2.))*(1.-float(i)/7.5);}
  float n=vn(vec2(s*7.-uT*31.+uSeed,cos(a)*2.+sin(a)*2.+uSeed))*.6+vn(vec2(s*19.-uT*53.,a*1.3+uSeed))*.4;
  float fall=smoothstep(1.,.1,s+n*.3-.1)*smoothstep(0.,.03,s);float edge=smoothstep(.0,.55,ndv+n*.25-.15);
  vec3 col=mix(uC1,uC2,smoothstep(.04,.45,s));col=mix(col,uC3,smoothstep(.4,1.,s+n*.15));
  float I=body*edge*fall*(.55+.75*n)*(1.+d*uDia)*uI;
  gl_FragColor=vec4(col*I,1.);
#include <tonemapping_fragment>
#include <encodings_fragment>
}`;
    // nozzle exit: white-hot centre, orange ring, turbine-face shading; seen from behind
    const GFS=`uniform float uT,uI,uHot;varying vec2 vU;varying vec3 vN;varying vec3 vV;
${NOISE}
void main(){vec2 p=vU*2.-1.;float r=length(p);if(r>1.)discard;float ring=smoothstep(.55,.95,r)*smoothstep(1.,.9,r);
  float vane=.75+.25*sin(atan(p.y,p.x)*18.);float core=exp(-r*r*3.)*(.85+.3*vn(vec2(uT*20.,r*9.)));
  vec3 c=mix(vec3(1.6,.55,.14),vec3(2.6,2.2,1.9),uHot)*core*vane+vec3(1.2,.42,.1)*ring;
  gl_FragColor=vec4(c*uI*(.9+.2*vn(vec2(uT*40.,1.))),1.);
#include <tonemapping_fragment>
#include <encodings_fragment>
}`;
    const lathe=(prof,seg)=>{const pts=prof.map(([r,s])=>new THREE.Vector2(Math.max(r,.0005),s));const g=new THREE.LatheGeometry(pts,seg||28);g.rotateX(-PI/2);return g};
    // unit shapes (radius 1, length 1 along -z)
    const G_OUT=lathe([[1,0],[1.08,.06],[1.16,.18],[1.12,.35],[.95,.55],[.7,.75],[.4,.9],[.12,1]]);
    const G_CORE=lathe([[.82,0],[.78,.1],[.66,.3],[.5,.55],[.3,.8],[.08,1]]);
    const G_DRY=lathe([[.95,0],[1.05,.2],[1.1,.5],[.9,.8],[.5,1]],20);
    const dia=[];{const N=6;for(let i=0;i<=N*10;i++){const s=i/(N*10),c=(s*N)%1,tri=1-Math.abs(c*2-1);dia.push([.05+.42*(1-s*.55)*Math.pow(tri,1.5),s])}}
    const G_DIA=lathe(dia,24);
    const G_DISC=new THREE.CircleGeometry(1,32);G_DISC.rotateY(PI);
    const haloTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,220,170,1)');gr.addColorStop(.25,'rgba(255,150,60,.55)');gr.addColorStop(.6,'rgba(255,90,20,.14)');gr.addColorStop(1,'rgba(255,60,0,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})();
    const V3c=(r,g,b)=>new THREE.Vector3(r,g,b);
    const sm=(fs,u)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:fs,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,toneMapped:true});
    const U=(o)=>Object.assign({uT:{value:0},uI:{value:0},uDia:{value:0},uK:{value:1.6},uSeed:{value:Math.random()*50},uC1:{value:V3c(2.4,2.1,2.6)},uC2:{value:V3c(1.7,.75,.28)},uC3:{value:V3c(.5,.1,.03)}},o||{});
    function make(noz){const G=new THREE.Group();G.name='abfx';const parts=[];
      for(const[x,y,z,r,fl]of noz){const N=new THREE.Group();N.position.set(x,y,z);if(fl)N.scale.set(1,fl,1);G.add(N);
        const out=new THREE.Mesh(G_OUT,sm(PFS,U({uK:{value:1.3},uC1:{value:V3c(1.9,1.05,.42)},uC2:{value:V3c(1.4,.42,.1)},uC3:{value:V3c(.5,.07,.02)}})));
        const core=new THREE.Mesh(G_CORE,sm(PFS,U({uK:{value:2.4},uDia:{value:3.2},uC1:{value:V3c(1.5,1.35,2.6)},uC2:{value:V3c(2.2,1.15,.95)},uC3:{value:V3c(1.7,.55,.15)}})));
        const dm=new THREE.Mesh(G_DIA,sm(PFS,U({uK:{value:1.6},uDia:{value:0},uC1:{value:V3c(2.6,2.4,2.0)},uC2:{value:V3c(2.5,1.7,.9)},uC3:{value:V3c(1.6,.6,.18)}})));
        const dry=new THREE.Mesh(G_DRY,sm(PFS,U({uK:{value:1.4},uC1:{value:V3c(1.2,.62,.32)},uC2:{value:V3c(.42,.36,.38)},uC3:{value:V3c(.14,.14,.16)}})));
        const disc=new THREE.Mesh(G_DISC,new THREE.ShaderMaterial({uniforms:{uT:{value:0},uI:{value:0},uHot:{value:0}},vertexShader:VS,fragmentShader:GFS,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));
        disc.position.z=.32;disc.scale.setScalar(r*.9);
        const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:haloTex,color:0xffffff,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0}));halo.position.z=-r*.6;
        for(const o of[out,core,dm,dry,disc])o.renderOrder=6;halo.renderOrder=7;
        N.add(out,core,dm,dry,disc,halo);parts.push({N,out,core,dm,dry,disc,halo,r})}
      let L=0;
      return{G,update(thr,ab,t,spd){const on=thr>0;G.visible=on;if(!on)return;L+=(ab-L)*.25;
        const fk=.92+Math.random()*.16,mach=cl((spd||0)/300,0,1);
        for(const P of parts){const r=P.r;
          // full afterburner: long plume (about 12 nozzle radii from stage 1 to 17 at max), shock diamonds in the core; dry: short dim heat
          const ln=r*(7+L*11)*fk*(1+mach*.35),wid=r*(1-mach*.12);
          P.out.visible=P.core.visible=P.dm.visible=L>.02;
          P.out.scale.set(wid,wid,ln);P.out.material.uniforms.uI.value=L*.24;
          P.core.scale.set(wid,wid,ln*.62);P.core.material.uniforms.uI.value=L*.3;
          P.dm.scale.set(wid*.9,wid*.9,ln*.5);P.dm.material.uniforms.uI.value=L*.55*(.85+.3*Math.random());
          P.dry.visible=thr>.25;P.dry.scale.set(r*.92,r*.92,r*(2.2+thr*2.5));P.dry.material.uniforms.uI.value=(1-L)*thr*.16;
          P.disc.material.uniforms.uI.value=.2+thr*.45+L*.8;P.disc.material.uniforms.uHot.value=L;
          P.halo.material.opacity=.05+thr*.1+L*.32;const hs=r*(2.2+L*3.2)*fk;P.halo.scale.set(hs,hs,1);
          for(const o of[P.out,P.core,P.dm,P.dry,P.disc])o.material.uniforms.uT.value=t}}}}
    return{make}})();
  // ---------------- per vehicle bookkeeping
  const STAT=[];   // static/animated models outside LIST (parked airliners at the gates, the airport's animated liners, police helicopters)
  const camP=new THREE.Vector3();
  function want(m,k,d,own){if(!k)return;if(own||d<loadD)load(k);
    if(!TPL[k]){return}
    if(!m.real){if(own||d<nearD)attach(m.V,m,k);return}
    show(m,own||(m.realOn?d<farD:d<nearD))}
  function rotors(m,V,dt){const r=m.real;if(!r||!m.realOn)return;const p=r.piv;
    if(p.mrotor){if(m.mr)p.mrotor.rotation.y=m.mr.rotation.y;else p.mrotor.rotation.y+=dt*40;if(m.bl)p.mrotor.visible=m.bl.visible}
    if(p.trotor){if(m.tr)p.trotor.rotation.x=m.tr.rotation.x;else p.trotor.rotation.x+=dt*200}
    if(p.prop){if(m.pr)p.prop.rotation.z=m.pr.rotation.z;if(m.pm)p.prop.visible=m.pm.visible}}
  // ---------------- real cockpits (FlightGear cockpit / panel / instrument models, same frame as the exterior): shown in first person
  const CKK={c172:'ck_c172',biz:'ck_biz',f16:'ck_f16',f16g:'ck_f16',f15:'ck_f15',f22:'ck_f22',f35:'ck_f35',fa18:'ck_fa18',sr71:'ck_sr71'};
  const EYES={"fa18":[0.007,2.979,5.871],"f35":[0.0,3.056,6.952],"sr71":[0,3.0,15.56],"f22":[0.0,2.981,7.58],"f15":[0,3.45,7.0],"biz":[0.315,1.902,4.049],"f16":[0,3.007,4.95],"c172":[0.3,1.639,1.648],"f16g":[0,3.007,4.95]};   // pilot eye in each exterior model's frame (FlightGear view offsets, or under the canopy), checked frame by frame
  function cockpit(V,m,k){const ck=CKK[k];if(!ck||!m.real)return;const want=!!V.fpOn&&m.realOn;
    if(want)load(ck);if(!m.ck&&want&&TPL[ck]){const C=TPL[ck].clone(true);C.userData.wcck=1;C.position.copy(m.real.R.position);m.G.add(C);m.ck=C;
      if(EYES[k])V.fpEye=new THREE.Vector3().fromArray(EYES[k]).add(m.real.R.position)}
    if(m.ck){m.ck.visible=want;if(want&&V.fp&&V.fp.G){for(const o of V.fp.G.children)if(o!==V.fp.hud)o.visible=false}}}
  function update(dt){camP.copy(camera.position);const t=game.time;
    for(const V of LIST){const m=V.m;if(!m||!m.G)continue;const k=V._rk!==undefined?V._rk:(V._rk=keyOf(V));m.V=V;
      if(k){const own=player.veh===V;const d=own?0:camP.distanceTo(m.G.position);want(m,k,d,own);rotors(m,V,dt);if(own||m.ck)cockpit(V,m,k)}
      if(m.jet&&k&&SPEC[k]&&SPEC[k].noz&&SPEC[k].noz.length&&!m.noAB){
        if(!m.abfx){m.abfx=ABX.make(SPEC[k].noz);m.G.add(m.abfx.G);if(m.fl)m.fl.layers.set(HIDE);if(m.fl2)m.fl2.layers.set(HIDE)}
        const on=V.eng&&!V.dead,ab=on?cl((V.thr-.9)/.1,0,1):0;
        if(camP.distanceTo(m.G.position)<2500)m.abfx.update(on?Math.max(V.thr,.05):0,ab,t,V.spd);else m.abfx.G.visible=false}}
    for(const S of STAT){const m=S.m;if(!m.G.parent){continue}const d=camP.distanceTo(m.G.getWorldPosition(_wp));want(m,S.k,d,false);rotors(m,null,dt)}}
  const _wp=new THREE.Vector3();
  function envSync(want){for(const m of MATS)if(m.envMap!==want){m.envMap=want;m.needsUpdate=true}}
  return{update,envSync,STAT,SPEC,TPL,load,ABX,keyOf,EYES,CKK}})();
// parked airliners at the gates and the animated ones at the airport get the real A320 too; police helicopters the EC135
if(window.makeLinerStatic){const _mls=window.makeLinerStatic;window.makeLinerStatic=(li,x,z,h)=>{const m=_mls(li,x,z,h);REAL.STAT.push({m,k:'a320'});m.V=null;return m}}
{const _hm=heliModel;heliModel=function(){const m=_hm();REAL.STAT.push({m,k:'ec135'});return m}}
