/* ---------- v48: real cars (VDrift car models, GPL-2.0, converted by tools/models/ac2glb.py; credits in www/models/CREDITS.txt) ----------
   Near the camera a mapped car type swaps its procedural body for the real model: body (paint mask in the texture alpha -> the car's own
   colour under a clearcoat), glass, full interior (dashboard, gauges, seats), steering wheel and real rims on the game's tyres.
   The model is fitted to the procedural car's wheelbase and track, so physics, wheels and the cockpit camera keep working. */
const RCAR=(()=>{
  const LITE=!!window.__LITE,ULTRA=!!window.__ULTRA,HIDE=31;
  const MAP={truck:['truck_box','truck_tip','truck_bin','truck_flat']};   // v152: four modelled trucks (tools/models/iltrucks.py); dressTruck picks one per truck (c._tk)
  const NOINT={bus:1};   // other car types keep their own body but get a real interior (Logan cabin) fitted around the driver's seat
  const nearD=ULTRA?0:LITE?90:150,farD=nearD*1.15;
  const TPL={},LD={};let loader=null;
  function load(k){if(TPL[k]||LD[k]||!THREE.GLTFLoader)return;LD[k]=1;loader=loader||new THREE.GLTFLoader();
    loader.load((window.__MODEL_BASE||'models/')+k+(LITE&&/^(car_il|car_c_|truck_)/.test(k)?'_l':'')+'.glb',g=>{try{TPL[k]=prep(g,k);TPL[k].t=performance.now()}catch(e){console.warn('car',k,e)}},undefined,e=>console.warn('car',k,e&&e.message))}
  const FARG=new WeakMap(),FD=LITE?13:24;
  function prep(g,k0){const S=g.scene,E=(g.parser&&g.parser.json&&g.parser.json.extras)||{};const cabM=new Map(),parts={body:[],paint:[],glass:[],int:[],steer:[],brake:[],wheel:[]};
    S.updateMatrixWorld(true);
    // v173: distance versions (tools/models/carlod.mjs): the same points with a shorter list of triangles
    const farL=[];{const by={};S.traverse(o=>{if(o.isMesh)by[o.name]=o});for(const n in by)if(n.indexOf('far_')===0){const a=by[n.slice(4)],q=by[n];if(a){FARG.set(a.geometry,q.geometry);FARG.set(q.geometry,a.geometry);farL.push(q.geometry)}q.parent.remove(q)}}
    S.traverse(o=>{if(!o.isMesh)return;const p=/^glass_frit/.test(o.name)?'body':o.name.split('_')[0];let m=o.material;o.userData.p=p;if(p==='wheel'&&k0==='car_c_sprinter'){let q=cabM.get('w');if(!q){cabM.set('w',q=m.clone());q.color.multiplyScalar(.5)}m=o.material=q}
      if(p==='int'||p==='steer'){let q=cabM.get(m);if(!q)cabM.set(m,q=m.clone());else{o.material=q;(parts[p]).push(o);o.castShadow=p==='int'&&!LITE;o.receiveShadow=true;return}m=o.material=q}
      if(/\|paint/.test(m.name)){parts.paint.push(o);if(E.pk)m.userData.pk=E.pk;if(o.geometry.attributes._ao)m.userData.ao=1}else(parts[p]||parts.body).push(o);
      if(E.lampx&&(m.name==='lens'||m.name==='lensR')&&/_xlens/.test(o.name)){m.transparent=true;m.opacity=m.name==='lens'?.1:.34;m.depthWrite=false;m.metalness=0;m.roughness=.03;m.envMapIntensity=1.7}
      else if(m.name==='lens'&&/^car_c_/.test(k0)){m.transparent=true;m.color.setRGB(.05,.055,.06);m.opacity=.13;m.depthWrite=false;m.metalness=0;m.roughness=.03;m.envMapIntensity=1.7}   // v173: clear covers, the lamp behind them was milky
      else if(m.name==='lens'||m.name==='lensR'){m.transparent=true;m.opacity=m.name==='lens'?.3:.78;m.depthWrite=false;m.metalness=.1;m.envMapIntensity=1.5}   // v168: lamp covers keep their own colour
      else if(m.name==='sirR'||m.name==='sirB'||m.name==='siren'){m.envMapIntensity=1}
      else if(p==='glass'){m.transparent=true;m.opacity=.52;m.depthWrite=false;m.roughness=.04;m.metalness=.2;m.envMapIntensity=1.6;m.color.setRGB(.13,.16,.18);if(/^(car_il|car_c_|truck_)/.test(k0)){m.opacity=.5;m.color.setRGB(.05,.06,.07)}}
      else if(m.name.indexOf('tx')===0||m.name==='scr'||m.name==='cap'){m.envMapIntensity=.9;if(p==='int'||p==='steer'){const cab=m.name==='txcab';m.envMapIntensity=cab?.7:1;if(m.name!=='scr'){m.color.multiplyScalar(cab?1.25:1.7);if(!cab&&m.map){m.emissive.setRGB(1,1,1);m.emissiveMap=m.map;m.emissiveIntensity=.07}}}}   // v168: scanned/drawn materials bring their own roughness and metal maps
      else if(p==='int'){m.roughness=Math.max(m.roughness,.62);m.metalness=.05;m.envMapIntensity=.35}
      else{m.envMapIntensity=.8}
      if(p!=='glass')m.side=THREE.DoubleSide;
      if(o.geometry.attributes._ao&&!/\|paint/.test(m.name)&&!ULTRA){const ty=p==='wheel'&&/ubber|[Tt]ire|[Tt]yre/.test(m.name)&&!m.map;CARSH.on(m,ty?{tyre:o.matrixWorld.clone(),k:.8}:{k:p==='wheel'?.9:1});if(ty){m.color.setRGB(.022,.0215,.021);m.roughness=.82;m.metalness=0;m.envMapIntensity=.55}}
      const off=m.userData.sxo||(m.userData.sxo=new THREE.Vector3().setFromMatrixPosition(o.matrixWorld));if(p==='glass'&&!/^lens/.test(m.name))SURFX.on(m,4,{d:.5,off});else if(!m.map&&!m.transparent&&!/^(brk|lamp|plate|drl|tail|mirror|sir|scr)/.test(m.name)&&!/\|paint/.test(m.name))SURFX.on(m,p==='int'||p==='steer'?5:3,{d:p==='wheel'?.35:.45,off});
      if(m.map)m.map.anisotropy=LITE?2:8;try{XENV.push(m)}catch(e){}
      o.castShadow=p==='body'||p==='int'?!LITE:false;o.receiveShadow=true});
    // fit data: track, wheelbase, rim radius relative to the tyre
    const W=E.wheels||{},xs=Object.values(W).map(w=>Math.abs(w[0])),zs=Object.values(W).map(w=>w[2]);
    const track=xs.length?xs.reduce((a,b)=>a+b)/xs.length:.78,wb=zs.length?Math.max(...zs)-Math.min(...zs):2.6,
      mid=zs.length?(Math.max(...zs)+Math.min(...zs))/2:0,fr=W.fl&&W.rl&&W.fr&&W.rr?[(Math.abs(W.fl[0])+Math.abs(W.fr[0]))/2,(Math.abs(W.rl[0])+Math.abs(W.rr[0]))/2]:null;   // the axles of a real car are not centred on it
    // v59: the template's vertex arrays are dropped once on the GPU (clones share them); bounds are what the fitting code reads later
    // v155: the windscreen in the middle of the car: foot [y,z] and top [y,z] (for the wipers), before the vertex arrays go
    let ws=null;{const ez=E.eye?E.eye[2]:0,v=new THREE.Vector3(),P=[];for(const o of parts.glass){const a=o.geometry.attributes.position;if(!a||!a.array)continue;for(let i=0;i<a.count;i+=1){v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);if(Math.abs(v.x)<.28&&v.z>ez+.12)P.push([v.y,v.z])}}
      if(P.length>5){const y0=Math.min(...P.map(q=>q[0])),y1=Math.max(...P.map(q=>q[0])),A=P.filter(q=>q[0]<y0+(y1-y0)*.12),B=P.filter(q=>q[0]>y1-(y1-y0)*.15),z0=Math.max(...A.map(q=>q[1])),z1=Math.max(...B.map(q=>q[1]));if(y1-y0>.2&&y1-y0<1.4&&z0>z1)ws=[y0,z0,y1,z1]}}
    {const drop=function(){this.array=null};S.traverse(o=>{if(!o.isMesh||!o.geometry)return;const G=o.geometry;G.computeBoundingBox();G.computeBoundingSphere();
      for(const k in G.attributes){const a=G.attributes[k];if(!a.isInterleavedBufferAttribute&&a.usage===THREE.StaticDrawUsage)a.onUpload(drop)}if(G.index)G.index.onUpload(drop)})}
    const lp=/^car_/.test(k0)?CPART.lampPos(S,E):null,pt=/^(car_c|truck)_/.test(k0)?CPART.partPts(S,E):null;
    let clu=null;{const o=parts.int.find(o=>o.material.name==='scr'),a=o&&CLUS[k0]&&o.geometry.attributes.position;if(a&&a.array&&a.count>=4){const v=[0,1,2].map(i=>new THREE.Vector3().fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld));clu={p:v[1].clone().add(v[2]).multiplyScalar(.5),w:v[0].distanceTo(v[1]),h:v[0].distanceTo(v[2]),c:CLUS[k0]}}}
    return{mid,fr,S,E,farL,parts,ws,clu,lp,pt,own:/^car_(il|c)_/.test(k0),shp:LITE&&!ULTRA?shProxy(parts):null,track,wb,rimK:E.tyre?1:E.rimR&&E.tireR?E.rimR/E.tireR:.66,tyre:!!E.tyre}}
  // v168: the instruments of the modelled cabins are live: accent colour and kind (1 dials, 2 number and bar) per car (tools/models/cabins.py)
  const CLUS={car_c_micra:['#ff6a5a',1],car_c_leon:['#ff4b3e',1],car_c_c3:['#ffb04a',1],car_c_prius:['#48d0b0',2],car_c_jeep:['#ffcf70',1],car_c_pat0:['#9fe0ff',1],car_c_etron:['#7fd4ff',1],car_c_tt:['#ff5a48',1],car_c_a2:['#ff8a5a',1],car_c_gt:['#ffa15a',1],car_c_impala:['#8fe0b0',1],car_c_coupe:['#c9e2ff',1]};
  // v145, phones: the car's sun shadow comes from an invisible low-poly shape (28 triangles) instead of the full body
  const SHM=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false});SHM.shadowSide=THREE.FrontSide;/* faces are wound inwards: only the side away from the sun is drawn, so the body never shades itself in patches */
  function shProxy(P){const b=new THREE.Box3(),q=new THREE.Box3();for(const o of[...P.body,...P.paint]){q.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);b.union(q)}if(b.isEmpty())return null;
    const v=[],w=(b.max.x-b.min.x)*.435,H=b.max.y,cz=(b.min.z+b.max.z)/2,l=(b.max.z-b.min.z)/2;
    const fr=(w0,l0,y0,w1,l1,y1)=>{const a=[[-w0,y0,-l0],[w0,y0,-l0],[w0,y0,l0],[-w0,y0,l0]],c=[[-w1,y1,-l1],[w1,y1,-l1],[w1,y1,l1],[-w1,y1,l1]],f=(p,q,r,s)=>{for(const k of[p,q,r,p,r,s])v.push(k[0],k[1],k[2]+cz)};f(...c);f(a[3],a[2],a[1],a[0]);for(let i=0;i<4;i++)f(a[i],a[(i+1)%4],c[(i+1)%4],c[i])};
    fr(w*.94,l*.9,H*.13,w,l*.98,H*.5);fr(w*.98,l*.74,H*.5,w*.76,l*.42,H*.97);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));const m=new THREE.Mesh(g,SHM);m.castShadow=true;m.receiveShadow=false;return m}
  // paint: texture alpha = paint mask (0 -> car colour, 1 -> the texture), metallic clearcoat like the game's own cars
  const PAINT=new Map();
  function paintMat(src,col){const key=src.uuid+col;let m=PAINT.get(key);if(m)return m;
    const c=new THREE.Color(col).convertSRGBToLinear();let hs_=7;for(const ch of key)hs_=(hs_*33+ch.charCodeAt(0))%9973;const SHD=q=>{SURFX.on(q,2,{d:.2+.42*Math.pow(hs_/9973,1.7),off:src.userData.sxo});return src.userData.ao&&!ULTRA?CARSH.on(q,{dust:.2}):q};
    {const q=c.r*.2126+c.g*.7152+c.b*.0722;if(q>.62)c.multiplyScalar(.62/q)}   // v173: white lacquer reflects about 60 % of the light; brighter burned out in the sun
    const lum=c.r*.2126+c.g*.7152+c.b*.0722;   // dark paints get less metal flake, or the clearcoat makes them read as chrome
    const mul=/\|mul/.test(src.name),pk=src.userData.pk||.5;
    if(mul){m=new THREE.MeshPhysicalMaterial({map:src.map,normalMap:src.normalMap||null,roughness:.36,metalness:.05,clearcoat:1,clearcoatRoughness:.06,envMapIntensity:.85,side:THREE.DoubleSide});   // two-tone bodies: the picture tints the car's colour
      m.onBeforeCompile=sh=>{sh.uniforms.uPaint={value:c};sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uPaint;').replace('#include <map_fragment>','vec4 texelColor=mapTexelToLinear(texture2D(map,vUv));diffuseColor.rgb*=uPaint*min(texelColor.rgb/'+pk.toFixed(3)+',vec3(1.7));')};
      m.customProgramCacheKey=()=>'wcpaintm'+pk.toFixed(3);SHD(m);try{XENV.push(m)}catch(e){}PAINT.set(key,m);return m}
    if(!src.map){const hs={};c.getHSL(hs);const sol=hs.l>.75||hs.s>.75&&hs.h<.04||lum<.012,fk=sol?0:1;   // white, plain red and plain black are solid paints, the rest metallic
      m=new THREE.MeshPhysicalMaterial({color:c.clone().multiplyScalar(sol&&lum<.3?.72:sol?.95:.86),roughness:sol?.6:.36,metalness:sol?0:.5,clearcoat:1,clearcoatRoughness:.02,reflectivity:sol?.12:.5,envMapIntensity:sol?.95:1.15});   // v104: whole-paint body, no mask texture
      // v173: metal flakes under the lacquer (seen from close by, only the base layer sparkles) and the darker tone real paint takes at a flat angle
      if(!ULTRA){m.onBeforeCompile=sh=>{sh.vertexShader='varying vec3 vFK;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFK=position*length(modelMatrix[0].xyz);');
        sh.fragmentShader='varying vec3 vFK;\nvec3 fkh(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}\n'+sh.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{float fN=clamp(dot(normal,normalize(vViewPosition)),0.,1.);diffuseColor.rgb*='+(fk?'mix(.62,1.08,pow(fN,.7))':'mix(.86,1.02,fN)')+';'+(fk?'float fd=1.-smoothstep(.5,3.2,length(vViewPosition));if(fd>.01){vec3 fh=fkh(floor(vFK*750.)+37.);normal=normalize(normal+(fh-.5)*.085*fd);}':'')+'}')};
        m.customProgramCacheKey=()=>'wcflk'+fk;SHD(m)}
      try{XENV.push(m)}catch(e){}PAINT.set(key,m);return m}
    m=new THREE.MeshPhysicalMaterial({map:src.map,vertexColors:!!src.vertexColors,roughness:.38,metalness:lum<.05?.06:.18,clearcoat:1,clearcoatRoughness:.06,envMapIntensity:.85,side:THREE.DoubleSide});
    m.onBeforeCompile=sh=>{sh.uniforms.uPaint={value:c};sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uPaint;')
      .replace('#include <map_fragment>','vec4 texelColor=texture2D(map,vUv);texelColor=mapTexelToLinear(texelColor);diffuseColor.rgb*=mix(uPaint,texelColor.rgb,texelColor.a);')};
    m.customProgramCacheKey=()=>'wcpaint'+(src.vertexColors?1:0);SHD(m);try{XENV.push(m)}catch(e){}PAINT.set(key,m);return m}
  // brake lights: VDrift's brake layer is a copy of the body with an emissive texture (black except the lamps) -> drawn additively, only while braking
  const BRK=new Map();
  function brakeMat(src){const mp=src.map||src.emissiveMap;const k=mp?mp.uuid:'none';let m=BRK.get(k);if(m)return m;
    m=new THREE.MeshBasicMaterial({map:mp||null,color:new THREE.Color(mp?2.6:1.2,mp?.5:.06,mp?.4:.04),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,toneMapped:false});
    BRK.set(k,m);return m}
  function pick(c){const L=MAP[c.id];if(c._tk)return nearD?c._tk:null;if(!L)return null;let h=0;const s=String(c.col)+c.id;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return L[Math.abs(h)%L.length]}
  function attachInt(c,k){const T=TPL[k],R=new THREE.Group();
    // interior only: uniform scale from the cabin width, placed so the model's driver eye sits on the game's driver eye
    const W=c.t.W||1.8,s=Math.min(1.15,Math.max(.85,(W*.82)/(T.track*2)));R.scale.setScalar(s);
    const e=T.E.eye||[.38,1.3,-.2],ey=new THREE.Vector3(W*.21,c.t.roof[1]-.24,(c.t.seat||-.05)-.07);R.position.set(ey.x-e[0]*s,ey.y-(e[1]-.12)*s,ey.z-e[2]*s);
    for(const o of T.parts.int)R.add(o.clone());
    let sp=null;if(T.parts.steer.length&&T.E.steer){sp=steerPivot(T);R.add(sp)}
    c.b.add(R);(T.use=T.use||[]).push(R);const hid=[];const hide=o=>{if(o&&o.layers){hid.push([o,o.layers.mask]);o.layers.set(HIDE)}};hide(c.mI);if(sp)hide(c.swm);
    c._real={R,rims:[],sp,hid,k,io:1};c._realOn=true}
  function steerPivot(T){const sp=new THREE.Group();const st=T.E.steer;sp.position.set(st[0],st[1],st[2]);
    const ax=new THREE.Vector3().fromArray(T.E.steerAxis||[0,0,-1]).normalize();sp.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),ax);
    const inner=new THREE.Group();sp.userData.qi=sp.quaternion.clone().invert();inner.quaternion.copy(sp.userData.qi);sp.add(inner);
    for(const o of T.parts.steer){const n=o.clone();if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const ct=o.geometry.boundingBox.getCenter(new THREE.Vector3());n.position.set(-ct.x*o.scale.x,-ct.y*o.scale.y,-ct.z*o.scale.z);inner.add(n)}
    sp.userData.inner=inner;return sp}
  let TXS=null;function taxiSign(){if(!TXS){const v=document.createElement('canvas');v.width=256;v.height=64;const g=v.getContext('2d');g.fillStyle='#f7c51e';g.fillRect(0,0,256,64);g.fillStyle='#111';g.font='bold 50px Arial';g.textAlign='center';g.textBaseline='middle';g.direction='rtl';g.fillText('מונית',128,35);
    const t=new THREE.CanvasTexture(v);t.encoding=THREE.sRGBEncoding;const a=new THREE.MeshStandardMaterial({map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:.35,roughness:.4}),b=new THREE.MeshStandardMaterial({color:0xe0ac10,roughness:.4});TXS=[new THREE.BoxGeometry(.62,.15,.14),[b,b,b,b,a,a]]}return new THREE.Mesh(TXS[0],TXS[1])}
  function attach(c,k){const T=TPL[k],g=c.t.geo,R=new THREE.Group();
    // non-uniform fit: model track/wheelbase -> the procedural car's wheel positions (so the tyres sit in the arches)
    const sx=(g.wx||.8)/T.track,sz=(2*(g.wz||1.3))/T.wb,sy=(sx+sz)/2*.98;R.scale.set(sx,sy,sz);
    const add=list=>{for(const o of list){const n=o.clone();n.matrixAutoUpdate=true;R.add(n);if(o.material.name==='sign'&&c._tkSign){n.material=c._tkSign;n.castShadow=false}else if(o.material.name==='plate'&&(c._tkPl||c.mP)){n.material=c._tkPl||c.mP.material;n.castShadow=false}if(o.userData.p==='brake'){n.material=brakeMat(o.material);n.visible=false;n.renderOrder=3;c._rbrake=(c._rbrake||[]).concat(n)}}};
    add(T.parts.body);add(T.parts.int);add(T.parts.glass);add(T.parts.brake);
    CPART.lampsOf(c,T,R);
    for(const o of T.parts.paint){const n=o.clone();n.material=paintMat(o.material,c.col||'#b0b4b8');R.add(n)}
    // steering wheel: a pivot at the model's steering position, turned like the game's own wheel
    let sp=null;if(T.parts.steer.length&&T.E.steer){sp=steerPivot(T);R.add(sp)}
    // rims: the model's rim on the game's tyres (front in the steering groups, rear on the rear axle group)
    const rims=[];if(T.parts.wheel.length){const rr=(c.t.wr||.32)*T.rimK;
      const mkRim=side=>{const G=new THREE.Group();for(const o of T.parts.wheel){const n=o.clone();n.scale.set(rr*side*o.scale.x,rr*o.scale.y,rr*o.scale.z);if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const ct=o.geometry.boundingBox.getCenter(new THREE.Vector3());n.position.set(-ct.x*n.scale.x,-ct.y*n.scale.y,-ct.z*n.scale.z);G.add(n)}return G};
      for(const w of c.wF){const side=w.position.x>0?1:-1,G=mkRim(side);w.m.add(G);rims.push(G)}
      for(const side of[1,-1]){const G=mkRim(side);G.position.x=side*(T.tyre&&T.fr?T.fr[1]*sx:g.wx||.8);c.wR.add(G);rims.push(G)}}
    if(c.id==='taxi'){const m=taxiSign();m.position.set(0,(T.E.hgt||1.45)+.075,(T.E.eye?T.E.eye[2]:0)-.1);R.add(m)}
    if(T.shp)R.add(T.shp.clone());
    c.b.add(R);(T.use=T.use||[]).push(R);
    // hide the procedural body, rims and steering wheel (layer 31: not drawn, no shadow)
    const hid=[];const hide=o=>{if(o&&o.layers){hid.push([o,o.layers.mask]);o.layers.set(HIDE)}};
    for(const o of[c.mB,c.mT,c.mC,c.mL,c.mD,c.mR,c.mI,c.mP,c.mG,c.mLs,c.swm,...(c._tkO||[])])hide(o);   // the game's wheel is placed for the procedural cab: always hidden on a real body
    if(T.parts.wheel.length){for(const w of c.wF){hide(w.m.children[1]);if(T.tyre)hide(w.m.children[0])}hide(c.wR.children[1]);if(T.tyre)hide(c.wR.children[0])}
    if(c.l1){hide(c.l1);hide(c.l2)}
    const e=T.E.eye;c._real={wo:[T.mid*sz,T.tyre&&T.fr?T.fr[0]*sx:0],R,rims,sp,hid,k,own:T.own,clu:T.clu,sir:R.children.filter(o=>o.material&&/^sir/.test(o.material.name)).map(o=>[o,o.material]),ws:T.ws?[(T.ws[0])*sy,T.ws[1]*sz,T.ws[2]*sy,T.ws[3]*sz]:null,eye:e?new THREE.Vector3(e[0]*sx,(e[1]-.12)*sy,e[2]*sz):null};c._realOn=true;axles(c,1)}
  // v186: the wheels stand on the model's own axles (they used to be centred on the car, up to 31 cm away from the wheel arches)
  function axles(c,on){const g=c.t.geo,o=c._real.wo;if(!o)return;const m=on?o[0]:0;for(const w of c.wF){w.position.x=(w.position.x>0?1:-1)*(on&&o[1]||g.wx);w.position.z=g.wz+m}c.wR.position.z=-g.wz+m}
  function show(c,on){const r=c._real;if(!r||c._realOn===on)return;c._realOn=on;axles(c,on);r.R.visible=on;for(const g of r.rims)g.visible=on;
    for(const[o,mask]of r.hid){if(on)o.layers.set(HIDE);else o.layers.mask=mask}}
  // first person: you look out through clear glass, not through the tint seen from the street
  let fpT=null;function fpGlass(T){if(fpT===T)return;const set=(t,k)=>{for(const o of t.parts.glass)if(!/^lens/.test(o.material.name)){const m=o.material;if(m.userData.op===undefined)m.userData.op=m.opacity;m.opacity=k?Math.min(m.userData.op,.12):m.userData.op}};if(fpT)set(fpT,0);fpT=T;if(T)set(T,1)}
  const cp=new THREE.Vector3(),ZA=new THREE.Vector3(0,0,1);
  // v168: a model nobody has used for a minute is thrown out again (its pictures and shapes leave the graphics card), so many kinds of cars cost no more memory than a few
  const KEEP=LITE?11:24;let evT=0;
  function evict(){const now=performance.now(),used=new Set();for(const c of cars){if(c._real)used.add(c._real.k);else if(c._rk&&Math.hypot(c.x-cp.x,c.z-cp.z)<nearD*2.2)used.add(c._rk)}
    const L=Object.keys(TPL);for(const k of L){const T=TPL[k];T.use=(T.use||[]).filter(R=>{let o=R;while(o.parent)o=o.parent;return o===scene});if(T.use.length)used.add(k)}/* a body still hanging in the world (a car no list knows) keeps its model */for(const k of L)if(used.has(k))TPL[k].t=now;let n=L.length-KEEP;if(n<=0)return;
    for(const k of L.filter(k=>!used.has(k)&&now-TPL[k].t>60000).sort((a,b)=>TPL[a].t-TPL[b].t).slice(0,n)){const T=TPL[k],ms=new Set();delete TPL[k];delete LD[k];CPART.evict(k);if(T.sg)for(const n in T.sg)for(const q of T.sg[n])q[1].dispose();
      for(const q of T.farL)q.dispose();T.S.traverse(o=>{if(!o.isMesh)return;o.geometry.dispose();ms.add(o.material);for(const[key,m]of PAINT)if(key.indexOf(o.material.uuid)===0){ms.add(m);PAINT.delete(key)}const mp=o.material.map||o.material.emissiveMap;if(mp&&BRK.has(mp.uuid)){ms.add(BRK.get(mp.uuid));BRK.delete(mp.uuid)}});
      for(const m of ms){for(const q of['map','normalMap','roughnessMap','metalnessMap','aoMap','emissiveMap'])if(m[q])m[q].dispose();const i=XENV.indexOf(m);if(i>=0)XENV.splice(i,1);m.dispose()}}}
  function lod(r,fr){if(!!r.fr===fr)return;r.fr=fr;const sw=n=>{const g=n.geometry&&FARG.get(n.geometry);if(g)n.geometry=g};for(const n of r.R.children)sw(n);for(const G of r.rims)for(const n of G.children)sw(n)}
  function update(){cp.copy(camera.position);if(++evT>300){evT=0;evict()}
    {const c=player.car;fpGlass(c&&c._realOn&&c._real&&c._real.own&&(carZoom===3||FPON)?TPL[c._real.k]||null:null)}
    for(const c of cars){if(c.gone||!c.g||!c.t)continue;let k=c._rk;if(k===undefined)k=c._rk=pick(c);if(!k)continue;
      const d=Math.hypot(c.x-cp.x,c.z-cp.z),own=player.car===c;
      if(d<nearD*2.2||own)load(k);if(!TPL[k])continue;
      if(!MAP[c.id]&&!(own&&(carZoom===3||FPON))){if(c._real&&c._realOn)show(c,false);continue}if(!c._real){if(own||d<nearD)attach(c,k);continue}
      show(c,own||(c._realOn?d<farD:d<nearD));if(!c._realOn)continue;
      const r=c._real,fr=!own&&!c._sp&&d>(r.fr?FD*.9:FD);if(fr!==!!r.fr)lod(r,fr);
      if(r.sp){const inn=r.sp.userData.inner;inn.quaternion.setFromAxisAngle(ZA,-c.steer*4).multiply(r.sp.userData.qi)}
      if(c._rbrake){const used=!!(c.driver||c.ai)&&!c.dead,brake=used&&(c.inH||c.inT*c.vf<-.4||c.inT===0&&Math.abs(c.vf)<.6&&!!c.ai);for(const b of c._rbrake)b.visible=brake}
      if(r.sir.length){const on=(c.siren||c._bl)&&!c.dead,f=Math.floor(game.time*7+c.x)%2;if(on||r.son){r.son=on;for(const[o,m]of r.sir)o.material=on&&(m.name==='sirR'?f:!f)?(m.name==='sirB'?barB:barR):m}}
      if(c.dg&&c.dg.layers.mask!==1<<HIDE){c.dg.layers.set(HIDE);if(c.dh)c.dh.layers.set(HIDE)}}}
  return{update,MAP,TPL,load,evict,paintMat,lod}})();
window.__RCAR=RCAR;