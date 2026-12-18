/* ---------- real 3D facades near the camera: every painted window gets a modelled window around it —
   punched windows with a projecting surround, stone sill, aluminium sliding frame, roller-shutter box and a 3D shutter (תריס);
   Bauhaus ribbon windows with the projecting concrete ledge (brise-soleil) and mullions; office windows with fins;
   a "thermometer" stairwell window above every apartment-block entrance; shopfronts with frames, mullions and glass.
   Reflective glass (lit from inside at night). Streamed in around the camera (GTA-style LOD); the textured facade remains in the distance. ---------- */
const FAC3=(()=>{
const LITE3=!!window.__LITE; // phones: no 3D window frames (memory)
const SL=[];               // slots: {x,y,z,nx,nz,rx,rz,st,lit,sh,shx,cell}
const CELLS=new Map(),CS=40,ck2=(a,b)=>a*4096+b;
const hs=(a,b,c)=>{const s=Math.sin(a*12.9898+b*78.233+c*37.719)*43758.5453;return s-Math.floor(s)};
// ---- unit geometries (local: x along the facade, y up, z out of the wall; origin at the window centre on the wall surface)
function U(parts){const L=parts.map(([w,h,d,x,y,z,c,rx])=>({g:new THREE.BoxGeometry(w,h,d),m:TR(x,y,z,rx||0,0,0),c:C(c)}));return merge(L)}
const GEO={
  1:U([[2.2,.14,.15,0,1.155,.075,'#efe9dc'],[.14,2.31,.15,-1.03,0,.075,'#efe9dc'],[.14,2.31,.15,1.03,0,.075,'#efe9dc'],[2.3,.08,.27,0,-1.0,.135,'#e4ddd0'],
      [1.74,.22,.19,0,.975,.095,'#e3e0d8'],[.05,1.72,.07,-.83,-.08,.045,'#d6d9db'],[.05,1.72,.07,.83,-.08,.045,'#d6d9db'],[1.7,.05,.07,0,-.92,.045,'#d6d9db'],[.04,1.7,.06,.02,-.08,.05,'#cfd2d4'],[1.7,.04,.07,0,.85,.045,'#d6d9db']]),
  4:U([[.1,2.6,.42,-1.15,0,.21,'#cfd2d4'],[.1,2.6,.42,1.15,0,.21,'#cfd2d4'],[2.4,.14,.42,0,1.12,.21,'#d9dbdc'],[2.3,.06,.14,0,-1.02,.07,'#bfc4c6'],[.05,2.0,.06,0,0,.045,'#3b474c'],[2.16,.05,.06,0,.35,.045,'#3b474c']]),
  0:U([[3.2,.12,.52,0,.72,.26,'#f4f2ec'],[3.2,.1,.11,0,-.66,.055,'#e9e7e0'],[.06,1.2,.08,-1.57,0,.04,'#dfe2df'],[.05,1.18,.07,.02,0,.04,'#e4e7e4']]),
  9:U([[.18,3.2,.24,-.55,0,.12,'#efe9dc'],[.18,3.2,.24,.55,0,.12,'#efe9dc'],[1.28,.16,.26,0,1.52,.13,'#efe9dc'],...[-1.35,-.95,-.55,-.15,.25,.65,1.05].map(y=>[.92,.04,.3,0,y,.15,'#f4f1ea',-.95])]),
  3:U([[1.62,.09,.24,0,-1.08,.12,'#e8dcc0'],[.3,.22,.12,0,1.12,.06,'#e2d3b2'],[1.9,.08,.1,0,1.0,.05,'#e8dcc0'],[.7,1.62,.04,-1.02,-.12,.33,'#3f7a6a',0],[.7,1.62,.04,1.02,-.12,.33,'#3f7a6a',0],[.66,.025,.05,-1.02,-0.8,.35,'#24302c',0],[.66,.025,.05,-1.02,-0.55,.35,'#24302c',0],[.66,.025,.05,-1.02,-0.3,.35,'#24302c',0],[.66,.025,.05,-1.02,-0.05,.35,'#24302c',0],[.66,.025,.05,-1.02,0.2,.35,'#24302c',0],[.66,.025,.05,-1.02,0.45,.35,'#24302c',0],[.66,.025,.05,1.02,-0.8,.35,'#24302c',0],[.66,.025,.05,1.02,-0.55,.35,'#24302c',0],[.66,.025,.05,1.02,-0.3,.35,'#24302c',0],[.66,.025,.05,1.02,-0.05,.35,'#24302c',0],[.66,.025,.05,1.02,0.2,.35,'#24302c',0],[.66,.025,.05,1.02,0.45,.35,'#24302c',0],[.04,1.6,.06,-.68,-.12,.05,'#5a4632'],[.04,1.6,.06,.68,-.12,.05,'#5a4632'],[1.36,.04,.06,0,-.9,.05,'#5a4632']]),
  '3b':U([[1.62,.09,.24,0,-1.08,.12,'#e8dcc0'],[.3,.22,.12,0,1.12,.06,'#e2d3b2'],[1.9,.08,.1,0,1.0,.05,'#e8dcc0'],[.7,1.62,.04,-1.02,-.12,.33,'#2d6f86',0],[.7,1.62,.04,1.02,-.12,.33,'#2d6f86',0],[.66,.025,.05,-1.02,-0.8,.35,'#24302c',0],[.66,.025,.05,-1.02,-0.55,.35,'#24302c',0],[.66,.025,.05,-1.02,-0.3,.35,'#24302c',0],[.66,.025,.05,-1.02,-0.05,.35,'#24302c',0],[.66,.025,.05,-1.02,0.2,.35,'#24302c',0],[.66,.025,.05,-1.02,0.45,.35,'#24302c',0],[.66,.025,.05,1.02,-0.8,.35,'#24302c',0],[.66,.025,.05,1.02,-0.55,.35,'#24302c',0],[.66,.025,.05,1.02,-0.3,.35,'#24302c',0],[.66,.025,.05,1.02,-0.05,.35,'#24302c',0],[.66,.025,.05,1.02,0.2,.35,'#24302c',0],[.66,.025,.05,1.02,0.45,.35,'#24302c',0],[.04,1.6,.06,-.68,-.12,.05,'#5a4632'],[.04,1.6,.06,.68,-.12,.05,'#5a4632'],[1.36,.04,.06,0,-.9,.05,'#5a4632']]),
  sh:U([[1,.12,.1,0,2.72,.05,'#3a3d40'],[.06,2.7,.1,-.5,1.35,.05,'#3a3d40'],[.06,2.7,.1,.5,1.35,.05,'#3a3d40'],[.04,2.6,.08,0,1.3,.05,'#4a4e52'],[1,.3,.04,0,.15,.035,'#55595d']])};
const GL=new THREE.BoxGeometry(1,1,.02);GL.translate(0,0,.025);
const CU=new THREE.BoxGeometry(1,1,.025);CU.translate(0,-.5,.062);
const slatT=(()=>{const c=document.createElement('canvas');c.width=64;c.height=256;const g=c.getContext('2d');g.fillStyle='#d3cfc5';g.fillRect(0,0,64,256);for(let y=0;y<256;y+=8){g.fillStyle='#b9b4a9';g.fillRect(0,y+6,64,2);g.fillStyle='#e2ded5';g.fillRect(0,y,64,1)}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,6);t.encoding=THREE.sRGBEncoding;return t})();
const trimM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6,metalness:.05,envMapIntensity:.6});
/*@include src/winrooms.js*/
const glassD=roomGlass(0);
const glassL=roomGlass(1);
const shopG=new THREE.MeshStandardMaterial({color:C('#c9e0e8'),roughness:.04,metalness:.3,transparent:true,opacity:.22,depthWrite:false,envMapIntensity:1.8});
const curM=new THREE.MeshStandardMaterial({map:slatT,roughness:.75,metalness:0});
const CAP={1:6500,4:4000,0:5500,3:1500,'3b':1500,9:900,sh:900,gD:10000,gL:6000,gS:900,cu:7000,ac:3500};
// outdoor air-conditioner units under many windows (Israel!), with the bracket and the condensate pipe
const ACG=U([[.84,.58,.3,0,0,.17,'#eceae5'],[.02,.5,.02,-.12,0,.325,'#bdbab3'],[.52,.48,.02,-.12,0,.322,'#4a4d50'],[.2,.4,.02,.27,0,.322,'#d9d6cf'],[.05,.05,.34,-.36,-.31,.17,'#7d8083'],[.05,.05,.34,.36,-.31,.17,'#7d8083'],[.04,.6,.04,.36,.58,.05,'#f2f1ec'],[.03,.03,.5,.3,-.28,.12,'#8a8d90']]);
const IM={};for(const k of[1,4,0,3,'3b',9,'sh'])IM[k]=new THREE.InstancedMesh(GEO[k],trimM,CAP[k]);IM.gD=new THREE.InstancedMesh(GL,glassD,CAP.gD);IM.gL=new THREE.InstancedMesh(GL,glassL,CAP.gL);IM.gS=new THREE.InstancedMesh(GL,shopG,CAP.gS);IM.cu=new THREE.InstancedMesh(CU,curM,CAP.cu);IM.ac=new THREE.InstancedMesh(ACG,trimM,CAP.ac);
for(const k in IM){const m=IM[k];m.count=0;m.frustumCulled=false;m.castShadow=k==='ac'||k==='1'||k==='4'||k==='0'||k==='9'||k==='3'||k==='3b';m.receiveShadow=true;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage)}
// ---- slot capture (called from the facade batches while the city is being built)
function addSlot(o){SL.push(o)}
function wall(x,y,z,w,h,d,st){if(LITE3)return;const F_=3.2,rows=Math.floor(h/F_+.01);if(rows<2)return;
  const faces=[[0,1,x-w/2,z+d/2,1,0,w],[0,-1,x+w/2,z-d/2,-1,0,w],[1,0,x+w/2,z+d/2,0,-1,d],[-1,0,x-w/2,z-d/2,0,1,d]];
  const vy=st===1?1.575:st===4?1.625:st===3?1.45:1.7;
  for(const[nx,nz,lx,lz,rx,rz,L]of faces){const n=Math.floor(L/F_+.001);for(let i=0;i<n;i++)for(let k=1;k<rows;k++){const a=i*F_+1.6;addSlot({x:lx+rx*a,y:y+k*F_+vy,z:lz+rz*a,nx,nz,rx,rz,st})}}}
