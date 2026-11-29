// two full game pages find each other through the local tracker (tests/tracker.js on :8765) and see each other's player
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const P=[];
for(let i=0;i<2;i++){const ctx=await b.newContext({viewport:{width:640,height:400}});await ctx.addInitScript(()=>{window.__WC_TRACKERS=['ws://localhost:8765'];window.__WC_ICE=[]});const p=await ctx.newPage();
  let ne=0;p.on('pageerror',e=>{if(ne++<2)console.log('PAGEERR',i,e.message)});p.on('console',m=>{if(m.text().startsWith('LOG'))console.log(i,m.text())});await p.goto('http://localhost:8080/index.html?lite#test',{waitUntil:'commit',timeout:180000});P.push(p)}
for(const p of P)await p.waitForFunction(()=>window.__go,null,{timeout:400000});
for(const [i,p] of P.entries())await p.evaluate(i=>{window.__go(9);const W=__wc;W.exitCar(true);const h=W.player.hum;h.x=-60+i*3;h.z=40;h.y=W.groundY(h.x,40)},i);
const code=await P[0].evaluate(()=>__MP.S.mine);console.log('host code',code);
await P[1].evaluate(c=>__MP.joinWorld(c),code);
for(let s=0;s<40;s++){await P[0].waitForTimeout(1500);const r=await Promise.all(P.map(p=>p.evaluate(()=>({code:__MP.S.code,remotes:__MP.S.R.size,hud:__MP.S.hud&&__MP.S.hud.textContent}))));if(r.every(x=>x.remotes===1)){console.log('connected',JSON.stringify(r));break}if(s%5==0)console.log(JSON.stringify(r))}
console.log(await P[1].evaluate(()=>{const r=[...__MP.S.R.values()][0];return r?'remote at '+r.h.x.toFixed(1)+','+r.h.z.toFixed(1):'none'}));
await P[1].screenshot({path:'shots/mp2.png',timeout:300000});await b.close();process.exit(0)})();
