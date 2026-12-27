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
let TAGQ=[],tagN=0,preB=-1;const tagOne=m=>{if(m.defines&&m.defines.WCCUT!==undefined)return;m.defines=Object.assign({},m.defines||{},{WCCUT:''});m.needsUpdate=true};
// v150: later=1 only queues the materials; one is recompiled every few frames (all at once froze the game for up to 0.8 s)
function tagStep(all){while(TAGQ.length){tagOne(TAGQ.shift());if(!all)return}}
function tagAll(H,later){let n=0;const qs=new Set(TAGQ);const hr=H?Math.max(H.RW,H.RD)+4:0;scene.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||o.userData.inp)return;const ms=Array.isArray(o.material)?o.material:[o.material];
    if(!ms.some(m=>m&&!MINE.has(m)&&!(m.defines&&m.defines.WCCUT!==undefined)&&!m.isShaderMaterial&&(m.isMeshStandardMaterial||m.isMeshBasicMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial)))return;
    for(let p=o.parent;p;p=p.parent)if(p.isBone||p.isSkinnedMesh||p.userData.inp)return;
    let x,z;if(o.userData.lodi){x=H?H.Ox:1000;z=H?H.Oz:-5000}else if(o.isInstancedMesh){if(!o.count)return;o.getMatrixAt(0,M4);M4.premultiply(o.matrixWorld);x=M4.elements[12];z=M4.elements[14]}
    else{const g=o.geometry;if(!g)return;if(!g.boundingSphere){const pa=g.attributes&&g.attributes.position;if(!pa||!pa.array)return;g.computeBoundingSphere()}SPH.copy(g.boundingSphere).applyMatrix4(o.matrixWorld);x=SPH.center.x;z=SPH.center.z}
    if(!(x>150&&x<3650&&z>-8750&&z<-2350))return;
    // only what can overlap this building (fewer shader recompiles = smaller memory spike on phones)
    if(H&&!o.userData.lodi){if(o.isInstancedMesh){if(Math.hypot(x-H.Ox,z-H.Oz)>420)return}else if(Math.hypot(x-H.Ox,z-H.Oz)>SPH.radius+hr)return}
    for(const m of ms){if(!m||MINE.has(m)||m.isShaderMaterial||!(m.isMeshStandardMaterial||m.isMeshBasicMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial))continue;if(m.defines&&m.defines.WCCUT!==undefined)continue;
      if(later){if(!qs.has(m)){qs.add(m);TAGQ.push(m)}}else tagOne(m);n++}});if(!later)TAGQ=[];return n}
