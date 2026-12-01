// phone flight controls: landscape phone, enter an F-16 and a helicopter, drag the throttle lever, hold buttons
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const d=devices['Pixel 7 landscape'];const ctx=await b.newContext({...d,deviceScaleFactor:1});const p=await ctx.newPage();p.on('pageerror',e=>console.log('PAGEERR',e.message,(e.stack||'').split('\n')[1]));
await p.goto('http://localhost:8080/index.html#test',{waitUntil:'domcontentloaded',timeout:180000});await p.waitForFunction(()=>window.__go,null,{timeout:300000});
await p.evaluate(()=>{window.__go(9);__wc.game.hour=11});await p.waitForTimeout(5000);
console.log('LITE',await p.evaluate(()=>window.__LITE),'touch',await p.evaluate(()=>document.getElementById('game').classList.contains('touch')),'tm',await p.evaluate(()=>__wc.renderer?__wc.renderer.toneMapping:'?'));
await p.screenshot({path:'shots/ft_foot.png'});
const r=await p.evaluate(()=>{const V=__veh.LIST.find(v=>v.type==='plane'&&v.m&&v.m.jet&&!v.ai&&!v.ghost);if(!V)return 'no jet';__wc.exitCar&&__wc.exitCar(true);__veh.enter(V);return V.kind+' '+(V.n||'')});console.log('enter',r);
await p.waitForTimeout(3000);
console.log('fly cls',await p.evaluate(()=>document.getElementById('game').className));
const box=await p.evaluate(()=>{const r=document.getElementById('wcthr').getBoundingClientRect();return[r.x,r.y,r.width,r.height]});console.log('thr box',box);
await p.touchscreen.tap(box[0]+box[2]/2,box[1]+box[3]*.3);await p.waitForTimeout(500);
console.log('thr after tap 70%',await p.evaluate(()=>__veh.LIST.find(v=>v===__wc.player.veh).thr.toFixed(2)));
await p.screenshot({path:'shots/ft_jet.png'});await p.evaluate(()=>document.body.classList.add('wcnavon'));await p.waitForTimeout(800);await p.screenshot({path:'shots/ft_nav.png'});await p.evaluate(()=>document.body.classList.remove('wcnavon'));
// hold brake button via pointer events
const bb=await p.evaluate(()=>{const e=[...document.querySelectorAll('.wcft')].find(x=>x.textContent==='בלמים');const r=e.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]});
await p.mouse.move(bb[0],bb[1]);await p.mouse.down();await p.waitForTimeout(300);console.log('brake held',await p.evaluate(()=>__wc.player.veh.brake));await p.mouse.up();await p.waitForTimeout(300);console.log('brake released',await p.evaluate(()=>__wc.player.veh.brake));
// helicopter
const h=await p.evaluate(()=>{const H=__veh.LIST.find(v=>v.type==='heli'&&!v.ai&&!v.ghost);__veh.exit&&__veh.exit(true);__veh.enter(H);return !!H});await p.waitForTimeout(3000);
console.log('heli',h,await p.evaluate(()=>document.getElementById('game').className));await p.screenshot({path:'shots/ft_heli.png'});
// back on foot
await p.evaluate(()=>{__veh.exit&&__veh.exit(true)});await p.waitForTimeout(1500);console.log('foot cls',await p.evaluate(()=>document.getElementById('game').className));
await b.close()})();
