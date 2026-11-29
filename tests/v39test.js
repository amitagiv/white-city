// v39 flows: side job (Eilat race), train ride Haifa line, settings + progress transfer, solo friends race
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:800,height:450}});p.on('pageerror',e=>console.log('PAGEERR',e.message,(e.stack||'').split('\n')[1]));
await p.goto('http://localhost:8080/index.html#test',{waitUntil:'domcontentloaded',timeout:180000});await p.waitForFunction(()=>window.__go,null,{timeout:300000});
await p.evaluate(()=>{window.__go(9);__wc.exitCar(true);window.requestAnimationFrame=()=>0});await p.waitForTimeout(1500);
console.log(await p.evaluate(()=>{const W=__wc,h=W.player.hum,X=__EXTRA,out=[];const S=n=>{for(let i=0;i<n;i++)W.step(1/30)};const tp=(x,z)=>{h.x=x;h.z=z;h.y=W.groundY(x,z);h.vx=h.vz=h.vy=0;W.syncFocus&&W.syncFocus()};
  // 1) Eilat race job
  tp(596,4340);S(10);let pr=X.prompt();out.push('job prompt: '+(pr&&pr.t));pr.f();S(5);out.push('mission: '+(W.mission&&W.mission.d.t)+' stage '+(W.mission&&W.mission.s));
  const m=W.mission;W.enterCar(m.car);S(60);out.push('after enter stage '+m.s+' timer '+m.timer.toFixed(0)+' target '+JSON.stringify(W.target()));
  for(const c of [[640,4346],[880,4346],[880,4100],[640,4100],[640,3940],[960,3940],[960,4260],[600,4346]]){m.car.x=c[0];m.car.z=c[1];m.car.vx=m.car.vz=0;S(8)}
  out.push('race done? mission='+(W.mission?W.mission.s:'none')+' money '+W.player.money);
  W.exitCar(true);S(30);
  // 2) train: board at Haifa while waiting, ride to centre
  const t=X.TR[0];t.s=0;t.dir=1;t.wait=15;t.v=0;tp(1078,-2965);S(5);pr=X.prompt();out.push('train prompt: '+(pr&&pr.t));pr&&pr.f&&pr.f();
  let k=0;while(X.ride&&k<30*200){S(30);k+=30}out.push('ride ended after '+(k/30).toFixed(0)+'s at '+h.x.toFixed(0)+','+h.z.toFixed(0)+' hide '+h.hide+' zone '+__zoneName(h.x,h.z));
  // 3) settings + transfer
  X.settings(true);const P=[...document.querySelectorAll('div')].find(d=>d.style.zIndex==='72');P.querySelector('[data-k="exp"]').click();const code=P.querySelector('[data-k="code"]').value;out.push('code '+code.slice(0,20)+'… len '+code.length+' mode '+W.game.mode);
  P.querySelector('[data-k="close"]').click();out.push('after close '+W.game.mode);
  // 4) solo friends race
  out.push('MP on '+__MP.S.on);return out.join('\n')}));
console.log(await p.evaluate(async()=>{const W=__wc,X=__EXTRA,out=[];const S=n=>{for(let i=0;i<n;i++)W.step(1/30)};
  const btn=()=>{__MP.panel(true);return [...document.querySelectorAll('button[data-g="race"]')][0]};const b=btn();out.push('race button '+!!b);b.click();
  for(let i=0;i<12;i++){S(30);await new Promise(r=>setTimeout(r,1000))}out.push('in car '+(W.player.car&&W.player.car.id)+' target '+JSON.stringify(W.target()));
  const g=window.__wcG();out.push('presence g '+JSON.stringify(g).slice(0,160));
  const RC=X.FG;let n=0;for(let i=0;i<40;i++){const t=W.target();if(!t)break;W.player.car.x=t.x;W.player.car.z=t.z;W.player.car.vx=W.player.car.vz=0;S(4);n++}out.push('checkpoints passed '+X.FG.cp+' fin '+X.FG.fin+' score '+window.__wcG().sc);return out.join('\n')}));
await b.close()})();