function ring(p,y0,y1,st,ov){if(LITE3)return;const F_=3.2,n=p.length,yb=y0-(((ov||0)%F_)+F_)%F_;const cum=[0];for(let k=1;k<=n;k++){const a=p[k-1],b=p[k%n];cum.push(cum[k-1]+Math.hypot(b.x-a.x,b.z-a.z))}const per=cum[n];if(per<6)return;
  const vy=st===1?1.575:st===4?1.625:1.7,cells=Math.floor(per/F_+.001);
  for(let k=1;k<200;k++){const fl=yb+k*F_;if(fl+F_>y1+.01)break;if(fl<y0-.01)continue;
    for(let i=0;i<cells;i++){const sp=(i+.5)*F_;let j=1;while(j<n&&cum[j]<sp)j++;const a=p[j-1],b=p[j%n],t=(sp-cum[j-1])/Math.max(1e-6,cum[j]-cum[j-1]);let nx=a.nx+(b.nx-a.nx)*t,nz=a.nz+(b.nz-a.nz)*t;const l=Math.hypot(nx,nz)||1;nx/=l;nz/=l;
      addSlot({x:a.x+(b.x-a.x)*t,y:fl+vy,z:a.z+(b.z-a.z)*t,nx,nz,rx:nz,rz:-nx,st})}}}
