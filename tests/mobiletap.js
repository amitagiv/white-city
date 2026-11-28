const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ctx=await b.newContext({...devices['Pixel 7'],deviceScaleFactor:1});const p=await ctx.newPage();p.on('pageerror',e=>console.log('PAGEERR',e.message,(e.stack||'').split('\n')[1]));
await p.goto('http://localhost:8080/index.html#test',{waitUntil:'domcontentloaded',timeout:180000});await p.waitForFunction(()=>window.__go,null,{timeout:300000});
await p.evaluate(()=>{window.__go(9);__wc.game.hour=11});await p.waitForTimeout(4000);
const bt=await p.$('.tb[data-k="friends"]');console.log('button',!!bt,bt&&await bt.isVisible());
await bt.tap({timeout:120000});await p.waitForTimeout(3000);
console.log(await p.evaluate(()=>{const pn=[...document.querySelectorAll('div')].find(d=>d.style.zIndex==='70');return 'mode '+__wc.game.mode+' panel '+(pn&&pn.style.display)}));
await p.screenshot({path:'shots/m_friends.png',timeout:300000});
await p.evaluate(()=>{const pn=[...document.querySelectorAll('div')].find(d=>d.style.zIndex==='70');pn.querySelector('[data-k="close"]').click()});
await p.waitForTimeout(1500);console.log('after close',await p.evaluate(()=>__wc.game.mode));
// drive a bit in LITE mode
console.log(await p.evaluate(()=>{const W=__wc;const c=W.nearestCar(30);if(c){W.enterCar(c);W.inp.k.KeyW=true;for(let i=0;i<300;i++)W.step(1/30);W.inp.k.KeyW=false;return 'drove '+c.id+' to '+c.x.toFixed(0)+','+c.z.toFixed(0)}return 'no car'}));
await b.close()})();
