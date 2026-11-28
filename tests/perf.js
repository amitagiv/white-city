const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-precise-memory-info','--js-flags=--expose-gc']});
const p=await b.newPage({viewport:{width:800,height:500}});p.on('pageerror',e=>console.log('PAGEERR',e.message));
p.on('console',m=>{const t=m.text();if(/ms|LOG/.test(t))console.log('c:',t.slice(0,200))});
const t0=Date.now();await p.goto('http://localhost:8080/index.html'+(process.argv[2]||'')+'#test',{waitUntil:'domcontentloaded',timeout:180000});
await p.waitForFunction(()=>window.__go,null,{timeout:300000});console.log('ready s',(Date.now()-t0)/1000);
console.log(await p.evaluate(()=>{const W=__wc,r=W.renderer.info;let geo=0,tri=0,verts=0,meshes=0;const seen=new Set();W.scene.traverse(o=>{if(o.geometry&&!seen.has(o.geometry)){seen.add(o.geometry);const a=o.geometry.attributes;for(const k in a)geo+=a[k].array.byteLength;if(o.geometry.index)geo+=o.geometry.index.array.byteLength;verts+=a.position?a.position.count:0}if(o.isMesh)meshes++});
 gc();gc();return JSON.stringify({heapMB:performance.memory&&Math.round(performance.memory.usedJSHeapSize/1e6),geoMB:Math.round(geo/1e6),verts,meshes,tex:r.memory.textures})}));
await b.close()})();
