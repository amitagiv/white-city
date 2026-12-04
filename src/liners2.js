/* ---------- v53: passenger planes — five real airliner types (FlightGear models via FlightAirMap, GPL-2.0): Airbus A320, Boeing 787-8,
   Airbus A350-900, Boeing 747-400 and Embraer E190. The source models have no landing gear, so every type gets its own modelled gear,
   built to the real geometry (twin-wheel legs, four-wheel bogies, the 747's four main legs), standing the aircraft at its real height;
   the gear folds into the belly (GEAR). Navigation lights, strobes and beacon move to each type's wingtips / tail / spine and glow. */
const LT={   // lift: model bottom above the ground; zr: model z of the main gear (physics origin); tops are model-frame y + lift
  a320:{n:'איירבוס A320',lift:.7,zr:-1.42,span:33.3,L:37.57,tip:[16.64,3.62,-5.23],fin:11.42,tail:-21.28,
    nose:{z:11.22,top:1.9,r:.38,w:.24,ws:.52},mains:[{x:3.8,z:-1.42,top:3.03,r:.635,w:.38,ws:.93}]},
  b788:{n:'בואינג 787 דרימליינר',lift:.95,zr:-3.24,span:59.6,L:56.72,tip:[29.82,6.67,-14.44],fin:14.93,tail:-31.28,
    nose:{z:19.54,top:2.12,r:.5,w:.3,ws:.7},mains:[{x:4.9,z:-3.24,top:3.68,r:.66,w:.42,ws:1.4,bog:1.45}]},
  a350:{n:'איירבוס A350',lift:1,zr:-5.15,span:64.5,L:66.8,tip:[32.27,8.65,-16.17],fin:16.6,tail:-36.88,
    nose:{z:23.52,top:2.92,r:.55,w:.33,ws:.75},mains:[{x:5.3,z:-5.15,top:3.94,r:.7,w:.45,ws:1.45,bog:1.55}]},
  b744:{n:'בואינג 747 ג׳מבו',lift:1.25,zr:.12,span:65.2,L:70.66,tip:[32.58,7.13,-17.86],fin:18.28,tail:-37.44,
    nose:{z:25.72,top:2.67,r:.62,w:.38,ws:.85},mains:[{x:5.5,z:1.72,top:2.97,r:.62,w:.38,ws:1.3,bog:1.45},{x:1.92,z:-1.48,top:2.45,r:.62,w:.38,ws:1.3,bog:1.45,aft:1}]},
  e190:{n:'אמבראר E190',lift:.62,zr:-1.11,span:28.5,L:36.24,tip:[14.26,4.3,-4.39],fin:10.34,tail:-19.15,
    nose:{z:13.49,top:1.5,r:.34,w:.22,ws:.45},mains:[{x:2.97,z:-1.11,top:2.02,r:.52,w:.32,ws:.78}]}};
