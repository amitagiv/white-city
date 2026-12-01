// v45: showcase platform + real aircraft models + afterburners.  node tests/showcase.js '[["name","js",waitMs],...]' [w h]
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const W=+process.argv[3]||1100,H=+process.argv[4]||650;
const p=await b.newPage({viewport:{width:W,height:H}});let ne=0;p.on('pageerror',e=>{if(ne++<6)console.log('PAGEERR',e.message,(e.stack||'').split('\n').slice(1,3).join(' | '))});
p.on('console',m=>{const t=m.text();if((m.type()==='error'||m.type()==='warning')&&!/tracker|WebSocket|GL Driver/.test(t))console.log(m.type(),t.slice(0,300))});
await p.goto('http://localhost:8080/index.html?show#test',{waitUntil:'domcontentloaded',timeout:180000});await p.waitForFunction(()=>window.__go,null,{timeout:300000});
await p.evaluate(()=>{localStorage.removeItem('wc-show45');window.__go(9);__wc.game.hour=11});await p.waitForTimeout(3000);
console.log('player',await p.evaluate(()=>{const h=__wc.player.hum;return [h.x.toFixed(1),h.y.toFixed(2),h.z.toFixed(1),__wc.game.zone]}));
for(const [n,c,w] of JSON.parse(process.argv[2]||'[]')){const r=await p.evaluate("(()=>{"+c+"})()");if(r!==undefined)console.log(n,'=>',JSON.stringify(r));await p.waitForTimeout(w||6000);await p.screenshot({path:'shots/'+n+'.png',timeout:300000});console.log('shot',n)}
await b.close()})();
