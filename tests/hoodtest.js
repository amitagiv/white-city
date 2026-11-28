// eastern mainland sanity: road traffic on Route 1, pedestrians in Jerusalem, district names
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:800,height:500}});p.on('pageerror',e=>console.log('PAGEERR',e.message,(e.stack||'').split('\n')[1]));
await p.goto('http://localhost:8080/index.html#test',{waitUntil:'domcontentloaded',timeout:180000});await p.waitForFunction(()=>window.__go,null,{timeout:300000});
await p.evaluate(()=>{window.__go(9);const W=__wc;W.exitCar(true);W.game.hour=11;window.__cam=null;window.requestAnimationFrame=()=>0});await p.waitForTimeout(1500);
console.log(await p.evaluate(()=>{const W=__wc,h=W.player.hum,out=[];const S=n=>{for(let i=0;i<n;i++)W.step(1/30)};
  const tp=(x,z)=>{h.x=x;h.z=z;h.y=W.groundY(x,z);h.vx=h.vz=h.vy=0};
  tp(600,-512);S(30*40);const rc=W.cars.filter(c=>c.ai&&c.ai.mode==='road');out.push('road cars near R1: '+rc.length+'  '+rc.map(c=>c.id+'@'+c.x.toFixed(0)+','+c.z.toFixed(0)+' v'+c.vf.toFixed(1)+' y'+c.y.toFixed(1)).join(' | '));
  S(30*20);const rc2=W.cars.filter(c=>c.ai&&c.ai.mode==='road');out.push('after 20s more: '+rc2.length+'  '+rc2.map(c=>c.id+'@'+c.x.toFixed(0)+','+c.z.toFixed(0)+' v'+c.vf.toFixed(1)+' stuck'+(c.stuck||0).toFixed(1)).join(' | '));
  tp(540,560);S(30*30);const peds=W.humansList.filter(q=>q.kind==='ped');out.push('peds total '+peds.length+' zone '+peds.filter(q=>q.ai&&q.ai.zone).length+' moving '+peds.filter(q=>(q.sp||0)>.3).length);
  const bad=peds.filter(q=>q.ai&&q.ai.zone&&Math.abs(q.y-W.groundY(q.x,q.z))>.6);out.push('peds off ground '+bad.length);
  for(const[x,z]of[[0,0],[-256,40],[64,-128],[-200,200],[400,0],[600,0],[700,0],[800,0],[697,-50],[700,60],[300,345],[0,600],[0,-640]])out.push(x+','+z+' → '+__zoneName(x,z));
  out.push('parked total '+W.parked.length);return out.join('\n')}));
await b.close()})();
