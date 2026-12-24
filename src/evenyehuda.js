/* ---------- v61 אבן יהודה: the real town, built from real map data (EYD: OpenStreetMap / Overture Maps / Microsoft building footprints,
   AWS terrain tiles). Every building footprint, street, roundabout, school, park, playground, sports court, pool and bus stop is where it is in
   real life, 1:1, north up. Houses get facades by type (villas with roller shutters, Jerusalem-stone cladding, apartment blocks with balconies,
   schools, shops with their real names, workshops, greenhouses), tiled hip roofs or flat roofs with solar water heaters, AC units, front doors
   (enterable), garden walls and hedges along the sidewalks, gardens with trees and palms, red-white curbs at junctions, zebra crossings,
   Hebrew street-name signs, traffic, parked cars and people on the sidewalks. ---------- */
const EYC=(()=>{window.__wcPh&&__wcPh('ey');
  const D=EYD,B=D.box,PI=Math.PI,LITE=!!window.__LITE,ULTRA=!!window.__ULTRA;
  const NM=D.N,KIND=D.K,RCL=D.RC,RWD=D.RW,LCL=D.LC;
  let S_=6161;const rnd=()=>{S_=(S_*16807)%2147483647;return S_/2147483647},rr=(a,b)=>a+rnd()*(b-a),pk=a=>a[Math.floor(rnd()*a.length)];
  const hs=(a,b)=>{const h=Math.sin(a*12.9898+b*78.233)*43758.5453;return h-Math.floor(h)};
  const dec=r=>{const o=[];let x=0,z=0;for(let i=0;i<r.length;i+=2){x+=r[i];z+=r[i+1];o.push([B[0]+x/10,B[2]+z/10])}return o};
  const cvs=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h||w;return c};
  const aniso=Math.min(16,renderer.capabilities.getMaxAnisotropy());
  const ctex=(c,rep)=>{const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=aniso;return t};
  const GY=(x,z)=>groundY(x,z);
  const sm=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x)};
  const t0=performance.now();
  // ---------------------------------------------------------------- decoded data
  const EYR=dec(D.EY[0][0]);
  function pip(P,x,z){let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
  const inEY=(x,z)=>x>3e3-1100&&pip(EYR,x,z);
  /*@include src/ext/eyadd.js*//*@include src/ext/eymarks.js*//*@include src/ext/eylots.js*//*@include src/ext/eyshape.js*//*@include src/ext/eyfacts.js*//*@include src/h78o.js*/
  const DOORP=['#5a4030','#6b4a33','#3a3f43','#e9e7e1','#2f3a34','#7b7f82','#4a3226','#d9d3c6'],doorCol=b=>b.fact&&b.fact.d||DOORP[Math.floor(hs(b.cx*1.3,b.cz*.9)*DOORP.length)];window.__EYDOOR=doorCol;
  if(typeof EYADD!=='undefined'&&!D.N0){D.N0=D.B.length;for(const r of EYADD)D.B.push(r);if(typeof EYRF!=='undefined'&&EYRF.length===D.N0)for(const r of EYADDRF)EYRF.push(r)
    // v138: outlines corrected on the photo + the lower / side volumes of the houses as buildings of their own (parent index in r[10])
    if(typeof EYSHP!=='undefined'){for(const[i,ring,dx,dz,mr]of EYSHP.P){const r=D.B[i];r[11]=r[8];r[8]=ring;r[5]=dx;r[6]=dz;if(mr)r[7]=mr}D.NX=D.B.length;for(const r of EYSHP.X){D.B.push(r);const p=r[10];if(typeof EYRF!=='undefined')EYRF[r[9]]=r[3]?[1,0x9a7e6c]:[0,0xb8b0a4];if(typeof EYRC!=='undefined')EYRC[r[9]]=EYRC[p]}}}
  const BL=(window.__MT0==='1'&&D.NIN?D.B.slice(0,D.NIN).concat(D.N0?D.B.slice(D.N0).filter(r=>r[10]===undefined||r[10]<D.NIN||r[10]>=D.N0):[]):D.B).map((b,i)=>{const P=dec(b[8]);let A=0,cx=0,cz=0;for(let k=0,j=P.length-1;k<P.length;j=k++){const f=P[j][0]*P[k][1]-P[k][0]*P[j][1];A+=f;cx+=(P[j][0]+P[k][0])*f;cz+=(P[j][1]+P[k][1])*f}
    A/=2;cx/=6*A;cz/=6*A;if(A<0){P.reverse();A=-A}
    return{i:b[9]!==undefined?b[9]:i,anx:b[10],o0:b[11]?(()=>{const Q=dec(b[11]);let A=0,cx=0,cz=0;for(let k=0,j=Q.length-1;k<Q.length;j=k++){const f=Q[j][0]*Q[k][1]-Q[k][0]*Q[j][1];A+=f;cx+=(Q[j][0]+Q[k][0])*f;cz+=(Q[j][1]+Q[k][1])*f}A/=2;return{P:A<0?Q.reverse():Q,A:Math.abs(A),cx:cx/6/A,cz:cz/6/A}})():null,k:KIND[b[0]],f:b[1],h:b[2]/10,roof:b[3],n:b[4]>=0?NM[b[4]]:null,door:[B[0]+b[5]/10,B[2]+b[6]/10],rect:b[7]?[B[0]+b[7][0]/10,B[2]+b[7][1]/10,b[7][2]/10,b[7][3]/10,b[7][4]/1000]:null,P,A,cx,cz}});
  {const b=BL[1115];if(b){const s=1.12,f=q=>[b.cx+(q[0]-b.cx)*s,b.cz+(q[1]-b.cz)*s];b.P=b.P.map(f);b.A*=s*s;b.door=f(b.door);if(b.rect){const r=b.rect,c=f([r[0],r[1]]);b.rect=[c[0],c[1],r[2]*s,r[3]*s,r[4]]}}}
  // v162: two carports on רחוב השרון stood on the sidewalk up to the asphalt; on the GovMap photo they are 4.5 m further back [building, dx, dz]
  for(const[i,dx,dz]of[[1328,3.9,-4.4],[1330,3.1,-4.5]]){const b=BL[i];if(!b)continue;const f=q=>[q[0]+dx,q[1]+dz];b.P=b.P.map(f);b.cx+=dx;b.cz+=dz;b.door=f(b.door);if(b.rect){b.rect[0]+=dx;b.rect[1]+=dz}if(b.o0){b.o0.P=b.o0.P.map(f);b.o0.cx+=dx;b.o0.cz+=dz}}
  // v108: Amit: Karaso is a lot bigger in real life -> grow it a further 20 % to the north and east (the south-west corner on the street stays; B1103 next door becomes part of it)
  {const b=BL[1115];if(b){let ax=1e9,az=-1e9;for(const q of b.P){ax=Math.min(ax,q[0]);az=Math.max(az,q[1])}const s=1.2,f=q=>[ax+(q[0]-ax)*s,az+(q[1]-az)*s];b.P=b.P.map(f);b.A*=s*s;b.door=f(b.door);{const c=f([b.cx,b.cz]);b.cx=c[0];b.cz=c[1]}if(b.rect){const r=b.rect,c=f([r[0],r[1]]);b.rect=[c[0],c[1],r[2]*s,r[3]*s,r[4]]}}}
  const ROADS=D.R.map(r=>({c:r[0],cls:RCL[r[0]],w:r[3]?r[3]/10:RWD[r[0]],mw:RWD[r[0]],n:r[1]>=0?NM[r[1]]:null,P:dec(r[2])}));window.__EYR=ROADS;
  const DRIVE=new Set(['trunk','primary','secondary','tertiary','residential','unclassified','living_street','service','unknown','motorway']);
  const SIDEW=new Set(['primary','secondary','tertiary','residential','unclassified','living_street']);
  const LU=D.L.map(l=>({c:LCL[l[0]],n:l[1]>=0?NM[l[1]]:null,polys:l[2].map(p=>p.map(dec))}));window.__EYLU=LU;
  // v73: the neighbouring built-up areas (Kfar Netter, the moshav lanes...) get the town's street life too: garden walls, lamps, parked cars, people
  const RESL=[];for(const l of LU)if(l.c==='residential')for(const p of l.polys){const P=p[0];let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const q of P){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1])}if((x1-x0)*(z1-z0)<4e6)RESL.push({P,x0,x1,z0,z1})}
  const inTown=(x,z)=>{if(inEY(x,z))return true;for(const r of RESL)if(x>=r.x0&&x<=r.x1&&z>=r.z0&&z<=r.z1&&pip(r.P,x,z))return true;return false};
  const WAT=D.W.map(w=>({pool:w[0]===1,n:w[1]>=0?NM[w[1]]:null,polys:w[2].map(p=>p.map(dec))}));
  const polysOf=a=>a.map(p=>p.map(dec));
  const RA=polysOf(D.RA);for(const[z0,z1]of[[578,578],[-99,-99]])RA.push([[[1594,z0-4.4],[1694,z1-4.4],[1694,z1+4.4],[1594,z0+4.4]]]);const RDp=polysOf(D.RD),RPp=polysOf(D.RP),SWp=polysOf(D.SW);
/*@include src/mallplan.js*/
  // v162: רחוב השרון: the sidewalk runs on in front of the two carports that were moved back
  SWp.push([[[2586.6,-5458.7],[2593,-5458.3],[2593,-5454.2],[2586.6,-5454.6]]],[[[2616.9,-5457.3],[2625,-5457.1],[2625,-5453],[2616.9,-5453]]]);
  const JUN=D.J.map(j=>[B[0]+j[0]/10,B[2]+j[1]/10]);
  const INF=D.I.map(i=>({c:i[0],n:i[1]>=0?NM[i[1]]:null,x:B[0]+i[2]/10,z:B[2]+i[3]/10}));
  // ---------------------------------------------------------------- terrain surface (the rendered grid; meshY is exact on it)
  const ST=LITE?20:10,TX0=B[0]+10,TZ0=B[2]-70,TNX=Math.ceil((B[1]+80-TX0)/ST)+1,TNZ=Math.ceil((B[3]+70-TZ0)/ST)+1;
  const TH=new Float32Array(TNX*TNZ);for(let j=0;j<TNZ;j++)for(let i=0;i<TNX;i++){const v=EYG.y(TX0+i*ST,TZ0+j*ST);TH[j*TNX+i]=v===null?-4:v}
  // v108: meshY = the terrain mesh, raised to the terraced garden round each building (__EYAP) off the roads and sidewalks; meshY0 = the bare terrain
  function meshY(x,z){const h=meshY0(x,z),a=window.__EYAP?window.__EYAP(x,z):-1e9;return a>h?a:h}
  function meshY0(x,z){let fi=(x-TX0)/ST,fj=(z-TZ0)/ST;let i=Math.floor(fi),j=Math.floor(fj);if(i<0||j<0||i>=TNX-1||j>=TNZ-1)return GY(x,z);const u=fi-i,v=fj-j;
    const a=TH[j*TNX+i],b=TH[j*TNX+i+1],c=TH[(j+1)*TNX+i],d=TH[(j+1)*TNX+i+1];return u+v<1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v)}
  // ---------------------------------------------------------------- raster masks (2 m): 1 road, 2 sidewalk/path, 4 building, 8 water
  const MR=LITE?3:2,MW=Math.ceil((B[1]-B[0])/MR),MH=Math.ceil((B[3]-B[2])/MR);
  const MASK=new Uint8Array(MW*MH);
  {const c=cvs(MW,MH),g=c.getContext('2d');g.imageSmoothingEnabled=false;
    const fillP=(polys,col)=>{g.fillStyle=col;for(const p of polys){g.beginPath();for(const r of p){r.forEach((q,i)=>{const x=(q[0]-B[0])/MR,y=(q[1]-B[2])/MR;i?g.lineTo(x,y):g.moveTo(x,y)});g.closePath()}g.fill('evenodd')}};
    const layer=(draw,bit)=>{g.fillStyle='#000';g.fillRect(0,0,MW,MH);draw();const d=g.getImageData(0,0,MW,MH).data;for(let i=0;i<MW*MH;i++)if(d[i*4]>100)MASK[i]|=bit};
    layer(()=>fillP(RA,'#fff'),1);layer(()=>{fillP(SWp,'#fff');fillP(RPp,'#fff');fillP(RDp,'#fff')},2);
    layer(()=>{g.fillStyle='#fff';for(const b of BL){g.beginPath();b.P.forEach((q,i)=>{const x=(q[0]-B[0])/MR,y=(q[1]-B[2])/MR;i?g.lineTo(x,y):g.moveTo(x,y)});g.closePath();g.fill()}},4);
    layer(()=>{for(const w of WAT)fillP(w.polys,'#fff')},8)}
  const mask=(x,z)=>{const i=Math.floor((x-B[0])/MR),j=Math.floor((z-B[2])/MR);return i<0||j<0||i>=MW||j>=MH?0:MASK[j*MW+i]};
  window.__EYMY0=(x,z)=>meshY0(x,z);window.__EYMY=(x,z)=>meshY(x,z);window.__EYMASK=(x,z)=>mask(x,z);window.__PAVE=(x,z)=>paveAt(x,z);// debug probes
  // v112: island grounds (roundabouts) for the groundY hook: rbAdd(cx,cz,R,f) with f(x,z,d) -> height or null; 32 m cells
  const RBGY=new Map(),rbAdd=(cx,cz,R,f)=>{const o={cx,cz,R,f};for(let i=Math.floor((cx-R)/32);i<=Math.floor((cx+R)/32);i++)for(let j=Math.floor((cz-R)/32);j<=Math.floor((cz+R)/32);j++){const k=i*100003+j;let L=RBGY.get(k);if(!L)RBGY.set(k,L=[]);L.push(o)}};
  const free=(x,z,r)=>{for(const[a,b]of[[0,0],[r,0],[-r,0],[0,r],[0,-r]])if(mask(x+a,z+b)&15)return false;return true};
  // spatial hash for buildings (placement) and named roads (zone names)
  const BG=new Map(),bk=(x,z)=>Math.floor(x/40)*100000+Math.floor(z/40);
  for(const b of BL){const k=bk(b.cx,b.cz);if(!BG.has(k))BG.set(k,[]);BG.get(k).push(b)}
  const nearB=(x,z,r)=>{let best=null,bd=r;for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){const L=BG.get(bk(x+a*40,z+c*40));if(L)for(const b of L){const d=Math.hypot(b.cx-x,b.cz-z);if(d<bd){bd=d;best=b}}}return best};
  const RG=new Map(),rk=(x,z)=>Math.floor(x/30)*100000+Math.floor(z/30);
  ROADS.forEach((R,ri)=>{for(let i=0;i<R.P.length-1;i++){const a=R.P[i],b=R.P[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let s=0;s<=L;s+=15){const x=a[0]+(b[0]-a[0])*s/L,z=a[1]+(b[1]-a[1])*s/L,k=rk(x,z);if(!RG.has(k))RG.set(k,new Set());RG.get(k).add(ri)}}});
  function segD(px,pz,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz||1;let t=((px-a[0])*dx+(pz-a[1])*dz)/l2;t=t<0?0:t>1?1:t;const x=a[0]+dx*t,z=a[1]+dz*t;return[Math.hypot(px-x,pz-z),x,z,dx,dz]}
  // v128: exact paving test on the real polygons (the 2 m mask is too coarse for kerb-to-kerb work): bit 1 asphalt (RA), bit 2 sidewalk (SWp);
  //  even-odd per polygon over the rings whose bbox holds the point (32 m grid, built on first use)
  // v152: exact pavement test (bit 1 asphalt, 2 sidewalk). Every 8 m cell keeps the edges that touch it and whether its corner is inside; a question counts
  // the few edges between that corner and the point (it walked rings of 10,000 points before: most of the loading time once the streets were rounded)
  let PVG=null,PVB=null,PVE=null;const paveAt=(x,z)=>{const S=8,OF=.03719;/* no corner of the data lies on a cell corner */if(!PVG){PVG=new Map();PVB=[1e9,-1e9,1e9,-1e9];const key=(i,j)=>i*100003+j;
      const addP=(polys,bit)=>{for(const P of polys){const loc=new Map(),get=(i,j)=>{const k=key(i,j);let o=loc.get(k);if(!o)loc.set(k,o={bit,p:0,e:[]});return o},rows=new Map();
        for(const r of P)for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[j],b=r[i],x0=Math.min(a[0],b[0]),x1=Math.max(a[0],b[0]),z0=Math.min(a[1],b[1]),z1=Math.max(a[1],b[1]);if(x0<PVB[0])PVB[0]=x0;if(x1>PVB[1])PVB[1]=x1;if(z0<PVB[2])PVB[2]=z0;if(z1>PVB[3])PVB[3]=z1;
          for(let q=Math.floor((z0-OF)/S);q<=Math.floor((z1-OF)/S);q++){const zr=q*S+OF;if((a[1]>zr)!==(b[1]>zr)){let R=rows.get(q);if(!R)rows.set(q,R=[]);R.push((b[0]-a[0])*(zr-a[1])/(b[1]-a[1])+a[0])}
            let u0=x0,u1=x1;if(z1-z0>S){const f=v=>a[0]+(b[0]-a[0])*Math.max(0,Math.min(1,(v-a[1])/(b[1]-a[1]))),c=f(zr),d=f(zr+S);u0=Math.min(c,d)-.01;u1=Math.max(c,d)+.01}
            for(let i2=Math.floor((u0-OF)/S);i2<=Math.floor((u1-OF)/S);i2++)get(i2,q).e.push(a[0],a[1],b[0],b[1])}}
        for(const[q,R]of rows){R.sort((m,n)=>m-n);for(let k=0;k+1<R.length;k+=2)for(let i=Math.ceil((R[k]-OF)/S);i*S+OF<R[k+1];i++)get(i,q).p=1}
        for(const[k,o]of loc){let L=PVG.get(k);if(!L)PVG.set(k,L=[]);L.push(o)}}};addP(RA,1);addP(SWp,2);
      // packed: all edges in one typed array, cells that lie wholly inside share one entry
      let n=0;for(const L of PVG.values())for(const o of L)n+=o.e.length;PVE=new Float64Array(n);n=0;const IN=[0,1,2].map(bit=>[{bit,p:1,s:0,n:0}]);for(const[k,L]of PVG){if(L.length===1&&!L[0].e.length){PVG.set(k,IN[L[0].bit]);continue}PVG.set(k,L.map(o=>{const s=n;PVE.set(o.e,n);n+=o.e.length;return{bit:o.bit,p:o.p,s,n}}))}}
    const i=Math.floor((x-OF)/S),j=Math.floor((z-OF)/S),L=PVG.get(i*100003+j);if(!L)return x<PVB[0]||x>PVB[1]||z<PVB[2]||z>PVB[3]?mask(x,z)&3:0;const rx=i*S+OF,rz=j*S+OF;let m=0;
    for(const o of L){if(m&o.bit)continue;let c=o.p;const e=PVE;for(let k=o.s;k<o.n;k+=4){const ax=e[k],az=e[k+1],bx=e[k+2],bz=e[k+3];if((ax>=rx)!==(bx>=rx)){const v=az+(bz-az)*(rx-ax)/(bx-ax);if(v>rz&&v<=z)c^=1}if((az>z)!==(bz>z)){const v=ax+(bx-ax)*(z-az)/(bz-az);if(v>rx&&v<=x)c^=1}}if(c)m|=o.bit}return m};
  // v135: a wall/fence/pillar whose middle stands on asphalt or sidewalk (both sides of its line too) is not built: it blocked roads and sidewalks
  // inPv: the point lies at least 0.3 m inside asphalt/sidewalk (so a thin wall there really stands in the way)
  // onAs: some point of the segment (0.25 m margin) lies on asphalt: a wall there would stop a car in its lane (v142)
  const onAs=(ax,az,bx,bz)=>{const n=Math.max(1,Math.ceil(Math.hypot(bx-ax,bz-az)/1.2));for(let k=0;k<=n;k++){const x=ax+(bx-ax)*k/n,z=az+(bz-az)*k/n;if(!((mask(x,z)|mask(x+1.6,z)|mask(x-1.6,z)|mask(x,z+1.6)|mask(x,z-1.6))&1))continue;/* raster first: the exact test is slow (45 s of the build without this) */if((paveAt(x,z)&1)||(paveAt(x+.25,z)&1)||(paveAt(x-.25,z)&1)||(paveAt(x,z+.25)&1)||(paveAt(x,z-.25)&1))return true}return false};
  const inPv=(x,z)=>x>2195&&x<2472&&z>-7748&&z<-7528/* the Hadassim campus is open: no plot walls */||!!((paveAt(x,z)&3)&&(paveAt(x+.3,z)&3)&&(paveAt(x-.3,z)&3)&&(paveAt(x,z+.3)&3)&&(paveAt(x,z-.3)&3));
  function nearRoad(x,z,maxd,filt){let best=null,bd=maxd;for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){const S=RG.get(rk(x+a*30,z+c*30));if(!S)continue;for(const ri of S){const R=ROADS[ri];if(filt&&!filt(R))continue;for(let i=0;i<R.P.length-1;i++){const q=segD(x,z,R.P[i],R.P[i+1]);if(q[0]<bd){bd=q[0];best={R,d:q[0],x:q[1],z:q[2],dx:q[3],dz:q[4]}}}}}if(best){const l=Math.hypot(best.dx,best.dz)||1;best.dx/=l;best.dz/=l}return best}
  // ---------------------------------------------------------------- textures
  const noiseC=(N,cols,freq,oct,dots)=>{const n=WILD.fbmT(N,oct||5,freq||6),c=cvs(N),g=c.getContext('2d'),im=g.createImageData(N,N),d=im.data,cs=cols.map(h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]);
    for(let i=0;i<N*N;i++){let v=(n[i]-.2)/.6;v=v<0?0:v>.999?.999:v;const f=v*(cs.length-1),k=Math.floor(f),t=f-k,a=cs[k],b=cs[k+1]||a;for(let q=0;q<3;q++)d[i*4+q]=a[q]+(b[q]-a[q])*t+(Math.random()-.5)*(dots||10);d[i*4+3]=255}
    g.putImageData(im,0,0);return c};
  // v73: worn Israeli asphalt: grey binder with visible gravel, sealed crack lines, darker repair patches, oil drops and sun-bleached spots
  const asphC=(()=>{const N=LITE?256:512,c=noiseC(N,['#393b3e','#3f4144','#46484b','#4d4f51','#555759'],7,6,16),g=c.getContext('2d'),K=N/256;
    for(let i=0;i<N*N/28;i++){const v=Math.random();g.fillStyle=v<.5?`rgba(${150+Math.random()*60|0},${145+Math.random()*55|0},${135+Math.random()*50|0},${.04+Math.random()*.08})`:`rgba(18,18,20,${.06+Math.random()*.11})`;const r=(.4+Math.random()*.7)*K;g.fillRect(Math.random()*N,Math.random()*N,r,r)}
    for(let i=0;i<3;i++){g.fillStyle=`rgba(${Math.random()<.5?34:52},${Math.random()<.5?35:52},36,.18)`;const w=(20+Math.random()*60)*K,h=(14+Math.random()*40)*K;g.fillRect(Math.random()*(N-w),Math.random()*(N-h),w,h)}
    for(let i=0;i<7;i++){g.strokeStyle='rgba(16,16,17,.22)';g.lineWidth=(.5+Math.random()*.6)*K;g.beginPath();let x=Math.random()*N,y=Math.random()*N,a=Math.random()*6.28;g.moveTo(x,y);for(let k=0;k<14;k++){a+=(Math.random()-.5)*1.1;x+=Math.cos(a)*5*K;y+=Math.sin(a)*5*K;g.lineTo(x,y)}g.stroke()}
    for(let i=0;i<10;i++){const x=Math.random()*N,y=Math.random()*N,r=(3+Math.random()*9)*K,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(10,10,12,.4)');gr.addColorStop(1,'rgba(10,10,12,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r)}
    for(let i=0;i<4;i++){const x=Math.random()*N,y=Math.random()*N,r=(20+Math.random()*40)*K,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(200,198,190,.10)');gr.addColorStop(1,'rgba(200,198,190,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r)}
    return c})();
  const asphT=ctex(asphC,true);
  const paverC=(()=>{const c=noiseC(256,['#b9b4aa','#c6c1b6','#cfcabe','#bdb7ab'],10,4,18),g=c.getContext('2d');g.strokeStyle='rgba(90,86,78,.55)';g.lineWidth=2;for(let k=0;k<=256;k+=51.2){g.beginPath();g.moveTo(k,0);g.lineTo(k,256);g.stroke();g.beginPath();g.moveTo(0,k);g.lineTo(256,k);g.stroke()}
    for(let a=0;a<5;a++)for(let b=0;b<5;b++){g.fillStyle=`rgba(${Math.random()<.5?255:60},${Math.random()<.5?250:60},240,${Math.random()*.08})`;g.fillRect(a*51.2+1,b*51.2+1,49,49)}return c})();
  const paverT=ctex(paverC,true);
  // v73: sidewalks are red-brown interlocking pavers (אבן משתלבת) like in the street photos, a few grey stones mixed in
  // v94 (Amit's walk on העצמאות): red concrete pavers laid in 90° herringbone (2:1 bricks), a few darker bricks, pale sandy joints
  const walkC=(()=>{const c=cvs(256),g=c.getContext('2d');g.fillStyle='#8a6a5e';g.fillRect(0,0,256,256);const R=['#927267','#8a6a61','#977a6e','#866a62','#9c7e72','#83685f','#917469','#8f8a82','#9a948b','#85807a','#948e86'],DK=['#6a463d','#5f4038','#71493f'];
    const u=16,N=16,seen=new Set(),br=(ca,cb,w,h)=>{const dk=Math.random()<.16;g.fillStyle=dk?DK[Math.random()*DK.length|0]:R[Math.random()<.78?Math.random()*7|0:7+(Math.random()*3|0)];for(const ox of[0,-256])for(const oy of[0,-256])g.fillRect(ca*u+ox+1,cb*u+oy+1,w*u-2,h*u-2)};
    // 90° herringbone: lattice (1,1),(4,0), horizontal brick at (0,0), vertical at (2,-1); the 16-cell tile wraps
    for(let i=0;i<N;i++)for(let j=-4;j<8;j++)for(const[a,b,w,h]of[[i+4*j,i,2,1],[i+4*j+2,i-1,1,2]]){const ca=((a%N)+N)%N,cb=((b%N)+N)%N,k=ca+'_'+cb+'_'+w;if(seen.has(k))continue;seen.add(k);br(ca,cb,w,h)}
    for(let k=0;k<420;k++){g.fillStyle=`rgba(${Math.random()<.5?0:255},${Math.random()<.5?0:240},${Math.random()<.5?0:220},${Math.random()*.08})`;g.fillRect(Math.random()*256,Math.random()*256,1+Math.random()*4,1+Math.random()*3)}
    const n=noiseC(256,['#000000','#202020','#404040'],6,4,10);g.globalAlpha=.12;g.globalCompositeOperation='multiply';g.drawImage(n,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';return c})();
  const walkT=ctex(walkC,true);
  const brickC=(()=>{const c=noiseC(256,['#8e5a45','#a06a52','#b07a60','#946450'],12,4,20),g=c.getContext('2d');g.strokeStyle='rgba(70,50,40,.6)';g.lineWidth=2;for(let r=0;r<8;r++){g.beginPath();g.moveTo(0,r*32);g.lineTo(256,r*32);g.stroke();for(let k=0;k<5;k++){const x=k*64+(r%2)*32;g.beginPath();g.moveTo(x,r*32);g.lineTo(x,r*32+32);g.stroke()}}return c})();
  const brickT=ctex(brickC,true);
  const dirtT=ctex(noiseC(256,['#8a7152','#9b805e','#a88d68','#b39a74'],7,5,22),true);
  const detC=noiseC(256,['#6e6e6e','#7f7f7f','#8f8f8f','#9b9b9b','#8a8a8a'],9,6,30),detT=ctex(detC,true);detT.encoding=THREE.LinearEncoding;
  // v81: textured garden walls (world-space triplanar plaster / Jerusalem stone / leaves), real railings and slat fences (alpha-cut), soft soil fringes where paving meets grass
  const triMat=(map,key,sc,o)=>{const m=new THREE.MeshStandardMaterial(Object.assign({map,vertexColors:true,roughness:.9,envMapIntensity:.35},o||{}));
    m.onBeforeCompile=s=>{s.vertexShader='varying vec3 vTW;varying vec3 vTN;\n'+s.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvTW=(modelMatrix*vec4(transformed,1.0)).xyz;vTN=normalize(mat3(modelMatrix)*objectNormal);');
      s.fragmentShader='varying vec3 vTW;varying vec3 vTN;\n'+s.fragmentShader.replace('#include <map_fragment>',`{vec3 tan_=abs(vTN);vec2 tuv=tan_.y>.6?vTW.xz:(tan_.x>tan_.z?vTW.zy:vTW.xy);diffuseColor*=mapTexelToLinear(texture2D(map,tuv*${sc.toFixed(3)}));}`)};
    m.customProgramCacheKey=()=>'eytri'+key;return m};
  const gwPlC=(()=>{const c=noiseC(256,['#e2dfd8','#f1efea','#d8d4cb','#ebe8e1'],16,5,40),g=c.getContext('2d');
    for(let i=0;i<1600;i++){g.fillStyle=Math.random()<.5?'rgba(0,0,0,.08)':'rgba(255,255,255,.12)';g.fillRect(Math.random()*256,Math.random()*256,1.4,1.4)}
    for(let i=0;i<26;i++){g.fillStyle='rgba(70,60,50,.07)';g.fillRect(Math.random()*256,Math.random()*256,2+Math.random()*4,30+Math.random()*110)}
    g.strokeStyle='rgba(60,55,50,.4)';g.lineWidth=.8;for(let i=0;i<6;i++){let x=Math.random()*256,y=Math.random()*256;g.beginPath();g.moveTo(x,y);for(let k=0;k<9;k++){x+=(Math.random()-.5)*16;y+=Math.random()*11;g.lineTo(x,y)}g.stroke()}
    for(let i=0;i<10;i++){const x=Math.random()*256,y=Math.random()*256,r=6+Math.random()*16,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(120,110,90,.16)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r)}return c})();
  const gwStC=(()=>{const c=cvs(256),g=c.getContext('2d');g.fillStyle='#9d927e';g.fillRect(0,0,256,256);
    for(let r=0;r<8;r++){const y=r*32;let x=-Math.random()*70;while(x<256){const w=52+Math.random()*46,t=.86+Math.random()*.2,col=`rgb(${236*t|0},${222*t|0},${190*t|0})`;g.fillStyle=col;for(const o of[0,256,-256])g.fillRect(x+o+1.6,y+1.6,w-3.2,28.8);x+=w}}
    const n=noiseC(256,['#ffffff','#e9e4da','#d4cdbf','#f7f3ec'],22,5,26);g.globalCompositeOperation='multiply';g.globalAlpha=.6;g.drawImage(n,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';
    for(let i=0;i<2600;i++){g.fillStyle=Math.random()<.5?'rgba(90,80,60,.16)':'rgba(255,250,240,.16)';g.fillRect(Math.random()*256,Math.random()*256,1.2,1.2)}return c})();
  const gwLfC=noiseC(256,['#2e4a20','#3f5f2a','#557636','#6c8a44','#3a5526'],24,5,40);
  const railC=(()=>{const c=cvs(128),g=c.getContext('2d');g.clearRect(0,0,128,128);for(let k=0;k<10;k++){const x=k*12.8+4;g.fillStyle='#f4f4f4';g.fillRect(x,0,3.4,128);g.fillStyle='#b9b9b9';g.fillRect(x+2.4,0,1,128)}
    g.fillStyle='#f4f4f4';g.fillRect(0,3,128,7);g.fillRect(0,116,128,7);g.fillStyle='#c2c2c2';g.fillRect(0,9,128,1.2);g.fillRect(0,122,128,1.2);return c})();
  const slatC=(()=>{const c=cvs(128),g=c.getContext('2d');g.clearRect(0,0,128,128);const n=9,ph=128/n;for(let k=0;k<n;k++){const y=k*ph+1.3,h=ph-2.8;g.fillStyle='#ececec';g.fillRect(0,y,128,h);
      for(let i=0;i<6;i++){g.fillStyle=`rgba(0,0,0,${.05+Math.random()*.08})`;g.fillRect(0,y+Math.random()*h,128,.8)}g.fillStyle='rgba(255,255,255,.35)';g.fillRect(0,y,128,1);g.fillStyle='rgba(0,0,0,.22)';g.fillRect(0,y+h-1,128,1)}return c})();
  const cutMat=(c,o)=>{const t=ctex(c,true),m=new THREE.MeshStandardMaterial(Object.assign({map:t,alphaTest:.45,side:THREE.DoubleSide,vertexColors:true,roughness:.5,metalness:.35,envMapIntensity:.5},o||{}));
    m.userData.depth=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:t,alphaTest:.45});return m};
  const gwPMat=triMat(ctex(gwPlC,true),'p',.5),gwSMat=triMat(ctex(gwStC,true),'s',.5,{roughness:.85}),gwHMat=triMat(ctex(gwLfC,true),'h',1.1,{roughness:1});
  const railMat=cutMat(railC),slatMat=cutMat(slatC,{metalness:.1,roughness:.7});
  // v124: real wood grain on the slat fences (the composite-wood scan, turned so the grain runs along each slat, grey so the vertex colour tints it)
  if(!window.__ULTRA){const im=new Image();im.onload=()=>{try{const W=512,n=9,ph=W/n,o=document.createElement('canvas');o.width=o.height=W;const q=o.getContext('2d');
    q.translate(W/2,W/2);q.rotate(Math.PI/2);q.drawImage(im,-W/2,-W/2,W,W);const D=q.getImageData(0,0,W,W).data;let mL=0;for(let i=0;i<D.length;i+=4)mL+=D[i]*.3+D[i+1]*.59+D[i+2]*.11;mL/=D.length/4;
    slatC.width=slatC.height=W;const g=slatC.getContext('2d');g.clearRect(0,0,W,W);const O=g.createImageData(W,W),P=O.data;
    for(let k=0;k<n;k++){const y0=Math.round(k*ph+5),y1=Math.round(k*ph+ph-6);for(let y=y0;y<y1;y++){const e=y===y0?1.12:y>=y1-3?.72:1;for(let x=0;x<W;x++){const i=(y*W+x)*4,l=(D[i]*.3+D[i+1]*.59+D[i+2]*.11)/mL,v=Math.min(255,236*Math.pow(l,1.15)*e);P[i]=P[i+1]=P[i+2]=v;P[i+3]=255}}}
    g.putImageData(O,0,0);slatMat.map.needsUpdate=true;slatMat.userData.depth.map.needsUpdate=true}catch(e){}};im.src=(window.__MODEL_BASE||'')+'tex/ey/slat3_diff.jpg'}
  // fake round 'panel' for railings and slats: a double-sided quad along a line, texture height = panel height, uw = metres per texture tile
/*@include src/eyfence3d.js*/
  // v126: railings and slat fences are real 3D modules now (FEN3); the old alpha quad stays only as the fallback when FEN3 is off
  function panel(L,x0,z0,x1,z1,y0,h,col,uw){if(FEN3){FEN3.add(L,x0,z0,x1,z1,y0,h,col);return}const l=Math.hypot(x1-x0,z1-z0);if(l<.05)return;const nx=(z1-z0)/l,nz=-(x1-x0)/l,G=tb((x0+x1)/2,(z0+z1)/2,L),u=l/uw;G.quad([x0,y0,z0],[x1,y0,z1],[x1,y0+h,z1],[x0,y0+h,z0],nx,0,nz,col,[0,0,u,0,u,1,0,1])}
  // facade tiles: one bay (3.4 m) x one floor (3.05 m); vertex colours tint the plaster
  function facade(kind){const W=256,H=256,c=cvs(W,H),g=c.getContext('2d');
    const base=kind==='stone'?['#d9cdb3','#e3d8c0','#cfc2a6']:kind==='ind'?['#c9ccce','#d6d8d9','#bfc3c6']:['#f4f2ee','#fbfaf7','#ecebe6'];
    g.drawImage(noiseC(128,base,14,4,14),0,0,W,H);
    if(kind==='stone'){g.strokeStyle='rgba(120,105,80,.55)';g.lineWidth=2;for(let r=0;r<7;r++){const y=r*37;g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke();for(let k=0;k<4;k++){const x=k*70+(r%2)*35+Math.random()*10;g.beginPath();g.moveTo(x,y);g.lineTo(x,y+37);g.stroke()}}
      for(let i=0;i<40;i++){g.fillStyle=`rgba(${Math.random()<.5?160:250},${Math.random()<.5?140:240},110,.12)`;g.fillRect(Math.random()*W,Math.random()*H,30,20)}}
    if(kind==='ind'){for(let x=0;x<W;x+=10){g.fillStyle='rgba(90,95,100,.22)';g.fillRect(x,0,3,H);g.fillStyle='rgba(255,255,255,.2)';g.fillRect(x+4,0,2,H)}g.fillStyle='rgba(80,80,80,.25)';g.fillRect(0,H-8,W,8);return c}
    if(kind==='gh'){g.fillStyle='rgba(255,255,255,.6)';g.fillRect(0,0,W,H);for(let x=0;x<W;x+=32){g.fillStyle='rgba(120,130,130,.5)';g.fillRect(x,0,3,H)}return c}
    // slab line / top band
    g.fillStyle='rgba(0,0,0,.07)';g.fillRect(0,0,W,6);g.fillStyle='rgba(0,0,0,.05)';g.fillRect(0,H-4,W,4);
    if(kind==='plain')return c;
    // v63 styles seen in Even Yehuda: modern white villas with big glass + wood slats, Tuscan villas with arched shuttered windows,
    //  old moshava houses with small blue shutters, stone-clad Israeli schools with blue frames and sunshades, the American school's wood + glass
    const glass=(x0,y0,x1,y1,fr,fw)=>{g.fillStyle=fr;g.fillRect(x0-fw,y0-fw,x1-x0+2*fw,y1-y0+2*fw);const gr=g.createLinearGradient(0,y0,0,y1);gr.addColorStop(0,'#8fa6b4');gr.addColorStop(.4,'#41525e');gr.addColorStop(1,'#1d262d');g.fillStyle=gr;g.fillRect(x0,y0,x1-x0,y1-y0);
      g.fillStyle='rgba(255,255,255,.16)';g.beginPath();g.moveTo(x0,y0+(y1-y0)*.55);g.lineTo(x0+(x1-x0)*.45,y0);g.lineTo(x0+(x1-x0)*.7,y0);g.lineTo(x0,y1);g.fill()};
    if(kind==='mod'){glass(34,26,222,244,'#3a3d40',6);g.fillStyle='#3a3d40';g.fillRect(126,26,5,218);g.fillStyle='rgba(0,0,0,.12)';g.fillRect(28,14,200,8);
      g.fillStyle='#e9e8e4';g.fillRect(20,6,216,10);return c}
    if(kind==='modp'){glass(60,96,196,150,'#3a3d40',4);g.fillStyle='rgba(0,0,0,.1)';g.fillRect(52,88,152,5);return c}
    if(kind==='modw'){for(let x=0;x<W;x+=9){const v=150+Math.random()*30|0;g.fillStyle=`rgb(${v},${v*.68|0},${v*.42|0})`;g.fillRect(x,0,7,H);g.fillStyle='rgba(40,25,10,.5)';g.fillRect(x+7,0,2,H)}
      glass(70,60,186,214,'#2f3133',5);return c}
    if(kind==='tus'){g.fillStyle='rgba(120,90,50,.18)';g.fillRect(0,H-26,W,26);
      const x0=92,x1=164,y0=70,y1=196;g.fillStyle='#efe6d2';g.beginPath();g.moveTo(x0-10,y1+8);g.lineTo(x0-10,y0+26);g.arc(128,y0+26,46,PI,0);g.lineTo(x1+10,y1+8);g.fill();
      const gr=g.createLinearGradient(0,y0,0,y1);gr.addColorStop(0,'#6d8797');gr.addColorStop(1,'#222c33');g.fillStyle=gr;g.beginPath();g.moveTo(x0,y1);g.lineTo(x0,y0+26);g.arc(128,y0+26,36,PI,0);g.lineTo(x1,y1);g.fill();
      g.fillStyle='#d9cfbb';g.fillRect(126,y0-10,4,y1-y0+10);
      const sc=['#5b6e3a','#6e4b2a','#4f6a5e'][Math.random()*3|0];for(const sx of[x0-44,x1+8]){g.fillStyle=sc;g.fillRect(sx,y0+18,36,y1-y0-18);g.fillStyle='rgba(0,0,0,.28)';for(let y=y0+24;y<y1;y+=7)g.fillRect(sx+3,y,30,2)}
      g.fillStyle='#e9dfc8';g.fillRect(x0-14,y1,x1-x0+28,9);return c}
    if(kind==='old'){g.fillStyle='rgba(150,130,100,.16)';g.fillRect(0,H-34,W,34);
      const x0=100,x1=156,y0=86,y1=178;g.fillStyle='#ebe6da';g.fillRect(x0-8,y0-8,x1-x0+16,y1-y0+16);g.fillStyle='#2b3338';g.fillRect(x0,y0,x1-x0,y1-y0);
      g.fillStyle='rgba(255,255,255,.75)';g.fillRect(x0,(y0+y1)/2-1,x1-x0,3);g.fillRect(126,y0,3,y1-y0);
      const sc=['#5f8fb0','#4f86a6','#6c9a7c','#8aa8b8'][Math.random()*4|0];for(const sx of[x0-30,x1+2]){g.fillStyle=sc;g.fillRect(sx,y0,28,y1-y0);g.fillStyle='rgba(0,0,0,.25)';for(let y=y0+5;y<y1;y+=6)g.fillRect(sx+3,y,22,2)}
      g.fillStyle='#dcd5c4';g.fillRect(x0-12,y1+6,x1-x0+24,8);return c}
    if(kind==='sch2'){// Jerusalem-stone lower band, white plaster, wide blue-framed windows, horizontal sunshade louvres
      for(let r=0;r<3;r++){const y=H-r*30-30;for(let k=-1;k<5;k++){const x=k*64+(r%2)*32;g.fillStyle=['#d8c9a6','#e1d3b2','#cdbd98','#d4c39c'][Math.random()*4|0];g.fillRect(x+1,y+1,62,28)}}
      glass(18,46,238,150,'#2f6e9e',5);g.fillStyle='#2f6e9e';for(let x=18;x<240;x+=55)g.fillRect(x,46,4,104);g.fillRect(18,96,220,4);
      g.fillStyle='rgba(235,235,230,.96)';for(let k=0;k<3;k++){g.fillRect(8,24+k*7,240,4)}g.fillStyle='rgba(0,0,0,.18)';g.fillRect(8,44,240,3);return c}
    if(kind==='ais'){// warm timber cladding between tall glass panels (Plesner + Haim Dotan design: wood structure, low skyline)
      for(let x=0;x<W;x+=8){const v=170+Math.random()*28|0;g.fillStyle=`rgb(${v},${v*.66|0},${v*.4|0})`;g.fillRect(x,0,6,H);g.fillStyle='rgba(50,30,12,.45)';g.fillRect(x+6,0,2,H)}
      g.fillStyle='#f1eee7';g.fillRect(0,0,W,22);glass(40,44,216,236,'#5a3c22',7);g.fillStyle='#5a3c22';g.fillRect(126,44,5,192);return c}
    const win=(x0,x1,y0,y1,shut,bars)=>{// y measured from the top of the tile
      g.fillStyle='rgba(60,55,50,.25)';g.fillRect(x0-6,y1+2,x1-x0+12,8);            // sill shadow
      g.fillStyle='#f2f0ea';g.fillRect(x0-7,y1,x1-x0+14,7);                         // sill
      g.fillStyle='#e9e7e1';g.fillRect(x0-5,y0-5,x1-x0+10,y1-y0+10);                // frame
      const gr=g.createLinearGradient(0,y0,0,y1);gr.addColorStop(0,'#7f97a8');gr.addColorStop(.45,'#3c4c58');gr.addColorStop(1,'#26313a');g.fillStyle=gr;g.fillRect(x0,y0,x1-x0,y1-y0);
      g.fillStyle='rgba(255,255,255,.18)';g.beginPath();g.moveTo(x0,y0+(y1-y0)*.6);g.lineTo(x0+(x1-x0)*.5,y0);g.lineTo(x0+(x1-x0)*.75,y0);g.lineTo(x0,y1);g.fill();
      g.fillStyle='#d8d6cf';g.fillRect((x0+x1)/2-2,y0,4,y1-y0);                      // mullion
      if(shut){const sh=(y1-y0)*shut;g.fillStyle='#cfc9bb';g.fillRect(x0,y0,x1-x0,sh);g.fillStyle='rgba(70,65,55,.35)';for(let y=y0+4;y<y0+sh;y+=5)g.fillRect(x0,y,x1-x0,1.4);
        g.fillStyle='#d9d4c8';g.fillRect(x0-6,y0-18,x1-x0+12,13);g.fillStyle='rgba(0,0,0,.15)';g.fillRect(x0-6,y0-6,x1-x0+12,2)}
      if(bars){g.strokeStyle='#40413f';g.lineWidth=2.5;for(let x=x0+9;x<x1;x+=12){g.beginPath();g.moveTo(x,y0);g.lineTo(x,y1);g.stroke()}}};
    const glass2=(x0,y0,x1,y1,fr,fw)=>{g.fillStyle=fr;g.fillRect(x0-fw,y0-fw,x1-x0+2*fw,y1-y0+2*fw);const gr=g.createLinearGradient(0,y0,0,y1);gr.addColorStop(0,'#8fa6b4');gr.addColorStop(.4,'#41525e');gr.addColorStop(1,'#1d262d');g.fillStyle=gr;g.fillRect(x0,y0,x1-x0,y1-y0)};
    const stones=(y0,y1)=>{for(let y=y0,r=0;y<y1;y+=24,r++)for(let k=-1;k<6;k++){const x=k*52+(r%2)*26;g.fillStyle=['#e3d6b8','#dccdab','#e8dcc0','#d6c6a2','#e0d2b2'][Math.random()*5|0];g.fillRect(x+1,y+1,50,22)}};
    if(kind==='aptS'){stones(0,H);win(54,202,56,176,.34,false);g.fillStyle='rgba(200,215,220,.55)';g.fillRect(40,150,176,34);g.fillStyle='#9aa3a6';g.fillRect(40,148,176,4);for(const x of[40,212])g.fillRect(x,148,4,36);return c}
    if(kind==='com'){stones(0,H);glass2(20,40,236,200,'#7d8589',5);g.fillStyle='#7d8589';for(let x=20;x<240;x+=54)g.fillRect(x,40,4,160);return c}
    if(kind==='pub'){stones(0,H);for(const x0 of[34,140]){glass2(x0,30,x0+82,226,'#5d6467',5);g.fillStyle='#5d6467';g.fillRect(x0,126,82,4)}g.fillStyle='#efe9dc';g.fillRect(0,0,W,10);return c}
    if(kind==='res'||kind==='stone')win(76,180,70,178,.38,false);
    else if(kind==='res2')win(70,186,64,180,.75,false);
    else if(kind==='apt'){win(30,226,40,232,.3,false);g.fillStyle='rgba(235,233,228,.95)';g.fillRect(24,170,208,6);for(let x=28;x<230;x+=14)g.fillRect(x,176,3,56)}
    else if(kind==='sch'){win(22,234,56,196,0,false);g.fillStyle='rgba(190,120,60,.55)';g.fillRect(0,214,W,14)}
    else if(kind==='kg'){win(60,196,70,186,0,false);const cols=['#e94b3c','#f2c230','#3c8dde','#4cb050'];g.fillStyle=cols[Math.floor(Math.random()*4)];g.fillRect(0,214,W,18)}
    else if(kind==='off'){win(14,242,40,212,0,false);g.fillStyle='#bfc5c8';g.fillRect(0,212,W,8)}
    else if(kind==='shop'){const gr=g.createLinearGradient(0,40,0,250);gr.addColorStop(0,'#5d7383');gr.addColorStop(1,'#1f2930');g.fillStyle='#8d9499';g.fillRect(6,34,244,222);g.fillStyle=gr;g.fillRect(14,42,228,214);
      g.fillStyle='rgba(255,236,190,.18)';g.fillRect(14,140,228,116);g.fillStyle='#8d9499';g.fillRect(126,42,5,214);g.fillStyle='#2b2f33';g.fillRect(0,0,W,30)}
    return c}
  const FK=['res','res2','stone','apt','sch','kg','off','shop','ind','gh','plain','mod','modw','modp','tus','old','sch2','ais','aptS','com','pub'];
  const FT={};for(const k of FK){const t=ctex(facade(k),true);FT[k]=t}
  const wallMat={};for(const k of FK)wallMat[k]=new THREE.MeshStandardMaterial({map:FT[k],vertexColors:true,roughness:k==='ind'?.55:.88,metalness:k==='ind'?.25:0,envMapIntensity:.45,
    transparent:k==='gh',opacity:k==='gh'?.72:1,side:k==='gh'?THREE.DoubleSide:THREE.FrontSide,depthWrite:k!=='gh'});
  const roofTileC=(()=>{const c=cvs(256),g=c.getContext('2d');g.fillStyle='#a05a42';g.fillRect(0,0,256,256);
    for(let r=0;r<8;r++){const y=r*32;for(let k=-1;k<9;k++){const x=k*32+(r%2)*16,sh=.85+Math.random()*.3;const gr=g.createLinearGradient(0,y,0,y+32);gr.addColorStop(0,`rgb(${150*sh|0},${82*sh|0},${60*sh|0})`);gr.addColorStop(.75,`rgb(${192*sh|0},${116*sh|0},${88*sh|0})`);gr.addColorStop(1,`rgb(${110*sh|0},${58*sh|0},${42*sh|0})`);
      g.fillStyle=gr;g.beginPath();g.moveTo(x+1,y);g.lineTo(x+31,y);g.quadraticCurveTo(x+32,y+30,x+16,y+31);g.quadraticCurveTo(x,y+30,x+1,y);g.fill()}}
    for(let i=0;i<400;i++){g.fillStyle=Math.random()<.5?'rgba(60,60,40,.18)':'rgba(240,200,170,.12)';g.fillRect(Math.random()*256,Math.random()*256,3,2)}
    // v73 weathering: dust and lichen blotches, rain streaks running down the courses, a few replaced brighter tiles
    const n=noiseC(256,['#ffffff','#e8e2d8','#c9c3b5','#9a957f'],5,5,8);g.globalCompositeOperation='multiply';g.globalAlpha=.55;g.drawImage(n,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';
    for(let i=0;i<26;i++){const x=Math.random()*256,y=Math.random()*256,r=4+Math.random()*12,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,Math.random()<.6?'rgba(95,100,70,.28)':'rgba(205,195,175,.25)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r)}
    for(let i=0;i<30;i++){g.fillStyle='rgba(40,30,25,.10)';g.fillRect(Math.random()*256,Math.random()*256,1.5,20+Math.random()*50)}
    for(let i=0;i<5;i++){g.fillStyle='rgba(235,120,80,.22)';g.fillRect((Math.random()*8|0)*32+2,(Math.random()*8|0)*32+2,28,26)}return c})();
  const roofTileT=ctex(roofTileC,true);
  const roofFlatT=ctex(noiseC(256,['#b8b4ab','#c9c5bb','#d6d2c8','#c2bdb2'],10,5,26),true);
  const roofTileMat=new THREE.MeshStandardMaterial({map:roofTileT,bumpMap:window.__MT0==='1'?null:roofTileT,bumpScale:.035,color:new THREE.Color(.86,.8,.78),vertexColors:true,roughness:.75,envMapIntensity:.45});
  const roofFlatMat=new THREE.MeshStandardMaterial({map:roofFlatT,vertexColors:true,roughness:.92,envMapIntensity:.35});
  // v119: roofs carry the measured photo colour itself (EYRC, absolute sRGB); the roof materials are divided by their texture's own mean so the
  // average rendered roof colour is the photo's, whatever texture is loaded (pbrey calls __EYRCN again when the scanned/procedural set arrives).
  const RCG=.55;window.__EYRCN=(m,img,ck)=>{try{if(typeof EYRC==='undefined'||!m||!img)return;const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d');g.drawImage(img,0,0,32,32);
    const d=g.getImageData(0,0,32,32).data,lin=v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)},s=[0,0,0];for(let i=0;i<d.length;i+=4){s[0]+=lin(d[i]);s[1]+=lin(d[i+1]);s[2]+=lin(d[i+2])}
    const n=d.length/4;m.color.setRGB(RCG*n/Math.max(s[0],1e-3),RCG*n/Math.max(s[1],1e-3),RCG*n/Math.max(s[2],1e-3));if(ck)__EYCALREG(m,ck)}catch(e){}};
  window.__EYRCN(roofTileMat,roofTileT.image,'roofT');window.__EYRCN(roofFlatMat,roofFlatT.image,'roofF');
  const vcm=o=>new THREE.MeshStandardMaterial(Object.assign({vertexColors:true,roughness:.85,metalness:0,envMapIntensity:.4},o));
  const detMat=triMat(ctex(gwPlC,true),'d',.5,{roughness:.85,envMapIntensity:.4}),metMat=vcm({roughness:.45,metalness:.5});// v81: every detail box gets plaster grain
  const glassMat=new THREE.MeshStandardMaterial({color:C('#2c3a44'),roughness:.06,metalness:.5,envMapIntensity:1.3});GLASS.patch(glassMat,{solid:1});
  // ---------------------------------------------------------------- fast geometry batches (per 400 m tile)
  const TS=400,tileK=(x,z)=>Math.floor((x-B[0])/TS)*100+Math.floor((z-B[2])/TS);
  class GB{constructor(){this.p=[];this.n=[];this.c=[];this.u=[];this.i=[]}
    v(x,y,z,nx,ny,nz,c,u,w){this.p.push(x,y,z);this.n.push(nx,ny,nz);this.c.push(c.r,c.g,c.b);this.u.push(u||0,w||0);return this.p.length/3-1}
    quad(a,b,c_,d,nx,ny,nz,col,uv){const k=this.p.length/3;const U=uv||[0,0,1,0,1,1,0,1];this.v(a[0],a[1],a[2],nx,ny,nz,col,U[0],U[1]);this.v(b[0],b[1],b[2],nx,ny,nz,col,U[2],U[3]);this.v(c_[0],c_[1],c_[2],nx,ny,nz,col,U[4],U[5]);this.v(d[0],d[1],d[2],nx,ny,nz,col,U[6],U[7]);
      const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c_[0]-a[0],vy=c_[1]-a[1],vz=c_[2]-a[2];if((uy*vz-uz*vy)*nx+(uz*vx-ux*vz)*ny+(ux*vy-uy*vx)*nz>=0)this.i.push(k,k+1,k+2,k,k+2,k+3);else this.i.push(k,k+2,k+1,k,k+3,k+2)}
    tri(k0,k1,k2){const p=this.p,ax=p[k0*3],az=p[k0*3+2],cy=(p[k1*3+2]-az)*(p[k2*3]-ax)-(p[k1*3]-ax)*(p[k2*3+2]-az);if(cy>=0)this.i.push(k0,k1,k2);else this.i.push(k0,k2,k1)}
    // oriented box, no bottom face; ry = rotation around y; (x,y,z) = centre of the bottom
    box(x,y,z,w,h,d,ry,col,top){const ca=Math.cos(ry||0),sa=Math.sin(ry||0),hw=w/2,hd=d/2;const P=(a,b,yy)=>[x+a*ca+b*sa,yy,z-a*sa+b*ca];
      const y1=y+h,c1=top||col;
      const f=(a0,b0,a1,b1,nx,nz)=>{const wn=[nx*ca+nz*sa,-nx*sa+nz*ca];this.quad(P(a0,b0,y),P(a1,b1,y),P(a1,b1,y1),P(a0,b0,y1),wn[0],0,wn[1],col)};
      f(-hw,hd,hw,hd,0,1);f(hw,-hd,-hw,-hd,0,-1);f(hw,hd,hw,-hd,1,0);f(-hw,-hd,-hw,hd,-1,0);
      this.quad(P(-hw,hd,y1),P(hw,hd,y1),P(hw,-hd,y1),P(-hw,-hd,y1),0,1,0,c1)}
    // v131: move what is built so far into compact typed arrays (12+3+3+8 bytes a vertex instead of ~90 in plain JS arrays): the town build peaked
    //  at ~1 GB of batch arrays on phones. Indices stay relative to their segment; geo() joins the segments. Only called between build stages.
    pack(){const nv=this.p.length/3;if(!nv)return;const N=new Int8Array(nv*3),Cc=new Uint8Array(nv*3),n=this.n,c=this.c;for(let i=0;i<nv*3;i++){N[i]=Math.round(Math.max(-1,Math.min(1,n[i]))*127);Cc[i]=Math.round(Math.max(0,Math.min(1,c[i]))*255)}
      (this.S||(this.S=[])).push({p:new Float32Array(this.p),n:N,c:Cc,u:new Float32Array(this.u),i:new Uint32Array(this.i),nv});this.ni=(this.ni||0)+this.i.length;this.p=[];this.n=[];this.c=[];this.u=[];this.i=[]}
    has(){return !!(this.i.length||this.ni)}
    geo(){if(this.S){this.pack();const S=this.S;let nv=0;for(const q of S)nv+=q.nv;const P=new Float32Array(nv*3),N=new Int8Array(nv*3),Cc=new Uint8Array(nv*3),U=new Float32Array(nv*2),I=nv>65535?new Uint32Array(this.ni):new Uint16Array(this.ni);
        let o=0,oi=0;for(const q of S){P.set(q.p,o*3);N.set(q.n,o*3);Cc.set(q.c,o*3);U.set(q.u.subarray(0,q.nv*2),o*2);const qi=q.i;for(let k=0;k<qi.length;k++)I[oi+k]=qi[k]+o;oi+=qi.length;o+=q.nv}
        const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3,true));g.setAttribute('color',new THREE.BufferAttribute(Cc,3,true));g.setAttribute('uv',new THREE.BufferAttribute(U,2));
        g.setIndex(new THREE.BufferAttribute(I,1));this.S=null;this.vm=null;return g}
      const g=new THREE.BufferGeometry(),nv=this.p.length/3,N=new Int8Array(nv*3),Cc=new Uint8Array(nv*3);for(let i=0;i<nv*3;i++){N[i]=Math.round(Math.max(-1,Math.min(1,this.n[i]))*127);Cc[i]=Math.round(Math.max(0,Math.min(1,this.c[i]))*255)}
      g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3,true));g.setAttribute('color',new THREE.BufferAttribute(Cc,3,true));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));
      g.setIndex(new THREE.BufferAttribute(nv>65535?new Uint32Array(this.i):new Uint16Array(this.i),1));this.vm=null;return g}}
  const TILES=new Map();   // key -> {name: GB}
  const tb=(x,z,name)=>{const k=tileK(x,z);let T=TILES.get(k);if(!T)TILES.set(k,T={});return T[name]||(T[name]=new GB())};
  const PACK=()=>{for(const T of TILES.values())for(const n in T){const G=T[n];if(G&&G.p&&G.p.length>6000)G.pack()}};
  const DET=[];             // detail meshes (hidden when far)
