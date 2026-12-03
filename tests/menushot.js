// v50: start menu screenshot (no #test): cinematic coast flight behind the menu
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1100,height:650}});p.on('pageerror',e=>console.log('PAGEERR',e.message));
await p.goto('http://localhost:8080/index.html',{waitUntil:'domcontentloaded',timeout:180000});
await p.waitForFunction(()=>{const e=document.getElementById('bstart');const L=document.getElementById('wcload');return e&&e.offsetParent!==null&&(!L||L.style.display==='none'||!L.offsetParent)},null,{timeout:600000}).catch(()=>console.log('wait timeout'));
for(const [n,w] of [['menu_1',8000],['menu_2',14000]]){await p.waitForTimeout(w);await p.screenshot({path:'shots/'+n+'.png',timeout:300000});console.log('shot',n)}
await b.close()})();
