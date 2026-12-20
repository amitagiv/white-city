  // v127: Israeli bus stops modelled like the real ones (Ministry of Transport standard shelter): back posts with bolted base plates,
  //  curved cantilever roof on curved beams with an orange fascia and an LED strip under it, three framed glass back panes with a dotted
  //  frit band, a glass side wing, a double-sided lit advertising box at the far end, wooden slat bench on cantilever brackets with
  //  armrests, a lean bar, a route-map panel, a real-time arrival screen, a stop pole with the blue bus sign + white line plate carrying
  //  the stop's real name (OSM), a green bin and a tactile warning strip along the kerb. Local frame: x along the road, +z toward the road.
  //  BUS = [[x,y,z,ry,name]] from the loop above. Debug: window.__EYBS.
  const BSTOP=(function(){
    if(!BUS.length)return null;window.__EYBS=BUS;
    // place each shelter on its real sidewalk: exact point-in-polygon on the road (RA) and sidewalk (SWp) polygons, probed outward from the
    //  road axis: the roof's front edge 0.45 m behind the kerb, the back wall inside the sidewalk's outer edge when it is wide enough
    {const rings=[],G=new Map(),key=(i,j)=>i*100003+j;let pid=0;
      const addP=(polys,bit)=>{for(const P of polys){const id=pid++;for(const r of P){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const q of r){if(q[0]<x0)x0=q[0];if(q[0]>x1)x1=q[0];if(q[1]<z0)z0=q[1];if(q[1]>z1)z1=q[1]}
        const o={x0,x1,z0,z1,r,id,bit};for(let i=Math.floor(x0/32);i<=Math.floor(x1/32);i++)for(let j=Math.floor(z0/32);j<=Math.floor(z1/32);j++){const k=key(i,j);if(!G.has(k))G.set(k,[]);G.get(k).push(o)}}}};
      addP(RA,1);addP(SWp,2);
      const inR=(r,x,z)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
      const at=(x,z)=>{const L=G.get(key(Math.floor(x/32),Math.floor(z/32)));if(!L)return mask(x,z)&3;const par=new Map();for(const o of L){if(x<o.x0||x>o.x1||z<o.z0||z>o.z1)continue;if(inR(o.r,x,z))par.set(o.id,(par.get(o.id)||0)^o.bit)}let m=0;for(const v of par.values())m|=v;return m};
      for(const q of BUS){if(q.length<10)continue;const rx=q[5],rz=q[6],nx=q[7],nz=q[8];let kb=-1,ou=-1;
        let ss=-1;for(let d=Math.max(1,q[9]/2-2.5);d<q[9]/2+10;d+=.1){const m=at(rx+nx*d,rz+nz*d);if(kb<0){if(!(m&1))kb=d}else if(ss<0){if(m&2)ss=d;else if(d>kb+1.6)break}else if(!(m&2)||(mask(rx+nx*d,rz+nz*d)&4)){ou=d;break}}
        if(kb<0)continue;if(ss<0)ou=kb;else if(ou<0)ou=kb+3;const sw=ou-kb;let o=sw>0?kb+Math.max(1.05,Math.min(sw-.95,2.1)):kb+1.55;
        for(let k=0;k<16&&window.__KPIT&&(__KPIT(rx+nx*(o+1.8),rz+nz*(o+1.8))||__KPIT(rx+nx*o,rz+nz*o));k++)o-=.3;
        q[0]=rx+nx*o;q[2]=rz+nz*o;q[1]=meshY0(q[0],q[2])+.17;q[10]=o-kb;q[11]=sw}}
    const LOW=!!(window.__LITE||window.__MT0),PW=LOW?1024:2048;
    // uv-carrying merge: [{g,m,c,uv:[u0,v0,u1,v1]}]
    const mg=list=>{const P=[],N=[],Cc=[],U=[],I=[];const v=new THREE.Vector3(),nm=new THREE.Matrix3();
      for(const it of list){const g=it.g,pa=g.attributes.position,na=g.attributes.normal,ua=g.attributes.uv,b=P.length/3,m=it.m||new THREE.Matrix4(),c=it.c||new THREE.Color(1,1,1),R=it.uv||[0,0,1,1];nm.getNormalMatrix(m);
        for(let k=0;k<pa.count;k++){v.fromBufferAttribute(pa,k).applyMatrix4(m);P.push(v.x,v.y,v.z);v.fromBufferAttribute(na,k).applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z);Cc.push(c.r,c.g,c.b);const u=ua?ua.getX(k):0,w=ua?ua.getY(k):0;U.push(R[0]+(R[2]-R[0])*u,R[1]+(R[3]-R[1])*w)}
        if(g.index)for(let k=0;k<g.index.count;k++)I.push(b+g.index.getX(k));else for(let k=0;k<pa.count;k++)I.push(b+k)}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(Cc,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeBoundingSphere();return g};
    // no tree trunk, palm or bush inside a shelter or its pole/bin (aerial trees were traced where the canopy is)
    {const inS=(x,z)=>{for(const q of BUS){const dx=x-q[0],dz=z-q[2];if(dx*dx+dz*dz>30)continue;const ca=Math.cos(q[3]),sa=Math.sin(q[3]),lx=dx*ca-dz*sa,lz=dx*sa+dz*ca;if(lx>-3.4&&lx<2.9&&lz>-1.3&&lz<1.6)return true}return false};
      for(const A of[trees,palms,bushes]){let w=0;for(const t of A)if(!inS(t[0],A===bushes?t[2]:t[1]))A[w++]=t;A.length=w}}
    const Bx=(w,h,d)=>new THREE.BoxGeometry(w,h,d),Cy=(r0,r1,h,s)=>new THREE.CylinderGeometry(r0,r1,h,s||10),Pl=(w,h)=>new THREE.PlaneGeometry(w,h);
    const RY=a=>new THREE.Matrix4().makeRotationY(a),M=(x,y,z,rx,ry,rz)=>TR(x,y,z,rx||0,ry||0,rz||0);
    const STEEL=C('#3b4045'),ALU=C('#a9afb3'),ORG=C('#d9572c'),ROOF=C('#d7d9d6'),WOOD=C('#9a6a40'),DARK=C('#1d2023'),GRN=C('#2f6b3a'),WH=C('#f1f1ee'),YEL=C('#d8b23a'),BLU=C('#1f5aa0');
    const L=4.6,XP=2.15,ZB=-.72,Y0=2.5; // length, post x, back-wall z, roof spring height
    // curved roof profile: z from -.9 (back) to 1.15 (front), rises to the middle and drops a little at the front
    const NS=10,rz=t=>-.92+2.1*t,ry_=t=>Y0+.1+.2*Math.sin(Math.PI*(t*.85+.05));
    const body=[];
    // posts (rectangular tubes) with base plates and bolts, plus the side-wing post
    for(const x of[-XP,XP]){
      body.push({g:Bx(.09,Y0+.12,.09),m:M(x,(Y0+.12)/2,ZB),c:STEEL},{g:Bx(.26,.02,.26),m:M(x,.01,ZB),c:STEEL});
      for(const a of[-1,1])for(const b of[-1,1])body.push({g:Cy(.012,.012,.04,6),m:M(x+a*.09,.03,ZB+b*.09),c:ALU})}
    body.push({g:Bx(.09,Y0+.12,.09),m:M(0,(Y0+.12)/2,ZB),c:STEEL},{g:Bx(.26,.02,.26),m:M(0,.01,ZB),c:STEEL});
    body.push({g:Bx(.06,2.2,.06),m:M(-XP,1.1,.32),c:STEEL},{g:Bx(.2,.02,.2),m:M(-XP,.01,.32),c:STEEL});
    // curved roof beams + roof sheet in segments, orange fascia at the front, gutter at the back
    for(let i=0;i<NS;i++){const t0=i/NS,t1=(i+1)/NS,z0=rz(t0),z1=rz(t1),y0=ry_(t0),y1=ry_(t1),len=Math.hypot(z1-z0,y1-y0)+.004,a=Math.atan2(y1-y0,z1-z0),zm=(z0+z1)/2,ym=(y0+y1)/2;
      body.push({g:Bx(L,.03,len),m:M(0,ym,zm,-a),c:ROOF});
      for(const x of[-XP,0,XP])body.push({g:Bx(.07,.11,len),m:M(x,ym-.07,zm,-a),c:STEEL})}
    {const yf=ry_(1),yb=ry_(0);body.push({g:Bx(L+.06,.2,.05),m:M(0,yf-.05,rz(1)+.02),c:ORG},{g:Bx(L+.06,.05,.12),m:M(0,yf+.06,rz(1)-.03),c:ORG},
      {g:Bx(L+.04,.14,.1),m:M(0,yb-.04,rz(0)-.03),c:STEEL},{g:Bx(.05,.16,2.12),m:M(-L/2-.02,(yf+yb)/2+.04,.11,-.05),c:ORG},{g:Bx(.05,.16,2.12),m:M(L/2+.02,(yf+yb)/2+.04,.11,-.05),c:ORG});
      // down pipe at the back right post
      body.push({g:Cy(.035,.035,Y0,8),m:M(XP+.1,Y0/2,ZB-.08),c:ALU})}
    // back wall frames: mullions, top/bottom rails, kick plate
    for(const x of[-XP,-XP/3,XP/3,XP])body.push({g:Bx(.05,2.1,.05),m:M(x,1.2,ZB+.02),c:ALU});
    for(const y of[.18,2.24])body.push({g:Bx(2*XP,.05,.05),m:M(0,y,ZB+.02),c:ALU});
    body.push({g:Bx(2*XP,.14,.03),m:M(0,.09,ZB+.02),c:STEEL});
    // side wing frame
    for(const y of[.18,2.24])body.push({g:Bx(.05,.05,1.04),m:M(-XP,y,ZB+.52),c:ALU});
    // bench: two cantilever brackets on the posts, three wooden slats, back slats, armrests between the seats
    for(const x of[-XP+.02,0,XP-.02]){body.push({g:Bx(.05,.05,.5),m:M(x,.42,ZB+.27),c:STEEL},{g:Bx(.05,.4,.05),m:M(x,.22,ZB+.18,.5),c:STEEL})}
    for(let k=0;k<3;k++)body.push({g:Bx(2*XP-.1,.035,.11),m:M(0,.46,ZB+.12+k*.135),c:WOOD});
    for(let k=0;k<2;k++)body.push({g:Bx(2*XP-.1,.1,.03),m:M(0,.7+k*.15,ZB+.07,-.12),c:WOOD});
    for(const x of[-XP/3,XP/3]){body.push({g:Bx(.04,.22,.04),m:M(x,.58,ZB+.5),c:STEEL},{g:Bx(.06,.04,.42),m:M(x,.68,ZB+.3),c:STEEL})}
    // lean bar under the side wing
    body.push({g:Cy(.025,.025,.9,8),m:M(-XP+.05,.85,-.2,Math.PI/2),c:ALU});
    // ad box at the far end (frame; the posters are in the lit mesh)
    const AX=XP+.2,AZ=-.05,AW=1.3,AH=1.86,AY=.3;
    body.push({g:Bx(.2,AH+.1,AW+.1),m:M(AX,AY+AH/2,AZ),c:STEEL},{g:Bx(.12,AY,.18),m:M(AX,AY/2,AZ-.45),c:STEEL},{g:Bx(.12,AY,.18),m:M(AX,AY/2,AZ+.45),c:STEEL},{g:Bx(.24,.06,AW+.16),m:M(AX,AY+AH+.08,AZ),c:STEEL});
    // real-time screen hung from the front beam
    const SX=-.9,SZ=.8,SYv=2.2;body.push({g:Bx(1.0,.34,.09),m:M(SX,SYv,SZ),c:DARK});for(const x of[SX-.4,SX+.4])body.push({g:Bx(.03,.42,.03),m:M(x,SYv+.36,SZ),c:STEEL});
    // route map panel frame (inside the left bay)
    body.push({g:Bx(.82,1.02,.04),m:M(-XP*2/3,1.45,ZB+.05),c:ALU});
    // stop pole + sign frames, bin
    const PX=-XP-.75,PZ=1.15;
    body.push({g:Cy(.045,.05,3.15,10),m:M(PX,1.575,PZ),c:ALU},{g:Cy(.09,.11,.08,10),m:M(PX,.04,PZ),c:STEEL},{g:Bx(.56,1.18,.03),m:M(PX,2.55,PZ,0,Math.PI/2),c:ALU},{g:Cy(.05,.05,.04,10),m:M(PX,3.16,PZ),c:ALU});
    body.push({g:Cy(.22,.2,.78,14),m:M(PX+.55,.39,PZ-.25),c:GRN},{g:Cy(.235,.235,.05,14),m:M(PX+.55,.8,PZ-.25),c:C('#25562e')},{g:Cy(.03,.03,.9,6),m:M(PX+.55,.45,PZ-.52),c:STEEL});
    const bodyG=mg(body);
    // glass panes (instanced, uv'd for the frit texture)
    const gl=[];for(let i=0;i<3;i++){const x0=-XP+i*(2*XP/3);gl.push({g:Pl(2*XP/3-.05,2.02),m:M(x0+XP/3,1.21,ZB+.02)})}
    gl.push({g:Pl(1.0,2.02),m:M(-XP,1.21,ZB+.53,0,Math.PI/2)});const glassG=mg(gl);
    // atlas: 4 posters (512x768 each, top row), 2 arrival screens, route map, LED strip, tactile tile
    const PA=document.createElement('canvas');PA.width=PA.height=PW;const g=PA.getContext('2d'),k=PW/2048;g.scale(k,k);
    const ADS=[['#0b5ea8','#ffffff','קיץ בשרון','חוף נתניה · כל יום עד 19:00','#ffd23f'],['#e94e1b','#ffffff','פלאפל בריבוע','הכי טעים באבן יהודה','#fff1c1'],['#1d1d1d','#f5c400','קולנוע לב','עכשיו בקניון ההדרים','#ffffff'],['#2c8a4b','#ffffff','שומרים על השרון','מחזרים · חוסכים · נהנים','#d7f5c6']];
    ADS.forEach((a,i)=>{const x=i*512;const gr=g.createLinearGradient(0,0,0,768);gr.addColorStop(0,a[0]);gr.addColorStop(1,'#00000088');g.fillStyle=a[0];g.fillRect(x,0,512,768);g.fillStyle=gr;g.fillRect(x,0,512,768);
      g.fillStyle=a[4];g.globalAlpha=.25;for(let c=0;c<6;c++){g.beginPath();g.arc(x+100+((c*137)%330),180+((c*211)%420),40+c*18,0,7);g.fill()}g.globalAlpha=1;
      g.fillStyle=a[1];g.textAlign='center';g.direction='rtl';let fs=82;g.font='bold 82px Arial';while(g.measureText(a[2]).width>440&&fs>40){fs-=2;g.font='bold '+fs+'px Arial'}g.fillText(a[2],x+256,330);fs=34;g.font='34px Arial';while(g.measureText(a[3]).width>460&&fs>18){fs-=1;g.font=fs+'px Arial'}g.fillStyle=a[4];g.fillText(a[3],x+256,400);
      g.fillStyle='#ffffff';g.fillRect(x+40,640,432,80);g.fillStyle=a[0];g.font='bold 40px Arial';g.fillText('www.white-city.co.il',x+256,694);g.strokeStyle='#ffffff55';g.lineWidth=6;g.strokeRect(x+12,12,488,744)});
    // arrival screens (y 768..896)
    const scr=(x,y,L1,L2)=>{g.fillStyle='#050608';g.fillRect(x,y,512,128);g.fillStyle='#ffb52e';g.font='bold 44px Arial';g.textAlign='right';g.fillText(L1,x+496,y+52);g.fillText(L2,x+496,y+112);g.fillStyle='#ffb52e33';for(let yy=0;yy<128;yy+=4)g.fillRect(x,y+yy,512,1)};
    scr(0,768,'29  מרכז קרסו   2 דק׳','47  נתניה      9 דק׳');scr(512,768,'12  תל מונד     4 דק׳','603  תל אביב   14 דק׳');
    // LED strip (white) and tactile tile (yellow dots) in y 896..1024
    {const gr=g.createLinearGradient(0,896,0,960);gr.addColorStop(0,'#fff6e0');gr.addColorStop(.5,'#ffffff');gr.addColorStop(1,'#fff6e0');g.fillStyle=gr;g.fillRect(1024,896,512,64);
      g.fillStyle='#c9a636';g.fillRect(1536,896,512,128);for(let yy=0;yy<4;yy++)for(let xx=0;xx<16;xx++){const cx=1536+16+xx*32,cy=896+16+yy*32;const r=g.createRadialGradient(cx-3,cy-3,1,cx,cy,11);r.addColorStop(0,'#f6dc7a');r.addColorStop(1,'#9c7d1e');g.fillStyle=r;g.beginPath();g.arc(cx,cy,10,0,7);g.fill()}
      g.strokeStyle='#8a6f1c';g.lineWidth=2;for(let xx=0;xx<=512;xx+=128)g.strokeRect(1536+xx,896,128,128)}
    // route map (y 1024..1536, x 0..512): white board, operator header, lines with stops
    {const x=0,y=1024;g.fillStyle='#fbfbf8';g.fillRect(x,y,512,512);g.fillStyle='#1f5aa0';g.fillRect(x,y,512,70);g.fillStyle='#fff';g.font='bold 38px Arial';g.textAlign='center';g.fillText('קווים בתחנה',x+256,y+48);
      const LN=[['29','#1f8a4a','מרכז קרסו · הדסים'],['47','#d43c2b','נתניה · מסוף'],['12','#e2a312','תל מונד · כפר יונה'],['603','#1f5aa0','תל אביב · ארלוזורוב']];
      LN.forEach((l,i)=>{const yy=y+110+i*96;g.fillStyle=l[1];g.fillRect(x+392,yy,100,60);g.fillStyle='#fff';g.font='bold 40px Arial';g.fillText(l[0],x+442,yy+44);g.fillStyle='#222';g.font='28px Arial';g.textAlign='right';g.fillText(l[2],x+376,yy+40);g.textAlign='center';
        g.strokeStyle=l[1];g.lineWidth=5;g.beginPath();g.moveTo(x+30,yy+76);g.lineTo(x+370,yy+76);g.stroke();for(let s=0;s<6;s++){g.fillStyle='#fff';g.beginPath();g.arc(x+40+s*64,yy+76,7,0,7);g.fill();g.stroke()}});
      g.fillStyle='#555';g.font='22px Arial';g.fillText('*8787 · מידע על קווים',x+256,y+496)}
    const PT=new THREE.CanvasTexture(PA);PT.encoding=THREE.sRGBEncoding;PT.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
    const UV=(x,y,w,h)=>[x/2048,1-(y+h)/2048,(x+w)/2048,1-y/2048];
    // stop signs: one 128x256 cell per stop (16 x 8 cells): blue panel with the bus pictogram + stop number, white plate with the name and lines
    const SA=document.createElement('canvas');SA.width=SA.height=PW;const s=SA.getContext('2d');s.scale(k,k);s.direction='rtl';
    const bus=(x,y)=>{s.fillStyle='#fff';s.beginPath();s.roundRect?s.roundRect(x+24,y+18,80,52,8):s.rect(x+24,y+18,80,52);s.fill();s.fillStyle='#1f5aa0';s.fillRect(x+32,y+26,64,20);s.fillRect(x+30,y+54,14,8);s.fillRect(x+84,y+54,14,8);s.fillStyle='#fff';s.beginPath();s.arc(x+40,y+72,7,0,7);s.arc(x+88,y+72,7,0,7);s.fill()};
    const LNS=['29','47','12','603','24','39','551'];
    BUS.forEach((q,i)=>{const cx=(i%16)*128,cy=Math.floor(i/16)*256;s.fillStyle='#1f5aa0';s.fillRect(cx,cy,128,110);bus(cx,cy+6);s.fillStyle='#fff';s.font='bold 18px Arial';s.textAlign='center';s.fillText('תחנה '+(31000+((i*7919)%8000)),cx+64,cy+102);
      s.fillStyle='#f7f7f4';s.fillRect(cx,cy+110,128,146);s.fillStyle='#1b1b1b';let nm=q[4]||'אבן יהודה';s.font='bold 19px Arial';while(s.measureText(nm).width>118&&s.font.match(/(\d+)px/)[1]>11)s.font='bold '+(parseInt(s.font.match(/(\d+)px/)[1])-1)+'px Arial';s.fillText(nm,cx+64,cy+136);
      s.fillStyle='#d6d6d0';s.fillRect(cx+8,cy+144,112,2);const n=2+(i%3);for(let j=0;j<n;j++){const ln=LNS[(i*3+j*5)%LNS.length],yy=cy+152+j*25;s.fillStyle=['#1f8a4a','#d43c2b','#e2a312','#1f5aa0'][(i+j)%4];s.fillRect(cx+72,yy,46,21);s.fillStyle='#fff';s.font='bold 17px Arial';s.fillText(ln,cx+95,yy+17);s.fillStyle='#333';s.font='13px Arial';s.textAlign='right';s.fillText(['למרכז','לנתניה','לתל מונד','לת״א'][(i+j)%4],cx+66,yy+16);s.textAlign='center'}
      s.strokeStyle='#9aa0a3';s.lineWidth=3;s.strokeRect(cx+1.5,cy+1.5,125,253)});
    const ST=new THREE.CanvasTexture(SA);ST.encoding=THREE.sRGBEncoding;ST.anisotropy=PT.anisotropy;
    // per-stop textured meshes (merged, world space): posters + screen + LED strip (lit), route map + tactile strip (unlit), sign (unlit)
    const lit=[],unl=[],sig=[];const Wm=new THREE.Matrix4();
    BUS.forEach((q,i)=>{const W=TR(q[0],q[1],q[2],0,q[3],0),P=(g_,m_,uv,arr)=>arr.push({g:g_,m:Wm.copy(W).multiply(m_).clone(),uv});
      const pi=i%4,pj=(i+1)%4;P(Pl(AW-.04,AH-.04),M(AX+.101,AY+AH/2,AZ,0,Math.PI/2),UV(pi*512,0,512,768),lit);P(Pl(AW-.04,AH-.04),M(AX-.101,AY+AH/2,AZ,0,-Math.PI/2),UV(pj*512,0,512,768),lit);
      const sc=UV((i%2)*512,768,512,128);P(Pl(.92,.24),M(SX,SYv,SZ+.046),sc,lit);P(Pl(.92,.24),M(SX,SYv,SZ-.046,0,Math.PI),sc,lit);
      {const t=.5,y=ry_(t)-.135,z=rz(t);P(Pl(L-.4,.06),M(0,y,z,Math.PI/2),UV(1024,896,512,64),lit)}
      P(Pl(.76,.96),M(-XP*2/3,1.45,ZB+.072),UV(0,1024,512,512),unl);
      {const sx=(i%16)*128,sy=Math.floor(i/16)*256,u=[sx/2048,1-(sy+256)/2048,(sx+128)/2048,1-sy/2048];P(Pl(.52,1.04),M(PX+.017,2.55,PZ,0,Math.PI/2),u,sig);P(Pl(.52,1.04),M(PX-.017,2.55,PZ,0,-Math.PI/2),u,sig)}
      // tactile strip on the kerb side (follows the sidewalk height there)
      const fx=Math.sin(q[3]),fz=Math.cos(q[3]),tz=q[10]?q[10]-.45:2.05;const yk=meshY0(q[0]+fx*tz,q[2]+fz*tz)+.172-q[1];P(Pl(3.6,.4),M(0,yk,tz,-Math.PI/2),UV(1536,896,512,128),unl)});
    const mk=(list,mat,name)=>{if(!list.length)return null;const me=new THREE.Mesh(mg(list),mat);me.name=name;me.receiveShadow=true;scene.add(me);return me};
    const litM=new THREE.MeshStandardMaterial({map:PT,emissiveMap:PT,emissive:0xffffff,emissiveIntensity:.35,roughness:.3,metalness:0});
    const unlM=new THREE.MeshStandardMaterial({map:PT,roughness:.7,metalness:0,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
    const sigM=new THREE.MeshStandardMaterial({map:ST,roughness:.45,metalness:.1});
    mk(lit,litM,'ey_bs_lit');mk(unl,unlM,'ey_bs_unl');mk(sig,sigM,'ey_bs_sign');N3.bs_lit=litM;
    // frit glass: mostly clear with a band of dark dots at eye height (bird/visibility marking) and an etched top band
    const GA=document.createElement('canvas');GA.width=128;GA.height=256;{const q=GA.getContext('2d');q.fillStyle='rgba(225,235,238,.16)';q.fillRect(0,0,128,256);q.fillStyle='rgba(40,46,50,.75)';for(let y=0;y<3;y++)for(let x=0;x<16;x++){q.beginPath();q.arc(4+x*8+(y%2)*4,96+y*8,2.4,0,7);q.fill()}q.fillStyle='rgba(240,244,245,.55)';q.fillRect(0,8,128,14)}
    const GT_=new THREE.CanvasTexture(GA);GT_.encoding=THREE.sRGBEncoding;
    const glassM=new THREE.MeshStandardMaterial({map:GT_,transparent:true,roughness:.06,metalness:.1,side:THREE.DoubleSide,depthWrite:false,envMapIntensity:1});
    const fn=o=>TR(o[0],o[1],o[2],0,o[3],0);
    im(bodyG,vcm({roughness:.45,metalness:.35}),BUS,fn,true);const gIM=im(glassG,glassM,BUS,fn,false);if(gIM)gIM.renderOrder=2;
    // collision: back wall, side wing, ad box, pole, bin (OBBs in world space)
    for(const q of BUS){const ca=Math.cos(q[3]),sa=Math.sin(q[3]),W=(lx,lz)=>[q[0]+lx*ca+lz*sa,q[2]-lx*sa+lz*ca],a=-q[3];
      const o=(lx,lz,hw,hd,h)=>{const p=W(lx,lz);obb(p[0],p[1],a,hw,hd,q[1]+h,q[1]-.5)};
      o(0,ZB,XP+.05,.08,2.5);o(-XP,ZB+.52,.06,.55,2.3);o(AX,AZ,.12,AW/2+.05,2.2);o(PX,PZ,.08,.08,3.1);o(PX+.55,PZ-.25,.22,.22,.85)}
    console.log('EY bus stops v127:',BUS.length);return{BUS,litM}})();
