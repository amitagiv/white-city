// v73 (PREUP): the world's static geometry drops its CPU copy once it is on the GPU (onUpload -> array=null), but a mesh is only uploaded
// the first time it is drawn, so every part of the map you had not looked at yet kept ~370 MB of vertex arrays in the page's memory
// (iPad/iPhone kill the page near ~1.4 GB). After start this pushes the pending meshes to the GPU a few MB per frame by drawing them into a
// 1x1 target with one plain material (no shadows, no scene callbacks); their arrays are then freed as usual.
window.__wcPreUp=(function(){let Q=null,t0=0,done=false,rt=null,cam=null,mat=null,nUp=0,scans=0,tScan=0;const TRIED=new WeakSet();const BUDGET=window.__MOB?3e6:6e6;
  const sz=G=>{let s=0;for(const k in G.attributes){const a=G.attributes[k];if(a.array)s+=a.array.byteLength}if(G.index&&G.index.array)s+=G.index.array.byteLength;return s};
  return function(R,S){if(done)return;const now=performance.now();if(!t0)t0=now;if(now-t0<5000)return;
    try{if(!Q){Q=[];scans++;tScan=now;const def=THREE.BufferAttribute.prototype.onUploadCallback,seen=new Set();S.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||!o.geometry||seen.has(o.geometry))return;const p=o.geometry.attributes.position;if(p&&p.array&&p.onUploadCallback!==def&&!TRIED.has(o.geometry)){seen.add(o.geometry);Q.push(o)}});
        if(!rt)rt=new THREE.WebGLRenderTarget(1,1);if(!cam){cam=new THREE.OrthographicCamera(-1e6,1e6,1e6,-1e6,-1e6,1e6);cam.layers.set(30);mat=new THREE.MeshBasicMaterial({vertexColors:false})}}
      const B=[];let b=0;while(Q.length&&b<BUDGET){const o=Q.pop(),p=o.geometry.attributes.position;if(!p.array||!o.parent)continue;TRIED.add(o.geometry);b+=sz(o.geometry);B.push(o)}
      if(!B.length){if(scans<12){if(now-tScan>8000)Q=null;return}done=true;rt.dispose();mat.dispose();window.__PREUP=nUp;return}
      const sv=[];for(const o of B){o.layers.enable(30);sv.push([o,o.frustumCulled]);o.frustumCulled=false;let q=o;while(q){if(!q.visible){sv.push([q,'v']);q.visible=true}q=q.parent}}
      const ov=S.overrideMaterial,obr=S.onBeforeRender,sa=R.shadowMap.autoUpdate,prt=R.getRenderTarget(),bg=S.background;
      S.overrideMaterial=mat;S.onBeforeRender=function(){};R.shadowMap.autoUpdate=false;S.background=null;
      try{R.setRenderTarget(rt);R.render(S,cam)}finally{R.setRenderTarget(prt);S.overrideMaterial=ov;S.onBeforeRender=obr;R.shadowMap.autoUpdate=sa;S.background=bg;
        for(const[o,f]of sv){if(f==='v')o.visible=false;else{o.frustumCulled=f;o.layers.disable(30)}}}
      nUp+=B.length;window.__PREUPN=nUp;window.__PREUPQ=Q.length}catch(e){done=true;window.__PREUPERR=String(e)}}})();
