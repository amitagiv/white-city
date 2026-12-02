// v49: first-person view in every real cockpit.  node tests/cockpits.js [keys]
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:960,height:560}});let ne=0;p.on('pageerror',e=>{if(ne++<6)console.log('PAGEERR',e.message,(e.stack||'').split('\n').slice(1,3).join(' | '))});
await p.goto('http://localhost:8080/index.html#test',{waitUntil:'domcontentloaded',timeout:180000});await p.waitForFunction(()=>window.__go,null,{timeout:300000});
await p.evaluate(()=>{window.__go(9);__wc.exitCar(true);__wc.game.hour=11});await p.waitForTimeout(3000);
const ks=(process.argv[2]||'c172,biz,f16g,f16,f15,f22,f35,fa18,sr71').split(',');
for(const k of ks){const r=await p.evaluate(k=>{const L=__veh.LIST;const V=L.find(v=>!v.ai&&!v.ghost&&(__REAL.keyOf(v)===k));if(!V)return 'none';if(__wc.player.veh)__veh.exit(__wc.player.veh,true);
    window.__cam=null;__veh.enter(V);V.fpOn=false;if(!window.__fpk){__wc.act('KeyC');window.__fpk=1}return [V.p.x|0,V.p.z|0]},k);
  console.log(k,JSON.stringify(r));if(r==='none')continue;await p.waitForTimeout(+process.argv[3]||16000);
  const st=await p.evaluate(()=>{const V=__wc.player.veh;return V?[!!V.fpOn,!!(V.m.ck),V.m.ck&&V.m.ck.visible]:null});console.log(' state',JSON.stringify(st));
  await p.screenshot({path:'shots/ck_'+k+'.png',timeout:300000})}
await b.close()})();
