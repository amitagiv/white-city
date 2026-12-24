/* ---------- enterable buildings: every house, apartment block, office, the old stone houses and the LLBG terminal have an interior.
   Walk up to a door and press E. Interiors are built on demand far away (GTA style) and removed when you leave. ---------- */
const INT=(()=>{
const IX=3000,IZ=3000,IY=60;
const hsh=(a,b,k)=>{const s=Math.sin(a*12.9898+b*78.233+(k||0)*37.719)*43758.5453;return s-Math.floor(s)};
let cur=null,fadeEl=null;
// ------------------------------------------------------------------ textures & materials (made once)
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
const TX={
  parquet:cv(512,512,(g,w,h)=>{for(let r=0;r<16;r++)for(let k=0;k<4;k++){const v=Math.random();g.fillStyle=`rgb(${150+v*40|0},${104+v*30|0},${64+v*22|0})`;const o=(r%2)*64;g.fillRect(k*128+o-128,r*32,127,31);g.fillRect(k*128+o,r*32,127,31)}
    g.globalAlpha=.08;for(let i=0;i<500;i++){g.fillStyle=Math.random()<.5?'#000':'#fff';g.fillRect(Math.random()*w,Math.random()*h,30+Math.random()*60,1)}}),
  tile:cv(256,256,(g,w,h)=>{g.fillStyle='#d9d6cf';g.fillRect(0,0,w,h);for(let i=0;i<4;i++)for(let j=0;j<4;j++){const v=Math.random()*12;g.fillStyle=`rgb(${226-v|0},${222-v|0},${214-v|0})`;g.fillRect(i*64+1,j*64+1,62,62)}}),
  btile:cv(256,256,(g,w,h)=>{g.fillStyle='#9fb9c4';g.fillRect(0,0,w,h);for(let i=0;i<8;i++)for(let j=0;j<8;j++){const v=Math.random()*14;g.fillStyle=`rgb(${200-v|0},${222-v|0},${230-v|0})`;g.fillRect(i*32+1,j*32+1,30,30)}}),
  terr:cv(512,512,(g,w,h)=>{g.fillStyle='#e6e3dc';g.fillRect(0,0,w,h);for(let i=0;i<3000;i++){const v=Math.random();g.fillStyle=v<.3?'rgba(120,115,105,.35)':v<.6?'rgba(255,255,255,.5)':'rgba(170,160,140,.3)';g.fillRect(Math.random()*w,Math.random()*h,2,2)}
    g.strokeStyle='rgba(150,145,135,.6)';g.lineWidth=2;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*128,0);g.lineTo(i*128,h);g.stroke();g.beginPath();g.moveTo(0,i*128);g.lineTo(w,i*128);g.stroke()}}),
  carpet:cv(256,256,(g,w,h)=>{g.fillStyle='#5d6670';g.fillRect(0,0,w,h);for(let i=0;i<4000;i++){g.fillStyle=Math.random()<.5?'rgba(0,0,0,.12)':'rgba(255,255,255,.08)';g.fillRect(Math.random()*w,Math.random()*h,2,2)}}),
  stone:cv(512,512,(g,w,h)=>{g.fillStyle='#d8cbb0';g.fillRect(0,0,w,h);for(let r=0;r<8;r++){let x=-(r%2)*40;while(x<w){const bw=70+Math.random()*80,v=Math.random();g.fillStyle=`rgb(${214+v*26|0},${198+v*24|0},${168+v*22|0})`;g.fillRect(x+3,r*64+3,bw-6,58);x+=bw}}}),
};
const fl=(map,rep,col)=>{const m=new THREE.MeshStandardMaterial({map,color:C(col||'#ffffff'),roughness:.55,metalness:0});m.userData.rep=rep;return m};
const M={wall:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92,envMapIntensity:.55}),furn:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62}),shiny:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.22,metalness:.55}),
  glow:new THREE.MeshBasicMaterial({vertexColors:true}),stoneW:new THREE.MeshStandardMaterial({map:TX.stone,vertexColors:true,roughness:.9}),
  glass:new THREE.MeshStandardMaterial({color:C('#9fc3d1'),roughness:.05,metalness:.3,transparent:true,opacity:.28,depthWrite:false,side:THREE.DoubleSide})};
// what you see through the windows (day / night) and through the terminal glass (the apron with an airliner)
function viewTex(night,apron){return cv(512,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);if(night){gr.addColorStop(0,'#0b1430');gr.addColorStop(1,'#283a63')}else{gr.addColorStop(0,'#7fb6e6');gr.addColorStop(.7,'#d6e8f2');gr.addColorStop(1,'#efe9dc')}g.fillStyle=gr;g.fillRect(0,0,w,h);
  if(apron){g.fillStyle=night?'#1e2229':'#9c9a94';g.fillRect(0,h*.62,w,h*.38);g.fillStyle=night?'#cfd6e0':'#f4f4f2';g.beginPath();g.ellipse(w*.5,h*.6,w*.36,h*.07,0,0,7);g.fill();g.fillRect(w*.2,h*.56,w*.62,h*.04);g.fillStyle='#16306b';g.beginPath();g.moveTo(w*.15,h*.6);g.lineTo(w*.1,h*.3);g.lineTo(w*.19,h*.3);g.lineTo(w*.25,h*.58);g.fill();
    g.fillStyle=night?'#cfd6e0':'#e9ebec';g.beginPath();g.moveTo(w*.42,h*.62);g.lineTo(w*.25,h*.78);g.lineTo(w*.33,h*.78);g.lineTo(w*.58,h*.62);g.fill();g.fillStyle='#16306b';g.fillRect(w*.47,h*.66,w*.06,h*.05);return}
  for(let i=0;i<26;i++){const bw=20+Math.random()*40,bh=30+Math.random()*110,x=Math.random()*w;g.fillStyle=night?'#151d33':`rgb(${226+Math.random()*20|0},${222+Math.random()*20|0},${212+Math.random()*20|0})`;g.fillRect(x,h-bh,bw,bh);
    for(let yy=h-bh+6;yy<h-6;yy+=12)for(let xx=x+4;xx<x+bw-6;xx+=10){g.fillStyle=night?(Math.random()<.45?'#ffd98a':'#222b45'):'rgba(60,80,100,.55)';g.fillRect(xx,yy,5,6)}}
  for(let i=0;i<4;i++){const x=Math.random()*w;g.fillStyle=night?'#0c1222':'#3d5a2a';g.fillRect(x,h*.6,4,h*.4);g.beginPath();g.arc(x+2,h*.6,18,0,7);g.fill()}})}
const VIEW={day:viewTex(false),night:viewTex(true),aDay:viewTex(false,true),aNight:viewTex(true,true)};
const signTex=(t,bg,fg,w,h,font)=>cv(w||512,h||128,(g,W,H)=>{if(bg){g.fillStyle=bg;g.fillRect(0,0,W,H)}g.fillStyle=fg||'#fff';g.textAlign='center';g.textBaseline='middle';const L=String(t).split('\n');
  L.forEach((l,k)=>{let fs=Math.floor(H/L.length*.62);g.font=`bold ${fs}px Arial, sans-serif`;const mw=g.measureText(l).width;if(mw>W*.92){fs=Math.floor(fs*W*.92/mw);g.font=`bold ${fs}px Arial, sans-serif`}g.fillText(l,W/2,H*(k+.5)/L.length+2)})});
const fidsTex=cv(1024,640,(g,w,h)=>{g.fillStyle='#0a1020';g.fillRect(0,0,w,h);g.fillStyle='#16306b';g.fillRect(0,0,w,70);g.fillStyle='#fff';g.font='bold 40px Arial';g.textAlign='center';g.fillText('המראות  ·  DEPARTURES',w/2,48);
  const R=[['06:40','KF 001','ניו יורק','New York','B3','בזמן'],['07:15','YM 316','לונדון','London','B5','עלייה למטוס'],['07:50','SB 211','פריז','Paris','B1','בזמן'],['08:20','KF 083','רומא','Rome','B2','מתעכב'],['08:55','YM 401','אתונה','Athens','B4','בזמן'],
   ['09:30','SB 154','אילת','Eilat','B3','בזמן'],['10:05','KF 027','ברלין','Berlin','B5','בזמן'],['10:40','YM 512','דובאי','Dubai','B1','בזמן'],['11:15','KF 091','בנגקוק','Bangkok','B2','בזמן'],['11:50','SB 330','ברצלונה','Barcelona','B4','בזמן']];
  g.font='bold 30px monospace';R.forEach((r,i)=>{const y=118+i*52;g.fillStyle=i%2?'#0f1830':'#0a1020';g.fillRect(0,y-34,w,52);g.textAlign='left';g.fillStyle='#ffd34d';g.fillText(r[0],24,y);g.fillText(r[1],140,y);g.fillStyle='#ffffff';g.fillText(r[3],330,y);g.fillStyle='#ffd34d';g.fillText(r[4],600,y);
    g.textAlign='right';g.fillStyle='#ffffff';g.font='bold 30px Arial';g.fillText(r[2],560,y);g.fillStyle=r[5]==='מתעכב'?'#ff9a3c':r[5]==='עלייה למטוס'?'#4dff88':'#9fd7ff';g.fillText(r[5],w-24,y);g.font='bold 30px monospace'})});
