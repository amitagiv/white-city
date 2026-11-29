const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const d=devices[process.argv[2]||'Pixel 7 landscape'];const ctx=await b.newContext({...d,deviceScaleFactor:1});const p=await ctx.newPage();p.on('pageerror',e=>console.log('PAGEERR',e.message));
await p.goto('http://localhost:8080/index.html#test',{waitUntil:'domcontentloaded',timeout:180000});
await p.screenshot({path:'shots/ls_menu0.png',timeout:300000}).catch(()=>{});
await p.waitForFunction(()=>window.__go,null,{timeout:300000});await p.waitForTimeout(3000);await p.screenshot({path:'shots/ls_menu.png',timeout:300000});
await p.evaluate(()=>{window.__go(9);__wc.game.hour=11});await p.waitForTimeout(5000);await p.screenshot({path:'shots/ls_play.png',timeout:300000});
await p.evaluate(()=>{const W=__wc;const c=W.nearestCar(40);if(c)W.enterCar(c)});await p.waitForTimeout(5000);await p.screenshot({path:'shots/ls_car.png',timeout:300000});
console.log('viewport',JSON.stringify(d.viewport));await b.close()})();
