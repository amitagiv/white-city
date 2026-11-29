const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:640,height:360}});const cdp=await p.context().newCDPSession(p);await cdp.send('HeapProfiler.enable');await cdp.send('HeapProfiler.startSampling',{samplingInterval:65536});
await p.goto('http://localhost:8080/index.html?lite#test',{waitUntil:'commit'});await p.waitForTimeout(+process.argv[2]||12000);
const {profile}=await cdp.send('HeapProfiler.getSamplingProfile');const agg=new Map();let tot=0;
(function walk(n,stack){const fr=n.callFrame;const name=(fr.functionName||'(anon)')+':'+fr.lineNumber;const st=stack.concat(name);if(n.selfSize){tot+=n.selfSize;const k=st.slice(-3).join(' < ');agg.set(k,(agg.get(k)||0)+n.selfSize)}for(const c of n.children)walk(c,st)})(profile.head,[]);
console.log('live sampled MB',(tot/1e6).toFixed(0));console.log([...agg].sort((a,b)=>b[1]-a[1]).slice(0,25).map(([k,v])=>(v/1e6).toFixed(0)+'MB '+k).join('\n'));await b.close()})();
