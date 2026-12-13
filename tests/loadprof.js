// Startup profile: time to ready, JS heap after init, and the top self-time functions during load.
// usage: node tests/loadprof.js [query e.g. ?lite] [topN]
const {chromium}=require('playwright');
(async()=>{const q=process.argv[2]||'',N=+(process.argv[3]||30);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-precise-memory-info','--js-flags=--expose-gc']});
const p=await b.newPage({viewport:{width:800,height:500}});p.on('pageerror',e=>console.log('PAGEERR',e.message));
const cdp=await p.context().newCDPSession(p);await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:500});await cdp.send('Profiler.start');
const t0=Date.now();await p.goto('http://localhost:8080/index.html'+q+'#test',{waitUntil:'domcontentloaded',timeout:180000});
const tdom=(Date.now()-t0)/1000;
await p.waitForFunction(()=>window.__go,null,{timeout:300000,polling:50});const tready=(Date.now()-t0)/1000;
const {profile}=await cdp.send('Profiler.stop');
const m=await p.evaluate(()=>{gc();gc();return {heapMB:Math.round(performance.memory.usedJSHeapSize/1e6),tex:__wc.renderer.info.memory.textures,geos:__wc.renderer.info.memory.geometries}});
console.log(JSON.stringify({q,tdom,tready,...m}));
const byId=new Map(profile.nodes.map(n=>[n.id,n]));const cnt=new Map();for(const s of profile.samples)cnt.set(s,(cnt.get(s)||0)+1);
const self=new Map();let tot=0;for(const[id,c]of cnt){const n=byId.get(id);const cf=n.callFrame;const k=(cf.functionName||'(anon)')+' @'+(cf.url.split('/').pop()||'')+':'+cf.lineNumber;self.set(k,(self.get(k)||0)+c);tot+=c}
const ms=tot*0.5;console.log('profiled ms',ms|0);
console.log([...self.entries()].sort((a,b)=>b[1]-a[1]).slice(0,N).map(([k,c])=>(c*0.5|0)+'ms '+k).join('\n'));
// inclusive (self + callees) time per function, to see which init phase is slow
const par=new Map();for(const n of profile.nodes)for(const c of(n.children||[]))par.set(c,n.id);
const key=n=>{const cf=n.callFrame;return (cf.functionName||'(anon)')+' @'+(cf.url.split('/').pop()||'')+':'+cf.lineNumber};
const inc=new Map();for(const[id,c]of cnt){const seen=new Set();let x=id;while(x!==undefined){const k=key(byId.get(x));if(!seen.has(k)){seen.add(k);inc.set(k,(inc.get(k)||0)+c)}x=par.get(x)}}
console.log('--- inclusive');
console.log([...inc.entries()].filter(([k])=>!/^\((root|program|idle)/.test(k)).sort((a,b)=>b[1]-a[1]).slice(0,N*2).map(([k,c])=>(c*0.5|0)+'ms '+k).join('\n'));
await b.close()})();