/*@include src/solid3d.js*/
  const WHITE=C('#ffffff');
  // ---------------------------------------------------------------- terrain mesh + land-use ground texture
  const GR=LITE?6:3,GW=Math.ceil((B[1]-B[0])/GR),GH=Math.ceil((B[3]-B[2])/GR);
  const groundC=cvs(GW,GH);
  {const g=groundC.getContext('2d'),P=(q)=>[(q[0]-B[0])/GR,(q[1]-B[2])/GR];
    const path=(polys)=>{g.beginPath();for(const p of polys)for(const r of p){r.forEach((q,i)=>{const[x,y]=P(q);i?g.lineTo(x,y):g.moveTo(x,y)});g.closePath()}};
    // countryside base: fields in strips, dry grass
    g.fillStyle='#a99a62';g.fillRect(0,0,GW,GH);
    const sr=(()=>{let s=17;return()=>{s=(s*16807)%2147483647;return s/2147483647}})();
    for(let i=0;i<900;i++){const x=sr()*GW,y=sr()*GH,w=20+sr()*90,h=20+sr()*90;g.fillStyle=['#9c9157','#a8a066','#8f9a55','#b5a36a','#7f8f4c','#9a8a5a'][Math.floor(sr()*6)];g.globalAlpha=.55;g.fillRect(x,y,w,h)}g.globalAlpha=1;
    const LCOL={park:'#5f8a3e',garden:'#5f8a3e',village_green:'#8f9358',grass:'#a39a68',dog_park:'#9a9566',recreation_ground:'#6b9145',playground:'#c9a77a',pitch:'#4f8a3c',school:'#b9ac8e',meadow:'#b0a270',farmland:'#a59a5f',
      orchard:'#5d7a3c',vineyard:'#7a7c48',allotments:'#7a8a4c',forest:'#3f6233',wood:'#3f6233',scrub:'#6f7a46',nature_reserve:'#6f8445',cemetery:'#8d9179',construction:'#b8a079',brownfield:'#a8987a',greenfield:'#a89c68',
      industrial:'#9a958b',works:'#9a958b',retail:'#a7a296',commercial:'#a7a296',residential:'#a49a72',religious:'#a9a08a',pedestrian:'#b9b3a6',parking:'#7b7b78',track:'#a0613f',other:'#a49a70'};
    // the town: gardens (mottled green / bare soil) inside the municipal line
    g.fillStyle='#a1976e';path([[EYR]]);g.fill();
    for(let i=0;i<26000;i++){const x=sr()*GW,y=sr()*GH,X=B[0]+x*GR,Z=B[2]+y*GR;if(!inTown(X,Z))continue;g.fillStyle=['#8f8a5c','#b0a27a','#7d8a50','#a8956c','#9a9a68'][Math.floor(sr()*5)];g.globalAlpha=.6;g.beginPath();g.arc(x,y,1+sr()*3.5,0,7);g.fill()}g.globalAlpha=1;
    const order=['farmland','meadow','orchard','vineyard','allotments','greenfield','brownfield','scrub','residential','industrial','works','retail','commercial','construction','school','religious','cemetery','nature_reserve','forest','wood','park','garden','village_green','recreation_ground','grass','dog_park','pedestrian','parking','playground','pitch','track','other'];
    for(const c of order)for(const l of LU)if(l.c===c){g.fillStyle=LCOL[c]||'#8f9460';path(l.polys);g.fill('evenodd');
      if(c==='farmland'){g.save();path(l.polys);g.clip();const a=hs(l.polys[0][0][0][0],1)*PI;g.strokeStyle='rgba(70,60,30,.25)';g.lineWidth=1;g.translate(GW/2,GH/2);g.rotate(a);for(let k=-3000;k<3000;k+=3){g.beginPath();g.moveTo(-3000,k);g.lineTo(3000,k);g.stroke()}g.restore()}}
/*@include src/ext/eyground.js*/
    try{const W0=EYGND.w,H0=EYGND.h,oc=cvs(W0,H0),og=oc.getContext('2d'),im=og.createImageData(W0,H0),d=im.data,PAL=[null,[88,120,60],[143,133,92],[141,125,103],[106,94,71],[192,185,175],[98,106,70],[144,114,87]].map(c=>c&&c.map(v=>v*.8)),rows=EYGND.r.split('|');let rs=91;for(let y=0;y<H0&&y<rows.length;y++){const r=rows[y];let x=0,i=0;while(i<r.length){const c=r.charCodeAt(i)-65;let j=i+1;while(j<r.length&&!(r.charCodeAt(j)>=65&&r.charCodeAt(j)<=72))j++;const L=parseInt(r.slice(i+1,j),36);if(c>0){const P=PAL[c];for(let k=0;k<L;k++){const o=((y*W0)+x+k)*4;rs=(rs*16807)%2147483647;const v=(rs/2147483647-.5)*14;d[o]=P[0]+v;d[o+1]=P[1]+v;d[o+2]=P[2]+v*.7;d[o+3]=255}}x+=L;i=j}}{const N0=W0*H0,Q=new Float32Array(N0),bl=T=>{for(let it=0;it<1;it++){for(let y=0;y<H0;y++){const o=y*W0;let s=T[o]*3+T[o+1];for(let x=0;x<W0;x++){Q[o+x]=s/5;s+=T[o+Math.min(W0-1,x+3)]-T[o+Math.max(0,x-2)]}}for(let x=0;x<W0;x++){let s=Q[x]*3+Q[W0+x];for(let y=0;y<H0;y++){T[y*W0+x]=s/5;s+=Q[Math.min(H0-1,y+3)*W0+x]-Q[Math.max(0,y-2)*W0+x]}}}return T};const A=new Float32Array(N0);for(let i=0;i<N0;i++)A[i]=d[i*4+3]/255;const AB=bl(Float32Array.from(A));for(let c=0;c<3;c++){const T=new Float32Array(N0);for(let i=0;i<N0;i++)T[i]=d[i*4+c]*A[i];bl(T);for(let i=0;i<N0;i++)if(A[i]>0&&AB[i]>.01)d[i*4+c]=T[i]/AB[i]}}og.putImageData(im,0,0);g.imageSmoothingEnabled=true;g.drawImage(oc,0,0,W0*3/GR,H0*3/GR);window.__EYGND=1}catch(e){console.error('EY ground',e)}
    // v89: like the street photos: the open town ground is dry sandy soil and straw grass; green only in the gardens around the homes
    g.lineJoin='round';/* v146: the aerial mosaic ends at z -7694: the homes north of it get their gardens here */for(const b of BL){if(b.k!=='house'&&b.k!=='apartments'||typeof EYGND!=='undefined'&&b.cz>-7690&&b.cx>-11)continue;g.beginPath();b.P.forEach((q,i)=>{const[x,y]=P(q);i?g.lineTo(x,y):g.moveTo(x,y)});g.closePath();
      g.strokeStyle=['#5f8a3e','#6b9145','#5a7f3a'][b.i%3];g.lineWidth=(b.k==='house'?9:6)/GR;g.globalAlpha=.92;g.stroke();g.globalAlpha=1}
    if(typeof EYGND==='undefined'){g.strokeStyle='#ad9a70';g.lineWidth=4.2/GR;path(SWp);g.stroke();}
    // yards: paved patios around houses
    g.strokeStyle='#b8b1a2';g.lineWidth=2.6/GR;g.lineJoin='round';if(typeof EYGND==='undefined')for(const b of BL){g.beginPath();b.P.forEach((q,i)=>{const[x,y]=P(q);i?g.lineTo(x,y):g.moveTo(x,y)});g.closePath();g.fillStyle=typeof EYGND!=='undefined'?'#857e73':'#a49d90';g.fill();g.stroke()}
    g.fillStyle='#8a7a5e';path(RDp);g.fill('evenodd');g.fillStyle='#b5b0a6';path(RPp);g.fill('evenodd');g.fillStyle='#93604f';path(SWp);g.fill('evenodd');g.fillStyle='#555759';path(RA);g.fill('evenodd');
    {const im=g.getImageData(0,0,GW,GH),d=im.data;for(let k=0;k<d.length;k+=4){const r=d[k],gg=d[k+1],bb=d[k+2],l=.3*r+.59*gg+.11*bb;if(gg>=r-6&&gg>bb+18){d[k]=(l+(r-l)*1.1)*.7;d[k+1]=(l+(gg-l)*1.1)*.74;d[k+2]=(l+(bb-l)*1.1)*.65}else if(Math.abs(r-gg)<20&&Math.abs(gg-bb)<24){d[k]*=.9;d[k+1]*=.9;d[k+2]*=.9}else{d[k]*=.82;d[k+1]*=.8;d[k+2]*=.75}}g.putImageData(im,0,0)}
    /* v158: no lawn under the floors, plazas and courts of the parks */{g.fillStyle='#877d6f';const F=q=>{g.beginPath();q.forEach((p,i)=>{const[x,y]=P(p);i?g.lineTo(x,y):g.moveTo(x,y)});g.closePath();g.fill()};for(const S of EYPRK.S){for(const q of S.s)F(q[1]);if(S.open)F(S.open);if(S.v)F(S.v)}for(const k of['beach','skate','tent'])F(EYPRK.X[k]);
      for(const q of EYPRK.C)if(q[6]!=='soccer'){const c=Math.cos(q[5]),s=Math.sin(q[5]),w=q[3]/2,d=q[4]/2;F([[-w,-d],[w,-d],[w,d],[-w,d]].map(p=>[q[1]+p[0]*c-p[1]*s,q[2]+p[0]*s+p[1]*c]))}}
    for(const w of WAT){g.fillStyle=w.pool?'#3fa7c9':'#4f7f86';path(w.polys);g.fill('evenodd')}
    // beaches along the sea
    const im=g.getImageData(0,0,GW,GH),d=im.data;for(let y=0;y<GH;y+=1)for(let x=0;x<GW;x+=1){const X=B[0]+x*GR,Z=B[2]+y*GR,cd=EYG.coast(X,Z);if(cd<170){const t=sm(170,40,cd),k=(y*GW+x)*4;d[k]+=(222-d[k])*t;d[k+1]+=(204-d[k+1])*t;d[k+2]+=(160-d[k+2])*t}}g.putImageData(im,0,0)}
  window.__EYGC=groundC;groundC.__B=B;groundC.__GR=GR;const groundT=ctex(groundC,false);groundT.flipY=false;groundT.wrapS=groundT.wrapT=THREE.ClampToEdgeWrapping;groundT.minFilter=THREE.LinearMipmapLinearFilter;try{groundT.userData={__wcKeep:1};groundC.__wcKeep=1}catch(e){}
  const terrMat=new THREE.MeshStandardMaterial({map:groundT,roughness:.95,metalness:0,envMapIntensity:.3});
  // v82: lawns that look like real grass up close: a dense top-down blade texture at two scales tinted by the painted ground, bare soil patches with
  // pebbles where the lawn is worn (same mask the 3D blades use, so no blade grows on a bare patch), the old mottling elsewhere
  const LAWN=(()=>{const N=512,c=cvs(N),g=c.getContext('2d');let sd=4711;const r=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};g.fillStyle='#34481f';g.fillRect(0,0,N,N);
    const n=WILD.fbmT(128,4,4);for(let i=0;i<128;i++)for(let j=0;j<128;j++){const v=n[j*128+i];g.fillStyle=`rgba(${v>.55?120:20},${v>.55?130:40},${v>.55?60:10},${Math.abs(v-.5)*.5})`;g.fillRect(i*4,j*4,4,4)}
    const CB=[[34,52,20],[46,70,26],[58,88,32],[72,104,38],[88,118,46],[108,128,56],[132,134,70],[150,142,86]];
    for(let i=0;i<26000;i++){const x=r()*N,y=r()*N,a=r()*6.28,l=5+r()*13,k=r(),c0=CB[Math.min(CB.length-1,Math.floor(Math.pow(k,1.25)*CB.length))],sh=.8+r()*.4;
      g.strokeStyle=`rgb(${c0[0]*sh|0},${c0[1]*sh|0},${c0[2]*sh|0})`;g.lineWidth=.8+r()*1.3;const dx=Math.cos(a)*l,dy=Math.sin(a)*l;
      for(const ox of[0,-N,N])for(const oy of[0,-N,N]){if(x+ox<-20||x+ox>N+20||y+oy<-20||y+oy>N+20)continue;g.beginPath();g.moveTo(x+ox,y+oy);g.quadraticCurveTo(x+ox+dx*.5+dy*.15,y+oy+dy*.5-dx*.15,x+ox+dx,y+oy+dy);g.stroke()}}
    let R=0,G_=0,B_=0;const d=g.getImageData(0,0,N,N).data;for(let i=0;i<d.length;i+=64){R+=d[i];G_+=d[i+1];B_+=d[i+2]}const m=d.length/64;
    const t=ctex(c,true);return{t,mean:new THREE.Vector3(Math.pow(R/m/255,2.2),Math.pow(G_/m/255,2.2),Math.pow(B_/m/255,2.2))}})();
  const DMN=256,DMA=WILD.fbmT(DMN,5,4),DMT=(()=>{const c=cvs(DMN),g=c.getContext('2d'),im=g.createImageData(DMN,DMN);for(let i=0;i<DMN*DMN;i++){const v=DMA[i]*255;im.data[i*4]=im.data[i*4+1]=im.data[i*4+2]=v;im.data[i*4+3]=255}g.putImageData(im,0,0);
    const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.flipY=false;return t})();
  // worn-patch mask in metres (two tiled noises): >1 = bare soil; matches the shader below
  const dmAt=(x,z)=>{const f=(u,v)=>{const i=((Math.floor(u*DMN)%DMN)+DMN)%DMN,j=((Math.floor(v*DMN)%DMN)+DMN)%DMN;return DMA[j*DMN+i]};return f(x/23,z/23)*.6+f(z/61+.37,x/61+.37)*.4};
  const SOILT=(()=>{const c=noiseC(256,['#6b5640','#7d6549','#8f7656','#a08766','#7a6650'],10,5,26),g=c.getContext('2d');let sd=99;const r=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
    for(let i=0;i<520;i++){const x=r()*256,y=r()*256,rd=1+r()*3.2,v=120+r()*110;g.fillStyle=`rgb(${v|0},${v*.94|0},${v*.86|0})`;g.beginPath();g.ellipse(x,y,rd,rd*(.6+r()*.4),r()*3,0,7);g.fill();g.fillStyle='rgba(30,22,14,.35)';g.beginPath();g.ellipse(x+.7,y+.8,rd,rd*.5,0,0,7);g.fill()}
    for(let i=0;i<90;i++){g.strokeStyle=`rgba(${120+r()*60|0},${110+r()*50|0},50,.8)`;g.lineWidth=1;g.beginPath();const x=r()*256,y=r()*256;g.moveTo(x,y);g.lineTo(x+(r()-.5)*12,y+(r()-.5)*12);g.stroke()}return ctex(c,true)})();
  terrMat.onBeforeCompile=s=>{s.uniforms.tDet={value:detT};s.uniforms.tLawn={value:LAWN.t};s.uniforms.tDM={value:DMT};s.uniforms.tSoil={value:SOILT};s.uniforms.uLM={value:LAWN.mean};
    s.vertexShader='varying vec3 vEyW;\n'+s.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvEyW=(modelMatrix*vec4(transformed,1.0)).xyz;');
    s.uniforms.uKH=(window.__KHOLE=window.__KHOLE||{value:[0,1,2,3].map(()=>new THREE.Vector4(0,0,-1e9,0))});s.fragmentShader='uniform vec4 uKH[4];uniform sampler2D tDet,tLawn,tDM,tSoil;uniform vec3 uLM;varying vec3 vEyW;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(dot(uKH[0].xy,vEyW.xz)<uKH[0].z&&dot(uKH[1].xy,vEyW.xz)<uKH[1].z&&dot(uKH[2].xy,vEyW.xz)<uKH[2].z&&dot(uKH[3].xy,vEyW.xz)<uKH[3].z)discard;').replace('#include <map_fragment>',`#include <map_fragment>
{float d1=texture2D(tDet,vEyW.xz*.31).r,d2=texture2D(tDet,vEyW.xz*.043).r;vec3 base=diffuseColor.rgb;
 float gr=smoothstep(1.03,1.22,base.g/max(max(base.r,base.b),1e-4));
 vec3 l1=mapTexelToLinear(texture2D(tLawn,vEyW.xz*.5)).rgb,l2=mapTexelToLinear(texture2D(tLawn,vEyW.zx*.173+.31)).rgb;vec3 lw=mix(l1,l2,.38)/uLM;
 float camD=distance(cameraPosition,vEyW);lw=mix(lw,vec3(1.),smoothstep(160.,700.,camD)*.5);float clp=texture2D(tDet,vEyW.zx*.09+.2).r;lw*=mix(.78,1.22,clp);
 vec3 L=mix(base*lw,mapTexelToLinear(mix(texture2D(tLawn,vEyW.xz*.5),texture2D(tLawn,vEyW.zx*.173+.31),.38)).rgb*(base.g/max(uLM.g,1e-4))*.9,.4)*mix(.82,1.18,d2);
 float dm=texture2D(tDM,vEyW.xz/23.).r*.6+texture2D(tDM,vEyW.zx/61.+.37).r*.4,bare=smoothstep(.635,.665,dm)*gr,ring=smoothstep(.57,.64,dm)*gr;
 L=mix(L,L*vec3(1.12,1.02,.78),ring*.7);L=mix(vec3(dot(L,vec3(.3,.59,.11))),L,.84);
 vec3 so=mapTexelToLinear(texture2D(tSoil,vEyW.xz*.42)).rgb*mix(.85,1.1,d1);
 diffuseColor.rgb=mix(base*mix(.85,1.15,d1)*mix(.92,1.08,d2),L,gr);diffuseColor.rgb=mix(diffuseColor.rgb,so,bare);}`)};
  terrMat.customProgramCacheKey=()=>'eyterr';
