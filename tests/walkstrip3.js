const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:360,height:420}});p.on('pageerror',e=>console.log('PAGEERR',e.message));
await p.goto('http://localhost:8080/index.html#test',{waitUntil:'domcontentloaded',timeout:180000});await p.waitForFunction(()=>window.__go,null,{timeout:200000});
await p.evaluate(()=>{window.__go(9);const W=__wc;W.exitCar(true);window.requestAnimationFrame=()=>0;document.querySelectorAll('#hud,.hud,#minimap').forEach(e=>e.style.display='none')});await p.waitForTimeout(1500);
const mode=process.argv[2]||'jog',clip=process.argv[3]||'run',spd=+(process.argv[4]||3.9);
await p.evaluate(([mode,clip,spd])=>{if(clip!=='run'){MC.run=MC[clip];MC.run2=MC[clip]}const W=__wc,h=W.player.hum,k=W.inp.k;h.x=300;h.z=-80;h.y=W.groundY(300,-80);W.setCam(0,-.1);W.inp.walk=mode==='walk';window.__spd=spd;k.ShiftLeft=mode==='sprint';k.KeyW=mode!=='idle'&&mode!=='startstop';for(let i=0;i<60;i++){W.step(1/60);W.frame(1/60)}
  window.__cam=T=>[new T.Vector3(h.x-4.2,h.y+1.0,h.z),new T.Vector3(h.x,h.y+.95,h.z),40]},[mode,clip,spd]);
for(let i=0;i<10;i++){await p.evaluate(([i,mode])=>{const W=__wc;if(mode==='startstop'){W.inp.k.KeyW=i>=2&&i<6}for(let j=0;j<6;j++){W.step(1/60);W.frame(1/60)}},[i,mode]);await p.screenshot({path:`/tmp/ws_${i}.png`,clip:{x:110,y:60,width:140,height:330}})}
await b.close()})();
