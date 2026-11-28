const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-precise-memory-info']});
const p=await b.newPage({viewport:{width:800,height:500}});p.on('pageerror',e=>console.log('PAGEERR',e.message));
await p.goto('http://localhost:8080/index.html#test',{waitUntil:'domcontentloaded',timeout:180000});
await p.waitForFunction(()=>window.__go,null,{timeout:300000});
console.log(await p.evaluate(()=>{const W=__wc;const L=[];const seen=new Set();W.scene.traverse(o=>{if(!o.geometry||seen.has(o.geometry))return;seen.add(o.geometry);let g=0;const a=o.geometry.attributes;for(const k in a)g+=a[k].array.byteLength;if(o.geometry.index)g+=o.geometry.index.array.byteLength;
  const n=o.isInstancedMesh?o.count:1;L.push([g,(o.isInstancedMesh?'I'+n+' ':'')+(o.name||o.type)+' v'+(a.position?a.position.count:0)+' '+Object.keys(a).join(',')+' mat:'+(o.material&&(o.material.type+(o.material.map?'+map':'')))+' @'+(o.parent&&o.parent.type)+' bb '+(()=>{o.geometry.computeBoundingBox();const b=o.geometry.boundingBox;return [b.min.x,b.min.y,b.min.z,b.max.x,b.max.y,b.max.z].map(v=>v.toFixed(0)).join(',')})()+' mat '+JSON.stringify({c:o.material.color&&o.material.color.getHexString(),r:o.material.roughness,m:o.material.metalness,t:o.material.transparent,po:o.material.polygonOffset})])});
  L.sort((a,b)=>b[0]-a[0]);let tot=0;for(const x of L)tot+=x[0];return 'total '+(tot/1e6|0)+'MB in '+L.length+'\n'+L.slice(0,4).map(x=>(x[0]/1e6).toFixed(1)+'MB '+x[1]).join('\n')}));
await b.close()})();