/*@include src/eyterrain.js*/
  const TERR=[];
  {const tw=40;for(let j0=0;j0<TNZ-1;j0+=tw)for(let i0=0;i0<TNX-1;i0+=tw){const i1=Math.min(TNX-1,i0+tw),j1=Math.min(TNZ-1,j0+tw);let any=false;
      for(let j=j0;j<=j1&&!any;j++)for(let i=i0;i<=i1;i++)if(TH[j*TNX+i]>-1.5){any=true;break}if(!any)continue;
      const p=[],n=[],u=[],ix=[],nx=i1-i0+1;
      for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=TX0+i*ST,z=TZ0+j*ST,h=TH[j*TNX+i];p.push(x,h,z);
        const hl=TH[j*TNX+Math.max(0,i-1)],hr=TH[j*TNX+Math.min(TNX-1,i+1)],hd=TH[Math.max(0,j-1)*TNX+i],hu=TH[Math.min(TNZ-1,j+1)*TNX+i];const a=hl-hr,b=2*ST,c=hd-hu,l=Math.hypot(a,b,c);n.push(a/l,b/l,c/l);u.push((x-B[0])/(B[1]-B[0]),(z-B[2])/(B[3]-B[2]))}
      for(let j=0;j<j1-j0;j++)for(let i=0;i<i1-i0;i++){const a=j*nx+i,b=a+1,c=a+nx,d=c+1;ix.push(a,c,b,b,c,d)}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeBoundingSphere();
      const m=new THREE.Mesh(g,terrMat);m.receiveShadow=true;m.userData.ey=1;m.name='ey_terr';scene.add(m);TERR.push(m)}}
  // ---------------------------------------------------------------- road surfaces: triangulated real outlines, split into small triangles that follow the ground
  function surface(polys,lift,name,col,uvS){
    for(const poly of polys){const ring=poly[0];if(ring.length<3)continue;
      const cont=ring.map(q=>new THREE.Vector2(q[0],q[1])),holes=poly.slice(1).filter(h=>h.length>=3).map(h=>h.map(q=>new THREE.Vector2(q[0],q[1])));
      let tris;try{tris=THREE.ShapeUtils.triangulateShape(cont,holes)}catch(e){continue}
      const pts=cont.concat(...holes),L=7;
      const emit=(a,b,c,dep)=>{const l1=Math.hypot(a[0]-b[0],a[1]-b[1]),l2=Math.hypot(b[0]-c[0],b[1]-c[1]),l3=Math.hypot(c[0]-a[0],c[1]-a[1]),mx=Math.max(l1,l2,l3);
        if(mx>L&&dep<9){if(mx===l1){const m=[(a[0]+b[0])/2,(a[1]+b[1])/2];emit(a,m,c,dep+1);emit(m,b,c,dep+1)}else if(mx===l2){const m=[(b[0]+c[0])/2,(b[1]+c[1])/2];emit(a,b,m,dep+1);emit(a,m,c,dep+1)}else{const m=[(c[0]+a[0])/2,(c[1]+a[1])/2];emit(a,b,m,dep+1);emit(m,b,c,dep+1)}return}
        const cx=(a[0]+b[0]+c[0])/3,cz=(a[1]+b[1]+c[1])/3,nm=typeof name==='function'?name(cx,cz):name,wk=nm==='ir_walk'||nm.startsWith('ir_w'),gd=wk?WKG[wkA]:null,us=wk?1:nm.startsWith('ir_')?2:uvS,G=tb(cx,cz,nm),vg=G.vm||(G.vm=new Map()),gk=wk?wkA:-1,vm=vg.get(gk)||(vg.set(gk,new Map()),vg.get(gk)),ix=[];
        for(const q of[a,c,b]){const key=Math.round(q[0]*40)*1e7+Math.round(q[1]*40);let k=vm.get(key);if(k===undefined){k=G.v(q[0],meshY0(q[0],q[1])+lift,q[1],0,1,0,typeof col==='function'?col(q[0],q[1]):col,gd?q[0]*gd[0]+q[1]*gd[1]:q[0]/us,gd?q[1]*gd[0]-q[0]*gd[1]:q[1]/us);vm.set(key,k)}ix.push(k)}if(ix[0]!==ix[1]&&ix[1]!==ix[2]&&ix[0]!==ix[2])G.tri(ix[0],ix[1],ix[2])};
      for(const t of tris){const a=pts[t[0]],b=pts[t[1]],c=pts[t[2]];emit([a.x,a.y],[b.x,b.y],[c.x,c.y],0)}}}
/*@include src/hadpre.js*//*@include src/eyirus0.js*//*@include src/ext/eywalkl.js*//*@include src/ext/eystreet.js*//*@include src/eypave.js*/  surface(RA,.07,(x,z)=>IRLIV(x,z)?'ir_liv':'asph',asCol,6);surface(RDp,.05,'dirt',WHITE,6);surface(RPp,.11,(x,z)=>IRIN(x,z)?(wkName(x,z),'ir_walk'):'paver',WHITE,4);surface(SWp,.17,(x,z)=>IRBIKE(x,z)?'ir_bike':IRIN(x,z)?(wkName(x,z),'ir_walk'):wkName(x,z),WHITE,2);
  // v81: soft soil / dust / gravel fringe where a sidewalk, paving or a road without kerb meets grass or soil (no more razor-sharp edges)
  const fringeMat=(()=>{const N=256,c=cvs(N),g=c.getContext('2d'),im=g.createImageData(N,N),d=im.data,n=WILD.fbmT(N,5,5),n2=WILD.fbmT(N,3,24);
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,v=1-j/(N-1),t=.38+.55*n[k],a=Math.max(Math.min(1,Math.max(0,(t-v)/.2)),Math.max(0,1-(v-.2)*3.5))*Math.min(1,(1-v)/.12)*Math.min(1,.3+v*3.5*(.6+.6*n2[k])),s=.8+.4*n2[k]+(Math.random()-.5)*.3;
      d[k*4]=Math.min(255,150*s);d[k*4+1]=Math.min(255,141*s);d[k*4+2]=Math.min(255,124*s);d[k*4+3]=255*Math.min(1,a)*.92}
    g.putImageData(im,0,0);{let sd=5;const r=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};g.globalCompositeOperation='source-atop';// v82: gravel, small stones and crumbs of soil in the fringe
      for(let i=0;i<700;i++){const x=r()*N,y=Math.pow(r(),.7)*N,rd=.8+r()*2.6,v=110+r()*120;g.fillStyle=`rgb(${v|0},${v*.95|0},${v*.86|0})`;g.beginPath();g.ellipse(x,y,rd,rd*(.55+r()*.45),r()*3,0,7);g.fill();g.fillStyle='rgba(35,28,20,.4)';g.beginPath();g.ellipse(x+.6,y+.7,rd*.9,rd*.45,0,0,7);g.fill()}g.globalCompositeOperation='source-over'}
    const t=ctex(c,true);t.wrapT=THREE.ClampToEdgeWrapping;
    return new THREE.MeshStandardMaterial({map:t,vertexColors:true,transparent:true,depthWrite:false,roughness:1,envMapIntensity:.2,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3})})();
  const EDG=window.__EDG=new Map();// v82: paving edges facing a lawn, per 8 m cell: [x0,z0,x1,z1,nx,nz] for the grass tufts that overhang them
  // v113: roundabout islands (same fit as eyrbt.js): no gutter strip, soil fringe or sidewalk curbs inside the ring's inner edge
  const RBZ=[];{const fit=P=>{const n=P.length;let mx=0,mz=0;for(const q of P){mx+=q[0];mz+=q[1]}mx/=n;mz/=n;let Suu=0,Svv=0,Suv=0,Suuu=0,Svvv=0,Suvv=0,Svuu=0;
      for(const q of P){const u=q[0]-mx,v=q[1]-mz;Suu+=u*u;Svv+=v*v;Suv+=u*v;Suuu+=u*u*u;Svvv+=v*v*v;Suvv+=u*v*v;Svuu+=v*u*u}
      const det=Suu*Svv-Suv*Suv;if(Math.abs(det)<1e-9)return null;const a=(Suuu+Suvv)/2,b=(Svvv+Svuu)/2,uc=(a*Svv-b*Suv)/det,vc=(b*Suu-a*Suv)/det,r=Math.sqrt(uc*uc+vc*vc+(Suu+Svv)/n),cx=mx+uc,cz=mz+vc;
      let e=0,ang=0;for(const q of P)e=Math.max(e,Math.abs(Math.hypot(q[0]-cx,q[1]-cz)-r));
      for(let i=1;i<n;i++){let d=Math.atan2(P[i][1]-cz,P[i][0]-cx)-Math.atan2(P[i-1][1]-cz,P[i-1][0]-cx);while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;ang+=d}return{cx,cz,r,e,ang:Math.abs(ang)}};
    const CL=new Set(['trunk','primary','secondary','tertiary','residential','unclassified','living_street']),RB=[];
    for(const R of ROADS){if(!CL.has(R.cls)||R.P.length<4)continue;const f=fit(R.P);if(!f||f.r<4.5||f.r>27||f.e>f.r*.08||f.ang<1)continue;
      let c=RB.find(c=>Math.hypot(c.cx-f.cx,c.cz-f.cz)<8);if(!c){c={cx:0,cz:0,rs:0,n:0,ang:0,w:0};RB.push(c)}c.cx=(c.cx*c.n+f.cx)/(c.n+1);c.cz=(c.cz*c.n+f.cz)/(c.n+1);c.rs+=f.r;c.n++;c.ang+=f.ang;c.w=Math.max(c.w,R.w)}
    for(const c of RB)if(c.ang>3.5&&inTown(c.cx,c.cz))RBZ.push([c.cx,c.cz,c.rs/c.n-c.w/2+1.2])}
  const inRBZ=(x,z)=>{for(const c of RBZ){const dx=x-c[0],dz=z-c[1];if(dx*dx+dz*dz<c[2]*c[2])return true}return false};window.__RBZ=RBZ;const PLZ_=EYPRK.S.filter(s=>s.v).map(s=>[s.v,bbox(s.v)]),inPLZ=(x,z)=>PLZ_.some(([P,b])=>x>b[0]&&x<b[1]&&z>b[2]&&z<b[3]&&pip(P,x,z));
  {const FRW=.95,FRS=window.__MT0==='1'?8:5,pipP=(poly,x,z)=>{let c=false;for(const r of poly)if(r.length>2&&pip(r,x,z))c=!c;return c};let nF=0;
    const fringe=(polys,lift,col,bad)=>{for(const poly of polys)for(const r of poly){if(r.length<3)continue;
      let li=0,ll=0;for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l>ll){ll=l;li=i}}if(ll<.3)continue;
      const a0=r[li],b0=r[(li+1)%r.length],ex=(b0[1]-a0[1])/ll,ez=-(b0[0]-a0[0])/ll,sg=pipP(poly,(a0[0]+b0[0])/2+ex*.05,(a0[1]+b0[1])/2+ez*.05)?-1:1;
      let ua=0;for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.05)continue;const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,nx=uz*sg,nz=-ux*sg,n=Math.max(1,Math.ceil(L/FRS));
        for(let k=0;k<n;k++){const x0=a[0]+ux*L*k/n,z0=a[1]+uz*L*k/n,x1=a[0]+ux*L*(k+1)/n,z1=a[1]+uz*L*(k+1)/n,mx=(x0+x1)/2,mz=(z0+z1)/2,l=L/n;
          const m1=mask(mx+nx*1.3,mz+nz*1.3),m2=mask(mx+nx*2.2,mz+nz*2.2);if(bad(m1,m2)||inRBZ(mx,mz)||inPLZ(mx,mz)||(lift>.1?paveAt(mx+nx*.35,mz+nz*.35)&1||paveAt(mx+nx*.9,mz+nz*.9)&1:lift>.06&&(paveAt(mx+nx*.35,mz+nz*.35)&2||paveAt(mx+nx*.9,mz+nz*.9)&2))){ua+=l;continue}
          if(lift>.06){const ck_=Math.floor(mx/8)*100003+Math.floor(mz/8);let A=EDG.get(ck_);if(!A)EDG.set(ck_,A=[]);A.push(x0,z0,x1,z1,nx,nz)}
          const e=.15,ox0=x0-ux*e,oz0=z0-uz*e,ox1=x1+ux*e,oz1=z1+uz*e,G=tb(mx,mz,'fringe'),U0=ua/4,U1=(ua+l)/4;
          G.quad([ox0-nx*.3,meshY0(x0,z0)+lift+.006,oz0-nz*.3],[ox1-nx*.3,meshY0(x1,z1)+lift+.006,oz1-nz*.3],[ox1+nx*FRW,meshY0(ox1+nx*FRW,oz1+nz*FRW)+.04,oz1+nz*FRW],[ox0+nx*FRW,meshY0(ox0+nx*FRW,oz0+nz*FRW)+.04,oz0+nz*FRW],0,1,0,col,[U0,0,U1,0,U1,1,U0,1]);ua+=l;nF++}}}};
    fringe(SWp,.17,C('#d8d2c8'),(a,b)=>(a|b)&5||(a&b&2));fringe(RPp,.11,C('#d8d2c8'),(a,b)=>(a|b)&5||(a&b&2));
    fringe(RA,.07,C('#aaa49a'),(a,b)=>(a|b)&6||(a&b&1));
    {const GW=.75,GC=C('#9a958c');/* v146: no dusty gutter strip: the photos show clean asphalt up to the kerb */if(0)for(const poly of RA)for(const r of poly){if(r.length<3)continue;let li=0,ll=0;for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l>ll){ll=l;li=i}}if(ll<.3)continue;
      const a0=r[li],b0=r[(li+1)%r.length],ex=(b0[1]-a0[1])/ll,ez=-(b0[0]-a0[0])/ll,sg=pipP(poly,(a0[0]+b0[0])/2+ex*.05,(a0[1]+b0[1])/2+ez*.05)?-1:1;let ua=0;
      for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.05)continue;const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,nx=uz*sg,nz=-ux*sg,n=Math.max(1,Math.ceil(L/FRS));
        for(let k=0;k<n;k++){const x0=a[0]+ux*L*k/n,z0=a[1]+uz*L*k/n,x1=a[0]+ux*L*(k+1)/n,z1=a[1]+uz*L*(k+1)/n,mx=(x0+x1)/2,mz=(z0+z1)/2,l=L/n;
          if(!(mask(mx+nx*.8,mz+nz*.8)&2)||(mask(mx-nx*1.5,mz-nz*1.5)&2)||inRBZ(mx,mz)){ua+=l;continue}const G=tb(mx,mz,'fringe'),U0=ua/4,U1=(ua+l)/4,y0=meshY0(x0,z0)+.078,y1=meshY0(x1,z1)+.078;
          G.quad([x0+nx*.06,y0,z0+nz*.06],[x1+nx*.06,y1,z1+nz*.06],[x1-nx*GW,meshY0(x1-nx*GW,z1-nz*GW)+.078,z1-nz*GW],[x0-nx*GW,meshY0(x0-nx*GW,z0-nz*GW)+.078,z0-nz*GW],0,1,0,GC,[U0,0,U1,0,U1,1,U0,1]);ua+=l;nF++}}}}fringe(RDp,.05,C('#cdb898'),(a,b)=>(a|b)&5||(a&b&2));console.log('EY fringe',nF);PACK()}
  // curbs on every sidewalk edge (v84 Israeli code): red-white = no parking (junctions, both sides of every crosswalk, bus stops, main roads),
  // blue-white = paid parking bays in the town centre, plain grey = free parking. Runs after the crosswalks so they are known.
  const XW=[],PKS=[];const CURBS=()=>{const jg=new Map(),jk=(x,z)=>Math.floor(x/25)*100000+Math.floor(z/25);for(const j of JUN){const k=jk(j[0],j[1]);if(!jg.has(k))jg.set(k,[]);jg.get(k).push(j)}
    const nearJ=(x,z)=>{for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){const L=jg.get(jk(x+a*25,z+c*25));if(L)for(const j of L)if(Math.hypot(j[0]-x,j[1]-z)<15)return true}return false};
    const BST=INF.filter(q=>q.c==='bus_stop'),YEL=C('#e3b51c'),nearBS=(x,z)=>BST.some(q=>Math.abs(q.x-x)<16&&Math.abs(q.z-z)<16&&Math.hypot(q.x-x,q.z-z)<16);const RED=C('#c2302a'),WH=C('#eeeeea'),GRY=C('#a6a39b'),BLU=C('#1f56b3'),JNT=C('#5d5a55');
    const STC_=C('#c4bfb2'),STY_=C('#c9c0a9'),STRIP=(x,z)=>{const q=wkRoad(x,z);return wkStyle(x,z,q&&q[0])==='ir_wy'?STY_:STC_};
    const xg=new Map();for(const q of XW){const k=jk(q[0],q[1]);if(!xg.has(k))xg.set(k,[]);xg.get(k).push(q)}for(const q of INF)if(q.c==='bus_stop'){const k=jk(q.x,q.z);if(!xg.has(k))xg.set(k,[]);xg.get(k).push([q.x,q.z,1])}
    const nearX=(x,z)=>{for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){const L=xg.get(jk(x+a*25,z+c*25));if(L)for(const q of L)if(Math.hypot(q[0]-x,q[1]-z)<(q[2]?13:11))return true}return false};
    const KRED=new Set(['הבנים','העצמאות','הנוטר']);const noPark=(x,z)=>inPlz(x,z)||nearJ(x,z)||nearX(x,z)||!!nearRoad(x,z,9,R=>(R.mw>=10||KRED.has(R.n))&&!(R.n==='העצמאות'&&z<-6830&&z>-6975/* photos 144-147: bare concrete kerbs here */)&&DRIVE.has(R.cls)),paid=(x,z)=>Math.hypot(x-3800-EYSH[0],(z+900-EYSH[1])*1.6)<430;
    // parking bays: one side of the residential streets (both on wide ones), 5.6 m bays, not in front of a driveway/door, never where the curb is red-white
    {const PR=new Set(['residential','unclassified','living_street']),BAYL=5.6;let nb=0;
      ROADS.forEach((R,ri)=>{if(!PR.has(R.cls))return;const side=hs(ri*.37,ri*1.91)<.5?1:-1;
        for(const sg of[-1,1]){if(sg!==side&&R.mw<10)continue;for(let i=0;i<R.P.length-1;i++){const a=R.P[i],c=R.P[i+1],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<BAYL+4)continue;const dx=(c[0]-a[0])/L,dz=(c[1]-a[1])/L,nx=-dz*sg,nz=dx*sg;let run=0;
          for(let t=2;t+BAYL<L-2;t+=BAYL){const m0=t+BAYL/2,cx=a[0]+dx*m0,cz=a[1]+dz*m0;if(!inTown(cx,cz)){run=0;continue}
            let e=0;while(e<7&&(mask(cx+nx*(e+.25),cz+nz*(e+.25))&1))e+=.25;let e2=0;while(e2<7&&(mask(cx-nx*(e2+.25),cz-nz*(e2+.25))&1))e2+=.25;
            const kx=cx+nx*(e+.3),kz=cz+nz*(e+.3);let ok=e>=3.6&&e+e2>=7.4&&(mask(kx+nx*.6,kz+nz*.6)&2);
            if(ok)for(const q of[[0,0],[-BAYL/2,0],[BAYL/2,0]]){const x=kx+dx*q[0],z=kz+dz*q[0];if(noPark(x,z)){ok=false;break}}
            if(ok){const b=nearB(kx,kz,30);if(b&&b.door&&Math.hypot(b.door[0]-kx,b.door[1]-kz)<5.5)ok=false}
            if(ok&&hs(cx*.11,cz*.13)<.12)ok=false;   // a driveway now and then
            if(!ok){run=0;continue}
            const px=cx+nx*(e-1.0),pz=cz+nz*(e-1.0),pay=paid(kx,kz);PKS.push([px,pz,Math.atan2(dx,dz),pay?1:0,kx,kz]);nb++;
            // white bay marks: a line along the bay's outer edge and ticks at both ends
            const G=tb(cx,cz,'mark'),W_=C('#ecebe4'),Y=(x,z)=>[x,meshY0(x,z)+.112,z],ox=cx+nx*(e-2.05),oz=cz+nz*(e-2.05),h=BAYL/2,w=.06;
            G.quad(Y(ox-dx*h-nx*w,oz-dz*h-nz*w),Y(ox+dx*h-nx*w,oz+dz*h-nz*w),Y(ox+dx*h+nx*w,oz+dz*h+nz*w),Y(ox-dx*h+nx*w,oz-dz*h+nz*w),0,1,0,W_);
            for(const sgn of run?[1]:[-1,1]){const tx=cx+dx*h*sgn,tz=cz+dz*h*sgn,ix=tx+nx*(e-2.05),iz=tz+nz*(e-2.05),kx2=tx+nx*e,kz2=tz+nz*e;
              G.quad(Y(ix-dx*w,iz-dz*w),Y(ix+dx*w,iz+dz*w),Y(kx2+dx*w,kz2+dz*w),Y(kx2-dx*w,kz2-dz*w),0,1,0,W_)}
            run++}}}});
      for(const q of EYBAY){const sg=q[4],W_=C('#ecebe4');for(let k=0;k<q[6];k++){const t=q[5]+k*5.8,r=nearRoad(q[0]+q[2]*t,q[1]+q[3]*t,8,R=>DRIVE.has(R.cls)&&R.cls!=='service');if(!r)continue;const f=r.dx*q[2]+r.dz*q[3]<0?-1:1,dx=r.dx*f,dz=r.dz*f,nx=-dz*sg,nz=dx*sg;let e=1.5;while(e<9&&!(paveAt(r.x+nx*e,r.z+nz*e)&2))e+=.1;if(e>=9||e<3.6)continue;
          const kx=r.x+nx*e,kz=r.z+nz*e;if(nearX(kx,kz)||nearJ(kx,kz)||PKS.some(p=>Math.hypot(p[4]-kx,p[5]-kz)<5.4))continue;PKS.push([kx-nx*1.05,kz-nz*1.05,Math.atan2(dx,dz),1,kx,kz]);nb++;const G=tb(kx,kz,'mark'),Y=(u,v)=>{const x=kx-nx*v+dx*u,z=kz-nz*v+dz*u;return[x,meshY0(x,z)+.112,z]};
          G.quad(Y(-2.9,2.0),Y(2.9,2.0),Y(2.9,2.12),Y(-2.9,2.12),0,1,0,W_);for(const u of k?[2.84]:[-2.9,2.84])G.quad(Y(u,.05),Y(u+.1,.05),Y(u+.1,2.1),Y(u,2.1),0,1,0,W_)}}
      console.log('EY parking bays',nb);PACK();window.__PKS=PKS;window.__XW=XW}
    const bayAt=new Map();for(const q of PKS){const k=jk(q[4],q[5]);if(!bayAt.has(k))bayAt.set(k,[]);bayAt.get(k).push(q)}
    const nearBay=(x,z)=>{const L=bayAt.get(jk(x,z));if(L)for(const q of L)if(Math.hypot(q[4]-x,q[5]-z)<3.2)return q;for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){if(!a&&!c)continue;const M=bayAt.get(jk(x+a*25,z+c*25));if(M)for(const q of M)if(Math.hypot(q[4]-x,q[5]-z)<3.2)return q}return null};
    for(const poly of SWp)for(const r of poly){for(let i=0;i<r.length;i++){const a=r[i],b=r[(i+1)%r.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.05)continue;const n=Math.max(1,Math.ceil(L/1));
        // v146: the unpainted faces and the pale strip are merged into long pieces wherever the ground runs straight (within 6 mm); same look, a fraction of the vertices
        let run=null;const flushR=()=>{if(!run)return;const{q,nx,nz,g,sc}=run,A=q[0],B_=q[q.length-1],G=tb((A[0]+B_[0])/2,(A[1]+B_[1])/2,'curb'),t0=g?0:.16,t1=g?.3:.38;run=null;
          if(g)G.quad([A[0],A[2]+.02,A[1]],[B_[0],B_[2]+.02,B_[1]],[B_[0],B_[2]+.19,B_[1]],[A[0],A[2]+.19,A[1]],nx,0,nz,GRY);
          G.quad([A[0]-nx*t0,A[2]+.19,A[1]-nz*t0],[B_[0]-nx*t0,B_[2]+.19,B_[1]-nz*t0],[B_[0]-nx*t1,B_[2]+.186,B_[1]-nz*t1],[A[0]-nx*t1,A[2]+.186,A[1]-nz*t1],0,1,0,sc)};
        for(let k=0;k<n;k++){const x0=a[0]+(b[0]-a[0])*k/n,z0=a[1]+(b[1]-a[1])*k/n,x1=a[0]+(b[0]-a[0])*(k+1)/n,z1=a[1]+(b[1]-a[1])*(k+1)/n,mx=(x0+x1)/2,mz=(z0+z1)/2;
          const qx=(z1-z0)*n/L,qz=-(x1-x0)*n/L,iA=paveAt(mx+qx*.12,mz+qz*.12)&2,iB=paveAt(mx-qx*.12,mz-qz*.12)&2;if(!!iA===!!iB)continue;/* v146: unit normal (it was divided by the whole edge: long straight edges probed a few cm out and got no kerb); an edge shared by two sidewalk pieces is no kerb */
          const so=iA?-1:1;if(![.25,.7,1.2].some(e=>{const p=paveAt(mx+qx*so*e,mz+qz*so*e);return(p&1)&&!(p&2)}))continue;   // only edges that face a road
          const st=Math.abs(Math.floor(mx*(x1-x0)/L*n+mz*(z1-z0)/L*n))%2,bq=nearBay(mx,mz),col=nearBS(mx,mz)?(st?RED:YEL):bq?(bq[3]?(st?BLU:WH):GRY):noPark(mx,mz)?(st?RED:WH):GRY;const G=tb(mx,mz,'curb'),y0a=meshY0(x0,z0),y0b=meshY0(x1,z1);
          let nx=(z1-z0),nz=-(x1-x0);const l=Math.hypot(nx,nz);nx/=l;nz/=l;if(nx*qx*so+nz*qz*so<0){nx=-nx;nz=-nz}
          if(col!==GRY)G.quad([x0,y0a+.02,z0],[x1,y0b+.02,z1],[x1,y0b+.19,z1],[x0,y0a+.19,z0],nx,0,nz,col);
          {const g=col===GRY,sc=STRIP(mx,mz);let ok=run&&run.g===g&&run.sc===sc&&run.so===so&&run.k===k-1&&run.q.length<13;
            if(ok){const A=run.q[0],m=run.q.length;for(let e=1;e<m&&ok;e++)if(Math.abs(A[2]+(y0b-A[2])*e/m-run.q[e][2])>.006)ok=false}
            if(ok){run.q.push([x1,z1,y0b]);run.k=k}else{flushR();run={q:[[x0,z0,y0a],[x1,z1,y0b]],nx,nz,g,sc,so,k}}}
          if(col!==GRY){// painted kerb stones: the paint wraps over the top, with dark joints between the 1 m blocks
            const ux=(x1-x0)/L*n,uz=(z1-z0)/L*n,j=.012,ax=x0+ux*j,az=z0+uz*j,bx=x1-ux*j,bz=z1-uz*j,ti=.16;
            G.quad([ax,y0a+.192,az],[bx,y0b+.192,bz],[bx-nx*ti,y0b+.192,bz-nz*ti],[ax-nx*ti,y0a+.192,az-nz*ti],0,1,0,col);
            if(!window.__MOB)G.quad([x0+nx*.002,y0a+.02,z0+nz*.002],[x0+ux*j+nx*.002,y0a+.02,z0+uz*j+nz*.002],[x0+ux*j+nx*.002,y0a+.193,z0+uz*j+nz*.002],[x0+nx*.002,y0a+.193,z0+nz*.002],nx,0,nz,JNT)}}flushR()}}};
  // centre dashes on the main streets, zebra crossings at junctions
  {const W_=C('#ecebe4');
    // v123: plus the centre lines the GovMap photo shows on narrower roads (EYMK.C: road, from, to in dm along it)
    const MKC=new Map();if(typeof EYMK!=='undefined')for(const c of EYMK.C){if(!MKC.has(c[0]))MKC.set(c[0],[]);MKC.get(c[0]).push([c[1]/10,c[2]/10])}
    ROADS.forEach((R,ri)=>{const pc=MKC.get(ri);if(!DRIVE.has(R.cls)||(R.mw<10&&!pc)||!R.P.some(q=>inEY(q[0],q[1])))return;let s=0;const tot=R.P.reduce((a,q,i)=>i?a+Math.hypot(q[0]-R.P[i-1][0],q[1]-R.P[i-1][1]):0,0);
      for(let i=0;i<R.P.length-1;i++){const a=R.P[i],b=R.P[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
        for(let t=0;t<L;t+=1){const g=(s+t)%9;if(R.mw<10&&!pc.some(q=>s+t>=q[0]&&s+t<q[1]))continue;if(g<4.5&&s+t>10&&s+t<tot-10){const x=a[0]+dx*t,z=a[1]+dz*t;if(mask(x,z)&1){const G=tb(x,z,'mark'),y=meshY0(x,z)+.095;G.quad([x-dz*.07,y,z+dx*.07],[x+dx-dz*.07,meshY0(x+dx,z+dz)+.095,z+dz+dx*.07],[x+dx+dz*.07,meshY0(x+dx,z+dz)+.095,z+dz-dx*.07],[x+dz*.07,y,z-dx*.07],0,1,0,W_)}}}s+=L}});
    const ends=new Map();ROADS.forEach(R=>{if(!DRIVE.has(R.cls)||R.cls==='service')return;for(const[e,o]of[[R.P[0],R.P[1]],[R.P[R.P.length-1],R.P[R.P.length-2]]]){const k=Math.round(e[0])+'_'+Math.round(e[1]);if(!ends.has(k))ends.set(k,[]);ends.get(k).push({R,e,o})}});
    // v81: crosswalks only where Even Yehuda has them: junctions on the main streets, with a sidewalk at both ends, at least 45 m from the next junction's crossings
    const MAINC=new Set(['trunk','primary','secondary','tertiary']),ZB=new Map(),zk=(x,z)=>Math.floor(x/45)*100000+Math.floor(z/45);let nZ=0,nZ0=0,ji=0;
    const nearZ=(x,z,id)=>{for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){const L=ZB.get(zk(x+a*45,z+c*45));if(L)for(const p of L)if(p[2]!==id&&Math.hypot(p[0]-x,p[1]-z)<45)return true}return false};
    // v123: crosswalks where the GovMap 2026 photo shows them (EYMK.X, tools/evenyehuda/gm_marks.py: zebra boxes found along every road and
    //  every junction approach); same zebra build as before, spanning the real asphalt
    const zebra=(cx,cz,dx,dz,sL,sR)=>{for(let s=-sL+.6;s<sR-.4;s+=1){const x=cx-dz*s,z=cz+dx*s;const G=tb(x,z,'mark'),hx=-dz*.25,hz=dx*.25,ax=dx*1.5,az=dz*1.5,Y=(px,pz)=>[px,meshY0(px,pz)+.115,pz];
          G.quad(Y(x-hx-ax,z-hz-az),Y(x+hx-ax,z+hz-az),Y(x+hx+ax,z+hz+az),Y(x-hx+ax,z-hz+az),0,1,0,W_)}};
    // v128: each photo crossing is snapped onto its road: centred on the axis, stripes parallel to the road (the photo direction was often
    //  skewed), spanning the real asphalt kerb to kerb (exact polygons, capped at the road's half width + 1.5 m so it never runs on into a
    //  side street), every stripe fully on asphalt, 0.5 m stripes / 0.5 m gaps centred between the kerbs, no crossing within 8 m of another
    const zebra2=(cx,cz,dx,dz,eL,eR)=>{const W=eL+eR-.6,n=Math.max(1,Math.floor((W+.5)/1)),s0=-eL+.3+(W-(n*1-.5))/2+.25;let k=0;
      for(let i=0;i<n;i++){const s=s0+i,x=cx-dz*s,z=cz+dx*s,hx=-dz*.25,hz=dx*.25,ax=dx*1.5,az=dz*1.5;let ok=true;for(const c of[[-1,-1],[1,-1],[1,1],[-1,1]])if(!(paveAt(x+hx*c[0]+ax*c[1],z+hz*c[0]+az*c[1])&1)){ok=false;break}if(!ok)continue;
        const G=tb(x,z,'mark'),Y=(px,pz)=>[px,meshY0(px,pz)+.105,pz];G.quad(Y(x-hx-ax,z-hz-az),Y(x+hx-ax,z+hz-az),Y(x+hx+ax,z+hz+az),Y(x-hx+ax,z-hz+az),0,1,0,W_);k++}return k};
    if(typeof EYMK!=='undefined'){for(const q of EYMK.X){const px=B[0]+q[0]/10,pz=B[2]+q[1]/10;const r=nearRoad(px,pz,9,R=>DRIVE.has(R.cls)&&R.cls!=='service');if(!r)continue;
        let dx=r.dx,dz=r.dz;{const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l}const cx=r.x,cz=r.z,hw=r.R.w/2;
        if(XW.some(p=>Math.abs(p[0]-cx)<8&&Math.abs(p[1]-cz)<8&&Math.hypot(p[0]-cx,p[1]-cz)<8))continue;
        let eL=0,eR=0;while(eL<hw+1.5&&(paveAt(cx+dz*(eL+.1),cz-dx*(eL+.1))&1))eL+=.1;while(eR<hw+1.5&&(paveAt(cx-dz*(eR+.1),cz+dx*(eR+.1))&1))eR+=.1;if(eL+eR<3.5)continue;
        if(zebra2(cx,cz,dx,dz,eL,eR)>=3){XW.push([cx,cz]);nZ++}}}
    else for(const j of JUN){ji++;if(!inEY(j[0],j[1]))continue;const L=ends.get(Math.round(j[0])+'_'+Math.round(j[1]));if(!L||L.length<3)continue;nZ0+=L.length;
      if(!L.some(q=>q.R.mw>=10||MAINC.has(q.R.cls)))continue;
      for(const q of L){const dx0=q.o[0]-q.e[0],dz0=q.o[1]-q.e[1],l=Math.hypot(dx0,dz0);if(l<9)continue;const dx=dx0/l,dz=dz0/l,cx=q.e[0]+dx*(q.R.w*.55+4),cz=q.e[1]+dz*(q.R.w*.55+4);
        // v80: span the real asphalt (probe the road raster to both kerbs) instead of the nominal OSM width
        if(!(mask(cx,cz)&1))continue;let sL=0,sR=0;while(sL<14&&(mask(cx+dz*(sL+.5),cz-dx*(sL+.5))&1))sL+=.5;while(sR<14&&(mask(cx-dz*(sR+.5),cz+dx*(sR+.5))&1))sR+=.5;if(sL+sR<4)continue;
        {let oL=false,oR=false;for(let e=.5;e<3.1;e+=.5){if(mask(cx+dz*(sL+e),cz-dx*(sL+e))&2)oL=true;if(mask(cx-dz*(sR+e),cz+dx*(sR+e))&2)oR=true}if(!oL||!oR||nearZ(cx,cz,ji))continue;const k=zk(cx,cz);if(!ZB.has(k))ZB.set(k,[]);ZB.get(k).push([cx,cz,ji]);XW.push([cx,cz]);nZ++}
        for(let s=-sL+.6;s<sR-.4;s+=1){const x=cx-dz*s,z=cz+dx*s;const G=tb(x,z,'mark'),hx=-dz*.25,hz=dx*.25,ax=dx*1.5,az=dz*1.5,Y=(px,pz)=>[px,meshY0(px,pz)+.115,pz];
          G.quad(Y(x-hx-ax,z-hz-az),Y(x+hx-ax,z+hz-az),Y(x+hx+ax,z+hz+az),Y(x-hx+ax,z-hz+az),0,1,0,W_)}}}console.log('EY crosswalks',nZ,'of',nZ0,'junction approaches');PACK()}
  try{CURBS()}catch(e){console.error('EY curbs',e)}
  // ---------------------------------------------------------------- buildings
  const WALLC={res:['#ebe6dc','#e4dccb','#eee5d4','#ddd4c2','#f1eee7','#dfd2b9','#d9d5cc','#e8dcc5','#d7d3cd','#cfccc4','#e6d8bd','#efd9b0','#e8c9a8','#dfe3d2','#d6dde3','#f0dcc8','#e3d0b0','#c9cfc2','#efe3c2','#dcc7b0','#ebe7e2','#d2c3a8'],stone:['#f2ece0','#ebe2cf'],apt:['#efebe3','#e6e1d6','#f3efe6','#e9e2d2'],
    sch:['#e8d9b4','#e9e4d6','#ddd3bd'],modp:['#ffffff'],aptS:['#ffffff','#f6f1e6','#fbf7ef'],com:['#ffffff','#f6f1e6'],pub:['#ffffff','#f8f3e9'],mod:['#f6f6f3','#eeeeea','#e6e6e2','#dcdedc','#ecebe6','#d2d5d4','#c9cccc','#8f9396','#5f6366','#b9aa94','#e3d6c2','#a8b0b4'],modw:['#ffffff'],tus:['#eedfbf','#e8d3ad','#efe2c9','#e4cca2','#ead8b6','#f1e6cf','#e9c39a','#ddb07f','#f0d2a8','#e7bf8e'],old:['#f1eee6','#e9e2d3','#e3dbc9','#ece5d6','#f3e7c9','#e8efe9','#e5e9f0','#f2e2d2'],sch2:['#ffffff','#f7f4ec'],ais:['#e6d6b8','#dfcfae'],kg:['#f6f1e4'],off:['#d9dcdc','#e7e4dc'],shop:['#ece8df'],ind:['#c9ced1','#b8bfc4','#d8d6d0','#a9b3b9','#e1e3e2','#9ea7ad'],gh:['#ffffff'],plain:['#d8d2c4','#c9c3b4','#e2ddd0']};
  const CORE=[3800+EYSH[0],-900+EYSH[1]];
  const muteT=c=>{const h={};c.getHSL(h);return c.setHSL(h.h,h.s*.72,h.l*.86)};
  const SCH=[];for(const l of LU)if(l.c==='school')for(const p of l.polys)if(p[0].length>2)SCH.push({n:l.n,P:p[0],ais:l.n==='בית הספר האמריקאי'});
  const schOf=b=>{for(const S of SCH)if(pip(S.P,b.cx,b.cz))return S;return null};
  const houseStyle=b=>{const h=hs(b.cx*1.37,b.cz*.71),dc=Math.hypot(b.cx-CORE[0],(b.cz-CORE[1])*1.6),core=dc<430;
    if(core)return h<.36?'old':h<.58?'tus':h<.74?'mod':h<.86?'res2':'stone';
    return b.A<75?(h<.5?'old':'res'):h<.42?'mod':h<.6?'tus':h<.7?'stone':h<.8?'res2':h<.9?'mod':'res'};
  const facOf=b=>{const h=hs(b.cx,b.cz);if(b.sch)return b.sch.ais?'ais':'sch2';switch(b.k){case'house':return houseStyle(b);case'apartments':return h<.65?'aptS':'apt';case'school':return'sch';case'kindergarten':return'kg';case'public':return'pub';case'commercial':return b.h<=4.6?'shop':'com';case'_c':return'off';case'industrial':case'sports':return'ind';case'greenhouse':return'gh';default:return'plain'}};
  const LIVE_ADD=[],SOL=[],ACS=[],TANKS=[],DOORL=[],OBB=[];
  function obb(cx,cz,ang,hw,hd,h,y0){const ca=Math.cos(ang),sa=Math.sin(ang),ex=Math.abs(ca)*hw+Math.abs(sa)*hd,ez=Math.abs(sa)*hw+Math.abs(ca)*hd;const q={cx,cz,ca,sa,hw,hd,h,y0,x0:cx-ex,x1:cx+ex,z0:cz-ez,z1:cz+ez};OBB.push(q);return q}
  // v161: a garden wall bay that can break: lo = top of the masonry, g = street level, f = what stands on it, c = wall colour, r = fence colour
  const bayTag=(q,lo,g,T,c,r)=>{q.k=T.hedge===2?{k:'hedge',lo:g,g}:{k:'bay',lo,g,f:T.rail?'rail':T.slat?'slat':T.mesh?'mesh':'',c,r,s:T.w==='S'}};
  // collision for any footprint: the min-area rectangle frame, rasterised at 1.2 m, rows merged into rectangles
  function collide(b,top,gnd){const P=b.P;let best=null;
    for(let i=0;i<P.length;i++){const a=P[i],c=P[(i+1)%P.length],ang=Math.atan2(c[1]-a[1],c[0]-a[0]),ca=Math.cos(ang),sa=Math.sin(ang);let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;
      for(const q of P){const u=(q[0]-b.cx)*ca+(q[1]-b.cz)*sa,v=-(q[0]-b.cx)*sa+(q[1]-b.cz)*ca;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)}
      const A=(u1-u0)*(v1-v0);if(!best||A<best.A)best={A,ang,ca,sa,u0,u1,v0,v1}}
    const{ang,ca,sa,u0,u1,v0,v1}=best;const L=P.map(q=>[(q[0]-b.cx)*ca+(q[1]-b.cz)*sa,-(q[0]-b.cx)*sa+(q[1]-b.cz)*ca]);
    const at=(u,v)=>b.cx+u*ca-v*sa,az=(u,v)=>b.cz+u*sa+v*ca;
    if(b.A/best.A>.88){const cu=(u0+u1)/2,cv=(v0+v1)/2;obb(at(cu,cv),az(cu,cv),ang,(u1-u0)/2-.05,(v1-v0)/2-.05,top,gnd-1);return}
    const s=1.2,nu=Math.max(1,Math.round((u1-u0)/s)),nv=Math.max(1,Math.round((v1-v0)/s)),du=(u1-u0)/nu,dv=(v1-v0)/nv;let prev=null,runs=[];
    for(let j=0;j<nv;j++){const v=v0+(j+.5)*dv,row=[];let st=-1;for(let i=0;i<=nu;i++){const ins=i<nu&&pip(L,u0+(i+.5)*du,v);if(ins&&st<0)st=i;if(!ins&&st>=0){row.push([st,i]);st=-1}}
      // merge with the run of the previous row when identical
      for(const r of row){const m=runs.find(q=>q.open&&q.a===r[0]&&q.b===r[1]);if(m){m.j1=j+1;m.keep=1}else runs.push({a:r[0],b:r[1],j0:j,j1:j+1,open:1,keep:1})}
      for(const q of runs){if(q.open&&!q.keep)q.open=0;q.keep=0}}
    for(const q of runs){const ua=u0+q.a*du,ub=u0+q.b*du,va=v0+q.j0*dv,vb=v0+q.j1*dv,cu=(ua+ub)/2,cv=(va+vb)/2;obb(at(cu,cv),az(cu,cv),ang,(ub-ua)/2,(vb-va)/2,top,gnd-1)}}
  function inset(P,d){const n=P.length,o=[];for(let i=0;i<n;i++){const a=P[(i-1+n)%n],b=P[i],c=P[(i+1)%n];let e1x=b[0]-a[0],e1z=b[1]-a[1],e2x=c[0]-b[0],e2z=c[1]-b[1];const l1=Math.hypot(e1x,e1z)||1,l2=Math.hypot(e2x,e2z)||1;
      // CCW in x/z with z down → interior is to the right of the edge direction? use the signed area to choose
      const n1=[e1z/l1,-e1x/l1],n2=[e2z/l2,-e2x/l2];let mx=n1[0]+n2[0],mz=n1[1]+n2[1];const ml=Math.hypot(mx,mz)||1;mx/=ml;mz/=ml;const k=Math.min(3,1/Math.max(.3,mx*n1[0]+mz*n1[1]));o.push([b[0]-OUTS*mx*d*k,b[1]-OUTS*mz*d*k])}return o}
  function cap(G,P,y,col,uvS,hole){const v=P.map(q=>new THREE.Vector2(q[0],q[1]));let t;try{t=THREE.ShapeUtils.triangulateShape(v,hole?[hole.map(q=>new THREE.Vector2(q[0],q[1]))]:[])}catch(e){return}
    const all=hole?P.concat(hole):P;const k=G.p.length/3;for(const q of all)G.v(q[0],y,q[1],0,1,0,col,q[0]/uvS,q[1]/uvS);for(const f of t)G.tri(k+f[0],k+f[1],k+f[2])}
  // outward normal for edge a->b (polygon is counter-clockwise in x/z)
  let OUTS=1;
  {const b=BL.find(q=>q.P.length>3);if(b){const P=b.P,a=P[0],c=P[1],mx=(a[0]+c[0])/2,mz=(a[1]+c[1])/2,dx=c[0]-a[0],dz=c[1]-a[1],l=Math.hypot(dx,dz);if(pip(P,mx+dz/l*.05,mz-dx/l*.05))OUTS=-1}}
  const outN=(a,c)=>{const dx=c[0]-a[0],dz=c[1]-a[1],l=Math.hypot(dx,dz)||1;return[OUTS*dz/l,-OUTS*dx/l]};
  function hipRoof(G,r,y,col,ov){const[cx,cz,w,d,ang]=r,o=ov||.5,alongU=w>=d,W=(alongU?w:d)/2+o,Dd=(alongU?d:w)/2+o,rh=Math.min(w,d)*.36,rg=Math.max(0,W-Dd);
    const a2=ang+(alongU?0:PI/2),ca=Math.cos(a2),sa=Math.sin(a2),T=(u,yy,v)=>[cx+u*ca-v*sa,y+yy,cz+u*sa+v*ca];
    const c1=T(-W,0,-Dd),c2=T(W,0,-Dd),c3=T(W,0,Dd),c4=T(-W,0,Dd),r1=T(-rg,rh,0),r2=T(rg,rh,0);
    const tri=(A,Bp,Cp)=>{const ux=Bp[0]-A[0],uy=Bp[1]-A[1],uz=Bp[2]-A[2],vx=Cp[0]-A[0],vy=Cp[1]-A[1],vz=Cp[2]-A[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;let P=[A,Bp,Cp];if(ny<0){P=[A,Cp,Bp];nx=-nx;ny=-ny;nz=-nz}const l=Math.hypot(nx,ny,nz);
      const k=G.p.length/3;const ex=-nz,ez=nx,el=Math.hypot(ex,ez)||1;for(const q of P)G.v(q[0],q[1],q[2],nx/l,ny/l,nz/l,col,(q[0]*ex+q[2]*ez)/el/2.5,(q[1]-y)*.8);G.i.push(k,k+1,k+2)};
    tri(c1,c2,r2);tri(c1,r2,r1);tri(c3,c4,r1);tri(c3,r1,r2);tri(c4,c1,r1);tri(c2,c3,r2);
    // soffit
    const k=G.p.length/3,SC=C('#d9d4ca');for(const q of[c1,c2,c3,c4])G.v(q[0],q[1]-.02,q[2],0,-1,0,SC,0,0);G.i.push(k,k+1,k+2,k,k+2,k+3,k,k+2,k+1,k,k+3,k+2)}
  function polyRoof(G,P,A,y,col){const n=P.length,O=inset(P,-.45);let d=Math.max(1.4,Math.min(3.4,Math.sqrt(A)*.2)),I=inset(P,d);for(let t=0;t<5&&I.some(q=>!pip(P,q[0],q[1]));t++){d*=.7;I=inset(P,d)}const rh=(d+.45)*.55;col=col||WHITE;
    const tri=(A_,Bp,Cp)=>{const ux=Bp[0]-A_[0],uy=Bp[1]-A_[1],uz=Bp[2]-A_[2],vx=Cp[0]-A_[0],vy=Cp[1]-A_[1],vz=Cp[2]-A_[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;let Q=[A_,Bp,Cp];if(ny<0){Q=[A_,Cp,Bp];nx=-nx;ny=-ny;nz=-nz}const l=Math.hypot(nx,ny,nz)||1;
      const k=G.p.length/3,ex=-nz,ez=nx,el=Math.hypot(ex,ez)||1;for(const q of Q)G.v(q[0],q[1],q[2],nx/l,ny/l,nz/l,col,(q[0]*ex+q[2]*ez)/el/2.5,(q[1]-y)*.8);G.i.push(k,k+1,k+2)};
    for(let i=0;i<n;i++){const j=(i+1)%n,a=[O[i][0],y,O[i][1]],c=[O[j][0],y,O[j][1]],e=[I[j][0],y+rh,I[j][1]],f=[I[i][0],y+rh,I[i][1]];tri(a,c,e);tri(a,e,f)}
    cap(G,I,y+rh,col,2.5)}
/*@include src/eyshape.js*/PACK();/*@include src/eyapron.js*/  const PLINTH=C('#b8b0a0'),PARA=C('#efece5');
  const SIGNQ=[];
  for(const b of BL)if(b.k==='sports'&&b.n&&/קניון/.test(b.n))b.k='commercial';for(const b of BL){if(b.k!=='greenhouse'&&b.k!=='shed'&&b.k!=='industrial'){const S=schOf(b);if(S&&(b.k==='school'||b.k==='public'||b.k==='sports'||b.k==='house'||b.k==='commercial'))b.sch=S}}
  let KEEP=-1;const AISB=BL.filter(b=>b.sch&&b.sch.ais);
  for(const b of BL){const P=b.P,n=P.length;let gnd=1e9,flo=-1e9;for(const q of P){const y=meshY(q[0],q[1]);gnd=Math.min(gnd,y);flo=Math.max(flo,y)}if(b.i===1267){b.cust=2;b.fk='cust';b.gnd=gnd;b.base=meshY0(2806,-5720)+.17+4.45;b.top=b.base+9.9;b.wc=WHITE;b.sgf=0;{const dx=b.door[0],dz=b.door[1];let best=null,bd=1e9;for(let i=0;i<n;i++){const q=segD(dx,dz,P[i],P[(i+1)%n]);if(q[0]<bd){bd=q[0];best=i}}if(best!==null){const[nx,nz]=outN(P[best],P[(best+1)%n]);b.dn=[nx,nz];b.de=best}}collide(b,b.top,gnd);continue}if(b.i===1104){b.cust=3;b.fk='cust';b.strip=1;b.gnd=gnd;b.h=4.3;b.base=flo+.15;b.top=b.base+b.h;b.wc=WHITE;b.sgf=0;b.de=1;b.dn=outN(P[1],P[2]);collide(b,b.top+.45,gnd);continue}if(b.i===1115){b.cust=1;b.fk='cust';b.pit=[0,1,2,3].map(i=>P[i].slice());b.pitS=(meshY(P[0][0],P[0][1])+meshY(P[3][0],P[3][1]))/2+.05;b.pitY=b.pitS-3.4;window.__KPIT=(x,z)=>pip(b.pit,x,z);b.gnd=gnd;b.base=flo+.3;b.top=b.base+9.7;b.wc=WHITE;b.sgf=0;{const dx=b.door[0],dz=b.door[1];let best=null,bd=1e9;for(let i=0;i<n;i++){const q=segD(dx,dz,P[i],P[(i+1)%n]);if(q[0]<bd){bd=q[0];best=i}}if(best!==null){const a=P[best],c=P[(best+1)%n],[nx,nz]=outN(a,c);b.dn=[nx,nz];b.de=best;LIVE_ADD.push({x:b.cx,z:b.cz,w:b.rect?b.rect[2]:Math.sqrt(b.A),d:b.rect?b.rect[3]:Math.sqrt(b.A),y:GY(dx+nx*1.1,dz+nz*1.1),floors:2,style:4,kind:'office',k:'office',nx,nz,fx:dx,fz:dz,tx:dx+nx*1.1,tz:dz+nz*1.1,seed:Math.floor(hs(b.cx,b.cz)*1e6),ent:true,name:'המרכז של קרסו',ey:1})}}b.kGnd=gnd;continue}
    const RF=typeof EYRF!=='undefined'?EYRF[b.i]:0;let fk=facOf(b.o0?Object.assign({},b,b.o0):b);if(b.anx!==undefined&&KEEP<0)KEEP=S_;const HO=HADO[b.i],PX=b.anx!==undefined?BL.find(q=>q.i===b.anx):null;if(b.anx!==undefined&&(!PX||PX.cust||PX.hado||!PX.wc)){b.gnd=gnd;b.base=flo;b.top=flo;b.fk='cust';b.cust=1;continue}if(PX)fk=PX.fk;const SHR=HO?null:SHPR(b.i);if(HO&&HO.skip){b.gnd=gnd;b.base=flo;b.top=flo;b.fk='cust';b.cust=1;continue}if(HO){b.k=HO.k;b.h=HO.h;b.f=HO.f;fk=HO.fk;b.hado=HO;b.sch=null}
    const FT=!HO&&!PX&&EYFACT[b.i];if(FT){b.fact=FT;if(b.k==='commercial')b.k='house';if(FT.f){b.f=FT.f;b.h=FT.f*3.05+.15}if(FT.fk){fk=FT.fk;b.sch=null}}
    // v72: the real roof (aerial reference): red tiles keep a tiled style, flat roofs a flat one
    if(RF&&b.k==='house'&&!b.sch&&!PX&&!(FT&&FT.fk)){if((RF[0]===1||SHR&&!SHR.grey)&&(fk==='mod'||fk==='modw'))fk='res2';else if(RF[0]!==1&&!SHR&&fk==='tus')fk='stone'}
    const base=PX?PX.base:flo+(b.k==='greenhouse'||b.k==='shed'?.05:.15),top=base+b.h,wc=PX?PX.wc:b.hado?C(b.hado.c):FT&&FT.c?C(FT.c):C(pk(WALLC[fk]||WALLC.res));b.gnd=gnd;b.base=base;b.top=top;b.fk=fk;b.wc=wc;
    if(RF&&fk!=='ais'){if(RF[0]===1){const r=minRect(b.o0?b.o0.P:P);if((b.o0?b.o0.A:b.A)/r.A>.84&&Math.min(r.w,r.d)<26){b.roof=1;b.rect=[r.cx,r.cz,r.w,r.d,r.ang]}else b.roof=4}else b.roof=0}
    else{const want=fk==='tus'||fk==='old'||(fk==='ais'&&b.A>60&&b.i!==66),r=want||fk==='mod'||fk==='modw'?minRect(P):null;
      if(want&&b.roof!==1&&r&&b.A/r.A>(fk==='ais'?.7:.84)&&Math.min(r.w,r.d)<(fk==='ais'?40:17)){b.roof=1;b.rect=[b.cx+0*r.cx,b.cz,r.w,r.d,r.ang];b.rect[0]=r.cx;b.rect[1]=r.cz}
      if((fk==='mod'||fk==='modw')&&b.roof===1)b.roof=0}
    if(SHR&&fk!=='ais'&&!(b.sch&&b.sch.ais)){if(b.roof!==4)rnd();b.roof=5}   // rnd: every later house keeps the colours it had before v138
    const RC=typeof EYRC!=='undefined'?EYRC[b.i]:0;const rfC=RF&&RF[0]===3?C(0x56606a):RC&&RC[0]?C(RC[0]):RC?null:RF?C(RF[0]===2?RF[7]:RF[1]):null,rtC=RC&&RC[1]?C(RC[1]):RC?(RF&&(RF[0]===1||RF[0]===2)?C(RC[0]||0x9a7e6c):null):RF&&(RF[0]===1||RF[0]===2)?muteT(C(RF[1])):null;
    b.rtC=b.roof===5?(RC&&RC[1]&&!(SHR&&SHR.grey)?C(RC[1]):RC&&RC[0]?C(RC[0]):null):rtC;
    const aisCap=fk==='ais'&&b.roof!==1&&b.i!==66;
    const flat=b.roof!==1&&b.roof!==4&&b.roof!==5,para=!aisCap&&flat&&b.k!=='greenhouse'&&b.k!=='industrial'&&b.k!=='shed'&&b.k!=='sports'?.65:0;
    const shopGF=b.k==='commercial'||(b.k==='public'&&b.A>500&&hs(b.cx,1)<.4);b.sgf=shopGF;
    let maxL=0;if(fk==='mod')for(let i=0;i<n;i++)maxL=Math.max(maxL,Math.hypot(P[(i+1)%n][0]-P[i][0],P[(i+1)%n][1]-P[i][1]));
    for(let i=0;i<n;i++){const a=P[i],c=P[(i+1)%n],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<.05)continue;const[nx,nz]=outN(a,c);
      const fkE=fk!=='mod'?fk:L>=maxL*.8?'mod':hs(b.cx+i,b.cz)<.3?'modw':'modp';
      const bays=Math.max(0,Math.round(L/3.4)),u1=bays?bays:.04;
      // plinth (stone)
      const Gp=tb(b.cx,b.cz,'w_plain');Gp.quad([a[0],gnd-.4,a[1]],[c[0],gnd-.4,c[1]],[c[0],base,c[1]],[a[0],base,a[1]],nx,0,nz,PLINTH,[0,.95,L/3.4,.95,L/3.4,.99,0,.99]);
      if((shopGF||fk==='shop')&&L>4.5&&b.A<6000){const aw=[C('#2f6e9e'),C('#b8322a'),C('#2e7d4f'),C('#d9a12b'),C('#3b3f44')][Math.floor(hs(b.cx+i,b.cz)*5)];const ry=Math.atan2(nx,nz);
        {// v157: a sloping canvas under the name sign (it used to be a flat slab in front of it): striped cloth with a scalloped edge on folding arms
          const Ga=tb(b.cx,b.cz,'det'),W=L-.6,n=Math.max(4,Math.round(W/(SLD.LO?.46:.32))),tx=(c[0]-a[0])/L,tz=(c[1]-a[1])/L,y0=base+2.74,y1=base+2.34,dp=1.35,CR=C('#efe9da'),str=hs(b.cz,b.cx+i)<.7,s0=L/2-W/2,pt=(s,o,y)=>[a[0]+tx*s+nx*o,y,a[1]+tz*s+nz*o];
          for(let k=0;k<n;k++){const p=s0+W*k/n,q=s0+W*(k+1)/n,cc=str&&k%2?CR:aw;Ga.quad(pt(p,.03,y0),pt(q,.03,y0),pt(q,dp,y1),pt(p,dp,y1),nx*.28,.96,nz*.28,cc);Ga.quad(pt(p,.03,y0-.012),pt(p,dp,y1-.012),pt(q,dp,y1-.012),pt(q,.03,y0-.012),-nx*.28,-.96,-nz*.28,cc);
            const m=(p+q)/2,w=q-p;Ga.box(...pt(m,dp,y1-.17),w,.17,.014,ry,cc);if(!SLD.LO)Ga.box(...pt(m,dp,y1-.215),w*.62,.05,.014,ry,cc)}
          Ga.box(...pt(L/2,dp-.02,y1-.03),W,.045,.045,ry,C('#d9dcdd'));Ga.box(...pt(L/2,.07,y0-.05),W,.1,.1,ry,C('#d9dcdd'));
          for(let s=s0+.4;s<s0+W;s+=Math.max(1.5,(W-.8)/Math.max(1,Math.round((W-.8)/3))))Ga.box(...pt(s,dp/2,(y0+y1)/2-.12),.03,.03,dp*.98,ry,C('#b9bdbf'))}}
      if(shopGF&&b.h>4){const Gs=tb(b.cx,b.cz,'w_shop');Gs.quad([a[0],base,a[1]],[c[0],base,c[1]],[c[0],base+3.6,c[1]],[a[0],base+3.6,a[1]],nx,0,nz,wc,[0,0,u1,0,u1,1,0,1]);
        const G=tb(b.cx,b.cz,'w_'+fk),fl=(b.h-3.6)/3.05;G.quad([a[0],base+3.6,a[1]],[c[0],base+3.6,c[1]],[c[0],top,c[1]],[a[0],top,a[1]],nx,0,nz,wc,[0,0,u1,0,u1,fl,0,fl])}
      else{const G=tb(b.cx,b.cz,'w_'+fkE),fl=fk==='ind'||fk==='gh'?b.h/3.05:Math.max(1,Math.round(b.h/3.05))*(b.h/3.05)/Math.max(1,Math.round(b.h/3.05));
        G.quad([a[0],base,a[1]],[c[0],base,c[1]],[c[0],top,c[1]],[a[0],top,a[1]],nx,0,nz,wc,[0,0,u1,0,u1,fl,0,fl])}
      if(para){const G=tb(b.cx,b.cz,'w_plain');G.quad([a[0],top,a[1]],[c[0],top,c[1]],[c[0],top+para,c[1]],[a[0],top+para,a[1]],nx,0,nz,wc,[0,.15,L/3.4,.15,L/3.4,.6,0,.6])}}
    if(para){const I=inset(P,.22),G=tb(b.cx,b.cz,'w_plain');for(let i=0;i<n;i++){const a=I[i],c=I[(i+1)%n],[nx,nz]=outN(a,c);G.quad([c[0],top,c[1]],[a[0],top,a[1]],[a[0],top+para,a[1]],[c[0],top+para,c[1]],-nx,0,-nz,wc,[0,.2,.1,.2,.1,.5,0,.5]);
        const o=P[i],o2=P[(i+1)%n];G.quad([a[0],top+para,a[1]],[c[0],top+para,c[1]],[o2[0],top+para,o2[1]],[o[0],top+para,o[1]],0,1,0,PARA,[0,.3,.01,.3,.01,.31,0,.31])}
      {const pc=C(pk(['#d8d5cd','#cfcac0','#e2dfd8','#bdb8ad']));cap(tb(b.cx,b.cz,'roofF'),I,top+.02,rfC||pc,4)}
      if(RF&&RF[0]===2){const ca=Math.cos(RF[6]),sa=Math.sin(RF[6]);hipRoof(tb(b.cx,b.cz,'roofT'),[b.cx+RF[2],b.cz+RF[3],RF[4],RF[5],RF[6]],top+.02,rtC,.3)}}
    else if(aisCap){const O=inset(P,-1.4),G=tb(b.cx,b.cz,'roofF'),tc=C(pk(['#d6c4a0','#cfbd98','#dacaa8']));cap(G,O,top+.35,tc,3);const k0=G.p.length/3;
      for(let i=0;i<n;i++){const a=O[i],c=O[(i+1)%n],[nx,nz]=outN(a,c);tb(b.cx,b.cz,'det').quad([a[0],top+.05,a[1]],[c[0],top+.05,c[1]],[c[0],top+.4,c[1]],[a[0],top+.4,a[1]],nx,0,nz,C('#6b4a2e'))}
      {const Gd=tb(b.cx,b.cz,'det'),v=O.map(q=>new THREE.Vector2(q[0],q[1]));let t=[];try{t=THREE.ShapeUtils.triangulateShape(v,[])}catch(e){}const k=Gd.p.length/3,SC=C('#8a6a4a');
        for(const q of O)Gd.v(q[0],top+.04,q[1],0,-1,0,SC,0,0);for(const f of t){const p_=Gd.p,ax=p_[(k+f[0])*3],az=p_[(k+f[0])*3+2],cy=(p_[(k+f[1])*3+2]-az)*(p_[(k+f[2])*3]-ax)-(p_[(k+f[1])*3]-ax)*(p_[(k+f[2])*3+2]-az);if(cy>=0)Gd.i.push(k+f[0],k+f[2],k+f[1]);else Gd.i.push(k+f[0],k+f[1],k+f[2])}}}
    else if(b.roof===5)shapeRoof(b,SHR,top,RC&&RC[1]&&!SHR.grey?C(RC[1]):RC&&RC[0]?C(RC[0]):C(0x9a7e6c),rfC,wc);
    else if(b.roof===4){cap(tb(b.cx,b.cz,'roofF'),P,top,C('#9a958b'),4);polyRoof(tb(b.cx,b.cz,'roofT'),P,b.A,top,rtC)}
    else if(flat){const pc=C(pk(['#c9c6be','#b6b2a9','#d4d1c9']));cap(tb(b.cx,b.cz,b.k==='greenhouse'?'w_gh':'roofF'),P,top,b.k==='greenhouse'?WHITE:rfC||pc,4);if(RF&&RF[0]===2)hipRoof(tb(b.cx,b.cz,'roofT'),[b.cx+RF[2],b.cz+RF[3],RF[4],RF[5],RF[6]],top+.02,rtC,.3)}
    else{cap(tb(b.cx,b.cz,'roofF'),P,top,C('#9a958b'),4);hipRoof(tb(b.cx,b.cz,fk==='ais'?'roofF':'roofT'),b.rect,top,fk==='ais'?C(pk(['#d6c4a0','#cfbd98','#dacaa8'])):fk==='old'?C(pk(['#f4e0d4','#e9d0c0','#ffffff'])):(c=>rtC||c)(C(pk(['#ffffff','#f1e2db','#e8dccf','#f6ece6','#d9c7c0']))),fk==='ais'?1.6:fk==='tus'?.75:.5)}
    // roof gear: Israeli solar water heaters (דוד שמש), black water tanks, AC compressors on the walls
    if(flat&&!PX&&(b.k==='house'||b.k==='apartments'||b.k==='kindergarten')){const ns=b.k==='apartments'?Math.min(8,Math.round(b.A/90)):1+(hs(b.cx,b.cz*.3)<.3?1:0);
      for(let s=0;s<ns;s++){const t=(s+.5)/ns,q=P[Math.floor(t*n)%n],x=b.cx+(q[0]-b.cx)*.45,z=b.cz+(q[1]-b.cz)*.45;SOL.push([x,top+.02,z])}
      if(hs(b.cz,b.cx)<.25)TANKS.push([b.cx+(P[0][0]-b.cx)*.3,top+.02,b.cz+(P[0][1]-b.cz)*.3])}
    if(b.k!=='greenhouse'&&b.k!=='shed'&&!PX){const na=b.k==='apartments'?Math.min(14,Math.round(b.A/40)):b.k==='house'?1+Math.floor(hs(b.cx*.7,b.cz)*2.6):2;
      for(let s=0;s<na;s++){const i=Math.floor(hs(b.cx+s*3.1,b.cz-s)*n),a=P[i],c=P[(i+1)%n],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<2.5)continue;const[nx,nz]=outN(a,c),t=.2+.6*hs(s,b.cx),f=Math.floor(hs(b.cz,s)*Math.max(1,Math.round(b.h/3.05)));
        ACS.push([a[0]+(c[0]-a[0])*t+nx*.2,base+f*3.05+.45,a[1]+(c[1]-a[1])*t+nz*.2,Math.atan2(nx,nz),1])}}
    // balconies on apartment blocks
    if(b.k==='apartments'){const fl=Math.round(b.h/3.05);for(let i=0;i<n;i++){const a=P[i],c=P[(i+1)%n],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<9)continue;const[nx,nz]=outN(a,c),ry=Math.atan2(nx,nz),bays=Math.round(L/3.4);
        for(let k=0;k<bays;k+=2){const t=(k+1)/bays,x=a[0]+(c[0]-a[0])*t,z=a[1]+(c[1]-a[1])*t;for(let f=1;f<fl;f++){const y=base+f*3.05,G=tb(x,z,'det');G.box(x+nx*.75,y-.12,z+nz*.75,Math.min(6.4,L/bays*2-.4),.16,1.5,ry,C('#e8e5de'));
            G.box(x+nx*1.47,y+.04,z+nz*1.47,Math.min(6.4,L/bays*2-.4),1.0,.06,ry,C('#dcdad4'))}}}}
    // door
    if(!PX){const dx=b.door[0],dz=b.door[1];let best=null,bd=1e9;for(let i=0;i<n;i++){const q=segD(dx,dz,P[i],P[(i+1)%n]);if(q[0]<bd){bd=q[0];best=i}}
      if(best!==null){const a=P[best],c=P[(best+1)%n],[nx,nz]=outN(a,c);b.dn=[nx,nz];b.de=best;const kind=b.k;
        if(!b.pit&&kind!=='greenhouse'&&kind!=='shed'&&kind!=='industrial'){DOORL.push([dx+nx*.03,base,dz+nz*.03,Math.atan2(nx,nz),kind==='school'||kind==='public'||kind==='commercial'||kind==='sports'?1:0,doorCol(b)]);
          const k=kind==='house'||kind==='kindergarten'?'house':kind==='apartments'?'home':'office';
          LIVE_ADD.push({x:b.cx,z:b.cz,w:b.rect?b.rect[2]:Math.sqrt(b.A),d:b.rect?b.rect[3]:Math.sqrt(b.A),y:GY(dx+nx*1.1,dz+nz*1.1),floors:Math.max(1,Math.round(b.h/3.05)),style:k==='office'?4:1,kind:k,k,
            nx,nz,fx:dx,fz:dz,tx:dx+nx*1.1,tz:dz+nz*1.1,seed:Math.floor(hs(b.cx,b.cz)*1e6),ent:true,name:b.n||undefined,ey:1,bi:b.i,inp:window.__MIN||b.cust?0:b.k==='house'&&b.A>35&&b.A<650&&b.h<11.5?1:b.k==='apartments'&&b.A>60&&b.A<1800&&b.h<44?2:0})}}}
    {const n0=OBB.length;collide(b,top+para+(b.roof===1||b.roof===4||b.roof===5?3:0),gnd);for(let q=n0;q<OBB.length;q++)OBB[q].bi=b.i}}
  if(KEEP>=0)S_=KEEP;
