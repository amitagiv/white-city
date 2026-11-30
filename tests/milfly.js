const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:640,height:400}});let ne=0;p.on('pageerror',e=>{if(ne++<4)console.log('PAGEERR',e.message,(e.stack||'').split('\n')[1])});
await p.goto('http://localhost:8080/index.html#test',{waitUntil:'domcontentloaded',timeout:180000});await p.waitForFunction(()=>window.__go,null,{timeout:300000});
await p.evaluate(()=>{window.__go(9);__wc.exitCar(true);window.requestAnimationFrame=()=>0});await p.waitForTimeout(1500);
console.log(await p.evaluate(()=>{const W=__wc,out=[],S=n=>{for(let i=0;i<n;i++)W.step(1/60)};const L=__veh.LIST,h=W.player.hum,k=W.inp.k;
  const fly=(V,tag,secs,pull)=>{if(W.player.veh)__veh.exit(W.player.veh,true);h.x=V.p.x+3;h.z=V.p.z;h.y=V.p.y;__veh.enter(V);S(30);k.ShiftLeft=true;let t=0;for(;t<secs*60&&V.onG&&!V.dead;t++){if(V.spd*1.944>(V.cfg?V.cfg.vr:120))k.KeyS=true;S(1)}k.KeyS=false;
    out.push(tag+': liftoff '+(t/60).toFixed(1)+'s at '+V.p.x.toFixed(0)+','+V.p.z.toFixed(0)+' kmh '+(V.spd*3.6).toFixed(0)+(V.dead?' DEAD':''));if(pull){k.KeyS=true;S(40);k.KeyS=false}S(240);
    out.push('   +4s y '+V.p.y.toFixed(0)+' kmh '+(V.spd*3.6).toFixed(0)+(V.dead?' DEAD':''));k.ShiftLeft=false};
  fly(L.find(v=>v.mil==='fa18'&&Math.abs(v.p.z-889)<2),'catapult F/A-18',20,true);
  fly(L.find(v=>v.mil==='f16'&&v.p.x<-1500),'runway F-16',40,true);
  for(const m of['f22','f35','f117','sr71','f15']){const V=L.find(v=>v.mil===m&&v.p.x<-1500);out.push(m+' sits y '+V.p.y.toFixed(2)+' onG '+V.onG+(V.dead?' DEAD':''))}
  return out.join('\n')}));await b.close()})();
