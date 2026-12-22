/* ---------- v60 ארץ חיה: life on the open land. Paved country roads with markings, moshav villages (houses with tiled roofs, gardens,
   sidewalks, street lamps, a grocery, a community hall, a water tower, a bus stop, a cowshed, a chicken house, greenhouses, parked cars, every house
   enterable), farm fields (wheat, crops, ploughed soil, orchards, vineyards, flower fields, fenced pastures), animals (cows, horses, sheep, goats,
   gazelles, wild boars) that graze, walk, trot and run away from you, flocks of birds, eagles over the cliffs, storks, ducks on the lakes,
   villagers / hikers / farmers walking, and traffic on the country roads. Layout comes from WLG (wild_gy.js). ---------- */
const LIFE=(()=>{
  const LITE=!!window.__LITE,ULTRA=!!window.__ULTRA,MOB=!!window.__MOB;
  const{REG,VILS,ROADS,FIELDS,regAt,sm}=WLG,PI=Math.PI;
  let S_=777;const rnd=()=>{S_=(S_*16807)%2147483647;return S_/2147483647},rr=(a,b)=>a+rnd()*(b-a),pk=a=>a[Math.floor(rnd()*a.length)];
  const cvs=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h||w;return c};
  const aniso=Math.min(16,renderer.capabilities.getMaxAnisotropy());
  const tex=(c,rep)=>{const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=aniso;return t};
  const noise=(N,oct,c0)=>WILD.fbmT(N,oct,c0);
  function paint(N,n,cols,jit){const c=cvs(N),g=c.getContext('2d'),im=g.createImageData(N,N),d=im.data,cs=cols.map(h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]);
    for(let i=0;i<N*N;i++){let v=(n[i]-.2)/.6;v=v<0?0:v>.999?.999:v;const f=v*(cs.length-1),k=Math.floor(f),t=f-k,a=cs[k],b=cs[k+1]||a;for(let q=0;q<3;q++)d[i*4+q]=a[q]+(b[q]-a[q])*t+(jit?(Math.random()-.5)*jit:0);d[i*4+3]=255}
    g.putImageData(im,0,0);return c}
  const UB=new THREE.BoxGeometry(1,1,1),UCY=new THREE.CylinderGeometry(.5,.5,1,10),USP=new THREE.SphereGeometry(1,12,9);
  const bx=(B,x,y,z,w,h,d,c,ry)=>B.push({g:UB,m:TR(x,y+h/2,z,0,ry||0,0,w,h,d),c:typeof c==='string'?C(c):c});
  const cy=(B,x,y,z,r,h,c)=>B.push({g:UCY,m:TR(x,y+h/2,z,0,0,0,r*2,h,r*2),c:typeof c==='string'?C(c):c});
  const GY=(x,z)=>groundY(x,z);
  // ================================================================ paved roads: asphalt, white edge lines, dashed centre line, gravel shoulders
  const asphT=(()=>{const N=256,Hh=512,c=cvs(N,Hh),g=c.getContext('2d');const n=noise(256,5,8);const a=paint(256,n,['#3d3f41','#47494b','#525354','#5c5c5a']);
    g.drawImage(a,0,0,N,256);g.drawImage(a,0,256,N,256);
    for(let i=0;i<5000;i++){g.fillStyle=Math.random()<.5?'rgba(20,20,22,.35)':'rgba(150,148,140,.3)';g.fillRect(Math.random()*N,Math.random()*Hh,1.2,1.2)}
    for(let i=0;i<14;i++){g.strokeStyle='rgba(18,18,18,.35)';g.lineWidth=1;g.beginPath();let x=20+Math.random()*216,y=Math.random()*Hh;g.moveTo(x,y);for(let k=0;k<5;k++){x+=(Math.random()-.5)*16;y+=Math.random()*18;g.lineTo(x,y)}g.stroke()}
    // shoulders fade to gravel
    for(const[x0,x1]of[[0,14],[242,256]]){const gr=g.createLinearGradient(x0,0,x1,0);gr.addColorStop(x0?0:1,'rgba(150,135,110,0)');gr.addColorStop(x0?1:0,'rgba(150,135,110,.95)');g.fillStyle=gr;g.fillRect(x0,0,x1-x0,Hh)}
    g.fillStyle='rgba(236,234,226,.92)';g.fillRect(20,0,6,Hh);g.fillRect(230,0,6,Hh);
    for(let y=0;y<Hh;y+=128)g.fillRect(125,y,6,48);
    const im=g.getImageData(0,0,N,Hh);for(let i=0;i<im.data.length;i+=4){const u=(i/4)%N;const e=Math.min(u,N-1-u);im.data[i+3]=e<3?0:e<8?255*(e-3)/5:255}g.putImageData(im,0,0);
    return tex(c,true)})();
  const roadMat=new THREE.MeshStandardMaterial({map:asphT,alphaTest:.4,roughness:.88,metalness:0,envMapIntensity:.35,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6});
  {const p=[],u=[],ix=[];let ri=0;for(const T of ROADS){if(!T.pv)continue;ri++;const prof=T.prof,hw=T.v?4.3:4.1,lift=.05+(T.v&&T.P===T.v.cross?.02:0)+ri*.001;let s=0;
      for(let i=0;i<prof.length;i++){const a=prof[Math.max(0,i-1)],b=prof[Math.min(prof.length-1,i+1)];let dx=b.x-a.x,dz=b.z-a.z;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;if(i)s+=Math.hypot(prof[i].x-prof[i-1].x,prof[i].z-prof[i-1].z);
        const base=p.length/3;for(const sd of[-1,1]){const x=prof[i].x-dz*hw*sd,z=prof[i].z+dx*hw*sd;p.push(x,GY(x,z)+lift,z);u.push(sd<0?0:1,s/16)}if(i)ix.push(base-2,base-1,base,base-1,base+1,base)}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();
    const m=new THREE.Mesh(g,roadMat);m.receiveShadow=true;m.renderOrder=1;scene.add(m);window.__ROADM=m}
  // ================================================================ farm fields
  const N5=512;
  const FT={};
  FT[1]=(()=>{const c=paint(N5,noise(N5,4,8),['#a8873f','#b99748','#caa95a','#d6b96c','#c9a24c']),g=c.getContext('2d');
    for(let i=0;i<22000;i++){const x=Math.random()*N5,y=Math.random()*N5;g.strokeStyle=pk(['rgba(240,210,130,.5)','rgba(140,105,40,.45)','rgba(205,170,85,.5)']);g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.lineTo(x+(Math.random()-.5)*2,y-4-Math.random()*6);g.stroke()}
    for(let y=0;y<N5;y+=16){g.fillStyle='rgba(90,70,30,.12)';g.fillRect(0,y,N5,3)}return c})();
  FT[2]=(()=>{const c=paint(N5,noise(N5,4,8),['#5b4532','#6a5039','#76593f']),g=c.getContext('2d');
    for(let y=8;y<N5;y+=32){g.fillStyle='rgba(40,28,18,.35)';g.fillRect(0,y+12,N5,6);for(let x=0;x<N5;x+=5+Math.random()*4){const r=4+Math.random()*5;g.fillStyle=pk(['#3f6b2a','#4d7d30','#5b8c36','#35602a']);g.beginPath();g.ellipse(x,y+4,r,r*.8,Math.random()*3,0,7);g.fill();
      g.fillStyle='rgba(170,210,110,.35)';g.beginPath();g.arc(x-1,y+2,r*.4,0,7);g.fill()}}return c})();
  FT[3]=(()=>{const c=paint(N5,noise(N5,5,6),['#4e3926','#5e4530','#6e533a','#7d6146']),g=c.getContext('2d');
    for(let y=0;y<N5;y+=20){const gr=g.createLinearGradient(0,y,0,y+20);gr.addColorStop(0,'rgba(30,20,12,.4)');gr.addColorStop(.45,'rgba(150,120,90,.25)');gr.addColorStop(1,'rgba(30,20,12,.35)');g.fillStyle=gr;g.fillRect(0,y,N5,20)}
    for(let i=0;i<2500;i++){g.fillStyle=pk(['rgba(40,28,18,.5)','rgba(130,105,80,.45)']);g.beginPath();g.ellipse(Math.random()*N5,Math.random()*N5,1+Math.random()*3,1+Math.random()*2,Math.random()*3,0,7);g.fill()}return c})();
  FT[4]=(()=>{const c=paint(N5,noise(N5,4,8),['#4f5b2e','#5a6834','#68703c','#7a6f4a']),g=c.getContext('2d');for(let i=0;i<9000;i++){g.fillStyle=pk(['rgba(90,130,60,.4)','rgba(110,90,60,.3)','rgba(60,80,40,.35)']);g.fillRect(Math.random()*N5,Math.random()*N5,2,2)}return c})();
  FT[5]=(()=>{const c=paint(N5,noise(N5,4,6),['#7c6447','#8d7353','#a08664']),g=c.getContext('2d');for(let y=0;y<N5;y+=32){g.fillStyle='rgba(70,90,40,.45)';g.fillRect(0,y+10,N5,10)}
    for(let i=0;i<3000;i++){g.fillStyle=pk(['rgba(90,120,50,.5)','rgba(60,45,30,.4)']);g.fillRect(Math.random()*N5,Math.random()*N5,2,2)}return c})();
  FT[6]=(()=>{const c=paint(N5,noise(N5,4,8),['#4b6a2c','#56762f','#638236']),g=c.getContext('2d');const pal=Math.random()<2?['#d4232a','#e0342c','#c81d2a','#f2d53a','#f6f3ea','#9b5bc6']:[];
    for(let i=0;i<9000;i++){const x=Math.random()*N5,y=Math.random()*N5,r=1.5+Math.random()*3;g.fillStyle=pk(pal);g.beginPath();g.arc(x,y,r,0,7);g.fill()}return c})();
  const fMats={};for(const t of[1,2,3,4,5,6]){const tx_=tex(FT[t],true);fMats[t]=new THREE.MeshStandardMaterial({map:tx_,roughness:.97,metalness:0,envMapIntensity:.25,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4})}
  {const G={};for(const F of FIELDS){if(F.t===7)continue;const L=G[F.t]||(G[F.t]={p:[],u:[],ix:[]}),st=4,nx=Math.max(1,Math.round((F.x1-F.x0)/st)),nz=Math.max(1,Math.round((F.z1-F.z0)/st)),b=L.p.length/3,alongX=F.x1-F.x0>F.z1-F.z0;
      for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=F.x0+(F.x1-F.x0)*i/nx,z=F.z0+(F.z1-F.z0)*j/nz;L.p.push(x,GY(x,z)+.06,z);alongX?L.u.push(x/8,z/8):L.u.push(z/8,x/8)}
      for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=b+j*(nx+1)+i;L.ix.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2)}}
    for(const t in G){const L=G[t],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(L.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(L.u,2));g.setIndex(L.ix);g.computeVertexNormals();
      const m=new THREE.Mesh(g,fMats[t]);m.receiveShadow=true;m.renderOrder=1;scene.add(m)}}
  // orchards (citrus / olive / avocado rows), vineyards (trellis rows), pasture fences
  const leafC=(fruit)=>{const c=paint(256,noise(256,4,8),['#1f3a1a','#2c4d22','#3b5f2a','#4f7434']),g=c.getContext('2d');for(let i=0;i<1600;i++){g.fillStyle=pk(['rgba(120,160,80,.45)','rgba(20,35,15,.5)','rgba(80,120,50,.5)']);g.beginPath();g.ellipse(Math.random()*256,Math.random()*256,3,1.6,Math.random()*3,0,7);g.fill()}
    if(fruit)for(let i=0;i<140;i++){g.fillStyle=fruit;g.beginPath();g.arc(Math.random()*256,Math.random()*256,2.6,0,7);g.fill();g.fillStyle='rgba(255,255,255,.35)';g.beginPath();g.arc(Math.random()*256,Math.random()*256,.8,0,7);g.fill()}return tex(c,true)};
  const canG=(()=>{const g=new THREE.IcosahedronGeometry(1,2),p=g.attributes.position;for(let k=0;k<p.count;k++){const x=p.getX(k),y=p.getY(k),z=p.getZ(k),n=1+.14*Math.sin(x*5+y*3)*Math.cos(z*4-x*2)+.07*Math.sin(y*9+z*7);p.setXYZ(k,x*n,y*n*.85,z*n)}g.computeVertexNormals();return g})();
  const trunkG=new THREE.CylinderGeometry(.09,.14,1,7).translate(0,.5,0);
  const ORCH=[[],[],[]],ORT=[],VINE=[],POST=[],RAIL=[];
  for(const F of FIELDS){const alongX=F.x1-F.x0>F.z1-F.z0;
    if(F.t===4){const kind=Math.floor(rnd()*3),sp=kind===1?7:5.5;for(let a=F.x0+3;a<=F.x1-3;a+=sp)for(let b=F.z0+3;b<=F.z1-3;b+=sp){const x=a+rr(-.3,.3),z=b+rr(-.3,.3),s=kind===1?rr(1.5,2.1):rr(1.2,1.6);ORCH[kind].push([x,GY(x,z),z,s]);ORT.push([x,GY(x,z),z,s])}}
    if(F.t===5){const L=alongX?F.x1-F.x0:F.z1-F.z0,Wd=alongX?F.z1-F.z0:F.x1-F.x0;for(let r=2;r<Wd-1;r+=2.6)for(let s=2;s<L-2;s+=6){const x=alongX?F.x0+s+3:F.x0+r,z=alongX?F.z0+r:F.z0+s+3;VINE.push([x,GY(x,z),z,alongX?0:PI/2]);POST.push([alongX?x-3:x,0,alongX?z:z-3,1.6])}}
    if(F.t===7){const per=[[F.x0,F.z0,F.x1,F.z0],[F.x1,F.z0,F.x1,F.z1],[F.x1,F.z1,F.x0,F.z1],[F.x0,F.z1,F.x0,F.z0]];
      for(const[a,b,c,d]of per){const L=Math.hypot(c-a,d-b),n=Math.ceil(L/3);for(let i=0;i<=n;i++){const x=a+(c-a)*i/n,z=b+(d-b)*i/n;POST.push([x,0,z,1.25]);if(i<n){const x2=a+(c-a)*(i+.5)/n,z2=b+(d-b)*(i+.5)/n;RAIL.push([x2,z2,L/n,Math.atan2(c-a,d-b)])}}
        solidBox((a+c)/2,(b+d)/2,Math.abs(c-a)+.2,Math.abs(d-b)+.2,GY((a+c)/2,(b+d)/2)+1.2)}}}
  {const cols=['#ffffff','#c9d0b8','#e8efd8'],fruits=['#f39a1c',null,'#3d5a1e'];
    ORCH.forEach((L,k)=>{if(!L.length)return;const m=new THREE.MeshStandardMaterial({map:leafC(fruits[k]),color:C(cols[k]),roughness:.85,metalness:0,envMapIntensity:.3});
      inst(canG,m,L,o=>TR(o[0],o[1]+o[3]*1.05,o[2],0,o[0]*3.1,0,o[3],o[3]*(k===1?.8:.95),o[3]),!LITE)});
    if(ORT.length)inst(trunkG,mk('#5a4532',{roughness:.9}),ORT,o=>TR(o[0],o[1]-.1,o[2],0,0,0,o[3]*.9,o[3]*.75,o[3]*.9),!LITE);
    if(VINE.length){const vm=new THREE.MeshStandardMaterial({map:leafC('#4a1d4f'),roughness:.85,metalness:0,envMapIntensity:.3});inst(new THREE.BoxGeometry(6,1,.55),vm,VINE,o=>TR(o[0],o[1]+.95,o[2],0,o[3],0,1,1,1),!LITE)}
    if(POST.length)inst(new THREE.BoxGeometry(.1,1,.1),mk('#6b5236',{roughness:.9}),POST,o=>TR(o[0],GY(o[0],o[2])+o[3]/2,o[2],0,0,0,1,o[3],1),false);
    if(RAIL.length)inst(new THREE.BoxGeometry(.05,.08,1),mk('#7a5e3e',{roughness:.9}),RAIL.flatMap(r=>[[r[0],GY(r[0],r[1])+.75,r[1],r[2],r[3]],[r[0],GY(r[0],r[1])+1.1,r[1],r[2],r[3]]]),o=>TR(o[0],o[1],o[2],0,o[4],0,1,1,o[3]),false)}
  // ================================================================ villages
  const roofT=(()=>{const c=cvs(256),g=c.getContext('2d');g.fillStyle='#a9482f';g.fillRect(0,0,256,256);
    for(let r=0;r<8;r++){const y=r*32;for(let k=-1;k<9;k++){const x=k*32+(r%2)*16,sh=.85+Math.random()*.3;const gr=g.createLinearGradient(0,y,0,y+32);gr.addColorStop(0,`rgb(${150*sh|0},${62*sh|0},${40*sh|0})`);gr.addColorStop(.75,`rgb(${196*sh|0},${92*sh|0},${62*sh|0})`);gr.addColorStop(1,`rgb(${110*sh|0},${44*sh|0},${30*sh|0})`);
      g.fillStyle=gr;g.beginPath();g.moveTo(x+1,y);g.lineTo(x+31,y);g.quadraticCurveTo(x+32,y+30,x+16,y+31);g.quadraticCurveTo(x,y+30,x+1,y);g.fill()}}
    for(let i=0;i<300;i++){g.fillStyle=pk(['rgba(60,60,40,.18)','rgba(240,200,170,.12)']);g.fillRect(Math.random()*256,Math.random()*256,3,2)}return tex(c,true)})();
  const roofMat=new THREE.MeshStandardMaterial({map:roofT,vertexColors:true,roughness:.78,metalness:0,envMapIntensity:.4});
  const wallMat=vc({roughness:.9,envMapIntensity:.35});
  const glassMat=new THREE.MeshStandardMaterial({color:C('#3b4a55'),roughness:.08,metalness:.4,envMapIntensity:1.2});
  try{XENV.push(glassMat)}catch(e){}
  function hip(R,x,y,z,w,d,rh,col,rot){// tiled hip roof into roof batch R (positions/normals/uvs/colours)
    const o=.55,alongX=w>=d,W=(alongX?w:d)/2+o,D=(alongX?d:w)/2+o,r=Math.max(0,W-D),c1=[-W,0,-D],c2=[W,0,-D],c3=[W,0,D],c4=[-W,0,D],r1=[-r,rh,0],r2=[r,rh,0];
    const ca=Math.cos(rot+(alongX?0:PI/2)),sa=Math.sin(rot+(alongX?0:PI/2));const T=p=>[x+p[0]*ca+p[2]*sa,y+p[1],z-p[0]*sa+p[2]*ca];
    const face=(a,b,c,outHint)=>{const A=T(a),B_=T(b),Cc=T(c);const ux=B_[0]-A[0],uy=B_[1]-A[1],uz=B_[2]-A[2],vx=Cc[0]-A[0],vy=Cc[1]-A[1],vz=Cc[2]-A[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
      const hx=outHint[0]*ca+outHint[2]*sa,hz=-outHint[0]*sa+outHint[2]*ca;let P=[A,B_,Cc];if(nx*hx+ny*.5+nz*hz<0){P=[A,Cc,B_];nx=-nx;ny=-ny;nz=-nz}const l=Math.hypot(nx,ny,nz);
      const ex=hz,ez=-hx;for(const q of P){R.p.push(q[0],q[1],q[2]);R.n.push(nx/l,ny/l,nz/l);R.u.push((q[0]*ex+q[2]*ez)/1.1,((q[1]-y)/rh)*Math.hypot(rh,D)/1.1);R.c.push(col.r,col.g,col.b)}};
    face(c1,c2,r2,[0,0,-1]);face(c1,r2,r1,[0,0,-1]);face(c3,c4,r1,[0,0,1]);face(c3,r1,r2,[0,0,1]);face(c4,c1,r1,[-1,0,0]);face(c2,c3,r2,[1,0,0])}
  const WALLC=['#f6f2e8','#efe8da','#f3ede2','#e9dcc4','#fbf8f2','#e6d3b0','#f2e6d0','#eadfcf'],SHUT=['#d9d4c8','#c8c2b4','#7d8a8e','#a89c86'];
  const sign=(t1,t2,bg,fg,w,h)=>{const c=cvs(512,256),g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,512,256);g.strokeStyle=fg;g.lineWidth=10;g.strokeRect(14,14,484,228);g.fillStyle=fg;g.textAlign='center';g.direction='rtl';
    g.font='bold 92px Arial, sans-serif';g.fillText(t1,256,t2?130:160);if(t2){g.font='48px Arial, sans-serif';g.fillText(t2,256,205)}const m=new THREE.MeshStandardMaterial({map:tex(c),roughness:.6});return new THREE.Mesh(new THREE.PlaneGeometry(w,h),m)};
  const placeSign=(M,x,y,z,ry)=>{M.position.set(x,y,z);M.rotation.y=ry;scene.add(M);const b=M.clone();b.rotation.y=ry+PI;b.position.set(x-Math.sin(ry)*.04,y,z-Math.cos(ry)*.04);scene.add(b)};
  const HOUSES=[],CARS=[],COWSHEDS=[],SEGS=[];
  function house(B,G,Rf,x,y,z,w,d,fl,face,V){// face: [fx,fz] direction the front door faces
    const h=fl*3.05,col=C(pk(WALLC)),gnd=Math.min(GY(x-w/2,z-d/2),GY(x+w/2,z-d/2),GY(x-w/2,z+d/2),GY(x+w/2,z+d/2));
    bx(B,x,gnd-.3,z,w+.3,y-gnd+.65,d+.3,'#b9b2a3');bx(B,x,y+.35,z,w,h,d,col);
    const flat=rnd()<.3,ry=0;
    // windows with frames and roller-shutter boxes on every side
    for(const[sx,sz,len]of[[0,-1,w],[0,1,w],[-1,0,d],[1,0,d]]){const n=Math.max(1,Math.floor(len/3.3));for(let f=0;f<fl;f++)for(let i=0;i<n;i++){const t=(i+.5)/n-.5,isDoor=f===0&&sx===face[0]&&sz===face[1]&&i===Math.floor(n/2);
        const px=x+(sz?t*len:sx*(w/2)),pz=z+(sx?t*len:sz*(d/2)),wy=y+.35+f*3.05+(isDoor?0:.95),ww=isDoor?1.1:rnd()<.25?2:1.25,wh=isDoor?2.25:1.3,rot=sx?PI/2:0,o=.05;
        const ox=sx*o,oz=sz*o;
        if(isDoor){bx(B,px+ox,wy,pz+oz,ww+.2,wh+.12,.08,'#efece6',rot);bx(B,px+ox*1.6,wy,pz+oz*1.6,ww,wh,.06,pk(['#6b4a2e','#4a3a30','#7c5a3a','#2f3a40']),rot);
          bx(B,px+sx*.7,wy+2.5,pz+sz*.7,sx?1.3:2.2,.12,sx?2.2:1.3,'#e8e4dc');continue}
        bx(B,px+ox,wy-.06,pz+oz,ww+.22,wh+.2,.07,'#f4f1ea',rot);bx(G,px+ox*1.5,wy,pz+oz*1.5,ww,wh,.05,'#fff',rot);
        bx(B,px+ox*2,wy+wh+.02,pz+oz*2,ww+.24,.24,.16,pk(SHUT),rot);bx(B,px+ox*2.4,wy-.12,pz+oz*2.4,ww+.3,.06,.18,'#d8d2c6',rot);
        if(rnd()<.35){const sh=wh*rr(.2,.7);bx(B,px+ox*1.8,wy+wh-sh,pz+oz*1.8,ww,sh,.04,pk(SHUT),rot)}}}
    if(fl>1){const bxp=x+face[0]*(d/2+.8)*Math.abs(face[0])+(face[1]?w*.18:0),bzp=z+face[1]*(d/2+.8)+(face[0]?d*.18:0);bx(B,bxp,y+.35+3.05-.1,bzp,face[1]?w*.42:1.6,.18,face[1]?1.6:d*.42,'#ece8df');
      bx(B,bxp+face[0]*.75,y+.35+3.05,bzp+face[1]*.75,face[1]?w*.42:.08,1,face[1]?.08:d*.42,'#f2efe8')}
    if(rnd()<.6)bx(B,x-face[1]*w*.3+(face[0]?-face[0]*(d/2+.25):0),y+1.6,z+face[0]*d*.3+(face[1]?-face[1]*(d/2+.25):0),face[1]?.85:.5,.6,face[1]?.5:.85,'#e9e9e4');
    const top=y+.35+h;
    if(flat){bx(B,x,top,z,w+.2,.7,d+.2,col);bx(B,x,top+.7,z,w-.4,.05,d-.4,'#bcb6aa');solar.push([x+rr(-w*.2,w*.2),top+.75,z+rr(-d*.2,d*.2)]);cy(B,x-w*.3,top+.75,z+d*.25,.45,1,'#f1f1ee')}
    else hip(Rf,x,top,z,w,d,Math.min(w,d)*.36,C(pk(['#ffffff','#f3e3dc','#e8dccf','#f6ece6'])),0);
    solidBox(x,z,w,d,top+3,gnd-1);
    HOUSES.push({x,z,w,d,y:y+.35,fl,face});
    DOORS.push({x,z,w,d,y:y+.35,floors:fl,style:1,kind:'house',door:face.slice(),ent:false})}
  function lot(B,G,Rf,V,ax,c,s,sgn){// ax 0: street along x at z=c, lot at x=s on side sgn
    const w=rr(9,12),d=rr(8,10),off=7+d/2,x=ax?c+sgn*off:s,z=ax?s:c+sgn*off,face=ax?[-sgn,0]:[0,-sgn];
    const k=regAt(x,z);if(!k)return;const gy=GY(x,z);if(Math.abs(gy-V.y)>1.6)return;
    house(B,G,Rf,x,V.y,z,w,d,rnd()<.55?2:1,face,V);
    // front garden wall with a gate, a side fence, trees and bushes, a car in the driveway
    const fw=6.2,lx=ax?c+sgn*fw:s,lz=ax?s:c+sgn*fw,L=17;
    for(const[a,b]of[[-L/2,-1.1],[1.1,L/2-3.6]]){const m=(a+b)/2,len=b-a;bx(B,ax?lx:lx+m,V.y,ax?lz+m:lz,ax?.22:len,.95,ax?len:.22,'#ece6da')}
    const sx=ax?c+sgn*(fw+8):s+L/2-.2,sz=ax?s+L/2-.2:c+sgn*(fw+8);bx(B,sx,V.y,sz,ax?16:.5,1.1,ax?.5:16,'#557a3a');
    for(let i=0;i<3;i++)bushes.push([ax?c+sgn*rr(6.6,7.5):s+rr(-6,6),V.y+.35,ax?s+rr(-6,6):c+sgn*rr(6.6,7.5),rr(.45,.7)]);
    if(rnd()<.8)trees.push([ax?c+sgn*(off+d/2+3.5):s+rr(-5,5),ax?s+rr(-5,5):c+sgn*(off+d/2+3.5),rr(.5,.75)]);
    if(rnd()<.7){const cx=ax?c+sgn*9.4:s+L/2-1.8,cz=ax?s+L/2-1.8:c+sgn*9.4;CARS.push({x:cx,z:cz,h:ax?(sgn>0?-PI/2:PI/2):(sgn>0?PI:0)})}}
  const VMESH=[];
  for(const V of VILS){if(V.y===undefined)continue;const B=[],G=[],Rf={p:[],n:[],u:[],c:[]};
    const ax=V.o,c=ax?V.x:V.z,s0=ax?V.z:V.x,cc=Math.round(V.R*.7),cAx=1-ax,cC=ax?V.z:V.x,cS0=ax?V.x:V.z;
    // lots along the main street (skip the crossing and the farm end) and the cross street
    const special=[];for(let s=-V.R+9;s<=V.R-9;s+=19){if(Math.abs(s)<15)continue;for(const sg of[-1,1]){if(s>V.R-28){special.push(['farm',s,sg]);continue}lot(B,G,Rf,V,ax,c,s0+s,sg)}}
    for(let s=-cc+8;s<=cc-8;s+=19){if(Math.abs(s)<22){continue}for(const sg of[-1,1]){if(Math.abs(s)<41&&!special.some(q=>q[0]!=='farm'&&q[3]===s*sg)){special.push([sg>0?(s>0?'shop':'tower'):(s>0?'hall':'park'),s,sg,s*sg]);continue}lot(B,G,Rf,V,cAx,cC,cS0+s,sg)}}
    // sidewalks with curbs, street lamps
    const walk=(axs,cl,a,b)=>{for(const sg of[-1,1]){const m=(a+b)/2,len=b-a;bx(B,axs?cl+sg*5.1:m,V.y+.02,axs?m:cl+sg*5.1,axs?1.9:len,.1,axs?len:1.9,'#c9c4b8');bx(B,axs?cl+sg*4.18:m,V.y+.02,axs?m:cl+sg*4.18,axs?.16:len,.14,axs?len:.16,'#9d9a92');
      SEGS.push({s:axs?[cl+sg*5.1,a,cl+sg*5.1,b]:[a,cl+sg*5.1,b,cl+sg*5.1],w:2.2})}};
    walk(ax,c,s0-V.R,s0-6.3);walk(ax,c,s0+6.3,s0+V.R);walk(cAx,cC,cS0-cc,cS0-6.3);walk(cAx,cC,cS0+6.3,cS0+cc);
    for(const[axs,cl,o0,len]of[[ax,c,s0,V.R],[cAx,cC,cS0,cc]])for(let s=-len+10,k=0;s<len-5;s+=28,k++){if(Math.abs(s)<9)continue;const sg=k%2?1:-1,lx=axs?cl+sg*5.8:o0+s,lz=axs?o0+s:cl+sg*5.8;
      bx(B,lx,V.y,lz,.16,6.2,.16,'#5d6266');bx(B,axs?lx-sg*.8:lx,V.y+6.1,axs?lz:lz-sg*.8,axs?1.7:.1,.1,axs?.1:1.7,'#5d6266');bx(B,axs?lx-sg*1.55:lx,V.y+5.92,axs?lz:lz-sg*1.55,axs?.55:.28,.16,axs?.28:.55,'#e9e4cf')}
    // special lots: grocery, community hall, water tower, playground, farm (cowshed + chicken house + greenhouses)
    for(const[kind,s,sg]of special){const crossK=kind!=='farm',axs=crossK?cAx:ax,cl=crossK?cC:c,o0=crossK?cS0:s0,x=axs?cl+sg*13:o0+s,z=axs?o0+s:cl+sg*13,face=axs?[-sg,0]:[0,-sg],ry=axs?(sg>0?-PI/2:PI/2):(sg>0?PI:0);
      if(kind==='shop'){house(B,G,Rf,x,V.y,z,13,10,1,face,V);DOORS[DOORS.length-1].kind='house';const M=sign('מכולת',V.n,'#1f5c8f','#ffffff',4.2,2.1);placeSign(M,x+face[0]*5.08,V.y+3.95,z+face[1]*5.08,ry);
        for(let k=0;k<3;k++)bx(B,x-face[1]*(k-1)*2.4+face[0]*6.2,V.y,z+face[0]*(k-1)*2.4+face[1]*6.2,1.1,.9,.6,pk(['#d9452b','#e8a33a','#5f8f3a']))}
      else if(kind==='hall'){house(B,G,Rf,x,V.y,z,16,11,1,face,V);const M=sign('בית העם',V.n,'#f2efe6','#24507a',4.6,2.3);placeSign(M,x+face[0]*5.58,V.y+3.95,z+face[1]*5.58,ry)}
      else if(kind==='tower'){for(const[a,b]of[[-1.6,-1.6],[1.6,-1.6],[-1.6,1.6],[1.6,1.6]])bx(B,x+a,V.y,z+b,.45,12,.45,'#bdb7aa');cy(B,x,V.y+12,z,3.4,4.2,'#d8d3c6');cy(B,x,V.y+16.2,z,3.6,.35,'#b0aa9c');bx(B,x,V.y+4,z,3.6,.3,3.6,'#bdb7aa');solidBox(x,z,4,4,V.y+17)}
      else if(kind==='park'){for(let k=0;k<5;k++)trees.push([x+rr(-6,6),z+rr(-6,6),rr(.7,1)]);bx(B,x,V.y,z,3.5,.5,3.5,'#e0c79a');for(const a of[-1,1])bx(B,x+a*1.4,V.y,z+2.6,.1,2.2,.1,'#c0392b');bx(B,x,V.y+2.1,z+2.6,3,.1,.1,'#c0392b');
        for(const a of[-1,1]){bx(B,x+a*4,V.y+.42,z-3,1.8,.06,.45,'#8a6440');bx(B,x+a*4,V.y,z-3,.1,.42,.4,'#3d3a36')}}
      else if(kind==='farm'){if(sg<0){// cowshed: open steel shed, corrugated roof, feed trough
          const L=26,Wd=13;for(let i=0;i<=4;i++)for(const b of[-1,1]){const px=axs?x+b*Wd/2:x-L/2+i*L/4,pz=axs?z-L/2+i*L/4:z+b*Wd/2;bx(B,px,V.y,pz,.22,4.2,.22,'#6d7275')}
          bx(B,x,V.y+4.2,z,axs?Wd+1.4:L+1,.18,axs?L+1:Wd+1.4,'#9aa2a4');bx(B,x,V.y+4.38,z,axs?.6:L+1,.3,axs?L+1:.6,'#8a9294');bx(B,x,V.y,z,axs?Wd-2:L-2,.12,axs?L-2:Wd-2,'#8d8676');
          bx(B,axs?x-Wd/2+1:x,V.y,axs?z:z-Wd/2+1,axs?.8:L-3,.7,axs?L-3:.8,'#7a7f80');COWSHEDS.push({x,z,y:V.y,rx:axs?Wd/2-1:L/2-1,rz:axs?L/2-1:Wd/2-1})}
        else{// chicken house + greenhouses
          const L=30,Wd=9;bx(B,x,V.y,z,axs?Wd:L,2.6,axs?L:Wd,'#f1efe9');cy(B,x,V.y+2.6,z,.01,.01,'#fff');bx(B,x,V.y+2.6,z,axs?Wd+.6:L+.6,.25,axs?L+.6:Wd+.6,'#a9aeb0');solidBox(x,z,axs?Wd:L,axs?L:Wd,V.y+3.2);
          for(let i=0;i<6;i++)bx(B,axs?x+Wd/2+.02:x-L/2+3+i*5,V.y+1.4,axs?z-L/2+3+i*5:z+Wd/2+.02,axs?.05:1.2,.5,axs?1.2:.05,'#444a4e')}}}
    // entrance signs, bus stop
    for(const e of[-1,1]){const ex=ax?c+e*0:s0+e*(V.R+6),ez=ax?s0+e*(V.R+6):c,ry=ax?(e>0?0:PI):(e>0?PI/2:-PI/2),sx=ax?ex-7:ex,sz=ax?ez:ez-7;
      const M=sign(V.n,'ברוכים הבאים','#1d6b3a','#ffffff',4.4,2.2);placeSign(M,sx,GY(sx,sz)+2.6,sz,ry);bx(B,sx-(ax?2:0),GY(sx,sz),sz-(ax?0:2),.12,2.6,.12,'#9aa0a3');bx(B,sx+(ax?2:0),GY(sx,sz),sz+(ax?0:2),.12,2.6,.12,'#9aa0a3');solidCirc(sx,sz,.6,4)}
    {const e=-1,bxp=ax?c+6.6:s0+e*(V.R-14),bzp=ax?s0+e*(V.R-14):c+6.6;const ry=ax?PI/2:0;
      bx(B,bxp,V.y+.1,bzp,ax?1.6:4.2,.1,ax?4.2:1.6,'#9b9790');for(const[a,b]of[[-1.9,-.6],[1.9,-.6]])bx(B,bxp+(ax?b:a),V.y,bzp+(ax?a:b),.08,2.5,.08,'#4f5559');bx(B,bxp,V.y+2.5,bzp,ax?1.8:4.4,.08,ax?4.4:1.8,'#e6e6e2');
      bx(G,bxp+(ax?.75:0),V.y+.6,bzp+(ax?0:.75),ax?.05:4,1.8,ax?4:.05,'#fff');bx(B,bxp,V.y+.45,bzp,ax?.45:3,.08,ax?3:.45,'#3b6fa0');
      const M=sign('תחנת אוטובוס',V.n,'#f4f4f0','#1a3f6b',1.6,.8);placeSign(M,bxp-(ax?0:2.6),V.y+2.9,bzp-(ax?2.6:0),ry)}
    const mesh=new THREE.Mesh(merge(B),wallMat);mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh);VMESH.push(mesh);
    if(G.length){const gm=new THREE.Mesh(merge(G),glassMat);scene.add(gm)}
    if(Rf.p.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(Rf.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Rf.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(Rf.u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(Rf.c,3));
      const rm=new THREE.Mesh(g,roofMat);rm.castShadow=rm.receiveShadow=true;scene.add(rm)}}
  // greenhouses next to every village's fields
  {const B=[];for(const F of FIELDS)if(F.t===2&&rnd()<.5){const alongX=F.x1-F.x0>F.z1-F.z0;for(let k=0;k<3;k++){const L=Math.min(30,(alongX?F.x1-F.x0:F.z1-F.z0)-6),x=alongX?(F.x0+F.x1)/2:F.x0+5+k*9,z=alongX?F.z0+5+k*9:(F.z0+F.z1)/2;if(k*9+10>(alongX?F.z1-F.z0:F.x1-F.x0))break;
      const y=GY(x,z);B.push({g:new THREE.CylinderGeometry(3.6,3.6,L,14,1,true,0,PI).rotateZ(PI/2).rotateY(alongX?0:PI/2),m:T_(x,y,z),c:C('#ffffff')});solidBox(x,z,alongX?L:7.2,alongX?7.2:L,y+3.6)}}
    if(B.length){const m=new THREE.Mesh(merge(B),new THREE.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.55,roughness:.35,metalness:0,side:THREE.DoubleSide,depthWrite:false}));m.renderOrder=3;scene.add(m)}}
  // junction signs at the highway exits
  for(const[x,z,ry,t1,t2]of[[470,-760,PI,'הרצליה · נתניה ↑','כביש 2'],[905,-915,PI/2,'רעננה · כפר סבא →','כביש 4'],[2330,-2330,0,'אבן יהודה ↑','כביש 4'],[3640,-4420,-PI/2,'תל מונד · הרי השומרון →','דרך תל מונד'],[3640,-7230,-PI/2,'קדימה · צורן →','רחוב הרצל']]){
    const M=sign(t1,t2,'#1d6b3a','#ffffff',4.6,2.3);placeSign(M,x,GY(x,z)+2.8,z,ry);const B=[];bx(B,x,GY(x,z),z,.14,2.8,.14,'#9aa0a3');scene.add(new THREE.Mesh(merge(B),wallMat))}
  // ================================================================ animals
  const SP={
    cow:{L:2.3,H:1.42,W:.78,leg:.78,lr:.085,nk:[.42,.12],hd:[.52,.26,.3],col:'#f5f3ee',pat:'holstein',horn:.12,ear:1,tail:.85,udder:1,walk:1.1,run:4.2,flee:5,n:'cow'},
    bcow:{L:2.25,H:1.38,W:.76,leg:.76,lr:.085,nk:[.42,.12],hd:[.5,.25,.29],col:'#7a4a2a',pat:'plain',horn:.14,ear:1,tail:.85,walk:1.1,run:4.2,flee:5},
    horse:{L:2.05,H:1.58,W:.56,leg:.98,lr:.065,nk:[.62,.6],hd:[.58,.22,.24],col:'#6a4126',pat:'plain',ear:.8,tail:.9,mane:1,walk:1.5,run:8,flee:9},
    sheep:{L:1.15,H:.82,W:.62,leg:.4,lr:.045,nk:[.22,.18],hd:[.3,.17,.18],col:'#e9e3d3',hc:'#2b2724',pat:'wool',ear:.7,tail:.2,walk:.8,run:3.6,flee:11},
    goat:{L:1.05,H:.8,W:.42,leg:.46,lr:.035,nk:[.3,.3],hd:[.28,.14,.15],col:'#3b2f27',pat:'plain',horn:.32,ear:.8,tail:.18,beard:1,walk:.9,run:4.5,flee:14},
    deer:{L:1.15,H:.92,W:.34,leg:.6,lr:.028,nk:[.38,.38],hd:[.26,.12,.13],col:'#b98a58',pat:'deer',horn:.3,lyre:1,ear:1.1,tail:.12,walk:1.1,run:11,flee:42},
    boar:{L:1.3,H:.85,W:.5,leg:.34,lr:.06,nk:[.12,.02],hd:[.42,.22,.22],col:'#3e342d',pat:'boar',ear:.7,tail:.25,snout:1,walk:.9,run:6.5,flee:22}};
  function partsOf(k){const s=SP[k],L=s.L,bh=s.H-s.leg,yb=s.leg+bh*.5,W=s.W,body=[],head=[],legU=[],legL=[],col=C(s.col),dk=C(s.col).multiplyScalar(.55),hc=s.hc?C(s.hc):col;
    const sph=(A,x,y,z,rx,ry,rz,c,rot)=>A.push({g:USP,m:TR(x,y,z,rot||0,0,0,rx,ry,rz),c});const cyl=(A,x,y,z,r1,h,c,rx)=>A.push({g:new THREE.CylinderGeometry(r1,r1*.75,h,8),m:TR(x,y,z,rx||0,0,0),c});
    sph(body,0,yb+bh*.02,L*.22,W*.5,bh*.52,L*.3,col);sph(body,0,yb,-L*.2,W*.5,bh*.5,L*.32,col);sph(body,0,yb-bh*.05,0,W*.49,bh*.5,L*.42,col);
    if(s.pat==='wool')for(let i=0;i<14;i++)sph(body,rr(-W*.3,W*.3),yb+rr(-bh*.2,bh*.35),rr(-L*.38,L*.38),W*.3,bh*.32,L*.2,col.clone().multiplyScalar(rr(.92,1.04)));
    if(s.mane)sph(body,0,s.H+.05,L*.38,.06,.12,.2,dk);
    if(s.udder)sph(body,0,s.leg+.05,-L*.22,.16,.1,.16,C('#e7b3a6'));
    body.push({g:new THREE.CylinderGeometry(.03,.02,s.tail,6).translate(0,-s.tail/2,0),m:TR(0,yb+bh*.38,-L*.48,.25,0,0),c:s.mane?dk:col});if(s.mane||s.tail>.5)sph(body,0,yb+bh*.38-s.tail+.05,-L*.5-.1,.07,.14,.07,dk);
    // head part, pivot at the neck base
    const nx=0,ny=0,[nL,nH]=s.nk,nz=nL,nAng=Math.atan2(nL,nH);
    head.push({g:new THREE.CylinderGeometry(W*.2,W*.32,Math.hypot(nL,nH)+.1,9).translate(0,Math.hypot(nL,nH)/2,0),m:TR(0,0,0,nAng,0,0),c:s.mane?col:col});
    if(s.mane)head.push({g:UB,m:TR(0,nH*.55+.07,nL*.5-.04,nAng,0,0,.05,Math.hypot(nL,nH)*1.05,.1),c:dk});
    const[hl,hh,hw]=s.hd,hx=0,hy=nH,hz=nL+hl*.28;
    sph(head,0,hy,hz,hw*.5,hh*.5,hl*.55,hc,.45);sph(head,0,hy-hh*.25,hz+hl*.42,hw*.42,hh*.38,hl*.24,s.snout?C('#5a4540'):hc.clone().multiplyScalar(.75),.35);
    for(const a of[-1,1]){sph(head,a*hw*.42,hy+hh*.15,hz+hl*.12,.03,.03,.03,C('#111111'));sph(head,a*hw*.55,hy+hh*.3,hz-hl*.1,.05*s.ear+.03,.025,.09*s.ear,hc,0);
      if(s.horn){const hg=new THREE.ConeGeometry(.035,s.horn,6).translate(0,s.horn/2,0);head.push({g:hg,m:TR(a*hw*.25,hy+hh*.4,hz-hl*.15,s.lyre?-.5:-.3,0,a*(s.lyre?-.25:-.7)),c:C(s.lyre?'#2b2420':'#d9d0bd')})}}
    if(s.beard)sph(head,0,hy-hh*.6,hz+hl*.3,.04,.1,.04,dk);
    // legs: upper (from the hip) and lower (from the knee)
    const uL=s.leg*.5,lL=s.leg*.5;legU.push({g:new THREE.CylinderGeometry(s.lr,s.lr*.8,uL,7).translate(0,-uL/2,0),m:null,c:col});
    legL.push({g:new THREE.CylinderGeometry(s.lr*.75,s.lr*.6,lL,7).translate(0,-lL/2,0),m:null,c:s.pat==='holstein'?C('#f2f0ea'):col.clone().multiplyScalar(.85)},{g:new THREE.CylinderGeometry(s.lr*.7,s.lr*.8,.07,7).translate(0,-lL+.035,0),m:null,c:C('#222222')});
    const geos=[merge(body),merge(head),merge(legU),merge(legL)];
    // coat patterns baked into vertex colours
    const g0=geos[0],p=g0.attributes.position,cA=g0.attributes.color,belly=C('#f3ece0');for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      if(s.pat==='holstein'){const n=Math.sin(x*7.1+z*3.3)*Math.cos(z*4.7-y*5.2)+Math.sin(z*9.3+x*2.1)*.6;if(n>.35)cA.setXYZ(i,.07,.07,.07)}
      else if(s.pat==='deer'){if(y<yb-bh*.15)cA.setXYZ(i,belly.r,belly.g,belly.b);else if(Math.abs(y-(yb-bh*.12))<bh*.07)cA.setXYZ(i,.25,.17,.1)}
      else if(s.pat==='boar'){const n=.85+.15*Math.sin(x*30+z*25);cA.setXYZ(i,cA.getX(i)*n,cA.getY(i)*n,cA.getZ(i)*n)}}
    if(s.pat==='holstein'){const g1=geos[1],p1=g1.attributes.position,c1=g1.attributes.color;for(let i=0;i<p1.count;i++){if(Math.sin(p1.getX(i)*9+p1.getZ(i)*6)>.3&&c1.getX(i)>.5)c1.setXYZ(i,.08,.08,.08)}}
    // grazing angle: tilt the neck until the muzzle reaches the grass
    const piv=[0,yb+bh*.15,L*.4],mz=[0,hy-hh*.3,hz+hl*.6];let ga=1.15;for(let a=0;a<1.15;a+=.02){const y=piv[1]+mz[1]*Math.cos(a)-mz[2]*Math.sin(a);if(y<.12){ga=a;break}}
    return{geos,piv,ga,uL,hips:[[W*.3,s.leg,L*.3],[-W*.3,s.leg,L*.3],[W*.3,s.leg,-L*.32],[-W*.3,s.leg,-L*.32]],s}}
  const aMat=vc({roughness:.95,envMapIntensity:.25});const aDepth=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});
  const SPK=Object.keys(SP),SPD={};const MAXA=ULTRA?0:LITE?50:MOB?90:150;
  for(const k of SPK){const P=partsOf(k),cap=Math.max(1,Math.round(MAXA*(k==='sheep'?.5:k==='deer'||k==='cow'?.4:.3)));P.cap=cap;
    P.im=[new THREE.InstancedMesh(P.geos[0],aMat,cap),new THREE.InstancedMesh(P.geos[1],aMat,cap),new THREE.InstancedMesh(P.geos[2],aMat,cap*4),new THREE.InstancedMesh(P.geos[3],aMat,cap*4)];
    for(const m of P.im){m.layers.set(1);m.customDepthMaterial=aDepth;m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(m.instanceMatrix.count*3).fill(1),3);m.instanceColor.setUsage(THREE.DynamicDrawUsage);m.count=0;m.frustumCulled=false;m.castShadow=!LITE;m.receiveShadow=true;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(m)}SPD[k]=P}
  const HERDS=[];
  const okA=(x,z,F)=>{if(F)return x>F.x0+1.5&&x<F.x1-1.5&&z>F.z0+1.5&&z<F.z1-1.5;const R=regAt(x,z);if(!R)return false;const k=R.cell(x,z),h=R.H[k];
    return h>.6&&R.out(x,z)<-8&&R.LV[k]!==R.LV[k]&&!(R.RD[k]<R.RW[k]+3)&&!R.VM[k]&&R.TD[k]>3&&(!R.FM[k]||R.FM[k]===7||R.FM[k]===6)&&hwyY(x,z)===null&&!(R.LK&&Math.hypot(x-R.LK.x,z-R.LK.z)<R.RL(Math.atan2(z-R.LK.z,x-R.LK.x))+3)};
  function herd(sp,x,z,n,r,F){if(!MAXA)return;const H={sp,x,z,r,F,A:[]};for(let i=0;i<n;i++){let ax=x,az=z;for(let t=0;t<20;t++){const a=rnd()*PI*2,d=Math.sqrt(rnd())*r*.7;ax=x+Math.cos(a)*d;az=z+Math.sin(a)*d;if(okA(ax,az,F))break}
      H.A.push({x:ax,z:az,h:rnd()*PI*2,v:0,st:0,t:rr(1,8),tx:ax,tz:az,ph:rnd()*9,hp:0,hpT:0,col:C('#ffffff').multiplyScalar(rr(.85,1.1))})}HERDS.push(H)}
  for(const F of FIELDS)if(F.t===7){const r=rnd(),cx=(F.x0+F.x1)/2,cz=(F.z0+F.z1)/2,R=Math.max(F.x1-F.x0,F.z1-F.z0)/2;if(r<.4)herd('cow',cx,cz,5+Math.floor(rnd()*5),R,F);else if(r<.55)herd('bcow',cx,cz,4+Math.floor(rnd()*4),R,F);else if(r<.75)herd('horse',cx,cz,3+Math.floor(rnd()*3),R,F);else herd('sheep',cx,cz,10+Math.floor(rnd()*10),R,F)}
  for(const S of COWSHEDS)herd('cow',S.x,S.z,6+Math.floor(rnd()*3),Math.max(S.rx,S.rz),{x0:S.x-S.rx,x1:S.x+S.rx,z0:S.z-S.rz,z1:S.z+S.rz});
  {const spots=(n,test)=>{const o=[];for(let t=0;t<4000&&o.length<n;t++){const R=REG[Math.floor(rnd()*3)],x=rr(R.X0+40,R.X1-40),z=rr(R.Z0+40,R.Z1-40);if(okA(x,z)&&test(R,x,z)&&!o.some(p=>Math.hypot(p[0]-x,p[1]-z)<220))o.push([x,z])}return o};
    const k=ULTRA?0:LITE?.5:1;
    for(const[x,z]of spots(Math.round(20*k),(R,x,z)=>{const c=R.cell(x,z);return R.SPL&&R.SPL[c*4]>170}))herd('deer',x,z,4+Math.floor(rnd()*6),60);
    for(const[x,z]of spots(Math.round(10*k),(R,x,z)=>{const c=R.cell(x,z);return R.RD[c]<R.RW[c]+80}))herd('boar',x,z,3+Math.floor(rnd()*4),45);
    for(const[x,z]of spots(Math.round(9*k),(R,x,z)=>R.H[R.cell(x,z)]>22))herd('goat',x,z,6+Math.floor(rnd()*7),70);
    for(const[x,z]of spots(Math.round(7*k),(R,x,z)=>R.H[R.cell(x,z)]>8&&R.H[R.cell(x,z)]<30))herd('sheep',x,z,14+Math.floor(rnd()*12),50)}
  const _m=new THREE.Matrix4(),_m2=new THREE.Matrix4(),_m3=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_v=new THREE.Vector3(),_one=new THREE.Vector3(1,1,1),_c=new THREE.Color();
  const pPos=()=>{try{return{x:focus.x,z:focus.z,fast:!!(player.car||player.veh)}}catch(e){return null}};
  function stepAnimals(dt){if(!MAXA)return;const cx=camera.position.x,cz=camera.position.z,cyy=camera.position.y,pp=pPos();const n={};for(const k of SPK)n[k]=0;const T=UT.value;
    if(cyy-GY(cx,cz)>260){for(const k of SPK)for(const m of SPD[k].im)m.count=0;return}
    for(const Hd of HERDS){const dH=Math.hypot(Hd.x-cx,Hd.z-cz);if(dH>330+Hd.r)continue;const P=SPD[Hd.sp],s=P.s;
      for(const a of Hd.A){if(n[Hd.sp]>=P.cap)break;
        // brain: graze / walk to a new spot / run away from the player
        let dp=1e9;if(pp){dp=Math.hypot(a.x-pp.x,a.z-pp.z)}const fr=s.flee*(pp&&pp.fast?2:1);
        if(dp<fr&&a.st!==2){a.st=2;a.t=rr(3,6);const ang=Math.atan2(a.x-pp.x,a.z-pp.z)+rr(-.5,.5),d=rr(25,60);let tx=a.x+Math.sin(ang)*d,tz=a.z+Math.cos(ang)*d;
          if(Hd.F){tx=Math.max(Hd.F.x0+2,Math.min(Hd.F.x1-2,tx));tz=Math.max(Hd.F.z0+2,Math.min(Hd.F.z1-2,tz))}if(okA(tx,tz,Hd.F)){a.tx=tx;a.tz=tz}else{a.tx=a.x+(a.x-pp.x)*.5;a.tz=a.z+(a.z-pp.z)*.5}}
        a.t-=dt;if(a.t<=0){if(a.st===2||a.st===1||rnd()<.45){a.st=0;a.t=rr(4,14)}else{for(let t=0;t<6;t++){const ang=rnd()*PI*2,d=rr(4,Math.min(25,Hd.r*.6));let tx=a.x+Math.sin(ang)*d,tz=a.z+Math.cos(ang)*d;
              if(Math.hypot(tx-Hd.x,tz-Hd.z)>Hd.r){tx=Hd.x+(tx-Hd.x)*.5;tz=Hd.z+(tz-Hd.z)*.5}if(okA(tx,tz,Hd.F)){a.tx=tx;a.tz=tz;a.st=1;a.t=25;break}}}}
        let want=0;if(a.st>=1){const dx=a.tx-a.x,dz=a.tz-a.z,d=Math.hypot(dx,dz);if(d<.8){a.st=0;a.t=rr(3,10)}else{const th=Math.atan2(dx,dz);let dh=th-a.h;dh=Math.atan2(Math.sin(dh),Math.cos(dh));a.h+=Math.max(-dt*2.4,Math.min(dt*2.4,dh));want=(a.st===2?s.run:s.walk)*Math.max(.25,Math.cos(dh))}}
        a.v+=(want-a.v)*Math.min(1,dt*(a.st===2?3:1.8));const nx=a.x+Math.sin(a.h)*a.v*dt,nz=a.z+Math.cos(a.h)*a.v*dt;if(okA(nx,nz,Hd.F)||a.st===2&&okA(nx,nz)){a.x=nx;a.z=nz}else{a.st=0;a.t=rr(1,3);a.v*=.3}
        // pose
        const hT=a.st===0?(Math.sin(a.ph*.13+a.x)>-.6?P.ga:0):a.st===2?-.15:.08;a.hp+=(hT-a.hp)*Math.min(1,dt*2);
        const run=a.st===2&&a.v>s.walk*1.6,stride=(run?.9:.55)*s.leg*2;a.ph+=a.v*dt/stride*PI;
        const y=GY(a.x,a.z),fy=GY(a.x+Math.sin(a.h)*s.L*.4,a.z+Math.cos(a.h)*s.L*.4),by=GY(a.x-Math.sin(a.h)*s.L*.4,a.z-Math.cos(a.h)*s.L*.4),pitch=Math.atan2(by-fy,s.L*.8);
        const bob=run?Math.abs(Math.sin(a.ph))*.08*s.leg:a.v>.2?Math.sin(a.ph*2)*.015:Math.sin(T*1.3+a.x)*.004;
        _e.set(pitch,a.h,0,'YXZ');_q.setFromEuler(_e);_v.set(a.x,Math.min(y,(fy+by)/2)+bob,a.z);_m.compose(_v,_q,_one);const i=n[Hd.sp]++;
        P.im[0].setMatrixAt(i,_m);P.im[0].setColorAt(i,a.col);
        _m2.makeTranslation(P.piv[0],P.piv[1],P.piv[2]);_m3.makeRotationX(a.hp+(a.st===0&&a.hp>.5?Math.sin(T*3+a.x)*.04:Math.sin(a.ph*2)*.03*Math.min(1,a.v)));_m2.multiply(_m3);_m2.premultiply(_m);P.im[1].setMatrixAt(i,_m2);P.im[1].setColorAt(i,a.col);
        const amp=Math.min(1,a.v/s.walk)*(run?.75:.42),OFF=run?[0,.5,PI,PI+.5]:[0,PI,PI,0];
        for(let L=0;L<4;L++){const hp=P.hips[L],ph=a.ph+OFF[L],sw=-amp*Math.sin(ph),kn=amp*1.3*Math.max(0,Math.cos(ph))*(L<2?1:.7);
          _m2.makeTranslation(hp[0],hp[1],hp[2]);_m3.makeRotationX(sw);_m2.multiply(_m3);_m2.premultiply(_m);P.im[2].setMatrixAt(i*4+L,_m2);P.im[2].setColorAt(i*4+L,a.col);
          _m3.makeTranslation(0,-P.uL,0);_m2.multiply(_m3);_m3.makeRotationX(L<2?kn:-kn*.6);_m2.multiply(_m3);P.im[3].setMatrixAt(i*4+L,_m2);P.im[3].setColorAt(i*4+L,a.col)}
        a.dp=dp}}
    for(const k of SPK){const P=SPD[k],c=n[k];P.im[0].count=P.im[1].count=c;P.im[2].count=P.im[3].count=c*4;for(const m of P.im){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}}}
  // ================================================================ birds: songbird flocks, eagles over the cliffs, storks over the fields; ducks on the lakes
  function birdGeo(span,body,cB,cW,cT){const p=[],c=[],w=[],ix=[];const add=(x,y,z,col,f)=>{p.push(x,y,z);c.push(col.r,col.g,col.b);w.push(f);return p.length/3-1};
    // body: a thin diamond
    const b0=add(0,0,body*.6,cB,0),b1=add(body*.12,0,0,cB,0),b2=add(0,body*.1,0,cB,0),b3=add(-body*.12,0,0,cB,0),b4=add(0,-body*.08,0,cB,0),b5=add(0,0,-body*.5,cB,0);
    for(const[a,b]of[[b1,b2],[b2,b3],[b3,b4],[b4,b1]]){ix.push(b0,a,b);ix.push(b5,b,a)}
    for(const s of[-1,1]){const r=add(s*body*.1,0,body*.15,cW,0),r2=add(s*body*.1,0,-body*.15,cW,0),t=add(s*span/2,0,-body*.05,cT,s),t2=add(s*span*.32,0,-body*.3,cW,s*.64);ix.push(r,t,r2,r2,t,t2)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setAttribute('wg',new THREE.Float32BufferAttribute(w,1));g.setIndex(ix);g.computeVertexNormals();return g}
  function birdMat(freq,glide,key){const m=vc({side:THREE.DoubleSide,roughness:.9,envMapIntensity:.2});m.onBeforeCompile=s=>{s.uniforms.uT=UT;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT;attribute float wg;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat sd=instanceMatrix[3].x*.37+instanceMatrix[3].z*.21;float fl=sin(uT*'+freq.toFixed(2)+'+sd*9.);float gl='+(glide?'smoothstep(-.3,.5,sin(uT*.45+sd))':'1.')+';transformed.y+=fl*abs(wg)*abs(wg)*'+(glide?'.55':'.35')+'*gl*length(position.xz)+ (1.-gl)*abs(wg)*.08;\n#endif')};m.customProgramCacheKey=()=>'wcbird'+key;return m}
  const NB=ULTRA?0:LITE?90:MOB?160:260;
  const smallIM=new THREE.InstancedMesh(birdGeo(.36,.2,C('#2a2826'),C('#3a3633'),C('#1e1c1a')),birdMat(26,false,'s'),Math.max(1,NB));
  const bigIM=new THREE.InstancedMesh(birdGeo(2.2,1,C('#ffffff'),C('#ffffff'),C('#111111')),birdMat(7,true,'b'),Math.max(1,Math.round(NB/4)));
  for(const m of[smallIM,bigIM]){m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(m.instanceMatrix.count*3).fill(1),3);m.instanceColor.setUsage(THREE.DynamicDrawUsage)}for(const m of[smallIM,bigIM]){m.layers.set(1);m.count=0;m.frustumCulled=false;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.castShadow=false;scene.add(m)}
  const FLOCKS=[],BIG=[];
  if(NB){for(let i=0;i<16;i++){const R=REG[i%3],x=rr(R.X0+100,R.X1-100),z=rr(R.Z0+100,R.Z1-100);if(!regAt(x,z))continue;FLOCKS.push({x,z,r:rr(70,200),w:rr(.08,.2)*(rnd()<.5?-1:1),alt:rr(22,55),n:8+Math.floor(rnd()*12),ph:rnd()*9})}
    for(const R of REG)for(const P of R.PL)for(let k=0;k<3;k++)BIG.push({x:P.x+rr(-60,60),z:P.z+rr(-60,60),r:rr(40,90),w:rr(.12,.22)*(rnd()<.5?-1:1),alt:P.h+rr(30,80),ph:rnd()*9,col:C(pk(['#5b3d22','#6e4a2a','#4a3520']))});
    for(let i=0;i<4;i++){const F=FIELDS[Math.floor(rnd()*FIELDS.length)];if(!F)break;for(let k=0;k<8;k++)BIG.push({x:(F.x0+F.x1)/2+rr(-40,40),z:(F.z0+F.z1)/2+rr(-40,40),r:rr(60,120),w:.1*(i%2?1:-1),alt:rr(50,90),ph:rnd()*9+k*.3,col:C('#ffffff')})}}
  const DUCK=(()=>{const B=[],br=C('#7a6248'),gr=C('#1f5a3a');B.push({g:USP,m:TR(0,.12,0,0,0,0,.16,.12,.27),c:br},{g:USP,m:TR(0,.28,.18,0,0,0,.085,.085,.1),c:gr},{g:USP,m:TR(0,.26,.28,0,0,0,.04,.025,.06),c:C('#e0b030')},{g:USP,m:TR(0,.18,-.22,.5,0,0,.08,.04,.1),c:C('#3a342c')});return merge(B)})();
  const DUCKS=[];for(const R of REG)if(R.LK)for(let i=0;i<14;i++)DUCKS.push({R,a:rnd()*PI*2,r:rr(.55,.9),w:rr(.01,.03)*(rnd()<.5?-1:1),ph:rnd()*9});
  const duckIM=new THREE.InstancedMesh(DUCK,vc({roughness:.7}),Math.max(1,DUCKS.length));duckIM.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(duckIM.instanceMatrix.count*3).fill(1),3);duckIM.layers.set(1);duckIM.count=0;duckIM.frustumCulled=false;scene.add(duckIM);
  function stepBirds(dt){const T=UT.value,cx=camera.position.x,cz=camera.position.z;let n=0,nb=0;
    for(const F of FLOCKS){if(Math.hypot(F.x-cx,F.z-cz)>900)continue;const a=T*F.w+F.ph,fx=F.x+Math.cos(a)*F.r+Math.sin(a*2.3)*F.r*.3,fz=F.z+Math.sin(a)*F.r,hd=Math.atan2(-Math.sin(a)*F.w,Math.cos(a)*F.w),gy=Math.max(GY(fx,fz),0);
      for(let k=0;k<F.n&&n<NB;k++){const ox=Math.sin(T*.9+k*1.7)*7+Math.sin(T*.37+k)*4,oy=Math.sin(T*1.3+k*2.1)*2.5,oz=Math.cos(T*.8+k*2.3)*7;_e.set(Math.sin(T*2+k)*.15,hd+Math.sin(T+k)*.2,Math.sin(T*1.7+k)*.25,'YXZ');_q.setFromEuler(_e);
        _v.set(fx+ox,gy+F.alt+oy,fz+oz);_m.compose(_v,_q,_one);smallIM.setMatrixAt(n++,_m)}}
    for(const B_ of BIG){if(nb>=bigIM.instanceMatrix.count||Math.hypot(B_.x-cx,B_.z-cz)>1400)continue;const a=T*B_.w+B_.ph,x=B_.x+Math.cos(a)*B_.r,z=B_.z+Math.sin(a)*B_.r,hd=Math.atan2(-Math.sin(a)*B_.w,Math.cos(a)*B_.w);
      _e.set(0,hd,-Math.sign(B_.w)*.35,'YXZ');_q.setFromEuler(_e);_v.set(x,Math.max(GY(x,z),0)*.3+B_.alt+Math.sin(a*3)*4,z);_m.compose(_v,_q,_one);bigIM.setMatrixAt(nb,_m);bigIM.setColorAt(nb++,B_.col)}
    smallIM.count=n;bigIM.count=nb;smallIM.instanceMatrix.needsUpdate=bigIM.instanceMatrix.needsUpdate=true;if(bigIM.instanceColor)bigIM.instanceColor.needsUpdate=true;
    let nd=0;for(const D of DUCKS){const L=D.R.LK;if(Math.hypot(L.x-cx,L.z-cz)>500)continue;D.a+=D.w*dt;const r=D.R.RL(D.a)*D.r,x=L.x+Math.cos(D.a)*r,z=L.z+Math.sin(D.a)*r;
      _e.set(0,Math.atan2(-Math.sin(D.a)*D.w,Math.cos(D.a)*D.w)+Math.sin(T*.5+D.ph)*.3,Math.sin(T*1.5+D.ph)*.05,'YXZ');_q.setFromEuler(_e);_v.set(x,L.L+.01+Math.sin(T*1.8+D.ph)*.02,z);_m.compose(_v,_q,_one);duckIM.setMatrixAt(nd++,_m)}
    duckIM.count=nd;duckIM.instanceMatrix.needsUpdate=true}
  // ================================================================ sounds of the countryside: birdsong, moo, baa
  let sT=0;function sounds(dt){try{if(typeof AU==='undefined'||!AU.ctx||!AU.master||typeof game==='undefined'||game.mode!=='play')return;const pp=pPos();if(!pp)return;if(!WILD.inLand(pp.x,pp.z))return;
      sT-=dt;if(sT>0)return;sT=rr(.4,2.2);const c=AU.ctx,t=c.currentTime,hr=game.hour!==undefined?game.hour:12,day=hr>5.5&&hr<19.5;
      let near=null,nd=1e9;for(const H of HERDS){const d=Math.hypot(H.x-pp.x,H.z-pp.z);if(d<nd){nd=d;near=H}}
      const tone=(type,f0,f1,dur,vol,vib)=>{const o=c.createOscillator(),g=c.createGain(),fl=c.createBiquadFilter();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.linearRampToValueAtTime(f1,t+dur);
        if(vib){const l=c.createOscillator(),lg=c.createGain();l.frequency.value=vib;lg.gain.value=f0*.04;l.connect(lg);lg.connect(o.frequency);l.start(t);l.stop(t+dur)}
        fl.type='lowpass';fl.frequency.value=type==='sine'?9000:f0*6;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+Math.min(.08,dur*.2));g.gain.linearRampToValueAtTime(0,t+dur);o.connect(fl);fl.connect(g);g.connect(AU.master);o.start(t);o.stop(t+dur+.05)};
      if(near&&nd<70&&rnd()<.25){const v=.14*(1-nd/70);if(near.sp==='cow'||near.sp==='bcow')tone('sawtooth',125,92,1.3,v);else if(near.sp==='sheep'||near.sp==='goat')tone('sawtooth',near.sp==='goat'?520:390,360,.6,v*.8,7);return}
      if(day){const n=1+Math.floor(rnd()*4),f=rr(2600,4800);for(let k=0;k<n;k++){const o=c.createOscillator(),g=c.createGain(),t0=t+k*rr(.07,.14);o.type='sine';o.frequency.setValueAtTime(f*rr(.85,1.15),t0);o.frequency.exponentialRampToValueAtTime(f*rr(.7,1.35),t0+.06);
          g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(.025,t0+.01);g.gain.linearRampToValueAtTime(0,t0+.07);o.connect(g);g.connect(AU.master);o.start(t0);o.stop(t0+.09)}}}catch(e){}}
  // ================================================================ people + traffic (hooked up after ISR is ready), map drawing
  let WLN=[];
  function park(){try{for(const c of CARS)parked.push({x:c.x,z:c.z,h:c.h,id:typeof parkPick==='function'?parkPick(rnd()):'sedan',col:pk(['#e9e9e6','#2d3f56','#8a8f86','#8b2d20','#1b1d20','#c8c2b0','#3f4c3a','#b9c2c8'])})}catch(e){}
    try{if(typeof ISR!=='undefined'&&ISR.SEG){for(const q of SEGS)ISR.SEG.push({s:q.s,w:q.w,L:Math.hypot(q.s[2]-q.s[0],q.s[3]-q.s[1])});
        for(const T of ROADS){if(T.pv||!T.prof)continue;for(let i=0;i+25<T.prof.length;i+=25){const a=T.prof[i],b=T.prof[i+25];ISR.SEG.push({s:[a.x,a.z,b.x,b.z],w:.35,L:Math.hypot(b.x-a.x,b.z-a.z)})}}
        for(const F of FIELDS){const alongX=F.x1-F.x0>F.z1-F.z0,s=alongX?[F.x0,F.z0-1.5,F.x1,F.z0-1.5]:[F.x0-1.5,F.z0,F.x0-1.5,F.z1];ISR.SEG.push({s,w:.5,L:Math.hypot(s[2]-s[0],s[3]-s[1])})}}}catch(e){console.error('life seg',e)}
    try{if(typeof ISR!=='undefined'&&ISR.lanes)for(const T of ROADS){if(!T.pv||T.v||T.prof.length<12)continue;const P=[];for(let i=0;i<T.prof.length;i+=3)P.push([T.prof[i].x,T.prof[i].z]);const l=ISR.lanes(P,()=>1.9);
        for(const L of l){if(L.length<8)continue;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of L){x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);z0=Math.min(z0,p.z);z1=Math.max(z1,p.z)}L.bb=[x0,x1,z0,z1];WLN.push(L)}}}catch(e){console.error('life lanes',e)}}
  function lanes(f){if(window.__EYC){const e=__EYC.lanes(f);if(e)return e}if(!WLN.length||!WILD.inLand(f.x,f.z))return null;const o=WLN.filter(L=>f.x>L.bb[0]-200&&f.x<L.bb[1]+200&&f.z>L.bb[2]-200&&f.z<L.bb[3]+200);return o.length?o:null}
  function mapDraw(g,X0,Z0,R){const C_=window.__GMC;g.lineCap='round';g.lineJoin='round';
    // v132 GovMap style: fields as pale tints under the roads, roads white with a grey casing, numbered highways orange, dirt tracks thin and tan
    for(const F of FIELDS){g.fillStyle=['','#f1ead0','#e3edcf','#ece3d3','#d6e8c0','#e6e4cc','#f3e2e2','#e2eccb'][F.t];g.fillRect((F.x0-X0)/R,(F.z0-Z0)/R,(F.x1-F.x0)/R,(F.z1-F.z0)/R)}
    const path=T=>{g.beginPath();T.prof.forEach((p,i)=>{const x=(p.x-X0)/R,y=(p.z-Z0)/R;i?g.lineTo(x,y):g.moveTo(x,y)})};
    for(const T of ROADS){if(T.pv||!T.prof)continue;g.strokeStyle=C_.path;g.lineWidth=Math.max(.8,3/R);path(T);g.stroke()}
    for(const pass of[0,1])for(const hw of[0,1])for(const T of ROADS){if(!T.pv||!T.prof)continue;const h=!!(T.n&&T.n.startsWith('כביש'));if(h!==!!hw)continue;
      const w=Math.max(1.2,(h?13:8)/R);g.strokeStyle=pass?(h?C_.hwy:C_.road):(h?C_.hwyE:C_.roadE);g.lineWidth=pass?w:w+Math.max(1.4,2.2/R);path(T);g.stroke()}
    for(const R_ of REG)for(const Rv of R_.RIV){g.strokeStyle=C_.water;g.lineWidth=Math.max(1,10/R);g.beginPath();Rv.pts.forEach((p,i)=>{const x=(p.x-X0)/R,y=(p.z-Z0)/R;i?g.lineTo(x,y):g.moveTo(x,y)});g.stroke()}}
  window.__WLAB=[['השרון',1500,-700,0],['חוף השרון',-500,-5400,0],['הרי השומרון',4750,-6900,0],['נחל אלכסנדר',1600,-9150,.2],...VILS.map(V=>[V.n,V.x,V.z+V.R+30,.12]),...REG.filter(R=>R.LK).map(R=>[R.LK.n,R.LK.x,R.LK.z,.2]),...REG.flatMap(R=>R.PL.map(P=>[P.n,P.x,P.z,.2]))];
  function update(dt){try{stepAnimals(Math.min(dt,.1));stepBirds(dt);sounds(dt)}catch(e){if(!update.e){update.e=1;console.error('life',e)}}}
  return{update,park,lanes,mapDraw,HERDS,HOUSES,SPD,FLOCKS,WLG,WLN:()=>WLN}
})();
window.__LIFE=LIFE;
