/* ---------- build the eastern mainland: נתב"ג (LLBG) terminal 3, Route 1 through שער הגיא, and ירושלים (Jaffa Road, the market, the Old City walls) ---------- */
const ISR=(()=>{const{V3,GB,MX,along}=IG;let ISR_SIGN=null;
const SG=(x,z)=>groundY(x,z);
function textTex(txt,w,h,font,col){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle=col||'#16181a';g.font=font;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,w/2,h/2+2);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t}
// ---------------------------------------------------------------- textures and materials
const stoneTex=tex(512,512,(g,w,h)=>{g.fillStyle='#e6dccb';g.fillRect(0,0,w,h);const rows=8;for(let r=0;r<rows;r++){const y=r*h/rows,bh=h/rows;let x=-(r%2)*40;
  while(x<w){const bw=60+Math.random()*70,v=Math.random();g.fillStyle=`rgb(${222+v*28|0},${210+v*26|0},${184+v*24|0})`;g.fillRect(x+2,y+2,bw-4,bh-4);
    for(let k=0;k<40;k++){g.fillStyle=`rgba(${Math.random()<.5?90:255},${Math.random()<.5?80:240},60,${Math.random()*.08})`;g.fillRect(x+Math.random()*bw,y+Math.random()*bh,2+Math.random()*5,2+Math.random()*4)}x+=bw}
  g.fillStyle='rgba(120,100,70,.55)';g.fillRect(0,y,w,2)}},true);
const stoneMat=weather(new THREE.MeshStandardMaterial({map:stoneTex,vertexColors:true,roughness:.88,metalness:0}),2);
const glassTex=tex(256,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#5f7f98');gr.addColorStop(.5,'#2e4a60');gr.addColorStop(1,'#445f73');g.fillStyle=gr;g.fillRect(0,0,w,h);
  g.fillStyle='rgba(255,255,255,.07)';for(let k=0;k<6;k++)g.fillRect(Math.random()*w,0,10+Math.random()*30,h);g.fillStyle='#c9ced2';g.fillRect(0,0,w,6);g.fillRect(0,0,6,h);g.fillStyle='#9aa1a6';g.fillRect(0,h/2-2,w,4)},true);
const glassMat=new THREE.MeshStandardMaterial({map:glassTex,roughness:.07,metalness:.75,envMapIntensity:1.7});
const whiteMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.45,metalness:.12});
const roofMat=new THREE.MeshStandardMaterial({color:C('#c3c8cc'),roughness:.32,metalness:.65,side:THREE.DoubleSide,envMapIntensity:1.2});
const roadMat=weather(new THREE.MeshStandardMaterial({map:gAsphalt.map,normalMap:gAsphalt.normalMap,roughness:.85,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1}),2);
const paintMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
const mesh=(g,m,sh)=>{const o=new THREE.Mesh(g,m);o.castShadow=sh!==false;o.receiveShadow=true;scene.add(o);return o};
// a box into a GB with world-space UVs (so textures keep a constant scale)
function boxW(b,x0,x1,y0,y1,z0,z1,col,s){s=s||3;const q=(p,u,v)=>{const i=b.p.length/3;p.forEach((P,k)=>b.v(P[0],P[1],P[2],col,u[k]/s,v[k]/s));b.i.push(i,i+1,i+2,i,i+2,i+3)};
  q([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],[x0,x1,x1,x0],[y0,y0,y1,y1]);q([[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0]],[x1,x0,x0,x1],[y0,y0,y1,y1]);
  q([[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]],[z1,z0,z0,z1],[y0,y0,y1,y1]);q([[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]],[z0,z1,z1,z0],[y0,y0,y1,y1]);
  q([[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]],[x0,x1,x1,x0],[z1,z1,z0,z0])}
function geoN(b){const g=b.geo();g.computeVertexNormals();return g}
// flat plates of paving at a fixed height
function plate(x0,x1,z0,z1,y,map,col,uvS,po){const g=new THREE.PlaneGeometry(x1-x0,z1-z0);g.rotateX(-PI/2);const uv=g.attributes.uv,p=g.attributes.position;for(let k=0;k<uv.count;k++)uv.setXY(k,(p.getX(k)+(x0+x1)/2)/uvS,(p.getZ(k)+(z0+z1)/2)/uvS);
  const m=new THREE.Mesh(g,weather(new THREE.MeshStandardMaterial({map:map.map,normalMap:map.normalMap,roughness:.9,color:C(col),polygonOffset:!!po,polygonOffsetFactor:po?-1:0,polygonOffsetUnits:po?-1:0}),1));m.position.set((x0+x1)/2,y,(z0+z1)/2);m.receiveShadow=true;scene.add(m);return m}
// ---------------------------------------------------------------- terrain
const MASK=[[350,412,-208,208],[412,536,-150,150],[JX0,JX1,-JZ,JZ]];
const masked=(x,z)=>MASK.some(m=>x>m[0]+1.5&&x<m[1]-1.5&&z>m[2]+1.5&&z<m[3]-1.5);
function terrain(X0,X1,Z0,Z1,st,own){const nx=Math.round((X1-X0)/st),nz=Math.round((Z1-Z0)/st),g=new THREE.PlaneGeometry(X1-X0,Z1-Z0,nx,nz);g.rotateX(-PI/2);
  const p=g.attributes.position,col=new Float32Array(p.count*3),uv=g.attributes.uv;
  const dry=C('#c9bd8c'),dry2=C('#a9aa72'),pine=C('#7f8a52'),rock=C('#d6ccb4'),pave=C('#cfc4ab'),sand=C('#e1cf9f'),wet=C('#a99368');
  for(let k=0;k<p.count;k++){const x=p.getX(k)+(X0+X1)/2,z=p.getZ(k)+(Z0+Z1)/2;let y=eastY(x,z);if(y===null)y=-3.5;if(!own(x,z))y=Math.min(y,-.8);if(masked(x,z))y-=.35;p.setXYZ(k,x,Math.max(y,-9),z);uv.setXY(k,x/8,z/8);
    const o=eOut(x,z),n1=Math.sin(x*.05)*Math.cos(z*.043)+.5*Math.sin(x*.13+z*.07);let c=dry.clone().lerp(dry2,smo(-.4,.8,n1));
    if(x>540&&Math.abs(z)<398){const hh=y-r1Y(Math.min(x,640));const rk=smo(.2,1.1,Math.sin(x*.09+z*.05)*.6+Math.cos(z*.12-x*.03)*.5+hh*.03);c=pine.clone().lerp(rock,rk*.75).lerp(dry,x>JX1+10?.3:0)}
    if(x>=JX0&&x<=JX1&&Math.abs(z)<=JZ)c=pave.clone();
    if(o>-10)c=sand.clone();if(o>0)c=sand.clone().lerp(wet,Math.min(1,o/8));col.set([c.r,c.g,c.b],k*3)}
  g.setAttribute('color',new THREE.BufferAttribute(col,3));g.computeVertexNormals();
  const m=new THREE.Mesh(g,weather(vc({map:gSand.map,normalMap:gGrass.normalMap,roughness:.95}),3));m.receiveShadow=true;scene.add(m);return m}
