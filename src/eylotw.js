    // v123: garden walls close round every plot (Amit: "all the fences of the same house connected, nothing floating").
    // EYLOT (tools/evenyehuda/lots.py) = the boundary lines of each building's plot: kind 0 front (on the sidewalk / street),
    // 1 shared side/rear between two plots (written once), 2 rear on open land; the parts inside footprints are cut away, so
    // a side wall runs from the front wall to the house wall. Front walls keep the street-photo / walk / bus labels (kvLab)
    // and the lot's own type; sides and rears get a neighbour wall (plaster block, stone, hedge, slats). Bays span each
    // straight edge exactly (+ overlap at the corners) with a pillar on every corner, so runs never end in mid-air.
    // The street-run loop below skips everything within 2.6 m of a plot front wall (LOTN).
    const LOTN=new Map(),lnk=(x,z)=>Math.floor(x/3)*100000+Math.floor(z/3);
    const lotNear=(x,z)=>{for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){const L=LOTN.get(lnk(x+a*3,z+c*3));if(L)for(let k=0;k<L.length;k+=2){const ex=L[k]-x,ez=L[k+1]-z;if(ex*ex+ez*ez<6.8)return true}}return false};
    // v158: no garden wall crosses a playground floor, court, skate park, pump track or the amphitheatre
    const PLAYP=[];for(const S of EYPRK.S){for(const q of S.s)PLAYP.push(q[1]);if(S.open)PLAYP.push(S.open);if(S.v)PLAYP.push(S.v)}for(const k of['beach','skate','tent','pump'])PLAYP.push(EYPRK.X[k]);PLAYP.push(EYPRK.X.pond.p);
    for(const q of EYPRK.C){const c=Math.cos(q[5]),s=Math.sin(q[5]),w=q[3]/2-.4,d=q[4]/2-.4;PLAYP.push([[-w,-d],[w,-d],[w,d],[-w,d]].map(p=>[q[1]+p[0]*c-p[1]*s,q[2]+p[0]*s+p[1]*c]))}
    const PLB=PLAYP.map(bbox),AM=EYPRK.X.amph,inPlay=(x,z)=>{const r=Math.hypot(x-AM.c[0],z-AM.c[1]);if(r<AM.sr+1)return true;if(r<AM.r[1]+1){const a=Math.atan2(z-AM.c[1],x-AM.c[0]);if(a>AM.a[0]-.08&&a<AM.a[1]+.08)return true}
      for(let i=0;i<PLB.length;i++){const b=PLB[i];if(x>b[0]&&x<b[1]&&z>b[2]&&z<b[3]&&pip(PLAYP[i],x,z))return true}return false};
