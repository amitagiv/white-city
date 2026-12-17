/* v87 — real houses (INP). Even Yehuda houses (LIVE entries with inp:1) are no longer teleport rooms: when you walk up to one,
   its interior is built inside the real footprint (rooms, stairs, upper floors, furniture, the family). The front door swings open
   on its hinge and you walk in. Inside, the house's own exterior shell is cut away by an opt-in shader box (WCCUT), so the window
   openings look out at the real street. Lives inside the INT scope (uses LT, HEMI, cells/CELL/ck, newHuman, humans). */
const INP=(()=>{
const CUTA=new Float32Array(8);
// ---- 1. the cut box: built-in shaders get an opt-in (#ifdef WCCUT) discard of fragments inside an oriented box
(()=>{const SL=THREE.ShaderLib,VD='#ifdef WCCUT\nvarying vec3 vWcW;\n#endif\n',FD='#ifdef WCCUT\nvarying vec3 vWcW;\nuniform vec4 wcCut[2];\n#endif\n',
  VI='#include <project_vertex>\n#ifdef WCCUT\n{vec4 wq=vec4(transformed,1.0);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nvWcW=(modelMatrix*wq).xyz;}\n#endif\n',
  FI='#include <clipping_planes_fragment>\n#ifdef WCCUT\nif(wcCut[1].x>0.){vec2 wd=vWcW.xz-wcCut[0].xy;float wu=wd.x*wcCut[0].z+wd.y*wcCut[0].w,wv=wd.y*wcCut[0].z-wd.x*wcCut[0].w;if(abs(wu)<wcCut[1].x&&abs(wv)<wcCut[1].y&&vWcW.y>wcCut[1].z&&vWcW.y<wcCut[1].w)discard;}\n#endif\n';
  for(const k of['standard','physical','basic','lambert','phong']){const s=SL[k];if(!s||s.vertexShader.indexOf('#include <project_vertex>')<0||s.fragmentShader.indexOf('#include <clipping_planes_fragment>')<0)continue;
    s.vertexShader=VD+s.vertexShader.replace('#include <project_vertex>',VI);s.fragmentShader=FD+s.fragmentShader.replace('#include <clipping_planes_fragment>',FI);s.uniforms.wcCut={value:CUTA}}})();
const setCut=(cx,cz,a,hw,hd,y0,y1)=>{CUTA[0]=cx;CUTA[1]=cz;CUTA[2]=Math.cos(a);CUTA[3]=Math.sin(a);CUTA[4]=hw;CUTA[5]=hd;CUTA[6]=y0;CUTA[7]=y1};
const cutOff=()=>{CUTA[4]=0};
// tag the static Even Yehuda materials (anything not hanging off a skeleton); my own materials are never tagged
const MINE=new Set(),M4=new THREE.Matrix4(),SPH=new THREE.Sphere();
function tagAll(){let n=0;scene.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||o.userData.inp)return;const ms=Array.isArray(o.material)?o.material:[o.material];
    if(!ms.some(m=>m&&!MINE.has(m)&&!(m.defines&&m.defines.WCCUT!==undefined)&&!m.isShaderMaterial&&(m.isMeshStandardMaterial||m.isMeshBasicMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial)))return;
    for(let p=o.parent;p;p=p.parent)if(p.isBone||p.isSkinnedMesh||p.userData.inp)return;
    let x,z;if(o.isInstancedMesh){if(!o.count)return;o.getMatrixAt(0,M4);M4.premultiply(o.matrixWorld);x=M4.elements[12];z=M4.elements[14]}
    else{const g=o.geometry;if(!g)return;if(!g.boundingSphere){const pa=g.attributes&&g.attributes.position;if(!pa||!pa.array)return;g.computeBoundingSphere()}SPH.copy(g.boundingSphere).applyMatrix4(o.matrixWorld);x=SPH.center.x;z=SPH.center.z}
    if(!(x>150&&x<3650&&z>-8750&&z<-2350))return;
    for(const m of ms){if(!m||MINE.has(m)||m.isShaderMaterial||!(m.isMeshStandardMaterial||m.isMeshBasicMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial))continue;if(m.defines&&m.defines.WCCUT!==undefined)continue;
      m.defines=Object.assign({},m.defines||{},{WCCUT:''});m.needsUpdate=true;n++}});return n}
// ---- 2. materials and textures of the interiors
const cvs=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t};
const RR=(s=>()=>(s=s*16807%2147483647)/2147483647)(4242);
const plasterT=cvs(256,256,(g,w,h)=>{g.fillStyle='#f1eee8';g.fillRect(0,0,w,h);for(let i=0;i<5000;i++){const v=RR();g.fillStyle=v<.5?'rgba(120,110,95,.05)':'rgba(255,255,255,.12)';g.fillRect(RR()*w,RR()*h,1+RR()*2,1+RR()*2)}});
const porcT=cvs(512,512,(g,w,h)=>{const u=w/4;for(let i=0;i<4;i++)for(let j=0;j<4;j++){const v=RR()*10;g.fillStyle=`rgb(${222-v|0},${217-v|0},${207-v|0})`;g.fillRect(i*u,j*u,u,u);
    g.strokeStyle='rgba(150,140,125,.18)';g.lineWidth=1.2;for(let k=0;k<3;k++){g.beginPath();let x=i*u+RR()*u,y=j*u+RR()*u;g.moveTo(x,y);for(let s=0;s<6;s++){x+=(RR()-.5)*40;y+=(RR()-.3)*30;g.lineTo(x,y)}g.stroke()}}
  g.strokeStyle='#bdb5a8';g.lineWidth=2;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*u,0);g.lineTo(i*u,h);g.stroke();g.beginPath();g.moveTo(0,i*u);g.lineTo(w,i*u);g.stroke()}});
const bathT=cvs(256,256,(g,w,h)=>{const u=w/8;for(let i=0;i<8;i++)for(let j=0;j<8;j++){const v=RR()*12;g.fillStyle=`rgb(${236-v|0},${238-v|0},${240-v|0})`;g.fillRect(i*u+1,j*u+1,u-2,u-2)}});
const MS={wall:new THREE.MeshStandardMaterial({map:plasterT,vertexColors:true,roughness:.93,envMapIntensity:.45}),
  porc:new THREE.MeshStandardMaterial({map:porcT,roughness:.32,envMapIntensity:.7}),
  parq:new THREE.MeshStandardMaterial({map:TX.parquet,roughness:.55,envMapIntensity:.6}),
  bath:new THREE.MeshStandardMaterial({map:bathT,vertexColors:true,roughness:.25,envMapIntensity:.8}),
  furn:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.72,envMapIntensity:.5}),
  shiny:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.22,metalness:.55,envMapIntensity:1}),
  ceil:new THREE.MeshStandardMaterial({map:plasterT,color:C('#f6f4ef'),emissive:C('#5c5a55'),emissiveMap:plasterT,roughness:.95,envMapIntensity:.4}),
  glow:new THREE.MeshBasicMaterial({vertexColors:true}),
  glass:new THREE.MeshStandardMaterial({color:C('#d6e6ee'),roughness:.04,metalness:.1,transparent:true,opacity:.14,depthWrite:false,side:THREE.DoubleSide,envMapIntensity:1.4}),
  mirror:new THREE.MeshStandardMaterial({color:C('#e8edf0'),roughness:.02,metalness:1,envMapIntensity:1.2})};