const rainTex=cv(256,256,(g,w,h)=>{g.clearRect(0,0,w,h);for(let i=0;i<90;i++){const x=Math.random()*w,y=Math.random()*h,l=30+Math.random()*90;const gr=g.createLinearGradient(0,y,0,y+l);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(220,240,255,.9)');g.fillStyle=gr;g.fillRect(x,y,1.5,l);g.fillRect(x,y-h,1.5,l)}});
// lights: always in the scene (so shaders never recompile), switched on only indoors
const LT=[new THREE.PointLight(0xfff1dc,0,16,2),new THREE.PointLight(0xfff1dc,0,16,2),new THREE.PointLight(0xfff6ea,0,26,2)],HEMI=new THREE.HemisphereLight(0xfff8ee,0x8a7f70,0);
// ------------------------------------------------------------------ doors on every building
const SIDES=[[0,1],[0,-1],[1,0],[-1,0]];
function kindOf(D){if(D.kind)return D.kind;if(D.style===3)return'old';if(D.style===4||D.style===2||D.shop&&D.shop.length>2)return'office';return D.floors<=2?'house':'home'}
const NAMES={home:'בניין מגורים',house:'בית',old:'בית אבן עתיק',office:'בניין משרדים',terminal:'טרמינל 3 · נתב״ג'};
function openness(x,z,y,nx,nz){if(Math.abs(groundY(x+nx*1.3,z+nz*1.3)-y)>.9)return-1;let d=0;for(let s=1.3;s<=13;s+=1.3){const r=pushOut(x+nx*s,z+nz*s,.38,y+.4);if(r.hit)break;d=s}return d}
function resolve(){const out=[];for(const D of DOORS){const y=D.y;let best=null,bs=2.5;
    const sides=D.door?[D.door]:SIDES;
    for(const[nx,nz]of sides){const fx=D.x+nx*D.w/2,fz=D.z+nz*D.d/2;let s=openness(fx,fz,y,nx,nz);if(s<0)continue;if(D.shop&&D.shop.some(q=>q[0]===nx&&q[1]===nz))s-=4;if(D.door)s+=20;if(s>bs){bs=s;best=[nx,nz]}}
    if(!best)continue;const[nx,nz]=best;D.nx=nx;D.nz=nz;D.fx=D.x+nx*D.w/2;D.fz=D.z+nz*D.d/2;D.tx=D.fx+nx*1.05;D.tz=D.fz+nz*1.05;D.k=kindOf(D);D.seed=hsh(D.x,D.z);out.push(D)}
  return out}
let LIVE=[];
function doorMeshes(){
  const mk=(leaf,glassy)=>{const L=[];const b=(w,h,d,x,y,z,c)=>L.push({g:new THREE.BoxGeometry(w,h,d),m:T_(x,y,z),c:C(c)});
    b(.14,2.5,.16,-.72,1.25,.05,'#3b3530');b(.14,2.5,.16,.72,1.25,.05,'#3b3530');b(1.58,.16,.16,0,2.5,.05,'#3b3530');b(1.3,2.34,.06,0,1.17,.04,leaf);
    if(glassy){b(1.1,1.9,.02,0,1.25,.08,'#7d98a6')}else{for(const yy of[.6,1.65])b(1.0,.7,.02,0,yy,.075,'#5a3c24')}
    b(.05,.22,.05,.48,1.1,.1,'#d6c27a');b(2.0,.1,1.0,0,2.75,.5,'#d8d4cc');b(.22,.22,.12,.85,2.25,.08,'#fff1c9');b(1.9,.12,.6,0,.06,.3,'#bdb7aa');b(.32,.2,.02,0,2.25,.09,'#1f4f8a');return merge(L)};
  const G=[mk('#6b4a2e',false),mk('#2c3e48',true)],cnt=[0,0];for(const D of LIVE){if(D.ent||D.k==='terminal')continue;cnt[D.k==='office'?1:0]++}
  const IM=G.map((g,i)=>{const m=new THREE.InstancedMesh(g,vc({roughness:.5}),Math.max(1,cnt[i]));m.count=0;m.name='door_city'+i;m.userData.wcInst=1;/* v145: split into cells by chunks.js */m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;scene.add(m);return m});
  for(const D of LIVE){if(D.ent||D.k==='terminal')continue;const m=IM[D.k==='office'?1:0];{const o=D.k==='office'?1:.78;/* v151: front doors 1.0 x 2.1 m */m.setMatrixAt(m.count++,TR(D.fx+D.nx*.02,D.y,D.fz+D.nz*.02,0,Math.atan2(D.nx,D.nz),0,o,.9,1))}}IM.forEach(m=>m.instanceMatrix.needsUpdate=true)}
function init(){for(const l of LT){l.castShadow=false;scene.add(l)}scene.add(HEMI);
  DOORS.push({x:447,z:0,w:38,d:160,y:.12,floors:2,style:9,kind:'terminal',door:[1,0]},{x:447,z:-40,w:38,d:160,y:.12,floors:2,style:9,kind:'terminal',door:[1,0],zoff:-40},{x:447,z:40,w:38,d:160,y:.12,floors:2,style:9,kind:'terminal',door:[1,0],zoff:40},
    {x:509,z:-163,w:22,d:15,y:.12,floors:3,style:4,kind:'office',name:'מגדל הפיקוח',door:[-1,0]});
  LIVE=resolve();
  [[-88,0,1],[-44,1,2],[0,2,3],[44,0,4],[88,1,5]].forEach(([zg,li,gate])=>{const zb=zg-3;LIVE.push({kind:'cabin',k:'cabin',x:402.4,z:zb,y:.12,fx:404.4,fz:zb,tx:404.9,tz:zb,nx:1,nz:0,li,gate,seed:hsh(zg,li),name:'עלייה למטוס · שער B'+gate,ent:true});
    const L=[];for(let k=0;k<12;k++)L.push({g:new THREE.BoxGeometry(.9,.08,.3),m:T_(403.95,.2+k*.215,zb-1.6+k*.0),c:C('#8d949b')});for(let k=0;k<12;k++)L[k].m=T_(404.3-k*.0,.2+k*.215,zb+1.7-k*.27);L.push({g:new THREE.BoxGeometry(.04,1,.04),m:T_(403.5,2.2,zb-1.4),c:C('#c9ccd0')});L.push({g:new THREE.BoxGeometry(1.2,.12,1.1),m:T_(403.9,2.7,zb-1.75),c:C('#8d949b')});
    const m=new THREE.Mesh(merge(L),vc({roughness:.5,metalness:.4}));m.castShadow=true;scene.add(m)});for(const D of LIVE)if(D.zoff!==undefined){D.fz=D.z+D.zoff;D.tz=D.fz;D.fx=466.9;D.tx=468.2}
  doorMeshes();window.__DOORS=LIVE}
// ------------------------------------------------------------------ interior builder
function newCtx(){return{L:[],G:[],W:[],S:[],COL:[],meshes:[],npcs:[],anim:[]}}
function B(K,w,h,d,x,y,z,c,ry,list){(list||K.L).push({g:new THREE.BoxGeometry(w,h,d),m:TR(x,y,z,0,ry||0,0),c:C(c)})}
function solid(K,x0,x1,z0,z1,y1,y0){K.COL.push([Math.min(x0,x1),Math.max(x0,x1),Math.min(z0,z1),Math.max(z0,z1),y1,y0||0])}
function SB(K,w,h,d,x,y,z,c,ry,list){B(K,w,h,d,x,y,z,c,ry,list);const sw=ry&&Math.abs(Math.sin(ry))>.5;const W=sw?d:w,D=sw?w:d;solid(K,x-W/2,x+W/2,z-D/2,z+D/2,y+h/2,y-h/2)}
function CY(K,rt,rb,h,x,y,z,c,seg,list){(list||K.L).push({g:new THREE.CylinderGeometry(rt,rb,h,seg||14),m:T_(x,y,z),c:C(c)})}
function floorP(K,x0,x1,z0,z1,y,map,rep,col){const g=new THREE.PlaneGeometry(x1-x0,z1-z0);g.rotateX(-PI/2);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*(x1-x0)/rep,uv.getY(i)*(z1-z0)/rep);
  const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map,color:C(col||(map===TX.terr?'#bdb8ae':'#ffffff')),roughness:map===TX.terr?.25:.6,metalness:0,envMapIntensity:map===TX.terr?.5:1}));m.position.set((x0+x1)/2,y,(z0+z1)/2);m.receiveShadow=true;K.meshes.push(m)}
// a straight wall with door holes: along x at z (dir 'x') or along z at x (dir 'z'); holes [[center,width,height]]
function wall(K,dir,c,a0,a1,h,holes,col,stone){holes=(holes||[]).slice().sort((p,q)=>p[0]-q[0]);const t=.18,list=stone?K.S:K.W;let a=a0;
  const seg=(s0,s1,y0,y1)=>{if(s1-s0<.01)return;const m=(s0+s1)/2,l=s1-s0;if(dir==='x'){B(K,l,y1-y0,t,m,(y0+y1)/2,c,col,0,list);solid(K,s0,s1,c-t/2,c+t/2,y1,y0)}else{B(K,t,y1-y0,l,c,(y0+y1)/2,m,col,0,list);solid(K,c-t/2,c+t/2,s0,s1,y1,y0)}};
  for(const[hc,hw,hh]of holes){seg(a,hc-hw/2,0,h);seg(hc-hw/2,hc+hw/2,hh,h);a=hc+hw/2}seg(a,a1,0,h)}