terrain(350,930,-410,430,2.5,()=>true);terrain(350,930,-810,-410,2.5,()=>true);terrain(350,930,430,810,2.5,()=>true);
terrain(240,352,262,430,2,(x,z)=>!((x>286&&x<350&&z<322)||(x<272&&z<272)));
plate(350,412,-208,208,.126,gPave,'#a9a8a2',4);                       // apron
plate(412,536,-150,150,.126,gPave,'#bdbab2',3);                       // landside paving around the terminal
plate(JX0,JX1,-JZ,JZ,JH+.126,gPave,'#d9cfb8',2.5);                    // Jerusalem stone pavement
// ---------------------------------------------------------------- roads
const road=new GB(),paint=new GB(),WH=C('#f2f2ec'),YL=C('#e8b923'),DK=C('#2c2e30');
function dens(P,step){const o=[];for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(L/step));for(let k=0;k<n;k++){const t=k/n;o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}o.push(P[P.length-1].slice());return o}
function nrm(P,i){const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;return[-dz/l,dx/l]}
function strip(P,w,dy){P=dens(P,3);const o=road.p.length/3;for(let i=0;i<P.length;i++){const[nx,nz]=nrm(P,i);for(const s of[-1,1]){const x=P[i][0]+nx*s*w/2,z=P[i][1]+nz*s*w/2;road.v(x,SG(x,z)+dy,z,WH,x/10,z/10)}}
  for(let i=0;i<P.length-1;i++){const a=o+i*2;road.i.push(a,a+2,a+1,a+1,a+2,a+3)}}
function line(P,off,w,col,dash,gap,dy){P=dens(P,1);let s=0;for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);const on=!dash||((s%(dash+gap))<dash);s+=L;if(!on)continue;
    const[nx,nz]=nrm(P,i),[mx,mz]=nrm(P,i+1);const k=paint.p.length/3;for(const[q,n_]of[[a,[nx,nz]],[b,[mx,mz]]])for(const e of[-1,1]){const x=q[0]+n_[0]*(off+e*w/2),z=q[1]+n_[1]*(off+e*w/2);paint.v(x,SG(x,z)+(dy||.075),z,col)}
    paint.i.push(k,k+2,k+1,k+1,k+2,k+3)}}
const CONN=[[256,262],[256,326],[260,338],[270,345],[462,345],[472,341],[476,331],[476,-148]];
strip(CONN,10,.05);line(CONN,0,.14,WH,3,6);line(CONN,4.6,.14,WH);line(CONN,-4.6,.14,WH);
const R1=[[481,0],[642,0]],JAF=[[640,0],[770,0]];
strip(R1,14,.05);line(R1,0,.15,WH,3,6);line(R1,6.4,.15,WH);line(R1,-6.4,.15,WH);
strip(JAF,16,.05);line(JAF,7.4,.14,WH);line(JAF,-7.4,.14,WH);line(JAF,2.0,.14,YL);line(JAF,-2.0,.14,YL);
line(JAF,0,2.8,C('#9d9a93'),0,0,.07);for(const s of[-.72,.72])line(JAF,s,.09,C('#55575a'),0,0,.09);       // embedded tram track
const XS=[680,715,750],ZS=[-115,115];
for(const x of XS)for(const[z0,z1]of[[-233,-121],[-109,-8],[8,109],[121,233]]){const P=[[x,z0],[x,z1]];strip(P,12,.05);line(P,0,.12,WH,2,4)}
for(const z of ZS)for(const[x0,x1]of[[642,674],[686,709],[721,744],[756,833]]){const P=[[x0,z],[x1,z]];strip(P,12,.05);line(P,0,.12,WH,2,4)}
for(const x of XS)for(const z of[0,-115,115])for(const s of[-1,1]){const zz=z+s*(z?7.5:9.5);for(let q=0;q<6;q++){const xx=x-4.4+q*1.75;line([[xx,zz-1.4],[xx,zz+1.4]],0,.85,WH,0,0,.08)}}
/*HOODS*/
mesh(road.geo(),roadMat,false);mesh(paint.geo(),paintMat,false);
// ---------------------------------------------------------------- LLBG: concourse, Terminal 3 hall, jet bridges, tower, parking, signs, flags
const W1=C('#eceeef'),W2=C('#d9dcdf'),ST=C('#5d6166'),G0=.12;
{const b=new GB(),gl=new GB();
  // concourse: glazed airside facade, white landside, roof slab
  boxW(b,412.6,426,G0,10.5,-128,128,W1);boxW(b,411.6,427,10.5,11.2,-129.5,129.5,W2);
  boxW(gl,412.3,412.6,G0+.3,10.4,-127.5,127.5,W1,3.2);
  // the hall with its curved roof; glass on the landside and the ends
  boxW(b,428,429,G0,14,-80,80,W1);boxW(gl,465.4,465.7,G0,14.8,-80,80,W1,3.2);for(const s of[-1,1])boxW(gl,428,466,G0,14,s*80-.15,s*80+.15,W1,3.2);
  {const sb=new GB();for(let z=-78;z<=78;z+=9.75)boxW(sb,465.6,466.5,G0,14.9,z-.7,z+.7,C('#efe4cc'),2.5);for(const s of[-1,1])boxW(sb,428,466.6,G0,14.9,s*80-(s>0?.3:-.3)-.5,s*80-(s>0?.3:-.3)+.5,C('#efe4cc'),2.5);
   boxW(sb,465.4,466.7,13.2,14.9,-80.5,80.5,C('#e6d9bd'),2.5);const sm=new THREE.Mesh(geoN(sb),stoneMat);sm.castShadow=sm.receiveShadow=true;scene.add(sm)}
  const rg=new GB(),N=24;for(let i=0;i<=N;i++){const x=426.5+41*i/N,y=14+6.5*(1-((x-447)/20.5)**2);for(const z of[-83,83])rg.v(x,y,z,W1)}
  for(let i=0;i<N;i++){const a=i*2;rg.i.push(a,a+1,a+2,a+1,a+3,a+2)}mesh(rg.geo(),roofMat);
  for(const s of[-1,1]){const cap=new GB();for(let i=0;i<=N;i++){const x=428+38*i/N,y=14+6.5*(1-((x-447)/20.5)**2);cap.v(x,14,s*80,W1,x/3.2,14/3.2);cap.v(x,y,s*80,W1,x/3.2,y/3.2)}for(let i=0;i<N;i++){const a=i*2;cap.i.push(a,a+2,a+1,a+1,a+2,a+3)}mesh(cap.geo(),new THREE.MeshStandardMaterial({map:glassTex,roughness:.07,metalness:.75,side:THREE.DoubleSide}))}
  // drop-off canopy and columns
  boxW(b,466,482,5.6,6.3,-76,76,W2);boxW(b,481.6,482,6.3,7.3,-76,76,C('#c9cdd0'));for(let z=-70;z<=70;z+=14){boxW(b,470.3,470.9,G0,5.6,z-.3,z+.3,W1);boxW(b,481.9,482.7,G0,5.6,z-.4,z+.4,W1);boxW(b,481.9,482.5,6.3,11.2,z-.15,z+.15,ST)}
  boxW(gl,466.2,482.4,11.2,11.35,-76,76,W1,3.2);for(let z=-76;z<=76;z+=4)boxW(b,466.2,482.4,11.35,11.6,z-.06,z+.06,ST);
  // jet bridges
  for(const zg of[-88,-44,0,44,88]){const zb=zg-3;boxW(b,399.2,412.3,2.75,5.35,zb-1.35,zb+1.35,W2);boxW(gl,399.3,412.2,3.6,4.6,zb-1.4,zb+1.4,W1,3.2);boxW(b,396.3,399.2,2.6,5.6,zb-1.4,zg-.15,C('#2b2d30'));
    boxW(b,402.1,402.7,G0,2.75,zb-.3,zb+.3,ST);boxW(b,401.5,403.3,G0,.7,zb-1.1,zb+1.1,C('#3a3c3f'));solidBox(405.8,zb,13.2,2.7,5.5,2.7);solidBox(402.4,zb,.8,.8,2.8)}
  mesh(geoN(b),whiteMat);mesh(geoN(gl),glassMat,false);
  solidBox(419.3,0,13.4,256,11.2);solidBox(447,0,38,160,20);for(let z=-70;z<=70;z+=14){solidBox(470.6,z,.6,.6,5.6);solidBox(482.3,z,.8,.8,5.6)}}
