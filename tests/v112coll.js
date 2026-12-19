// v112: collision + ground checks for the Even Yehuda bug list. node tests/v112coll.js [page]
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:800,height:450}});p.on('pageerror',e=>console.log('PAGEERR',e.message));
await p.goto('http://localhost:8080/'+(process.argv[2]||'index.html')+'?ey#test',{waitUntil:'domcontentloaded',timeout:180000});await p.waitForFunction(()=>window.__go,null,{timeout:300000});
await p.evaluate(()=>{__go(9);__wc.exitCar(true)});await p.waitForTimeout(3000);
const r=await p.evaluate(()=>{const W=__wc,PO=W.pushOut,G=W.groundY,M0=__EYMY0,MK=__EYMASK,o={};
  // 1. roundabout kerbs: car (r .9, y = asphalt) and walker (r .32, y+.1) pushed toward the island centre
  o.rbt=(__EYRBT||[]).slice(0,8).map(q=>{const[x,z,ri]=q,kx=x+ri+.2,kz=z,ya=M0(x+ri+1.1,z)+.07;const c=PO(kx,kz,.9,ya),cHit=c.hit;const h=PO(kx,kz,.32,ya+.1);return{ri,car:cHit,walk:h.hit,isle:+(G(x+ri*.3,z)-ya).toFixed(2)}});
  {const x=1757.5,z=-5222.5,ya=G(x+20,z);o.rbt66={sculpture:PO(x+.8,z,.32,G(x+.8,z)+.1).hit,ground:+(G(x+3,z)-ya).toFixed(2)}}
  // 2. Karaso: courtyard railing (gallery level), stair gaps at both ends of the street opening, walkable gallery
  const b=__KARB,[A0,A1,A2,A3]=b.pit;const mid=(a,c,t)=>[a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t];
  o.rail=[0,1,2].map(e=>{const a=b.pit[e],c=b.pit[e+1],m=mid(a,c,.5);return PO(m[0],m[1],.32,b.base+.1).hit});
  const ox=A0[0]-A3[0],oz=A0[1]-A3[1],LO=Math.hypot(ox,oz);let nx=-oz/LO,nz=ox/LO;const cx=(A1[0]+A2[0])/2,cz=(A1[1]+A2[1])/2;if((cx-A3[0])*nx+(cz-A3[1])*nz>0){nx=-nx;nz=-nz}
  o.gap=[1.1,LO-1.1].map(u=>{const x=A3[0]+ox*u/LO+nx*.15,z=A3[1]+oz*u/LO+nz*.15;return{blocked:PO(x,z,.32,b.pitS+.1).hit}});
  o.wallMid=PO(A3[0]+ox*.5+nx*.15,A3[1]+oz*.5+nz*.15,.32,b.pitS+.1).hit;
  {const g0=b.kG0;const q=g0[0],P0=b.P[0];o.gallery=+(G((q[0]*.3+A0[0]*.7),(q[1]*.3+A0[1]*.7))-b.base).toFixed(2)}
  // 3. ground vs drawn surface on the walk sidewalk / road
  o.lift=(__WALK.LMP||[]).slice(0,6).map(L=>{const x=L[0],z=L[1];return{m:MK(x,z)&3,d:+(G(x,z)-M0(x,z)).toFixed(3)}});
  o.wk=[__WALK.CAR.length,window.__WKPARKN];
  o.strip=window.__STRIPGY?'deck hook':'none';
  return o});console.log(JSON.stringify(r,null,1));await b.close()})();
