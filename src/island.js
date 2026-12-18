/* ---------- map expansion: "אי הצפון" — a second island reached by a bridge, with villas, a ring road, beaches and a lighthouse ---------- */
const ISLC={x:0,z:-640};
const IG=(()=>{const V3=(x,y,z)=>new THREE.Vector3(x,y,z);function GB(){this.p=[];this.c=[];this.u=[];this.i=[]}
  GB.prototype.v=function(x,y,z,c,u,v){this.p.push(x,y,z);this.c.push(c.r,c.g,c.b);this.u.push(u||0,v||0);return this.p.length/3-1};
  GB.prototype.geo=function(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));g.setIndex(this.i);g.computeVertexNormals();return g};
  GB.prototype.add=function(g,m,col){const P=g.attributes.position,U=g.attributes.uv,b=this.p.length/3,v=new THREE.Vector3();for(let k=0;k<P.count;k++){v.fromBufferAttribute(P,k);if(m)v.applyMatrix4(m);this.v(v.x,v.y,v.z,col,U?U.getX(k):0,U?U.getY(k):0)}if(g.index)for(let k=0;k<g.index.count;k++)this.i.push(b+g.index.getX(k));else for(let k=0;k<P.count;k++)this.i.push(b+k)};
  const MX=(x,y,z,rx,ry,rz)=>new THREE.Matrix4().compose(V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0,'YXZ')),V3(1,1,1));
  const along=(a,b)=>{const d=b.clone().sub(a),L=d.length();const q=new THREE.Quaternion().setFromUnitVectors(V3(0,1,0),d.clone().normalize());return new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(.5),q,V3(1,1,1)).multiply(new THREE.Matrix4().makeScale(1,L,1))};
  return{V3,GB,MX,along}})();
