// ---------------------------------------------------------------- v92: קניון ההדרים as in Amit's walk-through video (IMG_0649): a long shop
// corridor (cream 40 cm tiles laid on the diagonal, wide terracotta strips along the walls, dark open-cell grid ceiling with round downlights,
// yellow round columns on red/black/white striped drum seats, mint-tinted shop glass with frosted lower panels in black frames, the LIFT gym
// behind clear glass), opening into a square three-storey atrium: terracotta floor with sage/cream triangle borders, white bands, black-white
// piano-key strips and a terrazzo medallion with a rosette, galleries with cream sawtooth bands over a dark downlight band, four yellow
// columns up to a glass pyramid skylight, a dark steel staircase up to קולנוע לב (black-and-white billboard, hanging film banners), a lift
// with cream tile surround and a red floor display, fire exit, A-frame boards, trolleys, bins.
function MALL2(K,R,D,V){V=V||{};const SH0=(D.shops&&D.shops.length?D.shops:[{name:'חנות',cat:'office',bg:'#333',fg:'#fff',sub:''}]).filter((s,i,a)=>a.findIndex(q=>q.name===s.name)===i);
  const CIN=SH0.find(s=>s.cat==='cinema'),SH=SH0.filter(s=>s!==CIN);
  const UW=7.2,CWd=4,UD=7,AW=12,AS=24,G1=4.4,G2=8.8,H=13.2,CH=3.8,VO=6;
  const nA=6,cp=Math.max(2,Math.ceil(Math.max(0,SH.length-nA)/2)),CL=3+cp*UW,AZ=CL,AC=AZ+AS/2;
  const tx=(w,h,f,rx,ry)=>{const t=cv(w,h,f);if(rx)t.repeat.set(rx,ry||rx);return t};
  const mesh=(g,mat,x,y,z,ry,rx)=>{const m=new THREE.Mesh(g,mat);m.position.set(x,y,z);if(ry)m.rotation.y=ry;if(rx)m.rotation.x=rx;m.receiveShadow=true;K.meshes.push(m);return m};
  const plane=(w,h,mat,x,y,z,ry,rx)=>mesh(new THREE.PlaneGeometry(w,h),mat,x,y,z,ry,rx);
  const std=(o)=>new THREE.MeshStandardMaterial(Object.assign({roughness:.6,metalness:0},o));
  // ---- textures (canvas, drawn once per visit)
  const TT=MALL2.T||(MALL2.T={
    diag:cv(512,512,(g,w)=>{g.fillStyle='#e9e1cf';g.fillRect(0,0,w,w);for(let i=0;i<900;i++){g.fillStyle=Math.random()<.5?'rgba(255,255,255,.35)':'rgba(170,150,120,.18)';g.fillRect(Math.random()*w,Math.random()*w,2,2)}
      g.strokeStyle='#b8ad98';g.lineWidth=3;for(let k=-4;k<=8;k++){g.beginPath();g.moveTo(k*128,0);g.lineTo(k*128+512,512);g.stroke();g.beginPath();g.moveTo(k*128,0);g.lineTo(k*128-512,512);g.stroke()}}),
    cream:cv(256,256,(g,w)=>{g.fillStyle='#b8ad98';g.fillRect(0,0,w,w);for(let i=0;i<4;i++)for(let j=0;j<4;j++){const v=Math.random()*10;g.fillStyle=`rgb(${236-v|0},${228-v|0},${211-v|0})`;g.fillRect(i*64+1.5,j*64+1.5,61,61)}}),
    terra:cv(256,256,(g,w)=>{g.fillStyle='#8a4632';g.fillRect(0,0,w,w);for(let i=0;i<4;i++)for(let j=0;j<4;j++){const v=Math.random()*14;g.fillStyle=`rgb(${168-v|0},${86-v*.5|0},${58-v*.4|0})`;g.fillRect(i*64+1.5,j*64+1.5,61,61)}}),
    grid:cv(256,256,(g,w)=>{g.fillStyle='#9a9b9c';g.fillRect(0,0,w,w);g.fillStyle='#4b4c4e';for(let i=0;i<8;i++)for(let j=0;j<8;j++)g.fillRect(i*32+4,j*32+4,24,24);g.fillStyle='rgba(255,255,255,.07)';for(let i=0;i<8;i++)g.fillRect(i*32+4,0,2,w)}),
    saw:cv(512,128,(g,w,h)=>{g.fillStyle='#e8d9a8';g.fillRect(0,0,w,h);for(let i=0;i<8;i++){const x=i*64;g.fillStyle='#e2d2a4';g.beginPath();g.moveTo(x,h*.38);g.lineTo(x+32,h*.92);g.lineTo(x+64,h*.38);g.closePath();g.fill();g.strokeStyle='rgba(120,100,60,.45)';g.lineWidth=2;g.beginPath();g.moveTo(x,h*.38);g.lineTo(x+32,h*.92);g.lineTo(x+64,h*.38);g.stroke()}
      g.fillStyle='#d8c697';g.fillRect(0,h*.3,w,5);g.fillStyle='#fbf3da';g.fillRect(0,0,w,h*.12)}),
    dl:cv(512,64,(g,w,h)=>{g.fillStyle='#2b2c2e';g.fillRect(0,0,w,h);for(let i=0;i<4;i++){const x=i*128+64,gr=g.createRadialGradient(x,32,2,x,32,16);gr.addColorStop(0,'#fffbe8');gr.addColorStop(.6,'#ffeeb8');gr.addColorStop(1,'rgba(43,44,46,0)');g.fillStyle=gr;g.beginPath();g.arc(x,32,16,0,7);g.fill()}}),
    stripe:cv(256,32,(g,w,h)=>{const P=['#b33a2c','#151515','#f2efe6','#151515'];for(let i=0;i<32;i++){g.fillStyle=P[i%4];g.fillRect(i*8,0,8,h)}}),
    sky:cv(512,512,(g,w)=>{const gr=g.createLinearGradient(0,0,0,w);gr.addColorStop(0,'#4f93e0');gr.addColorStop(1,'#a9cdf4');g.fillStyle=gr;g.fillRect(0,0,w,w);for(let i=0;i<14;i++){const x=Math.random()*w,y=Math.random()*w,r=20+Math.random()*50,c=g.createRadialGradient(x,y,2,x,y,r);c.addColorStop(0,'rgba(255,255,255,.85)');c.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=c;g.fillRect(x-r,y-r,2*r,2*r)}
      g.strokeStyle='#e9eef2';g.lineWidth=5;for(let i=0;i<=8;i++){g.beginPath();g.moveTo(i*64,0);g.lineTo(i*64,w);g.stroke();g.beginPath();g.moveTo(0,i*64);g.lineTo(w,i*64);g.stroke()}g.lineWidth=7;g.beginPath();g.moveTo(0,0);g.lineTo(w,w);g.moveTo(w,0);g.lineTo(0,w);g.stroke()}),
    bill:cv(1024,320,(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,0);gr.addColorStop(0,'#1b1b1b');gr.addColorStop(.5,'#9a9a9a');gr.addColorStop(1,'#efefef');g.fillStyle=gr;g.fillRect(0,0,w,h);
      for(const[x,r]of[[300,120],[560,105]]){const c=g.createRadialGradient(x,h*.55,10,x,h*.55,r);c.addColorStop(0,'#f4f4f4');c.addColorStop(.7,'#8d8d8d');c.addColorStop(1,'rgba(40,40,40,0)');g.fillStyle=c;g.beginPath();g.ellipse(x,h*.6,r*.75,r,0,0,7);g.fill()}
      g.fillStyle='#fff';g.font='bold 54px Arial';g.textAlign='right';g.fillText('קולנוע לב',w-40,80);g.font='28px Arial';g.fillText('אבן יהודה · קניון ההדרים',w-40,124)}),
    banner:cv(256,768,(g,w,h)=>{g.fillStyle='#f3f1ec';g.fillRect(0,0,w,h);const c=g.createRadialGradient(w/2,h*.62,10,w/2,h*.62,150);c.addColorStop(0,'#bdbdbd');c.addColorStop(1,'#3a3a3a');g.fillStyle=c;g.fillRect(0,h*.32,w,h*.68);
      g.fillStyle='#111';g.textAlign='center';g.font='bold 44px Arial';g.fillText('סרט חדש',w/2,90);g.font='30px Arial';g.fillText('עכשיו בקולנוע לב',w/2,140)}),
    poster:cv(256,384,(g,w,h)=>{g.fillStyle='#f4ede2';g.fillRect(0,0,w,h);g.fillStyle='#f08a3c';g.fillRect(14,14,w-28,h-28);g.fillStyle='#fff';g.textAlign='center';g.font='bold 30px Arial';g.fillText('מבצעים',w/2,70);g.font='20px Arial';for(let i=0;i<6;i++)g.fillRect(40,100+i*30,w-80,6);
      for(let i=0;i<3;i++){g.strokeStyle='#c0392b';g.lineWidth=5;g.beginPath();g.arc(60+i*68,h-70,24,0,7);g.stroke()}}),
    exit:cv(256,96,(g,w,h)=>{g.fillStyle='#16a34a';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='bold 52px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('יציאה',w/2,h/2)}),
    atr:cv(2048,2048,(g,W)=>{const S=W/AS,c=AS/2,P=(x)=>x*S;g.fillStyle='#e9e1cf';g.fillRect(0,0,W,W);
      // cream perimeter tiles
      g.strokeStyle='#b8ad98';g.lineWidth=2;for(let k=0;k<=AS/.4;k++){g.beginPath();g.moveTo(P(k*.4),0);g.lineTo(P(k*.4),W);g.stroke();g.beginPath();g.moveTo(0,P(k*.4));g.lineTo(W,P(k*.4));g.stroke()}
      const sq=(r,col)=>{g.fillStyle=col;g.fillRect(P(c-r),P(c-r),P(2*r),P(2*r))};
      // piano keys
      sq(9.6,'#f2efe6');for(let i=0;i<4;i++){const r=9.6;for(let k=0;k<2*r/.5;k++){if(k%2)continue;g.fillStyle='#161616';const a=c-r+k*.5;g.fillRect(P(a),P(c-r),P(.5),P(.55));g.fillRect(P(a),P(c+r-.55),P(.5),P(.55));g.fillRect(P(c-r),P(a),P(.55),P(.5));g.fillRect(P(c+r-.55),P(a),P(.55),P(.5))}}
      sq(9.05,'#a7583d');
      // terracotta tile joints
      g.strokeStyle='rgba(80,35,22,.55)';g.lineWidth=2;for(let k=-15;k<=15;k++){const a=c+k*.6;if(Math.abs(k*.6)>9.05)continue;g.beginPath();g.moveTo(P(a),P(c-9.05));g.lineTo(P(a),P(c+9.05));g.stroke();g.beginPath();g.moveTo(P(c-9.05),P(a));g.lineTo(P(c+9.05),P(a));g.stroke()}
      // white band + sawtooth band around the void
      const ring=(r0,r1,col)=>{g.fillStyle=col;g.fillRect(P(c-r1),P(c-r1),P(2*r1),P(r1-r0));g.fillRect(P(c-r1),P(c+r0),P(2*r1),P(r1-r0));g.fillRect(P(c-r1),P(c-r0),P(r1-r0),P(2*r0));g.fillRect(P(c+r0),P(c-r0),P(r1-r0),P(2*r0))};
      ring(6.9,7.6,'#f1ede3');ring(6.1,6.9,'#e8dcc0');
      {const r0=6.1,r1=6.9,n=Math.round(2*r1/.8);g.fillStyle='#93a88f';for(let side=0;side<4;side++)for(let k=0;k<n;k++){const a=-r1+(k+.5)*(2*r1/n),w=r1/n;let p;
          if(side===0)p=[[a-w,-r1],[a+w,-r1],[a,-r0]];else if(side===1)p=[[a-w,r1],[a+w,r1],[a,r0]];else if(side===2)p=[[-r1,a-w],[-r1,a+w],[-r0,a]];else p=[[r1,a-w],[r1,a+w],[r0,a]];
          g.beginPath();p.forEach((q,j)=>j?g.lineTo(P(c+q[0]),P(c+q[1])):g.moveTo(P(c+q[0]),P(c+q[1])));g.fill()}}
      ring(5.75,6.1,'#f1ede3');
      // terrazzo medallion turned 45 degrees with a rosette
      g.save();g.translate(P(c),P(c));g.rotate(Math.PI/4);const m=P(2.9);g.fillStyle='#f1ede3';g.fillRect(-m,-m,2*m,2*m);const m2=P(2.5);g.fillStyle='#7a3424';g.fillRect(-m2,-m2,2*m2,2*m2);
      for(let i=0;i<2600;i++){const x=(Math.random()*2-1)*m2,y=(Math.random()*2-1)*m2,r=Math.random();g.fillStyle=r<.45?'#f4f1e8':r<.75?'#141414':'#b5553a';g.beginPath();const s=4+Math.random()*12;g.moveTo(x,y);g.lineTo(x+s,y+s*.3);g.lineTo(x+s*.4,y+s);g.fill()}
      const m3=P(1.45);g.fillStyle='#ece6d8';g.fillRect(-m3,-m3,2*m3,2*m3);g.strokeStyle='#8a8378';g.lineWidth=5;for(let i=0;i<8;i++){g.save();g.rotate(i*Math.PI/4);g.beginPath();g.ellipse(0,-P(.62),P(.22),P(.62),0,0,7);g.stroke();g.restore()}
      g.beginPath();g.arc(0,0,P(1.25),0,7);g.stroke();g.beginPath();g.arc(0,0,P(.2),0,7);g.stroke();g.restore()}),
  });
  const mGlass=std({color:C('#bfe3d6'),roughness:.05,metalness:.2,transparent:true,opacity:.3,depthWrite:false,side:THREE.DoubleSide}),mFrost=std({color:C('#d4ebe2'),roughness:.35,transparent:true,opacity:.82,side:THREE.DoubleSide});
  const mGrid=std({map:TT.grid,roughness:.9}),mSaw=std({map:TT.saw,roughness:.8}),mDL=new THREE.MeshBasicMaterial({map:TT.dl});
  const gridCeil=(x0,x1,z0,z1,y)=>{const t=TT.grid.clone();t.needsUpdate=true;t.repeat.set((x1-x0)/1.2,(z1-z0)/1.2);const m=std({map:t,emissiveMap:t,emissive:C('#8a8a88'),roughness:.9});plane(x1-x0,z1-z0,m,(x0+x1)/2,y,(z0+z1)/2,0,Math.PI/2);
    for(let x=x0+1.2;x<x1-.6;x+=2.4)for(let z=z0+1.2;z<z1-.6;z+=2.4)CY(K,.17,.17,.03,x,y-.02,z,'#fff4d8',16,K.G)};
  // ---- floors
  {const m=std({map:TT.diag.clone(),roughness:.3,envMapIntensity:.7});GLASS.floor(m,.3);m.map.needsUpdate=true;m.map.repeat.set(2*CWd/2.263,CL/2.263);plane(2*CWd,CL,m,0,.004,CL/2,0,-Math.PI/2)}
  {const m=std({map:TT.atr,roughness:.32,envMapIntensity:.7});GLASS.floor(m,.3);plane(2*AW,AS,m,0,.004,AC,0,-Math.PI/2)}
  for(const s of[-1,1])B(K,.45,.012,CL,s*(CWd-.24),.008,CL/2,'#9c5038');
  // piano keys where the corridor opens into the atrium
  for(let x=-CWd+.25;x<CWd;x+=.5)B(K,.5,.012,.55,x,.009,CL-.3,Math.round((x+CWd)/.5)%2?'#151515':'#f2efe6');
  solid(K,-AW-8,AW+8,-.5,0,6);
  // ---- corridor ceiling, walls above units, entrance
  gridCeil(-CWd,CWd,0,CL,CH);B(K,.3,.6,CL,-CWd+.15,CH+.3,CL/2,'#e9dcae');B(K,.3,.6,CL,CWd-.15,CH+.3,CL/2,'#e9dcae');B(K,2*CWd+14,.25,CL,0,G1+.1,CL/2,'#efe9da');
  for(const s of[-1,1])for(let q=0;q<2;q++){const w=(CWd+7-2.2)/2-.2,c=s*(2.2+w/2+q*(w+.2));win(K,'z0',0,c,2.2,w,3.3)}
  B(K,2*CWd+14,G1,.2,0,G1/2,-.1,'#ecdfb6');B(K,4.2,.3,.2,0,3.4,.05,'#1d1e20');
  {const t=signTex('קניון ההדרים','#1f6f4a','#ffffff',1024,170);plane(3.6,.6,new THREE.MeshBasicMaterial({map:t}),0,3.95,.12)}
  // directory
  {const c=document.createElement('canvas');c.width=512;c.height=1024;const g=c.getContext('2d');g.fillStyle='#1f6f4a';g.fillRect(0,0,512,1024);g.fillStyle='#fff';g.textAlign='center';g.font='bold 52px Arial';g.fillText('קניון ההדרים',256,80);g.font='24px Arial';g.fillText('מפת הקניון',256,120);
    g.textAlign='right';SH0.forEach((s,i)=>{const y=180+i*(800/Math.max(1,SH0.length));g.fillStyle=s.bg;g.fillRect(452,y-24,40,32);g.fillStyle='#fff';g.font='bold 26px Arial';g.fillText((i+1)+'. '+s.name,436,y);g.globalAlpha=.7;g.font='18px Arial';g.fillText((s===CIN?'קומה 1 · ':'')+(s.sub||''),436,y+22);g.globalAlpha=1});
    const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;plane(1.1,2.2,new THREE.MeshBasicMaterial({map:t}),-CWd+.9,1.6,2.2,Math.PI/2);SB(K,.12,2.8,1.3,-CWd+.82,1.4,2.2,'#2f3236')}
  // ---- columns: yellow, on striped drum seats
  const column=(x,z,h,seat)=>{CY(K,.42,.42,h,x,h/2,z,'#e2bf55',24);CY(K,.5,.5,.18,x,h-.4,z,'#efe0b0',24);CY(K,.46,.46,.12,x,1.0,z,'#d9d2c0',24);solid(K,x-.45,x+.45,z-.45,z+.45,h);
    if(seat){const st=TT.stripe.clone();st.needsUpdate=true;st.repeat.set(5,1);mesh(new THREE.CylinderGeometry(1.05,1.05,.45,40,1,true),std({map:st,roughness:.5,side:THREE.DoubleSide}),x,.225,z);CY(K,1.07,1.07,.06,x,.47,z,'#6b2b22',40);solid(K,x-1,x+1,z-1,z+1,.5)}};
  for(let z=UW*1.2;z<CL-3;z+=UW*2)column(-CWd+1.1,z,CH,1);
  // ---- shop units along the corridor and the atrium sides
  const acts=[];K.acts=acts;let sp=null;
  const slots=[];for(let k=0;k<cp;k++)for(const s of[-1,1])slots.push({s,z0:1.2+k*UW,f:CWd,b:CWd+UD});for(let k=0;k<3;k++)for(const s of[-1,1])slots.push({s,z0:AZ+1.2+k*UW,f:AW,b:AW+UD,atr:1});
  SH.forEach((sh,i)=>{const sl=slots[i];if(!sl)return;const s=sl.s,z0=sl.z0,zc=z0+UW/2,fx=s*sl.f,bx=s*sl.b,cx=(fx+bx)/2,ry=s>0?-Math.PI/2:Math.PI/2,top=sl.atr?G1:CH;
    wall(K,'x',z0,Math.min(fx,bx),Math.max(fx,bx),top,[],'#ecdfb6');wall(K,'x',z0+UW,Math.min(fx,bx),Math.max(fx,bx),top,[],'#ecdfb6');wall(K,'z',bx,z0,z0+UW,top,[],'#ecdfb6');
    floorP(K,Math.min(fx,bx),Math.max(fx,bx),z0+.1,z0+UW-.1,.006,sh.cat==='cafe'||sh.cat==='rest'||sh.cat==='bakery'?TX.parquet:TX.tile,1.5,sh.cat==='fashion'?'#f2efe9':null);
    B(K,UD,.04,UW,cx,top-.05,zc,'#f6f1e4');B(K,UD-2,.04,1.2,cx,top-.08,zc,'#fffaf0',0,K.G);
    const clear=sh.cat==='gym'||sh.cat==='cafe'||sh.cat==='super';
    for(const q of[-1,1]){const gw=(UW-2.4)/2-.1,gz=zc+q*(1.1+gw/2+.05);if(!clear)mesh(new THREE.BoxGeometry(.04,1.0,gw),mFrost,fx,.55,gz);mesh(new THREE.BoxGeometry(.04,clear?2.9:1.95,gw),mGlass,fx,clear?1.5:2.0,gz);solid(K,fx-.05,fx+.05,gz-gw/2,gz+gw/2,3);
      B(K,.08,3.0,.08,fx,1.5,zc+q*1.15,'#1b1c1e');B(K,.08,3.0,.08,fx,1.5,zc+q*(UW/2-.05),'#1b1c1e');B(K,.08,.08,gw,fx,1.05,gz,'#1b1c1e');B(K,.1,.1,gw,fx,.05,gz,'#1b1c1e')}
    B(K,.1,.08,UW,fx,3.0,zc,'#1b1c1e');B(K,.04,top-3.04,UW,fx,(top+3.04)/2,zc,'#e9dcae');
    {const sw=Math.min(4.6,UW-1.4),t=signTex(sh.name,sh.cat==='gym'?'#141414':sh.bg,sh.cat==='gym'?'#ffffff':sh.fg,1024,170);plane(sw,.7,new THREE.MeshBasicMaterial({map:t}),fx-s*.06,3.42,zc,ry)}
    if(!sl.atr)B(K,.45,.012,UW,fx-s*.24,.009,zc,'#9c5038');
    MALLUNIT(K,R,sh,s,fx,bx,z0,zc,UW);
    const D2={k:'eshop',kind:'eshop',name:sh.name,sh,seed:Math.floor(R()*1e6)+i,tx:D.tx,tz:D.tz,nx:D.nx,nz:D.nz,y:D.y,x:D.x,z:D.z,ey:1};
    acts.push({x:fx-s*.7,z:zc,w:[fx,zc,s,0,1],r:1.8,t:'כניסה: '+sh.name+(sh.sub?' · '+sh.sub:''),f:()=>enter(D2,{mall:D,ui:i})});
    if(V.at===i)sp=[fx-s*1.6,zc,ry]});
  // plain corridor walls where no unit stands
  slots.forEach((sl,i)=>{if(i<SH.length)return;const s=sl.s,fx=s*sl.f,top=sl.atr?G1:CH;wall(K,'z',fx,sl.z0,sl.z0+UW,top,[],'#ecdfb6');B(K,.45,.012,UW,fx-s*.24,.009,sl.z0+UW/2,'#9c5038')});
  for(const s of[-1,1]){wall(K,'z',s*CWd,0,1.2,CH,[],'#ecdfb6');wall(K,'z',s*CWd,1.2+cp*UW,CL,CH,[],'#ecdfb6');wall(K,'z',s*AW,AZ,AZ+1.2,G1,[],'#ecdfb6');wall(K,'z',s*AW,AZ+1.2+3*UW,AZ+AS,G1,[],'#ecdfb6');wall(K,'x',AZ,s*CWd,s*AW,G1,[],'#ecdfb6')}
  // ---- atrium: walls, galleries with sawtooth bands, columns, skylight
  B(K,2*AW,H,.25,0,H/2,AZ+AS+.1,'#e9dcae');solid(K,-AW,AW,AZ+AS,AZ+AS+.3,H);
  for(const s of[-1,1]){B(K,.25,H-G1,AS,s*(AW+.1),(H+G1)/2,AC,'#e9dcae');B(K,2*AW,H-CH,.25,0,(H+CH)/2,AZ-.1,'#e9dcae')}
  for(const gy of[G1,G2]){const sl=[[-AW,-VO,AZ,AZ+AS],[VO,AW,AZ,AZ+AS],[-VO,VO,AZ,AC-VO],[-VO,VO,AC+VO,AZ+AS]];
    for(const[x0,x1,z0,z1]of sl){B(K,x1-x0,.45,z1-z0,(x0+x1)/2,gy+.22,(z0+z1)/2,'#efe9da');gridCeil(x0,x1,z0,z1,gy-.02)}
    for(const[ex,ez,len,ry]of[[0,AC-VO,2*VO,0],[0,AC+VO,2*VO,Math.PI],[-VO,AC,2*VO,Math.PI/2],[VO,AC,2*VO,-Math.PI/2]]){const nx=Math.sin(ry),nz=Math.cos(ry),xe=Math.abs(nx)>.5;
      B(K,xe?.2:len,1.0,xe?len:.2,ex,gy+.95,ez,'#e8d9a8');B(K,xe?.3:len+.1,.08,xe?len+.1:.3,ex,gy+1.49,ez,'#f8f2df');
      const ms=std({map:TT.saw.clone(),roughness:.8});ms.map.needsUpdate=true;ms.map.repeat.set(len/1.6,1);plane(len,.9,ms,ex+nx*.105,gy+.95,ez+nz*.105,ry);
      const md=new THREE.MeshBasicMaterial({map:TT.dl.clone()});md.map.needsUpdate=true;md.map.repeat.set(len/2.4,1);plane(len,.4,md,ex+nx*.012,gy+.2,ez+nz*.012,ry)}}
  for(const[x,z]of[[-VO,AC-VO],[VO,AC-VO],[-VO,AC+VO],[VO,AC+VO]])column(x,z,H,1);
  for(const[x0,x1,z0,z1]of[[-AW,-VO,AZ,AZ+AS],[VO,AW,AZ,AZ+AS],[-VO,VO,AZ,AC-VO],[-VO,VO,AC+VO,AZ+AS]])B(K,x1-x0,.3,z1-z0,(x0+x1)/2,H+.15,(z0+z1)/2,'#f4eedf');
  {const ms=new THREE.MeshBasicMaterial({map:TT.sky,side:THREE.DoubleSide});const g=new THREE.ConeGeometry(VO*Math.SQRT2,3.2,4,1,true);g.rotateY(Math.PI/4);mesh(g,ms,0,H+1.6,AC);
    B(K,2*VO+.4,.35,.3,0,H+.05,AC-VO,'#d9dcdc');B(K,2*VO+.4,.35,.3,0,H+.05,AC+VO,'#d9dcdc');B(K,.3,.35,2*VO+.4,-VO,H+.05,AC,'#d9dcdc');B(K,.3,.35,2*VO+.4,VO,H+.05,AC,'#d9dcdc');
    for(const[x,z]of[[-2.5,-2.5],[2.5,2.5],[-2.5,2.5],[2.5,-2.5]]){CY(K,.015,.015,2.4,x,H-1.2,AC+z,'#333');K.L.push({g:new THREE.SphereGeometry(.34,16,12),m:T_(x,H-2.5,AC+z),c:C('#fff6e0')});K.G.push({g:new THREE.SphereGeometry(.3,16,12),m:T_(x,H-2.5,AC+z),c:C('#fff6e0')})}}
  // ---- upper levels: shop glass on the gallery walls, the cinema with its billboard and banners
  for(const gy of[G1,G2])for(const s of[-1,1])for(let z=AZ+1;z<AZ+AS-3;z+=6){mesh(new THREE.BoxGeometry(.05,3.0,5.2),mGlass,s*(AW-.05),gy+1.95,z+2.8);B(K,.04,3.0,5.2,s*(AW+.02),gy+1.95,z+2.8,'#3a3a38');B(K,.08,.5,5.4,s*(AW-.06),gy+3.65,z+2.8,'#1b1c1e')}
  {const zb=AZ+AS-.03;plane(10,3.1,new THREE.MeshBasicMaterial({map:TT.bill}),0,G2+2.4,zb,Math.PI);
    B(K,12,3.0,.05,0,G1+1.95,zb-.05,'#ffb36b',0,K.G);for(let x=-5.5;x<=5.5;x+=1.84)B(K,.07,3.0,.08,x,G1+1.95,zb-.09,'#1b1c1e');
    {const t=signTex('קולנוע לב','#141414','#ffffff',1024,170);plane(4,.65,new THREE.MeshBasicMaterial({map:t}),0,G1+3.75,zb-.12,Math.PI)}
    B(K,14,G1-.2,.05,0,(G1-.2)/2,zb-.06,'#f6f4ef');for(let x=-6;x<=6;x+=1.2)B(K,.04,G1-.4,.06,x,(G1-.2)/2,zb-.1,'#d8d6d0');
    for(const x of[-3.6,3.6]){plane(1.1,3.3,new THREE.MeshBasicMaterial({map:TT.banner,side:THREE.DoubleSide}),x,G2-1.2,AC+VO+.25);CY(K,.02,.02,1.2,x,G2+.2,AC+VO+.25,'#333',6)}}
  // ---- dark steel staircase from the atrium floor up to the first gallery
  {const x=3.6,z1=AC-VO-.05,nS=26,run=.28,z0=z1+nS*run,dk='#2a2725';
    for(let j=0;j<nS;j++){const y=(j+1)*G1/nS,z=z0-j*run-run/2;B(K,1.5,.06,run+.02,x,y,z,dk);B(K,1.5,G1/nS,.02,x,y-G1/nS/2,z+run/2,'#1d1b1a');B(K,1.5,.03,.05,x,y+.03,z-run/2+.03,'#c9a53a')}
    const len=Math.hypot(nS*run,G1),ang=Math.atan2(G1,nS*run);for(const e of[-.8,.8]){B(K,.08,.35,len,x+e,G1/2,(z0+z1)/2,'#2f2c2a');K.L[K.L.length-1].m=TR(x+e,G1/2,(z0+z1)/2,ang,0,0);
      B(K,.05,.05,len,x+e,G1/2+1.0,(z0+z1)/2,'#6b6a66');K.L[K.L.length-1].m=TR(x+e,G1/2+1.0,(z0+z1)/2,ang,0,0);for(let j=0;j<nS;j+=3){const y=(j+1)*G1/nS,z=z0-j*run;B(K,.02,1.0,.02,x+e,y+.5,z,'#6b6a66')}}
    solid(K,x-.85,x+.85,z1,z0,G1);
    if(CIN){const D3={k:'eshop',kind:'eshop',name:CIN.name,sh:CIN,seed:Math.floor(R()*1e6)+77,tx:D.tx,tz:D.tz,nx:D.nx,nz:D.nz,y:D.y,x:D.x,z:D.z,ey:1};
      acts.push({x,z:z0+.8,r:1.8,go:1,t:'עלייה במדרגות לקומה 1: '+CIN.name,f:()=>enter(D3,{mall:D,ui:'c'})});if(V.at==='c')sp=[x,z0+1.6,Math.PI]}}
  // ---- lift (cream tile surround, steel doors, red floor display) and the fire exit, in the corridor wall by the entrance
  {const x=CWd-.02,z=.62;B(K,.06,3.1,1.6,x-.03,1.55,z,'#e6dcc4');B(K,.05,2.2,1.05,x-.07,1.1,z,'#c9ccce');B(K,.06,2.2,.02,x-.09,1.1,z,'#8d9194');B(K,.05,.22,.5,x-.07,2.55,z,'#202020');B(K,.05,.12,.12,x-.1,2.55,z,'#ff3b2f',0,K.G);
    acts.push({x:x-.8,z,r:1.4,t:CIN?'מעלית לקומה 1: '+CIN.name:'מעלית',f:()=>{if(CIN)enter({k:'eshop',kind:'eshop',name:CIN.name,sh:CIN,seed:991,tx:D.tx,tz:D.tz,nx:D.nx,nz:D.nz,y:D.y,x:D.x,z:D.z,ey:1},{mall:D,ui:'c'})}})}
  {const x=-AW+.04,z=AZ+AS-1.4;B(K,.06,2.2,1.1,x+.03,1.1,z,'#d8c69a');B(K,.03,.05,.7,x+.08,1.05,z,'#222');plane(.7,.26,new THREE.MeshBasicMaterial({map:TT.exit}),x+.1,2.45,z,Math.PI/2)}
  {const x=CWd-.04,z=CL-1.4;plane(.7,.26,new THREE.MeshBasicMaterial({map:TT.exit}),x-.1,3.4,z,-Math.PI/2)}
  // ---- furniture: A-frame boards, trolleys, bins, benches round the columns
  const aframe=(x,z,ry)=>{const m=new THREE.MeshStandardMaterial({map:TT.poster,roughness:.7});for(const q of[-1,1]){const p=plane(.75,1.15,m,x+Math.sin(ry)*q*.16,.6,z+Math.cos(ry)*q*.16,ry+(q<0?Math.PI:0));p.rotation.x=q*.14}solid(K,x-.35,x+.35,z-.35,z+.35,1.2)};
  aframe(-1.2,CL*.55,.3);aframe(2.2,AZ+2.2,-.4);aframe(-AW+2.2,AZ+AS-3,1.2);
  const trolley=(x,z)=>{B(K,.55,.45,.9,x,.75,z,'#b9bec2');B(K,.5,.04,.85,x,.52,z,'#8d9194');for(const[a,b]of[[-.22,-.38],[.22,-.38],[-.22,.38],[.22,.38]])CY(K,.06,.06,.04,x+a,.07,z+b,'#222',8);B(K,.56,.05,.05,x,1.05,z+.5,'#d33')};
  trolley(-CWd+2.3,UW*1.2+1.4);trolley(-CWd+2.9,UW*1.2+1.7);
  for(const[x,z]of[[CWd-.4,CL*.3],[-VO-1.2,AC+VO+1.2],[VO+1.2,AC-VO-1.2]]){CY(K,.22,.2,.75,x,.38,z,'#3c3f42',14);CY(K,.23,.23,.04,x,.77,z,'#9aa1a7',14);solid(K,x-.25,x+.25,z-.25,z+.25,.8)}
  // ---- shoppers
  for(let k=0;k<Math.min(6,2+cp);k++)walkNPC(K,-CWd+1.6,2,CWd-1.6,CL-1);for(let k=0;k<5;k++)walkNPC(K,-AW+1.5,AZ+1.5,AW-1.5,AZ+AS-1.5);
  seatNPC(K,-VO+1.0,AC-VO+.3,PI);
  window.__MALL2={CL,AZ,AC,G1,G2,H,AW,VO,n:SH0.length};K.lights=[[0,CH-.6,CL*.45],[0,H-2,AC],[0,G1-.6,AZ+AS-3]];K.bright=1;K.exit=[0,0];K.spawn=sp||[0,1.6,0];K.name='קניון ההדרים · '+SH0.length+' חנויות'}