function shell(K,x0,x1,z0,z1,h,o){o=o||{};floorP(K,x0,x1,z0,z1,.002,o.floor||TX.parquet,o.rep||2,o.fcol);B(K,x1-x0,.2,z1-z0,(x0+x1)/2,h+.1,(z0+z1)/2,o.ceil||'#f4f2ee');solid(K,x0,x1,z0,z1,h+.2,h);
  const wc=o.wc||'#ece6da',st=!!o.stone,sk=o.skip||[];if(!sk.includes('z0'))wall(K,'x',z0,x0-.09,x1+.09,h,o.hz0,wc,st);wall(K,'x',z1,x0-.09,x1+.09,h,o.hz1,wc,st);wall(K,'z',x0,z0,z1,h,o.hx0,wc,st);wall(K,'z',x1,z0,z1,h,o.hx1,wc,st);
  if(!o.noBase){const bc='#cfc6b6';B(K,x1-x0,.1,.03,(x0+x1)/2,.05,z0+.1,bc);B(K,x1-x0,.1,.03,(x0+x1)/2,.05,z1-.1,bc);B(K,.03,.1,z1-z0,x0+.1,.05,(z0+z1)/2,bc);B(K,.03,.1,z1-z0,x1-.1,.05,(z0+z1)/2,bc)}}
// a window: frame + "outside" picture on the inner face of a wall; side: 'x0','x1','z1','z0'
function win(K,side,c,a,y,w,h,apron){const night=game.hour<6||game.hour>19.2,mat=new THREE.MeshBasicMaterial({map:apron?(night?VIEW.aNight:VIEW.aDay):(night?VIEW.night:VIEW.day)});
  const g=new THREE.PlaneGeometry(w,h),m=new THREE.Mesh(g,mat);const o=.1;
  if(side==='x0'){m.position.set(c+o,y,a);m.rotation.y=PI/2}else if(side==='x1'){m.position.set(c-o,y,a);m.rotation.y=-PI/2}else if(side==='z1'){m.position.set(a,y,c-o);m.rotation.y=PI}else{m.position.set(a,y,c+o)}K.meshes.push(m);
  const fc='#f4f3ef',s=side[0]==='x';const F=(ww,hh,dx,dy)=>{if(s)B(K,.06,hh,ww,m.position.x,y+dy,a+dx,fc);else B(K,ww,hh,.06,a+dx,y+dy,m.position.z,fc)};
  F(w+.12,.08,0,h/2);F(w+.12,.08,0,-h/2);F(.08,h,-w/2,0);F(.08,h,w/2,0);F(.05,h,0,0);
  if(s)B(K,.25,.05,w+.2,c+(side==='x0'?.14:-.14),y-h/2-.03,a,'#e8e4dc');else B(K,w+.2,.05,.25,a,y-h/2-.03,c+(side==='z0'?.14:-.14),'#e8e4dc')}
const glowBox=(K,w,h,d,x,y,z,c,ry)=>B(K,w,h,d,x,y,z,c,ry,K.G);
function lamp(K,x,y,z){CY(K,.28,.28,.05,x,y-.03,z,'#fff4dc',20,K.G);CY(K,.32,.32,.04,x,y,z,'#d8d4cc',20)}
function plant(K,x,z,s){s=s||1;CY(K,.22*s,.17*s,.4*s,x,.2*s,z,'#b5654a');K.L.push({g:new THREE.SphereGeometry(.42*s,10,8),m:TR(x,.7*s,z,0,0,0,1,1.3,1),c:C('#3f7a3a')});solid(K,x-.25*s,x+.25*s,z-.25*s,z+.25*s,.9*s)}
function picture(K,side,c,a,y,w,h,col){const fc='#2a2622';if(side[0]==='x'){const o=side==='x0'?.1:-.1;B(K,.04,h,w,c+o,y,a,fc);B(K,.05,h-.1,w-.1,c+o*1.15,y,a,col)}else{const o=side==='z0'?.1:-.1;B(K,w,h,.04,a,y,c+o,fc);B(K,w-.1,h-.1,.05,a,y,c+o*1.15,col)}}
function sofa(K,x,z,ry,col){const r=ry||0,s=Math.sin(r),c=Math.cos(r),P=(dx,dz)=>[x+dx*c+dz*s,z-dx*s+dz*c];
  const q=(w,h,d,dx,dy,dz,cc)=>{const[px,pz]=P(dx,dz);B(K,w,h,d,px,dy,pz,cc,r)};q(2.2,.42,.9,0,.21,0,col);q(2.2,.5,.2,0,.62,-.36,col);q(.2,.6,.9,-1.0,.3,0,col);q(.2,.6,.9,1.0,.3,0,col);
  for(const dx of[-.5,.5])q(.95,.12,.7,dx,.47,.06,'#'+shadeHex(col,1.1));const sw=Math.abs(s)>.5;solid(K,x-(sw?.45:1.1),x+(sw?.45:1.1),z-(sw?1.1:.45),z+(sw?1.1:.45),.7);return P(0,.1)}
