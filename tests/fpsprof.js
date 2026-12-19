// CPU profile of gameplay: 'walk', 'drive' (city traffic) or 'fly' (jet over the city). Prints frames, the slowest JS
// functions by self time and by inclusive time (game code only; three.js internals grouped).
// usage: node tests/fpsprof.js drive [page] [seconds=8]
const {chromium}=require('playwright');
(async()=>{const mode=process.argv[2]||'drive',page=process.argv[3]||'index.html',secs=+(process.argv[4]||8);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:480,height:300}});p.on('pageerror',e=>{if(!/uniform3fv|@@iterator/.test(e.message))console.log('PAGEERR',e.message)});
await p.goto('http://localhost:8080/'+page+(process.env.EY?'?ey':'')+'#test',{waitUntil:'domcontentloaded',timeout:300000});await p.waitForFunction(()=>window.__go,null,{timeout:300000});
if(process.env.EY)await p.evaluate(()=>{const R=__EYR.find(r=>r.n==='העצמאות'),q=R.P[Math.floor(R.P.length/2)];window.__EYPROF=q});
await p.evaluate(m=>{__go(9);const W=__wc;W.exitCar(true);W.game.hour=11;const h=W.player.hum,E=window.__EYPROF,X=E?E[0]:-60,Z=E?E[1]:40;h.x=X;h.z=Z;h.y=W.groundY(X,Z);
  if(m==='drive'){const c=W.newCar('sedan',X,Z+6,0,{keep:true});W.enterCar(c);W.inp.k.KeyW=true}
  if(m==='fly'){const V=__veh.J0;__veh.enter(V);V.x=0;V.z=0;V.y=300;V.spd=180;W.inp.k.ShiftLeft=true}
  if(m==='walk')W.inp.k.KeyW=true},mode);
await p.waitForTimeout(6000);
const cdp=await p.context().newCDPSession(p);await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:250});await cdp.send('Profiler.start');
await p.evaluate(()=>{window.__fr=0;const g=()=>{window.__fr++;requestAnimationFrame(g)};requestAnimationFrame(g)});
await p.waitForTimeout(secs*1000);const {profile}=await cdp.send('Profiler.stop');
const fr=await p.evaluate(()=>window.__fr);
const byId=new Map(profile.nodes.map(n=>[n.id,n]));const cnt=new Map();for(const s of profile.samples)cnt.set(s,(cnt.get(s)||0)+1);
const key=n=>{const cf=n.callFrame,f=cf.url.split('/').pop()||'';return (f==='three.min.js'?'[three] ':'')+(cf.functionName||'(anon)')+(f==='three.min.js'?'':' :'+cf.lineNumber)};
const self=new Map();let tot=0;for(const[id,c]of cnt){const k=key(byId.get(id));self.set(k,(self.get(k)||0)+c);tot+=c}
const par=new Map();for(const n of profile.nodes)for(const c of(n.children||[]))par.set(c,n.id);
const inc=new Map();for(const[id,c]of cnt){const seen=new Set();let x=id;while(x!==undefined){const k=key(byId.get(x));if(!seen.has(k)){seen.add(k);inc.set(k,(inc.get(k)||0)+c)}x=par.get(x)}}
const ms=c=>(c*.25|0)+'ms';
console.log(JSON.stringify({mode,page,frames:fr,secs,profiledMs:tot*.25|0}));
console.log('--- self');console.log([...self].sort((a,b)=>b[1]-a[1]).slice(0,25).map(([k,c])=>ms(c)+' '+k).join('\n'));
console.log('--- inclusive (game code)');console.log([...inc].filter(([k])=>!/^\[three\]|^\((root|program|idle|garbage)/.test(k)).sort((a,b)=>b[1]-a[1]).slice(0,35).map(([k,c])=>ms(c)+' '+k).join('\n'));
await b.close()})();
