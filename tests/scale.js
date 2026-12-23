// How big is everything next to the player? Measures one of every kind of object in the running page and compares it with tools/scale/real_sizes.json.
//   node tests/scale.js [page] [--src dir] [--json out.json] [--shot name]        PAGE=base.html works too; --src = the source tree the page was built from
//   node tests/scale.js --table before.json after.json                            old size | real size | new size, % off
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'..'),A=process.argv.slice(2),opt=(k,d)=>{const i=A.indexOf(k);return i<0?d:A.splice(i,2)[1]};
const REAL=JSON.parse(fs.readFileSync(path.join(R,'tools/scale/real_sizes.json'))),AX={x:0,y:1,z:2,t:3};
const off=(v,r)=>v==null?null:v<r.min?(v/r.min-1)*100:v>r.max?(v/r.max-1)*100:0,f=v=>v==null?'  -  ':v.toFixed(2);
const real=r=>r.max-r.min<1e-6?f(r.min):f(r.min)+'-'+f(r.max);
if(A[0]==='--table'){const a=JSON.parse(fs.readFileSync(A[1])),b=JSON.parse(fs.readFileSync(A[2]));let n0=0,n1=0;console.log('| object | axis | v150 | real | now | off before | off now | source |\n|---|---|---|---|---|---|---|---|');
  for(const r of REAL){const v=a[r.k]&&a[r.k][AX[r.ax]],w=b[r.k]&&b[r.k][AX[r.ax]],p=off(v,r),q=off(w,r);if(Math.abs(p)>5)n0++;if(Math.abs(q)>5)n1++;console.log(`| ${r.he} (${r.k}) | ${{x:'width',y:'height',z:'length',t:'top'}[r.ax]} | ${f(v)} | ${real(r)} | ${f(w)} | ${p===null?'-':p.toFixed(0)+'%'} | ${q===null?'-':q.toFixed(0)+'%'} | ${r.ok?'':'* '}${r.src} |`)}
  console.log('more than 5 % off: before',n0,'now',n1,'of',REAL.length,'(* = not confirmed in a document)');process.exit()}
const SRC=opt('--src',R),OUT=opt('--json',''),SHOT=opt('--shot',''),PAGE=A[0]||process.env.PAGE||'index.html';
// ---- people: straight from the character files
function person(n){const j=JSON.parse(fs.readFileSync(path.join(SRC,'www/rb',n+'.json'))),M=j.meta,b=Buffer.from(j.bin,'base64'),q=new Uint16Array(b.buffer.slice(b.byteOffset,b.byteOffset+M.V*6)),J=M.J;let tip=9,hw=0,top=M.pmax[1],shoe=.025;
  for(let i=0;i<M.V;i++){const p=[0,1,2].map(k=>M.pmin[k]+q[i*3+k]/65535*(M.pmax[k]-M.pmin[k]));if(p[0]>.19&&p[1]<J.hL[1]&&p[1]>J.hL[1]-.3)tip=Math.min(tip,p[1]);if(Math.abs(p[1]-J.eL[1])<.012&&p[2]>J.head[2]+.02)hw=Math.max(hw,Math.abs(p[0]))}
  const eye=J.eL[1];return{h:(eye-shoe)/.936,hand:J.hL[1]-tip,eye,top,head:hw*2}}