function shadeHex(h,k){const c=C(h).multiplyScalar(k);return c.getHexString()}
function seatNPC(K,x,z,h){const n=newHuman(IX+x,IZ+z,{state:'stand',sit:'bench',h,keep:true,y:IY});K.npcs.push(n);return n}
function standNPC(K,x,z,h){const n=newHuman(IX+x,IZ+z,{state:'stand',h,keep:true,y:IY});K.npcs.push(n);return n}
function walkNPC(K,x0,z0,x1,z1){const t=Math.random(),n=newHuman(IX+x0+(x1-x0)*t,IZ+z0+(z1-z0)*t,{spd:rnd(1,1.45),keep:true,y:IY});n.ai.zone=[IX+x0,IZ+z0,IX+x1,IZ+z1];pedTarget(n);K.npcs.push(n);return n}
function mezuzah(K,x,z,ry){B(K,.04,.14,.03,x,1.6,z,'#c9b37a',ry)}
// ---------- an Israeli apartment (with or without the building lobby)
function apartment(K,R,lobby){
  let a=0;const pal=['#5b6b7c','#8a4f3d','#3f5f4a','#c7b9a3','#2f3a56','#7c6a8a','#a8743a'],wallT=['#efe8dc','#e9efe9','#f1e9e1','#e6ecf1','#f3eee3'],wc=wallT[Math.floor(R()*wallT.length)],sofaC=pal[Math.floor(R()*pal.length)];
  if(lobby){shell(K,-3.6,3.6,0,6,3.2,{floor:TX.tile,rep:1.2,wc:'#eae5da',hz1:[[0,1.2,2.3]]});
    for(let i=0;i<4;i++)for(let j=0;j<3;j++)B(K,.04,.28,.42,-3.48,1.1+j*.32,1.0+i*.46,'#8d949b');
    for(let k=0;k<9;k++){const y=.09+k*.18;SB(K,1.3,.18,.32,2.75,y,1.2+k*.32,'#d4cfc4')}B(K,.06,1.0,3.2,2.08,1.35,2.6,'#555a5e');
    B(K,1.2,2.3,.06,-1.9,1.15,5.88,'#9aa1a7');B(K,.04,2.3,.06,-1.9,1.15,5.86,'#5f666c');glowBox(K,.3,.12,.03,-1.9,2.45,5.85,'#ff5a3c');
    B(K,.9,.6,.03,1.0,1.5,.12,'#f1efe6');B(K,.95,.65,.02,1.0,1.5,.11,'#7b5a3a');plant(K,-3.0,5.3,.9);lamp(K,0,3.18,3);mezuzah(K,.72,6-.1,0);
    K.lights=[[0,2.8,3]];a=6}
  const z0=a,z1=a+11,mid=a+6.5;
  shell(K,-6,6,z0,z1,2.9,{floor:TX.parquet,rep:2.2,wc,hz0:[],skip:lobby?['z0']:[]});if(lobby){wall(K,'x',z0,-6.09,-3.6,2.9,[],wc);wall(K,'x',z0,3.6,6.09,2.9,[],wc)}
  wall(K,'x',mid,-6,6,2.9,[[-3.5,1.0,2.15],[3.2,1.0,2.15]],wc);wall(K,'z',1.1,mid,z1,2.9,[],wc);
  floorP(K,1.2,5.9,mid+.1,z1-.1,.006,TX.btile,.6);
  // living room
  B(K,.45,.55,2.2,-5.65,.28,a+3.2,'#3a2f28');solid(K,-6,-5.4,a+2.1,a+4.3,.6);glowBox(K,.05,.82,1.5,-5.6,1.15,a+3.2,'#1d2f45');B(K,.04,.9,1.6,-5.62,1.15,a+3.2,'#111');
  const sp=sofa(K,-1.7,a+3.2,-PI/2,sofaC);B(K,1.1,.42,.6,-3.6,.21,a+3.2,'#6b4a2e');solid(K,-4.15,-3.05,a+2.9,a+3.5,.45);
  floorP(K,-4.8,-2.4,a+1.8,a+4.6,.008,TX.carpet,1.2,['#b98d6a','#8f9fb0','#c7a3a3','#9db39a'][Math.floor(R()*4)]);
  B(K,.75,.75,.75,-3.6,.38,a+5.6,sofaC);solid(K,-4,-3.2,a+5.2,a+6,.8);CY(K,.02,.02,1.6,-5.5,.8,a+6.0,'#333');CY(K,.25,.18,.3,-5.5,1.7,a+6.0,'#fff2d6',14,K.G);
  for(let i=0;i<4;i++){B(K,1.5,.03,.32,-.3,.4+i*.42,mid-.25,'#7b5a3a');for(let k=0;k<6;k++)if(R()<.8)B(K,.08,.3,.24,-.95+k*.22+R()*.04,.57+i*.42,mid-.25,pal[Math.floor(R()*pal.length)])}solid(K,-1.05,.45,mid-.42,mid-.08,1.9);
  B(K,1.6,.06,.9,1.0,.75,a+4.2,'#8a6240');for(const[dx,dz]of[[-.7,-.38],[.7,-.38],[-.7,.38],[.7,.38]])B(K,.05,.72,.05,1.0+dx,.36,a+4.2+dz,'#6b4a2e');solid(K,.2,1.8,a+3.75,a+4.65,.8);
  for(const[dx,dz,r]of[[-.45,-.7,0],[.45,-.7,0],[-.45,.7,PI],[.45,.7,PI]]){B(K,.42,.06,.42,1.0+dx,.46,a+4.2+dz,'#6b4a2e');B(K,.42,.5,.05,1.0+dx,.72,a+4.2+dz+(dz<0?-.19:.19),'#6b4a2e')}
  picture(K,'z0',z0,-3.6,1.7,1.4,.9,'#6f93b5');picture(K,'x0',-6,a+.9,1.6,.6,.8,'#c9a24a');
  // the hamsa by the door and a mezuzah on each doorway
  B(K,.32,.38,.03,.9,1.65,z0+.12,'#2f6fb0');mezuzah(K,.72,z0+.1,0);mezuzah(K,-2.9,mid-.1,0);mezuzah(K,3.8,mid-.1,0);
  // kitchen
  for(let z=a+.35;z<a+5.0;z+=.62){SB(K,.62,.9,.6,5.65,.45,z+.31,'#e9e4da');B(K,.64,.04,.62,5.62,.92,z+.31,'#4b4f54')}
  B(K,.5,.6,.6,5.7,1.9,a+2.6,'#e9e4da');B(K,.5,.6,1.8,5.7,1.9,a+4.6,'#e9e4da');B(K,.4,.02,.5,5.6,.95,a+2.0,'#9aa0a6');for(const[dz]of[[-.12],[.12]])CY(K,.1,.1,.02,5.55,.95,a+3.2+dz,'#222');
  SB(K,.75,1.9,.75,5.55,.95,a+5.95,'#d7dadd');B(K,.02,1.6,.02,5.16,.95,a+5.75,'#9aa0a6');SB(K,1.7,.92,.75,3.0,.46,a+2.4,'#efe9de');B(K,1.8,.05,.85,3.0,.94,a+2.4,'#3b3f44');
  for(const dz of[-.5,.3])CY(K,.18,.15,.7,2.4,.35,a+2.4+dz,'#333');win(K,'x1',6,a+2.0,1.7,1.2,1.0);
  // bedroom
  const bc=pal[Math.floor(R()*pal.length)];SB(K,1.7,.5,2.1,-2.8,.25,z1-1.15,'#e8e2d6');B(K,1.75,.18,2.0,-2.8,.55,z1-1.2,bc);B(K,1.8,1.1,.1,-2.8,.75,z1-.15,'#6b4a2e');for(const dx of[-.45,.45])B(K,.6,.15,.38,-2.8+dx,.7,z1-.45,'#f4f1ea');
  for(const dx of[-1.25,1.25]){SB(K,.45,.5,.4,-2.8+dx,.25,z1-.35,'#6b4a2e');CY(K,.12,.1,.3,-2.8+dx,.65,z1-.35,'#fff1d0',12,K.G)}
  SB(K,.62,2.2,1.9,-5.65,1.1,mid+1.4,'#d9d2c4');B(K,.02,2.0,.02,-5.33,1.1,mid+1.4,'#666');SB(K,1.1,.75,.55,.4,.38,mid+.55,'#8a6240');glowBox(K,.5,.32,.03,.4,1.05,mid+.4,'#2b4a6e');
  win(K,'x0',-6,mid+3.0,1.6,1.4,1.2);win(K,'z1',z1,-.6,1.6,1.1,1.1);
  // bathroom
  SB(K,.8,.55,1.75,5.5,.28,z1-1.0,'#f7f7f5');B(K,.7,.08,1.6,5.5,.5,z1-1.0,'#9ad0e6');SB(K,.42,.42,.62,1.55,.21,z1-.5,'#f7f7f5');B(K,.42,.45,.16,1.55,.62,z1-.17,'#f7f7f5');
  SB(K,.9,.8,.5,3.6,.4,mid+.4,'#ecebe7');B(K,.6,.05,.4,3.6,.82,mid+.4,'#f7f7f5');B(K,.9,.7,.02,3.6,1.6,mid+.11,'#bcd6e0');
  win(K,'x1',6,mid+2.2,1.9,.6,.5);
  for(const[x,z]of[[-2.5,a+3.2],[3.2,a+3.5],[-2.6,mid+2.2],[3.5,mid+2.3]])lamp(K,x,2.88,z);
  plant(K,-5.4,a+.6);plant(K,.2,mid-.6,.7);
  B(K,.85,.28,.22,-5.75,2.45,a+4.6,'#f4f4f2');
  K.lights=(K.lights||[]).concat([[-2.5,2.6,a+3.2],[2.5,2.6,mid+2.2]]);
  // residents
  seatNPC(K,sp[0]-.05,sp[1],-PI/2);if(R()<.7)standNPC(K,4.6,a+3.6,PI/2);if(R()<.4)standNPC(K,-2.8,z1-3,PI);
  K.exit=[0,0];K.spawn=[0,1.7,0];K.name=lobby?'בניין מגורים':'בית'}
// ---------- an old stone house (Jaffa / the Old City)
function oldHouse(K,R){
  shell(K,-5,5,0,9,3.4,{floor:TX.stone,rep:2.5,fcol:'#cdb48c',stone:true,wc:'#efe4cf',hz1:[[0,1.6,2.6]]});shell(K,-5,5,9,14,3.0,{floor:TX.stone,rep:2.5,fcol:'#cdb48c',stone:true,wc:'#efe4cf',skip:['z0']});
  for(let i=0;i<7;i++){const a0=i/6*PI;B(K,.3,.3,9,-4.6*Math.cos(a0),3.0+Math.sin(a0)*.4,4.5,'#d9c9a8',0,K.S)}
  const rugs=['#8c2f2a','#2f4d7a','#a6762a','#5a2f5a'];floorP(K,-3,3,2,7,.01,TX.carpet,1.5,rugs[Math.floor(R()*4)]);
  for(const[x,z,r]of[[-3.9,4.5,0],[3.9,4.5,0]]){B(K,.9,.3,4.2,x,.15,z,rugs[Math.floor(R()*4)]);solid(K,x-.45,x+.45,z-2.1,z+2.1,.35);for(let k=0;k<3;k++)B(K,.25,.5,1.0,x+(x<0?-.4:.4),.55,z-1.4+k*1.4,'#c98d4a')}
  CY(K,.6,.6,.05,0,.45,4.5,'#c9a24a',24);CY(K,.06,.06,.45,0,.22,4.5,'#6b4a2e');solid(K,-.6,.6,3.9,5.1,.5);
  for(let k=0;k<4;k++){B(K,.9,1.2,.1,-3+k*2,1.6,.15,'#b9a47e',0,K.S);CY(K,.12,.09,.32,-3+k*2,1.25,.3,['#a0522d','#3f6f8f','#c9a24a','#7b8f4a'][k])}
  CY(K,.12,.18,.35,0,2.6,4.5,'#d8b25a',8);CY(K,.1,.1,.25,0,2.6,4.5,'#ffcf6e',8,K.G);B(K,.02,.7,.02,0,3.05,4.5,'#333');
  SB(K,1.6,.35,2.0,-2.6,.18,12.2,'#efe7d6');B(K,1.5,.12,1.8,-2.6,.4,12.2,'#a6762a');SB(K,1.1,.6,.6,2.8,.3,13.3,'#7b5a3a');CY(K,.1,.1,.28,2.8,.75,13.3,'#ffcf6e',8,K.G);
  win(K,'x0',-5,4.5,1.7,.8,1.0);win(K,'x1',5,4.5,1.7,.8,1.0);mezuzah(K,.95,.1,0);
  K.lights=[[0,2.5,4.5],[0,2.4,11.5]];standNPC(K,2.6,6.5,-PI/2);if(R()<.6)seatNPC(K,-3.85,4.0,PI/2);K.exit=[0,0];K.spawn=[0,1.7,0];K.name='בית אבן עתיק'}
