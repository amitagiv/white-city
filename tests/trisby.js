const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:900,height:560}});p.on('pageerror',e=>console.log('PAGEERR',e.message,(e.stack||'').split('\n')[1]));
await p.goto('http://localhost:8080/index.html'+(process.argv[2]||'')+'#test',{waitUntil:'domcontentloaded',timeout:180000});await p.waitForFunction(()=>window.__go,null,{timeout:300000});
await p.evaluate(()=>{window.__go(9);const W=__wc;W.exitCar(true);W.game.hour=11;const h=W.player.hum;h.x=-60;h.z=40;h.y=W.groundY(-60,40)});await p.waitForTimeout(6000);
await p.evaluate(()=>{window.ACC=new Map();__wc.scene.traverse(o=>{if(!o.isMesh&&!o.isPoints&&!o.isLine)return;let top=o;const path=[];while(top.parent&&top.parent.type!=='Scene'){top=top.parent}
  const g=o.geometry,tc=g&&(g.index?g.index.count:(g.attributes.position?g.attributes.position.count:0))/3;
  const k=(o.isInstancedMesh?'Inst ':'')+(top===o?'root':'in '+top.type+(top.children.length))+' '+o.material.type+(o.material.map?'+map':'')+(o.parent&&window.__CHUNKS&&__CHUNKS.includes(o)?' CHUNK':'')+' r'+(o.material.roughness||0).toFixed(2);
  o.onAfterRender=function(){const n=this.isInstancedMesh?tc*this.count:tc;ACC.set(k,(ACC.get(k)||0)+n)}})});
await p.waitForTimeout(2500);
console.log(await p.evaluate(()=>{const a=[...ACC.entries()].sort((x,y)=>y[1]-x[1]);let t=0;for(const x of a)t+=x[1];return 'total '+(t/1e6).toFixed(2)+'M (over the measured frames)\n'+a.slice(0,25).map(x=>(100*x[1]/t).toFixed(1)+'% '+x[0]).join('\n')}));
await b.close()})();
