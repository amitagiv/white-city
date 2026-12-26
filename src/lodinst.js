/* v150: LODI = many copies of one prop, drawn cheaply. Every set (window kits, water heaters, lamps, bushes, doors, palms...) keeps its matrices on the CPU sorted by
   48 m cells; only the cells in view are packed into at most 3 InstancedMeshes per set (full shape near, simpler further away, simplest far), so one prop kind costs
   1-3 draw calls wherever you are, and triangles follow the size on screen. Packing happens only when the view leaves what is already packed.
   Levels come from partLOD() (from the parts given to merge()), from geometry.__lods, or stay the full shape when there is nothing to simplify. */
function partLOD(list,l){const out=[],tS=l>1?.36:.07,t2=l>1?.05:.014,S=l>1?4:7/* v172: beyond 120 m a part under 36 cm is about two pixels */,bb=new THREE.Box3(),b2=new THREE.Box3(),sc=new THREE.Vector3(),a=new THREE.Vector3(),b=new THREE.Vector3(),ca=new THREE.Vector3(),cb=new THREE.Vector3();
  for(const it of list){const g=it.g,p=g.parameters,ty=g.type;bb.setFromBufferAttribute(g.attributes.position);bb.getSize(a);sc.set(1,1,1);if(it.m)sc.setFromMatrixScale(it.m);const s=[a.x*sc.x,a.y*sc.y,a.z*sc.z].sort((x,y)=>y-x);
    if(Math.hypot(s[0],s[1],s[2])<tS||s[1]<t2)continue;let n=null;
    if(p)try{if(/^(Cylinder|Cone)/.test(ty)&&p.radialSegments>S)n=new THREE.CylinderGeometry(ty[1]==='o'?0:p.radiusTop,ty[1]==='o'?p.radius:p.radiusBottom,p.height,S,1,p.openEnded,p.thetaStart,p.thetaLength);
      else if(/^Sphere/.test(ty)&&p.widthSegments>S)n=new THREE.SphereGeometry(p.radius,S+1,Math.max(2,Math.min(p.heightSegments,p.thetaLength<2||l>1?2:4)),p.phiStart,p.phiLength,p.thetaStart,p.thetaLength);
      else if(/^Torus(Buffer)?Geometry/.test(ty))n=new THREE.TorusGeometry(p.radius,p.tube,3,Math.min(p.tubularSegments,l>1?6:9),p.arc);
      else if(/^Tube/.test(ty)&&p.path)n=new THREE.TubeGeometry(p.path,Math.max(4,Math.ceil(p.tubularSegments/(l>1?3:2))),p.radius,Math.min(p.radialSegments,l>1?3:4),p.closed)}catch(e){n=null}
    if(n){b2.setFromBufferAttribute(n.attributes.position);b2.getSize(b);bb.getCenter(ca);b2.getCenter(cb);const e=.3*Math.max(a.x,a.y,a.z)+.01;// the part may have been moved or turned after it was made
      if(Math.abs(a.x-b.x)>e||Math.abs(a.y-b.y)>e||Math.abs(a.z-b.z)>e)n=null;else if(ca.distanceTo(cb)>e)n.translate(ca.x-cb.x,ca.y-cb.y,ca.z-cb.z)}
    out.push({g:n||g,m:it.m,c:it.c})}
  return out}