// ---------- an office building: lobby, reception, lifts, open-plan office
function office(K,R,name){
  const co=name||['אלפא טק','בנק לבנה','סייבר ים','ביטוח הדר','לבנה מדיה','סטארט־אפ רוטשילד'][Math.floor(R()*6)];
  shell(K,-7,7,0,9,4.2,{floor:TX.terr,rep:3,wc:'#d6d2ca',ceil:'#d0cdc6',hz1:[[0,2.2,2.6]]});
  SB(K,3.6,1.1,.8,0,.55,4.0,'#e8e3d8');B(K,3.7,.05,.9,0,1.12,4.0,'#3a3d40');for(const dx of[-.9,.9])glowBox(K,.45,.3,.03,dx,1.35,4.15,'#2b4a6e');
  {const t=signTex(co,'#16306b','#ffffff',1024,160);const m=new THREE.Mesh(new THREE.PlaneGeometry(5,.78),new THREE.MeshBasicMaterial({map:t}));m.position.set(0,3.2,8.86);m.rotation.y=PI;K.meshes.push(m)}
  for(const dx of[-4.6,-3.2,3.2,4.6]){B(K,1.0,2.4,.06,dx,1.2,8.88,'#a9b0b6');glowBox(K,.25,.08,.03,dx,2.6,8.85,'#ffcf6e')}
  sofa(K,-5.4,2.6,PI/2,'#2f3a56');sofa(K,5.4,2.6,-PI/2,'#2f3a56');plant(K,-6.3,.8,1.2);plant(K,6.3,.8,1.2);
  for(const dx of[-1.6,-.8,.8,1.6])SB(K,.12,1.0,.9,dx,.5,6.8,'#9aa1a7');
  for(const x of[-4.5,0,4.5])lamp(K,x,4.18,2.5);lamp(K,0,4.18,6.5);
  shell(K,-9,9,9,24,3.2,{floor:TX.carpet,rep:1.5,fcol:'#7d8691',wc:'#d9dcdc',ceil:'#d3d5d6',skip:['z0'],noBase:true});wall(K,'x',9,-9.09,-7,3.2,[],'#eef0f0');wall(K,'x',9,7,9.09,3.2,[],'#eef0f0');
  for(const gx of[-5.5,0,5.5])for(const gz of[12.5,17.5]){for(const[dx,dz,r]of[[-.8,-.9,0],[.8,-.9,0],[-.8,.9,PI],[.8,.9,PI]]){SB(K,1.5,.04,.75,gx+dx,.74,gz+dz*.55,'#efede8');B(K,.05,.72,.7,gx+dx-.7,.36,gz+dz*.55,'#8d949b');B(K,.05,.72,.7,gx+dx+.7,.36,gz+dz*.55,'#8d949b');
      glowBox(K,.55,.34,.03,gx+dx,1.06,gz+dz*.25,'#24466e');B(K,.56,.36,.02,gx+dx,1.06,gz+dz*.23,'#111');B(K,.5,.06,.5,gx+dx,.46,gz+dz*1.05,'#2a2d30');CY(K,.03,.03,.45,gx+dx,.22,gz+dz*1.05,'#555')}
    B(K,.04,.5,1.6,gx,1.0,gz,'#5c7c8a')}
  B(K,4.2,.04,1.6,5.8,.75,21.8,'#e9e5dc');solid(K,3.7,7.9,21,22.6,.8);for(let k=0;k<4;k++)B(K,.04,2.6,.04,3.5+k*1.6,1.3,20.7,'#9aa1a7');B(K,6.4,2.6,.03,6.0,1.3,20.7,'#a8c4cf',0);
  SB(K,.4,1.2,.4,-8.6,.6,23.4,'#e6eef2');CY(K,.16,.16,.4,-8.6,1.4,23.4,'#bfe2f2');
  for(const z of[11,15,19,23])for(const s of[-1,1])win(K,s<0?'x0':'x1',s*9,z,1.8,2.6,1.5);
  for(const x of[-5.5,0,5.5])for(const z of[12.5,17.5,22])lamp(K,x,3.18,z);
  K.lights=[[0,3.6,4],[0,2.9,17]];standNPC(K,0,3.4,PI);for(const[gx,gz]of[[-5.5,12.5],[5.5,17.5],[0,12.5]])standNPC(K,gx-.8,gz-1.0,0);walkNPC(K,-7.5,10.5,7.5,10.5);
  K.exit=[0,0];K.spawn=[0,1.7,0];K.name=co}
