// v187: does "skip what stands behind houses" ever hide something you can see? Same view drawn with and without it, at random spots, pixel by pixel.
// D=ipad|pc N=16 SEED=1 node tests/occtest.js [page] ; worst views -> shots/occ_*.png (left with, right without)
const {chromium,devices}=require('playwright');const fs=require('fs');
(async()=>{const page=process.argv[2]||'index.html',D=process.env.D||'ipad',N=+(process.env.N||16),dev=D==='ipad'?devices['iPad Pro 11 landscape']:{};
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await(await b.newContext({...dev,viewport:{width:560,height:315},deviceScaleFactor:1})).newPage();
p.on('pageerror',e=>{if(!/uniform3fv|@@iterator/.test(e.message))console.log('ERR',e.message.slice(0,200))});
await p.addInitScript(()=>{window.__NOGOV=1;window.__MD=1;window.__SKIP=1;const P=WebGL2RenderingContext.prototype;for(const n of['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){const o=P[n];P[n]=function(...a){if(!window.__SKIP)return o.apply(this,a)}}
 const g=P.getExtension;P.getExtension=function(n){const e=g.call(this,n);return e&&n==='WEBGL_multi_draw'?{multiDrawElementsWEBGL(...q){if(!window.__SKIP)e.multiDrawElementsWEBGL(...q)}}:e}});
await p.route('**/*',r=>/models\/([^c]|c[^a]|car_[^ic])/.test(r.request().url())?r.abort():r.continue());
await p.goto('http://localhost:8080/'+page+'?ey&nogov&noclouds#test',{waitUntil:'domcontentloaded',timeout:200000});await p.waitForFunction(()=>window.__go,null,{timeout:200000});
await p.evaluate(()=>{__go(9);__wc.game.hour=11});await p.waitForTimeout(9000);let bad=0,sk=0;
for(let i=0;i<N;i++){const r=await p.evaluate(async([i,sd])=>{let s=sd*7919+i*104729;const R=()=>{s=(s*16807+11)%2147483647;return s/2147483647};R();R();const W=__wc,h=W.player.hum,L=__EYR.filter(r=>r.P.length>1&&/resid|tert|second|living|uncl/.test(r.cls)),q=L[R()*L.length|0],k=R()*(q.P.length-1)|0,yaw=R()*6.28;
  h.x=q.P[k][0]+(R()-.5)*8;h.z=q.P[k][1]+(R()-.5)*8;h.y=W.groundY(h.x,h.z);h.vx=h.vz=h.vy=0;h.h=yaw;W.setCam(yaw,i%4===3?.5:i%4===2?-.1:.12);
  for(let j=0;j<10;j++){W.step(.02);W.frame(1/60);await new Promise(f=>setTimeout(f,60))}
  const c=document.createElement('canvas');c.width=560;c.height=315;const g=c.getContext('2d',{willReadFrequently:true}),shot=o=>{__OCC.off=!o;window.__SKIP=0;W.frame(0);g.drawImage(W.renderer.domElement,0,0,560,315);window.__SKIP=1;const n=[__OCC.h,__OCC.t];return[g.getImageData(0,0,560,315).data,c.toDataURL('image/png'),n]};
  __OCC.off=false;window.__SKIP=0;W.frame(0);const A=shot(1),B=shot(0),C=shot(1);__OCC.off=false;let n=0,m=0;for(let t=0;t<A[0].length;t+=4){const f=(P,Q)=>Math.abs(P[t]-Q[t])+Math.abs(P[t+1]-Q[t+1])+Math.abs(P[t+2]-Q[t+2])>40;if(f(A[0],B[0])&&!f(A[0],C[0]))n++;if(f(A[0],C[0]))m++}
  return{n,m,x:h.x|0,z:h.z|0,yaw:+yaw.toFixed(2),h:A[2],a:A[1],b:B[1]}},[i,+(process.env.SEED||1)]);
 console.log(i,'pixels that differ',r.n,'noise',r.m,'hidden/asked',r.h.join('/'),'at',r.x,r.z,r.yaw);sk+=r.h[0];if(r.n>12){bad++;fs.writeFileSync(`shots/occ_${i}a.png`,Buffer.from(r.a.split(',')[1],'base64'));fs.writeFileSync(`shots/occ_${i}b.png`,Buffer.from(r.b.split(',')[1],'base64'))}}
console.log(bad?'LOOK AT '+bad+' views':'OK','of',N,'things skipped',sk);await b.close()})();