PACK();/*@include src/ext/eybiz.js*//*@include src/eyuser.js*/  if(BL[1267])BL[1267].n='קניון ההדרים';
  const EYBIZB=new Set(EYBIZ.S.map(s=>s[0]));window.__EYBIZ=EYBIZ;
  // shop / institution signs on the facade facing the street (real names)
  const SIGNS=[];{const seen=new Set();for(const s of D.S){const b=BL[s[0]];if(!b||b.de===undefined)continue;if(s[0]===1115||s[0]===1267||EYBIZB.has(s[0]))continue;const key=s[0]+'|'+s[1];if(seen.has(key))continue;seen.add(key);SIGNS.push({b,t:NM[s[1]],cat:s[2]||''})}
    for(const b of BL)if(b.n&&b.i!==1115&&b.i!==1267&&!EYBIZB.has(b.i)&&(b.k==='school'||b.k==='public'||b.k==='commercial'||b.k==='sports')&&!SIGNS.some(q=>q.b===b))SIGNS.push({b,t:b.n,cat:b.k})}
  {const CW=512,CH=96,COLS=4,ROWS=21,per=COLS*ROWS,atl=[];const nA=Math.ceil(SIGNS.length/per);
    const pal=c=>/school|education|learning|kinder|preschool|school/.test(c)?['#1c4f8a','#fff']:/restaurant|eatery|cafe|coffee|bar|food|bakery/.test(c)?['#7a2a1d','#ffe9c7']:/store|shop|boutique|mall|shopping/.test(c)?['#1f1f22','#ffffff']:/health|clinic|dental|medical|pharm/.test(c)?['#ffffff','#1d6b3a']:/gym|fitness|sport/.test(c)?['#f2c230','#1d1d1d']:['#f4f2ec','#24507a'];
    for(let a=0;a<nA;a++){const c=cvs(CW*COLS,CH*ROWS);atl.push(c)}
    SIGNS.forEach((S,i)=>{const a=Math.floor(i/per),k=i%per,c=atl[a],g=c.getContext('2d'),x=(k%COLS)*CW,y=Math.floor(k/COLS)*CH,[bg,fg]=pal(S.cat);g.fillStyle=bg;g.fillRect(x,y,CW,CH);g.strokeStyle=fg;g.lineWidth=4;g.strokeRect(x+5,y+5,CW-10,CH-10);
      g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.direction='rtl';let fs=58;g.font=`bold ${fs}px Arial, sans-serif`;while(g.measureText(S.t).width>CW-30&&fs>18){fs-=3;g.font=`bold ${fs}px Arial, sans-serif`}g.fillText(S.t,x+CW/2,y+CH/2+2);S.a=a;S.uv=[x/(CW*COLS),y/(CH*ROWS),(x+CW)/(CW*COLS),(y+CH)/(CH*ROWS)]});
    const mats=atl.map(c=>{const t=ctex(c);t.flipY=false;return new THREE.MeshStandardMaterial({map:t,roughness:.5,envMapIntensity:.4,emissive:C('#000000')})});
    const GS=atl.map(()=>new GB());
    for(const S of SIGNS){const b=S.b,P=b.P,i=b.de,a=P[i],c=P[(i+1)%P.length],L=Math.hypot(c[0]-a[0],c[1]-a[1]),[nx,nz]=b.dn,dx=(c[0]-a[0])/L,dz=(c[1]-a[1])/L;
      const w=Math.min(L-.6,Math.max(3,S.t.length*.42)),h=w*CH/CW*1.15,dp=segD(b.door[0],b.door[1],a,c),t=Math.max(w/2+.2,Math.min(L-w/2-.2,Math.hypot(dp[1]-a[0],dp[2]-a[1]))),mx=a[0]+dx*t+nx*.1,mz=a[1]+dz*t+nz*.1,y=b.base+(b.h>4?3.15:Math.max(2.4,b.h-.2)-h/2);
      if(w<1.5)continue;const G=GS[S.a],U=S.uv,sx=-dx*OUTS,sz=-dz*OUTS;
      // text reads left-to-right when facing the wall from outside
      const p1=[mx+sx*w/2,y,mz+sz*w/2],p2=[mx-sx*w/2,y,mz-sz*w/2];G.quad([p2[0],y,p2[2]],[p1[0],y,p1[2]],[p1[0],y+h,p1[2]],[p2[0],y+h,p2[2]],nx,0,nz,WHITE,[U[0],U[3],U[2],U[3],U[2],U[1],U[0],U[1]]);
      tb(mx,mz,'det').box(mx-nx*.04,y-.06,mz-nz*.04,w+.16,h+.12,.1,Math.atan2(nx,nz),C('#3a3d40'))}
    GS.forEach((G,a)=>{if(!G.p.length)return;const m=new THREE.Mesh(G.geo(),mats[a]);m.castShadow=false;m.receiveShadow=true;scene.add(m);DET.push(m)})}
  // ---------------------------------------------------------------- garden walls, hedges and gates along the sidewalks
  // v91: what the KartaView street photos show on each side (reference only; labelled by eye): [x,z,dx,dz,left,right,cypress side,dist from centre]
  const KVL=[[2619.4,-6700.4,-0.874,-0.485,"","S","",1050],[2604.2,-6708.8,-0.893,-0.449,"O","S","",1054],[2588.4,-6716.7,-0.902,-0.433,"O","Sr","",1057],[2572.4,-6724.3,-0.905,-0.426,"O","O","",1060],[2556.8,-6731.7,-0.886,-0.464,"P","","r",1063],[2541.1,-6739.9,-0.894,-0.447,"P","","r",1067],[2513.1,-6753.8,-0.901,-0.434,"Ph","H","r",1075],[2500.8,-6759.7,-0.894,-0.447,"H","","r",1079],[2488.6,-6765.8,-0.897,-0.441,"S","","r",1082],[2667.5,-6718.8,-0.456,0.890,"H","H","",1083],[2466.9,-6776.3,-0.897,-0.442,"P","","r",1089],[2449.3,-6785.0,-0.897,-0.443,"P","O","",1095],[2681.1,-6747.2,-0.430,0.903,"P","O","",1114],[2372.9,-6827.6,-0.999,-0.036,"","","r",1130],[2688.1,-6762.8,-0.410,0.912,"S","O","",1131],[2343.7,-6830.8,-0.932,-0.362,"","A","",1132],[2330.8,-6835.8,-0.815,-0.580,"","W","",1136],[3196.8,-6401.0,-0.154,0.988,"","O","",1138],[2396.6,-6835.7,-0.867,0.498,"","","r",1140],[2320.1,-6843.3,-0.678,-0.735,"P","A","",1144],[2402.9,-6842.9,-0.657,0.754,"","","r",1148],[2312.2,-6851.9,-0.678,-0.735,"P","A","",1152],[2700.1,-6788.7,-0.435,0.900,"P","O","",1160],[2292.8,-6871.2,-0.641,-0.768,"A","","",1171],[2285.3,-6880.1,-0.629,-0.777,"P","W","",1180],[2716.4,-6820.7,-0.456,0.890,"A","","",1196],[2263.1,-6907.6,-0.618,-0.786,"","H","l",1208],[2729.6,-6847.9,-0.437,0.899,"O","","",1226],[2247.0,-6927.7,-0.600,-0.800,"","P","",1229],[2236.5,-6941.6,-0.628,-0.778,"","P","",1243]];
  // v95: the right-hand side of רחוב העצמאות from Amit's bus ride (אולם רלף קליין → הדסים), one label per 3 s of video, mapped along the route (reference only)
  const BUSL=[[1912.2,-5411.5,0.997,0.073,"","S","",1],[1930.9,-5410.1,0.997,0.073,"","S","",2],[1949.7,-5408.8,0.997,0.073,"","S","",3],[1968.4,-5407.0,0.985,0.171,"","S","",4],[1986.6,-5402.7,0.95,0.312,"","S","",5],[2003.1,-5393.8,0.915,0.403,"","B","",6],[2019.3,-5398.1,0.61,-0.793,"","B","",7],[2028.2,-5414.6,0.433,-0.901,"","B","",8],[2036.3,-5431.5,0.433,-0.901,"","P","",9],[2045.4,-5448.0,0.531,-0.847,"","O","",10],[2055.4,-5463.9,0.514,-0.857,"","S","",11],[2063.9,-5480.6,0.437,-0.9,"","S","",12],[2072.1,-5497.5,0.437,-0.9,"","S","",13],[2080.3,-5514.4,0.437,-0.9,"","O","",14],[2088.6,-5531.4,0.437,-0.9,"","P","",15],[2096.8,-5548.3,0.437,-0.9,"","P","",16],[2105.0,-5565.2,0.44,-0.898,"","H","",17],[2113.3,-5582.0,0.44,-0.898,"","O","",18],[2121.5,-5598.9,0.44,-0.898,"","O","",19],[2129.8,-5615.8,0.44,-0.898,"","H","",20],[2138.1,-5632.7,0.44,-0.898,"","H","",21],[2146.4,-5649.5,0.44,-0.898,"","H","",22],[2154.6,-5666.4,0.439,-0.898,"","O","",23],[2162.9,-5683.3,0.439,-0.898,"","O","",24],[2171.2,-5700.2,0.439,-0.898,"","W","",25],[2179.4,-5717.1,0.439,-0.898,"","H","",26],[2187.7,-5733.9,0.434,-0.901,"","H","",27],[2195.9,-5750.9,0.434,-0.901,"","O","",28],[2204.1,-5767.8,0.434,-0.901,"","O","",29],[2213.6,-5783.8,0.632,-0.775,"","O","",30],[2227.3,-5796.2,0.275,-0.962,"","O","",31],[2227.7,-5814.1,0.257,-0.966,"","O","",32],[2232.0,-5827.0,0.339,-0.941,"","O","",33],[2235.9,-5836.1,0.438,-0.899,"","O","",34],[2240.2,-5845.0,0.438,-0.899,"","O","",35],[2244.6,-5853.9,0.438,-0.899,"","O","",36],[2248.9,-5862.8,0.438,-0.899,"","O","",37],[2253.2,-5871.7,0.438,-0.899,"","O","",38],[2257.6,-5880.6,0.438,-0.899,"","O","",39],[2261.9,-5889.4,0.438,-0.899,"","O","",40],[2266.2,-5898.3,0.438,-0.899,"","O","",41],[2270.6,-5907.2,0.438,-0.899,"","O","",42],[2274.9,-5916.1,0.438,-0.899,"","O","",43],[2279.3,-5925.0,0.438,-0.899,"","BR","",44],[2283.6,-5933.9,0.438,-0.899,"","Pr","",45],[2287.9,-5942.8,0.438,-0.899,"","O","",46],[2292.3,-5951.7,0.438,-0.899,"","O","",47],[2296.6,-5960.6,0.438,-0.899,"","O","",48],[2300.9,-5969.5,0.438,-0.899,"","O","",49],[2305.3,-5978.4,0.438,-0.899,"","O","",50],[2309.7,-5987.2,0.45,-0.893,"","O","",51],[2314.1,-5996.1,0.45,-0.893,"","O","",52],[2318.6,-6004.9,0.45,-0.893,"","O","",53],[2323.0,-6013.7,0.45,-0.893,"","O","",54],[2327.5,-6022.6,0.45,-0.893,"","O","",55],[2331.9,-6031.4,0.45,-0.893,"","O","",56],[2336.4,-6040.2,0.45,-0.893,"","O","",57],[2340.6,-6049.2,0.412,-0.911,"","O","",58],[2345.0,-6058.1,0.456,-0.89,"","O","",59],[2349.5,-6066.9,0.456,-0.89,"","O","",60],[2354.0,-6075.7,0.456,-0.89,"","B","",61],[2358.5,-6084.5,0.456,-0.89,"","B","",62],[2363.0,-6093.3,0.456,-0.89,"","B","",63],[2367.5,-6102.1,0.444,-0.896,"","B","",64],[2371.9,-6111.0,0.444,-0.896,"","B","",65],[2376.3,-6119.8,0.444,-0.896,"","B","",66],[2380.7,-6128.7,0.444,-0.896,"","B","",67],[2385.0,-6137.6,0.444,-0.896,"","B","",68],[2389.4,-6146.4,0.444,-0.896,"","B","",69],[2393.8,-6155.3,0.427,-0.904,"","B","",70],[2398.0,-6164.3,0.427,-0.904,"","B","",71],[2402.2,-6173.2,0.427,-0.904,"","B","",72],[2406.4,-6182.1,0.427,-0.904,"","B","",73],[2410.7,-6191.1,0.427,-0.904,"","B","",74],[2414.9,-6200.0,0.427,-0.904,"","B","",75],[2419.1,-6209.0,0.428,-0.904,"","B","",76],[2423.4,-6217.9,0.428,-0.904,"","B","",77],[2427.6,-6226.9,0.428,-0.904,"","B","",78],[2431.8,-6235.8,0.428,-0.904,"","C","",79],[2436.1,-6244.7,0.428,-0.904,"","Ph","",80],[2440.3,-6253.7,0.428,-0.904,"","Ph","",81],[2444.5,-6262.6,0.432,-0.902,"","Ph","",82],[2448.8,-6271.5,0.432,-0.902,"","Ph","",83],[2453.1,-6280.5,0.432,-0.902,"","Ph","",84],[2457.4,-6289.4,0.432,-0.902,"","Ph","",85],[2461.6,-6298.3,0.432,-0.902,"","Ph","",86],[2465.9,-6307.2,0.432,-0.902,"","O","",87],[2470.2,-6316.2,0.432,-0.902,"","Ph","",88],[2474.4,-6325.1,0.432,-0.902,"","Ph","",89],[2478.7,-6334.0,0.437,-0.899,"","H","",90],[2483.1,-6342.9,0.437,-0.899,"","Wh","",91],[2487.4,-6351.8,0.437,-0.899,"","Wh","",92],[2491.7,-6360.7,0.437,-0.899,"","Wh","",93],[2496.0,-6369.6,0.437,-0.899,"","Wh","",94],[2500.4,-6378.5,0.437,-0.899,"","Wh","",95],[2504.7,-6387.4,0.437,-0.899,"","Wh","",96],[2509.0,-6396.3,0.437,-0.899,"","H","",97],[2513.3,-6405.2,0.437,-0.899,"","H","",98],[2517.7,-6414.1,0.437,-0.899,"","H","",99],[2522.0,-6423.0,0.437,-0.899,"","H","",100],[2526.3,-6431.9,0.437,-0.899,"","H","",101],[2530.6,-6440.8,0.437,-0.899,"","H","",102],[2534.9,-6449.7,0.437,-0.899,"","H","",103],[2539.3,-6458.6,0.437,-0.899,"","H","",104],[2543.6,-6467.5,0.437,-0.899,"","O","",105],[2547.9,-6476.4,0.448,-0.894,"","O","",106],[2552.4,-6485.2,0.448,-0.894,"","O","",107],[2556.8,-6494.0,0.448,-0.894,"","O","",108],[2561.2,-6502.9,0.448,-0.894,"","O","",109],[2565.7,-6511.7,0.448,-0.894,"","O","",110],[2570.1,-6520.6,0.448,-0.894,"","O","",111],[2574.5,-6529.4,0.448,-0.894,"","O","",112],[2579.0,-6538.3,0.448,-0.894,"","H","",113],[2583.4,-6547.1,0.448,-0.894,"","H","",114],[2587.8,-6555.9,0.448,-0.894,"","H","",115],[2592.3,-6564.8,0.448,-0.894,"","H","",116],[2596.7,-6573.6,0.448,-0.894,"","P","",117],[2601.1,-6582.5,0.448,-0.894,"","Pr","",118],[2605.6,-6591.3,0.448,-0.894,"","P","",119],[2610.0,-6600.2,0.448,-0.894,"","P","",120],[2614.4,-6609.0,0.448,-0.894,"","P","",121],[2618.9,-6617.8,0.448,-0.894,"","H","",122],[2623.3,-6626.7,0.448,-0.894,"","Wh","",123],[2627.0,-6635.8,0.22,-0.975,"","Wh","",124],[2629.1,-6645.5,0.16,-0.987,"","Wh","",125],[2631.2,-6655.1,0.326,-0.945,"","Wh","",126],[2634.8,-6664.3,0.404,-0.915,"","F","",127],[2639.6,-6672.9,0.997,-0.071,"","F","",128],[2647.9,-6677.7,0.653,-0.757,"","Pr","",129],[2650.9,-6686.8,0.483,-0.876,"","P","",130],[2655.7,-6695.5,0.483,-0.876,"","A","",131],[2660.5,-6704.2,0.483,-0.876,"","G","",132],[2664.9,-6713.0,0.442,-0.897,"","F","",133],[2669.3,-6721.9,0.442,-0.897,"","F","",134],[2673.7,-6730.7,0.442,-0.897,"","F","",135],[2678.1,-6739.6,0.442,-0.897,"","F","",136],[2682.4,-6748.5,0.442,-0.897,"","H","",137],[2686.8,-6757.4,0.442,-0.897,"","P","",138],[2691.2,-6766.2,0.442,-0.897,"","O","",139],[2695.6,-6775.1,0.442,-0.897,"","O","",140],[2699.9,-6784.0,0.442,-0.897,"","C","",141],[2704.3,-6792.9,0.442,-0.897,"","C","",142],[2708.5,-6801.8,0.418,-0.908,"","C","",143],[2712.7,-6810.8,0.446,-0.895,"","C","",144],[2717.1,-6819.6,0.446,-0.895,"","C","",145],[2721.5,-6828.5,0.446,-0.895,"","O","",146],[2725.9,-6837.3,0.446,-0.895,"","G","",147],[2730.4,-6846.2,0.446,-0.895,"","G","",148],[2734.8,-6855.0,0.446,-0.895,"","K","",149],[2739.2,-6863.9,0.446,-0.895,"","K","",150],[2743.6,-6872.7,0.446,-0.895,"","O","",151],[2750.0,-6885.7,0.446,-0.895,"","O","",152],[2761.2,-6908.0,0.446,-0.895,"","O","",153],[2772.4,-6930.4,0.446,-0.895,"","O","",154],[2783.5,-6952.8,0.446,-0.895,"","O","",155],[2794.7,-6975.1,0.446,-0.895,"","O","",156],[2806.2,-6997.3,0.471,-0.882,"","O","",157],[2815.3,-7020.3,0.285,-0.958,"","O","",158],[2820.1,-7044.3,0.107,-0.994,"","G","",159],[2835.9,-7062.8,0.595,-0.804,"","G","",160],[2848.6,-7084.3,0.418,-0.909,"","O","",161],[2859.0,-7107.0,0.418,-0.909,"","K","",162],[2869.4,-7129.7,0.418,-0.909,"","O","",163],[2879.8,-7152.4,0.4,-0.916,"","O","",164],[2887.5,-7176.2,0.137,-0.991,"","O","",165],[2890.0,-7201.0,0.092,-0.996,"","O","",166],[2889.9,-7226.0,-0.013,-1.0,"","O","",167],[2889.6,-7251.0,-0.013,-1.0,"","O","",168]];for(const q of BUSL)q[8]=1;KVL.push(...BUSL);
  // v108: Amit's walk along רחוב העצמאות (IMG_0889..0896: from a bit after ביה״ס בית אבי, past המייסדים, to מעלה הרתמים), one label per 4 s of video
  //  mapped along the walked route (reference only). They replace the bus-ride labels on the same stretch. T = stepped concrete-block retaining wall.
  {const WALKL=window.__WALKL;for(let i=KVL.length-1;i>=0;i--){const q=KVL[i];if(q[8]&&WALKL.some(w=>Math.hypot(w[0]-q[0],w[1]-q[1])<14))KVL.splice(i,1)}KVL.push(...WALKL)}
  KVL.push(...EYKV2);
  const GTC={P:0,S:1,H:2,Pr:3,W:4,Ph:5,A:6,Sr:7,B:10,F:11,Wh:12,C:13,G:14,K:15,BR:16,T:17,Ag:21,Aw:22,Pw:23},FORCE=new Set(['B','F','Wh','C','G','K','BR','T']);
  // label of the boundary at (x,z): nearest photo within 30 m, side from its heading
  function kvLab(x,z,dx,dz){if(IRIN(x,z)){if(irMain(x,z)<16)return 'Aw';const h=hs(Math.round(x/9),Math.round(z/9));return h<.6?'Ag':h<.84?'Pw':'Pr'}let best=null,bd=900;for(const q of KVL){const ex=x-q[0],ez=z-q[1],d=ex*ex+ez*ez;if(d>=bd)continue;if(q[8]&&(dx===undefined||Math.abs(dx*q[2]+dz*q[3])<.85))continue;const s=(ex*-q[3]+ez*q[2])>0?q[5]:q[4];if(!s)continue;bd=d;best=s}kvLab.d=Math.sqrt(bd);return best}
  const HQW=[];// v76: hedges are real bushes (leafy instanced shrubs), not flat green boxes
  {const DG=new Map(),dk=(x,z)=>Math.floor(x/10)*100000+Math.floor(z/10);for(const b of BL){if(b.anx!==undefined)continue;const k=dk(b.door[0],b.door[1]);if(!DG.has(k))DG.set(k,[]);DG.get(k).push(b)}
    const GATED=new Set(),gateDoor=(x,z,dx,dz,nx,nz)=>{if(HADIN(x,z))return null;for(let a=-3;a<=3;a++)for(let c=-3;c<=3;c++){const L=DG.get(dk(x+a*10,z+c*10));if(L)for(const b of L){if(b.k==='industrial'||b.k==='greenhouse'||GATED.has(b))continue;
        const ex=b.door[0]-x,ez=b.door[1]-z,al=ex*dx+ez*dz,pp=ex*nx+ez*nz;if(pp<.3||pp>28||Math.abs(al)>STEP*.5)continue;if(b.dn&&b.dn[0]*nx+b.dn[1]*nz>-.2)continue;GATED.add(b);return b}}return null};
    const nearDoor=(x,z,r)=>{for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){const L=DG.get(dk(x+a*10,z+c*10));if(L)for(const b of L){if(b.k==='house'||b.k==='kindergarten'||b.k==='apartments'){const dx=b.door[0]-x,dz=b.door[1]-z;if(dx*dx+dz*dz<r*r)return b}}}return null};
    // v81 boundary types seen on Even Yehuda streets: P plaster wall, S Jerusalem stone; cap = coping; rail/slat = metal railing or wood/aluminium slats on a plinth; hedge = bushes behind
    const NGT0=10,GT=[{w:'P',h:1.1,cap:1},{w:'S',h:.95,cap:1,hedge:1},{hedge:2},{w:'P',h:.55,cap:1,rail:.95},{w:'S',h:.42,slat:1.25,wood:1},{w:'P',h:.8,cap:1,hedge:1},{w:'S',h:.5,slat:1.1},{w:'S',h:.7,cap:1,rail:.75},{w:'S',h:.22,rail:1.25},{w:'P',h:.45,slat:1.3,wood:1},
      // v95 (bus video): tall sand block wall, fieldstone base with white plaster top, white slats on stone, construction hoarding, green shade-cloth fence, black steel fence on a white plinth, brick wall with rail
      {w:'P',h:1.75,cap:1,col:'#d6c29c'},{w:'S',h:1.1,cap:0,up:.85,col:'#a2959f'/* measured: photo 160 fieldstone 206,183,159 */},{w:'S',h:.5,slat:1.2,rcol:'#f1f1ec'},{w:'P',h:2.3,col:'#e6e7e3',hoard:1},{w:'P',h:.12,slat:1.75,rcol:'#2f8a42'},{w:'P',h:.6,cap:1,rail:1.3,col:'#f2f1ec',rcol:'#1e2022'},{w:'P',h:.7,cap:1,rail:.9,col:'#9c4f39',rcol:'#3a3e42'},
      // v108 (walk video): stepped grey concrete-block retaining wall with planting on the ledges and a steel railing on top
      {w:'S',h:.45,terr:1,rail:1.0,col:'#a9a59b',rcol:'#c9ccce'},
      // v126: fences where a fence belongs (rear plots on open land, yards): galvanised / green welded mesh on a low kerb, dark bar fence on a low kerb
      {w:'S',h:.25,cap:1,mesh:1.55,rcol:'#8e989c'},{w:'S',h:.25,cap:1,mesh:1.45,rcol:'#3f5a48'},{w:'S',h:.3,cap:1,rail:1.35,rcol:'#2b2f32'},
      // v130 (אירוס הארגמן videos): low white wall + grey horizontal aluminium slats, the main-road wall (white plaster + pale panels), tall white wall
      {w:'P',h:.75,cap:1,slat:1.05,col:'#f0efea',rcol:'#b3b9bd'},{w:'P',h:1.35,cap:1,slat:.9,col:'#efeee9',rcol:'#b8bfc3'},{w:'P',h:1.65,cap:1,col:'#efeee9'}];
    const PLC=['#f2eee6','#e9e3d5','#f4f1ea','#e3d9c6','#dcd7cd','#efe6d2','#e8e4dc'].map(C),STC=['#ffffff','#f3ede2','#e9e1d2'].map(C),RLC=['#26292b','#383c40','#e7e7e2','#2f4436','#4a4f53'].map(C),WDC=['#8a5a36','#6e4528','#a5764c','#5a3a26','#b48a5c','#8d8071'].map(C)/* ipe, walnut stain, cedar, dark ipe, new pine, weathered pine */,ALC=['#34383b','#4a4e51','#d9d9d4'].map(C);
    const STEP=LITE?3.2:2.2;let nW=0,nKV=0,nRW=0;const HB=window.__MT0!=='1';const GWR=window.__EYGW=[];
