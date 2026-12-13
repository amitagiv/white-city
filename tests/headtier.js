const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();for(const [n,d] of [['iphone',devices['iPhone 13 landscape']],['pixel',devices['Pixel 7 landscape']]]){
const ctx=await b.newContext(d);await ctx.addInitScript(()=>{Object.defineProperty(navigator,'deviceMemory',{get:()=>undefined});if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('wc-quality','ultra')}});
const p=await ctx.newPage();const r=[];
for(let i=0;i<4;i++){await p.goto('http://localhost:8080/index.html#test',{waitUntil:'commit'});await p.waitForFunction(()=>window.__TEXMAX);
 r.push(await p.evaluate(()=>[window.__MTIER,window.__LITE,window.__ULTRA,window.__TEXMAX,localStorage.getItem('wc-quality')].join(',')));}
console.log(n,r.join(' | '));await ctx.close()}await b.close()})();