for(const k in MS)MINE.add(MS[k]);
// ---- 3. geometry helpers (local frame of the house: u along the long side, v across, y absolute)
function mergeUV(list,sc){const P=[],N=[],Cc=[],U=[],I=[];const v=new THREE.Vector3(),n=new THREE.Vector3(),nm=new THREE.Matrix3();
  for(const it of list){const g=it.g,pa=g.attributes.position,na=g.attributes.normal,b=P.length/3,m=it.m;nm.getNormalMatrix(m);const c=it.c;
    for(let k=0;k<pa.count;k++){v.fromBufferAttribute(pa,k).applyMatrix4(m);n.fromBufferAttribute(na,k).applyMatrix3(nm).normalize();P.push(v.x,v.y,v.z);N.push(n.x,n.y,n.z);Cc.push(c.r,c.g,c.b);
      const ax=Math.abs(n.x),ay=Math.abs(n.y),az=Math.abs(n.z);if(ay>ax&&ay>az)U.push(v.x/sc,v.z/sc);else if(ax>az)U.push(v.z/sc,v.y/sc);else U.push(v.x/sc,v.y/sc)}
    if(g.index)for(let k=0;k<g.index.count;k++)I.push(b+g.index.getX(k));else for(let k=0;k<pa.count;k++)I.push(b+k)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(Cc,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return g}
const BG=new THREE.BoxGeometry(1,1,1),CG=new THREE.CylinderGeometry(.5,.5,1,14),SG=new THREE.IcosahedronGeometry(.5,1);
const cc={};const col=h=>cc[h]||(cc[h]=C(h));
// box in the house frame: bottom at y, rotated ry about its centre
const bx=(L,w,h,d,x,y,z,c,ry)=>L.push({g:BG,m:TR(x,y+h/2,z,0,ry||0,0,w,h,d),c:col(c)});
const cy=(L,r,h,x,y,z,c)=>L.push({g:CG,m:TR(x,y+h/2,z,0,0,0,r*2,h,r*2),c:col(c)});
const sp=(L,r,x,y,z,c,sy)=>L.push({g:SG,m:TR(x,y,z,0,0,0,r*2,r*2*(sy||1),r*2),c:col(c)});
// an item frame: local (lx,lz) with its front facing +z, placed at (cx,cz) turned ry, on floor y0
const IT=(cx,cz,ry,y0)=>{const c=Math.cos(ry),s=Math.sin(ry);return(L,w,h,d,lx,ly,lz,cl)=>bx(L,w,h,d,cx+lx*c+lz*s,y0+ly,cz-lx*s+lz*c,cl,ry)};
const pipL=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
const segD=(x,z,a,b)=>{const ex=b[0]-a[0],ez=b[1]-a[1],l2=ex*ex+ez*ez||1;let t=((x-a[0])*ex+(z-a[1])*ez)/l2;t=Math.max(0,Math.min(1,t));return Math.hypot(x-a[0]-ex*t,z-a[1]-ez*t)};
// ---- 4. collision: my OBBs go into the same cells as the Even Yehuda ones
function addO(list,cx,cz,a,hw,hd,y0,h){const ca=Math.cos(a),sa=Math.sin(a),ex=Math.abs(ca)*hw+Math.abs(sa)*hd,ez=Math.abs(sa)*hw+Math.abs(ca)*hd;const o={cx,cz,ca,sa,hw,hd,h,y0,x0:cx-ex,x1:cx+ex,z0:cz-ez,z1:cz+ez,inp:1};
  for(let i=Math.floor(o.x0/CELL);i<=Math.floor(o.x1/CELL);i++)for(let j=Math.floor(o.z0/CELL);j<=Math.floor(o.z1/CELL);j++){const k=ck(i,j);let c=cells.get(k);if(!c)cells.set(k,c={b:[],c:[]});(c.o||(c.o=[])).push(o)}list.push(o);return o}
function remO(list){const S=new Set(list);for(const o of list)for(let i=Math.floor(o.x0/CELL);i<=Math.floor(o.x1/CELL);i++)for(let j=Math.floor(o.z0/CELL);j<=Math.floor(o.z1/CELL);j++){const c=cells.get(ck(i,j));if(c&&c.o)c.o=c.o.filter(q=>!S.has(q))}list.length=0}
// ---- 5. families
const SUR=['כהן','לוי','מזרחי','פרץ','ביטון','אברהם','פרידמן','שפירא','גולן','אוחיון','בן דוד','רוזן','אזולאי','קפלן','שרעבי','דהן','נחום','ברק'];
const LINES=['ברוכים הבאים! תרגישו בבית 😊','רוצים קפה? המים כבר רותחים','הילדים למעלה, תגידו להם לרדת לארוחה','שמעתם? פותחים עוד חנות בקרסו','תורידו נעליים בבקשה, רק שטפנו','מה שלומך? מזמן לא ראינו אותך','הגינה פורחת השנה, ראיתם?'];
// ---- 6. build one house
let cur=null,tagged=false,chkT=0,fpAuto=false,lightT=0,inside=false;
function build(D,b){const T0=performance.now();const P=b.P;const R=(s=>()=>(s=s*16807%2147483647)/2147483647)((D.seed||b.i*7919)%2147483646+1);
  // min-area rectangle, long side = u
  let best=null;for(let i=0;i<P.length;i++){const a=P[i],c=P[(i+1)%P.length];if(Math.hypot(c[0]-a[0],c[1]-a[1])<.5)continue;const ang=Math.atan2(c[1]-a[1],c[0]-a[0]),ca=Math.cos(ang),sa=Math.sin(ang);let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;
    for(const q of P){const u=(q[0]-b.cx)*ca+(q[1]-b.cz)*sa,v=-(q[0]-b.cx)*sa+(q[1]-b.cz)*ca;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)}const A=(u1-u0)*(v1-v0);if(!best||A<best.A)best={A,ang,u0,u1,v0,v1}}
  let{ang,u0,u1,v0,v1}=best;if(u1-u0<v1-v0){ang+=PI/2;const t=[u0,u1,v0,v1];u0=t[2];u1=t[3];v0=-t[1];v1=-t[0]}
  const ca=Math.cos(ang),sa=Math.sin(ang),cu=(u0+u1)/2,cv=(v0+v1)/2,Ox=b.cx+cu*ca-cv*sa,Oz=b.cz+cu*sa+cv*ca,RW=(u1-u0)/2,RD=(v1-v0)/2;
  const toL=(x,z)=>{const dx=x-Ox,dz=z-Oz;return[dx*ca+dz*sa,-dx*sa+dz*ca]},toW=(u,v)=>[Ox+u*ca-v*sa,Oz+u*sa+v*ca],wAng=(tu,tv)=>Math.atan2(tu*sa+tv*ca,tu*ca-tv*sa);
  const L=P.map(q=>toL(q[0],q[1]));const ins=(u,v,m)=>{if(!pipL(L,u,v))return false;if(!m)return true;for(let i=0;i<L.length;i++)if(segD(u,v,L[i],L[(i+1)%L.length])<m)return false;return true};
  let NF=Math.max(1,Math.min(3,Math.round(b.h/3.05)));let SH=b.h/NF;if(SH<2.6&&NF>1){NF--;SH=b.h/NF}
  const fy=k=>b.base+k*SH,TH=.22,WT=.2;
  // the door on the real footprint
  const[dU,dV]=toL(D.fx,D.fz);let de=0,dd=1e9;for(let i=0;i<L.length;i++){const q=segD(dU,dV,L[i],L[(i+1)%L.length]);if(q<dd){dd=q;de=i}}
  const E=L.map((a,i)=>{const c=L[(i+1)%L.length],len=Math.hypot(c[0]-a[0],c[1]-a[1])||1,tu=(c[0]-a[0])/len,tv=(c[1]-a[1])/len;let nu=-tv,nv=tu;const mu=(a[0]+c[0])/2,mv=(a[1]+c[1])/2;if(!pipL(L,mu+nu*.3,mv+nv*.3)){nu=-nu;nv=-nv}return{a,c,len,tu,tv,nu,nv}});
  const ED=E[de];let sD=((dU-ED.a[0])*ED.tu+(dV-ED.a[1])*ED.tv);sD=Math.max(.75,Math.min(ED.len-.75,sD));
  const DP=[ED.a[0]+ED.tu*sD,ED.a[1]+ED.tv*sD];   // door point on the footprint line (local)
  // stairs: a straight flight along u against a long side, far from the door
  let ST=null;if(NF>1){const nR=Math.max(14,Math.round(SH/.178)),rise=SH/nR;let tr=.27;if(2*RW<nR*tr+2.2)tr=.23;const SL=nR*tr;
    let bestS=null;for(const s of[-1,1])for(const e of[-1,1])for(const off of[1.05,1.05+(2*RW-SL-2)*.5,2*RW-SL-.95]){if(off<1.0||off+SL>2*RW-.9)continue;const z0=s>0?RD-WT-1.05:-RD+WT+.05,z1=z0+1.0,x0=e>0?-RW+off:RW-off-SL,x1=x0+SL;
      let ok=true;for(const[x,z]of[[x0,z0],[x1,z0],[x0,z1],[x1,z1],[(x0+x1)/2,z0],[(x0+x1)/2,z1]])if(!ins(x,z,.12)){ok=false;break}if(!ok)continue;
      const sc=Math.hypot((x0+x1)/2-DP[0],(z0+z1)/2-DP[1])+R()*.5;if(!bestS||sc>bestS.sc)bestS={sc,x0,x1,z0,z1,dir:e,nR,rise,tr,SL}}ST=bestS;if(!ST){NF=1;SH=b.h}}
  const inSt=(u,v,m)=>ST&&u>ST.x0-m&&u<ST.x1+m&&v>ST.z0-m&&v<ST.z1+m;
  const W=[],F=[],S=[],G=[],GL=[],MI=[],OB=[],NP=[],acts=[],floors=[],OPN=[];   // walls, furniture, shiny, glow, glass, mirror, collision, npcs, E actions
  const wObb=(u0_,v0_,u1_,v1_,t,y0,h)=>{const mu=(u0_+u1_)/2,mv=(v0_+v1_)/2,l=Math.hypot(u1_-u0_,v1_-v0_);if(l<.05)return;const[wx,wz]=toW(mu,mv);addO(OB,wx,wz,wAng((u1_-u0_)/l,(v1_-v0_)/l),l/2,t/2,y0,h)};
  const wallC=['#f3f0ea','#efece4','#f4f1ea','#e9e4da','#eef0ec'][Math.floor(R()*5)];
  // ---- floors, ceilings, stairs
  const slab=(y,up,hole,mat,list)=>{const cont=L.map(q=>new THREE.Vector2(q[0],q[1]));let holes=[];if(hole)holes=[[new THREE.Vector2(hole[0],hole[2]),new THREE.Vector2(hole[1],hole[2]),new THREE.Vector2(hole[1],hole[3]),new THREE.Vector2(hole[0],hole[3])]];
    let tri;try{tri=THREE.ShapeUtils.triangulateShape(cont,holes)}catch(e){return}const pts=cont.concat(...holes),p=[],n=[],uv=[],ix=[];for(const q of pts){p.push(q.x,y,q.y);n.push(0,up?1:-1,0);uv.push(q.x/2.4,q.y/2.4)}
    for(const t of tri)up?ix.push(t[0],t[2],t[1]):ix.push(t[0],t[1],t[2]);
    // make the winding face the right way whatever the polygon orientation
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);
    const m=new THREE.Mesh(g,mat);m.material.side=THREE.DoubleSide;m.receiveShadow=true;list.push(m)};
  const extra=[];
  for(let k=0;k<NF;k++){const hole=k>0&&ST?[ST.x0,ST.x1,ST.z0,ST.z1]:null;slab(fy(k)+.002,true,hole,k===0?MS.porc:MS.parq,extra);
    const ctop=k===NF-1?b.top-.12:fy(k+1)-TH;slab(ctop,false,k<NF-1&&ST?[ST.x0,ST.x1,ST.z0,ST.z1]:null,MS.ceil,extra);floors.push({y:fy(k),ct:ctop})}
  if(ST){for(let k=0;k<NF-1;k++){const y0=fy(k);for(let j=0;j<ST.nR;j++){const a=ST.dir>0?ST.x0+j*ST.tr:ST.x1-(j+1)*ST.tr,top=y0+(j+1)*ST.rise;bx(W,ST.tr,top-y0-.03,1.0,a+ST.tr/2,y0,(ST.z0+ST.z1)/2,'#e6e1d6');bx(F,ST.tr+.02,.03,1.02,a+ST.tr/2,top-.03,(ST.z0+ST.z1)/2,'#cfc6b6')}
      // banister on the open side, slab edges around the hole
      const zo=ST.z0<0?ST.z1+.02:ST.z0-.02,ub=ST.dir>0?ST.x0:ST.x1,ut=ST.dir>0?ST.x1:ST.x0,sl=Math.atan2(SH,ST.SL);
      for(let j=0;j<=ST.nR;j+=3){const x=ub+(ut-ub)*j/ST.nR;bx(S,.03,.92,.03,x,y0+j*ST.rise,zo,'#3a3d40')}
      {const mx=(ub+ut)/2;L_rail(S,ub,ut,zo,y0+.92,y0+.92+SH,'#3a3d40')}
      const y1=fy(k+1);bx(W,ST.x1-ST.x0,TH,.04,(ST.x0+ST.x1)/2,y1-TH,ST.z0,'#efece6');bx(W,ST.x1-ST.x0,TH,.04,(ST.x0+ST.x1)/2,y1-TH,ST.z1,'#efece6');
      // the railing around the hole upstairs (open at the top of the flight)
      const zr=ST.z0<0?ST.z1:ST.z0;bx(S,ST.x1-ST.x0,.05,.05,(ST.x0+ST.x1)/2,y1+.95,zr,'#3a3d40');bx(GL,ST.x1-ST.x0-.1,.9,.02,(ST.x0+ST.x1)/2,y1+.03,zr,'#ffffff');
      const xb=ST.dir>0?ST.x0:ST.x1;bx(S,.05,.05,1.0,xb,y1+.95,(ST.z0+ST.z1)/2,'#3a3d40');bx(GL,.02,.9,.95,xb,y1+.03,(ST.z0+ST.z1)/2,'#ffffff');
      wObb(ST.x0,zr,ST.x1,zr,.12,y1-.1,y1+1.0);wObb(xb,ST.z0,xb,ST.z1,.12,y1-.1,y1+1.0)}}
  function L_rail(list,ua,ub_,z,ya,yb,c){const l=Math.hypot(ub_-ua,yb-ya),g=new THREE.BoxGeometry(l,.05,.05);list.push({g,m:TR((ua+ub_)/2,(ya+yb)/2,z,0,0,Math.atan2(yb-ya,ub_-ua)),c:col(c)})}
  // ---- exterior walls with openings (door on floor 0, windows everywhere)
  for(let k=0;k<NF;k++){const y0=fy(k),h=(k===NF-1?b.top-.1:fy(k+1))-y0;
    for(let i=0;i<E.length;i++){const e=E[i];if(e.len<.3)continue;const op=[];
      if(k===0&&i===de)op.push({s:sD,w:1.0,lo:0,hi:2.15,door:1});
      if(e.len>=2.0){const n=Math.max(1,Math.floor((e.len-.8)/3.1)),ww=e.len<3?.9:1.3;for(let j=0;j<n;j++){const s=e.len*(j+.5)/n;if(op.some(o=>Math.abs(o.s-s)<(o.w+ww)/2+.35))continue;
          const pu=e.a[0]+e.tu*s+e.nu*.4,pv=e.a[1]+e.tv*s+e.nv*.4;if(inSt(pu,pv,.1))continue;if(s<ww/2+.35||s>e.len-ww/2-.35)continue;op.push({s,w:ww,lo:.92,hi:Math.min(2.3,h-.35)})}}
      op.sort((p,q)=>p.s-q.s);
      const piece=(s0,s1,ya,yb)=>{if(s1-s0<.02||yb-ya<.02)return;const ms=(s0+s1)/2,off=.01+WT/2,u=e.a[0]+e.tu*ms+e.nu*off,v=e.a[1]+e.tv*ms+e.nv*off,ry=Math.atan2(-e.tv,e.tu);
        W.push({g:BG,m:TR(u,y0+(ya+yb)/2,v,0,ry,0,s1-s0,yb-ya,WT),c:col(wallC)})};
      let s=-.12;for(const o of op){piece(s,o.s-o.w/2,0,h);piece(o.s-o.w/2,o.s+o.w/2,o.hi,h);if(o.lo>0)piece(o.s-o.w/2,o.s+o.w/2,0,o.lo);s=o.s+o.w/2;
        const cu=e.a[0]+e.tu*o.s,cv_=e.a[1]+e.tv*o.s,ry=Math.atan2(-e.tv,e.tu),off=.01+WT/2;OPN.push({k,u:cu+e.nu*off,v:cv_+e.nv*off,hw:o.w/2,door:o.door,nu:e.nu,nv:e.nv,tu:e.tu,tv:e.tv,lo:o.lo,hi:o.hi});
        if(!o.door){// frame, glass, inner sill, curtains
          const fr=(w,hh,dx,dy)=>bx(F,w,hh,.07,cu+e.nu*(off-.03)+e.tu*dx,y0+dy,cv_+e.nv*(off-.03)+e.tv*dx,'#f4f4f2',ry);
          fr(o.w,.06,0,o.lo);fr(o.w,.06,0,o.hi-.06);fr(.06,o.hi-o.lo,-o.w/2+.03,o.lo);fr(.06,o.hi-o.lo,o.w/2-.03,o.lo);fr(.05,o.hi-o.lo,0,o.lo);
          GL.push({g:BG,m:TR(cu+e.nu*(off-.03),y0+(o.lo+o.hi)/2,cv_+e.nv*(off-.03),0,ry,0,o.w-.1,o.hi-o.lo-.1,.01),c:col('#ffffff')});
          bx(F,o.w+.12,.03,.26,cu+e.nu*(WT+.1),y0+o.lo-.03,cv_+e.nv*(WT+.1),'#e9e4da',ry);
          if(R()<.75){const cc_=['#e9e1d0','#d8d2c4','#c8d3d9','#e6d8c3','#bfc8b6'][Math.floor(R()*5)];for(const sd of[-1,1])bx(F,.42,Math.min(h-.15,o.hi+.12),.05,cu+e.tu*sd*(o.w/2+.12)+e.nu*(WT+.07),y0+.02,cv_+e.tv*sd*(o.w/2+.12)+e.nv*(WT+.07),cc_,ry);
            bx(S,o.w+1.1,.03,.03,cu+e.nu*(WT+.07),y0+Math.min(h-.12,o.hi+.14),cv_+e.nv*(WT+.07),'#9a9a96',ry)}}
        else{// door frame inside
          for(const sd of[-1,1])bx(F,.07,o.hi+.07,WT+.04,cu+e.tu*sd*(o.w/2+.035)+e.nu*off,y0,cv_+e.tv*sd*(o.w/2+.035)+e.nv*off,'#f4f4f2',ry);bx(F,o.w+.14,.07,WT+.04,cu+e.nu*off,y0+o.hi,cv_+e.nv*off,'#f4f4f2',ry)}}
      piece(s,e.len+.12,0,h);
      // skirting
      bx(F,e.len,.08,.015,e.a[0]+e.tu*e.len/2+e.nu*(.01+WT+.008),y0,e.a[1]+e.tv*e.len/2+e.nv*(.01+WT+.008),'#e2ddd3',Math.atan2(-e.tv,e.tu));
      // collision: the ring wall (door gap on floor 0)
      const ou=e.nu*(.01+WT/2),ov=e.nv*(.01+WT/2);if(k===0&&i===de){wObb(e.a[0]+ou,e.a[1]+ov,e.a[0]+e.tu*(sD-.5)+ou,e.a[1]+e.tv*(sD-.5)+ov,WT,y0-.6,y0+h);wObb(e.a[0]+e.tu*(sD+.5)+ou,e.a[1]+e.tv*(sD+.5)+ov,e.c[0]+ou,e.c[1]+ov,WT,y0-.6,y0+h)}
      else wObb(e.a[0]+ou,e.a[1]+ov,e.c[0]+ou,e.c[1]+ov,WT,k===0?y0-.6:y0,y0+h)}}
  // ---- partitions and rooms
  const doorsIn=[];const part=(k,ua,va,ub_,vb,doorAt)=>{const y0=fy(k),h=floors[k].ct-y0,l=Math.hypot(ub_-ua,vb-va),tu=(ub_-ua)/l,tv=(vb-va)/l,ry=Math.atan2(-tv,tu);const runs=[];let st=-1;
    for(let s=0;s<=l+1e-6;s+=.15){const u=ua+tu*s,v=va+tv*s,ok=s<l&&ins(u,v,WT+.02)&&!inSt(u,v,.75);if(ok&&st<0)st=s;if(!ok&&st>=0){runs.push([st,s]);st=-1}}if(st>=0)runs.push([st,l]);for(const r of runs){if(r[0]>0)r[0]=Math.max(0,r[0]-.14);if(r[1]<l)r[1]=Math.min(l,r[1]+.14)}
    for(const[r0,r1]of runs){if(r1-r0<.4)continue;let ds=doorAt===undefined?(r0+r1)/2:Math.max(r0+.6,Math.min(r1-.6,doorAt));const hasD=r1-r0>1.5;
      const seg=(s0,s1,ya,yb)=>{if(s1-s0<.02)return;const ms=(s0+s1)/2;W.push({g:BG,m:TR(ua+tu*ms,y0+(ya+yb)/2,va+tv*ms,0,ry,0,s1-s0,yb-ya,.12),c:col(wallC)});};
      if(hasD){seg(r0,ds-.45,0,h);seg(ds+.45,r1,0,h);seg(ds-.45,ds+.45,2.1,h);const du=ua+tu*ds,dv=va+tv*ds;doorsIn.push({k,u:du,v:dv});
        for(const sd of[-1,1])bx(F,.06,2.12,.16,du+tu*sd*.48,y0,dv+tv*sd*.48,'#f4f4f2',ry);bx(F,1.02,.06,.16,du,y0+2.1,dv,'#f4f4f2',ry);
        wObb(ua+tu*r0,va+tv*r0,ua+tu*(ds-.45),va+tv*(ds-.45),.12,y0-.1,y0+h);wObb(ua+tu*(ds+.45),va+tv*(ds+.45),ua+tu*r1,va+tv*r1,.12,y0-.1,y0+h)}
      else{seg(r0,r1,0,h);wObb(ua+tu*r0,va+tv*r0,ua+tu*r1,va+tv*r1,.12,y0-.1,y0+h)}}};
  const rooms=[];const sd=DP[0]>=0?1:-1;
  for(let k=0;k<NF;k++){if(k===0){const xp=-sd*RW*.16;part(0,xp,-RD,xp,RD);const zp=(R()-.5)*RD*.4;const sx0=sd>0?-RW:xp,sx1=sd>0?xp:RW;if(sx1-sx0>3.2)part(0,sx0,zp,sx1,zp,(sx0+sx1)/2);
      rooms.push({k,t:'living',x0:sd>0?xp:-RW,x1:sd>0?RW:xp,z0:-RD,z1:RD});if(sx1-sx0>3.2){rooms.push({k,t:'kitchen',x0:sx0,x1:sx1,z0:-RD,z1:zp});rooms.push({k,t:R()<.5?'office':'guest',x0:sx0,x1:sx1,z0:zp,z1:RD})}else rooms.push({k,t:'kitchen',x0:sx0,x1:sx1,z0:-RD,z1:RD})}
    else{const xp=(R()-.5)*RW*.3;part(k,xp,-RD,xp,RD);const bz=RD*2>6?-RD+2.6:0;const sideB=R()<.5?-1:1,bx0=sideB<0?-RW:xp,bx1=sideB<0?xp:RW;part(k,bx0,bz,bx1,bz,(bx0+bx1)/2);
      rooms.push({k,t:'bath',x0:bx0,x1:bx1,z0:-RD,z1:bz},{k,t:k===1?'kids':'bed2',x0:bx0,x1:bx1,z0:bz,z1:RD},{k,t:'master',x0:sideB<0?xp:-RW,x1:sideB<0?RW:xp,z0:-RD,z1:RD})}}
  if(NF===1){// single storey: bedrooms in the service half instead of an office
    for(const r of rooms)if(r.t==='office'||r.t==='guest')r.t='master'}
  // ---- furniture
  const occ=[];const free=(k,x0,x1,z0,z1,tall)=>{for(const[x,z]of[[x0,z0],[x1,z0],[x0,z1],[x1,z1],[(x0+x1)/2,(z0+z1)/2]])if(!ins(x,z,WT+.03))return false;
      if(ST&&x1>ST.x0-.35&&x0<ST.x1+.35&&z1>ST.z0-.35&&z0<ST.z1+.35)return false;
      for(const o of occ)if(o.k===k&&x1>o.x0&&x0<o.x1&&z1>o.z0&&z0<o.z1)return false;
      for(const o of OPN)if(o.k===k){const r=o.door?1.15:(tall?o.hw+.15:0);if(r>0&&o.u>x0-r&&o.u<x1+r&&o.v>z0-r&&o.v<z1+r)return false}
      for(const o of doorsIn)if(o.k===k&&o.u>x0-.95&&o.u<x1+.95&&o.v>z0-.95&&o.v<z1+.95)return false;return true};
  // try to put a w×d item against a wall of the room (front facing into the room); returns {x,z,ry} centre
  const place=(r,w,d,tall,sides,inset)=>{const g=inset||.04,lim=[[r.x0+WT,r.x1-WT],[r.z0+WT,r.z1-WT]];const C_=[];
    for(const sdn of sides||['z0','z1','x0','x1']){const along=sdn[0]==='z'?0:1,a0=lim[along][0]+w/2+.05,a1=lim[along][1]-w/2-.05;if(a1<a0)continue;const n=Math.max(1,Math.floor((a1-a0)/.35));
      for(let j=0;j<=n;j++){const t=n?((j*7+3)%(n+1))/n:.5,a=a0+(a1-a0)*t;let x,z,ry,hx,hz;
        if(sdn==='z0'){z=lim[1][0]+d/2+g;x=a;ry=0;hx=w/2;hz=d/2}else if(sdn==='z1'){z=lim[1][1]-d/2-g;x=a;ry=PI;hx=w/2;hz=d/2}else if(sdn==='x0'){x=lim[0][0]+d/2+g;z=a;ry=PI/2;hx=d/2;hz=w/2}else{x=lim[0][1]-d/2-g;z=a;ry=-PI/2;hx=d/2;hz=w/2}
        // push against the real wall if the room edge is not a wall (non-rectangular footprints): fine, ins() keeps it inside
        if(free(r.k,x-hx,x+hx,z-hz,z+hz,tall)){occ.push({k:r.k,x0:x-hx,x1:x+hx,z0:z-hz,z1:z+hz});return{x,z,ry,hx,hz}}}}return null};
  const placeC=(r,w,d)=>{const cx=(r.x0+r.x1)/2,cz=(r.z0+r.z1)/2;for(const[ox,oz]of[[0,0],[.6,0],[-.6,0],[0,.6],[0,-.6],[1.1,.5],[-1.1,-.5]]){const x=cx+ox,z=cz+oz;if(free(r.k,x-w/2,x+w/2,z-d/2,z+d/2)){occ.push({k:r.k,x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2});return{x,z,ry:0,hx:w/2,hz:d/2}}}return null};
  const solidI=(p,y0,h)=>{if(!p)return;const[wx,wz]=toW(p.x,p.z);addO(OB,wx,wz,ang,p.hx,p.hz,y0,y0+h)};
  const fab=['#8a8f94','#5f6b78','#b9ae9b','#4e5a4c','#7d6a5a','#3f4a5c','#a39e96'][Math.floor(R()*7)],wood=['#8b6a4a','#a07c56','#6e5440','#c4a37c','#d8d2c6'][Math.floor(R()*5)];
  const famN=SUR[Math.floor(R()*SUR.length)],famK=2+Math.floor(R()*3);let fam=0;
  const npc=(x,z,y,h,sit)=>{if(fam>=famK)return;fam++;const[wx,wz]=toW(x,z);const n=newHuman(wx,wz,{state:'stand',h:h-ang,keep:true,y,sit:sit?'bench':undefined});n.y=y;NP.push(n);acts.push({n,t:'לדבר עם משפחת '+famN,f:()=>toast('משפחת '+famN,LINES[Math.floor(Math.random()*LINES.length)],3)})};
  for(const r of rooms){const y0=fy(r.k),ct=floors[r.k].ct;const cx=(r.x0+r.x1)/2,cz=(r.z0+r.z1)/2;
    // ceiling light
    if(ins(cx,cz,.3)){cy(G,.22,.04,cx,ct-.05,cz,'#fff6e2');cy(F,.24,.02,cx,ct-.03,cz,'#e8e6e0')}
    if(r.t==='living'){let p=place(r,2.3,.95,false,['z0','z1','x0','x1']);if(p){const I=IT(p.x,p.z,p.ry,y0);I(F,2.3,.42,.95,0,0,0,fab);I(F,2.3,.5,.22,0,.42,-.36,fab);I(F,.2,.6,.95,-1.05,0,0,fab);I(F,.2,.6,.95,1.05,0,0,fab);for(const ox of[-.55,.55])I(F,1.0,.12,.7,ox,.42,.08,fab);
        I(F,.42,.38,.14,-.7,.6,-.22,'#d9cbb0');I(F,.42,.38,.14,.7,.6,-.22,'#c96f4a');solidI(p,y0,.85);
        // coffee table, rug, TV across the room
        const fx=Math.sin(p.ry),fz=Math.cos(p.ry),tx=p.x+fx*1.35,tz=p.z+fz*1.35;if(free(r.k,tx-.6,tx+.6,tz-.6,tz+.6))bx(F,2.4,.012,1.7,tx,y0+.003,tz,['#c9bba3','#9aa3a8','#b88f74','#d8d0c0'][Math.floor(R()*4)],p.ry);
        if(free(r.k,tx-.55,tx+.55,tz-.35,tz+.35)){occ.push({k:r.k,x0:tx-.55,x1:tx+.55,z0:tz-.35,z1:tz+.35});const J=IT(tx,tz,p.ry,y0);J(F,1.0,.04,.55,0,.38,0,wood);for(const[a,c_]of[[-.45,-.22],[.45,-.22],[-.45,.22],[.45,.22]])J(F,.04,.38,.04,a,0,c_,'#2d2d2d');J(F,.25,.08,.18,.2,.42,0,'#e9e9e9');sp(F,.09,tx,y0+.52,tz,'#5f8f4a')}
        const tvx=p.x+fx*3.1,tvz=p.z+fz*3.1,th=Math.abs(fx)>.5;if(free(r.k,tvx-(th?.25:.95),tvx+(th?.25:.95),tvz-(th?.95:.25),tvz+(th?.95:.25))){const J=IT(tvx,tvz,p.ry+PI,y0);J(F,1.9,.45,.42,0,0,0,'#2f2f30');J(F,1.4,.8,.05,0,.75,-.02,'#0d0f12');J(G,1.32,.72,.01,0,.79,.01,'#1b2a3a');J(F,.8,.07,.08,0,.47,.12,'#1a1a1a');occ.push({k:r.k,x0:tvx-1,x1:tvx+1,z0:tvz-1,z1:tvz+1})}
        npc(p.x+Math.cos(p.ry)*-.5+fx*.12,p.z-Math.sin(p.ry)*-.5+fz*.12,y0,p.ry,1);if(R()<.6)npc(p.x+Math.cos(p.ry)*.5+fx*.12,p.z-Math.sin(p.ry)*.5+fz*.12,y0,p.ry,1)}
      // dining table with chairs
      p=placeC(r,1.7,1.0);if(p){const I=IT(p.x,p.z,0,y0);I(F,1.7,.05,.95,0,.72,0,wood);for(const[a,c_]of[[-.75,-.4],[.75,-.4],[-.75,.4],[.75,.4]])I(F,.06,.72,.06,a,0,c_,'#2b2b2b');
        for(const sx of[-.45,.45])for(const sz of[-1,1]){I(F,.44,.05,.44,sx,.45,sz*.68,'#e8e4dc');I(F,.44,.5,.05,sx,.5,sz*.9,'#e8e4dc');for(const lx of[-.18,.18])I(F,.03,.45,.03,sx+lx,0,sz*.68,'#2b2b2b')}
        cy(G,.18,.25,p.x,y0+2.15,p.z,'#fff1d6');solidI({x:p.x,z:p.z,hx:.85,hz:.48},y0,.75)}
      // bookshelf, plants, pictures
      p=place(r,1.0,.36,true);if(p){const I=IT(p.x,p.z,p.ry,y0);I(F,1.0,2.0,.04,0,0,-.16,wood);for(const sx of[-.48,.48])I(F,.04,2.0,.36,sx,0,0,wood);for(let s=0;s<5;s++){I(F,.96,.03,.34,0,s*.45,0,wood);let x=-.44;while(x<.4){const w=.03+R()*.05,h=.22+R()*.12;I(F,w,h,.22,x+w/2,s*.45+.03,0,['#8b2e2e','#2e4d8b','#d9c07a','#3c6b44','#efefef','#5a3e7a'][Math.floor(R()*6)]);x+=w+.005}}solidI(p,y0,2)}
      for(let j=0;j<2;j++){p=place(r,.45,.45,false);if(p){cy(F,.18,.42,p.x,y0,p.z,'#d8d3c8');sp(F,.32,p.x,y0+.85,p.z,'#4f7d3e',1.3);sp(F,.22,p.x+.1,y0+1.2,p.z-.05,'#5e8f47')}}
      p=place(r,.4,.4,false);if(p){cy(F,.15,.03,p.x,y0,p.z,'#2d2d2d');cy(F,.015,1.55,p.x,y0,p.z,'#2d2d2d');cy(G,.2,.28,p.x,y0+1.5,p.z,'#fff0d2')}}
    else if(r.t==='kitchen'){const p=place(r,Math.min(3.4,Math.max(1.8,(Math.max(r.x1-r.x0,r.z1-r.z0)-.8))),.62,false,['z0','z1','x0','x1'],.02);
      if(p){const w=p.hx>p.hz?p.hx*2:p.hz*2,I=IT(p.x,p.z,p.ry,y0),cab=['#f2f1ed','#2f3a44','#a8b5a2','#d9cbb3','#3d3f42'][Math.floor(R()*5)],top_=['#e9e6e0','#2a2a2a','#cfc8bb'][Math.floor(R()*3)];
        I(F,w,.84,.6,0,.08,0,cab);I(F,w,.08,.55,0,0,-.03,'#1f1f1f');I(F,w+.02,.04,.63,0,.92,0,top_);for(let x=-w/2+.3;x<w/2;x+=.6)I(F,.01,.8,.01,x,.1,.305,'#bfbfbf');
        I(S,.55,.02,.42,-w/4,.955,.02,'#9aa0a5');I(S,.04,.28,.04,-w/4,.96,-.2,'#c9c9c9');I(F,.6,.012,.5,w/4,.96,0,'#101010');for(const[a,c_]of[[-.15,-.12],[.15,-.12],[-.15,.12],[.15,.12]])I(G,.12,.004,.12,w/4+a,.973,c_,'#3a1d12');
        I(F,w,.62,.04,0,.96,-.29,'#ece9e2');const up=!OPN.some(o=>o.k===r.k&&!o.door&&Math.hypot(o.u-p.x,o.v-p.z)<w/2+o.hw);if(up){I(F,w,.7,.35,0,1.55,-.12,cab);for(let x=-w/2+.3;x<w/2;x+=.6)I(F,.01,.66,.01,x,1.57,.06,'#bfbfbf');I(G,w,.02,.25,0,1.53,-.12,'#fff4dd')}
        solidI(p,y0,.95);npc(p.x+Math.sin(p.ry)*.75,p.z+Math.cos(p.ry)*.75,y0,p.ry+PI)}
      const q=place(r,.78,.72,true);if(q){const I=IT(q.x,q.z,q.ry,y0);I(S,.78,1.85,.7,0,0,0,'#c7cacd');I(F,.78,.01,.7,0,1.15,.0,'#9a9ea2');I(S,.03,.55,.04,.32,1.25,.37,'#e0e0e0');I(S,.03,.5,.04,.32,.45,.37,'#e0e0e0');solidI(q,y0,1.85)}
      const t=placeC(r,.9,.75);if(t){const I=IT(t.x,t.z,0,y0);I(F,.9,.04,.75,0,.73,0,'#e8e3da');cy(F,.04,.73,t.x,y0,t.z,'#2b2b2b');for(const sz of[-1,1])I(F,.4,.45,.4,0,0,sz*.6,'#3d3d3d')}}
    else if(r.t==='master'||r.t==='kids'||r.t==='bed2'||r.t==='guest'){const dbl=r.t!=='kids';const bw=dbl?1.65:.95;const p=place(r,bw,2.1,false,['z0','z1','x0','x1']);
      const duv=['#e9e4da','#c9d6e3','#d8c3b5','#b9c7b2','#f2efe8','#9fb0c6'][Math.floor(R()*6)];
      if(p){const I=IT(p.x,p.z,p.ry,y0);I(F,bw,.3,2.05,0,0,0,wood);I(F,bw-.06,.24,1.95,0,.3,.02,'#f5f3ee');I(F,bw-.02,.12,1.4,0,.5,.3,duv);I(F,bw+.06,1.05,.08,0,0,-1.02,dbl?fab:wood);
        for(const sx of dbl?[-.38,.38]:[0])I(F,.6,.14,.36,sx,.54,-.75,'#ffffff');solidI(p,y0,.62);
        for(const sx of dbl?[-1,1]:[1]){const nx=sx*(bw/2+.28);if(ins(p.x+Math.cos(p.ry)*nx,p.z-Math.sin(p.ry)*nx,.3)){I(F,.45,.48,.4,nx,0,-.8,wood);I(G,.18,.22,.18,nx,.5,-.82,'#fff0d0')}}
        if(r.t==='kids'&&R()<.8){const J=IT(p.x,p.z,p.ry,y0);J(F,.9,.02,.6,0,.005,1.5,'#7fb3d5')}}
      const w=place(r,1.8,.62,true);if(w){const I=IT(w.x,w.z,w.ry,y0);I(F,1.8,2.3,.6,0,0,0,['#efede8','#d9d3c7','#8b6a4a','#5b6670'][Math.floor(R()*4)]);I(F,.01,2.2,.01,0,.05,.305,'#a9a49a');for(const sx of[-.1,.1])I(S,.02,.35,.03,sx,1.0,.32,'#c9c9c9');solidI(w,y0,2.3)}
      if(r.t==='kids'||R()<.5){const d=place(r,1.2,.6,false);if(d){const I=IT(d.x,d.z,d.ry,y0);I(F,1.2,.04,.6,0,.72,0,'#efefef');for(const sx of[-.57,.57])I(F,.04,.72,.58,sx,0,0,'#efefef');I(F,.55,.35,.03,0,.76,-.18,'#1b1b1b');I(G,.5,.3,.005,0,.785,-.163,'#2b4a6e');I(F,.48,.06,.48,0,.45,.55,'#2d2d2d');I(F,.48,.5,.05,0,.5,.8,'#2d2d2d');solidI(d,y0,.75)}}
      if(r.k===0&&R()<.5)npc(cx,cz,y0,R()*6)}
    else if(r.t==='office'){const d=place(r,1.5,.7,false);if(d){const I=IT(d.x,d.z,d.ry,y0);I(F,1.5,.04,.7,0,.72,0,wood);for(const sx of[-.7,.7])I(F,.05,.72,.66,sx,0,0,'#2b2b2b');I(F,.6,.38,.04,0,.76,-.2,'#151515');I(G,.56,.32,.005,0,.79,-.177,'#30506e');I(F,.5,.06,.5,0,.45,.6,'#1f1f1f');I(F,.5,.55,.05,0,.5,.85,'#1f1f1f');solidI(d,y0,.75)}
      const s=place(r,.9,.36,true);if(s){const I=IT(s.x,s.z,s.ry,y0);I(F,.9,1.9,.36,0,0,0,'#e9e6df');for(let k_=1;k_<5;k_++)I(F,.84,.12,.28,0,k_*.38,.01,['#d9c07a','#8b2e2e','#2e4d8b','#efefef'][k_%4]);solidI(s,y0,1.9)}
      const c=place(r,1.9,.85,false);if(c){const I=IT(c.x,c.z,c.ry,y0);I(F,1.9,.42,.85,0,0,0,fab);I(F,1.9,.45,.2,0,.42,-.32,fab);solidI(c,y0,.8)}}
    else if(r.t==='bath'){const t=place(r,1.65,.75,false,['z0','z1','x0','x1'],.01);if(t){const I=IT(t.x,t.z,t.ry,y0);I(F,1.65,.55,.75,0,0,0,'#f7f7f5');I(F,1.5,.02,.6,0,.53,0,'#cfe0e6');I(GL,.02,1.4,.75,-.4,.56,0,'#ffffff');I(S,.04,.04,.25,.6,1.9,-.3,'#d0d0d0');solidI(t,y0,.55)}
      const v=place(r,.8,.5,false);if(v){const I=IT(v.x,v.z,v.ry,y0);I(F,.8,.82,.48,0,.05,0,'#d9d3c7');I(F,.84,.04,.52,0,.86,0,'#f4f4f2');I(F,.42,.03,.32,0,.89,.04,'#e1e6e8');I(S,.03,.22,.03,0,.9,-.18,'#d0d0d0');
        I(MI,.75,.85,.02,0,1.15,-.24,'#ffffff');I(G,.7,.04,.05,0,2.05,-.22,'#fff6e6');solidI(v,y0,.9)}
      const w=place(r,.4,.65,false);if(w){const I=IT(w.x,w.z,w.ry,y0);I(F,.38,.4,.55,0,0,.05,'#fbfbfa');I(F,.4,.05,.45,0,.4,.08,'#ffffff');I(F,.38,.7,.18,0,.35,-.24,'#fbfbfa');solidI(w,y0,.45)}
}
    // pictures on free wall spots
    for(let j=0;j<2;j++){const p=place(r,.7,.04,true,undefined,.012);if(p){const I=IT(p.x,p.z,p.ry,y0);I(F,.7,.52,.03,0,1.35,0,'#2a2a2a');I(F,.62,.44,.01,0,1.39,.02,['#c98f5b','#6b8fb3','#d9c27a','#8fb38a','#b36b6b','#e1d6c4'][Math.floor(R()*6)])}}}
  // ---- the front door: frame, leaf on a hinge, threshold, a stoop outside
  const e=ED,y0=fy(0),dcu=DP[0],dcv=DP[1],ryD=Math.atan2(-e.tv,e.tu);
  const piv=new THREE.Group(),hu=dcu-e.tu*.48+e.nu*.08,hv=dcv-e.tv*.48+e.nv*.08;piv.position.set(hu,y0+.01,hv);piv.rotation.y=ryD;
  {const DL=[],dc=['#3b3f44','#5a4636','#2f3a33','#6b6f73','#2b2f36'][Math.floor(R()*5)];bx(DL,.95,2.1,.06,.475,0,0,dc);for(let j=0;j<4;j++)bx(DL,.012,1.7,.065,.2+j*.18,.2,0,'#1e1f21');bx(DL,.03,.7,.05,.83,.75,.07,'#cfcfcf');bx(DL,.03,.7,.05,.83,.75,-.07,'#cfcfcf');bx(DL,.1,.1,.02,.83,1.45,.04,'#d6c27a');
    const dm=new THREE.Mesh(mergeUV(DL,1),MS.shiny);dm.castShadow=dm.receiveShadow=true;dm.userData.inp=1;piv.add(dm)}
  bx(F,1.22,.06,WT+.3,dcu+e.nu*.1,y0-.04,dcv+e.nv*.1,'#bdb7aa',ryD);
  for(const sdn of[-1,1])bx(F,.08,2.2,.34,dcu+e.tu*sdn*.53+e.nu*.08,y0,dcv+e.tv*sdn*.53+e.nv*.08,'#e9e9e6',ryD);bx(F,1.14,.1,.34,dcu+e.nu*.08,y0+2.12,dcv+e.nv*.08,'#e9e9e6',ryD);
  // stoop: steps from the ground up to the floor in front of the door
  const[swx,swz]=toW(dcu-e.nu*.75,dcv-e.nv*.75);const gOut=groundY(swx,swz),stH=Math.max(0,y0-gOut);const nS=Math.max(1,Math.ceil(stH/.17));
  for(let j=0;j<nS;j++){const dpt=1.2*(j+1)/nS,top=y0-j*stH/nS;bx(W,1.6,top-gOut+.05,dpt,dcu-e.nu*(dpt/2+.02),gOut-.05,dcv-e.nv*(dpt/2+.02),'#c9c3b6',ryD)}
  // ---- meshes
  const grp=new THREE.Group();grp.position.set(Ox,0,Oz);grp.rotation.y=-ang;grp.userData.inp=1;
  const addM=(list,mat,shadow,uvs)=>{if(!list.length)return;const m=new THREE.Mesh(uvs?mergeUV(list,uvs):merge(list),mat);m.castShadow=!!shadow;m.receiveShadow=true;m.userData.inp=1;grp.add(m)};
  addM(W,MS.wall,true,1.6);addM(F,MS.furn,true);addM(S,MS.shiny,true);addM(G,MS.glow,false);addM(GL,MS.glass,false);addM(MI,MS.mirror,false);for(const m of extra){m.userData.inp=1;grp.add(m)}grp.add(piv);scene.add(grp);
  const[dwx,dwz]=toW(dcu,dcv);const wo=[-(e.nu*ca-e.nv*sa),-(e.nu*sa+e.nv*ca)];
  return{D,b,grp,piv,OB,NP,acts,L,toL,toW,ang,Ox,Oz,RW,RD,NF,SH,fy,ST,ins,rooms,floors,door:{x:dwx,z:dwz,ox:wo[0],oz:wo[1],ang:wAng(e.tu,e.tv),sg:(e.nu*e.tv-e.nv*e.tu)>0?1:-1,o:0,t:0,man:0,nu:e.nu,nv:e.nv},stoop:{u:dcu,v:dcv,nu:e.nu,nv:e.nv,tu:e.tu,tv:e.tv,g:gOut},
    own:(window.__EYC&&__EYC.OBB||[]).filter(o=>o.bi===b.i),ms:Math.round(performance.now()-T0),famN}}
