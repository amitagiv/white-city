// airliner takeoff from the remote stand: taxi onto runway 36 and climb out
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:800,height:500}});p.on('pageerror',e=>console.log('PAGEERR',e.message,(e.stack||'').split('\n')[1]));
await p.goto('http://localhost:8080/index.html#test',{waitUntil:'domcontentloaded',timeout:180000});await p.waitForFunction(()=>window.__go,null,{timeout:300000});
await p.evaluate(()=>{window.__go(9);const W=__wc;W.exitCar(true);W.game.hour=11;window.__cam=null;window.requestAnimationFrame=()=>0});await p.waitForTimeout(1500);
console.log(await p.evaluate(()=>{const W=__wc,V=__veh.LN0,h=W.player.hum;const out=[];
  V.p.set(315,.12,300);V.v.set(0,0,0);V.q.setFromEuler(new W.THREE.Euler(0,Math.PI,0,'YXZ'));V.onG=true;h.x=318;h.z=300;__veh.enter(V);V.thr=0;V.flaps=1;
  const k=W.inp.k;let t=0;const S=n=>{for(let i=0;i<n;i++){W.step(1/60);t+=1/60}};
  const rec=tag=>{const e=new W.THREE.Euler().setFromQuaternion(V.q,'YXZ');out.push([tag,t.toFixed(1),'kt',(V.spd*1.944).toFixed(0),'z',V.p.z.toFixed(0),'alt',V.p.y.toFixed(1),'pitch',(-e.x*57.3).toFixed(1),'bank',(e.z*57.3).toFixed(1),'hdg',(e.y*57.3).toFixed(0),V.onG?'G':'A',V.dead?'DEAD':''].join(' '))};
  k.ShiftLeft=true;for(let i=0;i<80&&V.spd*1.944<128;i++)S(15);rec('vr');k.KeyS=true;for(let i=0;i<40&&V.onG;i++)S(10);rec('lift');S(60);k.KeyS=false;W.act('KeyG');
  for(let i=0;i<3;i++){S(90);rec('climb')}k.ShiftLeft=false;k.KeyD=true;S(40);rec('rollR');k.KeyD=false;S(60);rec('turn1');S(60);rec('turn2');k.KeyA=true;S(40);k.KeyA=false;S(60);rec('level');
  return out.join('\n')}));
await b.close()})();
