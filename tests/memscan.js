// Where does the JS heap go? Sums CPU-side geometry arrays (by kind) and texture images after load.
// usage: node tests/memscan.js [query e.g. ?lite]
const {chromium}=require('playwright');
(async()=>{const q=process.argv[2]||'';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-precise-memory-info','--js-flags=--expose-gc']});
const p=await b.newPage({viewport:{width:800,height:500}});
await p.goto('http://localhost:8080/'+(process.env.PAGE||'index.html')+q+'#test',{waitUntil:'domcontentloaded',timeout:300000});
await p.waitForFunction(()=>window.__go,null,{timeout:300000});await p.waitForTimeout(3000);
console.log(await p.evaluate(()=>{gc();gc();const S=new THREE.Scene,seen=new Set(),out={static:0,staticBig:0,dyn:0,inst:0,skinned:0,index:0,nGeo:0};
  const sz=G=>{let s=0;for(const k in G.attributes){const a=G.attributes[k];if(a.array)s+=a.array.byteLength}if(G.index&&G.index.array)s+=G.index.array.byteLength;return s};
  __wc.scene.traverse(o=>{if(!o.geometry||seen.has(o.geometry))return;seen.add(o.geometry);out.nGeo++;const G=o.geometry,s=sz(G);
    if(o.isSkinnedMesh)out.skinned+=s;else if(o.isInstancedMesh)out.inst+=s+(o.instanceMatrix.array?o.instanceMatrix.array.byteLength:0);
    else{let st=true;for(const k in G.attributes)if(G.attributes[k].usage!==THREE.StaticDrawUsage)st=false;if(st){out.static+=s;if(G.attributes.position&&G.attributes.position.count>=2000)out.staticBig+=s}else out.dyn+=s}});
  for(const k in out)if(k!=='nGeo')out[k]=Math.round(out[k]/1e6)+'MB';out.heapMB=Math.round(performance.memory.usedJSHeapSize/1e6);return JSON.stringify(out)}));
await b.close()})();
