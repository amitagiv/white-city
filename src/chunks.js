/* split the huge world-spanning static batches into 120 m chunks (children of the original mesh, so visibility toggles still work):
   frustum and shadow culling then skip most of the world each frame */
window.__CHUNKS=[];{const CS0=window.__LITE?200:120;/* userData.cs = bigger cells for thin things; userData.vd = how far they are drawn */
  const big=scene.children.filter(o=>o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&!Array.isArray(o.material)&&o.geometry.attributes.position&&o.geometry.attributes.position.count>30000&&!o.geometry.morphAttributes.position&&o.geometry.groups.length===0
    &&Object.values(o.geometry.attributes).every(a=>a.usage===THREE.StaticDrawUsage&&!a.isInterleavedBufferAttribute));
  for(const o of big){const CS=(o.userData.cs||0)>CS0?o.userData.cs:CS0,G=o.geometry,A=G.attributes,P=A.position.array,I=G.index?G.index.array:null,nv=A.position.count,nt=Math.floor(I?I.length/3:nv/3);const cells=new Map();
    for(let t=0;t<nt;t++){const a=I?I[t*3]:t*3,b=I?I[t*3+1]:t*3+1,c=I?I[t*3+2]:t*3+2;
      const k=Math.floor((P[a*3]+P[b*3]+P[c*3])/3/CS)*100003+Math.floor((P[a*3+2]+P[b*3+2]+P[c*3+2])/3/CS);let L=cells.get(k);if(!L)cells.set(k,L=[]);L.push(a,b,c)}
    if(cells.size<2)continue;const stamp=new Int32Array(nv).fill(-1),loc=new Int32Array(nv);let cid=0;
    for(const L of cells.values()){cid++;const order=[],ni=new Uint32Array(L.length);for(let i=0;i<L.length;i++){const v=L[i];if(stamp[v]!==cid){stamp[v]=cid;loc[v]=order.length;order.push(v)}ni[i]=loc[v]}
      const g=new THREE.BufferGeometry();for(const k in A){const S=A[k],n=S.itemSize,src=S.array,arr=new src.constructor(order.length*n);for(let i=0;i<order.length;i++){const o2=order[i]*n;for(let j=0;j<n;j++)arr[i*n+j]=src[o2+j]}g.setAttribute(k,new THREE.BufferAttribute(arr,n,S.normalized))}
      g.setIndex(new THREE.BufferAttribute(order.length>65535?ni:new Uint16Array(ni),1));g.computeBoundingSphere();
      const m=new THREE.Mesh(g,o.material);m.castShadow=o.castShadow;m.receiveShadow=o.receiveShadow;m.renderOrder=o.renderOrder;m.frustumCulled=o.frustumCulled;
      if(o.customDepthMaterial)m.customDepthMaterial=o.customDepthMaterial;if(o.customDistanceMaterial)m.customDistanceMaterial=o.customDistanceMaterial;m.layers.mask=o.layers.mask;m.matrixAutoUpdate=false;m.updateMatrix();m._cs=o.position.lengthSq()===0&&o.quaternion.w===1&&o.scale.x===1&&o.parent===scene;o.add(m);__CHUNKS.push(m);if(o.userData.vd)m._vd=o.userData.vd}
    o.geometry=new THREE.BufferGeometry();G.dispose()}}
/* the instanced street props (palms, lamps, bins, umbrellas, solar heaters...) were one InstancedMesh each for the whole map. v150: lodinst.js packs only the
   ones in view, with simpler shapes further away (before: up to 4000 meshes of 160 m cells, always at full detail). */
{for(const o of scene.children.filter(o=>o.isInstancedMesh&&o.userData.wcInst&&(o.count>48||o.count&&LODI.rule(o.name))&&o.instanceMatrix.usage===THREE.StaticDrawUsage&&!Array.isArray(o.material))){
    const n=o.count;let col=null;if(o.instanceColor){const a=o.instanceColor.array;for(let i=0;i<n*3;i++)if(a[i]!==1){col=a.slice(0,n*3);break}}
    LODI.add({g:o.geometry,mat:o.material,M:o.instanceMatrix.array.subarray(0,n*16),C:col,cast:o.castShadow&&!window.__LITE,receive:o.receiveShadow,depth:o.customDepthMaterial,dist:o.customDistanceMaterial,order:o.renderOrder,mask:o.layers.mask,name:o.name});
    o.visible=false;o.count=0;o.instanceMatrix=new THREE.InstancedBufferAttribute(new Float32Array(16),16);if(o.instanceColor)o.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(3).fill(1),3);scene.remove(o)}
  // the cypresses (core + sprigs share one matrix buffer)
  {const a=scene.children.find(o=>o.name==='ey_cypress'),b=scene.children.find(o=>o.name==='ey_cypress2');if(a&&a.count){const n=a.count,M=a.instanceMatrix.array.slice(0,n*16),kp=q=>{const c=q.instanceColor&&q.instanceColor.array;return c&&c.some(v=>v!==1)?c.slice(0,n*3):null};
    for(const q of[a,b])if(q){const S=LODI.add({g:q.geometry,mat:q.material,M:M.slice(),C:kp(q),cast:q.castShadow,receive:q.receiveShadow,depth:q.customDepthMaterial,mask:q.layers.mask,name:q.name});q.visible=false;scene.remove(q)}}}
  MPARTS=null}
const WCCULL=(()=>{const LITE=!!window.__LITE;
  for(const m of __CHUNKS){if(!m.geometry.boundingSphere)m.geometry.computeBoundingSphere()}
  const VD=__CHUNKS.filter(m=>m._vd);
  return function(){
    const cx=camera.position.x,cz=camera.position.z,high=camera.position.y>80,far=!high?620:1e9;
    if(!LITE)for(const m of VD){const b=m.geometry.boundingSphere;m.visible=Math.hypot(b.center.x-cx,b.center.z-cz)-b.radius<m._vd}
    else for(const m of __CHUNKS){const b=m.geometry.boundingSphere;m.visible=Math.hypot(b.center.x-cx,b.center.z-cz)-b.radius<Math.min(far,m._vd||1e9)}}})();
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
