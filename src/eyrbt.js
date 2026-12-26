  // ---------------------------------------------------------------- v99: even ground round every house and real roundabouts.
  //  * aprons: the ground is filled up to each building's floor level (base) over 2.4 m with the terrain material itself (same painted ground,
  //    lawn and soil), so no grey foundation block shows under the houses. Never over roads or sidewalks. window.__EYAP(x,z) gives the height
  //    for groundY (the player walks on it) and the garden paths.
  //  * roundabouts: found from the road centrelines (arcs fitted to a circle, >200° in total). Each gets a red-white kerbed central island
  //    raised over the asphalt, a cobbled truck apron on the bigger ones, a lawn bed painted into the ground canvas with mulch/gravel rings,
  //    planting (the aerial trees inside stay; palms, a single tree or a stone mound with shrubs where there is none), splitter islands on
  //    the main approaches, dashed give-way lines and the give-way + roundabout signs on a striped post at each entry. window.__EYRBT.
  {try{const T0=performance.now(),sm_=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x)};
    const upTri=(G,a,b,c)=>{const p=G.p,ax=p[a*3],az=p[a*3+2],cy=(p[b*3+2]-az)*(p[c*3]-ax)-(p[b*3]-ax)*(p[c*3+2]-az);if(cy>=0)G.i.push(a,b,c);else G.i.push(a,c,b)};
    const UVX=1/(B[1]-B[0]),UVZ=1/(B[3]-B[2]),TV=(G,x,y,z)=>G.v(x,y,z,0,1,0,WHITE,(x-B[0])*UVX,(z-B[2])*UVZ);
    // ---------- aprons
    let nA=0;
    {const AY=(x,z)=>{const a=window.__EYAP(x,z),g=meshY0(x,z)-.03;return a>g?a:g};
      for(const b of BL){if(!b.base||b.cust||b.k==='greenhouse'||!b.P||b.P.length<3)continue;const P=b.P,n=P.length,top=b.base-.08;
        let need=false;for(const q of P)if(top-meshY0(q[0],q[1])>.06){need=true;break}if(!need)continue;
        // v108: rings out to the 6 m terrace edge; a ring vertex that falls on a road or sidewalk is pulled back to the paving edge,
        //  so the terrace ends there in a sharp step (the garden wall / retaining wall stands on that line)
        const DS=[0,.35,.8,1.4,2.2,3.1,4.0,4.6,5.2,5.6,6.0],R=DS.map(d=>d?inset(P,-d):P),G=tb(b.cx,b.cz,'apron'),K=[];
        // v112: at concave corners the offset ring folds back over the house (spikes): a ring vertex closer to the footprint than 60 % of its
        //  ring distance (or inside it) keeps the previous ring's vertex
        const pd=(x,z)=>{if(pip(P,x,z))return 0;let d=1e18;for(let i=0;i<n;i++){const a=P[i],c=P[(i+1)%n],ex=c[0]-a[0],ez=c[1]-a[1],l2=ex*ex+ez*ez;let t=l2>0?((x-a[0])*ex+(z-a[1])*ez)/l2:0;t=t<0?0:t>1?1:t;const dx=x-a[0]-ex*t,dz=z-a[1]-ez*t;d=Math.min(d,dx*dx+dz*dz)}return Math.sqrt(d)};
        const PV=[];for(let k=0;k<DS.length;k++){const row=[],pr=[];for(let i=0;i<n;i++){let q=R[k][i];if(k&&pd(q[0],q[1])<DS[k]*.6)q=PV[k-1][i];
            if(k&&(mask(q[0],q[1])&3)){const a=PV[k-1][i];let lo=0,hi=1;for(let it=0;it<6;it++){const m=(lo+hi)/2;if(mask(a[0]+(q[0]-a[0])*m,a[1]+(q[1]-a[1])*m)&3)hi=m;else lo=m}q=[a[0]+(q[0]-a[0])*lo,a[1]+(q[1]-a[1])*lo]}
            pr.push(q);const y=k===DS.length-1?meshY0(q[0],q[1])-.03:k===0?Math.max(AY(R[1][i][0],R[1][i][1]),meshY0(q[0],q[1])-.03):AY(q[0],q[1]);row.push(TV(G,q[0],y,q[1]))}PV.push(pr);K.push(row)}
        for(let k=0;k<DS.length-1;k++)for(let i=0;i<n;i++){const j=(i+1)%n,a=K[k][i],c=K[k][j],d=K[k+1][j],e=K[k+1][i];upTri(G,a,c,d);upTri(G,a,d,e)}nA++}}
    // ---------- roundabouts
    const fit=P=>{const n=P.length;let mx=0,mz=0;for(const q of P){mx+=q[0];mz+=q[1]}mx/=n;mz/=n;let Suu=0,Svv=0,Suv=0,Suuu=0,Svvv=0,Suvv=0,Svuu=0;
      for(const q of P){const u=q[0]-mx,v=q[1]-mz;Suu+=u*u;Svv+=v*v;Suv+=u*v;Suuu+=u*u*u;Svvv+=v*v*v;Suvv+=u*v*v;Svuu+=v*u*u}
      const det=Suu*Svv-Suv*Suv;if(Math.abs(det)<1e-9)return null;const a=(Suuu+Suvv)/2,b=(Svvv+Svuu)/2,uc=(a*Svv-b*Suv)/det,vc=(b*Suu-a*Suv)/det,r=Math.sqrt(uc*uc+vc*vc+(Suu+Svv)/n),cx=mx+uc,cz=mz+vc;
      let e=0,ang=0;for(const q of P)e=Math.max(e,Math.abs(Math.hypot(q[0]-cx,q[1]-cz)-r));
      for(let i=1;i<n;i++){let d=Math.atan2(P[i][1]-cz,P[i][0]-cx)-Math.atan2(P[i-1][1]-cz,P[i-1][0]-cx);while(d>PI)d-=2*PI;while(d<-PI)d+=2*PI;ang+=d}return{cx,cz,r,e,ang:Math.abs(ang)}};
    const RCLS=new Set(['trunk','primary','secondary','tertiary','residential','unclassified','living_street']);
    const RB=[];for(const R of ROADS){if(!RCLS.has(R.cls)||R.P.length<4)continue;const f=fit(R.P);if(!f||f.r<4.5||f.r>27||f.e>f.r*.08||f.ang<1)continue;
      let c=RB.find(c=>Math.hypot(c.cx-f.cx,c.cz-f.cz)<8);if(!c){c={cx:0,cz:0,rs:0,n:0,ang:0,w:0,ring:[]};RB.push(c)}
      c.cx=(c.cx*c.n+f.cx)/(c.n+1);c.cz=(c.cz*c.n+f.cz)/(c.n+1);c.rs+=f.r;c.n++;c.ang+=f.ang;c.w=Math.max(c.w,R.w);c.ring.push(R)}
    // v162: רחוב השרון / העצמאות: a bent lane of רחוב השרון passed for a piece of the circle and pulled it off centre; centre and size read on the GovMap photo
    for(const c of RB)if(Math.hypot(c.cx-2006,c.cz+5379)<6){c.cx=2005.9;c.cz=-5379.2;c.rs=10.5*c.n;c.ring=c.ring.filter(R=>!R.n)}
    const OLD=[3257.5+EYSH[0],-422.5+EYSH[1]];
    const ALL=RB.filter(c=>c.ang>3.5&&Math.hypot(c.cx-OLD[0],c.cz-OLD[1])>15&&inTown(c.cx,c.cz));window.__EYRBT=[];
    // the sign: give way (top) + blue roundabout (below), one canvas
    const sc=cvs(256,128),sg=sc.getContext('2d');sg.clearRect(0,0,256,128);
    sg.fillStyle='#c8102e';sg.beginPath();sg.moveTo(6,8);sg.lineTo(122,8);sg.lineTo(64,118);sg.closePath();sg.fill();sg.fillStyle='#fff';sg.beginPath();sg.moveTo(24,18);sg.lineTo(104,18);sg.lineTo(64,96);sg.closePath();sg.fill();
    sg.fillStyle='#fff';sg.beginPath();sg.arc(192,64,60,0,PI*2);sg.fill();sg.fillStyle='#1d5fae';sg.beginPath();sg.arc(192,64,56,0,PI*2);sg.fill();
    sg.strokeStyle='#fff';sg.fillStyle='#fff';sg.lineWidth=9;for(let k=0;k<3;k++){const a0=k*PI*2/3-PI/2,a1=a0+PI*2/3-.55;sg.beginPath();sg.arc(192,64,30,a0,a1);sg.stroke();
      const ex=192+Math.cos(a1)*30,ey=64+Math.sin(a1)*30,tx=-Math.sin(a1),ty=Math.cos(a1);sg.beginPath();sg.moveTo(ex+tx*14,ey+ty*14);sg.lineTo(ex-ty*11-tx*2,ey+tx*11-ty*2);sg.lineTo(ex+ty*11-tx*2,ey-tx*11-ty*2);sg.closePath();sg.fill()}
    const st=ctex(sc);st.flipY=false;const SM=new THREE.MeshStandardMaterial({map:st,alphaTest:.5,roughness:.45,vertexColors:true}),SG=new GB(),PG=new GB(),BACK=C('#9a9fa3');
    const RED=C('#c3312b'),WHT=C('#eeece6'),CON=C('#b9b4aa'),COB1=C('#b27a62'),COB2=C('#a8a196'),SPL=C('#cfc9be');
    const gctx=groundC.getContext('2d'),GRr=groundC.__GR||3,gx=x=>(x-B[0])/GRr,gz=z=>(z-B[2])/GRr;let painted=false;
    const kill=(cx,cz,r0,r1)=>{for(const L of[palms,trees])for(let i=L.length-1;i>=0;i--){const d=Math.hypot(L[i][0]-cx,L[i][1]-cz);if(d>r0&&d<r1)L.splice(i,1)}
      for(const L of[bushes,FLOW])for(let i=L.length-1;i>=0;i--){const d=Math.hypot(L[i][0]-cx,L[i][2]-cz);if(d>r0&&d<r1)L.splice(i,1)}
      for(const L of[LAMPS,benches])for(let i=L.length-1;i>=0;i--){const d=Math.hypot(L[i][0]-cx,L[i][1]-cz);if(d<r1)L.splice(i,1)}};
    for(const c of ALL){const rc=c.rs/c.n,w=c.w,cx=c.cx,cz=c.cz,ri=rc-w/2-.25;if(ri<1.2)continue;const y0=meshY0(cx,cz)+.07,AS=(x,z)=>meshY0(x,z)+.07,N=Math.max(48,Math.round(ri*10)),G=tb(cx,cz,'det'),h_=hs(cx*.13,cz*.17);
      const circ=r=>{const Q=[];for(let i=0;i<N;i++){const a=i/N*PI*2;Q.push([cx+Math.cos(a)*r,cz+Math.sin(a)*r])}return Q};
      const ann=(GG,r0,r1,ya,yb,col,cob)=>{const k=GG.p.length/3;for(let i=0;i<=N;i++){const a=i/N*PI*2,cs=Math.cos(a),sn=Math.sin(a),x0=cx+cs*r0,z0=cz+sn*r0,x1=cx+cs*r1,z1=cz+sn*r1;
          GG.v(x0,AS(x0,z0)+ya-y0,z0,0,1,0,col,cob?x0/1.2:0,cob?z0/1.2:0);GG.v(x1,AS(x1,z1)+yb-y0,z1,0,1,0,col,cob?x1/1.2:0,cob?z1/1.2:0)}for(let i=0;i<N;i++){const A=k+i*2;upTri(GG,A,A+1,A+3);upTri(GG,A,A+3,A+2)}};
      kill(cx,cz,ri-1.2,rc+w/2+1.5);
      // outer kerb: red / white blocks, sloped top
      const big=ri>=6.5,ap=big?Math.min(2,ri*.2):0,rb=ri-ap;
      {const NK=Math.max(48,Math.round(2*PI*ri/.45));for(let i=0;i<NK;i++){const a=(i+.5)/NK*PI*2,kx=cx+Math.cos(a)*(ri-.13),kz=cz+Math.sin(a)*(ri-.13);G.box(kx,meshY0(kx,kz)+.04,kz,2*PI*(ri-.01)/NK+.004,.23,.26,-a+PI/2,(Math.floor(i*2*PI*ri/NK))%2?RED:WHT)}}
      // v113: asphalt skirt from the kerb out under the road: the OSM ring polygon's inner edge is not the island edge, the gap showed bare soil
      {const GA=tb(cx,cz,'asph'),k=GA.p.length/3,r0=ri-.2,r1=ri+2.2;for(let i=0;i<=N;i++){const a=i/N*PI*2,cs=Math.cos(a),sn=Math.sin(a),x0=cx+cs*r0,z0=cz+sn*r0,x1=cx+cs*r1,z1=cz+sn*r1;
        GA.v(x0,AS(x0,z0)-.012,z0,0,1,0,WHITE,x0/6,z0/6);GA.v(x1,AS(x1,z1)-.012,z1,0,1,0,WHITE,x1/6,z1/6)}for(let i=0;i<N;i++){const A=k+i*2;upTri(GA,A,A+1,A+3);upTri(GA,A,A+3,A+2)}}
      if(big){// truck apron: cobbles, a little lower than the kerb, and a low grey inner kerb
        ann(tb(cx,cz,'gpath'),rb,ri-.26,y0+.15,y0+.13,h_<.5?COB1:COB2,1);{const NK=Math.max(48,Math.round(2*PI*rb/.45));for(let i=0;i<NK;i++){const a=(i+.5)/NK*PI*2,kx=cx+Math.cos(a)*(rb+.1),kz=cz+Math.sin(a)*(rb+.1);G.box(kx,meshY0(kx,kz)+.08,kz,2*PI*rb/NK+.004,.22,.2,-a+PI/2,CON)}}}
      // the bed: terrain material (lawn shader) over a painted disc, gently domed, edged by a concrete ring
      const rise_=Math.min(.6,.12+(rb-(big?.2:.26))*.04);{const bed=rb-(big?.2:.26),Ga=tb(cx,cz,'apron'),M=5,rise=rise_,k0=Ga.p.length/3;const ctr=TV(Ga,cx,y0+.17+rise,cz);let prev=null;
        for(let j=1;j<=M;j++){const t=j/M,r=bed*t,yy=.17+rise*Math.cos(t*PI/2),row=[];for(let i=0;i<N;i++){const a=i/N*PI*2,vx=cx+Math.cos(a)*r,vz=cz+Math.sin(a)*r;row.push(TV(Ga,vx,AS(vx,vz)+yy,vz))}
          for(let i=0;i<N;i++){const i2=(i+1)%N;if(!prev)upTri(Ga,ctr,row[i],row[i2]);else{upTri(Ga,prev[i],row[i],row[i2]);upTri(Ga,prev[i],row[i2],prev[i2])}}prev=row}
        ann(G,bed,bed+.02,y0+.19,y0+.19,CON);{const k=G.p.length/3;for(let i=0;i<=N;i++){const a=i/N*PI*2,cs=Math.cos(a),sn=Math.sin(a),vx=cx+cs*(bed+.02),vz=cz+sn*(bed+.02),ya=AS(vx,vz);G.v(vx,ya+.19,vz,cs,0,sn,CON);G.v(vx,ya-.02,vz,cs,0,sn,CON)}for(let i=0;i<N;i++){const A=k+i*2;G.i.push(A,A+1,A+3,A,A+3,A+2)}}
        // paint: lawn, a mulch or gravel ring, a darker centre bed
        const style=h_<.3?0:h_<.55?1:h_<.8?2:3,hasT=trees.some(t=>Math.hypot(t[0]-cx,t[1]-cz)<bed);
        gctx.save();gctx.fillStyle='#5f7f3c';gctx.beginPath();gctx.arc(gx(cx),gz(cz),bed/GRr,0,PI*2);gctx.fill();
        if(bed>3.5){gctx.strokeStyle=style===3?'#cbbfa6':'#5b4331';gctx.lineWidth=Math.max(1,.9/GRr);gctx.beginPath();gctx.arc(gx(cx),gz(cz),bed*.72/GRr,0,PI*2);gctx.stroke()}
        gctx.restore();painted=true;
        // planting
        const by=y0+.3,BY=(x,z)=>AS(x,z)+.17+rise*Math.cos(Math.min(1,Math.hypot(x-cx,z-cz)/bed)*PI/2);
        if(style===0&&!hasT){palms.push([cx,cz,1.15,BY(cx,cz)]);solidCirc(cx,cz,.28,BY(cx,cz)+6);if(bed>5)for(let k=0;k<2;k++){const a=h_*20+k*PI,px=cx+Math.cos(a)*bed*.45,pz=cz+Math.sin(a)*bed*.45;palms.push([px,pz,.9,BY(px,pz)]);solidCirc(px,pz,.25,BY(px,pz)+6)}}
        else if(style===1&&!hasT){trees.push([cx,cz,Math.min(1.3,.75+bed*.05)]);solidCirc(cx,cz,.3,BY(cx,cz)+6)}
        else if(style===3){for(let k=0;k<Math.min(7,2+Math.round(bed/2));k++){const a=k*2.4+h_*9,d=bed*(.15+.5*hs(k,cx)),bx=cx+Math.cos(a)*d,bz=cz+Math.sin(a)*d,bw=.6+hs(cz,k)*.7;solidCirc(bx,bz,bw*.45,BY(bx,bz)+.45);G.box(bx,BY(bx,bz)-.1,bz,bw,.6,.5+hs(k,cz)*.6,a,C(pk(['#cfc4ad','#bfb39a','#d9cfba'])))}}
        const nb=Math.round(bed*2.2);for(let i=0;i<nb;i++){const a=i/nb*PI*2+h_;const qx=cx+Math.cos(a)*bed*.85,qz=cz+Math.sin(a)*bed*.85;bushes.push([qx,BY(qx,qz)+.2,qz,.35+hs(i,cz)*.25])}
        if(style!==3&&bed>3){const FP=window.__FLP=window.__FLP||{},kd=['bedv','bedg','bedd'][Math.floor(h_*37)%3],nf=Math.max(5,Math.floor(bed*.62*PI*2/1.12));for(let i=0;i<nf;i++){const a=(i+.5)/nf*PI*2,qx=cx+Math.cos(a)*bed*.62,qz=cz+Math.sin(a)*bed*.62;(FP[kd]=FP[kd]||[]).push([qx,BY(qx,qz)-.02,qz,Math.atan2(-Math.cos(a),-Math.sin(a)),1])}}
        if(style===3||style===1)for(let i=0;i<Math.round(bed*.9);i++){const a=i*2.4+h_*5,d=bed*(.3+.2*hs(i,cz)),qx=cx+Math.cos(a)*d,qz=cz+Math.sin(a)*d,k=style===3?['agave','fountain','aloe'][i%3]:'fountain',FP=window.__FLP=window.__FLP||{};(FP[k]=FP[k]||[]).push([qx,BY(qx,qz)-.02,qz,a*7,.85])}}
      // v112: the kerb is a ring of low solids (each 0.09 m over the local asphalt: a car is stopped, a walker steps up), the island is walkable ground
      {const nk=Math.max(10,Math.round(2*PI*(ri-.45)/.9));for(let i=0;i<nk;i++){const a=i/nk*PI*2,kx=cx+Math.cos(a)*(ri-.45),kz=cz+Math.sin(a)*(ri-.45);const sl=Math.hypot(meshY0(kx+1,kz)-meshY0(kx-1,kz),meshY0(kx,kz+1)-meshY0(kx,kz-1))/2;solidCirc(kx,kz,.5,AS(kx,kz)+.09+sl*1.1)}
        const bedR=rb-(big?.2:.26);rbAdd(cx,cz,ri,(x,z,d,h0)=>{const a=h0+.07;if(d<bedR)return a+.17+rise_*Math.cos(Math.min(1,d/bedR)*PI/2);if(d<rb)return a+(big?.07:.2);return a+.2})}
      // approaches: roads that end on the ring and lead away from it
      const ringSet=new Set(c.ring),ap_=[];
      for(const R of ROADS){if(!DRIVE.has(R.cls)||ringSet.has(R))continue;const on=Q=>Q.find((p,i)=>i&&Math.hypot(p[0]-Q[0][0],p[1]-Q[0][1])>=4)||Q[Q.length-1];for(const[e,o]of[[R.P[0],on(R.P)],[R.P[R.P.length-1],on(R.P.slice().reverse())]]){const de=Math.hypot(e[0]-cx,e[1]-cz);if(Math.abs(de-rc)>3.5)continue;
          let dx=o[0]-e[0],dz=o[1]-e[1];const l=Math.hypot(dx,dz);if(l<.5)continue;dx/=l;dz/=l;{const Q=e===R.P[0]?R.P:R.P.slice().reverse(),f=Q.find((p,i)=>i&&Math.hypot(p[0]-e[0],p[1]-e[1])>=8)||Q[Q.length-1];if(Math.hypot(f[0]-cx,f[1]-cz)<de+2)continue}/* v162: moves away from the ring (a lane may leave it almost along the circle) */const an=Math.atan2(e[1]-cz,e[0]-cx);if(ap_.some(q=>Math.abs(Math.atan2(Math.sin(q.an-an),Math.cos(q.an-an)))<.28))continue;ap_.push({R,e,dx,dz,an,L:e===R.P[0]?R.P:R.P.slice().reverse()})}}
      // v162: one-way in and one-way out that part before the ring (they meet again within 60 m): ONE triangular island between the two lanes, as on the photo. It used to get an island inside each lane
      const len_=P=>{let l=0;for(let i=1;i<P.length;i++)l+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);return l},at_=(P,d)=>{for(let i=1;i<P.length;i++){const l=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);if(d<=l||i===P.length-1){const t=Math.min(1,d/(l||1));return[P[i-1][0]+(P[i][0]-P[i-1][0])*t,P[i-1][1]+(P[i][1]-P[i-1][1])*t]}d-=l}};
      const nr_=(P,a)=>{let b=null,m=1e9;for(let i=1;i<P.length;i++){const x=P[i-1],dx=P[i][0]-x[0],dz=P[i][1]-x[1],t=Math.max(0,Math.min(1,((a[0]-x[0])*dx+(a[1]-x[1])*dz)/(dx*dx+dz*dz||1))),px=x[0]+dx*t,pz=x[1]+dz*t,d=Math.hypot(px-a[0],pz-a[1]);if(d<m){m=d;b=[px,pz]}}return b};
      for(const q of ap_)if(!q.tw)for(const p of ap_)if(p!==q&&!p.tw){const a=q.L[q.L.length-1],b=p.L[p.L.length-1];if(Math.hypot(a[0]-b[0],a[1]-b[1])<6&&len_(q.L)<60&&len_(p.L)<60&&Math.hypot(q.e[0]-p.e[0],q.e[1]-p.e[1])<22){q.tw=p;p.tw=q;q.lead=1;break}}
      for(const q of ap_){const{R,dx,dz}=q,rx=dz,rz=-dx,ex=cx+Math.cos(q.an)*(rc+w/2),ez=cz+Math.sin(q.an)*(rc+w/2),hw=R.w/2;
        // give-way line: dashes across the lane that enters (right of the arriving traffic)
        const Gm=tb(ex,ez,'mark'),QS=[];for(let s=.35;s<hw-.3;s+=.9){if((paveAt(ex+rx*(s-.05),ez+rz*(s-.05))&3)!==1||(paveAt(ex+rx*(s+.6),ez+rz*(s+.6))&3)!==1)continue;const s1=Math.min(hw-.3,s+.5),p0x=ex+rx*s,p0z=ez+rz*s,p1x=ex+rx*s1,p1z=ez+rz*s1,yy=meshY(ex,ez)+.095;
          QS.push([[p0x,yy,p0z],[p1x,yy,p1z],[p1x+dx*.3,yy,p1z+dz*.3],[p0x+dx*.3,yy,p0z+dz*.3],0,1,0,WHITE,[0,0,1,0,1,1,0,1]])}
        if(QS.length>1)for(const q of QS)Gm.quad(...q);
        // splitter island on the wider approaches
        if(q.tw?q.lead:R.mw>=8){const bw=Math.hypot(ex-2805,ez+5738)<16;if(bw)(window.__EYSPL=window.__EYSPL||[]).push([ex,ez,dx,dz]);const L=Math.min(12,5+ri*.5),Gs=tb(ex,ez,'det'),Q=[];const W0=R.mw>=9.5?.85:.5,W1=.15;
          for(let k=0;k<=6;k++){const t=k/6,ww=W0+(W1-W0)*t;Q.push([ex+dx*(.6+t*L)+rx*ww,ez+dz*(.6+t*L)+rz*ww])}for(let k=6;k>=0;k--){const t=k/6,ww=W0+(W1-W0)*t;Q.push([ex+dx*(.6+t*L)-rx*ww,ez+dz*(.6+t*L)-rz*ww])}
          if(q.tw){const M=Math.min(len_(q.L),len_(q.tw.L)),S=[];for(let d=1.2;d<M;d+=.5){const a=at_(q.L,d),b=nr_(q.tw.L,a),g=Math.hypot(b[0]-a[0],b[1]-a[1]),hw=g/2-1.95;if(hw<.18){if(S.length)break;continue}const u=[(b[0]-a[0])/g,(b[1]-a[1])/g],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(Math.hypot(m[0]-cx,m[1]-cz)<rc+3.1)continue;S.push([m,u,Math.min(3.2,hw)])}
            Q.length=0;if(S.length>3){const R7=[];for(let k=0;k<=6;k++)R7.push(S[Math.round(k/6*(S.length-1))]);for(const[m,u,h]of R7)Q.push([m[0]-u[0]*h,m[1]-u[1]*h]);for(const[m,u,h]of R7.reverse())Q.push([m[0]+u[0]*h,m[1]+u[1]*h]);if(Q.some(p=>!(paveAt(p[0],p[1])&1)))Q.length=0;else(window.__EYTRI=window.__EYTRI||[]).push(Q.map(p=>[+p[0].toFixed(1),+p[1].toFixed(1)]))}}
          if(Q.length){
          const yy=meshY0(ex+dx*L*.5,ez+dz*L*.5)+.07;for(let i=0;i<Q.length;i++){const a=Q[i],b2=Q[(i+1)%Q.length],ll=Math.hypot(b2[0]-a[0],b2[1]-a[1]);if(ll<.01)continue;const nb=Math.max(1,Math.round(ll));
              for(let k=0;k<nb;k++){const t0=(k+.5)/nb,kx=a[0]+(b2[0]-a[0])*t0,kz=a[1]+(b2[1]-a[1])*t0;Gs.box(kx,meshY0(kx,kz)+.04,kz,ll/nb+.02,.2,.22,-Math.atan2(b2[1]-a[1],b2[0]-a[0]),(i+k)%2?bw?C('#26262a'):RED:WHT)}}
          const k0=Gs.p.length/3;for(const p of Q)Gs.v(p[0],meshY0(p[0],p[1])+.25,p[1],0,1,0,SPL);for(let i=0;i<Q.length;i+=2)solidCirc(Q[i][0],Q[i][1],.35,meshY0(Q[i][0],Q[i][1])+.16);for(let i=1;i<6;i++){upTri(Gs,k0+i-1,k0+i,k0+13-i);upTri(Gs,k0+i-1,k0+13-i,k0+14-i)}upTri(Gs,k0+5,k0+6,k0+7);upTri(Gs,k0+5,k0+7,k0+8)}}
        // v123: a zebra crossing on every approach (the GovMap photo shows one on each arm, across the splitter island), unless one is there already
        {const al=R.mw>=8?Math.min(9,3.6+ri*.25):4.5,ax=ex+dx*al,az=ez+dz*al;if((mask(ax,az)&1)&&!XW.some(p=>Math.hypot(p[0]-ax,p[1]-az)<13)){let sL=0,sR=0;while(sL<12&&(mask(ax+dz*(sL+.5),az-dx*(sL+.5))&1))sL+=.5;while(sR<12&&(mask(ax-dz*(sR+.5),az+dx*(sR+.5))&1))sR+=.5;
          if(sL+sR>=3){XW.push([ax,az]);const Gz=tb(ax,az,'mark');for(let s=-sL+.6;s<sR-.4;s+=1){if(!q.tw&&R.mw>=8&&Math.abs(s)<1.05)continue;const x=ax-dz*s,z=az+dx*s,hx=-dz*.25,hz=dx*.25,bx=dx*1.5,bz=dz*1.5,Y=(px,pz)=>[px,meshY0(px,pz)+.115,pz];
            Gz.quad(Y(x-hx-bx,z-hz-bz),Y(x+hx-bx,z+hz-bz),Y(x+hx+bx,z+hz+bz),Y(x-hx+bx,z-hz+bz),0,1,0,WHITE,[0,0,1,0,1,1,0,1])}}}}
        // the sign post on the sidewalk to the right of the entering lane
        let sx=0,sz=0,ok=false;for(const al of[3,5,7,9])for(let s=hw;s<hw+4&&!ok;s+=.5){const px=ex+dx*al+rx*s,pz=ez+dz*al+rz*s,m=mask(px,pz);if(!(m&1)&&!(m&4)&&(m&2)){sx=px;sz=pz;ok=true}}
        if(ok){const yy=meshY(sx,sz),hw2=.34;for(let k=0;k<10;k++)PG.box(sx,yy+k*.27,sz,.07,k===9?.2:.27,.07,0,k%2?C('#f2f2f2'):C('#1b1b1b'));
          for(const[u0,y0s]of[[0,2.25],[.5,1.5]]){const ya=yy+y0s,yb=ya+.68,fx=sx+dx*.05,fz=sz+dz*.05,bx=sx+dx*.04,bz=sz+dz*.04;
            SG.quad([fx+rx*hw2,ya,fz+rz*hw2],[fx-rx*hw2,ya,fz-rz*hw2],[fx-rx*hw2,yb,fz-rz*hw2],[fx+rx*hw2,yb,fz+rz*hw2],dx,0,dz,WHITE,[u0,1,u0+.5,1,u0+.5,0,u0,0]);
            SG.quad([bx-rx*hw2,ya,bz-rz*hw2],[bx+rx*hw2,ya,bz+rz*hw2],[bx+rx*hw2,yb,bz+rz*hw2],[bx-rx*hw2,yb,bz-rz*hw2],-dx,0,-dz,BACK,[u0,1,u0+.5,1,u0+.5,0,u0,0])}
          solidCirc(sx,sz,.12,3)}}
      window.__EYRBT.push([+cx.toFixed(1),+cz.toFixed(1),+ri.toFixed(1),ap_.length,ap_.map(q=>[+q.dx.toFixed(3),+q.dz.toFixed(3)])])}
    if(painted)groundT.needsUpdate=true;
    if(SG.p.length){const m=new THREE.Mesh(SG.geo(),SM);m.castShadow=true;m.userData.ey=1;scene.add(m);DET.push(m);const p=new THREE.Mesh(PG.geo(),metMat);p.castShadow=true;p.userData.ey=1;scene.add(p);DET.push(p)}
    console.log('EY v99 aprons',nA,'roundabouts',window.__EYRBT.length,Math.round(performance.now()-T0),'ms')}catch(e){console.warn('ey v99',e)}}