// ---------- LLBG Terminal 3: check-in hall, security, the duty-free rotunda with the rain fountain, the gates
function terminal(K,R){
  const H=12;shell(K,-30,30,0,34,H,{floor:TX.terr,rep:4,wc:'#cfd3d4',ceil:'#c9ccce',hz1:[[0,10,4.2]]});
  for(let x=-27;x<=27;x+=6)glowBox(K,1.0,.06,30,x,H-.05,17,'#c9d4e0');
  for(const x of[-21,-7,7,21]){SB(K,3.2,1.1,16,x,.55,18,'#d5d9dc');for(const s of[-1,1])solid(K,x+s*1.6,x+s*2.3,10.3,25.7,1.1);for(let z=11;z<=25;z+=2){for(const s of[-1,1]){B(K,.7,1.05,1.4,x+s*1.95,.52,z,'#e9ecee');B(K,.72,.04,1.42,x+s*1.95,1.06,z,'#2e3236');glowBox(K,.03,.24,.36,x+s*2.31,1.3,z,'#24466e')}}
    const al=['KANAF  ·  כנף','YAM AIR  ·  ים','SABRA  ·  צבר','ISRAWING  ·  כנף ישראל'][(x+21)/14],t=signTex(al,'#16306b','#ffffff',1024,180);
    for(const s of[-1,1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(12,2.1),new THREE.MeshBasicMaterial({map:t}));m.position.set(x+s*1.62,3.4,18);m.rotation.y=s*PI/2;K.meshes.push(m)}B(K,3.2,2.4,15.5,x,2.9,18,'#c9ced2');solid(K,x-1.6,x+1.6,10.2,25.8,4.1);
    for(let z=6;z<=9.5;z+=.9)for(const s of[-1,1])CY(K,.04,.05,1.0,x+s*2.6,.5,z,'#9aa1a7');}
  {const m=new THREE.Mesh(new THREE.PlaneGeometry(16,10),new THREE.MeshBasicMaterial({map:fidsTex}));m.position.set(0,7.6,33.85);m.rotation.y=PI;K.meshes.push(m);B(K,16.4,10.4,.1,0,7.6,33.95,'#22272c')}
  {const t=signTex('ברוכים הבאים לישראל\nWelcome to Israel','#ffffff','#16306b',1024,256);const m=new THREE.Mesh(new THREE.PlaneGeometry(18,4.5),new THREE.MeshBasicMaterial({map:t}));m.position.set(0,7.2,.12);K.meshes.push(m)}
  for(const[x,z,t]of[[0,30.6,'ביקורת ביטחונית ←  Security'],[-14,8,'צ׳ק-אין  Check-in'],[14,8,'צ׳ק-אין  Check-in']]){const m=new THREE.Mesh(new THREE.PlaneGeometry(6,.9),new THREE.MeshBasicMaterial({map:signTex(t,'#f2c230','#14305e',1024,150)}));m.position.set(x,5.4,z);K.meshes.push(m);const m2=m.clone();m2.rotation.y=PI;K.meshes.push(m2);B(K,.04,.04,.04,x,6,z,'#333')}
  for(let k=0;k<3;k++)for(const s of[-1,1]){SB(K,4.2,.45,.6,s*25,.23,5+k*3.5,'#3a4a5a');B(K,4.2,.5,.08,s*25,.65,5.3+k*3.5,'#3a4a5a')}
  {const L=[];for(let k=0;k<6;k++){const x=-26+k*10.4,z=30;B(K,.6,.6,1.0,x,.5,z,'#9aa1a7');B(K,.6,.04,1.0,x,.85,z,'#555')}}
  // flag
  {const fm=new THREE.Mesh(new THREE.PlaneGeometry(3,2.2),new THREE.MeshBasicMaterial({map:cv(300,220,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#0038b8';g.fillRect(0,h*.1,w,h*.15);g.fillRect(0,h*.75,w,h*.15);g.strokeStyle='#0038b8';g.lineWidth=7;for(const a0 of[-PI/2,PI/2]){g.beginPath();for(let k=0;k<3;k++){const a=a0+k*2*PI/3;g[k?'lineTo':'moveTo'](w/2+Math.cos(a)*44,h/2+Math.sin(a)*44)}g.closePath();g.stroke()}})}));fm.position.set(-27,8.5,33.8);fm.rotation.y=PI;K.meshes.push(fm)}
  // security
  shell(K,-12,12,34,42,4.5,{floor:TX.terr,rep:4,wc:'#cdd1d3',ceil:'#c9ccce',skip:['z0'],hz1:[[0,6,4]]});
  for(const x of[-7,0,7]){SB(K,.9,1.0,4.2,x-1.4,.5,38,'#c9ced2');SB(K,1.2,1.4,1.3,x-1.4,.95,38,'#7d8a96');for(const s of[-1,1])SB(K,.12,2.2,.6,x+.4+s*.55,1.1,38,'#b8bfc6');B(K,1.22,.15,.6,x+.4,2.25,38,'#b8bfc6')}
  for(const x of[-10.5,10.5])solid(K,x-1.4,x+1.4,35,41,1.1);
  // corridor to the rotunda
  shell(K,-4,4,42,48,4.5,{floor:TX.terr,rep:4,wc:'#cdd1d3',ceil:'#c9ccce',skip:['z0'],hz1:[[0,8,4.4]]});
  // the rotunda with the rain fountain and the duty-free shops
  const RC=64,RR=16,RH=13;floorP(K,-RR,RR,RC-RR,RC+RR,.003,TX.terr,4);
  {const gaps=[[-PI/2,.28],[PI/2,.28]];const arc=(a0,a1)=>{const g=new THREE.CylinderGeometry(RR,RR,RH,48,1,true,a0,a1-a0);g.translate(0,RH/2,RC);K.meshes.push(Object.assign(new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:C('#cbc7bf'),roughness:.8,side:THREE.DoubleSide,envMapIntensity:.5})),{receiveShadow:true}))};
    // cylinder theta 0 points to +z; gaps at +z (gates) and -z (entrance)
    arc(.28,PI-.28);arc(PI+.28,2*PI-.28);for(let i=0;i<120;i++){const a=i/120*2*PI;const d=Math.min(Math.abs(wrap(a)),Math.abs(wrap(a-PI)));if(d<.27)continue;const x=Math.sin(a)*(RR+.2),z=RC+Math.cos(a)*(RR+.2);solid(K,x-.45,x+.45,z-.45,z+.45,RH)}
    const cap=new THREE.Mesh(new THREE.CircleGeometry(RR+.3,48),new THREE.MeshStandardMaterial({color:C('#c9c6c0'),side:THREE.DoubleSide,envMapIntensity:.5}));cap.rotation.x=PI/2;cap.position.set(0,RH,RC);K.meshes.push(cap);solid(K,-RR,RR,RC-RR,RC+RR,RH+.4,RH);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(4,.25,8,48),new THREE.MeshBasicMaterial({color:C('#f4f8ff')}));ring.rotation.x=PI/2;ring.position.set(0,RH-.3,RC);K.meshes.push(ring);
    const sky=new THREE.Mesh(new THREE.CircleGeometry(3.8,40),new THREE.MeshBasicMaterial({color:C('#bfe0ff')}));sky.rotation.x=PI/2;sky.position.set(0,RH-.05,RC);K.meshes.push(sky);
    CY(K,4.6,4.8,.55,0,.28,RC,'#d8d4cc',48);const pool=new THREE.Mesh(new THREE.CircleGeometry(4.4,48),new THREE.MeshStandardMaterial({color:C('#5fa7c4'),roughness:.05,metalness:.3}));pool.rotation.x=-PI/2;pool.position.set(0,.5,RC);K.meshes.push(pool);solid(K,-4.8,4.8,RC-4.8,RC+4.8,.55);
    const rt=rainTex.clone();rt.needsUpdate=true;rt.repeat.set(5,1);const rain=new THREE.Mesh(new THREE.CylinderGeometry(3.6,3.6,RH-.8,48,1,true),new THREE.MeshBasicMaterial({map:rt,transparent:true,opacity:.65,depthWrite:false,side:THREE.DoubleSide,color:C('#d9efff')}));rain.position.set(0,(RH-.8)/2+.5,RC);K.meshes.push(rain);K.anim.push(dt=>{rt.offset.y+=dt*1.8});
    const shops=[['DUTY FREE','#16306b'],['קפה · Café','#6b3a1d'],['ספרים · Books','#2f5d3a'],['שוקולד · Chocolate','#5a2f1c'],['בשמים · Perfume','#5a2f5a'],['אלקטרוניקה · Electronics','#22303c']];
    shops.forEach(([n,c],i)=>{const a=[.75,1.35,1.95,PI+.75,PI+1.35,PI+1.95][i],x=Math.sin(a)*(RR-1.2),z=RC+Math.cos(a)*(RR-1.2);const m=new THREE.Mesh(new THREE.PlaneGeometry(5,1),new THREE.MeshBasicMaterial({map:signTex(n,c,'#ffffff',1024,200)}));m.position.set(x*.98,4.4,RC+(z-RC)*.98);m.lookAt(0,4.4,RC);K.meshes.push(m);
      const sx=Math.sin(a)*(RR-2.4),sz=RC+Math.cos(a)*(RR-2.4);for(let k=-1;k<=1;k++){const px=sx+Math.cos(a)*k*1.4,pz=sz-Math.sin(a)*k*1.4;B(K,1.1,1.3,.6,px,.65,pz,['#e6dccb','#d9e3ea','#efe6f2'][i%3],a);for(let q=0;q<4;q++)B(K,.2,.25,.15,px-.35+q*.24,1.42,pz,['#c0392b','#e0a526','#2e7d4a','#2c6fb3'][q],a);solid(K,px-.55,px+.55,pz-.55,pz+.55,1.4)}});
    for(const a of[.4,2.4,PI+.4,PI+2.4]){const x=Math.sin(a)*8.5,z=RC+Math.cos(a)*8.5;SB(K,2.2,.45,.6,x,.23,z,'#3a4a5a',a)}}
  // the gates with the apron behind the glass
  shell(K,-26,26,80,94,6,{floor:TX.carpet,rep:1.6,fcol:'#4a5868',wc:'#d2d5d6',ceil:'#cfd1d2',hz0:[[0,8,4.4]],noBase:true});
  for(let x=-24;x<=24;x+=8)win(K,'z1',94,x,3.0,7.6,5.4,true);
  for(const gx of[-15,0,15]){SB(K,2.2,1.1,.7,gx,.55,92.6,'#d5d9dc');const m=new THREE.Mesh(new THREE.PlaneGeometry(2.6,.8),new THREE.MeshBasicMaterial({map:signTex('B'+(gx/15+3),'#1d2b3c','#f2c230',512,160)}));m.position.set(gx,2.6,92.2);m.rotation.y=PI;K.meshes.push(m);
    for(let r=0;r<3;r++)for(const s of[-1,1])SB(K,4.6,.45,.6,gx+s*3.6,.23,84+r*2.2,'#3a4a5a')}
  for(let x=-22;x<=22;x+=11)lamp(K,x,5.98,87);
  K.lights=[[0,9,17],[0,10,RC],[0,5,87]];K.bright=1;K.links=[[-15,92,2],[0,92,3],[15,92,4]].map(([x,z,g])=>({x,z,g}));
  for(const x of[-14,0,14])walkNPC(K,x,4,x,30);walkNPC(K,-22,4.2,22,4.2);walkNPC(K,-24,31.6,24,31.6);walkNPC(K,0,43,0,47);walkNPC(K,-RR+3,RC,-6,RC);walkNPC(K,6,RC,RR-3,RC);walkNPC(K,-24,82,24,82);walkNPC(K,-24,90,24,90);
  for(const x of[-21,-7,7,21])standNPC(K,x+2.7,14+R()*8,-PI/2);for(const[x,z]of[[-15,84],[3.6,86.2],[15,88.4]])seatNPC(K,x+3.6,z,0);standNPC(K,1.7,38,PI);
  K.exit=[0,0];K.spawn=[0,1.9,0];K.name='טרמינל 3 · נתב״ג'}
// ---------- inside an airliner at the gate: the jet bridge, the forward galley, the cabin (business + economy), the cockpit
const ckTex=cv(1024,256,(g,w,h)=>{g.fillStyle='#16181b';g.fillRect(0,0,w,h);for(let i=0;i<5;i++){const x=12+i*202,W=186;g.fillStyle='#04070c';g.fillRect(x,14,W,h-28);
  if(i===0||i===4){g.fillStyle='#2f7fd6';g.fillRect(x+30,24,W-60,(h-48)/2);g.fillStyle='#8a5a2b';g.fillRect(x+30,24+(h-48)/2,W-60,(h-48)/2);g.fillStyle='#ffd400';g.fillRect(x+W/2-30,h/2-2,22,4);g.fillRect(x+W/2+8,h/2-2,22,4);g.fillStyle='#fff';g.font='bold 14px Arial';g.fillText('0',x+8,h/2+5);g.fillText('120',x+W-28,h/2+5)}
  else if(i===2){g.strokeStyle='#4dff88';g.lineWidth=6;for(const c of[.3,.7]){g.beginPath();g.arc(x+W*c,h*.4,30,PI*.75,PI*1.1);g.stroke()}g.fillStyle='#fff';g.font='bold 13px Arial';g.fillText('N1  21%  21%',x+40,h*.78);g.fillStyle='#4dff88';g.fillText('GEAR DN',x+60,h*.9)}
  else{g.strokeStyle='#e8e8e8';g.lineWidth=2;g.beginPath();g.arc(x+W/2,h*.82,h*.6,PI*1.15,PI*1.85);g.stroke();g.fillStyle='#ff4df0';g.fillRect(x+W/2-1,h*.25,2,h*.55);g.fillStyle='#4dd6ff';g.font='bold 13px Arial';g.fillText('LLBG  B'+(i+1),x+10,30)}}});
function cabin(K,R,D){const LV=[['#16306b','#3d8fd6'],['#0d6c74','#e3a33a'],['#1c1d20','#d8262f']][D.li||0];
  // jet bridge: a corridor with accordion rings and a rubber canopy at the aircraft door
  shell(K,-1.1,1.1,0,8,2.4,{floor:TX.carpet,rep:1.2,fcol:'#59606a',wc:'#d6d8da',ceil:'#cfd2d4',hz1:[[0,1.0,2.1]]});
  for(let z=1;z<8;z+=1.1){B(K,2.3,.08,.12,0,2.36,z,'#9aa0a6');for(const s of[-1,1])B(K,.08,2.4,.12,s*1.12,1.2,z,'#9aa0a6')}for(let z=1.5;z<8;z+=2.2)glowBox(K,.9,.03,.3,0,2.38,z,'#f4f8ff');
  {const m=new THREE.Mesh(new THREE.PlaneGeometry(1.8,.5),new THREE.MeshBasicMaterial({map:signTex('B'+(D.gate||1)+'  ·  '+['KANAF','YAM AIR','SABRA'][D.li||0],'#1d2b3c','#f2c230',512,140)}));m.position.set(0,1.95,.12);K.meshes.push(m)}
  // the cabin: along x, door on the side at z=8; floor at the bridge level
  const z0=8,z1=11.7,zc=(z0+z1)/2,xa=-22.5,xb=3.2,H=2.25;
  shell(K,xa,xb,z0,z1,H,{floor:TX.carpet,rep:.9,fcol:LV[0]==='#1c1d20'?'#4a3a3a':'#33466a',wc:'#e9e7e2',ceil:'#efeeea',skip:['z0']});wall(K,'x',z0,xa-.09,-.5,H,[],'#e9e7e2');wall(K,'x',z0,.5,xb+.09,H,[],'#e9e7e2');
  // overhead bins and the curved ceiling panels
  for(const s of[-1,1]){const zz=s<0?z0+.32:z1-.32;B(K,xb-xa-3.6,.5,.62,(xa+xb-3.6)/2,H-.32,zz,'#f4f3ef');B(K,xb-xa-3.6,.04,.05,(xa+xb-3.6)/2,H-.6,zz+(s<0?.3:-.3),'#cfd2d6');for(let x=xa+.6;x<xb-3.6;x+=1.64)B(K,.03,.48,.02,x,H-.32,zz+(s<0?.32:-.32),'#cfd2d6')}
  glowBox(K,xb-xa-4,.02,.25,(xa+xb-4)/2,H-.02,zc,'#fff4e0');for(const s of[-1,1])glowBox(K,xb-xa-4,.02,.05,(xa+xb-4)/2,H-.6,s<0?z0+.6:z1-.6,'#cfe6ff');
  // windows along both sides
  for(let x=xa+.9;x<xb-3.8;x+=.82)for(const s of[-1,1]){const night=game.hour<6||game.hour>19.2;const m=new THREE.Mesh(new THREE.PlaneGeometry(.26,.36),new THREE.MeshBasicMaterial({map:night?VIEW.aNight:VIEW.aDay}));m.position.set(x,1.25,s<0?z0+.1:z1-.1);m.rotation.y=s<0?0:PI;K.meshes.push(m);
    if(s<0)B(K,.34,.44,.02,x,1.25,z0+.095,'#d9d9d4');else B(K,.34,.44,.02,x,1.25,z1-.095,'#d9d9d4')}
  // seats: 3 rows of business (2+2), then economy (3+3), with a passenger in many of them
  const seat=(x,z,w,col,face)=>{B(K,.5,.12,w,x,.45,z,col);B(K,.12,.75,w,x-.24,.8,z,col);B(K,.14,.18,w*.7,x-.25,1.2,z,'#f4f3ef');B(K,.5,.06,.06,x,.66,z-w/2+.03,'#3b3f44');B(K,.5,.06,.06,x,.66,z+w/2-.03,'#3b3f44');B(K,.08,.4,.08,x,.2,z,'#3b3f44')};
  const occ=[];let x=-1.2;for(let r=0;r<3;r++,x-=1.15){for(const s of[-1,1])for(const k of[0,1]){const z=s<0?z0+.45+k*.62:z1-.45-k*.62;seat(x,z,.58,'#3b2f35');if(R()<.55)occ.push([x+.05,z])}solid(K,x-.4,x+.3,z0,z0+1.4,1.25);solid(K,x-.4,x+.3,z1-1.4,z1,1.25)}
  glowBox(K,.03,.6,3.2,x+.6,1.55,zc,'#ffffff');B(K,.06,.9,3.4,x+.6,1.7,zc,'#e1dfda');
  for(let r=0;x>xa+.6;r++,x-=.82){for(const s of[-1,1])for(const k of[0,1,2]){const z=s<0?z0+.36+k*.47:z1-.36-k*.47;seat(x,z,.46,LV[0]);if(R()<.4)occ.push([x+.05,z])}solid(K,x-.36,x+.28,z0,z0+1.55,1.25);solid(K,x-.36,x+.28,z1-1.55,z1,1.25)}
  for(const[px,pz]of occ.slice(0,26))seatNPC(K,px,pz,PI/2);
  // forward galley with trolleys, the lavatory door, the flight attendant
  SB(K,.6,1.0,1.6,xb-3.3,.5,z1-.9,'#c9ccd0');B(K,.6,.06,1.6,xb-3.3,1.02,z1-.9,'#9aa0a6');for(let k=0;k<3;k++)B(K,.55,.02,.4,xb-3.3,1.4+k*.25,z1-.9,'#9aa0a6');
  B(K,.04,2.0,.8,xb-3.55,1.0,z0+.6,'#d9d9d4');glowBox(K,.03,.08,.2,xb-3.53,2.05,z0+.6,'#4dff88');standNPC(K,1.4,zc+.6,-PI/2);
  // cockpit door, cockpit (seats, glass instruments, windscreen with the apron outside)
  wall(K,'z',xb-.05,z0,z1,H,[[zc,1.05,2.0]],'#d6d4ce');B(K,.05,1.95,.8,xb-.05+.45,1.0,zc-.95,'#c9ccd0',-1.2);
  shell(K,xb,xb+2.6,z0+.35,z1-.35,2.0,{floor:TX.carpet,rep:1,fcol:'#2a2e33',wc:'#3a3f45',ceil:'#2b2f33',noBase:true});
  {const m=new THREE.Mesh(new THREE.PlaneGeometry(2.6,.55),new THREE.MeshBasicMaterial({map:ckTex}));m.position.set(xb+2.0,.95,zc);m.rotation.set(0,-PI/2,0);m.rotateX(-.35);K.meshes.push(m)}
  B(K,.6,.7,2.7,xb+2.3,.6,zc,'#1d2023');win(K,'x1',xb+2.6,zc,1.55,2.6,.7,true);B(K,.5,.1,.5,xb+1.3,1.85,zc,'#1d2023');
  for(const s of[-1,1]){SB(K,.55,.12,.55,xb+1.2,.5,zc+s*.62,'#3a3f45');B(K,.12,.8,.55,xb+.95,.9,zc+s*.62,'#3a3f45');B(K,.05,.25,.25,xb+1.6,.8,zc+s*.62,'#1a1b1d')}seatNPC(K,xb+1.25,zc+.62,PI/2);
  lamp(K,0,2.38,4);K.lights=[[0,2.1,4],[-6,2.0,zc],[-16,2.0,zc]];K.exit=[0,0];K.spawn=[0,1.6,0];K.name='מטוס '+['KANAF','YAM AIR','SABRA'][D.li||0]+' · שער B'+(D.gate||1);
  standNPC(K,-8,zc,PI/2)}
// ------------------------------------------------------------------ enter / leave
function fade(mid){if(!fadeEl){fadeEl=document.createElement('div');fadeEl.style.cssText='position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;z-index:60;transition:opacity .28s';document.body.appendChild(fadeEl)}
  fadeEl.style.opacity='1';setTimeout(()=>{try{mid()}finally{fadeEl.style.opacity='0'}},300)}
/*@include src/homes.js*/
/*@include src/eshops.js*//*@include src/mall.js*/

function build(D,V){V=V||{};const K=newCtx(),R=(()=>{let s=(Math.floor((D.seed||.5)*1e9)+(V.f||0)*7919+((V.a===undefined?-1:V.a)+1)*104729)%2147483647||7;return()=>(s=s*16807%2147483647)/2147483647})();
  if(D.k==='class')CLASSR(K,R,D,V);else if(D.k==='mall')MALL3(K,R,D,V);else if(D.k==='eshop'){TELE(K,R,D,V);if(V.mall){const M_=V.mall,ui=V.ui;K.back=()=>enter(M_,{at:ui});K.backT='חזרה לקניון ההדרים'}}else if(D.k==='cabin')cabin(K,R,D);else if(D.k==='terminal')terminal(K,R);else if(D.k==='old')oldHouse(K,R);else if(D.k==='office')office(K,R,D.name);else HOMES.scene(K,R,D,V);
  const G=new THREE.Group();G.position.set(IX,IY,IZ);
  const add=(list,mat)=>{if(!list.length)return;const m=new THREE.Mesh(merge(list),mat);m.castShadow=m.receiveShadow=true;G.add(m)};add(K.L,M.furn);add(K.W,M.wall);add(K.S,M.stoneW);add(K.G,M.glow);for(const m of K.meshes)G.add(m);
  // exit door on the inside of the entrance wall
  if(!K.noDoor){const L=[];const b=(w,h,d,x,y,z,c)=>L.push({g:new THREE.BoxGeometry(w,h,d),m:T_(x,y,z),c:C(c)});b(1.3,2.34,.06,0,1.17,.13,D.k==='office'||D.k==='terminal'||D.k==='mall'?'#2c3e48':'#6b4a2e');b(.14,2.5,.12,-.72,1.25,.12,'#3b3530');b(.14,2.5,.12,.72,1.25,.12,'#3b3530');b(1.58,.16,.12,0,2.5,.12,'#3b3530');b(.05,.22,.05,.48,1.1,.2,'#d6c27a');
    if(D.k==='terminal'){b(3.6,.5,.05,0,3.2,.14,'#16a34a')}const m=new THREE.Mesh(merge(L),vc({roughness:.5}));G.add(m)}
  scene.add(G);window.__intDim=K.bright?0:1;{const e=K.env||(K.bright?1:.4);M.wall.envMapIntensity=.55*e;M.furn.envMapIntensity=e;M.shiny.envMapIntensity=e;M.stoneW.envMapIntensity=e;G.traverse(o=>{if(o.isMesh&&o.material&&!Object.values(M).includes(o.material)&&o.material.envMapIntensity!==undefined)o.material.envMapIntensity*=e})}
  const bx=[];for(const[x0,x1,z0,z1,y1,y0]of K.COL)bx.push(solidBox(IX+(x0+x1)/2,IZ+(z0+z1)/2,x1-x0,z1-z0,IY+y1,IY+y0));
  let mx=1e9,Mx=-1e9,mz=1e9,Mz=-1e9;for(const c of K.COL){mx=Math.min(mx,c[0]);Mx=Math.max(Mx,c[1]);mz=Math.min(mz,c[2]);Mz=Math.max(Mz,c[3])}INTB.x0=IX+mx;INTB.x1=IX+Mx;INTB.z0=IZ+mz;INTB.z1=IZ+Mz;INTB.y=IY;
  const Lp=K.lights||[];LT.forEach((l,i)=>{const p=Lp[i];if(p){l.position.set(IX+p[0],IY+p[1],IZ+p[2]);l.intensity=K.li||(K.bright?.9:1.0);l.distance=K.bright?40:16}else l.intensity=0});HEMI.intensity=K.hemi||(K.bright?.25:.45);if(K.late)K.late(G);
  return{D,G,bx,K}}
function clear(){if(!cur)return;if(cur.K.free)cur.K.free();scene.remove(cur.G);cur.G.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material&&!Object.values(M).includes(o.material)){if(o.material.map&&!Object.values(TX).includes(o.material.map)&&!Object.values(VIEW).includes(o.material.map)&&o.material.map!==fidsTex)o.material.map.dispose();o.material.dispose()}});
  const S=new Set(cur.bx);for(let i=boxes.length-1;i>=0;i--)if(S.has(boxes[i]))boxes.splice(i,1);for(const c of cells.values())if(c.b.length)c.b=c.b.filter(b=>!S.has(b));
  for(const n of cur.K.npcs){const k=humans.indexOf(n);if(k>=0)humans.splice(k,1)}
  for(const l of LT)l.intensity=0;HEMI.intensity=0;cur=null;INTON=false}
