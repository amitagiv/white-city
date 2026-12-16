// RSS + V8 heap timeline while the page loads as an iPad: renderer RSS, GPU RSS, JS heap used, ArrayBuffer backing store, last console line.
// Usage: node tests/rssphase.js [page+query] [secs]
const {chromium,devices}=require('playwright');const {execSync}=require('child_process');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ctx=await b.newContext({...devices['iPad Pro 11 landscape']});const p=await ctx.newPage();const cdp=await ctx.newCDPSession(p);
let lastLog='';p.on('console',m=>{lastLog=m.text().slice(0,70)});const t0=Date.now();const out=[];let peakR=0;
const rss=()=>{try{return execSync("ps -eo rss,args | awk '/type=renderer/ {r+=$1} /type=gpu/ {g+=$1} END {print int(r/1024)\" \"int(g/1024)}'").toString().trim().split(' ').map(Number)}catch(e){return[0,0]}};
let busy=false;const iv=setInterval(async()=>{if(busy)return;busy=true;const [r,g]=rss();if(r>peakR)peakR=r;let h={};try{h=await Promise.race([cdp.send('Runtime.getHeapUsage'),new Promise(s=>setTimeout(()=>s({}),900))])}catch(e){}
out.push(`${((Date.now()-t0)/1e3).toFixed(0)}s R${r} G${g} heap${Math.round((h.usedSize||0)/1e6)} ab${Math.round((h.backingStorageSize||0)/1e6)} | ${lastLog}`);busy=false},1000);
p.goto('http://localhost:8080/'+(process.argv[2]||'index.html'),{waitUntil:'commit',timeout:60000}).catch(()=>{});
await new Promise(s=>setTimeout(s,(+process.argv[3]||90)*1000));clearInterval(iv);console.log(out.join('\n'));console.log('peak renderer',peakR);await b.close()})();
