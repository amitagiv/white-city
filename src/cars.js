/* ---------- cars ---------- */
const CT={
  sedan:{n:'ברוש',L:4.4,W:1.84,max:38,acc:9.5,grip:8,m:1.2,hp:100,wr:.34,wb:2.7,seat:-.12,tw:.225,rim:'twin5',
    low:[[-2.18,.32],[-2.24,.6],[-2.2,.86],[-2.02,.98],[-1,1.02],[.95,1],[1.7,.9],[2.08,.78],[2.22,.58],[2.2,.32]],cab:[[-1.8,.98],[-1.15,1.45],[.2,1.47],[1.15,.98]],roof:[-.46,1.45,1.5]},
  hatch:{n:'צבר',L:3.7,W:1.74,max:34,acc:9,grip:8.4,m:1,hp:90,wr:.32,wb:2.35,seat:-.2,tw:.205,rim:'six',
    low:[[-1.8,.32],[-1.86,.6],[-1.84,.92],[-1.7,1.05],[.7,1.04],[1.35,.94],[1.72,.8],[1.86,.58],[1.83,.32]],cab:[[-1.74,1.02],[-1.4,1.52],[.1,1.54],[.95,1.02]],roof:[-.62,1.52,1.6]},
  sport:{n:'סופה',L:4.3,W:1.92,max:56,acc:15,grip:8.6,m:1.15,hp:95,wr:.35,wb:2.6,seat:-.25,tw:.265,rim:'ten',cal:'#c4161c',
    low:[[-2.1,.26],[-2.18,.55],[-2.16,.84],[-1.9,.94],[-.8,.88],[.9,.8],[1.6,.7],[2,.58],[2.16,.42],[2.12,.24]],cab:[[-1.6,.88],[-.75,1.2],[-.05,1.21],[1,.8]],roof:[-.35,1.19,.86]},
  pickup:{n:'גמל',L:4.9,W:1.96,max:35,acc:9,grip:7.6,m:1.6,hp:130,wr:.4,wb:3,seat:.2,tw:.255,rim:'six',
    low:[[-2.4,.4],[-2.46,.7],[-2.44,1.05],[-.5,1.08],[1.15,1.1],[2.1,1.02],[2.4,.88],[2.46,.62],[2.4,.4]],cab:[[-.6,1.06],[-.42,1.72],[.55,1.74],[1.32,1.08]],roof:[.1,1.72,1.05]},
  van:{n:'שירות',L:5.1,W:2,max:31,acc:8,grip:7.2,m:1.9,hp:140,wr:.36,wb:3.1,seat:.65,tw:.235,rim:'steel',
    low:[[-2.48,.34],[-2.53,.7],[-2.52,1.12],[1.5,1.12],[2.2,1.02],[2.48,.84],[2.54,.58],[2.5,.34]],cab:[[-2.48,1.1],[-2.38,2.02],[.7,2.05],[1.75,1.1]],roof:[-.8,2.03,3.1]},
  taxi:{base:'sedan',n:'מונית',col:'#f4f4ee'},
  police:{base:'sedan',n:'ניידת',max:46,acc:13,hp:140,m:1.35,col:'#f4f6f8',rim:'steel'},
  bus:{n:'אוטובוס',L:12,W:2.55,max:24,acc:4.4,grip:6.3,m:6,hp:420,wr:.5,wb:6.1,seat:4.7,tw:.3,rim:'steel',col:'#eef0ef',
    low:[[-6,.42],[-6.04,.9],[-6.02,1.24],[5.9,1.26],[6.02,1.12],[6.05,.42]],cab:[[-6.0,1.24],[-5.97,3.02],[5.82,3.06],[6.03,1.24]],roof:[0,3.06,11.4]},
  truck:{n:'משאית',L:7.6,W:2.45,max:27,acc:5.2,grip:6.6,m:4.5,hp:360,wr:.48,wb:4.3,seat:2.55,tw:.3,rim:'steel',
    low:[[-3.8,.5],[-3.82,1.12],[1.55,1.14],[2.95,1.2],[3.76,1.04],[3.8,.5]],cab:[[1.55,1.14],[1.66,2.72],[3.0,2.76],[3.74,1.2]],roof:[2.35,2.76,1.4]},
  swat:{base:'van',n:'ניידת כבדה',max:40,acc:12,hp:240,m:2.3,col:'#1d2b3c',rim:'steel'}
};
for(const k in CT)if(CT[k].base)CT[k]=Object.assign({},CT[CT[k].base],CT[k]);
// realistic factory paints (metallic flag decided per colour below)
/*@include src/cars2.js*//*@include src/ext/cars3data.js*/
/*@include src/cars3.js*//*@include src/cars4.js*//*@include src/ilcars.js*/



const carCols=['#e9eae6','#121416','#a8adb1','#4b5156','#7d0f14','#1b2f55','#5f7890','#b9ae96','#23392e','#f1f1ee','#2a2c2f','#8f1a1f'];
const SOLID={'#e9eae6':1,'#f1f1ee':1,'#f4f4ee':1,'#f4f6f8':1,'#e6783a':1,'#f2c230':1,'#e9ebe8':1};
function roundPoly(pts,r){const o=[],n=pts.length;for(let k=0;k<n;k++){const a=pts[(k+n-1)%n],b=pts[k],c=pts[(k+1)%n],l1=hyp(a[0]-b[0],a[1]-b[1]),l2=hyp(c[0]-b[0],c[1]-b[1]),q=Math.min(r,l1*.45,l2*.45),p0=[b[0]+(a[0]-b[0])/l1*q,b[1]+(a[1]-b[1])/l1*q],p2=[b[0]+(c[0]-b[0])/l2*q,b[1]+(c[1]-b[1])/l2*q];for(const t of[0,.2,.4,.6,.8,1]){const u=1-t;o.push([u*u*p0[0]+2*u*t*b[0]+t*t*p2[0],u*u*p0[1]+2*u*t*b[1]+t*t*p2[1]])}}return o}
const ext=(pts,w,bev,seg)=>{const s=new THREE.Shape();pts.forEach((p,k)=>k?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));s.closePath();const d=w-2*bev;const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:bev>0,bevelSize:bev,bevelThickness:bev,bevelSegments:seg||2,steps:1});g.translate(0,0,-d/2);g.rotateY(-PI/2);return g};
const rbox=(w,h,d,r,seg)=>{r=Math.min(r,w/2-.001,h/2-.001);const p=[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]];const s=new THREE.Shape();const q=roundPoly(p.map(v=>[v[0],v[1]]),r);q.forEach((v,k)=>k?s.lineTo(v[0],v[1]):s.moveTo(v[0],v[1]));const b=Math.min(r*.6,d*.3);const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*b),bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:seg||2,steps:1});g.translate(0,0,-(d-2*b)/2);return g};

/* --- bucket: collects triangles with vertex colours --- */
function BKt(uv){return{p:[],n:[],c:[],i:[],u:uv?[]:null}}
const _bv=new THREE.Vector3(),_bn=new THREE.Matrix3();
function bkAdd(b,g,m,c){const pa=g.attributes.position,na=g.attributes.normal,ua=g.attributes.uv,ca=c?null:g.attributes.color,base=b.p.length/3;m=m||new THREE.Matrix4();_bn.getNormalMatrix(m);c=c||new THREE.Color(1,1,1);
  for(let k=0;k<pa.count;k++){_bv.fromBufferAttribute(pa,k).applyMatrix4(m);b.p.push(_bv.x,_bv.y,_bv.z);_bv.fromBufferAttribute(na,k).applyMatrix3(_bn).normalize();b.n.push(_bv.x,_bv.y,_bv.z);ca?b.c.push(ca.getX(k),ca.getY(k),ca.getZ(k)):b.c.push(c.r,c.g,c.b);if(b.u)b.u.push(ua?ua.getX(k):0,ua?ua.getY(k):0)}
  const flip=m.determinant()<0;
  if(g.index){for(let k=0;k<g.index.count;k+=3){const a=g.index.getX(k),bb=g.index.getX(k+1),cc=g.index.getX(k+2);flip?b.i.push(base+a,base+cc,base+bb):b.i.push(base+a,base+bb,base+cc)}}
  else for(let k=0;k<pa.count;k+=3)flip?b.i.push(base+k,base+k+2,base+k+1):b.i.push(base+k,base+k+1,base+k+2);
}
function bkV(b,p,n,c,u){b.p.push(p[0],p[1],p[2]);b.n.push(n[0],n[1],n[2]);b.c.push(c.r,c.g,c.b);if(b.u)b.u.push(u?u[0]:0,u?u[1]:0);return b.p.length/3-1}
function bkGeo(b){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(b.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));if(b.u)g.setAttribute('uv',new THREE.Float32BufferAttribute(b.u,2));g.setIndex(b.i);g.computeBoundingSphere();if(window.__LITE){g.computeBoundingBox();const dr=function(){this.array=null};for(const k in g.attributes)g.attributes[k].onUpload(dr);if(g.index)g.index.onUpload(dr)}return g}
const CRm=(p0,p1,p2,p3,t)=>{const t2=t*t,t3=t2*t;return .5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t2+(-p0+3*p1-3*p2+p3)*t3)};
function crPath(pts,per){const o=[],n=pts.length;for(let k=0;k<n-1;k++){const a=pts[Math.max(0,k-1)],b=pts[k],c=pts[k+1],d=pts[Math.min(n-1,k+2)];for(let s=0;s<per;s++){const t=s/per;o.push([CRm(a[0],b[0],c[0],d[0],t),CRm(a[1],b[1],c[1],d[1],t)])}}o.push(pts[n-1].slice());return o}
function spanAt(poly,z){let lo=1e9,hi=-1e9;const n=poly.length;for(let k=0;k<n;k++){const a=poly[k],b=poly[(k+1)%n];if((a[0]-z)*(b[0]-z)<=0&&a[0]!==b[0]){const t=(z-a[0])/(b[0]-a[0]),y=a[1]+(b[1]-a[1])*t;if(y<lo)lo=y;if(y>hi)hi=y}}return hi<lo?null:[lo,hi]}
// grid normals: rows i along +z, columns j up the contour (for +x side this gives outward normals)
function gridN(G){const R=G.length,Q=G[0].length,N=[];for(let i=0;i<R;i++){N.push([]);for(let j=0;j<Q;j++){let n=null;for(let s=1;s<4&&!n;s++){const dj=v3sub(G[i][Math.min(Q-1,j+s)],G[i][Math.max(0,j-s)]),di=v3sub(G[Math.min(R-1,i+s)][j],G[Math.max(0,i-s)][j]);n=v3n(v3x(dj,di))}N[i].push(n||[1,0,0])}}return N}
// emit one grid quad (both mirror sides) into a bucket
function quadS(b,G,N,i,j,col,o){o=o||{};const off=o.off||0,flip=!!o.flip;for(const s of[1,-1]){const ids=[];for(const[a,c]of[[i,j],[i+1,j],[i+1,j+1],[i,j+1]]){const p=G[a][c],n=N[a][c];ids.push(bkV(b,[s*(p[0]+n[0]*off),p[1]+n[1]*off,p[2]+n[2]*off],[s*n[0]*(flip?-1:1),n[1]*(flip?-1:1),n[2]*(flip?-1:1)],col))}
  const[A,B,Cc,D]=ids;const f=(s>0)!==flip;if(f)b.i.push(A,D,Cc,A,Cc,B);else b.i.push(A,B,Cc,A,Cc,D)}}
