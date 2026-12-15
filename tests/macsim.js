// Mac desktop path (window.__MAC): fakes navigator.platform=MacIntel, loads, plays 40 s, prints pr / shadow size / POST / AO / errors and a screenshot.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ctx=await b.newContext({viewport:{width:1280,height:800},deviceScaleFactor:2});await ctx.addInitScript(()=>{Object.defineProperty(navigator,'platform',{get:()=>'MacIntel'})});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,160)));
await p.goto('http://localhost:8080/index.html#test',{waitUntil:'domcontentloaded',timeout:400000});await p.waitForFunction(()=>window.__go,null,{timeout:400000});
await p.evaluate(()=>__go(9));const s=[];for(let i=0;i<4;i++){await p.waitForTimeout(10000);s.push(await p.evaluate(()=>JSON.stringify({mac:window.__MAC,pr:__wc.renderer.getPixelRatio(),sh:__wc.renderer.shadowMap.enabled})))}
console.log(s.join('\n'));await p.screenshot({path:'shots/macsim.png'});if(errs.length)console.log(errs.slice(0,5).join('\n'));await b.close()})();