// signs
{const sgn=(t,w,h,x,y,z,ry,font,col,bg)=>{const c=document.createElement('canvas');c.width=2048;c.height=Math.round(2048*h/w);const g=c.getContext('2d');if(bg){g.fillStyle=bg;g.fillRect(0,0,c.width,c.height)}g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';const LS=String(t).split('\n');
   LS.forEach((l,k,a)=>{let fs=Math.min(+font.match(/(\d+)px/)[1],Math.floor(c.height/a.length*.78));g.font=font.replace(/\d+px/,fs+'px');const mw=g.measureText(l).width;if(mw>c.width*.94){fs=Math.floor(fs*c.width*.94/mw);g.font=font.replace(/\d+px/,fs+'px')}g.fillText(l,c.width/2,c.height*(k+.5)/a.length+fs*.04)});const tx=new THREE.CanvasTexture(c);tx.encoding=THREE.sRGBEncoding;tx.anisotropy=8;
   const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:tx,transparent:!bg,roughness:.5,emissive:C('#ffffff'),emissiveMap:tx,emissiveIntensity:.18}));m.position.set(x,y,z);m.rotation.y=ry;scene.add(m);return m};
  sgn('נמל התעופה בן גוריון',36,2.7,467.85,14.15,0,PI/2,'bold 300px Arial, sans-serif','#14305e','#f4f6f7');
  sgn('BEN GURION AIRPORT  ·  TERMINAL 3',30,1.0,467.85,12.2,0,PI/2,'bold 120px Arial, sans-serif','#ffffff','#14305e');
  sgn('יציאות  ✈  Departures',16,.9,482.1,6.8,0,PI/2,'bold 200px Arial, sans-serif','#14305e','#f2c230');sgn('הגעות  ·  Arrivals',10,.7,482.8,4.9,0,PI/2,'bold 200px Arial, sans-serif','#ffffff','#14305e');
  sgn('TLV  ·  נתב״ג',22,2.4,411.4,8.4,0,-PI/2,'bold 230px Arial, sans-serif','#14305e');
  for(const[k,zg]of[[1,-88],[2,-44],[3,0],[4,44],[5,88]])sgn('B'+k,2.2,1.3,411.4,6.4,zg+4,-PI/2,'bold 900px Arial, sans-serif','#f2c230','#1d2b3c');
  // green Route 1 gantries (Israeli intercity style)
  const gantry=(x,z,dir,lines)=>{const b=new GB();const y0=SG(x,z);for(const s of[-1,1])boxW(b,x-.2,x+.2,y0,y0+7.4,z+s*8.6-.2,z+s*8.6+.2,C('#8a8f94'));boxW(b,x-.25,x+.25,y0+6.4,y0+7,z-8.8,z+8.8,C('#8a8f94'));mesh(geoN(b),whiteMat);
    sgn(lines,9,3.2,x+dir*.3,y0+8.1,z,dir>0?PI/2:-PI/2,'bold 250px Arial, sans-serif','#ffffff','#0b6b3a');solidCirc(x,z-8.6,.3,y0+8);solidCirc(x,z+8.6,.3,y0+8)};
  gantry(520,0,-1,'ירושלים  1  Jerusalem\nמבשרת · שער הגיא');gantry(500,0,1,'נתב״ג  ·  תל אביב\nBen Gurion · Tel Aviv');
  {const x=256,z=300,y0=SG(x,z),b=new GB();for(const s of[-1,1])boxW(b,x+s*6.2-.2,x+s*6.2+.2,y0,y0+7.4,z-.2,z+.2,C('#8a8f94'));boxW(b,x-6.4,x+6.4,y0+6.4,y0+7,z-.25,z+.25,C('#8a8f94'));mesh(geoN(b),whiteMat);
   sgn('נמל התעופה בן גוריון ✈  ·  ירושלים 1\nBen Gurion Airport · Jerusalem',11,3.2,x,y0+8.1,z-.3,PI,'bold 200px Arial, sans-serif','#ffffff','#0b6b3a');solidCirc(x-6.2,z,.3,8);solidCirc(x+6.2,z,.3,8)}
  ISR_SIGN=sgn}
// the rotunda on the concourse
{const x=419,z=0,R=11,g=new THREE.CylinderGeometry(R,R,17,48,1,true);g.translate(x,G0+8.5,z);const gt=glassTex.clone();gt.needsUpdate=true;gt.repeat.set(26,3);const rm=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:gt,roughness:.07,metalness:.75,envMapIntensity:1.7,side:THREE.DoubleSide}));scene.add(rm);
 const L=[{g:new THREE.CylinderGeometry(R+.4,R+.4,.9,48),m:T_(x,G0+17.3,z),c:C('#e9eaea')},{g:new THREE.SphereGeometry(R+.2,48,12,0,2*PI,0,PI*.22),m:TR(x,G0+15.6,z,0,0,0,1,.9,1),c:C('#cfd4d8')},{g:new THREE.CylinderGeometry(R+.2,R+.2,.6,48),m:T_(x,G0+11.4,z),c:C('#e9eaea')}];
 for(let k=0;k<24;k++){const a=k/24*2*PI;L.push({g:new THREE.BoxGeometry(.35,17,.35),m:T_(x+Math.cos(a)*(R+.05),G0+8.5,z+Math.sin(a)*(R+.05)),c:C('#d8dcdf')})}
 mesh(merge(L),vc({roughness:.35,metalness:.4}));solidCirc(x,z,R,19)}
