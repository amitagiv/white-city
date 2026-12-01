// phone look: same view with and without the in-shader tone mapping / grade
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ctx=await b.newContext({...devices['Pixel 7 landscape'],deviceScaleFactor:1});const p=await ctx.newPage();p.on('pageerror',e=>console.log('PAGEERR',e.message));
await p.goto('http://localhost:8080/index.html#test',{waitUntil:'domcontentloaded',timeout:180000});await p.waitForFunction(()=>window.__go,null,{timeout:300000});
await p.evaluate(()=>{window.__go(9);__wc.game.hour=11});await p.waitForTimeout(6000);
for(const [n,tm] of [['look_on',5],['look_off',0]]){await p.evaluate(t=>{__wc.renderer.toneMapping=t;document.querySelectorAll('#view+div').forEach(d=>d.style.display=t?'':'none')},tm);await p.waitForTimeout(5000);await p.screenshot({path:'shots/'+n+'.png'});console.log('shot',n)}
await b.close()})();
