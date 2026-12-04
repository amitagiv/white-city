/* ---------- v53: LLBG gets two more runways on reclaimed land north of the airport (like the real airport's three): 08/26 east-west
   just north of the main runway's end, and 12/30 running north-south out over the sea. Concrete pads with sea walls, asphalt,
   full markings (piano keys, numbers, touchdown zone, aiming points, centre line, edges), taxiway lines, edge and approach lights, PAPI.
   The ground height for the pads comes from rwyY() (israel_gy, checked first in groundY). The airport's animated airliners now land on
   12/30 and take off from 08/26, so the main runway stays free for the player. */
const RWY2=(()=>{
  const TOP=.13;   // a touch above the surrounding .12 land so the pads never z-fight with the terrain
  const R=[ // runways: centre, length, width, heading axis ('x' = east-west, 'z' = north-south), number at the -end and the +end
    {id:'0826',cx:243.5,cz:-371,L:430,W:36,ax:'x',n0:'08',n1:'26'},
    {id:'1230',cx:240,cz:-702,L:600,W:38,ax:'z',n0:'12',n1:'30'}];
  const conc=weather(new THREE.MeshStandardMaterial({map:gPave.map,normalMap:gPave.normalMap,roughness:.92,color:C('#d3cfc4')}),1);
  const asph=weather(new THREE.MeshStandardMaterial({map:gAsphalt.map,normalMap:gAsphalt.normalMap,roughness:.88,color:C('#85878a')}),2);
  const wall=new THREE.MeshStandardMaterial({color:C('#a49f93'),roughness:.95});
  // concrete pads (rectangles of rwyY) with a sea wall face
  for(const[x0,x1,z0,z1]of RWYPADS){const w=x1-x0,d=z1-z0;
    const s=new THREE.Mesh(new THREE.BoxGeometry(w,4,d),wall);s.position.set((x0+x1)/2,TOP-2-.012,(z0+z1)/2);s.receiveShadow=true;scene.add(s);
    const g=new THREE.PlaneGeometry(w,d);g.rotateX(-PI/2);{const uv=g.attributes.uv,p=g.attributes.position;for(let k=0;k<uv.count;k++)uv.setXY(k,(p.getX(k)+x0)/4,(p.getZ(k)+z0)/4)}
    const o=new THREE.Mesh(g,conc);o.position.set((x0+x1)/2,TOP,(z0+z1)/2);o.receiveShadow=true;scene.add(o);
    // rock armour along the sea wall
    }
  const paint=new GB(),WH=C('#f4f4ef'),YE=C('#e8b923');
  // quad in world coords from runway-local (u along the runway, v across)
  function frame(r){const a=r.ax==='x';return(u,v)=>a?[r.cx+u,r.cz+v]:[r.cx+v,r.cz+u]}
  const q=(f,u0,u1,v0,v1,c)=>{const b=paint.p.length/3;const A=f(u0,v0),B=f(u1,v0),Cc=f(u1,v1),D=f(u0,v1);for(const P of[A,B,Cc,D])paint.v(P[0],0,P[1],c);
    // keep the winding facing up whatever the axis
    const ax=(B[0]-A[0])*(D[1]-A[1])-(B[1]-A[1])*(D[0]-A[0]);if(ax<0)paint.i.push(b,b+1,b+2,b,b+2,b+3);else paint.i.push(b,b+2,b+1,b,b+3,b+2)};
  const lights=[],appr=[],papi=[];
  for(const r of R){const f=frame(r),h=r.L/2,w=r.W/2;
    const g=new THREE.PlaneGeometry(r.ax==='x'?r.L:r.W,r.ax==='x'?r.W:r.L);g.rotateX(-PI/2);{const uv=g.attributes.uv,p=g.attributes.position;for(let k=0;k<uv.count;k++)uv.setXY(k,(p.getX(k)+r.cx)/10,(p.getZ(k)+r.cz)/10)}
    const o=new THREE.Mesh(g,asph);o.position.set(r.cx,TOP+.004,r.cz);o.receiveShadow=true;scene.add(o);
    q(f,-h+3,h-3,-w+.4,-w+1.3,WH);q(f,-h+3,h-3,w-1.3,w-.4,WH);                                // edge lines
    for(let u=-h+62;u<h-62;u+=48)q(f,u,u+28,-.45,.45,WH);                                  // centre line
    for(const e of[-1,1]){const u0=e*(h-5);
      for(let k=0;k<6;k++)for(const s of[1,-1]){const v=s*(2+k*2.6);q(f,Math.min(u0,u0-e*30),Math.max(u0,u0-e*30),v-.9,v+.9,WH)}   // piano keys
      q(f,Math.min(u0,u0+e*1.5),Math.max(u0,u0+e*1.5),-w+1,w-1,WH);                       // threshold bar
      const ua=e*(h-140);for(const s of[1,-1])q(f,Math.min(ua,ua-e*45),Math.max(ua,ua-e*45),s*4.5-3,s*4.5+3,WH);   // aiming points
      for(let t=1;t<4;t++){const ut=e*(h-60-t*42);for(const s of[1,-1])for(let k=0;k<3-Math.floor(t/2);k++){const v=s*(4+k*1.6);q(f,Math.min(ut,ut-e*20),Math.max(ut,ut-e*20),Math.min(v,v+s*.9),Math.max(v,v+s*.9),WH)}}
      // number, read when landing towards the other end
      const [nx,nz]=f(e*(h-50),0),ry=r.ax==='x'?(e<0?-PI/2:PI/2):(e<0?PI:0);
      const m=new THREE.Mesh(new THREE.PlaneGeometry(13,15),new THREE.MeshStandardMaterial({map:textTex(e<0?r.n0:r.n1,512,512,'bold 380px Arial','#f4f4ef'),transparent:true,depthWrite:false,roughness:.7,polygonOffset:true,polygonOffsetFactor:-3}));
      m.rotation.set(-PI/2,0,ry);m.position.set(nx,TOP+.012,nz);scene.add(m);
      // PAPI: four boxes left of the aiming point
      for(let k=0;k<4;k++){const[px,pz]=f(e*(h-140),-(w+8+k*3.2));papi.push([px,pz,r.ax==='x'?0:PI/2])}}
    for(let u=-h+4;u<=h-4;u+=50)for(const s of[1,-1]){const[x,z]=f(u,s*(w+1.5));lights.push([x,z])}   // edge lights
  }
  // taxiway lines: 08/26 west end -> 12/30 south end, 08/26 -> the main runway's north end
  {const tl=(pts)=>{for(let i=0;i<pts.length-1;i++){const[a,b]=[pts[i],pts[i+1]],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),n=Math.max(1,Math.floor(L/1.2));
      for(let k=0;k<n;k++){const x=a[0]+dx*k/n,z=a[1]+dz*k/n,nx=-dz/L*.15,nz=dx/L*.15,ex=dx/L*.5,ez=dz/L*.5;const b0=paint.p.length/3;
        paint.v(x+nx,0,z+nz,YE);paint.v(x+nx+ex,0,z+nz+ez,YE);paint.v(x-nx+ex,0,z-nz+ez,YE);paint.v(x-nx,0,z-nz,YE);paint.i.push(b0,b0+1,b0+2,b0,b0+2,b0+3,b0,b0+2,b0+1,b0,b0+3,b0+2)}}};
    tl([[315,-318],[315,-342],[300,-348],[280,-350]]);tl([[262,-371],[262,-385],[250,-398],[240,-410]])}
  const pm=new THREE.Mesh(paint.geo(),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7,polygonOffset:true,polygonOffsetFactor:-2,side:THREE.DoubleSide}));pm.position.y=TOP+.008;pm.receiveShadow=true;scene.add(pm);
  // edge lights share the main runway's night material
  {const lg=new THREE.CylinderGeometry(.08,.1,.35,8),li=new THREE.InstancedMesh(lg,RW.lm,lights.length);lights.forEach(([x,z],k)=>li.setMatrixAt(k,MX(x,TOP+.17,z)));scene.add(li)}
  // approach lights over the sea north of 12/30: poles with cross bars every 30 m
  {const P=[],B=[];const r=R[1];for(let k=1;k<=9;k++){const z=r.cz-r.L/2-k*30;P.push(MX(r.cx,-1.2,z));B.push(MX(r.cx,2.2,z))}
    const pole=new THREE.InstancedMesh(new THREE.CylinderGeometry(.12,.16,7,8),new THREE.MeshStandardMaterial({color:C('#e9e4d6'),roughness:.6}),P.length);P.forEach((m,i)=>pole.setMatrixAt(i,m));scene.add(pole);
    const bar=new THREE.InstancedMesh(new THREE.BoxGeometry(9,.18,.18),RW.lm,B.length);B.forEach((m,i)=>bar.setMatrixAt(i,m));scene.add(bar)}
  // PAPI units
  {const pg=new THREE.BoxGeometry(1.2,.7,1),pi=new THREE.InstancedMesh(pg,new THREE.MeshStandardMaterial({color:C('#e6e2d8'),emissive:C('#ff5040'),emissiveIntensity:.6,roughness:.5}),papi.length);
    papi.forEach(([x,z,ry],k)=>pi.setMatrixAt(k,MX(x,TOP+.35,z,0,ry,0)));scene.add(pi)}
  // a windsock at 12/30
  try{const sk=RW.sock.clone(true);sk.position.set(264,RW.sock.position.y+.01,-410);scene.add(sk);const po=new THREE.Mesh(new THREE.CylinderGeometry(.06,.08,6,8),new THREE.MeshStandardMaterial({color:C('#d0d3d4'),roughness:.4,metalness:.6}));po.position.set(264,TOP+3,-410);scene.add(po)}catch(e){}
  return{R,TOP}})();