// control tower
{const L=[],x=505,z=-165,y=G0;L.push({g:new THREE.CylinderGeometry(2.6,3.2,50,24),m:T_(x,y+25,z),c:C('#d8d6d0')},{g:new THREE.CylinderGeometry(7.4,2.6,4.5,28),m:T_(x,y+52.2,z),c:C('#e9eaea')},
   {g:new THREE.CylinderGeometry(8,8,.6,28),m:T_(x,y+59.7,z),c:C('#e9eaea')},{g:new THREE.CylinderGeometry(4,4,2.6,20),m:T_(x,y+61.3,z),c:C('#d8d6d0')},{g:new THREE.CylinderGeometry(.12,.12,7,6),m:T_(x+1.5,y+66,z),c:C('#c0392b')},
   {g:new THREE.BoxGeometry(22,9,15),m:T_(x+4,y+4.5,z+2),c:C('#e4e3de')},{g:new THREE.BoxGeometry(23,.6,16),m:T_(x+4,y+9.2,z+2),c:C('#c9cccf')});
 for(let k=0;k<8;k++)L.push({g:new THREE.BoxGeometry(.25,46,.25),m:T_(x+Math.cos(k*PI/4)*2.95,y+25,z+Math.sin(k*PI/4)*2.95),c:C('#bdbab3')});
 mesh(merge(L),vc({roughness:.6}));const cab=new THREE.Mesh(new THREE.CylinderGeometry(7.6,7.2,5,28,1,true),new THREE.MeshStandardMaterial({color:C('#2a4152'),roughness:.04,metalness:.85,envMapIntensity:1.8,side:THREE.DoubleSide}));cab.position.set(x,y+57,z);scene.add(cab);
 solidCirc(x,z,3.3,64);solidBox(x+4,z+2,22,15,9.6)}
// parking lots with stall lines
const LOTS=[[486,530,22,140],[486,530,-140,-22]];
for(const[x0,x1,z0,z1]of LOTS){plate(x0,x1,z0,z1,.132,gAsphalt,'#6a6d70',6,1);for(let z=z0+6;z<z1-4;z+=13)for(const s of[-1,1])for(let x=x0+2;x<=x1-2;x+=2.8)line([[x,z+s*1.2],[x,z+s*5.6]],0,.1,WH,0,0,.15)}
// Israeli flags along Route 1 at the airport
const flagTex=tex(300,220,(g,w,h)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,h);g.fillStyle='#0038b8';g.fillRect(0,h*.1,w,h*.15);g.fillRect(0,h*.75,w,h*.15);g.strokeStyle='#0038b8';g.lineWidth=w*.03;const cx=w/2,cy=h/2,r=h*.2;
  for(const a0 of[-PI/2,PI/2]){g.beginPath();for(let k=0;k<3;k++){const a=a0+k*2*PI/3;g[k?'lineTo':'moveTo'](cx+Math.cos(a)*r,cy+Math.sin(a)*r)}g.closePath();g.stroke()}});
const flagMat=new THREE.MeshStandardMaterial({map:flagTex,side:THREE.DoubleSide,roughness:.8});const FLAGS=[];
for(const[x,z]of[[486,-10],[492,-10],[498,-10],[486,10],[492,10],[498,10],[700,-12],[740,-12],[762,26],[762,-26]]){const y0=SG(x,z);mesh(new THREE.CylinderGeometry(.06,.08,9,8).translate(x,y0+4.5,z),new THREE.MeshStandardMaterial({color:C('#d0d3d4'),metalness:.7,roughness:.3}));
  const g=new THREE.PlaneGeometry(2.6,1.9,8,1);g.translate(1.3,0,0);const f=new THREE.Mesh(g,flagMat);f.position.set(x,y0+8,z);f.castShadow=true;scene.add(f);FLAGS.push(f);solidCirc(x,z,.12,9)}
// airliners parked at the gates (static), plus ground carts
const PARKED_LINERS=[];function liners(){for(const[k,zg]of[[0,-88],[1,-44],[2,0],[0,44],[1,88]]){const xp=382,zp=zg+1.95;PARKED_LINERS.push(makeLinerStatic(k,xp,zp,PI/2))}}
for(const[k,zg]of[[0,-88],[1,-44],[2,0],[0,44],[1,88]]){const xp=382,zp=zg+1.95;
  solidBox(xp,zp,39,3.9,5.4);solidBox(xp+(-1.2),zp,9,36,3.6,1.5);for(const s of[-1,1])solidBox(xp+2.3,zp+s*5.25,3.8,1.9,2.2)}
{const L=[];for(const zg of[-44,44]){const z=zg+9;for(let k=0;k<3;k++)L.push({g:new THREE.BoxGeometry(1.4,.9,2.4),m:T_(392-k*3,G0+.75,z),c:C('#5b6f86')},{g:new THREE.BoxGeometry(1.5,.15,2.5),m:T_(392-k*3,G0+.3,z),c:C('#2b2d30')});
  L.push({g:new THREE.BoxGeometry(1.7,1.3,2.6),m:T_(395.5,G0+.85,z),c:C('#f2c230')});solidBox(391,z,11,2.6,1.4)}mesh(merge(L),vc({roughness:.6}))}
// ---------------------------------------------------------------- Route 1: pines on the hills, the Chords Bridge at the city entrance
{let placed=0;for(let k=0;k<9000&&placed<1500;k++){const x=548+sr()*330,z=-345+sr()*720,az=Math.abs(z);if(x>=JX0-4&&az<=JZ+6)continue;if(x<662&&az<17)continue;if(eOut(x,z)>-14)continue;
  const y=eastY(x,z);if(y===null||y<1.2)continue;if(Math.abs(x-628)<6&&az<46)continue;const dn=.5+.5*Math.sin(x*.05+1)*Math.cos(z*.04);if(sr()>dn+.3)continue;trees.push([x,z,srr(.8,1.3)]);placed++}}
{const xd=628,yd=r1Y(xd)+8.6,b=new GB(),cab=new GB(),W=C('#f4f4f2');
  for(let z=-46;z<46;z+=2)boxW(b,xd-1.8,xd+1.8,yd-.8,yd,z,z+2,W);for(let z=-46;z<46;z+=2)for(const s of[-1,1])boxW(b,xd+s*1.75-.03,xd+s*1.75+.03,yd,yd+1.1,z,z+2,C('#c9cfd3'));
  for(const s of[-1,1]){const z=s*46,y0=SG(xd,z);if(y0<yd-1)boxW(b,xd-2,xd+2,Math.min(y0,yd)-.5,yd-.8,z-(s>0?2:0),z+(s>0?0:2),W);}
  const pb=V3(636,SG(636,-14),-14),pt=V3(631,pb.y+62,-14);b.add(new THREE.BoxGeometry(2.6,1,2.6),along(pb,pt),W);
  for(let z=-44;z<=44;z+=3.5){const t=(z+44)/88,a=pt.clone().lerp(pb,.05+.45*Math.abs(t-.5)*2*.7+.02),c=V3(xd,yd+.1,z);cab.add(new THREE.CylinderGeometry(.05,.05,1,5),along(a,c),C('#e8e8e4'))}
  mesh(geoN(b),whiteMat);mesh(cab.geo(),new THREE.MeshStandardMaterial({vertexColors:true,metalness:.8,roughness:.3}),false);solidCirc(636,-14,1.6,pb.y+62)}
