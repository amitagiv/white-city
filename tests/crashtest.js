// node tests/crashtest.js [page] [query]: drives a car at 30, 60 and 100 km/h into several of each kind of thing in Even Yehuda and prints what happened to both
const {chromium}=require('playwright');const PG=process.argv[2]||'index.html',Q=process.argv[3]||'lite&ey',PORT=process.env.PORT||8080;
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:320,height:200}});p.on('pageerror',e=>console.log('ERR',(e.stack||e.message).slice(0,400)));p.on('console',m=>{if(/v161|CRW|rails/.test(m.text()))console.log(m.text())});
await p.route('**/*',r=>/rb\/|models\//.test(r.request().url())?r.abort():r.continue());await p.goto('http://localhost:'+PORT+'/'+PG+'?'+Q+'#test',{timeout:300000,waitUntil:'commit'});await p.waitForFunction(()=>window.__go,null,{timeout:300000});
await p.evaluate(()=>{__go(9);window.requestAnimationFrame=()=>0});
const r=await p.evaluate(()=>{const W=__wc,h=W.player.hum,out=[],T={};W.game.mode='play';W.player.car=null;
  const seen=new Set(),add=(k,x,z,q)=>{(T[k]=T[k]||[]).push([x,z,q])};for(const c of W.cells.values()){for(const q of c.o||[])if(!seen.has(q)){seen.add(q);if(q.k){const s=q.k.k==='bay'?(q.k.lo-q.k.g>.55?'wall':'fence_'+(q.k.f||'?')):q.k.k;add(s,q.cx,q.cz,q)}else if(q.bi!==undefined)add('building',q.cx,q.cz,q)}}
  for(const S of __LODI.SETS){const n=S.o.name||'';if(!/^(lamp_(modern|green|walk|led|median)|traffic_light|crossing_pole|sign_pole|bench_(wood|green)|hydrant|trash_bag|elec_cabinet|recycling_point)$/.test(n))continue;for(let i=0;i<S.n;i++)add(n,S.M[i*16+12],S.M[i*16+14],null)}
  for(const t of __TRS)if(t.x>600&&t.x<3400&&t.z>-7800&&t.z<-3000)add(t.s<.62?'tree_small':'tree',t.x,t.z,null);
  const c=W.newCar('sedan',h.x,h.z,0,0xffffff);c.driver={};const ty=c.t;let sd=1;const R=()=>(sd=sd*16807%2147483647)/2147483647;
  for(const k in T){const L=T[k];for(const v of[8.3,16.7,27.8]){const res={kind:k,n:L.length,kmh:Math.round(v*3.6),runs:0,gave:0,held:0,miss:0,after:[],recs:{},nan:0,maxY:0};
      for(let tr=0;tr<500&&res.runs<6;tr++){const[x,z,q]=L[Math.floor(R()*L.length)];let a=q?Math.atan2(-q.sa,q.ca)+(R()<.5?0:Math.PI)+(R()-.5)*.5:R()*6.28,ok=true;const D=9,dx=Math.sin(a),dz=Math.cos(a),y=W.groundY(x-dx*3,z-dz*3);
        const w=q?Math.max(q.hd,.1):.3;for(let d=D+2;d>3.1+w;d-=.7){const X=x-dx*d,Z=z-dz*d;if(Math.abs(W.groundY(X,Z)-y)>.8||W.pushOut(X,Z,1,W.groundY(X,Z)+.5).hit){ok=false;break}}if(!ok)continue;
        const sx=x-dx*(D-1),sz=z-dz*(D-1);h.x=sx;h.z=sz;h.y=W.groundY(sx,sz);W.syncFocus();Object.assign(c,{x:sx,z:sz,h:a,y:h.y,vx:dx*v,vz:dz*v,vy:0,yaw:0,spin:0,steer:0,throttle:0,hp:1e6,dead:false,burn:0,onG:true,sleep:false,inT:0,inS:0,inH:false,pitch:0,roll:0,air:0});
        const n0=__CRW.REC.length;let touched=false,vb=v,va=v,min=v;for(let t=0;t<1.5;t+=1/60){const s0=Math.hypot(c.vx,c.vz);W.stepCar(c,1/60);__CRW.update(1/60);c.hp=1e6;const s1=Math.hypot(c.vx,c.vz);if(s1<s0-.35&&!touched){touched=true;vb=s0;va=s1}if(!isFinite(c.x+c.y+c.z+s1))res.nan++;res.maxY=Math.max(res.maxY,c.y-h.y)}
        for(let t=0;t<2;t+=1/60)__CRW.update(1/60);if(!touched&&__CRW.REC.length===n0){res.miss++;res.runs++;continue}res.runs++;const past=(c.x-x)*dx+(c.z-z)*dz>1;past?res.gave++:res.held++;res.after.push(Math.round(Math.hypot(c.vx,c.vz)*3.6));for(const e of __CRW.REC.slice(n0)){const t=e.kind.replace(/[-\d_].*/,'')+(e.fell?'F':'')+(e.H.length?'H':'')+(e.B.length?'B':'')+(e.S.length?'S':'');res.recs[t]=(res.recs[t]||0)+1}
        if(__CRW.REC.length>__CRW.CAP)res.over=1;__CRW.undoAll()}
      out.push(res)}}
  let off=0;for(const c of W.cells.values())for(const q of c.o||[])if(q.off&&q.k)off++;out.push({kind:'left broken after reset',off,sw:__CRW.SW.length,body:__CRW.BODY.length});return out});
for(const q of r)console.log(JSON.stringify(q));await b.close()})();
