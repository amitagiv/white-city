/* ---------- far cities: חיפה (port with container cranes and a ship, the lower town, Hadar on the slope, Carmel centre on top, an airport)
   and אילת (hotels on the Red Sea beach, the marina, a desert town under red granite mountains, an airport) ---------- */
const CLANES=[];
const CITYZ=[];       // name boxes
function cityTerrain(X0,X1,Z0,Z1,st,pal){const nx=Math.round((X1-X0)/st),nz=Math.round((Z1-Z0)/st),g=new THREE.PlaneGeometry(X1-X0,Z1-Z0,nx,nz);g.rotateX(-PI/2);
  const p=g.attributes.position,col=new Float32Array(p.count*3),uv=g.attributes.uv;
  for(let k=0;k<p.count;k++){const x=p.getX(k)+(X0+X1)/2,z=p.getZ(k)+(Z0+Z1)/2;let y=cityY(x,z);if(y===null)y=-4;p.setXYZ(k,x,Math.max(y,-9),z);uv.setXY(k,x/8,z/8);const c=pal(x,z,y);col.set([c.r,c.g,c.b],k*3)}
  g.setAttribute('color',new THREE.BufferAttribute(col,3));g.computeVertexNormals();const m=new THREE.Mesh(g,weather(vc({map:gSand.map,normalMap:gGrass.normalMap,roughness:.95}),3));m.receiveShadow=true;scene.add(m)}
const cyBase=(x,z,w,d)=>Math.min(SG(x-w/2,z-d/2),SG(x+w/2,z-d/2),SG(x-w/2,z+d/2),SG(x+w/2,z+d/2))-.12;
function cBuild(x,z,w,d,fl,st,tint){building(x,z,w,d,fl,st,tint,{square:true,base:cyBase(x,z,w,d)})}
function cFill(x0,x1,z0,z1,fl,pick){const W=x1-x0,D=z1-z0,dd=Math.min(13,Math.max(9,Math.min(W,D)/2-1));
  const put=(cx,cz,w,d)=>{const[st,tint]=pick();cBuild(cx,cz,w,d,fl[0]+Math.floor(sr()*(fl[1]-fl[0]+1)),st,tint)};
  for(const side of(D<2*dd+2?[0]:[0,1])){let x=x0;while(x<x1-8){const w=Math.min(x1-x,srr(12,18));if(w<8)break;const d=Math.min(dd,srr(10,13),D);put(x+w/2,side?z1-d/2:z0+d/2,w-.6,d);x+=w}}
  if(D>2*dd+9)for(const side of[0,1]){let z=z0+dd+.6;while(z<z1-dd-8){const w=Math.min(z1-dd-.6-z,srr(12,16));if(w<8)break;const d=Math.min(dd,srr(10,13),W/2);put(side?x1-d/2:x0+d/2,z+w/2,d,w-.6);z+=w}}return dd}
function grid(XL,ZL,xr,zr){for(const z of ZL)for(const[a,b]of gaps(XL,xr[0],xr[1]))hStreet([[a,z],[b,z]],10);for(const x of XL)for(const[a,b]of gaps(ZL,zr[0],zr[1]))hStreet([[x,a],[x,b]],10);for(const x of XL)for(const z of ZL)hPatch(x,z,10)}
function runway(x0,x1,z0,z1,along){const W_=C('#f4f4ef');const o=hRoad.p.length/3;
  for(const[a,c]of[[0,0],[1,0],[0,1],[1,1]]){const x=x0+(x1-x0)*a,z=z0+(z1-z0)*c;hRoad.v(x,SG(x,z)+.06,z,W_,x/10,z/10)}hRoad.i.push(o,o+2,o+1,o+1,o+2,o+3);
  const cx=(x0+x1)/2,cz=(z0+z1)/2;if(along==='x'){line([[x0+40,cz],[x1-40,cz]],0,.9,W_,30,20,.08);line([[x0+3,cz],[x1-3,cz]],13.5,.6,W_,0,0,.08);line([[x0+3,cz],[x1-3,cz]],-13.5,.6,W_,0,0,.08);for(const e of[x0+8,x1-38])for(let k=0;k<6;k++)for(const s of[-1,1])line([[e,cz+s*(2.5+k*1.9)],[e+30,cz+s*(2.5+k*1.9)]],0,.9,W_,0,0,.08)}
  else{line([[cx,z0+40],[cx,z1-40]],0,.9,W_,30,20,.08);line([[cx,z0+3],[cx,z1-3]],13.5,.6,W_,0,0,.08);line([[cx,z0+3],[cx,z1-3]],-13.5,.6,W_,0,0,.08);for(const e of[z0+8,z1-38])for(let k=0;k<6;k++)for(const s of[-1,1])line([[cx+s*(2.5+k*1.9),e],[cx+s*(2.5+k*1.9),e+30]],0,.9,W_,0,0,.08)}}