/*@include src/eywallgeo.js*/
    if(typeof EYLOT!=='undefined'&&!ULTRA&&!window.__MIN){
      const BI=new Map();for(const b of BL)BI.set(b.i,b);
      const res=b=>b&&b.i!==2824/* a small hut in a public garden */&&!(HADO[b.i]&&HADO[b.i].skip)&&(b.k==='house'||b.k==='apartments'||b.k==='kindergarten')&&!EYBIZB.has(b.i);
      // neighbour walls (sides / rears): plaster block walls most, then stone, hedges, stone + rail, slat fences
      const SGT=[{w:'P',h:1.6,cap:1},{w:'P',h:1.35,cap:1},{w:'S',h:1.45,cap:1},{hedge:2},{w:'S',h:.55,cap:1,rail:1.0},{w:'P',h:.45,slat:1.25,wood:1},{w:'P',h:1.8,cap:1}],SGW=[.3,.2,.14,.12,.1,.08,.06];
      // v126: rear boundaries on open land are fences (welded mesh x2, bar fence) more often than block walls
      const RGT=[18,18,19,20,20,0];
      const sgPick=h=>{let a=0;for(let k=0;k<SGW.length;k++){a+=SGW[k];if(h<a)return k}return 0};
      const lotT=new Map(),tyOf=b=>{let t=lotT.get(b.i);if(!t){const h2=hs(b.i*.29,b.i*1.7);t={typ:Math.floor(hs(b.i*.731,b.i*.173)*NGT0),cW:PLC[Math.floor(h2*PLC.length)],cS:STC[Math.floor(h2*7)%STC.length],side:sgPick(hs(b.i*1.31,b.i*.57)),rear:Math.floor(hs(b.i*.47,b.i*2.3)*RGT.length),h2};lotT.set(b.i,t)}return t};
      const rcol=(T,h2)=>T.rcol?C(T.rcol):T.wood?WDC[Math.floor(h2*11)%WDC.length]:T.slat?ALC[Math.floor(h2*13)%ALC.length]:RLC[Math.floor(h2*17)%RLC.length];
      const BAY=LITE?4.4:3.0;let nL=0,nLF=0,nLG=0;
      // the front gate of each plot: the point of its front lines nearest to the house door
      const GP=new Map();
      EYLOT.L.forEach((e,li)=>{if(e[0]!==0)return;const o=BI.get(e[1]);if(!res(o))return;const P=dec(e[3]);for(let i=0;i<P.length-1;i++){const a=P[i],c=P[i+1],r=segD(o.door[0],o.door[1],a,c);if(r[0]<28&&(!GP.has(o.i)||r[0]<GP.get(o.i).d))GP.set(o.i,{d:r[0],li,i,x:r[1],z:r[2]})}});
      EYLOT.L.forEach((e,li)=>{const kind=e[0];let o=BI.get(e[1]);const o2=e[2]>=0?BI.get(e[2]):null;if(!res(o)){if(kind===1&&res(o2))o=o2;else return}
        const P=dec(e[3]);if(P.length<2)return;{const m=P[P.length>>1];if(!inTown(m[0],m[1]))return}
        const t=tyOf(o),front=kind===0;let segN=0,pdx=0,pdz=0;
        for(let i=0;i<P.length-1;i++){const a=P[i],c=P[i+1],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<.2)continue;const dx=(c[0]-a[0])/L,dz=(c[1]-a[1])/L;let nx=-dz,nz=dx;
          if(front){const mx=(a[0]+c[0])/2,mz=(a[1]+c[1])/2;let sA=0,sB=0;for(const e2 of[.8,1.4,2.2]){if(mask(mx+nx*e2,mz+nz*e2)&3)sA++;if(mask(mx-nx*e2,mz-nz*e2)&3)sB++}if(sA>sB){nx=-nx;nz=-nz}}
          const soft=dx*pdx+dz*pdz>.87;pdx=dx;pdz=dz;const n=Math.max(1,Math.ceil(L/(front?BAY:BAY*1.7))),bl=L/n,sg=(nx*-dz+nz*dx)<0?-1:1,LNO=(p,r)=>{if(!p||!r)return null;const X=r[0]-p[0],Z=r[1]-p[1],l=Math.hypot(X,Z);return l<.2?null:[-Z/l*sg,X/l*sg]},
            mA=mitre([nx,nz],LNO(P[i-1],a)),mB=mitre([nx,nz],LNO(c,P[i+2])),SS=[],LV=[];for(let k=0;k<=n;k++){const m=k===0?mA:k===n?mB:[nx,nz];SS.push(bl*k);LV.push(lvl(a[0]+dx*bl*k,a[1]+dz*bl*k,m[0],m[1],front))}const YY=prof(SS,LV.map(v=>Math.max(v[0],v[1])));const g=GP.get(o.i),gate=front&&g&&g.li===li&&g.i===i&&!HADIN(g.x,g.z);
          for(let k=0;k<n;k++){const ax=a[0]+dx*bl*k,az=a[1]+dz*bl*k,bx=ax+dx*bl,bz=az+dz*bl,x=(ax+bx)/2,z=(az+bz)/2;
            let T,cW=t.cW,cS=t.cS,cR;
            if(front&&IRIN(x,z)){segN=0;continue}if(front){const lab=kvLab(x,z,dx,dz);if(lab==='O'){segN=0;continue}T=GT[lab?GTC[lab]:t.typ];
              for(let q=0;q<bl;q+=1)(LOTN.get(lnk(ax+dx*q,az+dz*q))||LOTN.set(lnk(ax+dx*q,az+dz*q),[]).get(lnk(ax+dx*q,az+dz*q))).push(ax+dx*q,az+dz*q);
              if(T.col)cW=C(T.col)}
            else T=IRIN(x,z)?GT[23]:kind===2?GT[RGT[t.rear]]:SGT[t.side];
            cR=rcol(T,t.h2);
            const ry=Math.atan2(nx,nz),gs=gate?(g.x-a[0])*dx+(g.z-a[1])*dz:-1;
            if(gate&&gs>=bl*k-.01&&gs<=bl*(k+1)+.01){// the gate: 1.5 m opening with stone pillars and a rail leaf swung open into the yard, path to the door
              const gs2=Math.max(.95,Math.min(L-.95,gs)),gx=a[0]+dx*gs2,gz=a[1]+dz*gs2,y=meshY(gx,gz)+.15,G=tb(gx,gz,'gwS');GATED.add(o);(window.__EYGATE=window.__EYGATE||[]).push(gx,gz);nLG++;
              const e1x=gx-dx*.93,e1z=gz-dz*.93,e2x=gx+dx*.93,e2z=gz+dz*.93;
              const yg=t=>{const w=Math.max(0,Math.min(1,(t-bl*k)/bl));return YY[k]+(YY[k+1]-YY[k])*w},y1=yg(gs2-.93),y2=yg(gs2+.93),lo=Math.min(LV[k][0],LV[k+1][0]);
              if(gs2-.93>bl*k+.05)piece(T,ax,az,e1x,e1z,nx,nz,front,cW,cS,cR,{ya:YY[k],yb:y1,sa:LV[k][0],sb:lo,m0:k===0?mA:0});if(gs2+.93<bl*(k+1)-.05)piece(T,e2x,e2z,bx,bz,nx,nz,front,cW,cS,cR,{ya:y2,yb:YY[k+1],sa:lo,sb:LV[k+1][0],m1:k===n-1?mB:0});
              // both gate pillars the same height, of the wall's own material and as high as the wall
              const GTT=T.hedge===2||T.mesh||T.terr?{w:'S',h:1.5}:T,yT=Math.max(y,y1,y2);let hung=0;for(const s of[-1,1]){const px=gx+dx*s*.93,pz=gz+dz*s*.93;if(inPv(px,pz)||onAs(px,pz,px,pz))continue;if(!pillar(GTT,px,pz,ry,cW,cS,cR,yT,lo,1.5))continue;hung|=s<0?1:2;bayTag(obb(px,pz,Math.atan2(dz,dx),.2,.2,yT+1.6,y-1),yT+1.6,y,{w:'S'},STC[0])}
              {const ys2=meshY0(gx-nx*.35,gz-nz*.35)+.02,yl2=meshY(gx+nx*.6,gz+nz*.6),dh=yl2-ys2;if(dh>.14&&!(mask(gx+nx*.6,gz+nz*.6)&3)){const ns=Math.min(6,Math.ceil(dh/.17)),rs=dh/ns;for(let q=0;q<ns;q++)G.box(gx-nx*(q*.3-.15),ys2-.2,gz-nz*(q*.3-.15),1.4,dh-q*rs+.2,.3,ry,STC[1])}}
              if(hung){const e_=hung&1?1:-1,hx=gx-dx*.75*e_,hz=gz-dz*.75*e_,ox=dx*.34*e_+nx*.94,oz=dz*.34*e_+nz*.94;panel('rail',hx,hz,hx+ox*1.46,hz+oz*1.46,y+.05,1.35,cR,1.2);const q9=Math.atan2(ox,oz),D=tb(gx,gz,'det');for(const w of[.02,1.44])D.box(hx+ox*w,y+.05,hz+oz*w,.045,1.36,.045,q9,cR);for(const hh of[.3,1.15])D.box(hx-dx*.03*e_,y+hh,hz-dz*.03*e_,.1,.05,.03,ry,cR)}
              {const tx=o.door[0],tz=o.door[1],Lp=Math.hypot(tx-gx,tz-gz);if(Lp>1&&Lp<28){const PP=tb(gx,gz,'gpath'),pc=C(pk(['#d8d4cc','#cfc9bf','#e0dcd4','#c9c2b6'])),kc=Lp*.42,dn=[o.door[2]||0,o.door[3]||0],dl=Math.hypot(dn[0],dn[1])||1,s1=(dn[0]*(gx-tx)+dn[1]*(gz-tz))<0?-1:1,s0=(nx*(tx-gx)+nz*(tz-gz))<0?-1:1;
                // v152: the path leaves the gate and meets the door square on and bends softly in between (no kink)
                const B=[[gx,gz],[gx+nx*s0*kc,gz+nz*s0*kc],[tx+dn[0]/dl*s1*kc,tz+dn[1]/dl*s1*kc],[tx,tz]],np=Math.max(3,Math.min(16,Math.ceil(Lp/.9)));let pv=null;
                for(let q=0;q<=np;q++){const w=q/np,v=1-w,X=v*v*v*B[0][0]+3*v*v*w*B[1][0]+3*v*w*w*B[2][0]+w*w*w*B[3][0],Z=v*v*v*B[0][1]+3*v*v*w*B[1][1]+3*v*w*w*B[2][1]+w*w*w*B[3][1];let ex=3*v*v*(B[1][0]-B[0][0])+6*v*w*(B[2][0]-B[1][0])+3*w*w*(B[3][0]-B[2][0]),ez=3*v*v*(B[1][1]-B[0][1])+6*v*w*(B[2][1]-B[1][1])+3*w*w*(B[3][1]-B[2][1]);const el=Math.hypot(ex,ez)||1;ex/=el;ez/=el;
                  const wd=.7+.35*Math.pow(1-Math.min(1,Math.min(w,1-w)*Lp/1.1),2),y2=Math.max(meshY(X,Z),__EYAP(X,Z))+.1,c={x:X,z:Z,px:-ez*wd,pz:ex*wd,y:y2,s:pv?pv.s+Math.hypot(X-pv.x,Z-pv.z):0,w:wd};
                  (window.__EYGP=window.__EYGP||[]).push(X,Z);if(pv)PP.quad([pv.x-pv.px,pv.y,pv.z-pv.pz],[c.x-c.px,c.y,c.z-c.pz],[c.x+c.px,c.y,c.z+c.pz],[pv.x+pv.px,pv.y,pv.z+pv.pz],0,1,0,pc,[.58-pv.w/1.2,pv.s/1.2,.58-c.w/1.2,c.s/1.2,.58+c.w/1.2,c.s/1.2,.58+pv.w/1.2,pv.s/1.2]);pv=c}}}
              segN=0;continue}
            piece(T,ax,az,bx,bz,nx,nz,front,cW,cS,cR,{ya:YY[k],yb:YY[k+1],sa:LV[k][0],sb:LV[k+1][0],m0:k===0?mA:0,m1:k===n-1?mB:0});nL++;if(front)nLF++;if(IRIN(x,z))(window.__IRW=window.__IRW||[]).push([front?1:0,Math.round(x),Math.round(z)]);
            if(segN===0||(k===0&&!soft)||(segN%3===0&&(T.cap||T.slat)))pillar(T,ax,az,ry,cW,cS,cR,YY[k],LV[k][0]);segN++}
          if(i===P.length-2){const T=front?GT[t.typ]:IRIN(c[0],c[1])?GT[23]:kind===2?GT[RGT[t.rear]]:SGT[t.side];pillar(T,c[0],c[1],Math.atan2(nx,nz),t.cW,t.cS,rcol(T,t.h2),YY[n],LV[n][0])}}});
      for(const q of EYWALLX){const T=GT[GTC[q[0]]],L=Math.hypot(q[3]-q[1],q[4]-q[2]),dx=(q[3]-q[1])/L,dz=(q[4]-q[2])/L,r=nearRoad((q[1]+q[3])/2,(q[2]+q[4])/2,30,R=>DRIVE.has(R.cls));let nx=-dz,nz=dx;if(r&&((q[1]+q[3])/2-r.x)*nx+((q[2]+q[4])/2-r.z)*nz<0){nx=-nx;nz=-nz}
        const n=Math.max(1,Math.round(L/2.4));for(let k=0;k<n;k++)piece(T,q[1]+dx*L*k/n,q[2]+dz*L*k/n,q[1]+dx*L*(k+1)/n,q[2]+dz*L*(k+1)/n,nx,nz,true,T.col?C(T.col):PLC[0],T.col?C(T.col):STC[0],RLC[0])}
      console.log('EY plot walls',nL,'front',nLF,'gates',nLG,'skipped on paving',nPv);window.__EYPV=nPv}
