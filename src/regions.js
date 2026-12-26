/* v187: the still town drawn with far fewer orders to the graphics card.
   Before: every material of every 120 m block was its own mesh (about 1,000 draw calls in the main picture, the processor's biggest cost).
   Now: one mesh per material and 400 m tile. Its triangles are sorted by 40 m cells; for every pass (picture, shadow tiles, reflection) only the cells that pass
   can see are drawn, all in one call (WEBGL_multi_draw; where it is missing, a plain loop without state changes in between).
   OCC: cells that stand completely behind houses are left out of the main picture: the walls of the nearest houses are drawn on the processor into a small depth
   picture (160 x 90) and every cell, prop cell, tree and car asks it. Always on the safe side: a thing is hidden only when every point of a slightly larger
   box round it is covered by a wall in front of it. Debug: window.__RGN, window.__OCC {n occluders, t tests, h hidden, ms}; ?noocc = off. */
const OCC=window.__OCC=(()=>{const W=160,H=90,Z=new Float32Array(W*H),S={on:false,n:0,t:0,h:0,ms:0,Z,W,H,off:/[?&]noocc\b/.test(location.search)||window.__ULTRA},M=new THREE.Matrix4(),GR=new Map(),GS=64;let built=-1,m=M.elements;
  const EX={greenhouse:1,shed:1,roof:1,canopy:1};
  function build(){const BL=window.__EYC&&__EYC.BL;if(!BL||built===BL.length)return;built=BL.length;GR.clear();for(const b of BL){if(b.cust||b.strip||EX[b.k]||!(b.top-b.base>2.4)||b.occ===0)continue;const P=b.P,n=P.length;let ar=0,x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<n;i++){const a=P[i],c=P[(i+1)%n];ar+=a[0]*c[1]-c[0]*a[1];x0=Math.min(x0,a[0]);x1=Math.max(x1,a[0]);z0=Math.min(z0,a[1]);z1=Math.max(z1,a[1])}
      if(Math.abs(ar)<60)continue;const E=[];for(let i=0;i<n;i++){const a=P[i],c=P[(i+1)%n],dx=c[0]-a[0],dz=c[1]-a[1],l=Math.hypot(dx,dz);if(l<1.2)continue;const s=ar>0?1:-1;E.push(a[0],a[1],c[0],c[1],s*dz/l,-s*dx/l)}
      const o={b,E,x:(x0+x1)/2,z:(z0+z1)/2,r:Math.hypot(x1-x0,z1-z0)/2,y0:(b.gnd!==undefined?b.gnd:b.base)-1.5,y1:b.top-.25},k=Math.floor(o.x/GS)*100003+Math.floor(o.z/GS);let L=GR.get(k);if(!L)GR.set(k,L=[]);L.push(o)}}
  const px=new Float64Array(16),py=new Float64Array(16),pw=new Float64Array(16),qx=new Float64Array(16),qy=new Float64Array(16),qw=new Float64Array(16),NW=.25;
  function wall(ax,az,bx,bz,y0,y1){let n=0;const put=(x,y,z)=>{px[n]=m[0]*x+m[4]*y+m[8]*z+m[12];py[n]=m[1]*x+m[5]*y+m[9]*z+m[13];pw[n]=m[3]*x+m[7]*y+m[11]*z+m[15];n++};put(ax,y0,az);put(bx,y0,bz);put(bx,y1,bz);put(ax,y1,az);
    if(pw[0]<NW&&pw[1]<NW&&pw[2]<NW&&pw[3]<NW)return;
    if(pw[0]<NW||pw[1]<NW||pw[2]<NW||pw[3]<NW){let k=0;for(let i=0;i<n;i++){const j=(i+1)%n,a=pw[i]>=NW,b=pw[j]>=NW;if(a){qx[k]=px[i];qy[k]=py[i];qw[k++]=pw[i]}if(a!==b){const t=(NW-pw[i])/(pw[j]-pw[i]);qx[k]=px[i]+(px[j]-px[i])*t;qy[k]=py[i]+(py[j]-py[i])*t;qw[k++]=NW}}n=k;if(n<3)return;for(let i=0;i<n;i++){px[i]=qx[i];py[i]=qy[i];pw[i]=qw[i]}}
    let y_0=1e9,y_1=-1e9,x_0=1e9,x_1=-1e9;for(let i=0;i<n;i++){const w=1/pw[i];px[i]=(px[i]*w*.5+.5)*W;py[i]=(py[i]*w*.5+.5)*H;pw[i]=w;if(py[i]<y_0)y_0=py[i];if(py[i]>y_1)y_1=py[i];if(px[i]<x_0)x_0=px[i];if(px[i]>x_1)x_1=px[i]}
    if(x_1<0||x_0>W||y_1<0||y_0>H||x_1-x_0<1.5||y_1-y_0<1.5)return;
    // 1/w is a plane over the screen
    let A=0,B=0,D=0,c=0;for(let i=2;i<n&&!c;i++){const ux=px[1]-px[0],uy=py[1]-py[0],vx=px[i]-px[0],vy=py[i]-py[0],d=ux*vy-uy*vx;if(Math.abs(d)>1){const u=pw[1]-pw[0],v=pw[i]-pw[0];A=(u*vy-v*uy)/d;B=(v*ux-u*vx)/d;D=pw[0]-A*px[0]-B*py[0];c=1}}if(!c)return;
    const r0=Math.max(0,Math.ceil(y_0-.5)),r1=Math.min(H-1,Math.floor(y_1-.5));for(let r=r0;r<=r1;r++){const Y=r+.5;let l=1e9,g=-1e9;for(let i=0;i<n;i++){const j=i+1===n?0:i+1,a=py[i],b=py[j];if((a<=Y)===(b<=Y))continue;const x=px[i]+(px[j]-px[i])*(Y-a)/(b-a);if(x<l)l=x;if(x>g)g=x}
      const c0=Math.max(0,Math.ceil(l-.5)),c1=Math.min(W-1,Math.floor(g-.5));let k=r*W+c0,v=A*(c0+.5)+B*Y+D;for(let c=c0;c<=c1;c++,k++,v+=A)if(v>Z[k])Z[k]=v}}
  // called once a frame, when the camera stands where the picture will be taken from
  S.frame=()=>{const t0=performance.now();S.ex=camera.position.x;S.ez=camera.position.z;S.on=false;S.t=S.h=S.n=0;if(S.off||INTON||game.mode==='menu'||!window.__EYC)return;const cx=camera.position.x,cy=camera.position.y,cz=camera.position.z;if(cy>170)return;build();if(!GR.size)return;
    camera.updateMatrixWorld();M.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse.copy(camera.matrixWorld).invert());m=M.elements;Z.fill(0);const R=230,cur=typeof INP!=='undefined'&&INP.cur?INP.cur.b:null;
    for(let i=Math.floor((cx-R)/GS);i<=Math.floor((cx+R)/GS);i++)for(let j=Math.floor((cz-R)/GS);j<=Math.floor((cz+R)/GS);j++){const L=GR.get(i*100003+j);if(!L)continue;
      for(const o of L){const dx=o.x-cx,dz=o.z-cz;if(dx*dx+dz*dz>R*R||o.b===cur)continue;const w=m[3]*o.x+m[7]*(o.y0+2)+m[11]*o.z+m[15];if(w<-o.r-3)continue;const X=m[0]*o.x+m[4]*(o.y0+2)+m[8]*o.z+m[12];if(Math.abs(X)>Math.abs(w)+o.r*(Math.abs(m[0])+Math.abs(m[8])+1)*1.2)continue;S.n++;const E=o.E;
        for(let e=0;e<E.length;e+=6)if((cx-E[e])*E[e+4]+(cz-E[e+1])*E[e+5]>0)wall(E[e],E[e+1],E[e+2],E[e+3],o.y0,o.y1)}}
    S.on=S.n>0;S.ms=performance.now()-t0};
  // true = the box is completely behind walls. g = extra pixels all round
  S.hid=(x0,y0,z0,x1,y1,z1,g)=>{if(!S.on)return false;S.t++;let a=1e9,b=-1e9,c=1e9,d=-1e9,q=0;for(let i=0;i<8;i++){const x=i&1?x1:x0,y=i&2?y1:y0,z=i&4?z1:z0,w=m[3]*x+m[7]*y+m[11]*z+m[15];if(w<.3)return false;const v=1/w,X=(m[0]*x+m[4]*y+m[8]*z+m[12])*v,Y=(m[1]*x+m[5]*y+m[9]*z+m[13])*v;if(X<a)a=X;if(X>b)b=X;if(Y<c)c=Y;if(Y>d)d=Y;if(v>q)q=v}
    const G=1+(g||0);a=Math.floor((a*.5+.5)*W-G);b=Math.floor((b*.5+.5)*W+G);c=Math.floor((c*.5+.5)*H-G);d=Math.floor((d*.5+.5)*H+G);if(a<0)a=0;if(b>=W)b=W-1;if(c<0)c=0;if(d>=H)d=H-1;if(a>b||c>d)return false;/* outside the picture: not for us to say */
    q=q/(1-Math.min(.5,.6*q));/* the wall has to stand at least 60 cm in front */for(let y=d;y>=c;y--){let k=y*W+a;for(let x=a;x<=b;x++,k++)if(!(Z[k]>q))return false}S.h++;return true};
  return S})();