// thin strip along a polyline lying on a surface (seams, stripes)
function stripOn(b,pts,nrm,w,col,off){const n=pts.length;const ids=[];for(let k=0;k<n;k++){const p=pts[k],q=nrm[k],d=v3sub(pts[Math.min(n-1,k+1)],pts[Math.max(0,k-1)]),side=v3n(v3x(q,d))||[0,1,0];for(const s of[-1,1])ids.push(bkV(b,[p[0]+q[0]*off+side[0]*w*s/2,p[1]+q[1]*off+side[1]*w*s/2,p[2]+q[2]*off+side[2]*w*s/2],q,col))}
  for(let k=0;k<n-1;k++){const a=ids[2*k],bb=ids[2*k+1],c=ids[2*k+2],d=ids[2*k+3];b.i.push(a,c,bb,bb,c,d,a,bb,c,bb,d,c)}}

/* --- canvas textures for tyres and plates --- */
const tireTex=tex(512,256,(g,w,h)=>{g.fillStyle='#171717';g.fillRect(0,0,w,h);g.fillStyle='#121212';g.fillRect(0,0,w,h*.33);g.fillRect(0,h*.67,w,h*.33);
  for(let y of[.2,.8]){g.fillStyle='#1f1f1f';g.fillRect(0,h*y-3,w,6)}g.fillStyle='rgba(150,150,150,.18)';g.font='bold 15px Arial';for(let k=0;k<4;k++){g.fillText('ROADMASTER  225/45 R18  94W',k*128+6,h*.12);}
  g.fillStyle='#0a0a0a';for(let x=0;x<w;x+=8.5){g.fillRect(x,h*.41,3,h*.06);g.fillRect(x+4,h*.53,3,h*.06)}for(const y of[.47,.5,.53])g.fillRect(0,h*y-1.5,w,3);g.fillStyle='#1c1c1c';g.fillRect(0,h*.395,w,2);g.fillRect(0,h*.6,w,2)});
const PLATES=[];
function plateTex(){if(PLATES.length>=10)return pick(PLATES);const t=tex(256,64,(g,w,h)=>{g.fillStyle='#f6c812';g.fillRect(0,0,w,h);g.strokeStyle='#111';g.lineWidth=3;g.strokeRect(2,2,w-4,h-4);g.fillStyle='#1b46a6';g.fillRect(3,3,34,h-6);
  g.fillStyle='#fff';g.font='bold 13px Arial';g.textAlign='center';g.fillText('IL',20,h-12);g.strokeStyle='#fff';g.lineWidth=1.5;g.beginPath();g.moveTo(20,12);g.lineTo(26,23);g.lineTo(14,23);g.closePath();g.stroke();g.beginPath();g.moveTo(20,27);g.lineTo(26,16);g.lineTo(14,16);g.closePath();g.stroke();
  const n=()=>Math.floor(Math.random()*10);g.fillStyle='#111';g.font='bold 40px Arial';g.fillText(`${n()}${n()}-${n()}${n()}${n()}-${n()}${n()}`,146,h-14)});PLATES.push(t);return t}

