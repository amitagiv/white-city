    // ---------------------------------------------------------------- v105: מרכז קרסו from Amit's two night videos (IMG_1030 / IMG_1031, reference only) and the GovMap 2026 aerial.
    //  The building is a "C" round an open SUNKEN COURTYARD that opens to the street on the south (the notch P0..P3 of the footprint):
    //  café tables under strings of bulbs down in the courtyard, a stair and an escalator, the lower shop fronts facing it, a black bar
    //  railing on a low cream wall along the sidewalk, the "שוק הרצל" banner on the gallery railing. Above: the street-level shops behind wood
    //  piers and round wood columns, a thick white slab (chamfered underside) carrying the glass-railed upper gallery, the upper shops, and the
    //  big white roof slab with the same chamfer — angular (zigzag) round the courtyard, a stacked curve on the south-west corner.
    //  Every soffit is wooden slats with linear LED strips (no round downlights). Shop glass shows lit shop interiors at night.
    //  Street side: planters with pink/purple flowers, poles with strings of bulbs over the restaurant terrace, closed cream parasols, green bins.
    {const b=BL[1115];if(b&&b.cust&&b.pit)try{const T0=performance.now();
      const P=b.P,n=P.length,y=b.base,PIT=b.pit,K=nm=>tb(b.cx,b.cz,nm);
      const WH2=C('#f2f1ec'),WHS=C('#dcdad3'),WOOD=C('#7a4a2c'),WOODD=C('#5e3a24'),MET=C('#26292c'),STONE=C('#d8cfbd'),CREAM=C('#e4dccb');
      // ---------- materials
      if(!N3.k_slat){
        {const c=cvs(256),g=c.getContext('2d');let s=11;const r=()=>{s=(s*16807)%2147483647;return s/2147483647};g.fillStyle='#24160d';g.fillRect(0,0,256,256);
          for(let i=0;i<16;i++){const x0=i*16,l=58+r()*26;g.fillStyle=`hsl(26,${46+r()*10}%,${l*.5}%)`;g.fillRect(x0+3,0,11,256);
            for(let k=0;k<7;k++){g.fillStyle=`rgba(${r()<.5?30:120},${r()<.5?18:70},10,${.12+r()*.2})`;g.fillRect(x0+3+r()*10,0,1,256)}}
          const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;t.anisotropy=8;
          N3.k_slat=new THREE.MeshStandardMaterial({map:t,vertexColors:true,roughness:.62,envMapIntensity:.35})}
        {// lit shop interiors behind the glass (u: 1 = 4 m along the front, v: floor 0 -> ceiling 1)
          const W=512,c=cvs(W),g=c.getContext('2d');let s=5;const r=()=>{s=(s*16807)%2147483647;return s/2147483647};
          const gr=g.createLinearGradient(0,0,0,W);gr.addColorStop(0,'#fff3d6');gr.addColorStop(.1,'#d9c7a4');gr.addColorStop(.35,'#9c8a6e');gr.addColorStop(1,'#5a4b3c');g.fillStyle=gr;g.fillRect(0,0,W,W);
          g.fillStyle='#fffaf0';for(let x=14;x<W;x+=64)g.fillRect(x,10,40,7);g.fillStyle='rgba(255,236,190,.35)';g.fillRect(0,0,W,48);
          const PR=['#d23c2c','#2f7d4a','#e0a526','#2d5c9e','#f2f2f2','#8a3f8f','#e86a1c','#4aa3a1'];
          for(let k=0;k<4;k++){const x0=k*128+14+r()*12,w=96+r()*10,kind=r();
            if(kind<.5){g.fillStyle='#3d3128';g.fillRect(x0,150,w,330);for(let sh=0;sh<5;sh++){const yy=170+sh*60;g.fillStyle='#d8cfbd';g.fillRect(x0+4,yy+44,w-8,5);
                /* v159: boxes, jars and bottles with gaps, not a row of equal book backs */for(let q=x0+7;q<x0+w-12;){const t=r(),pw=t<.4?13+r()*8:t<.7?7+r()*3:9+r()*3,ph=t<.4?12+r()*14:t<.7?24+r()*8:14+r()*6,cl=PR[Math.floor(r()*PR.length)],by=yy+44,n=t<.4?1:2+Math.floor(r()*2);for(let e=0;e<n&&q+pw<x0+w-5;e++){g.fillStyle=cl;if(t<.4){g.fillRect(q,by-ph,pw,ph);g.fillStyle='rgba(255,255,255,.75)';g.fillRect(q+2,by-ph*.62,pw-4,ph*.3)}else if(t<.7){g.fillRect(q,by-ph*.68,pw,ph*.68);g.fillRect(q+pw*.3,by-ph,pw*.4,ph*.4)}else{g.beginPath();g.ellipse(q+pw/2,by-ph/2,pw/2,ph/2,0,0,7);g.fill()}q+=pw+1.5}q+=2+r()*7}}}
            else if(kind<.75){g.fillStyle='#2e241d';g.fillRect(x0,360,w,150);g.fillStyle='#c9b48e';g.fillRect(x0-4,350,w+8,12);for(let p=0;p<4;p++){g.fillStyle='rgba(255,226,170,.95)';g.beginPath();g.arc(x0+12+p*(w/4),90,8,0,7);g.fill()}}
            else{g.fillStyle='#2a2522';g.fillRect(x0,250,w,4);for(let p=0;p<12;p++){g.fillStyle=PR[Math.floor(r()*PR.length)];g.fillRect(x0+4+p*(w-8)/12,256,(w-8)/12-2,90+r()*50)}g.fillStyle='#d9cfbd';g.fillRect(x0+6,430,w-12,50)}}
          for(let k=0;k<3;k++){const x=40+r()*430,h=170+r()*50;g.fillStyle='rgba(30,24,20,.7)';g.beginPath();g.ellipse(x,W-h-12,14,16,0,0,7);g.fill();g.fillRect(x-19,W-h+4,38,h)}
          g.fillStyle='rgba(20,22,24,.95)';for(const x of[0,W/2])g.fillRect(x,0,7,W);g.fillRect(0,96,W,6);g.fillRect(0,W-10,W,10);
          const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;t.anisotropy=8;
          N3.k_shop=new THREE.MeshStandardMaterial({map:t,color:C('#8d949a'),emissive:C('#ffffff'),emissiveMap:t,emissiveIntensity:.15,roughness:.6,metalness:0,envMapIntensity:.4});}
        /* v159: a picture of each shop's own room on its back wall (tools/shops/roompics.mjs): what the glass shows until the 3D room is built */
        /*@include src/ext/roompics.js*/
        {const t=new THREE.Texture();t.encoding=THREE.sRGBEncoding;t.anisotropy=4;t.__wcKeep=1024;N3.k_rm=new THREE.MeshStandardMaterial({color:C('#5a5a5a'),emissive:C('#ffffff'),emissiveIntensity:0,roughness:.7,metalness:0,envMapIntensity:.4});
          const im=new Image();im.crossOrigin='anonymous';im.onload=()=>{t.image=im;t.needsUpdate=true;const m=N3.k_rm;m.map=m.emissiveMap=t;m.emissiveIntensity=.55;m.needsUpdate=true;window.__RMT=t};im.src=(window.__MODEL_BASE||'')+'tex/ey/'+(window.__MOB||LITE?'rooms_l':'rooms')+'.jpg';
          window.__RMQ=(name,ax,az,cx,cz,y0,y1,nx,nz)=>{const r=(window.__RMP||{})[name];if(!r)return false;const f=(cx-ax)*nz-(cz-az)*nx<0,u0=f?r[2]:r[0],u1=f?r[0]:r[2];tb(BL[1115].cx,BL[1115].cz,'k_rm').quad([ax,y0,az],[cx,y0,cz],[cx,y1,cz],[ax,y1,az],nx,0,nz,WHITE,[u0,r[1],u1,r[1],u1,r[3],u0,r[3]]);return true}}
        N3.k_wh=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.45,metalness:0,envMapIntensity:.75});
        N3.k_bulb=new THREE.MeshStandardMaterial({color:C('#fff1cf'),emissive:C('#ffc56a'),emissiveIntensity:.3,roughness:.3})}
      if(!N3.k_sg)N3.k_sg=GLASS.patch(new THREE.MeshStandardMaterial({color:C('#dfeaec'),roughness:.04}),{tint:.05});
      const Gsg=K('k_sg'),Gw=K('k_wh'),Gs=K('k_slat'),Gp=K('k_shop'),Gd=K('k_det'),Gr=K('k_rail'),Gl=K('k_lid');
      // ---------- outline: corner-keeping smoothing (the courtyard corners P0..P3 and every corner sharper than ~57° stay sharp),
      //  edge tags: 1 = courtyard edge (P0->P1, P1->P2, P2->P3)
      let Q=P.map(p=>p.slice()),TG=P.map((p,i)=>i<3?1:0),FX=P.map((p,i)=>i<4?1:0);
      for(let it=0;it<2;it++){const m=Q.length,ang=j=>{const a=Q[(j-1+m)%m],p=Q[j],c=Q[(j+1)%m],ax=p[0]-a[0],az=p[1]-a[1],cx=c[0]-p[0],cz=c[1]-p[1];return Math.acos(Math.max(-1,Math.min(1,(ax*cx+az*cz)/((Math.hypot(ax,az)*Math.hypot(cx,cz))||1))))};
        const sh=Q.map((p,j)=>FX[j]||ang(j)>1.0);const o=[],oe=[],of=[];
        for(let i=0;i<m;i++){const a=Q[i],c=Q[(i+1)%m],i1=(i+1)%m;o.push(sh[i]?a.slice():[a[0]*.75+c[0]*.25,a[1]*.75+c[1]*.25],sh[i1]?c.slice():[a[0]*.25+c[0]*.75,a[1]*.25+c[1]*.75]);
          of.push(sh[i]?FX[i]||2:0,sh[i1]?FX[i1]||2:0);oe.push(TG[i],TG[i]&&TG[i1])}
        const Q2=[],T2=[],F2=[];for(let j=0;j<o.length;j++){const p=o[j],q=Q2[Q2.length-1];if(q&&Math.hypot(p[0]-q[0],p[1]-q[1])<1e-3){T2[T2.length-1]=oe[j];F2[F2.length-1]=Math.max(F2[F2.length-1],of[j]);continue}Q2.push(p);T2.push(oe[j]);F2.push(of[j])}
        if(Q2.length>1&&Math.hypot(Q2[0][0]-Q2[Q2.length-1][0],Q2[0][1]-Q2[Q2.length-1][1])<1e-3){Q2.pop();T2.pop();F2.pop()}
        Q=Q2;TG=T2;FX=F2.map(f=>f===1?1:0)}
      const mkO=(Q,TG)=>{const m=Q.length,EN=[];for(let i=0;i<m;i++)EN.push(outN(Q[i],Q[(i+1)%m]));
      // per-edge offset (+ = outward); d may depend on the edge tag
      const offE=(dO,dC)=>Q.map((p,j)=>{const i0=(j-1+m)%m,n0=EN[i0],n1=EN[j],d0=TG[i0]?dC:dO,d1=TG[j]?dC:dO,det=n0[0]*n1[1]-n0[1]*n1[0];let x,z;
        if(Math.abs(det)<.08){const sx=n0[0]+n1[0],sz=n0[1]+n1[1],l=Math.hypot(sx,sz)||1,d=(d0+d1)/2;x=sx/l*d;z=sz/l*d}else{x=(d0*n1[1]-d1*n0[1])/det;z=(n0[0]*d1-n1[0]*d0)/det}
        const l=Math.hypot(x,z),lim=Math.max(Math.abs(d0),Math.abs(d1))*2.6+.01;if(l>lim){x*=lim/l;z*=lim/l}return[p[0]+x,p[1]+z]});
      // band between two outlines with the same vertex count; slat uv across (1 = 1.9 m) / along (1 = 4 m)
      const band=(G,A,Bq,yA,yB,col,ny,slat,only)=>{let s=0;for(let i=0;i<m;i++){const j=(i+1)%m,a=A[i],c=A[j],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<1e-4)continue;if(only&&!only(i)){s+=L;continue}
          const[nx,nz]=EN[i],w=Math.hypot((Bq[i][0]+Bq[j][0])/2-(a[0]+c[0])/2,(Bq[i][1]+Bq[j][1])/2-(a[1]+c[1])/2);
          const uv=slat?[0,s/4,0,(s+L)/4,w/1.9,(s+L)/4,w/1.9,s/4]:[s/4,yA/4,(s+L)/4,yA/4,(s+L)/4,yB/4,s/4,yB/4];
          if(ny)G.quad([a[0],yA,a[1]],[c[0],yA,c[1]],[Bq[j][0],yB,Bq[j][1]],[Bq[i][0],yB,Bq[i][1]],ny[0]*nx,ny[1],ny[0]*nz,col,uv);
          else G.quad([a[0],yA,a[1]],[c[0],yA,c[1]],[Bq[j][0],yB,Bq[j][1]],[Bq[i][0],yB,Bq[i][1]],nx,0,nz,col,uv);s+=L}};
      return{Q,TG,m,EN,offE,band}};
      const{m,EN,offE,band}=mkO(Q,TG);
      // glass with shop-interior uv (u: 4 m, v: 0..1 floor..ceiling)
      const glassR=(G,A,y0,y1,only)=>{let s=0;for(let i=0;i<A.length;i++){const a=A[i],c=A[(i+1)%A.length],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<1e-4)continue;if(only&&!only(i)){s+=L;continue}const[nx,nz]=outN(a,c);
          G.quad([a[0],y0,a[1]],[c[0],y0,c[1]],[c[0],y1,c[1]],[a[0],y1,a[1]],nx,0,nz,WHITE,[s/4,0,(s+L)/4,0,(s+L)/4,1,s/4,1]);s+=L}};
      const H1=4.4,S1=.55,H2=8.35,LID=1.05/* v151: two real shop storeys, 9.7 m to the top of the roof edge (was 13.2) */,Y1=y+H1+S1,notch=i=>TG[i]===1;
      /*@include src/karaso3a.js*/
      // ---------- ground floor (shop glass where the shop doors are: same ring as eyshops.js), stone plinth, wood piers, dark fascia
      const g00=dens(chaikin(inset(chaikin(P,2),1.2),1),1),g0=cut(g00),stR=(G,R,y0,y1,col)=>{const q=R.st;for(let i=0;i<q.length-1;i++){const a=q[i],c=q[i+1],[nx,nz]=outN(a,c);G.quad([a[0],y0,a[1]],[c[0],y0,c[1]],[c[0],y1,c[1]],[a[0],y1,a[1]],nx,0,nz,col)}};stR(Gsg,g0,y,y+H1-.6,WHITE);stR(Gd,g0,y-.4,y+.18,STONE);stR(Gd,cut(chaikin(inset(chaikin(P,2),1.15),1)),y+H1-.6,y+H1,C('#2b2e31'));
      for(const q of along(g00,2.0,.6))if(!inV(q[0],q[1]))Gd.box(q[0]+q[2]*.04,y,q[1]+q[3]*.04,.07,H1-.6,.09,Math.atan2(q[2],q[3]),MET);
      for(const q of along(g00,6.4,2))if(!inV(q[0],q[1]))Gd.box(q[0]+q[2]*.22,y,q[1]+q[3]*.22,.85,H1,.45,Math.atan2(q[2],q[3]),WOOD);
      // street-level gallery floor along the courtyard (between the courtyard edge and the shop glass)
      
      // ---------- first-floor slab: vertical white edge + chamfered underside, slat soffit, LED strips, glass balustrade
      const f1=O1.offE(1.7,1.0),f1b=O1.offE(1.25,.6),f1i=O1.offE(-1.2,-1.2);
      O1.band(Gw,f1b,f1,y+H1,y+H1+.3,WHS,[.55,-.83]);ring(Gw,f1,y+H1+.3,Y1,WH2);cap(Gl,f1,Y1,C('#cbc5b8'),3);
      O1.band(Gs,f1b,f1i,y+H1,y+H1,WHITE,[0,-1],1,i=>O1.TG[i]!==1);
      const f1r=O1.offE(1.55,.85);
      // ---------- upper floor: shop glass, wood piers, dark fascia
      const g10=dens(offE(-1.8,-1.8),1),g1=cut(g10);stR(Gsg,g1,Y1,y+H2-.5,WHITE);stR(Gd,cut(offE(-1.75,-1.75)),y+H2-.5,y+H2,C('#2b2e31'));
      for(const q of along(g10,2.0,.4))if(!inV(q[0],q[1]))Gd.box(q[0]+q[2]*.04,Y1,q[1]+q[3]*.04,.07,H2-H1-S1,.09,Math.atan2(q[2],q[3]),MET);
      for(const q of along(g10,7.6,3))if(!inV(q[0],q[1]))Gd.box(q[0]+q[2]*.22,Y1,q[1]+q[3]*.22,1.0,H2-H1-S1,.45,Math.atan2(q[2],q[3]),WOODD);
      // ---------- v108: shop interiors behind the (now clear) glass on both floors: floor, ceiling, a painted stocked back wall 5 m in (eyshops.js adds each shop's own fit-out)
      {const ceil0=y+H1-.6,ceil1=y+H2-.5,FLc=C('#d9d3c7'),CLc=C('#f3f1ec');
        for(const[R,yf,yc,D]of[[g00,y,ceil0,5.2],[g10,Y1,ceil1,4.6]]){const I=inset(R,D),kp=i=>{const a=R[i],c=R[(i+1)%R.length];return !inV((a[0]+c[0])/2,(a[1]+c[1])/2)&&!inV(I[i][0],I[i][1])&&!inV(I[(i+1)%R.length][0],I[(i+1)%R.length][1])};
          for(let i=0;i<R.length;i++){const j=(i+1)%R.length,a=R[i],c=R[j],a2=I[i],c2=I[j];if(Math.hypot(c[0]-a[0],c[1]-a[1])<.02||!kp(i))continue;
            Gw.quad([a[0],yf+.03,a[1]],[a2[0],yf+.03,a2[1]],[c2[0],yf+.03,c2[1]],[c[0],yf+.03,c[1]],0,1,0,FLc);
            Gw.quad([a[0],yc,a[1]],[c[0],yc,c[1]],[c2[0],yc,c2[1]],[a2[0],yc,a2[1]],0,-1,0,CLc)}
          glassR(Gp,I,yf,yc,kp)}
        b.kG0=g0.all;b.kG1=g1.all;b.kY1=Y1;b.kOpen=nearS;for(const[Rq,y0,h]of[[g0,y,3.8],[g1,Y1,3]])for(let i=0,q=Rq.st;i<q.length-1;i++){const a=q[i],e=q[i+1],l=Math.hypot(e[0]-a[0],e[1]-a[1]);if(l<.3)continue;const[nx,nz]=outN(a,e);GLASS.pane((a[0]+e[0])/2,y0+h/2,(a[1]+e[1])/2,nx,nz,l,h)}window.__KARB=b}
      // ---------- v108: the outdoor stair up to the upper gallery (Super-Pharm, Maccabi, Bouquet are upstairs) on the longest street edge
      let ST=null;{let bi=-1,bl=0,de=-1,dd=1e9;for(let i=0;i<m;i++){const q=segD(b.door[0],b.door[1],Q[i],Q[(i+1)%m]);if(q[0]<dd){dd=q[0];de=i}}
        for(let i=0;i<m;i++){if(notch(i)||i===de)continue;const a=Q[i],c=Q[(i+1)%m],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L>bl){bl=L;bi=i}}
        if(bi>=0&&bl>9){const a=Q[bi],c=Q[(bi+1)%m],L=bl,tx=(c[0]-a[0])/L,tz=(c[1]-a[1])/L,[nx,nz]=EN[bi],V0=1.9,V1=3.7,SWd=V1-V0;
          const P_=(u,v)=>[a[0]+tx*u+nx*v,a[1]+tz*u+nz*v],sm0=P_(L/2,(V0+V1)/2),ys0=meshY(sm0[0],sm0[1]);
          const NS=Math.max(8,Math.round((Y1-ys0)/.172)),RS=(Y1-ys0)/NS,RN=Math.min(.3,(L-2.2)/NS),STL=NS*RN,u0=Math.max(.2,(L-STL-1.9)/2),uT=u0+STL,uE=uT+1.9,ry=Math.atan2(tx,tz);
          const SIDE=C('#ebe8e1'),TRD=C('#cfc6b4');
          for(let k=0;k<NS;k++){const u=u0+k*RN+RN/2,top=ys0+(k+1)*RS,q=P_(u,(V0+V1)/2);Gd.box(q[0],ys0-.4,q[1],SWd,top-ys0+.4,RN+.002,ry,SIDE,TRD)}
          {const q=P_((uT+uE)/2,(1.3+V1)/2);Gd.box(q[0],Y1-.35,q[1],V1-1.3,.35,uE-uT,ry,SIDE,TRD);const q2=P_(uT+.4,(V0+V1)/2);Gd.box(q2[0],ys0-.4,q2[1],SWd*.9,Y1-.35-ys0+.4,.5,ry,SIDE)}
          // glass balustrades with a steel handrail on both sides, round the landing
          const gq=(p0,p1,y0,y1)=>{const dx=p1[0]-p0[0],dz=p1[1]-p0[1],l=Math.hypot(dx,dz)||1;Gr.quad([p0[0],y0+.05,p0[1]],[p1[0],y1+.05,p1[1]],[p1[0],y1+1.0,p1[1]],[p0[0],y0+1.0,p0[1]],-dz/l,0,dx/l,WHITE);
            Gd.quad([p0[0],y0+1.0,p0[1]],[p1[0],y1+1.0,p1[1]],[p1[0],y1+1.07,p1[1]],[p0[0],y0+1.07,p0[1]],-dz/l,0,dx/l,MET);Gd.quad([p1[0],y1+1.0,p1[1]],[p0[0],y0+1.0,p0[1]],[p0[0],y0+1.07,p0[1]],[p1[0],y1+1.07,p1[1]],dz/l,0,-dx/l,MET)};
          for(const v of[V0+.05,V1-.05])gq(P_(u0,v),P_(uT,v),ys0+RS,Y1);gq(P_(uT,V1-.05),P_(uE,V1-.05),Y1,Y1);gq(P_(uE,V1-.05),P_(uE,1.3),Y1,Y1);
          for(let k=0;k<=NS;k+=4)for(const v of[V0+.05,V1-.05]){const q=P_(u0+k*RN,v);Gd.box(q[0],ys0+k*RS,q[1],.05,1.07,.05,ry,MET)}
          ST={a,tx,tz,nx,nz,u0,uT,uE,V0,V1,ys0,STL,bi};b.kST=ST;
          if(typeof obb==='function'){for(const v of[V0-.05,V1+.05]){const q=P_((u0+uT)/2,v);obb(q[0],q[1],Math.atan2(tz,tx),STL/2,.08,Y1+1.1,ys0+.8)}{const q=P_(uE+.05,(1.3+V1)/2);obb(q[0],q[1],Math.atan2(tz,tx),.08,(V1-1.3)/2,Y1+1.1,Y1-.3)}}}}
      const gapR=(x,z)=>{{const e=toE(x,z);if(Math.abs(e[1]-ESC.v)<ESC.w/2+.05&&Math.abs(e[0]-7.05)<.6)return true}if(!ST)return false;const rx=x-ST.a[0],rz=z-ST.a[1],u=rx*ST.tx+rz*ST.tz,v=rx*ST.nx+rz*ST.nz;return u>ST.uT-.1&&u<ST.uE+.1&&v>.8&&v<2.4};
      // gallery railing (glass + steel cap + posts) with the gap where the stair lands; OBBs so nobody falls off
      {for(let i=0;i<O1.m;i++){const a=f1r[i],c=f1r[(i+1)%O1.m],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<1e-3)continue;const[nx,nz]=outN(a,c),k=Math.max(1,Math.ceil(L/.5));let s0=-1;
          const flush=(k0,k1)=>{const p0=[a[0]+(c[0]-a[0])*k0/k,a[1]+(c[1]-a[1])*k0/k],p1=[a[0]+(c[0]-a[0])*k1/k,a[1]+(c[1]-a[1])*k1/k],l=L*(k1-k0)/k;
            RAIL(p0,p1,Y1,nx,nz,1);
            if(typeof obb==='function')obb((p0[0]+p1[0])/2,(p0[1]+p1[1])/2,Math.atan2(c[1]-a[1],c[0]-a[0]),l/2,.1,Y1+1.1,Y1)};
          for(let j=0;j<=k;j++){const t=(j+.5)/k,g=j<k&&gapR(a[0]+(c[0]-a[0])*t,a[1]+(c[1]-a[1])*t);if(j<k&&!g){if(s0<0)s0=j}else if(s0>=0){flush(s0,j);s0=-1}}}}
      // collision: ground floor up to the gallery, upper floor from the gallery up (y-ranged OBBs), the stair + gallery are walkable floors (window.__KARF)
      {const cP=(poly,top,gnd)=>{let cx=0,cz=0,A=0;for(let i=0;i<poly.length;i++){const p=poly[i],q=poly[(i+1)%poly.length];A+=p[0]*q[1]-q[0]*p[1];cx+=p[0];cz+=p[1]}collide({P:poly,cx:cx/poly.length,cz:cz/poly.length,A:Math.abs(A)/2},top,gnd)};
        cP(g0.sol,Y1-.05,Math.min(b.kGnd,b.pitY));cP(g1.sol,y+H2+LID,Y1+1);b.kCol=1;if(typeof obb==='function')for(const[R_,t_,y_]of[[cut(chaikin(inset(chaikin(P,2),1.2),1)),Y1-.05,y-.5],[cut(offE(-1.8,-1.8)),y+H2+LID,Y1]])for(let i=0,q=R_.st;i<q.length-1;i++){const a=q[i],c=q[i+1],l=Math.hypot(c[0]-a[0],c[1]-a[1]);if(l>.05){const n=outN(a,c);obb((a[0]+c[0])/2-n[0]*.2,(a[1]+c[1])/2-n[1]*.2,Math.atan2(c[1]-a[1],c[0]-a[0]),l/2+.05,.22,t_,y_)}}
        let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const q of f1r){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1])}x0-=6;x1+=6;z0-=6;z1+=6;
        window.__KARF=(x,z,yy)=>{if(x<x0||x>x1||z<z0||z>z1)return -99;{const h=escY(x,z,yy);if(h>-90)return h}
          if(ST){const rx=x-ST.a[0],rz=z-ST.a[1],u=rx*ST.tx+rz*ST.tz,v=rx*ST.nx+rz*ST.nz;
            if(v>ST.V0&&v<ST.V1&&u>ST.u0-.05&&u<ST.uT)return ST.ys0+Math.max(0,(u-ST.u0)/ST.STL)*(Y1-ST.ys0);
            if(u>=ST.uT&&u<ST.uE&&v>1.3&&v<ST.V1&&yy>Y1-1.6)return Y1}
          if(yy>Y1-1.6&&pip(f1r,x,z)&&!pip(g1.all,x,z))return Y1;return -99}}
      // ---------- the roof slab: chamfered white edge, slat soffit, top, parapet
      const l0=offE(2.7,1.0),l1=offE(3.2,1.45),lt=offE(2.9,1.15),l0i=offE(-1.8,-1.8);
      band(Gw,l0,l1,y+H2,y+H2+.5,WHS,[.7,-.71]);ring(Gw,l1,y+H2+.5,y+H2+LID,WH2);cap(Gl,lt,y+H2+LID,C('#d8d4cb'),4);ring(Gw,lt,y+H2+LID,y+H2+LID+.3,WH2);
      band(Gs,l0,l0i,y+H2,y+H2,WHITE,[0,-1],1);
      // ---------- rooftop solar (rows, as on the aerial photo) + plant
      {const r=minRect(P),ca=Math.cos(r.ang),sa=Math.sin(r.ang),IN=offE(-1.2,-1.2),PV=C('#1f2a3d'),FR=C('#9aa1a6');let np=0;const yr=y+H2+LID;
        for(let v=-r.d/2-3;v<=r.d/2+3;v+=1.25){const row=Math.round((v+r.d)/1.25);if(row%4===3)continue;for(let u=-r.w/2-3;u<=r.w/2+3;u+=1.8){const x=r.cx+u*ca-v*sa,z=r.cz+u*sa+v*ca;
          if(!pip(IN,x,z)||Math.hypot(x-r.cx,z-r.cz)<6)continue;Gl.box(x,yr+.22,z,1.7,.06,1.05,-r.ang,PV);Gl.box(x,yr,z,.1,.24,.1,-r.ang,FR);np++}}
        Gd.box(r.cx,yr,r.cz,3.2,1.4,2,-r.ang,C('#b9bcbe'));b.kPV=np}
      // ---------- round wood columns (outside the slab edge; on the courtyard side they stand on the courtyard floor)
      const yP=b.pitY,COL=[];{const cl=offE(1.0,-.45);let acc=3;for(let i=0;i<m;i++){const a=cl[i],c=cl[(i+1)%m],L=Math.hypot(c[0]-a[0],c[1]-a[1]);while(acc<=L){const t=acc/L;let X_=a[0]+(c[0]-a[0])*t,Z_=a[1]+(c[1]-a[1])*t;/* v159: a post never stands in the kerb */const onA=()=>[0,1,2,3,4,5,6,7].some(k=>paveAt(X_+Math.cos(k*.785)*1.1,Z_+Math.sin(k*.785)*1.1)&1);for(let k=0;k<10&&onA();k++){X_-=EN[i][0]*.25;Z_-=EN[i][1]*.25}if(!notch(i)&&!onA())COL.push([X_,Z_,notch(i)?yP:y]);acc+=7.2}acc-=L}}
      {const g=merge([{g:new THREE.CylinderGeometry(.27,.27,1,14),m:T_(0,.5,0),c:C('#6b4630')}]),im=inst(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.55}),COL,o=>TR(o[0],o[2]-.45,o[1],0,0,0,1,y+H2-o[2]+.45,1),true);im.userData.ey=1}
      // ---------- linear LED strips in the soffits
      const LED=[];const strips=(line,yy)=>{for(let i=0;i<m;i++){const a=line[i],c=line[(i+1)%m],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<.6)continue;if(notch(i))continue;const k=Math.max(1,Math.floor(L/2.1)),ry=Math.atan2(EN[i][0],EN[i][1]);
          for(let j=0;j<k;j++){const t=(j+.5)/k;LED.push([a[0]+(c[0]-a[0])*t,yy,a[1]+(c[1]-a[1])*t,ry,Math.min(1.5,L/k-.3)])}}};
      strips(offE(.5,.05),y+H1-.02);strips(offE(1.6,.35),y+H2-.02);strips(offE(-.1,-.7),y+H2-.02);
      {const im=inst(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({color:C('#fff6e4'),emissive:C('#fff0d6'),emissiveIntensity:1.6,roughness:.4}),LED,o=>TR(o[0],o[1],o[2],0,o[3],0,o[4],.03,.07),false);im.userData.ey=1;N3.k_dl=im.material}
      // ---------- the sunken courtyard
      const[A0,A1,A2,A3]=PIT,ys=b.pitS,L0=Math.hypot(A1[0]-A0[0],A1[1]-A0[1]),L2=Math.hypot(A3[0]-A2[0],A3[1]-A2[1]);
      const u0x=(A1[0]-A0[0])/L0,u0z=(A1[1]-A0[1])/L0,u2x=(A3[0]-A2[0])/L2,u2z=(A3[1]-A2[1])/L2;
      const in0=[-u0z,u0x],in2=[-u2z,u2x];{const cx=(A0[0]+A1[0]+A2[0]+A3[0])/4,cz=(A0[1]+A1[1]+A2[1]+A3[1])/4;if((cx-A0[0])*in0[0]+(cz-A0[1])*in0[1]<0){in0[0]*=-1;in0[1]*=-1}if((cx-A2[0])*in2[0]+(cz-A2[1])*in2[1]<0){in2[0]*=-1;in2[1]*=-1}}
      {const FL=C('#8e8a83'),q=PIT.map(p=>[p[0],yP+.02,p[1]]);Gd.quad(q[0],q[1],q[2],q[3],0,1,0,FL);Gw.quad(q[0],q[1],q[2],q[3],0,1,0,FL)}
      // lower shop fronts on the three courtyard edges: glass, mullions, white slab band, shop signs
      for(let e=0;e<3;e++){const a=PIT[e],c=PIT[e+1],L=Math.hypot(c[0]-a[0],c[1]-a[1]),tx=(c[0]-a[0])/L,tz=(c[1]-a[1])/L,[nx,nz]=outN(a,c),ry=Math.atan2(nx,nz);
        // the footprint's outward normal on these edges points into the courtyard
        const ix=nx,iz=nz;Gp.quad([c[0]+ix*.02,yP,c[1]+iz*.02],[a[0]+ix*.02,yP,a[1]+iz*.02],[a[0]+ix*.02,y-.75,a[1]+iz*.02],[c[0]+ix*.02,y-.75,c[1]+iz*.02],ix,0,iz,WHITE,[0,0,L/4,0,L/4,.85,0,.85]);
        Gw.quad([c[0]+ix*.12,y-.75,c[1]+iz*.12],[a[0]+ix*.12,y-.75,a[1]+iz*.12],[a[0]+ix*.12,y+.1,a[1]+iz*.12],[c[0]+ix*.12,y+.1,c[1]+iz*.12],ix,0,iz,WH2);
        Gw.quad([a[0]+ix*.12,y-.75,a[1]+iz*.12],[c[0]+ix*.12,y-.75,c[1]+iz*.12],[c[0],y-.75,c[1]],[a[0],y-.75,a[1]],0,-1,0,WHS);
        for(let u=1;u<L;u+=2)Gd.box(a[0]+tx*u+ix*.05,yP,a[1]+tz*u+iz*.05,.08,y-.75-yP,.08,ry,MET);
        RAIL([a[0]-ix*.12,a[1]-iz*.12],[c[0]-ix*.12,c[1]-iz*.12],y+.02,ix,iz,0);
        if(typeof obb==='function')obb(a[0]+tx*L/2-ix*.12,a[1]+tz*L/2-iz*.12,Math.atan2(tz,tx),L/2,.09,y+1.15,y-.9)}
      // the opening to the street: low cream wall from the courtyard floor + coping + black bar railing; gap for the stair at P0
      const ox=A0[0]-A3[0],oz=A0[1]-A3[1],LO=Math.hypot(ox,oz),otx=ox/LO,otz=oz/LO;let onx=-otz,onz=otx;{const cx=(A1[0]+A2[0])/2,cz=(A1[1]+A2[1])/2;if((cx-A3[0])*onx+(cz-A3[1])*onz>0){onx=-onx;onz=-onz}} // onx/onz: towards the street
      const SW=2.3,ory=Math.atan2(onx,onz);
      {const yw0=meshY(A3[0]+onx*.6,A3[1]+onz*.6),yw1=meshY(A0[0]+onx*.6,A0[1]+onz*.6),yc=t=>yw0+(yw1-yw0)*t;
        const uEnd=LO-SW-.2,uBeg=SW+.2;for(let k=0;k<12;k++){const t0=(uBeg+(uEnd-uBeg)*k/12)/LO,t1=(uBeg+(uEnd-uBeg)*(k+1)/12)/LO,p0=[A3[0]+ox*t0,A3[1]+oz*t0],p1=[A3[0]+ox*t1,A3[1]+oz*t1];
          Gd.quad([p1[0],yP,p1[1]],[p0[0],yP,p0[1]],[p0[0],yc(t0)+.45,p0[1]],[p1[0],yc(t1)+.45,p1[1]],-onx,0,-onz,CREAM);// v112: Karaso details live in their own batch k_det (in the tile's shared det batch they vanished with it)
          Gd.quad([p0[0]+onx*.3,yc(t0)-.3,p0[1]+onz*.3],[p1[0]+onx*.3,yc(t1)-.3,p1[1]+onz*.3],[p1[0]+onx*.3,yc(t1)+.45,p1[1]+onz*.3],[p0[0]+onx*.3,yc(t0)+.45,p0[1]+onz*.3],onx,0,onz,CREAM);
          const m_=[(p0[0]+p1[0])/2+onx*.15,(p0[1]+p1[1])/2+onz*.15];Gd.box(m_[0],(yc(t0)+yc(t1))/2+.45,m_[1],(uEnd-uBeg)/12+.02,.08,.42,ory,STONE)}
        // v112: end caps of the low wall at both stair gaps
        for(const u of[uBeg,uEnd]){const t=u/LO,x=A3[0]+ox*t,z=A3[1]+oz*t,sg=u===uBeg?-1:1;Gd.quad([x,yP,z],[x+onx*.3,yP,z+onz*.3],[x+onx*.3,yc(t)+.45,z+onz*.3],[x,yc(t)+.45,z],otx*sg,0,otz*sg,CREAM);Gd.quad([x+onx*.3,yP,z+onz*.3],[x,yP,z],[x,yc(t)+.45,z],[x+onx*.3,yc(t)+.45,z+onz*.3],otx*sg,0,otz*sg,CREAM)}
        for(let u=uBeg;u<uEnd;u+=.13){const t=u/LO,x=A3[0]+ox*t+onx*.15,z=A3[1]+oz*t+onz*.15;Gd.box(x,yc(t)+.53,z,.025,.95,.025,ory,MET)}
        for(let u=uBeg;u<uEnd;u+=1.6){const t=u/LO,x=A3[0]+ox*t+onx*.15,z=A3[1]+oz*t+onz*.15;Gd.box(x,yc(t)+.53,z,.06,1.0,.06,ory,MET)}
        {const t0=uBeg/LO,t1=uEnd/LO,x0=A3[0]+ox*t0+onx*.15,z0=A3[1]+oz*t0+onz*.15,x1=A3[0]+ox*t1+onx*.15,z1=A3[1]+oz*t1+onz*.15;Gd.quad([x0,yc(t0)+1.46,z0],[x1,yc(t1)+1.46,z1],[x1,yc(t1)+1.52,z1],[x0,yc(t0)+1.52,z0],onx,0,onz,MET);
          Gd.quad([x0,yc(t0)+1.52,z0],[x1,yc(t1)+1.52,z1],[x1-onx*.05,yc(t1)+1.52,z1-onz*.05],[x0-onx*.05,yc(t0)+1.52,z0-onz*.05],0,1,0,MET)}
        if(typeof obb==='function'){const mx=A3[0]+ox*((uBeg+uEnd)/2/LO),mz=A3[1]+oz*((uBeg+uEnd)/2/LO);obb(mx+onx*.15,mz+onz*.15,Math.atan2(otz,otx),(uEnd-uBeg)/2,.22,Math.max(yw0,yw1)+1.6,yP-1)}}
      // stair down along edge 0 (from the street at P0 into the courtyard), stone steps, cheek wall + rail on the courtyard side
      const NST=Math.max(4,Math.round((ys-yP)/.17)),RISE=(ys-yP)/NST,RUN=.3,STL=NST*RUN;
      for(let k=0;k<NST;k++){const u=k*RUN+RUN/2,yy=ys-(k+1)*RISE,x=A0[0]+u0x*u+in0[0]*SW/2,z=A0[1]+u0z*u+in0[1]*SW/2;Gd.box(x,yP,z,SW,yy-yP+.02,RUN,Math.atan2(u0x,u0z),C('#cfc6b4'),C('#d8d0bf'))}
      {const x0=A0[0]+in0[0]*(SW+.1),z0=A0[1]+in0[1]*(SW+.1),x1=x0+u0x*STL,z1=z0+u0z*STL;Gd.quad([x1,yP,z1],[x0,yP,z0],[x0,ys+.3,z0],[x1,yP+.3,z1],in0[0],0,in0[1],CREAM);
        for(let u=.2;u<STL;u+=.13){const x=x0+u0x*u,z=z0+u0z*u,yy=ys-(u/STL)*(ys-yP)+.3;Gd.box(x,yy,z,.025,.9,.025,0,MET)}}
      // v110: the second little stair, mirrored on edge 2: from the street at P3 down into the courtyard (was an escalator), cheek wall + rail
      const S2=(u,o)=>[A3[0]-u2x*u+in2[0]*o,A3[1]-u2z*u+in2[1]*o];
      for(let k=0;k<NST;k++){const u=k*RUN+RUN/2,yy=ys-(k+1)*RISE,q=S2(u,SW/2);Gd.box(q[0],yP,q[1],SW,yy-yP+.02,RUN,Math.atan2(u2x,u2z),C('#cfc6b4'),C('#d8d0bf'))}
      {const p0=S2(0,SW+.1),p1=S2(STL,SW+.1);Gd.quad([p0[0],yP,p0[1]],[p1[0],yP,p1[1]],[p1[0],yP+.3,p1[1]],[p0[0],ys+.3,p0[1]],in2[0],0,in2[1],CREAM);
        for(let u=.2;u<STL;u+=.13){const q=S2(u,SW+.1),yy=ys-(u/STL)*(ys-yP)+.3;Gd.box(q[0],yy,q[1],.025,.9,.025,0,MET)}
        if(typeof obb==='function'){const q=S2(STL/2,SW+.12);obb(q[0],q[1],Math.atan2(u2z,u2x),STL/2,.08,ys+1.2,yP-.5);const q0=S2(STL/2,SW*0+.0);void q0}}
      if(typeof obb==='function'){const q=[A0[0]+u0x*STL/2+in0[0]*(SW+.12),A0[1]+u0z*STL/2+in0[1]*(SW+.12)];obb(q[0],q[1],Math.atan2(u0z,u0x),STL/2,.08,ys+1.2,yP-.5)}
      // v110: the shop-management area at the back of the courtyard (edge 1): reception counter, screens, chair, lit board "ניהול מרכז קרסו"
      {const a=PIT[1],c=PIT[2],L=Math.hypot(c[0]-a[0],c[1]-a[1]),tx=(c[0]-a[0])/L,tz=(c[1]-a[1])/L,[nx,nz]=outN(a,c),mx=(a[0]+c[0])/2,mz=(a[1]+c[1])/2,ry=Math.atan2(nx,nz);
        const P2=(u,v)=>[mx+tx*u+nx*v,mz+tz*u+nz*v],DK=C('#2b2e33'),WD=C('#8a6040'),WHc=C('#ecebe6');
        // counter: wood front, white top, side return; behind it a back desk with two screens and an office chair
        {const q=P2(0,2.6);Gd.box(q[0],yP,q[1],3.6,1.05,.6,ry,WD,WHc);const q1=P2(1.95,2.15);Gd.box(q1[0],yP,q1[1],.6,1.05,1.5,ry,WD,WHc);
          const q2=P2(0,1.2);Gd.box(q2[0],yP,q2[1],2.6,.74,.7,ry,WHc,WHc);for(const u of[-.55,.55]){const s_=P2(u,1.25);Gd.box(s_[0],yP+.76,s_[1],.62,.38,.04,ry,C('#121417'));const st=P2(u,1.32);Gd.box(st[0],yP+.74,st[1],.06,.14,.06,ry,DK)}
          const ch=P2(0,1.85);Gd.box(ch[0],yP+.25,ch[1],.5,.42,.5,ry,DK,DK);const cb=P2(0,1.62);Gd.box(cb[0],yP+.5,cb[1],.5,.6,.08,ry,DK)}
        // screens glow (one emissive quad each, facing the counter)
        {const sm=new THREE.MeshStandardMaterial({color:C('#204a7a'),emissive:C('#3d8bff'),emissiveIntensity:.9,roughness:.3});for(const u of[-.55,.55]){const q=P2(u,1.273),pl=new THREE.Mesh(new THREE.BoxGeometry(.56,.32,.012),sm);pl.position.set(q[0],yP+.95,q[1]);pl.rotation.y=ry;pl.userData.ey=1;scene.add(pl)}}
        // lit board on the shop front behind
        {const q=P2(0,.12),nq=[Math.sin(ry),Math.cos(ry)],f=(u,v,o)=>[q[0]+nq[1]*u+nq[0]*o,y-1.45+v,q[1]-nq[0]*u+nq[1]*o],bx=(w,h,d,u,v,o,c)=>{const p=f(u,v,o);SLD.box('mat',w,h,d,p[0],p[1],p[2],ry,c)};
          bx(4.2,1.05,.08,0,0,.04,'#0f2f4a');for(const s of[-1,1]){bx(4.2,.045,.04,0,s*.5,.1,'#e8c46a');bx(.045,1,.04,s*2.077,0,.1,'#e8c46a')}const k=4.2/1024;for(const[tx,py,fs,c]of[['ניהול מרכז קרסו',100,96,'#ffffff'],['השכרה · שדרוג · הכנסות החנויות',190,44,'#e8c46a']]){const p=f(0,(128-py)*k,.08);SLD.text(tx,p[0],p[1],p[2],nq[0],nq[1],fs*k,4,c,{dep:.04})}}
        if(typeof obb==='function'){const q=P2(0,2.6);obb(q[0],q[1],Math.atan2(tz,tx),1.8,.3,yP+1.1,yP-.5);const q1=P2(1.95,2.15);obb(q1[0],q1[1],Math.atan2(tz,tx),.3,.75,yP+1.1,yP-.5)}
        const cP_=P2(0,3.4);window.__KARMGR={x:cP_[0],z:cP_[1],y:yP,ry:ry+PI,desk:P2(0,2.6),n:[nx,nz]};b.kMGR=window.__KARMGR}
      // café tables (round tops, four chairs) and closed cream parasols down in the courtyard; strings of bulbs across it
      {const T=[],U=[];const freeAt=(x,z)=>{for(let e=0;e<4;e++){const a=PIT[e],c=PIT[(e+1)%4];if(segD(x,z,a,c)[0]<1.5)return false}
          const r0=x-A0[0],r0z=z-A0[1],uu=r0*u0x+r0z*u0z,vv=r0*in0[0]+r0z*in0[1];if(uu>-.5&&uu<STL+1&&vv<SW+.8)return false;
          const r2=x-A3[0],r2z=z-A3[1],u2=-(r2*u2x+r2z*u2z),v2=r2*in2[0]+r2z*in2[1];if(u2>-.5&&u2<STL+1&&v2<SW+.8)return false;const M_=window.__KARMGR;if(M_&&Math.hypot(x-M_.desk[0],z-M_.desk[1])<4.2)return false;return true};
        const r=minRect(PIT);const ca=Math.cos(r.ang),sa=Math.sin(r.ang);let k=0;
        for(let v=-r.d/2+1;v<r.d/2;v+=2.5)for(let u=-r.w/2+1;u<r.w/2;u+=2.6){const x=r.cx+u*ca-v*sa,z=r.cz+u*sa+v*ca;if(!pip(PIT,x,z)||!freeAt(x,z))continue;T.push([x,z,hs(x,z,3)*PI]);if((k++)%3===0)U.push([x+.6,z+.6])}
        const L=[{g:new THREE.CylinderGeometry(.38,.38,.04,16),m:T_(0,.74,0),c:C('#e9e5db')},{g:new THREE.CylinderGeometry(.03,.03,.72,6),m:T_(0,.37,0),c:C('#2c2f31')}];
        for(const[cx,cz]of[[.66,0],[-.66,0],[0,.66],[0,-.66]]){const ra=Math.atan2(cx,cz);L.push({g:new THREE.BoxGeometry(.42,.05,.42),m:TR(cx,.46,cz,0,ra,0),c:C('#6b4a32')},{g:new THREE.BoxGeometry(.42,.42,.04),m:TR(cx+Math.sin(ra)*.2,.68,cz+Math.cos(ra)*.2,0,ra,0),c:C('#6b4a32')},
          {g:new THREE.BoxGeometry(.04,.46,.04),m:T_(cx,.23,cz),c:C('#2c2f31')})}
        const im=inst(merge(L),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7}),T,o=>TR(o[0],yP,o[1],0,o[2],0),true);im.userData.ey=1;
        const pg=merge([{g:new THREE.CylinderGeometry(.035,.035,2.6,6),m:T_(0,1.3,0),c:C('#cfcac0')},{g:new THREE.CylinderGeometry(.05,.17,1.45,8),m:T_(0,2.05,0),c:C('#e9dfc6')},{g:new THREE.ConeGeometry(.05,.18,8),m:T_(0,2.86,0),c:C('#e9dfc6')},{g:new THREE.CylinderGeometry(.24,.24,.06,12),m:T_(0,.03,0),c:C('#2c2f31')}]);
        const iu=inst(pg,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85}),U,o=>T_(o[0],yP,o[1]),true);iu.userData.ey=1;b.kT=T.length}
      const BULB=[];const swag=(p,q,y0,y1,sag,step)=>{const L=Math.hypot(q[0]-p[0],q[1]-p[1]),k=Math.max(2,Math.round(L/step));for(let j=0;j<=k;j++){const t=j/k;BULB.push([p[0]+(q[0]-p[0])*t,y0+(y1-y0)*t-sag*4*t*(1-t),p[1]+(q[1]-p[1])*t])}};
      for(let j=1;j<6;j++){const t=j/6,p=[A0[0]+(A1[0]-A0[0])*t+in0[0]*.3,A0[1]+(A1[1]-A0[1])*t+in0[1]*.3],q=[A3[0]+(A2[0]-A3[0])*t+in2[0]*.3,A3[1]+(A2[1]-A3[1])*t+in2[1]*.3];swag(p,q,y+3.2,y+3.2,.9,.4)}
      for(let j=1;j<4;j++){const t=j/4,p=[A3[0]+ox*t,A3[1]+oz*t],q=[A2[0]+(A1[0]-A2[0])*t,A2[1]+(A1[1]-A2[1])*t];swag(p,q,y+2.6,y+3.6,.7,.4)}
      // ---------- street side: string-light poles + planters with pink and purple flowers along the restaurant terrace (south-west curve), green bins
      {const PL=[],FLW=[],BIN=[],line=offE(3.6,3.6);let acc=1.5,pk=0;
        for(let i=0;i<m;i++){if(notch(i))continue;const a=line[i],c=line[(i+1)%m],L=Math.hypot(c[0]-a[0],c[1]-a[1]);
          while(acc<=L){const t=acc/L,x=a[0]+(c[0]-a[0])*t,z=a[1]+(c[1]-a[1])*t;acc+=3.6;if(mask(x,z)&1||pip(PIT,x,z)||Math.hypot(x-b.door[0],z-b.door[1])<4)continue;
            const dx=x-(P[3][0]+P[8][0])/2,dz=z-(P[3][1]+P[8][1])/2;if(Math.hypot(dx,dz)>20)continue;const ry=Math.atan2(EN[i][0],EN[i][1]);
            if(pk%2===0)PL.push([x,meshY(x,z),z]);else FLW.push([x,meshY(x,z),z,ry]);if(pk%5===3)BIN.push([x+EN[i][0]*.9,meshY(x,z),z+EN[i][1]*.9]);pk++}acc-=L}
        if(PL.length){const g=merge([{g:new THREE.CylinderGeometry(.05,.06,3.6,8),m:T_(0,1.8,0),c:C('#2a2b2d')},{g:new THREE.CylinderGeometry(.16,.18,.08,10),m:T_(0,.04,0),c:C('#2a2b2d')}]);inst(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.4}),PL,o=>T_(o[0],o[1],o[2]),true).userData.ey=1;
          for(let j=0;j+1<PL.length;j++){const p=PL[j],q=PL[j+1];if(Math.hypot(q[0]-p[0],q[2]-p[2])<9)swag([p[0],p[2]],[q[0],q[2]],p[1]+3.5,q[1]+3.5,.5,.6)}
          for(let j=0;j<PL.length;j+=2){const p=PL[j],q=[b.cx,b.cz];const dx=q[0]-p[0],dz=q[1]-p[2],l=Math.hypot(dx,dz);const t=[p[0]+dx/l*3.2,p[2]+dz/l*3.2];swag([p[0],p[2]],t,p[1]+3.5,y+H1-.3,.35,.6)}}
        if(FLW.length){const L=[{g:new THREE.BoxGeometry(1.7,.62,.62),m:T_(0,.31,0),c:C('#4b4d50')},{g:new THREE.BoxGeometry(1.6,.04,.52),m:T_(0,.6,0),c:C('#3a2c1f')}];let s=21;const r=()=>{s=(s*16807)%2147483647;return s/2147483647};
          for(let k=0;k<11;k++){const x=-.7+r()*1.4,z=-.18+r()*.36,sc=.24+r()*.2;L.push({g:new THREE.IcosahedronGeometry(sc,1),m:TR(x,.72+r()*.35,z,0,0,0,1,.8,1),c:C(['#3f6b2c','#4f7a33','#365e27'][k%3])})}
          for(let k=0;k<26;k++){const x=-.75+r()*1.5,z=-.22+r()*.44;L.push({g:new THREE.IcosahedronGeometry(.07+r()*.06,0),m:T_(x,.85+r()*.45,z),c:C(['#d23c8c','#b43aa8','#e86fb4','#8e44ad','#f2f2f2'][k%5])})}
          inst(merge(L),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8}),FLW,o=>TR(o[0],o[1],o[2],0,o[3],0),true).userData.ey=1}
        if(BIN.length){const g=merge([{g:new THREE.CylinderGeometry(.3,.27,.95,14),m:T_(0,.475,0),c:C('#5d9a6e')},{g:new THREE.CylinderGeometry(.31,.31,.06,14),m:T_(0,.97,0),c:C('#4b8a5c')}]);inst(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6}),BIN,o=>T_(o[0],o[1],o[2]),true).userData.ey=1}
        b.kPL=[PL.length,FLW.length,BIN.length]}
      {const im=inst(new THREE.SphereGeometry(.04,6,4),N3.k_bulb,BULB,o=>T_(o[0],o[1],o[2]),false);im.userData.ey=1;b.kB=BULB.length}
      // v110: the cable the bulbs hang on (they looked like floating balls by day)
      {const V=[];for(let j=0;j+1<BULB.length;j++){const p=BULB[j],q=BULB[j+1];if(Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2])<.9)V.push(p[0],p[1]+.03,p[2],q[0],q[1]+.03,q[2])}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));const ls=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0x1a1a1a}));ls.userData.ey=1;scene.add(ls)}
      // ---------- walkable courtyard: floor, stair and escalator (groundY hook)
      {let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const q of PIT){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1])}
        // v112: the street-level gallery / arcade floor between the outline and the shop glass is at base+.02 (feet used to sink 0.3-0.4 m)
        let qx0=1e9,qx1=-1e9,qz0=1e9,qz1=-1e9;for(const q of Q){qx0=Math.min(qx0,q[0]);qx1=Math.max(qx1,q[0]);qz0=Math.min(qz0,q[1]);qz1=Math.max(qz1,q[1])}
        window.__KARGY=(x,z)=>{if(x>qx0&&x<qx1&&z>qz0&&z<qz1&&!pip(PIT,x,z)&&pip(Q,x,z))return y+.02;if(x<x0-1||x>x1+1||z<z0-1||z>z1+1||!pip(PIT,x,z))return null;
          {const rx=x-A0[0],rz=z-A0[1],u=rx*u0x+rz*u0z,v=rx*in0[0]+rz*in0[1];if(v<SW&&u<STL+.05)return ys-Math.max(0,Math.min(STL,u))/STL*(ys-yP)}
          {const rx=x-A3[0],rz=z-A3[1],u=-(rx*u2x+rz*u2z),v=rx*in2[0]+rz*in2[1];if(v<SW&&u<STL+.05)return ys-Math.max(0,Math.min(STL,u))/STL*(ys-yP)}
          return yP}}
/*@include src/karaso3.js*/
      // terrain hole over the courtyard (terrain shader discards inside these half-planes)
      {const H=window.__KHOLE=window.__KHOLE||{value:[0,1,2,3].map(()=>new THREE.Vector4(0,0,-1e9,0))};const cx=(A0[0]+A2[0])/2,cz=(A0[1]+A2[1])/2;
        for(let e=0;e<4;e++){const a=PIT[e],c=PIT[(e+1)%4];let nx=c[1]-a[1],nz=-(c[0]-a[0]);const l=Math.hypot(nx,nz);nx/=l;nz/=l;if((cx-a[0])*nx+(cz-a[1])*nz>0){nx=-nx;nz=-nz}H.value[e].set(nx,nz,nx*a[0]+nz*a[1],0)}}
      console.log('EY karaso v105: courtyard',yP.toFixed(2),'street',ys.toFixed(2),'tables',b.kT,'bulbs',b.kB,'LED',LED.length,'columns',COL.length,'PV',b.kPV,'street',JSON.stringify(b.kPL),Math.round(performance.now()-T0),'ms','stair',ST&&ST.bi)}catch(e){console.warn('karaso v105',e);if(!b.kCol)collide(b,b.top,b.kGnd)}}
