// node tests/carsheet.js out.png view(f|s|b|i) key1,key2,...  -> contact sheet of real car GLBs (needs www/_cars.html + _gl.js)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1440,height:2400}});p.on('console',m=>console.log(m.text().slice(0,200)));
await p.goto('http://localhost:8080/_cars.html?v='+process.argv[3]+'&k='+process.argv[4]);await p.waitForFunction(()=>window.__done,null,{timeout:600000});
await p.screenshot({path:process.argv[2],fullPage:true});await b.close()})();
