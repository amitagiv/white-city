// Regression tour: visits the main areas on foot, drives, flies, enters an interior; prints page errors (minus the known
// uniform3fv one), heap after each stop, and screenshots shots/<prefix>_<stop>.png.
// usage: node tests/tour.js [prefix=tour] [query]
const {chromium}=require('playwright');
(async()=>{const pre=process.argv[2]||'tour',q=process.argv[3]||'';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-precise-memory-info','--js-flags=--expose-gc']});
const p=await b.newPage({viewport:{width:640,height:400}});let errs=0;
p.on('pageerror',e=>{if(/uniform3fv|callable @@iterator/.test(e.message))return;errs++;console.log('PAGEERR',e.message,(e.stack||'').split('\n').slice(1,3).join(' | '))});
p.on('console',m=>{if(m.type()==='error')console.log('console.error',m.text().slice(0,200))});
await p.goto('http://localhost:8080/'+(process.env.PAGE||'index.html')+q+'#test',{waitUntil:'domcontentloaded',timeout:300000});
await p.waitForFunction(()=>window.__go,null,{timeout:300000});
await p.evaluate(()=>{window.__go(9);const W=__wc;W.exitCar(true);W.game.hour=11});await p.waitForTimeout(3000);
const tp=(x,z)=>`const W=__wc,h=W.player.hum;W.exitCar(true);h.x=${x};h.z=${z};h.y=W.groundY(${x},${z})+.05;h.vy=0;`;
const stops=[
 ['tlv',tp(-60,40)],
 ['jlm',tp(700,8)],
 ['haifa',tp(520,-2984)],
 ['eilat',tp(596,4340)],
 ['drive',tp(-60,40)+`const c=W.newCar('sedan',-60,46,0,{keep:true});W.enterCar(c);W.inp.k.KeyW=true;`],
 ['drivefp',`__wc.act('KeyN');`],
 ['fly',`__wc.act('KeyN');__wc.inp.k.KeyW=false;const V=__veh.P0;__veh.enter(V);__wc.inp.k.ShiftLeft=true;`],
 ['showcase',`__wc.inp.k.ShiftLeft=false;try{__veh.exit(true)}catch(e){}`+tp(-700,6)],
 ['showcars',tp(-700,40)+`window.__cam=T=>[new T.Vector3(-760,9,40),new T.Vector3(-700,1,58),60];`],
 ['interior',`window.__cam=null;`+tp(-60,40)+`const L=__INT.LIVE().filter(D=>D.k==='home');__INT.enter(L[3]);`],
 ['outside',`__INT.exit();`],
];
for(const[n,c]of stops){try{await p.evaluate(c)}catch(e){console.log('STEPERR',n,e.message.split('\n')[0])}
  await p.waitForTimeout(n==='fly'?12000:7000);
  const m=await p.evaluate(()=>{gc();return Math.round(performance.memory.usedJSHeapSize/1e6)});
  await p.screenshot({path:'shots/'+pre+'_'+n+'.png',timeout:300000});console.log('stop',n,'heapMB',m)}
console.log('ERRORS',errs);await b.close()})();
