/* ---------- city buses in the liveries of Israel's real operators, and box trucks ---------- */
const BUSOPS=[
  {k:'egged',name:'אגד',base:'#eef0ef',low:'#0b6b3a',sw1:'#0b6b3a',sw2:'#7cc242',txt:'#0b6b3a'},   // silver-white with Egged green and a light-green sweep
  {k:'dan',name:'דן',base:'#f4f5f6',low:'#1b3f8f',sw1:'#1b3f8f',sw2:'#2fa3dd',txt:'#1b3f8f'},       // white and Dan blue
  {k:'kavim',name:'קווים',base:'#d9dcdf',low:'#7d8389',sw1:'#1f5fa9',sw2:'#7d8389',txt:'#1f5fa9'}];  // grey and blue
const BUSROUTES=[['5','תחנה מרכזית'],['18','נמל תל אביב'],['25','רידינג'],['61','עזריאלי'],['72','קריית שאול'],['125','ירושלים'],['405','ירושלים מרכזית'],['1','אוניברסיטה'],['89','בת ים']];
const BUSTEX={};
function busSideTex(op,flip){const key=op.k+(flip?'r':'l');if(BUSTEX[key])return BUSTEX[key];const c=document.createElement('canvas');c.width=2048;c.height=512;const g=c.getContext('2d'),W=2048,H=512;
  // y maps 0.4 m (bottom, canvas y=512) .. 3.15 m (top, y=0); windows band 1.28..2.95 m stays transparent
  const Y=m=>H-(m-.4)/2.75*H;g.clearRect(0,0,W,H);
  g.fillStyle=op.low;g.fillRect(0,Y(1.05),W,Y(.4)-Y(1.05));
  // the sweep: a wave from the low band up toward the rear
  const wave=(col,off,th)=>{g.fillStyle=col;g.beginPath();g.moveTo(0,Y(1.05+off));for(let x=0;x<=W;x+=16){const t=x/W,y=1.05+off+.15*Math.sin(t*PI*1.2-.3)+(flip?(1-t):t)*.05;g.lineTo(x,Y(y))}for(let x=W;x>=0;x-=16){const t=x/W,y=1.05+off+th+.15*Math.sin(t*PI*1.2-.3)+(flip?(1-t):t)*.05;g.lineTo(x,Y(y))}g.closePath();g.fill()};
  wave(op.sw1,.0,.1);wave(op.sw2,.13,.06);
  g.fillStyle=op.base;g.fillRect(0,Y(3.15),W,Y(2.95)-Y(3.15));
  g.save();g.font='bold 120px Arial';g.fillStyle=op.txt;g.textBaseline='middle';const tx=flip?W*.62:W*.18;g.fillText(op.name,tx,Y(1.18)-40);g.restore();
  g.fillStyle='#ffffff';g.font='bold 46px Arial';g.fillText(String(1000+Math.floor(Math.random()*8000)),flip?W*.08:W*.86,Y(.72));
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return BUSTEX[key]=t}
function ledTex(route){const c=document.createElement('canvas');c.width=512;c.height=64;const g=c.getContext('2d');g.fillStyle='#0b0b0b';g.fillRect(0,0,512,64);g.fillStyle='#ffb400';g.font='bold 44px Arial';g.textBaseline='middle';g.textAlign='left';g.fillText(route[0],14,34);g.textAlign='right';g.fillText(route[1],498,34);
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t}
const TRUCKCOL=['#f2f2ef','#d9d9d4','#1c4f8c','#b3261e','#f1c40f'];const EMPTYG=new THREE.BufferGeometry();
function stripCar(c){for(const n of['mB','mT','mC','mL','mD','mR','mG','mLs','mI','mP','swm'])if(c[n])c[n].geometry=EMPTYG;c.custom=true}
const VMAT={glass:new THREE.MeshPhysicalMaterial({color:C('#10181d'),roughness:.04,metalness:.2,clearcoat:1,envMapIntensity:1.6}),dark:new THREE.MeshStandardMaterial({color:C('#17191b'),roughness:.7}),
  chrome:new THREE.MeshStandardMaterial({color:C('#c9ccce'),roughness:.2,metalness:.9}),head:new THREE.MeshStandardMaterial({color:C('#f4f6f2'),roughness:.1,metalness:.3,emissive:C('#fff4d8'),emissiveIntensity:.15}),tail:new THREE.MeshStandardMaterial({color:C('#8c0e10'),roughness:.2,emissive:C('#ff1a10'),emissiveIntensity:.25})};XENV.push(VMAT.glass,VMAT.chrome,VMAT.head);
