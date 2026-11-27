/* ---------- fighter jet (generic single-engine multirole fighter, fictional markings) ---------- */
const JB=(()=>{
  const UP=C('#7f8892'),LO=C('#aab1b8'),RAD=C('#5d646b'),DK=C('#2b2f33'),MET=C('#6d6f70'),WH=C('#e8eaea');
  const K=[[8.1,.02,2.0,2.02,2],[7.4,.2,1.86,2.12,2.1],[6.3,.42,1.66,2.3,2.3],[5.0,.55,1.52,2.42,2.6],[3.6,.64,1.36,2.44,2.8],[2.0,.78,1.26,2.4,3.0],[0,.86,1.22,2.36,3.2],[-2,.86,1.26,2.32,3.2],[-4,.76,1.36,2.26,3.0],[-5.6,.62,1.5,2.2,2.6],[-6.7,.54,1.56,2.14,2.3]];
  const M=40,Z=[];for(let z=8.1;z>-6.701;z-=.1)Z.push(z);
  const ring=z=>{const hw=lerpK(K,z,1),yb=lerpK(K,z,2),yt=lerpK(K,z,3),n=lerpK(K,z,4),cy=(yb+yt)/2,ry=(yt-yb)/2,r=[];for(let j=0;j<M;j++){const a=j/M*2*PI,c=Math.cos(a),s2=Math.sin(a);r.push(V3(hw*Math.sign(c)*Math.pow(Math.abs(c),2/n),cy+ry*Math.sign(s2)*Math.pow(Math.abs(s2),2/n),z))}return r};
  const body=new GB();const R=Z.map(ring);
  body.rings(R,p=>{if(p.z>6.6)return RAD;const cy=(lerpK(K,p.z,2)+lerpK(K,p.z,3))/2;return p.y>cy+.05?UP:LO},null,true,true);
  {const r=R[R.length-1];body.fan(r,V3(0,1.85,-6.7),DK,false)}
  // wings: cropped delta, thin symmetric section
  const AF=naca(0,0,.045,10),wing=new GB();
  const wc=x=>{const a=Math.abs(x);return 5.5-(a-.8)/4.0*4.0},wle=x=>1.5-(Math.abs(x)-.8)*.93;
  const xs=[];for(let x=-4.8;x<=4.801;x+=.4)xs.push(x);
  const Rw=xs.map(x=>{const a=Math.max(Math.abs(x),.8),c=wc(a),le=wle(a);return AF.map(([u,y])=>V3(x,1.86+y*c-Math.abs(x)*.02,le-u*c))});
  wing.rings(Rw,p=>p.y>1.86-Math.abs(p.x)*.02?UP:LO,null,true,false);for(const s of[0,xs.length-1]){const r=Rw[s];wing.fan(r,r.reduce((a,p)=>a.add(p),V3(0,0,0)).multiplyScalar(1/r.length),UP,s===0)}
  // stabilators (all-moving)
  function stab(s){const g=new GB(),xs2=[];for(let x=.7;x<=2.81;x+=.3)xs2.push(s*x);const piv=V3(0,1.86,-6.0);
    const R2=xs2.map(x=>{const a=Math.abs(x),c=2.3-(a-.7)/2.1*1.4,le=-4.6-(a-.7)*.66;return AF.map(([u,y])=>V3(x,1.86+y*c,le-u*c).sub(piv))});g.rings(R2,()=>UP,null,true,false);
    for(const k of[0,R2.length-1]){const r=R2[k];g.fan(r,r.reduce((a,p)=>a.add(p),V3(0,0,0)).multiplyScalar(1/r.length),UP,k===0)}
    const pv=new THREE.Group();pv.position.copy(piv);const m=new THREE.Mesh(g.geo(),MAT.paint);m.castShadow=true;pv.add(m);return pv}
  // fin + rudder
  const finShape=pts=>{const sh=new THREE.Shape();pts.forEach(([z,y],k)=>k?sh.lineTo(-z,y):sh.moveTo(-z,y));return sh};
  const fin=(()=>{const g=new THREE.ExtrudeGeometry(finShape([[-2.6,2.25],[-5.2,4.9],[-6.1,4.95],[-6.25,2.9],[-6.6,2.25]]),{depth:.12,bevelEnabled:true,bevelThickness:.02,bevelSize:.02,bevelSegments:2,steps:1});g.rotateY(PI/2);g.translate(-.06,0,0);
    const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const col=p.getY(i)>4.7?DK:UP;c.set([col.r,col.g,col.b],i*3)}g.setAttribute('color',new THREE.BufferAttribute(c,3));return g})();
  function rudder(){const g=new THREE.ExtrudeGeometry(finShape([[-6.25,2.95],[-6.12,4.85],[-6.75,4.8],[-6.9,3.0]]),{depth:.07,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:1,steps:1});g.rotateY(PI/2);g.translate(-.035,0,6.25);
    const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++)c.set([UP.r,UP.g,UP.b],i*3);g.setAttribute('color',new THREE.BufferAttribute(c,3));
    const pv=new THREE.Group();pv.position.set(0,0,-6.25);const m=new THREE.Mesh(g,MAT.paint);m.castShadow=true;pv.add(m);return pv}
  // details: intake, nozzle, wingtip missiles, ventral strakes, canopy frame
  const det=new GB(),dk=new GB(),mt=new GB();
  dk.add(new THREE.CylinderGeometry(.62,.55,2.2,24,1,true),MX(0,1.04,1.9,PI/2,0,0,1.1,1,.62),LO);
  dk.add(new THREE.CircleGeometry(.56,24),MX(0,1.04,3.0,0,0,0,1.08,.6,1),C('#0c0d0e'));
  mt.add(new THREE.CylinderGeometry(.56,.48,1.0,24,1,true),MX(0,1.86,-7.15,PI/2),MET);mt.add(new THREE.CircleGeometry(.47,20),MX(0,1.86,-7.62,0,PI),C('#1a1410'));
  for(let k=0;k<12;k++){const a=k/12*2*PI;mt.add(new THREE.BoxGeometry(.06,.02,.55),MX(Math.cos(a)*.5,1.86+Math.sin(a)*.5,-7.4,0,0,a),C('#55585a'))}
  for(const s of[1,-1]){det.add(new THREE.CylinderGeometry(.065,.065,2.9,10),MX(s*4.86,1.8,-2.6,PI/2),WH);det.add(new THREE.ConeGeometry(.065,.35,10),MX(s*4.86,1.8,-.98,PI/2),C('#8a9095'));
    for(const r of[0,PI/2])det.add(new THREE.BoxGeometry(.32,.01,.3),MX(s*4.86,1.8,-3.9,0,0,r),C('#c9cdd0'));
    det.add(new THREE.BoxGeometry(.04,.3,1.4),MX(s*.55,1.1,-5.0,0,0,s*.4),LO)}
  dk.add(new THREE.BoxGeometry(.04,.04,.9),MX(0,2.02,8.4,0,0,0),C('#aaa'));
  // canopy (separate, glass) and seat/pilot visible through it
  const can=new THREE.SphereGeometry(1,28,14,0,2*PI,0,PI/2);can.scale(.46,.5,1.9);can.translate(0,2.36,4.25);
  const cab=new GB();cab.add(new THREE.BoxGeometry(.5,.7,.5),MX(0,2.05,3.6,-.25),C('#2a2c2e'));cab.add(new THREE.BoxGeometry(.7,.3,.4),MX(0,2.25,5.0,.3),C('#1c1d1e'));
  // landing gear (retractable)
  const gear=new GB();const T=C('#1b1c1d'),G2=C('#c8ccd0');
  gear.add(new THREE.CylinderGeometry(.06,.06,1.25,10),along(V3(0,1.5,5.0),V3(0,.32,5.05)),G2);gear.add(new THREE.CylinderGeometry(.3,.3,.18,20),MX(0,.3,5.05,0,0,PI/2),T);
  for(const s of[1,-1]){gear.add(new THREE.CylinderGeometry(.08,.08,1.2,10),along(V3(s*.8,1.35,-.75),V3(s*1.25,.38,-.8)),G2);gear.add(new THREE.CylinderGeometry(.38,.38,.24,22),MX(s*1.25,.38,-.8,0,0,PI/2),T);gear.add(new THREE.CylinderGeometry(.16,.16,.26,14),MX(s*1.25,.38,-.8,0,0,PI/2),G2)}
  const numT=textTex('042',256,128,'bold 96px Arial','#2b2f33');
  return{body:body.geo(),wing:wing.geo(),fin,det:det.geo(),dk:dk.geo(),mt:mt.geo(),can,cab:cab.geo(),gear:gear.geo(),stab,rudder,numT};
})();
const flameMat=new THREE.MeshBasicMaterial({color:C('#ff9a3c'),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
const flameMat2=new THREE.MeshBasicMaterial({color:C('#6fb6ff'),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
function makeJet(){const B=JB,G=new THREE.Group(),mk=(g,m,sh)=>{const o=new THREE.Mesh(g,m);o.castShadow=sh!==false;o.receiveShadow=true;G.add(o);return o};
  mk(B.body,MAT.paint);mk(B.wing,MAT.paint);mk(B.fin,MAT.paint);mk(B.det,MAT.paint);mk(B.dk,MAT.dark);mk(B.mt,MAT.metal);mk(B.cab,MAT.cab,false);
  const can=new THREE.Mesh(B.can,new THREE.MeshPhysicalMaterial({color:C('#c9a55a'),roughness:.02,metalness:.3,transparent:true,opacity:.45,depthWrite:false,envMapIntensity:2.5,clearcoat:1}));G.add(can);
  const gear=mk(B.gear,MAT.tire);gear.material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6,metalness:.3});
  const sL=B.stab(1),sR=B.stab(-1),rud=B.rudder();G.add(sL,sR,rud);
  for(const s of[1,-1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(.9,.45),new THREE.MeshStandardMaterial({map:B.numT,transparent:true,depthWrite:false,roughness:.5,polygonOffset:true,polygonOffsetFactor:-2}));m.position.set(s*.08,3.6,-5.0);m.rotation.y=s*PI/2;G.add(m)}
  const fl=new THREE.Mesh(new THREE.ConeGeometry(.46,4.2,20,1,true),flameMat.clone());fl.rotation.x=-PI/2;fl.position.set(0,1.86,-9.6);G.add(fl);
  const fl2=new THREE.Mesh(new THREE.ConeGeometry(.36,2.2,16,1,true),flameMat2.clone());fl2.rotation.x=-PI/2;fl2.position.set(0,1.86,-8.6);G.add(fl2);
  const L=(c,x,y,z,s)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(s||.05,8,6),lampMat(c));m.position.set(x,y,z);G.add(m);return m};
  const navL=L('#ff2a1a',4.75,1.86,-1.4),navR=L('#22ff5a',-4.75,1.86,-1.4),navT=L('#ffffff',0,4.95,-6.0),beacon=L('#ff1a10',0,2.45,-1.5),strL=L('#ffffff',4.9,1.86,-2),strR=L('#ffffff',-4.9,1.86,-2),land=L('#fff6dc',0,.9,5.1,.06);
  const pil=new THREE.Group();{const sk=new THREE.MeshStandardMaterial({color:C('#6b6e4a'),roughness:.7}),hm=new THREE.MeshStandardMaterial({color:C('#dfe2e4'),roughness:.35});
    const t=new THREE.Mesh(new THREE.BoxGeometry(.42,.5,.3),sk);t.position.set(0,2.35,3.75);const hd=new THREE.Mesh(new THREE.SphereGeometry(.15,14,10),hm);hd.position.set(0,2.78,3.85);pil.add(t,hd)}pil.visible=false;G.add(pil);
  scene.add(G);
  const S={flapL:new THREE.Group(),flapR:new THREE.Group(),ailL:new THREE.Group(),ailR:new THREE.Group()};
  return{G,S,elev:sL,elev2:sR,rud,gear,fl,fl2,pr:new THREE.Group(),pm:new THREE.Group(),disc:{material:{opacity:0}},lights:{navL,navR,navT,beacon,strL,strR,land},pil,jet:true};
}
