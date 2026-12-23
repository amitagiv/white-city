// Live typed-array / ArrayBuffer / ImageData memory by creating code site (only allocations >= 256 KB).
// env D=pc desktop instead of iPad, SKIP=1 skips the draw calls
// Usage: WAIT=30000 node tests/bufwho.js [query] [page]
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-precise-memory-info','--js-flags=--expose-gc']});
const ctx=await b.newContext(process.env.D==='pc'?{viewport:{width:1280,height:720}}:{...(devices['iPad Pro 11 landscape']||{})});const p=await ctx.newPage();
if(process.env.SKIP)await p.addInitScript(()=>{for(const n of['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])WebGL2RenderingContext.prototype[n]=function(){}});
await p.addInitScript(()=>{const LIVE=new Map();let id=0,peak=0,cur=0;const fr=new FinalizationRegistry(k=>{const e=LIVE.get(k);if(e){cur-=e[0];LIVE.delete(k)}});
  const site=()=>{const s=(new Error().stack||'').split('\n').slice(3,7).map(l=>l.trim().replace(/^at /,'').replace(/https?:\/\/[^ )]*\//,'').slice(0,70));return s.join(' < ')};
  const track=(o,bytes)=>{if(bytes<262144)return o;const k=++id;LIVE.set(k,[bytes,site()]);cur+=bytes;if(cur>peak)peak=cur;fr.register(o,k);return o};
  for(const N of['Float32Array','Uint8Array','Int8Array','Uint16Array','Int16Array','Uint32Array','Int32Array','Float64Array','Uint8ClampedArray']){const T=window[N];
    window[N]=new Proxy(T,{construct(t,a,nt){const o=Reflect.construct(t,a,nt);if(!(a[0]instanceof ArrayBuffer))track(o,o.byteLength);return o}})}
  const AB=window.ArrayBuffer;window.ArrayBuffer=new Proxy(AB,{construct(t,a,nt){return track(Reflect.construct(t,a,nt),a[0]|0)}});
  const gid=CanvasRenderingContext2D.prototype.getImageData;CanvasRenderingContext2D.prototype.getImageData=function(){const d=gid.apply(this,arguments);track(d,d.data.byteLength);return d};
  const cid=CanvasRenderingContext2D.prototype.createImageData;CanvasRenderingContext2D.prototype.createImageData=function(){const d=cid.apply(this,arguments);track(d,d.data.byteLength);return d};
  window.__BUF=()=>{const agg={};let tot=0;for(const[b,s]of LIVE.values()){agg[s]=(agg[s]||0)+b;tot+=b}return 'live MB '+(tot/1e6).toFixed(0)+' peak MB '+(peak/1e6).toFixed(0)+'\n'+Object.entries(agg).sort((a,b)=>b[1]-a[1]).slice(0,40).map(([s,b])=>(b/1e6).toFixed(1).padStart(7)+'  '+s).join('\n')}});
await p.goto('http://localhost:8080/'+(process.argv[3]||'index.html')+(process.argv[2]||'')+'#test',{waitUntil:'domcontentloaded',timeout:400000});
await p.waitForFunction(()=>window.__go,null,{timeout:400000});await p.evaluate(()=>__go(9));await p.waitForTimeout(+(process.env.WAIT||30000));
await p.evaluate(()=>{gc();gc()});await p.waitForTimeout(1500);await p.evaluate(()=>{gc()});
console.log('heap',await p.evaluate(()=>Math.round(performance.memory.usedJSHeapSize/1e6)));console.log(await p.evaluate(()=>__BUF()));await b.close()})();
