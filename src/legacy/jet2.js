function buildJet(LV){
  // single-engine lightweight multirole fighter (blended wing-body, chin intake, bubble canopy) — fictional markings
  const UP0=C(LV.up),LO=C(LV.lo),RAD=C(LV.rad||'#6b7178'),DK=C(LV.tip||'#2b2f33'),MET=C('#6d6f70'),WH=C('#e8eaea'),BLK=C('#121314');
  const C2=LV.c2?C(LV.c2):UP0,C3=LV.c3?C(LV.c3):UP0;
  const UPf=p=>{if(!LV.camo)return UP0;const n=LV.camo===1?Math.sin(p.x*.75+Math.sin(p.z*.55)*1.6)*Math.cos(p.z*.42+Math.sin(p.x*.9+p.y)*1.2):Math.sin((p.x*.8+p.z*.5)*1.3+Math.floor(p.z*.35)*2.1);return n>.32?C2:n<-.38?C3:UP0};
  const CY=1.95;
  // fuselage: [z, half-width, bottom, top, superellipse exponent]
  const K=[[7.75,.02,1.93,1.97,2],[7.35,.15,1.81,2.09,2],[6.7,.31,1.68,2.22,2],[5.9,.45,1.58,2.34,2.1],[5.0,.54,1.51,2.45,2.2],[4.0,.61,1.47,2.54,2.4],[3.0,.67,1.45,2.59,2.6],[1.5,.73,1.44,2.61,2.8],[0,.79,1.44,2.6,3],[-2,.81,1.46,2.55,3],[-4,.77,1.5,2.47,2.8],[-5.5,.66,1.57,2.37,2.4],[-6.6,.58,1.64,2.3,2.1],[-7.12,.56,1.67,2.27,2]];
  const sup=(hw,yb,yt,n,z,M,colFn)=>{const cy=(yb+yt)/2,ry=(yt-yb)/2,r=[];for(let j=0;j<M;j++){const a=j/M*2*PI,c=Math.cos(a),s2=Math.sin(a);r.push(V3(hw*Math.sign(c)*Math.pow(Math.abs(c),2/n),cy+ry*Math.sign(s2)*Math.pow(Math.abs(s2),2/n),z))}return r};
  const M=48,Z=[];for(let z=7.75;z>-7.121;z-=.08)Z.push(z);
  const body=new GB(),R=Z.map(z=>sup(lerpK(K,z,1),lerpK(K,z,2),lerpK(K,z,3),lerpK(K,z,4),z,M));
  body.rings(R,p=>{if(p.z>6.35)return RAD;const cy=(lerpK(K,p.z,2)+lerpK(K,p.z,3))/2;return p.y>cy-.02?UPf(p):LO},null,true,true);
  {const r=R[R.length-1];body.fan(r,V3(0,1.97,-7.12),DK,false)}
  // dorsal spine behind the canopy
  {const Zs=[];for(let z=3.0;z>-5.21;z-=.1)Zs.push(z);const Rs=Zs.map(z=>{const t=(3.0-z)/8.2,yt=2.83-t*t*.38-t*.0,hw=.36-t*.08;return sup(hw,2.2,yt,2.3,z,28)});body.rings(Rs,p=>UPf(p),null,true,true);
   body.fan(Rs[0],V3(0,2.55,3.04),UPf(V3(0,2.6,3)),true);body.fan(Rs[Rs.length-1],V3(0,2.32,-5.25),UPf(V3(0,2.4,-5.2)),false)}
  // chin intake: duct under the fuselage, open mouth
  const dk=new GB(),det=new GB(),mt=new GB();
  {const Zi=[];for(let z=2.78;z>-1.21;z-=.1)Zi.push(z);const Ri=Zi.map(z=>{const t=(2.78-z)/4,hw=.53+t*.12,yb=.9+t*t*.4,yt=1.62;return sup(hw,yb,yt,2.7,z,32)});
   body.rings(Ri,p=>p.y>1.4?UPf(p):LO,null,true,true);
   const r0=Ri[0];const lip=r0.map(p=>V3(p.x*.86,1.26+(p.y-1.26)*.82,2.7));body.rings([r0,lip],()=>C('#8d939a'),null,true,true);
   dk.fan(lip.map(p=>V3(p.x,p.y,2.45)),V3(0,1.26,2.45),C('#0a0b0c'),true);body.rings([lip,lip.map(p=>V3(p.x,p.y,2.45))],()=>C('#2a2d30'),null,true,true)}
  // wing: 40 deg leading edge, leading-edge root extension blending into the fuselage, thin 4% section
  const AF=naca(0,0,.042,12),wing=new GB();
  const wle=x=>{const a=Math.abs(x);return .62-(a-1.0)*.839+3.5*Math.pow(Math.max(0,(1.78-a)/1.03),1.7)},wte=x=>-4.35+(Math.abs(x)-.75)*.18;
  const xs=[];for(let x=-4.62;x<=4.6201;x+=.21)xs.push(+x.toFixed(3));const xs2=xs.filter(x=>Math.abs(x)>=.74);
  const Rw=xs2.map(x=>{const le=wle(x),te=wte(x),c=le-te;return AF.map(([u,y])=>V3(x,CY+y*Math.min(c,3.2),le-u*c))});
  // split into two halves so the root sits inside the fuselage
  const L=Rw.filter((r,i)=>xs2[i]>0),Rr=Rw.filter((r,i)=>xs2[i]<0);
  wing.rings(Rr,p=>p.y>=CY?UPf(p):LO,null,true,false);wing.rings(L,p=>p.y>=CY?UPf(p):LO,null,true,false);
  for(const r of[Rr[0],L[L.length-1]]){const c=r.reduce((a,p)=>a.add(p),V3(0,0,0)).multiplyScalar(1/r.length);wing.fan(r,c,UPf(c),r===Rr[0])}
  // all-moving stabilators with anhedral
  const AS=naca(0,0,.05,10);
  function stab(s){const g=new GB(),piv=V3(s*.95,CY-.02,-6.05),xs3=[];for(let x=.62;x<=3.01;x+=.24)xs3.push(s*x);
    const R2=xs3.map(x=>{const a=Math.abs(x),le=-4.95-(a-.62)*.84,c=2.55-(a-.62)*.66,y0=CY-.02-(a-.62)*.176;return AS.map(([u,y])=>V3(x,y0+y*c,le-u*c).sub(piv))});
    g.rings(R2,p=>UPf(p.clone().add(piv)),null,true,s<0);for(const k of[0,R2.length-1]){const r=R2[k];g.fan(r,r.reduce((a,p)=>a.add(p),V3(0,0,0)).multiplyScalar(1/r.length),UPf(piv),(k===0)!==(s<0))}
    const pv=new THREE.Group();pv.position.copy(piv);const m=new THREE.Mesh(g.geo(),MAT.jskin);m.castShadow=true;m.receiveShadow=true;pv.add(m);return pv}
  // fin (with dorsal fillet) and rudder
  const finShape=pts=>{const sh=new THREE.Shape();pts.forEach(([z,y],k)=>k?sh.lineTo(-z,y):sh.moveTo(-z,y));return sh};
  const fin=(()=>{const g=new THREE.ExtrudeGeometry(finShape([[-2.7,2.42],[-4.1,2.62],[-5.95,5.02],[-6.95,5.05],[-6.55,4.72],[-6.55,2.75],[-7.15,2.4]]),{depth:.13,bevelEnabled:true,bevelThickness:.03,bevelSize:.025,bevelSegments:2,steps:1,curveSegments:4});g.rotateY(PI/2);g.translate(-.065,0,0);
    const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const y=p.getY(i),col=y>4.78?DK:(LV.band&&y>4.25&&y<4.55)?C(LV.band):UPf(V3(p.getX(i),y,p.getZ(i)));c.set([col.r,col.g,col.b],i*3)}g.setAttribute('color',new THREE.BufferAttribute(c,3));return g})();
  function rudder(){const g=new THREE.ExtrudeGeometry(finShape([[-6.55,2.78],[-6.55,4.7],[-7.02,4.7],[-7.18,2.8]]),{depth:.08,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:1,steps:1});g.rotateY(PI/2);g.translate(-.04,0,6.55);
    const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const u=UPf(V3(p.getX(i),p.getY(i),p.getZ(i)-6.55));c.set([u.r,u.g,u.b],i*3)}g.setAttribute('color',new THREE.BufferAttribute(c,3));
    const pv=new THREE.Group();pv.position.set(0,0,-6.55);const m=new THREE.Mesh(g,MAT.jskin);m.castShadow=true;pv.add(m);return pv}
  // ventral fins
  for(const s of[1,-1]){const g=new THREE.ExtrudeGeometry(finShape([[-4.5,0],[-5.85,0],[-5.85,-.42],[-5.25,-.42]]),{depth:.05,bevelEnabled:false});g.rotateY(PI/2);g.rotateZ(s*.55);g.translate(s*.42,1.52,0);det.add(g,null,LO)}
  // engine nozzle: convergent-divergent petals
  {const pr=[[.57,0],[.56,.25],[.53,.5],[.5,.7],[.48,.86]].map(([r,y])=>new THREE.Vector2(r,y));const n=new THREE.LatheGeometry(pr,32);n.rotateX(-PI/2);n.translate(0,1.97,-7.1);mt.add(n,null,C('#5b5754'));
   for(let k=0;k<16;k++){const a=k/16*2*PI;mt.add(new THREE.BoxGeometry(.2,.018,.62),MX(Math.cos(a)*.505,1.97+Math.sin(a)*.505,-7.6,0,0,a+PI/2),C(k%2?'#6c6862':'#4e4b48'))}
   dk.add(new THREE.CircleGeometry(.47,28),MX(0,1.97,-7.35,0,PI),C('#151210'));mt.add(new THREE.TorusGeometry(.3,.03,6,24),MX(0,1.97,-7.33,0,PI),C('#3a3633'));mt.add(new THREE.ConeGeometry(.16,.3,16),MX(0,1.97,-7.25,-PI/2),C('#2b2724'))}
  // wingtip launch rails + short-range missiles; underwing pylons with fuel tanks
  for(const s of[1,-1]){const x=s*4.72;det.add(new THREE.BoxGeometry(.09,.12,2.3),MX(x,CY,-2.9),UPf(V3(x,CY,-2.9)));
    det.add(new THREE.CylinderGeometry(.064,.064,2.75,12),MX(x,CY-.11,-2.6,PI/2),C('#d7d9d6'));det.add(new THREE.ConeGeometry(.064,.32,12),MX(x,CY-.11,-1.07,PI/2),C('#8d9093'));
    for(const r of[0,PI/2]){det.add(new THREE.BoxGeometry(.36,.01,.28),MX(x,CY-.11,-3.8,0,0,r),C('#c9cdd0'));det.add(new THREE.BoxGeometry(.24,.01,.16),MX(x,CY-.11,-1.55,0,0,r),C('#c9cdd0'))}
    det.add(new THREE.CylinderGeometry(.02,.02,.4,6),MX(x,CY-.11,-1.0,PI/2),C('#ccc'));
    const tx=s*2.35;det.add(new THREE.BoxGeometry(.08,.34,1.5),MX(tx,CY-.22,-2.25),UPf(V3(tx,1.8,-2)));
    const tank=new THREE.LatheGeometry([[.001,0],[.14,.25],[.26,.7],[.3,1.2],[.3,2.9],[.26,3.5],[.15,4.0],[.001,4.25]].map(([r,y])=>new THREE.Vector2(r,y)),20);tank.rotateX(PI/2);tank.translate(tx,1.38,-.2);det.add(tank,null,LO);
    for(const r of[-PI/2,0])det.add(new THREE.BoxGeometry(.012,.32,.4),MX(tx,1.38,-4.15,0,0,r),LO);
    det.add(new THREE.BoxGeometry(.05,.35,1.1),MX(s*.95,1.6,-6.0,0,0,s*-.2),LO)}
  // pitot boom, antennas, gun port, refuelling door, air data probes
  mt.add(new THREE.CylinderGeometry(.018,.03,.75,8),MX(0,1.95,8.08,PI/2),C('#bfc3c6'));
  for(const[z,y,r]of[[1.0,2.83,0],[-2.6,2.66,0]])dk.add(new THREE.BoxGeometry(.025,.22,.32),MX(0,y+.1,z,-.4),C('#2c2f33'));
  dk.add(new THREE.BoxGeometry(.025,.2,.28),MX(0,1.35,4.6,.4+PI),C('#2c2f33'));
  dk.add(new THREE.BoxGeometry(.12,.06,.42),MX(-.78,2.1,2.4,0,-.15,0),C('#1b1c1d'));
  for(const s of[1,-1])mt.add(new THREE.CylinderGeometry(.012,.012,.2,6),MX(s*.4,2.0,6.9,PI/2,s*.4,0),C('#bbb'));
  // canopy: one-piece bubble, gold-tinted, with a rear frame
  const can=new THREE.SphereGeometry(1,32,16,0,2*PI,0,PI/2);can.scale(.43,.53,1.6);can.translate(0,2.46,4.35);
  {const ring=[];for(let k=0;k<=16;k++){const a=k/16*PI;ring.push(V3(Math.cos(a)*.45,2.46+Math.sin(a)*.55,2.95))}for(let k=0;k<16;k++)dk.add(new THREE.BoxGeometry(.05,1,.07),along(ring[k],ring[k+1]),C("#2a2c2e"))}
  const cab=new GB();cab.add(new THREE.BoxGeometry(.5,.75,.55),MX(0,2.3,3.55,-.5),C('#2a2c2e'));cab.add(new THREE.BoxGeometry(.78,.32,.42),MX(0,2.45,5.1,.3),C('#1c1d1e'));cab.add(new THREE.BoxGeometry(.32,.18,.04),MX(0,2.72,5.3,-.5),C('#3a5a40'));
  // landing gear (retractable), with doors
  const gear=new GB(),T=C('#1b1c1d'),G2=C('#c8ccd0');
  gear.add(new THREE.CylinderGeometry(.055,.055,.75,10),along(V3(0,.95,2.25),V3(0,.28,2.32)),G2);gear.add(new THREE.CylinderGeometry(.28,.28,.17,20),MX(0,.28,2.35,0,0,PI/2),T);gear.add(new THREE.CylinderGeometry(.12,.12,.19,12),MX(0,.28,2.35,0,0,PI/2),G2);
  gear.add(new THREE.BoxGeometry(.03,.5,.9),MX(.3,.95,1.9),LO);gear.add(new THREE.BoxGeometry(.03,.5,.9),MX(-.3,.95,1.9),LO);
  for(const s of[1,-1]){gear.add(new THREE.CylinderGeometry(.075,.075,1.2,10),along(V3(s*.62,1.45,-1.05),V3(s*1.2,.38,-1.2)),G2);gear.add(new THREE.CylinderGeometry(.04,.04,1.1,8),along(V3(s*.75,1.45,-.6),V3(s*1.15,.5,-1.15)),G2);
    gear.add(new THREE.CylinderGeometry(.38,.38,.23,22),MX(s*1.22,.38,-1.2,0,0,PI/2),T);gear.add(new THREE.CylinderGeometry(.17,.17,.25,14),MX(s*1.22,.38,-1.2,0,0,PI/2),G2);
    gear.add(new THREE.BoxGeometry(.03,.75,1.1),MX(s*.78,1.15,-1.1,0,0,s*.25),LO)}
  const numT=textTex(LV.num,256,128,'bold 96px Arial',LV.numC||'#2b2f33');
  return{body:body.geo(),wing:wing.geo(),fin,det:det.geo(),dk:dk.geo(),mt:mt.geo(),can,cab:cab.geo(),gear:gear.geo(),stab,rudder,numT,UPf};
}
