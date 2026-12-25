/* ---------------------------------------------------------------- v161 CRW: what a car hits is damaged too.
   stepCar() asks CRW.hit() at every contact. The solid it touched (PO.q) or the named prop standing there says what it is:
     bay (garden wall, railing, slat or mesh fence), hedge, hoop, guard rail -> a hole or a bend in the damage field (crashhole.js) + flying pieces;
     lamp, sign, traffic light, crossing post -> lean or fall over from the foot, the light goes out, sparks;
     bench, cabinet, bags, recycling point, hydrant (sprays water) -> knocked away as rigid bodies;
     tree -> shakes and drops leaves, small ones lean; building -> scuff marks and dust; long metal -> scrapes that glow while hot.
   Damage grows with speed and with the mass of the car, the collision boxes follow the new shape, and everything is put back once you have been
   away from it for a while. At most CAP damaged things at a time (PC 40, phones 12). window.__CRW */
const CRW=(()=>{
  const OFF=window.__ULTRA||window.__MIN||/nocrash/.test(location.search),LO=!!(window.__LITE||window.__MOB),CAP=LO?12:40,REC=[],SW=[],BODY=[];let fid=0;
  const V3=THREE.Vector3,Q=THREE.Quaternion,M4=THREE.Matrix4,v=new V3(),v2=new V3(),s1=new V3(1,1,1),q=new Q(),m=new M4(),m2=new M4(),UP=new V3(0,1,0),rn=(a,b)=>a+Math.random()*(b-a);
  // ---------------- records: one per damaged thing
  function rec(kind,x,y,z){let r=REC.find(r=>r.kind===kind&&Math.hypot(r.x-x,r.z-z)<.05);if(r)return r;if(REC.length>=CAP){let k=0,b=-1;REC.forEach((r,i)=>{const d=Math.hypot(r.x-focus.x,r.z-focus.z);if(d>b){b=d;k=i}});undo(k)}r={kind,x,y,z,t:0,away:0,U:[],H:[],B:[],S:[]};REC.push(r);return r}
  function undo(i){const r=REC[i];REC.splice(i,1);for(const f of r.U.reverse())try{f()}catch(e){}field=true}
  let field=false;
  // the nearest holes, bends and scrapes go to the shaders
  const near=(k,n)=>{const L=[];for(const r of REC)for(const e of r[k]){e.d=(e.x-camera.position.x)**2+(e.z-camera.position.z)**2;L.push(e)}L.sort((a,b)=>a.d-b.d);return L.slice(0,n)};
  function push(){const H=near('H',CRH.NH),B=near('B',CRH.NB),S=near('S',CRH.NS);H.forEach((e,i)=>CRH.H.set([e.x,e.z,e.ca,e.sa,e.hw,e.hd,e.y0,e.y1],i*8));B.forEach((e,i)=>CRH.B.set([e.x,e.y,e.z,e.R,e.dx,e.dz,e.dn||0,e.h||.6],i*8));S.forEach((e,i)=>CRH.S.set([e.x0,e.z0,e.x1,e.z1,e.y,e.hh,e.heat,e.wear],i*8));CRH.N[0]=H.length;CRH.N[1]=B.length;CRH.N[2]=S.length}
  // ---------------- flying pieces: one instanced mesh of rough blocks, scaled into chunks, bars and boards
  const NP=LO?56:180;let PIM=null,pi=0;const PC=[];
  function pieces(){const g=new THREE.BoxGeometry(1,1,1,2,2,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),h=(a,b)=>{const s=Math.sin(x*91+y*47+z*133+a)*43758.5;return(s-Math.floor(s)-.5)*b};p.setXYZ(i,x+h(1,.24),y+h(2,.24),z+h(3,.24))}const n=g.toNonIndexed();n.computeVertexNormals();
    PIM=new THREE.InstancedMesh(n,new THREE.MeshStandardMaterial({roughness:.9,metalness:0}),NP);PIM.name='crash_piece';(window.__MBIM=window.__MBIM||[]).push(PIM);PIM.instanceMatrix.setUsage(THREE.DynamicDrawUsage);PIM.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(NP*3).fill(1),3);PIM.instanceColor.setUsage(THREE.DynamicDrawUsage);PIM.frustumCulled=false;PIM.castShadow=!LO;PIM.receiveShadow=true;PIM.visible=false;
    m.makeTranslation(0,-90,0);for(let i=0;i<NP;i++){PIM.setMatrixAt(i,m);PC.push({i,on:false,w:0})}scene.add(PIM)}
  const col=new THREE.Color();
  function piece(r,x,y,z,sx,sy,sz,c,vx,vy,vz){if(!PIM)pieces();const p=PC[pi];pi=(pi+1)%NP;Object.assign(p,{on:true,r,rest:0,x,y,z,sx,sy,sz,vx,vy,vz,ax:rn(-9,9),ay:rn(-6,6),az:rn(-9,9),q:(p.q||new Q()).setFromEuler(new THREE.Euler(rn(0,6),rn(0,6),rn(0,6))),h:Math.min(sx,sy,sz)*.5,w:Math.max(sx,sy,sz)*.5});
    col.copy(c).multiplyScalar(rn(.82,1.04));PIM.instanceColor.setXYZ(p.i,col.r,col.g,col.b);PIM.instanceColor.needsUpdate=true;PIM.visible=true;wr(p);return p}
  function still(r,x,y,z,sx,sy,sz,ry,c){const p=piece(r,x,y,z,sx,sy,sz,c,0,0,0);p.q.setFromAxisAngle(UP,ry);p.rest=3;wr(p)}
  function wr(p){m.compose(v.set(p.x,p.y,p.z),p.q,v2.set(p.sx,p.sy,p.sz));PIM.setMatrixAt(p.i,m);PIM.instanceMatrix.needsUpdate=true}
  const drop=r=>{for(const p of PC)if(p.on&&p.r===r){p.on=false;m.makeTranslation(0,-90,0);PIM.setMatrixAt(p.i,m);PIM.instanceMatrix.needsUpdate=true}if(PIM&&!PC.some(p=>p.on))PIM.visible=false};
  function spin(o,dt){const w=Math.hypot(o.ax,o.ay,o.az);if(w>1e-3){q.setFromAxisAngle(v.set(o.ax/w,o.ay/w,o.az/w),w*dt);o.q.premultiply(q).normalize()}return w}
  function stepPieces(dt){for(const p of PC){if(!p.on||p.rest>1)continue;p.vy-=9.8*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;const w=spin(p,dt),g=groundY(p.x,p.z)+(p.rest>0?p.h:Math.min(p.w,p.h*1.6));
      if(p.y<g){p.y=g;if(p.vy<-1.2)p.vy*=-.3;else p.vy=0;p.vx*=.6;p.vz*=.6;p.ax*=.5;p.ay*=.6;p.az*=.5;if(Math.hypot(p.vx,p.vz)<.25&&w<1.2){// lie flat: the shortest side up
            const e=p.sy<=p.sx&&p.sy<=p.sz?0:p.sx<=p.sz?1:2;p.q.setFromEuler(new THREE.Euler(e===2?PI/2:0,rn(0,6),e===1?PI/2:0,'YXZ'));p.y=groundY(p.x,p.z)+p.h;p.rest=2}}wr(p)}}
  // ---------------- the scuff marks on walls
  const ND=LO?12:40;let DIM=null,di=0;
  function decal(r,x,y,z,nx,nz,w,h){if(!DIM){const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');g.lineCap='round';for(let i=0;i<120;i++){const y0=64+(Math.random()+Math.random()-1)*52,x0=20+Math.random()*120,l=20+Math.random()*100,a=(1-Math.abs(y0-64)/64)*(.1+Math.random()*.4);g.strokeStyle=(i%5===0?'rgba(214,206,192,':i%7===0?'rgba(96,88,78,':'rgba(38,36,34,')+a+')';g.lineWidth=.6+Math.random()*3.4;g.beginPath();g.moveTo(x0,y0);g.lineTo(x0+l,y0+(Math.random()-.5)*9);g.stroke()}
        for(let i=0;i<14;i++){g.fillStyle='rgba(150,138,120,.75)';g.beginPath();const cx=60+Math.random()*130,cy=34+Math.random()*60,R=3+Math.random()*9;for(let k=0;k<8;k++){const a=k/8*6.28,q=R*(.6+Math.random()*.6);g.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q*.8)}g.fill()}
        const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;DIM=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,roughness:.95,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-60}),ND);DIM.name='crash_scuff';DIM.frustumCulled=false;DIM.receiveShadow=true;m.makeTranslation(0,-90,0);for(let i=0;i<ND;i++)DIM.setMatrixAt(i,m);scene.add(DIM)}
    const i=di;di=(di+1)%ND;m.compose(v.set(x+nx*.05,y,z+nz*.05),q.setFromAxisAngle(UP,Math.atan2(nx,nz)),v2.set(w,h,1));DIM.setMatrixAt(i,m);DIM.instanceMatrix.needsUpdate=true;r.U.push(()=>{m.makeTranslation(0,-90,0);DIM.setMatrixAt(i,m);DIM.instanceMatrix.needsUpdate=true})}
  // ---------------- props drawn by LODI: find them by place and name, move one copy
  function props(x,z,R,re){const o=[];for(const c of LODI.CELLS){if(x<c.x0-1||x>c.x1+1||z<c.z0-1||z>c.z1+1)continue;for(const I of c.I){const S=I[0],n=S.o.name||'';if(re&&!re.test(n)&&!(re.any&&!n))continue;for(let i=I[1];i<I[1]+I[2];i++){const dx=S.M[i*16+12]-x,dz=S.M[i*16+14]-z,d=Math.hypot(dx,dz);if(d<R)o.push({S,i,n,d,x:x+dx,y:S.M[i*16+13],z:z+dz})}}}return o.sort((a,b)=>a.d-b.d)}
  function handle(p){const M0=p.S?new M4().fromArray(p.S.M,p.i*16):(()=>{const t=new M4();p.im.getMatrixAt(p.i,t);return t})();const set=M=>{if(p.S)LODI.put(p.S,p.i,M);else{p.im.setMatrixAt(p.i,M);p.im.instanceMatrix.needsUpdate=true}};return{M0,set,mat:p.S?p.S.o.mat:p.im.material,n:p.n||''}}
  const POST=/^(lamp_|sign_|crossing_|traffic_light|camera)/;const LOOSE=/^(bench_|elec_cabinet|recycling_point|trash_bag|hydrant)/;
  // everything that stands on the same foot: pole, plate, clamps, bulb, glow
  function group(x,z){const L=props(x,z,.45,/^(?!mulch|manhole|drain|house_digit|ey_fen|door).*$/).filter(p=>POST.test(p.n)||!p.n);const led=window.__N3&&__N3.w_led;if(led)for(const p of props(x,z,2.3,/^$/))if(p.S.o.mat===led&&!L.some(o=>o.S===p.S&&o.i===p.i))L.push(p);
    for(const o of scene.children)if(o.isInstancedMesh&&!o.userData.lodi&&!o.name&&o.count<6000&&o.count>8&&!o.userData.wcDyn){const a=o.instanceMatrix.array;if(!a)continue;for(let i=0;i<o.count;i++)if(Math.abs(a[i*16+12]-x)<.3&&Math.abs(a[i*16+14]-z)<.3)L.push({im:o,i})}
    return L.map(handle)}
  // ---------------- things that lean or fall from the foot
  function topple(r,x,y,z,dx,dz,sp,off,full){const G=group(x,z);if(!G.length)return false;const T={r,x,y,z,dx,dz,G,a:0,w:sp*.13,to:full?1.5:Math.min(.42,sp*.035),full,t:0};SW.push(T);for(const h of G)if(h.mat.isMeshBasicMaterial||h.mat.blending===THREE.AdditiveBlending||h.mat.emissiveIntensity>0&&h.mat.emissive&&h.mat.emissive.r>.3)h.dark=true;
    if(full)for(const o of off||[])o.off=true;const L=window.__EYLAMPS&&__EYLAMPS.find(o=>Math.hypot(o[0]-x,o[1]-z)<.4);if(L&&full)L.dead=true;
    r.U.push(()=>{for(const h of G)h.set(h.M0);for(const o of off||[])o.off=false;if(L)L.dead=false;const i=SW.indexOf(T);if(i>=0)SW.splice(i,1)});return true}
  const ZERO=new M4().makeScale(0,0,0);
  function stepSw(dt){for(let i=SW.length-1;i>=0;i--){const T=SW[i];T.t+=dt;
      if(T.shake){const a=T.shake*Math.exp(-T.t*1.7)*Math.sin(T.t*13);if(T.t>3){T.done&&T.done();SW.splice(i,1);continue}T.apply(a)}
      else{if(T.full){T.w+=(Math.sin(Math.max(.12,T.a))*7)*dt;T.a+=T.w*dt;if(T.a>T.to){T.a=T.to;if(T.w>1.1){T.w*=-.18;sfx('bump',T.x,T.z);dust(T.x+T.dx*3,T.y+.2,T.z+T.dz*3,4)}else T.done1=true}}
        else{T.w+=((T.to-T.a)*90-T.w*9)*dt;T.a+=T.w*dt;if(T.t>1.6)T.done1=true}
        q.setFromAxisAngle(v.set(T.dz,0,-T.dx),T.a);m.makeTranslation(T.x,T.y,T.z).multiply(m2.makeRotationFromQuaternion(q)).multiply(m2.makeTranslation(-T.x,-T.y,-T.z));
        for(const h of T.G)h.set(h.dark&&T.full?ZERO:m2.multiplyMatrices(m,h.M0));if(T.done1)SW.splice(i,1)}}}
  // ---------------- things that fly: benches, cabinets, bags
  function knock(r,p,dx,dz,sp,k,off,hx,hy,hz){const h=handle(p),M=h.M0,b={r,h,p:new V3(),q:new Q(),s:new V3(),vx:dx*sp*k,vz:dz*sp*k,vy:Math.min(5,1+sp*.16)*k,ax:dz*sp*.35*k+rn(-1,1),ay:rn(-2,2),az:-dx*sp*.35*k+rn(-1,1),hx,hy,hz,rest:0,t:0};M.decompose(b.p,b.q,b.s);if(off)off.off=true;BODY.push(b);r.U.push(()=>{h.set(M);if(off)off.off=false;const i=BODY.indexOf(b);if(i>=0)BODY.splice(i,1)});return b}
  function stepBody(dt){for(let i=BODY.length-1;i>=0;i--){const b=BODY[i];b.t+=dt;b.vy-=9.8*dt;b.p.x+=b.vx*dt;b.p.y+=b.vy*dt;b.p.z+=b.vz*dt;const w=spin(b,dt);let lo=1e9,cx=0,cz=0,n=0;for(let c=0;c<8;c++){v.set(c&1?b.hx:-b.hx,c&2?b.hy*2:0,c&4?b.hz:-b.hz).applyQuaternion(b.q);if(v.y<lo-.03){lo=v.y;cx=v.x;cz=v.z;n=1}else if(v.y<lo+.03){cx+=v.x;cz+=v.z;n++}}
      const g=groundY(b.p.x,b.p.z);if(b.p.y+lo<g){b.p.y=g-lo;if(b.vy<0)b.vy*=-.22;b.vx*=.86;b.vz*=.86;b.ax*=.86;b.ay*=.86;b.az*=.86;// the weight tips it onto the next face
          v.set(0,b.hy,0).applyQuaternion(b.q);const ex=v.x-cx/n,ez=v.z-cz/n;b.ax+=ez*14*dt;b.az-=ex*14*dt;if(Math.hypot(b.vx,b.vz)+w<.35)b.rest+=dt;else b.rest=0}
      b.h.set(m.compose(b.p,b.q,b.s));if(b.rest>.5||b.t>9)BODY.splice(i,1)}}
  // ---------------- hydrants
  const JET=[];
  function stepJet(dt){for(let i=JET.length-1;i>=0;i--){const j=JET[i];j.t+=dt;if(j.t>45||Math.hypot(j.x-focus.x,j.z-focus.z)>90)continue;const k=j.t>38?(45-j.t)/7:1,n=LO?1.5:3;j.c=(j.c||0)+dt*60*n;while(j.c>1){j.c--;const a=rn(0,6.28),e=rn(0,1.1);puff(j.x,j.y+.35,j.z,{vx:Math.cos(a)*e,vy:rn(7.5,9.5)*Math.sqrt(k),vz:Math.sin(a)*e,g:9.8,l:rn(1.2,1.7),s:rn(.05,.13),ds:.16,r:.93,gr:.96,b:.98,a:.62})}if(Math.random()<dt*10)puff(j.x+rn(-1.6,1.6),j.y+.1,j.z+rn(-1.6,1.6),{vy:.5,l:.5,s:.3,ds:.8,r:.9,gr:.95,b:1,a:.25})}}
  // ---------------- walls and fences
  const cellPut=o=>{for(let a=Math.floor(o.x0/CELL);a<=Math.floor(o.x1/CELL);a++)for(let b=Math.floor(o.z0/CELL);b<=Math.floor(o.z1/CELL);b++){const c=cells.get(ck(a,b));if(c)(c.o||(c.o=[])).push(o)}},cellCut=o=>{for(let a=Math.floor(o.x0/CELL);a<=Math.floor(o.x1/CELL);a++)for(let b=Math.floor(o.z0/CELL);b<=Math.floor(o.z1/CELL);b++){const c=cells.get(ck(a,b));if(c&&c.o){const i=c.o.indexOf(o);if(i>=0)c.o.splice(i,1)}}};
  // break the bay o around the point (x,z), w metres to each side, from height y0 up
  function breach(r,o,x,z,w,y0,dx,dz,sp){const u=(x-o.cx)*o.ca+(z-o.cz)*o.sa;let a=Math.max(-o.hw,u-w),b=Math.min(o.hw,u+w);if(b-a<.1)return;if(a+o.hw<.45)a=-o.hw;if(o.hw-b<.45)b=o.hw;const k=o.k,c=(a+b)/2,hw=(b-a)/2,cx=o.cx+o.ca*c,cz=o.cz+o.sa*c;
    r.H.push({x:cx,z:cz,ca:o.ca,sa:o.sa,hw:hw+(a<=-o.hw+.01||b>=o.hw-.01?.2:.06),hd:k.k==='hedge'?.95:.5,y0,y1:o.h+1});o.off=true;const add=[];
    for(const[p,e]of[[-o.hw,a],[b,o.hw]]){if(e-p<.3)continue;const h=(e-p)/2,f=(e+p)/2,X=o.cx+o.ca*f,Z=o.cz+o.sa*f,ex=Math.abs(o.ca)*h+Math.abs(o.sa)*o.hd,ez=Math.abs(o.sa)*h+Math.abs(o.ca)*o.hd,n=Object.assign({},o,{cx:X,cz:Z,hw:h,x0:X-ex,x1:X+ex,z0:Z-ez,z1:Z+ez,off:false});cellPut(n);add.push(n)}
    if(y0>o.k.g+.3){const X=cx,Z=cz,ex=Math.abs(o.ca)*hw+Math.abs(o.sa)*o.hd,ez=Math.abs(o.sa)*hw+Math.abs(o.ca)*o.hd,n=Object.assign({},o,{cx:X,cz:Z,hw,h:y0,x0:X-ex,x1:X+ex,z0:Z-ez,z1:Z+ez,off:false,k:Object.assign({},k,{f:'',lo:y0})});cellPut(n);add.push(n)}
    r.U.push(()=>{o.off=false;for(const n of add)cellCut(n)});
    // the wall is a hollow shell: a few broken blocks close both ends of the gap
    if(k.k==='bay'&&k.lo>y0+.2)for(const[e,s]of[[a,-1],[b,1]]){if(Math.abs(e)>o.hw-.02)continue;const nb=LO?2:4,H=(k.lo-y0+.2)/nb;for(let i=0;i<nb;i++){const w=rn(.2,.38),u_=e+s*(w*.5-rn(.1,.2));still(r,o.cx+o.ca*u_,y0-.1+H*(i+.5),o.cz+o.sa*u_,w,H*1.04,.24,-Math.atan2(o.sa,o.ca)+rn(-.05,.05),k.c||C('#cfc6b4'))}}
    // the pieces
    const f=(LO?.45:1)*hw,sv=Math.min(14,sp),at=()=>rn(a,b),px=(t,s)=>[o.cx+o.ca*t-o.sa*s,o.cz+o.sa*t+o.ca*s];
    if(k.k==='hedge'){for(let i=0;i<(LO?10:26);i++){const[X,Z]=px(at(),0);puff(X,rn(y0,o.h),Z,{vx:dx*rn(1,5),vy:rn(1,4),vz:dz*rn(1,5),g:6,l:rn(.8,1.6),s:rn(.07,.16),r:.22,gr:.36,b:.12,a:1})}return}
    if(k.lo>y0+.1){const n=Math.round((k.lo-y0)*f*13);for(let i=0;i<n;i++){const[X,Z]=px(at(),rn(-.1,.1)),e=i%3===0?rn(.22,.36):rn(.07,.2),sd=rn(-1.4,1.4);piece(r,X,rn(y0,k.lo),Z,e*rn(1,1.6),e*rn(.6,1),e,k.c||C('#cfc6b4'),dx*sv*(i%5<2?rn(-.12,.08):rn(.25,.75))+dz*sd,rn(.6,2.4)+(i%5<2?0:sv*.09),dz*sv*(i%5<2?rn(-.12,.08):rn(.25,.75))-dx*sd)}for(let i=0;i<(LO?5:12);i++){const[X,Z]=px(at(),0);puff(X,rn(y0,k.lo),Z,{vx:dx*rn(0,3),vy:rn(.3,1.6),vz:dz*rn(0,3),l:rn(.8,1.8),s:.5,ds:1.5,r:.8,gr:.76,b:.68,a:.45})}}
    if(k.f){const n=Math.round(f*(k.f==='slat'?7:9)),t=o.h-Math.max(k.lo,y0);for(let i=0;i<n;i++){const[X,Z]=px(at(),0),L=k.f==='slat'?rn(.5,1.2):Math.max(.3,t*rn(.7,1));piece(r,X,rn(Math.max(k.lo,y0),o.h),Z,k.f==='slat'?L:.022,k.f==='slat'?.1:L,.022,k.r||C('#888d90'),dx*sv*rn(.3,.8)+rn(-1,1),rn(1,3)+sv*.1,dz*sv*rn(.3,.8)+rn(-1,1))}}
    field=true}
  const bays=(x,z,R,y)=>{const s=new Set();for(let a=Math.floor((x-R)/CELL);a<=Math.floor((x+R)/CELL);a++)for(let b=Math.floor((z-R)/CELL);b<=Math.floor((z+R)/CELL);b++){const c=cells.get(ck(a,b));if(c&&c.o)for(const o of c.o){if(!o.k||o.off||o.h<y||(o.k.k!=='bay'&&o.k.k!=='hedge'))continue;const rx=x-o.cx,rz=z-o.cz,u=Math.max(0,Math.abs(rx*o.ca+rz*o.sa)-o.hw),w=Math.max(0,Math.abs(-rx*o.sa+rz*o.ca)-o.hd);if(u*u+w*w<R*R)s.add(o)}}return[...s]};
  function bend(r,x,y,z,R,dx,dz,amp,h){const e=r.B.find(b=>Math.hypot(b.x-x,b.z-z)<.8);if(e){const l=Math.min(1.3,Math.hypot(e.dx,e.dz)+amp*.5);e.dx=dx*l;e.dz=dz*l;e.R=Math.max(e.R,R)}else r.B.push({x,y,z,R,dx:dx*amp,dz:dz*amp,dn:amp*.18,h});field=true}
  // the car runs along a metal rail or a wall: a line of bare, hot metal grows with it
  function scrape(c,o,x,z,vt,metal){const y=c.y+.52;let e=c._scr;if(e&&(e.o!==o||game.time-e.t>.25||Math.hypot(e.x1-x,e.z1-z)>3))e=null;if(!e){const r=rec('scrape'+(++fid),x,y,z);e={o,x,z,x0:x,z0:z,x1:x,z1:z,y,hh:.2,heat:0,wear:metal?.9:.5,metal};r.S.push(e);c._scr=e}
    e.x1=x;e.z1=z;e.x=(e.x0+x)/2;e.z=(e.z0+z)/2;e.t=game.time;if(metal)e.heat=Math.min(1,e.heat+vt*.006);if(Math.random()<.55)spark(x,y,z,metal?LO?2:4:1);field=true}
  const small=t=>t.y!==undefined&&t.s<.62;
  function tree(r,t,dx,dz,sp){if(t._cw)return;const M0=t.m.clone();const lean=small(t)&&sp>7?Math.min(.75,sp*.045):0,y=t.y||groundY(t.x,t.z);t._cw=true;const T={shake:Math.min(.07,sp*.004)+(lean?.05:0),t:0,x:t.x,z:t.z,apply:a=>{const k=lean*Math.min(1,T.t*4);q.setFromAxisAngle(v.set(dz,0,-dx),a+k);m.makeTranslation(t.x,y,t.z).multiply(m2.makeRotationFromQuaternion(q)).multiply(m2.makeTranslation(-t.x,-y,-t.z));t.m.multiplyMatrices(m,M0)},done:()=>{if(!lean){t.m.copy(M0);t._cw=false}}};SW.push(T);r.U.push(()=>{t.m.copy(M0);t._cw=false;const i=SW.indexOf(T);if(i>=0)SW.splice(i,1)});
    const n=Math.min(LO?12:40,4+sp*1.6);for(let i=0;i<n;i++){const a=rn(0,6.28),R=Math.sqrt(Math.random())*2.6*t.s;NAT.spawnLeaf(t.x+Math.cos(a)*R,y+rn(2.2,5)*t.s,t.z+Math.sin(a)*R,{leaf:1})}}
  // ---------------- a contact: returns the share of its speed the car loses when the thing gives way, or -1 when it holds
  function hit(c,x,z,po,vn){const o=po.q;if(OFF||INTON||!o||vn<2.2)return -1;if(Math.hypot(c.x-focus.x,c.z-focus.z)>(LO?70:140))return -1;const ms=Math.sqrt(Math.max(.5,Math.min(9,(c.t.m||1.4)/(c.t.m>50?1400:1.4)))),e=vn*ms,l=Math.hypot(c.vx,c.vz)||1,dx=c.vx/l,dz=c.vz/l,r_=c.t.W/2,px=x-po.nx*r_,pz=z-po.nz*r_,y=c.y,k=o.k&&o.k.k;
    if(k==='bay'||k==='hedge'){const stone=o.k.lo-o.k.g>.55,need=k==='hedge'?3.5:stone?11:o.k.f==='mesh'?6:7.5;
      if(e<need){if(k==='bay'){const r=rec('b'+Math.round(o.cx*4)+'_'+Math.round(o.cz*4),px,y,pz);if(!stone&&o.k.f&&o.k.f!=='slat')bend(r,px,Math.max(o.k.lo,o.k.g),pz,1.5+e*.12,-po.nx,-po.nz,Math.min(.45,e*.05),.6);else if(e>4){decal(r,px,y+.55,pz,po.nx,po.nz,1+e*.07,.5);chips(r,px,y+.5,pz,po,Math.round(e*.5),o.k.c||C('#cfc6b4'))}}return -1}
      const w=r_+.3+Math.min(.9,(e-need)*.05);let n=0;for(const q of bays(x,z,r_+.35,y+.1)){const r=rec('b'+Math.round(q.cx*4)+'_'+Math.round(q.cz*4),q.cx,y,q.cz);breach(r,q,px,pz,w,q.k.g+(q.k.k==='hedge'?.12:q.k.lo-q.k.g>.3?.2:.02),dx,dz,l);if(!stone&&q.k.f&&q.k.f!=='slat')bend(r,px,q.k.g,pz,w+1.6,dx,dz,.35,.5);n++}
      if(!n)return -1;sfx('crash',c.x,c.z);if(o.k.f)spark(px,y+.7,pz,LO?6:14);return k==='hedge'?.1:Math.min(.6,(stone?.42:.17)/ms+.02)}
    if(k==='hoop'||k==='rail'){const r=rec('h'+Math.round(o.cx*4)+'_'+Math.round(o.cz*4),o.cx,y,o.cz),g=o.k.g,u=(px-o.cx)*o.ca+(pz-o.cz)*o.sa,X=o.cx+o.ca*u,Z=o.cz+o.sa*u;
      if(k==='hoop'&&e>9){const p=props(o.cx,o.cz,.4,/^hoop_rail/)[0];if(p){spark(px,y+.6,pz,LO?6:14);sfx('crash',c.x,c.z);knock(r,p,dx,dz,l,.55,o,.97,.5,.05);return .06/ms}}
      bend(r,X,g,Z,k==='rail'?2.6+e*.12:1.5,-po.nx,-po.nz,Math.min(k==='rail'?.75:.5,e*.045),.5);spark(px,y+.55,pz,LO?6:14);sfx(e>8?'crash':'bump',c.x,c.z);r.S.push({x0:X-o.ca*.5,z0:Z-o.sa*.5,x1:X+o.ca*.5,z1:Z+o.sa*.5,x:X,z:Z,y:y+.52,hh:.2,heat:Math.min(1,e*.06),wear:.9});if(r.S.length>3)r.S.shift();
      if(k==='rail'&&e>8){for(let i=0;i<3;i++)piece(r,px,y+.5,pz,.05,.05,.09,C('#8f9599'),-dx*rn(0,3)+po.nx*2,rn(1,3),-dz*rn(0,3)+po.nz*2)}return -1}
    if(o.bi!==undefined){if(e>3.5){const r=rec('w'+Math.round(px)+'_'+Math.round(pz),px,y,pz);if(r.t===0||r.n<3){r.n=(r.n||0)+1;const wx=px-po.nx*.0,wz=pz-po.nz*.0;decal(r,wx,y+.6,wz,po.nx,po.nz,1.1+e*.08,.6+e*.02);chips(r,px,y+.6,pz,po,Math.round(e*.7),C('#ddd6c8'))}}return -1}
    // a post or a loose thing with this foot
    const X=o.r!==undefined?o.x:o.cx,Z=o.r!==undefined?o.z:o.cz,P=props(X,Z,1.3,/./).filter(p=>POST.test(p.n)&&p.d<.6||LOOSE.test(p.n));
    if(P.length){const p=P[0],n=p.n;if(POST.test(n)){const lamp=/^lamp|traffic/.test(n),need=lamp?7.5:3.2,r=rec('p'+Math.round(p.x*4)+'_'+Math.round(p.z*4),p.x,p.y,p.z);if(r.fell)return -1;const full=e>need;if(full||!r.lean){if(full)undoTop(r);r.lean=true;r.fell=full;if(!topple(r,p.x,p.y,p.z,full?dx:-po.nx,full?dz:-po.nz,l,[o],full))return -1}sfx(full?'crash':'bump',c.x,c.z);spark(p.x,p.y+.3,p.z,LO?6:16);if(lamp&&full){r.zap=1.6;r.zx=p.x;r.zy=p.y;r.zz=p.z}return full?(lamp?.24:.05)/ms:-1}
      const need=/recycling/.test(n)?6:3;if(e<need)return -1;const r=rec('l'+Math.round(p.x*4)+'_'+Math.round(p.z*4),p.x,p.y,p.z);if(r.fell)return -1;r.fell=true;sfx(/bag/.test(n)?'bump':'crash',c.x,c.z);
      const D=/recycling/.test(n)?[2.3,.75,.55,.25]:/bench/.test(n)?[.85,.42,.28,.6]:/cabinet/.test(n)?[.47,.7,.22,.5]:/bag/.test(n)?[.24,.24,.24,.8]:[.14,.42,.14,.8];knock(r,p,dx,dz,l,D[3],o,D[0],D[1],D[2]);
      if(/hydrant/.test(n)){const j={x:p.x,y:p.y,z:p.z,t:0};JET.push(j);r.U.push(()=>JET.splice(JET.indexOf(j),1))}if(/cabinet/.test(n)){spark(p.x,p.y+.5,p.z,LO?8:22);r.zap=1.2;r.zx=p.x;r.zy=p.y;r.zz=p.z}
      return(/recycling/.test(n)?.4:/bench|cabinet/.test(n)?.14:.04)/ms}
    if(o.r!==undefined&&window.__TRS){let t=null,bd=.5;const L=NAT.near;for(const q of L.length?L:__TRS){const d=Math.abs(q.x-o.x)+Math.abs(q.z-o.z);if(d<bd){bd=d;t=q}}if(t){const r=rec('t'+Math.round(t.x*4)+'_'+Math.round(t.z*4),t.x,y,t.z);tree(r,t,dx,dz,e);if(small(t)&&e>7&&!o.off){o.off=true;r.U.push(()=>o.off=false);sfx('crash',c.x,c.z);return .22/ms}return -1}}
    return -1}
  const undoTop=r=>{for(const f of r.U.reverse())f();r.U=[]};
  function chips(r,x,y,z,po,n,c){n=Math.min(LO?4:10,n);for(let i=0;i<n;i++){const e=rn(.02,.08);piece(r,x+po.nx*.1,y+rn(-.3,.3),z+po.nz*.1,e*1.4,e,e,c,po.nx*rn(.5,3)+rn(-1.4,1.4),rn(.4,2.6),po.nz*rn(.5,3)+rn(-1.4,1.4))}dust(x+po.nx*.2,y,z+po.nz*.2,LO?3:7)}
  // car against wall or rail while it slides along
  function rub(c,x,z,po){const o=po.q;if(OFF||INTON||!o||!o.k||o.k.k==='hedge')return;const vt=Math.abs(-c.vx*po.nz+c.vz*po.nx);if(vt<5||Math.hypot(c.x-focus.x,c.z-focus.z)>90)return;const f=o.k.f,metal=o.k.k==='rail'||o.k.k==='hoop'||o.k.lo-o.k.g<.5&&!!f&&f!=='slat';scrape(c,o,x-po.nx*c.t.W/2,z-po.nz*c.t.W/2,vt,metal)}
  function update(dt){if(OFF||!REC.length&&!CRH.N[0]&&!CRH.N[1]&&!CRH.N[2])return;stepPieces(dt);stepSw(dt);stepBody(dt);stepJet(dt);const fx=focus.x,fz=focus.z;
    for(let i=REC.length-1;i>=0;i--){const r=REC[i];r.t+=dt;const d=Math.hypot(r.x-fx,r.z-fz);if(d>110){r.away+=dt;if(r.away>30){drop(r);undo(i);continue}}else r.away=0;
      if(r.zap>0){r.zap-=dt;if(Math.random()<dt*14)spark(r.zx,r.zy+.15,r.zz,LO?3:7)}
      for(const s of r.S)if(s.heat>0){s.heat=Math.max(0,s.heat-dt*(.05+s.heat*.16));field=true}}
    upT+=dt;if(field||upT>.4){upT=0;field=false;push()}}
  let upT=0;
  // things that stood without a collision body get one, so a car can hit them
  function init(){if(OFF)return;let n=0;const E=window.__EYMATS||{},A=E.MATS||E;CRH.tag(A.gwP,A.gwS,A.hedge,A.det,A.rail,A.slat,A.fbar,A.fmesh);if(window.__FEN3)for(const k in __FEN3.M)CRH.tag(__FEN3.M[k]);if(window.__BUSH3&&__BUSH3.mats)CRH.tag(...__BUSH3.mats);
    const T=[['^lamp_(modern|green|walk|led|median)$',.11,7],['^(traffic_light)$',.09,3.4],['^(crossing_pole|sign_pole)$',.07,2.6],['^bench_(wood|green)$',.4,.8],['^hydrant$',.15,.9],['^trash_bag$',.2,.45],['^elec_cabinet$',.3,1.3]];
    for(const S of LODI.SETS){const t=T.find(t=>new RegExp(t[0]).test(S.o.name||''));if(!t)continue;for(let i=0;i<S.n;i++){const x=S.M[i*16+12],y=S.M[i*16+13],z=S.M[i*16+14];if(y<-50||x<100||x>3700||z>-2300||pushOut(x,z,.12,y+.3).hit)continue;solidCirc(x,z,t[1],y+t[2]);n++}}
    for(const c of cells.values())for(const q of c.c)if(q.r===undefined)q.r=.1;console.log('EY crash v161: bodies added',n)}
  return{hit,rub,update,init,REC,SW,BODY,undoAll(){while(REC.length){drop(REC[REC.length-1]);undo(REC.length-1)}push()},props,get pieces(){return PC.filter(p=>p.on).length},CAP}})();window.__CRW=CRW;try{CRW.init()}catch(e){console.warn('CRW',e)}
