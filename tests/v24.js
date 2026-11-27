const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:900,height:560}});p.on('pageerror',e=>console.log('PAGEERR',e.message,(e.stack||'').split('\n')[1]));p.on('console',m=>{if(m.type()==='error')console.log('ERR',m.text().slice(0,200))});
await p.goto('http://localhost:8080/index.html#test',{waitUntil:'domcontentloaded',timeout:180000});await p.waitForFunction(()=>window.__go,null,{timeout:200000});
await p.evaluate(()=>{window.__go(9);const W=__wc;W.exitCar(true);W.game.hour=10.5});await p.waitForTimeout(2000);
const shots=process.argv[2]?JSON.parse(process.argv[2]):[
 ['jet',`const V=__veh.LIST.find(v=>v.kind==='jet');const h=__wc.player.hum;h.x=V.p.x-14;h.z=V.p.z+10;window.__cam=T=>[new T.Vector3(V.p.x-12,3.5,V.p.z+11),new T.Vector3(V.p.x,1.8,V.p.z),45]`],
 ['apron',`const h=__wc.player.hum;h.x=325;h.z=240;window.__cam=T=>[new T.Vector3(322,9,215),new T.Vector3(342,1,265),50]`],
 ['island',`const h=__wc.player.hum;h.x=0;h.z=-300;window.__cam=T=>[new T.Vector3(-60,45,-330),new T.Vector3(0,0,-600),55]`],
 ['sky',`const h=__wc.player.hum;h.x=0;h.z=-100;window.__cam=T=>[new T.Vector3(0,3,-80),new T.Vector3(40,60,-400),60]`],
 ['city',`const h=__wc.player.hum;h.x=-60;h.z=14;window.__cam=null`]];
for(const [n,c] of shots){await p.evaluate(c);await p.waitForTimeout(6000);await p.screenshot({path:'shots/v24_'+n+'.png',timeout:300000});console.log('shot',n)}
await b.close()})();