// ---------------------------------------------------------------- Jerusalem: stone buildings along the streets
const JB=JH-.03,stoneT=()=>spick(tintJ);
function fillBlock(x0,x1,z0,z1,o){o=o||{};const fl=o.fl||[3,6];const put=(cx,cz,w,d)=>{if(o.skip&&o.skip(cx,cz,w,d))return;building(cx,cz,w,d,fl[0]+Math.floor(sr()*(fl[1]-fl[0]+1)),sr()<.6?0:1,stoneT(),{square:true,base:JB})};
  const W=x1-x0,D=z1-z0;if(W<9||D<9)return;const dd=Math.min(13,Math.max(9,Math.min(W,D)/2-1));
  for(const side of(D<2*dd+2?[0]:[0,1])){let x=x0;while(x<x1-8){const w=Math.min(x1-x,srr(11,16));if(w<8)break;const d=Math.min(dd,srr(10,13),D);put(x+w/2,side?z1-d/2:z0+d/2,w-.4,d);x+=w}}
  if(D>2*dd+9)for(const side of[0,1]){let z=z0+dd+.5;while(z<z1-dd-8){const w=Math.min(z1-dd-.5-z,srr(11,15));if(w<8)break;const d=Math.min(dd,srr(10,13),W/2);put(side?x1-d/2:x0+d/2,z+w/2,d,w-.4);z+=w}}}
const XB=[[646,671],[689,706],[724,741],[759,832]],ZB=[[-232,-124],[-106,-11],[11,106],[124,232]];
const MKT={x0:689,x1:706,z0:-106,z1:-11};
for(const[x0,x1]of XB)for(const[z0,z1]of ZB){
  if(x0===689&&z0===-106){fillBlock(x0,x1,z0,z0+13,{fl:[4,6]});continue}                                       // market below
  if(x0===759&&Math.abs(z0)<110){const a=z0<0?[z0,OLDC.z0-5]:[OLDC.z1+5,z1];fillBlock(759,832,a[0],a[1],{fl:[3,5]});continue}
  fillBlock(x0,x1,z0,z1,{fl:Math.abs(z0)<20||Math.abs(z1)<20?[4,7]:[3,6]})}
// Mahane Yehuda: two rows of stalls under a canopy
{const L=[],cols=['#c0392b','#e0a526','#2e7d4a','#d35400','#8e44ad','#2c6fb3'],fr=['#d6452b','#f2b134','#7cb342','#ef7d22','#a0303a','#f4d03f'],y=JH+.12;
 for(let z=MKT.z0+15;z<MKT.z1-2;z+=3.6)for(const s of[-1,1]){const x=697.5+s*4.6,c=C(spick(cols));L.push({g:new THREE.BoxGeometry(3.4,.9,3.2),m:T_(x,y+.45,z),c:C('#7a5a3c')},{g:new THREE.BoxGeometry(3.4,.08,3.3),m:TR(x-s*.4,y+2.5,z,0,0,s*.25),c},
   {g:new THREE.BoxGeometry(.08,2.4,.08),m:T_(x-s*1.6,y+1.2,z-1.5),c:C('#555')},{g:new THREE.BoxGeometry(.08,2.4,.08),m:T_(x-s*1.6,y+1.2,z+1.5),c:C('#555')});
   for(let k=0;k<6;k++)L.push({g:new THREE.SphereGeometry(.28,8,6),m:T_(x-s*.9+(k%2)*.6*-s,y+1.05,z-1.2+k*.48),c:C(spick(fr))});solidBox(x,z,3.4,3.2,1.2)}
 L.push({g:new THREE.BoxGeometry(17,.2,MKT.z1-MKT.z0-14),m:T_(697.5,y+6.4,(MKT.z0+13+MKT.z1)/2),c:C('#d9d4c8')});
 for(let z=MKT.z0+15;z<MKT.z1;z+=10)for(const s of[-1,1])L.push({g:new THREE.BoxGeometry(.3,6.4,.3),m:T_(697.5+s*8.2,y+3.2,z),c:C('#4a4d50')});
 mesh(merge(L),vc({roughness:.7}));
 ISR_SIGN('שוק מחנה יהודה',12,1.6,697.5,JH+5.2,MKT.z1+.2,0,'bold 220px Arial, sans-serif','#f4e2b0','#5a2a1c')}
// ---------------------------------------------------------------- the Old City: walls, Jaffa Gate, Tower of David, a warren of stone houses
{const b=new GB(),y0=JH+.12,H=12,T=3.2,S=C('#f3ece0'),S2=C('#e6dccb'),{x0,x1,z0,z1}=OLDC;
  const wall=(ax0,ax1,az0,az1,yb,yt)=>{boxW(b,ax0,ax1,yb,yt,az0,az1,S,4)};
  wall(x0,x0+T,z0,-4,y0,y0+H);wall(x0,x0+T,4,z1,y0,y0+H);wall(x0,x0+T,-4,4,y0+6.6,y0+H);
  wall(x1-T,x1,z0,z1,y0,y0+H);wall(x0,x1,z0,z0+T,y0,y0+H);wall(x0,x1,z1-T,z1,y0,y0+H);
  for(const[cx,cz]of[[x0,z0],[x0,z1],[x1,z0],[x1,z1]])boxW(b,cx-4.5,cx+4.5,y0,y0+H+3,cz-4.5,cz+4.5,S2,4);
  for(const s of[-1,1])boxW(b,x0-1.2,x0+.2,y0,y0+H+1.5,s*4-(s>0?0:2.4),s*4+(s>0?2.4:0),S2,4);
  // merlons along the outer edges
  const mer=(ax,az,bx,bz)=>{const L=Math.hypot(bx-ax,bz-az),n=Math.floor(L/2.2);for(let k=0;k<n;k++){const t=(k+.5)/n,x=ax+(bx-ax)*t,z=az+(bz-az)*t;boxW(b,x-.45,x+.45,y0+H,y0+H+1.3,z-.45,z+.45,S,4)}};
  mer(x0+.4,z0+5,x0+.4,z1-5);mer(x1-.4,z0+5,x1-.4,z1-5);mer(x0+5,z0+.4,x1-5,z0+.4);mer(x0+5,z1-.4,x1-5,z1-.4);
  // the gate arch (a half ring of voussoirs)
  for(let k=0;k<=10;k++){const a=PI*k/10,x=x0-.05,y=y0+5.3+Math.sin(a)*2.2,z=Math.cos(a)*4.2;boxW(b,x-.15,x+.15,y-.35,y+.35,z-.35,z+.35,S2,4)}
  // Tower of David
  const tw=new THREE.CylinderGeometry(4.2,4.6,24,20);tw.translate(778,y0+12,18);b.add(tw,null,S2);for(let k=0;k<14;k++){const a=k/14*2*PI;boxW(b,778+Math.cos(a)*4-.4,778+Math.cos(a)*4+.4,y0+24,y0+25.3,18+Math.sin(a)*4-.4,18+Math.sin(a)*4+.4,S2,4)}
  const tm=new THREE.Mesh(geoN(b),stoneMat);tm.castShadow=tm.receiveShadow=true;scene.add(tm);
  solidBox(x0+T/2,(z0-4)/2,T,-4-z0,y0+H,JH);solidBox(x0+T/2,(4+z1)/2,T,z1-4,y0+H,JH);solidBox(x0+T/2,0,T,8,y0+H,y0+6.5);
  solidBox(x1-T/2,0,T,z1-z0,y0+H,JH);solidBox((x0+x1)/2,z0+T/2,x1-x0,T,y0+H,JH);solidBox((x0+x1)/2,z1-T/2,x1-x0,T,y0+H,JH);solidCirc(778,18,4.6,y0+25);
  for(const[cx,cz]of[[x0,z0],[x0,z1],[x1,z0],[x1,z1]])solidBox(cx,cz,9,9,y0+H+3,JH);
  // houses: a dense grid with a main street from the gate and a cross street
  for(let x=x0+T+1;x<x1-T-6;x+=8.6)for(let z=z0+T+1;z<z1-T-6;z+=8.6){const cx=x+3.9,cz=z+3.9;if(Math.abs(cz)<6.4)continue;if(Math.abs(cx-800)<5.5)continue;if(cx<790&&Math.abs(cz)<15)continue;if(Math.hypot(cx-778,cz-18)<9)continue;
    building(cx,cz,srr(6.4,7.6),srr(6.4,7.6),2+Math.floor(sr()*2),3,stoneT(),{square:true,base:JB})}
  ISR_SIGN('שער יפו',5,1.1,x0-1.3,y0+8.4,0,-PI/2,'bold 260px Arial, sans-serif','#f4e9cf','#2f5d4a')}
