const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:640,height:400}});let n=0;p.on('pageerror',e=>{if(n++<2)console.log('PAGEERR',e.stack)});p.on('console',m=>{if(m.type()==='error'&&n<3)console.log('CE',m.text().slice(0,300))});
await p.goto('http://localhost:8080/index.html'+(process.argv[2]===undefined?'?lite':process.argv[2])+'#test',{waitUntil:'domcontentloaded',timeout:180000});await p.waitForFunction(()=>window.__go,null,{timeout:300000});
await p.evaluate(()=>{window.__go(9);const W=__wc;W.exitCar(true);const h=W.player.hum;h.x=-60;h.z=40;h.y=W.groundY(h.x,40);W.game.hour=19.5});await p.waitForTimeout(8000);console.log('errors',n);await b.close()})();