(function(){const{V3,GB,MX,along}=IG;
  // terrain mesh
  const S=380,n=150,g=new THREE.PlaneGeometry(S,S,n,n);g.rotateX(-PI/2);const p=g.attributes.position,col=new Float32Array(p.count*3);
  const grass=C('#6e9a4c'),dry=C('#a8a46a'),sand=C('#e6d3a2'),wet=C('#b49a6c'),rock=C('#8f877a');
  for(let k=0;k<p.count;k++){const x=p.getX(k)+ISLC.x,z=p.getZ(k)+ISLC.z;let y=groundY(x,z);if(!(y>-9))y=-9;p.setXYZ(k,x,Math.max(y,-9),z);
    const r=Math.hypot(x-ISLC.x,z-ISLC.z),sh=islShore(x,z),hill=y>1.2;let c=r<sh-24?grass.clone().lerp(dry,Math.max(0,Math.sin(x*.07)*Math.cos(z*.05))*.5):sand.clone();if(r>sh)c=sand.clone().lerp(wet,Math.min(1,(r-sh)/8));if(hill)c=grass.clone().lerp(rock,Math.min(1,(y-1)/14));col.set([c.r,c.g,c.b],k*3)}
  g.setAttribute('color',new THREE.BufferAttribute(col,3));{const uv=g.attributes.uv;for(let k=0;k<p.count;k++)uv.setXY(k,p.getX(k)/12,p.getZ(k)/12)}g.computeVertexNormals();
  const m=new THREE.Mesh(g,weather(vc({map:gSand.map,normalMap:gSand.normalMap,roughness:.95}),3));m.receiveShadow=true;scene.add(m);
  // ring road + spur from the bridge
  const road=new Batch(),RR=95,RW_=9;
  {const b=new GB(),A=C('#ffffff');const N=120;for(let i=0;i<=N;i++){const a=i/N*2*PI,c=Math.cos(a),s=Math.sin(a);for(const r of[RR-RW_/2,RR+RW_/2]){const x=ISLC.x+c*r,z=ISLC.z+s*r;b.v(x,groundY(x,z)+.04,z,A,x/10,z/10)}}
   for(let i=0;i<N;i++){const a=i*2;b.i.push(a,a+2,a+1,a+1,a+2,a+3)}
   const sp=[[-4.5,-286],[4.5,-286],[-4.5,-ISLC.z*0-640+RR],[4.5,-640+RR]];const o=b.p.length/3;for(let i=0;i<=40;i++){const z=-494-(i/40)*51;for(const x of[-4.5,4.5])b.v(x,groundY(x,z)+.04,z,A,x/10,z/10)}for(let i=0;i<40;i++){const a=o+i*2;b.i.push(a,a+1,a+2,a+1,a+3,a+2)}
   const g2=b.geo();const rm=new THREE.Mesh(g2,weather(new THREE.MeshStandardMaterial({map:gAsphalt.map,normalMap:gAsphalt.normalMap,roughness:.85,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1}),2));rm.receiveShadow=true;scene.add(rm);
   const lm=new GB(),W=C('#f1efe6');for(let i=0;i<N;i+=2){const a0=i/N*2*PI,a1=(i+1)/N*2*PI;const pts=[a0,a1].map(a=>{const x=ISLC.x+Math.cos(a)*RR,z=ISLC.z+Math.sin(a)*RR;return[x,groundY(x,z)+.055,z,-Math.sin(a)*.12,Math.cos(a)*.12]});const q=lm.p.length/3;
     for(const[x,y,z,tx,tz]of pts){lm.v(x+Math.cos(Math.atan2(tz,tx)+PI/2)*.12,y,z+Math.sin(Math.atan2(tz,tx)+PI/2)*.12,W);lm.v(x-Math.cos(Math.atan2(tz,tx)+PI/2)*.12,y,z-Math.sin(Math.atan2(tz,tx)+PI/2)*.12,W)}lm.i.push(q,q+2,q+1,q+1,q+2,q+3)}
   const mm=new THREE.Mesh(lm.geo(),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7,side:THREE.DoubleSide}));scene.add(mm)}
  // bridge: deck, railings, piers, lamp posts
  {const b=new GB(),C1=C('#b8b4aa'),C2=C('#8d8a83'),Z0=-286,Z1=-494,N=60;
   for(let i=0;i<=N;i++){const z=Z0+(Z1-Z0)*i/N,y=groundY(0,z);for(const[x,dy,c]of[[-7,.0,C2],[-7,.35,C1],[-6.5,.0,C1],[6.5,.0,C1],[7,.35,C1],[7,0,C2],[7,-1.1,C2],[-7,-1.1,C2]])b.v(x,y+dy,z,c)}
   const M=8;for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*M+j,b2=i*M+(j+1)%M;b.i.push(a,a+M,b2,b2,a+M,b2+M)}
   for(let z=Z0-12;z>Z1+8;z-=26){const y=groundY(0,z);b.add(new THREE.BoxGeometry(2.2,y+12,2.2),MX(0,y-1.1-(y+12)/2+1.1,z),C2)}
   const bm=new THREE.Mesh(b.geo(),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,side:THREE.DoubleSide}));bm.castShadow=bm.receiveShadow=true;scene.add(bm);
   const rail=new GB();for(const s of[-1,1]){for(let i=0;i<N;i++){const z0=Z0+(Z1-Z0)*i/N,z1=Z0+(Z1-Z0)*(i+1)/N;rail.add(new THREE.BoxGeometry(.08,1,.08),along(V3(s*6.8,groundY(0,z0)+1.2,z0),V3(s*6.8,groundY(0,z1)+1.2,z1)),C('#d7dbdd'))}
     for(let z=Z0;z>Z1;z-=2.5)rail.add(new THREE.BoxGeometry(.06,1.2,.06),MX(s*6.8,groundY(0,z)+.6,z),C('#c3c8ca'))}
   const rm=new THREE.Mesh(rail.geo(),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.4,metalness:.6}));rm.castShadow=true;scene.add(rm);
  }
  // villas around the ring road, palms, trees, a beach with umbrellas
  for(let i=0;i<22;i++){const a=i/22*2*PI+.07,inner=i%2,r=inner?73:118,x=ISLC.x+Math.cos(a)*r,z=ISLC.z+Math.sin(a)*r;
    if(Math.hypot(x-60,z+700)<52||Math.abs(x)<16&&z>-560)continue;const w=srr(11,15),d=srr(11,15);
    building(x,z,w,d,1+Math.floor(sr()*3),sr()<.6?0:1,spick(tintB),{square:true});
    for(let k=0;k<2;k++){const aa=a+srr(-.12,.12),rr=r+(inner?-11:11);palms.push([ISLC.x+Math.cos(aa)*rr,ISLC.z+Math.sin(aa)*rr,srr(.85,1.15)])}}
  for(let k=0;k<70;k++){const a=sr()*2*PI,r=srr(20,135),x=ISLC.x+Math.cos(a)*r,z=ISLC.z+Math.sin(a)*r;if(Math.abs(r-95)<9||Math.abs(x)<10&&z>-560)continue;if(Math.hypot(x-60,z+700)<12)continue;if(boxes.some(b=>x>b.x0-2&&x<b.x1+2&&z>b.z0-2&&z<b.z1+2))continue;trees.push([x,z,srr(.8,1.3)])}
  for(let k=0;k<26;k++){const a=srr(2.2,3.6),r=islShore(ISLC.x+Math.cos(a)*140,ISLC.z+Math.sin(a)*140)-12,x=ISLC.x+Math.cos(a)*r,z=ISLC.z+Math.sin(a)*r;umbrellas.push([x,z,sr()*6,spick(['#e94b3c','#f2c14e','#3a86c8','#ffffff','#2a9d8f'])])}
  // lighthouse on the hill
  {const hx=60,hz=-700,y0=groundY(hx,hz),L=[];for(let k=0;k<6;k++)L.push({g:new THREE.CylinderGeometry(2.1-k*.12-.12,2.1-k*.12,3,24),m:T_(hx,y0+1.5+k*3,hz),c:C(k%2?'#c62d2d':'#f3f1ea')});
   L.push({g:new THREE.CylinderGeometry(2.0,2.0,.35,24),m:T_(hx,y0+18.2,hz),c:C('#2c2f31')},{g:new THREE.CylinderGeometry(1.1,1.1,2.2,16),m:T_(hx,y0+19.5,hz),c:C('#3b5560')},{g:new THREE.ConeGeometry(1.3,1.4,16),m:T_(hx,y0+21.3,hz),c:C('#c62d2d')});
   const lh=new THREE.Mesh(merge(L),vc({roughness:.6}));lh.castShadow=true;lh.receiveShadow=true;scene.add(lh);solidCirc(hx,hz,2.2,22);
   const beam=new THREE.Mesh(new THREE.ConeGeometry(6,80,20,1,true),new THREE.MeshBasicMaterial({color:C('#fff4c8'),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
   beam.geometry.translate(0,-40,0);beam.geometry.rotateZ(PI/2);const bg=new THREE.Group();bg.position.set(hx,y0+19.5,hz);bg.add(beam);scene.add(bg);ISLC.beam=bg;ISLC.beamM=beam.material}
})();
/*@include src/forest.js*/
/*@include src/israel.js*/lanes,update,drive,park,ped:()=>{if(Math.abs(focus.z)<1000&&focus.x<300&&!(focus.z>260&&focus.x>200)&&!(window.__WILD&&__WILD.inLand(focus.x,focus.z))&&!(window.__EYC&&__EYC.inBox(focus.x,focus.z)))return false;return spawnZonePed()},zone,land:(x,z)=>{const cy=cityY(x,z);if(cy!==null)return cy>.05;const y=eastY(x,z);return y!==null&&eOut(x,z)<0},TRAM,LANES,SEG,PARKED_LINERS};
})();
window.__ISR=ISR;

// building ledges: a slim cornice band at every floor line gives the facades depth and catches light
(function(){const b=bPlain;for(const L of LEDGES){const{x,y,z,w,h,d,c}=L;const tint=c.clone().multiplyScalar(.97);for(let yy=y+F;yy<y+h-.5;yy+=F)b.box(x,yy-.07,z,w+.2,.14,d+.2,tint,true)}})();
