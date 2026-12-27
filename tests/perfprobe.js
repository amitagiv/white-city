// v150: the check to run after every update. Plays four scenes as one device and prints, per scene: CPU time per frame (median, 95 %, worst), draw calls and
// triangles per frame by render pass, bytes sent to the GPU per frame, the biggest objects, and the slowest game functions.
// The GPU work itself is skipped while measuring (the test box has no GPU), so CPU times are real; GPU load = calls + triangles + pixel passes.
// usage: D=ipad|phone|pc node tests/perfprobe.js [page] [seconds per scene=6]      env: LEVELS=auto,min,smooth,mid,top (levels of the Tab panel, each one in every scene)  BLOCK=regex of files not to load (a PC run needs BLOCK='models/[^c]|models/c[^a]|models/car_[^i]' on an 8 GB box)  EVAL=file.js (extra report)  SC=karaso,drive  TOP=14  PROF=1 (function list)  OUT=file.json
const {chromium,devices}=require('playwright');const fs=require('fs');
(async()=>{const page=process.argv[2]||'index.html',secs=+(process.argv[3]||6),D=process.env.D||'ipad',TOP=+(process.env.TOP||14);
const dev=D==='ipad'?devices['iPad Pro 11 landscape']:D==='phone'?devices['Pixel 7 landscape']:{viewport:{width:800,height:450}};
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-precise-memory-info']});
const ctx=await b.newContext(dev),p=await ctx.newPage();let ne=0;p.on('pageerror',e=>{if(!/uniform3fv|@@iterator/.test(e.message)&&ne++<4)console.log('PAGEERR',(e.stack||e.message).slice(0,420))});
await p.addInitScript(()=>{window.__NOGOV=1;const S=window.__PF={on:0,skip:1,c:0,t:0,up:0,upn:0,tex:0,fr:[],by:new Map(),ps:{},cur:null,link:0};
  const P=WebGL2RenderingContext.prototype,w=(n,f)=>{const o=P[n];P[n]=function(...a){return f.call(this,o,a)}};
  const dr=(n,tri)=>w(n,function(o,a){const k=tri(a);S.c++;S.t+=k;const q=S.cur;if(S.on&&q){q.c++;q.t+=k;const z=S.ps[q.ps]||(S.ps[q.ps]={c:0,t:0});z.c++;z.t+=k}if(!S.skip)return o.apply(this,a)});
  const n3=(m,n)=>m===4?n/3:0;dr('drawElements',a=>n3(a[0],a[1]));dr('drawArrays',a=>n3(a[0],a[2]));dr('drawElementsInstanced',a=>n3(a[0],a[1])*a[4]);dr('drawArraysInstanced',a=>n3(a[0],a[2])*a[3]);
  window.__MD=1;w('getExtension',function(o,a){const e=o.apply(this,a);if(!e||a[0]!=='WEBGL_multi_draw')return e;return{multiDrawElementsWEBGL(m,c,ci,t,f,fi,n){let k=0;for(let i=0;i<n;i++)k+=c[i]/3;S.c++;S.t+=k;const q=S.cur;if(S.on&&q){q.c++;q.t+=k;const z=S.ps[q.ps]||(S.ps[q.ps]={c:0,t:0});z.c++;z.t+=k}if(!S.skip)e.multiDrawElementsWEBGL(m,c,ci,t,f,fi,n)}}});
  w('bufferData',function(o,a){const x=a[1];S.up+=typeof x==='number'?x:x?x.byteLength:0;S.upn++;return o.apply(this,a)});
  w('bufferSubData',function(o,a){S.up+=a[4]?a[4]*a[2].BYTES_PER_ELEMENT:a[2].byteLength;S.upn++;return o.apply(this,a)});
  for(const n of['texImage2D','texSubImage2D'])w(n,function(o,a){S.tex++;return o.apply(this,a)});w('linkProgram',function(o,a){S.link++;return o.apply(this,a)});
  S.lk=[];for(const n of['getProgramInfoLog','getProgramParameter','getShaderInfoLog'])w(n,function(o,a){const t=performance.now(),r=o.apply(this,a),d=performance.now()-t;if(S.on&&d>4)S.lk.push([S.fr.length,d|0,S.who||'']);return r});// v158: shader programs that made a frame wait, and for which object
  const R=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>R(t=>{const a=performance.now(),c=S.c,k=S.t,u=S.up,x=S.tex,l=S.link;f(t);if(S.on&&S.c>c)S.fr.push([performance.now()-a,S.c-c,S.t-k,S.up-u,S.tex-x,S.link-l])})});
if(process.env.BLOCK){const R=new RegExp(process.env.BLOCK);await p.route('**/*',r=>R.test(r.request().url())?r.abort():r.continue())}
const t0=Date.now();await p.goto('http://localhost:8080/'+page+'?ey&nogov'+(process.env.Q||'')+'#test',{waitUntil:'domcontentloaded',timeout:400000});await p.waitForFunction(()=>window.__go,null,{timeout:400000});
const ready=(Date.now()-t0)/1000;
await p.evaluate(()=>{__go(9);const S=__PF,W=__wc,r=W.renderer,o=r.renderBufferDirect;W.game.hour=11;
  r.renderBufferDirect=function(cam,sc,g,m,ob,gr){if(S.on){const rt=r.getRenderTarget(),dp=m.isMeshDepthMaterial||m.isMeshDistanceMaterial,ps=dp?(rt&&rt.width===rt.height?'shadow':'depth'):!rt?'screen':rt.isWebGLCubeRenderTarget?'env':cam.isOrthographicCamera&&ob.geometry&&ob.geometry.attributes.position&&ob.geometry.attributes.position.count<7?'post':rt===((W.POST&&W.POST.rt)||0)?'main':m.isMeshNormalMaterial?'normals':'rt';
      let n=ob.name||(ob.userData&&ob.userData.n)||'';if(!n){let q=ob.parent;while(q&&!n&&q!==W.scene){n=q.name;q=q.parent}}const k=ps+' | '+(ob.isSkinnedMesh?'person ':ob.isInstancedMesh?'inst ':'')+(n||'#'+((g.index?g.index.count:g.attributes.position?g.attributes.position.count:0)/3|0)+'t '+(ob.isInstancedMesh?'':(ob.geometry.type||'')))+' | '+(m.name||m.type.replace('Mesh','').replace('Material',''));
      let e=S.by.get(k);if(!e)S.by.set(k,e={c:0,t:0,ps});S.cur=e;S.who=k+' '+(m.name||m.type)}const q=o.call(this,cam,sc,g,m,ob,gr);S.cur=null;return q}});
await p.waitForTimeout(12000);
const SC={karaso:{at:null,m:'walk'},drive:{st:'העצמאות',m:'drive'},mall:{at:[2822,-5706],m:'walk'},iris:{at:[1846,-5150],m:'walk'},home:{uv:[-.6,-6.2],m:'walk'}/* inside אירוס הארגמן 8 */},out={device:D,page,ready:+ready.toFixed(0),sc:{}};
for(const lv of(process.env.LEVELS||'').split(','))for(const n0 of(process.env.SC||'karaso,drive,mall,iris').split(',')){const n=n0;if(lv){await p.evaluate(l=>__PERF.preset(l),lv);console.log('-- level '+lv)}
  await p.evaluate(([n,s])=>{const W=__wc,h=W.player.hum;W.inp.k={};W.game.hour=11;if(W.player.car)W.exitCar(true);let x,z,yaw=0;if(s.st){const R=__EYR.filter(r=>r.n===s.st).sort((a,b)=>b.P.length-a.P.length)[0],i=Math.max(0,(R.P.length>>1)-1),q=R.P[i],e=R.P[i+1];x=q[0];z=q[1];yaw=Math.atan2(e[0]-x,e[1]-z)}else if(s.uv)[x,z]=H8O.frame(__EYC.BL[92]).toW(...s.uv);else if(s.at)[x,z]=s.at;else{const e=(window.__EYSPAWN&&__EYSPAWN())||[h.x,h.z];x=e.x??e[0];z=e.z??e[1]}
    h.x=x;h.z=z;h.y=W.groundY(x,z);h.vx=h.vz=h.vy=0;if(s.m==='drive'){const c=W.newCar('sedan',x,z,yaw,{keep:true});W.enterCar(c)}W.setCam(yaw,.15);window.__PFW=setInterval(()=>{W.inp.k.KeyW=true},100)},[n,SC[n]]);
  await p.waitForTimeout(7000);
  const cdp=process.env.PROF?await ctx.newCDPSession(p):null;if(cdp){await cdp.send('Profiler.enable');await cdp.send('Profiler.setSamplingInterval',{interval:200});await cdp.send('Profiler.start')}
  await p.evaluate(()=>{const S=__PF;S.fr=[];S.by.clear();S.ps={};S.on=1});await p.waitForTimeout(secs*1000);
  const r=await p.evaluate(()=>{const S=__PF,h=__wc.player.hum;S.on=0;clearInterval(window.__PFW);return{lk:S.lk.splice(0),fr:S.fr,by:[...S.by],ps:S.ps,heap:performance.memory.usedJSHeapSize/1e6|0,geo:__wc.renderer.info.memory.geometries,tx:__wc.renderer.info.memory.textures,pr:__wc.renderer.getPixelRatio(),pos:[h.x|0,h.z|0],hum:__wc.humansList.length,cars:__wc.cars.length}});
  if(!r.fr.length){console.log("no frames in "+n);continue}const N=r.fr.length,ms=r.fr.map(f=>f[0]).sort((a,b)=>a-b),av=i=>r.fr.reduce((s,f)=>s+f[i],0)/N,q=k=>+ms[Math.min(N-1,Math.floor(N*k))].toFixed(1);
  const o=out.sc[(lv?lv+' ':'')+n]={frames:N,ms50:q(.5),ms95:q(.95),max:q(1),calls:av(1)|0,ktri:av(2)/1e3|0,upKB:av(3)/1024|0,tex:+av(4).toFixed(1),links:r.fr.reduce((s,f)=>s+f[5],0),heap:r.heap,pr:r.pr,pos:r.pos,humans:r.hum,cars:r.cars,pass:Object.fromEntries(Object.entries(r.ps).map(([k,v])=>[k,[v.c/N|0,(v.t/N/1e3|0)+'k']]))};
  console.log('== '+n+' '+JSON.stringify(o));const L=(i)=>r.by.sort((a,b)=>b[1][i]-a[1][i]).slice(0,TOP).map(([k,v])=>'  '+String((v.c/N).toFixed(1)).padStart(7)+' calls '+String((v.t/N/1e3).toFixed(0)).padStart(6)+'k  '+k).join('\n');
  console.log(' most triangles\n'+L('t')+'\n most calls\n'+L('c'));
  if(r.lk.length)console.log(' shader waits [frame,ms,object]: '+r.lk.sort((a,b)=>b[1]-a[1]).slice(0,12).map(a=>a.join(' ')).join(' ; '));
  const bad=r.fr.map((f,i)=>[i,...f]).filter(f=>f[1]>ms[N>>1]*2.2).slice(0,8);if(bad.length)console.log(' stutters [frame,ms,calls,tris,bytes,tex,links]: '+bad.map(f=>f.map(v=>Math.round(v)).join(',')).join('  '));
  if(cdp){const{profile}=await cdp.send('Profiler.stop'),id=new Map(profile.nodes.map(n=>[n.id,n])),cn=new Map(),pa=new Map(),se=new Map(),inc=new Map();let tot=0;for(const s of profile.samples)cn.set(s,(cn.get(s)||0)+1);for(const n of profile.nodes)for(const c of n.children||[])pa.set(c,n.id);
    const key=n=>{const c=n.callFrame;return(/three/.test(c.url)?'[three] ':'')+(c.functionName||'(anon)')+(/three/.test(c.url)?'':':'+(c.lineNumber+1))};
    for(const[i,c]of cn){const k=key(id.get(i));se.set(k,(se.get(k)||0)+c);tot+=c;const sn=new Set();let x=i;while(x!==undefined){const k=key(id.get(x));if(!sn.has(k)){sn.add(k);inc.set(k,(inc.get(k)||0)+c)}x=pa.get(x)}}
    const f=(m,n,g)=>[...m].filter(([k])=>g(k)).sort((a,b)=>b[1]-a[1]).slice(0,n).map(([k,c])=>'  '+(c*.2/N).toFixed(2)+' ms/frame '+k).join('\n');console.log(' self\n'+f(se,26,k=>!/^\((idle|program)/.test(k))+'\n inclusive\n'+f(inc,45,k=>!/^\((root|program|idle)/.test(k)))}
}
if(process.env.EVAL)console.log(await p.evaluate(fs.readFileSync(process.env.EVAL,'utf8')));
if(process.env.OUT)fs.writeFileSync(process.env.OUT,JSON.stringify(out));console.log('SUM '+D+' ready '+ready.toFixed(0)+'s');await b.close()})();
