// What opening the game does to a PC: download, page memory, graphics memory, bytes sent to the graphics card, long freezes, frames per second asked for.
// Draw calls are skipped (the test box has no GPU), uploads are real. usage: node tests/pcopen.js [page+query] [seconds=100]   env GL="renderer name" fakes the card, WARN prints page logs
const {chromium}=require('playwright'),{execSync}=require('child_process');
(async()=>{const page=process.argv[2]||'index.html',secs=+(process.argv[3]||100);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-precise-memory-info']});
const ctx=await b.newContext({viewport:{width:1280,height:720}}),p=await ctx.newPage(),cdp=await ctx.newCDPSession(p);let dl=0,nf=0;await cdp.send('Network.enable');cdp.on('Network.loadingFinished',e=>{dl+=e.encodedDataLength;nf++});
p.on('pageerror',e=>{if(!/uniform3fv/.test(e.message))console.log('PAGEERR',e.message.slice(0,200))});if(process.env.WARN)p.on('console',m=>console.log('LOG',m.text().slice(0,160)));
await p.addInitScript(()=>{Element.prototype.requestPointerLock=function(){}});// a windowless Chrome floods the page with thousands of fake mouse events a second while the mouse is locked: a test-box effect that hid the real numbers
await p.addInitScript(gl=>{const S=window.__PO={tex:0,texN:0,texUp:0,buf:0,bufUp:0,dr:0,fr:0,ras:0,long:[],fz:0};const P=WebGL2RenderingContext.prototype,w=(n,f)=>{const o=P[n];P[n]=function(...a){return f.call(this,o,a)}};
  const size=new WeakMap();let cur=null;const curT={};w('bindTexture',function(o,a){curT[a[0]]=a[1];return o.apply(this,a)});
  const T=(t,by)=>{S.texUp+=by;const x=curT[t]||curT[34067];if(!x)return;const k=size.get(x)||{m:{}};size.set(x,k);return k};
  w('texImage2D',function(o,a){let W,H;if(a.length>=9){W=a[3];H=a[4]}else{const s=a[5];W=s&&(s.width||s.videoWidth)||0;H=s&&s.height||0}const by=W*H*4,cube=a[0]>=34069&&a[0]<=34074,k=T(cube?34067:a[0],by);if(k){const q=a[0]+'_'+a[1];S.tex+=by*1.33-(k.m[q]||0);k.m[q]=by*1.33;k.id=k.id||++S.texN}return o.apply(this,a)});
  w('texSubImage2D',function(o,a){S.texUp+=1;return o.apply(this,a)});w('deleteTexture',function(o,a){const k=a[0]&&size.get(a[0]);if(k){for(const q in k.m)S.tex-=k.m[q];S.texN--;size.delete(a[0])}return o.apply(this,a)});
  const bz=new WeakMap();let cb={};w('bindBuffer',function(o,a){cb[a[0]]=a[1];return o.apply(this,a)});w('bufferData',function(o,a){const n=typeof a[1]==='number'?a[1]:a[1]?a[1].byteLength:0,x=cb[a[0]];S.bufUp+=n;if(x){S.buf+=n-(bz.get(x)||0);bz.set(x,n)}return o.apply(this,a)});w('bufferSubData',function(o,a){S.bufUp+=a[4]?a[4]*a[2].BYTES_PER_ELEMENT:a[2].byteLength;return o.apply(this,a)});w('deleteBuffer',function(o,a){if(a[0]&&bz.has(a[0])){S.buf-=bz.get(a[0]);bz.delete(a[0])}return o.apply(this,a)});
  for(const n of['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])w(n,function(){S.dr++});
  if(gl){w('getParameter',function(o,a){return a[0]===37446||a[0]===7937?gl:o.apply(this,a)})}
  const R=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>R(t=>{S.ras++;const d=S.dr,a=performance.now();f(t);const e=performance.now()-a;if(S.dr>d+50)S.fr++;if(e>250)S.long.push([Math.round(a/1000),Math.round(e)])})},process.env.GL||'');
const rss=()=>{try{return execSync("ps -eo rss,args | awk '/type=renderer/ {r+=$1} /type=gpu/ {g+=$1} END {print int(r/1024)\" \"int(g/1024)}'").toString().trim().split(' ').map(Number)}catch(e){return[0,0]}};
const t0=Date.now();p.goto('http://localhost:8080/'+page,{waitUntil:'commit',timeout:120000}).catch(()=>{});let pk=0,last=0,lf=0,clicked=0;
while(Date.now()-t0<secs*1000){await new Promise(s=>setTimeout(s,Math.max(1,+process.env.STEP||8)*1000));const[r,g]=rss();pk=Math.max(pk,r+g);
  const q=await Promise.race([p.evaluate(()=>({...__PO,long:__PO.long.length,h:performance.memory.usedJSHeapSize,st:!!window.__wcStarted,pr:(document.getElementById('view')||{}).width,md:window.__WCPERF?JSON.stringify(__WCPERF):''})),new Promise(s=>setTimeout(()=>s(null),2500))]).catch(()=>null),t=((Date.now()-t0)/1000).toFixed(0);
  if(!q){console.log(t+'s busy  page '+r+' MB gpu '+g+' MB  down '+(dl/1e6|0)+' MB');continue}
  console.log(`${t}s page ${r} gpu ${g} | heap ${q.h/1e6|0} | tex ${q.tex/1e6|0} MB (${q.texN}) sent ${q.texUp/1e6|0} | buf ${q.buf/1e6|0} sent ${q.bufUp/1e6|0} | down ${dl/1e6|0} MB/${nf} | frames +${q.fr-lf} | freezes ${q.long} | w ${q.pr} ${q.md}`);lf=q.fr;
  if(q.st&&!clicked){clicked=1;await p.evaluate(()=>document.getElementById('bstart').click()).catch(()=>{});console.log('  -- start pressed')}}
const l=await Promise.race([p.evaluate(()=>__PO.long),new Promise(s=>setTimeout(()=>s([]),4000))]);console.log('peak page+gpu '+pk+' MB; freezes [s,ms]: '+JSON.stringify(l.slice(0,40)));await b.close()})();
