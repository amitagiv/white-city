const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:300,height:200}});const logs=[];p.on('console',m=>{if(m.type()==='error')logs.push(m.text())});
await p.goto('http://localhost:8080/index.html#test',{waitUntil:'domcontentloaded',timeout:180000});await p.waitForFunction(()=>window.__go,null,{timeout:200000});await p.waitForTimeout(3000);
for(const l of logs.slice(0,1)){const m=l.match(/ERROR: 0:(\d+)/);const ln=m?+m[1]:0;const lines=l.split('\n');const idx=lines.findIndex(x=>x.startsWith(ln+':'));console.log(lines.slice(0,3).join('\n'));console.log(lines.slice(Math.max(0,idx-3),idx+3).join('\n'))}
await b.close()})();