// ---- 2. materials and textures of the interiors
const cvs=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t};
const RR=(s=>()=>(s=s*16807%2147483647)/2147483647)(4242);
const plasterT=cvs(512,512,(g,w,h)=>{g.fillStyle='#f1eee8';g.fillRect(0,0,w,h);for(let i=0;i<26000;i++){const v=RR();g.fillStyle=v<.5?'rgba(120,110,95,.028)':'rgba(255,255,255,.07)';g.fillRect(RR()*w,RR()*h,1,1+RR())}});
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
for(const k in MS)MINE.add(WCIN(MS[k]));
GLASS.patch(MS.glass,{tint:.07,own:1,f0:.08});GLASS.patch(MS.mirror,{solid:1,own:1,f0:.9});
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
/*@include src/inpwin.js*/
/*@include src/h78.js*//*@include src/h8.js*/
// ---- 6. build one house
let cur=null,tagged=false,chkT=0,fpAuto=false,lightT=0,inside=false;
function build(D,b){const T0=performance.now();const X=b.i===H78.id&&b.o0?H78:b.i===H8.id?H8:null,XF=X&&X.O.frame(b),P=X&&b.o0?b.o0.P:b.P;const R=(s=>()=>(s=s*16807%2147483647)/2147483647)((D.seed||b.i*7919)%2147483646+1);
  // min-area rectangle, long side = u
  let best=null;for(let i=0;i<P.length;i++){const a=P[i],c=P[(i+1)%P.length];if(Math.hypot(c[0]-a[0],c[1]-a[1])<.5)continue;const ang=Math.atan2(c[1]-a[1],c[0]-a[0]),ca=Math.cos(ang),sa=Math.sin(ang);let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;
    for(const q of P){const u=(q[0]-b.cx)*ca+(q[1]-b.cz)*sa,v=-(q[0]-b.cx)*sa+(q[1]-b.cz)*ca;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)}const A=(u1-u0)*(v1-v0);if(!best||A<best.A)best={A,ang,u0,u1,v0,v1}}
  let{ang,u0,u1,v0,v1}=best;if(u1-u0<v1-v0){ang+=PI/2;const t=[u0,u1,v0,v1];u0=t[2];u1=t[3];v0=-t[1];v1=-t[0]}
  if(X){ang=XF.ang;const c_=Math.cos(ang),s_=Math.sin(ang);u0=v0=1e9;u1=v1=-1e9;for(const q of P){const u=(q[0]-b.cx)*c_+(q[1]-b.cz)*s_,v=-(q[0]-b.cx)*s_+(q[1]-b.cz)*c_;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)}}
  const MODE=D.inp===2?'apt':D.inp===3?'shop':'house';
  if(MODE==='apt'){const c_=Math.cos(ang),s_=Math.sin(ang),dx=D.fx-b.cx,dz=D.fz-b.cz,du=dx*c_+dz*s_-(u0+u1)/2,dv=-dx*s_+dz*c_-(v0+v1)/2;
    if(Math.abs(du)/((u1-u0)/2)>Math.abs(dv)/((v1-v0)/2)){ang+=PI/2;const t=[u0,u1,v0,v1];u0=t[2];u1=t[3];v0=-t[1];v1=-t[0]}}
  const ca=Math.cos(ang),sa=Math.sin(ang),cu=(u0+u1)/2,cv=(v0+v1)/2,Ox=b.cx+cu*ca-cv*sa,Oz=b.cz+cu*sa+cv*ca,RW=(u1-u0)/2,RD=(v1-v0)/2;
  const toL=(x,z)=>{const dx=x-Ox,dz=z-Oz;return[dx*ca+dz*sa,-dx*sa+dz*ca]},toW=(u,v)=>[Ox+u*ca-v*sa,Oz+u*sa+v*ca],wAng=(tu,tv)=>Math.atan2(tu*sa+tv*ca,tu*ca-tv*sa);
  const L=P.map(q=>toL(q[0],q[1]));const LE=L.map((a,i)=>{const b=L[(i+1)%L.length],ex=b[0]-a[0],ez=b[1]-a[1];return[a[0],a[1],ex,ez,1/(ex*ex+ez*ez||1)]});
  const ins=(u,v,m)=>{if(!pipL(L,u,v))return false;if(!m)return true;const mm=m*m;for(let i=0;i<LE.length;i++){const e=LE[i],x=u-e[0],z=v-e[1];let t=(x*e[2]+z*e[3])*e[4];t=t<0?0:t>1?1:t;const p=x-e[2]*t,q=z-e[3]*t;if(p*p+q*q<mm)return false}return true};
  let NF,SH;if(MODE==='apt'){NF=Math.max(2,Math.min(14,Math.round(b.h/3.0)));SH=b.h/NF;while(SH<2.75&&NF>2){NF--;SH=b.h/NF}}
  else if(MODE==='shop'){NF=1;SH=b.h<5.2?b.h:b.h/Math.max(1,Math.round(b.h/3.6));SH=Math.max(2.8,Math.min(SH,b.h))}
  else{NF=Math.max(1,Math.min(3,Math.round(b.h/3.05)));SH=b.h/NF;if(SH<2.6&&NF>1){NF--;SH=b.h/NF}}
  const fy=k=>b.base+k*SH,TH=MODE==='shop'?.3:Math.max(.3,SH-2.76)/* v151: slab + tiles; rooms come out 2.75 m high */,WT=.2,SK=.15,WI=.06,TOP=MODE==='shop'?b.base+SH:b.top,MOB=!!window.__MOB;
  // the door on the real footprint
  const[dU,dV]=toL(D.fx,D.fz);let de=0,dd=1e9;for(let i=0;i<L.length;i++){const q=segD(dU,dV,L[i],L[(i+1)%L.length]);if(q<dd){dd=q;de=i}}
  const E=L.map((a,i)=>{const c=L[(i+1)%L.length],len=Math.hypot(c[0]-a[0],c[1]-a[1])||1,tu=(c[0]-a[0])/len,tv=(c[1]-a[1])/len;let nu=-tv,nv=tu;const mu=(a[0]+c[0])/2,mv=(a[1]+c[1])/2;if(!pipL(L,mu+nu*.3,mv+nv*.3)){nu=-nu;nv=-nv}return{a,c,len,tu,tv,nu,nv}});
  const ED=E[de];let sD=((dU-ED.a[0])*ED.tu+(dV-ED.a[1])*ED.tv);sD=Math.max(.75,Math.min(ED.len-.75,sD));
  const DP=[ED.a[0]+ED.tu*sD,ED.a[1]+ED.tv*sD];   // door point on the footprint line (local)
  // shops: every business in this building gets its own glass door on the real spot
  const SDO=[];if(MODE==='shop'){for(const q of D.shops||[D]){const[qu,qv]=toL(q.fx,q.fz);let ei=0,ed=1e9;for(let i=0;i<L.length;i++){const d_=segD(qu,qv,L[i],L[(i+1)%L.length]);if(d_<ed){ed=d_;ei=i}}
      const e_=E[ei];if(e_.len<2.4)continue;let ss=(qu-e_.a[0])*e_.tu+(qv-e_.a[1])*e_.tv;ss=Math.max(1.15,Math.min(e_.len-1.15,ss));if(SDO.some(o=>o.e===ei&&Math.abs(o.s-ss)<2.3))continue;
      SDO.push({q,e:ei,s:ss,u:e_.a[0]+e_.tu*ss,v:e_.a[1]+e_.tv*ss})}if(!SDO.length)throw new Error('noshop')}
  // stairs: a straight flight along u against a long side, far from the door
  let CO=null;if(MODE==='apt'){const BW=4.2,LND=1.15,tr=.26,nR=Math.max(16,2*Math.round(SH/.175/2)),nH=nR/2,r=SH/nR,RUN=nH*tr,s0t=LND+RUN,depth=2*RD-2*WT-.06;
    // the hall band goes where the front door is if it fits there, else at the nearest spot along the block where it does
    if(2*RW<BW+.6||depth-s0t<2.0)throw new Error('nocore');const lo=-RW+WT+BW/2+.05,hi=RW-WT-BW/2-.05,c0=Math.max(lo,Math.min(hi,DP[0])),cand=[];
    for(let d=0;d<=2*RW;d+=.5)for(const sg of d?[-1,1]:[1]){const u=c0+sg*d;if(u>=lo&&u<=hi)cand.push(u)}
    for(const sv of[DP[1]>=0?-1:1,DP[1]>=0?1:-1]){const vFar=sv*(RD-WT-.03),vt=t=>vFar-sv*t;for(const uc of cand){const uA=uc-BW/2,uB=uc+BW/2;let ok=true;
        for(const[u,t]of[[uA+.05,.05],[uB-.05,.05],[uA+.05,s0t],[uB-.05,s0t],[uA+.05,s0t+1.6],[uB-.05,s0t+1.6],[uc,.05],[uc,depth-.3]])if(!ins(u,vt(t),.05)){ok=false;break}
        if(ok){CO={sv,BW,LND,tr,nR,nH,r,RUN,s0t,vFar,uA,uB,uc,vt,depth,uL:uA+2.3};break}}if(CO)break}
    if(!CO)throw new Error('nocore')}
  let ST=X?X.ST(SH):null;if(!X&&NF>1&&MODE==='house'){const nR=Math.max(14,Math.round(SH/.178)),rise=SH/nR;let tr=.27;if(2*RW<nR*tr+2.2)tr=.23;const SL=nR*tr;
    let bestS=null;for(const s of[-1,1])for(const e of[-1,1])for(const off of[1.05,1.05+(2*RW-SL-2)*.5,2*RW-SL-.95]){if(off<1.0||off+SL>2*RW-.9)continue;const z0=s>0?RD-WT-1.05:-RD+WT+.05,z1=z0+1.0,x0=e>0?-RW+off:RW-off-SL,x1=x0+SL;
      let ok=true;for(const[x,z]of[[x0,z0],[x1,z0],[x0,z1],[x1,z1],[(x0+x1)/2,z0],[(x0+x1)/2,z1]])if(!ins(x,z,.12)){ok=false;break}if(!ok)continue;
      const sc=Math.hypot((x0+x1)/2-DP[0],(z0+z1)/2-DP[1])+R()*.5;if(!bestS||sc>bestS.sc)bestS={sc,x0,x1,z0,z1,dir:e,nR,rise,tr,SL}}ST=bestS;if(!ST){NF=1;SH=b.h}}
  const inSt=(u,v,m)=>{if(CO){const t=(CO.vFar-v)*CO.sv;return u>CO.uA-m&&u<CO.uB+m&&t>-m-1&&t<CO.s0t+m}return ST&&u>ST.x0-m&&u<ST.x1+m&&v>ST.z0-m&&v<ST.z1+m};
  const HO=CO?[CO.uA,CO.uL,Math.min(CO.vt(0),CO.vt(CO.s0t)),Math.max(CO.vt(0),CO.vt(CO.s0t))]:ST?ST.hole||[ST.x0,ST.x1,ST.z0,ST.z1]:null;
  const W=[],F=[],S=[],G=[],GL=[],MI=[],OB=[],NP=[],acts=[],floors=[],OPN=[],PARTS=[],SASH=[],SG=[],SGR=[];   // walls, furniture, shiny, glow, glass, mirror, collision, npcs, E actions
  const wObb=(u0_,v0_,u1_,v1_,t,y0,h)=>{const mu=(u0_+u1_)/2,mv=(v0_+v1_)/2,l=Math.hypot(u1_-u0_,v1_-v0_);if(l<.05)return;const[wx,wz]=toW(mu,mv);addO(OB,wx,wz,wAng((u1_-u0_)/l,(v1_-v0_)/l),l/2,t/2,y0,h)};
  const wallC=['#f3f0ea','#efece4','#f4f1ea','#e9e4da','#eef0ec'][Math.floor(R()*5)];
  // ---- floors, ceilings, stairs
  const LM=X?L.map(q=>[Math.max(X.O.UD,q[0]),q[1]]):L;const slab=(y,up,hole,mat,list)=>{const cont=(up&&y<b.base+1?L:LM).map(q=>new THREE.Vector2(q[0],q[1]));let holes=[];if(hole)holes=hole.poly?[(up?hole.poly:hole.polyC||hole.poly).map(q=>new THREE.Vector2(q[0],q[1]))]:[[new THREE.Vector2(hole[0],hole[2]),new THREE.Vector2(hole[1],hole[2]),new THREE.Vector2(hole[1],hole[3]),new THREE.Vector2(hole[0],hole[3])]];
    let tri;try{tri=THREE.ShapeUtils.triangulateShape(cont,holes)}catch(e){return}const pts=cont.concat(...holes),p=[],n=[],uv=[],ix=[];for(const q of pts){p.push(q.x,y,q.y);n.push(0,up?1:-1,0);uv.push(q.x/2.4,q.y/2.4)}
    for(const t of tri)up?ix.push(t[0],t[2],t[1]):ix.push(t[0],t[1],t[2]);
    // make the winding face the right way whatever the polygon orientation
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);
    const m=new THREE.Mesh(g,mat);m.material.side=THREE.DoubleSide;m.receiveShadow=true;list.push(m)};
  const extra=[];
  for(let k=0;k<NF;k++){const hole=k>0&&HO?HO:null;slab(fy(k)+.002,true,hole,k===0||MODE==='shop'?MS.porc:MS.parq,extra);
    const ctop=k===NF-1?(MODE==='shop'?TOP-.12:Math.min(TOP-.12,fy(k)+2.76)):fy(k+1)-TH;slab(ctop,false,k<NF-1&&HO?HO:null,MS.ceil,extra);floors.push({y:fy(k),ct:ctop})}
  if(ST&&!X){for(let k=0;k<NF-1;k++){const y0=fy(k);for(let j=0;j<ST.nR;j++){const a=ST.dir>0?ST.x0+j*ST.tr:ST.x1-(j+1)*ST.tr,top=y0+(j+1)*ST.rise;bx(W,ST.tr,top-y0-.03,1.0,a+ST.tr/2,y0,(ST.z0+ST.z1)/2,'#e6e1d6');bx(F,ST.tr+.02,.03,1.02,a+ST.tr/2,top-.03,(ST.z0+ST.z1)/2,'#cfc6b6')}
      // banister on the open side, slab edges around the hole
      const zo=ST.z0<0?ST.z1+.02:ST.z0-.02,ub=ST.dir>0?ST.x0:ST.x1,ut=ST.dir>0?ST.x1:ST.x0,sl=Math.atan2(SH,ST.SL);
      for(let j=0;j<=ST.nR;j+=3){const x=ub+(ut-ub)*j/ST.nR;bx(S,.03,.92,.03,x,y0+j*ST.rise,zo,'#3a3d40')}
      {const mx=(ub+ut)/2;L_rail(S,ub,ut,zo,y0+.92,y0+.92+SH,'#3a3d40')}
      const y1=fy(k+1);bx(W,ST.x1-ST.x0,TH,.04,(ST.x0+ST.x1)/2,y1-TH,ST.z0,'#efece6');bx(W,ST.x1-ST.x0,TH,.04,(ST.x0+ST.x1)/2,y1-TH,ST.z1,'#efece6');
      // the railing around the hole upstairs (open at the top of the flight)
      const zr=ST.z0<0?ST.z1:ST.z0;bx(S,ST.x1-ST.x0,.05,.05,(ST.x0+ST.x1)/2,y1+.95,zr,'#3a3d40');bx(GL,ST.x1-ST.x0-.1,.9,.02,(ST.x0+ST.x1)/2,y1+.03,zr,'#ffffff');
      const xb=ST.dir>0?ST.x0:ST.x1;bx(S,.05,.05,1.0,xb,y1+.95,(ST.z0+ST.z1)/2,'#3a3d40');bx(GL,.02,.9,.95,xb,y1+.03,(ST.z0+ST.z1)/2,'#ffffff');
      wObb(ST.x0,zr,ST.x1,zr,.12,y1-.1,y1+1.0);wObb(xb,ST.z0,xb,ST.z1,.12,y1-.1,y1+1.0)}}
  // apartment core: two flights per storey with a half landing (scissor), the lift shaft beside them
  const lifts=[];if(CO){const{vt,uA,uL,uB,LND,tr,nH,r,RUN,s0t}=CO,cA=uA+.575,cB=uA+1.725,ulc=(uL+.1+uB)/2;
    for(let k=0;k<NF;k++){const y0=fy(k),hh=floors[k].ct-y0;
      if(k<NF-1){for(let j=0;j<nH;j++){const ta=s0t-(j+.5)*tr,topA=y0+(j+1)*r;bx(W,1.1,r+.18,tr,cA,topA-r-.18,vt(ta),'#e3ded3');bx(F,1.12,.025,tr+.02,cA,topA-.025,vt(ta),'#bfb6a6');
          const tb_=LND+(j+.5)*tr,topB=y0+SH/2+(j+1)*r;bx(W,1.1,r+.18,tr,cB,topB-r-.18,vt(tb_),'#e3ded3');bx(F,1.12,.025,tr+.02,cB,topB-.025,vt(tb_),'#bfb6a6')}
        bx(W,2.3,.2,LND,uA+1.15,y0+SH/2-.2,vt(LND/2),'#e3ded3');bx(F,2.3,.02,LND,uA+1.15,y0+SH/2-.02,vt(LND/2),'#cfc6b6');
        // the wall between the flights, a handrail on it
        bx(W,.1,fy(k+1)-TH-y0,RUN,uA+1.15,y0,vt(LND+RUN/2),'#ece8e0');wObb(uA+1.15,vt(LND),uA+1.15,vt(s0t),.1,y0-.1,fy(k+1)-.25);
        for(const sd of[-1,1]){const g=new THREE.BoxGeometry(.04,.04,Math.hypot(RUN,SH/2));const yy=y0+.9+SH/4+(sd<0?0:SH/2),ry=0;S.push({g,m:TR(uA+1.15+sd*.07,yy,vt(LND+RUN/2),Math.atan2(SH/2,RUN)*(sd<0?-1:1)*CO.sv,0,0),c:col('#3a3d40')})}}
      // lift: shaft wall, front with closed steel doors, call buttons, floor number
      bx(W,.1,hh,s0t,uL+.05,y0,vt(s0t/2),'#ece8e0');const ft=s0t+.05;
      bx(W,ulc-.5-uL,hh,.12,(uL+ulc-.5)/2,y0,vt(ft),'#e6e2da');bx(W,uB-ulc-.5,hh,.12,(ulc+.5+uB)/2,y0,vt(ft),'#e6e2da');bx(W,1.0,hh-2.1,.12,ulc,y0+2.1,vt(ft),'#e6e2da');
      bx(S,.49,2.08,.04,ulc-.25,y0,vt(ft+.04),'#b9bcc0');bx(S,.49,2.08,.04,ulc+.25,y0,vt(ft+.04),'#b9bcc0');bx(F,1.12,.08,.06,ulc,y0+2.1,vt(ft+.05),'#8c8f93');
      bx(S,.09,.22,.03,ulc+.72,y0+1.1,vt(ft+.07),'#c9ccd0');bx(G,.05,.05,.02,ulc+.72,y0+1.16,vt(ft+.085),'#ffcf6b');bx(G,.22,.1,.02,ulc,y0+2.22,vt(ft+.07),'#ff5a36');
      wObb((uL+uB)/2,vt(0),(uL+uB)/2,vt(s0t+.06),uB-uL,y0-.1,y0+hh);lifts.push({k,u:ulc,v:vt(s0t+.75)});
      // wall-mounted light on each landing
      cy(G,.16,.04,ulc-1.6,floors[k].ct-.05,vt(s0t+1.0),'#fff6e2')}}
  function L_rail(list,ua,ub_,z,ya,yb,c){const l=Math.hypot(ub_-ua,yb-ya),g=new THREE.BoxGeometry(l,.05,.05);list.push({g,m:TR((ua+ub_)/2,(ya+yb)/2,z,0,0,Math.atan2(yb-ya,ub_-ua)),c:col(c)})}
  // ---- exterior walls with openings (door on floor 0, windows everywhere)
  for(let k=0;k<NF;k++){const y0=fy(k),h=(k===NF-1?TOP-.1:fy(k+1))-y0;
    for(let i=0;i<E.length;i++){const e=E[i];if(e.len<.3)continue;const op=[];
      const gaps=[];if(k===0){if(MODE==='shop'){for(const o of SDO)if(o.e===i){op.push({s:o.s,w:1.9,lo:0,hi:2.6,door:1,slide:1});gaps.push([o.s,1.0])}}else if(i===de){op.push({s:sD,w:1.0,lo:0,hi:2.15,door:1});gaps.push([sD,.5])}}
      const shopE=MODE==='shop'&&gaps.length;
      // v153: the windows of the room are the windows you see from the street (same place, same size)
      if(X){for(const[u,v,f,kn,so]of X.O.OPS){if(f!==k||segD(u,v,e.a,e.c)>.35)continue;const K=X.O.K[kn];op.push({s:(u-e.a[0])*e.tu+(v-e.a[1])*e.tv,w:K.w,lo:Math.max(.03,K.y-K.h/2),hi:K.y+K.h/2,kd:K.door?1:0,shut:so?1:0,go:K.go});if(K.go)gaps.push([(u-e.a[0])*e.tu+(v-e.a[1])*e.tv,K.w/2-.02,1])}}
      else if(b.wo){const WO=b.wo;for(let q=0;q<WO.length;q+=6){if(WO[q]!==i)continue;const s=WO[q+1],ww=WO[q+3],yc=b.base+WO[q+2]-y0,lo=yc-WO[q+4]/2,hi=yc+WO[q+4]/2;if(yc<0||yc>h||op.some(o=>Math.abs(o.s-s)<(o.w+ww)/2+.04))continue;const pu=e.a[0]+e.tu*s+e.nu*.4,pv=e.a[1]+e.tv*s+e.nv*.4;if(!ins(pu,pv,0))continue;
          op.push({s,w:ww,lo:Math.max(.03,lo),hi:Math.min(hi,h-.1),kd:WO[q+5],shut:inSt(pu,pv,.02)?1:0})}}
      else if(e.len>=2.0){const n=Math.max(1,Math.floor((e.len-.8)/(shopE?2.9:3.1))),ww=shopE?2.3:e.len<3?.9:1.3;for(let j=0;j<n;j++){const s=e.len*(j+.5)/n;if(op.some(o=>Math.abs(o.s-s)<(o.w+ww)/2+.35))continue;
          const pu=e.a[0]+e.tu*s+e.nu*.4,pv=e.a[1]+e.tv*s+e.nv*.4;if(inSt(pu,pv,.1))continue;if(s<ww/2+.35||s>e.len-ww/2-.35)continue;op.push(shopE?{s,w:ww,lo:.32,hi:Math.min(2.65,h-.3)}:{s,w:ww,lo:.92,hi:Math.min(2.3,h-.35)})}}
      op.sort((p,q)=>p.s-q.s);
      const S0=X&&k?(X.O.UD-e.a[0])*e.tu:0,piece=(s0,s1,ya,yb)=>{if(X&&k){if(Math.abs(e.tu)<.5){if(e.a[0]<X.O.UD)return}else if(e.tu>0)s0=Math.max(s0,S0);else s1=Math.min(s1,S0)}if(s1-s0<.02||yb-ya<.02)return;const ms=(s0+s1)/2,off=SK+WI/2,u=e.a[0]+e.tu*ms+e.nu*off,v=e.a[1]+e.tv*ms+e.nv*off,ry=Math.atan2(-e.tv,e.tu);
        W.push({g:BG,m:TR(u,y0+(ya+yb)/2,v,0,ry,0,s1-s0,yb-ya,WI),c:col(wallC)})};
      const wfc=X?X.O.fc:/^mod|com|shop|off|pub/.test(b.fk||'')?'#33373b':'#f4f4f2';let s=-.12;for(const o of op){const cu=e.a[0]+e.tu*o.s,cv_=e.a[1]+e.tv*o.s,ry=Math.atan2(-e.tv,e.tu),off=SK+WI/2;if(o.shut){bx(F,o.w-.1,o.hi-o.lo-.1,.012,cu+e.nu*(SK-.03),y0+o.lo+.05,cv_+e.nv*(SK-.03),'#23282c',ry);continue}piece(s,o.s-o.w/2,0,h);piece(o.s-o.w/2,o.s+o.w/2,o.hi,h);if(o.lo>0)piece(o.s-o.w/2,o.s+o.w/2,0,o.lo);s=o.s+o.w/2;
        OPN.push({k,e:i,s:o.s,u:cu+e.nu*off,v:cv_+e.nv*off,hw:o.w/2,door:o.door,nu:e.nu,nv:e.nv,tu:e.tu,tv:e.tv,lo:o.lo,hi:o.hi});
        if(!o.door){// frame, glass, inner sill, curtains
          const fr=(w,hh,dx,dy)=>bx(F,w,hh,.07,cu+e.nu*(off-.03)+e.tu*dx,y0+dy,cv_+e.nv*(off-.03)+e.tv*dx,wfc,ry);
          fr(o.w,.06,0,o.lo);fr(o.w,.06,0,o.hi-.06);fr(.06,o.hi-o.lo,-o.w/2+.03,o.lo);fr(.06,o.hi-o.lo,o.w/2-.03,o.lo);
          SASH.push({k,u:cu+e.nu*(off-.02),v:cv_+e.nv*(off-.02),tu:e.tu,tv:e.tv,nu:e.nu,nv:e.nv,ry,y:y0+o.lo+.06,w:o.w-.12,h:o.hi-o.lo-.12,kd:shopE?2:o.kd||0,c:wfc});if(o.go){/* v188: a glass sliding door you walk through: one half stands still, the other one slides away by itself */const W_=SASH[SASH.length-1],hf=(a,b)=>wObb(cu+e.tu*a+e.nu*off,cv_+e.tv*a+e.nv*off,cu+e.tu*b+e.nu*off,cv_+e.tv*b+e.nv*off,.08,y0,y0+o.hi);hf(-o.w/2,0);hf(0,o.w/2);W_.go=OB[OB.length-1]}
          bx(F,o.w+.12,.03,.26,cu+e.nu*(WT+.1),y0+o.lo-.03,cv_+e.nv*(WT+.1),'#e9e4da',ry);
          if(MODE==='shop'&&R()<.75){const cc_=['#e9e1d0','#d8d2c4','#c8d3d9','#e6d8c3','#bfc8b6'][Math.floor(R()*5)];for(const sd of[-1,1])bx(F,.42,Math.min(h-.15,o.hi+.12),.05,cu+e.tu*sd*(o.w/2+.12)+e.nu*(WT+.07),y0+.02,cv_+e.tv*sd*(o.w/2+.12)+e.nv*(WT+.07),cc_,ry);
            bx(S,o.w+1.1,.03,.03,cu+e.nu*(WT+.07),y0+Math.min(h-.12,o.hi+.14),cv_+e.nv*(WT+.07),'#9a9a96',ry)}}
        else{// door frame inside
          for(const sd of[-1,1])bx(F,.07,o.hi+.07,WT+.04,cu+e.tu*sd*(o.w/2+.035)+e.nu*off,y0,cv_+e.tv*sd*(o.w/2+.035)+e.nv*off,'#f4f4f2',ry);bx(F,o.w+.14,.07,WT+.04,cu+e.nu*off,y0+o.hi,cv_+e.nv*off,'#f4f4f2',ry)}}
      piece(s,e.len+.12,0,h);
      // skirting
      if(MODE==='shop')bx(F,e.len,.08,.015,e.a[0]+e.tu*e.len/2+e.nu*(.01+WT+.008),y0,e.a[1]+e.tv*e.len/2+e.nv*(.01+WT+.008),'#e2ddd3',Math.atan2(-e.tv,e.tu));
      // collision: the ring wall (door gap on floor 0)
      const ou=e.nu*(SK+WI/2),ov=e.nv*(SK+WI/2);if(gaps.length){gaps.sort((p,q)=>p[0]-q[0]);let a0=0;for(const[gs,gw]of gaps){if(gs-gw>a0)wObb(e.a[0]+e.tu*a0+ou,e.a[1]+e.tv*a0+ov,e.a[0]+e.tu*(gs-gw)+ou,e.a[1]+e.tv*(gs-gw)+ov,WT,y0-.6,y0+h);a0=gs+gw}
        if(a0<e.len)wObb(e.a[0]+e.tu*a0+ou,e.a[1]+e.tv*a0+ov,e.c[0]+ou,e.c[1]+ov,WT,y0-.6,y0+h)}
      else wObb(e.a[0]+ou,e.a[1]+ov,e.c[0]+ou,e.c[1]+ov,WT,k===0?y0-.6:y0,y0+h)}}
  // ---- partitions and rooms
  const doorsIn=[],occ0=[];const part=(k,ua,va,ub_,vb,doorAt)=>{const y0=fy(k),h=floors[k].ct-y0,l=Math.hypot(ub_-ua,vb-va),tu=(ub_-ua)/l,tv=(vb-va)/l,ry=Math.atan2(-tv,tu);const runs=[];let st=-1;
    for(let s=0;s<=l+1e-6;s+=.15){const u=ua+tu*s,v=va+tv*s,ok=s<l&&ins(u,v,WT+.02)&&(X||CO||!inSt(u,v,.75));if(ok&&st<0)st=s;if(!ok&&st>=0){runs.push([st,s]);st=-1}}if(st>=0)runs.push([st,l]);for(const r of runs){if(r[0]>0)r[0]=Math.max(0,r[0]-.14);if(r[1]<l)r[1]=Math.min(l,r[1]+.14)}
    for(const[r0,r1]of runs){if(r1-r0<.4)continue;const pq={k,ua,va,tu,tv,r0,r1};PARTS.push(pq);let ds=doorAt===undefined?(r0+r1)/2:Math.max(r0+.6,Math.min(r1-.6,doorAt));const hasD=doorAt!==-1&&r1-r0>1.05;ds=Math.max(r0+.52,Math.min(r1-.52,ds));pq.hasD=hasD;pq.ds=ds;
      const seg=(s0,s1,ya,yb)=>{if(s1-s0<.02)return;const ms=(s0+s1)/2;W.push({g:BG,m:TR(ua+tu*ms,y0+(ya+yb)/2,va+tv*ms,0,ry,0,s1-s0,yb-ya,.12),c:col(wallC)});};
      if(hasD){seg(r0,ds-.45,0,h);seg(ds+.45,r1,0,h);seg(ds-.45,ds+.45,2.1,h);const du=ua+tu*ds,dv=va+tv*ds;doorsIn.push({k,u:du,v:dv,nu:-tv,nv:tu});
        for(const sd of[-1,1])bx(F,.06,2.12,.16,du+tu*sd*.48,y0,dv+tv*sd*.48,X&&X.pf||'#f4f4f2',ry);bx(F,1.02,.06,.16,du,y0+2.1,dv,X&&X.pf||'#f4f4f2',ry);
        wObb(ua+tu*r0,va+tv*r0,ua+tu*(ds-.45),va+tv*(ds-.45),.12,y0-.1,y0+h);wObb(ua+tu*(ds+.45),va+tv*(ds+.45),ua+tu*r1,va+tv*r1,.12,y0-.1,y0+h)}
      else{seg(r0,r1,0,h);wObb(ua+tu*r0,va+tv*r0,ua+tu*r1,va+tv*r1,.12,y0-.1,y0+h)}}};
  const rooms=[];const sd=DP[0]>=0?1:-1;
  // rooms that fall outside an L-shaped footprint are dropped; every home keeps a bedroom and a bathroom
  const trimRooms=all=>{for(let i=all.length;i--;){const r=all[i];let n=0;for(let a=0;a<12;a++)for(let c=0;c<12;c++)if(ins(r.x0+(r.x1-r.x0)*(a+.5)/12,r.z0+(r.z1-r.z0)*(c+.5)/12,.15))n++;const A=r.A=n/144*(r.x1-r.x0)*(r.z1-r.z0);if(A<2&&!['living','corr','hall'].includes(r.t))all.splice(i,1)}
    for(const un of new Set(all.map(r=>r.un))){const rs=all.filter(r=>r.un===un),by=(ts,m)=>rs.filter(r=>ts.includes(r.t)&&r.A>=m).sort((a,b)=>b.A-a.A);if(!rs.some(r=>r.t==='living'))continue;if(!by(['master'],6)[0]){const q=by(['kids','guest','bed2','office','kidsplay'],5)[0]||by(['bath'],7)[0];if(q){for(const r of rs)if(r.t==='master')r.t='guest';q.t='master'}}
      if(!by(['bath'],3.1)[0]){const q=by(['kids','guest','bed2','office'],3).pop();if(q)q.t='bath'}}};
  // v144: houses. Ground floor: a living half with the front door, and a strip of service rooms, each with its own door to it. Upstairs: a corridor beside the
  // stairs with the bedrooms along it (when the house is deep enough), else three rooms. The plan seed can be changed in the design mode.
  const SVH=MODE==='house'&&ROOMS.STORE['h'+b.i],PSD=SVH&&SVH.ps||0,RP=PSD?DEC.rs(PSD*7717+3):R;
  if(X)X.plan(part,rooms,RW,RD);
  if(MODE==='house'&&!X){const xp=-sd*RW*(.1+RP()*.16),sx0=sd>0?-RW:xp,sx1=sd>0?xp:RW,sw=sx1-sx0-WT;
    // the part of the strip that is really inside the walls (L-shaped houses)
    const inF=z=>{let n=0;for(let i=0;i<9;i++)if(ins(sx0+(sx1-sx0)*(i+.5)/9,z,.1))n++;return n/9};let zA=-RD,zB=RD;while(zA<0&&inF(zA+.25)<.6)zA+=.1;while(zB>0&&inF(zB-.25)<.6)zB-=.1;if(zA<-RD+.35)zA=-RD;if(zB>RD-.35)zB=RD;if(zB-zA<3){zA=-RD;zB=RD}
    const D2=zB-zA-2*WT;const ss=ST&&(sd>0?ST.x0<xp+.4:ST.x1>xp-.4)?(ST.z0>0?1:-1):0;
    let L_=NF===1?(D2>=10.4?[['kitchen',1.25],['bath',0,2.2],['kids',1],['master',1.15]]:D2>=7.4?[['kitchen',1],['bath',0,2.1],['master',1.1]]:[['bath',0,1.9],['master',1]]):D2-(ss?1.15:0)<4.6?[['kitchen',1]]:D2>=9?[['kitchen',1.3],['bath',0,1.9],[RP()<.6?'office':'guest',1]]:[['kitchen',1.1],[RP()<.6?'office':'guest',1]];if(sw<2.3)L_=NF===1&&sw>1.5?[['bath',1]]:[['kitchen',1]];const opK=!L_.some(q=>q[0]==='kitchen');
    if(ss>0||(!ss&&RP()<.5))L_.reverse();const fx=L_.reduce((a,q)=>a+(q[2]||0),0),W_=L_.reduce((a,q)=>a+q[1],0),sr=ss?1.15:0;let z=zA;L_.forEach((q,n)=>{const first=n===0,last=n===L_.length-1;let h=q[2]||(D2-fx-sr)*q[1]/W_;if(first)h+=WT;if(ss&&(ss>0?last:first))h+=1.15;const z1=last?zB:z+h;
      part(0,xp,z,xp,z1,(z1-z)/2+(first?WT/2:last?-WT/2:0)+(ss&&(ss>0?last:first)?-ss*.55:0));if(!last)part(0,sx0,z1,sx1,z1,-1);rooms.push({k:0,t:q[0],x0:sx0,x1:sx1,z0:z,z1});z=z1});
    rooms.push({k:0,t:'living',kit:opK?1:0,x0:sd>0?xp:-RW,x1:sd>0?RW:xp,z0:-RD,z1:RD});
    for(let k=1;k<NF;k++){const sz=ST.z0>0?1:-1,zo=sz>0?ST.z0:ST.z1,zc=zo-sz*1.3,rem=sz>0?zc+RD-WT:RD-WT-zc;
      if(rem>=2.75){// corridor plan
        const xL=-RW,xR=RW,eL=Math.min(ST.x0-1.2,-RW+WT+3),eR=Math.max(ST.x1+1.2,RW-WT-3),wzo=sz>0?RD:-RD;let bath=0;let c0=xL,c1=xR;const zz=[Math.min(zc,wzo),Math.max(zc,wzo)];
        if(xR-WT-eR>=1.7){part(k,eR,zc,eR,wzo,.72);rooms.push({k,t:'bath',x0:eR,x1:xR,z0:zz[0],z1:zz[1]});c1=eR;bath=1}
        if(eL-xL-WT>=1.7){part(k,eL,zc,eL,wzo,.72);rooms.push({k,t:bath?(RP()<.5?'office':'guest'):'bath',x0:xL,x1:eL,z0:zz[0],z1:zz[1]});c0=eL;bath=1}
        const n=Math.max(1,Math.min(4,Math.round((2*RW-2*WT)/(3.7+RP()*.7)))),types=['master',k===1?'kids':'guest','guest','kids'].slice(0,n);if(!bath&&n>1)types[n-1]='bath';if(RP()<.5)types.reverse();
        const wts=types.map(t=>t==='master'?1.35:t==='bath'?.7:1),ws=wts.reduce((a,q)=>a+q,0);let x=xL;types.forEach((t,m)=>{const x1=m===n-1?xR:x+2*RW*wts[m]/ws;let da=(x+x1)/2;da=Math.max(c0+.6,Math.min(c1-.6,da));part(k,x,zc,x1,zc,Math.max(.62,Math.min(x1-x-.62,da-x)));if(m<n-1)part(k,x1,zc,x1,-wzo,-1);const far=-wzo,dep=rem>7.2&&t!=='bath'&&x1-x>2.5?(t==='kids'?3.4:t==='master'?2.7:3):0;if(dep){const zs=far+sz*(dep+WT);part(k,x,zs,x1,zs,(x1-x)/2);rooms.push({k,t:t==='kids'?'kidsplay':t==='master'?'bath':'office',fx:1,x0:x,x1,z0:Math.min(far,zs),z1:Math.max(far,zs)});rooms.push({k,t,x0:x,x1,z0:Math.min(zs,zc),z1:Math.max(zs,zc)})}else rooms.push({k,t,x0:x,x1,z0:sz>0?-RD:zc,z1:sz>0?zc:RD});x=x1});
        rooms.push({k,t:'corr',x0:c0,x1:c1,z0:zz[0],z1:zz[1]})}
      else if(2*RD<5.3){// a very shallow house: the rooms stand in a row
        const ts=RW>7.5?['master','bath','kids','guest']:['master','bath','kids'];if(RP()<.5)ts.reverse();const ws=ts.map(t=>t==='master'?1.3:t==='bath'?.65:1),sm=ws.reduce((a,q)=>a+q,0);let x=-RW;ts.forEach((t,m)=>{const x1=m===ts.length-1?RW:x+2*RW*ws[m]/sm;if(m<ts.length-1)part(k,x1,-RD,x1,RD,ST.z0>0?WT+.75:2*RD-WT-.75);rooms.push({k,t,x0:x,x1,z0:-RD,z1:RD});x=x1})}
      else{const xq=(RP()-.5)*RW*.3;const bz=RD*2>6?-RD+2.6:0;const sideB=RP()<.5?-1:1,bx0=sideB<0?-RW:xq,bx1=sideB<0?xq:RW;part(k,xq,-RD,xq,bz);part(k,xq,bz,xq,RD);part(k,bx0,bz,bx1,bz,-1);
        rooms.push({k,t:'bath',x0:bx0,x1:bx1,z0:-RD,z1:bz},{k,t:k===1?'kids':'bed2',x0:bx0,x1:bx1,z0:bz,z1:RD},{k,t:'master',x0:sideB<0?xq:-RW,x1:sideB<0?RW:xq,z0:-RD,z1:RD})}}
trimRooms(rooms)}
  // apartments: the hall band (lobby / landings) splits every floor into two flats
  if(CO){const{vt,uA,uB,s0t,depth}=CO,td=s0t+1.0;
    // where the building really starts along a column of rooms (L-shaped blocks)
    const t0_=(a,b)=>{for(let t=0;t<depth;t+=.2){let n=0;for(let i=0;i<7;i++)if(ins(a+(b-a)*(i+.5)/7,vt(t+.25),.1))n++;if(n>=4)return t<.6||t>depth-6?0:t}return 0};
    for(let k=0;k<NF;k++){for(const side of[-1,1]){const fx0=side<0?-RW:uB+.06,fx1=side<0?uA-.06:RW,w=fx1-fx0,pu=side<0?uA-.06:uB+.06,flat=w>=3.2;
        part(k,pu,vt(-1),pu,vt(depth+1),flat?td+1:-1);if(!flat)continue;
        // the flat's front door stands open into the flat, a name plate on the landing side
        {const y_=fy(k),io=side<0?-1:1,hv=vt(td+.45),ry=Math.atan2(0,1);bx(F,.9,2.05,.05,pu+io*.5,y_,hv+(CO.sv>0?-.03:.03)*0,['#6b4a35','#3b3f44','#8a6a4a','#2f3a33'][Math.floor(R()*4)]);bx(S,.03,.03,.12,pu+io*.85,y_+1.0,hv,'#c9b27a');
          bx(F,.02,.1,.22,pu-io*.08,y_+1.55,vt(td-.75),'#c9a94e');bx(F,.025,.02,.6,pu-io*.075,y_+.005,vt(td),'#6b5a4a')}
        const fam=SUR[Math.floor(R()*SUR.length)],tS=Math.max(2.9,Math.min(depth-2.9,depth*(.45+R()*.1))),vm=vt(tS),z_=(a,b_)=>[Math.min(a,b_),Math.max(a,b_)];
        part(k,fx0,vm,fx1,vm,side<0?w-1.0:1.0);const[lz0,lz1]=z_(vm,vt(depth+.3));const un='_'+k+(side<0?'a':'b');rooms.push({k,t:'living',kit:1,un,x0:fx0,x1:fx1,z0:lz0,z1:lz1,fam});
        if(w>=5.4){const xm=side<0?fx0+w*.55:fx1-w*.55,inB=side<0?[xm,fx1]:[fx0,xm],out=side<0?[fx0,xm]:[xm,fx1];part(k,xm,vm,xm,vt(-1),.9);const t1=t0_(inB[0],inB[1]),vb=vt(t1+2.4);part(k,inB[0],vb,inB[1],vb,(inB[1]-inB[0])/2);
          const[mz0,mz1]=z_(vt(-.3),vm),[bz0,bz1]=z_(vt(t1-.3),vb),[kz0,kz1]=z_(vb,vm);rooms.push({k,t:'master',x0:out[0],x1:out[1],z0:mz0,z1:mz1,fam,un},{k,t:'bath',x0:inB[0],x1:inB[1],z0:bz0,z1:bz1,fam,un},{k,t:R()<.6?'kids':'bed2',x0:inB[0],x1:inB[1],z0:kz0,z1:kz1,fam,un})}
        else{const t1=t0_(fx0,fx1),vb=vt(t1+2.4);part(k,fx0,vb,fx1,vb,w/2);const[bz0,bz1]=z_(vt(t1-.3),vb),[mz0,mz1]=z_(vb,vm);rooms.push({k,t:'bath',x0:fx0,x1:fx1,z0:bz0,z1:bz1,fam,un},{k,t:'master',x0:fx0,x1:fx1,z0:mz0,z1:mz1,fam,un})}}
      // the core is never furnished; the hall/landing gets its own lights (and the lobby things on the ground floor)
      occ0.push({k,x0:uA-.1,x1:uB+.1,z0:-RD-1,z1:RD+1});{const a=vt(s0t+.1),b_=vt(depth+.2);rooms.push({k,t:'hall',x0:uA,x1:uB,z0:Math.min(a,b_),z1:Math.max(a,b_)})}}trimRooms(rooms)}
  // shops: one unit per business along the frontage, a stock room at the back of deep units
  if(MODE==='shop'){const us=SDO.map(o=>o).sort((p,q)=>p.u-q.u);const bnd=[];for(let i=0;i+1<us.length;i++){let m_=(us[i].u+us[i+1].u)/2;const sd=o=>Math.abs(E[o.e].nu)>Math.abs(E[o.e].nv);// a shop entered from the end wall needs real depth: it may reach up to the neighbour's door
      if(i===0&&sd(us[0])&&!sd(us[1]))m_=Math.max(m_,Math.min(-RW+6,us[1].u-1.15));if(i===us.length-2&&sd(us[i+1])&&!sd(us[i]))m_=Math.min(m_,Math.max(RW-6,us[i].u+1.15));if(us[i+1].u-us[i].u>2.6)bnd.push(m_)}
    for(const x of bnd)part(0,x,-RD-1,x,RD+1,-1);const xs=[-RW,...bnd,RW];
    for(let i=0;i+1<xs.length;i++){const x0=xs[i]+(i?.06:0),x1=xs[i+1]-(i+1<xs.length-1?.06:0),o=us.find(q=>q.u>x0&&q.u<x1)||us[0],e_=E[o.e];
      const back=Math.abs(e_.nv)>=Math.abs(e_.nu)?(e_.nv>0?'z1':'z0'):(e_.nu>0?'x1':'x0'),front={z1:'z0',z0:'z1',x1:'x0',x0:'x1'}[back];
      const r={k:0,t:'shop',x0,x1,z0:-RD,z1:RD,sh:o.q.sh||{cat:'office',name:o.q.name||'',bg:'#1f3b5a',fg:'#ffffff'},back,front,du:o.u,dv:o.v,nu:e_.nu,nv:e_.nv};
      if(back[0]==='z'&&2*RD>9.5&&x1-x0>3.2){const vb=back==='z1'?RD-2.6:-RD+2.6;part(0,x0,vb,x1,vb,(x1-x0)*.8);if(back==='z1')r.z1=vb;else r.z0=vb;rooms.push({k:0,t:'store',x0,x1,z0:back==='z1'?vb:-RD,z1:back==='z1'?RD:vb})}
      rooms.push(r)}}
  // ---- furniture
  const occ=occ0;const free=(k,x0,x1,z0,z1,tall)=>{for(const[x,z]of[[x0,z0],[x1,z0],[x0,z1],[x1,z1],[(x0+x1)/2,(z0+z1)/2]])if(!ins(x,z,WT+.03))return false;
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
  const famN=SUR[Math.floor(R()*SUR.length)],famK=MODE==='house'?2+Math.floor(R()*3):MOB?3:6;let fam=0,curFam=null;
  const npc=(x,z,y,h,sit)=>{const fN=curFam||famN;if(fam>=famK)return;fam++;const[wx,wz]=toW(x,z);const n=newHuman(wx,wz,{state:'stand',h:h-ang,keep:true,y,sit:sit?'bench':undefined});n.y=y;NP.push(n);acts.push({n,t:'לדבר עם משפחת '+fN,f:()=>toast('משפחת '+fN,LINES[Math.floor(Math.random()*LINES.length)],3)})};
  const FOOD=new Set(['cafe','rest','pizza','bakery','patisserie','grill','deli','fish','bar','wine','fast','icecream']),RET=new Set(['super','pharm','books','florist','fashion','photo','toys','shoes','kiosk','market','pet','optic','electronics','home']);
  const PAL=['#e63946','#f1c40f','#2a9d8f','#264653','#e76f51','#8ecae6','#ffb703','#6a4c93','#f4f1de','#90be6d','#ef476f','#118ab2'],pc=()=>PAL[Math.floor(R()*PAL.length)];
  const loc=(p,lx,lz)=>{const c=Math.cos(p.ry),s_=Math.sin(p.ry);return[p.x+lx*c+lz*s_,p.z-lx*s_+lz*c]};
  // a point of the shop room measured from its shop front: a = 0..1 across, d = metres in from the front wall
  const rpt=(r,a,d)=>{const b_=r.back;if(b_==='z1')return[r.x0+a*(r.x1-r.x0),r.z0+d];if(b_==='z0')return[r.x0+a*(r.x1-r.x0),r.z1-d];if(b_==='x1')return[r.x0+d,r.z0+a*(r.z1-r.z0)];return[r.x1-d,r.z0+a*(r.z1-r.z0)]};
  const ryB=b_=>({z1:0,z0:PI,x1:PI/2,x0:-PI/2})[b_];
  // v153: the shop is furnished by SHOPX in a frame that starts at its door (x across, z into the shop)
  function shopFit(r,y0,ct){const sh=r.sh,z_=r.back[0]==='z',ry=ryB(r.back),nu=Math.sin(ry),nv=Math.cos(ry),d0=Math.max(0,Math.min((z_?r.z1-r.z0:r.x1-r.x0)*.5,(r.du-(r.back==='x1'?r.x0:r.back==='x0'?r.x1:0))*nu+(r.dv-(r.back==='z1'?r.z0:r.back==='z0'?r.z1:0))*nv)),W=(z_?r.x1-r.x0:r.z1-r.z0)-2*WT-.03,Dp=(z_?r.z1-r.z0:r.x1-r.x0)-d0-2*WT-.03;if(W<2||Dp<2)return;
    const ou=z_?(r.x0+r.x1)/2:(r.back==='x1'?r.x0+d0+WT:r.x1-d0-WT),ov=z_?(r.back==='z1'?r.z0+d0+WT:r.z1-d0-WT):(r.z0+r.z1)/2,c=Math.cos(ry),s_=Math.sin(ry),T=(x,z)=>[ou+x*c+z*s_,ov-x*s_+z*c],dx=(r.du-ou)*c-(r.dv-ov)*s_,q90=Math.abs(s_)>.5;
    const ok=(x,z,hw,hd,t)=>{const[u,v]=T(x,z),a=q90?hd:hw,b_=q90?hw:hd;return free(0,u-a+.02,u+a-.02,v-b_+.02,v+b_-.02,t)};
    const S=SHOPX.build({sh,W,D:Dp,H:ct-y0,seed:Math.abs(Math.floor((D.seed||.3)*1e6)+Math.floor(ou*97+ov*31))%99991+3,dx:Math.abs(dx)<W/2?dx:0,ok,mode:'walk'}),g=S.grp;g.position.set(ou,y0+.004,ov);g.rotation.y=ry;SG.push(S);
    // floor and walls in the finishes of this shop, cut to the real outline
    {let P=L;const fcl=C(S.L.fc||(DEC.FL[S.L.fl]||{}).c||'#ffffff');const cl=(P,ax,v0,sg)=>{const o=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],da=(a[ax]-v0)*sg,db=(b[ax]-v0)*sg;if(da>=0)o.push(a);if(da>=0!==db>=0){const t=da/(da-db);o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}return o};P=cl(P,0,r.x0+.02,1);P=cl(P,0,r.x1-.02,-1);P=cl(P,1,r.z0+.02,1);P=cl(P,1,r.z1-.02,-1);
      if(P.length>2){const m=DEC.finM('f',S.L.fl||'porc'),v=P.map(p=>new THREE.Vector2(p[0],p[1])),I=THREE.ShapeUtils.triangulateShape(v,[]),p=[],n=[],u=[],k=[],sc=1/(m.userData.s||2);for(const q of P){p.push(q[0],y0+.006,q[1]);n.push(0,1,0);u.push(q[0]*sc,q[1]*sc);k.push(fcl.r,fcl.g,fcl.b)}const ix=[];for(const t of I){const a=P[t[0]],b=P[t[1]],c=P[t[2]],cr=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);cr>0?ix.push(t[0],t[2],t[1]):ix.push(t[0],t[1],t[2])}
        const G_=new THREE.BufferGeometry();G_.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G_.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));G_.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));G_.setAttribute('color',new THREE.Float32BufferAttribute(k,3));G_.setIndex(ix);const M_=new THREE.Mesh(G_,m);M_.userData.inp=1;M_.receiveShadow=true;SGR.push(M_)}
      const wm=DEC.finM('w',S.L.wl[0]),wc=C(S.L.wl[1]),sc=1/(wm.userData.s||2),h=ct-y0-.02,p=[],n=[],u=[],k=[],ix=[],st=.4;for(const[len,at,nx,nz]of[[Dp,t=>[-W/2+.015,t],1,0],[Dp,t=>[W/2-.015,t],-1,0],[W,t=>[t-W/2,Dp-.015],0,-1]])for(let t=0;t+st<=len+.01;t+=st){const a=at(t),b=at(t+st),m_=at(t+st/2);const[mu,mv]=T(m_[0]+nx*.1,m_[1]+nz*.1),[bu,bv]=T(m_[0]-nx*(WT+.25),m_[1]-nz*(WT+.25));if(!ins(mu,mv,.05)||OPN.some(o=>o.k===0&&Math.abs((mu-o.u)*o.tu+(mv-o.v)*o.tv)<o.hw+st/2+.05&&Math.abs((mu-o.u)*o.nu+(mv-o.v)*o.nv)<.9)||doorsIn.some(o=>o.k===0&&Math.abs(o.u-mu)<.9&&Math.abs(o.v-mv)<.9))continue;const i=p.length/3;for(const[q,y,uu]of[[a,.004,t],[b,.004,t+st],[b,h,t+st],[a,h,t]]){p.push(q[0],y,q[1]);n.push(nx,0,nz);u.push(uu*sc,y*sc);k.push(wc.r,wc.g,wc.b)}const e1=[b[0]-a[0],b[1]-a[1]],f=(-e1[1])*nx*1+(e1[0])*nz*1;f>0?ix.push(i,i+1,i+2,i,i+2,i+3):ix.push(i,i+2,i+1,i,i+3,i+2)}
      if(ix.length){const G_=new THREE.BufferGeometry();G_.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G_.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));G_.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));G_.setAttribute('color',new THREE.Float32BufferAttribute(k,3));G_.setIndex(ix);const M_=new THREE.Mesh(G_,wm);M_.userData.inp=1;M_.receiveShadow=true;g.add(M_)}}
    SGR.push(g);for(const q of S.col){const a=T((q[0]+q[1])/2,(q[2]+q[3])/2),hw=(q[1]-q[0])/2,hd=(q[3]-q[2])/2,[wx,wz]=toW(a[0],a[1]);addO(OB,wx,wz,ang,q90?hd:hw,q90?hw:hd,y0,y0+q[4])}
    for(const q of S.ppl.sort((a,b)=>(b.staff||0)-(a.staff||0))){const a=T(q.x,q.z);snpc(a[0],a[1],y0,ry+q.ry,q.sit,S.L.k,sh.name||'',q.staff)}}
  function hallFit(r,y0,ct){const C=CO,u=C.uc,t0=C.s0t+.6;for(let t=t0;t<C.depth-.6;t+=2.6){const v=C.vt(t);if(ins(u,v,.3)){cy(G,.2,.05,u,ct-.06,v,'#fff6e2');cy(F,.23,.02,u,ct-.03,v,'#e8e6e0')}}
    bx(F,C.uB-C.uA-.1,.09,.015,u,y0,C.vt(C.depth-.02)*0+C.vt(C.s0t+.15),'#d8d2c6');
    if(r.k===0){// mailboxes, notice board, plants, a mat at the door
      const ml=C.depth-C.s0t;if(ml>3.4){const v=C.vt(C.s0t+2.7),xu=C.uB-.05-.16;bx(S,.3,.75,1.4,xu,y0+.95,v,'#8f969d');for(let i=0;i<4;i++)for(let j=0;j<3;j++)bx(F,.02,.2,.3,xu-.16,y0+1.0+j*.24,v-.52+i*.35,'#5d646b');
        bx(F,.03,.7,1.0,C.uA+.07,y0+1.25,C.vt(C.s0t+2.9),'#b08a5a');bx(F,.01,.5,.75,C.uA+.09,y0+1.35,C.vt(C.s0t+2.9),'#f4f1ea');bx(G,.005,.06,.4,C.uA+.1,y0+1.62,C.vt(C.s0t+2.9),'#2a5d9f')}
      for(const sd_ of[-1,1]){const v=C.vt(C.depth-.6);cy(F,.2,.45,u+sd_*(C.BW/2-.35),y0,v,'#cfc6b6');sp(F,.32,u+sd_*(C.BW/2-.35),y0+.85,v,'#4f7d3e',1.4)}
      bx(F,1.1,.012,.7,u,y0+.004,C.vt(C.depth-.6),'#5a4b3c')}}
  function storeFit(r,y0){for(let j=0;j<5;j++){const q=place(r,1.6,.5,true);if(!q)continue;const I=IT(q.x,q.z,q.ry,y0);for(const sx of[-.78,.78])I(S,.04,2.0,.5,sx,0,0,'#7d8289');
      for(let lv=0;lv<4;lv++){I(S,1.6,.03,.5,0,.15+lv*.55,0,'#9aa0a5');for(let k_=0;k_<3;k_++)if(R()<.8)I(F,.42,.28+R()*.1,.38,-.5+k_*.5,.18+lv*.55,0,'#b08a5a')}solidI(q,y0,2)}
    const cx=(r.x0+r.x1)/2,cz=(r.z0+r.z1)/2;if(ins(cx,cz,.3))bx(G,1.0,.03,.15,cx,floors[0].ct-.04,cz,'#fffaf0')}
  let shopN=0;const snpc=(x,z,y,h,sit,g,nm,staff)=>{if(shopN>=(MOB?4:7))return;shopN++;const[wx,wz]=toW(x,z);const n=newHuman(wx,wz,{state:'stand',h:h-ang,keep:true,y,sit:sit?'bench':undefined});n.y=y;NP.push(n);
    if(staff)acts.push({n,t:'לדבר עם '+(g==='BARBER'?'הספר':g==='GYM'?'המאמן':'הצוות')+' · '+nm,f:()=>toast(nm,SAY(g),3)})};
  const signs=[];
  for(const r of rooms){const y0=fy(r.k),ct=floors[r.k].ct;const cx=(r.x0+r.x1)/2,cz=(r.z0+r.z1)/2;curFam=r.fam||null;
    if(r.t==='shop'){shopFit(r,y0,ct);continue}if(r.t==='hall'){hallFit(r,y0,ct);continue}if(r.t==='store'){storeFit(r,y0);continue}}
  // ---- lift: E in front of the doors on any floor rides to the next floor (from the top back down to the lobby)
  for(const l of lifts){const[wx,wz]=toW(l.u,l.v),k=l.k,nx=k<NF-1?k+1:0;acts.push({n:{x:wx,z:wz,y:fy(k)},t:nx?'מעלית · לעלות לקומה '+nx:'מעלית · לרדת לקומת הכניסה',f:()=>{const h=player.hum;if(!h)return;sfx('door');h.y=fy(nx)+.02;h.vy=0;h.x=wx;h.z=wz;toast('מעלית',nx?'קומה '+nx:'קומת כניסה',1.4)}})}
  // ---- doors: a hinged front door (house / apartment block) or automatic sliding glass doors (shops); a stoop outside each
  const y0=fy(0),doors=[],stoops=[],grp=new THREE.Group();grp.position.set(Ox,0,Oz);grp.rotation.y=-ang;grp.userData.inp=1;for(const g of SGR)grp.add(g);
  const stoop=(e,cu_,cv_,w)=>{const[swx,swz]=toW(cu_-e.nu*.75,cv_-e.nv*.75);const gOut=groundY(swx,swz),stH=Math.max(0,y0-gOut),nS=Math.max(1,Math.ceil(stH/.17)),ry=Math.atan2(-e.tv,e.tu);
    for(let j=0;j<nS;j++){const dpt=1.2*(j+1)/nS,top=y0-j*stH/nS;bx(W,w,top-gOut+.05,dpt,cu_-e.nu*(dpt/2+.02),gOut-.05,cv_-e.nv*(dpt/2+.02),'#c9c3b6',ry)}stoops.push({u:cu_,v:cv_,nu:e.nu,nv:e.nv,tu:e.tu,tv:e.tv,g:gOut,hw:w/2})};
  const dRec=(e,cu_,cv_,o)=>{const[dwx,dwz]=toW(cu_,cv_);return Object.assign({x:dwx,z:dwz,ox:-(e.nu*ca-e.nv*sa),oz:-(e.nu*sa+e.nv*ca),ang:wAng(e.tu,e.tv),sg:(e.nu*e.tv-e.nv*e.tu)>0?1:-1,o:0,t:0,man:0,nu:e.nu,nv:e.nv,tu:e.tu,tv:e.tv,ry:Math.atan2(-e.tv,e.tu)},o)};
  let piv=null;
  if(MODE!=='shop'){const e=ED,dcu=DP[0],dcv=DP[1],ryD=Math.atan2(-e.tv,e.tu),hf=X&&X.O.flip?-1:1/* v190: hinge on the other side */;
    piv=new THREE.Group();const inw=X===H8&&-e.tv*e.nu+e.tu*e.nv>0/* v194: this outline runs the other way round, the leaf hung inside out */,dg=new THREE.Group(),lx=v=>(inw?.95-v:v)*hf;piv.add(dg);if(inw){dg.rotation.y=Math.PI;dg.position.x=.95*hf}const hu=dcu-e.tu*.48*hf+e.nu*.08,hv=dcv-e.tv*.48*hf+e.nv*.08;piv.position.set(hu,y0+.01,hv);piv.rotation.y=ryD;
    {// v167: the very leaf that hangs outside (eydoor.js), painted per house, with a plain inner side and a lever
      const[lg,lm,lc]=window.__EYDOOR(b),g=lg.clone(),ca_=g.attributes.color,cc=C(lc),dm=new THREE.Mesh(g,lm),DL=[];R();for(let i=0;i<ca_.count;i++)ca_.setXYZ(i,ca_.getX(i)*cc.r,ca_.getY(i)*cc.g,ca_.getZ(i)*cc.b);g.scale(.95,1,1);dm.position.set(.475*hf,0,0);
      bx(DL,.95,2.1,.012,.475*hf,0,-.008,lc);bx(DL,.045,.24,.012,lx(.87),.92,-.02,'#b9bcbd');bx(DL,.13,.022,.022,lx(.82),1.06,-.06,'#b9bcbd');bx(DL,.022,.022,.05,lx(.87),1.06,-.045,'#b9bcbd');
      const di=new THREE.Mesh(mergeUV(DL,1),MS.shiny);for(const q of[dm,di]){q.castShadow=q.receiveShadow=true;q.userData.inp=1;dg.add(q)}if(X)X.door(X===H8?dg:piv)}
    bx(F,1.22,.06,WT+.3,dcu+e.nu*.1,y0-.04,dcv+e.nv*.1,'#bdb7aa',ryD);
    for(const sdn of[-1,1])bx(F,.08,2.2,.34,dcu+e.tu*sdn*.53+e.nu*.08,y0,dcv+e.tv*sdn*.53+e.nv*.08,'#4a4541',ryD);bx(F,1.14,.1,.34,dcu+e.nu*.08,y0+2.12,dcv+e.nv*.08,'#4a4541',ryD);
    stoop(e,dcu,dcv,1.6);doors.push(dRec(e,dcu,dcv,{hw:.52,hh:2.16,piv}));doors[doors.length-1].sg*=hf;grp.add(piv)}
  else for(const o of SDO){const e=E[o.e],ry=Math.atan2(-e.tv,e.tu),off=SK+WI/2;
    bx(F,2.1,.05,WT+.3,o.u+e.nu*.1,y0-.04,o.v+e.nv*.1,'#9a9590',ry);bx(S,2.04,.12,.16,o.u+e.nu*off,y0+2.6,o.v+e.nv*off,'#3a3d40',ry);
    const lv=[];for(const sd_ of[-1,1]){const lg=new THREE.Group();const LL=[],GG=[];bx(LL,.95,.05,.05,0,0,0,'#3a3d40');bx(LL,.95,.05,.05,0,2.5,0,'#3a3d40');bx(LL,.05,2.55,.05,-.45,0,0,'#3a3d40');bx(LL,.05,2.55,.05,.45,0,0,'#3a3d40');bx(GG,.86,2.46,.015,0,.05,0,'#ffffff');
      const m1=new THREE.Mesh(merge(LL),MS.shiny),m2=new THREE.Mesh(merge(GG),MS.glass);m1.userData.inp=m2.userData.inp=1;lg.add(m1,m2);lg.rotation.y=ry;grp.add(lg);lv.push({g:lg,sd:sd_})}
    const sh=o.q.sh||{},nm=sh.name||o.q.name||'';stoop(e,o.u,o.v,2.3);doors.push(dRec(e,o.u,o.v,{hw:1.02,hh:2.62,slide:1,lv,cu:o.u,cv:o.v+0,off:off-.02,name:nm}))}
  // ---- shop name panels on the back walls (lit)
  const dispose=[];for(const sg of signs){const r=sg.r,c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');g.fillStyle=sg.bg;g.fillRect(0,0,512,128);g.strokeStyle=sg.fg;g.globalAlpha=.5;g.lineWidth=4;g.strokeRect(8,8,496,112);g.globalAlpha=1;
    g.fillStyle=sg.fg;g.textAlign='center';g.textBaseline='middle';let fs=64;g.font='bold '+fs+'px Arial, sans-serif';const mw=g.measureText(sg.name).width;if(mw>460){fs=Math.floor(fs*460/mw);g.font='bold '+fs+'px Arial, sans-serif'}g.fillText(sg.name,256,66);
    const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;const mt=new THREE.MeshBasicMaterial({map:t});MINE.add(mt);dispose.push(mt,t);const across=r.back[0]==='z'?r.x1-r.x0:r.z1-r.z0,w=Math.min(3.2,across*.6),m=new THREE.Mesh(new THREE.PlaneGeometry(w,w/4),mt);
    const b_=r.back,mid=b_[0]==='z'?(r.x0+r.x1)/2:(r.z0+r.z1)/2,wl=(b_==='z1'?r.z1-WT-.03:b_==='z0'?r.z0+WT+.03:b_==='x1'?r.x1-WT-.03:r.x0+WT+.03);
    if(b_[0]==='z')m.position.set(mid,sg.y,wl);else m.position.set(wl,sg.y,mid);m.rotation.y=({z1:PI,z0:0,x1:-PI/2,x0:PI/2})[b_];m.userData.inp=1;grp.add(m)}
  // ---- meshes
  const HOME_=MODE!=='shop',fg=[];for(let k=0;k<(HOME_?NF:1);k++){const g=new THREE.Group();g.userData.inp=1;grp.add(g);fg.push(g)}
  const addM=(all,mat,shadow,uvs)=>{for(let k=0;k<fg.length;k++){const list=fg.length>1?all.filter(e=>Math.max(0,Math.min(NF-1,Math.floor((e.m.elements[13]-b.base+.06)/SH)))===k):all;if(!list.length)continue;const m=new THREE.Mesh(uvs?mergeUV(list,uvs):merge(list),mat);m.castShadow=!!shadow;m.receiveShadow=true;m.userData.inp=1;fg[k].add(m)}};
  addM(W,MS.wall,true,1.6);addM(F,MS.furn,true);addM(S,MS.shiny,true);addM(G,MS.glow,false);addM(GL,MS.glass,false);addM(MI,MS.mirror,false);extra.forEach((m,i)=>{m.userData.inp=1;if(i%2)m.userData.ceil=1;fg[Math.min(fg.length-1,i>>1)].add(m)});scene.add(grp);
  const H={X78:X&&X.model,SG,D,b,MODE,grp,fg,piv,OB,NP,acts,L,toL,toW,ang,Ox,Oz,RW,RD,NF,SH,fy,ST,CO,HO,WT,E,OPN,PARTS,doorsIn,wAng,addO,remO,ch:k=>floors[k].ct-fy(k),ins,rooms,floors,doors,door:doors[0],stoops,top:TOP,dispose,famN,zones:CO?rooms.filter(r=>r.t==='living').map(r=>{const sd_=r.x1<=CO.uA?-1:1,pu=sd_<0?CO.uA-.06:CO.uB+.06;return{k:r.k,x:pu+sd_*.55,z:CO.vt(CO.s0t+1.2),hx:.55,hz:.75,r:0}}):[]};
  if(X)X.arch(H,fg[0],wObb);WINS.mk(H,SASH);if(HOME_)ROOMS.setup(H);
  return Object.assign(H,{
    own:(window.__EYC&&__EYC.OBB||[]).filter(o=>{if(o.bi===b.i||X&&o.bi===X.O.wing)return true;if(MODE!=='shop')return false;
      // keep shop doorways walkable: anything solid right in front of a shop door (a hedge bay, a planter) steps aside while the shop is open
      for(const d of doors){const rx=o.cx-d.x,rz=o.cz-d.z;if(Math.abs(rx)>5||Math.abs(rz)>5)continue;const out=rx*d.ox+rz*d.oz,lat=Math.abs(rx*d.oz-rz*d.ox);if(out>-.3&&out<3.2&&lat<1.4+Math.max(o.hw,o.hd))return true}return false}),ms:Math.round(performance.now()-T0)})}
