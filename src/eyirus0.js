  // ---------------------------------------------------------------- v130: רחוב אירוס הארגמן (Amit's street) from his three night walk videos
  //  (IMG_1297–1299, reference only) + the GovMap aerial. Runs before the road surfaces and the building loop:
  //  IRIN = the neighbourhood box (the loop, the residential street down to the building site, the main road edge on the north).
  //  Houses: white / sand plaster modern villas, flat roofs (the aerial), two storeys; two houses the data lacks are added from the aerial.
  //  Surfaces: red-brown rectangular pavers on every sidewalk (`ir_walk`), the living-street loop paved in tan pavers instead of asphalt
  //  (`ir_liv`), the red cycle path along the main road (`ir_bike`).
  const IRIN=(x,z)=>x>1772&&x<1918&&z>-5224&&z<-5066;
  const IRL=ROADS.filter(R=>R.n==='אירוס הארגמן');
  const irSeg=(x,z,f)=>{let m=1e9;for(const R of IRL){if(f&&!f(R))continue;const P=R.P;for(let i=0;i+1<P.length;i++){const a=P[i],b=P[i+1],dx=b[0]-a[0],dz=b[1]-a[1],L2=dx*dx+dz*dz||1;
      const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/L2)),ex=x-a[0]-dx*t,ez=z-a[1]-dz*t,d=ex*ex+ez*ez;if(d<m)m=d}}return Math.sqrt(m)};
  const IRLIV=(x,z)=>IRIN(x,z)&&irSeg(x,z,R=>R.cls==='living_street')<4.6&&irSeg(x,z,R=>R.cls!=='living_street')>5.2;
  // the main road north of the loop (two carriageways, z ≈ −5210) and its south sidewalk = the cycle path
  const IRMR=ROADS.filter(R=>R.cls==='tertiary'&&R.P.some(q=>q[0]>1790&&q[0]<1900&&q[1]>-5225&&q[1]<-5195));
  const irMain=(x,z)=>{let m=1e9;for(const R of IRMR){const P=R.P;for(let i=0;i+1<P.length;i++){const a=P[i],b=P[i+1],dx=b[0]-a[0],dz=b[1]-a[1],L2=dx*dx+dz*dz||1;
      const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/L2)),ex=x-a[0]-dx*t,ez=z-a[1]-dz*t,d=ex*ex+ez*ez;if(d<m)m=d}}return Math.sqrt(m)};
  const IRBIKE=(x,z)=>x>1785&&x<1905&&z>-5224&&z<-5196&&irMain(x,z)<10;
  // houses: plaster colours seen in the videos (white, off-white, warm sand on the south side)
  {const W=['#f1f0eb','#ecebe4','#f4f2ec','#e9e4d8','#d9ccb6','#cdbb9f'];let n=0;
    // two houses inside the loop that the map data lacks (aerial: between 91 and 2795, flat white roofs)
    const add=(i,x0,z0,x1,z1)=>{const P=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];if(P[0][0]*P[1][1]-P[1][0]*P[0][1]+P[1][0]*P[2][1]-P[2][0]*P[1][1]+P[2][0]*P[3][1]-P[3][0]*P[2][1]+P[3][0]*P[0][1]-P[0][0]*P[3][1]<0)P.reverse();
      BL.push({i,k:'house',f:2,h:6.6,roof:0,n:null,door:[(x0+x1)/2,z0-.05],rect:null,P,A:Math.abs((x1-x0)*(z1-z0)),cx:(x0+x1)/2,cz:(z0+z1)/2,irAdd:1})};
    add(99301,1832.8,-5159.5,1845.2,-5146.5);add(99302,1846.4,-5155.5,1858.2,-5141.8);
    // v146: the new neighbourhood south of the street (EYNEW): door = the middle of the side nearest a road
    {let i=99310;for(const[cx,cz,w,d,an,f,ap,tl]of EYNEW){const c=Math.cos(an*Math.PI/180),s=Math.sin(an*Math.PI/180),P=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[cx+c*u*w/2-s*v*d/2,cz+s*u*w/2+c*v*d/2]);
      let bd=1e9,door=null;for(let k=0;k<4;k++){const a=P[k],b=P[(k+1)%4],mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,ux=mx-cx,uz=mz-cz,l=Math.hypot(ux,uz),r=nearRoad(mx+ux/l*4,mz+uz/l*4,60,R=>DRIVE.has(R.cls)),q=r?r.d:99;if(q<bd){bd=q;door=[mx+ux/l*.05,mz+uz/l*.05]}}
      const h=hs(cx*.37,cz*.53);BL.push({i,k:ap?'apartments':'house',f,h:f*3.15+.3,roof:tl?1:0,n:null,door,rect:[cx,cz,w,d,an*Math.PI/180],P,A:w*d,cx,cz,irAdd:1});
      if(!ap)HADO[i]={k:'house',h:6.6+(h<.3?.5:0),f:2,fk:tl||h>=.55?'modp':'mod',c:W[Math.floor(h*4)]};i++}}
    for(const b of BL){if(!IRIN(b.cx,b.cz))continue;if(b.k!=='house'&&b.k!=='commercial'&&b.k!=='apartments')continue;if(b.A>700)continue;
      const h=hs(b.cx*.37,b.cz*.53),south=b.cz>-5135;HADO[b.i]={k:'house',h:b.A<60?3.4:6.6+(h<.3?.5:0),f:b.A<60?1:2,fk:h<.55?'mod':'modp',c:W[south?3+Math.floor(h*3):Math.floor(h*4)],ir:1};n++}
    HADO[H8O.id]=H8O.HADO;for(const i of HADO_SKIP)HADO[i]={skip:1};window.__IRB=n}
  // paver textures (canvas): 20×10 cm rectangles in stretcher bond, 2 m per uv repeat; colour per paver, dark joints, matching bump
  const irPav=(cols,jc,bw,bh,seed)=>{const S=512,c=cvs(S,S),g=c.getContext('2d'),cb=cvs(S,S),gb=cb.getContext('2d');let sd=seed;const r=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
    g.fillStyle=jc;g.fillRect(0,0,S,S);gb.fillStyle='#000';gb.fillRect(0,0,S,S);const nx=Math.round(2/bw),ny=Math.round(2/bh),pw=S/nx,ph=S/ny;
    for(let j=0;j<ny;j++)for(let i=-1;i<=nx;i++){const x=(i+(j%2)*.5)*pw,y=j*ph,cc=cols[Math.floor(r()*cols.length)],k=.9+r()*.2;
      const q=parseInt(cc.slice(1),16),R=Math.min(255,((q>>16)&255)*k),G=Math.min(255,((q>>8)&255)*k),B_=Math.min(255,(q&255)*k);g.fillStyle=`rgb(${R|0},${G|0},${B_|0})`;
      for(const ox of[0,S,-S]){g.fillRect(x+1.6+ox,y+1.6,pw-3.2,ph-3.2);const gr=gb.createLinearGradient(0,y,0,y+ph);gr.addColorStop(0,'#9a9a9a');gr.addColorStop(.25,'#e0e0e0');gr.addColorStop(.75,'#e0e0e0');gr.addColorStop(1,'#9a9a9a');gb.fillStyle=gr;gb.fillRect(x+2+ox,y+2,pw-4,ph-4)}}
    // grime: soft dark blotches and grit
    for(let k=0;k<900;k++){g.fillStyle=`rgba(${r()<.5?30:60},${r()<.5?25:45},20,${.04+r()*.06})`;g.beginPath();g.arc(r()*S,r()*S,.5+r()*2.5,0,7);g.fill()}
    for(let k=0;k<26;k++){const x=r()*S,y=r()*S,rr=10+r()*40,gr=g.createRadialGradient(x,y,0,x,y,rr);gr.addColorStop(0,'rgba(20,15,10,.08)');gr.addColorStop(1,'rgba(20,15,10,0)');g.fillStyle=gr;g.fillRect(x-rr,y-rr,rr*2,rr*2)}
    const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;t.anisotropy=8;const tb_=new THREE.CanvasTexture(cb);tb_.wrapS=tb_.wrapT=THREE.RepeatWrapping;
    return new THREE.MeshStandardMaterial({map:t,bumpMap:tb_,bumpScale:.035,roughness:.88,envMapIntensity:.35,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3})};
  const IRM={ir_walk:irPav(['#8a5848','#916352','#7f5245','#966a58','#7a5044','#9a705f','#86605a','#8c6a62'],'#4f3b33',.2,.1,11),
    ir_liv:irPav(['#9a8a7c','#a09184','#8d7f74','#ab9c8e','#928476','#a59586','#8a8077'],'#5e554e',.2,.1,23),
    ir_bike:irPav(['#8e3a2d','#953f31','#86362a','#9a4436','#8a3b30'],'#5a2a22',.2,.1,37)};
  IRM.ir_walk.color.setRGB(.44,.42,.42);IRM.ir_liv.color.setRGB(.42,.42,.43);IRM.ir_bike.color.setRGB(.46,.43,.43);
  window.__IR={IRIN,IRLIV,IRBIKE,IRM};
