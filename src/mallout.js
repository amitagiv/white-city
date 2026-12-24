  // ---------------------------------------------------------------- v147: קניון ההדרים (B1267) from the street, 1:1 after Amit's night video IMG_1473, his two day
  //  photos from the bus and the GovMap aerial (reference only). Levels over the terrace/gallery floor Y = b.base (one storey over the roundabout,
  //  2 m over the street at the west end): the street falls, the building stays level.
  //   · street level: brick piers with a cream cap; between them low ochre-yellow walls with a glass rail (corner) or low brick walls with white bars
  //     (the lit parking level); where the street rises the openings run out into solid brick
  //   · brick beam, then the gallery: glass balustrade round the corner, grey concrete parapet with planters and a rail along the long side
  //   · slim round columns from the piers up to the cream canopy ring (a 4 m slab along המייסדים, a thin ring round the corner) with struts to the drum
  //   · behind it the brick wall with the cinema sign, the cream upper floor in stepped blocks with groups of small square windows, and the second
  //     curved "eyebrow" over the corner loggia; solar roof, plant, antennas and the atrium pyramid
  //   · west: street stair with a brick cheek, forecourt and the entrance under a deep cream canopy on grey/cream striped columns
  {const b=BL[1267];if(b&&b.cust===2&&MP)try{const T0=performance.now();
    const P=b.P,Y=b.base,K=nm=>tb(b.cx,b.cz,nm),HI=!window.__MOB,g0=(x,z)=>meshY0(x,z)+.17;
    // ---------- materials
    if(!N3.m_brick){const W=HI?1024:512,c=cvs(W),g=c.getContext('2d');let s=7;const r=()=>{s=(s*16807)%2147483647;return s/2147483647};
      const rows=24,cols=6,ch=W/rows,bw=W/cols,m=Math.max(2,W/210);g.fillStyle='#6f5e54';g.fillRect(0,0,W,W);
      const H=cvs(W),gh=H.getContext('2d');gh.fillStyle='#000';gh.fillRect(0,0,W,W);const PAL=['#8d6354','#966b5b','#855a4c','#9c7362','#8a6051','#926858','#7d5346','#a37a68'];
      for(let y=0;y<rows;y++){const off=(y%2)*bw/2;for(let x=-1;x<=cols;x++){const x0=x*bw+off+m/2,y0=y*ch+m/2,w=bw-m,h=ch-m;const k=x<0?cols-1:x>=cols?0:x;s=(y*131+k*977+17)*7919%2147483647;for(let q=0;q<3;q++)r();
          g.fillStyle=PAL[Math.floor(r()*PAL.length)];g.fillRect(x0,y0,w,h);for(let q=0;q<30;q++){const d=r()<.5;g.fillStyle=`rgba(${d?50:215},${d?26:160},${d?20:135},${r()*.13})`;g.fillRect(x0+r()*w*.94,y0+r()*h*.8,1+r()*m*2.4,1+r()*m)}
          const v=205+r()*50|0;gh.fillStyle=`rgb(${v},${v},${v})`;gh.fillRect(x0,y0,w,h)}}
      const d=gh.getImageData(0,0,W,W).data,o=cvs(W),go=o.getContext('2d'),im=go.createImageData(W,W),q=im.data,hh=(x,y)=>d[(((y+W)%W)*W+((x+W)%W))*4]/255;
      for(let y=0;y<W;y++)for(let x=0;x<W;x++){const dx=(hh(x+1,y)-hh(x-1,y))*1.5,dy=(hh(x,y+1)-hh(x,y-1))*1.5,l=Math.hypot(dx,dy,1),k=(y*W+x)*4;q[k]=(-dx/l*.5+.5)*255;q[k+1]=(dy/l*.5+.5)*255;q[k+2]=(1/l*.5+.5)*255;q[k+3]=255}
      go.putImageData(im,0,0);const t=new THREE.CanvasTexture(c),tn=new THREE.CanvasTexture(o);for(const x of[t,tn]){x.wrapS=x.wrapT=THREE.RepeatWrapping;x.anisotropy=8}t.encoding=THREE.sRGBEncoding;
      N3.m_brick=new THREE.MeshStandardMaterial({map:t,normalMap:tn,normalScale:new THREE.Vector2(.8,.8),vertexColors:true,roughness:.88,envMapIntensity:.45})}
    const std=(o)=>new THREE.MeshStandardMaterial(o),em=(c,e,i,o)=>std(Object.assign({color:C(c),emissive:C(e),emissiveIntensity:i,roughness:.45},o||{}));
    N3.m_det=detMat;N3.m_cr=vcm({roughness:.82,envMapIntensity:.55});N3.m_dl=em('#fff1c4','#ffc63f',1.4);N3.m_gl=std({color:C('#1b232a'),roughness:.08,metalness:.5,envMapIntensity:1.2});GLASS.patch(N3.m_gl,{solid:1});
    N3.m_tb=em('#f6f8f4','#eef4e6',.6);N3.m_pk=vcm({roughness:.8,emissive:C('#dfe4d2'),emissiveIntensity:.1});N3.m_fl=em('#eef2f6','#eaf2ff',.1);
    N3.m_rl=std({color:C('#7f8d92'),roughness:.08,metalness:.35,transparent:true,opacity:.62,side:THREE.DoubleSide,envMapIntensity:1.5,depthWrite:false});GLASS.patch(N3.m_rl,{tint:.3,f0:.1});
    const NG=N3.m_night=[[N3.m_dl,'emissiveIntensity',.5,2.6],[N3.m_tb,'emissiveIntensity',.7,2.6],[N3.m_pk,'emissiveIntensity',.05,.36],[N3.m_fl,'emissiveIntensity',.05,5]];
    const Gb=K('m_brick'),Gd=K('m_det'),Gc=K('m_cr'),Gl=K('m_gl'),Gr=K('m_rl'),Gs=K('k_shop'),Gf=K('fence'),Gt=K('m_tb'),Gk=K('m_pk');
    const CREAM=C('#ddcfae'),CREAM2=C('#d2c5a4'),SOF=C('#ead9b4'),SOFD=C('#8f8674'),YEL=C('#dfa638'),COP=C('#a3a199'),CONC=C('#aaa79d'),COLG=C('#8f9699'),MET=C('#6b7174'),STP=C('#c9c1b0'),WHB=C('#e9e7df'),DRK=C('#3a3431'),CAPC=C('#c9bba0'),GRN=C('#a9ad94');
    // ---------- paths: [x,z] line, s along it, outward = left of W→E / N→S (normal (dz,-dx))
    const mkP=L=>{const c=[0];for(let i=1;i<L.length;i++)c.push(c[i-1]+Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]));const T=c[c.length-1],sn=[];for(let i=1;i<L.length;i++){const l=c[i]-c[i-1]||1;sn.push([(L[i][1]-L[i-1][1])/l,-(L[i][0]-L[i-1][0])/l])}
        const vn=L.map((_,i)=>{const a=sn[Math.max(0,i-1)],d=sn[Math.min(sn.length-1,i)],x=a[0]+d[0],z=a[1]+d[1],k=x*x+z*z||1;return[2*x/k,2*z/k]});// mitred vertex normal
        const at=(s,o)=>{s=s<0?0:s>T?T:s;let i=0;while(i<L.length-2&&c[i+1]<s)i++;const t=(s-c[i])/(c[i+1]-c[i]||1),nx=vn[i][0]+(vn[i+1][0]-vn[i][0])*t,nz=vn[i][1]+(vn[i+1][1]-vn[i][1])*t;o=o||0;return[L[i][0]+(L[i+1][0]-L[i][0])*t+nx*o,L[i][1]+(L[i+1][1]-L[i][1])*t+nz*o,nx,nz]};
        const near=(x,z)=>{let bd=1e9,bs=0;for(let i=1;i<L.length;i++){const q=segD(x,z,L[i-1],L[i]);if(q[0]<bd){bd=q[0];const dx=L[i][0]-L[i-1][0],dz=L[i][1]-L[i-1][1],l=c[i]-c[i-1]||1;bs=c[i-1]+Math.max(0,Math.min(l,((x-L[i-1][0])*dx+(z-L[i-1][1])*dz)/l))}}return bs};
        const cuts=(s0,s1,st)=>{const o=[s0];for(const v of c)if(v>s0+.05&&v<s1-.05)o.push(v);o.push(s1);const r=[o[0]];for(let i=1;i<o.length;i++){const n=Math.max(1,Math.ceil((o[i]-o[i-1])/(st||2.4)));for(let k=1;k<=n;k++)r.push(o[i-1]+(o[i]-o[i-1])*k/n)}return r};
        return{L,c,T,at,near,cuts}};
    const F_=(f,s)=>typeof f==='function'?f(s):f;
    // a wall / beam / slab along a path between s0 and s1: heights y0..y1 (numbers or functions of s), from offset oo (outside) to oi; faces o,i,t,b,e(nds)
    const band=(G,PA,s0,s1,y0,y1,oo,oi,col,o)=>{o=o||{};const f=o.f||'oite',k=o.uv||1.5,S_=PA.cuts(s0,s1,o.st),cb=o.cb||col;
      for(let i=0;i<S_.length-1;i++){const a=S_[i],d=S_[i+1],A=PA.at(a,oo),D=PA.at(d,oo),A2=PA.at(a,oi),D2=PA.at(d,oi),ya=F_(y0,a),yd=F_(y0,d),Ya=F_(y1,a),Yd=F_(y1,d);const nx=(A[2]+D[2])/2,nz=(A[3]+D[3])/2,U=[a/k,ya/k,d/k,yd/k,d/k,Yd/k,a/k,Ya/k];
        if(f.includes('o'))G.quad([A[0],ya,A[1]],[D[0],yd,D[1]],[D[0],Yd,D[1]],[A[0],Ya,A[1]],nx,0,nz,col,U);
        if(f.includes('i'))G.quad([D2[0],yd,D2[1]],[A2[0],ya,A2[1]],[A2[0],Ya,A2[1]],[D2[0],Yd,D2[1]],-nx,0,-nz,col,[d/k,yd/k,a/k,ya/k,a/k,Ya/k,d/k,Yd/k]);
        if(f.includes('t'))G.quad([A[0],Ya,A[1]],[D[0],Yd,D[1]],[D2[0],Yd,D2[1]],[A2[0],Ya,A2[1]],0,1,0,o.ct||col,[a/k,0,d/k,0,d/k,Math.abs(oo-oi)/k,a/k,Math.abs(oo-oi)/k]);
        if(f.includes('b'))G.quad([A[0],ya,A[1]],[D[0],yd,D[1]],[D2[0],yd,D2[1]],[A2[0],ya,A2[1]],0,-1,0,cb,[a/k,0,d/k,0,d/k,Math.abs(oo-oi)/k,a/k,Math.abs(oo-oi)/k])}
      if(f.includes('e'))for(const[s,sg]of[[s0,-1],[s1,1]]){const A=PA.at(s,oo),B_=PA.at(s,oi),ya=F_(y0,s),yb=F_(y1,s),tx=-A[3]*sg,tz=A[2]*sg,w=Math.abs(oo-oi);G.quad([A[0],ya,A[1]],[B_[0],ya,B_[1]],[B_[0],yb,B_[1]],[A[0],yb,A[1]],tx,0,tz,col,[0,ya/k,w/k,ya/k,w/k,yb/k,0,yb/k])}};
    const bbox3=(x,y,z,w,h,d,ry,col,k,G)=>{k=k||1.5;G=G||Gb;const ca=Math.cos(ry),sa=Math.sin(ry),q=(a,c_,yy)=>[x+a*ca+c_*sa,yy,z-a*sa+c_*ca],hw=w/2,hd=d/2;// brick box with metric uv
      for(const[a0,b0,a1,b1,nx,nz,L]of[[-hw,hd,hw,hd,0,1,w],[hw,-hd,-hw,-hd,0,-1,w],[hw,hd,hw,-hd,1,0,d],[-hw,-hd,-hw,hd,-1,0,d]])G.quad(q(a0,b0,y),q(a1,b1,y),q(a1,b1,y+h),q(a0,b0,y+h),nx*ca+nz*sa,0,-nx*sa+nz*ca,col,[0,y/k,L/k,y/k,L/k,(y+h)/k,0,(y+h)/k])};
    const cyl=(G,x,y,z,r,h,col,seg)=>{seg=seg||(HI?18:10);const k=G.p.length/3;for(let i=0;i<=seg;i++){const a=i/seg*PI*2,s=Math.sin(a),c=Math.cos(a);G.v(x+s*r,y,z+c*r,s,0,c,col,i/seg,0);G.v(x+s*r,y+h,z+c*r,s,0,c,col,i/seg,1)}for(let i=0;i<seg;i++){const q=k+i*2;G.i.push(q,q+2,q+3,q,q+3,q+1)}};
    // square beam between two points
    const beam=(G,a,d,w,h,col)=>{const dx=d[0]-a[0],dy=d[1]-a[1],dz=d[2]-a[2],l=Math.hypot(dx,dz)||1,sx=-dz/l*w/2,sz=dx/l*w/2,H=h/2,q=(p,u,v)=>[p[0]+sx*u,p[1]+H*v,p[2]+sz*u],n=[dx/l,dz/l];
      G.quad(q(a,1,-1),q(d,1,-1),q(d,1,1),q(a,1,1),sx/w*2,0,sz/w*2,col);G.quad(q(d,-1,-1),q(a,-1,-1),q(a,-1,1),q(d,-1,1),-sx/w*2,0,-sz/w*2,col);G.quad(q(a,1,1),q(d,1,1),q(d,-1,1),q(a,-1,1),0,1,0,col);G.quad(q(a,1,-1),q(d,1,-1),q(d,-1,-1),q(a,-1,-1),0,-1,0,col);
      G.quad(q(d,1,-1),q(d,-1,-1),q(d,-1,1),q(d,1,1),n[0],0,n[1],col);G.quad(q(a,1,-1),q(a,-1,-1),q(a,-1,1),q(a,1,1),-n[0],0,-n[1],col)};
    const pathObb=(PA,s0,s1,o,hd,y1,y0)=>{const c=PA.cuts(s0,s1,4);for(let i=0;i<c.length-1;i++){const A=PA.at(c[i],o),D=PA.at(c[i+1],o),l=Math.hypot(D[0]-A[0],D[1]-A[1]);if(l>.05)obb((A[0]+D[0])/2,(A[1]+D[1])/2,Math.atan2(D[1]-A[1],D[0]-A[0]),l/2+.05,hd,y1,y0)}};
    // clear what the older passes planted or parked inside the podium
    {const Q=MP.W.concat([[2797,-5700],[2790.5,-5675],[2751.5,-5685.6],[2749.4,-5718]]),inQ=(x,z)=>pip(Q,x,z)||Math.min(...MP.W.slice(1).map((q,i)=>segD(x,z,MP.W[i],q)[0]))<1.2;
      for(const L of[palms,trees])for(let i=L.length-1;i>=0;i--)if(inQ(L[i][0],L[i][1]))L.splice(i,1);for(const L of[bushes,FLOW])for(let i=L.length-1;i>=0;i--)if(inQ(L[i][0],L[i][2]))L.splice(i,1);for(const L of[LAMPS,benches])for(let i=L.length-1;i>=0;i--)if(inQ(L[i][0],L[i][1])||L[i][0]>2750&&L[i][0]<2812&&L[i][1]>-5738.5&&L[i][1]<-5698)L.splice(i,1)}
    const W=mkP(MP.W),DM=mkP(MP.Dm),TW=W.T,sX=x=>x-2749.4;// on the straight north side s ≈ x − 2749.4
    const sNE=W.near(2804.4,-5726.5),sE1=W.near(2806.3,-5717.6),sE2=W.near(2804.9,-5708.6);
    const PI_=[sX(2757.7),sX(2764.6),sX(2771.8),sX(2779.4),sX(2787.4),sX(2796.3),sNE,sE1,sE2,TW-.45];
    const YB=Y-1.12,YBs=i=>i<4?Y-.72:YB;// underside of the brick beam
    // ---------- street level, bay by bay
    const gW=s=>{const q=W.at(s,.1);return g0(q[0],q[1])};
    const bays=[];for(let i=0;i<PI_.length-1;i++){const s0=PI_[i],s1=PI_[i+1];let hi=-1e9;for(let k=0;k<=6;k++)hi=Math.max(hi,gW(s0+(s1-s0)*k/6));bays.push({s0,s1,hi,i,yel:i>=5})}
    band(Gb,W,0,PI_[0],s=>gW(s)-.5,Y+.05,0,-.35,WHITE,{f:'o'});
    for(const q of bays){const YB=YBs(q.i),tw=q.hi+(q.yel?1.02:q.i===4?.9:.6),a=q.s0,d=q.s1,op=YB-tw;
      if(op<.3){band(Gb,W,a,d,s=>gW(s)-.5,Y-.02,0,-.35,WHITE,{f:'oi'});continue}
      // the low wall: painted ochre at the corner, brick along the parking
      band(q.yel||q.i===4?Gc:Gb,W,a,d,s=>gW(s)-.4,tw,-.08,-.33,q.yel?YEL:q.i===4?CREAM2:WHITE,{f:'oit',st:q.yel?1.2:2.4});if(!q.yel)band(Gc,W,a,d,tw,tw+.07,-.04,-.37,CONC,{f:'oitb'});
      if(q.yel){band(Gr,W,a+.3,d-.3,tw+.02,tw+.34,-.2,-.21,WHITE,{f:'o',st:1.2});band(Gf,W,a+.2,d-.2,tw+.34,tw+.39,-.17,-.23,MET,{f:'oitb',st:1.2});for(let s=a+.6;s<d-.3;s+=1.5){const[x,z]=W.at(s,-.2);Gf.box(x,tw,z,.04,.36,.04,0,MET)}}
      else{const h=Math.min(op,1.5);for(let s=a+.42;s<d-.35;s+=HI?.125:.25){const[x,z]=W.at(s,-.2);Gc.box(x,tw+.05,z,.024,h-.05,.024,0,DRK)}for(const yy of[tw+.1,tw+h-.08])band(Gc,W,a+.3,d-.3,yy,yy+.045,-.18,-.225,DRK,{f:'oitb'})}
      // brick beam over the opening, its soffit
      band(Gb,W,a,d,YB,Y-.02,0,-.4,WHITE,{f:'oi',st:1.2});band(Gc,W,a,d,YB,YB+.01,0,-.4,C('#b99c86'),{f:'b',st:1.2})}
    band(Gc,W,PI_[0],TW,Y-.02,Y+.1,.05,-.45,CAPC,{f:'oitb',st:1.2});
    // piers with caps, columns, floodlights
    const FL=[];PI_.forEach((s,i)=>{const[x,z,nx,nz]=W.at(s,-.22),ry=Math.atan2(nx,nz),y0=g0(x+nx*.4,z+nz*.4)-.5,yt=Y+1.06,w=i>=5&&i<9?.98:.86;
      bbox3(x,y0,z,w,yt-y0,.98,ry,WHITE);Gc.box(x,yt,z,w+.2,.16,1.18,ry,CAPC);Gc.box(x,yt-.1,z,w+.08,.1,1.06,ry,CAPC);
      const yr=Y+3.8;cyl(Gd,x,yt+.16,z,.19,yr-yt-.16,COLG);cyl(Gd,x,yt+.16,z,.27,.07,MET);cyl(Gd,x,yr-.06,z,.27,.06,MET);obb(x,z,Math.atan2(-nx,nz),w/2,.5,yt+1,y0-1);
      if(i<=5||i===8){const fx=x+nx*.62,fz=z+nz*.62,fy=Y-.32;Gd.box(x+nx*.52,fy+.06,z+nz*.52,.08,.08,.16,ry,DRK);Gd.box(fx+nx*.02,fy-.02,fz+nz*.02,.42,.24,.12,ry,DRK);K('m_fl').box(fx+nx*.085,fy+.01,fz+nz*.085,.36,.18,.02,ry,WHITE);FL.push([fx+nx*.12,fy+.1,fz+nz*.12,x+nx*.5,z+nz*.5,nx,nz,y0+.5])}});
    // ---------- inside the street level: lit parking behind the bars, shops and a dim arcade behind the yellow walls
    {const sP=PI_[5],dep=6.3,fl=(s,o)=>{const q=W.at(s,o);return g0(q[0],q[1])+.03};const cs=W.cuts(PI_[1],TW-.3,2);
      for(let i=0;i<cs.length-1;i++){const a=cs[i],d=cs[i+1],yel=a>=sP-.01;const lim=s=>{const q=W.at(s,0);let o=-dep;if(yel){const sd=DM.near(q[0],q[1]),p=DM.at(sd,0);o=-Math.max(1.2,Math.hypot(p[0]-q[0],p[1]-q[1])-.1)}return o};const oa=lim(a),od=lim(d);
        const A=W.at(a,-.3),D=W.at(d,-.3),A2=W.at(a,oa),D2=W.at(d,od),G=yel?Gd:Gk,cf=yel?C('#6d6964'):C('#8f8d85'),cc=yel?C('#4d4743'):C('#b9bab0'),yc=Y-.42,wl=yel?C('#5c4a42'):C('#c4c4b8');
        G.quad([A[0],fl(a,-.3),A[1]],[D[0],fl(d,-.3),D[1]],[D2[0],fl(d,od),D2[1]],[A2[0],fl(a,oa),A2[1]],0,1,0,cf);G.quad([A[0],yc,A[1]],[D[0],yc,D[1]],[D2[0],yc,D2[1]],[A2[0],yc,A2[1]],0,-1,0,cc);
        const nx=(A[2]+D[2])/2,nz=(A[3]+D[3])/2,ya=fl(a,oa),yd=fl(d,od);if(yel&&i%3!==0)Gs.quad([A2[0],ya,A2[1]],[D2[0],yd,D2[1]],[D2[0],yc-.35,D2[1]],[A2[0],yc-.35,A2[1]],nx,0,nz,WHITE,[a/4,0,d/4,0,d/4,1,a/4,1]);else if(yc>ya+.2)G.quad([A2[0],ya,A2[1]],[D2[0],yd,D2[1]],[D2[0],yc,D2[1]],[A2[0],yc,A2[1]],nx,0,nz,wl);
        if(yel&&i%3!==0)Gb.quad([A2[0],yc-.35,A2[1]],[D2[0],yc-.35,D2[1]],[D2[0],yc,D2[1]],[A2[0],yc,A2[1]],nx,0,nz,WHITE,[a/1.5,0,d/1.5,0,d/1.5,.25,a/1.5,.25])}
      // ends of the parking, ceiling tubes, a red pipe, columns
      for(const[s,o1,c_]of[[PI_[1]+.1,-dep,C('#c4c4b8')],[sP,-dep+1.6,C('#b5b4a9')]]){const A=W.at(s,-.3),B_=W.at(s,o1),t=[-A[3],A[2]];for(const sg of[1,-1])Gk.quad([A[0],fl(s,-.3)-.2,A[1]],[B_[0],fl(s,o1)-.2,B_[1]],[B_[0],Y-.42,B_[1]],[A[0],Y-.42,A[1]],t[0]*sg,0,t[1]*sg,c_)}
      for(let s=PI_[1]+1.5;s<sP-1;s+=3){const[x,z,nx,nz]=W.at(s,-2.6),ry=Math.atan2(nx,nz);Gt.box(x,Y-.5,z,1.35,.05,.1,ry,WHITE);const q=W.at(s+1.2,-4.8);Gt.box(q[0],Y-.5,q[1],1.35,.05,.1,ry,WHITE);if(((s*10)|0)%2===0){const c_=W.at(s+1.4,-3.4),y0=g0(c_[0],c_[1]);if(Y-.5-y0>.6)Gk.box(c_[0],y0,c_[1],.42,Y-.45-y0,.42,ry,WHB)}}
      {const a=W.at(PI_[1]+.4,-1.6),d=W.at(sP-.3,-1.6);beam(Gd,[a[0],Y-.62,a[1]],[d[0],Y-.62,d[1]],.09,.09,C('#b32a22'))}
      // arcade: brick columns, two lit coolers and a white panel seen in the video
      for(let k=0;k<4;k++){const s=sP+3+k*7.4;if(s>TW-1.5)break;const[x,z,nx,nz]=W.at(s,-2.4),ry=Math.atan2(nx,nz),y0=g0(x,z);bbox3(x,y0,z,.55,Y-.42-y0,.55,ry,C('#c9b3a6'));const q=W.at(s+2.2,-2.9);if(k<3){Gt.box(q[0],y0+.12,q[1],1.5,1.55,.5,ry,k%2?C('#f1f1ee'):C('#f3d6d2'));Gd.box(q[0]+nx*.27,y0+.95,q[1]+nz*.27,1.42,.32,.02,ry,C('#c22a24'))}
        const t=W.at(s+1,-1.8);Gt.box(t[0],Y-.5,t[1],1,.05,.1,ry,WHITE)}
      // south end of the arcade
      {const A=W.at(TW,0),B_=DM.at(DM.T,-.3),y0=Math.min(g0(A[0],A[1]),g0(B_[0],B_[1]))-.5,l=Math.hypot(B_[0]-A[0],B_[1]-A[1]),nx=(B_[1]-A[1])/l,nz=-(B_[0]-A[0])/l,sg=nz>0?1:-1;Gb.quad([A[0],y0,A[1]],[B_[0],y0,B_[1]],[B_[0],Y+1,B_[1]],[A[0],Y+1,A[1]],nx*sg,0,nz*sg,WHITE,[0,y0/1.5,l/1.5,y0/1.5,l/1.5,(Y+1)/1.5,0,(Y+1)/1.5]);
        Gb.quad([B_[0],Y,B_[1]],[A[0],Y,A[1]],[A[0],Y+1,A[1]],[B_[0],Y+1,B_[1]],-nx*sg,0,-nz*sg,WHITE,[0,0,l/1.5,0,l/1.5,.67,0,.67]);obb((A[0]+B_[0])/2,(A[1]+B_[1])/2,Math.atan2(B_[1]-A[1],B_[0]-A[0]),l/2,.2,Y+1.9,y0-1)}}
    // ---------- terrace / gallery floor
    const DECK=[...MP.W.map((q,i)=>{const p=W.at(W.c[i],-.05);return[p[0],p[1]]}),DM.at(DM.T,-.4).slice(0,2),[2796.9,-5699.5],P[9],P[8],P[7],P[6],P[5],P[4],P[3],P[2],[2749.4,-5718.6]];
    cap(K('gpath'),DECK,Y+.02,WHITE,2);
    // ---------- balustrades: glass round the corner, concrete parapet + planters + rail along the long side
    const sG=PI_[4];
    band(Gr,W,sG+.45,TW-.4,Y+.12,Y+.98,-.2,-.215,WHITE,{f:'o',st:1.2});for(const yy of[.98,.14])band(Gf,W,sG+.4,TW-.4,Y+yy,Y+yy+.055,-.175,-.24,C('#b9bdbe'),{f:'oitb',st:1.2});for(let s=sG+.9;s<TW-.5;s+=1.25){const[x,z]=W.at(s,-.21);Gf.box(x,Y+.1,z,.045,.9,.045,0,C('#b9bdbe'))}
    band(Gc,W,sX(2757.9),sG-.4,Y+.08,Y+.92,.04,-.24,CONC,{f:'oitb'});
    for(const yy of[1.12,1.34])band(Gf,W,sX(2757.9),sG-.4,Y+yy,Y+yy+.05,-.07,-.12,MET,{f:'oitb'});for(let s=sX(2758.6);s<sG-.5;s+=1.7){const[x,z]=W.at(s,-.095);Gf.box(x,Y+.9,z,.05,.48,.05,0,MET)}
    for(let s=sX(2773.4);s<sG-2.6;s+=3.8){const[x,z,nx,nz]=W.at(s+1.3,-.72),ry=Math.atan2(nx,nz);Gc.box(x,Y,z,2.7,.62,.85,ry,CONC);Gd.box(x,Y+.62,z,2.5,.03,.65,ry,C('#4b3a2a'));if(window.__MT0!=='1')bushes.push([x-.65,Y+1.0,z,.95+hs(x,z)*.35],[x+.62,Y+1.02,z,.9+hs(z,x)*.45]);else K('hedge').box(x,Y+.62,z,2.4,.6,.6,ry,C('#5b7a3e'))}
    pathObb(W,sX(2757.5),TW,-.2,.22,Y+1.9,Y-6);
    // ---------- the canopy ring: a 4 m slab along the street, a thin ring round the corner, struts to the drum
    const sS=PI_[5]+.5,Y4=Y+3.8;
    band(Gc,W,sX(2757.5),sS,Y4,Y4+.72,.12,-4,CREAM,{f:'oitbe',cb:SOFD,ct:C('#e9cfa9'),st:4});band(Gc,W,sS,TW,Y4,Y4+.72,.12,-.5,CREAM,{f:'oitbe',cb:SOF,st:1});
    band(Gc,W,sX(2757.5),TW,Y4-.05,Y4+.03,.2,-.06,SOF,{f:'oitbe',st:1});
    for(const s of PI_.slice(5)){const a=W.at(s,-.25),d0=DM.near(a[0],a[1]),d=DM.at(d0,.05);if(s<sS){beam(Gc,[a[0],Y4-.1,a[1]],[a[0],Y+2.75,-5725.2],.3,.32,SOF);continue}const l=Math.hypot(d[0]-a[0],d[1]-a[1]);if(l>1)beam(Gc,[a[0],Y4+.12,a[1]],[d[0],Y+2.6,d[1]],.3,.34,SOF)}
    // ---------- walls of the building: brick to the canopy, grey band, cream upper floor in stepped blocks
    const N_=P.length,yG0=(x,z)=>Math.min(meshY0(x,z),Y)-.5,E_=[];for(let i=0;i<N_;i++){const a=P[i],c_=P[(i+1)%N_],L=Math.hypot(c_[0]-a[0],c_[1]-a[1]);const[nx,nz]=outN(a,c_);E_.push({i,a,c:c_,L,nx,nz,tx:(c_[0]-a[0])/L,tz:(c_[1]-a[1])/L,ry:Math.atan2(nx,nz)})}
    const YU=Y+4.95,TOP=b.top,win=(x,z,y,ry,nx,nz)=>{Gc.box(x+nx*.02,y-.07,z+nz*.02,1.06,.07,.16,ry,CREAM2);Gl.box(x+nx*.005,y,z+nz*.005,.86,1.1,.03,ry,WHITE);Gd.box(x+nx*.03,y,z+nz*.03,.045,1.1,.03,ry,C('#5b5a55'));Gd.box(x+nx*.03,y+.62,z+nz*.03,.86,.045,.03,ry,C('#5b5a55'));
        for(const u of[-.45,.45])Gc.box(x+Math.cos(ry)*u+nx*.02,y,z-Math.sin(ry)*u+nz*.02,.05,1.12,.1,ry,CREAM2);Gc.box(x+nx*.02,y+1.1,z+nz*.02,.96,.06,.1,ry,CREAM2)};
    for(const e of E_){const{a,c:c_,L,nx,nz,tx,tz,ry}=e;if(L<.05)continue;const at=(u,o)=>[a[0]+tx*u+nx*o,a[1]+tz*u+nz*o],mx=(a[0]+c_[0])/2,mz=(a[1]+c_[1])/2,g1=yG0(a[0],a[1]),g2=yG0(c_[0],c_[1]);
      Gb.quad([a[0],g1,a[1]],[c_[0],g2,c_[1]],[c_[0],Y+4.5,c_[1]],[a[0],Y+4.5,a[1]],nx,0,nz,WHITE,[0,g1/1.5,L/1.5,g2/1.5,L/1.5,(Y+4.5)/1.5,0,(Y+4.5)/1.5]);
      Gc.box(mx+nx*.08,Y+4.5,mz+nz*.08,L+.16,.45,.2,ry,C('#b7b09e'));Gc.quad([a[0],YU,a[1]],[c_[0],YU,c_[1]],[c_[0],TOP,c_[1]],[a[0],TOP,a[1]],nx,0,nz,CREAM);Gc.box(mx-nx*.1,TOP,mz-nz*.1,L+.1,.16,.42,ry,GRN);
      if(L<8)continue;const north=nz<-.8;// blocks of four windows; every other block stands half a metre forward and a little lower
      const span=north?L-9:L-1.5,u00=.75,nB=Math.max(1,Math.round(span/8.2)),wB=span/nB;for(let k=0;k<nB;k++){const u0=u00+k*wB,u=u0+wB/2,o=k%2?0:.9,[x,z]=at(u,o/2);if(o){const h=TOP-YU-.4;Gc.box(x,YU+.02,z,wB-.12,h,o,ry,CREAM);const[x2,z2]=at(u,o/2);Gc.box(x2,YU+h+.02,z2,wB,.14,o+.2,ry,GRN);Gc.quad([at(u-wB/2+.06,o)[0],YU+.02,at(u-wB/2+.06,o)[1]],[at(u+wB/2-.06,o)[0],YU+.02,at(u+wB/2-.06,o)[1]],[at(u+wB/2-.06,0)[0],YU+.02,at(u+wB/2-.06,0)[1]],[at(u-wB/2+.06,0)[0],YU+.02,at(u-wB/2+.06,0)[1]],0,-1,0,CREAM2)}
        const nw=wB<6.4?3:4;for(let j=0;j<nw;j++){const[wx,wz]=at(u+(j-(nw-1)/2)*1.55,o);win(wx,wz,YU+2.3,ry,nx,nz)}}
      // the sides away from the street: a few openings in the brick
      if(!north&&nz>-.5){for(let u=3;u<L-2;u+=5.2){const[x,z]=at(u,0);Gl.box(x,Y+1.5,z,1.7,1.25,.05,ry,WHITE);Gc.box(x+nx*.03,Y+1.42,z+nz*.03,1.9,.08,.16,ry,CAPC);Gc.box(x+nx*.03,Y+2.75,z+nz*.03,1.9,.14,.12,ry,CAPC)}}}
    // ---------- the drum at the corner: gallery shops behind glass, brick band, dark ribbon, roof edge
    {const T=DM.T,ys=Y+2.95;band(Gs,DM,.2,T,Y+.05,ys,-.08,-.1,WHITE,{f:'o',st:1,uv:1});
      // metric shop uv: one unit = 4 m x full height
      {const G=Gs,n0=(DM.cuts(.2,T,1).length-1)*4,k0=G.u.length/2-n0;for(let i=0;i<n0;i++){const y=G.p[(k0+i)*3+1];G.u[(k0+i)*2]/=4;G.u[(k0+i)*2+1]=y>Y+1?1:0}}
      for(let s=.3;s<T;s+=2){const[x,z,nx,nz]=DM.at(s,-.02);Gd.box(x,Y,z,.08,2.95,.12,Math.atan2(nx,nz),DRK)}band(Gd,DM,.1,T,Y,Y+.14,.02,-.1,DRK,{f:'ot',st:1});band(Gd,DM,.1,T,Y+2.3,Y+2.36,.01,-.1,DRK,{f:'otb',st:1});
      for(const s of[T*.3,T*.62]){const[x,z,nx,nz]=DM.at(s,.02);bbox3(x,Y,z,.8,2.95,.4,Math.atan2(nx,nz),WHITE)}
      band(Gb,DM,0,T,ys,Y+4.25,.16,-.3,WHITE,{f:'oite',st:1});band(Gc,DM,0,T,ys-.01,ys,.16,-.3,C('#b99c86'),{f:'b',st:1});band(Gc,DM,0,T,Y+4.25,Y+4.4,.22,-.34,CAPC,{f:'oitbe',st:1});
      const RT=[...MP.Dm,[2796.5,-5699.4],P[9],P[8],P[7],P[6],[2790,-5723.2]];cap(Gd,RT,Y+4.2,C('#8f8c85'),3);pathObb(DM,0,T,-.35,.35,Y+4.6,Y-.5)}
    // ---------- upper corner: a loggia behind a cream parapet under the second, free-ending curved canopy (the "eyebrow")
    {const e5=E_[5],pN=[e5.a[0]+e5.tx*(e5.L-8.6),e5.a[1]+e5.tz*(e5.L-8.6)],e9=E_[9],pE=[e9.a[0]+e9.tx*6.4,e9.a[1]+e9.tz*6.4];let R=[pN,[P[6][0]-1.2,P[6][1]-.15],[P[7][0]+.1,P[7][1]-.1],[P[8][0]+.25,P[8][1]],[P[9][0]+.1,P[9][1]+1],pE];
      for(let k=0;k<3;k++){const o=[R[0]];for(let i=0;i<R.length-1;i++){const a=R[i],c_=R[i+1];o.push([a[0]*.75+c_[0]*.25,a[1]*.75+c_[1]*.25],[a[0]*.25+c_[0]*.75,a[1]*.25+c_[1]*.75])}o.push(R[R.length-1]);R=o}const Q=mkP(R),T=Q.T;
      band(Gc,Q,0,T,YU+.02,YU+1.12,.75,.02,CREAM,{f:'oitbe',cb:CREAM2,st:.8});band(Gl,Q,.5,T-.3,YU+1.12,TOP-.75,.05,.03,WHITE,{f:'o',st:.8});
      for(let s=.7;s<T;s+=1.7){const[x,z,nx,nz]=Q.at(s,.08);Gd.box(x,YU+1.12,z,.07,TOP-YU-1.87,.08,Math.atan2(nx,nz),C('#5b5a55'))}
      band(Gc,Q,0,T+.0,TOP-.72,TOP+.3,1.75,-.3,CREAM,{f:'oitbe',cb:SOF,st:.8});band(Gc,Q,0,T,TOP-.76,TOP-.68,1.83,1.5,SOF,{f:'oitbe',st:.8});
      const h=Q.at(T,1.35);Gc.box(h[0],YU+1.1,h[1],.5,TOP-YU-1.8,.5,E_[9].ry,CREAM)}
    // ---------- flat roof: rows of solar panels, plant, antennas, the atrium's glass pyramid (aerial)
    cap(K('roofF'),inset(P,.25),TOP-.35,C('#c4beb2'),4);{const I=inset(P,.3);for(let i=0;i<N_;i++){const a=I[i],c_=I[(i+1)%N_],[nx,nz]=outN(a,c_);Gc.quad([c_[0],TOP-.35,c_[1]],[a[0],TOP-.35,a[1]],[a[0],TOP,a[1]],[c_[0],TOP,c_[1]],-nx,0,-nz,CREAM2)}}
    {const yR=TOP-.33,px=2776,pz=-5702.8,s=4.4,PLT=[[2785.5,-5711,3.4,1.5,2.4],[2787,-5706,2.6,1.3,3.6],[2790,-5701,2.2,1.1,2],[2771.5,-5715.5,5.2,2.2,3.4],[2779.8,-5716.3,4,1.4,2.6],[2768,-5690.5,3.2,1.5,2],[2758,-5689,3,1.2,3],[2783,-5688.5,2.6,1.3,1.6],[2784.5,-5694,1.8,1.7,1.8]],I=inset(P,1.3);
      for(const[x,z,w,h,d]of PLT){Gd.box(x,yR,z,w,h,d,0,C('#c9c6bf'),C('#b4b1aa'));obb(x,z,0,w/2,d/2,yR+h,yR-.5)}
      const PV=C('#1d2a42'),PV2=C('#c8ccd0');for(let z=-5721;z<-5678;z+=2.05)for(let x=2752.5;x<2797;x+=1.06){if(![[-.5,-.9],[.5,-.9],[.5,.9],[-.5,.9]].every(([u,v])=>pip(I,x+u,z+v)))continue;if(Math.abs(x-px)<s+1.3&&Math.abs(z-pz)<s+1.5||PLT.some(q=>Math.abs(x-q[0])<q[2]/2+.9&&Math.abs(z-q[1])<q[4]/2+1.1)||z>-5690&&hs(Math.floor(x/6),Math.floor(z/4))<.35)continue;
        const y0=yR+.2,y1=yR+.5;Gl.quad([x-.49,y0,z+.83],[x+.49,y0,z+.83],[x+.49,y1,z-.83],[x-.49,y1,z-.83],0,.98,.18,PV);if(HI)Gd.quad([x+.49,y0+.003,z+.83],[x+.57,y0+.003,z+.83],[x+.57,y1+.003,z-.83],[x+.49,y1+.003,z-.83],0,.98,.18,PV2)}
      const Q=[[-s,-s],[s,-s],[s,s],[-s,s]].map(([u,v])=>[px+u,pz+v]),ap=[px,yR+4.1,pz];Gc.box(px,yR,pz,s*2+2.4,.5,s*2+2.4,0,C('#dedbd2'));for(let i=0;i<4;i++){const a=Q[i],c_=Q[(i+1)%4],mx=(a[0]+c_[0])/2-px,mz=(a[1]+c_[1])/2-pz,l=Math.hypot(mx,mz);K('m_rl').quad([a[0],yR+.5,a[1]],[c_[0],yR+.5,c_[1]],ap,ap,mx/l*.65,.75,mz/l*.65,WHITE);beam(Gd,[a[0],yR+.52,a[1]],ap,.09,.09,WHB);
        for(const t of[.25,.5,.75])beam(Gd,[a[0]+(c_[0]-a[0])*t,yR+.52,a[1]+(c_[1]-a[1])*t],[ap[0]+(a[0]+(c_[0]-a[0])*t-px)*.02,ap[1]-.05,ap[2]],.05,.05,WHB);for(const t of[.33,.66]){const q=p=>[p[0]+(px-p[0])*t,yR+.52+3.55*t,p[1]+(pz-p[1])*t];beam(Gd,q(a),q(c_),.05,.05,WHB)}}
      for(const[x,z]of[[2779,-5722.2],[2780.2,-5721.8]]){cyl(Gd,x,yR,z,.05,3.1,C('#b9bcbd'),8);for(const a of[0,2.1,4.2])Gd.box(x+Math.sin(a)*.3,yR+1.7,z+Math.cos(a)*.3,.24,1.35,.12,a,C('#dcdcd8'))}}
    // ---------- west: forecourt, entrance canopy, street stair, side steps
    {const x0=2749.4,yS=g0(2757.4,-5732.6),N=Math.max(4,Math.round((Y-yS)/.165)),st=.31,xF=2757.2,xT=xF-N*st,wS=2.1,z0=-5731.6,z1=z0-wS;
      for(let k=0;k<N;k++){const x=xF-(k+.5)*st,y=yS+(Y-yS)*(k+1)/N,g=g0(x,z1)-.4;Gc.box(x,g,(z0+z1)/2,st+.01,y-g,wS,0,STP)}{const g=g0(x0,z1)-.5,cx=(xT+x0)/2;Gc.box(cx,g,(z0+z1)/2,xT-x0,Y+.02-g,wS,0,STP)}
      // brick cheek with a sloping concrete coping on the street side, steel handrails
      const yc=x=>x>xT?yS+(Y-yS)*(xF-x)/(xF-xT):Y,CK=mkP([[x0-.1,z1-.13],[xT,z1-.13],[xF+.35,z1-.13]]),cx=s=>x0-.1+s;band(Gb,CK,0,CK.T,s=>g0(cx(s),z1-.3)-.5,s=>yc(cx(s))+.42,.13,-.13,WHITE,{f:'oie',st:1});band(Gc,CK,0,CK.T,s=>yc(cx(s))+.42,s=>yc(cx(s))+.52,.18,-.18,CONC,{f:'oitbe',st:1});
      for(const[zz,h0]of[[z1-.13,.52],[z0-.12,0]]){for(const yy of[.62,.98]){beam(Gf,[xF+.2,yS+yy,zz],[xT,Y+yy,zz],.05,.05,C('#aeb3b5'));beam(Gf,[xT,Y+yy,zz],[x0,Y+yy,zz],.05,.05,C('#aeb3b5'))}for(let x=xF;x>x0;x-=1.45)Gf.box(x,yc(x)+h0,zz,.05,1-h0,.05,0,C('#aeb3b5'))}
      const lS=xF-xT;for(let k=0;k<3;k++){const xm=xF-lS*(k+.5)/3;obb(xm,z1-.13,0,lS/6,.16,yc(xm-lS/6)+1.6,yS-2)}obb((x0+xT)/2,z1-.13,0,(xT-x0)/2,.16,Y+1.8,yS-2);
      band(Gb,W,0,sX(2757.7),s=>gW(s)-.5,Y,.0,-.3,WHITE,{f:'i'});
      // the wall along the stair (its opening at the landing), the west wall with a second flight down to the lane
      const zW=[-5724.2,-5721.4],gA=z=>g0(x0-.4,z),WW=mkP([[x0,-5718.4],[x0,-5733.8]]),zs=s=>-5718.4-s;const runs=[[0,-5718.4-zW[1]],[-5718.4-zW[0],WW.T]];for(const[a,d]of runs){band(Gb,WW,a,d,s=>gA(zs(s))-.5,Y+.05,0,-.3,WHITE,{f:'oite'});band(Gc,WW,a,d,Y+.05,Y+.8,.05,-.28,CONC,{f:'oitbe'});band(Gf,WW,a,d,Y+1.05,Y+1.1,-.08,-.13,MET,{f:'oitb'});const m=(a+d)/2;obb(x0+.12,zs(m),PI/2,(d-a)/2,.2,Y+1.8,Y-5)}
      const yL=g0(x0-2.5,-5722.8),n2=Math.max(2,Math.round((Y-yL)/.165));for(let k=0;k<n2;k++){const x=x0-(k+.5)*st,y=Y-(Y-yL)*(k+1)/(n2+1),g=g0(x,-5722.8)-.4;Gc.box(x,g,-5722.8,st+.01,y-g,2.8,0,STP)}
      for(const zz of zW){beam(Gf,[x0,Y+.95,zz],[x0-n2*st,yL+.95,zz],.05,.05,C('#aeb3b5'));Gf.box(x0-n2*st,yL,zz,.05,.95,.05,0,C('#aeb3b5'));obb(x0-n2*st/2,zz,0,n2*st/2,.1,Y+.9,yL-1)}
      // concrete parapet between the stair and the forecourt (the landing at its west end stays open)
      const PF=mkP([[xT-.1,-5731.6],[2757.5,-5731.5]]);band(Gc,PF,0,PF.T,Y+.04,Y+.92,.03,-.22,CONC,{f:'oitbe'});band(Gf,PF,0,PF.T,Y+1.2,Y+1.25,-.07,-.12,MET,{f:'oitb'});obb((xT+2757.5)/2,-5731.55,0,(2757.5-xT)/2,.2,Y+1.9,yS-2);
      // canopy: a deep cream box on striped columns, yellow downlights
      const ax=2751.6,bx=2762.2,az=-5729.2,bz=-5719.4,ys=Y+2.95,yt=Y+4.6;Gc.box((ax+bx)/2,ys,(az+bz)/2,bx-ax,yt-ys,bz-az,0,C('#e0c98f'),C('#cfc6b0'));Gc.quad([ax,ys,az],[bx,ys,az],[bx,ys,bz],[ax,ys,bz],0,-1,0,C('#e4cf98'));
      for(let x=ax+1;x<bx-.5;x+=1.9)for(let z=az+.9;z<bz-3;z+=2.1)K('m_dl').box(x,ys-.035,z,.34,.035,.34,0,WHITE);
      for(const[x,z]of[[2752.5,-5728.3],[2757.2,-5728.3],[2761.4,-5728.3],[2752.5,-5723]]){for(let k=0,h=0;h<2.95;h+=.295,k++)cyl(Gc,x,Y+h,z,.34,.296,k%2?C('#e7dcc2'):C('#84888b'),HI?20:12);obb(x,z,0,.3,.3,ys,Y-.5)}
      // the glass front across the notch, automatic doors, the mall's name on the canopy edge
      {const px_=2757.6,pz_=-5721.9,nx=-.555,nz=-.832,ry=Math.atan2(nx,nz),o=(u,v)=>[px_-nz*u+nx*v,pz_+nx*u+nz*v];Gs.quad([...o(-4.6,0).slice(0,1),Y+.02,o(-4.6,0)[1]],[o(4.6,0)[0],Y+.02,o(4.6,0)[1]],[o(4.6,0)[0],ys,o(4.6,0)[1]],[o(-4.6,0)[0],ys,o(-4.6,0)[1]],nx,0,nz,WHITE,[0,0,2.3,0,2.3,1,0,1]);for(let u=-4.6;u<=4.61;u+=1.15){const[x,z]=o(u,.05);Gd.box(x,Y,z,.09,2.95,.12,ry,DRK)}for(const y of[0,2.3,2.85]){const[x,z]=o(0,.05);Gd.box(x,Y+y,z,9.2,.1,.13,ry,DRK)}
        obb(px_,pz_,Math.atan2(nx,-nz),4.6,.15,Y+3,Y-.5)}
      try{signMeshG(['קניון ההדרים'],4.6,.8,2756.9,Y+3.8,az-.05,PI,'#e0c98f','#54452c')}catch(e){}}
    // ---------- signs: the supermarket letters on the ring, the cinema sign and posters
    const mesh=(g,m)=>{const q=new THREE.Mesh(g,m);q.userData.ey=1;q.userData.bs=new THREE.Sphere(new THREE.Vector3(b.cx,Y,b.cz),30);scene.add(q);DET.push(q);return q};
    {const c=document.createElement('canvas');c.width=1536;c.height=256;const g=c.getContext('2d');g.textBaseline='middle';g.direction='ltr';
      const word=(t,x,col,rim,f)=>{g.font=f;g.lineJoin='round';g.lineWidth=16;g.strokeStyle=rim;g.strokeText(t,x,138);g.fillStyle=col;g.fillText(t,x,138);return g.measureText(t).width};
      let x=24;x+=word('הדרים',x,'#3d7bff','#0f2fae','bold 208px Arial')+36;x+=word('city',x,'#22e08e','#0b8a5b','italic bold 176px Arial')+60;
      // our own emblem: half an orange (hadarim = citrus) with a leaf
      const ex=Math.min(1410,x+90),ey=132;g.fillStyle='#ff3b52';g.beginPath();g.arc(ex,ey,98,PI*.5,PI*1.5);g.fill();g.fillStyle='#2f7bff';g.beginPath();g.arc(ex,ey,98,-PI*.5,PI*.5);g.fill();g.strokeStyle='#eaf3ff';g.lineWidth=9;for(let k=0;k<8;k++){g.beginPath();g.moveTo(ex,ey);g.lineTo(ex+Math.cos(k*PI/4)*80,ey+Math.sin(k*PI/4)*80);g.stroke()}g.beginPath();g.arc(ex,ey,84,0,7);g.stroke();
      const U1=(ex+106)/1536,s0=sNE-2.6,len=8.4,k=len/(U1*1536),hS=256*k;// v157: thick letters standing on the canopy edge, one by one along the curve
      const L3=(ch,px,py,em,col,rim,it)=>{const a=W.at(s0+(1-px/(1536*U1))*len,.22);SLD.text(ch,a[0],Y4+.7+hS-py*k,a[1],a[2],a[3],em*k,3,col,{dep:.16,c2:rim,font:(it?'italic ':'')+'Arial'})};
      const run=(tx,x0,col,rim,em,it,rtl)=>{g.font=`${it?'italic ':''}bold ${em}px Arial`;const T=g.measureText(tx).width;for(let i=0;i<tx.length;i++){const a=g.measureText(tx.slice(0,i)).width,w=g.measureText(tx[i]).width;L3(tx[i],rtl?x0+T-a-w/2:x0+a+w/2,138,em,col,rim,it)}return T};
      let X=24;X+=run('הדרים',X,'#3d7bff','#0f2fae',208,0,1)+36;run('city',X,'#22e08e','#0b8a5b',176,1,0);
      {const a=W.at(s0+(1-ex/(1536*U1))*len,.22),ra=Math.atan2(a[2],a[3]),q=(g_,z,c)=>SLD.put('lit',g_,TR(a[0],Y4+.7+hS-ey*k,a[1],0,ra,0).multiply(T_(0,0,z)),c),R=98*k;for(const[s,c]of[[0,'#2f7bff'],[PI,'#ff3b52']])q(new THREE.CylinderGeometry(R,R,.14,16,1,false,s,PI).rotateX(PI/2),.07,c);
        q(new THREE.TorusGeometry(84*k,4.5*k,6,32),.14,'#eaf3ff');for(let i=0;i<4;i++)q(new THREE.BoxGeometry(160*k,9*k,.03).rotateZ(i*PI/4),.15,'#eaf3ff')}
      for(let s=s0+.4;s<s0+len;s+=1.3){const a=W.at(s,.12);Gf.box(a[0],Y4+.62,a[1],.05,.75,.05,0,MET)}}
    {const e=E_[5],at=(x,o)=>{const u=(x-e.a[0])/e.tx;return[e.a[0]+e.tx*u+e.nx*o,e.a[1]+e.tz*u+e.nz*o]};// north wall, seen from the street
      const sc=cvs(512),g=sc.getContext('2d');sc.height=360;g.fillStyle='#d8231d';g.fillRect(0,0,512,360);g.fillStyle='#fff';g.textAlign='center';g.direction='rtl';
      g.fillStyle='#2a1a1a';g.fillRect(300,78,132,132);g.fillStyle='#fff';g.beginPath();{const hx=366,hy=134;g.moveTo(hx,hy+48);g.bezierCurveTo(hx-60,hy+8,hx-34,hy-34,hx,hy-6);g.bezierCurveTo(hx+34,hy-34,hx+60,hy+8,hx,hy+48)}g.fill();
      const st=new THREE.CanvasTexture(sc);st.encoding=THREE.sRGBEncoding;st.anisotropy=8;const m=std({map:st,emissive:C('#ffffff'),emissiveMap:st,emissiveIntensity:.2,roughness:.5});NG.push([m,'emissiveIntensity',.18,1.35]);
      {const[x,z]=at(2768.6,.13),q=mesh(new THREE.PlaneGeometry(2.7,1.9),m);q.position.set(x,Y+2.65,z);q.rotation.y=e.ry;const k=2.7/512;for(const[tx,px,py,fs]of[['לב',168,140,200],['אבן יהודה',262,294,68]]){const c=(px-256)*k;SLD.text(tx,x+e.nz*c,Y+2.65+(180-py)*1.9/360,z-e.nx*c,e.nx,e.nz,fs*k,2.6,'#ffffff',{dep:.05})}const f=at(2768.6,.05);Gd.box(f[0],Y+1.55,f[1],3.15,2.2,.12,e.ry,C('#b9b6b0'))}
      const pc=cvs(512),pg=pc.getContext('2d');pc.height=256;let s=5;const r=()=>{s=(s*16807)%2147483647;return s/2147483647};
      for(let k=0;k<5;k++){const x=k*100+6+r()*8,y=20+r()*60,w=86,h=150;pg.save();pg.translate(x+w/2,y+h/2);pg.rotate((r()-.5)*.08);pg.fillStyle=['#e7d8f2','#f3d6e8','#ead9f5','#f6e1ec','#dfe0f6'][k];pg.fillRect(-w/2,-h/2,w,h);pg.fillStyle='rgba(70,40,90,.75)';pg.fillRect(-w/2+8,-h/2+10,w-16,14);for(let l=0;l<9;l++){pg.fillStyle=`rgba(80,50,100,${.3+r()*.4})`;pg.fillRect(-w/2+8,-h/2+34+l*11,(w-16)*(.5+r()*.5),5)}pg.restore()}
      const pt=new THREE.CanvasTexture(pc);pt.encoding=THREE.sRGBEncoding;const pm=std({map:pt,transparent:true,alphaTest:.1,roughness:.95});for(let k=0;k<5;k++){const u=(k*100+53-256)/512*2.6,[bx,bz]=at(2772.6,.02),x=bx+e.nz*u,z=bz-e.nx*u;Gd.box(x,Y+1.5,z,.48,.86,.05,e.ry,C('#3a3d40'));const q=mesh(new THREE.BoxGeometry(.43,.76,.01),pm),U=q.geometry.attributes.uv;for(let i=0;i<U.count;i++)U.setXY(i,(k*100+12+U.getX(i)*80)/512,(256-(45+145*(1-U.getY(i))))/256);q.position.set(x+e.nx*.032,Y+1.93,z+e.nz*.032);q.rotation.y=e.ry}
      {const[x,z]=at(2777.4,.08);Gd.box(x,Y+1.0,z,3,1.5,.1,e.ry,C('#e8ecea'));Gd.box(x+e.nx*.06,Y+1.25,z+e.nz*.06,2.4,.35,.02,e.ry,C('#4f8f86'))}
      // a high ribbon of dark windows and striped columns between the brick and the canopy slab, downpipes
      for(let x=2774.5;x<2789;x+=2.4){const[wx,wz]=at(x,.02);Gl.box(wx,Y+3.35,wz,2.1,.85,.05,e.ry,WHITE);Gc.box(wx+e.nx*.04,Y+3.27,wz+e.nz*.04,2.2,.08,.14,e.ry,CAPC)}for(const x of[2773.2,2780.6]){const[wx,wz]=at(x,.34);for(let k=0;k<14;k++)cyl(Gc,wx,Y+k*.32,wz,.27,.321,k%2?C('#e7dcc2'):C('#84888b'),HI?16:10);obb(wx,wz,0,.25,.25,Y+4,Y-.5)}
      for(const x of[2764.2,2787.8]){const[wx,wz]=at(x,.14);cyl(Gd,wx,Y,wz,.075,TOP-Y,C('#8f9396'),8)}}
    // ---------- floodlights: a lit pool down the pier and wall and a soft star, only at night
    if(FL.length){const c=cvs(128),g=c.getContext('2d'),gr=g.createRadialGradient(64,20,2,64,34,64);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.25,'rgba(255,255,255,.5)');gr.addColorStop(.6,'rgba(255,255,255,.14)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);const t=new THREE.CanvasTexture(c);
      const m=new THREE.MeshBasicMaterial({map:t,color:C('#dfe9ff'),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-9,polygonOffsetUnits:-9}),G=new GB();NG.push([m,'opacity',0,.72]);
      for(const f of FL){const[x,y,z,wx,wz,nx,nz,yb]=f,tx=-nz,tz=nx,w=2.3,a=[wx+nx*.06,wz+nz*.06];G.quad([a[0]-tx*w,yb-.3,a[1]-tz*w],[a[0]+tx*w,yb-.3,a[1]+tz*w],[a[0]+tx*w,y+.6,a[1]+tz*w],[a[0]-tx*w,y+.6,a[1]-tz*w],nx,0,nz,WHITE);
        // the pool of light on the pavement and the road, laid over the slope
        const Lp=9,Wp=4.6,p=(i,j)=>{const u=(i/6-.5)*2*Wp,v=j/6*Lp,X=x+tx*u+nx*v,Z=z+tz*u+nz*v;return[X,Math.max(g0(X,Z),meshY0(X,Z))+.09,Z]};for(let i=0;i<6;i++)for(let j=0;j<6;j++)G.quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),0,1,0,WHITE,[i/6,1-j/6,(i+1)/6,1-j/6,(i+1)/6,1-(j+1)/6,i/6,1-(j+1)/6])}
      const q=mesh(G.geo(),m);q.renderOrder=3;const sm=new THREE.SpriteMaterial({map:t.clone(),color:C('#e6eeff'),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,fog:false});{const c2=cvs(128),h=c2.getContext('2d'),g2=h.createRadialGradient(64,64,1,64,64,63);g2.addColorStop(0,'rgba(255,255,255,1)');g2.addColorStop(.12,'rgba(255,255,255,.55)');g2.addColorStop(.4,'rgba(255,255,255,.1)');g2.addColorStop(1,'rgba(255,255,255,0)');h.fillStyle=g2;h.fillRect(0,0,128,128);sm.map=new THREE.CanvasTexture(c2)}
      NG.push([sm,'opacity',0,.85]);for(const f of FL){const s=new THREE.Sprite(sm);s.position.set(f[0]+f[5]*.1,f[1],f[2]+f[6]*.1);s.scale.set(3.2,3.2,1);s.userData.ey=1;scene.add(s)}
      const vm=sm.clone();vm.color=C('#6a4dff');NG.push([vm,'opacity',0,.42]);const vs=new THREE.Sprite(vm),va=W.at(sNE+1,.4);vs.position.set(va[0],Y4+1.6,va[1]);vs.scale.set(12,8,1);scene.add(vs)}
    // ---------- walkable terrace, gallery and stairs
    {const xF=2757.2,yS=g0(2757.4,-5732.6),N=Math.max(4,Math.round((Y-yS)/.165)),xT=xF-N*.31,yL=g0(2746.9,-5722.8),n2=Math.max(2,Math.round((Y-yL)/.165)),xL=2749.4-n2*.31;
      window.__MALLGY=(x,z)=>{if(x<2746||x>2808||z<-5735||z>-5698)return null;
        if(z<=-5731.55&&z>=-5733.75&&x>=2749.3&&x<=xF)return x<=xT?Y+.02:yS+(Y-yS)*(xF-x)/(xF-xT);
        if(x<2749.4&&x>=xL&&z>-5724.2&&z<-5721.4)return Y-(Y-yL)*(2749.4-x)/(2749.4-xL);
        return pip(DECK,x,z)&&!pip(P,x,z)?Y+.02:null}}
    window.__MALLX2={Y,TOP,W,DM,PI_,bays,DECK,FL};console.log('mall outside v147',Math.round(performance.now()-T0),'ms')}catch(e){console.warn('mall outside',e)}}
