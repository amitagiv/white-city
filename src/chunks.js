/* split the huge world-spanning static batches into 120 m chunks (children of the original mesh, so visibility toggles still work):
   frustum and shadow culling then skip most of the world each frame */
window.__CHUNKS=[];{const CS=window.__LITE?200:120;
  const big=scene.children.filter(o=>o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&!Array.isArray(o.material)&&o.geometry.attributes.position&&o.geometry.attributes.position.count>30000&&!o.geometry.morphAttributes.position&&o.geometry.groups.length===0
    &&Object.values(o.geometry.attributes).every(a=>a.usage===THREE.StaticDrawUsage&&!a.isInterleavedBufferAttribute));
  for(const o of big){const G=o.geometry,A=G.attributes,P=A.position.array,I=G.index?G.index.array:null,nv=A.position.count,nt=Math.floor(I?I.length/3:nv/3);const cells=new Map();
    for(let t=0;t<nt;t++){const a=I?I[t*3]:t*3,b=I?I[t*3+1]:t*3+1,c=I?I[t*3+2]:t*3+2;
      const k=Math.floor((P[a*3]+P[b*3]+P[c*3])/3/CS)*100003+Math.floor((P[a*3+2]+P[b*3+2]+P[c*3+2])/3/CS);let L=cells.get(k);if(!L)cells.set(k,L=[]);L.push(a,b,c)}
    if(cells.size<2)continue;const stamp=new Int32Array(nv).fill(-1),loc=new Int32Array(nv);let cid=0;
    for(const L of cells.values()){cid++;const order=[],ni=new Uint32Array(L.length);for(let i=0;i<L.length;i++){const v=L[i];if(stamp[v]!==cid){stamp[v]=cid;loc[v]=order.length;order.push(v)}ni[i]=loc[v]}
      const g=new THREE.BufferGeometry();for(const k in A){const S=A[k],n=S.itemSize,src=S.array,arr=new src.constructor(order.length*n);for(let i=0;i<order.length;i++){const o2=order[i]*n;for(let j=0;j<n;j++)arr[i*n+j]=src[o2+j]}g.setAttribute(k,new THREE.BufferAttribute(arr,n,S.normalized))}
      g.setIndex(new THREE.BufferAttribute(order.length>65535?ni:new Uint16Array(ni),1));g.computeBoundingSphere();
      const m=new THREE.Mesh(g,o.material);m.castShadow=o.castShadow;m.receiveShadow=o.receiveShadow;m.renderOrder=o.renderOrder;m.frustumCulled=o.frustumCulled;
      if(o.customDepthMaterial)m.customDepthMaterial=o.customDepthMaterial;if(o.customDistanceMaterial)m.customDistanceMaterial=o.customDistanceMaterial;m.layers.mask=o.layers.mask;m.matrixAutoUpdate=false;m.updateMatrix();o.add(m);__CHUNKS.push(m)}
    o.geometry=new THREE.BufferGeometry();G.dispose()}}
/* the instanced street props (palms, lamps, bins, umbrellas, solar heaters…) were one InstancedMesh each for the whole map, so every
   instance was drawn every frame (and again into the shadow map). Re-pack them into 100 m cells; WCCULL hides cells that are off-screen
   and far from the player (and, on phones, everything beyond a draw distance). */
window.__ICH=[];{const CS=window.__LITE?260:160,M=new THREE.Matrix4(),p=new THREE.Vector3(),q=new THREE.Quaternion(),s=new THREE.Vector3(),col=new THREE.Color();
  for(const o of scene.children.filter(o=>o.isInstancedMesh&&o.userData.wcInst&&o.count>48&&o.instanceMatrix.usage===THREE.StaticDrawUsage&&!Array.isArray(o.material))){
    const n=o.count,cells=new Map();if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();const gr=o.geometry.boundingSphere.radius+o.geometry.boundingSphere.center.length();
    for(let i=0;i<n;i++){o.getMatrixAt(i,M);p.setFromMatrixPosition(M);if(p.y<-50)continue;const k=Math.floor(p.x/CS)*100003+Math.floor(p.z/CS);let L=cells.get(k);if(!L)cells.set(k,L=[]);L.push(i)}
    for(const L of cells.values()){const c=new THREE.InstancedMesh(o.geometry,o.material,L.length);const ctr=new THREE.Vector3();let r=0;
      L.forEach((i,j)=>{o.getMatrixAt(i,M);c.setMatrixAt(j,M);M.decompose(p,q,s);ctr.add(p);if(o.instanceColor){o.getColorAt(i,col);c.setColorAt(j,col)}});ctr.multiplyScalar(1/L.length);
      L.forEach(i=>{o.getMatrixAt(i,M);M.decompose(p,q,s);r=Math.max(r,p.distanceTo(ctr)+gr*Math.max(s.x,s.y,s.z))});
      c.castShadow=o.castShadow&&!window.__LITE;c.receiveShadow=o.receiveShadow;c.frustumCulled=false;c.renderOrder=o.renderOrder;if(o.customDepthMaterial)c.customDepthMaterial=o.customDepthMaterial;if(o.customDistanceMaterial)c.customDistanceMaterial=o.customDistanceMaterial;
      c.userData.sph=new THREE.Sphere(ctr,r);c.matrixAutoUpdate=false;scene.add(c);__ICH.push(c)}
    o.visible=false;o.count=0}}