// olive trees in the plaza in front of the walls and on the wider sidewalks
for(const[x,z]of[[763,-40],[763,40],[763,-50],[763,50],[766,-45],[766,45]])trees.push([x,z,srr(.75,.95)]);
// ---------------------------------------------------------------- the light rail on Jaffa Road
const TRAM={x:660,v:0,dir:1,wait:0,stops:[697.5,742],g:null};
{const G=new THREE.Group(),L=[],y=.42,SIL=C('#c8ced3'),DKG=C('#1b2530'),RED=C('#c8102e'),GR=C('#6d7378');
 for(let k=0;k<3;k++){const zc=(k-1)*10.3;L.push({g:new THREE.BoxGeometry(2.65,2.6,10),m:T_(0,y+1.6,zc),c:SIL},{g:new THREE.BoxGeometry(2.67,1.15,9.4),m:T_(0,y+2.15,zc),c:DKG},{g:new THREE.BoxGeometry(2.68,.14,9.8),m:T_(0,y+1.3,zc),c:RED},
   {g:new THREE.BoxGeometry(2.4,.35,3),m:T_(0,y+3.05,zc),c:GR},{g:new THREE.BoxGeometry(2.3,.5,9.6),m:T_(0,y+.25,zc),c:C('#3a3d40')});
   for(const s of[-1,1])for(const dz of[-2.5,2.5])L.push({g:new THREE.BoxGeometry(.04,2.0,1.3),m:T_(s*1.345,y+1.35,zc+dz),c:C('#8d959b')})}
 for(const e of[-1,1])L.push({g:new THREE.SphereGeometry(1,16,10),m:TR(0,y+1.75,e*15.4,0,0,0,1.32,1.25,.9),c:SIL},{g:new THREE.SphereGeometry(1,16,10),m:TR(0,y+2.3,e*15.65,0,0,0,1.1,.6,.62),c:DKG});
 L.push({g:new THREE.BoxGeometry(.06,1.4,.06),m:T_(0,y+3.95,0),c:C('#333')},{g:new THREE.BoxGeometry(1.6,.06,.06),m:T_(0,y+4.65,0),c:C('#333')});
 const m=new THREE.Mesh(merge(L),vc({roughness:.3,metalness:.55}));m.castShadow=true;m.receiveShadow=true;G.add(m);
 for(const e of[-1,1]){const t=textTex('1  הר הרצל',512,96,'bold 64px Arial, sans-serif','#ffb52e');const p=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.28),new THREE.MeshBasicMaterial({map:t,color:C('#ffffff')}));p.position.set(0,y+2.95,e*15.9);p.rotation.y=e>0?0:PI;G.add(p)}
 const wire=new GB();for(let x=642;x<770;x+=30){const yy=JH+.12;boxW(wire,x-.12,x+.12,yy,yy+5.6,-8.6,-8.3,C('#55595d'));boxW(wire,x-.08,x+.08,yy+5.1,yy+5.3,-8.4,0,C('#55595d'));solidCirc(x,-8.45,.25,JH+7)}mesh(geoN(wire),whiteMat);
 const cw=new GB();for(let i=0;i<64;i++){const xa=642+i*2,xb=xa+2;boxW(cw,xa,xb,JH+.12+5.07,JH+.12+5.11,-.02,.02,C('#3a3c3e'))}mesh(cw.geo(),whiteMat,false);
 G.rotation.y=PI/2;scene.add(G);TRAM.g=G}
function tramStep(dt){const T=TRAM;if(!T.g)return;const lo=662,hi=752;
  if(T.wait>0){T.wait-=dt;if(T.wait<=0)T.v=0}else{const nextStop=T.stops.concat(T.dir>0?[hi]:[lo]).filter(s=>(s-T.x)*T.dir>.5).sort((a,b)=>(a-b)*T.dir)[0];const ds=nextStop===undefined?0:Math.abs(nextStop-T.x);
    const want=Math.min(8.5,Math.sqrt(2*1.1*Math.max(0,ds-.2)));T.v+=Math.max(-2.2*dt,Math.min(1.1*dt,want-T.v));T.x+=T.v*T.dir*dt;
    if(ds<.6&&T.v<.6){T.v=0;T.wait=nextStop===hi||nextStop===lo?10:7;if(nextStop===hi||nextStop===lo)T.dir*=-1}}
  T.g.position.set(T.x,JH+.12,0);
  const h=player.hum;if(h&&!player.car&&!player.veh&&Math.abs(h.z)<1.7&&Math.abs(h.x-T.x)<16.2&&h.y<JH+4){const s=h.z>=0?1:-1;h.z=s*1.75;if(T.v>2){h.vz=s*6;h.vx=T.dir*T.v;h.down=1.2;h.tiltT=-PI/2}}
  const c=player.car;if(c&&Math.abs(c.z)<2.6&&Math.abs(c.x-T.x)<16.5&&c.y<JH+3){const s=c.z>=0?1:-1;c.z=s*2.65;c.vz=s*Math.max(2,Math.abs(c.vz))}}
// ---------------------------------------------------------------- pedestrians: sidewalk segments people walk along
const SEG=HSEG.slice();const seg=(x0,z0,x1,z1,w)=>SEG.push({s:[x0,z0,x1,z1],w:w||1,L:Math.hypot(x1-x0,z1-z0)});
seg(468.2,-66,468.2,66,3);
for(const[x0,x1]of[[646,671],[689,706],[724,741],[759,768]])for(const s of[-1,1])seg(x0,s*9.6,x1,s*9.6,1.6);
for(const x of XS)for(const s of[-1,1])for(const[z0,z1]of ZB)seg(x+s*7.5,z0,x+s*7.5,z1);
for(const z of ZS)for(const s of[-1,1])for(const[x0,x1]of XB)seg(x0,z+s*7.5,x1,z+s*7.5);
seg(697.5,MKT.z0+15,697.5,MKT.z1-1,4);seg(OLDC.x0+4,0,OLDC.x1-5,0,3);seg(800,OLDC.z0+5,800,OLDC.z1-5,2);seg(763,-32,763,32,1.5);
function spawnZonePed(){const near=SEG.filter(q=>{const[a,b,c,d]=q.s;const t=Math.max(0,Math.min(1,((focus.x-a)*(c-a)+(focus.z-b)*(d-b))/(q.L*q.L||1)));return Math.hypot(a+(c-a)*t-focus.x,b+(d-b)*t-focus.z)<120});
  if(!near.length)return false;let tot=0;for(const q of near)tot+=q.L*q.w;
  for(let tr=0;tr<10;tr++){let r=Math.random()*tot,q=near[0];for(const o of near){r-=o.L*o.w;if(r<=0){q=o;break}}const t=Math.random(),[a,b,c,d]=q.s,x=a+(c-a)*t+rnd(-.5,.5),z=b+(d-b)*t+rnd(-.5,.5),dd=Math.hypot(x-focus.x,z-focus.z);
    if(dd<22||dd>115||(dd<60&&onScreen(x,z)))continue;
    if(Math.random()<.18){const h=newHuman(x,z,{state:'stand',h:rnd(-PI,PI)});h.ai.zone=q.s;return true}
    const h=newHuman(x,z,{spd:rnd(1.1,1.65)});h.ai.zone=q.s;h.ai.dir=1;pedTarget(h);return true}
  return true}