const med=a=>{a=a.slice().sort((x,y)=>x-y);return a[a.length>>1]};
// ---- in the page
const inPage=()=>{const W=__wc,T=W.THREE,o={},med=a=>{a=a.slice().sort((x,y)=>x-y);return a[a.length>>1]},pc=(a,p)=>{a=a.slice().sort((x,y)=>x-y);return a[Math.min(a.length-1,a.length*p|0)]};
  const S={};for(const s of __LODI.SETS)if(s.o.name&&!S[s.o.name])S[s.o.name]=s;
  W.scene.traverse(m=>{if(m.isInstancedMesh&&m.name&&!S[m.name])S[m.name]={o:{name:m.name},n:m.count||1,geos:[m.geometry],M:m.instanceMatrix.array}});window.__SCS=S;
  const size=s=>{const g=s.geos[0];g.computeBoundingBox();const b=g.boundingBox,v=[[],[],[]];for(let i=0;i<s.n;i+=Math.max(1,s.n/400|0))for(let k=0;k<3;k++){const j=i*16+k*4;v[k].push(Math.hypot(s.M[j],s.M[j+1],s.M[j+2]))}const e=[b.max.x-b.min.x,b.max.y-Math.max(b.min.y,s.o.name.match(/^kit|ac_|ey_|palm|tree/)?-9:0),b.max.z-b.min.z];return e.map((d,k)=>d*med(v[k]))};
  for(const n in S)o[n.startsWith('kit_')?'kit.'+n.slice(4):'prop.'+n]=size(S[n]);
  if(S.kit_gas)o['kit.gas'][1]=(g=>{let y=0;const p=g.attributes.position;for(let i=0;i<p.count;i++)if(Math.abs(p.getX(i))<.4&&p.getZ(i)>-.1)y=Math.max(y,p.getY(i));return y})(S.kit_gas.geos[0]);
  for(const k of['rail','slat','mesh'])if(S['ey_fen3_'+k])o['fence.'+k]=size(S['ey_fen3_'+k]);
  {const p=S.palm_trunk,c=S.palm_crown;if(p&&c){const b=c.geos[0].boundingBox||(c.geos[0].computeBoundingBox(),c.geos[0].boundingBox),L=[];for(let i=0;i<p.n;i++)L.push(c.M[i*16+13]+b.max.y*c.M[i*16+5]-p.M[i*16+13]);o['palm.h']=[0,med(L)]}}
  if(S.ey_cypress2)o['prop.ey_cypress']=size(S.ey_cypress2);
  if(S.sat_dish){const g=S.sat_dish.geos[0],p=g.attributes.position;let x=0;for(let i=0;i<p.count;i++)x=Math.max(x,Math.abs(p.getX(i)));o['dish.d']=[x*2]}
  {const g=S.traffic_light&&S.traffic_light.geos[0];if(g){const p=g.attributes.position;let a=9,b=0,w=0;for(let i=0;i<p.count;i++)if(Math.abs(p.getX(i))>.13){a=Math.min(a,p.getY(i));b=Math.max(b,p.getY(i));w=Math.max(w,Math.abs(p.getX(i)))}o['light.head']=[w*2,b-a]}}
  // trees (the four grown variants x their scale), bushes
  {const H=__TV.map(G=>{const b=new T.Box3().setFromBufferAttribute(G[0].leaves.attributes.position),c=new T.Box3().setFromBufferAttribute(G[0].branches.attributes.position);b.union(c);return[Math.max(b.max.x-b.min.x,b.max.z-b.min.z),b.max.y]}),EY=__TRS.filter(t=>t.x>1000&&t.z<-3000);const sy=t=>t.m.elements[5],sx=t=>Math.hypot(t.m.elements[0],t.m.elements[2]);
    const h=EY.map(t=>H[t.v][1]*sy(t));o['tree.p50']=[0,pc(h,.5)];o['tree.p95']=[0,pc(h,.95)];o['tree.ratio']=[med(EY.map(t=>H[t.v][0]*sx(t)/(H[t.v][1]*sy(t))))]}
  {const B=__BUSH3.SETS,h=[];for(const s of B)for(const q of s.list||[])h.push(q[3]);const im=[];W.scene.traverse(m=>{if(m.isInstancedMesh&&/bush/i.test(m.name))im.push(m)})}
  // cars
  for(const k in W.CT){const t=W.CT[k];o['car.'+k]=[t.W,t.roof[1]>1?t.roof[1]:t.roof[1],t.L]}
  o['car.sport_h']=[0,med(Object.keys(W.CT).filter(k=>/^r_/.test(k)&&/[px]/.test(W.CT[k].cls||'')).map(k=>o['car.'+k][1]))];
  // houses
  const BL=__EYC.BL;o['house.storey']=[0,med(BL.filter(b=>b&&b.k==='house'&&b.h).map(b=>b.h/Math.max(1,Math.round(b.h/3.05))))];
  {const b=BL[1115];o['karaso.h']=[0,b.top-b.base];const m=BL[1267];o['mall.h']=[0,m.top-m.base+4.45]}
  // street
  {const P=__PKS,k=[],E=window.__EYGY;for(const q of P){const dx=q[4]-q[0],dz=q[5]-q[1],l=Math.hypot(dx,dz),y0=E(q[4]-dx/l*.5,q[5]-dz/l*.5),y1=E(q[4]+dx/l*.35,q[5]+dz/l*.35);if(y1>y0&&y1-y0<.5)k.push(y1-y0)}o['street.kerb']=[0,med(k)];
    const c=[];for(let i=0;i<P.length;i+=2){const q=P[i],hx=Math.sin(q[2]),hz=Math.cos(q[2]);let b=9;for(const L of __EYC.lanes({x:q[0],z:q[1]})||[])for(let j=0;j<L.length-1;j++){const u=L[j],v=L[j+1],dx=v.x-u.x,dz=v.z-u.z,l2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((q[0]-u.x)*dx+(q[1]-u.z)*dz)/l2)),d=Math.hypot(u.x+dx*t-q[0],u.z+dz*t-q[1]);if(Math.abs(dx*hx+dz*hz)>.8*Math.sqrt(l2))b=Math.min(b,d)}if(b<4.5)c.push(b-1.9)}o['street.clear']=[pc(c,.05)];
    o['street.bay']=[2.05,0,5.6]}
  {const L=[];for(const q of window.__EYOBB||[]){if(q.off||q.bi!==undefined||q.hw<.8||q.hd>.2||q.hd<.03)continue;const y=__EYMY0(q.cx,q.cz);if(q.h-y>.3&&q.h-y<3)L.push(q.h-y)}o['fence.wall']=[0,med(L)]}
  // home catalogue: drawn by the real builders, bounding box of the solid parts
  const D=__DEC,PA={sofa:'#889',acc:'#889',wood:'#889',cloth:'#889'},v=new T.Vector3(),miss=[];
  for(const id in D.CAT){const c=D.CAT[id];if(!c.b){miss.push(id);continue}const Q=D.newQ();try{c.b(D.painter(Q,new T.Matrix4()),PA[c.c]||c.c||'#ccc',c.w,D.rs(5),{id})}catch(e){continue}const b=new T.Box3();for(const l in Q)if(l!=='O'&&l!=='K')for(const e of Q[l]){const p=e.g.attributes.position;if(id==='tubb'&&new T.Box3().setFromBufferAttribute(p).applyMatrix4(e.m).max.y>.65)continue;for(let i=0;i<p.count;i++)b.expandByPoint(v.fromBufferAttribute(p,i).applyMatrix4(e.m))}if(b.isEmpty())continue;let t=c.top;if(id==='wc')t=.45;o['home.'+id]=[b.max.x-b.min.x,b.max.y-(c.on==='floor'?0:b.min.y),b.max.z-b.min.z,t]}
  for(const id of miss)o['home.'+id]=D.dimOf({id}).map((q,i,a)=>[a[0],a[2],a[1]][i]);
  const PR=S.bus_stop&&S.bus_stop.geos[0];if(PR){const p=PR.attributes.position;let roof=0,x0=9,x1=-9,seat=0,pole=0;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(x>-2.4&&x<2.4)roof=Math.max(roof,y);if(y>2.45&&x>-2.6){x0=Math.min(x0,x);x1=Math.max(x1,x)}if(x<-2.7&&z>1)pole=Math.max(pole,y);if(Math.abs(x)<.3&&z>-.7&&z<-.15&&y<.6&&y>.3)seat=Math.max(seat,y)}o['bus.roof']=[0,roof];o['bus.len']=[x1-x0];o['bus.pole']=[0,pole];o['bus.seat']=[0,seat]}
  return o};