function drop(){if(!cur)return;scene.remove(cur.grp);for(const d of cur.dispose||[]){try{d.dispose()}catch(e){}if(d.isMaterial)MINE.delete(d)}if(cur.dec)ROOMS.free(cur);for(const S of cur.SG||[])S.dispose();GLASS.open(null);GLASS.dyn(null);for(const o of cur.wm||[])o.dispose();cur.grp.traverse(o=>{if(o.geometry&&!DEC.keepG.has(o.geometry)&&o.geometry!==BG&&o.geometry!==CG&&o.geometry!==SG)o.geometry.dispose()});remO(cur.OB);for(const o of cur.own)o.off=0;
  for(const n of cur.NP){const k=humans.indexOf(n);if(k>=0)humans.splice(k,1)}if(fpAuto){FPON=false;fpAuto=false}inside=false;window.__INPIN=0;cutOff();if(!INTON){for(const l of LT)l.intensity=0}cur=null}
// ---- 7. floor height for the house (y-aware: floors, stairs, stoop)
function floorAt(x,z,y){const H=cur;if(!H)return -99;const[u,v]=H.toL(x,z);if(Math.abs(u)>H.RW+2||Math.abs(v)>H.RD+2)return -99;
  for(const s of H.stoops){const du=u-s.u,dv=v-s.v,out=-(du*s.nu+dv*s.nv),al=du*s.tu+dv*s.tv;if(out>-.05&&out<1.25&&Math.abs(al)<s.hw-.02&&!H.ins(u,v)){const stH=Math.max(0,H.fy(0)-s.g),nS=Math.max(1,Math.ceil(stH/.17)),j=Math.min(nS-1,Math.floor(Math.max(0,out)/1.2*nS));return H.fy(0)-j*stH/nS}}
  if(!H.ins(u,v))return -99;let best=H.fy(0);if(y===undefined)return best;const ST=H.ST,CO=H.CO;if(ST&&ST.fl)return ST.fl(H,u,v,y);
  if(CO){const t=(CO.vFar-v)*CO.sv,inC=u>CO.uA&&u<CO.uL&&t>-.2&&t<CO.s0t;for(let k=1;k<H.NF;k++){const f=H.fy(k);if(!inC&&f<=y+.6&&f>best)best=f}
    if(inC){const lA=u<CO.uA+1.15;for(let k=0;k<H.NF-1;k++){const y0=H.fy(k);let r;if(t<CO.LND)r=y0+H.SH/2;else if(lA){const j=Math.min(CO.nH-1,Math.max(0,Math.floor((CO.s0t-t)/CO.tr)));r=y0+(j+1)*CO.r}else{const j=Math.min(CO.nH-1,Math.max(0,Math.floor((t-CO.LND)/CO.tr)));r=y0+H.SH/2+(j+1)*CO.r}if(r<=y+.6&&r>best)best=r}}
    return best}
  const inS=ST&&u>ST.x0&&u<ST.x1&&v>ST.z0&&v<ST.z1;
  for(let k=1;k<H.NF;k++){const f=H.fy(k);if(!inS&&f<=y+.6&&f>best)best=f}
  if(inS)for(let k=0;k<H.NF-1;k++){const p=ST.dir>0?(u-ST.x0)/ST.SL:(ST.x1-u)/ST.SL,j=Math.min(ST.nR-1,Math.max(0,Math.floor(p*ST.nR))),r=H.fy(k)+(j+1)*ST.rise;if(r<=y+.6&&r>best)best=r}
  return best}