function shop(cx,cy,cz,nx,nz,w){if(LITE3)return;addSlot({x:cx,y:cy,z:cz,nx,nz,rx:nz,rz:-nx,st:'s',w})}
const BAL=[];function balcony(x,y,z,nx,nz,len){if(LITE3)return;BAL.push([x,y,z,nx,nz,len])}
// ---- after the world is built: drop slots hidden inside neighbours, behind balconies or entrance stairwells; add the stairwells
const _m=new THREE.Matrix4(),_b1=new THREE.Vector3(),_b2=new THREE.Vector3(0,1,0),_b3=new THREE.Vector3(),_s=new THREE.Vector3(1,1,1);
function mat(o,ox,oy,sx,sy){_b1.set(o.rx,0,o.rz);_b3.set(o.nx,0,o.nz);_m.makeBasis(_b1,_b2,_b3);_m.scale(_s.set(sx||1,sy||1,1));_m.setPosition(o.x+o.rx*(ox||0),o.y+(oy||0),o.z+o.rz*(ox||0));return _m.elements.slice()}
function init(){if(LITE3){window.__FAC3={SL:0,IM:{},arr:[]};return}
  const keep=[];
  // balconies bucketed in an 8 m grid (was: every window tested against every balcony, ~19 s of startup)
  const BG=new Map(),BC=8;let bR=0;
  for(const B of BAL){const k=ck2(Math.floor(B[0]/BC)+2048,Math.floor(B[2]/BC)+2048);let c=BG.get(k);if(!c)BG.set(k,c=[]);c.push(B);bR=Math.max(bR,B[5]/2+1.7+.6)}
  for(const o of SL){if(o.st!=='s'){const px=o.x+o.nx*.35,pz=o.z+o.nz*.35;if(pushOut(px,pz,.12,o.y-.4).hit)continue;
      let bad=false;const a0=Math.floor((o.x-bR)/BC),a1=Math.floor((o.x+bR)/BC),b0=Math.floor((o.z-bR)/BC),b1=Math.floor((o.z+bR)/BC);
      chk:for(let a=a0;a<=a1;a++)for(let b=b0;b<=b1;b++){const c=BG.get(ck2(a+2048,b+2048));if(!c)continue;
        for(const[bx,by,bz,nx,nz,len]of c){if(nx!==o.nx||nz!==o.nz)continue;const along=(o.x-bx)*o.rx+(o.z-bz)*o.rz,off=(o.x-bx)*nx+(o.z-bz)*nz;if(Math.abs(off)<.6&&Math.abs(along)<len/2+1.7&&o.y-by>-.5&&o.y-by<3.4){bad=true;break chk}}}
      if(bad)continue}
    keep.push(o)}
  SL.length=0;SL.push(...keep);
  // thermometer stairwells above apartment-block entrances (slots looked up in a 4 m grid, removed by flag; same result and order as the old splice loop)
  {const SG=new Map(),SC=4,add=o=>{const k=ck2(Math.floor(o.x/SC)+2048,Math.floor(o.z/SC)+2048);let c=SG.get(k);if(!c)SG.set(k,c=[]);c.push(o)};
    for(const o of SL)add(o);let rm=false;
    for(const D of INT.LIVE()){if(D.k!=='home'||D.ent||!D.nx&&!D.nz||D.floors<3||D.style===2)continue;const rx=D.nz,rz=-D.nx;
      for(let a=Math.floor((D.fx-2.8)/SC);a<=Math.floor((D.fx+2.8)/SC);a++)for(let b=Math.floor((D.fz-2.8)/SC);b<=Math.floor((D.fz+2.8)/SC);b++){const c=SG.get(ck2(a+2048,b+2048));if(!c)continue;
        for(const o of c){if(o._rm||o.nx!==D.nx||o.nz!==D.nz||o.st==='s')continue;const along=(o.x-D.fx)*rx+(o.z-D.fz)*rz,off=(o.x-D.fx)*D.nx+(o.z-D.fz)*D.nz;if(Math.abs(off)<.3&&Math.abs(along)<(o.st===0?2.7:2.2)){o._rm=1;rm=true}}}
      for(let k=1;k<D.floors;k++){const o={x:D.fx,y:D.y+k*3.2+1.6,z:D.fz,nx:D.nx,nz:D.nz,rx,rz,st:9};SL.push(o);add(o)}}
    if(rm){let j=0;for(let i=0;i<SL.length;i++)if(!SL[i]._rm)SL[j++]=SL[i];SL.length=j}}
  // per-slot matrices and choices
  for(const o of SL){const h=hs(o.x,o.y,o.z);o.lit=h<.38;o.sh=o.st===1?(h*7%1<.3?0:.18+(h*13%1)*.8):o.st===0?((h*5%1)<.45?(h*17%1)*.9:0):0;o.shx=(h*23%1)<.5?-1:1;
    o.M=mat(o);if(o.st===1)o.G=mat(o,0,-.08,1.62,1.72);else if(o.st===4)o.G=mat(o,0,0,2.16,2.0);else if(o.st===0)o.G=mat(o,0,0,3.2,1.18);else if(o.st===9)o.G=mat(o,0,0,.88,3.2);else o.G=mat(o,0,1.42,o.w,2.6);
    if(o.st===3){o.G=mat(o,0,-.12,1.32,1.6);if(h*31%1<.5)o.st3='3b'}
    if(o.st==='s')o.M=mat(o,0,0,o.w,1);
    if((o.st===1&&h*41%1<.3)||(o.st===0&&h*43%1<.16))o.A=mat(o,(h*47%1-.5)*.9,o.st===1?-1.47:-1.2);if(o.sh>.05)o.C=o.st===1?mat(o,0,.86,1.62,1.72*o.sh):mat(o,o.shx*.8,.58,1.56,1.12*o.sh);
    const a=Math.floor(o.x/CS),b=Math.floor(o.z/CS),key=ck2(a+2048,b+2048);let c=CELLS.get(key);if(!c)CELLS.set(key,c=[]);c.push(o)}
  for(const k in IM)scene.add(IM[k]);window.__FAC3={SL:SL.length,IM,arr:SL}}
