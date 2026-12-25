/* ---------- v45 showcase platform: a 600 x 240 m concrete deck in the sea west of Tel Aviv (SHOW in israel_gy.js), joined to the
   seafront by a ramp. Every aircraft type stands in one row facing the middle, every car / bus / truck in the row opposite, boats moored
   along the north edge. Runway along the south edge (take off towards the west). The first load after v45 starts you here, once. ---------- */
const SHOWP=(()=>{
  const S=SHOW,W=S.x1-S.x0,D=S.z1-S.z0,cx=(S.x0+S.x1)/2,cz=(S.z0+S.z1)/2,Y=S.y;
  const grp=new THREE.Group();scene.add(grp);
  // deck slab, sea pillars, ramp to the seafront
  const sideM=new THREE.MeshStandardMaterial({color:C('#8c8983'),roughness:.92});
  const slab=new THREE.Mesh(new THREE.BoxGeometry(W,Y+3,D),sideM);slab.position.set(cx,(Y-3)/2-.02,cz);slab.receiveShadow=true;grp.add(slab);
  const pil=new GB();for(let x=S.x0+20;x<S.x1;x+=40)for(const z of[S.z0+12,cz,S.z1-12])pil.add(new THREE.CylinderGeometry(1.6,1.9,6,14),MX(x,-3.5,z),C('#7d7a74'));
  grp.add(new THREE.Mesh(pil.geo(),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95})));
  const top=(x0,x1,z0,z1,m,y,rep)=>{const g=new THREE.PlaneGeometry(x1-x0,z1-z0);g.rotateX(-PI/2);const uv=g.attributes.uv,p=g.attributes.position;for(let k=0;k<uv.count;k++)uv.setXY(k,(p.getX(k)+(x0+x1)/2)/rep,(p.getZ(k)+(z0+z1)/2)/rep);
    const o=new THREE.Mesh(g,m);o.position.set((x0+x1)/2,y,(z0+z1)/2);o.receiveShadow=true;grp.add(o);return o};
  const asph=weather(new THREE.MeshStandardMaterial({map:gAsphalt.map,normalMap:gAsphalt.normalMap,roughness:.86,color:C('#7f8184')}),2);
  // poured concrete slabs (5 m) with dark joints, faint stains and tyre marks
  const concTex=(()=>{const N=512,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');g.fillStyle='#a7a6a1';g.fillRect(0,0,N,N);
    let sd=7;const r=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
    for(let j=0;j<4;j++)for(let i=0;i<4;i++){const v=150+r()*26|0;g.fillStyle='rgba('+v+','+(v-1)+','+(v-5)+',.55)';g.fillRect(i*128,j*128,128,128)}
    for(let k=0;k<9000;k++){const v=r()<.5?60:220;g.fillStyle='rgba('+v+','+v+','+v+','+(.04+r()*.07)+')';g.fillRect(r()*N,r()*N,1+r()*2.5,1+r()*2.5)}
    for(let k=0;k<26;k++){const x=r()*N,y=r()*N,R=10+r()*50,gr=g.createRadialGradient(x,y,0,x,y,R);gr.addColorStop(0,'rgba(60,58,52,.16)');gr.addColorStop(1,'rgba(60,58,52,0)');g.fillStyle=gr;g.fillRect(x-R,y-R,2*R,2*R)}
    g.strokeStyle='rgba(40,40,40,.7)';g.lineWidth=2.2;for(let k=0;k<=4;k++){g.beginPath();g.moveTo(k*128,0);g.lineTo(k*128,N);g.stroke();g.beginPath();g.moveTo(0,k*128);g.lineTo(N,k*128);g.stroke()}
    const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t})();
  const conc=weather(new THREE.MeshStandardMaterial({map:concTex,roughness:.9,color:C('#f2f2f0')}),1);
  const RWZ0=S.z0+6,RWZ1=S.z0+46;   // runway band
  top(S.x0,S.x1,S.z0,RWZ0,conc,Y,20);top(S.x0,S.x1,RWZ0,RWZ1,asph,Y,10);top(S.x0,S.x1,RWZ1,S.z1,conc,Y,20);
  // ramp: S.x1 -> S.x1+RL along z=0, from deck height down to the seafront
  {const L=S.rl,dy=Y-S.ry,len=Math.hypot(L,dy),a=Math.atan2(dy,L);const g=new THREE.BoxGeometry(len,1.2,16);const o=new THREE.Mesh(g,sideM);o.position.set(S.x1+L/2,(Y+S.ry)/2-.62,0);o.rotation.z=a;o.receiveShadow=true;grp.add(o);
    const tg=new THREE.PlaneGeometry(len,16);tg.rotateX(-PI/2);{const uv=tg.attributes.uv,p=tg.attributes.position;for(let k=0;k<uv.count;k++)uv.setXY(k,p.getX(k)/10,p.getZ(k)/10)}
    const t=new THREE.Mesh(tg,asph);t.position.set(S.x1+L/2,(Y+S.ry)/2+.01,0);t.rotation.z=a;t.receiveShadow=true;grp.add(t)}
  // markings: runway edges, centre line, threshold bars and numbers' blocks, yellow taxi line, parking boxes, safety edge
  const paint=new GB(),WH=C('#f4f4ef'),YL=C('#e8b923'),RD=C('#c8322b'),BK=C('#1c1c1c');
  const q=(x0,x1,z0,z1,c)=>{const b=paint.p.length/3;paint.v(x0,0,z0,c);paint.v(x1,0,z0,c);paint.v(x1,0,z1,c);paint.v(x0,0,z1,c);paint.i.push(b,b+2,b+1,b,b+3,b+2)};
  const rc=(RWZ0+RWZ1)/2;q(S.x0+4,S.x1-4,RWZ0+.6,RWZ0+1.5,WH);q(S.x0+4,S.x1-4,RWZ1-1.5,RWZ1-.6,WH);
  for(let x=S.x1-70;x>S.x0+60;x-=45)q(x-28,x,rc-.45,rc+.45,WH);
  for(const e of[1,-1]){const x0=e>0?S.x1-6:S.x0+6;for(let k=0;k<6;k++)for(const s of[1,-1]){const z=rc+s*(2.4+k*2.6);q(Math.min(x0,x0-e*30),Math.max(x0,x0-e*30),z-.9,z+.9,WH)}}
  q(S.x0+4,S.x1-4,RWZ1+8,RWZ1+8.4,YL);
  for(let x=S.x0;x<S.x1;x+=4){q(x,x+2,S.z1-1.2,S.z1-.2,YL);q(x+2,x+4,S.z1-1.2,S.z1-.2,BK);q(x,x+2,S.z0+.2,S.z0+1.2,YL);q(x+2,x+4,S.z0+.2,S.z0+1.2,BK)}
  const pm=new THREE.Mesh(paint.geo(),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7,polygonOffset:true,polygonOffsetFactor:-1}));pm.position.y=Y+.006;pm.receiveShadow=true;grp.add(pm);
  // deck lights along the runway edges
  {const lg=new GB();for(let x=S.x0+10;x<S.x1;x+=30)for(const z of[RWZ0+.2,RWZ1-.2])lg.add(new THREE.CylinderGeometry(.12,.15,.25,8),MX(x,.12,z),C('#e8e2c0'));
    const lm=new THREE.MeshStandardMaterial({vertexColors:true,emissive:C('#ffe9a8'),emissiveIntensity:.6,roughness:.4});const lo=new THREE.Mesh(lg.geo(),lm);lo.position.y=Y;grp.add(lo);S.lm=lm}
  // painted names in front of every vehicle
  function label(txt,sub,x,z,rot,w){const c=document.createElement('canvas');c.width=1024;c.height=256;const g=c.getContext('2d');
    g.fillStyle='rgba(16,22,30,.78)';g.fillRect(0,0,1024,256);g.fillStyle='#e8b923';g.fillRect(0,0,1024,10);g.fillRect(0,246,1024,10);
    g.fillStyle='#fff';g.textAlign='center';g.direction='rtl';g.font='bold 104px Arial, sans-serif';g.fillText(txt,512,128);if(sub){g.font='58px Arial, sans-serif';g.fillStyle='#cfd6de';g.direction='ltr';g.fillText(sub,512,214)}
    const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;const m=new THREE.Mesh(new THREE.PlaneGeometry(w||7,(w||7)/4),new THREE.MeshStandardMaterial({map:t,roughness:.6,polygonOffset:true,polygonOffsetFactor:-2}));
    m.rotation.set(-PI/2,0,rot||0);m.position.set(x,Y+.02,z);grp.add(m);return m}
  // a big sign at the ramp end
  {const c=document.createElement('canvas');c.width=2048;c.height=512;const g=c.getContext('2d');const gr=g.createLinearGradient(0,0,0,512);gr.addColorStop(0,'#0f2a44');gr.addColorStop(1,'#08131f');g.fillStyle=gr;g.fillRect(0,0,2048,512);
    g.fillStyle='#e8b923';g.fillRect(0,0,2048,16);g.fillRect(0,496,2048,16);g.fillStyle='#fff';g.textAlign='center';g.direction='rtl';g.font='bold 190px Arial, sans-serif';g.fillText('תצוגת כלי הרכב',1024,240);
    g.font='92px Arial, sans-serif';g.fillStyle='#cfe3f5';g.fillText('כל המטוסים, המסוקים, הרכבים והסירות במשחק',1024,400);
    const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;const bm=new THREE.MeshStandardMaterial({map:t,roughness:.5,emissive:C('#ffffff'),emissiveMap:t,emissiveIntensity:.25});
    const b=new THREE.Mesh(new THREE.PlaneGeometry(28,7),bm);b.position.set(S.x1-6,Y+9.5,S.z1-34);b.rotation.y=-PI/2;grp.add(b);
    const bk=new THREE.Mesh(new THREE.BoxGeometry(.4,7.4,28.4),new THREE.MeshStandardMaterial({color:C('#2b3036'),roughness:.6,metalness:.4}));bk.position.set(S.x1-5.75,Y+9.5,S.z1-34);grp.add(bk);
    for(const s of[-1,1]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.25,.3,6,10),bk.material);p.position.set(S.x1-5.75,Y+3,S.z1-34+s*11);grp.add(p)}}
  // ---------------- aircraft row: noses towards the middle of the deck (north), main wheels on z=AZ
  const AZ=-28,PZ=6,CZ=42;
  const J=k=>({kind:'jet',mil:k,cfg:MIL.cfg(k),n:MIL.name(k)});
  const ROW=[['heli',{li:0},11,'EC135','מסוק'],['light',{si:0},11.4,'Cessna 172','מטוס קל'],['biz',{kind:'biz',li:0},15.5,'Cessna Citation','מטוס מנהלים'],['liner',{kind:'liner',li:0},34,'Airbus A320','מטוס נוסעים'],
    ['f16',J('f16'),10,'F-16I Sufa',''],['jet',{kind:'jet',li:0},10,'F-16C Barak','מטוס קרב'],['f15',J('f15'),13,'F-15 Baz',''],['f22',J('f22'),13.6,'F-22 Raptor',''],['f35',J('f35'),10.7,'F-35I Adir',''],
    ['fa18',J('fa18'),12.3,'F/A-18 Hornet',''],['f117',J('f117'),13.2,'F-117 Nighthawk',''],['sr71',J('sr71'),17,'SR-71 Blackbird','']];
  const AV=[];let x=S.x1-40;
  for(const[k,o,span,en,he]of ROW){const xc=x-span/2;x-=span+9;
    const V=k==='heli'?newHeli(xc,AZ+2,0,o):newPlane(xc,AZ,0,o);V.show=1;AV.push(V);
    label(he||V.n,en,xc,AZ+(k==='liner'?24:k==='sr71'?25:k==='heli'?11:15),0,Math.min(span*.8,10));
    if(k==='heli'){const hp=new GB();const ring=new THREE.RingGeometry(5.2,5.8,48);ring.rotateX(-PI/2);hp.add(ring,MX(xc,0,AZ+2),WH);
      hp.add(new THREE.BoxGeometry(.8,.01,4.4),MX(xc-1.4,0,AZ+2),WH);hp.add(new THREE.BoxGeometry(.8,.01,4.4),MX(xc+1.4,0,AZ+2),WH);hp.add(new THREE.BoxGeometry(2.2,.01,.8),MX(xc,0,AZ+2),WH);
      const h=new THREE.Mesh(hp.geo(),pm.material);h.position.y=Y+.012;grp.add(h)}}
  const midX=(S.x1-40+x+9)/2;
  // boats along the north edge, in the water
  for(let i=0;i<5;i++)newBoat(midX+40-i*22,S.z1+9,PI/2,i);
  label('סירות מנוע','Motor boats',midX-4,S.z1-6,PI,9);
  // ---------------- cars, buses and trucks (parked entries: the city's parking system spawns them when you are near)
  function cars(){const ids=Object.keys(CT).filter(id=>id!=='bus'&&id!=='truck'&&!CT[id].real&&(!CT[id].tw||/^(police|police2|taxi|swat)$/.test(id)));
    {const isN=id=>/^(il|c)_/.test(id),row=(R,dz)=>{let rx=midX+(R.length-1)*7/2;for(const id of R){parked.push({x:rx,z:CZ+dz,h:PI,id,show:1});label(CT[id].n||id,'',rx,CZ+dz-5.2,PI,5);rx-=7}},A=Object.keys(CT).filter(id=>CT[id].real);row(A.filter(id=>!isN(id)),16);row(A.filter(isN),33)}
    const n=ids.length+2;let cx2=midX+(n-1)*7.5/2+4;
    for(const id of ids){parked.push({x:cx2,z:CZ,h:PI,id,show:1});label(CT[id].n||id,id,cx2,CZ-5.2,PI,5);cx2-=7.5}
    cx2-=3;parked.push({x:cx2,z:CZ+2,h:PI,id:'bus',dress:c=>{try{dressBus(c,0)}catch(e){}},show:1});label('אוטובוס','Egged bus',cx2,CZ-7.5,PI,6);cx2-=10;
    parked.push({x:cx2,z:CZ+2,h:PI,id:'truck',col:'#1c4f8c',dress:c=>{try{dressTruck(c)}catch(e){}},show:1});label('משאית','Truck',cx2,CZ-7.5,PI,6)}
  window.SHOWCARS=cars;
  // spawn here only on the first load after this version (not in tests unless ?show)
  window.__SHOWSPAWN=()=>{try{const f=/[?&]show\b/.test(location.search);if(!f&&(location.hash==='#test'||localStorage.getItem('wc-show45')))return null;localStorage.setItem('wc-show45','1');
      window.__SHOWYAW=PI;setTimeout(()=>{try{toast('תצוגת כלי הרכב','כל כלי הרכב במשחק לפניכם · היכנסו לכל אחד עם F · הרמפה מזרחה מובילה לעיר · U חוזר לעיר',9)}catch(e){}},1200);
      return{x:midX,z:PZ}}catch(e){return null}};
  return{AV,midX,S,grp}})();
