/* ---------- v48: real cars (VDrift car models, GPL-2.0, converted by tools/models/ac2glb.py; credits in www/models/CREDITS.txt) ----------
   Near the camera a mapped car type swaps its procedural body for the real model: body (paint mask in the texture alpha -> the car's own
   colour under a clearcoat), glass, full interior (dashboard, gauges, seats), steering wheel and real rims on the game's tyres.
   The model is fitted to the procedural car's wheelbase and track, so physics, wheels and the cockpit camera keep working. */
const RCAR=(()=>{
  const LITE=!!window.__LITE,ULTRA=!!window.__ULTRA,HIDE=31;
  const MAP={sedan:['car_lgn'],hatch:['car_dsn','car_tra'],mini:['car_mc'],sport:['car_350z'],super:['car_360'],muscle:['car_dch'],truck:['truck_box','truck_tip','truck_bin','truck_flat']};   // v152: four modelled trucks (tools/models/iltrucks.py); dressTruck picks one per truck (c._tk)
  const NOINT={bus:1};   // other car types keep their own body but get a real interior (Logan cabin) fitted around the driver's seat
  const nearD=ULTRA?0:LITE?90:150,farD=nearD*1.15;
  const TPL={},LD={};let loader=null;
  function load(k){if(TPL[k]||LD[k]||!THREE.GLTFLoader)return;LD[k]=1;loader=loader||new THREE.GLTFLoader();
    loader.load((window.__MODEL_BASE||'models/')+k+(LITE&&/^(car_il|truck_)/.test(k)?'_l':'')+'.glb',g=>{try{TPL[k]=prep(g,k)}catch(e){console.warn('car',k,e)}},undefined,e=>console.warn('car',k,e&&e.message))}
  function prep(g,k0){const S=g.scene,E=(g.parser&&g.parser.json&&g.parser.json.extras)||{};const parts={body:[],paint:[],glass:[],int:[],steer:[],brake:[],wheel:[]};
    S.updateMatrixWorld(true);
    S.traverse(o=>{if(!o.isMesh)return;const p=o.name.split('_')[0],m=o.material;o.userData.p=p;
      if(/\|paint/.test(m.name))parts.paint.push(o);else(parts[p]||parts.body).push(o);
      if(p==='glass'){m.transparent=true;m.opacity=.52;m.depthWrite=false;m.roughness=.04;m.metalness=.2;m.envMapIntensity=1.6;m.color.setRGB(.13,.16,.18);if(/^(car_il|truck_)/.test(k0)){m.opacity=.66;m.color.setRGB(.05,.06,.07)}}
      else if(p==='int'){m.roughness=Math.max(m.roughness,.62);m.metalness=.05;m.envMapIntensity=.35}
      else{m.envMapIntensity=.8}
      if(p!=='glass')m.side=THREE.DoubleSide;
      if(m.map)m.map.anisotropy=LITE?2:8;try{XENV.push(m)}catch(e){}
      o.castShadow=p==='body'||p==='int'?!LITE:false;o.receiveShadow=true});
    // fit data: track, wheelbase, rim radius relative to the tyre
    const W=E.wheels||{},xs=Object.values(W).map(w=>Math.abs(w[0])),zs=Object.values(W).map(w=>w[2]);
    const track=xs.length?xs.reduce((a,b)=>a+b)/xs.length:.78,wb=zs.length?Math.max(...zs)-Math.min(...zs):2.6;
    // v59: the template's vertex arrays are dropped once on the GPU (clones share them); bounds are what the fitting code reads later
    // v155: the windscreen in the middle of the car: foot [y,z] and top [y,z] (for the wipers), before the vertex arrays go
    let ws=null;{const ez=E.eye?E.eye[2]:0,v=new THREE.Vector3(),P=[];for(const o of parts.glass){const a=o.geometry.attributes.position;if(!a||!a.array)continue;for(let i=0;i<a.count;i+=1){v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);if(Math.abs(v.x)<.28&&v.z>ez+.12)P.push([v.y,v.z])}}
      if(P.length>5){const y0=Math.min(...P.map(q=>q[0])),y1=Math.max(...P.map(q=>q[0])),A=P.filter(q=>q[0]<y0+(y1-y0)*.12),B=P.filter(q=>q[0]>y1-(y1-y0)*.15),z0=Math.max(...A.map(q=>q[1])),z1=Math.max(...B.map(q=>q[1]));if(y1-y0>.2&&y1-y0<1.4&&z0>z1)ws=[y0,z0,y1,z1]}}
    {const drop=function(){this.array=null};S.traverse(o=>{if(!o.isMesh||!o.geometry)return;const G=o.geometry;G.computeBoundingBox();G.computeBoundingSphere();
      for(const k in G.attributes){const a=G.attributes[k];if(!a.isInterleavedBufferAttribute&&a.usage===THREE.StaticDrawUsage)a.onUpload(drop)}if(G.index)G.index.onUpload(drop)})}
    return{S,E,parts,ws,shp:LITE&&!ULTRA?shProxy(parts):null,track,wb,rimK:E.rimR&&E.tireR?E.rimR/E.tireR:.66}}
  // v145, phones: the car's sun shadow comes from an invisible low-poly shape (28 triangles) instead of the full body
  const SHM=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false});SHM.shadowSide=THREE.FrontSide;/* faces are wound inwards: only the side away from the sun is drawn, so the body never shades itself in patches */
  function shProxy(P){const b=new THREE.Box3(),q=new THREE.Box3();for(const o of[...P.body,...P.paint]){q.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);b.union(q)}if(b.isEmpty())return null;
    const v=[],w=(b.max.x-b.min.x)*.47,H=b.max.y,cz=(b.min.z+b.max.z)/2,l=(b.max.z-b.min.z)/2;
    const fr=(w0,l0,y0,w1,l1,y1)=>{const a=[[-w0,y0,-l0],[w0,y0,-l0],[w0,y0,l0],[-w0,y0,l0]],c=[[-w1,y1,-l1],[w1,y1,-l1],[w1,y1,l1],[-w1,y1,l1]],f=(p,q,r,s)=>{for(const k of[p,q,r,p,r,s])v.push(k[0],k[1],k[2]+cz)};f(...c);f(a[3],a[2],a[1],a[0]);for(let i=0;i<4;i++)f(a[i],a[(i+1)%4],c[(i+1)%4],c[i])};
    fr(w*.94,l*.9,H*.13,w,l*.98,H*.5);fr(w*.98,l*.74,H*.5,w*.76,l*.42,H*.97);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));const m=new THREE.Mesh(g,SHM);m.castShadow=true;m.receiveShadow=false;return m}
  // paint: texture alpha = paint mask (0 -> car colour, 1 -> the texture), metallic clearcoat like the game's own cars
  const PAINT=new Map();
  function paintMat(src,col){const key=src.uuid+col;let m=PAINT.get(key);if(m)return m;
    const c=new THREE.Color(col).convertSRGBToLinear();
    const lum=c.r*.2126+c.g*.7152+c.b*.0722;   // dark paints get less metal flake, or the clearcoat makes them read as chrome
    if(!src.map){m=new THREE.MeshPhysicalMaterial({color:c.clone(),roughness:.32,metalness:lum<.05?.06:.22,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:.9});   // v104: whole-paint body (Blender cars), no mask texture
      try{XENV.push(m)}catch(e){}PAINT.set(key,m);return m}
    m=new THREE.MeshPhysicalMaterial({map:src.map,vertexColors:true,roughness:.38,metalness:lum<.05?.06:.18,clearcoat:1,clearcoatRoughness:.06,envMapIntensity:.85,side:THREE.DoubleSide});
    m.onBeforeCompile=sh=>{sh.uniforms.uPaint={value:c};sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uPaint;')
      .replace('#include <map_fragment>','vec4 texelColor=texture2D(map,vUv);texelColor=mapTexelToLinear(texelColor);diffuseColor.rgb*=mix(uPaint,texelColor.rgb,texelColor.a);')};
    m.customProgramCacheKey=()=>'wcpaint';try{XENV.push(m)}catch(e){}PAINT.set(key,m);return m}
  // brake lights: VDrift's brake layer is a copy of the body with an emissive texture (black except the lamps) -> drawn additively, only while braking
  const BRK=new Map();
  function brakeMat(src){const mp=src.map||src.emissiveMap;const k=mp?mp.uuid:'none';let m=BRK.get(k);if(m)return m;
    m=new THREE.MeshBasicMaterial({map:mp||null,color:new THREE.Color(mp?2.6:1.2,mp?.5:.06,mp?.4:.04),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,toneMapped:false});
    BRK.set(k,m);return m}
  function pick(c){const L=MAP[c.id];if(c._tk)return nearD?c._tk:null;if(!L)return NOINT[c.id]||c.custom?null:'car_lgn';let h=0;const s=String(c.col)+c.id;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return L[Math.abs(h)%L.length]}
  function attachInt(c,k){const T=TPL[k],R=new THREE.Group();
    // interior only: uniform scale from the cabin width, placed so the model's driver eye sits on the game's driver eye
    const W=c.t.W||1.8,s=Math.min(1.15,Math.max(.85,(W*.82)/(T.track*2)));R.scale.setScalar(s);
    const e=T.E.eye||[.38,1.3,-.2],ey=new THREE.Vector3(W*.21,c.t.roof[1]-.24,(c.t.seat||-.05)-.07);R.position.set(ey.x-e[0]*s,ey.y-(e[1]-.12)*s,ey.z-e[2]*s);
    for(const o of T.parts.int)R.add(o.clone());
    let sp=null;if(T.parts.steer.length&&T.E.steer){sp=steerPivot(T);R.add(sp)}
    c.b.add(R);const hid=[];const hide=o=>{if(o&&o.layers){hid.push([o,o.layers.mask]);o.layers.set(HIDE)}};hide(c.mI);if(sp)hide(c.swm);
    c._real={R,rims:[],sp,hid,k,io:1};c._realOn=true}
  function steerPivot(T){const sp=new THREE.Group();const st=T.E.steer;sp.position.set(st[0],st[1],st[2]);
    const ax=new THREE.Vector3().fromArray(T.E.steerAxis||[0,0,-1]).normalize();sp.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),ax);
    const inner=new THREE.Group();sp.userData.qi=sp.quaternion.clone().invert();inner.quaternion.copy(sp.userData.qi);sp.add(inner);
    for(const o of T.parts.steer){const n=o.clone();if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const ct=o.geometry.boundingBox.getCenter(new THREE.Vector3());n.position.set(-ct.x*o.scale.x,-ct.y*o.scale.y,-ct.z*o.scale.z);inner.add(n)}
    sp.userData.inner=inner;return sp}
  function attach(c,k){const T=TPL[k],g=c.t.geo,R=new THREE.Group();
    // non-uniform fit: model track/wheelbase -> the procedural car's wheel positions (so the tyres sit in the arches)
    const sx=(g.wx||.8)/T.track,sz=(2*(g.wz||1.3))/T.wb,sy=(sx+sz)/2*.98;R.scale.set(sx,sy,sz);
    const add=list=>{for(const o of list){const n=o.clone();n.matrixAutoUpdate=true;R.add(n);if(o.material.name==='sign'&&c._tkSign){n.material=c._tkSign;n.castShadow=false}else if(o.material.name==='plate'&&(c._tkPl||c.mP)){n.material=c._tkPl||c.mP.material;n.castShadow=false}if(o.userData.p==='brake'){n.material=brakeMat(o.material);n.visible=false;n.renderOrder=3;c._rbrake=(c._rbrake||[]).concat(n)}}};
    add(T.parts.body);add(T.parts.int);add(T.parts.glass);add(T.parts.brake);
    for(const o of T.parts.paint){const n=o.clone();n.material=paintMat(o.material,c.col||'#b0b4b8');R.add(n)}
    // steering wheel: a pivot at the model's steering position, turned like the game's own wheel
    let sp=null;if(T.parts.steer.length&&T.E.steer){sp=steerPivot(T);R.add(sp)}
    // rims: the model's rim on the game's tyres (front in the steering groups, rear on the rear axle group)
    const rims=[];if(T.parts.wheel.length){const rr=(c.t.wr||.32)*T.rimK;
      const mkRim=side=>{const G=new THREE.Group();for(const o of T.parts.wheel){const n=o.clone();n.scale.set(rr*side*o.scale.x,rr*o.scale.y,rr*o.scale.z);if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const ct=o.geometry.boundingBox.getCenter(new THREE.Vector3());n.position.set(-ct.x*n.scale.x,-ct.y*n.scale.y,-ct.z*n.scale.z);G.add(n)}return G};
      for(const w of c.wF){const side=w.position.x>0?1:-1,G=mkRim(side);w.m.add(G);rims.push(G)}
      for(const side of[1,-1]){const G=mkRim(side);G.position.x=side*(g.wx||.8);c.wR.add(G);rims.push(G)}}
    if(T.shp)R.add(T.shp.clone());
    c.b.add(R);
    // hide the procedural body, rims and steering wheel (layer 31: not drawn, no shadow)
    const hid=[];const hide=o=>{if(o&&o.layers){hid.push([o,o.layers.mask]);o.layers.set(HIDE)}};
    for(const o of[c.mB,c.mT,c.mC,c.mL,c.mD,c.mR,c.mI,c.mP,c.mG,c.mLs,c.swm,...(c._tkO||[])])hide(o);   // the game's wheel is placed for the procedural cab: always hidden on a real body
    if(T.parts.wheel.length){for(const w of c.wF)hide(w.m.children[1]);hide(c.wR.children[1])}
    const e=T.E.eye;c._real={R,rims,sp,hid,k,ws:T.ws?[(T.ws[0])*sy,T.ws[1]*sz,T.ws[2]*sy,T.ws[3]*sz]:null,eye:e?new THREE.Vector3(e[0]*sx,(e[1]-.12)*sy,e[2]*sz):null};c._realOn=true}
  function show(c,on){const r=c._real;if(!r||c._realOn===on)return;c._realOn=on;r.R.visible=on;for(const g of r.rims)g.visible=on;
    for(const[o,mask]of r.hid){if(on)o.layers.set(HIDE);else o.layers.mask=mask}}
  const cp=new THREE.Vector3(),ZA=new THREE.Vector3(0,0,1);
  function update(){cp.copy(camera.position);
    for(const c of cars){if(c.gone||!c.g||!c.t)continue;let k=c._rk;if(k===undefined)k=c._rk=pick(c);if(!k)continue;
      const d=Math.hypot(c.x-cp.x,c.z-cp.z),own=player.car===c;
      if(d<nearD*2.2||own)load(k);if(!TPL[k])continue;
      if(!MAP[c.id]&&!(own&&(carZoom===3||FPON))){if(c._real&&c._realOn)show(c,false);continue}if(!c._real){if(own||d<nearD)attach(c,k);continue}
      show(c,own||(c._realOn?d<farD:d<nearD));if(!c._realOn)continue;
      const r=c._real;if(r.sp){const inn=r.sp.userData.inner;inn.quaternion.setFromAxisAngle(ZA,-c.steer*4).multiply(r.sp.userData.qi)}
      if(c._rbrake){const used=!!(c.driver||c.ai)&&!c.dead,brake=used&&(c.inH||c.inT*c.vf<-.4||c.inT===0&&Math.abs(c.vf)<.6&&!!c.ai);for(const b of c._rbrake)b.visible=brake}
      if(c.dg&&c.dg.layers.mask!==1<<HIDE){c.dg.layers.set(HIDE);if(c.dh)c.dh.layers.set(HIDE)}}}
  return{update,MAP,TPL,load}})();
window.__RCAR=RCAR;