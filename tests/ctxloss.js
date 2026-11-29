// simulate a lost + restored WebGL context (what phones do under memory pressure / app switching)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:640,height:400}});let n=0;p.on('pageerror',e=>{if(n++<2)console.log('PAGEERR',e.message)});p.on('console',m=>{if(m.text().startsWith('LOG'))console.log(m.text())});
p.on('framenavigated',f=>{if(f===p.mainFrame())console.log('navigated',f.url())});
const q=process.argv[2]||'';await p.goto('http://localhost:8080/index.html'+q+'#test',{waitUntil:'domcontentloaded',timeout:180000});await p.waitForFunction(()=>window.__go,null,{timeout:300000});
await p.evaluate(()=>{window.__go(9)});await p.waitForTimeout(4000);
await p.evaluate(()=>{const gl=__wc.renderer.getContext();const ext=gl.getExtension('WEBGL_lose_context');window.__ext=ext;ext.loseContext()});await p.waitForTimeout(1500);
await p.evaluate(()=>window.__ext&&window.__ext.restoreContext()).catch(e=>console.log('restore eval',e.message.slice(0,80)));await p.waitForTimeout(6000);
console.log(q||'desktop','errors',n);await b.close()})();