function enter(D,V){if(player.car||player.veh)return;fade(()=>{V=V||{};if(D.k==='eshop'&&!V.hall)V._sv=streetPic(D,V);clear();cur=build(D,V);cur.V=V||{};INTON=true;const h=player.hum,s=cur.K.spawn;h.x=IX+s[0];h.z=IZ+s[1];h.y=IY+(s[3]||0);h.vx=h.vz=h.vy=0;h.onG=true;h.h=s[2]||0;h.sit=null;camYaw=h.h;camPitch=-.12;camDist=2.4;syncFocus();sfx('door');toast('',cur.K.name,2)})}
window.__INTF=(x,z,y)=>cur&&cur.K.floor?cur.K.floor(x,z,y):-99;
function exit(){if(!cur)return;const D=cur.D;fade(()=>{clear();const h=player.hum;h.x=D.tx;h.z=D.tz;h.y=D.up?D.y:groundY(D.tx,D.tz);h.vx=h.vz=h.vy=0;h.onG=true;h.h=Math.atan2(D.nx,D.nz);camYaw=h.h;camPitch=-.12;syncFocus();sfx('door')})}
// v163: doors work by walking through them, in and out, no key. A door goes when you keep walking into it for a moment; lifts and people still take E.
let wT=0,wL=0,wN=0,wA=[];
function walk(dt){const h=player.hum;if((wL-=dt)>0)return;if(player.car||player.veh||player.seq||game.mode!=='play'||h.down>0||h.sit||h._rs||h.hide||h.fm){wT=0;return}
  const[ax,ay]=axis();if(!ax&&!ay){wT=0;return}const f=fwd(camYaw);let mx=f[0]*ay-f[1]*ax,mz=f[1]*ay+f[0]*ax;const l=hyp(mx,mz)||1;mx/=l;mz/=l;
  // door in the plane at x,z; nx,nz = the way through it
  const thr=(x,z,nx,nz,r,w)=>{const dx=x-h.x,dz=z-h.z,a=dx*nx+dz*nz;return a>-.4&&a<r&&Math.abs(dx*nz-dz*nx)<w&&mx*nx+mz*nz>.7};
  const to=(x,z,r)=>{const dx=x-h.x,dz=z-h.z,d=hyp(dx,dz);return d<r&&(mx*dx+mz*dz)>.7*d};let go=null;
  if(cur){const K=cur.K,e=K.exit;if(thr(IX+e[0],IZ+e[1]+.1,0,-1,.75,.75))go=K.back||exit;
    else for(const a of K.acts||[]){if(a.y!==undefined&&Math.abs(h.y-IY-a.y)>1.2)continue;if(a.w?thr(IX+a.w[0],IZ+a.w[1],a.w[2],a.w[3],.75,a.w[4]||.65):a.go&&to(IX+a.x,IZ+a.z,.9)){go=a.f;break}}
    if(!go)for(const q of K.links||[])if(to(IX+q.x,IZ+q.z,1.3)){const D=LIVE.find(c=>c.k==='cabin'&&c.gate===q.g);if(D){go=()=>enter(D);break}}}
  else{if((wN-=dt)<0){wN=.3;wA=LIVE.filter(D=>!D.inp&&Math.abs(h.x-D.tx)+Math.abs(h.z-D.tz)<7)}for(const D of wA)if(!D.inp&&Math.abs(h.y-D.y)<1.5&&thr(D.fx,D.fz,-D.nx,-D.nz,.8,.7)){go=()=>enter(D);break}}
  if(!go){wT=0;return}if((wT+=dt)>.09){wT=0;wL=1.3;(window.__wcDoor||(q=>q()))(go)}}