const LODI=(()=>{
const up=(a,n)=>{a.updateRange.offset=0;a.updateRange.count=n*a.itemSize;a.needsUpdate=true};
const LO=!!window.__LITE,CS=48,NEAR=70,SETS=[],CELLS=[],RULE=[],MAP=new Map(),F=new THREE.Frustum(),PM=new THREE.Matrix4(),SP=new THREE.Sphere(),v=new THREE.Vector3(),D=[50,120];let TILES=null,dirty=true,last=-1e9,hid=false;
const tri=g=>(g.index?g.index.count:g.attributes.position.count)/3;
function lodsOf(g){if(g.__lods)return[g,...g.__lods];const L=typeof MPARTS!=='undefined'&&MPARTS&&MPARTS.get(g);if(!L||tri(g)<100)return[g,g,g];
  const r=[g];for(const l of[1,2]){const q=partLOD(L,l);let m=q.length?merge(q):r[l-1];if(tri(m)>tri(r[l-1])*.92)m=r[l-1];r.push(m)}return r}
// o: {g|geos, mat, M:Float32Array(16n), C:Float32Array(3n)?, tk:(i)=>tile key?, cast, receive, depth, dist, order, mask, name, max}
/* v159: draw distance by name. Props are registered by chunks.js after everything is built, so the builders leave a rule here (setting reach() at build time found no sets) */
const rule=n=>{if(n)for(const f of RULE){const r=f(n);if(r)return r}return 0};
function add(o){const n=o.M.length/16|0;if(!n)return null;SURFX.look({material:o.mat});if(o.max===undefined){const r=rule(o.name);if(r)o.max=LO?r*.7:r}const geos=o.geos||lodsOf(o.g),g0=geos[0];if(!g0.boundingSphere)g0.computeBoundingSphere();if(!g0.boundingBox)g0.computeBoundingBox();const gr=g0.boundingSphere.radius+g0.boundingSphere.center.length(),tall=g0.boundingBox.max.y-g0.boundingBox.min.y>3&&!o.slim;
  const sm=LO&&!o.cast,l1=sm&&geos[1]===geos[0]?0:1,S={o,n,geos,lv:[0,l1,sm&&geos[2]===geos[1]?l1:2]/* v180: phones: levels with the same shape share one draw call. Not on PC: the shadow and AO passes leave out the far levels by their mesh */,im:[null,null,null],cnt:[0,0,0],sig:'',tall,M:new Float32Array(16*n),C:o.C?new Float32Array(3*n):null},B=new Map(),e=o.M;
  for(let i=0;i<n;i++){const x=e[i*16+12],y=e[i*16+13],z=e[i*16+14];if(y<-50)continue;let cx=Math.floor(x/CS),cz=Math.floor(z/CS);const t=o.tk?o.tk(i):-1,k=t<0?cx*100003+cz:'t'+t+'_'+cx+'_'+cz;let c=B.get(k);if(!c)B.set(k,c={t,L:[]});c.L.push(i)}
  let at=0;for(const[k,c]of B){let q=MAP.get(k);if(!q){MAP.set(k,q={t:c.t,x0:1e9,x1:-1e9,y0:1e9,y1:-1e9,z0:1e9,z1:-1e9,r:0,I:[],x:0,y:0,z:0,code:0});CELLS.push(q)}const s0=at;
    for(const i of c.L){for(let j=0;j<16;j++)S.M[at*16+j]=e[i*16+j];if(S.C)for(let j=0;j<3;j++)S.C[at*3+j]=o.C[i*3+j];at++;
      const x=e[i*16+12],y=e[i*16+13],z=e[i*16+14],s=gr*Math.max(Math.hypot(e[i*16],e[i*16+1],e[i*16+2]),Math.hypot(e[i*16+4],e[i*16+5],e[i*16+6]),Math.hypot(e[i*16+8],e[i*16+9],e[i*16+10]));
      q.x0=Math.min(q.x0,x-s);q.x1=Math.max(q.x1,x+s);q.y0=Math.min(q.y0,y-s);q.y1=Math.max(q.y1,y+s);q.z0=Math.min(q.z0,z-s);q.z1=Math.max(q.z1,z+s)}
    q.x=(q.x0+q.x1)/2;q.y=(q.y0+q.y1)/2;q.z=(q.z0+q.z1)/2;q.r=Math.hypot(q.x1-q.x0,q.y1-q.y0,q.z1-q.z0)/2;let ty=-1e9,g1=gr;for(let i=s0;i<at;i++){const a=S.M,s=gr*Math.max(Math.hypot(a[i*16],a[i*16+1],a[i*16+2]),Math.hypot(a[i*16+4],a[i*16+5],a[i*16+6]),Math.hypot(a[i*16+8],a[i*16+9],a[i*16+10]));ty=Math.max(ty,a[i*16+13]+s)}q.I.push([S,s0,at-s0,ty]);q.T=null}
  delete o.M;delete o.C;SETS.push(S);dirty=true;return S}
function room(S,l,n){let m=S.im[l];if(m&&m.instanceMatrix.count>=n)return m;const cap=Math.min(S.n,Math.max(16,Math.ceil(n*1.4))),o=S.o;
  if(m){scene.remove(m);m.dispose()}m=S.im[l]=new THREE.InstancedMesh(S.geos[l],o.mat,cap);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);if(S.C){m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(cap*3),3);m.instanceColor.setUsage(THREE.DynamicDrawUsage)}
  m.frustumCulled=false;m.receiveShadow=o.receive!==false;m.castShadow=!!o.cast;if(o.depth)m.customDepthMaterial=o.depth;if(o.dist)m.customDistanceMaterial=o.dist;if(o.mask)m.layers.mask=o.mask;m.renderOrder=o.order||0;m.matrixAutoUpdate=false;m.name='lod'+l+'_'+(o.name||tri(S.geos[0]));m.userData.lodi=l+1;scene.add(m);return m}