const RGN=window.__RGN=(()=>{const CS_=window.__LITE?50:40,RS=400,cells=new Map(),L=[],gl=renderer.getContext(),nat=/native code/.test(WebGL2RenderingContext.prototype.drawElements)||window.__MD,ext=nat?gl.getExtension('WEBGL_multi_draw'):null;
  let sh=false,MR=null,FID=0;const S={L,cells,far:1e9,arm:false,ext:!!ext,occ:true};
  const mort=(x,z)=>{let r=0;for(let i=0;i<10;i++)r|=((x>>i)&1)<<(2*i)|((z>>i)&1)<<(2*i+1);return r};
  const cellAt=(ix,iz,CM)=>{const k=ix*100003+iz;let c=CM.get(k);if(!c)CM.set(k,c={x0:1e9,x1:-1e9,y0:1e9,y1:-1e9,z0:1e9,z1:-1e9,id:[-1,-1],v:[false,false],of:-1,o:new Int8Array(12),h:0,df:-1});return c};
  // sort the triangles of one mesh by cells (its vertices stay where they are)
  // far = {cs, cut()}: the light copy of the land (farview.js): big cells; the ones completely nearer than cut() are thrown away by its shader anyway
  function sort(m,far){const CS=far?far.cs:CS_,CM=far?new Map():cells,G=m.geometry,P=G.attributes.position.array,I=G.index.array,nt=I.length/3|0,B=new Map();for(let t=0;t<nt;t++){const a=I[t*3]*3,b=I[t*3+1]*3,c=I[t*3+2]*3,k=Math.floor((P[a]+P[b]+P[c])/3/CS)*100003+Math.floor((P[a+2]+P[b+2]+P[c+2])/3/CS);let q=B.get(k);if(!q)B.set(k,q=[]);q.push(t)}
    const K=[...B.keys()].map(k=>{const iz=((k%100003)+100003+50000)%100003-50000,ix=Math.round((k-iz)/100003);return[k,ix,iz,mort(ix+512,iz+512)]}).sort((a,b)=>a[3]-b[3]),N=new I.constructor(I.length),n=K.length,st=new Int32Array(n),ct=new Int32Array(n),ce=[],top=new Float32Array(n);let at=0;
    K.forEach((q,i)=>{const T=B.get(q[0]),c=cellAt(q[1],q[2],CM);let y1=-1e9;st[i]=at;for(const t of T)for(let j=0;j<3;j++){const v=I[t*3+j],x=P[v*3],y=P[v*3+1],z=P[v*3+2];N[at++]=v;if(x<c.x0)c.x0=x;if(x>c.x1)c.x1=x;if(z<c.z0)c.z0=z;if(z>c.z1)c.z1=z;if(y<c.y0)c.y0=y;if(y>c.y1)c.y1=y;if(y>y1)y1=y}ct[i]=at-st[i];ce.push(c);top[i]=y1});
    G.index.array=N;G.index.needsUpdate=true;if(!G.boundingSphere)G.computeBoundingSphere();const b=I.BYTES_PER_ELEMENT;m._rg={far,n,st,ct,ce,top,by:b,S:[0,1].map(()=>({n:0,c:new Int32Array(n),o:new Int32Array(n)}))};m._st=true;m.matrixAutoUpdate=false;m.updateMatrix();m.matrixWorld.copy(m.matrix);L.push(m)}
  // one batch that spans the map -> regions of 400 m, each its own mesh (they are sent to the graphics card when first seen)
  function split(o){const G=o.geometry,A=G.attributes,P=A.position.array,nv=A.position.count,I=G.index?G.index.array:Uint32Array.from({length:nv},(_,i)=>i),nt=I.length/3|0,B=new Map();for(let t=0;t<nt;t++){const a=I[t*3]*3,b=I[t*3+1]*3,c=I[t*3+2]*3,k=Math.floor((P[a]+P[b]+P[c])/3/RS)*100003+Math.floor((P[a+2]+P[b+2]+P[c+2])/3/RS);let q=B.get(k);if(!q)B.set(k,q=[]);q.push(t)}
    if(B.size<2){if(!G.index)G.setIndex(new THREE.BufferAttribute(I,1));o._cf=true;sort(o);return}const sp=new Int32Array(nv).fill(-1),lo=new Int32Array(nv);let id=0;
    for(const T of B.values()){id++;const or=[],ni=new Uint32Array(T.length*3);let q=0;for(const t of T)for(let j=0;j<3;j++){const v=I[t*3+j];if(sp[v]!==id){sp[v]=id;lo[v]=or.length;or.push(v)}ni[q++]=lo[v]}
      const g=new THREE.BufferGeometry();for(const k in A){const s=A[k],n=s.itemSize,a=s.array,r=new a.constructor(or.length*n);for(let i=0;i<or.length;i++){const w=or[i]*n;for(let j=0;j<n;j++)r[i*n+j]=a[w+j]}g.setAttribute(k,new THREE.BufferAttribute(r,n,s.normalized))}
      g.setIndex(new THREE.BufferAttribute(or.length>65535?ni:new Uint16Array(ni),1));const m=new THREE.Mesh(g,o.material);m.castShadow=o.castShadow;m.receiveShadow=o.receiveShadow;m.renderOrder=o.renderOrder;m.frustumCulled=o.frustumCulled;m.name=o.name;if(o.customDepthMaterial)m.customDepthMaterial=o.customDepthMaterial;if(o.customDistanceMaterial)m.customDistanceMaterial=o.customDistanceMaterial;m.layers.mask=o.layers.mask;if(o.userData.vd)m._vd=o.userData.vd;m._cf=true;o.add(m);sort(m);__CHUNKS.push(m)}
    o._rp=true;o.geometry=new THREE.BufferGeometry();G.dispose()}
  // the ground is drawn last: its shaders are the dearest ones and much of it stands behind something
  const GRD=/^ey_(terr|apron|asph|dirt|walk|paver|gpath|ir_|courtS|rubb|fringe|hx_pave|mark|curb)/;
  renderer.setOpaqueSort((a,b)=>{if(a.groupOrder!==b.groupOrder)return a.groupOrder-b.groupOrder;if(a.renderOrder!==b.renderOrder)return a.renderOrder-b.renderOrder;const g=a.material._gr|0,h=b.material._gr|0;if(g!==h)return g-h;if(a.program!==b.program)return a.program.id-b.program.id;if(a.material.id!==b.material.id)return a.material.id-b.material.id;if(a.z!==b.z)return a.z-b.z;return a.id-b.id});
  const still=o=>o.parent===scene&&o.position.lengthSq()===0&&o.quaternion.w===1&&o.scale.x===1&&o.scale.y===1&&o.scale.z===1;
  S.far_=(m,cs,cut)=>{m.frustumCulled=true;sort(m,{cs,cut})};
  S.init=()=>{for(const o of scene.children.slice()){if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||Array.isArray(o.material)||!o.frustumCulled||!still(o))continue;const G=o.geometry,p=G.attributes.position;if(!p||!p.array||G.morphAttributes.position||G.groups.length||!Object.values(G.attributes).every(a=>a.usage===THREE.StaticDrawUsage&&!a.isInterleavedBufferAttribute))continue;const nt=(G.index?G.index.count:p.count)/3;
      if(G.drawRange.count!==Infinity||!(p.count>30000||o.userData.ey&&nt>40&&G.index))continue;if(o.userData.vd)o._vd=o.userData.vd;if(p.count>160000||!o.userData.ey)split(o);else{if(!G.index)continue;o._cf=p.count>30000;sort(o)}}
    for(const o of L)if(GRD.test(o.name))o.material._gr=-1;/* first until its shader is ready (shasync.js turns it to 1), then last */
    for(const c of cells.values()){c.y=(c.y0+c.y1)/2}};
  // the frustum of a pass: a number tells the cells whether their last answer still holds
  {const F=THREE.Frustum.prototype,o=F.setFromProjectionMatrix;F.setFromProjectionMatrix=function(M){const r=o.call(this,M);this._id=++FID;this._oc=S.arm;S.arm=false;return r}}
  // single things (parts of cars, people, props): left out of the main picture when their box is behind houses. Shadow passes never ask.
  const w3=new THREE.Vector3();S.one=(o,F)=>{if(!F._oc||!OCC.on||!S.occ)return true;let x,y,z,r;if(o._pp){const e=o.matrixWorld.elements;x=e[12];y=e[13]+.95;z=e[14];r=1.5}else{const s=o.geometry.boundingSphere;if(!s)return true;if(o._st||o._cs){x=s.center.x;y=s.center.y;z=s.center.z;r=s.radius}else{w3.copy(s.center).applyMatrix4(o.matrixWorld);x=w3.x;y=w3.y;z=w3.z;r=s.radius*o.matrixWorld.getMaxScaleOnAxis()}}
    if(r>14)return true;const dx=x-camera.position.x,dz=z-camera.position.z;if(dx*dx+dz*dz<(r+5)*(r+5))return true;return !OCC.hid(x-r,y-r,z-r,x+r,y+r,z+r)};
  S.vis=(o,F)=>{const G=o.geometry,R=o._rg,s=G.boundingSphere;if(!F.intersectsSphere(s))return false;const sl=sh?1:0,id=F._id,q=R.S[sl],pl=F.planes,occ=F._oc&&OCC.on&&S.occ,cx=camera.position.x,cz=camera.position.z,far=R.far,cu=far?far.cut():0,vd=far?1e9:Math.min(o._vd||1e9,o._cf?S.far:1e9);let n=0,pe=-1;
    for(let i=0;i<R.n;i++){const c=R.ce[i];if(c.id[sl]!==id){c.id[sl]=id;let v=true;for(let k=0;k<6;k++){if(far&&k===4)continue;const p=pl[k],N=p.normal;if(N.x*(N.x>0?c.x1:c.x0)+N.y*(N.y>0?c.y1:c.y0)+N.z*(N.z>0?c.z1:c.z0)+p.constant<0){v=false;break}}c.v[sl]=v;if(!sl){const dx=Math.max(c.x0-cx,0,cx-c.x1),dz=Math.max(c.z0-cz,0,cz-c.z1);c.h=Math.sqrt(dx*dx+dz*dz);if(occ){c.o.fill(0)}}}
      if(!c.v[sl])continue;if(cu&&Math.hypot(Math.max(c.x1-cx,cx-c.x0),Math.max(c.z1-cz,cz-c.z0),Math.max(c.y1-camera.position.y,camera.position.y-c.y0))<cu)continue;if(vd<1e8&&(sl?Math.hypot(Math.max(c.x0-cx,0,cx-c.x1),Math.max(c.z0-cz,0,cz-c.z1)):c.h)>vd)continue;
      if(occ&&c.h>8){let b=Math.ceil((R.top[i]-c.y0)/2);if(b<1)b=1;if(b<12){if(c.o[b]===0){/* a lower box is hidden whenever a higher one is, and the other way round */c.o[b]=OCC.hid(c.x0,c.y0,c.z0,c.x1,Math.min(c.y1,c.y0+b*2),c.z1)?1:2;if(c.o[b]===1)for(let j=1;j<b;j++)c.o[j]=1;else for(let j=b+1;j<12;j++)c.o[j]=2}if(c.o[b]===1)continue}}
      const a=R.st[i];if(a===pe){q.c[n-1]+=R.ct[i]}else{q.c[n]=R.ct[i];q.o[n++]=a*R.by}pe=a+R.ct[i]}
    q.n=n;return n>0};
  {const sm=renderer.shadowMap,r0=sm.render;sm.render=function(a,b,c){sh=true;try{r0.call(sm,a,b,c)}finally{sh=false}};
   const rb=renderer.renderBufferDirect;renderer.renderBufferDirect=function(cam,sc,geo,mat,obj,grp){const r=obj._rg;if(!r)return rb.call(renderer,cam,sc,geo,mat,obj,grp);MR=r.S[sh?1:0];try{rb.call(renderer,cam,sc,geo,mat,obj,grp)}finally{MR=null}};
   const D=gl.drawElements;gl.drawElements=function(md,n,ty,of){const q=MR;if(!q)return D.call(gl,md,n,ty,of);if(q.n===1)return D.call(gl,md,q.c[0],ty,q.o[0]);if(ext)return ext.multiDrawElementsWEBGL(md,q.c,0,ty,q.o,0,q.n);for(let i=0;i<q.n;i++)D.call(gl,md,q.c[i],ty,q.o[i])}}
  // the list of things three goes through (three times a frame: positions, picture, shadows): only what stands within reach. Before, some 6,500 parts were
  // visited every time, half of them aircraft parked 7 km away
  // the ball round all copies of a prop that never moves
  const BA=new WeakMap(),bm=new THREE.Matrix4(),bv=new THREE.Vector3();const ball=o=>{const k=o.instanceMatrix.version*4096+o.count;let e=BA.get(o);if(!e)BA.set(o,e={k,t:0,s:null});if(e.k!==k){e.k=k;e.t=0;e.s=null}if(e.s)return e.s;if(++e.t<20||!o.count||!o.instanceMatrix.array)return null;/* first let it settle */const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();const b=new THREE.Box3(),r=g.boundingSphere.radius+g.boundingSphere.center.length();let q=1;for(let i=0;i<o.count;i++){o.getMatrixAt(i,bm);b.expandByPoint(bv.setFromMatrixPosition(bm));q=Math.max(q,bm.getMaxScaleOnAxis())}e.s=b.getBoundingSphere(new THREE.Sphere());e.s.radius+=r*q;if(o.position.lengthSq()>0)e.s.radius=1e9;return e.s};
  const ACT=[];let ST=[],stT=-1e9,sx=0,sz=0,sr=0,stN=0;
  const near=(cx,cz,R,now)=>{if(now-stT>1500||Math.abs(cx-sx)>30||Math.abs(cz-sz)>30||R!==sr||stN!==L.length){stT=now;sx=cx;sz=cz;sr=R;stN=L.length;ST=L.filter(m=>{const s=m.geometry.boundingSphere;return m.parent&&Math.hypot(s.center.x-cx,s.center.z-cz)-s.radius<R+60})}return ST};
  {const r0=renderer.render;renderer.render=function(sc,cam){const ch=scene.children;if(sc!==scene||S.all||ch.length<900||window.__M3DREAL)return r0.call(renderer,sc,cam);
    const e=cam.matrixWorld.elements,cx=e[12],cz=e[14],A=window.__FARV,R=(A&&A.lim?A.R:Math.min(cam.far,6000))+80,R2=R*R;ACT.length=0;
    for(let i=0,n=ch.length;i<n;i++){const o=ch[i];if(o._rg||!o.visible&&!(o.isInstancedMesh&&o.castShadow)/* shadow-only copies are switched on in the middle of the call (CSM.hooks) */)continue;if(o._rp)continue;const p=o.position;
      if(o.isGroup){if(p.x!==0||p.z!==0){const x=p.x-cx,z=p.z-cz;if(x*x+z*z>R2)continue}}
      else if(o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&o.frustumCulled&&o.children.length===0){const s=o.geometry.boundingSphere;if(s){const x=p.x+s.center.x-cx,z=p.z+s.center.z-cz,q=R+s.radius*Math.max(o.scale.x,o.scale.y,o.scale.z)+(o.rotation._y?Math.hypot(s.center.x,s.center.z)*2:0);if(x*x+z*z>q*q)continue}}
      if(o.isInstancedMesh&&o.instanceMatrix.usage===THREE.StaticDrawUsage){const s=ball(o);if(s){const x=s.center.x-cx,z=s.center.z-cz,q=R+s.radius;if(x*x+z*z>q*q)continue}}
      ACT.push(o)}
    for(const m of near(cx,cz,R,performance.now()))if(m.visible&&(m.parent===scene||m.parent.visible))ACT.push(m);
    const n0=ACT.length;scene.children=ACT;try{return r0.call(renderer,sc,cam)}finally{scene.children=ch;if(ACT.length!==n0||S.ch){for(let i=0;i<ACT.length;i++){const o=ACT[i];if(o.parent===scene&&!o._rg&&!ch.includes(o))ch.push(o)}for(let i=ch.length;i--;)if(ch[i].parent!==scene)ch.splice(i,1);S.ch=false}S.nAct=n0}}}
  return S})();
