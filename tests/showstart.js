// v45: real first start (no #test): click "start" and check the player lands on the showcase platform, facing the aircraft
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1100,height:650}});let ne=0;p.on('pageerror',e=>{if(ne++<6)console.log('PAGEERR',e.message,(e.stack||'').split('\n').slice(1,3).join(' | '))});
p.on('console',m=>{const t=m.text();if((m.type()==='error'||m.type()==='warning')&&!/tracker|WebSocket|GL Driver|AudioContext/.test(t))console.log(m.type(),t.slice(0,300))});
await p.goto('http://localhost:8080/index.html',{waitUntil:'domcontentloaded',timeout:180000});
await p.waitForFunction(()=>{const e=document.getElementById('bstart');return e&&e.offsetParent!==null&&!document.getElementById('wcload')?.offsetParent},null,{timeout:600000}).catch(()=>{});
await p.waitForTimeout(3000);await p.evaluate(()=>{localStorage.removeItem('wc-show45');document.getElementById('bstart').click()});
for(const [n,w] of [['ss_1',20000],['ss_2',25000]]){await p.waitForTimeout(w);await p.screenshot({path:'shots/'+n+'.png',timeout:300000});console.log('shot',n)}
console.log('flag',await p.evaluate(()=>localStorage.getItem('wc-show45')));
await b.close()})();
