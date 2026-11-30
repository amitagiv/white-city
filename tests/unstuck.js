const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:640,height:400}});p.on('pageerror',e=>console.log('PAGEERR',e.message,(e.stack||'').split('\n')[1]));
await p.goto('http://localhost:8080/index.html#test',{waitUntil:'domcontentloaded',timeout:180000});await p.waitForFunction(()=>window.__go,null,{timeout:300000});
await p.evaluate(()=>{window.__go(9);__wc.exitCar(true);window.requestAnimationFrame=()=>0});await p.waitForTimeout(1500);
console.log(await p.evaluate(()=>{const W=__wc,h=W.player.hum,X=__EXTRA,out=[],S=n=>{for(let i=0;i<n;i++)W.step(1/30)};const tp=(x,z,y)=>{h.x=x;h.z=z;h.y=y===undefined?W.groundY(x,z):y;h.vx=h.vz=h.vy=0};
  const t=(name,x,z,y)=>{tp(x,z,y);S(10);const k0=performance.now;X.unstuck();S(20);out.push(name+' -> '+h.x.toFixed(1)+','+h.z.toFixed(1)+' y '+h.y.toFixed(2)+' g '+W.groundY(h.x,h.z).toFixed(2)+' '+__zoneName(h.x,h.z))};
  t('sea west',-400,0);const w=Date.now();while(Date.now()-w<3100){}t('inside building',-200,-150,.15);while(Date.now()-w<6300){}t('far sea',2000,2000);while(Date.now()-w<9500){}
  const c=W.nearestCar(200);if(c){W.enterCar(c);S(40);c.x=-380;c.z=40;S(10);X.unstuck();S(10);out.push('from car: in car '+!!W.player.car+' at '+h.x.toFixed(1)+','+h.z.toFixed(1))}
  while(Date.now()-w<12700){}tp(600,4100);S(5);X.unstuck();S(5);out.push('eilat -> '+h.x.toFixed(1)+','+h.z.toFixed(1));return out.join('\n')}));
await b.close()})();
