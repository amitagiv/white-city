// friends games against a simulated remote peer (state injected the way presence would deliver it)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:640,height:400}});p.on('pageerror',e=>console.log('PAGEERR',e.message,(e.stack||'').split('\n')[1]));
await p.goto('http://localhost:8080/index.html#test',{waitUntil:'domcontentloaded',timeout:180000});await p.waitForFunction(()=>window.__go,null,{timeout:300000});
await p.evaluate(()=>{window.__go(9);__wc.exitCar(true);window.requestAnimationFrame=()=>0});await p.waitForTimeout(3000);
console.log(await p.evaluate(()=>{const W=__wc,S=__MP.S,X=__EXTRA,out=[],step=n=>{for(let i=0;i<n;i++)W.step(1/30)};const me=S.me||'me';out.push('me '+me+' on '+S.on);
  const h=W.player.hum;const fake={h:{x:h.x+40,z:h.z},P:{g:{h:{t:'cops',id:'g1',si:-50,ei:182000,r:me,host:'zzzz'},me:null,sc:3}}};S.R.set('zzzz',fake);
  step(10);out.push('s1 '+(X.FG.cur.start-performance.now()).toFixed(0));step(10);out.push('s2 '+(X.FG.cur.start-performance.now()).toFixed(0)+' same '+(X.FG.cur===window.__c0));window.__c0=X.FG.cur;step(1);out.push('s3 same '+(X.FG.cur===window.__c0));out.push('adopted '+JSON.stringify(X.FG.cur&&{t:X.FG.cur.t,r:X.FG.cur.robber}));
  const t0=performance.now();while(performance.now()-t0<2300){}step(30);out.push('cop far: caught '+(X.FG.me.caught||0));
  fake.h.x=h.x+3;fake.h.z=h.z;step(60);out.push('dbg ct '+X.FG.caughtT.toFixed(2)+' d '+Math.hypot(fake.h.x-W.player.hum.x,fake.h.z-W.player.hum.z).toFixed(1)+' start-now '+(X.FG.cur.start-performance.now()).toFixed(0)+' adoptN '+X.FG.adoptN+' why '+X.FG.adoptWhy+' hum '+W.player.hum.x.toFixed(1)+','+W.player.hum.z.toFixed(1));out.push('cop close: caught '+(X.FG.me.caught||0)+' cur '+!!X.FG.cur+' myScore '+window.__wcG().sc);
  // remote robber this time: we are the cop, target should point at them; robber reports caught -> we win
  fake.P.g={h:{t:'cops',id:'g2',si:-10,ei:170000,r:'zzzz',host:'zzzz'},me:null,sc:3};step(5);const tg=W.target();out.push('cop target '+JSON.stringify(tg));
  fake.P.g.me={id:'g2',caught:1};step(5);out.push('after robber caught: cur '+!!X.FG.cur+' myScore '+window.__wcG().sc);
  S.R.delete('zzzz');return out.join('\n')}));
await b.close()})();
