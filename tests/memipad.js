// iPad emulation: where the CPU-side geometry arrays (still alive after load) and canvases go. Usage: node tests/memipad.js [query]
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-precise-memory-info','--js-flags=--expose-gc']});
const ctx=await b.newContext({...devices['iPad Pro 11 landscape']});const p=await ctx.newPage();
await p.goto('http://localhost:8080/index.html'+(process.argv[2]||'')+'#test',{waitUntil:'domcontentloaded',timeout:300000});
await p.waitForFunction(()=>window.__go,null,{timeout:300000});await p.evaluate(()=>__go(9));await p.waitForTimeout(+(process.env.WAIT||30000));
console.log(await p.evaluate(()=>{gc();const seen=new Set(),agg={},tot={all:0,inst:0,n:0};
 const sz=G=>{let s=0;for(const k in G.attributes){const a=G.attributes[k];if(a.array)s+=a.array.byteLength}if(G.index&&G.index.array)s+=G.index.array.byteLength;return s};
 __wc.scene.traverse(o=>{let s=0;if(o.geometry&&!seen.has(o.geometry)){seen.add(o.geometry);s+=sz(o.geometry)}if(o.isInstancedMesh){s+=o.instanceMatrix.array.byteLength;if(o.instanceColor)s+=o.instanceColor.array.byteLength}
   if(!s)return;tot.all+=s;tot.n++;let q=o,top=o;while(q.parent&&q.parent!==__wc.scene){q=q.parent}top=q;const k=(top.name||top.type)+(o.isInstancedMesh?' [inst]':'');agg[k]=agg[k]||[0,0];agg[k][0]+=s;agg[k][1]++});
 const cv=[...document.querySelectorAll('canvas')].map(c=>c.width*c.height*4).reduce((a,b)=>a+b,0);
 return 'tier '+window.__MTIER+' lite '+!!window.__LITE+' heap '+Math.round(performance.memory.usedJSHeapSize/1e6)+' geoCPU '+(tot.all/1e6).toFixed(0)+'MB in '+tot.n+' objs, dom canvases '+(cv/1e6).toFixed(0)+'MB\n'+JSON.stringify(__wc.renderer.info.memory)+'\n'+
  Object.entries(agg).sort((a,b)=>b[1][0]-a[1][0]).slice(0,40).map(([k,v])=>(v[0]/1e6).toFixed(1)+'MB n'+v[1]+'  '+k).join('\n')}));await b.close()})();
