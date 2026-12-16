// v84 shared seats without a network: one page plus a fake friend injected into MP.S.R (same objects mp.js makes).
// A: the friend rides in my car, then takes the wheel and drives it (rd.i). B: I ride in the friend's car and take the wheel.
// C: the friend's bus (operator 4) — I board at the door and sit. Screenshots shots/sf_*.png
const {chromium}=require('playwright');
const Q=process.env.Q||'?ey';
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1100,height:620}});let ne=0;p.on('pageerror',e=>{if(ne++<6)console.log('PAGEERR',e.message)});
await p.goto('http://localhost:8080/index.html'+Q+'#test',{timeout:400000});await p.waitForFunction(()=>window.__go,null,{timeout:400000});
const E=(f,a)=>p.evaluate(f,a),W=ms=>p.waitForTimeout(ms),shot=n=>p.screenshot({path:'shots/sf_'+n+'.png',timeout:300000});
await E(()=>{window.__go(9);const W=__wc,h=W.player.hum,s=__EYSPAWN();W.exitCar&&W.exitCar(true);h.x=s.x;h.z=s.z;h.y=W.groundY(h.x,h.z);
  const M=__MP.S;try{M.room&&M.room.leave&&M.room.leave()}catch(e){}M.room={presence:o=>{window.LASTP=o;return Promise.resolve()},emit(){},on(){},onPeers(){},leave(){}};M.on=true;M.me='ME';
  const H=W.newHuman(s.x+2,s.z,{kind:'remote',keep:true,state:'stand',look:{g:W.LK.player[1],k:1.02},hp:1e6});H.remote=true;H.ai=null;
  window.FR={h:H,P:{v:1,x:s.x+2,y:h.y,z:s.z,h:0,sp:0,o:1},car:null,tag:document.createElement('div'),seen:performance.now(),key:'FAKE'};FR.tag.textContent='שחקן 123';M.R.set('FAKE',FR);
  setInterval(()=>{FR.seen=performance.now();if(!M.R.has('FAKE'))M.R.set('FAKE',FR);if(!W.humansList.includes(H))W.humansList.push(H)},50)});
