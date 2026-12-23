// The settled PC picture after a normal start (no test mode): node tests/openshots.js page+query name [GPU name]   -> shots/name.jpg + the settings the game chose
const {chromium}=require('playwright');(async()=>{const[,,pg,name,gl]=process.argv;const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await(await b.newContext({viewport:{width:800,height:450}})).newPage();p.on('pageerror',e=>console.log('ERR',e.message.slice(0,160)));
await p.addInitScript(g=>{Element.prototype.requestPointerLock=function(){};window.__NOGOV=1;if(g)for(const C of[WebGL2RenderingContext,WebGLRenderingContext]){const o=C.prototype.getParameter;C.prototype.getParameter=function(a){return a===37446?g:o.call(this,a)}}},gl||'');
if(process.env.BLOCK){const R=new RegExp(process.env.BLOCK);await p.route('**/*',r=>R.test(r.request().url())?r.abort():r.continue())}
await p.goto('http://localhost:8080/'+pg,{waitUntil:'domcontentloaded',timeout:200000});await p.waitForFunction(()=>window.__wcStarted,null,{timeout:250000});
if(process.env.MENU){await p.waitForTimeout(6000)}else{await p.evaluate(()=>document.getElementById('bstart').click());await p.waitForTimeout(+(process.env.WAIT||70)*1000)}
console.log(name,await p.evaluate(()=>JSON.stringify({q:window.__WCQ,lite:window.__LITE,ultra:window.__ULTRA,gpu:window.__GPU,sw:window.__SWGL,rel:window.__wcREL,note:!!document.getElementById('wcsw')})));
await p.screenshot({path:'shots/'+name+'.jpg',type:'jpeg',quality:90,timeout:120000});await b.close()})();
