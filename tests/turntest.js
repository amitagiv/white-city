const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:400,height:300}});p.on('pageerror',e=>console.log('PAGEERR',e.message,(e.stack||'').split('\n')[1]));
await p.goto('http://localhost:8080/index.html#test',{waitUntil:'domcontentloaded',timeout:180000});await p.waitForFunction(()=>window.__go,null,{timeout:200000});
await p.evaluate(()=>{window.__go(9);const W=__wc;W.exitCar(true);window.requestAnimationFrame=()=>0});await p.waitForTimeout(1000);
for(const kind of ['light','jet','biz']){
console.log(kind,await p.evaluate((kind)=>{const W=__wc,V=__veh.LIST.find(v=>v.kind===kind&&!v.ai&&!v.dead),h=W.player.hum;if(W.player.veh)__veh.exit(true);
  const T=W.THREE,sp=kind==='light'?45:kind==='jet'?140:100;V.p.set(0,300,0);V.q.setFromEuler(new T.Euler(0,0,0,'YXZ'));V.v.set(0,0,sp);V.onG=false;V.gearUp=true;V.thr=kind==='light'?.75:.6;h.x=0;h.z=0;__veh.enter(V);V.thr=kind==='light'?.75:.6;
  const k=W.inp.k,out=[];let t=0;const S=n=>{for(let i=0;i<n;i++){W.step(1/60);t+=1/60}};const rec=tag=>{const e=new T.Euler().setFromQuaternion(V.q,'YXZ');out.push([tag,t.toFixed(1),'kt',(V.spd*1.944).toFixed(0),'alt',V.p.y.toFixed(0),'bank',(e.z*57.3).toFixed(0),'hdg',(e.y*57.3).toFixed(0),V.dead?'DEAD':''].join(' '))};
  S(60);rec('lvl');k.KeyD=true;for(let i=0;i<5;i++){S(60);rec('D')}k.KeyD=false;S(90);rec('rel');k.KeyA=true;for(let i=0;i<4;i++){S(60);rec('A')}k.KeyA=false;S(90);rec('rel');return out.join('\n')},kind));}
await b.close()})();
