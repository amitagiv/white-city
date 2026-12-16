// GPU memory by map region (geometry bytes from count*itemSize, texture bytes from image size), loaded as an iPad.
// usage: node tests/gpuregion.js [query] [waitMs]
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ctx=await b.newContext({...devices['iPad Pro 11 landscape']});const p=await ctx.newPage();
await p.goto('http://localhost:8080/index.html'+(process.argv[2]||'')+'#test',{waitUntil:'domcontentloaded',timeout:400000});
await p.waitForFunction(()=>window.__go,null,{timeout:400000});await p.evaluate(()=>__go(9));await p.waitForTimeout(+(process.argv[3]||20000));
console.log(await p.evaluate(()=>{const seen=new Set(),R={},N={},T=new Map();
  const reg=(x,z)=>x>=150&&x<=3650&&z>=-8750&&z<=-2350?'EY':(Math.abs(x)<700&&Math.abs(z)<700?'TA':(x<-700&&z>-1700&&z<1300?'WestMil':(z>-2700&&z<1300&&x>-1000&&x<5500?'Sharon':'Other')));
  const gb=G=>{let s=0;for(const k in G.attributes){const a=G.attributes[k];s+=a.count*a.itemSize*(a.array?a.array.BYTES_PER_ELEMENT:4)}if(G.index)s+=G.index.count*(G.index.array?G.index.array.BYTES_PER_ELEMENT:4);return s};
  const v=new THREE.Vector3();
  __wc.scene.traverse(o=>{const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];for(const m of ms)for(const k of ['map','normalMap','roughnessMap','bumpMap','emissiveMap','alphaMap','aoMap','metalnessMap','envMap'])if(m[k]&&m[k].image&&!T.has(m[k]))T.set(m[k],o.name||m.name||m.type);
    if(!o.geometry||seen.has(o.geometry))return;seen.add(o.geometry);const G=o.geometry;if(!G.boundingSphere)try{G.computeBoundingSphere()}catch(e){}
    let c=G.boundingSphere?G.boundingSphere.center.clone():new THREE.Vector3();o.updateWorldMatrix(true,false);c.applyMatrix4(o.matrixWorld);
    let s=gb(G);if(o.isInstancedMesh)s+=o.count*64;const k=(o.isInstancedMesh?'I:':o.isSkinnedMesh?'S:':'')+reg(c.x,c.z);R[k]=(R[k]||0)+s;N[k]=(N[k]||0)+1});
  let tb=0,big=[];for(const [t,n] of T){const im=t.image;const w=im.width||(im[0]&&im[0].width)||0,h=im.height||(im[0]&&im[0].height)||0;const f=Array.isArray(im)?6:1;const s=w*h*4*1.33*f;tb+=s;big.push([Math.round(s/1e6*10)/10,w+'x'+h,n])}
  big.sort((a,b)=>b[0]-a[0]);const out={};for(const k in R)out[k]=Math.round(R[k]/1e6)+'MB/'+N[k];
  return JSON.stringify({geo:out,texMB:Math.round(tb/1e6),nTex:T.size,info:__wc.renderer.info.memory,top:big.slice(0,25)})}));
await b.close()})();