// ---- streaming around the camera
let T=0,lx=1e9,lz=1e9;const R=150,near=[];
function put(m,el){if(m.count>=m.instanceMatrix.count)return;m.instanceMatrix.array.set(el,m.count*16);m.count++}
function update(dt){if(LITE3)return;ROOMU.n.value=nightF;glassL.userData.uLit.value=Math.min(1,nightF*1.25);T-=dt;const cx=camera.position.x,cz=camera.position.z;if(INTON){for(const k in IM)IM[k].count=0;lx=1e9;return}
  if(T>0&&Math.abs(cx-lx)+Math.abs(cz-lz)<5)return;T=.4;lx=cx;lz=cz;near.length=0;
  const a0=Math.floor((cx-R)/CS),a1=Math.floor((cx+R)/CS),b0=Math.floor((cz-R)/CS),b1=Math.floor((cz+R)/CS);
  for(let a=a0;a<=a1;a++)for(let b=b0;b<=b1;b++){const c=CELLS.get(ck2(a+2048,b+2048));if(!c)continue;for(const o of c){const d=(o.x-cx)**2+(o.z-cz)**2;if(d<R*R){o.d=d;near.push(o)}}}
  if(near.length>8000)near.sort((p,q)=>p.d-q.d);
  for(const k in IM)IM[k].count=0;
  for(const o of near){const t=o.st==='s'?null:IM[o.st3||o.st];if(t)put(t,o.M);else put(IM.sh,o.M);put(o.st==='s'?IM.gS:o.lit?IM.gL:IM.gD,o.G);if(o.C)put(IM.cu,o.C);if(o.A)put(IM.ac,o.A)}
  for(const k in IM)IM[k].instanceMatrix.needsUpdate=true}
return{wall,ring,shop,balcony,init,update,get count(){return SL.length}}})();
