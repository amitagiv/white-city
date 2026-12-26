  // ---------------------------------------------------------------- v66: landmarks rebuilt from photos.
  //  * המרכז של קרסו (כיכר המייסדים, B1115): two curved storeys of shop glass between wood-clad piers, a white first-floor slab with a glass-railed
  //    gallery, the upper shops set back behind it, round wood columns, and the big floating white "saucer" roof that overhangs everything,
  //    with downlights in its soffit; an outdoor stair up to the gallery.
  //  * בית הספר האמריקאי: the round hall (B66) gets its shallow sand-coloured dome with a skylight ring and a dark glazed band under the eaves.
  //  * the roundabout on דרך רבין by the school: red-white curb, grass, rings of mulch, shrubs and red flowers, a mound and a steel sculpture.
  {const T0=performance.now();
    const chaikin=(P,it)=>{let Q=P;for(let k=0;k<it;k++){const o=[];for(let i=0;i<Q.length;i++){const a=Q[i],b=Q[(i+1)%Q.length];o.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}Q=o}return Q};
    const perim=Q=>{let L=0;for(let i=0;i<Q.length;i++){const a=Q[i],b=Q[(i+1)%Q.length];L+=Math.hypot(b[0]-a[0],b[1]-a[1])}return L};
    // points every `step` metres along a closed polygon -> [x,z,nx,nz]
    const along=(Q,step,off)=>{const o=[];let acc=off||0;for(let i=0;i<Q.length;i++){const a=Q[i],b=Q[(i+1)%Q.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1e-4)continue;const[nx,nz]=outN(a,b);
        while(acc<=L){const t=acc/L;o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,nx,nz]);acc+=step}acc-=L}return o};
    const ring=(G,Q,y0,y1,col,Q1,uvS)=>{Q1=Q1||Q;let u=0;for(let i=0;i<Q.length;i++){const a=Q[i],b=Q[(i+1)%Q.length],a1=Q1[i],b1=Q1[(i+1)%Q.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1e-4)continue;
        const[nx,nz]=outN(a,b),s=uvS||4;G.quad([a[0],y0,a[1]],[b[0],y0,b[1]],[b1[0],y1,b1[1]],[a1[0],y1,a1[1]],nx,0,nz,col,[u/s,y0/s,(u+L)/s,y0/s,(u+L)/s,y1/s,u/s,y1/s]);u+=L}};
    const capDown=(G,Q,y,col)=>{const v=Q.map(q=>new THREE.Vector2(q[0],q[1]));let t=[];try{t=THREE.ShapeUtils.triangulateShape(v,[])}catch(e){return}const k=G.p.length/3;
      for(const q of Q)G.v(q[0],y,q[1],0,-1,0,col,q[0]/4,q[1]/4);const p=G.p;for(const f of t){const ax=p[(k+f[0])*3],az=p[(k+f[0])*3+2],cy=(p[(k+f[1])*3+2]-az)*(p[(k+f[2])*3]-ax)-(p[(k+f[1])*3]-ax)*(p[(k+f[2])*3+2]-az);if(cy>=0)G.i.push(k+f[0],k+f[2],k+f[1]);else G.i.push(k+f[0],k+f[1],k+f[2])}};
    const shopGlass=new THREE.MeshStandardMaterial({color:C('#27313a'),roughness:.05,metalness:.55,envMapIntensity:1.6,emissive:C('#ffd7a0'),emissiveIntensity:.12});GLASS.patch(shopGlass,{solid:1});
    const railGlass=new THREE.MeshStandardMaterial({color:C('#bcd3da'),roughness:.05,metalness:.2,transparent:true,opacity:.32,side:THREE.DoubleSide,envMapIntensity:1.4,depthWrite:false});GLASS.patch(railGlass,{tint:.16,f0:.1});
    const lidMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.05,envMapIntensity:.8});
    N3.k_glass=shopGlass;N3.k_rail=railGlass;N3.k_lid=lidMat;
    // ---------- Karaso centre
    {const b=BL[1115];if(b&&b.cust&&!b.pit){const P=b.P,y=b.base,G=tb(b.cx,b.cz,'det'),Gg=tb(b.cx,b.cz,'k_glass'),Gr=tb(b.cx,b.cz,'k_rail'),Gl=tb(b.cx,b.cz,'k_lid');
        const S=chaikin(P,2),off=d=>chaikin(inset(S,d),1);
        // v80: the slab, gallery and the white roof follow the rounded outline of the whole building (aerial photo: a rounded slab, no notch)
        const sa_=Q=>{let a=0;for(let i=0;i<Q.length;i++){const p=Q[i],q=Q[(i+1)%Q.length];a+=p[0]*q[1]-q[0]*p[1]}return a};
        const HU=(()=>{const pts=P.slice().sort((a,c)=>a[0]-c[0]||a[1]-c[1]),cr=(o,a,c)=>(a[0]-o[0])*(c[1]-o[1])-(a[1]-o[1])*(c[0]-o[0]),lo=[],up=[];
          for(const p of pts){while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}for(let i=pts.length-1;i>=0;i--){const p=pts[i];while(up.length>1&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}
          let h=lo.slice(0,-1).concat(up.slice(0,-1));if(Math.sign(sa_(h))!==Math.sign(sa_(P)))h.reverse();return chaikin(h,3)})();
        const offH=d=>chaikin(inset(HU,d),1);
        const WOOD=C('#8b5a36'),WOOD2=C('#6f4429'),WHITE2=C('#f4f3ef'),SOFF=C('#e9e7e1'),MET=C('#3b3f43'),STONE=C('#d9d2c3');
        const H1=5.2,S1=.6,H2=10.0,LID=1.3;
        // ground floor: shop glass set back 1.2 m, mullions, wood piers, stone base
        const g0=off(1.2);ring(Gg,g0,y,y+H1,WHITE);ring(G,g0,y-.4,y+.25,STONE);ring(G,off(1.15),y+H1-.6,y+H1,C('#2f3236'));
        for(const q of along(g0,1.9,.6))G.box(q[0]+q[2]*.04,y,q[1]+q[3]*.04,.07,H1,.08,Math.atan2(q[2],q[3]),MET);
        for(const q of along(g0,6.2,2))G.box(q[0]+q[2]*.25,y,q[1]+q[3]*.25,.9,H1,.5,Math.atan2(q[2],q[3]),WOOD);
        // first-floor slab (white edge band, soffit, floor) + glass balustrade with steel handrail
        const f1=offH(-1.7);ring(Gl,f1,y+H1,y+H1+S1,WHITE2);capDown(Gl,f1,y+H1,SOFF);cap(Gl,f1,y+H1+S1,C('#cfc8ba'),3);
        const f1r=offH(-1.6);ring(Gr,f1r,y+H1+S1,y+H1+S1+1.1,WHITE);ring(G,f1r,y+H1+S1+1.08,y+H1+S1+1.16,MET);
        for(const q of along(f1r,1.5,.3))G.box(q[0],y+H1+S1,q[1],.05,1.12,.05,0,MET);
        // upper floor: shop glass set back 1.8 m, wood piers, dark fascia
        const g1=off(1.8),y1=y+H1+S1;ring(Gg,g1,y1,y+H2,WHITE);ring(G,off(1.75),y+H2-.55,y+H2,C('#2f3236'));
        for(const q of along(g1,1.9,.4))G.box(q[0]+q[2]*.04,y1,q[1]+q[3]*.04,.07,H2-H1-S1,.08,Math.atan2(q[2],q[3]),MET);
        for(const q of along(g1,7.5,3))G.box(q[0]+q[2]*.25,y1,q[1]+q[3]*.25,1.1,H2-H1-S1,.5,Math.atan2(q[2],q[3]),WOOD2);
        // round wood columns carrying the roof, standing in front of the slab edge
        const cols=along(offH(-1.0),7.2,3).map(q=>[q[0],q[1]]);
        // the saucer roof: thick lens-shaped white edge, soffit, top
        const l0=offH(-3.4),lm=offH(-3.85),lt=offH(-3.3);ring(Gl,l0,y+H2,y+H2+LID*.5,WHITE2,lm);ring(Gl,lm,y+H2+LID*.5,y+H2+LID,WHITE2,lt);
        capDown(Gl,l0,y+H2,SOFF);cap(Gl,lt,y+H2+LID,C('#dedad2'),4);
        // lid top: low parapet and rooftop plant
        const lp=offH(-3.0);ring(Gl,lp,y+H2+LID,y+H2+LID+.35,WHITE2);
        // rooftop solar arrays (dark blue panels in rows, as on the aerial photo)
        {const r=minRect(P),ca=Math.cos(r.ang),sa=Math.sin(r.ang),IN=offH(1.5),PV=C('#1f2a3d'),FR=C('#9aa1a6');let np=0;
          for(let v=-r.d/2-3;v<=r.d/2+3;v+=1.25){const row=Math.round((v+r.d)/1.25);if(row%4===3)continue;for(let u=-r.w/2-3;u<=r.w/2+3;u+=1.8){const x=r.cx+u*ca-v*sa,z=r.cz+u*sa+v*ca;
            if(!pip(IN,x,z)||Math.hypot(x-r.cx,z-r.cz)<6)continue;Gl.box(x,y+H2+LID+.22,z,1.7,.06,1.05,-r.ang,PV);Gl.box(x,y+H2+LID,z,.1,.24,.1,-r.ang,FR);np++}}
          console.log('EY karaso PV',np)}
        {const r=minRect(P),ca=Math.cos(r.ang),sa=Math.sin(r.ang);for(const[u,v]of[[0,0]]){const x=r.cx+u*r.w*ca-v*r.d*sa,z=r.cz+u*r.w*sa+v*r.d*ca;G.box(x,y+H2+LID,z,3.2,1.4,2,-r.ang,C('#b9bcbe'))}}
        // downlights in the soffits
        const DL=[];for(const q of along(chaikin(inset(S,-2.3),1),2.4,0))DL.push([q[0],y+H2-.03,q[1]]);for(const q of along(chaikin(inset(S,-.6),1),2.6,1))DL.push([q[0],y+H1-.03,q[1]]);
        // outdoor stair to the gallery on the longest edge that is not the entrance
        let best=-1,bl=0;for(let i=0;i<P.length;i++){if(i===b.de)continue;const a=P[i],c=P[(i+1)%P.length],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L>bl){bl=L;best=i}}
        if(best>=0&&bl>12){const a=P[best],c=P[(best+1)%P.length],dx=(c[0]-a[0])/bl,dz=(c[1]-a[1])/bl,[nx,nz]=outN(a,c),ry=Math.atan2(dx,dz),n=Math.round((H1+S1)/.17),run=n*.28,w=2.2,
            t0=bl*.5-run/2,ox=a[0]+nx*(2.9),oz=a[1]+nz*(2.9);
          for(let k=0;k<n;k++){const t=t0+k*.28,x=ox+dx*t,z=oz+dz*t,yy=y-.1+k*.17;G.box(x,yy,z,w,.2,.3,ry+PI/2,C('#cfc8bb'))}
          for(const s of[-1,1]){const sx=s*(w/2+.03)*nx,sz=s*(w/2+.03)*nz;for(let k=0;k<n;k+=2){const t=t0+k*.28+.14,x=ox+dx*t+sx,z=oz+dz*t+sz;Gr.box(x,y+k*.17,z,.56,1.0,.03,ry,WHITE)}}
          const xe=ox+dx*(t0+run),ze=oz+dz*(t0+run);G.box(xe+dx*1,y,ze+dz*1,w,H1+S1-.05,2,ry+PI/2,C('#e9e6df'))}
        // collision-free decoration done; columns + downlights instanced
        const colG=merge([{g:new THREE.CylinderGeometry(.28,.28,H2-.02,14),m:T_(0,(H2-.02)/2,0),c:C('#8b5a36')},{g:new THREE.CylinderGeometry(.36,.36,.25,14),m:T_(0,.12,0),c:C('#d9d2c3')}]);
        const ci=inst(colG,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6}),cols,o=>T_(o[0],y,o[1]),true);ci.userData.ey=1;
        const dl=new THREE.CylinderGeometry(.12,.12,.04,8);const di=inst(dl,new THREE.MeshStandardMaterial({color:C('#fff2d8'),emissive:C('#fff0d0'),emissiveIntensity:1.6,roughness:.4}),DL,o=>T_(o[0],o[1],o[2]),false);di.userData.ey=1;N3.k_dl=di.material;
        console.log('EY karaso centre: columns',cols.length,'downlights',DL.length)}}
