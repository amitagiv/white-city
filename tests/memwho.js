// Which meshes still keep CPU vertex arrays after load (and why they were not dropped). Usage: WAIT=30000 node tests/memwho.js [query]
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-precise-memory-info','--js-flags=--expose-gc']});
const p=await b.newPage({viewport:{width:800,height:500}});
await p.goto('http://localhost:8080/index.html'+(process.argv[2]||'')+'#test',{waitUntil:'domcontentloaded',timeout:300000});
await p.waitForFunction(()=>window.__go,null,{timeout:300000});await p.evaluate(()=>__go(9));await p.waitForTimeout(+(process.env.WAIT||30000));
console.log(await p.evaluate(()=>{gc();const def=THREE.BufferAttribute.prototype.onUploadCallback,seen=new Set(),agg={};
 const sz=G=>{let s=0;for(const k in G.attributes){const a=G.attributes[k];if(a.array)s+=a.array.byteLength}if(G.index&&G.index.array)s+=G.index.array.byteLength;return s};
 __wc.scene.traverse(o=>{if(!o.geometry||seen.has(o.geometry))return;seen.add(o.geometry);const s=sz(o.geometry);if(s<5e4)return;const A=o.geometry.attributes.position;
   const why=o.isInstancedMesh?'inst':o.isSkinnedMesh?'skin':A&&A.usage!==THREE.StaticDrawUsage?'dyn':A&&A.onUploadCallback!==def?'pending':'nodrop';
   let q=o,chain=[];for(let i=0;i<4&&q;i++){chain.push((q.name||q.type)+(q.userData&&q.userData.wcInst?'*':''));q=q.parent}
   const m=Array.isArray(o.material)?o.material[0]:o.material;const k=why+' | '+chain.slice(1).join('<')+' | '+(m&&(m.name||m.type))+(m&&m.map?' map':'');agg[k]=agg[k]||[0,0,0];agg[k][0]+=s;agg[k][1]++;agg[k][2]+=A?A.count:0});
 let smp=[];__wc.scene.traverse(o=>{if(smp.length>=4||!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh)return;const G=o.geometry,A=G.attributes;if(!A.position||A.position.onUploadCallback===def||sz(G)<2e5)return;
   smp.push({vis:o.visible,lay:o.layers.mask,fc:o.frustumCulled,arr:Object.keys(A).map(k=>k+':'+(A[k].array?A[k].array.length:'null')+':v'+A[k].version).join(','),idx:G.index?(G.index.array?'arr':'null'):'none',dr:G.drawRange.count,groups:G.groups.length,mat:Array.isArray(o.material)?'arr'+o.material.length:o.material.type,par:o.parent&&o.parent.type+(o.parent.visible?'':'(hidden)')})});
 return 'preup '+window.__PREUP+' n '+window.__PREUPN+' q '+window.__PREUPQ+' err '+(window.__PREUPERR||'')+'\n'+JSON.stringify(smp,null,0)+'\nheap '+Math.round(performance.memory.usedJSHeapSize/1e6)+'\n'+Object.entries(agg).sort((a,b)=>b[1][0]-a[1][0]).slice(0,30).map(([k,v])=>(v[0]/1e6).toFixed(1)+'MB n'+v[1]+' v'+v[2]+'  '+k).join('\n')}));await b.close()})();
