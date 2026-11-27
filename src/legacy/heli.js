/* =========================================================== HELICOPTER =========================================================== */
/* light single-engine utility helicopter (3-blade main rotor, enclosed tail boom, skids) — fictional markings */
const HLIV=[{a:'#b51f28',b:'#f3f3ef',reg:'4X-BHA'},{a:'#163a78',b:'#f3f3ef',reg:'4X-BNW',txt:'NEWS 12'},{a:'#0f1f3d',b:'#f3f3ef',reg:'4X-PLC',txt:'משטרה',pol:1}];
const HBS=[];const getHB=i=>HBS[i]||(HBS[i]=buildHeli(HLIV[i]));
function buildHeli(LV){
  const A=C(LV.a),Bc=C(LV.b),GL=C('#0d1216'),DK=C('#26292c'),GR=C('#5c6166'),MET=C('#9a9da0');
  const sup=(hw,yb,yt,n,z,M)=>{const cy=(yb+yt)/2,ry=(yt-yb)/2,r=[];for(let j=0;j<M;j++){const a=j/M*2*PI,c=Math.cos(a),s2=Math.sin(a);r.push(V3(hw*Math.sign(c)*Math.pow(Math.abs(c),2/n),cy+ry*Math.sign(s2)*Math.pow(Math.abs(s2),2/n),z))}return r};
  const K=[[2.78,.05,1.02,1.12,2],[2.55,.46,.7,1.55,2],[2.1,.72,.58,1.86,2.2],[1.3,.82,.55,2.02,2.5],[0,.84,.55,2.07,2.7],[-1.0,.8,.58,2.07,2.6],[-1.8,.64,.74,2.02,2.3],[-2.4,.44,1.04,1.94,2.1],[-2.95,.32,1.3,1.86,2]];
  const glass=p=>{if(p.z>1.05&&p.y>1.02+Math.max(0,(2.5-p.z))*0&&p.y<1.98&&!(Math.abs(p.x)<.04&&p.z<2.4))return p.y>1.0;if(Math.abs(p.x)>.6&&p.y>1.12&&p.y<1.86&&p.z>-1.05&&p.z<.95&&!(p.z>-.08&&p.z<.04))return true;return false};
  const col=p=>{if(glass(p))return GL;if(p.y<.92)return Bc;const s=p.y-(1.0+Math.max(0,-p.z-1)*.12);if(s>-.06&&s<.06)return A;if(p.y>1.92||p.z<-1.4)return A;return Bc};
  const M=56,Z=[];for(let z=2.78;z>-2.951;z-=.07)Z.push(z);
  const body=new GB(),R=Z.map(z=>sup(lerpK(K,z,1),lerpK(K,z,2),lerpK(K,z,3),lerpK(K,z,4),z,M));body.rings(R,col,null,true,true);
  body.fan(R[0],V3(0,1.07,2.8),col(V3(0,1.07,2.8)),true);
  // engine cowling and tail boom
  {const Zc=[];for(let z=.9;z>-2.31;z-=.1)Zc.push(z);const Rc=Zc.map(z=>{const t=(z+2.3)/3.2;return sup(.44*Math.min(1,t*2.2+.2),1.9,2.52-Math.max(0,.9-t)*.1,2.6,z,28)});body.rings(Rc,()=>A,null,true,true);body.fan(Rc[0],V3(0,2.2,.95),A,true);body.fan(Rc[Rc.length-1],V3(0,2.2,-2.35),A,false)}
  {const Zb=[];for(let z=-2.6;z>-7.31;z-=.12)Zb.push(z);const Rb=Zb.map(z=>{const t=(-2.6-z)/4.7,r=.33-t*.2;return sup(r,1.62-r+t*.12,1.62+r*.9+t*.12,2,z,22)});body.rings(Rb,p=>p.y>1.76+(-2.6-p.z)*.025?A:Bc,null,true,true);body.fan(Rb[Rb.length-1],V3(0,1.75,-7.35),A,false)}
  const det=new GB(),dk=new GB(),mt=new GB();
  // fin (above and below the boom), horizontal stabiliser with end plates
  const finShape=pts=>{const sh=new THREE.Shape();pts.forEach(([z,y],k)=>k?sh.lineTo(-z,y):sh.moveTo(-z,y));return sh};
  {const g=new THREE.ExtrudeGeometry(finShape([[-6.55,1.75],[-7.15,2.85],[-7.55,2.85],[-7.35,1.8],[-7.45,1.1],[-7.1,1.15]]),{depth:.08,bevelEnabled:true,bevelThickness:.015,bevelSize:.015,bevelSegments:1,steps:1});g.rotateY(PI/2);g.translate(-.04,0,0);det.add(g,null,A)}
  for(const s of[1,-1]){det.add(new THREE.BoxGeometry(1.3,.05,.42),MX(s*.75,1.8,-5.7,0,0,0),Bc);det.add(new THREE.BoxGeometry(.04,.36,.4),MX(s*1.4,1.84,-5.72),A)}
  // skids: tubes with upturned toes, two cross tubes
  for(const s of[1,-1]){const x=s*1.08;mt.add(new THREE.CylinderGeometry(.045,.045,3.1,10),MX(x,.06,-.05,PI/2),MET);mt.add(new THREE.CylinderGeometry(.045,.045,.5,10),along(V3(x,.06,1.5),V3(x,.32,1.82)),MET);
    for(const z of[.95,-.85]){mt.add(new THREE.CylinderGeometry(.05,.05,1,10),along(V3(x,.06,z),V3(s*.62,.62,z)),MET)}det.add(new THREE.BoxGeometry(.28,.3,.6),MX(s*.62,.7,.95),Bc)}
  // doors (outline), steps, antennas, exhaust, cargo hook, searchlight / camera ball
  for(const s of[1,-1]){const x=s*.84;for(const z of[-1.08,.97])dk.add(new THREE.BoxGeometry(.012,1.0,.02),MX(x,1.38,z),C('#30343a'));dk.add(new THREE.BoxGeometry(.012,.02,2.05),MX(x,.88,-.05),C('#30343a'));mt.add(new THREE.BoxGeometry(.02,.03,.14),MX(s*.86,1.3,.85),MET)}
  dk.add(new THREE.CylinderGeometry(.13,.16,.42,14),MX(.24,2.25,-2.35,PI/2),C('#3a3633'));dk.add(new THREE.CylinderGeometry(.13,.13,.42,14),MX(-.24,2.25,-2.35,PI/2),C('#3a3633'));
  for(const s of[1,-1])dk.add(new THREE.BoxGeometry(.03,.25,.55),MX(s*.4,2.3,.2),C('#1b1d1f'));
  dk.add(new THREE.BoxGeometry(.02,.25,.2),MX(0,.5,-1.6,.35),C('#2c2f33'));dk.add(new THREE.BoxGeometry(.02,.28,.18),MX(0,2.55,-1.7,-.4),C('#2c2f33'));
  if(LV.txt){mt.add(new THREE.SphereGeometry(.2,14,10),MX(0,.42,2.05),C('#8e9398'));dk.add(new THREE.CircleGeometry(.1,14),MX(0,.42,2.25),C('#0a0a0a'))}
  // cabin interior (visible through the glass): seats, panel, pilots' sticks
  const cab=new GB();cab.add(new THREE.BoxGeometry(1.4,.32,.4),MX(0,1.15,1.9,.35),C('#1c1d1e'));for(const s of[1,-1]){cab.add(new THREE.BoxGeometry(.5,.14,.5),MX(s*.38,.88,.95),C('#4b4e52'));cab.add(new THREE.BoxGeometry(.5,.7,.12),MX(s*.38,1.25,.68,-.12),C('#4b4e52'))}
  cab.add(new THREE.BoxGeometry(1.5,.14,.5),MX(0,.88,-.35),C('#4b4e52'));cab.add(new THREE.BoxGeometry(1.5,.7,.12),MX(0,1.25,-.62,-.1),C('#4b4e52'));cab.add(new THREE.BoxGeometry(1.6,.05,3.6),MX(0,.62,0),C('#2a2b2c'));
  // main rotor: mast, hub, 3 blades (tips painted), tail rotor 2 blades
  const mast=new GB();mast.add(new THREE.CylinderGeometry(.09,.12,.5,12),MX(0,0,0),MET);mast.add(new THREE.CylinderGeometry(.28,.28,.12,16),MX(0,.24,0),C('#3c3f42'));mast.add(new THREE.SphereGeometry(.2,14,8,0,2*PI,0,PI/2),MX(0,.29,0),C('#55595d'));
  const blades=new GB();for(let k=0;k<3;k++){const a=k/3*2*PI;for(let i=0;i<10;i++){const r0=.25+i*.5,r1=r0+.5,tw=-.12+i*.012;const m=new THREE.Matrix4().makeRotationY(a).multiply(new THREE.Matrix4().compose(V3(0,.25,(r0+r1)/2),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0,tw)),V3(1,1,1)));
    blades.add(new THREE.BoxGeometry(.3,.035,.5),m,i===9?C('#e8c22b'):C('#2b2e31'))}}
  const tblades=new GB();for(const s of[1,-1]){tblades.add(new THREE.BoxGeometry(.04,.14,.85),MX(0,s*.45,0,0,0,0),DK);tblades.add(new THREE.BoxGeometry(.045,.14,.1),MX(0,s*.84,0),C('#e8c22b'))}tblades.add(new THREE.CylinderGeometry(.07,.07,.12,10),MX(0,0,0,0,0,PI/2),MET);
  // police: wording on the boom, a stripe and roof light bar
  const regT=textTex(LV.txt||LV.reg,512,96,'bold 70px Arial, sans-serif',LV.pol?'#f3f3ef':'#1b1d20'),reg2=textTex(LV.reg,512,96,'bold 70px Arial, sans-serif',LV.pol?'#f3f3ef':'#1b1d20');
  return{body:body.geo(),det:det.geo(),dk:dk.geo(),mt:mt.geo(),cab:cab.geo(),mast:mast.geo(),blades:blades.geo(),tblades:tblades.geo(),regT,reg2};
}
const rotorDiscTex=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),gr=g.createRadialGradient(128,128,10,128,128,128);gr.addColorStop(0,'rgba(30,30,30,0)');gr.addColorStop(.15,'rgba(30,30,30,.1)');gr.addColorStop(.9,'rgba(35,35,35,.13)');gr.addColorStop(.94,'rgba(230,190,40,.22)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,256,256);const t=new THREE.CanvasTexture(c);return t})();
const POLH=[];
function makeHeli(li,noScene){const B=getHB(li|0),G=new THREE.Group(),mk=(g,m,sh)=>{const o=new THREE.Mesh(g,m);o.castShadow=sh!==false;o.receiveShadow=true;G.add(o);return o};
  mk(B.body,MAT.paint);mk(B.det,MAT.paint);mk(B.dk,MAT.dark);mk(B.mt,MAT.metal);mk(B.cab,MAT.cab,false);
  const mr=new THREE.Group();mr.position.set(0,2.55,-.1);mr.add(new THREE.Mesh(B.mast,MAT.metal));const bl=new THREE.Mesh(B.blades,MAT.prop);bl.castShadow=true;mr.add(bl);G.add(mr);
  const disc=new THREE.Mesh(new THREE.CircleGeometry(5.25,48),new THREE.MeshBasicMaterial({map:rotorDiscTex,transparent:true,depthWrite:false,opacity:0,side:THREE.DoubleSide}));disc.rotation.x=-PI/2;disc.position.set(0,2.81,-.1);G.add(disc);
  const tr=new THREE.Group();tr.position.set(.16,2.15,-7.1);tr.add(new THREE.Mesh(B.tblades,MAT.prop));G.add(tr);
  for(const s of[1,-1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(1.7,.32),new THREE.MeshStandardMaterial({map:s>0?B.regT:B.reg2,transparent:true,depthWrite:false,roughness:.4,polygonOffset:true,polygonOffsetFactor:-2}));m.position.set(s*.27,1.85,-4.0);m.rotation.y=s*PI/2;G.add(m)}
  const L=(c,x,y,z,s)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(s||.045,8,6),lampMat(c));m.position.set(x,y,z);G.add(m);return m};
  const navL=L('#ff2a1a',1.42,1.84,-5.72),navR=L('#22ff5a',-1.42,1.84,-5.72),navT=L('#ffffff',0,2.86,-7.5),beacon=L('#ff1a10',0,2.6,-1.6,.06),strL=L('#ffffff',0,.48,-1.0,.04),strR=L('#ffffff',0,2.9,-7.4,.03),land=L('#fff6dc',0,.55,1.9,.07);
  const pol=HLIV[li|0].pol?[L('#ff2020',.3,2.58,.6,.06),L('#2040ff',-.3,2.58,.6,.06)]:null;
  const pil=new THREE.Group();{const sk=new THREE.MeshStandardMaterial({color:C('#c58f6a'),roughness:.7}),sh=new THREE.MeshStandardMaterial({color:C('#2d3640'),roughness:.8}),hs=new THREE.MeshStandardMaterial({color:C('#e8e8e8'),roughness:.4});
    const t=new THREE.Mesh(new THREE.BoxGeometry(.42,.5,.26),sh);t.position.set(.38,1.2,.9);const hd=new THREE.Mesh(new THREE.SphereGeometry(.13,14,10),hs);hd.position.set(.38,1.6,.92);pil.add(t,hd)}pil.visible=false;G.add(pil);
  if(!noScene)scene.add(G);
  return{G,mr,bl,disc,tr,lights:{navL,navR,navT,beacon,strL,strR,land},pol,pil,heli:true};
}
function newHeli(x,z,h,o){o=o||{};const m=makeHeli(o.li);const y=Math.max(groundY(x,z),roofAt(x,z,999))+.002;
  const V=Object.assign({type:'heli',kind:'heli',n:'מסוק',m,p:V3(x,y,z),q:new THREE.Quaternion().setFromEuler(new THREE.Euler(0,h,0,'YXZ')),v:V3(0,0,0),yaw:h,pit:0,rol:0,rr:0,onG:true,dead:false,ctl:{e:0,a:0,r:0,u:0},spawn:{x,z,h,o:Object.assign({},o)},col:'#ffffff',thr:0,spd:0},o);LIST.push(V);place(V);return V}
