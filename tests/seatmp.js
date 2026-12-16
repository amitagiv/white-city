// v84 shared vehicles: two full games (local tracker, tests/tracker.js on :8765). Player 0 drives a car, player 1 boards it with F,
// player 0 moves to a passenger seat with Ctrl, player 1 takes the wheel with Ctrl and drives (W): player 0's car must move.
// Then both board a bus. Screenshots: shots/seat_*.png
const {chromium}=require('playwright');
const Q=process.env.Q||'?ey';
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-features=WebRtcHideLocalIpsWithMdns']});const P=[];
for(let i=0;i<2;i++){const ctx=await b.newContext({viewport:{width:800,height:450}});await ctx.addInitScript(()=>{window.__WC_TRACKERS=['ws://localhost:8765'];window.__WC_ICE=[]});const p=await ctx.newPage();
  let ne=0;p.on('pageerror',e=>{if(ne++<4)console.log('PAGEERR',i,e.message)});await p.goto('http://localhost:8080/index.html'+Q+'#test',{timeout:400000});P.push(p)}
for(const p of P)await p.waitForFunction(()=>window.__go,null,{timeout:400000});
for(const [i,p] of P.entries())await p.evaluate(i=>{window.__go(9);const W=__wc;W.exitCar(true);const h=W.player.hum,s=__EYSPAWN();h.x=s.x+i*3;h.z=s.z;h.y=W.groundY(h.x,h.z)},i);
const code=await P[0].evaluate(()=>__MP.S.mine);console.log('host code',code);
await P[1].evaluate(c=>__MP.joinWorld(c),code);
for(let s=0;s<120;s++){await P[0].waitForTimeout(2000);const r=await Promise.all(P.map(p=>p.evaluate(()=>[__MP.S.R.size,__MP.S.code,__MP.on])));if(s%10==0)console.log('wait',JSON.stringify(r));if(r.every(n=>n[0]>=1)){console.log('connected');break}}
const st=async(t)=>{const r=await Promise.all(P.map(p=>p.evaluate(()=>{const m=SEAT.me(),c=__wc.player.car;const R=[...__MP.S.R.values()][0];return{car:c?c.id:null,me:m?{s:m.s,rem:m.rem,v:m.v.id||m.v.type}:null,
  remote:R?{rd:R.P.rd||null,c:R.P.c?{t:R.P.c.t,ds:R.P.c.ds}:null,rs:R.h._rs?R.h._rs.s:null}:null}})));console.log(t,JSON.stringify(r))};
// player 0 gets into a car
await P[0].evaluate(()=>{const W=__wc,h=W.player.hum;window.C0=W.newCar('sedan',h.x+3,h.z,0);W.enterCar(C0)});await P[0].waitForTimeout(3000);
// player 1 walks up to it and presses F
for(let k=0;k<20;k++){const ok=await P[1].evaluate(()=>{const R=[...__MP.S.R.values()][0];if(!R||!R.car)return false;const h=__wc.player.hum;h.x=R.car.x-Math.cos(R.car.h)*2.2;h.z=R.car.z+Math.sin(R.car.h)*2.2;return true});if(ok)break;await P[1].waitForTimeout(1500)}
await P[1].waitForTimeout(1500);await P[1].evaluate(()=>__wc.act('KeyF'));await P[1].waitForTimeout(4000);await st('boarded');
await P[0].evaluate(()=>__wc.act('ControlLeft'));await P[0].waitForTimeout(4000);await st('owner moved');
await P[1].evaluate(()=>__wc.act('ControlLeft'));await P[1].waitForTimeout(1000);await P[1].evaluate(()=>__wc.act('ControlLeft'));await P[1].waitForTimeout(4000);await st('friend seat');
// make sure player 1 is on seat 0 then drive
await P[1].evaluate(()=>{for(let k=0;k<6&&SEAT.me()&&SEAT.me().s!==0;k++)__wc.act('ControlLeft')});await P[1].waitForTimeout(3000);await st('friend at wheel');
const p0=await P[0].evaluate(()=>[C0.x,C0.z]);await P[1].evaluate(()=>{__wc.inp.k.KeyW=true});await P[1].waitForTimeout(9000);await P[1].evaluate(()=>{__wc.inp.k.KeyW=false});
const p1=await P[0].evaluate(()=>[C0.x,C0.z,C0.driver&&C0.driver.remote?'remote driver':String(C0.driver)]);console.log('car moved',Math.hypot(p1[0]-p0[0],p1[1]-p0[1]).toFixed(1),'m',p1[2]);
await P[0].screenshot({path:'shots/seat_owner.png',timeout:300000});await P[1].screenshot({path:'shots/seat_friend.png',timeout:300000});
// a bus: player 0 drives a bus, player 1 boards at the door and sits
await P[0].evaluate(()=>{SEAT.leave(true);const W=__wc,h=W.player.hum;window.B0=__spawnBus('bus',h.x+6,h.z,0,1);W.enterCar(B0)});await P[1].evaluate(()=>SEAT.leave(true));await P[0].waitForTimeout(4000);
for(let k=0;k<20;k++){const ok=await P[1].evaluate(()=>{const R=[...__MP.S.R.values()][0];if(!R||!R.car||!R.car.bus2)return false;const c=R.car,s=Math.sin(c.h),k=Math.cos(c.h),lx=-c.t.W/2-.6,lz=-.2,h=__wc.player.hum;h.x=c.x+k*lx+s*lz;h.z=c.z-s*lx+k*lz;return true});if(ok)break;await P[1].waitForTimeout(1500)}
await P[1].waitForTimeout(1500);await P[1].evaluate(()=>__wc.act('KeyE'));await P[1].waitForTimeout(2500);await P[1].evaluate(()=>__wc.act('KeyE'));await P[1].waitForTimeout(4000);await st('bus');
await P[0].evaluate(()=>{window.__cam=T=>{const c=B0,s=Math.sin(c.h),k=Math.cos(c.h);return[new T.Vector3(c.x+s*5.3-k*.2,c.y+2.0,c.z+k*5.3+s*.2),new T.Vector3(c.x-s*3,c.y+1.0,c.z-k*3),70]}});await P[0].waitForTimeout(6000);
await P[0].screenshot({path:'shots/seat_bus_owner.png',timeout:300000});await P[1].screenshot({path:'shots/seat_bus_friend.png',timeout:300000});
await b.close();process.exit(0)})();