const st=async t=>console.log(t,await E(()=>{const m=SEAT.me(),c=__wc.player.car;return JSON.stringify({car:c?c.id:null,me:m?{s:m.s,rem:m.rem,v:m.v.id}:null,friend:FR.h._rs?{s:FR.h._rs.s,v:FR.h._rs.v.id}:null,hide:FR.h.hide,c0:window.C0?[C0.x.toFixed(1),C0.z.toFixed(1),C0.driver===SEAT.RD?'RD':C0.driver?'me':null]:null})}));
// A: my car, friend in seat 1
await E(()=>{const W=__wc,h=W.player.hum;window.C0=W.newCar('sedan',h.x+4,h.z+3,0);W.enterCar(C0);FR.P={v:1,x:C0.x,y:C0.y,z:C0.z,h:0,sp:0,o:1,rd:{p:__MP.S.me,s:1,lx:0,lz:0,lh:0}}});await W(6000);await st('A friend seat1');
await E(()=>{const c=C0,s=Math.sin(c.h),k=Math.cos(c.h);window.__cam=T=>[new T.Vector3(c.x-k*3.2+s*1.5,c.y+1.6,c.z+s*3.2+k*1.5),new T.Vector3(c.x,c.y+.9,c.z),55]});await W(8000);await shot('A_two');
await E(()=>__wc.act('ControlLeft'));await W(4000);await st('A me ctrl');
await E(()=>{FR.P.rd={p:__MP.S.me,s:0,lx:0,lz:0,lh:0,i:[1,0,0]}});const a0=await E(()=>[C0.x,C0.z]);await W(9000);const a1=await E(()=>[C0.x,C0.z]);console.log('A friend drives my car: moved',Math.hypot(a1[0]-a0[0],a1[1]-a0[1]).toFixed(1),'m');await st('A after');
await E(()=>{const c=C0,s=Math.sin(c.h),k=Math.cos(c.h);window.__cam=T=>[new T.Vector3(c.x-k*3.2+s*1.5,c.y+1.6,c.z+s*3.2+k*1.5),new T.Vector3(c.x,c.y+.9,c.z),55]});await W(6000);await shot('A_friend_drives');
await E(()=>{FR.P.rd={p:__MP.S.me,s:1,lx:0,lz:0,lh:0};SEAT.leave(true);window.__cam=null});await W(3000);await st('A left');
// B: friend's car (ghost), I board with F and take the wheel after the owner moves over
await E(()=>{const h=__wc.player.hum;FR.P={v:1,x:h.x+5,y:h.y,z:h.z+5,h:0,sp:0,o:1,c:{t:'sedan',col:'#b22a2a',p:0,r:0,s:0,ds:0}}});await W(5000);
await E(()=>{const c=FR.car,h=__wc.player.hum;h.x=c.x-Math.cos(c.h)*2.1;h.z=c.z+Math.sin(c.h)*2.1;});await W(2500);await E(()=>__wc.act('KeyF'));await W(3000);await st('B boarded');
await E(()=>{FR.P.c.ds=1});await W(2000);for(let k=0;k<5;k++){const s=await E(()=>SEAT.me()&&SEAT.me().s);if(s===0)break;await E(()=>__wc.act('ControlLeft'));await W(1500)}await st('B me at wheel?');
const pr=await E(()=>{__wc.inp.k.KeyW=true;const o={};SEAT.upd(.016,0,1);SEAT.pres(o);__wc.inp.k.KeyW=false;return JSON.stringify(o)});console.log('B presence',pr,'last sent',await E(()=>JSON.stringify(window.LASTP&&{rd:LASTP.rd,c:LASTP.c})));
await E(()=>{const c=FR.car,s=Math.sin(c.h),k=Math.cos(c.h);window.__cam=T=>[new T.Vector3(c.x-k*3.2+s*1.5,c.y+1.6,c.z+s*3.2+k*1.5),new T.Vector3(c.x,c.y+.9,c.z),55]});await W(7000);await shot('B_me_drive_friend_car');
await E(()=>{SEAT.leave(true);window.__cam=null});await W(2000);
// C: friend's bus (Afikim), I board at the middle door, walk, sit
await E(()=>{const h=__wc.player.hum;FR.P={v:1,x:h.x+8,y:h.y,z:h.z,h:0,sp:0,o:1,c:{t:'bus',col:'#fff',p:0,r:0,s:0,ds:0,bo:4}}});await W(6000);
await E(()=>{const c=FR.car,s=Math.sin(c.h),k=Math.cos(c.h),lx=-c.t.W/2-.7,lz=-.2,h=__wc.player.hum;h.x=c.x+k*lx+s*lz;h.z=c.z-s*lx+k*lz});await W(2500);
console.log('C prompt',await E(()=>{const p=SEAT.prompt();return p?p.t:null}));await E(()=>__wc.act('KeyE'));await W(3000);await st('C boarded');
await E(()=>{__wc.inp.k.KeyW=true});await W(2500);await E(()=>{__wc.inp.k.KeyW=false});await st('C walked');
await shot('C_inside_walk');await E(()=>__wc.act('KeyE'));await W(3000);await st('C sat');
await E(()=>{const c=FR.car,s=Math.sin(c.h),k=Math.cos(c.h);window.__cam=T=>[new T.Vector3(c.x+s*5.2-k*.3,c.y+2.0,c.z+k*5.2+s*.3),new T.Vector3(c.x-s*3,c.y+1.0,c.z-k*3),70]});await W(8000);await shot('C_bus_inside');
await E(()=>{const c=FR.car,s=Math.sin(c.h),k=Math.cos(c.h);window.__cam=T=>[new T.Vector3(c.x-k*9+s*2,c.y+2.0,c.z+s*9+k*2),new T.Vector3(c.x,c.y+1.4,c.z),55]});await W(7000);await shot('C_bus_outside');
await b.close();process.exit(0)})();
