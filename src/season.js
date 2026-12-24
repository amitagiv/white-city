/* ---------- v155: life in the weather ----------
   LIFEWX (window.__LIFEWX): umbrellas in people's hands when it rains (real ribs, shaft and hook, one instanced mesh), everybody else hurries; oranges and lemons
   on the small garden trees from November to April, dust on the summer leaves that the first rain washes off, birds in spring, cicadas in summer. */
const LIFEWX=(()=>{const LO=!!(window.__LITE||window.__MOB),UL=!!window.__ULTRA,A={n:0};
  // ---- umbrella: canopy of 8 panels sagging between the ribs, in two layers so it has a lining; frame apart
  const NU=UL?0:LO?10:24;let can=null,frm=null,k=0;const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),V=new THREE.Vector3(),W1=new THREE.Vector3(1,1,1);
  if(NU){const p=[],ix=[],R=.52,H=.2,n=8,m=5,sub=3,N=n*sub;for(const L of[0,1])for(let j=0;j<=m;j++)for(let i=0;i<=N;i++){const a=i/N*6.2832,f=(i%sub)/sub,sag=1-.055*Math.sin(f*PI)*(j/m),t=j/m,r=R*Math.sin(t*1.28)/Math.sin(1.28)*(j===m?1-.085*Math.sin(f*PI):sag),y=H*(Math.cos(t*1.28)-Math.cos(1.28))/(1-Math.cos(1.28))-L*.004-.012*Math.sin(f*PI)*t;p.push(Math.cos(a)*r,y,Math.sin(a)*r)}
    const w=N+1,o=w*(m+1);for(let j=0;j<m;j++)for(let i=0;i<N;i++){const a=j*w+i,b=a+1,c=a+w,d=c+1;ix.push(a,b,c,b,d,c);ix.push(o+a,o+c,o+b,o+b,o+c,o+d)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();
    can=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({roughness:.42,envMapIntensity:.6}),NU);
    const P=[cy3(.0045,.0045,.86,0,-.23,0,'#9aa0a6'),cy3(.003,.0045,.05,0,H+.02,0,'#2a2c30'),cy3(.011,.012,.13,0,-.7,0,'#4a2f1c')];for(let q=0;q<6;q++){const a=q/5*PI;P.push(sp3(.0115,-.035+Math.cos(a)*.035,-.765-Math.sin(a)*.035,0,'#4a2f1c'))}
    for(let i=0;i<8;i++){const a=i/8*6.2832;for(let j=0;j<4;j++){const t0=j/4,t1=(j+1)/4,F=t=>[R*Math.sin(t*1.28)/Math.sin(1.28),H*(Math.cos(t*1.28)-Math.cos(1.28))/(1-Math.cos(1.28))-.008],u=F(t0),v=F(t1),l=Math.hypot(v[0]-u[0],v[1]-u[1]),b=new THREE.BoxGeometry(l,.004,.004);b.rotateZ(Math.atan2(v[1]-u[1],v[0]-u[0]));b.translate((u[0]+v[0])/2,(u[1]+v[1])/2,0);b.rotateY(-a);P.push({g:b,m:new THREE.Matrix4(),c:C('#8d9399')})}
      const b=new THREE.BoxGeometry(.27,.0035,.0035);b.rotateZ(.42);b.translate(.125,.055,0);b.rotateY(-a);P.push({g:b,m:new THREE.Matrix4(),c:C('#8d9399')})}
    frm=new THREE.InstancedMesh(merge(P),vc({roughness:.4,metalness:.5}),NU);
    for(const o of[can,frm]){o.frustumCulled=false;o.castShadow=o===can;o.receiveShadow=true;o.count=0;o.visible=false;o.layers.set(1);o.instanceMatrix.usage=THREE.DynamicDrawUsage;scene.add(o)}can.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(NU*3).fill(1),3);can.instanceColor.usage=THREE.DynamicDrawUsage}
  const COL=['#16181c','#16181c','#1f2a44','#5a1f26','#2f4a3c','#7d8086','#b23a34','#d9b23c','#3f6f8f','#e9e4d8'].map(C);
  const has=h=>h.umb&&h.kind==='ped'&&!h.sit&&!h.dead&&!(h.down>0)&&h.state!=='flee'&&h.state!=='cower'&&!h.act&&!h.keep;
  A.begin=()=>{k=0};
  // called for every drawn person after the pose is final: lifts the right arm and remembers where the hand is
  A.pose=(o,h,d)=>{if(!NU||k>=NU||!has(h))return;const b=o.b;b[7].rotation.set(-.62,.12,-.16);b[8].rotation.set(-1.72,0,0);b[9].rotation.set(0,0,0);h.idleProp=null;let x,y,z;const s=Math.sin(h.h),c=Math.cos(h.h);
    if(d<40*40){b[9].updateWorldMatrix(true,false);V.set(0,-.09,.02).applyMatrix4(b[9].matrixWorld);x=V.x;y=V.y;z=V.z}else{x=h.x-c*.2+s*.27;y=h.y+1.2;z=h.z+s*.2+c*.27}
    const w=Math.min(1,WX.wind/12),t=game.time*1.7+(h.sd||0);E.set(.10+WX.wz*w*.14+Math.sin(t)*.02,h.h,-WX.wx*w*.14+Math.sin(t*1.3)*.025,'YXZ');Q.setFromEuler(E);V.set(0,.68,0).applyQuaternion(Q);M.compose(V.set(x+V.x,y+V.y,z+V.z),Q,W1);can.setMatrixAt(k,M);frm.setMatrixAt(k,M);can.setColorAt(k,COL[Math.floor(((h.sd||0)*7.3)%COL.length)]);k++};
  A.end=()=>{if(!NU)return;A.n=k;can.count=frm.count=k;can.visible=frm.visible=k>0;if(k)for(const a of[can.instanceMatrix,frm.instanceMatrix,can.instanceColor])a.needsUpdate=true};
  // ---- oranges and lemons on the small garden trees
  const NF=UL?0:LO?240:1100;let fr=null,fx=1e9,fz=1e9,fv=-1,TG=null;if(NF){const g=new THREE.IcosahedronGeometry(.041,LO?1:2);fr=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({roughness:.5,envMapIntensity:.5}),NF);fr.count=0;fr.visible=false;fr.frustumCulled=false;fr.layers.set(1);fr.castShadow=false;fr.receiveShadow=true;fr.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(NF*3).fill(1),3);scene.add(fr)}
  const FC=['#e8851c','#e8851c','#f09a22','#e6c52e','#d97a18'].map(C),h1=(a,b)=>{const v=Math.sin(a*12.9898+b*78.233)*43758.5453;return v-Math.floor(v)};
  function fruit(){const T=window.__TRS;if(!fr||!T||!NAT.CRNV[3])return;const cx=camera.position.x,cz=camera.position.z,q=Math.round(SEAS.fruit*10);if(q===fv&&Math.hypot(cx-fx,cz-fz)<6)return;fx=cx;fz=cz;fv=q;
    if(!TG){TG=new Map();for(const t of T)if(t.v===3&&h1(t.x,t.z)>.4&&t.s<1.6){const c=Math.floor(t.x/40)*100003+Math.floor(t.z/40);if(!TG.has(c))TG.set(c,[]);TG.get(c).push(t)}}
    let n=0;const R=LO?22:38,L=[];if(q)for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const t of TG.get((Math.floor(cx/40)+i)*100003+Math.floor(cz/40)+j)||[]){const d=Math.hypot(t.x-cx,t.z-cz);if(d<R)L.push([d,t])}L.sort((a,b)=>a[0]-b[0]);
    for(const[,t]of L){M.multiplyMatrices(t.m,NAT.CRNV[3]);const c=FC[Math.floor(h1(t.z,t.x)*FC.length)],N=Math.floor(70*SEAS.fruit*(.5+h1(t.x+3,t.z)*.7));for(let i=0;i<N&&n<NF;i++){const a=i*2.39996+t.x,y=-.85+1.35*h1(i+t.x,t.z),r=Math.sqrt(1-y*y)*1.22;V.set(Math.cos(a)*r,y*1.15,Math.sin(a)*r).applyMatrix4(M);E.set(0,a,0);_f.makeRotationY(a);_f.setPosition(V);fr.setMatrixAt(n,_f);fr.setColorAt(n,c);n++}}
    fr.count=n;fr.visible=n>0;fr.instanceMatrix.needsUpdate=true;fr.instanceColor.needsUpdate=true}const _f=new THREE.Matrix4();
  // ---- birds in spring, cicadas in summer
  let ci=null,bT=2;function sound(dt){const c=AU.ctx;if(!c||!AU.on)return;const h=game.hour,out=!INTON&&!window.__INPIN&&!player.car&&!player.veh&&game.mode==='play',s=WX.season(),dry=WX.rain<.03;
    const cw=out&&dry&&(s==='summer'||s==='early')&&h>8.5&&h<19.3&&WX.temp>24?1:0;if(cw&&!ci){const o=c.createBufferSource();o.buffer=AU.noise;o.loop=true;const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=5200;f.Q.value=9;const a=c.createGain(),l=c.createOscillator(),lg=c.createGain(),g=c.createGain();a.gain.value=.5;l.type='sawtooth';l.frequency.value=43;lg.gain.value=.5;l.connect(lg);lg.connect(a.gain);g.gain.value=0;o.connect(f);f.connect(a);a.connect(g);g.connect(AU.master);o.start();l.start();ci=g.gain}
    if(ci)ci.setTargetAtTime(cw*(.055+.03*Math.sin(game.time*.21)),c.currentTime,1.2);
    if(out&&dry&&h>5.2&&h<18.8&&(bT-=dt)<0){bT=s==='spring'?rnd(.6,2.6):s==='winter'?rnd(3,9):rnd(5,14);const t=c.currentTime,f=rnd(2300,4300),n=2+Math.random()*5|0,v=rnd(.012,.034);for(let i=0;i<n;i++)tone(f*(1+.12*Math.sin(i*2.1)),t+i*rnd(.09,.13),.08,'sine',v,null,f*rnd(.8,1.35))}}
  // ---- leaves: dust in summer, gone after rain
  const S0=NAT.SPT.map(v=>v.clone()),DU=new THREE.Vector3(1.12,.98,.92);
  A.update=dt=>{SEAS.step();const u=SEAS.U.value.y*.75,g=1-SEAS.U.value.x*.08;NAT.SPT.forEach((v,i)=>{v.copy(S0[i]);v.x*=lerp(1,DU.x,u)*g;v.y*=lerp(1,DU.y,u);v.z*=lerp(1,DU.z*1.25,u)*g});fruit();sound(dt)};
  return window.__LIFEWX=A})();
