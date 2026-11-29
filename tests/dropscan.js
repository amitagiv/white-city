const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:640,height:400}});let n=0;p.on('pageerror',e=>{n++});
await p.goto('http://localhost:8080/index.html?lite#test',{waitUntil:'domcontentloaded',timeout:180000});await p.waitForFunction(()=>window.__go,null,{timeout:300000});
await p.evaluate(()=>{window.__go(9);const W=__wc;W.exitCar(true);const h=W.player.hum;h.x=-60;h.z=40;h.y=W.groundY(h.x,40)});
for(let k=0;k<12;k++){await p.waitForTimeout(10000);const r=await p.evaluate(()=>{const out=[];__wc.scene.traverse(o=>{if(!o.geometry)return;const A=o.geometry.attributes;for(const k in A){const a=A[k];if(a.array===null&&a.version!==a.__dv)out.push(k+' v'+a.__dv+'->'+a.version+' '+o.type+' '+(o.material&&o.material.type)+' par '+(o.parent&&o.parent.type)+' n'+a.count)}if(o.geometry.index&&o.geometry.index.array===null&&o.geometry.index.version!==o.geometry.index.__dv)out.push('index '+o.type)});return out.slice(0,5).join(' | ')});console.log((k+1)*10+'s errors',n,r)}
await b.close()})();