/* --- the body generator --- */
function carGeos(id){
  const t=CT[id];if(t.geo)return t.geo;id=t.like||id;
  const W=t.W,L=t.L,hw=W/2,[rb,rt,ft,fb]=t.cab,boxy=id==='van'||id==='swat'||id==='bus'||id==='truck',coupe=id==='sport'||id==='pickup',tw=t.tw||.22;
  const lowP=roundPoly(t.low,.2),cabP=roundPoly(t.cab,.16);
  let zmin=1e9,zmax=-1e9;for(const p of lowP){zmin=Math.min(zmin,p[0]);zmax=Math.max(zmax,p[0])}zmin+=.002;zmax-=.002;
  const wz=t.wb/2,wx=hw-tw/2-.018,AR=t.wr+.058;
  const rF=Math.min(.42,hw*.46),rR=Math.min(.36,hw*.4);
  const hwz=z=>{const df=zmax-z,dr=z-zmin;let w=hw;if(df<rF)w=hw-rF+Math.sqrt(Math.max(0,rF*rF-(rF-df)**2));if(dr<rR)w=Math.min(w,hw-rR+Math.sqrt(Math.max(0,rR*rR-(rR-dr)**2)));return Math.max(w,.05)};
  const archY=z=>{let y=-1;for(const c of[wz,-wz]){const d=Math.abs(z-c);if(d<AR)y=Math.max(y,t.wr+Math.sqrt(AR*AR-d*d))}return y};
  const span=z=>spanAt(lowP,z)||[.3,.31];
  const top=z=>{let s=0,w=0;for(const o of[-.06,-.03,0,.03,.06]){const zz=clamp(z+o,zmin,zmax);s+=span(zz)[1];w++}return s/w};
  const crown=.035;
  const contour=z=>{const sp=span(z),yb=sp[0]+.0,yt=Math.max(top(z),yb+.04),H=yt-yb;
    const B=[[0,yb+.03],[.8,yb+.03],[.93,yb+.06],[.975,yb+.13*H],[.995,yb+.36*H],[1,yb+.6*H],[.99,yb+.77*H],[.965,yb+.88*H],[.9,yt-.012],[.7,yt+crown*.55],[.36,yt+crown*.9],[0,yt+crown]];
    const w=hwz(z);return crPath(B.map(p=>[p[0]*w,p[1]]),3)};
  // stations clustered toward the ends
  const Z0=[];for(let i=0;i<=76;i++){const u=i/76;Z0.push(zmin+(zmax-zmin)*lerp(u,.5-.5*Math.cos(PI*u),.55))}for(const c of[wz,-wz])for(let k=-AR;k<=AR;k+=.025)Z0.push(c+k);Z0.sort((a,b)=>a-b);const Z=Z0.filter((z,k)=>k===0||z-Z0[k-1]>.008),NZ=Z.length-1;
  const CONT=Z.map(contour),M=CONT[0].length;
  const G=Z.map((z,i)=>{const ay=archY(z);return CONT[i].map(p=>[p[0],Math.max(p[1],ay),z])});
  // keep the wheel well floor well above the tyre
  const NB=gridN(G);for(let i=0;i<=NZ;i++)NB[i][M-1]=v3n([0,NB[i][M-1][1],NB[i][M-1][2]])||[0,1,0];

  const paint=BKt(),trim=BKt(),chrome=BKt(),glass=BKt(),lens=BKt(),head=BKt(),drl=BKt(),rear=BKt(),intr=BKt(),plate=BKt(true),door=BKt();
  const black=C('#0d0f10'),satin=C('#1c1f21'),under=C('#101112'),white=C('#ffffff'),seam=C('#060708');
  const cabZ0=rb[0],cabZ1=fb[0],ss=t.seat||-.1,dashZ=Math.min(cabZ1-.5,ss+.86);
  const bedZ0=-L/2+.12,bedZ1=-.62;
  const jSide0=6,jTop=24;
  for(let i=0;i<NZ;i++){const zc=(Z[i]+Z[i+1])/2;for(let j=0;j<M-1;j++){
    if(j<jSide0){quadS(trim,G,NB,i,j,under);continue}
    if(j>=jTop){
      if(id==='pickup'&&zc>bedZ0&&zc<bedZ1)continue;
      if(zc>cabZ0+.02&&zc<cabZ1-.02){if(zc>dashZ){quadS(intr,G,NB,i,j,C('#17181a'),{off:-.004});continue}
        if(id==='sedan'||id==='taxi'||id==='police'){if(zc<cabZ0+.34){quadS(intr,G,NB,i,j,C('#161718'),{off:-.004});continue}}
        continue}
    }
    quadS(paint,G,NB,i,j,white);
    // inner door cards / bed walls
    if(j>=12&&j<jTop&&((zc>cabZ0&&zc<cabZ1)||(id==='pickup'&&zc>bedZ0&&zc<bedZ1)))quadS(id==='pickup'&&zc<bedZ1?trim:intr,G,NB,i,j,id==='pickup'&&zc<bedZ1?satin:C('#2a2725'),{off:-.045,flip:true});
  }}
  // end caps
  for(const[i,nz]of[[NZ,1],[0,-1]]){const pts=G[i].map(p=>new THREE.Vector2(p[0],p[1]));pts.push(new THREE.Vector2(0,G[i][M-1][1]));const tri=THREE.ShapeUtils.triangulateShape(pts,[]);
    for(const s of[1,-1]){const ids=pts.map(p=>bkV(paint,[s*p.x,p.y,Z[i]],[0,0,nz],white));for(const q of tri){const f=(s*nz)>0;f?paint.i.push(ids[q[0]],ids[q[1]],ids[q[2]]):paint.i.push(ids[q[0]],ids[q[2]],ids[q[1]])}}}
  // surface sampler: side point at (z,y) on +x side
  const sideAt=(z,y)=>{const c=contour(z),ay=archY(z);let x=c[jSide0][0];for(let j=jSide0;j<jTop;j++){const a=c[j],b=c[j+1];if(y>=a[1]&&y<=b[1]){x=lerp(a[0],b[0],(y-a[1])/((b[1]-a[1])||1));break}if(j===jTop-1&&y>b[1])x=b[0]}return[x,Math.max(y,ay),z]};
  const sideN=(z,y)=>{const a=sideAt(z,y+.01),b=sideAt(z,y-.01),c=sideAt(z+.01,y),d=sideAt(z-.01,y);return v3n(v3x(v3sub(a,b),v3sub(c,d)))||[1,0,0]};
  const sideLine=(z0,z1,y0,y1,n)=>{const P=[],Nn=[];for(let k=0;k<=n;k++){const u=k/n,z=lerp(z0,z1,u),y=lerp(y0,y1,u);P.push(sideAt(z,y));Nn.push(sideN(z,y))}return[P,Nn]};
  const both=(fn)=>{const b0=BKt();fn(b0);return b0};
  const mirrorInto=(dst,src)=>{for(const s of[1,-1]){const base=dst.p.length/3;for(let k=0;k<src.p.length;k+=3){dst.p.push(s*src.p[k],src.p[k+1],src.p[k+2]);dst.n.push(s*src.n[k],src.n[k+1],src.n[k+2])}for(let k=0;k<src.c.length;k++)dst.c.push(src.c[k]);if(dst.u)for(let k=0;k<src.p.length/3;k++)dst.u.push(0,0);for(let k=0;k<src.i.length;k+=3)s>0?dst.i.push(base+src.i[k],base+src.i[k+1],base+src.i[k+2]):dst.i.push(base+src.i[k],base+src.i[k+2],base+src.i[k+1])}};
  const belt=top((cabZ0+cabZ1)/2);
  // door seams, sill seam, handles
  const dz=fb[0]-.14,dl=coupe?1.18:1.02,d0=dz-dl,d1=d0-.9,sillY=t.low[0][1]+.13,dTop=belt-.03;
  mirrorInto(trim,both(b=>{
    const zs=boxy?[dz,dz-dl,-.35,-1.6]:[dz,d0,...(coupe?[]:[d1])];
    for(const z of zs){const[P,Nn]=sideLine(z,z,Math.max(sillY,archY(z)+.02),dTop,10);stripOn(b,P,Nn,.006,seam,.0018)}
    {const[P,Nn]=sideLine(coupe||boxy?d0:d1,dz,sillY,sillY,24);stripOn(b,P,Nn,.005,seam,.0018)}
    // fuel flap
    {const z=-wz+AR+.2,y=belt-.2,c=sideAt(z,y),n=sideN(z,y),P=[],Nn=[];for(let k=0;k<=16;k++){const a=k/16*2*PI;const yy=y+Math.sin(a)*.07,zz=z+Math.cos(a)*.07;P.push(sideAt(zz,yy));Nn.push(sideN(zz,yy))}stripOn(b,P,Nn,.005,seam,.0018)}
    // hood shut lines along the shoulder
    for(const zr of[[cabZ1+.06,zmax-.25]]){const P=[],Nn=[];for(let k=0;k<=14;k++){const z=lerp(zr[0],zr[1],k/14),c=contour(z),p=c[jTop+2];P.push([p[0],p[1],z]);Nn.push([.25,.97,0])}stripOn(b,P,Nn,.005,seam,.002)}
    // cladding strip along the sill
    {const[P,Nn]=sideLine(-wz+AR+.02,wz-AR-.02,sillY-.07,sillY-.07,20);stripOn(b,P,Nn,.07,satin,.004)}
  }));
  for(const z of boxy?[dz-.2,-.55]:coupe?[d0+.2]:[d0+.18,d1+.16]){const y=belt-.13,p=sideAt(z,y),n=sideN(z,y);for(const s of[1,-1]){const g=rbox(.03,.03,.16,.012);bkAdd(id==='taxi'||id==='police'||id==='sedan'?chrome:trim,g,TR(s*(p[0]+.012),y,z,0,s*Math.atan2(n[2],n[0])*0,0),id==='sedan'?C('#c6ccd1'):C('#2a2d30'))}}
  // police / taxi livery decals
  if(id==='police'){mirrorInto(trim,both(b=>{for(const[y,w,c]of[[.66,.13,'#1a4fb8'],[.75,.04,'#d9222a']]){const[P,Nn]=sideLine(-L/2+.35,L/2-.4,y,y,40);stripOn(b,P,Nn,w,C(c),.003)}const[P,Nn]=sideLine(-L/2+.35,L/2-.4,.835,.835,40);stripOn(b,P,Nn,.022,C('#1a4fb8'),.003)}))}
  if(id==='taxi'){mirrorInto(trim,both(b=>{const[P,Nn]=sideLine(-L/2+.4,L/2-.5,.74,.74,40);stripOn(b,P,Nn,.09,C('#f3c316'),.003)}))}
  if(id==='swat'){mirrorInto(trim,both(b=>{const[P,Nn]=sideLine(-L/2+.3,L/2-.3,.95,.95,40);stripOn(b,P,Nn,.08,C('#c9ccd0'),.003)}))}

  // wheel-well liners
  for(const s of[1,-1])for(const z of[wz,-wz]){const g=new THREE.CylinderGeometry(AR-.005,AR-.005,.44,28,1,true,PI,PI);g.rotateZ(-PI/2);bkAdd(trim,g,T_(s*(hw-.25),t.wr,z),C('#08090a'));
    // inner well cap (so you cannot see through the car)
    bkAdd(trim,new THREE.CircleGeometry(AR,24,0,PI),TR(s*(hw-.47),t.wr,z,0,s*PI/2,0),C('#060607'))}

  /* --- greenhouse --- */
  const NG=56,GZ=[];for(let i=0;i<=NG;i++)GZ.push(lerp(cabZ0+.003,cabZ1-.003,i/NG));
  const roofY=z=>{const s=spanAt(cabP,z);return s?s[1]:top(z)};
  const gCont=z=>{const base=top(z)-.012,yr=Math.max(roofY(z),base+.003),hb=hwz(z)*.9,ht=hb-(yr-base)*.3,e=Math.min(.075,(yr-base)*.32);
    const B=[[hb,base],[lerp(hb,ht,.5)+.006,lerp(base,yr-e,.5)],[ht,yr-e],[ht*.93,yr-e*.22],[ht*.58,yr],[0,yr+.006]];return crPath(B,3)};
  const GG=GZ.map(z=>gCont(z).map(p=>[p[0],p[1],z])),GM=GG[0].length,GN=gridN(GG);for(let i=0;i<=NG;i++)GN[i][GM-1]=v3n([0,GN[i][GM-1][1],GN[i][GM-1][2]])||[0,1,0];
  const roofA=rt[0]+.06,roofB=ft[0]-.06,bz=coupe?-99:boxy?-99:d0-.03;
  const cPil=boxy?0:id==='hatch'?.36:id==='sedan'||id==='taxi'||id==='police'?.3:.12,aPil=.02;
  for(let i=0;i<NG;i++){const zc=(GZ[i]+GZ[i+1])/2,hgt=roofY(zc)-top(zc);for(let j=0;j<GM-1;j++){
    let k='paint';
    if(j<6){// side windows
      let gl=zc>cabZ0+cPil&&zc<cabZ1-aPil&&hgt>.12;if(boxy&&zc<-.25)gl=false;
      if(!gl)k=boxy||zc<cabZ0+cPil?'paint':'black';
      else if(Math.abs(zc-bz)<.055)k='black';
      else k=j===0?'belt':j===5?'black':'glass';
    }else if(j<9)k='paint';
    else{if(zc>roofA&&zc<roofB)k='paint';else if(Math.abs(zc-roofA)<.05||Math.abs(zc-roofB)<.05)k='black';else k=j<10?'black':'glass'}
    if(k==='glass')quadS(glass,GG,GN,i,j,white);
    else if(k==='belt')quadS((id==='sedan'||id==='taxi')?chrome:trim,GG,GN,i,j,id==='sedan'||id==='taxi'?C('#cfd4d8'):black);
    else if(k==='black')quadS(trim,GG,GN,i,j,black);
    else quadS(paint,GG,GN,i,j,white);
    if(k!=='glass')quadS(intr,GG,GN,i,j,j>=6?C('#bdb7ad'):C('#4a4642'),{off:-.02,flip:true});
  }}

  /* --- front --- */
  const marg=(i,y,x)=>{const c=CONT[i];if(y<c[jSide0][1]||y>c[M-1][1])return -.06;let xs=-1;for(let j=jSide0;j<M-1;j++){const a=c[j],b=c[j+1];if((y-a[1])*(y-b[1])<=0)xs=Math.max(xs,lerp(a[0],b[0],(y-a[1])/((b[1]-a[1])||1)))}return xs<0?-.06:xs-x};
  const endZ=(y,x,front)=>{let prev=-1,mp=0;for(let k=0;k<=NZ;k++){const i=front?NZ-k:k,m=marg(i,y,x);if(m>=0){if(prev<0)return Z[i];return lerp(Z[i],Z[prev],m/(m-mp))}prev=i;mp=m}return front?zmax:zmin};
  const frontZ=(y,x)=>endZ(y,x,true),rearZ=(y,x)=>endZ(y,x,false);
  // a panel that hugs the nose/tail surface. t runs inner(0)->outer(1); bot/top give the y edges.
  const lamp=(b,front,s,xi,xo,bot,tp,off,col,nu,nv)=>{nu=nu||22;nv=nv||5;const P=[];for(let a=0;a<=nu;a++){const tt=s>0?a/nu:1-a/nu,x=s*lerp(xi,xo,tt);P.push([]);for(let v=0;v<=nv;v++){const y=lerp(bot(tt),tp(tt),v/nv);P[a].push([x,y,endZ(y,Math.abs(x),front)])}}
    const Nn=P.map((row,a)=>row.map((p,v)=>{const du=v3sub(P[Math.min(nu,a+1)][v],P[Math.max(0,a-1)][v]),dv=v3sub(P[a][Math.min(nv,v+1)],P[a][Math.max(0,v-1)]);return v3n(front?v3x(du,dv):v3x(dv,du))||[0,0,front?1:-1]}));
    const id=P.map((row,a)=>row.map((p,v)=>{const n=Nn[a][v];return bkV(b,[p[0]+n[0]*off,p[1]+n[1]*off,p[2]+n[2]*off],n,col)}));
    for(let a=0;a<nu;a++)for(let v=0;v<nv;v++){const A=id[a][v],B=id[a+1][v],Cc=id[a+1][v+1],D=id[a][v+1];front?b.i.push(A,B,Cc,A,Cc,D):b.i.push(A,Cc,B,A,D,Cc)}
    return(tt,yy)=>{const x=s*lerp(xi,xo,tt),z=endZ(yy,Math.abs(x),front);const a=Math.round((s>0?tt:1-tt)*nu),n=Nn[a][Math.round(nv/2)];return[[x,yy,z],n]}};
  const discAt=(b,pn,r,off,col,geo)=>{const[p,n]=pn,q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1),new THREE.Vector3(...n));bkAdd(b,geo||new THREE.CircleGeometry(r,20),new THREE.Matrix4().compose(new THREE.Vector3(p[0]+n[0]*off,p[1]+n[1]*off,p[2]+n[2]*off),q,new THREE.Vector3(1,1,1)),col)};
  const hl=t.hl||(boxy||id==='pickup'?.84:id==='sport'?.57:id==='hatch'?.75:.71),hh=id==='sport'?.09:boxy?.17:id==='pickup'?.15:.12;
  for(const s of[1,-1]){
    const xi=hw*(id==='sport'?.42:.36),xo=hw*(boxy?.9:.95),B=t2=>hl-hh/2+t2*hh*.25,T=t2=>hl+hh/2-t2*hh*(id==='sport'?.55:.35),E=(f,d)=>t2=>f(t2)+d;
    lamp(trim,true,s,xi-.012,xo+.008,E(B,-.012),E(T,.012),.003,C('#121416'));
    const L=lamp(chrome,true,s,xi+.01,xo-.02,E(B,.006),E(T,-.006),.006,C('#c9d0d6'));
    for(const tt of[.22,.5]){const pn=L(tt,(B(tt)+T(tt))/2+.004);discAt(chrome,pn,hh*.33,.008,C('#30363b'),new THREE.TorusGeometry(hh*.3,.008,6,24));discAt(head,pn,hh*.27,.012,C('#fff7ea'))}
    lamp(drl,true,s,xi+.01,xo-.01,E(B,.004),E(B,.02),.011,C('#eef6ff'),22,1);
    lamp(drl,true,s,xo-.06,xo-.012,E(B,.02),E(T,-.008),.011,C('#eef6ff'),4,3);
    lamp(trim,true,s,xo-.11,xo-.065,E(B,.025),E(T,-.02),.009,C('#e08a2a'),4,2);
    lamp(lens,true,s,xi-.014,xo+.01,E(B,-.014),E(T,.014),.016,C('#ffffff'));
  }
  // grille, intake, fog lamps, badge, plate
  {const gy=t.gy||(id==='sport'?.42:boxy?.62:id==='pickup'?.7:.55),gh=id==='sport'?.08:boxy?.22:id==='pickup'?.24:.15,gw=id==='sport'?W*.36:W*.44,gz=frontZ(gy,.05)-.025;
    bkAdd(trim,rbox(gw,gh,.06,.03),T_(0,gy,gz),C('#0b0c0d'));
    bkAdd(chrome,rbox(gw+.03,gh+.03,.03,.04),T_(0,gy,gz-.01),C(id==='pickup'||id==='sedan'?'#c8ced3':'#3a3e42'));
    for(let k=0;k<(id==='sport'?2:4);k++)bkAdd(id==='pickup'?chrome:trim,rbox(gw-.03,.012,.02,.005),T_(0,gy-gh/2+(k+1)*gh/((id==='sport'?2:4)+1),gz+.03),C(id==='pickup'?'#c8ced3':'#26292c'));
    bkAdd(chrome,new THREE.CylinderGeometry(.035,.035,.012,20),TR(0,gy+(id==='sport'?gh/2+.04:0),gz+.05,PI/2,0,0),C('#dfe5ea'));
    const iy=t.low[0][1]+.1,iw=W*.62,iz=frontZ(iy,.05)-.02;bkAdd(trim,rbox(iw,.08,.06,.03),T_(0,iy,iz),C('#0b0c0d'));
    for(const s of[1,-1]){const fx=s*W*.37,fz=frontZ(iy,Math.abs(fx))-.01;bkAdd(trim,rbox(.13,.07,.05,.03),T_(fx,iy,fz),C('#0e1011'));bkAdd(chrome,new THREE.CylinderGeometry(.026,.026,.02,14),TR(fx,iy,fz+.02,PI/2,0,0),C('#e8edf0'))}
    const py=t.pf||(id==='sport'?.36:boxy?.45:.42),pz=frontZ(py,.28)+.035,pg=new THREE.PlaneGeometry(.52,.115);bkAdd(plate,pg,T_(0,py,pz),white);bkAdd(trim,rbox(.54,.13,.012,.01),T_(0,py,pz-.006),black)}
  /* --- rear --- */
  {const ty=t.ty||(boxy?.95:id==='pickup'?.95:id==='sport'?.8:.82);
    for(const s of[1,-1]){
      if(boxy){lamp(rear,false,s,hw*.84,hw*.97,()=>.72,()=>1.3,.004,C('#6a0707'),6,10);lamp(rear,false,s,hw*.86,hw*.95,()=>1.05,()=>1.25,.008,C('#ff2a1c'),4,6);lamp(trim,false,s,hw*.86,hw*.95,()=>.8,()=>.92,.008,C('#e6e9ec'),4,3);continue}
      const th=id==='sport'?.09:.13,xi=hw*(id==='sport'?.3:.4),xo=hw*.97,B=t2=>ty-th/2+t2*th*.15,T=t2=>ty+th/2-t2*th*.25,E=(f,d)=>t2=>f(t2)+d;
      lamp(trim,false,s,xi-.012,xo+.006,E(B,-.012),E(T,.012),.003,C('#16090a'));
      lamp(rear,false,s,xi,xo,B,T,.006,C('#6e0808'));
      lamp(rear,false,s,xi+.02,xo-.01,E(T,-.03),E(T,-.014),.009,C('#ff2a1c'),22,1);
      lamp(rear,false,s,xo-.05,xo-.015,E(B,.012),E(T,-.03),.009,C('#ff2a1c'),4,3);
      lamp(trim,false,s,xi+.02,xi+.11,E(B,.014),E(B,.05),.009,C('#e8ebee'),4,2);
      lamp(trim,false,s,xi+.13,xi+.2,E(B,.014),E(B,.05),.009,C('#d98420'),4,2);
    }
    if(id==='sport')for(const s of[1,-1])lamp(rear,false,s,0,hw*.32,()=>ty+.012,()=>ty+.03,.008,C('#ff2a1c'),8,1);
    {const rz=rearZ(roofY(cabZ0+.05)-.02,.1);if(!coupe)bkAdd(rear,rbox(.3,.02,.02,.008),TR(0,(boxy?2:roofY(rt[0])-.03),(boxy?-L/2+.06:rt[0]-.03),0,PI,0),C('#ff2a1c'))}
    const py=t.pr||(boxy?.62:id==='pickup'?.66:id==='sport'?.5:.62),pz=rearZ(py,.28)-.005;const pg=new THREE.PlaneGeometry(.52,.115);pg.rotateY(PI);bkAdd(plate,pg,T_(0,py,pz),white);bkAdd(trim,rbox(.54,.13,.012,.01),T_(0,py,pz+.006),black);
    const dy=t.low[0][1]+.06,dzr=rearZ(dy,.4)+.02;bkAdd(trim,rbox(W*.7,.12,.08,.03),T_(0,dy,dzr),C('#0d0e0f'));
    for(const s of(id==='sport'?[1,-1,.7,-.7]:[1])){const ex=-s*hw*.55;const g=new THREE.CylinderGeometry(.042,.04,.12,18,1,true);bkAdd(chrome,g,TR(ex,dy-.02,dzr-.03,PI/2,0,0),C('#d4d9dd'));bkAdd(trim,new THREE.CircleGeometry(.036,16),TR(ex,dy-.02,dzr-.07,0,PI,0),C('#050505'))}
    bkAdd(chrome,new THREE.CylinderGeometry(.03,.03,.01,18),TR(0,py+.11,rearZ(py+.11,.03)-.004,PI/2,0,0),C('#dfe5ea'))}

  /* --- mirrors, wipers, antenna --- */
  for(const s of[1,-1]){const z=cabZ1-.2,y=top(z)+.1,x=s*(hwz(z)*.9+.13);
    bkAdd(paint,new THREE.SphereGeometry(.1,16,10),TR(x,y,z,0,0,0,.95,.62,.48),white);
    bkAdd(trim,rbox(.12,.03,.05,.012),T_(x-s*.08,y-.04,z+.01),black);
    bkAdd(chrome,new THREE.CircleGeometry(.075,18),TR(x,y,z-.044,0,PI,0,1.2,.75,1),C('#cfd8de'));
    bkAdd(trim,rbox(.07,.008,.008,.003),T_(x+s*.03,y-.035,z+.02),C('#e08a2a'))}
  {const z=cabZ1+.06,y=top(cabZ1+.06)+.015;for(const x of[.42*hw,-.25*hw]){bkAdd(trim,rbox(.62,.012,.02,.004),TR(x-.05,y,z,-.2,0,.08),black)}
    bkAdd(trim,rbox(W*.82,.012,.1,.005),T_(0,top(cabZ1+.04)-.004,cabZ1+.05),C('#090a0b'))}
  if(!boxy)bkAdd(trim,new THREE.SphereGeometry(.06,12,8),TR(0,roofY(rt[0]+.15)+.005,rt[0]+.15,0,0,0,.45,.55,1.6),black);
  // pillar trim on boxy vans
  if(boxy)for(const s of[1,-1])bkAdd(chrome,rbox(.012,.02,1.4,.005),T_(s*(hwz(-1.2)*.995),.95+.01,-1.2),C('#a0a6aa'));
  /* --- roof equipment --- */
  if(id==='taxi'){bkAdd(paint,rbox(.66,.18,.26,.05),T_(0,t.roof[1]+.12,t.roof[0]),white);bkAdd(drl,rbox(.6,.12,.27,.04),T_(0,t.roof[1]+.12,t.roof[0]),C('#ffd84a'));bkAdd(trim,rbox(.7,.03,.3,.012),T_(0,t.roof[1]+.025,t.roof[0]),black)}
  if(id==='police'||id==='swat'){const zz=t.roof[0]+(id==='swat'?1:0);bkAdd(trim,rbox(1.2,.05,.32,.02),T_(0,t.roof[1]+.07,zz),C('#16181a'));for(const s of[1,-1])bkAdd(trim,rbox(.05,.05,.2,.02),T_(s*.5,t.roof[1]+.03,zz),black)}
  if(id==='swat'){bkAdd(trim,rbox(W*1.02,.26,.2,.06),T_(0,.52,L/2+.08),C('#24282c'));for(const s of[1,-1])bkAdd(trim,rbox(.06,.4,.06,.02),T_(s*.5,.68,L/2+.12),C('#24282c'))}
  if(id==='pickup'){// bed floor, ribs, rails
    bkAdd(trim,new THREE.BoxGeometry(W*.86,.03,bedZ1-bedZ0),T_(0,.74,(bedZ0+bedZ1)/2),C('#141516'));for(let k=0;k<7;k++)bkAdd(trim,new THREE.BoxGeometry(.03,.02,bedZ1-bedZ0-.05),T_(-W*.36+k*W*.12,.765,(bedZ0+bedZ1)/2),C('#202224'));
    bkAdd(trim,new THREE.BoxGeometry(W*.86,.34,.04),T_(0,.92,bedZ1+.02),C('#1a1b1c'));bkAdd(trim,new THREE.BoxGeometry(W*.86,.34,.04),T_(0,.92,bedZ0-.0),C('#1a1b1c'));
    for(const s of[1,-1])bkAdd(chrome,new THREE.CylinderGeometry(.022,.022,bedZ1-bedZ0,10),TR(s*(hw-.1),top(-1.4)+.05,(bedZ0+bedZ1)/2,PI/2,0,0),C('#2c2f31'))}

  /* --- interior --- */
  const si=C('#262321'),si2=C('#34302c'),dk=C('#141516');
  const floorY=t.low[0][1]+.18;bkAdd(intr,new THREE.BoxGeometry(W*.86,.04,cabZ1-cabZ0),T_(0,floorY,(cabZ0+cabZ1)/2),C('#1d1c1b'));
  bkAdd(intr,rbox(W*.84,belt-floorY,.08,.03),T_(0,(belt+floorY)/2,dashZ+.02),dk);
  bkAdd(intr,rbox(W*.84,.12,.42,.05),TR(0,belt-.05,dashZ+.18,.12,0,0),C('#1a1b1d'));
  bkAdd(intr,rbox(.36,.09,.14,.04),TR(W*.21,belt+.04,dashZ-.0,0.15,0,0),C('#101112'));
  bkAdd(intr,rbox(.3,.17,.02,.012),TR(0,belt+.02,dashZ-.04,-.25,0,0),C('#0b1520'));
  bkAdd(intr,rbox(.2,.08,.6,.03),T_(0,floorY+.22,dashZ-.35),C('#1b1b1c'));
  bkAdd(chrome,new THREE.CylinderGeometry(.012,.012,.12,8),TR(0,floorY+.32,dashZ-.38,-.3,0,0),C('#9aa0a6'));bkAdd(intr,new THREE.SphereGeometry(.03,10,8),T_(0,floorY+.38,dashZ-.4),dk);
  // vents
  for(const x of[-.3,-.08,.08,.3])bkAdd(intr,rbox(.09,.03,.02,.01),TR(x*W,belt-.08,dashZ-.045,0,0,0),C('#0c0d0e'));
  // seats
  const headY=t.roof[1]-.1,bh=clamp(headY-.2-(floorY+.34),.3,.6);
  const seat=(x,z,w)=>{bkAdd(intr,rbox(w,.12,.5,.05),TR(x,floorY+.28,z+.02,-.06,0,0),si);bkAdd(intr,rbox(w,bh,.13,.06),TR(x,floorY+.34+bh/2,z-.24,-.2,0,0),si);
    for(const q of[-1,1])bkAdd(intr,rbox(.07,bh*.8,.14,.03),TR(x+q*(w/2-.03),floorY+.34+bh*.45,z-.2,-.2,0,0),si2);
    bkAdd(intr,rbox(w*.5,.17,.1,.04),TR(x,Math.min(floorY+.34+bh+.1,headY-.09),z-.3-bh*.2,-.12,0,0),si)};
  seat(W*.21,ss,.5);seat(-W*.21,ss,.5);
  if(!coupe&&!boxy){bkAdd(intr,rbox(W*.74,.13,.5,.05),T_(0,floorY+.28,ss-.92),si);bkAdd(intr,rbox(W*.74,Math.min(.5,bh*.85),.14,.06),TR(0,floorY+.34+Math.min(.5,bh*.85)/2,ss-1.18,-.18,0,0),si)}
  // rear-view mirror
  {const z=cabZ1-.32,y=roofY(z)-.1;bkAdd(intr,rbox(.24,.065,.03,.02),T_(0,y,z),dk);bkAdd(chrome,new THREE.PlaneGeometry(.22,.05),TR(0,y,z-.016,0,PI,0),C('#c6ced4'))}

  /* --- wheels --- */
  const R=t.wr,rr=R*.68,w=tw;
  const tireG=(()=>{const prof=[[rr,-w*.4],[rr+.014,-w*.5],[R-.05,-w*.5],[R-.014,-w*.46],[R,-w*.37],[R,w*.37],[R-.014,w*.46],[R-.05,w*.5],[rr+.014,w*.5],[rr,w*.4]];const g=new THREE.LatheGeometry(prof.map(p=>new THREE.Vector2(p[0],p[1])),44);g.rotateZ(-PI/2);return g})();
  const style=t.rim||'twin5',rimC=C(style==='ten'?'#3b3f44':style==='steel'?'#2b2d2f':style==='six'?'#b4b9be':'#c9ced3');
  const rimParts=o=>{const b=BKt(),face=o*w*.34;
    const bar=new THREE.CylinderGeometry(rr-.006,rr-.006,w*.82,32,1,true);bar.rotateZ(PI/2);bkAdd(b,bar,null,C('#55595e'));
    const lip=new THREE.TorusGeometry(rr-.01,.011,8,40);lip.rotateY(PI/2);bkAdd(b,lip,T_(face+o*.006,0,0),rimC);
    const disc=new THREE.CylinderGeometry(rr*.82,rr*.82,.026,30);disc.rotateZ(PI/2);bkAdd(b,disc,T_(o*w*.02,0,0),C('#6d6f71'));
    const hat=new THREE.CylinderGeometry(rr*.34,rr*.34,.05,20);hat.rotateZ(PI/2);bkAdd(b,hat,T_(o*w*.12,0,0),C('#4a4c4e'));
    const n=style==='ten'?10:style==='six'?6:style==='steel'?8:5;
    const spoke=(ang,wi,wo)=>{const s=new THREE.Shape(),r0=.07,r1=rr-.014;s.moveTo(r0,-wi/2);s.lineTo(r1,-wo/2);s.lineTo(r1,wo/2);s.lineTo(r0,wi/2);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:.018,bevelEnabled:true,bevelSize:.005,bevelThickness:.005,bevelSegments:1,steps:1});
      const pa=g.attributes.position;for(let k=0;k<pa.count;k++){const x=pa.getX(k),y=pa.getY(k),z=pa.getZ(k),r=hyp(x,y),cx=Math.cos(ang),sx=Math.sin(ang);pa.setXYZ(k,o*(face-z-.03*(1-r/rr)*0+.028*(1-(r-r0)/(r1-r0))),x*cx-y*sx,x*sx+y*cx)}g.computeVertexNormals();if(o>0){const ix=g.index;if(ix)for(let k=0;k<ix.count;k+=3){const a=ix.getX(k+1);ix.setX(k+1,ix.getX(k+2));ix.setX(k+2,a)}g.computeVertexNormals()}return g};
    if(style==='steel'){const d=new THREE.CylinderGeometry(rr-.02,rr-.02,.012,32);d.rotateZ(PI/2);bkAdd(b,d,T_(face-o*.03,0,0),rimC);for(let k=0;k<n;k++){const a=k/n*2*PI;bkAdd(b,new THREE.CylinderGeometry(.028,.028,.016,12),TR(face-o*.022,Math.cos(a)*rr*.62,Math.sin(a)*rr*.62,0,0,PI/2),C('#0b0b0c'))}}
    else for(let k=0;k<n;k++){const a=k/n*2*PI;if(style==='twin5'){bkAdd(b,spoke(a-.11,.03,.03),null,rimC);bkAdd(b,spoke(a+.11,.03,.03),null,rimC)}else bkAdd(b,spoke(a,style==='six'?.07:.034,style==='six'?.09:.04),null,rimC)}
    const hub=new THREE.CylinderGeometry(.075,.08,.03,24);hub.rotateZ(PI/2);bkAdd(b,hub,T_(face+o*.02,0,0),rimC);
    const cap=new THREE.CylinderGeometry(.034,.034,.012,20);cap.rotateZ(PI/2);bkAdd(b,cap,T_(face+o*.038,0,0),C(style==='steel'?'#1a1b1c':'#e8ecef'));
    for(let k=0;k<5;k++){const a=k/5*2*PI+.3,g=new THREE.CylinderGeometry(.011,.011,.02,6);g.rotateZ(PI/2);bkAdd(b,g,T_(face+o*.033,Math.cos(a)*.05,Math.sin(a)*.05),C('#d7dbde'))}
    return b};
  const tires=(xs)=>{const b=BKt(true);for(const x of xs)bkAdd(b,tireG,T_(x,0,0),white);return bkGeo(b)};
  const rims=(list)=>{const out=BKt();for(const[x,o]of list){const r=rimParts(o);const m=T_(x,0,0);bkAdd(out,bkGeo(r),m)}return bkGeo(out)};
  // calipers
  const calG=(o)=>{const b=BKt();const g=rbox(.05,.1,.16,.02);bkAdd(b,g,TR(o*w*.06,rr*.62*Math.sin(.7),-rr*.62*Math.cos(.7)*-1*-1,-.7+PI/2*0,0,0),C(t.cal||'#3a3d40'));return bkGeo(b)};
  for(const s of[1,-1])bkAdd(trim,calG(s),T_(s*wx,t.wr,-wz));

  // door (front) — hinged panel cut from the body surface
  {const P0=W/2+.01;const DZ=[];for(let i=0;i<=NZ;i++)if(Z[i]>=dz-dl&&Z[i]<=dz)DZ.push(i);
    for(let a=0;a<DZ.length-1;a++){const i=DZ[a];for(let j=jSide0+2;j<jTop;j++){const q=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]];for(const inner of[0,1]){const ids=q.map(([ii,jj])=>{const p=G[ii][jj],n=NB[ii][jj],off=inner?-.04:0;return bkV(door,[p[0]+n[0]*off-P0,p[1],p[2]-dz],inner?[-n[0],-n[1],-n[2]]:n,inner?C('#2a2725'):white)});const[A,B,Cc,D]=ids;inner?door.i.push(A,B,Cc,A,Cc,D):door.i.push(A,D,Cc,A,Cc,B)}}}}

  const hole=(()=>{const g=new THREE.PlaneGeometry(dl*.98,belt-.42);g.rotateY(PI/2);g.translate(0,(belt+.42)/2,-dl/2);return g})();
  // steering wheel (own mesh so it can turn)
  const swB=BKt();{const ring=new THREE.TorusGeometry(.172,.019,10,36);bkAdd(swB,ring,null,C('#151515'));for(const a of[0,PI*.62,-PI*.62])bkAdd(swB,rbox(.04,.15,.018,.008),TR(Math.sin(a)*.09,-Math.cos(a)*.09,0,0,0,a),C('#2a2b2c'));bkAdd(swB,rbox(.11,.09,.05,.03),null,C('#1c1c1d'));bkAdd(swB,new THREE.CylinderGeometry(.02,.022,.08,10),TR(0,0,.0,0,0,0),C('#9aa0a6'))}
  const swPos=[W*.21,belt+.03,ss+.52];

  return t.geo={body:bkGeo(paint),trim:bkGeo(trim),chrome:bkGeo(chrome),glass:bkGeo(glass),lens:bkGeo(lens),lights:bkGeo(head),drl:bkGeo(drl),rearL:bkGeo(rear),intr:bkGeo(intr),plate:bkGeo(plate),
    rearT:tires([wx,-wx]),rearRim:rims([[wx,1],[-wx,-1]]),frontT:tires([0]),frontRimL:rims([[0,1]]),frontRimR:rims([[0,-1]]),calL:calG(1),calR:calG(-1),wx,wz,
    door:bkGeo(door),hole,dz,dl,sw:bkGeo(swB),swPos,belt,dashZ};
}

