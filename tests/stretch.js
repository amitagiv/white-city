const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:800,height:400}});p.on('pageerror',e=>console.log('PAGEERR',e.message));
await p.goto('http://localhost:8080/index.html#test',{waitUntil:'domcontentloaded',timeout:180000});await p.waitForFunction(()=>window.__go,null,{timeout:300000});
await p.evaluate(()=>window.__go(9));await p.waitForTimeout(3000);
const m=()=>p.evaluate(()=>{const c=document.getElementById('view'),r=c.getBoundingClientRect();return {css:(r.width/r.height).toFixed(3),buf:(c.width/c.height).toFixed(3),w:c.width,h:c.height}});
console.log('start',await m());
for(const [w,h] of [[900,420],[420,900],[1000,500]]){await p.setViewportSize({width:w,height:h});await p.waitForTimeout(2500);console.log(w,h,await m())}
// simulate a stale innerWidth: shrink the canvas box with CSS without a resize event
await p.evaluate(()=>{document.getElementById('game').style.right='300px'});await p.waitForTimeout(3000);console.log('css-only change',await m());
await b.close()})();