const LTM=(()=>{
  const metal=new THREE.MeshStandardMaterial({color:C('#c9ccd0'),roughness:.32,metalness:.75}),chrome=new THREE.MeshStandardMaterial({color:C('#e8eaec'),roughness:.12,metalness:.95}),
    tyre=new THREE.MeshStandardMaterial({color:C('#1a1a1b'),roughness:.86,metalness:0}),hub=new THREE.MeshStandardMaterial({color:C('#9a9ea3'),roughness:.38,metalness:.7}),
    door=new THREE.MeshStandardMaterial({color:C('#eeefef'),roughness:.4,metalness:.15}),dark=new THREE.MeshStandardMaterial({color:C('#3a3d40'),roughness:.6,metalness:.4});
  try{for(const m of[metal,chrome,hub,door])XENV.push(m)}catch(e){}
  const GC={};
  const cyl=(r1,r2,h,s)=>new THREE.CylinderGeometry(r1,r2,h,s||14);
  // one leg in its own frame: pivot (0,0,0) at the strut top, ground at y=-top. side: +1 left (+x), -1 right, 0 nose
  function leg(S,side,nose){const key=JSON.stringify([S,side,nose]);if(GC[key])return GC[key];
    const B={metal:new GB(),chrome:new GB(),tyre:new GB(),hub:new GB(),door:new GB(),dark:new GB()},W=C('#ffffff');
    const top=S.top,r=S.r,ay=-top+r,len=top-r,rs=nose?.11:.17*Math.min(1.25,r/.6+.2);
    const V=(x,y,z)=>new THREE.Vector3(x,y,z);
    // oleo strut: outer cylinder, chrome piston, gland nut
    B.metal.add(cyl(rs,rs,len*.62),MX(0,-len*.31,0),W);B.chrome.add(cyl(rs*.68,rs*.68,len*.42),MX(0,-len*.62-len*.19+.02,0),W);
    B.dark.add(cyl(rs*1.08,rs*1.08,.08),MX(0,-len*.62,0),W);
    // torque links (front of the piston)
    B.metal.add(new THREE.BoxGeometry(.06,len*.2,.05),along(V(0,-len*.6,rs+.04),V(0,-len*.72,rs+.22)),W);B.metal.add(new THREE.BoxGeometry(.06,len*.2,.05),along(V(0,-len*.72,rs+.22),V(0,ay+.2,rs+.04)),W);
    // hydraulic lines down the strut
    B.dark.add(cyl(.018,.018,len*.85,6),MX(rs+.01,-len*.45,-rs*.4),W);
    if(!nose){const inb=-side;   // side brace up into the wing / well, actuator behind it
      B.metal.add(cyl(rs*.42,rs*.42,1),along(V(0,-len*.38,0),V(inb*Math.min(1.6,top*.42),-.05,-.15)),W);
      B.metal.add(cyl(rs*.3,rs*.3,1),along(V(0,-len*.22,-rs),V(0,-.05,-Math.min(1.3,top*.35))),W)}
    else{B.dark.add(new THREE.BoxGeometry(.32,.14,.32),MX(0,-len*.3,0),W);   // steering collar
      B.metal.add(cyl(.05,.05,1),along(V(0,-len*.35,0),V(0,-.05,-.9)),W)}
    // wheels: tyre with sidewall, hub with brake/rim detail, hub cap
    const wheel=(x,y,z)=>{B.tyre.add(cyl(r,r,S.w,30),MX(x,y,z,0,0,PI/2),W);B.tyre.add(new THREE.TorusGeometry(r*.84,r*.15,8,28),MX(x+Math.sign(x||1)*S.w*.42,y,z,0,PI/2,0),W);
      B.hub.add(cyl(r*.6,r*.6,S.w*1.05,22),MX(x,y,z,0,0,PI/2),W);B.dark.add(cyl(r*.36,r*.36,S.w*1.08,16),MX(x,y,z,0,0,PI/2),W);
      B.chrome.add(cyl(r*.14,r*.14,S.w*1.12,10),MX(x,y,z,0,0,PI/2),W)};
    if(S.bog){const bl=S.bog;B.metal.add(new THREE.BoxGeometry(.22,.26,bl+.35),MX(0,ay,0),W);   // bogie beam + pitch damper
      B.metal.add(cyl(.05,.05,1),along(V(0,ay+.12,-bl*.45),V(0,-len*.55,-.12)),W);
      for(const z of[-bl/2,bl/2]){B.metal.add(cyl(.08,.08,S.ws+S.w*.2),MX(0,ay,z,0,0,PI/2),W);for(const s of[-1,1])wheel(s*S.ws/2,ay,z)}}
    else{B.metal.add(cyl(.07,.07,S.ws+S.w*.3),MX(0,ay,0,0,0,PI/2),W);for(const s of[-1,1])wheel(s*S.ws/2,ay,0)}
    // gear door on the outboard side, moves with the leg
    if(!nose)B.door.add(new THREE.BoxGeometry(.05,len*.7,Math.max(.9,r*1.7)),MX(side*(rs+.07),-len*.36,0),W);
    else for(const s of[-1,1])B.door.add(new THREE.BoxGeometry(.04,len*.45,.8),MX(s*(rs+.2),-len*.22,-.15),W);
    const out={};for(const k in B)if(B[k].p.length)out[k]=B[k].geo();return GC[key]=out}
  const MATS={metal,chrome,tyre,hub,door,dark};
  function build(t){const T=LT[t],R=new THREE.Group(),legs=[];
    const add=(S,side,nose,x,z,kind)=>{const G=new THREE.Group();G.position.set(x,S.top,z-T.zr);const g=leg(S,side,nose);
      for(const k in g){const o=new THREE.Mesh(g[k],MATS[k]);o.castShadow=!window.__LITE||k==='tyre';o.receiveShadow=true;G.add(o)}R.add(G);legs.push({G,leg:kind})};
    add(T.nose,0,true,0,T.nose.z,0);
    for(const M of T.mains)for(const s of[1,-1])add(M,s,false,s*M.x,M.z,M.aft?3:s>0?1:2);
    R.userData.legs=legs;return R}
  // put lights where this type's wingtips / tail / spine are, and give them halos
  const halo=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);
    gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.25,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
  function glow(o,col,s){if(!o||o.userData.halo)return;const m=new THREE.SpriteMaterial({map:halo,color:C(col),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,opacity:.85});
    const sp=new THREE.Sprite(m);sp.userData.wckeep=1;sp.onBeforeRender=()=>{let n=0;try{n=Math.min(1,RW.lm.emissiveIntensity/2.2)}catch(e){}m.opacity=.85*Math.max(.06,n)};sp.scale.setScalar(s);o.add(sp);o.userData.halo=sp}
  function lights(m,t){const T=LT[t],L=m.lights;if(!L)return;const y=v=>v+T.lift,z=v=>v-T.zr;
    L.navL.position.set(T.tip[0]-.15,y(T.tip[1]),z(T.tip[2])+.2);L.navR.position.set(-T.tip[0]+.15,y(T.tip[1]),z(T.tip[2])+.2);
    L.strL.position.set(T.tip[0]-.1,y(T.tip[1]),z(T.tip[2])-.25);L.strR.position.set(-T.tip[0]+.1,y(T.tip[1]),z(T.tip[2])-.25);
    L.navT.position.set(0,y(T.fin*.38),z(T.tail)+.15);L.beacon.position.set(0,y(T.fin*.43),z(T.L*.06+T.zr*0));L.land.position.set(0,T.nose.top-.35,z(T.nose.z)+.35);
    glow(L.navL,'#ff3020',1.6);glow(L.navR,'#30ff60',1.6);glow(L.navT,'#ffffff',1.4);glow(L.beacon,'#ff2010',2.2);glow(L.strL,'#ffffff',4.5);glow(L.strR,'#ffffff',4.5);glow(L.land,'#fff4d8',3)}
  // give a liner model its type: real model key, gear, lights
  function setType(m,t){if(!LT[t])t='a320';m.lt=t;
    if(m.gear&&!m._ltg){const old=m.gear;old.visible=false;old.layers.set(31);const g=build(t);m.G.add(g);m.gear=g;m._ltg=1}
    lights(m,t);return m}
  return{setType,build,LT}})();