function drop(){if(!cur)return;scene.remove(cur.grp);cur.grp.traverse(o=>{if(o.geometry&&o.geometry!==BG&&o.geometry!==CG&&o.geometry!==SG)o.geometry.dispose()});remO(cur.OB);for(const o of cur.own)o.off=0;
  for(const n of cur.NP){const k=humans.indexOf(n);if(k>=0)humans.splice(k,1)}if(fpAuto){FPON=false;fpAuto=false}inside=false;window.__INPIN=0;cutOff();if(!INTON){for(const l of LT)l.intensity=0}cur=null}
// ---- 7. floor height for the house (y-aware: floors, stairs, stoop)
function floorAt(x,z,y){const H=cur;if(!H)return -99;const[u,v]=H.toL(x,z);if(Math.abs(u)>H.RW+2||Math.abs(v)>H.RD+2)return -99;
  const s=H.stoop,du=u-s.u,dv=v-s.v,out=-(du*s.nu+dv*s.nv),al=du*s.tu+dv*s.tv;if(out>-.05&&out<1.25&&Math.abs(al)<.8&&!H.ins(u,v)){const stH=Math.max(0,H.fy(0)-s.g),nS=Math.max(1,Math.ceil(stH/.17)),j=Math.min(nS-1,Math.floor(Math.max(0,out)/1.2*nS));return H.fy(0)-j*stH/nS}
  if(!H.ins(u,v))return -99;let best=H.fy(0);if(y===undefined)return best;const ST=H.ST;const inS=ST&&u>ST.x0&&u<ST.x1&&v>ST.z0&&v<ST.z1;
  for(let k=1;k<H.NF;k++){const f=H.fy(k);if(!inS&&f<=y+.6&&f>best)best=f}
  if(inS)for(let k=0;k<H.NF-1;k++){const p=ST.dir>0?(u-ST.x0)/ST.SL:(ST.x1-u)/ST.SL,j=Math.min(ST.nR-1,Math.max(0,Math.floor(p*ST.nR))),r=H.fy(k)+(j+1)*ST.rise;if(r<=y+.6&&r>best)best=r}
  return best}
