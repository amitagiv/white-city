// v164: teleport without limits: node tests/tptest.js   (no drawing)
const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),c=await b.newContext(process.env.D==='pc'?{viewport:{width:800,height:450}}:devices['iPad Pro 11 landscape']),p=await c.newPage();let ne=0;p.on('pageerror',e=>{if(!/uniform3fv/.test(e.message)&&ne++<8)console.log('PAGEERR',(e.stack||e.message).slice(0,400))});
await p.addInitScript(()=>{window.__NOGOV=1;Element.prototype.requestPointerLock=function(){};const P=WebGL2RenderingContext.prototype;for(const n of['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])P[n]=function(){}});
await p.goto('http://localhost:8080/index.html?ey&nogov#test',{waitUntil:'domcontentloaded',timeout:110000});await p.waitForFunction(()=>window.__go,null,{timeout:110000});await p.evaluate(()=>{__go(9)});await p.waitForTimeout(1500);
const out=await p.evaluate(async()=>{const W=__wc,h=()=>W.player.hum,wait=ms=>new Promise(r=>setTimeout(r,ms)),R=[],r1=x=>Math.round(x*10)/10;let bad=0;const T=(n,ok,x)=>{if(!ok)bad++;R.push((ok?'ok  ':'BAD ')+n+' '+(x||''))};const at=(x,z,d)=>Math.hypot(h().x-x,h().z-z)<d,pos=()=>[h().x,h().y,h().z].map(r1).join(',');
  __wcTP(1850,-5150);await wait(300);T('map point',at(1850,-5150,30),pos());
  __wcTP(99999,-99999);await wait(300);T('outside the world',h().x>5400&&h().z<-9600,pos());
  __wcTP(-2500,-5000);await wait(1200);T('sea on foot',at(-2500,-5000,60)&&h().y>-3,pos()+' swim '+h().swim);
  const c=W.newCar('sedan',2822,-5706,0,{keep:true});h().x=c.x;h().z=c.z;W.enterCar(c);__wcTP(-2500,-5000);await wait(400);T('sea with a car -> land',W.player.car===c&&W.groundY(c.x,c.z)>-1&&!(c.x===2822),[r1(c.x),r1(c.y),r1(c.z)].join());
  __wcTP(2350,-7000);await wait(300);T('car in town on asphalt',W.player.car===c&&(__PAVE(c.x,c.z)&1),[r1(c.x),r1(c.z)].join());W.exitCar(true);
  const L=__INT.LIVE().filter(d=>d.k==='eshop'&&!d.inp&&!d.up);__INT.enter(L[0]);await wait(900);const was=__INT.on;__wcTP(2611,-5753);await wait(1200);T('out of a shop',was&&!__INT.on&&at(2611,-5753,30),pos());
  const V=__veh.P0;__veh.enter(V);await wait(200);V.onG=false;V.p.y+=300;V.v.set(0,0,60);const y0=V.p.y;__wcTP(3000,-6000);T('in the air',W.player.veh===V&&Math.abs(V.p.x-3000)<5&&V.p.y>=y0-2,[r1(V.p.x),r1(V.p.y),r1(V.p.z)].join());__veh.exit(V,true);await wait(100);
  T('no teleport key or button outside the map',!document.querySelector('.tb[data-k=tp]')&&!__TP.look);
  return R.join('\n')+'\nbad '+bad});console.log(out);await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,500));process.exit(1)});
