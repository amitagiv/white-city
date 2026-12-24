    // ---------------------------------------------------------------- v107: the shop strip just east of מרכז קרסו (B1104, גוטלה) from Amit's night
    //  walk video IMG_1033 (reference only) and the GovMap 2026 aerial: one long single-storey block whose front faces the parking street.
    //  East -> west along the front: החמישייה (red sign), MATCH burgers (black fascia + black canvas awning over a terrace of orange chairs,
    //  aluminium planters with palms, orange cooler), הכובס laundry (yellow), the pet supermarket (white sign, green lit letters), two closed
    //  units behind roller shutters, and גוטלה at the west end: a wooden deck with a slatted fence under a timber pergola with strings of bulbs,
    //  a small timber kiosk hut and a patch of artificial grass. A cantilevered canopy with downlights runs along the whole front; the walk in
    //  front is herringbone pavers; green lamp posts with white globes.
    {const b=BL[1104];if(b&&b.strip)try{const T0=performance.now();
      const P=b.P,y=b.base,H=b.h,A=P[1],E=P[2],L=Math.hypot(E[0]-A[0],E[1]-A[1]),tx=(E[0]-A[0])/L,tz=(E[1]-A[1])/L,[nx,nz]=outN(A,E),ry=Math.atan2(nx,nz),ang=Math.atan2(tz,tx);
      const W=(s,o)=>[A[0]+tx*s+nx*o,A[1]+tz*s+nz*o],K=nm=>tb(b.cx,b.cz,nm),Gd=K('k_det'),Gp=N3.k_shop?K('k_shop'):Gd,Gs=N3.k_slat?K('k_slat'):Gd,Gv=K('walk');
      const CREAM=C('#e7e0d0'),FR=C('#b9bec2'),BLK=C('#1b1c1e'),WOOD=C('#8a5a36'),WOODD=C('#5f3d24'),GRN=C('#2f5a3c'),EXT=[];
      const xe=(g,m,c)=>EXT.push({g,m,c:C(c)});
      // ---------- materials: sign atlas (own cells), roller shutter ribs
      const UN=[ // [s0,s1, name, sub, bg, fg, cat, v, shutter, canopy band]
        [0,4.5,'החמישייה','גריל ושווארמה','#c8102e','#ffffff','grill','',0,'#c8102e'],
        [4.5,9.5,'MATCH','burger bar','#121212','#f4efe6','rest','fast',0,'#121212'],
        [9.5,13.5,'הכובס','מכבסה · ניקוי יבש','#f2c81c','#1a1a1a','laundry','',0,'#f2c81c'],
        [13.5,18.5,'סופר מרקט לחיות מחמד','מזון ואביזרים לחיות','#f3f5f6','#16a34a','super','',0,'#e6e8ea'],
        [18.5,22,'','','#e2dccd','#e2dccd','','',1,'#e2dccd'],
        [22,25.4,'','','#e2dccd','#e2dccd','','',1,'#e2dccd'],
        [25.4,L,'גוטלה','מסעדה · קפה · קונדיטוריה','#2d4a2b','#f1ead8','bakery','patis',0,'#2d4a2b']];
      if(!N3.s_sign){const CW=512,CH=128,c=document.createElement('canvas');c.width=CW;c.height=CH*UN.length;const g=c.getContext('2d');
        UN.forEach((u,i)=>{const[, ,name,sub,bg,fg]=u,y0=i*CH;g.fillStyle=bg;g.fillRect(0,y0,CW,CH);if(!name)return;g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
          if(name==='MATCH'){g.font='bold 74px Georgia, "Times New Roman", serif';g.fillText('MATCH',CW/2,y0+CH*.62);g.strokeStyle=fg;g.lineWidth=5;
            g.beginPath();g.arc(CW/2,y0+34,30,Math.PI,0);g.stroke();g.beginPath();g.moveTo(CW/2-32,y0+40);g.lineTo(CW/2+32,y0+40);g.stroke();
            g.fillStyle='#7b4dd6';for(let k=0;k<5;k++){g.beginPath();g.arc(CW/2-24+k*12,y0+10,3.2,0,6.283);g.fill()}return}
          let fs=58;g.font=`bold ${fs}px Arial, sans-serif`;const mw=g.measureText(name).width;if(mw>CW*.9){fs=Math.floor(fs*CW*.9/mw);g.font=`bold ${fs}px Arial, sans-serif`}
          g.fillText(name,CW/2,y0+CH*.42);g.globalAlpha=.85;g.font='bold 24px Arial, sans-serif';g.fillText(sub,CW/2,y0+CH*.8);g.globalAlpha=1;
          if(u[6]==='super'){g.fillStyle='#1f5fae';g.beginPath();g.arc(CW-44,y0+CH/2,30,0,6.283);g.fill()}});
        const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;
        N3.s_sign=new THREE.MeshStandardMaterial({map:t,emissive:C('#ffffff'),emissiveMap:t,emissiveIntensity:.3,roughness:.45});
        const s=document.createElement('canvas');s.width=s.height=64;const q=s.getContext('2d');for(let k=0;k<8;k++){const gr=q.createLinearGradient(0,k*8,0,k*8+8);gr.addColorStop(0,'#c9ccce');gr.addColorStop(.5,'#9a9ea1');gr.addColorStop(.9,'#6e7275');gr.addColorStop(1,'#4a4d50');q.fillStyle=gr;q.fillRect(0,k*8,64,8)}
        const st=new THREE.CanvasTexture(s);st.wrapS=st.wrapT=THREE.RepeatWrapping;st.encoding=THREE.sRGBEncoding;N3.s_shut=new THREE.MeshStandardMaterial({map:st,roughness:.5,metalness:.35})}
      const Gt=K('s_shut'),SG=[],SN=[],SU=[],SI=[];
      const sq=(i,s,o,yc,w,h)=>{const[x,z]=W(s,o),k=SG.length/3,v1=1-i/UN.length,v0=v1-1/UN.length;
        {const Q=UN[i],fs=Q[2]==='MATCH'?74:58,sc=h/128;if(Q[2]&&w>1.2){const o={dep:.04,sx:w/512/sc,font:Q[2]==='MATCH'?'Georgia, "Times New Roman", serif':undefined};SLD.text(Q[2],x,yc+(Q[2]==='MATCH'?-.12:.08)*h,z,nx,nz,fs*sc,99,Q[5],o);if(Q[2]!=='MATCH')SLD.text(Q[3],x,yc-.3*h,z,nx,nz,24*sc,99,Q[5],{dep:.02,sx:o.sx})}}const rx=nz,rz=-nx;for(const[a,bb,u,v]of[[-1,-1,0,v0],[1,-1,1,v0],[1,1,1,v1],[-1,1,0,v1]]){SG.push(x+rx*a*w/2,yc+bb*h/2,z+rz*a*w/2);SN.push(nx,0,nz);SU.push(u,v)}SI.push(k,k+1,k+2,k,k+2,k+3)};
      // ---------- body: plaster walls, flat grey roof with a parapet, roof-top AC units
      {for(let i=0;i<P.length;i++){const a=P[i],q=P[(i+1)%P.length];if(i!==1){Gd.quad([a[0],y-.25,a[1]],[q[0],y-.25,q[1]],[q[0],y+H+.45,q[1]],[a[0],y+H+.45,a[1]],...(()=>{const n=outN(a,q);return[n[0],0,n[1]]})(),CREAM);continue}
          // v153: the front is a real opening at every lit shop: header, pier between units, floor, ceiling and partitions behind the glass
          const wq=(s0,s1,y0,y1)=>{const u=W(s0,0),v=W(s1,0);Gd.quad([u[0],y0,u[1]],[v[0],y0,v[1]],[v[0],y1,v[1]],[u[0],y1,u[1]],nx,0,nz,CREAM)};wq(0,L,y+2.7,y+H+.45);wq(0,L,y-.25,y+.02);for(const u of UN)if(u[8])wq(u[0],u[1],y,y+2.7);else{wq(u[0],u[0]+.15,y,y+2.7);wq(u[1]-.15,u[1],y,y+2.7);const w=u[1]-u[0],m=(u[0]+u[1])/2;let[x,z]=W(m,-2.45);Gd.box(x,y-.1,z,w,.1,4.9,ry,C('#d9d4c8'));Gd.box(x,y+3.2,z,w,.1,4.9,ry,C('#efece4'));for(const s of[u[0]+.04,u[1]-.04]){[x,z]=W(s,-2.45);Gd.box(x,y,z,.08,3.2,4.9,ry,C('#ece8e0'))}
            const a2=W(u[0],-4.85),c2=W(u[1],-4.85);if(!(window.__RMQ&&window.__RMQ(u[2],a2[0],a2[1],c2[0],c2[1],y,y+3.2,nx,nz)))Gp.quad([a2[0],y,a2[1]],[c2[0],y,c2[1]],[c2[0],y+3.2,c2[1]],[a2[0],y+3.2,a2[1]],nx,0,nz,WHITE,[u[0]*.3,0,u[0]*.3+w/4,0,u[0]*.3+w/4,1,u[0]*.3,1]);
            const[px,pz]=W(m,0);(window.__SHOPU=window.__SHOPU||[]).push({x:px,y,z:pz,nx,nz,W:w-.2,D:4.55,H:3.1,sh:{cat:u[6],name:u[2],bg:u[4],fg:u[5],sub:u[3],v:u[7]}});GLASS.pane(px,y+1.5,pz,nx,nz,w-.3,2.4)}}}cap(Gd,inset(P,.22),y+H+.08,C('#a9a8a3'),4);
      for(const[s,o]of[[6,-4],[11,-7],[17,-5],[23,-8]]){const[x,z]=W(s,o);Gd.box(x,y+H+.08,z,1.0,.75,.7,ry,C('#d9dbd8'));Gd.box(x+nx*.36,y+H+.25,z+nz*.36,.6,.42,.02,ry,C('#3a3d40'))}
      // threshold / plinth strip along the front (the walk below may be lower than the shop floor)
      {let gmin=1e9;for(let s=0;s<=L;s+=2){const[x,z]=W(s,.4);gmin=Math.min(gmin,meshY(x,z))}const[x,z]=W(L/2,.25);Gd.box(x,gmin,z,L+.1,y+.02-gmin,.5,ry,C('#b9b2a4'))}
      // ---------- canopy along the whole front (white soffit, coloured edge band per shop), downlights
      {const[x,z]=W(L/2,.8);Gd.box(x,y+2.85,z,L,.12,1.6,ry,C('#f1efe9'))}
      const DL=[];
      // ---------- shop units
      UN.forEach((u,i)=>{const[s0,s1,name,sub,bg,fg,cat,v,shut,band]=u,w=s1-s0,sm=(s0+s1)/2,dark=cat==='rest'||cat==='bakery';
        {const[x,z]=W(sm,1.55);Gd.box(x,y+2.72,z,w-.02,.3,.14,ry,C(band))}
        {const[x,z]=W(sm,.14);Gd.box(x,y+3.0,z,w-.06,1.0,.22,ry,C(bg));if(name)sq(i,sm,.255,y+3.5,w*.82,.78)}
        for(let s=s0+1.25;s<s1-.6;s+=2.5){const[x,z]=W(s,.9);DL.push([x,y+2.82,z])}
        if(shut){const a=W(s0+.15,.07),c=W(s1-.15,.07);Gt.quad([a[0],y+.02,a[1]],[c[0],y+.02,c[1]],[c[0],y+2.62,c[1]],[a[0],y+2.62,a[1]],nx,0,nz,WHITE,[0,0,(w-.3),0,(w-.3),2.6/.8,0,2.6/.8]);
          const[x,z]=W(sm,.1);Gd.box(x,y+2.6,z,w-.2,.26,.26,ry,C('#a4a8ab'));for(const s of[s0+.12,s1-.12]){const[x2,z2]=W(s,.08);Gd.box(x2,y,z2,.09,2.62,.12,ry,FR)}return}
        // glass shop front with aluminium (black on the restaurants) frame, kick plate, mullions; door in the middle
        {const a=W(s0+.15,.04),c=W(s1-.15,.04);(N3.k_sg?K('k_sg'):Gp).quad([a[0],y+.28,a[1]],[c[0],y+.28,c[1]],[c[0],y+2.7,c[1]],[a[0],y+2.7,a[1]],nx,0,nz,WHITE,[i*1.3,0,i*1.3+(w-.3)/4,0,i*1.3+(w-.3)/4,1,i*1.3,1])}
        const fc=dark?BLK:FR;{const[x,z]=W(sm,.07);Gd.box(x,y,z,w-.2,.28,.1,ry,C('#3b3e41'));Gd.box(x,y+2.66,z,w-.2,.1,.12,ry,fc)}
        const nm=Math.max(2,Math.round((w-.3)/1.3));for(let k=0;k<=nm;k++){const[x,z]=W(s0+.15+(w-.3)*k/nm,.08);Gd.box(x,y,z,.08,2.72,.12,ry,fc)}
        {const[x,z]=W(sm,.1);Gd.box(x,y+2.2,z,1.9,.07,.1,ry,fc);for(const s of[-1,1]){const[x2,z2]=W(sm+s*.12,.18);Gd.box(x2,y+.8,z2,.03,1.1,.03,ry,C('#c9ced2'))}}
        // interior (teleport ESHOP; no bi -> not an in-place shop)
        const[px,pz]=W(sm,0),[ex,ez]=W(sm,1.1);
        LIVE_ADD.push({kind:'eshop',k:'eshop',x:b.cx,z:b.cz,w:10,d:10,y:GY(ex,ez),floors:1,style:1,nx,nz,fx:px,fz:pz,tx:ex,tz:ez,seed:Math.floor(hs(px,pz)*1e6),ent:true,ey:1,name,sh:{cat,name,bg,fg,sub,v}})});
      // ---------- herringbone walk in front, as far as the road (max 6 m)
      for(let s=-4.5;s<L+5;s+=1){let pd=6;for(let o=.6;o<=6;o+=.3){const[x,z]=W(s+.5,o);if(mask(x,z)&1){pd=o-.35;break}}if(pd<.8)continue;{const[x,z]=W(s+.5,.9);if(mask(x,z)&4)continue}
        const q=[W(s,.02),W(s+1,.02),W(s+1,pd),W(s,pd)].map(([x,z])=>[x,meshY(x,z)+.17,z]);Gv.quad(q[0],q[1],q[2],q[3],0,1,0,WHITE,q.flatMap(p=>[p[0]/2,p[2]/2]))}
      // v157: palm leaves with real leaflets on a bent rib
      const FROND=[.75,.45,.15].map(up=>{const V=[],N=[],tri=(p,q,r)=>{const u=new THREE.Vector3().subVectors(q,p),v=new THREE.Vector3().subVectors(r,p).cross(u).negate().normalize();for(const s of[1,-1])for(const w of s>0?[p,q,r]:[p,r,q]){V.push(w.x,w.y,w.z);N.push(v.x*s,Math.abs(v.y)*.6+.4,v.z*s)}},P=s=>new THREE.Vector3(0,up*s-1.05*s*s*(.55+up*.3),s*.92-s*s*.12);
        const M=SLD.LO?7:12;for(let i=0;i<M;i++){const s=i/M,a=P(s),b=P(s+1/M),w=.012*(1-s);tri(a.clone().setX(-w),a.clone().setX(w),b);const l=.34*Math.sin((s*.82+.16)*PI)+.05;for(const q of[-1,1]){const c=a.clone().lerp(b,.5),e=c.clone().add(new THREE.Vector3(q*l,-.1*l-.04,l*.62)),d=b.clone().sub(a).multiplyScalar(SLD.LO?.42:.3);tri(c.clone().sub(d),c.clone().add(d),e)}}
        const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));return g});
      // ---------- MATCH: black canvas awning over a terrace, orange chairs, aluminium planters with palms, orange cooler
      {const s0=4.6,s1=9.4,sm=7,hi=y+2.88,lo=y+2.42,o1=3.7;const a0=W(s0,1.6),a1=W(s1,1.6),b0=W(s0,o1),b1=W(s1,o1);
        for(const up of[1,-1])Gd.quad([a0[0],hi,a0[1]],[a1[0],hi,a1[1]],[b1[0],lo,b1[1]],[b0[0],lo,b0[1]],nx*.2*up,up,nz*.2*up,C('#141414'));
        {const[x,z]=W(sm,o1);Gd.box(x,lo-.3,z,s1-s0,.3,.03,ry,C('#141414'))}
        for(const s of[s0+.1,s1-.1]){const[x,z]=W(s,o1-.05);Gd.box(x,meshY(x,z)+.17,z,.06,lo-meshY(x,z)-.17,.06,ry,BLK)}
        for(const s of[5.6,7.2,8.7]){const[x,z]=W(s,2.6),gy=meshY(x,z)+.17;Gd.box(x,gy+.72,z,.72,.04,.72,ry,C('#f2f2f0'));Gd.box(x,gy,z,.06,.72,.06,ry,C('#d0d0d0'));
          for(const[da,db]of[[-.55,0],[.55,0],[0,-.55],[0,.55]]){const cx=x+tx*da+nx*db,cz=z+tz*da+nz*db,rr=Math.atan2(-da*tx-db*nx,-da*tz-db*nz);
            Gd.box(cx,gy+.44,cz,.42,.05,.42,rr,C('#e8531e'));const bx=cx+(da?tx*Math.sign(da):nx*Math.sign(db))*.19,bz=cz+(da?tz*Math.sign(da):nz*Math.sign(db))*.19;Gd.box(bx,gy+.46,bz,.42,.42,.05,rr,C('#e8531e'));
            for(const q of[[-.17,-.17],[.17,-.17],[-.17,.17],[.17,.17]])Gd.box(cx+tx*q[0]+nx*q[1],gy,cz+tz*q[0]+nz*q[1],.03,.44,.03,rr,C('#d84a16'))}}
        for(const[s,o,ln]of[[5.3,4.05,1.8],[8.7,4.05,1.8],[4.8,2.0,.0]]){if(!ln)continue;const[x,z]=W(s,o),gy=meshY(x,z)+.17;Gd.box(x,gy,z,ln,.55,.5,ry,C('#c7ccd0'));Gd.box(x,gy+.5,z,ln-.06,.04,.44,ry,C('#3a2a1e'));
          for(let k=0;k<3;k++){const px=x+tx*(k-1)*.55,pz=z+tz*(k-1)*.55,ph=.7+((k*37)%5)*.12;xe(new THREE.CylinderGeometry(.04,.06,ph,6),T_(px,gy+.54+ph/2,pz),'#6d5a3c');
            for(let f=0;f<9;f++)xe(FROND[f%3],TR(px,gy+.54+ph,pz,0,f*.7+k,0),f%2?'#3f6f34':'#4d8340')}}
        {const[x,z]=W(9.2,2.2),gy=meshY(x,z)+.17;Gd.box(x,gy,z,.75,1.45,.65,ry,C('#e8531e'));Gd.box(x+nx*.33,gy+.2,z+nz*.33,.6,1.0,.02,ry,C('#c94512'))}
        {const[x,z]=W(4.75,1.3),gy=meshY(x,z)+.17;xe(new THREE.CylinderGeometry(.24,.18,.42,12),T_(x,gy+.42,z),'#ededea');for(const q of[[.15,0],[-.15,0],[0,.15]])Gd.box(x+tx*q[0]+nx*q[1],gy,z+tz*q[0]+nz*q[1],.025,.25,.025,ry,C('#6b4a2e'));
          for(let f=0;f<8;f++)xe(FROND[f%3],TR(x,gy+.85,z,0,f*.8,0,.85,.85,.85),f%2?'#3f6f34':'#4d8340')}}
      // ---------- גוטלה: wooden deck, slatted fence, timber pergola with strings of bulbs, tables; kiosk hut + artificial grass beyond the end
      const BULB=[];
      // v112: keep the deck, kiosk and grass >= 4.5 m from מרכז קרסו (B1115): they used to run in under its slab and roof
      const KB=BL[1115],kd=(x,z)=>{if(!KB||!KB.P)return 1e9;const P_=KB.P;if(pip(P_,x,z))return 0;let d=1e18;for(let i=0,n=P_.length;i<n;i++){const a=P_[i],c=P_[(i+1)%n],ex=c[0]-a[0],ez=c[1]-a[1],l2=ex*ex+ez*ez;let t=l2>0?((x-a[0])*ex+(z-a[1])*ez)/l2:0;t=t<0?0:t>1?1:t;const dx=x-a[0]-ex*t,dz=z-a[1]-ez*t;d=Math.min(d,dx*dx+dz*dz)}return Math.sqrt(d)};
      let sMax=L+9;for(let sq=L-2;sq<=L+9;sq+=.25){let bad=false;for(const oq of[0,1.3,2.8,4.3,5.6]){const[x,z]=W(sq,oq);if(kd(x,z)<4.5){bad=true;break}}if(bad){sMax=sq;break}}
      {const s0=25.5,s1=Math.max(25.5+3.5,Math.min(L+1.6,sMax-.1)),o0=.25,o1=5.2,gyA=Math.max(...[[s0,o1],[s1,o1],[s0,o0],[s1,o0]].map(([s,o])=>{const[x,z]=W(s,o);return meshY(x,z)+.17})),dy=Math.max(gyA+.18,y-.02);
        {const[x,z]=W((s0+s1)/2,(o0+o1)/2);let gl=1e9;for(const[s,o]of[[s0,o1],[s1,o1],[s0,o0],[s1,o0]]){const[a,c]=W(s,o);gl=Math.min(gl,meshY(a,c)+.1)}Gd.box(x,gl,z,s1-s0,dy-gl-.02,o1-o0,ry,WOODD)}
        window.__STRIPGY=(x,z)=>{const rx=x-A[0],rz=z-A[1],u=rx*tx+rz*tz,v=rx*nx+rz*nz;return u>s0&&u<s1&&v>o0&&v<o1?dy:null};b.sDeck=[s0,s1,sMax];
        {const q=[W(s0,o0),W(s1,o0),W(s1,o1),W(s0,o1)];Gs.quad(...q.map(([x,z])=>[x,dy,z]),0,1,0,C('#c08a5a'),[o0/1.9,s0/4,o0/1.9,s1/4,o1/1.9,s1/4,o1/1.9,s0/4])}
        // fence: front (gap for the entrance at the middle) and the far end
        const slat=(sA,oA,sB,oB,gap)=>{const n=Math.round(Math.hypot(sB-sA,oB-oA)/.12);for(let k=0;k<=n;k++){const t=k/n,s=sA+(sB-sA)*t,o=oA+(oB-oA)*t;if(gap&&Math.abs(s-gap)<.65)continue;const[x,z]=W(s,o);Gd.box(x,dy,z,.09,1.05,.03,sA===sB?ry+Math.PI/2:ry,k%2?C('#a8774a'):C('#9a6b40'))}
          const[x,z]=W((sA+sB)/2,(oA+oB)/2),len=Math.hypot(sB-sA,oB-oA);Gd.box(x,dy+1.05,z,sA===sB?.12:len+.1,.06,sA===sB?len+.1:.12,ry,C('#7a5232'));
          const[cx,cz]=W((sA+sB)/2,(oA+oB)/2);obb(cx,cz,sA===sB?ang+Math.PI/2:ang,len/2,.08,dy+1.1,dy-1)};
        slat(s0,o1,s1,o1,(s0+s1)/2);slat(s1,o0+.2,s1,o1);
        for(let s=s0+.2;s<=s1;s+=(s1-s0-.2)/3){const[x,z]=W(s,o1-.12);Gd.box(x,dy,z,.15,2.8,.15,ry,WOODD)}
        {const[x,z]=W((s0+s1)/2,o1-.12);Gd.box(x,dy+2.8,z,s1-s0+.3,.22,.16,ry,WOODD)}
        for(let s=s0+.35;s<s1;s+=.75){const[x,z]=W(s,(o1+.2)/2);Gd.box(x,dy+3.02,z,.07,.16,o1+.1,ry,C('#7a5232'))}
        for(let r=0;r<4;r++){const s=s0+.8+r*(s1-s0-1.6)/3;for(let k=0;k<=12;k++){const o=.4+(o1-.8)*k/12,sag=Math.sin(Math.PI*k/12)*.28;const[x,z]=W(s,o);BULB.push([x,dy+2.95-sag,z])}}
        for(const[s,o]of[[s0+1.4,2.2],[s0+3.4,2.2],[s0+1.4,4.0],[s0+3.4,4.0]]){if(s>s1-.8)continue;const[x,z]=W(s,o);Gd.box(x,dy+.74,z,.8,.05,.8,ry,C('#8b5e3c'));Gd.box(x,dy,z,.08,.74,.08,ry,C('#2b2b2b'));
          for(const db of[-.62,.62]){const[a,c]=[x+nx*db,z+nz*db];Gd.box(a,dy+.44,c,.4,.05,.4,ry,C('#2f2f2f'));Gd.box(a+nx*Math.sign(db)*.18,dy+.46,c+nz*Math.sign(db)*.18,.4,.45,.04,ry,C('#2f2f2f'))}}
        // kiosk hut + artificial grass + A-frame board
        if(s1+3.4<=sMax){const[x,z]=W(s1+2.4,2.8),gy=meshY(x,z)+.17;Gd.box(x,gy,z,1.7,2.15,1.6,ry,C('#b07a46'));Gd.box(x+nx*.81,gy+.95,z+nz*.81,1.2,.75,.02,ry,C('#2a1d12'));Gd.box(x+nx*.9,gy+.9,z+nz*.9,1.4,.06,.25,ry,C('#c58e55'));
          for(const sd of[-1,1]){const e0=[x+tx*sd*1.0,z+tz*sd*1.0],q=[[e0[0]+nx*1.0,gy+2.15,e0[1]+nz*1.0],[e0[0]-nx*1.0,gy+2.15,e0[1]-nz*1.0],[x-nx*1.0,gy+2.75,z-nz*1.0],[x+nx*1.0,gy+2.75,z+nz*1.0]];
            Gd.quad(q[0],q[1],q[2],q[3],tx*sd*.7,.7,tz*sd*.7,C('#7a5232'))}
          for(const sd of[-1,1]){const p0=[x+tx*.85+nx*sd*.8,gy+2.15,z+tz*.85+nz*sd*.8],p1=[x-tx*.85+nx*sd*.8,gy+2.15,z-tz*.85+nz*sd*.8],ap=[x+nx*sd*.8,gy+2.72,z+nz*sd*.8];Gd.quad(p0,p1,ap,ap,nx*sd,0,nz*sd,C('#b07a46'))}
          obb(x,z,ang,.9,.85,gy+2.8,gy-1)}
        if(sMax-s1>1){const sg=Math.min(s1+5,sMax),q=[W(s1+.3,.3),W(sg,.3),W(sg,1.9),W(s1+.3,1.9)].map(([x,z])=>[x,meshY(x,z)+.2,z]);Gd.quad(q[0],q[1],q[2],q[3],0,1,0,C('#4f8f3a'))}
        if(s1+1.4<=sMax){const[x,z]=W(s1+.9,4.3),gy=meshY(x,z)+.17;Gd.box(x,gy,z,.62,.95,.05,ry+.25,C('#f4f4f2'));Gd.box(x+nx*.03,gy+.15,z+nz*.03,.52,.7,.02,ry+.25,C('#2d4a2b'))}}
      // ---------- green lamp posts with white globes along the walk
      for(const s of[2.6,12.2,20.5]){const[x,z]=W(s,4.5),gy=meshY(x,z)+.17;Gd.box(x,gy,z,.12,3.9,.12,ry,GRN);Gd.box(x,gy,z,.24,.5,.24,ry,GRN);Gd.box(x-nx*.3,gy+3.85,z-nz*.3,.06,.06,.7,ry,GRN);BULB.push([x-nx*.62,gy+3.7,z-nz*.62,1]);obb(x,z,ang,.13,.13,gy+4,gy-1)}
      // ---------- collision for the terrace furniture blocks
      for(const[s,o,hw,hd]of[[5.3,4.05,.9,.25],[8.7,4.05,.9,.25],[9.2,2.2,.38,.33]]){const[x,z]=W(s,o),gy=meshY(x,z);obb(x,z,ang,hw,hd,gy+1.6,gy-1)}
      // ---------- meshes: signs, merged props, bulbs, downlights
      if(SI.length){const g_=new THREE.BufferGeometry();g_.setAttribute('position',new THREE.Float32BufferAttribute(SG,3));g_.setAttribute('normal',new THREE.Float32BufferAttribute(SN,3));g_.setAttribute('uv',new THREE.Float32BufferAttribute(SU,2));g_.setIndex(SI);g_.computeBoundingSphere();
        const m=new THREE.Mesh(g_,N3.s_sign);m.userData.ey=1;scene.add(m)}
      if(EXT.length){const m=new THREE.Mesh(merge(EXT),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.65}));m.castShadow=true;m.receiveShadow=true;m.userData.ey=1;scene.add(m)}
      const BM=N3.k_bulb||new THREE.MeshStandardMaterial({color:C('#fff1cf'),emissive:C('#ffc56a'),emissiveIntensity:1});
      {const im=inst(new THREE.SphereGeometry(.045,6,4),BM,BULB.filter(q=>!q[3]),o=>T_(o[0],o[1],o[2]),false);im.userData.ey=1}
      {const im=inst(new THREE.SphereGeometry(.24,12,8),BM,BULB.filter(q=>q[3]),o=>T_(o[0],o[1],o[2]),false);im.userData.ey=1}
      {const im=inst(new THREE.BoxGeometry(.22,.03,.22),BM,DL,o=>TR(o[0],o[1],o[2],0,ry,0),false);im.userData.ey=1}
      b.sU=UN.length;b.sB=BULB.length;console.log('EY v107 shop strip B1104: units',UN.length,'bulbs',BULB.length,Math.round(performance.now()-T0),'ms')}catch(e){console.warn('strip v107',e)}}
