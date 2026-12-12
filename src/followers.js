/* ---------- v55: שכונת העוקבים — every Instagram follower adds a building. A new neighbourhood on a deck in the sea north of the
   showcase platform (FOLP in israel_gy, bridge from the showcase at x -900). The follower count comes from followers.json next to the
   page ({"count":N,"names":[...],"handle":"..."}; ?followers=N overrides it for tests). Lots fill outward from the bridge, 160 lots;
   after that every follower adds a floor. Buildings you haven't seen yet rise out of the ground with a toast. Each one is enterable
   (lobby, landings, flats with families — the v54 HOMES interiors). ---------- */
const FOLW=(()=>{
  const P=FOLP,Y=P.y,XS=[],ZS=[];for(let x=P.x0+12;x<P.x1;x+=54)XS.push(x);for(let z=P.z0+10;z<P.z1;z+=54)ZS.push(z);
  const LOTS=[];
  for(let i=0;i+1<XS.length;i++)for(let j=0;j+1<ZS.length;j++){const cx=(XS[i]+XS[i+1])/2,cz=(ZS[j]+ZS[j+1])/2;
    for(const sx of[-1,1])for(const sz of[-1,1])LOTS.push({x:cx+sx*11,z:cz+sz*11,sx,sz})}
  LOTS.sort((a,b)=>Math.hypot(a.x-P.bx,a.z-P.z0)-Math.hypot(b.x-P.bx,b.z-P.z0));
  const rs=(i,k)=>{const t=Math.sin(i*127.1+k*311.7)*43758.5453;return t-Math.floor(t)};
  const grp=new THREE.Group();let built=false,N=0,rise=null,data=null;
  // ---------------- the ground: deck slab, sea pillars, pavement, streets, lawns, the bridge from the showcase
  function ground(){
    const W=P.x1-P.x0,D=P.z1-P.z0,cx=(P.x0+P.x1)/2,cz=(P.z0+P.z1)/2;
    const sideM=new THREE.MeshStandardMaterial({color:C('#8f8b84'),roughness:.92});
    const slab=new THREE.Mesh(new THREE.BoxGeometry(W,Y+3,D),sideM);slab.position.set(cx,(Y-3)/2-.03,cz);slab.receiveShadow=true;grp.add(slab);
    const pl=[];for(let x=P.x0+20;x<P.x1;x+=40)for(const z of[P.z0+8,P.z1-8])pl.push({g:new THREE.CylinderGeometry(1.6,1.9,6,12),m:T_(x,-3.5,z),c:C('#7d7a74')});
    {const m=new THREE.Mesh(merge(pl),vc({roughness:.95}));grp.add(m)}
    const top=(x0,x1,z0,z1,mat,y,rep)=>{const g=new THREE.PlaneGeometry(x1-x0,z1-z0);g.rotateX(-PI/2);const uv=g.attributes.uv,p=g.attributes.position;
      for(let k=0;k<uv.count;k++)uv.setXY(k,(p.getX(k)+(x0+x1)/2)/rep,(p.getZ(k)+(z0+z1)/2)/rep);const o=new THREE.Mesh(g,mat);o.position.set((x0+x1)/2,y,(z0+z1)/2);o.receiveShadow=true;grp.add(o);return o};
    const pave=weather(new THREE.MeshStandardMaterial({map:gPave.map,normalMap:gPave.normalMap,roughness:.85}),1),
      asph=weather(new THREE.MeshStandardMaterial({map:gAsphalt.map,normalMap:gAsphalt.normalMap,roughness:.86,color:C('#86888b')}),2),
      grass=new THREE.MeshStandardMaterial({map:gGrass.map,normalMap:gGrass.normalMap,roughness:.95});
    top(P.x0,P.x1,P.z0,P.z1,pave,Y,4);
    for(const x of XS)top(x-3.6,x+3.6,P.z0+6,P.z1-6,asph,Y+.012,10);
    for(const z of ZS)top(P.x0+6,P.x1-6,z-3.6,z+3.6,asph,Y+.014,10);
    // dashed centre lines + zebra crossings
    const mk=new Batch(),WH=C('#f1f0ea');
    for(const x of XS)for(let z=P.z0+8;z<P.z1-8;z+=6)if(!ZS.some(q=>Math.abs(q-z)<6))mk.top(x,Y+.02,z,.14,3,WH);
    for(const z of ZS)for(let x=P.x0+8;x<P.x1-8;x+=6)if(!XS.some(q=>Math.abs(q-x)<6))mk.top(x,Y+.022,z,3,.14,WH);
    for(const x of XS)for(const z of ZS)for(const s of[-1,1]){for(let k=-3;k<=3;k++){mk.top(x+k*1,Y+.024,z+s*5.2,.5,2.2,WH);mk.top(x+s*5.2,Y+.024,z+k*1,2.2,.5,WH)}}
    {const m=new THREE.Mesh(mk.geo(),vc({roughness:.7,polygonOffset:true,polygonOffsetFactor:-2}));m.receiveShadow=true;grp.add(m)}
    // bridge from the showcase deck (north edge z -> P.z0) along x = P.bx
    {const z0=SHOW.z1-1,z1=P.z0+1,L=z1-z0,zc=(z0+z1)/2;const b=new THREE.Mesh(new THREE.BoxGeometry(P.bw+1,1.4,L),sideM);b.position.set(P.bx,Y-.72,zc);b.receiveShadow=true;b.castShadow=true;grp.add(b);
      top(P.bx-P.bw/2,P.bx+P.bw/2,z0,z1,asph,Y+.01,10);const rl=new Batch(),RC=C('#c9ccd0');for(const s of[-1,1]){rl.box(P.bx+s*(P.bw/2+.1),Y,zc,.2,1.05,L,RC);for(let z=z0+4;z<z1;z+=8)rl.box(P.bx+s*(P.bw/2+.1),Y-6,z,1.2,6,1.2,C('#7d7a74'))}
      const m=new THREE.Mesh(rl.geo(),vc({roughness:.5,metalness:.3}));m.castShadow=true;grp.add(m);for(const s of[-1,1])solidBox(P.bx+s*(P.bw/2+.1),zc,.25,L,Y+1.1,Y)}
    // sea wall railing round the deck
    {const rl=new Batch(),RC=C('#d8dadc');const run=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0);if(L<1)return;const ax=Math.abs(x1-x0)>Math.abs(z1-z0),cx=(x0+x1)/2,cz=(z0+z1)/2;
        rl.box(cx,Y+.95,cz,ax?L:.08,.08,ax?.08:L,RC);for(let t=1;t<L;t+=2.5)rl.box(ax?Math.min(x0,x1)+t:x0,Y,ax?z0:Math.min(z0,z1)+t,.06,1,.06,RC);solidBox(cx,cz,ax?L:.3,ax?.3:L,Y+1.05,Y)};
      const zs=P.z0+.3,zn=P.z1-.3,xw=P.x0+.3,xe=P.x1-.3;run(xw,zs,P.bx-P.bw/2,zs);run(P.bx+P.bw/2,zs,xe,zs);run(xw,zn,xe,zn);run(xw,zs,xw,zn);run(xe,zs,xe,zn);
      grp.add(new THREE.Mesh(rl.geo(),vc({roughness:.4,metalness:.5})))}
    // street lamps at the crossings
    {const L=[];for(const x of XS)for(const z of ZS){const px=x+5.6,pz=z+5.6;L.push({g:new THREE.CylinderGeometry(.07,.1,6,8),m:T_(px,Y+3,pz),c:C('#3a3f44')},{g:new THREE.BoxGeometry(1.3,.08,.08),m:T_(px-.6,Y+6,pz),c:C('#3a3f44')})}
      const m=new THREE.Mesh(merge(L),vc({roughness:.5,metalness:.5}));m.castShadow=true;grp.add(m);
      const H=[];for(const x of XS)for(const z of ZS)H.push({g:new THREE.BoxGeometry(.5,.12,.26),m:T_(x+4.7,Y+5.94,z+5.6),c:C('#fff1cf')});
      const lm=new THREE.MeshStandardMaterial({vertexColors:true,emissive:C('#ffd9a0'),emissiveIntensity:0,roughness:.4});grp.add(new THREE.Mesh(merge(H),lm));P.lm=lm}}
  // ---------------- one sign texture (atlas) for every building number
  function atlas(n){const cw=256,ch=96,cols=8,rows=Math.ceil(Math.max(1,n)/cols),c=document.createElement('canvas');c.width=cw*cols;c.height=ch*rows;const g=c.getContext('2d');
    for(let i=0;i<n;i++){const x=(i%cols)*cw,y=Math.floor(i/cols)*ch;g.fillStyle='#1d4f8f';g.fillRect(x,y,cw,ch);g.fillStyle='#fff';g.fillRect(x+5,y+5,cw-10,3);g.fillRect(x+5,y+ch-8,cw-10,3);
      const nm=data&&data.names&&data.names[i];g.textAlign='center';g.textBaseline='middle';g.direction='rtl';
      if(nm){g.font='bold 34px Arial, sans-serif';g.fillText('עוקב #'+(i+1),x+cw/2,y+30);g.font='bold 30px Arial, sans-serif';g.direction='ltr';let t=String(nm).slice(0,18);g.fillText(t,x+cw/2,y+66)}
      else{g.font='bold 46px Arial, sans-serif';g.fillText('עוקב #'+(i+1),x+cw/2,y+ch/2+2)}}
    const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return{t,cols,rows}}
  // ---------------- a Bauhaus building on lot L (index i), with the given extra floors
  function house(i,L,extra,B){
    const st=rs(i,1)<.5?0:rs(i,1)<.93?1:4,w=13+rs(i,2)*4|0,d=13+rs(i,3)*4|0,fl=(st===4?7+rs(i,4)*7:3+rs(i,4)*3.6|0)+extra|0,h=fl*F;
    const x=L.x+(rs(i,5)-.5)*1.2,z=L.z+(rs(i,6)-.5)*1.2,tint=st===4?tintO[i%tintO.length]:tintB[(rs(i,7)*tintB.length)|0],ou=Math.floor(rs(i,8)*8)/8,ov=Math.floor(rs(i,9)*8)*F;
    B.fac[st].wall(x,0,z,w,h,d,tint,TILE,ou,ov,true);
    const p=B.plain,rc=roofC[i%3];p.top(x,h+.02,z,w,d,rc);
    const t=.32,ph=.95;p.box(x,h-.12,z-d/2+t/2,w,ph+.12,t,tint);p.box(x,h-.12,z+d/2-t/2,w,ph+.12,t,tint);p.box(x-w/2+t/2,h-.12,z,t,ph+.12,d,tint);p.box(x+w/2-t/2,h-.12,z,t,ph+.12,d,tint);
    for(let yy=F;yy<h-.5;yy+=F)p.box(x,yy-.07,z,w+.2,.14,d+.2,tint.clone().multiplyScalar(.97),true);
    // street face = the side towards the street (z); Tel Aviv balconies with solid white parapets on the street face
    const nz=L.sz,fz=z+nz*d/2;
    if(st!==4){const bw=Math.min(w*.62,9.5),bx=x+(rs(i,10)-.5)*(w-bw)*.6,dep=1.35,bc=st===0?tint:tintB[(i+3)%tintB.length];
      for(let f=1;f<fl;f++){const y=f*F-.08;p.box(bx,y,fz+nz*dep/2,bw,.18,dep,bc,true);p.box(bx,y+.18,fz+nz*(dep-.07),bw,1.0,.14,bc);for(const s of[-1,1])p.box(bx+s*(bw/2-.07),y+.18,fz+nz*dep/2,.14,1.0,dep,bc)}
      if(st===0){const sw=w*.18;for(let f=1;f<fl;f++)p.box(x+w/2+.06,f*F-.06,z,.12,.12,d*.9,shade(tint,.95))}}
    // roof: solar water heaters (דוד שמש) and a lift room
    const nh=1+((rs(i,11)*3)|0);for(let k=0;k<nh;k++){const sx=x-w/2+2+k*2.4,sz=z-d/4;p.box(sx,h,sz,1.6,.08,1.1,C('#cfd3d6'));
      p.quad([sx,h+.55,sz],[.8,0,0],[0,.45,-.5],[0,.74,.67],[0,0,1,1],C('#1b2c44'));p.box(sx,h+.5,sz-.85,1.5,.5,.5,C('#e9ebec'))}
    if(fl>4)p.box(x+w/4,h,z+d/5,3.2,2.4,3.2,tint);
    // AC units on the side walls
    for(let f=0;f<fl;f++)if(rs(i,20+f)<.45){const s=rs(i,40+f)<.5?-1:1;p.box(x+s*(w/2+.3),f*F+1.1,z+(rs(i,60+f)-.5)*d*.6,.6,.55,.8,C('#eceeee'))}
    // entrance: canopy, glass door, number sign
    const dx=x+(st===4?0:(rs(i,12)-.5)*w*.4);p.box(dx,2.75,fz+nz*.75,3.2,.16,1.5,shade(tint,.98));
    B.door.push({g:new THREE.BoxGeometry(1.4,2.4,.12),m:T_(dx,1.2,fz+nz*.05),c:C(st===4?'#2c3e48':'#5b4330')});
    B.door.push({g:new THREE.BoxGeometry(1.7,.16,.16),m:T_(dx,2.45,fz+nz*.07),c:C('#3b3530')});
    B.sign.push({i,x:dx,y:3.4,z:fz+nz*.07,ry:nz>0?0:PI});
    solidBox(x,z,w,d,Y+h+.15,Y);
    return{x,z,w,d,floors:fl,style:st===4?4:1,door:[0,nz],dx,fz,nz}}
  // ---------------- simple trees on the lawns and a sign at the bridge
  function billboard(n){const c=document.createElement('canvas');c.width=2048;c.height=640;const g=c.getContext('2d');const gr=g.createLinearGradient(0,0,2048,640);gr.addColorStop(0,'#833ab4');gr.addColorStop(.5,'#fd1d1d');gr.addColorStop(1,'#fcb045');
    g.fillStyle=gr;g.fillRect(0,0,2048,640);g.fillStyle='rgba(0,0,0,.18)';g.fillRect(0,440,2048,200);g.fillStyle='#fff';g.textAlign='center';g.direction='rtl';
    g.font='bold 170px Arial, sans-serif';g.fillText('שכונת העוקבים',1024,190);g.font='bold 92px Arial, sans-serif';g.fillText('כל עוקב חדש באינסטגרם = בניין חדש בעיר!',1024,330);
    g.font='bold 104px Arial, sans-serif';g.fillText(n+' עוקבים · '+Math.min(n,LOTS.length)+' בניינים',1024,560);
    const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t}
  let bbM=null;
  function sign(n){const t=billboard(n);if(bbM){bbM.map.dispose();bbM.map=t;bbM.emissiveMap=t;bbM.needsUpdate=true;return}
    bbM=new THREE.MeshStandardMaterial({map:t,emissive:C('#ffffff'),emissiveMap:t,emissiveIntensity:.3,roughness:.5});
    const x=P.bx+16,z=P.z0+4,b=new THREE.Mesh(new THREE.PlaneGeometry(19,6),bbM);b.position.set(x,Y+8,z-.05);b.rotation.y=PI;grp.add(b);
    const fm=new THREE.MeshStandardMaterial({color:C('#2b3036'),roughness:.6,metalness:.4});const bk=new THREE.Mesh(new THREE.BoxGeometry(19.4,6.4,.3),fm);bk.position.set(x,Y+8,z+.12);grp.add(bk);
    for(const s of[-1,1]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.22,.28,5,10),fm);p.position.set(x+s*7,Y+2.5,z+.12);grp.add(p)}}
  // ---------------- empty lots: a fence and a "the next follower builds here" sign on the next few
  function emptyLots(from){const B=new Batch(),S=[];for(let k=from;k<Math.min(LOTS.length,from+6);k++){const L=LOTS[k];const s=13;
      for(const[a,b,c,e]of[[-1,-1,1,-1],[-1,1,1,1],[-1,-1,-1,1],[1,-1,1,1]]){const x0=L.x+a*s/2,z0=L.z+b*s/2,x1=L.x+c*s/2,z1=L.z+e*s/2;B.box((x0+x1)/2,Y,(z0+z1)/2,Math.abs(x1-x0)+.1,2,Math.abs(z1-z0)+.1,C('#2f6d3d'))}
      S.push(L)}
    const m=new THREE.Mesh(B.geo(),vc({roughness:.9}));m.receiveShadow=true;grp.add(m);
    const c=document.createElement('canvas');c.width=1024;c.height=512;const g=c.getContext('2d');g.fillStyle='#ffd23f';g.fillRect(0,0,1024,512);g.fillStyle='#1a1a1a';g.fillRect(0,0,1024,90);
    g.fillStyle='#ffd23f';g.textAlign='center';g.direction='rtl';g.font='bold 64px Arial, sans-serif';g.fillText('🏗️ מגרש פנוי',512,62);g.fillStyle='#1a1a1a';g.font='bold 76px Arial, sans-serif';g.fillText('העוקב הבא שלנו',512,210);g.fillText('בונה כאן בניין!',512,310);
    g.font='bold 50px Arial, sans-serif';g.fillText('עקבו באינסטגרם ⬅ העיר גדלה',512,430);
    const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;const sm=new THREE.MeshStandardMaterial({map:t,roughness:.6,side:THREE.DoubleSide});
    for(const L of S){const o=new THREE.Mesh(new THREE.PlaneGeometry(4,2),sm);const zz=L.z+L.sz*6.6;o.position.set(L.x,Y+2.6,zz+L.sz*.05);o.rotation.y=L.sz>0?0:PI;grp.add(o)}}
  function trees(n){const L=[];for(let k=n;k<LOTS.length;k++){const l=LOTS[k];if(k<n+6)continue;for(let t=0;t<2;t++){const x=l.x+(rs(k,80+t)-.5)*10,z=l.z+(rs(k,90+t)-.5)*10,s=.8+rs(k,95+t)*.5;
      L.push({g:new THREE.CylinderGeometry(.12*s,.18*s,2.4*s,6),m:T_(x,Y+1.2*s,z),c:C('#5b4632')},{g:new THREE.IcosahedronGeometry(1.5*s,1),m:TR(x,Y+3*s,z,0,0,0,1,.85,1),c:C(t?'#4f7f3c':'#3f6e35')})}}
    if(!L.length)return;const m=new THREE.Mesh(merge(L),vc({roughness:.9}));m.castShadow=true;m.receiveShadow=true;grp.add(m);
    // lawns on the empty lots
    const gm=new THREE.MeshStandardMaterial({map:gGrass.map,normalMap:gGrass.normalMap,roughness:.95,polygonOffset:true,polygonOffsetFactor:-1});
    const G=new Batch();for(let k=n;k<LOTS.length;k++){const l=LOTS[k];G.top(l.x,Y+.01,l.z,17,17,WHITE,6)}const o=new THREE.Mesh(G.geo(),gm);o.receiveShadow=true;grp.add(o)}
  // ---------------- build everything for n followers
  function build(n){if(built)return;built=true;N=n;scene.add(grp);ground();sign(n);
    let seen=0;try{seen=+localStorage.getItem('wc-fol-seen')||0}catch(e){}if(/[?&]followers=/.test(location.search)||location.hash==='#test')seen=n;{const q=location.search.match(/[?&]rise=(\d+)/);if(q)seen=Math.max(0,n-+q[1])}
    const nb=Math.min(n,LOTS.length),old=Math.min(seen,nb),extra=i=>n>LOTS.length?Math.floor((n-1-i)/LOTS.length):0;  // followers beyond the lots add floors
    const at=atlas(nb),mk=()=>({fac:[0,1,2,3,4].map(()=>new Batch()),plain:new Batch(),door:[],sign:[]});
    const parts=[mk(),mk()],live=window.__DOORS||[];
    for(let i=0;i<nb;i++){const B=parts[i<old?0:1],r=house(i,LOTS[i],extra(i),B);
      const D={x:r.x,z:r.z,w:r.w,d:r.d,y:Y,floors:r.floors,style:r.style,kind:'home',name:'בניין העוקב #'+(i+1),nx:0,nz:r.nz,fx:r.dx,fz:r.fz,tx:r.dx,tz:r.fz+r.nz*1.05,k:'home',seed:rs(i,99)};live.push(D)}
    const signM=new THREE.MeshStandardMaterial({map:at.t,roughness:.5,emissive:C('#ffffff'),emissiveMap:at.t,emissiveIntensity:.15});
    const G=[];for(const B of parts){const g=new THREE.Group();g.position.y=Y;grp.add(g);G.push(g);
      B.fac.forEach((b,k)=>{if(b.i.length){const m=new THREE.Mesh(b.geo(),FAC[k]);m.castShadow=m.receiveShadow=true;g.add(m)}});
      if(B.plain.i.length){const m=new THREE.Mesh(B.plain.geo(),weather(vc(),3));m.castShadow=m.receiveShadow=true;g.add(m)}
      if(B.door.length){const m=new THREE.Mesh(merge(B.door),vc({roughness:.45}));m.castShadow=true;g.add(m)}
      if(B.sign.length){const L=[];for(const s of B.sign){const pg=new THREE.PlaneGeometry(1.5,.56),uv=pg.attributes.uv,u0=(s.i%at.cols)/at.cols,v1=1-Math.floor(s.i/at.cols)/at.rows;
          for(let k=0;k<uv.count;k++)uv.setXY(k,u0+uv.getX(k)/at.cols,v1-(1-uv.getY(k))/at.rows);pg.applyMatrix4(TR(s.x,s.y,s.z,0,s.ry,0));L.push(pg)}
        const Pp=[],Nn=[],Uu=[],Ii=[];for(const pg of L){const b=Pp.length/3,pa=pg.attributes.position,na=pg.attributes.normal,ua=pg.attributes.uv;for(let k=0;k<pa.count;k++){Pp.push(pa.getX(k),pa.getY(k),pa.getZ(k));Nn.push(na.getX(k),na.getY(k),na.getZ(k));Uu.push(ua.getX(k),ua.getY(k))}for(let k=0;k<pg.index.count;k++)Ii.push(b+pg.index.getX(k))}
        const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(Pp,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(Uu,2));geo.setIndex(Ii);g.add(new THREE.Mesh(geo,signM))}}
    emptyLots(nb);trees(nb);
    if(nb>old){G[1].scale.y=.001;rise={g:G[1],t:0,n:nb-old,from:old}}
    try{localStorage.setItem('wc-fol-seen',String(n))}catch(e){}}
  function init(){let done=false;const go=d=>{if(done)return;done=true;data=d||{count:FOL0};let n=+data.count;if(!(n>=0))n=FOL0;
      const q=location.search.match(/[?&]followers=(\d+)/);if(q)n=+q[1];try{build(Math.min(4000,n|0))}catch(e){console.warn('FOLW',e)}};
    try{const base=window.__MODEL_BASE?String(window.__MODEL_BASE).replace(/models\/?$/,''):'';
      fetch(base+'followers.json?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.json():null).then(go,()=>go(null))}catch(e){go(null)}
    setTimeout(()=>go(null),6000)}
  function update(dt){if(P.lm)P.lm.emissiveIntensity=nightF*2.2;
    if(rise){const h=player.hum,fx=h?h.x:0,fz=h?h.z:0;const near=Math.hypot(fx-(P.x0+P.x1)/2,fz-(P.z0+P.z1)/2)<520||player.veh;
      if(rise.t===0&&near){try{toast('🏗️ '+(rise.n===1?'בניין חדש נבנה':rise.n+' בניינים חדשים נבנו')+' בשכונת העוקבים!','תודה לעוקבים החדשים באינסטגרם · כל עוקב = בניין',6)}catch(e){}}
      if(near||rise.t>0){rise.t+=dt;const k=Math.min(1,rise.t/6),e=1-Math.pow(1-k,3);rise.g.scale.y=Math.max(.001,e);if(k>=1)rise=null}}}
  return{init,update,LOTS,get n(){return N},P}})();
window.__FOLW=FOLW;