PACK();/*@include src/eylotw.js*/
    for(const R of ROADS){if(!SIDEW.has(R.cls))continue;const off=R.w/2+2.3+.16;
      for(const sg of[-1,1]){let run=-1,typ=0,cW=null,cR=null,cS=null,seg=0,lastE=null;
        // v126: a post / pillar where a fenced run ends, so railings and slats never stop in mid-air
        const capEnd=()=>{if(!lastE)return;const[ex,ez,ey,T,c,ry,ys]=lastE;lastE=null;const top=T.h+(T.cap?.07:0)+(T.rail||T.slat||T.mesh||0);if(T.slat){tb(ex,ez,'gwS').box(ex,ys-.3,ez,.4,top+.12+ey-ys+.3,.4,ry,STC[1]);tb(ex,ez,'gwS').box(ex,ey+top+.12,ez,.48,.08,.48,ry,STC[1])}else if(T.rail||T.mesh)tb(ex,ez,'det').box(ex,ey,ez,.07,top,.07,ry,c)};
        for(let i=0;i<R.P.length-1;i++){const a=R.P[i],c=R.P[i+1],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<.5)continue;const dx=(c[0]-a[0])/L,dz=(c[1]-a[1])/L,nx=-dz*sg,nz=dx*sg;
          for(let t=STEP/2;t<L;t+=STEP){let o_=R.w/2-1;{const bx=a[0]+dx*t,bz=a[1]+dz*t;while(o_<R.w/2+7&&(mask(bx+nx*o_,bz+nz*o_)&3))o_+=.25;o_=o_>=R.w/2+7?off:o_+.18}const x=a[0]+dx*t+nx*o_,z=a[1]+dz*t+nz*o_;
            if(lotNear(x,z)||IRIN(x,z)){capEnd();run=-1;continue}// v123: this stretch belongs to a plot wall (v130: אירוס הארגמן builds its own)
            let ok=!(mask(x,z)&13)&&!(mask(x-nx*.6,z-nz*.6)&1)&&!(mask(x+nx*.8,z+nz*.8)&9);const lf=ok?kvLab(x,z,dx,dz):null,frc=FORCE.has(lf)||!!lf&&lf!=='O'&&kvLab.d<19;if(!frc)ok=ok&&inTown(x,z);
            const nb_=ok&&!frc?nearB(x+nx*6,z+nz*6,16):null;if(ok&&!frc&&(!nb_||nb_.k==='industrial'||nb_.k==='greenhouse'||nb_.k==='school'||nb_.k==='commercial'||EYBIZB.has(nb_.i)))ok=false;
            const gate=ok&&gateDoor(x,z,dx,dz,nx,nz);if(gate)(window.__EYGATE=window.__EYGATE||[]).push(x,z);
            if(ok&&gate){{ok=false;// v83: a gate in front of every front door, standing open into the yard (walls and fences are solid now)
                const y=meshY(x,z)+.15,h2=STEP/2-.2,G=tb(x,z,'gwS');for(const s of[-1,1]){const px=x+dx*s*(h2+.18),pz=z+dz*s*(h2+.18);G.box(px,y-.25,pz,.36,1.75,.36,0,STC[0]);G.box(px,y+1.5,pz,.44,.08,.44,0,STC[1])}
                {const ys2=meshY0(x-nx*.35,z-nz*.35)+.02,yl2=meshY(x+nx*.6,z+nz*.6),dh=yl2-ys2;if(dh>.14&&!(mask(x+nx*.6,z+nz*.6)&3)){const n=Math.min(6,Math.ceil(dh/.17)),rs=dh/n,ry0=Math.atan2(nx,nz);for(let k=0;k<n;k++)G.box(x-nx*(k*.3-.15),ys2-.2,z-nz*(k*.3-.15),2*h2-.1,dh-k*rs+.2,.3,ry0,STC[1])}}// v108: steps up from the sidewalk into a raised garden
                {const hx=x-dx*h2,hz=z-dz*h2,L2=2*h2,ox=dx*.34+nx*.94,oz=dz*.34+nz*.94;panel('rail',hx,hz,hx+ox*L2,hz+oz*L2,y+.04,1.35,run>=0&&cR?cR:RLC[0],1.2)}
                for(const s of[-1,1]){if(!inPv(x+dx*s*(h2+.18),z+dz*s*(h2+.18))&&!(paveAt(x+dx*s*(h2+.18),z+dz*s*(h2+.18))&1))obb(x+dx*s*(h2+.18),z+dz*s*(h2+.18),Math.atan2(dz,dx),.18,.18,y+1.6,y-1)}{const tx=gate.door[0],tz=gate.door[1],L=Math.hypot(tx-x,tz-z);if(L>1&&L<26){const ux=(tx-x)/L,uz=(tz-z)/L,px=-uz*.7,pz=ux*.7,n=Math.ceil(L/1.2),P=tb(x,z,'gpath'),pc=C(pk(['#d8d4cc','#cfc9bf','#e0dcd4','#c9c2b6']));for(let k=0;k<n;k++){const a=k/n*L,b=Math.min(L,(k+1)/n*L+.02),ax=x+ux*a,az=z+uz*a,bx=x+ux*b,bz=z+uz*b,ya=Math.max(meshY(ax,az),__EYAP(ax,az))+.1,yb=Math.max(meshY(bx,bz),__EYAP(bx,bz))+.1;P.quad([ax-px,ya,az-pz],[bx-px,yb,bz-pz],[bx+px,yb,bz+pz],[ax+px,ya,az+pz],0,1,0,pc,[0,a/1.2,0,b/1.2,1.17,b/1.2,1.17,a/1.2])}}}if(run>=0&&GT[typ].w)run=0}}
            if(ok&&(onAs(x-dx*STEP*.5,z-dz*STEP*.5,x+dx*STEP*.5,z+dz*STEP*.5)||inPv(x,z)||inPv(x-dx*STEP*.45,z-dz*STEP*.45)||inPv(x+dx*STEP*.45,z+dz*STEP*.45)))ok=false;
            const lab=ok?kvLab(x,z,dx,dz):null;if(lab==='O')ok=false;else if(lab&&run>=0&&typ!==GTC[lab]){capEnd();run=-1}
            if(!ok){capEnd();run=-1;// v108: no wall here, but the garden terrace stands over the sidewalk: a plain stone retaining wall
              if(!(mask(x,z)&13)&&inTown(x,z)){const ys=meshY0(x-nx*.35,z-nz*.35)+.02,yl=meshY(x+nx*.6,z+nz*.6);if(yl-ys>.36&&!(mask(x+nx*.6,z+nz*.6)&3)){const ry0=Math.atan2(nx,nz);tb(x,z,'gwS').box(x+nx*.1,ys-.3,z+nz*.1,STEP+.05,yl-ys+.38,.3,ry0,STC[1]);obb(x+nx*.1,z+nz*.1,Math.atan2(dz,dx),STEP/2+.03,.15,yl+.08,ys-1);nRW++}}
              continue}
            if(run<0){run=0;const hh=hs(Math.round(x/7),Math.round(z/7));typ=lab?GTC[lab]:Math.floor(hh*NGT0);if(lab)nKV++;const h2=hs(Math.round(z/9),Math.round(x/5));cW=GT[typ].col?C(GT[typ].col):PLC[Math.floor(h2*PLC.length)];cS=STC[Math.floor(h2*7)%STC.length];cR=GT[typ].rcol?C(GT[typ].rcol):GT[typ].wood?WDC[Math.floor(h2*11)%WDC.length]:GT[typ].slat?ALC[Math.floor(h2*13)%ALC.length]:RLC[Math.floor(h2*17)%RLC.length];seg=0;GWR.push([typ,Math.round(x),Math.round(z),Math.round(nx*100)/100,Math.round(nz*100)/100])}
            // v108: sidewalk level ys and garden level yl; where the garden terrace is higher the wall retains it (its foot on the sidewalk, the fence on the garden level)
            const ys=meshY0(x-nx*.35,z-nz*.35)+.15,yl=Math.max(meshY(x,z),meshY(x+nx*.7,z+nz*.7))+.15,up_=yl>ys+.1,y=up_?yl:ys,bot=Math.min(ys,yl)-.3;
            const T=GT[typ],ry=Math.atan2(nx,nz),x0=x-dx*(STEP/2+.02),z0=z-dz*(STEP/2+.02),x1=x+dx*(STEP/2+.02),z1=z+dz*(STEP/2+.02);seg++;
            {const top=T.hedge===2?y+1.3:y+T.h+(T.up||0)+(T.cap?.07:0)+(T.rail||T.slat||T.mesh||0);bayTag(obb(x,z,Math.atan2(dz,dx),STEP/2+.03,T.hedge===2?.42:.16,top,bot-1),y+T.h+(T.up||0),ys,T,T.w==='S'?cS:cW,cR)}
            if(T.hedge===2&&up_){tb(x,z,'gwS').box(x-nx*.3,bot,z-nz*.3,STEP+.05,yl-bot+.05,.3,ry,cS)}
            if(T.terr){const nt=Math.max(2,Math.min(5,Math.round((yl-ys+.9)/.48))),th=(yl-ys+.45)/nt,TG_=tb(x,z,'gwS');
              for(let k=0;k<nt;k++){const o=k*.34,yt=ys-.15+(k+1)*th;TG_.box(x+nx*(o+.2),bot,z+nz*(o+.2),STEP+.04,yt-bot,.42,ry,k%2?C('#a29d93'):cW);
                if(k<nt-1&&HB&&hs(x+k,z)<.7)HQW.push([x+nx*(o+.45),yt+.15,z+nz*(o+.45),.38+hs(z,x+k)*.2])}
              const yt=ys-.15+nt*th,xo=x+nx*((nt-1)*.34+.3),zo=z+nz*((nt-1)*.34+.3);panel('rail',xo-dx*(STEP/2+.02),zo-dz*(STEP/2+.02),xo+dx*(STEP/2+.02),zo+dz*(STEP/2+.02),yt,T.rail,cR,1.2);
              if(seg%2)tb(x,z,'det').box(xo-dx*STEP/2,yt,zo-dz*STEP/2,.05,T.rail,.05,ry,cR);nW++;continue}
            if(T.hedge===2){if(HB){HQW.push([x,y+.5,z,1.0+hs(x,z)*.35]);if(hs(z,x)<.6)HQW.push([x+dx*STEP*.5,y+.45,z+dz*STEP*.5,.9+hs(x+1,z)*.3])}else tb(x,z,'hedge').box(x,y-.3,z,STEP+.05,1.75,.7,ry,C('#ffffff'));nW++;continue}
            const W=T.w==='S'?tb(x,z,'gwS'):tb(x,z,'gwP'),wc=T.col?cW:T.w==='S'?cS:cW;W.box(x,bot,z,STEP+.05,T.h+y-bot,.24,ry,wc);if(T.up)tb(x,z,'gwP').box(x,y+T.h,z,STEP+.05,T.up,.22,ry,PLC[2]);if(T.hoard&&seg%2)tb(x,z,'det').box(x-dx*STEP/2-nx*.16,y-.3,z-dz*STEP/2-nz*.16,.08,T.h+.35,.08,ry,C('#8d9193'));
            if(T.cap)tb(x,z,'gwS').box(x,y+T.h,z,STEP+.06,.07,.32,ry,STC[1]);
            // pillars every third bay on the masonry walls
            if(seg%3===1&&(T.cap||T.slat)){const ph=T.h+(T.rail||T.slat||0)+.12,px=x-dx*STEP/2,pz=z-dz*STEP/2;tb(px,pz,T.w==='S'||T.slat?'gwS':'gwP').box(px,bot,pz,.4,ph+y-bot,.4,ry,T.w==='S'?cS:cW);tb(px,pz,'gwS').box(px,y+ph,pz,.48,.08,.48,ry,STC[1])}
            if(T.rail){const yb=y+T.h+(T.cap?.07:0);panel('rail',x0,z0,x1,z1,yb,T.rail,cR,1.2);if(seg%3!==1||!T.cap)tb(x,z,'det').box(x-dx*STEP/2,yb,z-dz*STEP/2,.06,T.rail,.06,ry,cR)}
            if(T.slat){const yb=y+T.h;panel('slat',x0,z0,x1,z1,yb,T.slat,cR,2.4)}
            if(T.mesh){const yb=y+T.h+(T.cap?.07:0);panel('mesh',x0,z0,x1,z1,yb,T.mesh,cR,2);tb(x,z,'det').box(x0,yb-.05,z0,.06,T.mesh+.05,.06,ry,cR)}
            if(T.rail||T.slat||T.mesh)lastE=[x1,z1,y,T,cR,ry,ys];else lastE=null;
            if(T.hedge){if(HB)HQW.push([x+nx*.45,y+T.h+.1,z+nz*.45,.6+hs(x,z+1)*.25]);else tb(x,z,'hedge').box(x+nx*.4,y+T.h,z+nz*.4,STEP+.05,.5,.5,ry,C('#ffffff'))}
            nW++}}capEnd()}}
    console.log('EY walls',nW,'photo runs',nKV,'retaining',nRW);PACK()}
  // ---------------------------------------------------------------- schools, parks, playgrounds, courts, pools, cemetery, forests
  const TREES=[],PALMS=[],BUSH=[],BENCH=[],LAMPS=[],ORCH=[],STONES=[],FLOW=[];
  const capT=LITE?4500:15000;
  function polyArea(P){let a=0;for(let i=0,j=P.length-1;i<P.length;j=i++)a+=(P[j][0]+P[i][0])*(P[j][1]-P[i][1]);return Math.abs(a)/2}
  function bbox(P){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const q of P){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1])}return[x0,x1,z0,z1]}
  // v84.1: the plazas of מרכז קרסו and קניון ההדרים stay free of street lamps, street trees and parking (same area as the plaza paving in ey3d)
  function inPlz(x,z){if(!inPlz.R)inPlz.R=[1115,1267].map(i=>BL[i]&&minRect(BL[i].P)).filter(Boolean);for(const r of inPlz.R){const dx=x-r.cx,dz=z-r.cz,ca=Math.cos(r.ang),sa=Math.sin(r.ang),u=dx*ca+dz*sa,v=-dx*sa+dz*ca;if(Math.abs(u)<r.w/2+8.5&&Math.abs(v)<r.d/2+8.5)return true}return false}
  function minRect(P){let best=null;for(let i=0;i<P.length;i++){const a=P[i],c=P[(i+1)%P.length],ang=Math.atan2(c[1]-a[1],c[0]-a[0]),ca=Math.cos(ang),sa=Math.sin(ang);let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;
      for(const q of P){const u=q[0]*ca+q[1]*sa,v=-q[0]*sa+q[1]*ca;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)}const A=(u1-u0)*(v1-v0);if(!best||A<best.A){const cu=(u0+u1)/2,cv=(v0+v1)/2;best={A,ang,w:u1-u0,d:v1-v0,cx:cu*ca-cv*sa,cz:cu*sa+cv*ca}}}return best}
  function scatter(P,dens,fn,maxN){const[x0,x1,z0,z1]=bbox(P),A=polyArea(P),n=Math.min(maxN||1e9,Math.round(A*dens));let k=0,tries=0;while(k<n&&tries<n*4){tries++;const x=rr(x0,x1),z=rr(z0,z1);if(!pip(P,x,z))continue;if(fn(x,z)!==false)k++}}
  function fence(P,h,col,G,post){for(let i=0;i<P.length;i++){const a=P[i],c=P[(i+1)%P.length],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<.3)continue;const ry=Math.atan2(c[0]-a[0],c[1]-a[1])+PI/2,n=Math.ceil(L/3);
      for(let k=0;k<n;k++){const t=(k+.5)/n,x=a[0]+(c[0]-a[0])*t,z=a[1]+(c[1]-a[1])*t;if(mask(x,z)&1)continue;const y=meshY(x,z);const g=G||tb(x,z,'fence');g.box(x,y,z,L/n,h,.05,ry,col);if(post!==false)tb(x,z,'det').box(x+(a[0]-c[0])/n/2,y,z+(a[1]-c[1])/n/2,.08,h+.05,.08,0,C('#3d4245'))}}}
  const fenceMat=railMat,FBC=C('#2f3437'),FMC=C('#8e989c');
  const meshFenceMat=(()=>{const c=cvs(128),g=c.getContext('2d');g.strokeStyle='#c4c9cb';g.lineWidth=1.1;for(let k=-128;k<256;k+=8){g.beginPath();g.moveTo(k,0);g.lineTo(k+128,128);g.stroke();g.beginPath();g.moveTo(k+128,0);g.lineTo(k,128);g.stroke()}
    g.fillStyle='rgba(196,201,203,.9)';g.fillRect(0,0,128,3);
    const t=ctex(c,true);return new THREE.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,side:THREE.DoubleSide,roughness:.45,metalness:.6,vertexColors:true})})();
  function fenceUV(P,h,mat,list){for(let i=0;i<P.length;i++){const a=P[i],c=P[(i+1)%P.length],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<.3)continue;const n=Math.ceil(L/3),[nx,nz]=[(c[1]-a[1])/L,-(c[0]-a[0])/L];
      for(let k=0;k<n;k++){const x0=a[0]+(c[0]-a[0])*k/n,z0=a[1]+(c[1]-a[1])*k/n,x1=a[0]+(c[0]-a[0])*(k+1)/n,z1=a[1]+(c[1]-a[1])*(k+1)/n;if(mask((x0+x1)/2,(z0+z1)/2)&1)continue;const y0=meshY(x0,z0),y1=meshY(x1,z1);if(FEN3){FEN3.add(list==='fbar'?'rail':'mesh',x0,z0,x1,z1,Math.min(y0,y1),h,list==='fbar'?FBC:FMC);tb(x0,z0,'det').box(x0,Math.min(y0,y1),z0,list==='fbar'?.07:.06,h+.04,list==='fbar'?.07:.06,0,list==='fbar'?FBC:FMC);continue}const G=tb(x0,z0,list);
        const V=list==='fbar'?1:h/1.2,fc=list==='fbar'?C('#3a3f42'):WHITE;G.quad([x0,y0,z0],[x1,y1,z1],[x1,y1+h,z1],[x0,y0+h,z0],nx,0,nz,fc,[0,0,L/n/1.2,0,L/n/1.2,V,0,V]);if(k===0)tb(x0,z0,'det').box(x0,y0,z0,.09,h+.05,.09,0,C('#3d4245'))}}}
  const named=[],inPrk=P=>{const[a,b,c,d]=bbox(P),x=(a+b)/2,z=(c+d)/2;return EYPRK.S.some(q=>q.s.some(s=>s[1].some(p=>p[0]>a-6&&p[0]<b+6&&p[1]>c-6&&p[1]<d+6))||Math.hypot(q.c[0]-x,q.c[1]-z)<16)||EYPRK.C.some(q=>Math.hypot(q[1]-x,q[2]-z)<14)||[EYPRK.X.pump,EYPRK.X.skate].some(q=>pip(P,q[0][0]*.5+q[Math.floor(q.length/2)][0]*.5,q[0][1]*.5+q[Math.floor(q.length/2)][1]*.5))||Math.hypot(4647-1500-x,-1853-4800-z)<25||Math.hypot(4578-1500-x,-1896-4800-z)<12};   // v158: these are in eyparks.js (the last two: a paved school garden and a roof)
  for(const l of LU){for(const p of l.polys){const P=p[0];if(P.length<3)continue;const A=polyArea(P);
      if(l.n&&inEY(P[0][0],P[0][1]))named.push({n:l.n,c:l.c,P});
      if(l.c==='school'&&A>600)fenceUV(P,2.1,fenceMat,'fbar');
      else if(l.c==='park'||l.c==='garden'||l.c==='village_green'||l.c==='recreation_ground'||l.c==='dog_park'){
        scatter(P,1/150,(x,z)=>{if(!free(x,z,2))return false;if(TREES.length>capT)return false;(hs(x,z)<.18?PALMS:TREES).push(hs(x,z)<.18?[x,z,rr(.85,1.2),meshY(x,z)]:[x,z,rr(.75,1.25)])},400);
        scatter(P,1/700,(x,z)=>{if(!free(x,z,1.5))return false;BENCH.push([x,z,rr(0,PI*2),meshY(x,z)])},30);scatter(P,1/500,(x,z)=>{if(!free(x,z,1)||inPlz(x,z))return false;LAMPS.push([x,z,meshY(x,z),rr(0,6)])},20);
        if(l.c==='dog_park')fenceUV(P,1.3,meshFenceMat,'fmesh')}
      else if(l.c==='forest'||l.c==='wood'){scatter(P,1/75,(x,z)=>{if(mask(x,z)&15)return false;if(TREES.length>capT)return false;TREES.push([x,z,rr(.85,1.45)])},LITE?400:2500)}
      else if(l.c==='nature_reserve'||l.c==='scrub'){scatter(P,1/260,(x,z)=>{if(mask(x,z)&15)return false;if(TREES.length>capT)return false;TREES.push([x,z,rr(.7,1.2)])},LITE?200:900);scatter(P,1/90,(x,z)=>{if(mask(x,z)&15)return false;BUSH.push([x,meshY(x,z)+.3,z,rr(.6,1.3)])},LITE?300:1500)}
      else if(l.c==='cemetery'){const r=minRect(P);const ca=Math.cos(r.ang),sa=Math.sin(r.ang);for(let u=-r.w/2+2;u<r.w/2-2;u+=2.2)for(let v=-r.d/2+2;v<r.d/2-2;v+=1.6){const x=r.cx+u*ca-v*sa,z=r.cz+u*sa+v*ca;if(!pip(P,x,z)||mask(x,z)&15)continue;if(hs(u,v)<.15)continue;STONES.push([x,meshY(x,z),z,r.ang])}
        scatter(P,1/250,(x,z)=>{TREES.push([x,z,rr(.7,1)])},40)}
      else if(l.c==='playground'){if(!inPrk(P))playground(P)}
      else if(l.c==='pitch'){if(!inPrk(P))court(P)}
      else if(l.c==='farmland'&&!inEY(P[0][0],P[0][1])&&hs(P[0][0],P[0][1])<.35&&A<90000){const r=minRect(P),ca=Math.cos(r.ang),sa=Math.sin(r.ang);
        for(let u=-r.w/2+3;u<r.w/2-3;u+=5.5)for(let v=-r.d/2+3;v<r.d/2-3;v+=4.5){if(ORCH.length>(LITE?4000:14000))break;const x=r.cx+u*ca-v*sa,z=r.cz+u*sa+v*ca;if(!pip(P,x,z)||mask(x,z)&15)continue;ORCH.push([x,meshY(x,z),z,rr(.8,1.15)])}}}}
  // playgrounds: rubber floor, slide tower, swings, spring riders, a shade sail
  function playground(P){const r=minRect(P);if(r.w<6||r.d<6)return;const ca=Math.cos(r.ang),sa=Math.sin(r.ang),L=(u,v)=>[r.cx+u*ca-v*sa,r.cz+u*sa+v*ca],y0=meshY(r.cx,r.cz),G=tb(r.cx,r.cz,'det'),ry=-r.ang;
    const w=Math.min(r.w-1,22),d=Math.min(r.d-1,16);G.box(r.cx,y0-.05,r.cz,w,.12,d,ry,C(pk(['#3f7fbf','#c4512f','#4c9a4a'])),C(pk(['#3f7fbf','#c4512f','#4c9a4a'])));
    const RED=C('#d23b2b'),YEL=C('#f2c230'),BLU=C('#2f6fd0'),GRN=C('#3aa14a'),MET=C('#8d9499');
    {const[x,z]=L(-w*.22,0);for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]]){const[px,pz]=L(-w*.22+a*1,b*1);G.box(px,y0,pz,.12,2.6,.12,ry,BLU)}G.box(x,y0+1.4,z,2.1,.12,2.1,ry,YEL);G.box(x,y0+2.6,z,2.3,.6,2.3,ry,RED,RED);
      const[sx,sz]=L(-w*.22+2.6,0);const s=G;s.box(sx,y0+.15,sz,.9,.08,3.4,ry+PI/2,YEL);const[tx,tz]=L(-w*.22+1.6,0);G.box(tx,y0+.7,tz,.9,.08,1.6,ry+PI/2,YEL);
      const[lx,lz]=L(-w*.22-1.5,0);for(let k=0;k<5;k++)G.box(lx-ca*k*.08,y0+k*.3,lz-sa*k*.08,.7,.06,.25,ry,MET)}
    {const[x,z]=L(w*.22,-d*.15);for(const a of[-1.8,1.8]){const[px,pz]=L(w*.22+a,-d*.15);G.box(px,y0,pz,.1,2.5,.1,ry,MET)}G.box(x,y0+2.45,z,3.8,.1,.1,ry,MET);
      for(const a of[-.8,.8]){const[px,pz]=L(w*.22+a,-d*.15);G.box(px,y0+.45,pz,.55,.05,.22,ry,C('#2b2b2b'));G.box(px-ca*.2,y0+.5,pz-sa*.2,.02,1.95,.02,ry,MET);G.box(px+ca*.2,y0+.5,pz+sa*.2,.02,1.95,.02,ry,MET)}}
    for(const[u,v,c]of[[w*.1,d*.3,GRN],[w*.3,d*.3,RED]]){const[x,z]=L(u,v);G.box(x,y0,z,.12,.4,.12,0,MET);G.box(x,y0+.4,z,.9,.45,.32,ry,c,c)}
    // shade sail on four masts
    {const S=tb(r.cx,r.cz,'sail'),ys=y0+4.2,pts=[L(-w/2+.5,-d/2+.5),L(w/2-.5,-d/2+.5),L(w/2-.5,d/2-.5),L(-w/2+.5,d/2-.5)];for(const q of pts)G.box(q[0],y0,q[1],.16,ys-y0+.2,.16,0,MET);
      const col=C(pk(['#e8d6a0','#d94f3d','#3f86c6','#eae6dc']));S.quad([pts[0][0],ys+.3,pts[0][1]],[pts[1][0],ys-.2,pts[1][1]],[pts[2][0],ys+.3,pts[2][1]],[pts[3][0],ys-.2,pts[3][1]],0,1,0,col)}
    fenceUV(P,1.0,fenceMat,'fbar');for(let k=0;k<3;k++){const[x,z]=L(rr(-w/2,w/2),d/2-.6);BENCH.push([x,z,ry,meshY(x,z)])}}
  // sports courts: turf or acrylic, white lines, goals or hoops, a tall mesh fence
  function court(P){const r=minRect(P);if(r.w<10||r.d<8)return;const ca=Math.cos(r.ang),sa=Math.sin(r.ang),L=(u,v)=>[r.cx+u*ca-v*sa,r.cz+u*sa+v*ca],y0=meshY(r.cx,r.cz)+.06,big=r.w*r.d>2500,ry=-r.ang,G=tb(r.cx,r.cz,'det');
    const surf=big?C('#3f8f3a'):C(pk(['#2f6db0','#b5523a','#3f8f3a'])),W_=C('#f2f2ee'),w=r.w-1,d=r.d-1;
    const S=tb(r.cx,r.cz,'courtS');const p=[L(-w/2,-d/2),L(w/2,-d/2),L(w/2,d/2),L(-w/2,d/2)];S.quad([p[0][0],y0,p[0][1]],[p[3][0],y0,p[3][1]],[p[2][0],y0,p[2][1]],[p[1][0],y0,p[1][1]],0,1,0,surf);
    const line=(u0,v0,u1,v1)=>{const[a0,b0]=L(u0,v0),[a1,b1]=L(u1,v1),l=Math.hypot(a1-a0,b1-b0)||1,nx=-(b1-b0)/l*.06,nz=(a1-a0)/l*.06;S.quad([a0-nx,y0+.01,b0-nz],[a0+nx,y0+.01,b0+nz],[a1+nx,y0+.01,b1+nz],[a1-nx,y0+.01,b1-nz],0,1,0,W_)};
    const iw=w-2,id=d-2;line(-iw/2,-id/2,iw/2,-id/2);line(iw/2,-id/2,iw/2,id/2);line(iw/2,id/2,-iw/2,id/2);line(-iw/2,id/2,-iw/2,-id/2);line(0,-id/2,0,id/2);
    for(let k=0;k<24;k++){const a=k/24*PI*2,b=(k+1)/24*PI*2,R=Math.min(id,iw)*.15;line(Math.cos(a)*R,Math.sin(a)*R,Math.cos(b)*R,Math.sin(b)*R)}
    if(big||r.w>25){for(const s of[-1,1]){const[x,z]=L(s*iw/2,0);const gw=Math.min(7.3,id*.4);for(const t of[-1,1]){const[px,pz]=L(s*iw/2,t*gw/2);G.box(px,y0,pz,.12,2.4,.12,0,W_)}G.box(x,y0+2.35,z,.12,.12,gw,ry+PI/2,W_)}}
    else{for(const s of[-1,1]){const[x,z]=L(s*(iw/2-.3),0);G.box(x,y0,z,.15,3.05,.15,0,C('#3a3f42'));const[bx,bz]=L(s*(iw/2-.5),0);G.box(bx,y0+2.9,bz,.06,1.05,1.8,ry,W_);const[hx,hz]=L(s*(iw/2-.85),0);G.box(hx,y0+3.05,hz,.45,.03,.45,ry,C('#e0632a'))}}
    fenceUV(p.map(q=>q),big?4:3.5,meshFenceMat,'fmesh')}
  // swimming pools and ponds
  {const PW=new GB(),pw=C('#ffffff');for(const w of WAT)for(const poly of w.polys){const P=poly[0];if(P.length<3)continue;let y=1e9;for(const q of P)y=Math.min(y,meshY(q[0],q[1]));
      if(w.pool){y+=.12;for(let i=0;i<P.length;i++){const a=P[i],c=P[(i+1)%P.length];tb(a[0],a[1],'det').box((a[0]+c[0])/2,y-.1,(a[1]+c[1])/2,Math.hypot(c[0]-a[0],c[1]-a[1])+.5,.25,.5,Math.atan2(c[0]-a[0],c[1]-a[1])+PI/2,C('#eeeae2'))}}
      else y-=.25;cap(PW,P,y,pw,6)}
    if(PW.p.length){const m=new THREE.Mesh(PW.geo(),new THREE.MeshStandardMaterial({color:C('#3d9cc4'),roughness:.05,metalness:.2,envMapIntensity:1.4,transparent:true,opacity:.86}));m.receiveShadow=true;scene.add(m);try{XENV.push(m.material)}catch(e){}}}
  // ---------------------------------------------------------------- garden trees, palms, bushes and flowering bougainvillea; street trees
  for(const b of BL){if(b.anx!==undefined||b.k!=='house'&&b.k!=='kindergarten'&&b.k!=='apartments'&&b.k!=='public'&&b.k!=='school')continue;if(TREES.length>capT)break;const R=Math.sqrt(b.A/PI);
    const nt=b.k==='house'?2+Math.floor(hs(b.cx,b.cz)*2.5):3;for(let k=0;k<nt;k++){const a=rr(0,PI*2),d=R+rr(2.2,7),x=b.cx+Math.cos(a)*d,z=b.cz+Math.sin(a)*d;if(!free(x,z,2.2))continue;
      const r_=rnd();if(r_<.16)PALMS.push([x,z,rr(.8,1.15),meshY(x,z)]);else if(r_<.3)FLOW.push([x,meshY(x,z),z,rr(.7,1.2)]);else TREES.push([x,z,rr(.55,1.05)])}
    for(let k=0;k<3;k++){const a=rr(0,PI*2),d=R+rr(1.2,3),x=b.cx+Math.cos(a)*d,z=b.cz+Math.sin(a)*d;if(free(x,z,.8))BUSH.push([x,meshY(x,z)+.3,z,rr(.45,.85)])}}
  for(const R of ROADS){if(!SIDEW.has(R.cls))continue;const main=R.mw>=10;for(const sg of[-1,1]){let acc=rr(0,12);for(let i=0;i<R.P.length-1;i++){const a=R.P[i],c=R.P[i+1],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<.5)continue;const dx=(c[0]-a[0])/L,dz=(c[1]-a[1])/L,nx=-dz*sg,nz=dx*sg;
        for(let t=acc;t<L;t+=main?13:11){const x=a[0]+dx*t+nx*(R.w/2+1.5),z=a[1]+dz*t+nz*(R.w/2+1.5);if(!inTown(x,z)||!(mask(x,z)&2)||mask(x,z)&5||inPlz(x,z))continue;
          if(hs(x,z)<(main?.75:.5)){if(main&&hs(z,x)<.25)PALMS.push([x,z,rr(.95,1.2),meshY(x,z)+.17]);else TREES.push([x,z,rr(.6,.95)])}}acc=0}}}
  // v152: street lamps at a regular distance (was a 22 % chance every 11 m: two side by side, then nothing for 80 m). One side of a small street
  // every 30 m, both sides staggered on main streets every 34 m; at the kerb, on the pavement, never closer than 17 m to another one
  {const LG=new Map(),lk=(x,z)=>Math.floor(x/20)*4099+Math.floor(z/20),okL=(x,z)=>{for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const S=LG.get(lk(x+i*20,z+j*20));if(S)for(const q of S)if(Math.hypot(q[0]-x,q[1]-z)<17)return false}return true};let nL=0;
    for(const R of ROADS.slice().sort((a,b)=>b.mw-a.mw)){if(!SIDEW.has(R.cls))continue;const main=R.mw>=10,nm=R.n||R.cls;let hh=0;for(let i=0;i<nm.length;i++)hh=(hh*31+nm.charCodeAt(i))%997;
      for(const sg of main?[-1,1]:[hh%2?1:-1]){const sp=main?34:30;let s0=main&&sg>0?0:sp/2,s1=0;for(let i=0;i<R.P.length-1;i++){const a=R.P[i],c=R.P[i+1],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<.05)continue;const dx=(c[0]-a[0])/L,dz=(c[1]-a[1])/L,nx=-dz*sg,nz=dx*sg;
        for(;s0<s1+L;s0+=sp){const t=s0-s1;for(const e of[0,3,-3,6]){const X=a[0]+dx*(t+e),Z=a[1]+dz*(t+e);let o=R.w/2-.8;while(o<R.w/2+2.6&&!(paveAt(X+nx*o,Z+nz*o)&2))o+=.15;if(o>=R.w/2+2.6)continue;o+=.45;const x=X+nx*o,z=Z+nz*o;if(!inTown(x,z)||paveAt(x,z)&1||!(paveAt(x,z)&2)||inPlz(x,z)||!okL(x,z))continue;
          LAMPS.push([x,z,meshY(x,z)+.17,Math.atan2(-nx,-nz)]);const k=lk(x,z);if(!LG.has(k))LG.set(k,[]);LG.get(k).push([x,z]);nL++;break}}
        s1+=L}}}console.log('EY street lamps',nL)}
  // v73: thick hedges and shrubs along the property lines behind the sidewalks (street photos: HaHadarim, the moshava lanes)
  {let nH=0;const capH=window.__MT0==='1'?-1:LITE?6000:26000;for(const R of ROADS){if(!SIDEW.has(R.cls)||nH>capH)continue;for(const sg of[-1,1]){for(let i=0;i<R.P.length-1;i++){const a=R.P[i],c=R.P[i+1],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<4)continue;
      if(hs(a[0]*.7+sg,a[1]*.9)>.42)continue;const dx=(c[0]-a[0])/L,dz=(c[1]-a[1])/L,nx=-dz*sg,nz=dx*sg,off=R.w/2+2.3+1.1;
      for(let t=1;t<L-1;t+=1.5){const x=a[0]+dx*t+nx*off,z=a[1]+dz*t+nz*off;if(!inTown(x,z)||mask(x,z)&13||mask(x-nx*.9,z-nz*.9)&9||nearB(x,z,2.5))continue;
        HQW.push([x,meshY(x,z)+.35,z,rr(.85,1.35)]);nH++}}}}}
  // v90: Mediterranean cypresses (ברוש) in the gardens, like in almost every street photo of Even Yehuda: tall dark spindles
  try{if(!window.__ULTRA){const CY=[],rc=(()=>{let s_=911;return()=>{s_=(s_*16807)%2147483647;return s_/2147483647}})(),cap=LITE?300:window.__MT0==='1'?500:1800;
    for(const b of BL){if(CY.length>=cap)break;if((b.k!=='house'&&b.k!=='apartments')||!inEY(b.cx,b.cz)||rc()>.09||1)continue;// v122: no random cypresses: only where the street photos / the aerial show them
const n=1+Math.floor(rc()*1.6);
      for(let k=0;k<n;k++){const P=b.P[Math.floor(rc()*b.P.length)],vx=P[0]-b.cx,vz=P[1]-b.cz,vl=Math.hypot(vx,vz)||1,d=2.2+rc()*3,x=P[0]+vx/vl*d,z=P[1]+vz/vl*d;
        if(mask(x,z)&15||pip(b.P,x,z)||CY.some(q=>Math.abs(q[0]-x)<2&&Math.abs(q[2]-z)<2))continue;CY.push([x,meshY(x,z),z,7.5+rc()*4.5,.85+rc()*.55,rc()*6.28])}}
    // v91: rows of cypresses where the street photos show them (on the verge/garden side 6-30 m ahead of the camera)
    for(const q of KVL){if(!q[6])continue;const sg=q[6]==='r'?1:-1,nx=-q[3]*sg,nz=q[2]*sg;
      for(let t=7+rc()*3;t<19;t+=6+rc()*5){const bx=q[0]+q[2]*t,bz=q[1]+q[3]*t;let o=1;while(o<16&&(mask(bx+nx*o,bz+nz*o)&3))o+=.3;if(o>=16)continue;o+=1.4+rc()*2.5;const x=bx+nx*o,z=bz+nz*o;
        if(mask(x,z)&15||CY.some(c=>Math.abs(c[0]-x)<2&&Math.abs(c[2]-z)<2))continue;CY.push([x,meshY(x,z),z,8+rc()*4,1.0+rc()*.5,rc()*6.28])}}
    const CYP=t=>t<.16?.5+t*3.2:Math.pow(Math.max(0,1-Math.pow(t,1.7)),.6)*1.05;/* v146: full, dense crown like the real ones (photo 167) */const g=new THREE.IcosahedronGeometry(1,LITE?2:4),p=g.attributes.position,col=new Float32Array(p.count*3),hz=(x,y,z)=>{const v=Math.sin(x*12.9898+y*78.233+z*37.719)*43758.5453;return v-Math.floor(v)};
    for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const t=(y+1)/2,pr=CYP(t)*.84,rn=.86+.28*hz(Math.round(x*5),Math.round(y*9),Math.round(z*5));
      x*=pr*rn;z*=pr*rn;p.setXYZ(i,x,.25+t*.97,z);const ao=(.55+.45*Math.min(1,Math.hypot(x,z)/Math.max(.05,pr)))*(.75+.25*t)*(rn*.9+.1);col[i*3]=.09*ao;col[i*3+1]=.13*ao;col[i*3+2]=.065*ao}
    g.setAttribute('color',new THREE.BufferAttribute(col,3));g.computeVertexNormals();
    const G=g,M=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,envMapIntensity:.1,map:detT});
    const XC=LITE?250:window.__MT0==='1'?400:1600,IM=new THREE.InstancedMesh(G,M,Math.max(1,CY.length+XC)),mt=new THREE.Matrix4(),q=new THREE.Quaternion(),sc=new THREE.Vector3(),ps=new THREE.Vector3(),ax=new THREE.Vector3(0,1,0);
    CY.forEach((c,i)=>{q.setFromAxisAngle(ax,c[5]);sc.set(c[4],c[3],c[4]);ps.set(c[0],c[1]-.1,c[2]);mt.compose(ps,q,sc);IM.setMatrixAt(i,mt);solidCirc(c[0],c[2],.3,3)});
    IM.count=CY.length;IM.castShadow=true;IM.receiveShadow=true;IM.name='ey_cypress';scene.add(IM);
    // v145: the smooth spindle is only the dark core; upright feathery sprigs in overlapping rings make the tree
    {const N=256,c=document.createElement('canvas');c.width=c.height=N;const X=c.getContext('2d');X.lineCap='round';const br=(x,y,a,l,w,d)=>{const x2=x+Math.sin(a)*l,y2=y-Math.cos(a)*l,v=.55+rc()*.5;X.strokeStyle=`rgb(${70*v|0},${92*v|0},${64*v|0})`;X.lineWidth=w;X.beginPath();X.moveTo(x,y);X.lineTo(x2,y2);X.stroke();if(d)for(let k=1;k<=7;k++){const t=k/7.5;for(const s of[-1,1])br(x+(x2-x)*t,y+(y2-y)*t,a+s*(.42+rc()*.25),l*(.42-.2*t)*(.8+rc()*.4),Math.max(2.2,w*.62),d-1)}};
      X.fillStyle='#46582f';for(let k=0;k<5;k++)br(N/2+(k-2)*30,N-4,(k-2)*.13+(rc()-.5)*.08,N*(.86-Math.abs(k-2)*.13),7,2);const ct=new THREE.CanvasTexture(c);ct.encoding=THREE.sRGBEncoding;ct.anisotropy=4;
      const P=[],Nn=[],U=[],Cc=[],I=[],RG=LITE?11:16,AN=LITE?8:11;for(let r=0;r<RG;r++)for(let k=0;k<AN;k++){const t=.03+.9*r/(RG-1)+rc()*.03,pr=CYP(t)*.86,a=(k+(r%2)*.5+rc()*.35)/AN*6.283,cx=Math.cos(a),cz=Math.sin(a),w=(.2+.42*pr)*(.85+rc()*.3),h=.115+rc()*.05,ln=CYP(Math.min(.995,t+h))*(.92+rc()*.2)+.03,i0=P.length/3,sh=(.7+.45*t)*(.8+rc()*.4);
        for(const[u,v]of[[-1,0],[1,0],[-1,1],[1,1]]){const R=v?ln:pr;P.push(cx*R-cz*u*w*(v?.8:1),t-.02+v*h,cz*R+cx*u*w*(v?.8:1));const nl=Math.hypot(cx-cz*u*.5,.25,cz+cx*u*.5);Nn.push((cx-cz*u*.5)/nl,.25/nl,(cz+cx*u*.5)/nl);U.push(u<0?0:1,v);const f=sh*(v?1.1:.62);Cc.push(f,f,f*.95)}I.push(i0,i0+2,i0+1,i0+1,i0+2,i0+3)}
      const g2=new THREE.BufferGeometry();g2.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g2.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));g2.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g2.setAttribute('color',new THREE.Float32BufferAttribute(Cc,3));g2.setIndex(I);
      const m2=new THREE.MeshStandardMaterial({map:ct,color:new THREE.Color(1.8,1.8,1.6),alphaTest:.45,side:THREE.DoubleSide,vertexColors:true,roughness:.9,envMapIntensity:.25});m2.defines=Object.assign(m2.defines||{},{WCLEAF:1});
      const I2=new THREE.InstancedMesh(g2,m2,IM.instanceMatrix.count);I2.instanceMatrix=IM.instanceMatrix;Object.defineProperty(I2,'count',{get:()=>IM.count,set(){}});I2.frustumCulled=false;I2.receiveShadow=true;I2.name='ey_cypress2';scene.add(I2);IM.frustumCulled=false}
    // v91: the smallest aerial crowns in house gardens are cypresses on their real spots (called from the aerial tree pass)
    let nA=0;window.__EYCYA=(x,z)=>{if(nA>=XC)return false;const b=nearB(x,z,16);if(rc()>.12)return false;if(!b||(b.k!=='house'&&b.k!=='apartments')||mask(x,z)&15||pip(b.P,x,z))return false;for(const[u,v]of[[4.5,0],[-4.5,0],[0,4.5],[0,-4.5]])if(mask(x+u,z+v)&3)return false;
      const y=meshY(x,z);q.setFromAxisAngle(ax,rc()*6.28);const s=.95+rc()*.45;sc.set(s,7+rc()*5,s);ps.set(x,y-.1,z);mt.compose(ps,q,sc);IM.setMatrixAt(IM.count,mt);IM.count++;IM.instanceMatrix.needsUpdate=true;CY.push([x,y,z]);solidCirc(x,z,.3,3);nA++;return true};window.__EYCY=CY;console.log('EY cypresses',CY.length)}}catch(e){console.error('EY cypress',e)}
  // v69: inside the town every tree is the real one, traced from aerial imagery (position + crown radius); random garden/street/park trees go
  {/*@include src/ext/eytrees.js*//*@include src/ext/eyspecies.js*//*@include src/ext/eytreeh.js*/const T=EYTR.t;{let w=0;for(const t of TREES)if(!inEY(t[0],t[1]))TREES[w++]=t;TREES.length=w}{let w=0;for(const t of PALMS)if(!inEY(t[0],t[1]))PALMS[w++]=t;PALMS.length=w}{let w=0;for(const q of BUSH)if(!inEY(q[0],q[2]))BUSH[w++]=q;BUSH.length=w}let n=0,np=0;for(let i=0;i<T.length;i+=3){const x=B[0]+T[i]/10,z=B[2]+T[i+1]/10,r=T[i+2]/10;if(LITE&&r<2.4&&hs(x,z)<.55)continue;const h=hs(x*1.7,z*.3);{const k=Math.min(1.3,.35+r*.25);let rd=false;for(const[a,b]of[[0,0],[k,0],[-k,0],[0,k],[0,-k]])if(mask(x+a,z+b)&1){rd=true;break}if(rd){window.__nRd=(window.__nRd||0)+1;continue}}if(r<=2&&window.__EYCYA&&__EYCYA(x,z)){}else if(r>1.6&&r<3.2&&h<.1){PALMS.push([x,z,Math.min(1.3,.75+r*.12),meshY(x,z)]);np++}else {const mh=EYTRH.charCodeAt(i/3)-64;TREES.push([x,z,Math.max(.5,Math.min(3.2,r/1.95)),+EYSPC[i/3],mh>1?mh:0])};n++}const Bb=EYTR.b;for(let i=0;i<Bb.length;i+=3){const x=B[0]+Bb[i]/10,z=B[2]+Bb[i+1]/10,r=Bb[i+2]/10;if(mask(x,z)&1)continue;BUSH.push([x,meshY(x,z)+.3,z,Math.min(1.4,r*.9)])}console.log('EY aerial trees',n,'palms',np,'bushes',Bb.length/3)}
  // v115: street trees in sidewalk pits (dark soil square) along town streets where the aerial shows no tree within 8 m: 0.8 m in from the kerb, every 11 m on main streets / 14 m elsewhere
  // v146: the kerbside trees the street photos show on הבנים and העצמאות (ficus / jacaranda in a square pit behind the kerb)
  try{let n=0;for(const q of EYTRS){const nx=-q[3]*q[4],nz=q[2]*q[4];const r=nearRoad(q[0],q[1],9,R=>SIDEW.has(R.cls));if(!r)continue;let o=0;while(o<9&&!(paveAt(r.x+nx*o,r.z+nz*o)&2))o+=.2;if(o>=9||o<2)continue;const x=r.x+nx*(o+.75),z=r.z+nz*(o+.75);if(XW.some(p=>Math.hypot(p[0]-x,p[1]-z)<5)||TREES.some(t=>Math.abs(t[0]-x)<3&&Math.abs(t[1]-z)<3))continue;
      TREES.push([x,z,.62+hs(x,z)*.3]);n++;const y=meshY0(x,z)+.18,a=Math.atan2(q[2],q[3]),G=tb(x,z,'det');G.box(x,y-.05,z,1.02,.065,1.02,a,C('#b9b2a4'));G.box(x,y-.03,z,.84,.05,.84,a,C('#4d3b2c'))}window.__EYTRS=n;console.log('EY photo street trees',n)}catch(e){console.error('EY photo trees',e)}
  try{if(!window.__ULTRA&&window.__EYSTREET){const G=new Map(),gk=(x,z)=>Math.floor(x/8)*100003+Math.floor(z/8),put=(x,z)=>{const k=gk(x,z);let L=G.get(k);if(!L)G.set(k,L=[]);L.push([x,z])};for(const t of TREES)put(t[0],t[1]);for(const t of PALMS)put(t[0],t[1]);
    const near=(x,z,r)=>{for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const L=G.get(gk(x+a*8,z+b*8));if(L)for(const t of L)if(Math.abs(t[0]-x)<r&&Math.abs(t[1]-z)<r)return true}return false};
    const XWs=window.__XW||[],nearX=(x,z)=>{for(const q of XWs)if(Math.abs(q[0]-x)<7&&Math.abs(q[1]-z)<7)return true;return false};
    let ns=0;const cap=LITE?500:window.__MT0==='1'?700:3200,soil=C('#4b3c2e'),rim=C('#b5b0a6');
    for(const R of ROADS){if(!SIDEW.has(R.cls)||ns>cap)continue;const main=R.mw>=10,step=main?11:14;for(const sg of[-1,1]){let acc=4+hs(R.P[0][0]+sg,R.P[0][1])*8;
      for(let i=0;i<R.P.length-1;i++){const a=R.P[i],c=R.P[i+1],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<.5)continue;const dx=(c[0]-a[0])/L,dz=(c[1]-a[1])/L,nx=-dz*sg,nz=dx*sg;
        let t=acc;for(;t<L;t+=step){const bx=a[0]+dx*t,bz=a[1]+dz*t;if(!inEY(bx,bz))continue;let o=R.w*.35;while(o<R.w/2+4&&!(mask(bx+nx*o,bz+nz*o)&2))o+=.25;if(o>=R.w/2+4)continue;
          let e=o;while(e<o+6&&(mask(bx+nx*e,bz+nz*e)&2))e+=.25;if(e-o<2.1)continue;const x=bx+nx*(o+.8),z=bz+nz*(o+.8);
          if((mask(x,z)&5)||!(mask(x,z)&2)||near(x,z,8)||nearX(x,z)||hs(x*1.3,z)>(main?.85:.55))continue;
          TREES.push([x,z,rr(.55,.82)]);put(x,z);ns++;const y=meshY0(x,z)+.18,ry=Math.atan2(dx,dz);tb(x,z,'det').box(x,y,z,1.25,.04,1.25,ry,rim);tb(x,z,'det').box(x,y+.012,z,1.05,.04,1.05,ry,soil)}
        acc=t-L}}}window.__EYST=ns;console.log('EY v115 street trees',ns)}}catch(e){console.error('EY street trees',e)}
  // v151: no trunk may stand inside a building (footprints were corrected/enlarged after the trees were traced)
  {const G=new Map(),K=32;for(const b of BL){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const q of b.P){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1])}for(let i=Math.floor(x0/K);i<=Math.floor(x1/K);i++)for(let j=Math.floor(z0/K);j<=Math.floor(z1/K);j++){const k=i*100003+j;let L=G.get(k);if(!L)G.set(k,L=[]);L.push(b.P)}}
    const inB=(x,z)=>{const L=G.get(Math.floor(x/K)*100003+Math.floor(z/K));return!!L&&L.some(P=>pip(P,x,z))};let n=0;for(const L of[TREES,PALMS]){let w=0;for(const t of L)if(inB(t[0],t[1]))n++;else L[w++]=t;L.length=w}console.log('EY trunks inside buildings removed',n)}
  for(const t of TREES)trees.push(t);for(const p of PALMS)palms.push(p);for(const q of BUSH)bushes.push(q);for(const q of HQW)bushes.push(q);window.__HQW=HQW;for(const q of SOL)solar.push(q);for(const q of ACS)acs.push(q);for(const q of TANKS)tanks.push(q);
  for(const q of BENCH)benches.push(q);
  // ---------------------------------------------------------------- instanced props: doors, tombstones, orchards, bougainvillea, bus stops, traffic lights, poles, street-name signs
  // ---------------------------------------------------------------- v63: school gates with the real names, the American school campus (covered walkways, courtyard pond, flags)
  const SCHX=[];let signMeshG=null,flagCG=null;
  {const signMesh=(lines,w,h,x,y,z,ry,bg,fg)=>{// v157: a real board with a raised frame and raised letters (was a picture on a plane)
      const nx=Math.sin(ry),nz=Math.cos(ry),px=512/w,cH=Math.round(512*h/w),g=cvs(8).getContext('2d'),n=lines.length,at=(u,v,o)=>[x+nz*u+nx*o,y+v,z-nx*u+nz*o],bx=(bw,bh,d,u,v,o,c)=>{const q=at(u,v,o);SLD.box('mat',bw,bh,d,q[0],q[1],q[2],ry,c)};
      bx(w,h,.04,0,0,.02,bg);for(const s of[-1,1]){bx(w-.02,.05,.03,0,s*(h/2-.045),.05,fg);bx(.05,h-.12,.03,s*(w/2-.035),0,.05,fg)}
      lines.forEach((tx,i)=>{let fs=Math.min(cH/(n+.6)*(i?.62:.86),70);g.font=`bold ${fs|0}px Arial`;while(g.measureText(tx).width>512-40&&fs>10){fs-=2;g.font=`bold ${fs|0}px Arial`}const q=at(0,h/2-(cH*(i+.5)/n+(n>1&&i?-4:0))/px,.04);SLD.text(tx,q[0],q[1],q[2],nx,nz,(fs|0)/px,w-.2,fg,{dep:.035,font:'Arial'})});return null};
    const flagC=k=>{const c=cvs(192,128),g=c.getContext('2d');if(k==='il'){g.fillStyle='#fff';g.fillRect(0,0,192,128);g.fillStyle='#0038b8';g.fillRect(0,14,192,16);g.fillRect(0,98,192,16);g.strokeStyle='#0038b8';g.lineWidth=5;
        for(const s_ of[1,-1]){g.beginPath();g.moveTo(96,64-28*s_);g.lineTo(96+24,64+14*s_);g.lineTo(96-24,64+14*s_);g.closePath();g.stroke()}}
      else{for(let i=0;i<13;i++){g.fillStyle=i%2?'#fff':'#b22234';g.fillRect(0,i*128/13,192,128/13+1)}g.fillStyle='#3c3b6e';g.fillRect(0,0,80,69);g.fillStyle='#fff';for(let r=0;r<9;r++)for(let k=0;k<(r%2?5:6);k++)g.fillRect(5+k*13+(r%2)*6,4+r*7.3,3,3)}return ctex(c,true)};signMeshG=signMesh;flagCG=flagC;
    const STONE=C('#d9cba8'),CAP=C('#efe9dc'),BLUE=C('#2f6e9e');
    const done=new Set();
    for(const S of SCH){if(!S.n||done.has(S.n)||!inEY(S.P[0][0],S.P[0][1])||polyArea(S.P)<700)continue;done.add(S.n);
      // the gate: the edge point closest to a drivable street
      let best=null;const P=S.P;for(let i=0;i<P.length;i++){const a=P[i],c=P[(i+1)%P.length],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<9)continue;for(let t=4.5;t<L-4.5;t+=4){const x=a[0]+(c[0]-a[0])*t/L,z=a[1]+(c[1]-a[1])*t/L,r=nearRoad(x,z,45,R=>DRIVE.has(R.cls)&&R.cls!=='service');if(r&&(!best||r.d<best.d))best={d:r.d,x,z,ex:(c[0]-a[0])/L,ez:(c[1]-a[1])/L}}}
      if(!best)continue;const{x,z,ex,ez}=best;let nx=ez,nz=-ex;if(pip(P,x+nx*2,z+nz*2)){nx=-nx;nz=-nz}// nx points out to the street
      const y=meshY(x,z),ry=Math.atan2(ex,ez)+PI/2,G=tb(x,z,'det');
      for(const sg of[-1,1]){const px=x+ex*sg*4,pz=z+ez*sg*4;G.box(px,y-.2,pz,.9,3.6,.9,ry,STONE);G.box(px,y+3.4,pz,1.05,.22,1.05,ry,CAP)}
      G.box(x,y+3.62,z,8.9,1.25,.35,ry,S.ais?C('#5a3c22'):BLUE);
      const lines=S.ais?['בית הספר האמריקאי','Walworth Barbour American International School']:[S.n,'אבן יהודה'];
      signMesh(lines,8.2,1.05,x+nx*.19,y+4.25,z+nz*.19,Math.atan2(nx,nz),S.ais?'#5a3c22':'#1c4f8a','#ffffff');
      signMesh(lines,8.2,1.05,x-nx*.19,y+4.25,z-nz*.19,Math.atan2(-nx,-nz),S.ais?'#5a3c22':'#1c4f8a','#ffffff');
      // a sliding gate between the pillars (open) and a guard booth inside
      G.box(x+ex*6,y,z+ez*6,4,1.9,.08,ry,C('#2c4f3a'));G.box(x-nx*5+ex*7.5,y,z-nz*5+ez*7.5,2.4,2.6,2.4,ry,C('#efece4'),C('#9aa3a6'));
      if(S.ais){for(const[k,o]of[['us',-2.5],['il',2.5]]){const fx=x-nx*7+ex*o,fz=z-nz*7+ez*o,fy=meshY(fx,fz);G.box(fx,fy,fz,.12,9,.12,0,C('#d9dcdc'));
          SLD.flagAt(fx,fy+8.05,fz,ex,ez,2.4,1.6,flagC(k))}}}
    // American school: separate department buildings joined by open covered walkways (no corridors), a courtyard with trees and water, low skyline
    if(AISB.length){const big=AISB.filter(b=>b.A>80),WOOD=C('#6b4a2e'),ROOF=C('#efeeea'),PATH=C('#d3cab8');let nW=0;
      const inside=(x,z)=>AISB.some(b=>pip(b.P,x,z)),seen=new Set();
      for(const b of big){let o=null,od=95;for(const q of big){if(q===b)continue;const d=Math.hypot(q.cx-b.cx,q.cz-b.cz);if(d<od){od=d;o=q}}if(!o)continue;const key=Math.min(b.i,o.i)+'_'+Math.max(b.i,o.i);if(seen.has(key))continue;seen.add(key);
        const L=Math.hypot(o.cx-b.cx,o.cz-b.cz),dx=(o.cx-b.cx)/L,dz=(o.cz-b.cz)/L,ry=Math.atan2(dx,dz)+PI/2,st=3.6;
        for(let t=0;t<L;t+=st){const x=b.cx+dx*(t+st/2),z=b.cz+dz*(t+st/2);if(inside(x,z)||inside(x+dx*1.8,z+dz*1.8)||inside(x-dx*1.8,z-dz*1.8))continue;const y=meshY(x,z),G=tb(x,z,'det');
          G.box(x,y+.02,z,st+.02,.06,3.4,ry,PATH);for(const sg of[-1,1])G.box(x-dz*sg*1.5,y,z+dx*sg*1.5,.16,3.1,.16,ry,WOOD);G.box(x,y+3.1,z,st+.04,.14,3.8,ry,ROOF);G.box(x,y+2.95,z,st+.04,.16,.2,ry,WOOD);nW++}}
      // courtyard: the open point nearest the campus centre gets a reflecting pond ringed with trees
      let cx=0,cz=0,A=0;for(const b of big){cx+=b.cx*b.A;cz+=b.cz*b.A;A+=b.A}cx/=A;cz/=A;let pc=null;
      for(let r=0;r<60&&!pc;r+=3)for(let k=0;k<12&&!pc;k++){const x=cx+Math.cos(k*PI/6)*r,z=cz+Math.sin(k*PI/6)*r;if(!AISB.some(b=>Math.hypot(b.cx-x,b.cz-z)<Math.sqrt(b.A)*.75+9)&&!(mask(x,z)&1))pc=[x,z]}
      if(pc){const[x,z]=pc,y=meshY(x,z),G=tb(x,z,'det');G.box(x,y,z,12.6,.45,5.6,.3,C('#d9cba8'));G.box(x,y+.05,z,11.8,.42,4.8,.3,C('#3f8fa8'));
        for(let k=0;k<8;k++){const a=k*PI/4,tx=x+Math.cos(a)*11,tz=z+Math.sin(a)*8;if(!inside(tx,tz))TREES.push([tx,tz,rr(.9,1.2)])}
        for(let k=0;k<6;k++){const a=k*PI/3+.3,bx=x+Math.cos(a)*7.5,bz=z+Math.sin(a)*5.2;G.box(bx,meshY(bx,bz),bz,1.6,.45,.45,-a,C('#8a6a48'))}}
      console.log('EY AIS',AISB.length,'walkway bays',nW,'pond',!!pc)}
    console.log('EY schools',done.size)}
  // ---------------------------------------------------------------- v64: landmarks (rooftop name signs, council flags), kindergarten yards with shade sails, gas stations
  {const LM=/קניון|מועצה|ספרי|מרכז קהילתי|מתנ|כללית|מכבי|קהילת השחר/;let nL=0,nK=0,nG=0;
    for(const b of BL){if(!b.n||b.i===1267||!LM.test(b.n)||b.de===undefined||!inEY(b.cx,b.cz))continue;const P=b.P,a=P[b.de],c=P[(b.de+1)%P.length],L=Math.hypot(c[0]-a[0],c[1]-a[1]),[nx,nz]=b.dn,w=Math.min(14,Math.max(6,L*.8));
      const x=(a[0]+c[0])/2-nx*.4,z=(a[1]+c[1])/2-nz*.4,y=b.top+(b.roof===1?3:.65);const G=tb(x,z,'det');G.box(x-nx*.3,y,z-nz*.3,w*.9,1.4,.15,Math.atan2(nx,nz),C('#5d6467'));
      const col=/מועצה/.test(b.n)?'#1c4f8a':/קניון/.test(b.n)?'#b8322a':/כללית|מכבי/.test(b.n)?'#1f7a5a':'#2f3a44';
      {const tx=[b.n.length>26?b.n.split(/ [-–] |,/)[0]:b.n];signMeshG(tx,w,w*.18,x+nx*.09,y+1.4+w*.09,z+nz*.09,Math.atan2(nx,nz),col,'#ffffff');signMeshG(tx,w,w*.18,x-nx*.09,y+1.4+w*.09,z-nz*.09,Math.atan2(-nx,-nz),col,'#ffffff')}nL++;
      if(/מועצה/.test(b.n)){const ILF=flagCG('il');for(const o of[-3,0,3]){const fx=b.door[0]+nx*6-nz*o,fz=b.door[1]+nz*6+nx*o,fy=meshY(fx,fz);G.box(fx,fy,fz,.12,9,.12,0,C('#d9dcdc'));
          SLD.flagAt(fx,fy+8.05,fz,-nz,nx,2.4,1.6,ILF)}}}
    // kindergartens: fenced yard in front with a colourful shade sail, sandbox and toys
    const KC=[C('#e94b3c'),C('#f2c230'),C('#3c8dde'),C('#4cb050')];
    for(const b of BL){if(b.k!=='kindergarten'||!b.dn||!inEY(b.cx,b.cz))continue;const[nx,nz]=b.dn,x=b.door[0]+nx*7,z=b.door[1]+nz*7;if(nearB(x,z,1)&&pip(nearB(x,z,1).P,x,z))continue;
      const y=meshY(x,z),G=tb(x,z,'det'),ry=Math.atan2(nx,nz),ca=Math.cos(ry),sa=Math.sin(ry),L=(u,v)=>[x+u*ca+v*sa,z-u*sa+v*ca];
      for(const[u,v]of[[-4,-3],[4,-3],[4,3],[-4,3]]){const q=L(u,v);G.box(q[0],meshY(q[0],q[1]),q[1],.14,3.3,.14,0,C('#d0d4d6'))}
      G.box(x,y+3.25,z,8.4,.06,6.4,ry,KC[nK%4]);{const sb=L(-2,1.2);G.box(sb[0],y,sb[1],2.6,.25,2.6,ry,C('#e8d6a8'))}
      const s1=L(2,-1);G.box(s1[0],y,s1[1],.5,1.6,2.6,ry,KC[(nK+1)%4]);const s2=L(2.6,1.4);G.box(s2[0],y,s2[1],1.2,.7,1.2,ry,KC[(nK+2)%4]);
      for(const[u0,v0,u1,v1]of[[-5,-4,5,-4],[5,-4,5,4],[-5,4,5,4]]){const p0=L(u0,v0),p1=L(u1,v1),mx=(p0[0]+p1[0])/2,mz=(p0[1]+p1[1])/2,ln=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]);
        panel('rail',p0[0],p0[1],p1[0],p1[1],meshY(mx,mz),1.1,KC[(nK+3)%4],1.2)}nK++}
    // gas stations: canopy over pumps by the road, shop kiosk, price sign
    for(const p of D.P){if(p[0]!=='gas_station')continue;let x=B[0]+p[2]/10,z=B[2]+p[3]/10;if(!inEY(x,z))continue;const r=nearRoad(x,z,60,R=>DRIVE.has(R.cls));if(!r)continue;
      let nx=x-r.x,nz=z-r.z;const nl=Math.hypot(nx,nz)||1;nx/=nl;nz/=nl;x=r.x+nx*(r.R.w/2+8);z=r.z+nz*(r.R.w/2+8);
      const blk_=nearB(x,z,9);if(blk_&&Math.hypot(blk_.cx-x,blk_.cz-z)<Math.sqrt(blk_.A)*.6+7){x+=nx*8;z+=nz*8}
      const y=meshY(x,z),G=tb(x,z,'det'),ry=Math.atan2(r.dx,r.dz)+PI/2,ca=Math.cos(ry),sa=Math.sin(ry),L=(u,v)=>[x+u*ca+v*sa,z-u*sa+v*ca];
      G.box(x,y,z,18,.12,11,ry,C('#bdbab2'));
      for(const[u,v]of[[-6,-3],[6,-3],[-6,3],[6,3]]){const q=L(u,v);G.box(q[0],y,q[1],.45,5.2,.45,ry,C('#e9e9e6'))}
      G.box(x,y+5.2,z,16,.9,10,ry,C('#f4f4f2'));G.box(x,y+5.35,z,16.1,.5,10.1,ry,p[1]>=0&&/Delek|דלק/.test(NM[p[1]])?C('#e2201b'):/Yellow/.test(p[1]>=0?NM[p[1]]:'')?C('#f2c230'):C('#1e5aa8'));
      for(const u of[-3,3])for(const v of[-1.6,1.6]){const q=L(u,v);G.box(q[0],y+.12,q[1],.8,1.7,.5,ry,C('#d4d6d8'))}
      const k=L(0,9.5);G.box(k[0],y,k[1],10,3.4,5,ry,C('#f2f0ea'),C('#9aa3a6'));
      const ps=L(10.5,-4.5);G.box(ps[0],meshY(ps[0],ps[1]),ps[1],.4,6,.4,0,C('#8d9499'));
      for(const sg of[1,-1])signMeshG(['תחנת דלק',p[1]>=0?NM[p[1]]:''],2.2,2.8,ps[0]+Math.sin(ry)*.25*sg,meshY(ps[0],ps[1])+5.2,ps[1]+Math.cos(ry)*.25*sg,sg>0?ry:ry+PI,'#1e3a5f','#ffffff');
      obb(k[0],k[1],-ry,5,2.5,y+3.4,y-1);nG++}
    console.log('EY landmarks',nL,'kindergartens',nK,'gas',nG);PACK()}
