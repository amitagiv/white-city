const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:900,height:560}});p.on('pageerror',e=>console.log('PAGEERR',e.message,(e.stack||'').split('\n')[1]));
await p.goto('http://localhost:8080/index.html'+(process.argv[2]||'')+'#test',{waitUntil:'domcontentloaded',timeout:180000});await p.waitForFunction(()=>window.__go,null,{timeout:300000});
await p.evaluate(()=>{window.__go(9);const W=__wc;W.exitCar(true);W.game.hour=11;const h=W.player.hum;h.x=-60;h.z=40;h.y=W.groundY(-60,40)});await p.waitForTimeout(8000);
await p.evaluate(()=>{const R=__wc.renderer;R.info.autoReset=false});console.log(process.argv[2]||'desktop',await p.evaluate(()=>new Promise(res=>{const R=__wc.renderer,S=__wc.scene,o=R.render.bind(R);R.info.autoReset=true;const out=[];R.render=function(sc,cam){o(sc,cam);if(sc===S)out.push(R.info.render.calls+'/'+(R.info.render.triangles/1e6).toFixed(2)+'M')};setTimeout(()=>{R.render=o;res(out.slice(0,4).join(' ')+' chunks '+__CHUNKS.length+' ich '+(window.__ICH||[]).length)},2500)})));
await p.screenshot({path:'shots/tris'+(process.argv[2]?'_lite':'')+'.png',timeout:300000});await b.close()})();