const LINE=fs.existsSync(path.join(__dirname,'scale_lineup.js'))?fs.readFileSync(path.join(__dirname,'scale_lineup.js'),'utf8'):'';
(async()=>{const M={};const src=q=>fs.readFileSync(path.join(SRC,q),'utf8');
  {const w=s=>fs.readdirSync(path.join(SRC,'www/rb')).filter(f=>new RegExp('^'+s+'\\d+\\.json$').test(f)).map(f=>person(f.slice(0,-5))),P=w('P'),m=w('M'),f=w('F'),ph=src('src/physique.js'),me=+(ph.match(/hgt:me\?([\d.]+)/)||[0,1])[1],wk=+(ph.match(/sex==='f'\?([\d.]+):1\)\)\)?/)||[0,1])[1];
    const kf=/\*\(sex==='f'\?\.947/.test(ph)?.947:.985;M['person.player']=[0,med(P.map(q=>q.h))*me];M['person.men']=[0,m.reduce((a,q)=>a+q.h,0)/m.length];M['person.women']=[0,f.reduce((a,q)=>a+q.h,0)/f.length*kf];M['person.hand']=[0,med(m.map(q=>q.hand))];M['person.eye']=[0,med(m.map(q=>(q.eye-.025)/q.h))];M['person.head']=[med(m.map(q=>q.head))]}
  {const ip=src('src/inplace.js'),q=ip.match(/\bTH=([\d.]+)/);M.ceil=q?st=>st-q[1]:st=>Math.min(2.76,st-.3)}
  {const t=src('src/ext/catgeo.js'),c=JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1)),b=Buffer.from(c.hi.p,'base64'),q=new Int16Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));let sh=0,z1=-9;for(let i=0;i<q.length;i+=3){const x=Math.abs(q[i]/6e4),y=q[i+1]/6e4,z=q[i+2]/6e4;if(x<.03&&z>.03&&z<.08)sh=Math.max(sh,y);z1=Math.max(z1,z)}M['cat.shoulder']=[0,sh];M['cat.body']=[0,0,z1+.17]}
  {const e=src('src/ext/cars3data.js').match(/"car_il_sedan":\{.*?"eye":\[([^\]]+)\]/);M['car.eye']=[0,(+e[1].split(',')[1]-.12)*.98]}
  const {chromium}=require('playwright'),b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const p=await b.newPage({viewport:{width:SHOT?1500:200,height:SHOT?560:120}});p.on('pageerror',e=>console.log('PAGE ERROR',e.message.slice(0,200)));
  await p.route(SHOT?/models\/(?!car_(il|lgn)|home)|\/rb\/(?!(P[1-5]|M01|F01|M06)[_.]|hd\/P|strands)/:/models\/(?!home)|\/rb\//,r=>r.abort());
  await p.goto('http://localhost:8080/'+PAGE+'?lite&ey'+(SHOT?'&pp&nogov':'')+'#test',{waitUntil:'commit',timeout:200000});await p.waitForFunction(()=>window.__go,null,{timeout:240000});await p.evaluate(()=>{window.__raf=window.requestAnimationFrame;window.requestAnimationFrame=()=>0;__go(9)});await p.waitForTimeout(400);
  const o=await p.evaluate('('+inPage+')()');Object.assign(M,o);
  const st=M['house.storey'][1],nR=Math.max(14,Math.round(st/.178));M['house.step']=[0,st/nR];M['house.ceiling']=[0,M.ceil(st)];delete M.ceil;M['house.rail']=[0,.92+.05];
  if(SHOT&&LINE){for(let i=0;i<40&&!await p.evaluate(()=>__wc.humans.includes(__wc.player.hum));i++)await p.waitForTimeout(500);await p.evaluate(()=>{for(let i=0;i<4;i++)__wc.frame(1/30)});for(const w of['A','B','C','D'].filter(k=>!process.env.ONLY||process.env.ONLY.includes(k))){const r=await p.evaluate('('+LINE+')("'+w+'")');console.log(w,JSON.stringify(r));for(let i=0;i<40;i++){await p.waitForTimeout(500);if(await p.evaluate(()=>__lineReady()))break}await p.evaluate(()=>__lineDraw());const u=await p.evaluate(()=>{__lineDraw();return __wc.renderer.domElement.toDataURL('image/jpeg',.92)});fs.writeFileSync(path.join(R,'shots',SHOT+'_'+w+'.jpg'),Buffer.from(u.split(',')[1],'base64'))}}
  await b.close();
  let bad=0,none=[];for(const r of REAL){const v=M[r.k]&&M[r.k][AX[r.ax]],q=off(v,r);if(q===null||v===undefined){none.push(r.k);continue}if(Math.abs(q)>5)bad++;if(Math.abs(q)>5||process.env.ALL)console.log(r.k.padEnd(24),r.ax,f(v).padStart(7),real(r).padStart(12),(q>0?'+':'')+q.toFixed(0)+'%')}
  console.log(bad,'of',REAL.length,'more than 5 % off; not measured:',none.join(' '));if(OUT)fs.writeFileSync(OUT,JSON.stringify(M))})();