// types of the airliners already spawned (LLBG stands, Haifa, Eilat, the circling AI jumbo) and of the parked / animated ones
(()=>{const at=(V,x,z)=>Math.abs(V.spawn.x-x)<3&&Math.abs(V.spawn.z-z)<3;
  const PICK=[[378,190,'a320'],[378,-190,'a320'],[378,150,'e190'],[378,-150,'e190'],[1000,0,'b744'],[432,-3041,'e190'],[1030,4378,'b788'],[1076,4150,'a320'],[316,-450,'b788'],[316,-525,'a350'],[316,-600,'b744']];
  // the big jets park on the new remote apron beside runway 12/30 (the terminal stands are too close together for their wings)
  for(const[x,z]of[[316,-450],[316,-525],[316,-600]])newPlane(x,z,-PI/2,{kind:'liner',li:x%3|0});
  for(const V of LIST){if(V.kind!=='liner'||!V.spawn)continue;let t='a320';for(const p of PICK)if(at(V,p[0],p[1]))t=p[2];V.lt=t;V.n=LT[t].n;V._rk=undefined;if(V.spawn.o)V.spawn.o.lt=t;LTM.setType(V.m,t)}
  // a respawned airliner keeps its type
  {const np=newPlane;newPlane=function(x,z,h,o){const V=np(x,z,h,o);if(V.kind==='liner'&&o&&o.lt&&LT[o.lt]){V.lt=o.lt;V.n=LT[o.lt].n;V._rk=undefined;LTM.setType(V.m,o.lt)}return V}}
  if(window.makeLinerStatic){const prev=window.makeLinerStatic;let n=0;const SEQ=['b788','e190','a320','e190','a320','b744','a350','a320','b788'];
    window.makeLinerStatic=(li,x,z,h,t)=>{const m=prev(li,x,z,h);t=t||SEQ[n++%SEQ.length];LTM.setType(m,t);try{for(const S of REAL.STAT)if(S.m===m)S.k=t}catch(e){}try{GEAR.set(m,0)}catch(e){}return m}}
  // the gates were filled before this ran: retype them in place
  try{if(typeof PARKED_LINERS!=='undefined'){let i=0;for(const m of PARKED_LINERS){const t=['b788','e190','a320','e190','a320'][i++%5];if(!m.lt){LTM.setType(m,t);for(const S of REAL.STAT)if(S.m===m)S.k=t;GEAR.set(m,0)}}}}catch(e){console.warn('lt',e)}})();
window.__LT=LT;window.__LTM=LTM;
