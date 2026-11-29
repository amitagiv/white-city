// two games in one world: host starts cops & robbers, both adopt it, robber is caught when a cop stands next to them
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const P=[];
for(let i=0;i<2;i++){const ctx=await b.newContext({viewport:{width:480,height:300}});await ctx.addInitScript(()=>{window.__WC_TRACKERS=['ws://localhost:8765'];window.__WC_ICE=[]});const p=await ctx.newPage();
  let ne=0;p.on('pageerror',e=>{if(ne++<3)console.log('PAGEERR',i,e.message)});await p.goto('http://localhost:8080/index.html#test',{waitUntil:'commit',timeout:180000});P.push(p)}
for(const p of P)await p.waitForFunction(()=>window.__go,null,{timeout:500000});
for(const [i,p] of P.entries())await p.evaluate(i=>{window.__go(9);const W=__wc;W.exitCar(true);const h=W.player.hum;h.x=-60+i*30;h.z=40;h.y=W.groundY(h.x,40)},i);
const code=await P[0].evaluate(()=>__MP.S.mine);await P[1].evaluate(c=>__MP.joinWorld(c),code);
for(let s=0;s<40;s++){await P[0].waitForTimeout(1500);const r=await Promise.all(P.map(p=>p.evaluate(()=>__MP.S.R.size)));if(r.every(x=>x===1)){console.log('connected');break}}
await P[0].evaluate(()=>{__MP.panel(true);document.querySelector('button[data-g="cops"]').click()});
await P[0].waitForTimeout(12000);
const st=await Promise.all(P.map(p=>p.evaluate(()=>{const g=__EXTRA.FG.cur;return g?{t:g.t,robber:g.robber,me:__MP.S.me,id:g.id}:null})));console.log('states',JSON.stringify(st));
const ri=st[0]&&st[0].robber===st[0].me?0:1,ci=1-ri;console.log('robber page',ri);
// cop walks next to robber
const rp=await P[ri].evaluate(()=>{const h=__wc.player.hum;return [h.x,h.z]});await P[ci].evaluate(([x,z])=>{const h=__wc.player.hum;h.x=x+2;h.z=z;h.y=__wc.groundY(h.x,z)},rp);
await P[0].waitForTimeout(8000);
console.log('after catch',JSON.stringify(await Promise.all(P.map(p=>p.evaluate(()=>({cur:!!__EXTRA.FG.cur,caught:__EXTRA.FG.me.caught||0,sc:window.__wcG().sc}))))));
await b.close();process.exit(0)})();
