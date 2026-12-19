// usage: node tests/shots.js '[["name","js code run in page (may set window.__cam)",waitMs]]' [w h]
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const W=+process.argv[3]||900,H=+process.argv[4]||560;
const p=await b.newPage({viewport:{width:W,height:H}});p.on('pageerror',e=>console.log('PAGEERR',e.message,(e.stack||'').split('\n')[1]));p.on('console',m=>{if(m.type()==='error'||m.text().startsWith('EY walk')||m.text().startsWith('LOG'))console.log(m.type(),m.text().slice(0,300))});
await p.goto('http://localhost:8080/'+(process.env.PAGE||'index.html')+(process.env.Q||'')+'#test',{waitUntil:'domcontentloaded',timeout:180000});await p.waitForFunction(()=>window.__go,null,{timeout:300000});
await p.evaluate(()=>{window.__go(9);const W=__wc;W.exitCar(true);W.game.hour=11});await p.waitForTimeout(2000);
for(const [n,c,w] of JSON.parse(process.argv[2])){const r=await p.evaluate("(()=>{"+c+"})()");if(r!==undefined)console.log(n,'=>',JSON.stringify(r));await p.waitForTimeout(w||6000);await p.screenshot({path:'shots/'+n+'.png',timeout:300000});console.log('shot',n)}
await b.close()})();
