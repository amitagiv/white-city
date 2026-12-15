const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-precise-memory-info','--js-flags=--expose-gc']});
const p=await b.newPage({viewport:{width:800,height:500}});
await p.goto('http://localhost:8080/index.html'+(process.argv[2]||'')+'#test',{waitUntil:'domcontentloaded',timeout:300000});
await p.waitForFunction(()=>window.__go,null,{timeout:300000});await p.evaluate(()=>__go(9));await p.waitForTimeout(+(process.env.WAIT||20000));
console.log(await p.evaluate(()=>{gc();gc();const seen=new Set(),L=[];const sz=G=>{let s=0;for(const k in G.attributes){const a=G.attributes[k];if(a.array)s+=a.array.byteLength}if(G.index&&G.index.array)s+=G.index.array.byteLength;return s};
 __wc.scene.traverse(o=>{if(!o.geometry||seen.has(o.geometry))return;seen.add(o.geometry);const s=sz(o.geometry);if(s>2e5){let n=o.name,q=o;while(!n&&q.parent){q=q.parent;n=q.name}L.push([s,(n||o.type)+(o.parent===__wc.scene?'':' (child)'),o.isInstancedMesh?'I':'',o.geometry.attributes.position?o.geometry.attributes.position.count:0,o.geometry.attributes.position&&o.geometry.attributes.position.usage])}});
 const agg={};for(const[s,n]of L){agg[n]=(agg[n]||0)+s}const top=Object.entries(agg).sort((a,b)=>b[1]-a[1]).slice(0,30).map(([n,s])=>n+': '+(s/1e6).toFixed(1)+'MB');
 return "preup "+window.__PREUP+" n "+window.__PREUPN+" q "+window.__PREUPQ+" "+(window.__PREUPERR||"")+" heap "+Math.round(performance.memory.usedJSHeapSize/1e6)+'MB\n'+top.join('\n')}));await b.close()})();