function prompt(){if(player.car||player.veh)return null;const h=player.hum;if(!cur){const q=INP.prompt();if(q)return q}
  if(cur){const e=cur.K.exit;{const ed=hyp(h.x-(IX+e[0]),h.z-(IZ+e[1]+.6));let ba=null,bd=9;for(const a of cur.K.acts||[]){if(a.y!==undefined&&Math.abs(h.y-IY-a.y)>1.2)continue;const ax=a.n?a.n.x:IX+a.x,az=a.n?a.n.z:IZ+a.z,d=hyp(h.x-ax,h.z-az);if(d<(a.r||1.4)&&d<bd&&(d<ed||ed>1.6)){bd=d;ba=a}}if(ba)return ba.w||ba.go?{w:1,t:'🚪 '+ba.t,f:ba.f}:{k:'E',t:ba.t,f:ba.f}}if(hyp(h.x-(IX+e[0]),h.z-(IZ+e[1]+.6))<1.6)return cur.K.back?{w:1,t:'🚪 '+cur.K.backT,f:cur.K.back}:{w:1,t:'🚪 '+(cur.D.k==='cabin'?'חזרה לשרוול':'יציאה החוצה'),f:exit};
    for(const l of cur.K.links||[]){if(hyp(h.x-(IX+l.x),h.z-(IZ+l.z))<2.2){const D=LIVE.find(q=>q.k==='cabin'&&q.gate===l.g);if(D)return{w:1,t:'🚪 עלייה למטוס · שער B'+l.g,f:()=>enter(D)}}}return null}
  let best=null,bd=1.7;for(const D of LIVE){if(D.inp)continue;const d=Math.abs(h.x-D.tx)+Math.abs(h.z-D.tz);if(d<bd&&Math.abs(h.y-D.y)<1.5){bd=d;best=D}}
  return best?{w:1,t:'🚪 כניסה: '+(best.name||NAMES[best.k]),f:()=>enter(best)}:null}
function update(dt){try{INP.update(dt)}catch(e){console.error('INP',e)}try{SHOPG.update(dt)}catch(e){console.error('SHOPG',e)}walk(dt);if(!cur)return;for(const f of cur.K.anim)f(dt);const h=player.hum;if(h.x<2900||h.y<IY-6){if(h.y<IY-6&&h.x>2900){const D=cur.D;clear();h.x=D.tx;h.z=D.tz;h.y=D.up?D.y:groundY(D.tx,D.tz);syncFocus()}else clear()}}
return{init,prompt,update,enter,exit,leave(){clear()},get on(){return!!cur},get name(){return cur?cur.K.name:''},get cur(){return cur},LIVE:()=>LIVE};
})();
window.__INT=INT;
