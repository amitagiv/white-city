// iPad memory probe: loads the page as an iPad (UA + touch), samples the JS heap every 2 s during load and play,
// prints the peak, the tier the page picked and the GPU object counts. Usage: node tests/ipadmem.js [query] [page]
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-precise-memory-info']});
const d=devices['iPad Pro 11 landscape']||devices['iPad Pro 11'];const ctx=await b.newContext({...d});const p=await ctx.newPage();
let peak=0,last=0;const t0=Date.now();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
const iv=setInterval(async()=>{try{const h=await p.evaluate(()=>performance.memory?performance.memory.usedJSHeapSize:0);last=h;if(h>peak)peak=h;if(process.env.SER)SER.push(Math.round((Date.now()-t0)/1e3)+'s:'+Math.round(h/1e6))}catch(e){}},2000);const SER=[];
await p.goto('http://localhost:8080/'+(process.argv[3]||'index.html')+(process.argv[2]||'')+'#test',{waitUntil:'domcontentloaded',timeout:400000});
await p.waitForFunction(()=>window.__go,null,{timeout:400000});const tr=(Date.now()-t0)/1e3;await p.evaluate(()=>__go(9));await p.waitForTimeout(+(process.env.WAIT||40000));clearInterval(iv);
{const c=await ctx.newCDPSession(p);await c.send('HeapProfiler.collectGarbage');await p.waitForTimeout(500);const h=await p.evaluate(()=>[performance.memory.usedJSHeapSize/1e6|0,Object.values(__wc.pool||{}).length||(__wc.pool||[]).length]);console.log('after GC '+h[0]+'MB pool '+h[1])}   // what is really held
const r=await p.evaluate(()=>({lite:!!window.__LITE,ultra:!!window.__ULTRA,mob:!!window.__MOB,tier:window.__MTIER,heap:Math.round(performance.memory.usedJSHeapSize/1e6),gi:JSON.stringify(__wc.renderer?__wc.renderer.info.memory:'')}));
if(process.env.SHOT)await p.screenshot({path:'shots/'+process.env.SHOT+'.png'});console.log('ready',tr.toFixed(0)+'s','peak',Math.round(peak/1e6)+'MB','last',Math.round(last/1e6)+'MB',JSON.stringify(r));if(process.env.SER)console.log(SER.join(' '));if(errs.length)console.log('errors',errs.slice(0,5).join('\n'));await b.close()})();
