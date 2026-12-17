  // ---------------------------------------------------------------- v93: קניון ההדרים (B1267) from the street, after Amit's photos from the bus on רחוב ההדרים.
  //  The mall stands on a raised podium: towards the falling streets a red-brown brick retaining wall with a concrete coping, planters and a
  //  steel railing; a terrace at the mall's floor level runs round it; a brick-cheeked stair climbs along the wall on the east side, broad steps
  //  lead up to each entrance (cream cantilever canopy on grey/white striped columns, yellow downlights: mallx.js). The mall itself: brick
  //  ground floor with the red "לב אבן יהודה" cinema sign and posters, a cream slab band, the cream upper floor with small square windows,
  //  a grey coping and a flat roof with plant and the atrium's glass pyramid. The terrace and stairs are walkable (`__MALLGY` in groundY).
  {const b=BL[1267];if(b&&b.cust===2)try{const T0=performance.now();
    const P=b.P,n=P.length,base=b.base,top=b.top,K=(nm)=>tb(b.cx,b.cz,nm);
    // ---------- brick (2 m x 2 m tile): 0.25 m bricks, 0.1 m courses, dark mortar, stains
    if(!N3.m_brick){const W=512,c=cvs(W),g=c.getContext('2d');let s=7;const r=()=>{s=(s*16807)%2147483647;return s/2147483647};
      g.fillStyle='#5b4c44';g.fillRect(0,0,W,W);const ch=W/20,bw=W/8,PAL=['#8d4632','#9b5039','#7e3f2e','#a3583f','#874433','#94492f','#76402f'];
      const H=cvs(W),gh=H.getContext('2d');gh.fillStyle='#000';gh.fillRect(0,0,W,W);
      for(let y=0;y<20;y++){const off=(y%2)*bw/2;for(let x=-1;x<9;x++){const x0=x*bw+off+2,y0=y*ch+2,w=bw-4,h=ch-4;g.fillStyle=PAL[Math.floor(r()*PAL.length)];g.fillRect(x0,y0,w,h);
          for(let k=0;k<26;k++){g.fillStyle=`rgba(${r()<.5?40:200},${r()<.5?25:150},${r()<.5?20:120},${r()*.18})`;g.fillRect(x0+r()*w,y0+r()*h,1+r()*3,1+r()*2)}
          gh.fillStyle=`rgb(${190+r()*50|0},${190+r()*50|0},${190+r()*50|0})`;gh.fillRect(x0,y0,w,h)}}
      for(let k=0;k<5;k++){const x=r()*W,gr=g.createLinearGradient(0,0,0,W);gr.addColorStop(0,'rgba(30,20,15,0)');gr.addColorStop(.6,'rgba(30,20,15,.16)');gr.addColorStop(1,'rgba(30,20,15,.3)');g.fillStyle=gr;g.fillRect(x,0,20+r()*50,W)}
      const d=gh.getImageData(0,0,W,W).data,o=cvs(W),go=o.getContext('2d'),im=go.createImageData(W,W),q=im.data,hh=(x,y)=>d[(((y+W)%W)*W+((x+W)%W))*4]/255;
      for(let y=0;y<W;y++)for(let x=0;x<W;x++){const dx=(hh(x+1,y)-hh(x-1,y))*2.2,dy=(hh(x,y+1)-hh(x,y-1))*2.2,l=Math.hypot(dx,dy,1),k=(y*W+x)*4;q[k]=(-dx/l*.5+.5)*255;q[k+1]=(dy/l*.5+.5)*255;q[k+2]=(1/l*.5+.5)*255;q[k+3]=255}
      go.putImageData(im,0,0);const t=new THREE.CanvasTexture(c),tn=new THREE.CanvasTexture(o);for(const x of[t,tn]){x.wrapS=x.wrapT=THREE.RepeatWrapping;x.anisotropy=8}t.encoding=THREE.sRGBEncoding;
      N3.m_brick=new THREE.MeshStandardMaterial({map:t,normalMap:tn,normalScale:new THREE.Vector2(.9,.9),vertexColors:true,roughness:.9,envMapIntensity:.3});
      N3.m_det=detMat;N3.m_dl=new THREE.MeshStandardMaterial({color:C('#fff1c4'),emissive:C('#ffcf5a'),emissiveIntensity:1.4,roughness:.4})}
    const BR=K('m_brick'),BRW=WHITE;
    const bq=(a,c_,y0a,y0c,y1,nx,nz,uo)=>{const L=Math.hypot(c_[0]-a[0],c_[1]-a[1]),u0=(uo||0)/1.5,u1=u0+L/1.5;BR.quad([a[0],y0a,a[1]],[c_[0],y0c,c_[1]],[c_[0],y1,c_[1]],[a[0],y1,a[1]],nx,0,nz,BRW,[u0,y0a/1.5,u1,y0c/1.5,u1,y1/1.5,u0,y1/1.5])};
    const CREAM=C('#e6dab8'),BAND=C('#ece3c8'),COP=C('#a9a7a1'),CONC=C('#9e9b94'),MET=C('#5d6266'),STP=C('#d6cfbf');
    const cyl=(G,x,y,z,r,h,col,seg)=>{seg=seg||12;for(let i=0;i<seg;i++){const a0=i/seg*PI*2,a1=(i+1)/seg*PI*2,m=(a0+a1)/2;G.quad([x+Math.sin(a0)*r,y,z+Math.cos(a0)*r],[x+Math.sin(a1)*r,y,z+Math.cos(a1)*r],[x+Math.sin(a1)*r,y+h,z+Math.cos(a1)*r],[x+Math.sin(a0)*r,y+h,z+Math.cos(a0)*r],Math.sin(m),0,Math.cos(m),col)}};
    // ---------- the mall's own walls
    const Gd=K('m_det'),EH=[];
    for(let i=0;i<n;i++){const a=P[i],c_=P[(i+1)%n],L=Math.hypot(c_[0]-a[0],c_[1]-a[1]);if(L<.05)continue;const[nx,nz]=outN(a,c_),ry=Math.atan2(nx,nz),tx=(c_[0]-a[0])/L,tz=(c_[1]-a[1])/L;EH.push({i,a,c:c_,L,nx,nz,tx,tz,ry});
      bq(a,c_,b.gnd-.4,b.gnd-.4,base+4.4,nx,nz);
      const mx=(a[0]+c_[0])/2,mz=(a[1]+c_[1])/2;
      Gd.box(mx+nx*.12,base+4.4,mz+nz*.12,L+.24,.5,.24,ry,BAND);
      Gd.quad([a[0],base+4.9,a[1]],[c_[0],base+4.9,c_[1]],[c_[0],top+.6,c_[1]],[a[0],top+.6,a[1]],nx,0,nz,CREAM);
      Gd.box(mx-nx*.1,top+.6,mz-nz*.1,L+.2,.18,.44,ry,COP);
      // small square windows in the cream upper floor
      if(L>5){const k=Math.max(1,Math.floor((L-2)/2.8)),sp=L/k;for(let j=0;j<k;j++){const u=sp*(j+.5),x=a[0]+tx*u+nx*.02,z=a[1]+tz*u+nz*.02,y=base+4.9+(top-base-4.9)*.42;
          Gd.box(x,y-.06,z,1.06,1.06,.1,ry,C('#d9cfb3'));K('k_glass').box(x+nx*.04,y,z+nz*.04,.86,.86,.06,ry,WHITE)}}}
    cap(K('roofF'),inset(P,.2),top+.02,C('#bdb8ae'),4);
    {const I=inset(P,.2);for(let i=0;i<n;i++){const a=I[i],c_=I[(i+1)%n],[nx,nz]=outN(a,c_);Gd.quad([c_[0],top,c_[1]],[a[0],top,a[1]],[a[0],top+.6,a[1]],[c_[0],top+.6,c_[1]],-nx,0,-nz,CREAM)}}
    // roof: plant, ducts and the atrium's glass pyramid
    {const MC=window.__MALL2;let ux=b.dn[0],uz=b.dn[1];const rr=b.rect||null;
      for(const[du,dv,w,h,d]of[[-9,-6,3.2,1.6,2.2],[-5,-8,2.4,1.3,1.6],[9,-5,3.6,1.8,2.4],[6,7,2.2,1.2,1.8],[-8,6,2.8,1.4,2]]){const x=b.cx-uz*du+ux*dv,z=b.cz+ux*du+uz*dv;if(!pip(P,x,z))continue;Gd.box(x,top,z,w,h,d,Math.atan2(ux,uz),C('#c9c6bf'),C('#a8a59f'))}
      const s=6.4,y=top+.02,cx=b.cx,cz=b.cz,ca=Math.cos(Math.atan2(ux,uz)),sa=Math.sin(Math.atan2(ux,uz)),Pp=[[-s,-s],[s,-s],[s,s],[-s,s]].map(([u,v])=>[cx+u*ca+v*sa,cz-u*sa+v*ca]);
      Gd.box(cx,y,cz,s*2+.5,.5,s*2+.5,Math.atan2(ux,uz),C('#9c9a95'));const Gg=K('k_glass'),apex=[cx,y+.5+3.4,cz];
      for(let i=0;i<4;i++){const p0=Pp[i],p1=Pp[(i+1)%4],mx=(p0[0]+p1[0])/2-cx,mz=(p0[1]+p1[1])/2-cz,l=Math.hypot(mx,mz)||1;Gg.quad([p0[0],y+.5,p0[1]],[p1[0],y+.5,p1[1]],apex,apex,mx/l*.7,.7,mz/l*.7,WHITE);
        Gd.quad([p0[0],y+.5,p0[1]],[p1[0],y+.5,p1[1]],[p1[0],y+.62,p1[1]],[p0[0],y+.62,p0[1]],mx/l,0,mz/l,C('#4a4d50'))}}
    // ---------- podium: terrace depth per edge (stop before the sidewalk), outer line O
    const free=e=>{let f=9;for(const t of[.15,.5,.85]){const x0=e.a[0]+e.tx*e.L*t,z0=e.a[1]+e.tz*e.L*t;for(let s=.3;s<f;s+=.3){if(mask(x0+e.nx*s,z0+e.nz*s)&3){f=s;break}}}return f};
    const D=new Array(n).fill(0),EE=new Array(n).fill(null);for(const e of EH){EE[e.i]=e;const f=free(e);e.free=f;D[e.i]=f-.5<1.2?0:Math.min(3,f-.5)}
    // the long east side gets the stair along its wall (Amit's photo): keep 2 m in front of the terrace for it
    let eE=null;for(const e of EH)if(e.L>20&&(!eE||e.nx>eE.nx))eE=e;
    if(eE){const f=eE.free;if(f-.5-2.1>=1.2)D[eE.i]=Math.min(3,f-.5-2.1);else if(f>3.2)D[eE.i]=Math.max(0,f-.4-2.1)<1.2?0:f-.4-2.1;else eE=null}
    const O=[];for(let i=0;i<n;i++){const e1=EE[(i-1+n)%n],e2=EE[i],p=P[i];if(!e1||!e2){O.push(p.slice());continue}const d1=D[e1.i],d2=D[e2.i],n1=[e1.nx,e1.nz],n2=[e2.nx,e2.nz],det=n1[0]*n2[1]-n1[1]*n2[0];
      if(Math.abs(det)<.08){O.push([p[0]+n2[0]*d2,p[1]+n2[1]*d2]);continue}const X=(d1*n2[1]-d2*n1[1])/det,Z=(n1[0]*d2-n2[0]*d1)/det;O.push([p[0]+X,p[1]+Z])}
    const yG=(x,z)=>meshY(x,z);
    // openings in the parapet: [edge index, u0, u1] (gate steps, the stair landing)
    const OPEN=[];const STAIRS=[];
    // gate steps (entrances from mallx.js)
    for(const g of(window.__MALLG||[])){let best=null,bd=1e9;for(const e of EH){const q=segD(g[0],g[1],e.a,e.c);if(q[0]<bd){bd=q[0];best=e}}if(!best)continue;const e=best,d=D[e.i],u=(g[0]-e.a[0])*e.tx+(g[1]-e.a[1])*e.tz;
      const fx=g[0]+e.nx*(d+3),fz=g[1]+e.nz*(d+3),drop=base-yG(fx,fz);if(drop<.25)continue;const N=Math.max(2,Math.ceil(drop/.16)),run=N*.32,hw=3;
      OPEN.push([e.i,u-hw,u+hw]);STAIRS.push({k:'g',e,u0:u-hw,u1:u+hw,v0:d,v1:d+run,yb:base-drop,yt:base,dir:-1});
      for(let k=0;k<N;k++){const v=d+k*.32+.16,yt=base-drop*(k+1)/(N+1),x=e.a[0]+e.tx*u+e.nx*v,z=e.a[1]+e.tz*u+e.nz*v;Gd.box(x,yG(x,z)-.4,z,hw*2,yt-yG(x,z)+.4,.34,e.ry,STP)}
      for(const s of[-1,1]){const uu=u+s*(hw+.15);for(let k=0;k<N;k+=1){const v=d+k*.32+.16,x=e.a[0]+e.tx*uu+e.nx*v,z=e.a[1]+e.tz*uu+e.nz*v,yt=base-drop*(k+1)/(N+1);
          Gd.box(x,yG(x,z)-.4,z,.3,yt+.35-yG(x,z)+.4,.34,e.ry,C('#8e4a36'))}
        const x0=e.a[0]+e.tx*uu+e.nx*d,z0=e.a[1]+e.tz*uu+e.nz*d,x1=x0+e.nx*run,z1=z0+e.nz*run;obb((x0+x1)/2,(z0+z1)/2,Math.atan2(e.nz,e.nx),run/2,.2,base+.9,base-drop-1)}
      for(const s of[-1.6,1.6]){const uu=u+s;for(let k=0;k<=N;k+=Math.max(1,Math.floor(N/3))){const v=d+Math.min(k,N-.5)*.32+.16,x=e.a[0]+e.tx*uu+e.nx*v,z=e.a[1]+e.tz*uu+e.nz*v,yt=base-drop*(Math.min(k,N)+1)/(N+1);K('fence').box(x,yt,z,.05,.95,.05,e.ry,MET)}
        const xa=e.a[0]+e.tx*uu+e.nx*d,za=e.a[1]+e.tz*uu+e.nz*d,xb=xa+e.nx*run,zb=za+e.nz*run;K('fence').quad([xa,base+.92,za],[xb,base-drop+.92,zb],[xb,base-drop+.98,zb],[xa,base+.98,za],-e.tz,0,e.tx,MET);K('fence').quad([xb,base-drop+.92,zb],[xa,base+.92,za],[xa,base+.98,za],[xb,base-drop+.98,zb],e.tz,0,-e.tx,MET)}}
    // the stair along the east wall: foot towards the north end, landing 3.5 m before the corner with the entrance
    if(eE&&D[eE.i]>0){const e=eE,d=D[e.i],wS=1.8,uT=e.L-3.6;const xm=e.a[0]+e.tx*uT+e.nx*(d+1),zm=e.a[1]+e.tz*uT+e.nz*(d+1);
      let yF=yG(e.a[0]+e.tx*(uT-10)+e.nx*(d+1),e.a[1]+e.tz*(uT-10)+e.nz*(d+1));const N=Math.max(3,Math.ceil((base-yF)/.165)),run=N*.3,uF=uT-run;
      yF=yG(e.a[0]+e.tx*uF+e.nx*(d+1),e.a[1]+e.tz*uF+e.nz*(d+1));
      if(uF>1&&base-yF>.4){OPEN.push([e.i,uT,uT+wS]);STAIRS.push({k:'s',e,u0:uF,u1:uT+wS,v0:d,v1:d+wS,yb:yF,yt:base,run,uF,uT});
        const P_=(u,v)=>[e.a[0]+e.tx*u+e.nx*v,e.a[1]+e.tz*u+e.nz*v];
        for(let k=0;k<N;k++){const u=uF+k*.3+.15,[x,z]=P_(u,d+wS/2),yt=yF+(base-yF)*(k+1)/N;Gd.box(x,yG(x,z)-.4,z,.32,yt-yG(x,z)+.4,wS,e.ry,STP)}
        {const[x,z]=P_(uT+wS/2,d+wS/2);Gd.box(x,yG(x,z)-.4,z,wS,base-yG(x,z)+.4,wS,e.ry,STP)}
        // brick cheek wall on the street side, stepping up with the stair, and the steel handrails
        const vC=d+wS+.15;for(let u=uF;u<uT+wS;u+=.6){const uu=Math.min(u+.3,uT+wS),[x,z]=P_(u+.3,vC),yt=u+.3<uT?yF+(base-yF)*Math.min(1,(u+.3-uF)/run):base;const y0=yG(x,z)-.4;
          bq(P_(u,vC+.15),P_(uu,vC+.15),yG(...P_(u,vC+.15))-.4,yG(...P_(uu,vC+.15))-.4,yt+.25,e.nx,e.nz,u);bq(P_(uu,vC-.15),P_(u,vC-.15),yt-.4,yt-.4,yt+.25,-e.nx,-e.nz,u);
          Gd.box(x,yt+.25,z,.62,.08,.34,e.ry,CONC);obb(x,z,Math.atan2(e.tz,e.tx),.31,.2,yt+.95,y0-1)}
        {const[x,z]=P_(uT+wS+.15,d+wS/2);Gd.box(x,yG(x,z)-.4,z,.3,base+.25-yG(x,z)+.4,wS+.3,e.ry,C('#8e4a36'));obb(x,z,Math.atan2(e.tz,e.tx),.15,wS/2,base+.95,base-4)}
        for(const v of[d+.12,d+wS-.05]){const a0=P_(uF,v),a1=P_(uT,v),a2=P_(uT+wS,v);
          for(const[pa,pb,ya,yb]of[[a0,a1,yF,base],[a1,a2,base,base]]){K('fence').quad([pa[0],ya+.9,pa[1]],[pb[0],yb+.9,pb[1]],[pb[0],yb+.96,pb[1]],[pa[0],ya+.96,pa[1]],e.nx,0,e.nz,MET);K('fence').quad([pb[0],yb+.9,pb[1]],[pa[0],ya+.9,pa[1]],[pa[0],ya+.96,pa[1]],[pb[0],yb+.96,pb[1]],-e.nx,0,-e.nz,MET)}
          for(let u=uF+.2;u<=uT+wS;u+=1.5){const[x,z]=P_(u,v),y=u<uT?yF+(base-yF)*(u-uF)/run:base;K('fence').box(x,y,z,.05,.93,.05,e.ry,MET)}}}}
    // ---------- terrace + brick parapet with coping, planters and railing
    const RING=[];
    for(const e of EH){const d=D[e.i];if(d<=0)continue;const i=e.i,j=(i+1)%n,a=P[i],c_=P[j],oa=O[i],oc=O[j];
      const ya=yG(oa[0],oa[1]),yc=yG(oc[0],oc[1]),drop=base-Math.min(ya,yc);if(drop<.1)continue;RING.push(e);
      K('walk').quad([a[0],base,a[1]],[c_[0],base,c_[1]],[oc[0],base,oc[1]],[oa[0],base,oa[1]],0,1,0,WHITE,[a[0]/4,a[1]/4,c_[0]/4,c_[1]/4,oc[0]/4,oc[1]/4,oa[0]/4,oa[1]/4]);
      const ph=drop>.35?1.0:0,L=Math.hypot(oc[0]-oa[0],oc[1]-oa[1]),tx=(oc[0]-oa[0])/L,tz=(oc[1]-oa[1])/L,ry=e.ry;
      // solid runs between openings
      const sh=(oa[0]-a[0])*e.tx+(oa[1]-a[1])*e.tz,op=OPEN.filter(q=>q[0]===i).map(q=>[q[1]-sh,q[2]-sh]).sort((p,q)=>p[0]-q[0]);const runs=[];let u=0;for(const q of op){if(q[0]>u)runs.push([u,q[0]]);u=Math.max(u,q[1])}if(u<L)runs.push([u,L]);
      for(const[u0,u1]of runs){if(u1-u0<.05)continue;const p0=[oa[0]+tx*u0,oa[1]+tz*u0],p1=[oa[0]+tx*u1,oa[1]+tz*u1],y0=yG(...p0)-.4,y1=yG(...p1)-.4;
        bq(p0,p1,y0,y1,base+ph,e.nx,e.nz,u0);
        if(ph){const q0=[p0[0]-e.nx*.3,p0[1]-e.nz*.3],q1=[p1[0]-e.nx*.3,p1[1]-e.nz*.3];bq(q1,q0,base,base,base+ph,-e.nx,-e.nz,u0);
          const mx=(p0[0]+p1[0])/2-e.nx*.15,mz=(p0[1]+p1[1])/2-e.nz*.15,Lr=u1-u0;Gd.box(mx,base+ph,mz,Lr+.06,.32,.5,ry,CONC);obb(mx,mz,Math.atan2(tz,tx),Lr/2,.24,base+ph+.9,Math.min(y0,y1)-1);
          // steel railing on the coping
          for(let s=.4;s<Lr;s+=1.6){const x=p0[0]+tx*s-e.nx*.15,z=p0[1]+tz*s-e.nz*.15;K('fence').box(x,base+ph+.32,z,.05,.8,.05,ry,MET)}
          const r0=[p0[0]-e.nx*.15,p0[1]-e.nz*.15],r1=[p1[0]-e.nx*.15,p1[1]-e.nz*.15];for(const yy of[.68,1.1])for(const sg of[1,-1])K('fence').quad(sg>0?[r0[0],base+ph+yy,r0[1]]:[r1[0],base+ph+yy,r1[1]],sg>0?[r1[0],base+ph+yy,r1[1]]:[r0[0],base+ph+yy,r0[1]],sg>0?[r1[0],base+ph+yy+.05,r1[1]]:[r0[0],base+ph+yy+.05,r0[1]],sg>0?[r0[0],base+ph+yy+.05,r0[1]]:[r1[0],base+ph+yy+.05,r1[1]],e.nx*sg,0,e.nz*sg,MET);
          // planters with shrubs behind the coping (the long street sides)
          if(e.L>20&&d>=1.6)for(let s=.8;s+2.4<Lr;s+=3.4){const x=p0[0]+tx*(s+1.2)-e.nx*.75,z=p0[1]+tz*(s+1.2)-e.nz*.75;Gd.box(x,base,z,2.4,.55,.7,ry,CONC);Gd.box(x,base+.55,z,2.2,.04,.6,ry,C('#4b3a2a'));let ok=0;try{if(window.__MT0!=='1'&&typeof bushes!=='undefined'){bushes.push([x-tx*.6,base+1.0,z-tz*.6,1.1+hs(x,z)*.35],[x+tx*.6,base+.95,z+tz*.6,1.0+hs(z,x)*.35]);ok=1}}catch(e){}if(!ok)K('hedge').box(x,base+.55,z,2.2,.45+hs(x,z)*.35,.6,ry,C('#4f7a3c'))}}}
    }
    // end faces where a terrace side meets an edge without terrace
    for(let i=0;i<n;i++){const p=P[i],o=O[i];if(Math.hypot(o[0]-p[0],o[1]-p[1])<.1)continue;const e1=EE[(i-1+n)%n],e2=EE[i];if(!e1||!e2||(D[e1.i]>0&&D[e2.i]>0))continue;
      const y0=yG(...o)-.4,dx=o[0]-p[0],dz=o[1]-p[1],l=Math.hypot(dx,dz),nx=dz/l,nz=-dx/l;bq(p,o,b.gnd-.4,y0,base+1,nx,nz);bq(o,p,y0,b.gnd-.4,base+1,-nx,-nz)}
    // ---------- the cinema sign and posters on the brick of the east side; grey downpipes
    if(eE){const e=eE,P_=(u,v)=>[e.a[0]+e.tx*u+e.nx*v,e.a[1]+e.tz*u+e.nz*v];
      const sc=cvs(512,320),g=sc.getContext('2d');g.fillStyle='#d9211c';g.fillRect(0,0,512,320);const gr=g.createLinearGradient(0,0,0,320);gr.addColorStop(0,'rgba(255,255,255,.08)');gr.addColorStop(1,'rgba(0,0,0,.12)');g.fillStyle=gr;g.fillRect(0,0,512,320);
      g.fillStyle='#fff';g.textAlign='center';g.direction='rtl';g.font='bold 190px Arial';g.fillText('לב',200,200);g.font='bold 54px Arial';g.fillText('אבן יהודה',220,282);
      g.fillStyle='#2b2b2b';g.fillRect(338,70,120,120);g.fillStyle='#fff';g.beginPath();const hx=398,hy=118;g.moveTo(hx,hy+48);g.bezierCurveTo(hx-60,hy+8,hx-34,hy-34,hx,hy-6);g.bezierCurveTo(hx+34,hy-34,hx+60,hy+8,hx,hy+48);g.fill();
      const st=new THREE.CanvasTexture(sc);st.encoding=THREE.sRGBEncoding;st.anisotropy=8;
      const sm=new THREE.Mesh(new THREE.PlaneGeometry(3.2,2),new THREE.MeshStandardMaterial({map:st,emissive:C('#ffffff'),emissiveMap:st,emissiveIntensity:.22,roughness:.5}));
      const us=e.L*.42,[sx,sz]=P_(us,.1);sm.position.set(sx,base+2.55,sz);sm.rotation.y=e.ry;sm.userData.ey=1;scene.add(sm);
      {const[fx,fz]=P_(us,.04);Gd.box(fx,base+1.25,fz,3.8,2.6,.1,e.ry,C('#b9b6b0'))}
      // posters
      const pc=cvs(512,256),pg=pc.getContext('2d');let s=5;const r=()=>{s=(s*16807)%2147483647;return s/2147483647};
      for(let k=0;k<5;k++){const x=k*100+6+r()*8,y=20+r()*60,w=86,h=150;pg.save();pg.translate(x+w/2,y+h/2);pg.rotate((r()-.5)*.08);pg.fillStyle=['#e7d8f2','#f3d6e8','#ead9f5','#f6e1ec','#dfe0f6'][k];pg.fillRect(-w/2,-h/2,w,h);
        pg.fillStyle='rgba(70,40,90,.75)';pg.fillRect(-w/2+8,-h/2+10,w-16,14);for(let l=0;l<9;l++){pg.fillStyle=`rgba(80,50,100,${.3+r()*.4})`;pg.fillRect(-w/2+8,-h/2+34+l*11,(w-16)*(.5+r()*.5),5)}pg.restore()}
      const pt=new THREE.CanvasTexture(pc);pt.encoding=THREE.sRGBEncoding;const pm=new THREE.MeshStandardMaterial({map:pt,transparent:true,alphaTest:.1,roughness:.95});
      for(const[uu,yy]of[[e.L*.42-4.4,1.3],[e.L*.18,1.2]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(2.4,1.2),pm);const[x,z]=P_(uu,.03);m.position.set(x,base+yy,z);m.rotation.y=e.ry;m.userData.ey=1;scene.add(m)}
      // the same posters on the podium wall by the street
      if(D[e.i]>0){const m=new THREE.Mesh(new THREE.PlaneGeometry(2.4,1.2),pm);const[x,z]=P_(e.L*.3,D[e.i]+.03);m.position.set(x,base-.2,z);m.rotation.y=e.ry;m.userData.ey=1;scene.add(m)}
      for(const uu of[e.L*.42+2.6,e.L*.12]){const[x,z]=P_(uu,.16);cyl(Gd,x,base,z,.12,top-base+.5,C('#8f9396'),8)}}
    // ---------- walkable terrace and stairs
    const BX=[1e9,-1e9,1e9,-1e9];for(const q of O.concat(P)){BX[0]=Math.min(BX[0],q[0]-6);BX[1]=Math.max(BX[1],q[0]+6);BX[2]=Math.min(BX[2],q[1]-6);BX[3]=Math.max(BX[3],q[1]+6)}
    window.__MALLGY=(x,z)=>{if(x<BX[0]||x>BX[1]||z<BX[2]||z>BX[3])return null;
      for(const S of STAIRS){const e=S.e,rx=x-e.a[0],rz=z-e.a[1],u=rx*e.tx+rz*e.tz,v=rx*e.nx+rz*e.nz;if(u<S.u0||u>S.u1||v<S.v0||v>S.v1)continue;
        if(S.k==='g')return S.yt-(S.yt-S.yb)*Math.min(1,(v-S.v0)/(S.v1-S.v0));return u>=S.uT?S.yt:S.yb+(S.yt-S.yb)*Math.max(0,(u-S.uF)/S.run)}
      if(pip(O,x,z)&&!pip(P,x,z)){let ok=false;for(const e of RING){const rx=x-e.a[0],rz=z-e.a[1],u=rx*e.tx+rz*e.tz,v=rx*e.nx+rz*e.nz;if(u>-D[e.i]-.5&&u<e.L+D[e.i]+.5&&v>-.1&&v<D[e.i]+.1){ok=true;break}}
        if(ok){const m=meshY(x,z);return m>=base-.02?null:base}}
      return null};
    window.__MALLX2={D,O,eE:eE&&eE.i,STAIRS:STAIRS.map(s=>[s.k,s.e.i,s.u0,s.u1,s.v0,s.v1,s.yb,s.yt]),free:EH.map(e=>[e.i,+e.free.toFixed(1)])};
    console.log('mall outside',Math.round(performance.now()-T0),'ms',JSON.stringify(window.__MALLX2.free))}catch(e){console.warn('mall outside',e)}}