const hidT=(c,g)=>{let k=-1;for(let i=0;i<c.T.length;i++){if(!OCC.hid(c.x0,c.y0,c.z0,c.x1,c.T[i],c.z1,g))break;k=i}return k};
// code of a cell: 0 not drawn, 1..3 = level + 1
function frame(force){if(!CELLS.length)return;if(PSH)nearSh();const E=camera.matrixWorld.elements,cx=E[12],cy=E[13],cz=E[14];PM.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);F.setFromProjectionMatrix(PM);
  const high=cy>80,mx=(LO?(high?900:330):(high?2500:900))*Q_.vd,q=Math.max(.7,Math.min(1.7,(VPH||800)*renderer.getPixelRatio()/1080*.5/Math.tan(camera.fov*Math.PI/360))),d1=D[0]*q*Q_.det,d2=D[1]*q*Q_.det,now=performance.now();let need=dirty||force||now-last>1200;
  for(const c of CELLS){let w=0,lo=0;if(c.t<0||TILES&&TILES.has(c.t)){const dx=c.x-cx,dz=c.z-cz,h2=dx*dx+dz*dz,R=c.t<0?mx:1200;if(h2<(R+c.r)*(R+c.r)){const h=Math.sqrt(h2)-c.r,d=Math.sqrt(h2+(c.y-cy)*(c.y-cy))-c.r;SP.center.set(c.x,c.y,c.z);SP.radius=c.r+2;
      const l=d<d1?1:d<d2?2:3;if(h<NEAR||F.intersectsSphere(SP))w=lo=l;else{SP.radius=c.r+10+Math.max(0,d)*.35;if(F.intersectsSphere(SP))lo=l}c.h=h;
      // v187: what stands behind houses is not packed. HT = up to which height (index into the cell's tops) everything is hidden; packed with a margin of 5 pixels
      c.s=-1;if(OCC.on&&lo&&h>10){if(!c.T){c.T=[...new Set(c.I.map(I=>Math.ceil(I[3])))].sort((a,b)=>a-b);for(const I of c.I)I[4]=c.T.indexOf(Math.ceil(I[3]))}if(w)c.s=hidT(c,0)}}}
    c.w=lo;if(w&&(!c.code||c.code>w||c.s<c.hb))need=true}
  if(!need)return;dirty=false;last=now;
  for(const S of SETS){S.cnt[0]=S.cnt[1]=S.cnt[2]=0;S.R=[]}
  for(const c of CELLS){c.code=c.w;c.hb=-1;if(!c.w)continue;if(c.s>=0||OCC.on&&c.T&&c.h>10)c.hb=hidT(c,5);for(const I of c.I){if(I[4]<=c.hb&&c.hb>=0)continue;const S=I[0];if(S.o.max!==undefined&&c.h>S.o.max)continue;const lv=S.lv[c.w-1];S.cnt[lv]+=I[2];S.R.push(lv,I[1],I[2])}}
  for(const S of SETS){const s=S.R.join();if(s===S.sig)continue;S.sig=s;const w=[0,0,0];for(let l=0;l<3;l++)if(S.cnt[l])room(S,l,S.cnt[l]);
    const R=S.R;for(let i=0;i<R.length;i+=3){const l=R[i],a=R[i+1],n=R[i+2],m=S.im[l];m.instanceMatrix.array.set(S.M.subarray(a*16,(a+n)*16),w[l]*16);if(S.C)m.instanceColor.array.set(S.C.subarray(a*3,(a+n)*3),w[l]*3);w[l]+=n}
    for(let l=0;l<3;l++){const m=S.im[l];if(!m)continue;m.count=S.cnt[l];m.visible=m.count>0&&!hid;if(m.count){up(m.instanceMatrix,m.count);if(S.C)up(m.instanceColor,m.count)}}}
  for(const S of SETS)S.R=null}
