const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:300,height:200}});p.on('pageerror',e=>console.log('PAGEERR',e.message,(e.stack||'').split('\n')[1]));
await p.goto('http://localhost:8080/index.html#test',{waitUntil:'domcontentloaded',timeout:180000});await p.waitForFunction(()=>window.__go,null,{timeout:200000});
console.log(await p.evaluate(()=>{window.__go(9);const W=__wc;W.exitCar(true);window.requestAnimationFrame=()=>0;for(let i=0;i<1200;i++)W.step(1/30);
  const n={};for(const c of W.cars)n[c.id]=(n[c.id]||0)+1;const bus=W.cars.find(c=>c.id==='bus')||__spawnBus('bus',W.player.hum.x+6,W.player.hum.z,0,1);bus.ai=null;let drive='';if(bus){W.enterCar(bus);const k=W.inp.k;k.KeyW=true;for(let i=0;i<150;i++)W.step(1/30);k.KeyW=false;drive=' drove bus at '+Math.round(Math.abs(bus.vf)*3.6)+' km/h hp '+bus.hp}return JSON.stringify(n)+drive}));
await b.close()})();
