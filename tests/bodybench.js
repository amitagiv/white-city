// Times makeBody for every look (low + high detail) and hashes the generated geometry, so a faster makeBody can be checked
// to produce identical bodies. usage: node tests/bodybench.js [page]
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:400,height:300}});
await p.goto('http://localhost:8080/'+(process.argv[2]||'index.html')+'#test',{waitUntil:'domcontentloaded',timeout:300000});await p.waitForFunction(()=>window.__go,null,{timeout:300000});
console.log(await p.evaluate(()=>{const W=__wc,mk=window.__makeBody;if(!mk)return 'no __makeBody hook';
  let h=2166136261>>>0;const add=v=>{const x=Math.round(v*1e5)|0;h=Math.imul(h^x,16777619)>>>0};
  const t0=performance.now();const G=[];for(const L of W.LOOKS){G.push(mk(L.def,true))}const t1=performance.now();for(const L of W.LOOKS.slice(0,8))G.push(mk(L.def,false));const t2=performance.now();
  for(const g of G){for(const k of Object.keys(g.attributes).sort()){const a=g.attributes[k].array;add(a.length);for(let i=0;i<a.length;i+=3)add(a[i])}if(g.index){const a=g.index.array;add(a.length);for(let i=0;i<a.length;i+=5)add(a[i])}
    if(g.morphAttributes)for(const k in g.morphAttributes)for(const m of g.morphAttributes[k]){const a=m.array;for(let i=0;i<a.length;i+=3)add(a[i])}}
  return JSON.stringify({looks:W.LOOKS.length,loMs:Math.round(t1-t0),hi8Ms:Math.round(t2-t1),hash:h.toString(16)})}));await b.close()})();