/*@include src/ey3d.js*/PACK();/*@include src/eyland.js*/PACK();/*@include src/eyshops.js*//*@include src/eyaddr.js*//*@include src/hadassim.js*//*@include src/mallout.js*/PACK();/*@include src/eyrbt.js*/
/*@include src/mallstreet.js*//*@include src/eydet.js*//*@include src/eysigns.js*/  const IMS=[];const im=(g,m,list,fn,cast)=>{if(!list.length){INAME="";return null}const o=inst(g,m,list,fn,cast);IMS.push(o);return o};
  {const L=[];const b=(w,h,d,x,y,z,c)=>L.push({g:new THREE.BoxGeometry(w,h,d),m:T_(x,y,z),c:C(c)});/* v151: a real front door: leaf 1.0 x 2.1 m, steel frame around it */b(.09,2.19,.14,-.545,1.095,.05,'#3b3530');b(.09,2.19,.14,.545,1.095,.05,'#3b3530');b(1.18,.09,.14,0,2.145,.05,'#3b3530');
    const LF=[{g:new THREE.BoxGeometry(1.0,2.1,.06),m:T_(0,1.05,.03),c:C('#ffffff')},{g:new THREE.BoxGeometry(.8,.6,.02),m:T_(0,.52,.065),c:C('#d2d2d2')},{g:new THREE.BoxGeometry(.8,.6,.02),m:T_(0,1.45,.065),c:C('#d2d2d2')}];b(.05,.2,.05,.4,1.05,.09,'#d6c27a');b(1.7,.1,1.0,0,2.42,.5,'#e2ded6');b(1.5,.14,.7,0,-.05,.3,'#bdb7aa');b(.22,.12,.02,0,1.92,.07,'#1f4f8a');
    const L2=L.slice(0,3).concat([{g:new THREE.BoxGeometry(2.6,2.4,.06),m:T_(0,1.2,.03),c:C('#2d3a42')},{g:new THREE.BoxGeometry(3,.12,1.6),m:T_(0,2.6,.8),c:C('#d8d4cc')},{g:new THREE.BoxGeometry(2.6,.14,1),m:T_(0,-.05,.5),c:C('#bdb7aa')}]);
    const gd=[merge(L),merge(L2)];for(const k of[0,1])(INAME=k?'door_apt':'door_frame',im(gd[k],vcm({roughness:.5}),DOORL.filter(q=>q[4]===k),o=>TR(o[0],o[1],o[2],0,o[3],0),true))
    const dl=DOORL.filter(q=>q[4]===0),lm=(INAME='door_leaf',im(merge(LF),vcm({roughness:.45}),dl,o=>TR(o[0],o[1],o[2],0,o[3],0),false));if(lm)dl.forEach((o,i)=>lm.setColorAt(i,C(o[5])))}
  (INAME='tombstone',im(merge([{g:new THREE.BoxGeometry(.6,.9,.14),m:T_(0,.45,0),c:C('#e9e6de')},{g:new THREE.BoxGeometry(.8,.1,1.9),m:T_(0,.05,-.9),c:C('#d8d3c8')}]),vcm({}),STONES,o=>TR(o[0],o[1],o[2],0,o[3],0),false));
  (INAME='orchard_tree',im(merge([{g:new THREE.CylinderGeometry(.08,.12,1.1,6),m:T_(0,.55,0),c:C('#5a4532')},{g:new THREE.IcosahedronGeometry(1.5,1),m:TR(0,2.1,0,0,0,0,1,.85,1),c:C('#3f6a2e')}]),vcm({roughness:.9}),ORCH,o=>TR(o[0],o[1],o[2],0,o[0],0,o[3],o[3],o[3]),!LITE));
  {const bg=[],FC=['#b8327f','#d04a96','#9c2c6e','#c2407f','#4f7a35','#3f6a2e'];let sd=7;const rq=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};for(let k=0;k<26;k++){const a=rq()*6.28,r=.15+rq()*.75,y=.35+rq()*1.9*(1-r*.4);const s=.22+rq()*.26;bg.push({g:new THREE.IcosahedronGeometry(s,1),m:TR(Math.cos(a)*r,y,Math.sin(a)*r,rq(),rq(),0,1,.7+rq()*.4,1),c:C(FC[k%6])})}bg.push({g:new THREE.CylinderGeometry(.04,.07,1.2,5),m:T_(0,.6,0),c:C('#5a4532')});
    window.__EYFLOW=FLOW}
  // lamps (own ground heights)
