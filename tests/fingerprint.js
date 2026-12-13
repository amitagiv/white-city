// Determinism check for optimisations: loads a page with a seeded Math.random and prints a fingerprint of the
// built world (FAC3 slots, every mesh's geometry, instance matrices, DOORS) plus load time and heap.
// Two builds that behave the same print the same hashes.
// usage: node tests/fingerprint.js [page=index.html] [query]
const {chromium}=require('playwright');
(async()=>{const page=process.argv[2]||'index.html',q=process.argv[3]||'';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-precise-memory-info','--js-flags=--expose-gc']});
const p=await b.newPage({viewport:{width:800,height:500}});p.on('pageerror',e=>console.log('PAGEERR',e.message));
await p.addInitScript(()=>{let s=12345;Math.random=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646};try{localStorage.setItem('wc-show45','1')}catch(e){}});
const t0=Date.now();await p.goto('http://localhost:8080/'+page+q+'#test',{waitUntil:'domcontentloaded',timeout:300000});const tdom=(Date.now()-t0)/1000;
await p.waitForFunction(()=>window.__go,null,{timeout:300000,polling:50});const tready=(Date.now()-t0)/1000;
const r=await p.evaluate(()=>{
  const H=()=>{let h=2166136261>>>0;return{add(v){const x=Math.round(v*1000)|0;h=Math.imul(h^x,16777619)>>>0;h=Math.imul(h^(x>>>16),16777619)>>>0},get v(){return h.toString(16)}}};
  const out={};
  const F=window.__FAC3;if(F&&F.arr){const h=H();for(const o of F.arr){h.add(o.x);h.add(o.y);h.add(o.z);h.add(typeof o.st==='number'?o.st:99);h.add(o.lit?1:0)}out.fac3=F.arr.length+':'+h.v}
  const g=H(),seen=new Set();let meshes=0,verts=0;
  __wc.scene.traverse(o=>{if(!o.isMesh&&!o.isLine&&!o.isPoints)return;meshes++;const G=o.geometry;if(!G||seen.has(G))return;seen.add(G);
    const P=G.attributes&&G.attributes.position;if(P&&P.array){verts+=P.count;const A=P.array,st=Math.max(1,Math.floor(A.length/2000));for(let i=0;i<A.length;i+=st)g.add(A[i]);g.add(A.length)}
    if(o.isInstancedMesh&&o.instanceMatrix.array){g.add(o.count);const A=o.instanceMatrix.array,st=Math.max(1,Math.floor(A.length/2000));for(let i=0;i<A.length;i+=st)g.add(A[i])}});
  // laundry pose (chunks far from the camera, never live-simulated): lazy settling must give the same pose
  try{const N=window.__NAT;if(N.settleAll)N.settleAll();const cx=__wc.camera.position.x,cz=__wc.camera.position.z,h=H();let n=0;
    for(const g of N.CLOTH){if(Math.hypot(g.x-cx,g.z-cz)<400)continue;n++;for(let i=0;i<g.p.length;i+=7)h.add(g.p[i])}out.cloth=N.CLOTH.length+'/'+n+':'+h.v}catch(e){out.cloth='err '+e.message}
  out.meshes=meshes;out.verts=verts;out.geo=g.v;
  try{const L=window.__INT&&__INT.LIVE?__INT.LIVE():[];const h=H();for(const D of L){h.add(D.fx||D.x||0);h.add(D.fz||D.z||0)}out.doors=L.length+':'+h.v}catch(e){out.doors='err'}
  gc();gc();out.heapMB=Math.round(performance.memory.usedJSHeapSize/1e6);out.tex=__wc.renderer.info.memory.textures;out.geos=__wc.renderer.info.memory.geometries;return out});
console.log(JSON.stringify({page,q,tdom,tready,...r}));
await b.close()})();