window.__INPGY=(x,z)=>{if(!cur)return null;const r=floorAt(x,z);return r>-99?r:null};
window.__INPF=(x,z,y)=>cur?floorAt(x,z,y):-99;
// ---- 8. per-frame
function update(dt){const h=player.hum;if(!h)return;chkT-=dt;
  if(!tagged&&game.mode==='play'){tagged=true;try{const n=tagAll();console.log('INP tagged',n)}catch(e){console.error('INP tag',e)}}
  if(INTON){if(cur)drop();return}
  if(chkT<=0){chkT=.3;let bd=16,bD=null;const L_=typeof LIVE!=='undefined'?LIVE:INT.LIVE();for(const D of L_){if(!D.inp)continue;const d=Math.abs(h.x-D.fx)+Math.abs(h.z-D.fz);if(d<bd){bd=d;bD=D}}
    const inside=cur&&(()=>{const[u,v]=cur.toL(h.x,h.z);return cur.ins(u,v)})();
    if(cur&&!inside&&(!bD||bD!==cur.D)&&(bD||Math.abs(h.x-cur.door.x)+Math.abs(h.z-cur.door.z)>26))drop();
    if(!cur&&bD){const b=__EYC.BL[bD.bi];if(b&&b.P){try{cur=build(bD,b);if(!tagged){tagged=true;tagAll()}else tagAll();for(const o of cur.own)o.off=1;window.__INP_last=cur.ms}catch(e){console.error('INP build',e);bD.inp=0;cur=null}}}}
  if(!cur)return;const H=cur,dr=H.door;
  // door: opens by itself when you are close, E toggles it
  const dd=Math.hypot(h.x-dr.x,h.z-dr.z);if(dr.man>0)dr.man-=dt;const want=dr.man>0?dr.mt:(dd<1.9?1:0);if(want!==dr.t){dr.t=want;sfx('door')}
  dr.o+=Math.max(-dt*2.2,Math.min(dt*2.2,dr.t-dr.o));H.piv.rotation.y=Math.atan2(-H.stoop.tv,H.stoop.tu)+dr.o*1.75*dr.sg;
  // inside? → first person, the whole shell is cut away; outside → only the door hole
  const[pu,pv]=H.toL(h.x,h.z),pin=H.ins(pu,pv)||dd<.7;const cam=camera.position,[cu_,cv_]=H.toL(cam.x,cam.z),cin=H.ins(cu_,cv_,0)&&cam.y>H.fy(0)-.5&&cam.y<H.b.top+.2;
  inside=H.ins(pu,pv)&&!player.car&&!player.veh;
  if(pin&&!player.car&&!player.veh){if(!FPON){FPON=true;fpAuto=true}}else if(fpAuto){FPON=false;fpAuto=false}
  window.__INPIN=cin?1:0;
  if(cin)setCut(H.Ox,H.Oz,H.ang,H.RW+.45,H.RD+.45,H.fy(0)+.01,H.b.top-.04);else setCut(dr.x,dr.z,dr.ang,.52,.42,H.fy(0)+.005,H.fy(0)+2.16);
  // lights in the rooms of the floor you are on
  lightT-=dt;if(lightT<=0){lightT=.5;const lv=Math.max(0,Math.min(H.NF-1,Math.round((h.y-H.fy(0))/H.SH)));const rs=H.rooms.filter(r=>r.k===lv).map(r=>({r,d:Math.hypot((r.x0+r.x1)/2-pu,(r.z0+r.z1)/2-pv)})).sort((a,b)=>a.d-b.d);
    const nt=typeof nightF!=='undefined'?nightF:0;LT.forEach((l,i)=>{const q=rs[i];if(q&&(pin||dd<6)){const[wx,wz]=H.toW((q.r.x0+q.r.x1)/2,(q.r.z0+q.r.z1)/2);l.position.set(wx,H.floors[lv].ct-.35,wz);l.intensity=.55+nt*.7;l.distance=8;l.decay=2}else l.intensity=0})}}
function prompt(){if(!cur||player.car||player.veh)return null;const h=player.hum,dr=cur.door;
  for(const a of cur.acts){if(Math.hypot(h.x-a.n.x,h.z-a.n.z)<1.7&&Math.abs(h.y-a.n.y)<1.2)return{k:'E',t:a.t,f:a.f}}
  if(Math.hypot(h.x-dr.x,h.z-dr.z)<2.2)return{k:'E',t:dr.o>.5?'לסגור את הדלת':'לפתוח את הדלת',f:()=>{dr.man=6;dr.mt=dr.o>.5?0:1}};return null}
return{update,prompt,get cur(){return cur},get inside(){return inside},drop,tagAll,CUTA}})();window.__INP=INP;
