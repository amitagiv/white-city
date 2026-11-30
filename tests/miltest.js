// v40: military jets top speed, catapult launch, arrested landing, wrap-around; screenshots of carrier, airbase and the curved world
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:900,height:520}});let ne=0;p.on('pageerror',e=>{if(ne++<4)console.log('PAGEERR',e.message,(e.stack||'').split('\n')[1])});
await p.goto('http://localhost:8080/index.html#test',{waitUntil:'domcontentloaded',timeout:180000});await p.waitForFunction(()=>window.__go,null,{timeout:300000});
await p.evaluate(()=>{window.__go(9);__wc.exitCar(true);__wc.game.hour=11});await p.waitForTimeout(2000);
console.log(await p.evaluate(()=>{const L=__veh.LIST.filter(v=>v.mil);return 'mil jets '+L.length+' : '+L.map(v=>v.mil+'@'+v.p.x.toFixed(0)+','+v.p.z.toFixed(0)+' y'+v.p.y.toFixed(1)).join(' ')}));
// screenshots: carrier deck and airbase
await p.evaluate(()=>{const h=__wc.player.hum;h.x=-1120;h.z=912;h.y=__wc.groundY(-1120,912);window.__cam=T=>[new T.Vector3(-1000,60,980),new T.Vector3(-1220,15,900),55]});await p.waitForTimeout(9000);await p.screenshot({path:'shots/m_carrier.png',timeout:300000});
await p.evaluate(()=>{window.__cam=T=>[new T.Vector3(-1300,26,925),new T.Vector3(-1330,18,912),60]});await p.waitForTimeout(6000);await p.screenshot({path:'shots/m_deck.png',timeout:300000});
await p.evaluate(()=>{const h=__wc.player.hum;h.x=-1900;h.z=-1300;h.y=__wc.groundY(-1900,-1300);window.__cam=T=>[new T.Vector3(-2000,40,-1220),new T.Vector3(-2150,1,-1330),55]});await p.waitForTimeout(8000);await p.screenshot({path:'shots/m_base.png',timeout:300000});
await p.evaluate(()=>{window.__cam=null;window.requestAnimationFrame=()=>0});
console.log(await p.evaluate(()=>{const W=__wc,out=[],S=n=>{for(let i=0;i<n;i++)W.step(1/60)};const L=__veh.LIST;
  // catapult: F/A-18 on cat 1
  const c=L.find(v=>v.mil==='fa18'&&Math.abs(v.p.z-889)<2);const h=W.player.hum;h.x=c.p.x+3;h.z=c.p.z;h.y=c.p.y;__veh.enter(c);S(30);W.inp.k.ShiftLeft=true;let t=0;for(;t<600&&c.onG;t++)S(1);
  out.push('cat: airborne after '+(t/60).toFixed(1)+'s at x '+c.p.x.toFixed(0)+' y '+c.p.y.toFixed(1)+' kmh '+(c.spd*3.6).toFixed(0)+(c.dead?' DEAD':''));W.inp.k.KeyS=true;S(90);W.inp.k.KeyS=false;S(120);out.push(' climbing y '+c.p.y.toFixed(0)+' kmh '+(c.spd*3.6).toFixed(0)+(c.dead?' DEAD':''));
  for(let k=0;k<6;k++){S(60);out.push('  t+'+(k+1)+'s y '+c.p.y.toFixed(1)+' kmh '+(c.spd*3.6).toFixed(0)+' pitch '+(new W.THREE.Euler().setFromQuaternion(c.q,'YXZ').x*-57.3).toFixed(1)+' onG '+c.onG+(c.dead?' DEAD':''))}
  W.inp.k.ShiftLeft=false;
  for(const k of['f22','sr71','f117','f16']){const V=L.find(v=>v.mil===k&&!v.dead);if(W.player.veh)__veh.exit(W.player.veh,true);h.x=V.p.x+3;h.z=V.p.z;h.y=V.p.y;__veh.enter(V);
    V.p.set(5000,3000,5000);V.v.set(0,0,200);V.q.set(0,0,0,1);V.w.set(0,0,0);V.onG=false;V.gearUp=true;V.eng=true;V.dead=false;W.inp.k.ShiftLeft=true;let vmax=0;
    for(let i=0;i<20*200;i++){W.step(1/20);V.q.set(0,0,0,1);V.w.set(0,0,0);V.p.y=3000;V.v.y=0;V.v.x=0;if(V.p.z>15000)V.p.z=-15000;vmax=Math.max(vmax,V.spd||0)}
    out.push(k+': after 200 s full AB '+Math.round(V.spd*3.6)+' km/h (max '+Math.round(vmax*3.6)+', thr '+V.thr.toFixed(2)+')'+(V.dead?' DEAD':''))}
  return out.join('\n')}));
await b.close()})();
