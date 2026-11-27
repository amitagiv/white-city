/* ---------- narrow-body airliner (twin underwing turbofans, low swept wing with winglets, conventional tail; fictional Israeli airlines) ---------- */
const LLIV=[{a:'#16306b',b:'#3d8fd6',bel:'#d9dde2',en:'KANAF',he:'כנף',reg:'4X-KAA'},{a:'#0d6c74',b:'#e3a33a',bel:'#e4e6e8',en:'YAM AIR',he:'ים',reg:'4X-YMB'},{a:'#1c1d20',b:'#d8262f',bel:'#d4d6d8',en:'SABRA',he:'צבר',reg:'4X-SBC'}];
const LBS=[];const getLB=i=>LBS[i]||(LBS[i]=buildLiner(LLIV[i]));
const lskin=skinMat({r:.1,cc:1,ccr:.02,e:.95,sp:[1.55,.95,1.7],tint:.006,gr:0,sw:.007,bp:.003});
function buildLiner(LV){
  const WH=C('#f5f5f2'),A=C(LV.a),B2=C(LV.b),BEL=C(LV.bel),GL=C('#0d1216'),DK=C('#26292c'),MET=C('#a4a7aa');
  // z, half-width, y bottom, y top, superellipse n  (nose at +z)
  const K=[[19.6,.06,2.55,2.95,2],[19.25,.62,1.98,3.78,2],[18.5,1.1,1.66,4.45,2],[17.3,1.52,1.47,4.95,2],[15.6,1.82,1.41,5.17,2],[13.6,1.9,1.4,5.22,2],
    [-9,1.9,1.4,5.22,2],[-11.8,1.83,1.72,5.2,2],[-14.6,1.55,2.5,5.12,2],[-17.2,1.05,3.45,5.02,2],[-19.5,.32,4.42,4.92,2]];
  const M=64,Z=[];for(let z=19.6;z>-19.501;z-=.15)Z.push(z);
  const ring=z=>{const hw=lerpK(K,z,1),yb=lerpK(K,z,2),yt=lerpK(K,z,3),n=lerpK(K,z,4),cy=(yb+yt)/2,ry=(yt-yb)/2,r=[];for(let j=0;j<M;j++){const a=j/M*2*PI,c=Math.cos(a),s=Math.sin(a);r.push(V3(hw*Math.sign(c)*Math.pow(Math.abs(c),2/n),cy+ry*Math.sign(s)*Math.pow(Math.abs(s),2/n),z))}return r};
  // windscreen band on the nose
  const ws=p=>{if(p.z>16.35&&p.z<18.15){const t=(p.z-16.35)/1.8,yl=4.32+t*-.05,yh=4.86-t*.42;if(p.y>yl&&p.y<yh&&Math.abs(p.x)>.05&&Math.abs(p.x)<1.55)return true}return false};
  // livery: white top, cheatline in the brand colour under the windows sweeping up at the tail, grey belly
  const cheat=z=>3.22+Math.max(0,-z-8)*.13;
  const fcol=p=>{if(ws(p))return GL;const d=p.y-cheat(p.z);if(p.y<2.25&&p.z<15.8&&p.z>-15)return BEL;if(d<0&&d>-.32&&p.z<17.4)return A;if(d<-.32&&d>-.42&&p.z<16.8)return B2;if(p.z<-15.4&&p.y>4.35)return A;return WH};
  const body=new GB();const R=Z.map(ring);body.rings(R,fcol,null,true,true);
  {const rl=R[R.length-1];body.fan(rl,V3(0,4.67,-19.55),A,false);const r0=R[0];body.fan(r0,V3(0,2.75,19.66),WH,true)}
  // wing: 25deg sweep, 6deg dihedral, thick supercritical-ish section, winglets
  const AF=naca(.022,.4,.13,12),wing=new GB(),wr=1.9,wt=17.9;
  const wch=a=>6.8-(a-wr)/(wt-wr)*5.35,wle=a=>3.2-(a-wr)*.466,wy=a=>1.95+(a-wr)*.105;
  const xs=[];for(let x=-wt;x<=wt+.001;x+=.5)xs.push(+x.toFixed(3));
  const Rw=xs.map(x=>{const a=Math.max(Math.abs(x),wr),c=wch(a),le=wle(a),tw=-(a-wr)/(wt-wr)*.05;return AF.map(([u,y])=>V3(x,wy(a)+y*c+(u-.25)*c*Math.sin(tw),le-u*c))});
  wing.rings(Rw,p=>Math.abs(p.x)>wt-.5?A:WH,null,true,false);
  for(const s of[0,xs.length-1]){const r=Rw[s];wing.fan(r,r.reduce((a,p)=>a.add(p),V3(0,0,0)).multiplyScalar(1/r.length),A,s===0)}
  const finShape=pts=>{const sh=new THREE.Shape();pts.forEach(([z,y],k)=>k?sh.lineTo(-z,y):sh.moveTo(-z,y));return sh};
  const colG=(g,fn)=>{const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const u=fn(V3(p.getX(i),p.getY(i),p.getZ(i)));c.set([u.r,u.g,u.b],i*3)}g.setAttribute('color',new THREE.BufferAttribute(c,3));return g};
  const det=new GB(),dk=new GB(),mt=new GB(),win=new GB(),cab=new GB();
  for(const s of[1,-1]){
    // blended winglet
    const tz=wle(wt),ty=wy(wt);const g=new THREE.ExtrudeGeometry(finShape([[0,0],[-.9,2.3],[-1.45,2.35],[-1.35,0]]),{depth:.09,bevelEnabled:true,bevelThickness:.015,bevelSize:.015,bevelSegments:1,steps:1});
    g.rotateY(PI/2);g.translate(-.045,0,0);g.rotateZ(-s*.12);g.translate(s*(wt+.02),ty-.02,tz);colG(g,p=>p.y>ty+.9?A:WH);det.add(g,null,WH);
    // flap-track fairings
    for(const fx of[4.2,7.6,10.8,13.6])det.add(new THREE.SphereGeometry(1,10,6),MX(s*fx,wy(fx)-.16,wle(fx)-wch(fx)*.86,0,0,0,.13,.15,1.0),WH);
    // engine: lathe nacelle, pylon, fan face, spinner, exhaust
    const ex=s*5.25,ey=1.2,ez=wle(5.25)+2.55;
    const np=[[.68,0],[.8,.06],[.86,.32],[.88,1.2],[.84,2.3],[.7,3.2],[.5,3.75]].map(([r,y])=>new THREE.Vector2(r,y));
    const n=new THREE.LatheGeometry(np,40);n.rotateX(-PI/2);n.translate(ex,ey,ez);colG(n,()=>A);det.add(n,null,A);
    const lip=new THREE.TorusGeometry(.71,.075,10,40);lip.translate(ex,ey,ez);mt.add(lip,null,C('#d0d3d6'));
    dk.add(new THREE.CircleGeometry(.7,36),MX(ex,ey,ez-.22,0,0,0),C('#15171a'));
    for(let k=0;k<22;k++){const a=k/22*2*PI;dk.add(new THREE.BoxGeometry(.5,.014,.08),MX(ex+Math.cos(a)*.38,ey+Math.sin(a)*.38,ez-.24,0,.4,a),C('#5c5f62'))}
    dk.add(new THREE.ConeGeometry(.2,.48,20),MX(ex,ey,ez-.08,PI/2),C('#3a3c3e'));
    mt.add(new THREE.CylinderGeometry(.46,.38,.6,28,1,true),MX(ex,ey,ez-3.95,PI/2),MET);mt.add(new THREE.ConeGeometry(.3,.9,20),MX(ex,ey,ez-4.3,-PI/2),C('#4a4744'));
    det.add(new THREE.BoxGeometry(.28,.75,3.4),MX(ex,ey+.95,ez-2.0,0,0,0),WH);
    // passenger windows
    for(let k=0;k<30;k++){const z=13.6-k*.86;if(Math.abs(z-1.3)<.5)continue;const y=3.95,hw=lerpK(K,z,1)+.004;win.add(new THREE.CircleGeometry(.13,16),MX(s*hw,y,z,0,s*PI/2,0,1,1.35,1),GL)}
    // door outlines (front, over-wing exits, rear)
    for(const[zc,w,h]of[[15.3,.85,1.85],[-14.4,.85,1.85],[1.6,.52,.95],[.7,.52,.95]]){const x=s*(lerpK(K,zc,1)+.004),y0=zc>0&&zc<2?3.45:2.95;
      for(const[dy,dz,lw,lh]of[[0,-w/2,.014,h],[0,w/2,.014,h],[-h/2,0,w,.014],[h/2,0,w,.014]])dk.add(new THREE.BoxGeometry(.012,lh,lw),MX(x,y0+h/2+dy,zc+dz),C('#8d9195'))}
  }
  // belly fairing (wing-body), keel
  det.add(new THREE.SphereGeometry(1,24,12),MX(0,1.55,-.4,0,0,0,1.9,.55,6.2),BEL);
  // vertical fin with the brand colour, horizontal stabiliser (elevators), rudder
  const fin=colG((()=>{const g=new THREE.ExtrudeGeometry(finShape([[-12.9,5.0],[-17.5,12.2],[-19.25,12.3],[-18.9,6.0],[-19.4,4.9]]),{depth:.3,bevelEnabled:true,bevelThickness:.05,bevelSize:.04,bevelSegments:2,steps:1});g.rotateY(PI/2);g.translate(-.15,0,0);return g})(),p=>A);
  const AT=naca(0,0,.1,10);
  function stabT(s){const g=new GB(),xs2=[];for(let x=.3;x<=7.01;x+=.45)xs2.push(s*x);const piv=V3(0,4.95,-17.6);
    const R2=xs2.map(x=>{const a=Math.abs(x),c=3.6-a*.36,le=-15.3-a*.62;return AT.map(([u,y])=>V3(x,4.75+y*c+a*.08,le-u*c).sub(piv))});g.rings(R2,()=>WH,null,true,false);
    for(const k of[0,R2.length-1]){const r=R2[k];g.fan(r,r.reduce((a,p)=>a.add(p),V3(0,0,0)).multiplyScalar(1/r.length),WH,k===0)}
    const pv=new THREE.Group();pv.position.copy(piv);const m=new THREE.Mesh(g.geo(),lskin);m.castShadow=true;pv.add(m);return pv}
  function rudder(){const g=colG((()=>{const gg=new THREE.ExtrudeGeometry(finShape([[-18.9,6.0],[-19.25,12.25],[-19.9,12.2],[-19.95,6.1]]),{depth:.2,bevelEnabled:true,bevelThickness:.02,bevelSize:.02,bevelSegments:1,steps:1});gg.rotateY(PI/2);gg.translate(-.1,0,18.9);return gg})(),()=>A);
    const pv=new THREE.Group();pv.position.set(0,0,-18.9);const m=new THREE.Mesh(g,lskin);m.castShadow=true;pv.add(m);return pv}
  // antennas, APU exhaust, pitot
  dk.add(new THREE.BoxGeometry(.05,.32,.4),MX(0,5.35,6,-.4),C('#2a2c2e'));dk.add(new THREE.BoxGeometry(.05,.25,.35),MX(0,1.32,-6,.4),C('#2a2c2e'));
  mt.add(new THREE.CylinderGeometry(.16,.16,.25,14),MX(0,4.67,-19.6,PI/2),C('#3c3a38'));
  for(const s of[1,-1])mt.add(new THREE.CylinderGeometry(.015,.015,.3,6),MX(s*1.0,3.6,17.6,PI/2),C('#bbb'));
  // cockpit interior
  cab.add(new THREE.BoxGeometry(2.0,.4,.6),MX(0,4.05,17.25,.35),C('#1d1f21'));for(const s of[1,-1]){cab.add(new THREE.BoxGeometry(.55,.16,.6),MX(s*.5,3.4,16.4),C('#3b3e42'));cab.add(new THREE.BoxGeometry(.55,.85,.14),MX(s*.5,3.85,16.05,-.15),C('#3b3e42'))}
  // landing gear: twin-wheel nose leg, two twin-wheel mains
  const gear=new GB(),T=C('#1b1c1d'),G2=C('#c8ccd0');
  gear.add(new THREE.CylinderGeometry(.1,.1,1.25,10),along(V3(0,1.6,15.2),V3(0,.45,15.25)),G2);for(const s of[1,-1]){gear.add(new THREE.CylinderGeometry(.42,.42,.24,22),MX(s*.2,.42,15.25,0,0,PI/2),T);gear.add(new THREE.CylinderGeometry(.2,.2,.26,14),MX(s*.2,.42,15.25,0,0,PI/2),G2)}
  for(const s of[1,-1]){gear.add(new THREE.CylinderGeometry(.16,.16,1.6,12),along(V3(s*2.75,2.05,.1),V3(s*2.85,.56,0)),G2);gear.add(new THREE.CylinderGeometry(.06,.06,1.6,8),along(V3(s*2.1,1.9,.2),V3(s*2.8,1.0,0)),G2);
    for(const w of[-.3,.3]){gear.add(new THREE.CylinderGeometry(.56,.56,.32,24),MX(s*2.85+w,.56,0,0,0,PI/2),T);gear.add(new THREE.CylinderGeometry(.26,.26,.34,16),MX(s*2.85+w,.56,0,0,0,PI/2),G2)}}
  const font='bold 120px Arial, sans-serif';
  const enT=textTex(LV.en,1024,160,font,LV.a),heT=textTex(LV.he,512,160,'bold 130px Arial, sans-serif',LV.a),regT=textTex(LV.reg,512,96,'bold 70px Arial, sans-serif','#2a2c2f');
  // tail logo: a stylised wing in the accent colour
  const logoT=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle=LV.b;for(let k=0;k<3;k++){g.beginPath();g.moveTo(40,170-k*34);g.quadraticCurveTo(130,120-k*40,226,60-k*16);g.lineTo(226,80-k*16);g.quadraticCurveTo(140,148-k*40,52,196-k*34);g.closePath();g.fill()}
    const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t})();
  return{body:body.geo(),wing:wing.geo(),fin,det:det.geo(),dk:dk.geo(),mt:mt.geo(),win:win.geo(),cab:cab.geo(),gear:gear.geo(),stabT,rudder,enT,heT,regT,logoT};
}
function makeLiner(li){const B=getLB(li|0),G=new THREE.Group(),mk=(g,m,sh)=>{const o=new THREE.Mesh(g,m);o.castShadow=sh!==false;o.receiveShadow=true;G.add(o);return o};
  mk(B.body,lskin);mk(B.wing,lskin);mk(B.fin,lskin);mk(B.det,lskin);mk(B.dk,MAT.dark);mk(B.mt,MAT.metal);mk(B.win,MAT.winDk,false);mk(B.cab,MAT.cab,false);
  const gear=mk(B.gear,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.55,metalness:.35}));
  const sL=B.stabT(1),sR=B.stabT(-1),rud=B.rudder();G.add(sL,sR,rud);
  const decal=(t,w,h,x,y,z,ry)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,roughness:.25,polygonOffset:true,polygonOffsetFactor:-2}));m.position.set(x,y,z);m.rotation.y=ry;G.add(m);return m};
  for(const s of[1,-1]){const hw=1.9+.035;decal(B.enT,7.2,1.12,s*hw,4.62,6.2,s*PI/2);decal(B.heT,2.4,.75,s*hw,4.62,-3.2+s*0,s*PI/2);decal(B.regT,2.2,.42,s*.52,4.3,-16.2+0,s*PI/2);
    decal(B.logoT,5.2,5.2,s*.2,8.9,-16.9,s*PI/2)}
  const dummy=()=>new THREE.Mesh(new THREE.BufferGeometry(),flameMat.clone());
  const L=(c,x,y,z,s)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(s||.08,8,6),lampMat(c));m.position.set(x,y,z);G.add(m);return m};
  const navL=L('#ff2a1a',17.95,3.55,-4.3),navR=L('#22ff5a',-17.95,3.55,-4.3),navT=L('#ffffff',0,4.7,-19.7),beacon=L('#ff1a10',0,5.27,2),strL=L('#ffffff',18.0,3.55,-4.5),strR=L('#ffffff',-18.0,3.55,-4.5),land=L('#fff6dc',0,1.2,15.4,.1);
  const pil=new THREE.Group();{const sk=new THREE.MeshStandardMaterial({color:C('#c58f6a'),roughness:.7}),sh=new THREE.MeshStandardMaterial({color:C('#1f2a44'),roughness:.8});
    for(const s of[1,-1]){const t=new THREE.Mesh(new THREE.BoxGeometry(.45,.55,.3),sh);t.position.set(s*.5,3.78,16.4);const hd=new THREE.Mesh(new THREE.SphereGeometry(.12,14,10),sk);hd.position.set(s*.5,4.2,16.45);pil.add(t,hd)}}pil.visible=false;G.add(pil);
  scene.add(G);
  const S={flapL:new THREE.Group(),flapR:new THREE.Group(),ailL:new THREE.Group(),ailR:new THREE.Group()};
  return{G,S,elev:sL,elev2:sR,rud,gear,fl:dummy(),fl2:dummy(),noAB:true,pr:new THREE.Group(),pm:new THREE.Group(),disc:{material:{opacity:0}},lights:{navL,navR,navT,beacon,strL,strR,land},pil,jet:true};
}
window.makeLinerStatic=(li,x,z,h)=>{const m=makeLiner(li);m.G.position.set(x,groundY(x,z),z);m.G.rotation.y=h;m.gear.visible=true;for(const k in m.lights)m.lights[k].visible=k==='navL'||k==='navR'||k==='navT';return m};
