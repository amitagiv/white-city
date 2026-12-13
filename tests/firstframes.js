// Startup smoothness: time to ready, then time for the first 60 frames after the game starts, and the number of shader programs.
// usage: node tests/firstframes.js [page] [query]
const {chromium}=require('playwright');
(async()=>{const page=process.argv[2]||'index.html',q=process.argv[3]||'';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:640,height:400}});p.on('console',m=>{if(/LOG shader/.test(m.text()))console.log(m.text())});
const t0=Date.now();await p.goto('http://localhost:8080/'+page+q+'#test',{waitUntil:'domcontentloaded',timeout:300000});
await p.waitForFunction(()=>window.__go,null,{timeout:300000,polling:50});const tready=(Date.now()-t0)/1000;
const r=await p.evaluate(()=>new Promise(res=>{const s=performance.now();let n=0,worst=0,last=s;const f=()=>{const t=performance.now();worst=Math.max(worst,t-last);last=t;if(++n>=60)res({ms60:Math.round(t-s),worstMs:Math.round(worst),programs:__wc.renderer.info.programs.length});else requestAnimationFrame(f)};requestAnimationFrame(f)}));
const r2=await p.evaluate(()=>new Promise(res=>{__go(9);__wc.exitCar(true);const s=performance.now();let n=0,worst=0,last=s;const f=()=>{const t=performance.now();worst=Math.max(worst,t-last);last=t;if(++n>=60)res({play60:Math.round(t-s),playWorst:Math.round(worst),programs2:__wc.renderer.info.programs.length});else requestAnimationFrame(f)};requestAnimationFrame(f)}));
console.log(JSON.stringify({page,q,tready,...r,...r2}));await b.close()})();
