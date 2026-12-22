// Drives a car over every drivable road of Even Yehuda and up over the kerbs, and reports where it stops.
// A stop is legitimate only when something taller than 0.5 m (wall, tree, pole, building) stands in front.
// usage: node tests/drivetest.js [page] [query]   (python serve.py must be running)
const {chromium}=require('playwright');const PG=process.argv[2]||'index.html',Q=process.argv[3]||'lite&ey';
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:320,height:200}});
p.on('pageerror',e=>console.log('ERR',e.message.slice(0,200)));await p.goto('http://localhost:8080/'+PG+'?'+Q+'#test',{timeout:300000,waitUntil:'commit'});await p.waitForFunction(()=>window.__go,null,{timeout:300000});
await p.evaluate(()=>{__go(9);window.requestAnimationFrame=()=>0});
const r=await p.evaluate(()=>{const W=__wc,R=__EYR.filter(r=>!/foot|path|steps|cycle|track|pedest/.test(r.c)&&r.w>=5),c=W.newCar('sedan',R[0].P[0][0],R[0].P[0][1],0,0xffffff);c.driver={};
  const solid=(x,z,y,rad)=>{const q=W.pushOut(x,z,rad,y+.55);return q.hit};
  const out={lane:0,laneStop:0,laneAt:[],kerb:0,kerbStop:0,kerbAt:[],tall:0,maxJump:0,onRoad:0,onRoadAt:[]};
  const run=(x,z,h,v,T,steer)=>{Object.assign(c,{x,z,h,y:W.groundY(x,z),vx:Math.sin(h)*v,vz:Math.cos(h)*v,vy:0,yaw:0,spin:0,steer:0,throttle:1,hp:1e6,dead:false,burn:0,onG:true,sleep:false,inT:1,inS:0,inH:false,pitch:0,roll:0,air:0});c.t.__h=c.t.hp;
    let low=0,px=x,pz=z,py=c.y;for(let t=0;t<T;t+=1/30){const f0=Math.hypot(c.vx,c.vz);W.stepCar(c,1/30);c.hp=1e6;out.maxJump=Math.max(out.maxJump,Math.abs(c.y-py)/(1+Math.hypot(c.x-px,c.z-pz)));px=c.x;pz=c.z;py=c.y;
      const f1=Math.hypot(c.vx,c.vz);if(f1<f0*.6&&f0>2||f1<.6)return t}return -1};
  const near=()=>{for(let o=-2;o<=3.2;o+=.4)if(solid(c.x+Math.sin(c.h)*o,c.z+Math.cos(c.h)*o,W.groundY(c.x,c.z),1.35))return true;return false};
  // tall solids that stand on the asphalt itself, in front of a car in its lane
  const road=()=>{const y=W.groundY(c.x,c.z)+.55;let best=null;for(let a=Math.floor((c.x-5)/32);a<=Math.floor((c.x+5)/32);a++)for(let b=Math.floor((c.z-5)/32);b<=Math.floor((c.z+5)/32);b++){const g=W.cells.get(W.ck(a,b));if(!g)continue;
      const t=(k,q,x,z,h)=>{const d=Math.hypot(x-c.x,z-c.z);if(d<4.2&&h>y&&__PAVE(x,z)===1&&(!best||d<best[0]))best=[d,k,+x.toFixed(1),+z.toFixed(1),+(h-y+.55).toFixed(2),q.r||[+q.hw.toFixed(2),+q.hd.toFixed(2)]]};
      for(const q of g.c)t('c',q,q.x,q.z,q.h);if(g.o)for(const q of g.o){if(q.off)continue;for(const u of[-1,-.5,0,.5,1])t('o',q,q.cx+(q.hw>q.hd?u*q.hw*q.ca:-u*q.hd*q.sa),q.cz+(q.hw>q.hd?u*q.hw*q.sa:u*q.hd*q.ca),q.h)}}return best};
  let k=0;for(const r of R){for(let i=0;i<r.P.length-1;i++){const a=r.P[i],e=r.P[i+1],L=Math.hypot(e[0]-a[0],e[1]-a[1]);if(L<14)continue;const dx=(e[0]-a[0])/L,dz=(e[1]-a[1])/L,h=Math.atan2(dx,dz);
    for(const s of[1,-1]){const hh=s>0?h:h+Math.PI,o=r.w/4,st=s>0?a:e,x=st[0]+dx*s*2-dz*o*s,z=st[1]+dz*s*2+dx*o*s;out.lane++;const v=Math.min(24,L*.8);if(run(x,z,hh,v,Math.min(3,(L-7)/v))>=0){const q=road();if(q){out.onRoad++;out.onRoadAt.push(q)}if(near())out.tall++;else{out.laneStop++;if(out.laneAt.length<14)out.laneAt.push([Math.round(c.x),Math.round(c.z)])}}}
    if(L>20){for(const s of[1,-1]){const m=L*(.3+.4*((k*7)%10)/10),x=a[0]+dx*m,z=a[1]+dz*m;k++;out.kerb++;if(run(x,z,h+s*.7,5,1.6)>=0){if(near())out.tall++;else{out.kerbStop++;if(out.kerbAt.length<14)out.kerbAt.push([Math.round(c.x),Math.round(c.z)])}}}}}}
  return out});const u=[...new Map(r.onRoadAt.map(q=>[q[2]+','+q[3],q])).values()];r.onRoadAt=u.length;console.log(PG,JSON.stringify(r));for(const q of u.slice(0,70))console.log(JSON.stringify(q));await b.close()})();