// shadows: the fine tile only needs the near level, the wide one the first two, the far one tall things (palms, poles)
CSM.hooks.push(k=>{for(const S of SETS)if(S.o.cast)for(let l=0;l<3;l++){const m=S.im[l];if(m)m.castShadow=!(nightF>.6&&(S.lp===undefined?S.lp=/^lamp_/.test(S.o.name||''):S.lp)/* no moon shadow of a lamp under its own light */)&&(k===0?l===0:k===2?S.tall&&l>0:k===3?l<2:l<2||S.tall)}});
// v170, phones: props do not cast (every copy would be drawn twice); instead the ones within 24 m of you get a shadow-only twin that exists for the fine tile alone
const PSH=window.__LITE&&!window.__ULTRA?[]:null,PRE_={test:n=>!!n&&!/^(kit_(?!g(set|as)|w_(drain|elec|water|hose|lamp|dry|duct|tele))|door_|um_bar|kar_(slat|led|bulb)|ey_cypress2|leaf|reeds|manhole|drain|house_digit|sign_clamps|mail_|far_)/.test(n)}/* v179: phones: everything that stands up throws a shadow near you, not only a list of props */;let pX=1e9,pZ=0,pN=-1,pV=0;
function nearSh(){for(const q of PSH)q.m.visible=false;if(!SETS.length)return;const x=focus.x,z=focus.z;if(pN===SETS.length&&Math.abs(x-pX)<5&&Math.abs(z-pZ)<5&&pV===dirtyN)return;
  if(pN!==SETS.length){pN=SETS.length;const have=new Set(PSH.map(q=>q.S));for(const S of SETS)if(!have.has(S)&&!S.o.cast&&PRE_.test(S.o.name||'')){const g=/fen3/.test(S.o.name)?S.geos[0]:S.geos[1],m=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:S.o.mat.side}),48);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;m.castShadow=true;m.visible=false;m.count=0;m.matrixAutoUpdate=false;m.name='nsh_'+S.o.name;scene.add(m);PSH.push({S,m})}}
  pX=x;pZ=z;pV=dirtyN;for(const q of PSH)q.m.count=0;const by=new Map(PSH.map(q=>[q.S,q.m]));
  for(const c of CELLS){if(Math.hypot(c.x-x,c.z-z)>c.r+24)continue;for(const I of c.I){const m=by.get(I[0]);if(!m)continue;const M=I[0].M;for(let i=I[1];i<I[1]+I[2]&&m.count<48;i++){const a=M[i*16+12]-x,b=M[i*16+14]-z;if(a*a+b*b<576){m.instanceMatrix.array.set(M.subarray(i*16,i*16+16),m.count*16);m.count++}}}}
  for(const q of PSH)if(q.m.count)up(q.m.instanceMatrix,q.m.count)}let dirtyN=0;
if(PSH)CSM.hooks.push(k=>{for(const q of PSH)q.m.visible=k===0&&q.m.count>0&&!(nightF>.6&&/^lamp_/.test(q.S.o.name))});
// for passes that cannot show them (reflection cube; ambient occlusion ends at 150 m)
function hide(on,from){hid=false;for(const S of SETS)for(let l=from||0;l<3;l++){const m=S.im[l];if(m)m.visible=!on&&m.count>0}}
// v161: move one copy (index i of the sorted list S.M); the set is packed again on the next frame
function put(S,i,m){const M=S.M,a=m.elements;for(let j=0;j<16;j++)M[i*16+j]=a[j];S.sig='';dirty=true;dirtyN++}
return{add,put,frame,RULE,rule,reach(S,r){if(S&&S.o.max!==r){S.o.max=r;dirty=true}},hide,lodsOf,SETS,CELLS,D,tiles(s){let ch=!TILES||TILES.size!==s.size;if(!ch)for(const k of s)if(!TILES.has(k)){ch=true;break}if(ch){TILES=s;dirty=true}}}})();window.__LODI=LODI;