function apron(x0,x1,z0,z1){const o=hRoad.p.length/3,c=C('#d9d6cf');for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]]){const x=a?x1:x0,z=b?z1:z0;hRoad.v(x,SG(x,z)+.055,z,c,x/10,z/10)}hRoad.i.push(o,o+2,o+1,o+1,o+2,o+3);
  line([[x0+2,(z0+z1)/2],[x1-2,(z0+z1)/2]],0,.25,C('#e8c547'),0,0,.09)}
const corrTex=tex(256,256,(g,w,h)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=8){g.fillStyle='rgba(0,0,0,.18)';g.fillRect(x,0,3,h);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(x+4,0,2,h)}g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=4;g.strokeRect(2,2,w-4,h-4)},true);
const corrMat=new THREE.MeshStandardMaterial({map:corrTex,vertexColors:true,roughness:.6,metalness:.3});
// ============================================================ חיפה
{const pal=(x,z,y)=>{const o=Math.max(hfCoastN(x)-z,hfCoastW(z)-x,x-1000,z+2330);if(o>-8)return C(o>0?'#a99368':'#e1cf9f');if(z<-2962)return C('#b7b2a6');const n=.5+.5*Math.sin(x*.05)*Math.cos(z*.043);return C('#6f8a48').lerp(C('#8a8a5a'),n*.6).lerp(C('#b1a68c'),y>96?.15:0)};
  cityTerrain(100,1040,-3220,-2280,3,pal);if(!window.__ULTRA){
  // airport: runway along the bay, a small terminal, a helipad
  runway(400,985,-3058,-3024,'x');apron(930,990,-3088,-3060);
  cBuild(966,-3006,30,14,2,4,spick(tintO));
  // port: quay, container yard, gantry cranes, a container ship
  {const b=new GB(),cols=['#c0392b','#1f5fa9','#2e7d4a','#e0a526','#7b8794','#d35400','#3f4a56','#8e44ad','#16a085'];
   for(let x=192;x<378;x+=6.4)for(let z=-3080;z<-3002;z+=2.9){if(Math.abs(z+3041)<5)continue;const n=1+Math.floor(sr()*4);for(let k=0;k<n;k++)boxW(b,x,x+6.0,.12+k*2.6,.12+(k+1)*2.6-.04,z,z+2.44,C(spick(cols)),6)}
   const cm=new THREE.Mesh(geoN(b),corrMat);cm.castShadow=cm.receiveShadow=true;scene.add(cm);solidBox(285,-3041,186,78,11)}
  {const L=[],CR=['#c8102e','#f2f2ee'];for(const x of[215,262,309,356]){const z=-3086,c=C(CR[0]),w=C(CR[1]);
     for(const[dx,dz]of[[-8,-6],[8,-6],[-8,10],[8,10]])L.push({g:new THREE.BoxGeometry(1.1,32,1.1),m:T_(x+dx,16,z+dz),c});
     L.push({g:new THREE.BoxGeometry(18,2,1.2),m:T_(x,30,z-6),c},{g:new THREE.BoxGeometry(18,2,1.2),m:T_(x,30,z+10),c},{g:new THREE.BoxGeometry(2,2.4,70),m:T_(x-3,34,z-18),c:w},{g:new THREE.BoxGeometry(2,2.4,70),m:T_(x+3,34,z-18),c:w},
       {g:new THREE.BoxGeometry(8,4,7),m:T_(x,37,z+8),c:w},{g:new THREE.BoxGeometry(3,2.4,3),m:T_(x,31.5,z-26),c:C('#2b2d30')},{g:new THREE.BoxGeometry(.15,22,.15),m:T_(x,20,z-26),c:C('#222')});
     for(const s of[-1,1])L.push({g:new THREE.BoxGeometry(.3,14,.3),m:TR(x+s*3,41,z+6,0,0,0),c:w});solidCirc(x-8,z-6,.6,32);solidCirc(x+8,z-6,.6,32);solidCirc(x-8,z+10,.6,32);solidCirc(x+8,z+10,.6,32)}
   // the ship: hull, containers on deck, bridge
   const sx=290,sz=-3124;L.push({g:new THREE.BoxGeometry(120,9,22),m:T_(sx,-1.5,sz),c:C('#1d2b3c')},{g:new THREE.BoxGeometry(120,1.4,22.2),m:T_(sx,-4.6,sz),c:C('#9b2a22')},{g:new THREE.CylinderGeometry(11,11,9,24,1,false,0,PI),m:TR(sx+60,-1.5,sz,0,PI/2,0),c:C('#1d2b3c')},
     {g:new THREE.BoxGeometry(14,14,20),m:T_(sx-48,10,sz),c:C('#f2f2ee')},{g:new THREE.BoxGeometry(15,2,22),m:T_(sx-48,16.5,sz),c:C('#e9e9e4')},{g:new THREE.BoxGeometry(3,6,3),m:T_(sx-52,20,sz),c:C('#c8102e')});
   for(let x=sx-38;x<sx+52;x+=6.6)for(let k=0;k<3;k++)for(let z=sz-9;z<sz+9;z+=2.6)L.push({g:new THREE.BoxGeometry(6.1,2.55,2.4),m:T_(x,4.3+k*2.6,z),c:C(spick(['#c0392b','#1f5fa9','#2e7d4a','#e0a526','#7b8794']))});
   const m=new THREE.Mesh(merge(L),vc({roughness:.55,metalness:.3}));m.castShadow=m.receiveShadow=true;scene.add(m);solidBox(sx,sz,124,22,22)}
  // the lower town (street along the bay) and Hadar on the slope
  hStreet([[395,-2990],[945,-2990]],10);CLANES.push([[400,-2990],[940,-2990]]);
  tower(420,-3010,18,12,22,{base:0,v:2});DOORS.push({x:420,z:-3010,w:18,d:12,y:.15,floors:22,style:2,kind:'office'});
  for(let x=434;x<945;){const w=srr(12,18);if(x+w>945)break;cBuild(x+w/2,-3010.5,w-.6,11,3+Math.floor(sr()*4),sr()<.5?1:0,spick(tintB));x+=w}
  for(let z=-2945;z<-2730;z+=38)for(let x=300+sr()*12;x<930;){const w=srr(12,17),d=11,fl=3+Math.floor(sr()*4);cBuild(x+w/2,z,w-.6,d,fl,sr()<.55?1:0,sr()<.3?spick(tintJ):spick(tintB));x+=w+srr(2,7)}
  // Carmel centre on top: a street grid with mid-rise blocks and towers
  const XL=[320,400,480,560,640,720,800,880,960],ZL=[-2660,-2580,-2500,-2420];grid(XL,ZL,[300,990],[-2690,-2360]);
  for(let i=0;i<XL.length-1;i++)for(let j=0;j<ZL.length-1;j++){const x0=XL[i]+8,x1=XL[i+1]-8,z0=ZL[j]+8,z1=ZL[j+1]-8,cx=(x0+x1)/2,cz=(z0+z1)/2;const dd=cFill(x0,x1,z0,z1,[4,8],()=>[sr()<.5?0:1,spick(tintB)]);
    if(sr()<.45){const tw=18,fl=16+Math.floor(sr()*16);tower(cx,cz,tw,tw,fl,{base:cyBase(cx,cz,tw,tw)});DOORS.push({x:cx,z:cz,w:tw,d:tw,y:SG(cx,cz)+.03,floors:fl,style:2,kind:'home'})}else for(let k=0;k<5;k++)trees.push([x0+dd+3+sr()*(x1-x0-2*dd-6),z0+dd+3+sr()*(z1-z0-2*dd-6),srr(.8,1.2)])}
  CLANES.push([[320,-2660],[960,-2660]],[[320,-2500],[960,-2500]],[[560,-2690],[560,-2360]]);
  for(let k=0;k<180;k++){const x=180+sr()*800,z=-2950+sr()*230;const y=SG(x,z);if(y<2||y>98)continue;trees.push([x,z,srr(.7,1.1)])}
  CITYZ.push({x0:100,x1:1040,z0:-3220,z1:-2280,f:(x,z)=>x<385&&z<-2995?'חיפה · הנמל':z<-3020&&x>385?'שדה התעופה חיפה':z<-2962?'חיפה · העיר התחתונה':z<-2700?'חיפה · הדר':'חיפה · מרכז הכרמל'})}}