// highest static box roof under a point (lets helicopters land on rooftops)
function roofAt(x,z,y){let top=-99;const c=cells.get(ck(Math.floor(x/CELL),Math.floor(z/CELL)));if(c)for(const q of c.b){if(x<q.x0||x>q.x1||z<q.z0||z>q.z1||q.h>y+.9||q.glass)continue;if(q.h>top)top=q.h}return top}
function heliStep(V,dt){const c=V.ctl,Mm=1650,g=9.81,on=V.eng&&!V.dead;
  V.rr+=((on?1:0)-V.rr)*Math.min(1,dt*(on?.45:.18));V.thr=V.rr;
  const vel=V.v,spd=vel.length();
  const f=_f.set(Math.sin(V.yaw),0,Math.cos(V.yaw)),fs=vel.dot(f);
  // attitude: stick sets a target attitude, the aircraft eases into it and levels itself when released
  const tp=V.onG?0:c.e*.42,tr=V.onG?0:c.a*.5;V.pit+=(tp-V.pit)*Math.min(1,dt*2.4);V.rol+=(tr-V.rol)*Math.min(1,dt*2.4);
  const yr=(V.rr>.5?-c.r*1.35:0)-(V.onG?0:V.rol*cl(Math.abs(fs)/14,0,1)*1.25*Math.sign(fs||1));V.yaw+=yr*dt;
  V.q.setFromEuler(_e.set(V.pit,V.yaw,-V.rol,'YXZ'));
  const up=_u.set(0,1,0).applyQuaternion(V.q);
  // collective: hold altitude with the keys released, climb / descend with Shift / Ctrl
  const vyc=c.u>0?c.u*8:c.u*6.5;let T=Mm*(g+2.4*(vyc-vel.y))/Math.max(.55,up.y);T=cl(T,0,Mm*g*1.9)*V.rr*V.rr*(V.rr>.92?1:.85);
  const F=V3(0,-Mm*g,0).addScaledVector(up,T).addScaledVector(vel,-Mm*.06).addScaledVector(vel,-Mm*.0012*spd);
  // a little translational lift and ground effect
  if(!V.onG)F.y+=Mm*cl(spd/30,0,1)*.6;
  vel.addScaledVector(F,dt/Mm);
  if(V.onG){vel.x*=Math.exp(-dt*3);vel.z*=Math.exp(-dt*3)}
  V.p.addScaledVector(vel,dt);
  const gy=groundY(V.p.x,V.p.z),water=gy<-.3,gnd=Math.max(water?-.6:gy,roofAt(V.p.x,V.p.z,V.p.y));V.agl=V.p.y-gnd;
  if(V.p.y<=gnd){const vs=vel.y,hs=Math.hypot(vel.x,vel.z);
    if(!V.dead&&(water||vs<-6.5||((Math.abs(V.pit)>.4||Math.abs(V.rol)>.4)&&(vs<-2||hs>4))||hs>14)){V.p.y=gnd;crash(V,'ground');vel.set(0,0,0);return}
    V.p.y=gnd;if(vel.y<0)vel.y=0;V.onG=true;V.pit*=.8;V.rol*=.8}
  else if(V.p.y>gnd+.08)V.onG=false;
  if(!V.dead){const r=pushOut(V.p.x,V.p.z,4.8,V.p.y+.3);if(r.hit&&spd>5)crash(V,'building');else if(r.hit){V.p.x=r.x;V.p.z=r.z;vel.multiplyScalar(.3)}}
  V.spd=spd;
}
