const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:800,height:500}});p.on('pageerror',e=>console.log('PAGEERR',e.message,(e.stack||'').split('\n')[1]));
await p.goto('http://localhost:8080/index.html#test',{waitUntil:'domcontentloaded',timeout:180000});await p.waitForFunction(()=>window.__go,null,{timeout:200000});
await p.evaluate(()=>{window.__go(9);const W=__wc;W.exitCar(true);W.game.hour=11;window.__cam=null;window.requestAnimationFrame=()=>0});await p.waitForTimeout(1500);
for(const kind of ['light','jet','biz']){
console.log(kind,await p.evaluate((kind)=>{const W=__wc,V=__veh.LIST.find(v=>v.kind===kind&&!v.ai&&!v.dead),h=W.player.hum;
  V.p.set(315,.12,-300);V.v.set(0,0,0);V.q.setFromEuler(new W.THREE.Euler(0,0,0,'YXZ'));V.onG=true;V.gearUp=false;h.x=315;h.z=-298;__veh.enter(V);V.thr=0;
  const out=[];const k=W.inp.k;let t=0;W.inp.lastMouse=-99;const S=n=>{for(let i=0;i<n;i++){W.step(1/60);t+=1/60}};
  const rec=tag=>{const e=new W.THREE.Euler().setFromQuaternion(V.q,'YXZ');out.push([tag,t.toFixed(1),'kt',(V.spd*1.944).toFixed(0),'alt',V.p.y.toFixed(1),'vs',(V.v.y*196.85).toFixed(0),'pitch',(-e.x*57.3).toFixed(1),'bank',(e.z*57.3).toFixed(1),'hdg',(e.y*57.3).toFixed(0),V.onG?'G':'A',V.dead?'DEAD':''].join(' '))};
  k.ShiftLeft=true;const vr=kind==='light'?55:kind==='jet'?140:120;for(let i=0;i<60&&V.spd*1.944<vr;i++)S(15);rec('vr');k.KeyS=true;for(let i=0;i<40&&V.onG;i++)S(10);rec('lift');S(40);k.KeyS=false;if(kind!=='light')W.act('KeyG');
  for(let i=0;i<3;i++){S(60);rec('climb')}k.ShiftLeft=false;
  k.KeyD=true;S(45);rec('rollR');k.KeyD=false;S(60);rec('auto1');S(60);rec('auto2');
  k.KeyS=true;S(60);rec('pull');k.KeyS=false;S(60);rec('rel');
  // landing assist: low, descending, gear down
  if(kind!=='light')W.act('KeyG');V.p.y=V.p.y-V.agl+7;V.v.set(0,-4.5,kind==='light'?30:60).applyQuaternion(new W.THREE.Quaternion().setFromEuler(new W.THREE.Euler(0,new W.THREE.Euler().setFromQuaternion(V.q,'YXZ').y,0)));
  const vv=V.v.clone();V.p.x=315;V.p.z=-200;V.q.setFromEuler(new W.THREE.Euler(-.05,0,0,'YXZ'));V.v.set(0,vv.y,Math.hypot(vv.x,vv.z));V.thr=.1;for(let i=0;i<8;i++){S(20);rec('land')}
  return out.join('\n')},kind));}
await b.close()})();