const WCCULL=(()=>{const F=new THREE.Frustum(),PM=new THREE.Matrix4(),S=new THREE.Sphere();const LITE=!!window.__LITE;
  for(const m of __CHUNKS){if(!m.geometry.boundingSphere)m.geometry.computeBoundingSphere()}
  return function(){camera.updateMatrixWorld();PM.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);F.setFromProjectionMatrix(PM);
    const cx=camera.position.x,cz=camera.position.z,fx=focus.x,fz=focus.z,high=camera.position.y>80,far=LITE&&!high?620:1e9,propFar=LITE?(high?900:330):(high?2500:900);
    for(const c of __ICH){const sp=c.userData.sph,d=Math.hypot(sp.center.x-cx,sp.center.z-cz)-sp.radius;
      if(d>propFar){c.visible=false;continue}const df=Math.hypot(sp.center.x-fx,sp.center.z-fz)-sp.radius;S.copy(sp);S.radius+=10;c.visible=df<90||F.intersectsSphere(S)}
    if(LITE)for(const m of __CHUNKS){const b=m.geometry.boundingSphere;m.visible=Math.hypot(b.center.x-cx,b.center.z-cz)-b.radius<far}}})();
/* phones: shrink every big texture (facade atlases, ground maps, avatar skins) to at most 512 px — the GPU and RAM copies of the
   2048 px canvases alone were several hundred MB, which is what made phones kill the page. Images loaded later go through wcShrink too. */
if(window.__LITE){const seen=new Map();const users=new Map();
  const visit=t=>{if(!t||!t.isTexture||t.isCubeTexture||t.isDataTexture||t.isVideoTexture||t.isRenderTargetTexture)return;const im=t.image;if(!im||!im.width||Array.isArray(im))return;if(!users.has(im))users.set(im,new Set());users.get(im).add(t)};
  scene.traverse(o=>{const ms=Array.isArray(o.material)?o.material:[o.material];for(const m of ms){if(!m)continue;for(const k in m){const v=m[k];if(v&&v.isTexture)visit(v)}if(m.uniforms)for(const k in m.uniforms){const v=m.uniforms[k]&&m.uniforms[k].value;if(v&&v.isTexture)visit(v)}}
    for(const k of['customDepthMaterial','customDistanceMaterial']){const m=o[k];if(m)for(const q in m){const v=m[q];if(v&&v.isTexture)visit(v)}}});
  let saved=0;for(const[im,ts]of users){if(im.__wcKeep&&!window.__ULTRA)continue;if(Math.max(im.width,im.height)<(window.__ULTRA?512:window.__TEXMAX>512?1025:1024))continue;if(im instanceof HTMLCanvasElement&&im.isConnected)continue;
    const c=wcShrinkImg(im,window.__ULTRA?256:(window.__TEXMAX||512));saved+=im.width*im.height*4-c.width*c.height*4;for(const t of ts){t.image=c;t.needsUpdate=true}if(im instanceof HTMLCanvasElement){im.width=1;im.height=1}}
  console.log('LOG lite textures shrunk, saved MB',Math.round(saved/1e6))}
/* phones: store vertex colours as bytes and normals as signed bytes on the big static meshes (44 -> 26 bytes per vertex on the GPU) */
if(window.__LITE){let saved=0;const pack=(G)=>{const A=G.attributes;
    if(A.color&&A.color.itemSize===3&&A.color.array instanceof Float32Array){const a=A.color.array;let ok=true;for(let i=0;i<a.length;i++)if(a[i]>1.0001||a[i]<0){ok=false;break}
      if(ok){const u=new Uint8Array(a.length);for(let i=0;i<a.length;i++)u[i]=Math.round(a[i]*255);G.setAttribute('color',new THREE.BufferAttribute(u,3,true));saved+=a.length*3}}
    if(A.normal&&A.normal.itemSize===3&&A.normal.array instanceof Float32Array){const a=A.normal.array,u=new Int8Array(a.length);for(let i=0;i<a.length;i++)u[i]=Math.max(-127,Math.min(127,Math.round(a[i]*127)));G.setAttribute('normal',new THREE.BufferAttribute(u,3,true));saved+=a.length*3}};
  for(const o of[...scene.children,...__CHUNKS])if(o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&o.geometry.attributes.position&&o.geometry.attributes.position.count>2000&&Object.values(o.geometry.attributes).every(a=>a.usage===THREE.StaticDrawUsage))pack(o.geometry);
  console.log('LOG lite packed vertex data, saved MB',Math.round(saved/1e6))}
