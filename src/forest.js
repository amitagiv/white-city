/* ---------- map expansion: "יער הדרום" — a forested hill country south of the city, reached by a bridge: a small town, a ring road, a lake and a dense forest ---------- */
const FRC={x:0,z:600,town:{x0:-75,x1:75,z0:398,z1:492}};
(function(){const{V3,GB,MX,along}=IG;
  // terrain mesh
  const S=500,n=170,g=new THREE.PlaneGeometry(S,S,n,n);g.rotateX(-PI/2);const p=g.attributes.position,col=new Float32Array(p.count*3);
  const grass=C('#5e8a40'),forest=C('#4a6b33'),dry=C('#8d9a5a'),sand=C('#e1cf9f'),wet=C('#a99368'),rock=C('#857d70'),dirt=C('#7d6a4d');
  for(let k=0;k<p.count;k++){const x=p.getX(k)+FRC.x,z=p.getZ(k)+FRC.z;let y=groundY(x,z);if(!(y>-9))y=-9;p.setXYZ(k,x,Math.max(y,-9),z);
    const r=Math.hypot(x-FRC.x,z-FRC.z),sh=frShore(x,z),nz=Math.sin(x*.05)*Math.cos(z*.043);let c=grass.clone().lerp(forest,smooth(-.2,.6,nz)*.8);
    if(inTown(x,z))c=dry.clone();if(r>sh-14)c=sand.clone();if(r>sh)c=sand.clone().lerp(wet,Math.min(1,(r-sh)/8));if(y>5)c=c.lerp(rock,Math.min(1,(y-5)/9));
    const ld=Math.hypot(x-FRL.x,z-FRL.z);if(ld<FRL.r+6)c=dirt.clone().lerp(wet,smooth(FRL.r+6,FRL.r-4,ld));col.set([c.r,c.g,c.b],k*3)}
  g.setAttribute('color',new THREE.BufferAttribute(col,3));{const uv=g.attributes.uv;for(let k=0;k<p.count;k++)uv.setXY(k,p.getX(k)/8,p.getZ(k)/8)}g.computeVertexNormals();
  const m=new THREE.Mesh(g,weather(vc({map:gGrass.map,normalMap:gGrass.normalMap,roughness:.95}),3));m.receiveShadow=true;scene.add(m);
  // roads: bridge approach, main street through town, ring road through the forest, spur to the lake
  const road=new GB(),W_=C('#ffffff');
  const strip=(pts,w)=>{const o=road.p.length/3;for(let i=0;i<pts.length;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,nx=-dz/l,nz=dx/l;
      for(const s of[-1,1]){const x=pts[i][0]+nx*s*w/2,z=pts[i][1]+nz*s*w/2;road.v(x,groundY(x,z)+.045,z,W_,x/10,z/10)}}
    for(let i=0;i<pts.length-1;i++){const a=o+i*2;road.i.push(a,a+2,a+1,a+1,a+2,a+3)}};
  {const pts=[];for(let z=386;z<=FRC.z-FRR+1;z+=2)pts.push([0,z]);strip(pts,10)}
  {const pts=[];for(let i=0;i<=160;i++){const a=i/160*2*PI;pts.push([FRC.x+Math.sin(a)*FRR,FRC.z-Math.cos(a)*FRR])}strip(pts,8)}
  {const pts=[];const a0=[FRC.x+Math.sin(.9)*FRR,FRC.z-Math.cos(.9)*FRR];for(let i=0;i<=30;i++){const t=i/30;pts.push([a0[0]+(FRL.x-FRL.r-6-a0[0])*t,a0[1]+(FRL.z-a0[1])*t])}strip(pts,6)}
  {const pts=[];for(let x=-74;x<=74;x+=2)pts.push([x,445]);strip(pts,8)}
  const rm=new THREE.Mesh(road.geo(),weather(new THREE.MeshStandardMaterial({map:gAsphalt.map,normalMap:gAsphalt.normalMap,roughness:.85,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1}),2));rm.receiveShadow=true;scene.add(rm);
  // bridge to the city
  {const b=new GB(),C1=C('#b8b4aa'),C2=C('#8d8a83'),Z0=286,Z1=392,N=40;
   for(let i=0;i<=N;i++){const z=Z0+(Z1-Z0)*i/N,y=groundY(0,z);for(const[x,dy,c]of[[-7,.0,C2],[-7,.35,C1],[-6.5,.0,C1],[6.5,.0,C1],[7,.35,C1],[7,0,C2],[7,-1.1,C2],[-7,-1.1,C2]])b.v(x,y+dy,z,c)}
   const M=8;for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*M+j,b2=i*M+(j+1)%M;b.i.push(a,b2,a+M,b2,b2+M,a+M)}
   for(let z=Z0+14;z<Z1-8;z+=24){const y=groundY(0,z);b.add(new THREE.BoxGeometry(2.2,y+12,2.2),MX(0,y-1.1-(y+12)/2+1.1,z),C2)}
   const bm=new THREE.Mesh(b.geo(),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,side:THREE.DoubleSide}));bm.castShadow=bm.receiveShadow=true;scene.add(bm);
   const rail=new GB();for(const s of[-1,1]){for(let i=0;i<N;i++){const z0=Z0+(Z1-Z0)*i/N,z1=Z0+(Z1-Z0)*(i+1)/N;rail.add(new THREE.BoxGeometry(.08,1,.08),along(V3(s*6.8,groundY(0,z0)+1.2,z0),V3(s*6.8,groundY(0,z1)+1.2,z1)),C('#d7dbdd'))}
     for(let z=Z0;z<Z1;z+=2.5)rail.add(new THREE.BoxGeometry(.06,1.2,.06),MX(s*6.8,groundY(0,z)+.6,z),C('#c3c8ca'))}
   const rl=new THREE.Mesh(rail.geo(),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.4,metalness:.6}));rl.castShadow=true;scene.add(rl)}
  // town: two rows of shops and apartments on the main street, houses on the cross street
  const T=FRC.town;
  for(let z=404;z<=478;z+=15){for(const s of[-1,1]){const w=srr(11,14),d=srr(11,15),x=s*(5+2.5+d/2);if(Math.abs(z-445)<10)continue;building(x,z,d,w,2+Math.floor(sr()*4),sr()<.5?0:1,spick(tintB),{square:true})}}
  for(let x=-70;x<=70;x+=18){if(Math.abs(x)<18)continue;for(const s of[-1,1]){const w=srr(10,13),d=srr(10,12),z=445+s*(4+2.5+d/2);building(x,z,w,d,1+Math.floor(sr()*3),sr()<.6?0:1,spick(tintB),{square:true})}}
  for(let k=0;k<26;k++){const s=k%2?1:-1,z=402+k*3.4;if(Math.abs(z-445)<8)continue;trees.push([s*7.2,z,srr(.7,.95)])}
  // a cabin and a pier on the lake, a viewpoint tower on the hill
  {const L=[],lx=FRL.x+FRL.r+3,lz=FRL.z+8,y0=groundY(lx,lz);L.push({g:new THREE.BoxGeometry(6,3,5),m:T_(lx+3,y0+1.5,lz),c:C('#8a6142')},{g:new THREE.ConeGeometry(4.6,2.2,4),m:TR(lx+3,y0+4.1,lz,0,PI/4,0,1,1,.85),c:C('#5b3a2a')},{g:new THREE.BoxGeometry(1.1,2,.1),m:T_(lx+3,y0+1,lz-2.55),c:C('#3d2a1e')});
   for(let i=0;i<8;i++)L.push({g:new THREE.BoxGeometry(2.4,.12,1.1),m:T_(lx-2-i*1.1,-.35,lz),c:C('#9c7a55')});for(let i=0;i<4;i++)L.push({g:new THREE.CylinderGeometry(.09,.09,2.4,6),m:T_(lx-2.5-i*2.6,-1.2,lz+1),c:C('#6b5038')});
   const cm=new THREE.Mesh(merge(L),vc({roughness:.85}));cm.castShadow=cm.receiveShadow=true;scene.add(cm);solidBox(lx+3,lz,6,5,3)}
  {const hx=FRH[0].x,hz=FRH[0].z,y0=groundY(hx,hz),L=[];for(const[dx,dz]of[[-1.6,-1.6],[1.6,-1.6],[1.6,1.6],[-1.6,1.6]])L.push({g:new THREE.CylinderGeometry(.16,.2,12,8),m:T_(hx+dx,y0+6,hz+dz),c:C('#7a5a3e')});
   L.push({g:new THREE.BoxGeometry(4.4,.3,4.4),m:T_(hx,y0+12,hz),c:C('#8e6b49')},{g:new THREE.ConeGeometry(3.6,2.2,4),m:TR(hx,y0+14.3,hz,0,PI/4,0),c:C('#5b3a2a')});
   const tm=new THREE.Mesh(merge(L),vc({roughness:.85}));tm.castShadow=tm.receiveShadow=true;scene.add(tm);solidCirc(hx,hz,2.6,13)}
  // the forest itself: ~1400 trees, thinning out at the shore, kept off roads, town, lake and buildings
  let placed=0;for(let k=0;k<5200&&placed<1400;k++){const a=sr()*2*PI,r=Math.sqrt(sr())*215,x=FRC.x+Math.sin(a)*r,z=FRC.z-Math.cos(a)*r,sh=frShore(x,z);
    if(r>sh-16)continue;if(inTown(x,z,6))continue;if(Math.abs(Math.hypot(x-FRC.x,z-FRC.z)-FRR)<8.5)continue;if(Math.abs(x)<9&&z<FRC.z-FRR+4)continue;
    if(Math.hypot(x-FRL.x,z-FRL.z)<FRL.r+7)continue;if(Math.hypot(x-FRH[0].x,z-FRH[0].z)<6)continue;if(boxes.some(b=>x>b.x0-2&&x<b.x1+2&&z>b.z0-2&&z<b.z1+2))continue;
    const dens=.55+.45*Math.sin(x*.031+1)*Math.cos(z*.027);if(sr()>dens+.35)continue;trees.push([x,z,srr(.85,1.45)]);placed++}
  FRC.trees=placed;
})();
window.drawForestMap=(g,k,X)=>{const cx=X(FRC.x),cz=X(FRC.z);g.fillStyle='#e1cf9f';g.beginPath();for(let i=0;i<=72;i++){const a=i/72*2*PI,r=frShore(FRC.x+Math.cos(a)*150,FRC.z+Math.sin(a)*150)*k;g.lineTo(cx+Math.cos(a)*r,cz+Math.sin(a)*r)}g.fill();
  g.fillStyle='#4f7a3a';g.beginPath();for(let i=0;i<=72;i++){const a=i/72*2*PI,r=(frShore(FRC.x+Math.cos(a)*150,FRC.z+Math.sin(a)*150)-16)*k;g.lineTo(cx+Math.cos(a)*r,cz+Math.sin(a)*r)}g.fill();
  g.fillStyle='#3a86b5';g.beginPath();g.arc(X(FRL.x),X(FRL.z),FRL.r*k,0,7);g.fill();g.fillStyle='#d8cfb8';g.fillRect(X(-75),X(398),150*k,94*k);
  g.strokeStyle='#5d6166';g.lineWidth=8*k;g.beginPath();g.arc(cx,cz,FRR*k,0,7);g.stroke();g.fillStyle='#5d6166';g.fillRect(X(-5),X(286),10*k,(FRC.z-FRR-286)*k);g.fillRect(X(-74),X(441),148*k,8*k)};
