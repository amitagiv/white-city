// first-person check in every vehicle type
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:800,height:450}});let ne=0;p.on('pageerror',e=>{if(ne++<6)console.log('PAGEERR',e.message,(e.stack||'').split('\n')[1])});
await p.goto('http://localhost:8080/index.html#test',{waitUntil:'domcontentloaded',timeout:180000});await p.waitForFunction(()=>window.__go,null,{timeout:300000});
await p.evaluate(()=>{window.__go(9);__wc.exitCar(true);__wc.game.hour=11;window.__cam=null});await p.waitForTimeout(2000);
const list=(process.argv[2]||'car,light,jet,liner,biz,heli,f22,sr71,f117').split(',');
for(const k of list){const r=await p.evaluate(k=>{const W=__wc,h=W.player.hum,L=__veh.LIST;if(W.player.veh)__veh.exit(W.player.veh,true);if(W.player.car)W.exitCar(true);
  if(k==='car'){const c=W.nearestCar(80);if(!c)return 'no car';W.enterCar(c);W.act('KeyN');return 'car '+c.id}
  const V=k==='heli'?L.find(v=>v.type==='heli'):['f22','sr71','f117'].includes(k)?L.find(v=>v.mil===k):L.find(v=>v.type==='plane'&&!v.mil&&!v.ai&&(v.kind||'light')===k);if(!V)return 'none '+k;
  h.x=V.p.x+3;h.z=V.p.z;h.y=V.p.y;__veh.enter(V);return k+' '+(V.n||'')},k);
  await p.waitForTimeout(1500);await p.evaluate(()=>{if(!window.FPON_SET){}});await p.evaluate(()=>{const W=__wc;if(!W.player.car){W.act('KeyN')}});await p.waitForTimeout(6000);
  await p.screenshot({path:'shots/fp_'+k+'.png',timeout:300000});console.log(r);
  await p.evaluate(()=>__wc.act('KeyN'))}
await b.close()})();