/* --- materials --- */
const trimMat=vc({roughness:.42,metalness:.35,envMapIntensity:.9}); // also used by the helicopter
const CM={
  trim:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.48,metalness:.08,envMapIntensity:1,side:THREE.DoubleSide}),
  chrome:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.1,metalness:1,envMapIntensity:1.5}),
  glass:new THREE.MeshStandardMaterial({color:C('#0b1216'),roughness:0,metalness:.15,transparent:true,opacity:.66,depthWrite:false,side:THREE.DoubleSide,envMapIntensity:2.4,name:'glass'}),
  lens:new THREE.MeshStandardMaterial({vertexColors:true,roughness:0,metalness:.1,transparent:true,opacity:.22,depthWrite:false,envMapIntensity:2.2}),
  intr:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.82,metalness:0,envMapIntensity:.25}),
  tire:new THREE.MeshStandardMaterial({map:tireTex,roughness:.9,metalness:0,envMapIntensity:.35}),
  rim:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.26,metalness:.95,envMapIntensity:1.3,side:THREE.DoubleSide}),
  headOff:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.08,metalness:.6,envMapIntensity:1.6}),
  headOn:new THREE.MeshBasicMaterial({vertexColors:true}),
  drlOff:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.15,metalness:.3,envMapIntensity:1.2,color:C('#9aa0a4')}),
  drlOn:new THREE.MeshBasicMaterial({vertexColors:true}),
  plateMats:new Map()
};
const tailOff=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.06,metalness:.1,envMapIntensity:1.6}),tailRun=new THREE.MeshBasicMaterial({vertexColors:true}),tailOn=new THREE.MeshBasicMaterial({vertexColors:true}),lightMat=CM.headOn;
const burnt=new THREE.MeshStandardMaterial({color:C('#1b1917'),roughness:.95});
const holeMat=new THREE.MeshBasicMaterial({color:C('#0a0b0c')});
const bodyMats={};
const bodyMat=c=>{if(bodyMats[c])return bodyMats[c];const met=!SOLID[c];const m=new THREE.MeshPhysicalMaterial({color:C(c),metalness:met?.6:.02,roughness:met?.32:.26,clearcoat:1,clearcoatRoughness:.02,envMapIntensity:met?1.4:1.15,reflectivity:.6});if(met){m.onBeforeCompile=s=>{s.vertexShader='varying vec3 vFP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFP=position;');s.fragmentShader='varying vec3 vFP;\nfloat fh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}\n'+s.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{vec3 qFl=floor(vFP*900.);vec3 nFl=vec3(fh(qFl),fh(qFl+7.1),fh(qFl+3.7));float fwF=1.-smoothstep(.0006,.0025,length(fwidth(vFP)));normal=normalize(normal+(nFl-.5)*.06*fwF);}')};m.customProgramCacheKey=()=>'flake'}SURFX.on(m,2,{d:.45});if(CENV.tex){m.envMap=CENV.tex}return bodyMats[c]=m};
const beamMat=new THREE.MeshBasicMaterial({map:softTex,color:C('#ffe9b5'),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});
const beamG=new THREE.PlaneGeometry(7,15);beamG.rotateX(-PI/2);beamG.translate(0,.12,8.5);
const carShadowTex=tex(128,128,(g,w,h)=>{g.filter='blur(9px)';g.fillStyle='rgba(0,0,0,1)';g.beginPath();g.roundRect?g.roundRect(22,14,84,100,26):g.rect(22,14,84,100);g.fill();g.filter='none'});
const blobMat=new THREE.MeshBasicMaterial({map:carShadowTex,color:0x000000,transparent:true,opacity:.78,depthWrite:false});
const blobG=new THREE.PlaneGeometry(1,1);blobG.rotateX(-PI/2);
const barG=rbox(.5,.1,.24,.04),barR=new THREE.MeshBasicMaterial({color:C('#ff2a2a').multiplyScalar(3)}),barB=new THREE.MeshBasicMaterial({color:C('#2a6bff').multiplyScalar(3.2)}),barOff=new THREE.MeshStandardMaterial({color:C('#3a1416'),roughness:.05,metalness:.2,transparent:true,opacity:.85});
const barOffB=new THREE.MeshStandardMaterial({color:C('#141c3a'),roughness:.05,metalness:.2,transparent:true,opacity:.85});

/* --- live reflections: a cube map of the city around you, refreshed every second --- */
const CENV={rt:null,cam:null,pm:null,tex:null,prev:null,t:.5,ok:true};window.__CENV=CENV;
function carEnvMats(){const l=[CM.trim,CM.chrome,CM.glass,CM.lens,CM.rim,CM.headOff,CM.drlOff,CM.tire,tailOff,barOff,barOffB,...XENV];for(const k in bodyMats)l.push(bodyMats[k]);return l}
let ENVH=null,envN=0;function envHide(){if(!ENVH||++envN>90){envN=0;ENVH=scene.children.filter(o=>o.isInstancedMesh&&(/^ey_(gnd3|lawn|fen3)|^flora_|^lod\d_flo_/.test(o.name)||o.userData.ey3==='s'))}const r=[];for(const o of ENVH)if(o.visible){o.visible=false;r.push(o)}return r}
function carEnvFrame(dt){
  // v131: the six cube faces are drawn one per frame (then one PMREM), instead of six full scene renders in a single frame every 0.5 s (a hitch twice a second)
  if(!CENV.ok||game.mode==='menu'||!Q_.refl&&CENV.tex)return;if(CENV.f==null)CENV.f=-1;if(CENV.f<0){CENV.t-=dt;if(CENV.t>0)return;CENV.t=window.__MAC?1.5:window.__LITE&&!player.car&&!player.veh?1.2:.5;/* v150: standing still in the same light = the same reflection *//* v175: beside a car the surroundings are drawn from the middle of that car, without it, so it mirrors its own street and you standing next to it */let q=player.car||null;if(!q&&!player.veh&&!INTON){let b=REFL.LO?4.5:7;for(const c of cars){const d=Math.hypot(c.x-focus.x,c.z-focus.z)-(c===CENV.q?.8:0);if(d<b&&!c.gone&&c.g&&hyp(c.vx||0,c.vz||0)<2){b=d;q=c}}}
    const L=CENV.at,fx=focus.x,fz=focus.z;if(L&&q===CENV.q&&Math.hypot(fx-L[0],fz-L[1])<(q&&!player.car&&!REFL.LO?.35:.8)&&Math.abs(focus.y-L[2])<.8&&Math.abs(game.hour-L[3])<.12)return;CENV.q=q;CENV.at=[fx,fz,focus.y,game.hour];CENV.f=0}
  try{
    if(!CENV.cam){CENV.rt=new THREE.WebGLCubeRenderTarget(REFL.SZ||(window.__LITE?128:256),{format:THREE.RGBAFormat,type:(REFL.OFF?window.__LITE:REFL.LO)?THREE.UnsignedByteType:THREE.HalfFloatType,generateMipmaps:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});CENV.cam=new THREE.CubeCamera(.5,700,CENV.rt);CENV.pm=new THREE.PMREMGenerator(renderer);scene.add(CENV.cam)}
    const pc=CENV.q,pv=player.veh;
    if(CENV.f<6){if(CENV.f===0){{const q=CENV.q;if(q&&!pv)CENV.cam.position.set(q.x,q.y+.95,q.z);else CENV.cam.position.set(focus.x,focus.y+(pv?3.5:1.3),focus.z)}CENV.cam.updateMatrixWorld(true)}
      const pcv=pc&&pc.g&&pc.g.visible;if(pcv)pc.g.visible=false;if(pv)pv.m.G.visible=false;const au=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;const sk=sky.position.clone();sky.position.copy(CENV.cam.position);
      const prev=renderer.getRenderTarget();renderer.setRenderTarget(CENV.rt,CENV.f);/* v150: no grass blades, fences or window frames in a 128-256 px mirror */const hd=envHide();if(!pc||pc===player.car)for(const o of pool)if(o._h===player.hum&&o.m.visible){o.m.visible=false;hd.push(o.m)}LODI.hide(true);scene.autoUpdate=false;const fe=pv||!window.__FARV||!__FARV.env?null:__FARV.env(window.__LITE?260:450);try{renderer.render(scene,CENV.cam.children[CENV.f])}finally{if(fe)fe();scene.autoUpdate=true;LODI.hide(false);for(const o of hd)o.visible=true;renderer.setRenderTarget(prev);renderer.shadowMap.autoUpdate=au;sky.position.copy(sk);if(pcv)pc.g.visible=true;if(pv)pv.m.G.visible=true}
      CENV.f++;return}
    CENV.f=-1;if(!REFL.OFF){const p=CENV.cam.position;REFL.swap(CENV.rt,p,groundY(p.x,p.z)+.02)}const r=CENV.pm.fromCubemap((REFL.OFF?CENV.rt:REFL.cube).texture);const first=!CENV.tex;if(CENV.prev)CENV.prev.dispose();CENV.prev=r;CENV.tex=r.texture;
    for(const m of carEnvMats()){m.envMap=CENV.tex;REFL.on(m);if(first)m.needsUpdate=true}
  }catch(e){CENV.ok=false;CENV.f=-1;console.warn('car env',e)}
}
const headSpot=new THREE.SpotLight(0xfff1d8,0,60,.5,.55,1.3);headSpot.target=new THREE.Object3D();scene.add(headSpot,headSpot.target);
function carLightsFrame(dt){const lF=WX.dim();
  CM.headOn.color.setScalar(lerp(1.3,4.2,lF));CM.drlOn.color.setScalar(lerp(2.4,3.4,lF));tailRun.color.setScalar(lerp(.9,1.7,lF));tailOn.color.setScalar(lerp(3,4.4,lF));
  const c=player.car;if(c&&!c.dead&&lF>.08){const f=fwd(c.h);headSpot.intensity=2.6*lF;headSpot.position.set(c.x+f[0]*(c.t.L/2),c.y+.75,c.z+f[1]*(c.t.L/2));headSpot.target.position.set(c.x+f[0]*22,c.y-.6,c.z+f[1]*22);headSpot.target.updateMatrixWorld()}else headSpot.intensity=0;
}

/* --- instrument cluster (driver view) --- */
const CLU={cv:null,g:null,tex:null,mesh:null,t:0};
(function(){const cv=document.createElement('canvas');cv.width=512;cv.height=192;CLU.cv=cv;CLU.g=cv.getContext('2d');CLU.tex=new THREE.CanvasTexture(cv);CLU.tex.encoding=THREE.sRGBEncoding;
  CLU.mesh=new THREE.Mesh(new THREE.PlaneGeometry(.34,.13),new THREE.MeshBasicMaterial({map:CLU.tex,color:C('#ffffff').multiplyScalar(1.1)}));CLU.mesh.rotation.set(-.15,PI,0)})();
function drawCluster(c){const g=CLU.g,W=512,H=192,cl=CLU.o&&CLU.o.c,ac=cl?cl[0]:'#ff5a1f';g.fillStyle='#05070a';g.fillRect(0,0,W,H);
  const kmh=Math.abs(c.vf)*3.6,rpm=Math.min(7.5,.8+(Math.abs(c.vf)%12)/12*5.6*(c.inT!==0?1:.6)+Math.abs(c.inT)*.6);
  const dial=(cx,cy,r,v,max,lab,step,red)=>{g.lineWidth=cl?6:3;g.strokeStyle=cl?ac:'#2a3440';g.beginPath();g.arc(cx,cy,r,PI*.75,PI*2.25);g.stroke();
    for(let k=0;k<=max;k+=step){const a=PI*.75+k/max*PI*1.5;g.strokeStyle=red&&k>=red?'#ff3b30':'#cfd8e3';g.lineWidth=k%(step*2)?1.5:3;g.beginPath();g.moveTo(cx+Math.cos(a)*(r-4),cy+Math.sin(a)*(r-4));g.lineTo(cx+Math.cos(a)*(r-14),cy+Math.sin(a)*(r-14));g.stroke()}
    const a=PI*.75+Math.min(v,max)/max*PI*1.5;g.strokeStyle=ac;g.lineWidth=4;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a)*(r-10),cy+Math.sin(a)*(r-10));g.stroke();g.fillStyle='#111';g.beginPath();g.arc(cx,cy,9,0,7);g.fill();
    g.fillStyle='#8fa1b3';g.font='13px Arial';g.textAlign='center';g.fillText(lab,cx,cy+r*.55)};
  if(cl&&cl[1]===2){g.fillStyle='#223';g.fillRect(60,150,120,10);g.fillStyle=ac;g.fillRect(60,150,120*Math.min(1,Math.abs(c.inT||0)*.5+Math.abs(c.vf)/60),10);g.strokeStyle=ac;g.lineWidth=3;g.strokeRect(396,66,58,28);g.fillRect(454,74,6,12);g.fillRect(400,70,42,20);g.font='bold 20px Arial';g.textAlign='center';g.fillText('78%',425,122);g.fillText(['קדימה','אחורה'][c.vf<-.5?1:0],120,100)}
  else{dial(100,100,80,rpm,8,'x1000 rpm',1,6.5);dial(412,100,80,kmh,240,'km/h',20)}
  g.fillStyle='#e8f1ff';g.font='bold 44px Arial';g.textAlign='center';g.fillText(Math.round(kmh),256,92);g.font='15px Arial';g.fillStyle='#8fa1b3';g.fillText('km/h',256,114);
  g.fillStyle=c.vf<-.5?'#ffcc00':'#7bd88f';g.font='bold 22px Arial';g.fillText(c.vf<-.5?'R':c.inH?'P':'D',256,150);
  if(c.hp<35){g.fillStyle='#ff3b30';g.font='bold 14px Arial';g.fillText('CHECK ENGINE',256,176)}
  CLU.tex.needsUpdate=true}