function paintMat(col){const m=new THREE.MeshPhysicalMaterial({color:C(col),roughness:.3,metalness:.05,clearcoat:.9,clearcoatRoughness:.05,envMapIntensity:1});XENV.push(m);return m}
function winTex(L,doors){const c=document.createElement('canvas');c.width=2048;c.height=256;const g=c.getContext('2d');g.fillStyle='#0e161b';g.fillRect(0,0,2048,256);
  const gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'rgba(120,150,170,.25)');gr.addColorStop(.5,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(0,0,0,.2)');g.fillStyle=gr;g.fillRect(0,0,2048,256);
  g.fillStyle='#1d2124';for(let z=0;z<L;z+=1.45){const x=z/L*2048;g.fillRect(x-7,0,14,256)}g.fillRect(0,0,2048,10);g.fillRect(0,246,2048,10);
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t}
function dressBus0(c,oi){const op=BUSOPS[oi%BUSOPS.length],t=c.t,L=t.L,W=t.W,hw=W/2;c.op=op;stripCar(c);const B=c.b,wz=t.wb/2,body=paintMat(op.base),low=paintMat(op.low);
  const add=(g,m,x,y,z,ry,sh)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);if(ry)o.rotation.y=ry;o.castShadow=sh!==false;o.receiveShadow=true;B.add(o);return o};
  add(rbox(W-.17,2.1-.17,L,.14,2),body,0,2.0,0);
  for(const[z0,z1]of[[wz+.62,L/2],[-wz+.62,wz-.62],[-L/2,-wz-.62]])add(new THREE.BoxGeometry(W,.62,z1-z0),low,0,.66,(z0+z1)/2);
  for(const s of[1,-1])for(const z of[wz,-wz])add(new THREE.BoxGeometry(.06,.62,1.24),VMAT.dark,s*(hw-.05),.66,z,0,false);
  const wt=winTex(L-.9);for(const s of[1,-1]){const m=add(new THREE.PlaneGeometry(L-.9,1.5),new THREE.MeshPhysicalMaterial({map:wt,roughness:.05,metalness:.2,clearcoat:1,envMapIntensity:1.5}),s*(hw+.004),2.1,-.15,s*PI/2,false)}
  for(const s of[1,-1]){const m=add(new THREE.PlaneGeometry(L-.05,2.72),new THREE.MeshStandardMaterial({map:busSideTex(op,s<0),transparent:true,roughness:.35,metalness:.05,polygonOffset:true,polygonOffsetFactor:-3,depthWrite:false}),s*(hw+.01),.35+1.36,0,s*PI/2,false)}
  // doors on the kerb side (front and middle): glazed, full height
  for(const z of[L/2-1.05,-.2]){add(new THREE.PlaneGeometry(1.15,2.35),VMAT.glass,-(hw+.016),1.6,z,-PI/2,false);add(new THREE.BoxGeometry(.03,2.4,.05),VMAT.dark,-(hw+.02),1.6,z,0,false)}
  // front: big raked windscreen, operator-colour bumper, headlights; rear: window, lights, grille
  {const g=new THREE.PlaneGeometry(W-.18,1.85);const m=add(g,VMAT.glass,0,1.98,L/2+.02,0,false);m.rotation.x=-.05}
  add(new THREE.BoxGeometry(W-.06,.42,.12),low,0,.6,L/2+.02);for(const s of[1,-1])add(new THREE.BoxGeometry(.42,.16,.06),VMAT.head,s*(hw-.4),.92,L/2+.06,0,false);
  add(new THREE.PlaneGeometry(W-.5,.8),VMAT.glass,0,2.4,-L/2-.02,PI,false);for(const s of[1,-1])add(new THREE.BoxGeometry(.2,.6,.06),VMAT.tail,s*(hw-.18),1.2,-L/2-.05,0,false);add(new THREE.BoxGeometry(W-.9,.5,.04),VMAT.dark,0,1.3,-L/2-.03,0,false);
  for(const s of[1,-1]){add(new THREE.BoxGeometry(.05,.05,.55),VMAT.dark,s*(hw+.25),2.55,L/2-.15,0,false);add(new THREE.BoxGeometry(.08,.42,.22),VMAT.dark,s*(hw+.5),2.35,L/2-.42,0,false)}
  const r=BUSROUTES[Math.floor(Math.random()*BUSROUTES.length)];add(new THREE.PlaneGeometry(2.0,.26),new THREE.MeshBasicMaterial({map:ledTex(r),toneMapped:false}),0,2.86,L/2+.035,0,false);
  add(new THREE.PlaneGeometry(.8,.24),new THREE.MeshBasicMaterial({map:ledTex([r[0],'']),toneMapped:false}),0,2.86,-L/2-.035,PI,false);
  add(new THREE.BoxGeometry(1.7,.28,3.2),new THREE.MeshStandardMaterial({color:C('#e6e8e8'),roughness:.5}),0,3.19,1.2);}
