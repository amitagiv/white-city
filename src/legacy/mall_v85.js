// ---------------------------------------------------------------- v85: inside קניון ההדרים. A two-level enclosed mall: entrance with a security
// check, a terrazzo concourse under a skylight, shop units on both sides behind glass fronts with lit brand signs (every real shop of B1267),
// an upper gallery with glass balustrades, an escalator pair and a glass lift, a coffee kiosk island, benches, palms and a directory board.
// Each shop unit is furnished by category; E at its door opens the full shop interior (ESHOP), whose door leads back into the mall.
/*@include src/classroom.js*//*@include src/decor.js*//*@include src/decorgen.js*//*@include src/decorroom.js*//*@include src/shopx.js*//*@include src/inplace.js*//*@include src/shophost.js*/
/*@include src/mall3.js*/
function MALL(K,R,D,V){V=V||{};const SH=(D.shops&&D.shops.length?D.shops:[{name:'חנות',cat:'office',bg:'#333',fg:'#fff',sub:''}]).filter((s,i,a)=>a.findIndex(q=>q.name===s.name)===i);
  const n=SH.length,per=Math.ceil(n/2),UW=7.2,UD=8,CW=5.5,H=8.4,GY=4.3,Z0=7,L=Z0+per*UW+9,XW=CW+UD;
  // shell: terrazzo floor, walls, skylight roof
  shell(K,-XW,XW,0,L,H,{floor:TX.terr,rep:3,wc:'#e9e5dc',ceil:'#efece6',noBase:true});
  B(K,4,.06,L-6,0,H-.05,L/2,'#eaf3ff',0,K.G);for(let z=4;z<L-3;z+=2.4)B(K,4.4,.12,.12,0,H-.12,z,'#9aa1a7');
  B(K,.12,.12,L-6,-2.1,H-.12,L/2,'#9aa1a7');B(K,.12,.12,L-6,2.1,H-.12,L/2,'#9aa1a7');
  // floor inlays: dark bands along the concourse
  for(const s of[-1,1])B(K,.3,.01,L-2,s*(CW-.6),.008,L/2,'#6d6a64');for(let z=Z0;z<L-6;z+=UW)B(K,2*CW-1.2,.01,.25,0,.008,z,'#6d6a64');
  // entrance: glass wall with doors, security table, guard
  for(const s of[-1,1])for(let q=0;q<2;q++){const w=(XW-3.2)/2-.3,c=s*(2.2+w/2+q*(w+.4));win(K,'z0',0,c,2.2,w,3.4)}
  B(K,3.4,.3,.14,0,2.9,.15,'#2f3236');SB(K,1.6,.9,.6,-2.6,.45,2.2,'#3a3d40');B(K,1.7,.05,.7,-2.6,.92,2.2,'#c9ced2');standNPC(K,-2.6,2.9,Math.PI);
  for(const s of[-1,1]){SB(K,.16,1.4,.4,s*1.4,.7,2.6,'#c9ced2');B(K,.1,1.3,.3,s*1.4,.7,2.6,'#5a6066',0,K.G)}
  // directory board
  {const c=document.createElement('canvas');c.width=512;c.height=1024;const g=c.getContext('2d');g.fillStyle='#1f6f4a';g.fillRect(0,0,512,1024);g.fillStyle='#fff';g.textAlign='center';g.font='bold 52px Arial';g.fillText('קניון ההדרים',256,80);g.font='24px Arial';g.fillText('מפת הקניון · קומת קרקע',256,120);
    g.textAlign='right';SH.forEach((s,i)=>{const y=180+i*(800/Math.max(1,n));g.fillStyle=s.bg;g.fillRect(452,y-24,40,32);g.fillStyle='#fff';g.font='bold 26px Arial';g.fillText((i+1)+'. '+s.name,436,y);g.globalAlpha=.7;g.font='18px Arial';g.fillText(s.sub||'',436,y+22);g.globalAlpha=1});
    const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;const m=new THREE.Mesh(new THREE.PlaneGeometry(1.1,2.2),new THREE.MeshBasicMaterial({map:t}));m.position.set(2.8,1.6,4.06);K.meshes.push(m);SB(K,1.3,2.8,.12,2.8,1.4,4,'#2f3236')}
  // upper gallery: slab, glass balustrade, upper shop fronts (decor)
  for(const s of[-1,1]){const x0=s*(CW-1.8),x1=s*XW,cx=(x0+x1)/2,w=Math.abs(x1-x0);B(K,w,.35,L-Z0+1,cx,GY,(L+Z0-1)/2,'#f4f2ee');solid(K,Math.min(x0,x1),Math.max(x0,x1),Z0-1,L,GY+.18,GY-.18);
    B(K,w,.02,L-Z0+1,cx,GY-.19,(L+Z0-1)/2,'#fff8e6',0,K.G);
    const gm=new THREE.Mesh(new THREE.BoxGeometry(.04,1.05,L-Z0+1),M.glass);gm.position.set(x0,GY+.7,(L+Z0-1)/2);K.meshes.push(gm);B(K,.08,.06,L-Z0+1,x0,GY+1.25,(L+Z0-1)/2,'#c9ced2');
    for(let z=Z0;z<L-1;z+=UW){const um=new THREE.Mesh(new THREE.BoxGeometry(.05,2.9,UW-.4),M.glass);um.position.set(s*CW,GY+1.75,z+UW/2);K.meshes.push(um);B(K,.1,.5,UW,s*CW,GY+3.4,z+UW/2,'#2f3236');B(K,.06,.06,UW,s*(CW-.02),GY+.2,z+UW/2,'#2f3236')}
    for(let z=Z0+2;z<L-2;z+=UW)CY(K,.22,.22,GY,s*(CW-2.1),GY/2,z,'#e6e1d6')}
  // shop units
  const acts=[];K.acts=acts;let sp=null;
  SH.forEach((sh,i)=>{const s=i%2?1:-1,k=Math.floor(i/2),z0=Z0+k*UW,zc=z0+UW/2,fx=s*CW,bx=s*XW,cx=(fx+bx)/2,ry=s>0?-Math.PI/2:Math.PI/2;
    // partitions and back wall
    wall(K,'x',z0,Math.min(fx,bx),Math.max(fx,bx),GY-.2,[],'#ece8e0');if(k===per-1||i>=n-2)wall(K,'x',z0+UW,Math.min(fx,bx),Math.max(fx,bx),GY-.2,[],'#ece8e0');
    floorP(K,Math.min(fx,bx),Math.max(fx,bx),z0+.1,z0+UW-.1,.006,sh.cat==='cafe'||sh.cat==='rest'||sh.cat==='bakery'?TX.parquet:TX.tile,1.5,sh.cat==='fashion'?'#f2efe9':null);
    // glass front with a 2.2 m opening in the middle
    for(const q of[-1,1]){const gw=(UW-2.4)/2-.1,gz=zc+q*(1.1+gw/2+.05);const m=new THREE.Mesh(new THREE.BoxGeometry(.05,3.3,gw),M.glass);m.position.set(fx,1.7,gz);K.meshes.push(m);solid(K,fx-.05,fx+.05,gz-gw/2,gz+gw/2,3.4);
      B(K,.1,3.5,.1,fx,1.75,zc+q*1.15,'#2f3236');B(K,.1,3.5,.1,fx,1.75,zc+q*(UW/2-.05),'#2f3236');B(K,.12,.12,gw,fx,.06,gz,'#2f3236')}
    B(K,.14,.5,UW,fx,3.6,zc,'#2f3236');
    // fascia sign in brand colours (both sides: concourse and inside)
    {const sw=Math.min(5.4,UW-1),t=signTex(sh.name,sh.bg,sh.fg,1024,170);const m=new THREE.Mesh(new THREE.PlaneGeometry(sw,.9),new THREE.MeshBasicMaterial({map:t}));m.position.set(fx-s*.09,3.6,zc);m.rotation.y=ry;K.meshes.push(m);B(K,.08,1.05,sw+.2,fx-s*.04,3.6,zc,sh.bg)}
    // blade sign
    {const t=signTex(sh.name,sh.bg,sh.fg,512,256);for(const q of[-1,1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(1.1,.55),new THREE.MeshBasicMaterial({map:t}));m.position.set(fx-s*1.2,3.05,z0+.5+q*.03);m.rotation.y=q>0?0:Math.PI;K.meshes.push(m)}B(K,.04,.04,1.3,fx-s*.65,3.36,z0+.5,'#2f3236')}
    // ceiling glow inside the unit
    B(K,UD-2,.04,1.2,cx,GY-.42,zc,'#fffaf0',0,K.G);
    MALLUNIT(K,R,sh,s,fx,bx,z0,zc,UW);
    const D2={k:'eshop',kind:'eshop',name:sh.name,sh,seed:Math.floor(R()*1e6)+i,tx:D.tx,tz:D.tz,nx:D.nx,nz:D.nz,y:D.y,x:D.x,z:D.z,ey:1};
    acts.push({x:fx-s*.7,z:zc,r:1.8,t:'כניסה: '+sh.name+(sh.sub?' · '+sh.sub:''),f:()=>enter(D2,{mall:D,ui:i})});
    if(V.at===i)sp=[fx-s*1.6,zc,s>0?-Math.PI/2:Math.PI/2]});
  // end court: escalators and the glass lift
  {const ze=L-6.5;for(const s of[-1,1]){const x=s*1.6,sl=Math.atan2(GY,6);B(K,1.2,.25,6.6,x,GY/2,ze-1,'#9aa1a7',0);K.L[K.L.length-1].m=TR(x,GY/2,ze-1,sl*(s>0?1:-1),0,0);
      for(const e of[-.62,.62]){B(K,.08,1,6.6,x+e,GY/2+.6,ze-1,'#c9ced2');K.L[K.L.length-1].m=TR(x+e,GY/2+.6,ze-1,sl*(s>0?1:-1),0,0)}
      for(let j=0;j<12;j++){const t=(j+.5)/12,zz=ze-1-3.1+t*6.2,yy=s>0?t*GY:(1-t)*GY;B(K,1,.05,.4,x,yy+.15,zz,'#5a6066')}solid(K,x-.75,x+.75,ze-4.5,ze+2.5,GY+.3)}
    const lm=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.1,H-.4,20,1,true),M.glass);lm.position.set(0,H/2,L-1.6);K.meshes.push(lm);CY(K,1.15,1.15,.2,0,.1,L-1.6,'#2f3236');CY(K,1.15,1.15,.2,0,GY,L-1.6,'#2f3236');solid(K,-1.1,1.1,L-2.7,L-.5,H);
    {const cab={y:0,d:1};const g=new THREE.Group();const fl=new THREE.Mesh(new THREE.CylinderGeometry(1,1,.12,18),new THREE.MeshStandardMaterial({color:C('#c9ced2'),metalness:.6,roughness:.3}));g.add(fl);g.position.set(0,.1,L-1.6);K.meshes.push(g);
      K.anim.push(dt=>{cab.y+=cab.d*dt*.8;if(cab.y>GY){cab.y=GY;cab.d=-1}if(cab.y<0){cab.y=0;cab.d=1}g.position.y=.1+cab.y})}}
  // concourse: coffee kiosk island, benches, palms
  {const zk=Z0+UW*Math.min(1.5,per/2);SB(K,3.2,1.05,1.6,0,.52,zk,'#6b4a2e');B(K,3.4,.06,1.8,0,1.08,zk,'#e8e4da');B(K,.6,.45,.4,-.8,1.32,zk,'#c0c4c8');B(K,3.6,.12,2.0,0,2.85,zk,'#1f6f4a');for(const[x,z]of[[-1.6,-.8],[1.6,-.8],[-1.6,.8],[1.6,.8]])CY(K,.04,.04,1.8,x,1.95,zk+z,'#2f3236');
    {const t=signTex('קפה הדרים','#1f6f4a','#ffffff',512,128);const m=new THREE.Mesh(new THREE.PlaneGeometry(1.8,.45),new THREE.MeshBasicMaterial({map:t}));m.position.set(0,3.15,zk-1.01);m.rotation.y=Math.PI;K.meshes.push(m);const m2=m.clone();m2.position.z=zk+1.01;m2.rotation.y=0;K.meshes.push(m2)}
    standNPC(K,.6,zk,Math.PI);for(const s of[-1,1]){const tz=zk+s*3.2;CY(K,.4,.4,.04,-2,.74,tz,'#e8e4da',16);CY(K,.03,.03,.72,-2,.37,tz,'#2c2f31',6);for(const u of[-.7,.7])SB(K,.42,.45,.42,-2+u,.23,tz,'#3d3a36');seatNPC(K,-2.7,tz,Math.PI/2)}}
  for(let z=Z0+UW*.5+3;z<L-9;z+=UW*1.5){for(const s of[-1,1]){SB(K,2,.45,.55,s*2.6,.23,z,'#8a6a4a');plant(K,s*2.6,z+2.2,1.6)}}
  CY(K,1.2,1.3,.7,0,.35,L-10,'#d9cfbd');CY(K,1,1,.05,0,.71,L-10,'#5b8fb0',20,K.G);solid(K,-1.3,1.3,L-11.3,L-8.7,.75);
  // shoppers
  const nw=Math.min(10,4+per);for(let k=0;k<nw;k++)walkNPC(K,-CW+1.4,Z0-2,CW-1.4,L-9);
  K.lights=[[0,H-1.2,L*.25],[0,H-1.2,L*.55],[0,H-1.2,L*.85]];K.bright=1;K.exit=[0,0];K.spawn=sp||[0,1.6,0];K.name='קניון ההדרים · '+n+' חנויות'}
