// v62: does every device open on full graphics with models preloaded? node tests/fullgfx.js [pc4|iphone|pixel]
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const m=process.argv[2]||'pc4';const dev=m==='iphone'?devices['iPhone 13 landscape']:m==='pixel'?devices['Pixel 7 landscape']:{viewport:{width:1100,height:650}};
const ctx=await b.newContext(dev);
await ctx.addInitScript(()=>{if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('wc-quality','low');localStorage.setItem('wc-mtier3','2|'+Date.now())}
 if(navigator.userAgent.indexOf('iPhone')<0)Object.defineProperty(navigator,'deviceMemory',{get:()=>4})});
const p=await ctx.newPage();p.on('console',x=>{const t=x.text();if(/^LOG/.test(t))console.log(t)});p.on('pageerror',e=>console.log('PAGEERR',e.message.slice(0,200)));
const t0=Date.now();await p.goto('http://localhost:8080/index.html#test',{waitUntil:'domcontentloaded',timeout:180000});
await p.waitForFunction(()=>window.__go,null,{timeout:400000});console.log('world ready s',(Date.now()-t0)/1e3|0);
await p.waitForFunction(()=>window.__WCPRE,null,{timeout:400000}).catch(()=>console.log('preload timeout'));console.log('preload done s',(Date.now()-t0)/1e3|0);
console.log(JSON.stringify(await p.evaluate(()=>({lite:window.__LITE,ultra:window.__ULTRA,tier:window.__MTIER,wcq:window.__WCQ,tex:window.__TEXMAX,q:localStorage.getItem('wc-quality'),tpl:Object.keys(__REAL.TPL).length,ctpl:Object.keys(__RCAR.TPL).length}))));
await b.close()})();
