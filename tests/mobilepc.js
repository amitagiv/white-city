// v57: same scene on PC, Android phone and iPad (landscape). node tests/mobilepc.js [prefix] [query]
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pre=process.argv[2]||'mpc',q=process.argv[3]||'';
const DEV=[['pc',{viewport:{width:1100,height:650}}],['phone',devices['Pixel 7 landscape']],['ipad',devices['iPad Pro 11 landscape']]].filter(d=>!process.env.D||d[0]===process.env.D); // D=phone runs one device
for(const [n,d] of DEV){const ctx=await b.newContext(d);const p=await ctx.newPage();let ne=0;p.on('pageerror',e=>{if(ne++<3)console.log(n,'PAGEERR',e.message.slice(0,160))});
 await p.goto('http://localhost:8080/index.html?show'+q+'#test',{waitUntil:'domcontentloaded',timeout:400000});await p.waitForFunction(()=>window.__go,null,{timeout:400000});
 await p.evaluate(()=>{localStorage.removeItem('wc-show45');window.__go(9);__wc.game.hour=11});await p.waitForTimeout(25000);
 console.log(n,JSON.stringify(await p.evaluate(()=>({lite:!!window.__LITE,ultra:!!window.__ULTRA,mob:!!window.__MOB,tier:window.__MTIER,post:!!(__wc.POST&&__wc.POST.on),tm:__wc.renderer.toneMapping,pr:__wc.renderer.getPixelRatio()}))));
 await p.screenshot({path:'shots/'+pre+'_'+n+'.png',timeout:300000});await ctx.close()}
await b.close()})();
