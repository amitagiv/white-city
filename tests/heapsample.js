// Which functions allocated the memory that is still alive after load (CDP sampling heap profiler).
// Usage: WAIT=30000 node tests/heapsample.js [query] [page]   -> top functions by retained self size, and by top-level caller
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-precise-memory-info','--js-flags=--expose-gc']});
const ctx=await b.newContext({...(devices['iPad Pro 11 landscape']||{})});const p=await ctx.newPage();const cdp=await ctx.newCDPSession(p);
await cdp.send('HeapProfiler.enable');await cdp.send('HeapProfiler.startSampling',process.env.ALLOC?{samplingInterval:65536,includeObjectsCollectedByMajorGC:true,includeObjectsCollectedByMinorGC:true}:{samplingInterval:65536});
await p.goto('http://localhost:8080/'+(process.argv[3]||'index.html')+(process.argv[2]||'')+'#test',{waitUntil:'domcontentloaded',timeout:400000});
await p.waitForFunction(()=>window.__go,null,{timeout:400000});await p.evaluate(()=>__go(9));await p.waitForTimeout(+(process.env.WAIT||30000));
await p.evaluate(()=>{gc();gc()});const {profile}=await cdp.send('HeapProfiler.getSamplingProfile');
const self={},incl={};const walk=(n,st)=>{const f=n.callFrame,name=(f.functionName||'(anon)')+':'+(f.lineNumber+1)+':'+(f.columnNumber+1);const s2=st.concat([name]);
  self[name]=(self[name]||0)+n.selfSize;for(const k of new Set(s2))incl[k]=(incl[k]||0)+n.selfSize;for(const c of n.children)walk(c,s2)};walk(profile.head,[]);
const tot=Object.values(self).reduce((a,b)=>a+b,0);console.log('sampled live MB',(tot/1e6).toFixed(0),'heap',await p.evaluate(()=>Math.round(performance.memory.usedJSHeapSize/1e6)));
const top=(o,n)=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,n).map(([k,v])=>(v/1e6).toFixed(1).padStart(7)+'  '+k).join('\n');
console.log('--- self\n'+top(self,35));console.log('--- inclusive\n'+top(incl,50));await b.close()})();