PACK();/*@include src/eywalk.js*/PACK();/*@include src/eyirus.js*/
  const tubeG=(pts,r)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(q=>new THREE.Vector3(q[0],q[1],q[2]))),12,r,6,false);
  // v114: detailed street lamps. lampM = modern galvanised pole: flanged base with anchor bolts and an access door, tapered octagonal shaft
  //  with a joint collar, curved outreach arm with a clamp, flat LED luminaire (die-cast housing, cooling fins, glass panel underneath).
  //  lampO = the green heritage lantern of the town centre: fluted cast base with mouldings, collar rings, swan neck with a scroll,
  //  hanging lantern (crown, finial, four glazed panes, bowl). The glowing parts are the bulb instances below (night hook bulbMat).
  const lampM=(()=>{const L=[],cG='#8d9396',cD='#6f7579',cK='#4c5154';const add=(g,m,c)=>L.push({g,m,c:C(c)});
    add(new THREE.CylinderGeometry(.2,.22,.05,12),T_(0,.025,0),cD);for(let k=0;k<4;k++){const a=k*Math.PI/2+.785;add(new THREE.CylinderGeometry(.018,.018,.07,6),T_(Math.cos(a)*.16,.06,Math.sin(a)*.16),cK)}
    add(new THREE.CylinderGeometry(.1,.12,1.1,8),T_(0,.6,0),cG);add(new THREE.BoxGeometry(.09,.32,.02),T_(0,.75,.105),cD);
    add(new THREE.CylinderGeometry(.075,.1,3.5,8),T_(0,2.9,0),cG);add(new THREE.CylinderGeometry(.088,.088,.08,8),T_(0,1.18,0),cD);add(new THREE.CylinderGeometry(.08,.08,.06,8),T_(0,4.62,0),cD);
    add(new THREE.CylinderGeometry(.058,.075,.95,8),T_(0,5.12,0),cG);
    add(tubeG([[0,5.45,0],[0,5.85,.15],[0,6.02,.6],[0,5.99,1.08]],.045),T_(0,0,0),cG);add(new THREE.BoxGeometry(.11,.11,.14),T_(0,5.98,1.1),cD);
    add(new THREE.BoxGeometry(.32,.09,.72),T_(0,5.96,1.38),cD);add(new THREE.BoxGeometry(.3,.03,.68),T_(0,6.02,1.38),cG);
    for(let k=0;k<5;k++)add(new THREE.BoxGeometry(.012,.035,.5),T_(-.12+k*.06,6.05,1.38),cK);
    add(new THREE.BoxGeometry(.27,.015,.6),T_(0,5.905,1.38),'#c9ccc8');return merge(L)})();
  const lampO=(()=>{const L=[],cG='#3c6a57',cL='#4a7a66',cB='#cdb67a';const add=(g,m,c)=>L.push({g,m,c:C(c)});
    add(new THREE.CylinderGeometry(.24,.27,.12,16),T_(0,.06,0),cG);add(new THREE.CylinderGeometry(.16,.22,.7,16),T_(0,.47,0),cG);
    for(let k=0;k<12;k++){const a=k/12*Math.PI*2;add(new THREE.BoxGeometry(.03,.6,.03),T_(Math.cos(a)*.17,.47,Math.sin(a)*.17),cL)}
    add(new THREE.TorusGeometry(.17,.025,6,16),TR(0,.84,0,Math.PI/2,0,0),cG);add(new THREE.CylinderGeometry(.1,.14,.25,16),T_(0,.96,0),cG);
    add(new THREE.CylinderGeometry(.065,.085,4.2,10),T_(0,3.18,0),cG);for(const y of[1.12,2.4,5.25])add(new THREE.TorusGeometry(.08,.018,6,14),TR(0,y,0,Math.PI/2,0,0),cG);
    add(new THREE.SphereGeometry(.08,10,8),T_(0,5.42,0),cG);add(new THREE.ConeGeometry(.03,.14,8),T_(0,5.55,0),cG);
    add(tubeG([[0,5.1,0],[0,5.6,.25],[0,5.95,.75],[0,6.05,1.15],[0,6.0,1.3]],.035),T_(0,0,0),cG);
    add(new THREE.TorusGeometry(.13,.015,6,14,4.4),TR(0,5.55,.45,0,Math.PI/2,0),cG);
    add(new THREE.CylinderGeometry(.02,.02,.14,6),T_(0,6.0,1.3),cG);
    add(new THREE.ConeGeometry(.24,.16,8),T_(0,6.0,1.3),cG);add(new THREE.SphereGeometry(.035,8,6),T_(0,6.1,1.3),cB);
    add(new THREE.CylinderGeometry(.2,.2,.03,8),T_(0,5.91,1.3),cG);
    for(let k=0;k<4;k++){const a=k*Math.PI/2+.785;add(new THREE.BoxGeometry(.022,.34,.022),T_(Math.cos(a)*.15,5.73,1.3+Math.sin(a)*.15),cG)}
    add(new THREE.CylinderGeometry(.16,.07,.12,8),T_(0,5.5,1.3),cG);add(new THREE.SphereGeometry(.03,8,6),T_(0,5.42,1.3),cB);return merge(L)})();
  // v158: park lamps stand round the playgrounds and courts, never on their floors
  {const Q=[],R=[];for(const S of EYPRK.S){const a=[].concat(...S.s.map(q=>q[1]),S.open||[]);if(!a.length)continue;for(const q of S.s)Q.push(q[1]);if(S.open)Q.push(S.open);const[x0,x1,z0,z1]=bbox(a);for(const[x,z]of[[x0-2.2,z0-1],[x1+2.2,z1+1],[x1+2,z0-1.4]])R.push([x,z,(x0+x1)/2,(z0+z1)/2])}for(const k of['beach','skate','pond'])Q.push(EYPRK.X[k].p||EYPRK.X[k]);
    for(const q of EYPRK.C){const c=Math.cos(q[5]),s=Math.sin(q[5]),w=q[3]/2,d=q[4]/2;Q.push([[-w,-d],[w,-d],[w,d],[-w,d]].map(p=>[q[1]+p[0]*c-p[1]*s,q[2]+p[0]*s+p[1]*c]))}const BB=Q.map(bbox);let w=0;for(const o of LAMPS){let bad=false;for(let i=0;i<Q.length&&!bad;i++){const b=BB[i],e=1.3;if(o[0]>b[0]-e&&o[0]<b[1]+e&&o[1]>b[2]-e&&o[1]<b[3]+e)bad=[[0,0],[e,0],[-e,0],[0,e],[0,-e]].some(k=>pip(Q[i],o[0]+k[0],o[1]+k[1]))}if(!bad)LAMPS[w++]=o}LAMPS.length=w;
    for(const[x,z,cx,cz]of R){if(paveAt(x,z)&3||BL.some(b=>Math.abs(b.cx-x)<50&&Math.abs(b.cz-z)<50&&pip(b.P,x,z))||LAMPS.some(o=>Math.hypot(o[0]-x,o[1]-z)<9)||Q.some(P=>pip(P,x,z)))continue;LAMPS.push([x,z,meshY(x,z),Math.atan2(cx-x,cz-z)])}}
  {const LO=[],LM=[];for(const o of LAMPS)(inEY(o[0],o[1])&&!nearRoad(o[0],o[1],16,R=>R.n==='הנוטר')?LO:LM).push(o);
    INAME='lamp_modern';im(lampM,vcm({roughness:.45,metalness:.4}),LM,o=>TR(o[0],o[2],o[1],0,o[3],0),true);INAME='lamp_green';im(lampO,vcm({roughness:.5,metalness:.3}),LO,o=>TR(o[0],o[2],o[1],0,o[3],0),true)}
  // bus stops (real positions), traffic lights, power poles
  window.__EYLAMPS=LAMPS;
  const BUS=[],SIG=[],POLE=[],TOWR=[];for(const q of INF){if(!inBox(q.x,q.z))continue;const r=nearRoad(q.x,q.z,25,R=>DRIVE.has(R.cls));
    if(q.c==='bus_stop'&&r){let nx=q.x-r.x,nz=q.z-r.z;const l=Math.hypot(nx,nz)||1;if(l<.5){nx=-r.dz;nz=r.dx}const L_=Math.hypot(nx,nz);nx/=L_;nz/=L_;let o_=r.R.w/2+2.6;for(let k_=0;k_<16&&window.__KPIT&&(__KPIT(r.x+nx*(o_+1.8),r.z+nz*(o_+1.8))||__KPIT(r.x+nx*o_,r.z+nz*o_));k_++)o_-=.3;const x=r.x+nx*o_,z=r.z+nz*o_;BUS.push([x,meshY0(x,z)+.17,z,Math.atan2(-nx,-nz),q.n,r.x,r.z,nx,nz,r.R.w])}
    else if(q.c==='traffic_signals'&&r){for(const s of[-1,1]){const l=Math.hypot(r.dx,r.dz)||1,nx=-r.dz/l*s,nz=r.dx/l*s,x=r.x+nx*(r.R.w/2+.8),z=r.z+nz*(r.R.w/2+.8);SIG.push([x,meshY0(x,z)+.17,z,Math.atan2(r.dx/l*s,r.dz/l*s)])}}
    else if(q.c==='power_pole')POLE.push([q.x,meshY(q.x,q.z),q.z]);else if(q.c==='power_tower')TOWR.push([q.x,meshY(q.x,q.z),q.z])}
PACK();/*@include src/eymedian.js*//*@include src/eyroads.js*//*@include src/eyrails.js*/PACK();/*@include src/eybusstop.js*//*@include src/eybins.js*//*@include src/eyparks.js*/SLD.flush();
  if(!BSTOP){const bsG=merge([{g:new THREE.BoxGeometry(4.2,.1,1.7),m:T_(0,2.6,0),c:C('#e6e6e2')},{g:new THREE.BoxGeometry(4.3,.16,.08),m:T_(0,2.6,.86),c:C('#d9572c')},{g:new THREE.BoxGeometry(4.3,.06,1.75),m:T_(0,2.68,0),c:C('#d9572c')},{g:new THREE.BoxGeometry(.12,1.9,1.4),m:T_(-2.05,1.25,-.05),c:C('#f3f1ea')},{g:new THREE.BoxGeometry(.08,2.6,.08),m:T_(-1.9,1.3,-.7),c:C('#4f5559')},{g:new THREE.BoxGeometry(.08,2.6,.08),m:T_(1.9,1.3,-.7),c:C('#4f5559')},
    {g:new THREE.BoxGeometry(4,1.8,.04),m:T_(0,1.5,-.75),c:C('#9fb4bf')},{g:new THREE.BoxGeometry(3,.08,.45),m:T_(0,.46,-.45),c:C('#3b6fa0')},{g:new THREE.BoxGeometry(.06,2.8,.06),m:T_(2.4,1.4,.4),c:C('#9aa0a3')},{g:new THREE.BoxGeometry(.7,.5,.04),m:T_(2.4,2.75,.4),c:C('#1f5aa0')}]);
  im(bsG,vcm({roughness:.4,metalness:.2}),BUS,o=>TR(o[0],o[1],o[2],0,o[3],0),true);for(const q of BUS)solidBox(q[0],q[2],1.2,1.2,q[1]+2.6,q[1]+.6);}
