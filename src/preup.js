// v73 (PREUP): the world's static geometry drops its CPU copy once it is on the GPU (onUpload -> array=null), but a mesh is only uploaded
// the first time it is drawn, so every part of the map you had not looked at yet kept ~370 MB of vertex arrays in the page's memory
// (iPad/iPhone kill the page near ~1.4 GB). After start this pushes the pending meshes to the GPU a few MB per frame by drawing them into a
// 1x1 target with one plain material (no shadows, no scene callbacks); their arrays are then freed as usual.
window.__wcPreUp=(function(){let Q=null,t0=0,done=false,rt=null,cam=null,mat=null,nUp=0,scans=0,tScan=0;const TRIED=new WeakSet();const BUDGET=window.__MOB?3e6:6e6;
  const sz=G=>{let s=0;for(const k in G.attributes){const a=G.attributes[k];if(a.array)s+=a.array.byteLength}if(G.index&&G.index.array)s+=G.index.array.byteLength;return s};
  // v74.2: never on phones/tablets: on iPad the GPU shares the page's memory, so pushing the whole map to the GPU at once killed the tab
  // v154: nor on a PC: it filled the graphics card with ~1 GB of map nobody was looking at in the first minute, and the whole computer choked. ?preup turns it on
  if(window.__MOB||!/[?&]preup\b/.test(location.search))return function(){};
  return function(R,S){if(done)return;const now=performance.now();if(!t0)t0=now;if(now-t0<5000)return;
    try{if(!Q){Q=[];scans++;tScan=now;const def=THREE.BufferAttribute.prototype.onUploadCallback,seen=new Set();S.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||!o.geometry||seen.has(o.geometry))return;const p=o.geometry.attributes.position;if(p&&p.array&&p.onUploadCallback!==def&&!TRIED.has(o.geometry)){seen.add(o.geometry);Q.push(o)}});
        if(!rt)rt=new THREE.WebGLRenderTarget(1,1);if(!cam){cam=new THREE.OrthographicCamera(-1e6,1e6,1e6,-1e6,-1e6,1e6);mat=new THREE.MeshBasicMaterial({vertexColors:false})}}
      const B=[];let b=0;while(Q.length&&b<BUDGET){const o=Q.pop(),p=o.geometry.attributes.position;if(!p.array||!o.parent)continue;TRIED.add(o.geometry);b+=sz(o.geometry);B.push(o)}
      if(!B.length){if(scans<12){if(now-tScan>8000)Q=null;return}done=true;rt.dispose();mat.dispose();window.__PREUP=nUp;return}
      // draw stand-in meshes that share the pending geometries in a private scene: no layers, visibility, culling or scene callbacks involved
      if(!window.__PUS){window.__PUS=new THREE.Scene();__PUS.autoUpdate=false}const PS=__PUS;for(const o of B){const m=new THREE.Mesh(o.geometry,mat);m.frustumCulled=false;m.matrixAutoUpdate=false;PS.add(m)}
      const sa=R.shadowMap.autoUpdate,prt=R.getRenderTarget(),ac=R.autoClear;R.shadowMap.autoUpdate=false;
      try{R.setRenderTarget(rt);R.render(PS,cam)}finally{R.setRenderTarget(prt);R.shadowMap.autoUpdate=sa;R.autoClear=ac;while(PS.children.length)PS.remove(PS.children[0])}
      // geometries that were already on the GPU before their drop callback was set (e.g. drawn by the start menu camera) never call it: they
      // now have a GPU buffer for sure (just drawn), so free their CPU copies here
      {const def=THREE.BufferAttribute.prototype.onUploadCallback;for(const o of B){const G=o.geometry,A=G.attributes;for(const k in A){const a=A[k];if(a.array&&a.onUploadCallback!==def)a.onUploadCallback()}if(G.index&&G.index.array&&G.index.onUploadCallback!==def)G.index.onUploadCallback()}}
      nUp+=B.length;window.__PREUPN=nUp;window.__PREUPQ=Q.length}catch(e){done=true;window.__PREUPERR=String(e)}}})();