// ============================================================ אילת
{const pal=(x,z,y)=>{const o=Math.max(z-elCoastS(x),EL.x0-x,x-1110,EL.z0-z);if(x>700&&x<752&&z>4358)return C('#a99368');if(o>-12)return C(o>0?'#b79f6e':'#ead8a8');if(y>3){const n=.5+.5*Math.sin(x*.09+z*.05);return C('#9c5a3c').lerp(C('#c48a5c'),n).lerp(C('#6d4a3a'),Math.min(1,y/90)*.4)}return C('#e2cfa3').lerp(C('#d9bf8f'),.5+.5*Math.sin(x*.03))};
  cityTerrain(260,1160,3640,4660,3,pal);if(!window.__ULTRA){
  runway(1015,1045,3865,4396,'z');apron(1050,1100,4085,4335);apron(1045,1050,4180,4240);cBuild(1082,3960,22,30,2,4,spick(tintO));
  const XL=[560,640,720,800,880,960],ZL=[3940,4020,4100,4180,4260];grid(XL,ZL,[520,1000],[3905,4340]);
  hStreet([[515,4346],[1000,4346]],12);for(const x of XL)hPatch(x,4346,12);
  const desert=['#efdcbc','#e8cfa8','#f3e4c9','#e4c49c','#f6ead4'].map(C);
  for(let i=-1;i<XL.length-1;i++)for(let j=-1;j<ZL.length;j++){const x0=(i<0?522:XL[i]+8),x1=(i<0?XL[0]-8:XL[i+1]-8),z0=(j<0?3905:ZL[j]+8),z1=(j<ZL.length-1?ZL[j+1]-8:4330);if(x1-x0<12||z1-z0<12)continue;
    if(sr()<.4&&z1-z0>40){const n=Math.max(2,Math.floor((x1-x0)/16)),pw=(x1-x0)/n;for(let k=0;k<n;k++){const px=x0+pw*(k+.5);villa(px,z0+(z1-z0)/4,pw,(z1-z0)/2,[0,-1]);villa(px,z1-(z1-z0)/4,pw,(z1-z0)/2,[0,1])}}
    else cFill(x0,x1,z0,z1,[2,4],()=>[sr()<.6?1:0,spick(desert)])}
  // hotels on the beach, each with a pool deck and palms; beach umbrellas
  const pastel=['#f2e0c8','#e9d5b7','#f3e6d3','#e8c9a8','#f0d6c2','#e6dccb'].map(C);
  for(let x=525;x<1000;){const w=srr(30,44);if(x+w>700&&x<752){x=752;continue}const fl=7+Math.floor(sr()*9);building(x+w/2,4366,w,16,fl,sr()<.5?1:0,spick(pastel),{square:true});
    const px=x+w/2,pz=4384;bTile.top(px,.2,pz,w-4,8,C('#e8e4da'),2);{const o=hPool.p.length/3;for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])hPool.v(px+a*(w/2-5),.22,pz+b*2.6,HWH,a,b);hPool.i.push(o,o+2,o+1,o+1,o+2,o+3)}
    for(let k=0;k<3;k++)palms.push([x+4+k*(w-8)/2,4392,srr(.9,1.1)]);x+=w+srr(4,10)}
  for(let x=530;x<1000;x+=9){if(x>696&&x<756)continue;const z=elCoastS(x)-10+sr()*3;umbrellas.push([x,z,sr()*6,spick(['#e0523f','#1fa3a8','#ffb25c','#f3f0e6','#3f6fb0'])])}
  for(let x=524;x<998;x+=11)if(Math.abs(x-560)>7&&Math.abs(x-640)>7&&Math.abs(x-720)>7&&Math.abs(x-800)>7&&Math.abs(x-880)>7&&Math.abs(x-960)>7)palms.push([x,4335.5,srr(.85,1.15)]);
  CLANES.push([[560,3905],[560,4338]],[[880,3905],[880,4338]],[[522,4100],[1000,4100]],[[520,4346],[1000,4346]]);
  CITYZ.push({x0:260,x1:1160,z0:3640,z1:4660,f:(x,z)=>x>1005?'שדה התעופה אילת':z>4352?'אילת · חוף הים':x<520||z<3900?'הרי אילת':'אילת'})}}
function cityName(x,z){for(const c of CITYZ)if(x>c.x0&&x<c.x1&&z>c.z0&&z<c.z1){const y=cityY(x,z);if(y!==null&&y>-.5)return c.f(x,z)}return null}
