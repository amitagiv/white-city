const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:900,height:560}});p.on('pageerror',e=>console.log('PAGEERR',e.message,(e.stack||'').split('\n')[1]));p.on('console',m=>{if(m.type()==='error')console.log('ERR',m.text().slice(0,200))});
await p.goto('http://localhost:8080/index.html#test',{waitUntil:'domcontentloaded',timeout:180000});await p.waitForFunction(()=>window.__go,null,{timeout:200000});
await p.evaluate(()=>{window.__go(9);const W=__wc;W.exitCar(true);W.game.hour=10.5;window.requestAnimationFrame=()=>0});await p.waitForTimeout(1200);
const shot=async(nm,cam)=>{await p.evaluate(cam);await p.evaluate(()=>{for(let i=0;i<3;i++)__wc.frame(1/30)});await p.screenshot({path:'shots/'+nm+'.png',timeout:300000});console.log('shot',nm)};
// parked heli close-up
await shot('h_park',()=>{const V=__veh.H0,h=__wc.player.hum;h.x=V.p.x-14;h.z=V.p.z+12;window.__cam=T=>[new T.Vector3(V.p.x-7,2.6,V.p.z+7),new T.Vector3(V.p.x,1.4,V.p.z),45]});
// car crash: nearest parked car, push it into a wall
console.log(await p.evaluate(()=>{const W=__wc;let c=W.cars.find(c=>!c.driver&&!c.dead&&!c.cop);c.ai=null;W.enterCar&&0;
  // find a wall 10m ahead
  let best=null;for(const q of W.boxes){if(q.h<3||(q.y0||0)>.3)continue;const cx=(q.x0+q.x1)/2,cz=(q.z0+q.z1)/2;if(Math.abs(cx-c.x)+Math.abs(cz-c.z)<60){best=q;break}}
  const q=best;c.x=q.x0-6;c.z=(q.z0+q.z1)/2;c.h=Math.PI/2;c.vx=22;c.vz=0;c.vf=22;c.sleep=false;c.y=W.groundY(c.x,c.z);for(let i=0;i<40;i++)W.step(1/30);window.__dc=c;return 'hp '+c.hp.toFixed(0)+' dmg '+(c.dmg?c.dmg.total.toFixed(2):'none')+' glass '+c.glassBroken+' head '+c.headBroken}));
await p.evaluate(()=>{const c=window.__dc;c.vx=0;c.vz=-18;c.vf=18;c.h=Math.PI;const o=__wc.cars.find(o=>o!==c&&!o.dead&&Math.hypot(o.x-c.x,o.z-c.z)<80);if(o){o.ai=null;o.x=c.x;o.z=c.z-8;o.h=Math.PI/2;o.vx=o.vz=0;o.sleep=false}for(let i=0;i<30;i++)__wc.step(1/30)});
await shot('c_dmg',()=>{const c=window.__dc,h=__wc.player.hum;h.x=c.x+6;h.z=c.z+6;window.__cam=T=>[new T.Vector3(c.x+Math.sin(c.h)*5+2.5,2.2,c.z+Math.cos(c.h)*5+1.5),new T.Vector3(c.x,.8,c.z),45]});
console.log(await p.evaluate(()=>{const c=window.__dc;return 'after2 dmg '+(c.dmg?c.dmg.total.toFixed(2):'none')+' glass '+c.glassBroken}));
// wanted: police heli + roadblock
console.log(await p.evaluate(()=>{const W=__wc,h=W.player.hum;window.__cam=null;let c=W.cars.find(c=>!c.driver&&!c.dead&&!c.cop&&c!==window.__dc);W.enterCar(c);for(let i=0;i<20;i++)W.step(1/30);W.setStars(3);const k=W.inp.k;k.KeyW=true;let log='';
  for(let i=0;i<600;i++){W.step(1/30);if(!W.player.car)break;if(i%100==0)log+=' t'+i+' blocks '+window.__BLOCKS.length+' heli '+W.heli.on+' v '+W.player.car.vf.toFixed(0)}k.KeyW=false;return 'WANTED'+log}));
await shot('pol',()=>{const W=__wc,hl=W.heli;hl.x=W.focus.x+12;hl.z=W.focus.z+12;hl.y=W.focus.y+16;hl.on=true;for(let i=0;i<5;i++)W.step(1/30);window.__cam=T=>[new T.Vector3(hl.x-12,hl.y-4,hl.z+10),new T.Vector3(hl.x,hl.y-1,hl.z),50]});
await b.close()})();