(INAME='traffic_light',  im(merge([{g:new THREE.CylinderGeometry(.055,.06,2.6,10),m:T_(0,1.3,0),c:C('#3a3f42')},{g:new THREE.BoxGeometry(.32,.95,.24),m:T_(0,2.95,0),c:C('#24272a')},{g:new THREE.SphereGeometry(.1,8,6),m:T_(0,3.25,.13),c:C('#5a1210')},{g:new THREE.SphereGeometry(.1,8,6),m:T_(0,2.95,.13),c:C('#5a4a10')},{g:new THREE.SphereGeometry(.1,8,6),m:T_(0,2.65,.13),c:C('#1fd16a')}]),vcm({roughness:.4}),SIG,o=>TR(o[0],o[1],o[2],0,o[3],0),true));
  // v89: low-voltage poles along the town streets, like the street photos (OSM maps only a few); wires() links them
  if(window.__MT0!=='1'){let nP=0;const PG=new Map(),pk=(x,z)=>Math.floor(x/20)*100000+Math.floor(z/20),near=(x,z)=>{for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){const L=PG.get(pk(x+a*20,z+c*20));if(L)for(const q of L)if(Math.hypot(q[0]-x,q[2]-z)<22)return true}return false};
    for(const q of POLE){const k=pk(q[0],q[2]);if(!PG.has(k))PG.set(k,[]);PG.get(k).push(q)}
    ROADS.forEach((R,ri)=>{if(!DRIVE.has(R.cls)||R.cls==='service'||!R.P.some(q=>inEY(q[0],q[1])))return;const sd=ri%2?1:-1;let s=0,nx=14+(ri%5)*4;
      for(let i=0;i<R.P.length-1;i++){const a=R.P[i],b=R.P[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.1)continue;const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
        while(nx<s+L){const t=nx-s;nx+=38;if(t<6||t>L-6||R.n==='הנוטר')continue;for(const o of[R.w/2+2.4,R.w/2+3.2,R.w/2+1.7]){const x=a[0]+dx*t-dz*o*sd,z=a[1]+dz*t+dx*o*sd;if(!inEY(x,z)||(mask(x,z)&1))continue;if(near(x,z))break;const p=[x,meshY0(x,z),z];POLE.push(p);const k=pk(x,z);if(!PG.has(k))PG.set(k,[]);PG.get(k).push(p);solidCirc(x,z,.22,6);nP++;break}}
        s+=L}});console.log('EY street poles',nP)}
  // v73: wires run pole to pole (each pole joins its nearest neighbours within 75 m), poles turn to face along the line
  function wires(PL,maxd,arms,hy,sagK,col,nm){const pg=new Map(),pk_=(x,z)=>Math.floor(x/maxd)*100000+Math.floor(z/maxd);PL.forEach((p,i)=>{const k=pk_(p[0],p[2]);if(!pg.has(k))pg.set(k,[]);pg.get(k).push(i)});
    const seen=new Set(),SP=[];PL.forEach((p,i)=>{const nb=[];for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){const L=pg.get(pk_(p[0]+a*maxd,p[2]+c*maxd));if(L)for(const j of L){if(j===i)continue;const d=Math.hypot(PL[j][0]-p[0],PL[j][2]-p[2]);if(d>8&&d<maxd)nb.push([d,j])}}
      nb.sort((u,v)=>u[0]-v[0]);let ang=null;for(const[d,j]of nb.slice(0,2)){const q=PL[j],a_=Math.atan2(q[0]-p[0],q[2]-p[2]);if(ang===null)ang=a_;const k=i<j?i*1e6+j:j*1e6+i;if(seen.has(k))continue;seen.add(k);SP.push([i,j])}p[3]=ang===null?p[0]:ang});
    const W=[],seg=12;for(const[i,j]of SP){const a=PL[i],b=PL[j],aa=a[3]+PI/2,ab=b[3]+PI/2;for(const[o,dy]of arms){const ax=a[0]+Math.sin(aa)*o,az=a[2]+Math.cos(aa)*o,bx=b[0]+Math.sin(ab)*o,bz=b[2]+Math.cos(ab)*o,ya=a[1]+hy+dy,yb=b[1]+hy+dy,L=Math.hypot(bx-ax,bz-az),sag=sagK*L;
        for(let k=0;k<seg;k++){const t0=k/seg,t1=(k+1)/seg;W.push(ax+(bx-ax)*t0,ya+(yb-ya)*t0-sag*4*t0*(1-t0),az+(bz-az)*t0,ax+(bx-ax)*t1,ya+(yb-ya)*t1-sag*4*t1*(1-t1),az+(bz-az)*t1)}}}
    // each wire segment is a thin cross of two quads (lines are 1 px and vanish under the post pipeline)
    if(W.length){const n=W.length/6,pos=new Float32Array(n*8*3),idx=[];const r=nm==='ey_hv'?.024:.015;
      for(let k=0;k<n;k++){const ax=W[k*6],ay=W[k*6+1],az=W[k*6+2],bx=W[k*6+3],by=W[k*6+4],bz=W[k*6+5],dx=bx-ax,dz=bz-az,l=Math.hypot(dx,dz)||1,px=-dz/l*r,pz=dx/l*r,o=k*8;
        const v=[[ax,ay+r,az],[bx,by+r,bz],[bx,by-r,bz],[ax,ay-r,az],[ax+px,ay,az+pz],[bx+px,by,bz+pz],[bx-px,by,bz-pz],[ax-px,ay,az-pz]];v.forEach((q,j)=>pos.set(q,(o+j)*3));
        idx.push(o,o+1,o+2,o,o+2,o+3,o+4,o+5,o+6,o+4,o+6,o+7)}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();
      const ln=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:col,side:THREE.DoubleSide}));ln.name=nm;ln.userData.ey=1;scene.add(ln)}}
  // v73: wires run pole to pole (each pole joins its nearest neighbours), poles and pylons turn to face along the line
  if(window.__MT0!=='1')wires(POLE,140,[[-.8,0],[0,0],[.8,0]],8.62,.012,0x26292b,'ey_wires');
  // v89: the tan block noise walls beside the eastern bypass, traced from the KartaView street photos (camera path + the asphalt edge on its right)
  try{const NW=[[4.2,[[3238.0,-6669.4],[3230.5,-6615.2],[3222.0,-6561.4],[3213.5,-6508.1],[3205.1,-6454.7],[3196.8,-6401.0]]],[4.5,[[3158.0,-6159.5],[3153.9,-6133.2],[3149.8,-6107.5],[3145.8,-6081.4],[3141.9,-6055.6],[3137.9,-6030.0]]],
      [6.2,[[2998.0,-5143.5],[2990.1,-5092.7],[2982.4,-5041.0],[2974.9,-4988.4],[2967.3,-4936.4],[2959.4,-4884.7],[2951.0,-4833.0],[2942.3,-4781.1],[2933.4,-4729.6]]]];
    const c=cvs(256),g=c.getContext('2d');g.drawImage(noiseC(256,['#a88b63','#b5976d','#c1a37a','#ad9068'],14,5,26),0,0);
    for(let r=0;r<8;r++){const y=r*32;g.fillStyle='rgba(80,62,40,.55)';g.fillRect(0,y,256,2);for(let k=0;k<4;k++){const x=k*64+(r%2)*32;g.fillRect(x,y,2,32);
      g.fillStyle=`rgba(${Math.random()<.5?60:220},${Math.random()<.5?48:200},30,${Math.random()*.12})`;g.fillRect(x+2,y+2,62,30);g.fillStyle='rgba(80,62,40,.55)'}}
    for(let i=0;i<40;i++){g.fillStyle=`rgba(40,32,22,${Math.random()*.08})`;g.fillRect(Math.random()*256,0,1+Math.random()*3,256)}
    const T=ctex(c,true),M=new THREE.MeshStandardMaterial({map:T,roughness:.92,side:THREE.DoubleSide}),PM=new THREE.MeshStandardMaterial({color:C('#a6a299'),roughness:.85});
    const G=new GB(),Pp=new GB();let nW=0;
    for(const[h,P]of NW){const S=[];for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L,rx=-dz,rz=dx;
        for(let t=0;t<L;t+=1.5){const x0=a[0]+dx*t,z0=a[1]+dz*t;let o=2;while(o<22&&!(mask(x0+rx*o,z0+rz*o)&1))o+=.5;while(o<24&&(mask(x0+rx*o,z0+rz*o)&1))o+=.5;S.push([x0,z0,rx,rz,o<24?o+1.4:7])}}
      const od=S.map(q=>q[4]),sm_=od.map((_,i)=>{const w=od.slice(Math.max(0,i-4),i+5).sort((u,v)=>u-v);return w[w.length>>1]});
      const Q=S.map((q,i)=>[q[0]+q[2]*sm_[i],q[1]+q[3]*sm_[i]]);let u=0;
      for(let i=0;i<Q.length-1;i++){const a=Q[i],b=Q[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),ya=meshY0(a[0],a[1]),yb=meshY0(b[0],b[1]),nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L,u1=u+L/2.56;
        G.quad([a[0],ya-.4,a[1]],[b[0],yb-.4,b[1]],[b[0],yb+h,b[1]],[a[0],ya+h,a[1]],nx,0,nz,WHITE,[u,0,u1,0,u1,(h+.4)/2.56,u,(h+.4)/2.56]);u=u1;solidCirc(a[0],a[1],.45,h)}
      for(let d=0,i=0;i<Q.length-1;i++){const a=Q[i],b=Q[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if((d+=L)<4.6)continue;d=0;Pp.box(a[0],meshY0(a[0],a[1])-.3,a[1],.32,h+.45,.32,Math.atan2(b[0]-a[0],b[1]-a[1]),C('#a6a299'));}nW++}
    const m=new THREE.Mesh(G.geo(),M);m.castShadow=m.receiveShadow=true;m.name='ey_noisewall';scene.add(m);const pm=new THREE.Mesh(Pp.geo(),vcm({roughness:.85}));pm.castShadow=true;scene.add(pm);console.log('EY noise walls',nW)}catch(e){console.error('EY noise walls',e)}if(window.__MT0!=='1')wires(TOWR,480,[[-6.5,0],[6.5,0],[-4.8,5.5],[4.8,5.5],[0,10.6]],23.4,.022,0x4a4e50,'ey_hv');
  {const L=[],c=C('#8f969a'),bar=(x0,y0,z0,x1,y1,z1,r)=>{const dx=x1-x0,dy=y1-y0,dz=z1-z0,l=Math.hypot(dx,dy,dz),g=new THREE.CylinderGeometry(r,r,l,4,1,true);const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(dx/l,dy/l,dz/l));
      L.push({g,m:new THREE.Matrix4().compose(new THREE.Vector3((x0+x1)/2,(y0+y1)/2,(z0+z1)/2),q,new THREE.Vector3(1,1,1)),c})};
    const w=y=>3.2-2.2*Math.min(1,y/24);for(const sx of[-1,1])for(const sz of[-1,1])bar(sx*3.2,0,sz*3.2,sx*1,24,sz*1,.09);
    for(let k=0;k<8;k++){const y0=k*3,y1=y0+3;for(const[ax,az,bx,bz]of[[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]]){bar(ax*w(y0),y0,az*w(y0),bx*w(y1),y1,bz*w(y1),.04);bar(ax*w(y1),y1,az*w(y1),bx*w(y1),y1,bz*w(y1),.04)}}
    for(const[hw,y]of[[6.5,23.4],[4.8,28.9]]){bar(-hw,y,0,hw,y,0,.12);bar(-hw,y,0,0,y+1.6,0,.05);bar(hw,y,0,0,y+1.6,0,.05)}bar(0,24,0,0,34,0,.1);
    for(const[x,y]of[[-6.5,23.4],[6.5,23.4],[-4.8,28.9],[4.8,28.9]])L.push({g:new THREE.CylinderGeometry(.08,.08,1.1,6),m:T_(x,y-.55,0),c:C('#c9d3d6')});
    (INAME='pylon_hv',im(merge(L),vcm({roughness:.6,metalness:.4}),TOWR,o=>TR(o[0],o[1],o[2],0,o[3],0),true))}
  INAME='power_pole';im(merge([{g:new THREE.CylinderGeometry(.11,.2,9,8),m:T_(0,4.5,0),c:C('#9c9a93')},{g:new THREE.BoxGeometry(1.9,.14,.16),m:T_(0,8.4,0),c:C('#8e8c86')},
    {g:new THREE.CylinderGeometry(.05,.07,.22,6),m:T_(-.8,8.58,0),c:C('#7f8a8e')},{g:new THREE.CylinderGeometry(.05,.07,.22,6),m:T_(0,8.58,0),c:C('#7f8a8e')},{g:new THREE.CylinderGeometry(.05,.07,.22,6),m:T_(.8,8.58,0),c:C('#7f8a8e')}]),vcm({roughness:.9}),POLE,o=>TR(o[0],o[1],o[2],0,o[3],0),true);
  // street-name signs at junctions (blue, Hebrew, with the town's name)
  {const names=[...new Set(ROADS.filter(R=>R.n&&DRIVE.has(R.cls)).map(R=>R.n))].slice(0,256),idx=new Map(names.map((n,i)=>[n,i]));const c=cvs(2048,2048),g=c.getContext('2d'),CW=256,CH=64;
    names.forEach((n,i)=>{const x=(i%8)*CW,y=Math.floor(i/8)*CH;g.fillStyle='#1f4f96';g.fillRect(x,y,CW,CH);g.strokeStyle='#fff';g.lineWidth=3;g.strokeRect(x+4,y+4,CW-8,CH-8);g.fillStyle='#fff';g.textAlign='center';g.direction='rtl';let fs=30;g.font=`bold ${fs}px Arial`;while(g.measureText(n).width>CW-20&&fs>12){fs-=2;g.font=`bold ${fs}px Arial`}g.fillText(n,x+CW/2,y+34);g.font='14px Arial';g.fillText('אבן יהודה',x+CW/2,y+54)});
    const t=ctex(c);t.flipY=false;const SM=new THREE.MeshStandardMaterial({map:t,roughness:.4}),G=new GB(),P=new GB();
    const ends=new Map();ROADS.forEach(R=>{if(!R.n||!DRIVE.has(R.cls))return;for(const[e,o]of[[R.P[0],R.P[1]],[R.P[R.P.length-1],R.P[R.P.length-2]]]){const k=Math.round(e[0])+'_'+Math.round(e[1]);if(!ends.has(k))ends.set(k,[]);ends.get(k).push({R,e,o})}});
    for(const j of JUN){if(!inEY(j[0],j[1]))continue;const L=ends.get(Math.round(j[0])+'_'+Math.round(j[1]));if(!L)continue;const done=new Set();
      for(const q of L){if(done.has(q.R.n)||!idx.has(q.R.n))continue;done.add(q.R.n);const dx0=q.o[0]-q.e[0],dz0=q.o[1]-q.e[1],l=Math.hypot(dx0,dz0)||1,dx=dx0/l,dz=dz0/l,off=q.R.w/2+1.4,x=q.e[0]+dx*(off+2)-dz*off,z=q.e[1]+dz*(off+2)+dx*off;
        if(mask(x,z)&5)continue;const y=meshY(x,z)+.17,i=idx.get(q.R.n),u0=(i%8)*CW/2048,v0=Math.floor(i/8)*CH/2048,u1=u0+CW/2048,v1=v0+CH/2048;for(let k=0;k<9;k++)P.box(x,y+k*.3,z,.07,k===8?.35:.3,.07,0,k%2?C('#f2f2f2'):C('#1b1b1b'));
        const hw=.6,h=.3,ys=y+2.45;G.quad([x-dx*hw,ys,z-dz*hw],[x+dx*hw,ys,z+dz*hw],[x+dx*hw,ys+h,z+dz*hw],[x-dx*hw,ys+h,z-dz*hw],-dz,0,dx,WHITE,[u0,v1,u1,v1,u1,v0,u0,v0]);
        G.quad([x-dx*hw,ys,z-dz*hw],[x+dx*hw,ys,z+dz*hw],[x+dx*hw,ys+h,z+dz*hw],[x-dx*hw,ys+h,z-dz*hw],dz,0,-dx,WHITE,[u1,v1,u0,v1,u0,v0,u1,v0])}}
    if(G.p.length){const m=new THREE.Mesh(G.geo(),SM);scene.add(m);DET.push(m)}if(P.p.length){const m=new THREE.Mesh(P.geo(),metMat);m.castShadow=true;scene.add(m);DET.push(m)}}
  // welcome signs where the roads enter the town
  {const done=[];const sign=(t1,t2)=>{const c=cvs(512,256),g=c.getContext('2d');g.fillStyle='#f6f4ee';g.fillRect(0,0,512,256);g.fillStyle='#1d6b3a';g.fillRect(0,0,512,70);g.fillStyle='#fff';g.textAlign='center';g.direction='rtl';g.font='bold 44px Arial';g.fillText(t2,256,50);
      g.fillStyle='#1d3f6b';g.font='bold 96px Arial';g.fillText(t1,256,170);g.font='30px Arial';g.fillText('מועצה מקומית',256,228);const t=ctex(c);return new THREE.MeshStandardMaterial({map:t,roughness:.5,side:THREE.DoubleSide})};
    const M=sign('אבן יהודה','ברוכים הבאים'),G=new GB(),Pp=new GB();
    for(const R of ROADS){if(!DRIVE.has(R.cls)||R.w<6.5)continue;for(let i=0;i<R.P.length-1;i++){const a=R.P[i],c=R.P[i+1],ia=inEY(a[0],a[1]),ic=inEY(c[0],c[1]);if(ia===ic)continue;const o=ia?c:a,n=ia?a:c,dx=n[0]-o[0],dz=n[1]-o[1],l=Math.hypot(dx,dz)||1;
        if(done.some(q=>Math.hypot(q[0]-o[0],q[1]-o[1])<120))continue;done.push(o);const ux=dx/l,uz=dz/l,x=o[0]-uz*(R.w/2+3),z=o[1]+ux*(R.w/2+3);if(mask(x,z)&5)continue;const y=meshY(x,z);
        Pp.box(x-ux*1.6,y,z-uz*1.6,.12,3,.12,0,C('#9aa0a3'));Pp.box(x+ux*1.6,y,z+uz*1.6,.12,3,.12,0,C('#9aa0a3'));const h=y+1.6;G.quad([x+ux*2,h,z+uz*2],[x-ux*2,h,z-uz*2],[x-ux*2,h+2,z-uz*2],[x+ux*2,h+2,z+uz*2],-uz,0,ux,WHITE,[1,0,0,0,0,1,1,1]);solidCirc(x,z,.5,4)}}
    if(G.p.length){scene.add(new THREE.Mesh(G.geo(),M));const m=new THREE.Mesh(Pp.geo(),metMat);m.castShadow=true;scene.add(m)}}
  // ---------------------------------------------------------------- turn tile batches into meshes
  setTimeout(()=>{try{window.__EYMATS=MATS}catch(e){}},0);
  const MATS={apron:terrMat,asph:new THREE.MeshStandardMaterial({map:asphT,vertexColors:true,roughness:.9,envMapIntensity:.4,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),
    dirt:new THREE.MeshStandardMaterial({map:dirtT,roughness:.97,envMapIntensity:.25,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),
    gpath:new THREE.MeshStandardMaterial({map:paverT,vertexColors:true,roughness:.85,envMapIntensity:.3,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),paver:new THREE.MeshStandardMaterial({map:brickT,roughness:.85,envMapIntensity:.35,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),
    walk:new THREE.MeshStandardMaterial({map:walkT,color:new THREE.Color(.62,.6,.6),roughness:.85,envMapIntensity:.35,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),
    curb:triMat(ctex(gwStC,true),'c',.5,{roughness:.7,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-5}),mark:new THREE.MeshStandardMaterial({color:C('#ecebe4'),roughness:.6,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6}),
    roofF:roofFlatMat,roofT:roofTileMat,det:detMat,wall:vcm({roughness:.9}),gwP:gwPMat,gwS:gwSMat,hedge:gwHMat,rail:railMat,slat:slatMat,fringe:fringeMat,fbar:fenceMat,fmesh:meshFenceMat,courtS:vcm({roughness:.7,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),
    rubb:(()=>{const c=cvs(256),g=c.getContext('2d');g.fillStyle='#d6d6d6';g.fillRect(0,0,256,256);let s=11;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<9000;i++){const v=150+r()*105|0;g.fillStyle='rgb('+v+','+v+','+v+')';const x=r()*256,y=r()*256,q=1.2+r()*1.6;g.fillRect(x,y,q,q*(.6+r()*.7))}const m=ctex(c,true);m.repeat.set(2.5,2.5);m.wrapS=m.wrapT=THREE.RepeatWrapping;return new THREE.MeshStandardMaterial({map:m,bumpMap:m,bumpScale:.004,vertexColors:true,roughness:.92,envMapIntensity:.5,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4})})(),   // v158: rubber granules / sand of the playgrounds
    sail:new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.8}),fence:metMat};
  for(const k of FK)MATS['w_'+k]=wallMat[k];Object.assign(MATS,N3);Object.assign(MATS,IRM);
/*@include src/relief.js*//*@include src/pbrey.js*/

  const DETK=new Set(['det','wall','gwP','gwS','hedge','rail','slat','fringe','fbar','fmesh','mark','curb','sail','fence']);
  let tris=0;for(const[k,T]of TILES){for(const name in T){const G=T[name];if(!G.has())continue;const m=new THREE.Mesh(G.geo(),MATS[name]||detMat);tris+=m.geometry.index.count/3;
      // v124: yard terraces are drawn as offset rings round each house; where neighbours' rings meet, the interpolated normals made wavy dark bands
      //  across every garden. Gardens are level ground: light them as flat (the banks are only 1.6 m wide)
      if(name==='apron'){const na=m.geometry.attributes.normal;if(na){const A=na.array,st=na.itemSize,one=na.normalized?(A instanceof Int8Array?127:A instanceof Int16Array?32767:A instanceof Uint8Array?255:1):1,zero=na.normalized&&A instanceof Uint8Array?128:0;
        for(let i=0;i<na.count;i++){A[i*st]=zero;A[i*st+1]=one;A[i*st+2]=zero}na.needsUpdate=true}}
      const sh=!name.startsWith('ir_')&&name!=='asph'&&name!=='dirt'&&name!=='walk'&&name!=='paver'&&name!=='mark'&&name!=='courtS'&&name!=='rubb'&&name!=='fringe'&&name!=='gpath'&&name!=='apron'&&name!=='k_sg';m.castShadow=sh&&name!=='curb';if(m.material.userData&&m.material.userData.depth)m.customDepthMaterial=m.material.userData.depth;m.receiveShadow=true;m.geometry.computeBoundingSphere();m.userData.bs=m.geometry.boundingSphere.clone();m.userData.ey=1;m.userData.tk=k;if(name[0]==='n'&&name[1]==='_'){NEARM.push(m);m.visible=false}else if(N3W.has(name))FARM.push(m);m.name='ey_'+name;scene.add(m);if(DETK.has(name))DET.push(m);G.p=G.n=G.c=G.u=G.i=null;T[name]=null}}const NTILES=TILES.size;TILES.clear();try{FEN3.build()}catch(e){console.error('fen3',e)}
  // collision boxes (oriented) into the shared grid
  for(const o of OBB){for(let a=Math.floor(o.x0/CELL);a<=Math.floor(o.x1/CELL);a++)for(let b=Math.floor(o.z0/CELL);b<=Math.floor(o.z1/CELL);b++){const k=ck(a,b);let c=cells.get(k);if(!c)cells.set(k,c={b:[],c:[]});(c.o||(c.o=[])).push(o)}}
  // v112: groundY inside the town = the rendered terrain (meshY0, linear on the mesh grid), the asphalt (+.07) / sidewalk (+.17) lift, the garden
  //  terraces (__EYAP) and the roundabout islands. EYG.y (a smooth curve over the 20 m DEM) left people and cars 5-15 cm off the drawn ground.
  {const gx0=TX0,gx1=TX0+(TNX-1)*ST,gz0=TZ0,gz1=TZ0+(TNZ-1)*ST;
    window.__EYGY=(x,z)=>{if(x<=B[0]||x>=B[1]||z<=B[2]||z>=B[3]||x<=gx0||x>=gx1||z<=gz0||z>=gz1)return null;const h0=meshY0(x,z),m=mask(x,z);let h=h0+(m&1?.07:m&2?.17:0);
      const a=window.__EYAP?window.__EYAP(x,z):-1e9;if(a>h)h=a;const L=RBGY.get(Math.floor(x/32)*100003+Math.floor(z/32));
      if(L)for(const o of L){const dx=x-o.cx,dz=z-o.cz;if(dx*dx+dz*dz>=o.R*o.R)continue;const r=o.f(x,z,Math.sqrt(dx*dx+dz*dz),h0);if(r!==null&&r>h)h=r}if(window.__HADGY&&HADIN(x,z)){const r=window.__HADGY(x,z);if(r>h)h=r}return h}}
/*@include src/eybumps.js*/
  console.log('EY built',Math.round(performance.now()-t0),'ms, buildings',BL.length,'obb',OBB.length,'tris',Math.round(tris/1000)+'k','trees',TREES.length,'palms',PALMS.length,'signs',SIGNS.length);
  // ---------------------------------------------------------------- traffic routes, sidewalks for pedestrians, parked cars, doors
  const ELN=[];
  function park(){
    try{const lp=INT.LIVE();for(const d of LIVE_ADD)lp.push(d)}catch(e){console.error('EY doors',e)}
    try{// parked cars along the curbs of residential streets
      let n=0;for(const q of PKS){if(hs(q[0]*.31,q[1]*.27)>(q[3]?.78:.62))continue;   // v84: only in the marked bays, some left free
          parked.push({x:q[0],z:q[1],h:hs(q[0],q[1])<.5?q[2]:q[2]+PI,id:typeof parkPick==='function'?parkPick(rnd()):'sedan',col:pk(['#e9e9e6','#2d3f56','#8a8f86','#8b2d20','#1b1d20','#c8c2b0','#3f4c3a','#b9c2c8','#f2f2f0','#5c6670'])});n++}
      // v112: the walk's kerb cars skip spots within 5 m of another parked car, 6 m of a crossing or bus stop, 3 m of a garden gate
      const PG=new Map(),pgK=(x,z)=>Math.floor(x/8)*100003+Math.floor(z/8),pgAdd=(x,z)=>{const k=pgK(x,z);let L=PG.get(k);if(!L)PG.set(k,L=[]);L.push(x,z)},
        pgNear=(x,z,r)=>{for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const L=PG.get((Math.floor(x/8)+i)*100003+Math.floor(z/8)+j);if(L)for(let k=0;k<L.length;k+=2)if(Math.hypot(L[k]-x,L[k+1]-z)<r)return true}return false};
      for(const p_ of parked)if(Math.abs(p_.x-2200)<900&&Math.abs(p_.z+5800)<900)pgAdd(p_.x,p_.z);
      const AVO=[];for(const q of(window.__XW||[]))AVO.push(q[0],q[1],6);for(const q of INF)if(q.c==='bus_stop')AVO.push(q.x,q.z,6);{const g=window.__EYGATE||[];for(let k=0;k<g.length;k+=2)AVO.push(g[k],g[k+1],3)}
      const avo=(x,z)=>{for(let k=0;k<AVO.length;k+=3)if(Math.abs(AVO[k]-x)<AVO[k+2]&&Math.abs(AVO[k+1]-z)<AVO[k+2]&&Math.hypot(AVO[k]-x,AVO[k+1]-z)<AVO[k+2])return true;return false};
      let nWK=0;for(const q of(window.__WKPARK||[])){if(pgNear(q[0],q[1],5)||avo(q[0],q[1]))continue;pgAdd(q[0],q[1]);nWK++;parked.push({x:q[0],z:q[1],h:q[2],id:typeof parkPick==='function'?parkPick(rnd()):'sedan',col:pk(['#f2f2f0','#e9e9e6','#b9c2c8','#8a8f86','#1b1d20','#2d3f56','#5c6670','#c8c2b0','#8b2d20'])});n++}window.__WKPARKN=nWK;
      for(const q of INF){if(q.c!=='parking'||!inEY(q.x,q.z))continue;for(let k=0;k<6;k++){const x=q.x+(k%3-1)*2.8,z=q.z+(k>2?5.5:0);if(mask(x,z)&4)continue;if(rnd()<.7)parked.push({x,z,h:k>2?0:PI,id:typeof parkPick==='function'?parkPick(rnd()):'sedan',col:pk(['#e9e9e6','#2d3f56','#8a8f86','#1b1d20','#c8c2b0'])})}}
      console.log('EY parked',n)}catch(e){console.error('EY park',e)}
    try{if(typeof ISR!=='undefined'&&ISR.SEG){for(const R of ROADS){if(!SIDEW.has(R.cls))continue;for(const sg of[-1,1]){for(let i=0;i<R.P.length-1;i++){const a=R.P[i],c=R.P[i+1],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<4)continue;const nx=-(c[1]-a[1])/L*sg,nz=(c[0]-a[0])/L*sg,o=R.w/2+1.15;
          const s=[a[0]+nx*o,a[1]+nz*o,c[0]+nx*o,c[1]+nz*o];if(!inTown((s[0]+s[2])/2,(s[1]+s[3])/2))continue;ISR.SEG.push({s,w:1.4,L})}}}
        for(const R of ROADS)if(R.cls==='footway'||R.cls==='pedestrian'||R.cls==='path')for(let i=0;i<R.P.length-1;i++){const a=R.P[i],c=R.P[i+1],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L>4&&inEY(a[0],a[1]))ISR.SEG.push({s:[a[0],a[1],c[0],c[1]],w:.6,L})}}}catch(e){console.error('EY seg',e)}
    try{// traffic: chain drivable segments into long routes, preferring to go straight
      const DR=ROADS.filter(R=>DRIVE.has(R.cls)&&R.cls!=='service'),ek=q=>Math.round(q[0])+'_'+Math.round(q[1]),E=new Map();
      DR.forEach((R,i)=>{for(const e of[0,1]){const k=ek(e?R.P[R.P.length-1]:R.P[0]);if(!E.has(k))E.set(k,[]);E.get(k).push([i,e])}});
      const used=new Set(),routes=[];
      for(let s=0;s<DR.length;s++){if(used.has(s))continue;const R0=DR[s];let len=0;for(let i=0;i<R0.P.length-1;i++)len+=Math.hypot(R0.P[i+1][0]-R0.P[i][0],R0.P[i+1][1]-R0.P[i][1]);if(len<40&&R0.w<10)continue;
        let P=R0.P.slice();used.add(s);
        for(let it=0;it<30;it++){const end=P[P.length-1],pr=P[P.length-2],L=E.get(ek(end));if(!L)break;let best=null,bd=-2;
          for(const[i,e]of L){if(used.has(i))continue;const Q=e?DR[i].P.slice().reverse():DR[i].P;const d1x=end[0]-pr[0],d1z=end[1]-pr[1],d2x=Q[1][0]-Q[0][0],d2z=Q[1][1]-Q[0][1],c=(d1x*d2x+d1z*d2z)/((Math.hypot(d1x,d1z)*Math.hypot(d2x,d2z))||1);if(c>bd){bd=c;best=[i,Q]}}
          if(!best||bd<.5)break;used.add(best[0]);P=P.concat(best[1].slice(1))}
        let L=0;for(let i=0;i<P.length-1;i++)L+=Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]);if(L>220&&P.some(q=>inEY(q[0],q[1])))routes.push({P,w:R0.w})}
      routes.sort((a,b)=>b.P.length-a.P.length);
      // v151: driving lanes keep clear of the parked cars: a lane that passes a parking bay moves over until 35 cm are left between two real-width cars,
      // the oncoming lane moves over with it; the shift is spread along the street so cars drift gently instead of jumping sideways
      const PG=new Map(),pk=(x,z)=>Math.floor(x/12)*100000+Math.floor(z/12);for(const q of PKS.concat((window.__WKPARK||[]).map(o=>[o[0],o[1]])))((k)=>{if(!PG.has(k))PG.set(k,[]);PG.get(k).push(q)})(pk(q[0],q[1]));
      const laneClear=L=>{const n=L.length,S=new Float32Array(n),N=[];for(let i=0;i<n;i++){const a=L[Math.max(0,i-1)],b=L[Math.min(n-1,i+1)],l=Math.hypot(b.x-a.x,b.z-a.z)||1,nx=-(b.z-a.z)/l,nz=(b.x-a.x)/l;N.push([nx,nz]);let lo=0,hi=0;
          for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){const M=PG.get(pk(L[i].x+u*12,L[i].z+v*12));if(M)for(const q of M){const ex=q[0]-L[i].x,ez=q[1]-L[i].z,al=-ex*nz+ez*nx,la=ex*nx+ez*nz;if(Math.abs(al)>5.2||Math.abs(la)>4.75)continue;const need=Math.abs(la)<3?2.25:4.75,sh=need-Math.abs(la);if(sh>0){if(la>0)lo=Math.min(lo,-sh);else hi=Math.max(hi,sh)}}}
          S[i]=lo&&hi?(lo+hi)/2:lo||hi}
        for(let i=0;i<n;i++){let s=S[i];for(let j=Math.max(0,i-3);j<=Math.min(n-1,i+3);j++){const w=S[j]*(1-Math.abs(j-i)*.25);if(Math.abs(w)>Math.abs(s))s=w}s=Math.max(-1,Math.min(1,s));if(!s)continue;const x=L[i].x+N[i][0]*s,z=L[i].z+N[i][1]*s;if(paveAt(x,z)&1){L[i].nx=x;L[i].nz=z}}
        for(const p of L)if(p.nx!==undefined){p.x=p.nx;p.z=p.nz;delete p.nx;delete p.nz}};
      for(const r of routes.slice(0,LITE?40:90)){const l=ISR.lanes(r.P,()=>r.w>=10?Math.min(1.9,r.w/4):1.3);for(const L of l){laneClear(L);if(L.length<8||L.every(p=>HADIN(p.x,p.z)))continue;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of L){x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);z0=Math.min(z0,p.z);z1=Math.max(z1,p.z)}L.bb=[x0,x1,z0,z1];ELN.push(L)}}
      console.log('EY lanes',ELN.length)}catch(e){console.error('EY lanes',e)}}
  function lanes(f){if(!ELN.length||!inBox(f.x,f.z))return null;const o=ELN.filter(L=>f.x>L.bb[0]-220&&f.x<L.bb[1]+220&&f.z>L.bb[2]-220&&f.z<L.bb[3]+220);return o.length?o:null}
  function inBox(x,z){return x>B[0]+40&&x<B[1]-40&&z>B[2]+40&&z<B[3]-40}
  // ---------------------------------------------------------------- names (zone label), map, camera rays
  const NAMED=named.filter(q=>polyArea(q.P)>200);
  function name(x,z){if(!inBox(x,z))return null;if(HADIN(x,z))return 'כפר הנוער הדסים · בית הספר';const ins=inEY(x,z);
    const m=mask(x,z);if(m&3){const r=nearRoad(x,z,14,R=>!!R.n);if(r)return r.R.n+(ins?' · אבן יהודה':'')}
    for(const q of NAMED){const[x0,x1,z0,z1]=q.bb||(q.bb=bbox(q.P));if(x<x0||x>x1||z<z0||z>z1)continue;if(pip(q.P,x,z))return q.n+(ins&&q.n!=='אבן יהודה'?' · אבן יהודה':'')}
    const b=nearB(x,z,25);if(b&&b.n&&pip(b.P,x,z))return b.n+' · אבן יהודה';
    if(ins)return'אבן יהודה';const r=nearRoad(x,z,14,R=>!!R.n);if(r)return r.R.n;return'השרון'}
  function mapDraw(g,X0,Z0,R){try{const P=(q)=>[(q[0]-X0)/R,(q[1]-Z0)/R];const fp=(polys,col)=>{g.fillStyle=col;g.beginPath();for(const p of polys)for(const r of p){r.forEach((q,i)=>{const[x,y]=P(q);i?g.lineTo(x,y):g.moveTo(x,y)});g.closePath()}g.fill('evenodd')};
      // v132: GovMap street-map style (palette window.__GMC from core/36): white streets with a grey casing, main streets pale yellow, highways orange, beige buildings
      const C_=window.__GMC||{};
      for(const l of LU){const col={park:C_.park,garden:C_.park,forest:C_.wood,wood:C_.wood,playground:'#e4efd2',pitch:'#c6e3b0',school:'#f0e7d8',farmland:'#eeefd9',meadow:'#e6eed3',cemetery:'#dce3d2',grass:'#e3eed2',orchard:'#dcebc9'}[l.c];if(col)fp(l.polys,col)}
      fp(SWp,'#ebe8e2');fp(RDp,C_.path);
      g.save();g.strokeStyle=C_.roadE;g.lineWidth=Math.max(1,1.6/R*3);g.lineJoin='round';g.beginPath();for(const p of RA)for(const r of p){r.forEach((q,i)=>{const[x,y]=P(q);i?g.lineTo(x,y):g.moveTo(x,y)});g.closePath()}g.stroke();g.fillStyle=C_.road;g.fill('evenodd');g.restore();
      g.lineCap='round';g.lineJoin='round';for(const hw of[0,1])for(const R_ of ROADS){if(!R_.P||R_.P.length<2||!DRIVE.has(R_.cls))continue;const h=R_.cls==='trunk'||R_.cls==='motorway',m=h||R_.w>=10||R_.cls==='primary'||R_.cls==='secondary';if(!m||h!==!!hw)continue;
        g.strokeStyle=h?C_.hwy:C_.main;g.lineWidth=Math.max(1,R_.w*.62/R);g.beginPath();R_.P.forEach((q,i)=>{const[x,y]=P(q);i?g.lineTo(x,y):g.moveTo(x,y)});g.stroke()}
      g.fillStyle=C_.bld;g.strokeStyle=C_.bldE;g.lineWidth=Math.max(.4,.5*3/R);for(const b of BL){g.beginPath();b.P.forEach((q,i)=>{const[x,y]=P(q);i?g.lineTo(x,y):g.moveTo(x,y)});g.closePath();g.fill();g.stroke()}
      for(const w of WAT)fp(w.polys,C_.water)}catch(e){console.error('EY map',e)}}
  // a crisp map image of the whole town (land, fields, roads, every building) for the world map and the minimap
  let MIMG=null;
  function mapImg(){if(MIMG)return MIMG;const R=LITE?6:3,W=Math.ceil((B[1]-B[0])/R),H=Math.ceil((B[3]-B[2])/R),c=cvs(W,H),g=c.getContext('2d');
    const s=12,w=Math.ceil((B[1]-B[0])/s),h=Math.ceil((B[3]-B[2])/s),m=cvs(w,h),mg=m.getContext('2d'),im=mg.createImageData(w,h),d=im.data;
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){const y=EYG.y(B[0]+(i+.5)*s,B[2]+(j+.5)*s);if(y===null||!(y>.2))continue;const k=(j*w+i)*4,t=Math.max(0,Math.min(1,y/70));
      d[k]=242-6*t;d[k+1]=239-4*t;d[k+2]=233-8*t;d[k+3]=255}
    mg.putImageData(im,0,0);g.imageSmoothingEnabled=true;g.drawImage(m,0,0,W,H);g.globalCompositeOperation='source-atop';mapDraw(g,B[0],B[2],R);g.globalCompositeOperation='source-over';
    MIMG={c,x:B[0],z:B[2],w:W*R,h:H*R};return MIMG}
  setTimeout(()=>{try{mapImg()}catch(e){}},2500);
  // free the CPU copies of the town's static geometry once it is on the GPU (about 300 MB less memory); a lost GL context then reloads the page
  function dropCPU(){try{const drop=function(){this.array=null};let n=0;scene.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!(o.userData.ey||(o.parent&&o.parent.userData&&o.parent.userData.ey)))return;const G=o.geometry,A=G.attributes;if(!A.position||!A.position.array)return;
      if(!G.boundingSphere)G.computeBoundingSphere();for(const k in A)A[k].onUpload(drop);if(G.index)G.index.onUpload(drop);n++});window.__EYDROP=n}catch(e){}}
  // ray vs oriented boxes (third-person camera)
  function ray(ox,oy,oz,dx,dy,dz,best){const seen=new Set(),st=CELL/2;for(let s=0;s<=best+st;s+=st){const x=ox+dx*Math.min(s,best),z=oz+dz*Math.min(s,best),c=cells.get(ck(Math.floor(x/CELL),Math.floor(z/CELL)));if(!c||!c.o)continue;
      for(const q of c.o){if(seen.has(q)||q.off)continue;seen.add(q);const rx=ox-q.cx,rz=oz-q.cz,lx=rx*q.ca+rz*q.sa,lz=-rx*q.sa+rz*q.ca,ux=dx*q.ca+dz*q.sa,uz=-dx*q.sa+dz*q.ca;let t0=0,t1=best,a,b;
        if(Math.abs(ux)<1e-9){if(lx<-q.hw||lx>q.hw)continue}else{a=(-q.hw-lx)/ux;b=(q.hw-lx)/ux;if(a>b){const t=a;a=b;b=t}if(a>t0)t0=a;if(b<t1)t1=b;if(t0>t1)continue}
        if(Math.abs(uz)<1e-9){if(lz<-q.hd||lz>q.hd)continue}else{a=(-q.hd-lz)/uz;b=(q.hd-lz)/uz;if(a>b){const t=a;a=b;b=t}if(a>t0)t0=a;if(b<t1)t1=b;if(t0>t1)continue}
        if(Math.abs(dy)<1e-9){if(oy<q.y0||oy>q.h)continue}else{a=(q.y0-oy)/dy;b=(q.h-oy)/dy;if(a>b){const t=a;a=b;b=t}if(a>t0)t0=a;if(b<t1)t1=b;if(t0>t1)continue}
        if(t0<best)best=t0}}return best}
  // ---------------------------------------------------------------- per-frame: hide far detail, light the lamps at night
  let acc=0,bulbIM=null,glow=null;
  // v73: real 3D grass on every lawn, park and verge of the town (streamed in 8 m cells around the camera, like the wild lands). A blade grows
  // only where the painted ground is green and nothing else is there (roads, sidewalks, buildings, water), so no patch of ground is bare.
  // v83: the lawn IS the ground: shell-textured grass carpet (no grass card objects). A ground-hugging patch around the camera is drawn NL times,
  // each copy a few millimetres higher; a strand map decides which strands reach each height, so the ground reads as dense living grass with depth,
  // wind and self-shadowing. Grass only where the painted ground is lawn, never on the worn soil patches (same dmAt mask), and it fades out by R.
  const EYGR=(()=>{try{if(window.__ULTRA)return null;const IOS=window.__MT0==='1',NL=LITE?6:IOS?7:window.__MOB?10:16,R=LITE?16:IOS?20:window.__MOB?24:32,H=.075,CELL=1;
    const N=Math.ceil(R*2/CELL)+1,pos=new Float32Array(N*N*3),ix=[];for(let j=0;j<N-1;j++)for(let i=0;i<N-1;i++){const a=j*N+i,b=a+1,c=a+N,d=c+1;ix.push(a,c,b,b,c,d)}
    const geo=new THREE.BufferGeometry();const pa=new THREE.BufferAttribute(pos,3);pa.setUsage(THREE.DynamicDrawUsage);geo.setAttribute('position',pa);
    const nrm=new Float32Array(N*N*3);for(let k=0;k<N*N;k++)nrm[k*3+1]=1;geo.setAttribute('normal',new THREE.BufferAttribute(nrm,3));geo.setIndex(ix);
    // v139: strand map with real blade sizes: every blade is a small cone (~5 mm) on a jittered grid, 1024 px over 2.4 m (512 on phones)
    const SN=LITE||window.__MOB?512:1024,ST_=5,NB=Math.floor(SN/ST_),sC=cvs(SN),sg=sC.getContext('2d'),sim=sg.createImageData(SN,SN),sD=sim.data;let sd=77;const r=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
    for(let k=0;k<SN*SN;k++)sD[k*4+3]=255;for(let j=0;j<NB;j++)for(let i=0;i<NB;i++){if(r()<.06)continue;const x=(i+r())*SN/NB,y=(j+r())*SN/NB,h=90+Math.pow(r(),.6)*190,g1=r()*255,b1=r()<.15?255:r()*90,rd=(SN>512?2.1:1.5)+r()*.9;
      for(let b=-3;b<=3;b++)for(let a=-3;a<=3;a++){const X=Math.floor(x)+a,Y=Math.floor(y)+b,d=Math.hypot(X+.5-x,Y+.5-y)/rd;if(d>=1)continue;const o=((((Y%SN)+SN)%SN)*SN+(((X%SN)+SN)%SN))*4,v=Math.min(255,h*(1-d*d*.75));if(v>sD[o]){sD[o]=v;sD[o+1]=g1;sD[o+2]=b1}}}sg.putImageData(sim,0,0);
    const sT=new THREE.CanvasTexture(sC);sT.wrapS=sT.wrapT=THREE.RepeatWrapping;sT.flipY=false;sT.magFilter=THREE.LinearFilter;sT.minFilter=THREE.LinearMipmapLinearFilter;
    const U={uB:{value:new THREE.Vector4(B[0],B[2],B[1]-B[0],B[3]-B[2])},tG:{value:groundT},tDM:{value:DMT},tLawn:{value:LAWN.t},uLM:{value:LAWN.mean},tS:{value:sT},uNB:{value:0},uT:{value:0},uH:{value:H},uR:{value:R},uKH:(window.__KHOLE=window.__KHOLE||{value:[0,1,2,3].map(()=>new THREE.Vector4(0,0,-1e9,0))})};window.__EYGRU=U;if(window.__EYTER){U.tLawn.value=__EYTER.tL.value;U.uLM.value=__EYTER.mL.value}
    const mat=new THREE.MeshStandardMaterial({roughness:.95,metalness:0,envMapIntensity:.25,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
    mat.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
      sh.vertexShader='uniform float uH;varying vec3 vSW;varying float vHL;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nvHL=instanceMatrix[3].y/uH;vSW=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;\n#endif');
      sh.fragmentShader='uniform sampler2D tG,tDM,tLawn,tS;uniform vec4 uB;uniform vec3 uLM;uniform float uT,uR,uNB;uniform vec4 uKH[4];varying vec3 vSW;varying float vHL;\n'+sh.fragmentShader.replace('#include <map_fragment>',`
 if(dot(uKH[0].xy,vSW.xz)<uKH[0].z&&dot(uKH[1].xy,vSW.xz)<uKH[1].z&&dot(uKH[2].xy,vSW.xz)<uKH[2].z&&dot(uKH[3].xy,vSW.xz)<uKH[3].z)discard;
 vec3 gc=texture2D(tG,(vSW.xz-uB.xy)/uB.zw).rgb;float gr=smoothstep(1.04,1.2,gc.g/max(max(gc.r,gc.b),1e-3));
 float dm=texture2D(tDM,vSW.xz/23.).r*.6+texture2D(tDM,vSW.zx/61.+.37).r*.4;float bare=smoothstep(.6,.652,dm);
 float cd=distance(cameraPosition.xz,vSW.xz),fade=1.-smoothstep(min(12.,uR*.55),min(20.,uR),cd);float h=vHL;
 vec2 w=vec2(sin(uT*1.4+vSW.x*.31+vSW.z*.17)+.4*sin(uT*3.1+vSW.z*1.3),cos(uT*1.2+vSW.z*.27))*.016*h*h;
 vec4 sn=texture2D(tS,(vSW.xz+w)*.42);float clump=texture2D(tS,vSW.zx*.021).g;
 float hh=sn.r*gr*fade*(1.-bare)*mix(.7,1.15,clump);if(uNB>0.)hh*=mix(uNB>8.?.34:.66,1.,smoothstep(uNB*.5,uNB,cd));/* the modelled blades (eyground3d) take over near the camera */if(hh<h)discard;
 vec3 lw=sRGBToLinear(texture2D(tLawn,vSW.xz*.5)).rgb,base=sRGBToLinear(vec4(gc,1.)).rgb;
 vec3 col=base*mix(vec3(1.),lw/uLM,.55)*vec3(.9,.84,1.1);col=mix(vec3(dot(col,vec3(.3,.59,.11))),col,.82);col*=mix(.62,1.4,h)*mix(.8,1.22,sn.g)*mix(.88,1.12,clump);
 col=mix(col,col*vec3(1.22,1.1,.62),h*h*sn.b*.5);diffuseColor.rgb=col;`).replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);')};
    mat.customProgramCacheKey=()=>'eyshell';
    const IM=new THREE.InstancedMesh(geo,mat,NL);const _m=new THREE.Matrix4();for(let k=0;k<NL;k++){_m.makeTranslation(0,H*(k+1)/NL,0);IM.setMatrixAt(k,_m)}
    IM.frustumCulled=false;IM.castShadow=false;IM.receiveShadow=true;IM.name='ey_lawn';IM.visible=false;scene.add(IM);
    let lx=1e9,lz=1e9;return function(){const cx=camera.position.x,cz=camera.position.z;U.uT.value=performance.now()/1000;
      if(!Q_.grass||!inBox(cx,cz)||camera.position.y-meshY(cx,cz)>60||(typeof INTON!=='undefined'&&INTON)){IM.visible=false;lx=1e9;return}IM.visible=true;
      const sx=Math.round(cx/4)*4,sz=Math.round(cz/4)*4;if(sx===lx&&sz===lz)return;lx=sx;lz=sz;const x0=sx-R,z0=sz-R;
      for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=(j*N+i)*3,x=x0+i*CELL,z=z0+j*CELL;pos[k]=x;pos[k+1]=meshY(x,z)+.006;pos[k+2]=z}pa.needsUpdate=true}}catch(e){console.error('eylawn',e);return null}})();
/*@include src/eyground3d.js*/
  function update(dt){try{EYGR&&EYGR();GND3&&GND3()}catch(e){}acc+=dt;if(acc<.4)return;acc=0;const cx=camera.position.x,cz=camera.position.z,cy=camera.position.y,far=cy>150&&!window.__M3DREAL?0:(LITE?520:900)*Q_.vd;
    {const nd=LITE?190:340,hi=cy>260,nr=new Set();if(!hi&&N3TILE){const ks=new Set(N3TILE.keys());for(const m of NEARM)ks.add(m.userData.tk);for(const k of ks){const ix=Math.floor(k/100),iz=k-ix*100,x0=B[0]+ix*TS,z0=B[2]+iz*TS,ddx=Math.max(x0-cx,0,cx-x0-TS),ddz=Math.max(z0-cz,0,cz-z0-TS);if(Math.hypot(ddx,ddz)<nd)nr.add(k)}}
      LODI.tiles(nr);for(const m of NEARM)m.visible=nr.has(m.userData.tk);for(const m of FARM)m.visible=!nr.has(m.userData.tk);if(N3TILE)for(const[k,a]of N3TILE){const v=nr.has(k);for(const o of a)o.visible=v}
      try{if(N3.m_night)for(const q of N3.m_night)q[0][q[1]]=q[2]+(q[3]-q[2])*nightF;ROOMU.n.value=nightF;N3.glassL.userData.uLit.value=Math.min(1,nightF*1.25);if(N3.k_glass)N3.k_glass.emissiveIntensity=.04+nightF*1.2;if(N3.k_dl)N3.k_dl.emissiveIntensity=.4+nightF*2.5;if(N3.w_led)N3.w_led.emissiveIntensity=.15+nightF*3;if(N3.bs_lit)N3.bs_lit.emissiveIntensity=.35+nightF*1.4;if(N3.k_shop)N3.k_shop.emissiveIntensity=.12+nightF*.85;if(N3.k_bulb)N3.k_bulb.emissiveIntensity=.2+nightF*3.2;if(N3.k_ban)for(const q of N3.k_ban)q.emissiveIntensity=.1+nightF*.5;if(N3.k_sign)N3.k_sign.emissiveIntensity=.3+nightF*1.1;if(N3.s_sign)N3.s_sign.emissiveIntensity=.3+nightF*1.3;if(N3.eyplate)for(const m of N3.eyplate)m.emissiveIntensity=.15+nightF*.9}catch(e){}}
    for(const m of DET){const s=m.userData.bs||m.geometry.boundingSphere;if(!s){m.geometry.computeBoundingSphere();continue}/* v123: chunks.js swaps big batches (>30k verts) for an empty geometry + chunk children, so keep the original sphere (those batches used to vanish) */m.visible=far>0&&Math.hypot(s.center.x-cx,s.center.z-cz)-s.radius<far}
    try{FEN3.vis(cx,cz,far)}catch(e){}
    try{if(!bulbIM&&LAMPS.length&&typeof bulbMat!=='undefined'){const LO=LAMPS.filter(o=>inEY(o[0],o[1])),LM=LAMPS.filter(o=>!inEY(o[0],o[1]));const gO=new THREE.CylinderGeometry(.145,.12,.34,8);gO.translate(0,5.73,1.3);const gM=new THREE.BoxGeometry(.25,.02,.58);gM.translate(0,5.895,1.38);if(LO.length)inst(gO,bulbMat,LO,o=>TR(o[0],o[2],o[1],0,o[3],0),false);bulbIM=LM.length?inst(gM,bulbMat,LM,o=>TR(o[0],o[2],o[1],0,o[3],0),false):1}}catch(e){bulbIM=1}}
  const lab=[['אבן יהודה',3420+EYSH[0],-700+EYSH[1],0],...NAMED.filter(q=>/בי"ס|ביה"ס|בית ספר|תיכון|שמורת|פארק|גן /.test(q.n)).slice(0,24).map(q=>{const b=bbox(q.P);return[q.n,(b[0]+b[1])/2,(b[2]+b[3])/2,.22]})];
  try{window.__WLAB=(window.__WLAB||[]).concat(lab)}catch(e){}
  return{shapeOf:SHPR,