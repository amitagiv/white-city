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
/* v152: trucks. Near the camera the modelled truck (www/models/truck_*.glb through RCAR) is drawn: box truck with tail-lift, tipper with sand, garbage
   truck, flatbed with a crane. What is built here is the simple body for far away, in the same shape and colours, plus the sign on the box, the
   number plate and the twin rear wheels. Made-up company names, no logos. */
const TKS=[['truck_box',44],['truck_tip',18],['truck_bin',12],['truck_flat',26]],TKC={truck_box:['#f2f2ef','#f2f2ef','#e4e6e6','#1c4f8c','#b3261e'],truck_tip:['#d9a520','#f0f0ec','#c2501c','#2d5e94'],truck_bin:['#f2f2ef'],truck_flat:['#f2f2ef','#b3261e','#2a5a94','#d9a520']};
const TKN=[['קירור השרון','הובלת מזון בקירור','#1b6fb3'],['משלוחי המושבה','מהמחסן עד הבית','#c9571a'],['פירות וירקות הפרדס','טרי כל בוקר','#3b8b34'],['הובלות אלון ובניו','דירות · משרדים · מנוף','#a3271f'],['מאפיית לב השרון','לחם חם כל יום','#9a5b1c']];
const TKT={};
function tkSign(i,kind){const k=kind+i;if(TKT[k])return TKT[k];const c=document.createElement('canvas');c.width=1024;c.height=kind==='truck_bin'?410:328;const g=c.getContext('2d'),W=1024,H=c.height;g.clearRect(0,0,W,H);g.direction='rtl';g.textAlign='center';g.textBaseline='middle';
  if(kind==='truck_bin'){g.fillStyle='#2f7d3a';g.font='bold 118px Arial';g.fillText('שומרים על ניקיון',W/2,H*.34,W-60);g.font='bold 64px Arial';g.fillText('פינוי אשפה ומיחזור',W/2,H*.62,W-120);g.lineWidth=9;g.strokeStyle='#2f7d3a';g.beginPath();g.moveTo(130,H*.84);g.quadraticCurveTo(W/2,H*.74,W-130,H*.86);g.stroke()}
  else{const[n,s,col]=TKN[i%TKN.length];g.fillStyle=col;g.beginPath();g.moveTo(0,H);g.lineTo(0,H*.86);g.bezierCurveTo(W*.3,H*.62,W*.55,H*1.02,W,H*.72);g.lineTo(W,H);g.fill();g.globalAlpha=.35;g.beginPath();g.moveTo(0,H*.84);g.bezierCurveTo(W*.3,H*.58,W*.55,H*.98,W,H*.66);g.lineTo(W,H*.71);g.bezierCurveTo(W*.55,H*1.01,W*.3,H*.61,0,H*.87);g.fill();g.globalAlpha=1;g.fillStyle=col;g.font='bold 104px Arial';g.fillText(n,W/2,H*.27,W-90);g.fillStyle='#3a3d42';g.font='52px Arial';g.fillText(s,W/2,H*.53,W-160)}
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return TKT[k]=new THREE.MeshStandardMaterial({map:t,transparent:true,roughness:.42,polygonOffset:true,polygonOffsetFactor:-2,depthWrite:false})}
const TKG={};
function dressTruck(c,kind){const t=c.t,L=t.L,hw=1.23,B=c.b,wz=t.wb/2;let k=kind;if(!k){let r=Math.random()*100;for(const q of TKS){k=q[0];r-=q[1];if(r<0)break}}
  c._tk=k;c._tkPl=c.mP&&c.mP.material;if(k!=='truck_box'||!c.col||Math.random()<.7)c.col=pick(TKC[k]);const si=Math.floor(Math.random()*TKN.length);stripCar(c);c._tkO=[];if(k==='truck_box'||k==='truck_bin')c._tkSign=tkSign(k==='truck_bin'?0:si,k);
  // far body: one vertex-coloured mesh per kind and colour
  const key=k+c.col;if(!TKG[key]){const cb=C(c.col),dk=C('#191b1d'),gl=C('#1a2126'),bx=(w,h,d,x,y,z,col)=>({g:new THREE.BoxGeometry(w,h,d),m:new THREE.Matrix4().makeTranslation(x,y,z),c:col}),P=[bx(2.3,1.75,1.9,0,1.85,2.82,cb),bx(2.26,.6,.95,0,.68,3.3,cb),bx(2.06,.92,.03,0,2.0,3.79,gl),bx(2.32,.78,1.15,0,1.98,2.82,gl),bx(.95,.3,6.6,0,.86,-.45,dk),bx(2.2,.14,.1,0,.5,-3.7,C('#c9ccce'))];
    if(k==='truck_box')P.push(bx(2.46,2.36,5.28,0,2.28,-1.12,C('#f1f1ee')),bx(2.0,.55,1.1,0,3.0,2.5,cb));
    else if(k==='truck_tip')P.push(bx(2.46,.86,5.1,0,1.62,-1.12,C('#c98a1e')),bx(2.2,.2,4.4,0,2.1,-1.12,C('#c6a876')),bx(2.46,1.5,.06,0,1.92,1.44,C('#c98a1e')));
    else if(k==='truck_bin')P.push(bx(2.44,2.3,5.2,0,2.2,-1.1,C('#f0f1ee')),bx(2.47,.3,3.6,0,1.22,-.36,C('#2f7d3a')),bx(1.9,.7,.05,0,1.5,-3.72,dk));
    else P.push(bx(2.46,.45,4.38,0,1.32,-1.57,C('#bfc3c6')),bx(2.2,.9,2.2,0,1.75,-2.42,C('#99968f')),bx(.4,1.3,.4,0,1.9,1.18,C('#d9531e')));
    const g=merge(P.map(q=>({g:q.g,m:q.m,c:q.c})));TKG[key]=g}
  const o=new THREE.Mesh(TKG[key],dressTruck.m||(dressTruck.m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5})));o.castShadow=o.receiveShadow=true;B.add(o);c._tkO.push(o);
  // twin rear wheels: a second pair of tyres inside the outer ones
  if(c.wR&&c.wR.children[0]&&!c._tw){c._tw=1;const a=c.wR.children[0],m=new THREE.Mesh(a.geometry,a.material);m.scale.x=.70;m.castShadow=true;c.wR.add(m)}}
/*@include src/bus2.js*/
/*@include src/seats.js*/
window.__spawnBus=(id,x,z,h,oi)=>{const c=newCar(id,x,z,h,id==='truck'?{col:'#1c4f8c'}:{});if(id==='bus')dressBus(c,oi||0);if(id==='truck')dressTruck(c,typeof oi==='string'?oi:null);return c};
