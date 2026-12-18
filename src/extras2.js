/* ================= v40: aircraft carrier, Nevatim airbase, catapult + arresting wires, endless ocean, a round world ================= */
const EXTRA2=(()=>{
  const EXTRA2_P={};
  const B=(L,x0,x1,y0,y1,z0,z1,c)=>L.push({g:new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),m:T_((x0+x1)/2,(y0+y1)/2,(z0+z1)/2),c:C(c)});
  // ---------------------------------------------------------------- the carrier
  {const H=[],D=[],M=[],G=[];const y=CV.y;
    B(H,-1360,-1040,-9,y-1,884,917,'#6b7177');B(H,-1360,-1040,-9,-3,884.3,916.7,'#7a2a26');
    {const s=new THREE.Shape();s.moveTo(0,-16.5);s.lineTo(-44,0);s.lineTo(0,16.5);s.lineTo(0,-16.5);const g=new THREE.ExtrudeGeometry(s,{depth:y-1+9,bevelEnabled:false});g.rotateX(-PI/2);g.translate(-1360,-9,900.5);H.push({g,c:C('#6b7177')})}
    B(D,-1365,-1035,y-1.2,y,880,921,'#3a3e43');
    {const dx=CV.bx-CV.ax,dz=CV.bz-CV.az,L=Math.hypot(dx,dz),g=new THREE.BoxGeometry(L+4,1.2,CV.hw*2);g.translate(0,y-.6,0);g.applyMatrix4(TR(CV.ax+dx/2,0,CV.az+dz/2,0,Math.atan2(-dz,dx),0));D.push({g,c:C('#3a3e43')});
      for(let t=6;t<L-6;t+=14){const p=(t)/L;const g2=new THREE.BoxGeometry(7,.04,.35);g2.applyMatrix4(TR(CV.ax+dx*p,y+.03,CV.az+dz*p,0,Math.atan2(-dz,dx),0));M.push({g:g2,c:C('#f2f2ee')})}
      for(const s of[-1,1]){const g3=new THREE.BoxGeometry(L,.04,.3);g3.applyMatrix4(TR(CV.ax+dx/2-uzN(dz,L)*s*(CV.hw-1),y+.03,CV.az+dz/2+uxN(dx,L)*s*(CV.hw-1),0,Math.atan2(-dz,dx),0));M.push({g:g3,c:C('#f2f2ee')})}
      for(let i=0;i<4;i++){const t=24+i*12,g4=new THREE.CylinderGeometry(.06,.06,CV.hw*2-2,6);g4.rotateX(PI/2);g4.applyMatrix4(TR(CV.ax+dx*t/L,y+.1,CV.az+dz*t/L,0,Math.atan2(-dz,dx),0));M.push({g:g4,c:C('#c9c9c9')})}}
    for(const z of[889,899]){B(M,-1355,-1150,y+.01,y+.04,z-.3,z+.3,'#202326');B(M,-1355,-1150,y+.01,y+.05,z-1.6,z-1.4,'#e9c435');B(M,-1355,-1150,y+.01,y+.05,z+1.4,z+1.6,'#e9c435')}
    B(M,-1360,-1040,y+.01,y+.04,913.5,914,'#e9c435');for(let x=-1350;x<-1050;x+=30)B(M,x,x+12,y+.01,y+.04,906.6,907,'#f2f2ee');
    // island with bridge windows, mast, radars
    B(G,-1187,-1150,y,y+14,911,921,'#767c82');B(G,-1182,-1155,y+14,y+20,910.5,921,'#6d7379');B(G,-1182.2,-1154.8,y+16,y+17.6,910.3,921.2,'#1c2733');
    B(G,-1172,-1166,y+20,y+34,914,918,'#6d7379');B(G,-1176,-1162,y+30,y+30.6,912,920,'#6d7379');B(G,-1170.2,-1167.8,y+34,y+40,915.2,916.8,'#5f656b');
    {const s=new THREE.Mesh(merge(H),vc({roughness:.75,metalness:.2}));s.castShadow=s.receiveShadow=true;scene.add(s);
     const d=new THREE.Mesh(merge(D),vc({roughness:.9}));d.receiveShadow=true;scene.add(d);const m=new THREE.Mesh(merge(M),vc({roughness:.6}));scene.add(m);
     const g=new THREE.Mesh(merge(G),vc({roughness:.6,metalness:.25}));g.castShadow=true;scene.add(g)}
    solidBox(-1168.5,916,37,10,y+20,y);
    // big hull number
    {const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');g.fillStyle='#f4f4f0';g.font='bold 110px Arial';g.textAlign='center';g.fillText('70',128,108);const t=new THREE.CanvasTexture(c);
     const p=new THREE.Mesh(new THREE.PlaneGeometry(9,4.5),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));p.rotation.x=-PI/2;p.rotation.z=PI/2;p.position.set(-1330,y+.06,900);scene.add(p)}
    EXTRA2_P.radar=(()=>{const r=new THREE.Mesh(new THREE.BoxGeometry(5,1.6,.25),vc({roughness:.5}));r.material.color=C('#b9bec4');r.position.set(-1169,y+36,916);scene.add(r);return r})()}
  function uxN(dx,L){return dx/L}function uzN(dz,L){return dz/L}
  // ---------------------------------------------------------------- Nevatim airbase island: two runways, apron, hardened shelters, control tower
  {const L=[],K=[],R=new THREE.Group();const y=AB.y;
    B(L,AB.x0,AB.x1,-7,y-.02,AB.z0,AB.z1,'#cbb894');
    const rw=[[-2440,-1360,-1022,-978],[-1622,-1578,-1560,-940],[-2300,-1700,-1450,-1250],[-1700,-1622,-1380,-1320],[-2000,-1950,-1250,-1022]];
    for(const r of rw)B(K,r[0],r[1],y-.02,y+.01,r[2],r[3],'#4a4d51');
    for(let x=-2400;x<-1400;x+=30)B(K,x,x+15,y+.01,y+.03,-1000.4,-999.6,'#f2f2ee');for(let z=-1540;z<-960;z+=30)B(K,-1600.4,-1599.6,y+.01,y+.03,z,z+15,'#f2f2ee');
    for(const e of[-2430,-1400])for(let k=0;k<8;k++)B(K,e,e+30,y+.01,y+.03,-1019+k*5,-1017.5+k*5,'#f2f2ee');
    for(let x=-2300;x<-1780;x+=74){const g=new THREE.CylinderGeometry(12,12,32,20,1,false,0,PI);g.rotateZ(PI/2);g.rotateY(PI/2);g.translate(x+16,y,-1520);L.push({g,c:C('#9a958a')});solidBox(x+16,-1520-0,26,32,11)}
    B(L,-1520,-1505,y,y+16,-1310,-1295,'#d9d5cc');B(L,-1524,-1501,y+16,y+20,-1314,-1291,'#2a3a48');B(L,-1526,-1499,y+20,y+20.6,-1316,-1289,'#d9d5cc');solidBox(-1512.5,-1302.5,15,15,20)
    const a=new THREE.Mesh(merge(L),vc({roughness:.9}));a.receiveShadow=a.castShadow=true;scene.add(a);const b=new THREE.Mesh(merge(K),vc({roughness:.85}));b.receiveShadow=true;scene.add(b)}
  // ---------------------------------------------------------------- per-frame: catapult, arresting wires, endless ocean, round world, Mach readout
  let hud=null,wire=0;const HALF=20000;
  function update(dt){
    if(EXTRA2_P.radar)EXTRA2_P.radar.rotation.y+=dt*1.4;
    const W=window.__WATER;if(W){const st=2600/150*30;W.position.x=Math.round(camera.position.x/st)*st;W.position.z=Math.round(camera.position.z/st)*st}
    const V=player.veh;
    // a round planet 40 km around: keep going and you come back from the other side
    const o=V?V.p:player.car||player.hum;if(o){let jx=0,jz=0;if(o.x>HALF)jx=-2*HALF;else if(o.x<-HALF)jx=2*HALF;if(o.z>HALF)jz=-2*HALF;else if(o.z<-HALF)jz=2*HALF;
      if(jx||jz){o.x+=jx;o.z+=jz;if(V)V.m.G.position.copy(V.p);toast('🌍 הקפתם את העולם','חזרתם מהצד השני',3)}}
    if(V&&V.type==='plane'&&V.m&&V.m.jet){const fw=new THREE.Vector3(0,0,1).applyQuaternion(V.q);
      // catapult: on a catapult track, facing the bow, throttle at full -> 22 m/s² shove to the end of the deck
      if(!V.cat&&V.onG&&V.p.y>CV.y-1&&V.p.x>-1185&&V.p.x<-1120&&(Math.abs(V.p.z-889)<3||Math.abs(V.p.z-899)<3)&&fw.x<-.93){
        if(V.thr>=.9&&V.spd<12){V.cat={z:Math.abs(V.p.z-889)<3?889:899};toast('🚀 שיגור!','',1.4);sfx('win')}else if(!V.catHint){V.catHint=1;toast('מעוט','מצערת מלאה (Shift) לשיגור',2.6)}}
      if(V.cat){V.v.x=Math.min(V.v.x,0)-22*dt;V.v.z=0;V.p.z+=(V.cat.z-V.p.z)*Math.min(1,dt*8);if(V.p.x<-1356||V.p.y<CV.y-2)V.cat=null}
      // arresting wires on the angled deck near the stern
      if(!V.cat&&V.onG&&V.p.y>CV.y-1&&V.p.x>-1140&&V.p.x<-1030&&V.spd>10){const sp=V.v.length(),ns=Math.max(0,sp-30*dt);V.v.multiplyScalar(sp>0?ns/sp:0);if(!wire){wire=1;toast('✔ נתפס בכבל','נחיתה על הנושאת!',2.4);sfx('pick')}}else if(!V.onG)wire=0;
      if(!hud){hud=document.createElement('div');hud.className='wcmach';hud.style.cssText='position:fixed;left:10px;bottom:max(64px,env(safe-area-inset-bottom));z-index:45;font:700 14px system-ui;color:#fff;background:rgba(0,0,0,.45);padding:4px 10px;border-radius:9px;pointer-events:none;direction:rtl';document.body.appendChild(hud)}
      const ms=V.spd||0,mach=ms/340;hud.style.display='block';hud.textContent=(V.n||'')+' · '+Math.round(ms*3.6).toLocaleString('en-US')+' קמ״ש · מאך '+mach.toFixed(2);
    }else if(hud)hud.style.display='none'}
  return{update};
})();
