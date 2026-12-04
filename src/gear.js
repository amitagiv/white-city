/* ---------- v53: animated landing gear. Every retractable aircraft (airliners, business jets, fighters) folds its gear leg by leg:
   the nose leg swings forward into its bay, the main legs fold inward under the belly, in a few seconds, instead of popping in/out.
   Works on the procedural gear (m.gear) and on the real GLB gear (m.real.gh): the gear meshes are split once into legs (nose / left / right)
   by triangle position in the model frame (+z nose, +x left wing), each leg hangs from a pivot at its top. */
const GEAR=(()=>{
  const E=new THREE.BufferGeometry();
  const den=a=>{const A=a.array;return A instanceof Int16Array?32767:A instanceof Uint16Array?65535:A instanceof Int8Array?127:A instanceof Uint8Array?255:1};
  const _v=new THREE.Vector3(),_m=new THREE.Matrix4();
  // root: the Object3D whose frame the legs live in; meshes: gear meshes below it
  function split(root,meshes){
    const set=[];root.updateMatrixWorld(true);const rInv=new THREE.Matrix4().copy(root.matrixWorld).invert();
    let zmin=1e9,zmax=-1e9;
    for(const o of meshes){const g=o.geometry,P=g&&g.attributes.position;if(!P||!P.count)continue;
      const M=new THREE.Matrix4().multiplyMatrices(rInv,o.matrixWorld),k=P.normalized?1/den(P):1,I=g.index,n=I?I.count:P.count;
      const V=new Float32Array(P.count*3);for(let i=0;i<P.count;i++){_v.set(P.getX(i)*k,P.getY(i)*k,P.getZ(i)*k).applyMatrix4(M);V[i*3]=_v.x;V[i*3+1]=_v.y;V[i*3+2]=_v.z;if(_v.z<zmin)zmin=_v.z;if(_v.z>zmax)zmax=_v.z}
      set.push({o,M,V,I,n})}
    if(!set.length)return null;
    const zt=(zmin+zmax)/2,box=[0,1,2].map(()=>new THREE.Box3()),tris=[];
    for(const s of set){const L=[[],[],[]],V=s.V;
      for(let t=0;t<s.n;t+=3){const a=s.I?s.I.getX(t):t,b=s.I?s.I.getX(t+1):t+1,c=s.I?s.I.getX(t+2):t+2;
        const cx=(V[a*3]+V[b*3]+V[c*3])/3,cz=(V[a*3+2]+V[b*3+2]+V[c*3+2])/3,leg=zmax-zmin>1.5&&cz>zt?0:cx>=0?1:2;
        L[leg].push(a,b,c);for(const q of[a,b,c])box[leg].expandByPoint(_v.set(V[q*3],V[q*3+1],V[q*3+2]))}
      tris.push(L)}
    const legs=[];
    for(let leg=0;leg<3;leg++){if(box[leg].isEmpty())continue;const b=box[leg],pv=new THREE.Vector3((b.min.x+b.max.x)/2,b.max.y,(b.min.z+b.max.z)/2);
      const G=new THREE.Group();G.position.copy(pv);root.add(G);
      set.forEach((s,i)=>{const ix=tris[i][leg];if(!ix.length)return;const g=new THREE.BufferGeometry();for(const k in s.o.geometry.attributes)g.setAttribute(k,s.o.geometry.attributes[k]);
        g.setIndex(ix);g.boundingSphere=null;g.computeBoundingSphere();const n=new THREE.Mesh(g,s.o.material);
        _m.makeTranslation(-pv.x,-pv.y,-pv.z).multiply(s.M);_m.decompose(n.position,n.quaternion,n.scale);
        n.castShadow=s.o.castShadow;n.receiveShadow=s.o.receiveShadow;n.layers.mask=s.o.layers.mask;n.renderOrder=s.o.renderOrder;G.add(n);G.userData.ms=(G.userData.ms||[]).concat(n)});
      legs.push({G,leg,h:Math.max(.3,b.max.y-b.min.y)})}
    for(const s of set){s.o.geometry=E;s.o.userData.gsplit=true}
    return legs}
  function meshesUnder(root,skip){const r=[];root.traverse(o=>{if(o.isMesh&&!o.userData.gsplit&&(!skip||!isIn(o,skip)))r.push(o)});return r}
  function isIn(o,p){while(o){if(o===p)return true;o=o.parent}return false}
  const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
  // t: 0 = down and locked, 1 = up in the bays. Nose leg goes first on retraction, mains a little later
  function pose(legs,t){if(!legs)return;for(const L of legs){const u=L.leg===0?ease(t*1.25):ease(t*1.25-.25);
      if(L.leg===0)L.G.rotation.set(-1.62*u,0,0);else if(L.leg===3)L.G.rotation.set(1.55*u,0,0);else L.G.rotation.set(0,0,(L.leg===1?-1:1)*1.5*u);L.G.visible=t<.985}}
  function prepare(m){
    if(!m._glegs&&m.gear&&m.gear.userData.legs)m._glegs=m.gear.userData.legs;   // modelled gear with its own legs (airliners)
    if(!m._glegs&&m.gear){const ms=meshesUnder(m.gear,m.real&&m.real.gh);
      if(ms.length){const legs=split(m.gear,ms)||[];m._glegs=legs;
        // the real model hides the procedural parts by layer: keep that true for the new leg meshes
        if(m.real&&m.real.hid){for(const L of legs)for(const n of L.G.userData.ms||[]){m.real.hid.push([n,n.layers.mask]);if(m.realOn)n.layers.set(31)}}}
      else m._glegs=[]}
    if(m.real&&m.real.gh&&!m.real.glegs){const ms=meshesUnder(m.real.gh);m.real.glegs=ms.length?split(m.real.gh,ms)||[]:[]}}
  // per frame, for flyable aircraft
  function step(V,m,dt){if(!m.gear)return;prepare(m);
    const up=V.gearUp||(!!V.ai&&!V.onG&&(V.agl||0)>45);const dur=V.kind==='liner'?5.5:V.kind==='biz'?4:3.2;
    if(V.gT===undefined)V.gT=up?1:0;V.gT=Math.max(0,Math.min(1,V.gT+(up?1:-1)*dt/dur));
    m.gear.visible=true;set(m,V.gT)}
  function set(m,t){prepare(m);pose(m._glegs,t);if(m.real)pose(m.real.glegs,t)}
  return{step,set,split}})();
window.__GEAR=GEAR;