// a quick fit-out of a shop unit by category (the full shop opens with E)
function MALLUNIT(K,R,sh,s,fx,bx,z0,zc,UW){const cat=sh.cat,ins=x=>fx+(bx-fx)*x,ry=s>0?-Math.PI/2:Math.PI/2,P=['#d62828','#f77f00','#fcbf49','#2a9d8f','#264653','#3a86ff','#ffffff','#6d597a','#e07a5f','#81b29a'],pk=a=>a[Math.floor(R()*a.length)%a.length];
  const counter=(x,z,w)=>{SB(K,.7,1.0,w,x,.5,z,sh.bg==='#ffffff'?'#3a3d40':sh.bg);B(K,.8,.05,w+.1,x,1.02,z,'#e8e4da')};
  const shelfRow=(x,z,len,ht)=>{SB(K,.5,ht,len,x,ht/2,z,'#e4e4e2');for(let y=.3;y<ht-.1;y+=.4)for(let q=-len/2+.15;q<len/2-.1;q+=.22)B(K,.42,.24,.16,x,y+.14,z+q,pk(P))};
  const rack=(x,z,len)=>{B(K,.04,1.5,.04,x,.75,z-len/2,'#9aa1a7');B(K,.04,1.5,.04,x,.75,z+len/2,'#9aa1a7');B(K,.04,.04,len,x,1.45,z,'#9aa1a7');for(let q=-len/2+.1;q<len/2-.05;q+=.13)B(K,.5,.75,.04,x,1.02,z+q,pk(['#1d3557','#e63946','#f1faee','#a8dadc','#2b2d42','#ffb703','#8d99ae','#f4acb7']));solid(K,x-.3,x+.3,z-len/2,z+len/2,1.5)};
  const table=(x,z)=>{CY(K,.38,.38,.04,x,.74,z,'#e8e4da',16);CY(K,.03,.03,.72,x,.37,z,'#2c2f31',6);for(const u of[-.6,.6])SB(K,.4,.45,.4,x,.23,z+u,'#3d3a36')};
  if(cat==='super'||cat==='deli'||cat==='pharm'||cat==='books'||cat==='photo'){for(const f of[.4,.7])shelfRow(ins(f),zc,UW-2.6,1.8);shelfRow(ins(.95),zc,UW-.6,2.2);counter(ins(.15),z0+1.1,1.6);standNPC(K,ins(.15)+s*.6,z0+1.1,-ry)}
  else if(cat==='fashion'){rack(ins(.35),zc-1.2,1.6);rack(ins(.35),zc+1.6,1.4);rack(ins(.7),zc,2.4);B(K,.06,2.2,UW-1,ins(.97),1.6,zc,'#d9d4cc');counter(ins(.85),z0+1,1.4);
    for(const q of[-1,1]){const x=fx-s*.0+s*1.0,z=zc+q*2.2;CY(K,.17,.13,.7,x,1.25,z,pk(['#c9ada7','#1d3557','#f4acb7']));CY(K,.02,.02,.9,x,.45,z,'#9aa1a7',6);K.L.push({g:new THREE.SphereGeometry(.11,10,8),m:T_(x,1.73,z),c:C('#f1ede6')})}}
  else if(cat==='cafe'||cat==='rest'||cat==='pizza'||cat==='bakery'||cat==='grill'||cat==='bar'){counter(ins(.8),zc,UW-2.4);B(K,.5,.6,.4,ins(.9),1.35,zc-1,'#c0c4c8');B(K,.08,1.6,UW-1,ins(.98),2.0,zc,'#5a4636');for(const z of[zc-2,zc+.4,zc+2.3])table(ins(.35),z);seatNPC(K,ins(.35),zc+.4+.6,Math.PI);standNPC(K,ins(.9),zc+.6,s>0?Math.PI/2:-Math.PI/2)}
  else if(cat==='cinema'){counter(ins(.3),zc,3);for(const q of[-1,1])B(K,.06,1.6,1.1,ins(.95),1.6,zc+q*1.6,pk(['#0b3d91','#d9822b','#7b1e1e']));B(K,.5,1.6,.5,ins(.6),.8,zc-2.4,'#e63946')}
  else if(cat==='gym'){for(const q of[-2,0,2]){SB(K,1.6,.4,.7,ins(.6),.2,zc+q,'#2b2d31');B(K,.1,1.2,.6,ins(.6)+s*.75,.9,zc+q,'#2b2d31')}counter(ins(.15),z0+1,1.4)}
  else if(cat==='barber'){for(const q of[-1.6,0,1.6]){SB(K,.6,.9,.6,ins(.85),.45,zc+q,'#1b1b1b');B(K,.04,1,.7,ins(.98),1.6,zc+q,'#cfe3ee',0,K.G)}counter(ins(.2),z0+1,1.2)}
  else if(cat==='laundry'){for(let q=-2.4;q<=2.4;q+=1.2){SB(K,.7,.9,.7,ins(.92),.45,zc+q,'#f1f1f1');CY(K,.25,.25,.03,ins(.92)-s*.36,.5,zc+q,'#5a6066',16);K.L[K.L.length-1].m=TR(ins(.92)-s*.36,.5,zc+q,0,0,Math.PI/2)}counter(ins(.3),zc,1.6)}
  else{for(const q of[-1.5,1.5]){SB(K,1.4,.75,.8,ins(.55),.38,zc+q,'#d7ccb9');SB(K,.45,.9,.45,ins(.55)+s*.7,.45,zc+q,'#2f3236')}counter(ins(.15),zc,1.6);standNPC(K,ins(.55)+s*.75,zc+1.5,-ry)}}
