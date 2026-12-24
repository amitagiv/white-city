  // ---------------------------------------------------------------- v109: the walk from בית אבי to מעלה הרתמים (Amit's videos IMG_0889–0896, reference only),
  //  the street furniture the videos show on the walker's side: tall dark-green LED street lamps on the kerb side of the sidewalk (they replace the
  //  swan-neck lanterns along the route), green wheelie bins and grey electricity cabinets against the garden walls, and the cars parked nose-to-tail
  //  along both kerbs.
  {try{const T0=performance.now();
    const RT=[[1963.4,-5283.4],[1998,-5346],[2025,-5400]].concat(window.__WALKL.map(q=>[q[0],q[1]]),[[2460,-6296],[2475.4,-6327.1]]);
    const SG=[];for(let i=0;i+1<RT.length;i++){const a=RT[i],b=RT[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.5)continue;SG.push({a,dx:(b[0]-a[0])/L,dz:(b[1]-a[1])/L,L})}
    const dRt=(x,z)=>{let m=1e9;for(const s of SG){const t=Math.max(0,Math.min(s.L,(x-s.a[0])*s.dx+(z-s.a[1])*s.dz)),ex=x-s.a[0]-s.dx*t,ez=z-s.a[1]-s.dz*t,d=ex*ex+ez*ez;if(d<m)m=d}return Math.sqrt(m)};
    // v112: exact paving test pm(x,z) (1 road, 2 sidewalk/path) from the polygons near the route, edges refined by bisection
    let rx0=1e9,rx1=-1e9,rz0=1e9,rz1=-1e9;for(const q of RT){rx0=Math.min(rx0,q[0]);rx1=Math.max(rx1,q[0]);rz0=Math.min(rz0,q[1]);rz1=Math.max(rz1,q[1])}rx0-=40;rx1+=40;rz0-=40;rz1+=40;
    const PIX=new Map(),pAdd=(polys,bit)=>{for(const p of polys){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const r of p)for(const q of r){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1])}
        if(x1<rx0||x0>rx1||z1<rz0||z0>rz1)continue;const o={p,bit,x0,x1,z0,z1};for(let i=Math.floor(x0/16);i<=Math.floor(x1/16);i++)for(let j=Math.floor(z0/16);j<=Math.floor(z1/16);j++){if(i*16>rx1||i*16+16<rx0||j*16>rz1||j*16+16<rz0)continue;const k=i*100003+j;let L=PIX.get(k);if(!L)PIX.set(k,L=[]);L.push(o)}}};
    pAdd(RPp,2);pAdd(RDp,2);
    const inP=(p,x,z)=>{let c=false;for(const r of p)for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
    const pm=(x,z)=>{const L=PIX.get(Math.floor(x/16)*100003+Math.floor(z/16));let m=paveAt(x,z);if(!L)return m;for(const o of L){if(m&o.bit||x<o.x0||x>o.x1||z<o.z0||z>o.z1)continue;if(inP(o.p,x,z))m|=o.bit}return m};
    // first v (step .25, then bisection) along the probe from v0 where test(m) changes; dir +1/-1 picks the side of the route
    const edge=(px,pz,rx,rz,v0,v1,test)=>{let prev=v0;for(let v=v0;v<v1;v+=.25){if(test(pm(px+rx*v,pz+rz*v))){let lo=prev,hi=v;for(let it=0;it<5;it++){const m=(lo+hi)/2;if(test(pm(px+rx*m,pz+rz*m)))hi=m;else lo=m}return hi}prev=v}return -1};
    const swY=(x,z)=>meshY0(x,z)+(pm(x,z)&2&&!(pm(x,z)&1)?.17:.07*(pm(x,z)&1));// v112: the sidewalk surface is 0.17 over the bare terrain
    // keep-clear points for lamps: palms, street trees, sign posts
    const KC=new Map(),kcAdd=(x,z)=>{if(x<rx0||x>rx1||z<rz0||z>rz1)return;const k=Math.floor(x/8)*100003+Math.floor(z/8);let L=KC.get(k);if(!L)KC.set(k,L=[]);L.push(x,z)};
    for(const q of palms)kcAdd(q[0],q[1]);for(const q of trees)kcAdd(q[0],q[1]);for(const q of(window.__EYTSP||[]))kcAdd(q[0],q[1]);
    const clear=(x,z,r)=>{for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const L=KC.get((Math.floor(x/8)+i)*100003+Math.floor(z/8)+j);if(L)for(let k=0;k<L.length;k+=2)if(Math.hypot(L[k]-x,L[k+1]-z)<r)return false}return true};
    // garden-wall bays (window.__EYGW [type,x,z,nx,nz]) for the creepers
    const WG=new Map();for(const q of(window.__EYGW||[])){if(q[1]<rx0||q[1]>rx1||q[2]<rz0||q[2]>rz1)continue;const k=Math.floor(q[1]/4)*100003+Math.floor(q[2]/4);let L=WG.get(k);if(!L)WG.set(k,L=[]);L.push(q)}
    const wallAt=(x,z,r)=>{for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const L=WG.get((Math.floor(x/4)+i)*100003+Math.floor(z/4)+j);if(L)for(const q of L)if(Math.hypot(q[1]-x,q[2]-z)<r)return q}return null};
    {let w=0;for(const o of LAMPS)if(dRt(o[0],o[1])>16)LAMPS[w++]=o;LAMPS.length=w}
    const LMP=[],BIN=[],CAB=[],CAR=window.__WKPARK=[];let acc=0,lastL=-99,lastB=-99,lastC=-99,lastK=-99,lastR=-99;
    for(const s of SG){const rx=-s.dz,rz=s.dx;for(let t=0;t<s.L;t+=1){acc+=1;const px=s.a[0]+s.dx*t,pz=s.a[1]+s.dz*t;
        // right sidewalk: first sidewalk pixel out from the axis, and its outer edge
        let sIn=-1,sOut=-1;{let v=edge(px,pz,rx,rz,1,20,m=>m&2||!(m&1));if(v>0&&!(pm(px+rx*v,pz+rz*v)&2)&&v<=3.2)v=edge(px,pz,rx,rz,v,v+3,m=>m&2);if(v>0&&pm(px+rx*v,pz+rz*v)&2){sIn=v;sOut=edge(px,pz,rx,rz,v+.05,v+12,m=>!(m&2))}}
        // left kerb: last asphalt to the left
        let kL=edge(px,pz,-rx,-rz,0,14,m=>!(m&1));
        const okR=sIn>0&&sOut>sIn+1.2;
        const along=k=>{for(const o of[-2.6,0,2.6])for(const w of[-.95,.95]){if(pm(px+s.dx*o+rx*(k+w),pz+s.dz*o+rz*(k+w))!==1)return false}return true};
        if(okR&&acc-lastL>=29){const v=sIn+.45;let ok=null;for(const sh of[0,1,-1,2,-2,3])if(!ok){const x=px+rx*v+s.dx*sh,z=pz+rz*v+s.dz*sh;if(pm(x,z)===2&&clear(x,z,1.6))ok=[x,z]}if(ok){LMP.push([ok[0],ok[1],swY(ok[0],ok[1]),Math.atan2(-rx,-rz)]);lastL=acc}}
        if(okR&&acc-lastB>=41&&hs(px*.7,pz)<.75){const v=sOut-.45,x=px+rx*v+s.dx*.4,z=pz+rz*v+s.dz*.4;if(pm(x,z)&2){BIN.push([x,z,swY(x,z),Math.atan2(rx,rz)]);if(hs(px,pz*.3)<.45)BIN.push([x+s.dx*.72,z+s.dz*.72,swY(x,z),Math.atan2(rx,rz)])}lastB=acc}
        if(okR&&acc-lastC>=97){const v=sOut-.3,x=px+rx*v-s.dx*2,z=pz+rz*v-s.dz*2;if(pm(x,z)&2)CAB.push([x,z,swY(x,z),Math.atan2(rx,rz)]);lastC=acc}
        // parked cars: left kerb all the way, right kerb on the second half of the walk where the videos show them
        if(kL>2.5&&acc-lastK>=5.6&&along(-(kL-1.1))&&hs(px*.13,pz*.11)<.8){const v=kL-1.1,x=px-rx*v,z=pz-rz*v;if(pm(x-rx*1.6,z-rz*1.6)&2){CAR.push([x,z,Math.atan2(-s.dx,-s.dz)]);lastK=acc}}
        if(okR&&acc>420&&acc-lastR>=5.6&&along(sIn-1.1)&&hs(px*.17,pz*.19)<.55){const v=sIn-1.1,x=px+rx*v,z=pz+rz*v;if(pm(x-rx*2.2,z-rz*2.2)&1){CAR.push([x,z,Math.atan2(s.dx,s.dz)]);lastR=acc}}}}
    // v109b: what else the videos show. Planted verges (dense grey-green shrub beds) on the first stretch, on the outer edge of the sidewalk / the open
    //  strip before the walls; creepers hanging over the tall block walls on the second leg; striped pole + blue crosswalk sign at every crossing on the
    //  route; at the end the green recycling board, a dirt lot and red-white site barriers.
    const VB=[],OVH=[],XP=[],XWs=(window.__XW||[]).filter(q=>dRt(q[0],q[1])<14),usedX=new Set();let a2=0,lastV=-9,lastO=-9;const TOT=SG.reduce((a,s)=>a+s.L,0);let END=null;
    for(const s of SG){const rx=-s.dz,rz=s.dx;for(let t=0;t<s.L;t+=1){a2+=1;const px=s.a[0]+s.dx*t,pz=s.a[1]+s.dz*t;
        let sIn=-1,sOut=-1;{let v=edge(px,pz,rx,rz,1,20,m=>m&2||!(m&1));if(v>0&&!(pm(px+rx*v,pz+rz*v)&2)&&v<=3.2)v=edge(px,pz,rx,rz,v,v+3,m=>m&2);if(v>0&&pm(px+rx*v,pz+rz*v)&2){sIn=v;sOut=edge(px,pz,rx,rz,v+.05,v+12,m=>!(m&2))}}
        if(sIn<0||sOut<0)continue;
        if(a2<470&&a2-lastV>=.8){lastV=a2;
          // gap between kerb and sidewalk = planted strip
          for(let v=sIn-.4;v>1;v-=.7){const m=pm(px+rx*v,pz+rz*v);if(m&3)break;const x=px+rx*v,z=pz+rz*v;VB.push([x,meshY(x,z)+.18,z,.45+hs(x,z)*.25])}
          // outer bed: beyond the sidewalk on open ground, else the outer metre of a wide sidewalk
          const xo=px+rx*(sOut+.6),zo=pz+rz*(sOut+.6);
          if(!(mask(xo,zo)&4)&&!pm(xo,zo)&&!wallAt(xo,zo,.9)){VB.push([xo,meshY(xo,zo)+.2,zo,.55+hs(xo,zo)*.3]);const x2=px+rx*(sOut+1.4),z2=pz+rz*(sOut+1.4);if(!(mask(x2,z2)&4)&&!pm(x2,z2)&&!wallAt(x2,z2,.9))VB.push([x2,meshY(x2,z2)+.25,z2,.6+hs(z2,x2)*.3])}
          else if(sOut-sIn>3){const v=sOut-.55,x=px+rx*v,z=pz+rz*v;VB.push([x,swY(x,z)+.18,z,.5+hs(x,z)*.2])}}
        if(a2>=470&&a2-lastO>=3.2&&hs(px*.31,pz*.29)<.42){lastO=a2;const v=sOut+.55,x=px+rx*v,z=pz+rz*v,wq=wallAt(x,z,1.8);if(wq&&!(mask(x,z)&4)){const bx=x+rx*.75,bz=z+rz*.75;if(!(mask(bx,bz)&7))OVH.push([bx,meshY(bx,bz)-.05,bz,1.45+hs(x,z)*.45])}/* v146: rooted in the garden behind the wall and taller than it (they used to hover at 1.75 m) */}
        for(let k=0;k<XWs.length;k++){if(usedX.has(k))continue;const q=XWs[k];if(Math.hypot(q[0]-px,q[1]-pz)<5.5){usedX.add(k);const v=sIn+.35,x=px+rx*v-s.dx*1.2,z=pz+rz*v-s.dz*1.2;XP.push([x,z,swY(x,z),Math.atan2(-s.dx,-s.dz)])}}
        if(!END&&a2>TOT-34)END={px,pz,rx,rz,dx:s.dx,dz:s.dz,sOut,sIn}}}
    for(const q of VB)bushes.push(q);for(const q of OVH)bushes.push(q);
    // striped pole + blue square crosswalk sign (white walker)
    {const sc=document.createElement('canvas');sc.width=sc.height=128;const g=sc.getContext('2d');g.fillStyle='#1f5fb4';g.fillRect(0,0,128,128);g.strokeStyle='#fff';g.lineWidth=5;g.strokeRect(5,5,118,118);
      g.fillStyle='#fff';g.beginPath();g.moveTo(64,14);g.lineTo(114,112);g.lineTo(14,112);g.closePath();g.fill();g.fillStyle='#111';for(let i=0;i<4;i++)g.fillRect(30+i*18,96,10,10);
      g.beginPath();g.arc(66,40,7,0,7);g.fill();g.fillRect(60,48,10,26);g.fillRect(52,72,8,20);g.fillRect(70,72,8,20);
      const stex=new THREE.CanvasTexture(sc);stex.encoding=THREE.sRGBEncoding;
      const pc=document.createElement('canvas');pc.width=4;pc.height=64;const pg=pc.getContext('2d');for(let i=0;i<16;i++){pg.fillStyle=i%2?'#f2f2f2':'#151515';pg.fillRect(0,i*4,4,4)}
      const ptex=new THREE.CanvasTexture(pc);ptex.encoding=THREE.sRGBEncoding;
      (INAME='crossing_pole',im(new THREE.CylinderGeometry(.04,.04,2.9,8).translate(0,1.45,0),new THREE.MeshStandardMaterial({map:ptex,roughness:.5,metalness:.3}),XP,o=>TR(o[0],o[2],o[1],0,o[3],0),true));
      const pl=SLD.plate(SLD.rrect(.6,.6,.045),.016,[0,0,1,1],[.039,.5]);pl.translate(0,2.6,.055);INAME='crossing_sign';im(pl,new THREE.MeshStandardMaterial({map:stex,roughness:.35,vertexColors:true}),XP,o=>TR(o[0],o[2],o[1],0,o[3],0),true);
      const bk=merge([-.17,.17].flatMap(y=>[{g:new THREE.CylinderGeometry(.05,.05,.035,10),m:T_(0,2.6+y,0),c:C('#8d9396')},{g:new THREE.BoxGeometry(.4,.03,.012),m:T_(0,2.6+y,.047),c:C('#8d9396')}]));INAME='sign_clamps';im(bk,vcm({roughness:.4,metalness:.6}),XP,o=>TR(o[0],o[2],o[1],0,o[3],0),false)}
    // the end: recycling board, dirt lot, site barriers
    if(END){const{px,pz,rx,rz,dx,dz,sOut}=END,ry=Math.atan2(rx,rz);
      const bc=document.createElement('canvas');bc.width=384;bc.height=256;const g=bc.getContext('2d');g.fillStyle='#f4f4ef';g.fillRect(0,0,384,256);g.fillStyle='#2f8f3f';g.fillRect(0,170,384,86);
      g.fillStyle='#3aa64a';for(let i=0;i<7;i++){g.beginPath();g.arc(20+i*60,175,26,0,7);g.fill()}g.fillStyle='#1d5f2a';g.font='bold 40px Arial';g.textAlign='center';g.direction='rtl';g.fillText('נקודת מחזור',192,62);
      g.font='24px Arial';g.fillText('אבן יהודה ממחזרת',192,100);const CL=['#e2231a','#f6a800','#1d71b8','#7ab929','#6d4c9f'];for(let i=0;i<5;i++){g.fillStyle=CL[i];g.fillRect(52+i*58,120,40,40)}
      const btex=new THREE.CanvasTexture(bc);btex.encoding=THREE.sRGBEncoding;const bx=px+rx*(sOut+1.4)-dx*3,bz=pz+rz*(sOut+1.4)-dz*3,by=meshY(bx,bz);
      const brd=new THREE.Mesh(new THREE.BoxGeometry(2.4,1.6,.08),[0,1,2,3,4,5].map(i=>i===4||i===5?new THREE.MeshStandardMaterial({map:btex,roughness:.6}):new THREE.MeshStandardMaterial({color:C('#d8d8d2')})));
      brd.position.set(bx,by+1.25,bz);brd.rotation.y=ry;brd.castShadow=true;scene.add(brd);
      const leg=new THREE.Mesh(new THREE.BoxGeometry(2.3,.45,.06),new THREE.MeshStandardMaterial({color:C('#8a8a86'),metalness:.4}));leg.position.set(bx,by+.22,bz);leg.rotation.y=ry;scene.add(leg);
      if(typeof obb==='function')obb(bx,bz,-ry,1.2,.06,by+2.1,by-1);
      // dirt lot: irregular brown patch a little beyond the board
      const lx=px+rx*(sOut+5)+dx*4,lz=pz+rz*(sOut+5)+dz*4,dg=new THREE.CircleGeometry(1,28),P=dg.attributes.position;
      for(let i=1;i<P.count;i++){const x=P.getX(i),y=P.getY(i),k=1+.25*Math.sin(i*1.7)+.15*Math.sin(i*4.3);P.setXY(i,x*k*6,y*k*4.5)}dg.rotateX(-PI/2);
      for(let i=0;i<P.count;i++){const wx=lx+P.getX(i)*Math.cos(ry)+P.getZ(i)*Math.sin(ry),wz=lz-P.getX(i)*Math.sin(ry)+P.getZ(i)*Math.cos(ry);P.setXYZ(i,wx,meshY(wx,wz)+.05,wz)}dg.computeVertexNormals();
      const dm=new THREE.Mesh(dg,new THREE.MeshStandardMaterial({color:C('#8a6a4a'),roughness:1,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));dm.receiveShadow=true;scene.add(dm);
      // red-white portable site barriers along the lot
      const fb=[];for(let i=0;i<5;i++){const x=px+rx*(sOut+1.2)+dx*(1+i*2.1),z=pz+rz*(sOut+1.2)+dz*(1+i*2.1);fb.push([x,z,meshY0(x,z),Math.atan2(dx,dz)])}
      const fg=merge([{g:new THREE.BoxGeometry(.05,1.0,.05),m:T_(-.95,.5,0),c:C('#cc2a22')},{g:new THREE.BoxGeometry(.05,1.0,.05),m:T_(.95,.5,0),c:C('#cc2a22')},{g:new THREE.BoxGeometry(1.95,.18,.04),m:T_(0,.92,0),c:C('#e8e8e4')},
        {g:new THREE.BoxGeometry(1.95,.18,.04),m:T_(0,.62,0),c:C('#cc2a22')},{g:new THREE.BoxGeometry(1.9,.03,.03),m:T_(0,.3,0),c:C('#cc2a22')},{g:new THREE.BoxGeometry(.5,.08,.35),m:T_(-.95,.04,0),c:C('#333')},{g:new THREE.BoxGeometry(.5,.08,.35),m:T_(.95,.04,0),c:C('#333')}]);
      im(fg,vcm({roughness:.6}),fb,o=>TR(o[0],o[2],o[1],0,o[3]+PI/2,0),true);if(typeof obb==='function')for(const o of fb)obb(o[0],o[1],-(o[3]+PI/2),1,.08,o[2]+1.1,o[2]-1)}
    window.__WALK2={VB:VB.length,OVH:OVH.length,XP,END};
    // tall dark-green LED lamp: tapered pole, base collar, one straight arm tilted up, flat LED head with a glowing panel underneath
    const POLE=C('#23382d');const lg=merge([{g:new THREE.CylinderGeometry(.16,.19,.45,12),m:T_(0,.22,0),c:POLE},{g:new THREE.CylinderGeometry(.065,.11,7.6,10),m:T_(0,4.2,0),c:POLE},
      {g:new THREE.CylinderGeometry(.035,.045,1.75,6),m:TR(0,7.95,.82,1.42,0,0),c:POLE},{g:new THREE.BoxGeometry(.24,.1,.62),m:T_(0,8.05,1.85),c:C('#4b5054')},{g:new THREE.BoxGeometry(.5,.5,.03),m:TR(0,1.7,-.12,0,0,0,.35,1,1),c:C('#9aa0a3')}]);
    (INAME='lamp_walk',im(lg,vcm({roughness:.5,metalness:.35}),LMP,o=>TR(o[0],o[2],o[1],0,o[3],0),true));
    N3.w_led=new THREE.MeshStandardMaterial({color:C('#f4f6ff'),emissive:C('#eef2ff'),emissiveIntensity:.3,roughness:.4});
    im(new THREE.BoxGeometry(.2,.02,.52).translate(0,7.99,1.85),N3.w_led,LMP,o=>TR(o[0],o[2],o[1],0,o[3],0),false);
    // green 240 l wheelie bin
    const BG=C('#2f6a43');const bg=merge([{g:new THREE.BoxGeometry(.58,.92,.7),m:T_(0,.5,0),c:BG},{g:new THREE.BoxGeometry(.62,.06,.76),m:T_(0,.98,-.02),c:C('#295c3a')},{g:new THREE.BoxGeometry(.5,.05,.08),m:T_(0,.88,-.38),c:C('#244f33')},
      {g:new THREE.CylinderGeometry(.1,.1,.06,10),m:TR(.26,.1,-.3,0,0,PI/2),c:C('#1a1a1a')},{g:new THREE.CylinderGeometry(.1,.1,.06,10),m:TR(-.26,.1,-.3,0,0,PI/2),c:C('#1a1a1a')}]);
    const binIM=(INAME='bin_walk',im(bg.scale(.92,1.045,.925),vcm({roughness:.7}),BIN,o=>TR(o[0],o[2],o[1],0,o[3],0),true));if(binIM){binIM.instanceMatrix.setUsage(THREE.DynamicDrawUsage);binIM.frustumCulled=false}
    // grey electricity cabinet on a concrete plinth
    const cg=merge([{g:new THREE.BoxGeometry(1.0,.12,.5),m:T_(0,.06,0),c:C('#a9a69e')},{g:new THREE.BoxGeometry(.92,1.25,.4),m:T_(0,.75,0),c:C('#cfd1cc')},{g:new THREE.BoxGeometry(.96,.05,.46),m:T_(0,1.4,0),c:C('#bfc1bc')},
      {g:new THREE.BoxGeometry(.01,1.1,.02),m:T_(0,.75,.21),c:C('#8e918d')},{g:new THREE.BoxGeometry(.06,.12,.02),m:T_(.12,.9,.21),c:C('#555')}]);
    (INAME='elec_cabinet',im(cg,vcm({roughness:.6,metalness:.2}),CAB,o=>TR(o[0],o[2],o[1],0,o[3],0),true));
    if(typeof obb==='function'){for(const o of LMP)obb(o[0],o[1],0,.13,.13,o[2]+8,o[2]-1);for(const o of CAB)obb(o[0],o[1],-o[3],.47,.22,o[2]+1.45,o[2]-1);for(const o of BIN){obb(o[0],o[1],-o[3],.3,.36,o[2]+1,o[2]-1);o.obb=OBB[OBB.length-1]}}
    window.__WALK={RT,LMP,BIN,CAB,CAR,binIM};console.log('EY walk v109: lamps',LMP.length,'bins',BIN.length,'cabinets',CAB.length,'parked',CAR.length,'verge',VB.length,'creepers',OVH.length,'xing',XP.length,Math.round(performance.now()-T0),'ms')}catch(e){console.warn('EY walk',e)}}