/*@include src/karaso2.js*//*@include src/eystrip.js*/
    // ---------- American school: round hall dome + sand roofs
    {const b=BL[66];if(b&&b.top){const R=b.P.reduce((m,q)=>Math.max(m,Math.hypot(q[0]-b.cx,q[1]-b.cz)),0),RE=R+2.2,rise=Math.max(4,R*.22),y=b.top,G=tb(b.cx,b.cz,'roofF'),Gd=tb(b.cx,b.cz,'det');
        const SAND=C('#d7c6a3'),NS=48,NR=9,r0=2.4,k0=G.p.length/3;
        for(let j=0;j<=NR;j++){const t=j/NR,r=RE+(r0-RE)*t,h=rise*(1-Math.pow(r/RE,1.7))+.1;
          for(let i=0;i<=NS;i++){const a=i/NS*PI*2,ca=Math.cos(a),sa=Math.sin(a),sl=rise*1.7*Math.pow(r/RE,.7)/RE;const nl=Math.hypot(sl,1);G.v(b.cx+ca*r,y+h,b.cz+sa*r,ca*sl/nl,1/nl,sa*sl/nl,SAND,a*RE/3,(RE-r)/2.2)}}
        for(let j=0;j<NR;j++)for(let i=0;i<NS;i++){const A=k0+j*(NS+1)+i,Bq=A+1,Cq=A+NS+1,Dq=Cq+1;G.i.push(A,Cq,Bq,Bq,Cq,Dq)}
        // check winding: up-facing normal must face the camera from above
        {const p=G.p,ax=p[k0*3],az=p[k0*3+2],bx=p[(k0+NS+1)*3],bz=p[(k0+NS+1)*3+2],cx_=p[(k0+1)*3],cz_=p[(k0+1)*3+2];if((bz-az)*(cx_-ax)-(bx-ax)*(cz_-az)<0){const n=G.i.length;for(let q=n-NR*NS*6;q<n;q+=3){const t=G.i[q+1];G.i[q+1]=G.i[q+2];G.i[q+2]=t}}}
        const yt=y+rise*(1-Math.pow(r0/RE,1.7))+.1;
        {const Q=[];for(let i=0;i<NS;i++){const a=i/NS*PI*2;Q.push([b.cx+Math.cos(a)*r0,b.cz+Math.sin(a)*r0])}ring(Gd,Q,yt,yt+.7,C('#e8e1d0'));cap(tb(b.cx,b.cz,'k_glass'),Q,yt+.7,WHITE,4);
          const Qe=[];for(let i=0;i<NS;i++){const a=i/NS*PI*2;Qe.push([b.cx+Math.cos(a)*RE,b.cz+Math.sin(a)*RE])}ring(Gd,Qe,y-.05,y+.12,C('#c9b893'));capDown(Gd,Qe,y-.04,C('#e6dccb'));
          const Qw=[];for(let i=0;i<NS;i++){const a=i/NS*PI*2;Qw.push([b.cx+Math.cos(a)*(R+.05),b.cz+Math.sin(a)*(R+.05)])}ring(tb(b.cx,b.cz,'k_glass'),Qw,y-1.7,y-.15,WHITE)}
        console.log('EY AIS dome R',R.toFixed(1),'rise',rise.toFixed(1))}}
    // ---------- roundabout on דרך רבין by the American school
    {const cx=3257.5+EYSH[0],cz=-422.5+EYSH[1];let rmin=1e9;for(const R_ of ROADS){if(!DRIVE.has(R_.cls))continue;for(const q of R_.P){const d=Math.hypot(q[0]-cx,q[1]-cz);if(d<45)rmin=Math.min(rmin,d-R_.w/2)}}
      if(rmin>6&&rmin<40){const ri=rmin-.6,y=meshY(cx,cz)+.12,G=tb(cx,cz,'det'),N=64,circ=r=>{const Q=[];for(let i=0;i<N;i++){const a=i/N*PI*2;Q.push([cx+Math.cos(a)*r,cz+Math.sin(a)*r])}return Q};
        const ann=(r0,r1,yy,col)=>{const k=G.p.length/3;for(let i=0;i<=N;i++){const a=i/N*PI*2,c=Math.cos(a),s=Math.sin(a),o=yy-y+.1;/* v123: follow the sloping ground (the flat disc sank into the terrain on the high side) */G.v(cx+c*r0,Math.max(yy,meshY0(cx+c*r0,cz+s*r0)+o),cz+s*r0,0,1,0,col);G.v(cx+c*r1,Math.max(yy,meshY0(cx+c*r1,cz+s*r1)+o),cz+s*r1,0,1,0,col)}for(let i=0;i<N;i++){const A=k+i*2;G.tri(A,A+1,A+2);G.tri(A+1,A+3,A+2)}};
        // curb: alternating red / white blocks
        for(let i=0;i<N;i++){const a=(i+.5)/N*PI*2;G.box(cx+Math.cos(a)*ri,Math.max(y,meshY0(cx+Math.cos(a)*ri,cz+Math.sin(a)*ri)+.1)-.25,cz+Math.sin(a)*ri,2*PI*ri/N+.02,.42,.3,-a+PI/2,i%2?C('#c8302a'):C('#f1efe9'))}
        const GR=C('#3a4a28'),GR2=C('#40512c'),MUL=C('#4f3526'),MUL2=C('#3f2e22');
        ann(0,ri-.15,y+.02,GR);ann(ri*.78,ri*.88,y+.05,MUL);ann(ri*.52,ri*.62,y+.06,MUL2);ann(ri*.3,ri*.38,y+.07,MUL);
        // mound in the centre
        {const k=G.p.length/3,M=6,mr=ri*.28,mh=1.1;for(let j=0;j<=M;j++){const t=j/M,r=mr*(1-t),h=mh*Math.sin(t*PI/2);for(let i=0;i<=N;i++){const a=i/N*PI*2;G.v(cx+Math.cos(a)*r,y+.08+h,cz+Math.sin(a)*r,Math.cos(a)*.5,1,Math.sin(a)*.5,j%2?GR:GR2)}}
          for(let j=0;j<M;j++)for(let i=0;i<N;i++){const A=k+j*(N+1)+i;G.tri(A,A+N+1,A+1);G.tri(A+1,A+N+1,A+N+2)}}
        // sculpture: stone plinth and three tilted steel blades
        G.box(cx,y+.9,cz,2.4,.6,2.4,PI/4,C('#d3cab8'));
        // v112: collision (kerb ring: cars bump, walkers step up; the plinth + blades are solid) and the island ground (lawn + mound) for groundY
        {const nk=Math.round(2*PI*(ri-.4)/.9);for(let i=0;i<nk;i++){const a=i/nk*PI*2,kx=cx+Math.cos(a)*(ri-.4),kz=cz+Math.sin(a)*(ri-.4);solidCirc(kx,kz,.5,meshY0(kx,kz)+.16)}
          solidCirc(cx,cz,1.55,y+6);const mr=ri*.28;rbAdd(cx,cz,ri+.15,(x,z,d)=>{if(d<mr)return y+.08+1.1*Math.sin((1-d/mr)*PI/2);return y+.04})}const ST=C('#c9ced2');for(let k=0;k<3;k++){const a=k*PI*2/3;G.box(cx+Math.cos(a)*.35,y+1.45,cz+Math.sin(a)*.35,.18,4.2-k*.7,.9,-a,ST)}
        // the real island has no palms or trees: clear the generic ones
        for(const L of[palms,trees])for(let i=L.length-1;i>=0;i--){const q=L[i];if(Math.hypot(q[0]-cx,q[1]-cz)<ri+.5)L.splice(i,1)}
        // shrubs and flower rings
        for(let i=0;i<40;i++){const a=i/40*PI*2;bushes.push([cx+Math.cos(a)*ri*.83,y+.3,cz+Math.sin(a)*ri*.83,.55+hs(i,3)*.2])}
        for(let i=0;i<30;i++){const a=(i+.5)/30*PI*2;bushes.push([cx+Math.cos(a)*ri*.57,y+.25,cz+Math.sin(a)*ri*.57,.4])}
        for(let i=0;i<44;i++){const a=i/44*PI*2;if(i%2===0){const FP=window.__FLP=window.__FLP||{};(FP.bedv=FP.bedv||[]).push([cx+Math.cos(a)*ri*.34,y+.03,cz+Math.sin(a)*ri*.34,Math.atan2(-Math.cos(a),-Math.sin(a)),.9,2])}}
        console.log('EY roundabout r',ri.toFixed(1))}}
    console.log('EY landmarks v66',Math.round(performance.now()-T0),'ms')}
