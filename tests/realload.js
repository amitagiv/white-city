// are the real plane/car GLBs loading and swapped in? node tests/realload.js [phone]
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const dev=process.argv[2]==='phone'?devices['Pixel 7 landscape']:{viewport:{width:1100,height:650}};
const ctx=await b.newContext(dev);const p=await ctx.newPage();const fails=[];p.on('requestfailed',r=>{if(/glb/.test(r.url()))fails.push(r.url().split('/').pop()+' '+r.failure().errorText)});
p.on('console',m=>{const t=m.text();if(/glb|car |warn/i.test(t)&&!/tracker|WebSocket/.test(t))console.log('console',t.slice(0,200))});
let glb=0;p.on('response',r=>{if(/\.glb/.test(r.url()))glb++});
await p.goto('http://localhost:8080/index.html?show#test',{waitUntil:'domcontentloaded',timeout:180000});await p.waitForFunction(()=>window.__go,null,{timeout:400000});
await p.evaluate(()=>{window.__go(9);__wc.exitCar(true);__wc.game.hour=11;const h=__wc.player.hum;h.x=__SHOWP.midX;h.z=-60;h.y=3.2;});
await p.waitForTimeout(40000);
console.log(JSON.stringify(await p.evaluate(()=>{const R=__REAL;const tpl=Object.keys(R.TPL);const L=__veh.LIST;let real=0,proc=0;for(const V of L){const d=Math.hypot(V.p.x-__wc.player.hum.x,V.p.z-__wc.player.hum.z);if(d>400)continue;if(V.m&&(V.m._real||V.m.real||(V.m.G&&V.m.G.children.some(c=>c.userData&&c.userData.real))))real++;else proc++}
 const cars=__wc.cars.filter(c=>Math.hypot(c.x-__wc.player.hum.x,c.z-__wc.player.hum.z)<160);return{lite:window.__LITE,tier:window.__MTIER,tpl,nearV:{real,proc},cars:cars.length,carsReal:cars.filter(c=>c._real).length}})));
console.log('glb responses',glb,'fails',fails.slice(0,5));
await p.evaluate(()=>{window.__cam=T=>[[__SHOWP.midX-30,25,-130],[__SHOWP.midX,2,-28],55]});await p.waitForTimeout(6000);
await p.screenshot({path:'shots/real_'+(process.argv[2]||'pc')+'.png',timeout:400000});await b.close()})();
