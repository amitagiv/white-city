// CPU profile of the running game (RAF loop) for ~8 s: top self-time functions, draw calls, frame time
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:640,height:400}});p.on('pageerror',e=>console.log('PAGEERR',e.message));
await p.goto('http://localhost:8080/index.html'+(process.argv[2]||'')+'#test',{waitUntil:'domcontentloaded',timeout:180000});await p.waitForFunction(()=>window.__go,null,{timeout:300000});
await p.evaluate(()=>{window.__go(9);const W=__wc;W.exitCar(true);W.game.hour=11;const h=W.player.hum;h.x=-60;h.z=40;h.y=W.groundY(-60,40)});await p.waitForTimeout(5000);
const cdp=await p.context().newCDPSession(p);await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:200});await cdp.send('Profiler.start');
const f0=await p.evaluate(()=>{window.__fr=0;const g=()=>{window.__fr++;requestAnimationFrame(g)};requestAnimationFrame(g);return performance.now()});
await p.waitForTimeout(8000);const {profile}=await cdp.send('Profiler.stop');
const fr=await p.evaluate(()=>window.__fr);const info=await p.evaluate(()=>{const r=__wc.renderer.info.render;return {calls:r.calls,tri:r.triangles}});
const self=new Map();const dt=profile.timeDeltas;const byId=new Map(profile.nodes.map(n=>[n.id,n]));const cnt=new Map();for(const s of profile.samples)cnt.set(s,(cnt.get(s)||0)+1);
let tot=0;for(const[id,c]of cnt){const n=byId.get(id);const k=(n.callFrame.functionName||'(anon)')+':'+n.callFrame.lineNumber+':'+n.callFrame.columnNumber;self.set(k,(self.get(k)||0)+c);tot+=c}
console.log('frames in 8s',fr,'calls',info.calls,'tris',info.tri);
console.log([...self.entries()].sort((a,b)=>b[1]-a[1]).slice(0,30).map(([k,c])=>(100*c/tot).toFixed(1)+'% '+k).join('\n'));
await b.close()})();