window.__INPGY=(x,z)=>{if(!cur)return null;const r=floorAt(x,z);return r>-99?r:null};
window.__INPF=(x,z,y)=>cur?floorAt(x,z,y):-99;
// ---- 8. per-frame
let SHB=null;
function shopsByB(){SHB=new Map();const L_=typeof LIVE!=='undefined'?LIVE:INT.LIVE();for(const D of L_)if(D.k==='eshop'&&D.bi!==undefined&&D.bi!==1115&&D.bi!==1267&&!D.mall){let a=SHB.get(D.bi);if(!a)SHB.set(D.bi,a=[]);a.push(D)}
  for(const D of L_){if(D.k==='eshop'){const a=SHB.get(D.bi);if(a){D.inp=window.__MIN?0:3;D.shops=a}}else if(D.ey&&D.inp&&SHB.has(D.bi))D.inp=0}}
function update(dt){const h=player.hum;if(!h)return;chkT-=dt;if(window.__MIN)return;
  if(!SHB&&game.mode==='play')try{shopsByB()}catch(e){SHB=new Map();console.error('INP shops',e)}
  if(INTON){if(cur)drop();return}
  {const b8=__EYC.BL[H8.id];if(b8&&b8.base!==undefined)try{H8.out(b8,h.x,h.z)}catch(e){if(!H8._e){H8._e=1;console.error('H8 out',e)}}}
  if(TAGQ.length&&++tagN%3===0)tagStep(inside);
  if(chkT<=0){chkT=.3;let bd=16,bD=null,pd=46,pD=null;const fast=player.car&&Math.abs(player.car.vf||0)>5||player.veh;const L_=typeof LIVE!=='undefined'?LIVE:INT.LIVE();for(const D of L_){if(!D.inp)continue;const d=Math.abs(h.x-D.fx)+Math.abs(h.z-D.fz);if(d<bd){bd=d;bD=D}if(d<pd){pd=d;pD=D}}
    if(pD&&!fast&&!cur&&pD.bi!==preB&&!TAGQ.length){preB=pD.bi;const b=__EYC.BL[pD.bi];if(b&&b.P)tagAll({Ox:b.cx,Oz:b.cz,RW:16,RD:16},1)}
    const inside=cur&&(()=>{const[u,v]=cur.toL(h.x,h.z);return cur.ins(u,v,0)||Math.abs(h.y-cur.fy(0))>1.5&&cur.ins(u,v)})();
    if(cur&&!inside&&(!bD||bD.bi!==cur.b.i)&&(bD||Math.min(...cur.doors.map(d=>Math.abs(h.x-d.x)+Math.abs(h.z-d.z)))>26))drop();
    if(!cur&&bD&&!fast){const b=__EYC.BL[bD.bi];if(b&&b.P){try{cur=build(bD,b);tagAll(cur,1);for(const o of cur.own)o.off=1;window.__INP_last=cur.ms}catch(e){window.__INPERR=bD.bi+':'+e.message;if(e.message!=='nocore'&&e.message!=='noshop')console.error('INP build',e);if(bD.shops)for(const q of bD.shops)q.inp=0;bD.inp=0;cur=null}}}}
  if(!cur){GLASS.open(null);return}const H=cur;WINS.step(H,dt);GLASS.open([H.Ox,H.Oz,H.ang,H.RW+.3,H.RD+.3,H.fy(0)-.05,H.top]);
  // doors: the hinged one opens by itself when you are close (E toggles it), sliding glass doors open as you walk up
  let dr=H.doors[0],dd=1e9;for(const d of H.doors){const q=Math.hypot(h.x-d.x,h.z-d.z);if(q<dd){dd=q;dr=d}
    if(d.slide){const want=q<2.6?1:0;if(want!==d.t){d.t=want;if(want)sfx('door')}d.o+=Math.max(-dt*2.6,Math.min(dt*2.6,d.t-d.o));for(const l of d.lv){const a=l.sd*(.475+.9*d.o);l.g.position.set(d.cu+d.tu*a+d.nu*d.off,H.fy(0)+.02,d.cv+d.tv*a+d.nv*d.off)}}
    else{if(d.man>0)d.man-=dt;const want=d.man>0?d.mt:(q<1.9?1:0);if(want!==d.t){d.t=want;sfx('door');if(want&&!(d.man>0)){GET.touch(d.x,H.fy(0)+1.05,d.z)}}d.o+=Math.max(-dt*2.2,Math.min(dt*2.2,d.t-d.o));d.piv.rotation.y=d.ry+d.o*1.75*d.sg}}
  // inside? → first person, the whole shell is cut away; outside → only the door hole
  const[pu,pv]=H.toL(h.x,h.z),pin=H.ins(pu,pv)||dd<.7;const cam=camera.position,[cu_,cv_]=H.toL(cam.x,cam.z),cin=H.ins(cu_,cv_,0)&&cam.y>H.fy(0)-.5&&cam.y<H.top+.2;
  inside=H.ins(pu,pv)&&!player.car&&!player.veh;
  if(pin&&!player.car&&!player.veh){if(!FPON){FPON=true;fpAuto=true}}else if(fpAuto){FPON=false;fpAuto=false}
  window.__INPIN=cin?1:0;if(cin&&TAGQ.length)tagStep(1);
  if(cin)setCut(H.Ox,H.Oz,H.ang,H.RW+.45,H.RD+.45,H.fy(0)+.01,H.top-.04);else setCut(dr.x,dr.z,dr.ang,dr.hw,.42,H.fy(0)+.005,H.fy(0)+dr.hh);
  // lights in the rooms of the floor you are on
  if(H.dec&&!(window.DSG&&DSG.on)){const lv=Math.max(0,Math.min(H.NF-1,Math.round((h.y-H.fy(0)-.3)/H.SH)));ROOMS.level(H,lv);if(H._nx!==undefined&&inside&&(H._nt=(H._nt||0)+dt)>1.2){H._nt=0;if(H._nx>=0&&H._nx<H.NF&&!H.dec[H._nx])H.todo.push(...ROOMS.ensureQ(H,H._nx));H._nx=undefined}}
  lightT-=dt;if(lightT<=0){lightT=.5;const lv=Math.max(0,Math.min(H.NF-1,Math.round((h.y-H.fy(0))/H.SH)));const X8=H.b.i===H8O.id/* v194: the strong lamps of the big open rooms count from further away, and the terrace has its own warm light */;const rs=H.rooms.filter(r=>r.k===lv).map(r=>{const t=r.lt;return{r,d:t&&t[3]&&X8?(pu>r.x0&&pu<r.x1&&pv>r.z0&&pv<r.z1&&t[3]<1?0:Math.hypot(t[0]-pu,t[1]-pv)/(t[3]*t[3])):Math.hypot((r.x0+r.x1)/2-pu,(r.z0+r.z1)/2-pv)}}).sort((a,b)=>a.d-b.d);
    const nt=typeof nightF!=='undefined'?nightF:0;LT.forEach((l,i)=>{const q=rs[i];if(q&&(pin||dd<6)){const t=q.r.lt,[wx,wz]=t?H.toW(t[0],t[1]):H.toW((q.r.x0+q.r.x1)/2,(q.r.z0+q.r.z1)/2);l.position.set(wx,t?H.fy(lv)+t[2]:H.floors[lv].ct-.35,wz);l.intensity=(.55+nt*.7)*(t?t[3]:1);l.distance=8;l.decay=2;l.color.set(t&&t[4]||0xfff1dc)}else{l.intensity=0;l.color.set(i<2?0xfff1dc:0xfff6ea);if(X8&&i<2&&pv<-9){const[a,c]=i?[1.5,-6.6]:[3.3,-10.75],[wx,wz]=H.toW(a,c);l.position.set(wx,H.fy(0)+(i?1.95:2.05),wz);l.intensity=nt*(i?1.5:.42);l.distance=i?8:9;l.decay=2;l.color.set(i?0xffb98a:0xff8a4a)}}})}}
function prompt(){if(!cur||player.car||player.veh)return null;const h=player.hum;
  for(const a of cur.acts){if(Math.hypot(h.x-a.n.x,h.z-a.n.z)<1.7&&Math.abs(h.y-a.n.y)<1.2)return{k:'E',t:a.t,f:a.f}}
  return WINS.prompt(cur,h)}
// design mode: build the same house again (another room plan)
function rebuild(bi){const L_=typeof LIVE!=='undefined'?LIVE:INT.LIVE(),D=L_.find(d=>d.bi===bi&&d.inp),b=__EYC.BL[bi];if(!D||!b)return null;drop();cur=build(D,b);if(cur.dec)ROOMS.finish(cur);tagAll(cur);for(const o of cur.own)o.off=1;inside=true;return cur}
return{update,prompt,rebuild,get cur(){return cur},get inside(){return inside},drop,tagAll,CUTA}})();window.__INP=INP;
/*@include src/designer.js*/
