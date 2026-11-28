// phone emulation: LITE mode should kick in, the loader must go away, the world must still render after the CPU-side arrays are dropped
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-precise-memory-info','--js-flags=--expose-gc']});
const ctx=await b.newContext({...devices['Pixel 7'],deviceScaleFactor:1});const p=await ctx.newPage();p.on('pageerror',e=>console.log('PAGEERR',e.message,(e.stack||'').split('\n')[1]));
await p.goto('http://localhost:8080/index.html#test',{waitUntil:'domcontentloaded',timeout:180000});

await p.waitForFunction(()=>window.__go,null,{timeout:300000});
console.log('LITE',await p.evaluate(()=>window.__LITE),'loader',await p.evaluate(()=>!!document.getElementById('wcload')));
await p.evaluate(()=>{window.__go(9);const W=__wc;W.game.hour=11});await p.waitForTimeout(6000);await p.screenshot({path:'shots/m_start.png',timeout:300000});
console.log('loader after start',await p.evaluate(()=>!!document.getElementById('wcload')));
for(const[n,x,z]of[['m_tlv',-60,40],['m_jlm',760,30],['m_haifa',600,-2575],['m_eilat',700,4340]]){await p.evaluate(([x,z])=>{const W=__wc;W.exitCar(true);const h=W.player.hum;h.x=x;h.z=z;h.y=W.groundY(x,z);W.syncFocus&&W.syncFocus()},[x,z]);await p.waitForTimeout(7000);await p.screenshot({path:'shots/'+n+'.png',timeout:300000});console.log('shot',n)}
console.log(await p.evaluate(()=>{gc();return 'heapMB '+Math.round(performance.memory.usedJSHeapSize/1e6)}));
await b.close()})();