function dressTruck(c){const t=c.t,L=t.L,W=t.W,hw=W/2,B=c.b,col=c.col||'#1c4f8c',wz=t.wb/2;stripCar(c);const cab=paintMat(col),boxM=paintMat(pick(['#f4f4f1','#ececea','#dfe3e6']));
  const add=(g,m,x,y,z,ry,sh)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);if(ry)o.rotation.y=ry;o.castShadow=sh!==false;o.receiveShadow=true;B.add(o);return o};
  const z0=1.55,z1=L/2;add(rbox(W-.19,1.75-.19,z1-z0,.16,2),cab,0,1.88,(z0+z1)/2);add(new THREE.BoxGeometry(W,.5,z1-z0),cab,0,.78,(z0+z1)/2);
  add(new THREE.PlaneGeometry(W-.24,.95),VMAT.glass,0,2.15,z1+.02,0,false);for(const s of[1,-1]){add(new THREE.PlaneGeometry(1.25,.85),VMAT.glass,s*(hw+.01),2.15,(z0+z1)/2+.05,s*PI/2,false);add(new THREE.BoxGeometry(.08,.4,.2),VMAT.dark,s*(hw+.35),2.25,z1-.25,0,false)}
  add(new THREE.BoxGeometry(W-.3,.36,.1),VMAT.dark,0,.95,z1+.02);for(const s of[1,-1])add(new THREE.BoxGeometry(.36,.16,.05),VMAT.head,s*(hw-.35),1.25,z1+.05,0,false);
  const L0=-L/2+.05,L1=1.42;add(new THREE.BoxGeometry(W+.04,2.45,L1-L0),boxM,0,1.15+1.225,(L0+L1)/2);
  const cv=document.createElement('canvas');cv.width=1024;cv.height=256;const g=cv.getContext('2d');g.fillStyle=pick(['#1c4f8c','#b3261e','#2e7d32','#e67e22']);g.fillRect(0,170,1024,40);g.font='bold 92px Arial';g.fillStyle='#1b1d20';g.textBaseline='middle';g.fillText(pick(['הובלות והפצה','שליחויות עד הבית','קירור ומזון','חומרי בניין']),40,90);
  const tx=new THREE.CanvasTexture(cv);tx.encoding=THREE.sRGBEncoding;for(const s of[1,-1])add(new THREE.PlaneGeometry(L1-L0-.3,2.1),new THREE.MeshStandardMaterial({map:tx,transparent:true,roughness:.5,polygonOffset:true,polygonOffsetFactor:-2}),s*(hw+.03),2.4,(L0+L1)/2,s*PI/2,false);
  add(new THREE.PlaneGeometry(W-.1,2.35),new THREE.MeshStandardMaterial({color:C('#b9bcbf'),roughness:.45,metalness:.4}),0,2.38,L0-.025,PI,false);for(const s of[1,-1])add(new THREE.BoxGeometry(.18,.3,.05),VMAT.tail,s*(hw-.2),.9,L0-.04,0,false);
  add(new THREE.BoxGeometry(W-.5,.25,L-.6),VMAT.dark,0,.66,0);for(const s of[1,-1])for(const[a,b2]of[[L0,-wz-.6],[-wz+.6,z0]])add(new THREE.BoxGeometry(.05,.35,b2-a),VMAT.dark,s*(hw-.05),.85,(a+b2)/2,0,false)}
/*@include src/bus2.js*/
/*@include src/seats.js*/
window.__spawnBus=(id,x,z,h,oi)=>{const c=newCar(id,x,z,h,id==='truck'?{col:'#1c4f8c'}:{});if(id==='bus')dressBus(c,oi||0);if(id==='truck')dressTruck(c);return c};