// ---------------------------------------------------------------- traffic along Route 1: the road from the city past the airport and up to Jerusalem
function lanes(P,oFn){P=dens(P,4);const mk=Q=>{const o=[];let s=0;for(let i=0;i<Q.length;i++){const[nx,nz]=nrm(Q,i),off=oFn(Q[i][0],Q[i][1]);o.push({x:Q[i][0]+nx*off,z:Q[i][1]+nz*off,s});if(i<Q.length-1)s+=Math.hypot(Q[i+1][0]-Q[i][0],Q[i+1][1]-Q[i][1])}
    for(let i=0;i<o.length;i++){const a=o[Math.max(0,i-2)],b=o[Math.min(o.length-1,i+2)];o[i].hd=Math.atan2(b.x-a.x,b.z-a.z)}return o};
  return[mk(P),mk(P.slice().reverse())]}
const laneOff=(x,z)=>x<478.5?2.6:x<640?3.6:4.6;
const LANES=[];{const[a,b]=lanes([[256,262],[256,326],[260,338],[270,345],[462,345],[472,341],[476,331],[476,14],[479,5],[488,0],[770,0]],laneOff);a.join=false;b.join=true;LANES.push(a,b);
  const[c,d]=lanes([[476,-146],[476,-14],[479,-5],[488,0],[770,0]],laneOff);LANES.push(c,d);
  for(const P of[[[476,-152],[476,-512],[480,-518],[488,-520],[862,-520]],[[476,-152],[476,-730]],[[476,352],[476,512],[480,518],[488,520],[862,520]],[[476,352],[476,730]],[[384,-600],[862,-600]],[[384,600],[862,600]]]){const[e,f]=lanes(P,()=>2.6);LANES.push(e,f)}}
const spd=(x,z)=>Math.abs(z||0)>352?12.5:x<478?11:x<545?16:x<640?21:11;
function laneAt(L,k){return L[Math.max(0,Math.min(L.length-1,k))]}
function drive(c,dt){const a=c.ai,L=a.L;
  while(a.k<L.length-2){const p=L[a.k],q=L[a.k+1],dx=q.x-p.x,dz=q.z-p.z,l2=dx*dx+dz*dz||1,t=((c.x-p.x)*dx+(c.z-p.z)*dz)/l2;if(t>=1)a.k++;else break}
  const p=L[a.k],q=L[a.k+1]||p;let la=4+Math.abs(c.vf)*.42,k=a.k+1;while(k<L.length-1&&L[k].s-p.s<la)k++;const tg=L[k];
  let want=a.v*spd(tg.x,tg.z)/14;const ah=laneAt(L,k+5);const bend=Math.abs(wrap(ah.hd-p.hd));if(bend>.35)want=Math.min(want,Math.max(6,9-bend*3));
  const rem=L[L.length-1].s-p.s;
  if(rem<14){if(L.join&&rem<8){c.ai=null;joinTraffic(c);c.traffic=true;return}want=Math.min(want,Math.sqrt(2*3*Math.max(0,rem-3)));if(rem<6&&!onScreen(c.x,c.z)&&pd(c)>25){removeCar(c);return}}
  const gap=ahead(c,6+Math.abs(c.vf)*1.5,false);if(gap<60)want=Math.min(want,Math.sqrt(2*5.5*Math.max(0,gap-1.6)));
  follow(c,tg.x,tg.z,want,dt);
  if(want>1.5&&Math.abs(c.vf)<.5)c.stuck+=dt;else c.stuck=Math.max(0,c.stuck-dt);if(c.stuck>9&&!onScreen(c.x,c.z))removeCar(c)}
let spT=0;
const CLN=[];for(const P of CLANES){const[e,f]=lanes(P,()=>2.6);CLN.push(e,f)}
function spawnRoad(){const mine=cars.filter(c=>c.ai&&c.ai.mode==='road').length;if(mine>=13)return;
  for(let tr=0;tr<12;tr++){const L=pick(Math.abs(focus.z)>1500?CLN:LANES),i=Math.floor(Math.random()*(L.length-6)),p=L[i],d=Math.hypot(p.x-focus.x,p.z-focus.z);if(d<55||d>200||(d<120&&onScreen(p.x,p.z)))continue;
    if(cars.some(c=>Math.hypot(c.x-p.x,c.z-p.z)<14))continue;let id=trafficPick();if(id==='police'||id==='police2')id='sedan';
    const c=newCar(id,p.x,p.z,p.hd,id==='van'?{col:'#f2c230'}:id==='truck'?{col:pick(TRUCKCOL)}:{});if(id==='bus')dressBus(c,0);if(id==='truck')dressTruck(c);
    c.sleep=false;const v=spd(p.x,p.z)*.7;c.vx=Math.sin(p.hd)*v;c.vz=Math.cos(p.hd)*v;c.traffic=true;c.stuck=0;c.ai={mode:'road',L,k:i,v:rnd(12.5,15.5),panic:0,rude:0};return}}
function near(){return Math.abs(focus.z)>1500||focus.x>236||(focus.z>250&&focus.x>200)}
function update(dt){tramStep(dt);spT-=dt;if(spT<=0){spT=.5;if(near())spawnRoad()}
  const t=game.time||0;for(let k=0;k<FLAGS.length;k++){const f=FLAGS[k],p=f.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,Math.sin(x*2.2-t*5.5+k)*.12*(x/2.6))}p.needsUpdate=true}}
// ---------------------------------------------------------------- parked cars: airport lots and Jerusalem curbs
function park(){liners();for(const p of HPARK)parked.push({x:p.x,z:p.z,h:p.h,id:parkPick(sr()),col:spick(carCols)});for(const[x0,x1,z0,z1]of LOTS)for(let z=z0+6;z<z1-4;z+=13)for(const s of[-1,1])for(let x=x0+3.4;x<=x1-3;x+=2.8)if(sr()<.3)parked.push({x,z:z+s*3.4,h:s>0?PI:0,id:parkPick(sr()),col:spick(carCols)});
  for(const x of XS)for(const s of[-1,1])for(const[z0,z1]of ZB)for(let z=z0+5;z<z1-4;z+=7.4)if(sr()<.28)parked.push({x:x+s*4.6,z,h:s<0?0:PI,id:parkPick(sr()),col:spick(carCols)});
  for(const z of ZS)for(const s of[-1,1])for(const[x0,x1]of XB)for(let x=x0+5;x<x1-4;x+=7.4)if(sr()<.25)parked.push({x,z:z+s*4.6,h:s<0?-PI/2:PI/2,id:parkPick(sr()),col:spick(carCols)});
  parked.push({x:489.4,z:-25.6,h:PI,id:'taxi'},{x:492.2,z:-25.6,h:PI,id:'taxi'},{x:495,z:-25.6,h:PI,id:'taxi'},{x:497.8,z:25.6,h:0,id:'minivan',col:'#f4f4ee'},{x:700,z:-118.6,h:PI/2,id:'super',col:'#f2c230'},{x:505,z:-150,h:PI/2,id:'jeep',col:'#3d4b35'})}
