// iPad emulation: load, teleport to Karaso (Even Yehuda), screenshot, print boot breadcrumbs. Usage: node tests/ipadey.js shotname
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ctx=await b.newContext({...devices['iPad Pro 11 landscape'],deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
await p.goto('http://localhost:8080/index.html#test',{waitUntil:'domcontentloaded',timeout:400000});await p.waitForFunction(()=>window.__go,null,{timeout:400000});
await p.evaluate(()=>{__go(9);try{__wc.exitCar()}catch(e){}const h=__wc.player.hum||__wc.player;h.x=2605;h.z=-5772;h.y=__wc.groundY(h.x,h.z);const g=__wc.groundY;window.__cam=T=>[new T.Vector3(2575,g(2575,-5735)+16,-5735),new T.Vector3(2605,g(2605,-5788)+3,-5788),60]});await p.waitForTimeout(35000);
console.log(await p.evaluate(()=>JSON.stringify({ph:localStorage.getItem('wc-ph'),prev:localStorage.getItem('wc-phprev'),err:localStorage.getItem('wc-err'),tier:localStorage.getItem('wc-mtier5')})));
await p.screenshot({path:'shots/'+(process.argv[2]||'ipadey')+'.png'});if(errs.length)console.log(errs.join('\n'));await b.close()})();