const cars=[];
function newCar(id,x,z,h,o){
  const t=CT[id],g=carGeos(id),col=t.col||(o&&o.col)||pick(t.cols||carCols);
  const c=Object.assign({id,t,x,z,y:groundY(x,z),h,vx:0,vz:0,vy:0,yaw:0,spin:0,steer:0,throttle:0,hb:false,inT:0,inS:0,inH:false,hp:t.hp,dead:false,burn:0,wr:0,onG:true,air:0,pitch:0,roll:0,vf:0,slip:0,col,ai:null,driver:null,sleep:true,cop:id==='police'||id==='swat'||!!t.cop,siren:false,keep:false,stuck:0,rev:0,skT:0,door:0,doorT:0,drv:null,hideDrv:false},o||{});c.col=col;
  const G=c.g=new THREE.Group(),B=c.b=new THREE.Group();G.add(B);
  const pt=plateTex();let pm=CM.plateMats.get(pt);if(!pm){pm=new THREE.MeshStandardMaterial({map:pt,roughness:.45,metalness:.1});CM.plateMats.set(pt,pm)}
  c.mB=new THREE.Mesh(g.body,bodyMat(col));c.mT=new THREE.Mesh(g.trim,CM.trim);c.mC=new THREE.Mesh(g.chrome,CM.chrome);c.mL=new THREE.Mesh(g.lights,CM.headOff);c.mD=new THREE.Mesh(g.drl,CM.drlOff);c.mR=new THREE.Mesh(g.rearL,tailOff);c.mG=new THREE.Mesh(g.glass,CM.glass);c.mLs=new THREE.Mesh(g.lens,CM.lens);c.mI=new THREE.Mesh(g.intr,CM.intr);c.mP=new THREE.Mesh(g.plate,pm);
  c.mB.castShadow=c.mT.castShadow=true;c.mB.receiveShadow=true;c.mG.renderOrder=2;c.mLs.renderOrder=2;B.add(c.mB,c.mT,c.mC,c.mL,c.mD,c.mR,c.mI,c.mP,c.mG,c.mLs);
  c.sw=new THREE.Group();c.sw.position.set(...g.swPos);c.sw.rotation.x=-.42;c.swm=new THREE.Mesh(g.sw,CM.intr);c.sw.add(c.swm);B.add(c.sw);
  c.wR=new THREE.Group();c.wR.add(new THREE.Mesh(g.rearT,CM.tire),new THREE.Mesh(g.rearRim,CM.rim));c.wR.position.set(0,t.wr,-g.wz);
  c.wF=[1,-1].map(s=>{const p=new THREE.Group();p.position.set(s*g.wx,t.wr,g.wz);const m=new THREE.Group();m.add(new THREE.Mesh(g.frontT,CM.tire),new THREE.Mesh(s>0?g.frontRimL:g.frontRimR,CM.rim));p.add(m,new THREE.Mesh(s>0?g.calL:g.calR,CM.trim));G.add(p);p.m=m;return p});G.add(c.wR);
  c.beam=new THREE.Mesh(beamG,beamMat);G.add(c.beam);c.beam.visible=false;c.blob=new THREE.Mesh(blobG,blobMat);c.blob.scale.set(t.W*1.5,1,t.L*1.22);c.blob.position.y=.04;G.add(c.blob);
  if(c.cop){const zz=t.roof[0]+(id==='swat'?1:0);c.l1=new THREE.Mesh(barG,barOff);c.l2=new THREE.Mesh(barG,barOffB);c.l1.position.set(.29,t.roof[1]+.15,zz);c.l2.position.set(-.29,t.roof[1]+.15,zz);B.add(c.l1,c.l2)}
  if(id==='c_amb'||id==='c_fire')c._bl=Math.random()<.4;   // v168: some are on a call, lights flashing
  scene.add(G);cars.push(c);syncCar(c,0);return c;
}
function burnCar(c){for(const m of[c.mB,c.mT,c.mC,c.mI])m.material=burnt;c.mL.visible=c.mR.visible=c.mG.visible=c.mLs.visible=c.mD.visible=c.mP.visible=false;for(const w of[c.wR,...c.wF.map(p=>p.m)])w.children[1].material=burnt}
function removeCar(c){CPART.drop(c);const k=cars.indexOf(c);if(k>=0)cars.splice(k,1);scene.remove(c.g);c.gone=true;if(CLU.mesh.parent===c.b)c.b.remove(CLU.mesh)}
function repaint(c,col){restoreCar(c);c.col=col;c.mB.material=bodyMat(col);if(c.dg)c.dg.material=c.mB.material}
function syncCar(c,dt){
  const d2=(c.x-camera.position.x)**2+(c.z-camera.position.z)**2;c.g.visible=d2<230*230||c===player.car;/* v155: my own car is always placed: after a map jump in first person the camera hung where it was */
  if(dt)c.door+=clamp(c.doorT-c.door,-dt*(c.doorR||3.6),dt*(c.doorR||3.6));
  if(!c.g.visible)return;
  c.g.position.set(c.x,c.y,c.z);c.g.rotation.set(0,c.h,0);c.g.rotation.order='YXZ';c.g.rotation.x=c.pitch;c.b.rotation.z=c.roll;c.b.rotation.x=c.dive||0;SUSP.draw(c);
  if(d2<110*110){c.wR.rotation.x=c.wr;for(const w of c.wF){w.rotation.y=-c.steer;w.m.rotation.x=c.wr}}
  const near=d2<42*42;c.mI.visible=near;c.sw.visible=d2<30*30;c.mP.visible=d2<60*60;c.mLs.visible=d2<80*80;c.mC.visible=d2<140*140;if(c.sw.visible)c.swm.rotation.z=c.steer*4;
  const used=!!(c.driver||c.ai)&&!c.dead,brake=used&&(c.inH||c.inT*c.vf<-.4||c.inT===0&&Math.abs(c.vf)<.6&&!!c.ai);
  if(!c.dead){c.mR.material=brake?tailOn:used&&nightF>.15?tailRun:tailOff;c.mL.material=used&&nightF>.15?CM.headOn:CM.headOff;c.mD.material=used?CM.drlOn:CM.drlOff}
  c.blob.visible=c.onG&&d2<90*90;
  if(c.door>.01){if(!c.dp){const g=c.t.geo,p=c.dp=new THREE.Group();p.position.set(c.t.W/2+.01,0,g.dz);c.dg=new THREE.Mesh(g.door,c.mB.material);c.dg.castShadow=true;p.add(c.dg);c.dh=new THREE.Mesh(g.hole,holeMat);c.dh.position.set(c.t.W/2+.012,0,g.dz);c.b.add(p,c.dh)}c.dp.visible=c.dh.visible=true;c.dp.rotation.y=-1.1*c.door}else if(c.dp)c.dp.visible=c.dh.visible=false;
  c.beam.visible=nightF>.1&&!c.dead&&c.onG&&used&&!c.headBroken;
  if(c.cop){const on=c.siren&&!c.dead,f=Math.floor(game.time*6)%2;c.l1.material=on&&f?barR:barOff;c.l2.material=on&&!f?barB:barOffB}
}