// ---------------------------------------------------------------- names, map
function zone(x,z){{const cn=cityName(x,z);if(cn)return cn}{const my=milY(x,z);if(my!==null&&my>0)return x>-1500?'נושאת המטוסים':'בסיס נבטים'}if(hwyY(x,z)!==null)return x>1066&&x<1082||x>1158&&x<1172?'מסילת הרכבת':(z<0?'כביש 2 · לחיפה':'כביש 90 · לאילת');if(Math.abs(z)>1000||x>1200)return z>3000?'מפרץ אילת · ים סוף':z<-2000?'מפרץ חיפה':'הים התיכון';if(x>286&&x<350&&Math.abs(z)<322)return'נמל התעופה בן גוריון';const y=eastY(x,z);if(y===null||eOut(x,z)>0)return null;{const hn=hoodName(x,z);if(hn)return hn}if(x<350)return'כביש 1 · מחלף נתב״ג';if(x<545)return'נמל התעופה בן גוריון';if(x<JX0)return'כביש 1 · שער הגיא';
  if(x>OLDC.x0&&x<OLDC.x1&&z>OLDC.z0&&z<OLDC.z1)return'העיר העתיקה · ירושלים';if(x>MKT.x0-2&&x<MKT.x1+2&&z>MKT.z0&&z<MKT.z1)return'שוק מחנה יהודה';if(Math.abs(z)<10&&x<OLDC.x0)return'רחוב יפו · ירושלים';
  if(Math.abs(z)>JZ||x>JX1)return'הרי ירושלים';return'ירושלים'}
window.drawIsraelMap=(g,k,X)=>{const P=[[350,-322],[350,-350]];for(let z=-350;z>=-745;z-=10)P.push([eCoastW(z),z]);for(let x=eCoastW(-750);x<=eCoastX(-750);x+=10)P.push([x,eCoastN(x)]);for(let z=-750;z<=750;z+=10)P.push([eCoastX(z),z]);for(let x=eCoastX(750);x>=eCoastW(750);x-=10)P.push([x,eCoastS(x)]);for(let z=745;z>=395;z-=10)P.push([eCoastW(z),z]);P.push([352,388]);for(let x=350;x>=248;x-=10)P.push([x,eCoastS(x)]);P.push([248,284],[286,284],[286,322]);
  g.fillStyle='#d6cc9f';g.beginPath();P.forEach(([x,z],i)=>i?g.lineTo(X(x),X(z)):g.moveTo(X(x),X(z)));g.closePath();g.fill();
  g.fillStyle='#8a9a5c';g.fillRect(X(548),X(-330),92*k,660*k);g.fillRect(X(JX0),X(-330),(JX1-JX0+40)*k,(330-JZ)*k);g.fillRect(X(JX0),X(JZ),(JX1-JX0+40)*k,(370-JZ)*k);
  g.fillStyle='#e8dfc6';g.fillRect(X(JX0),X(-JZ),(JX1-JX0)*k,2*JZ*k);g.fillStyle='#c9b78f';for(const[x0,x1]of XB)for(const[z0,z1]of ZB)g.fillRect(X(x0+1),X(z0+1),(x1-x0-2)*k,(z1-z0-2)*k);
  g.fillStyle='#e8dfc6';g.fillRect(X(OLDC.x0-12),X(OLDC.z0-4),(OLDC.x1-OLDC.x0+16)*k,(OLDC.z1-OLDC.z0+8)*k);g.fillStyle='#b9a173';g.fillRect(X(OLDC.x0),X(OLDC.z0),(OLDC.x1-OLDC.x0)*k,(OLDC.z1-OLDC.z0)*k);g.fillStyle='#d8c8a0';g.fillRect(X(OLDC.x0+3),X(OLDC.z0+3),(OLDC.x1-OLDC.x0-6)*k,(OLDC.z1-OLDC.z0-6)*k);
  g.fillStyle='#cfcbc1';g.fillRect(X(350),X(-208),62*k,416*k);g.fillStyle='#eef0f1';g.fillRect(X(412),X(-128),14*k,256*k);g.fillRect(X(428),X(-80),38*k,160*k);g.fillStyle='#6a6d70';for(const[x0,x1,z0,z1]of LOTS)g.fillRect(X(x0),X(z0),(x1-x0)*k,(z1-z0)*k);
  g.strokeStyle='#5d6166';g.lineCap='round';const st=(Q,w)=>{g.lineWidth=w*k;g.beginPath();Q.forEach(([x,z],i)=>i?g.lineTo(X(x),X(z)):g.moveTo(X(x),X(z)));g.stroke()};
  st(CONN,10);st([[476,0],[770,0]],14);for(const x of XS)st([[x,-233],[x,233]],12);for(const z of ZS)st([[642,z],[833,z]],12);
  g.fillStyle='#ffffff';for(const zg of[-88,-44,0,44,88]){g.fillRect(X(372),X(zg),20*k,4*k)}
  for(const b of HBLK){g.fillStyle=b.name==='סביון'?'#e7c9a9':b.name==='מודיעין'?'#e2cdb5':b.name==='רמת גן'?'#d4d7da':'#dcd8cc';g.fillRect(X(b.x0),X(b.z0),(b.x1-b.x0)*k,(b.z1-b.z0)*k)}
  for(const z of[...HZN,...HZS])st([[380,z],[878,z]],10);for(const x of HX){st([[x,-735],[x,-440]],10);st([[x,440],[x,735]],10)}st([[476,-150],[476,-440]],10);st([[476,350],[476,440]],10);
  g.fillStyle='#2b2d30';g.font=`bold ${Math.round(16*k)}px Arial`;g.textAlign='center';for(const[n,x,z]of[['רמת גן',540,-560],['פתח תקווה',750,-560],['סביון',540,560],['מודיעין',750,560]])g.fillText(n,X(x),X(z));
  g.fillStyle='#2b2d30';g.font=`bold ${Math.round(16*k)}px Arial`;g.textAlign='center';g.fillText('ירושלים',X(740),X(-170));g.fillText('נתב״ג',X(470),X(-185));g.font=`bold ${Math.round(11*k)}px Arial`;g.fillText('העיר העתיקה',X(800),X(72));g.fillText('שער הגיא',X(592),X(-40))};
return{update,drive,park,ped:()=>{if(Math.abs(focus.z)<1000&&focus.x<300&&!(focus.z>260&&focus.x>200))return false;return spawnZonePed()},zone,land:(x,z)=>{const cy=cityY(x,z);if(cy!==null)return cy>.05;const y=eastY(x,z);return y!==null&&eOut(x,z)<0},TRAM,LANES,SEG,PARKED_LINERS};
})();
window.__ISR=ISR;
