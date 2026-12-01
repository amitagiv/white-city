const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:900,height:520}});p.on('pageerror',e=>console.log('PAGEERR',e.message,(e.stack||'').split('\n')[1]));
await p.goto('http://localhost:8080/index.html#test',{waitUntil:'domcontentloaded',timeout:180000});await p.waitForFunction(()=>window.__go,null,{timeout:300000});
await p.evaluate(()=>{window.__go(9);__wc.game.hour=11});await p.waitForTimeout(4000);
for(const k of ['f16','liner','light']){
  await p.evaluate(k=>{const V=__veh.LIST.find(v=>v.type==='plane'&&!v.ai&&!v.ghost&&(k==='f16'?(v.cfg&&v.n&&/F-16/.test(v.n)):v.kind===k));if(__wc.player.veh)__veh.exit(true);__veh.enter(V);V.ctl.a=.8;V.ctl.e=-.6},k);
  await p.keyboard.press('KeyC');await p.waitForTimeout(3500);await p.evaluate(()=>{const V=__wc.player.veh;V.ctl.a=.8;V.ctl.e=-.6});await p.waitForTimeout(400);
  await p.screenshot({path:'shots/ck_'+k+'.png'});console.log('shot',k,await p.evaluate(()=>!!__wc.player.veh.m._ck));await p.keyboard.press('KeyC');await p.waitForTimeout(500)}
await b.close()})();
