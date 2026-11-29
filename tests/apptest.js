// stand-alone app: manifest + service worker + works offline on the second visit
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ctx=await b.newContext({viewport:{width:640,height:400}});const p=await ctx.newPage();let n=0;p.on('pageerror',e=>{if(n++<3)console.log('PAGEERR',e.message)});
await p.goto('http://localhost:8090/index.html#test',{waitUntil:'domcontentloaded',timeout:180000});await p.waitForFunction(()=>window.__wc&&window.__wcStarted,null,{timeout:300000});
console.log(await p.evaluate(async()=>{const m=await (await fetch('manifest.webmanifest')).json();await navigator.serviceWorker.ready;const ks=await caches.keys();let n=0;for(const k of ks)n+=(await (await caches.open(k)).keys()).length;
  return 'manifest '+m.name+' icons '+m.icons.length+' | sw '+(navigator.serviceWorker.controller?'controlling':'registered')+' | caches '+ks.join(',')+' entries '+n}));
await p.waitForTimeout(5000);
console.log(await p.evaluate(async()=>{let n=0;for(const k of await caches.keys())n+=(await (await caches.open(k)).keys()).length;return 'cached entries after play '+n}));
await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded',timeout:180000});await p.waitForFunction(()=>window.__wc&&window.__wcStarted,null,{timeout:300000});
await p.waitForTimeout(5000);
console.log('offline reload OK, controller',await p.evaluate(()=>!!navigator.serviceWorker.controller),'errors',n);
await p.screenshot({path:'shots/app_offline.png',timeout:300000});await b.close()})();
