    // ---------------------------------------------------------------- v172: garden walls built like walls (Amit: "everything looks like Lego").
    // Before, every 3 m bay was its own box at its own height: tops went up in steps, boxes ran through each other at the joints, railings hovered over the wall.
    // Now a run is ONE line: heights are taken at the points two bays share, the top is a straight or gently sloping line that follows the ground (prof), corners
    // are mitred, the coping overhangs with a broken edge, railings and slats follow the same slope and stand on posts with a foot plate, pillars rise as high as
    // what they carry and wear a bevelled cap stone. The two generators (eylotw.js plots, the street loop in evenyehuda.js) both end in piece() / pillar().
    const FINE=!LITE,INW_=EYNEW.map(q=>[q[0],q[1],q[2]/2+.4,q[3]/2+.4,Math.cos(q[4]*Math.PI/180),Math.sin(q[4]*Math.PI/180)]);let nPv=0;
    // v146: plot lines measured before the new houses (EYNEW) were known never run through them
    const inNew=(x,z)=>x>1760&&x<2160&&z>-5090&&z<-4590&&INW_.some(q=>{const a=x-q[0],b=z-q[1];return Math.abs(a*q[4]+b*q[5])<q[2]&&Math.abs(b*q[4]-a*q[5])<q[3]});
    // street level and garden level at a point of the wall line, n = towards the garden
    const lvl=(x,z,nx,nz,front)=>{if(front)return[meshY0(x-nx*.35,z-nz*.35)+.15,Math.max(meshY(x,z),meshY(x+nx*.7,z+nz*.7))+.15];const a=meshY(x+nx*.5,z+nz*.5),b=meshY(x-nx*.5,z-nz*.5);return[Math.min(a,b)+.12,Math.max(a,b)+.12]};
    // the line of the wall top over the points of a straight run: a string pulled tight over the ground's high points, at most 35 cm over any dip
    const prof=(S,Y)=>{const n=Y.length,H=[0];for(let i=1;i<n;i++){while(H.length>1){const a=H[H.length-2],b=H[H.length-1];if((Y[b]-Y[a])*(S[i]-S[a])<=(Y[i]-Y[a])*(S[b]-S[a]))H.pop();else break}H.push(i)}
      const R=Y.slice();for(let k=1;k<H.length;k++){const a=H[k-1],b=H[k];for(let i=a+1;i<b;i++)R[i]=Math.min(Y[i]+.35,Y[a]+(Y[b]-Y[a])*(S[i]-S[a])/(S[b]-S[a]))}return R};
    // direction in which the faces of two neighbouring stretches meet (l, m = their left normals)
    const mitre=(l,m)=>{if(!m)return l;const d=l[0]*m[0]+l[1]*m[1];return d<-.15?l:[(l[0]+m[0])/(1+d),(l[1]+m[1])/(1+d)]};
    // a strip of wall between the shared points a and b; o0, o1 = its two faces along the normal, bottoms and tops per end
    const strip=(G,a,b,m0,m1,nx,nz,o0,o1,ba,bb,ta,tb_,col,under,ch,ends)=>{const p=(e,m,o,y)=>[e[0]+m[0]*o,y,e[1]+m[1]*o],c=ch||0,dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,ux=dx/l,uz=dz/l;
      for(const[o,s]of[[o0,-1],[o1,1]]){G.quad(p(a,m0,o,ba),p(b,m1,o,bb),p(b,m1,o,tb_-c),p(a,m0,o,ta-c),nx*s,0,nz*s,col);if(c)G.quad(p(a,m0,o,ta-c),p(b,m1,o,tb_-c),p(b,m1,o-s*c,tb_),p(a,m0,o-s*c,ta),nx*s*.7,.7,nz*s*.7,col);
        if(under)G.quad(p(a,m0,o,ba),p(b,m1,o,bb),p(b,m1,o-s*under,bb),p(a,m0,o-s*under,ba),0,-1,0,col)}
      G.quad(p(a,m0,o0+c,ta),p(b,m1,o0+c,tb_),p(b,m1,o1-c,tb_),p(a,m0,o1-c,ta),0,1,0,col);
      if(ends!==0)G.quad(p(a,m0,o0,ba),p(a,m0,o1,ba),p(a,m0,o1,ta-c),p(a,m0,o0,ta-c),-ux,0,-uz,col);if(ends!==0)G.quad(p(b,m1,o0,bb),p(b,m1,o1,bb),p(b,m1,o1,tb_-c),p(b,m1,o0,tb_-c),ux,0,uz,col)};
    // a square shaft with broken corners and a cap stone: overhang, vertical edge, bevel
    const shaft=(G,x,z,y0,y1,w,ry,col)=>{const ca=Math.cos(ry),sa=Math.sin(ry),h=w/2,c=FINE?.014:0,P=(a,b,y)=>[x+a*ca+b*sa,y,z-a*sa+b*ca],R=c?[[-h+c,h],[h-c,h],[h,h-c],[h,-h+c],[h-c,-h],[-h+c,-h],[-h,-h+c],[-h,h-c]]:[[-h,h],[h,h],[h,-h],[-h,-h]];
      for(let i=0;i<R.length;i++){const a=R[i],b=R[(i+1)%R.length],mx=a[0]+b[0],mz=a[1]+b[1],l=Math.hypot(mx,mz)||1,ex=b[0]-a[0],ez=b[1]-a[1],el=Math.hypot(ex,ez);let n=[ez/el,-ex/el];if(n[0]*mx+n[1]*mz<0)n=[-n[0],-n[1]];G.quad(P(a[0],a[1],y0),P(b[0],b[1],y0),P(b[0],b[1],y1),P(a[0],a[1],y1),n[0]*ca+n[1]*sa,0,-n[0]*sa+n[1]*ca,col)}};
    const capStone=(G,x,z,y,w,ry,col)=>{const ca=Math.cos(ry),sa=Math.sin(ry),h=w/2,t=h*.42,P=(a,b,yy)=>[x+a*ca+b*sa,yy,z-a*sa+b*ca],R=[[-1,1],[1,1],[1,-1],[-1,-1]],N=[[0,1],[1,0],[0,-1],[-1,0]];
      for(let i=0;i<4;i++){const a=R[i],b=R[(i+1)%4],n=N[i],X=n[0]*ca+n[1]*sa,Z=-n[0]*sa+n[1]*ca;G.quad(P(a[0]*h,a[1]*h,y),P(b[0]*h,b[1]*h,y),P(b[0]*h,b[1]*h,y+.05),P(a[0]*h,a[1]*h,y+.05),X,0,Z,col);G.quad(P(a[0]*h,a[1]*h,y+.05),P(b[0]*h,b[1]*h,y+.05),P(b[0]*t,b[1]*t,y+.105),P(a[0]*t,a[1]*t,y+.105),X*.36,.93,Z*.36,col)}
      G.quad(P(-t,t,y+.105),P(t,t,y+.105),P(t,-t,y+.105),P(-t,-t,y+.105),0,1,0,col);if(FINE)G.quad(P(-h,h,y),P(h,h,y),P(h,-h,y),P(-h,-h,y),0,-1,0,col)};
    const above=T=>(T.up||0)+(T.cap?.07:0)+(T.rail||T.slat||T.mesh||0);
    // one bay from a to b. q = {ya,yb: top of the ground line (prof), sa,sb: street level, m0,m1: mitred directions}; without it the levels are taken here
    const piece=(T,ax,az,bx,bz,nx,nz,front,cW,cS,cR,q)=>{const L=Math.hypot(bx-ax,bz-az);if(L<.12||inNew((ax+bx)/2,(az+bz)/2)||inPlay(ax,az)||inPlay(bx,bz)||inPlay((ax+bx)/2,(az+bz)/2))return false;const dx=(bx-ax)/L,dz=(bz-az)/L,x=(ax+bx)/2,z=(az+bz)/2,ry=Math.atan2(nx,nz);
      if(onAs(ax,az,bx,bz)||inPv(x,z)||inPv(ax+(bx-ax)*.25,az+(bz-az)*.25)||inPv(ax+(bx-ax)*.75,az+(bz-az)*.75)){nPv++;return false}
      if(!q){const p=lvl(ax,az,nx,nz,front),r=lvl(bx,bz,nx,nz,front);q={ya:Math.max(...p),yb:Math.max(...r),sa:Math.min(...p),sb:Math.min(...r)}}
      let{ya,yb,sa,sb}=q;if(Math.abs(yb-ya)>L*.34)ya=yb=Math.max(ya,yb);// steeper than a wall top is ever built: one step, hidden behind its pillar
      const N=[nx,nz],m0=q.m0||N,m1=q.m1||N,a=[ax,az],b=[bx,bz],fa=Math.min(sa,ya)-.4,fb=Math.min(sb,yb)-.4,ys=Math.min(sa,sb),yl=Math.max(ya,yb),y=yl,up=yl>ys+.1;
      {const top=T.hedge===2?y+1.3:y+(T.h||0)+above(T);bayTag(obb(x,z,Math.atan2(dz,dx),L/2+.05,T.hedge===2?.42:.16,top,Math.min(fa,fb)-.7),y+(T.h||0)+(T.up||0),ys,T,T.w==='S'?cS:cW,cR)}
      if(T.hedge===2){if(up)strip(tb(x,z,'gwS'),a,b,m0,m1,nx,nz,-.45,-.15,fa,fb,ya+.05,yb+.05,cS,0,FINE?.012:0);
        if(HB){const n=Math.max(1,Math.round(L/1.5));for(let k=0;k<n;k++){const t=(k+.5)/n;HQW.push([ax+(bx-ax)*t,ya+(yb-ya)*t+.5,az+(bz-az)*t,1.0+hs(x+k,z)*.35,Math.atan2(-dz,dx)])}}else tb(x,z,'hedge').box(x,y-.3,z,L+.12,1.75,.7,ry,C('#ffffff'));return true}
      const W=tb(x,z,T.w==='S'?'gwS':'gwP'),wc=T.w==='S'&&!T.col?cS:T.col?C(T.col):cW,h=T.terr?.45:T.h,cap=T.cap||T.terr,ch=!cap&&!T.up&&FINE?.012:0;let ha=ya+h,hb=yb+h;
      strip(W,a,b,m0,m1,nx,nz,-.12,.12,fa,fb,ha,hb,wc,0,ch);if(T.up){strip(tb(x,z,'gwP'),a,b,m0,m1,nx,nz,-.11,.11,ha,hb,ha+T.up,hb+T.up,PLC[2],0,FINE?.012:0);ha+=T.up;hb+=T.up}
      if(cap){strip(tb(x,z,'gwS'),a,b,m0,m1,nx,nz,-.165,.165,ha,hb,ha+.065,hb+.065,STC[1],FINE?.045:0,FINE?.014:0,q.m0&&q.m1||FINE?1:0);ha+=.065;hb+=.065}
      if(T.rail){panel('rail',ax,az,bx,bz,ha,T.rail,cR,1.2,hb);FEN3.post(ax,ha,az,ry,T.rail,cR);FEN3.post(bx,hb,bz,ry,T.rail,cR)}
      if(T.slat)panel('slat',ax,az,bx,bz,ha+.02,T.slat,cR,2.4,hb+.02);
      if(T.mesh){panel('mesh',ax,az,bx,bz,ha,T.mesh,cR,2,hb);FEN3.post(ax,ha,az,ry,T.mesh+.05,cR);FEN3.post(bx,hb,bz,ry,T.mesh+.05,cR)}
      if(T.hedge){if(HB){const n=Math.max(1,Math.round(L/HS));for(let k=0;k<n;k++){const t=(k+.5)/n;HQW.push([ax+(bx-ax)*t+nx*.5,ya+(yb-ya)*t+h+.02+hs(z+k,x)*.1,az+(bz-az)*t+nz*(.42+hs(x,z+k)*.16),.78+HS*.05+hs(x+k,z+1)*.3,Math.atan2(-dz,dx)])}}else tb(x,z,'hedge').box(x+nx*.4,y+h,z+nz*.4,L+.12,.5,.5,ry,C('#ffffff'))}
      if(T.hoard)tb(x,z,'det').box(x-nx*.16,y-.3,z-nz*.16,.08,h+.35,.08,ry,C('#8d9193'));return true};
    // pillar on a corner / run end / every third bay: as high as what it carries. y = the wall's ground line there
    const pillar=(T,x,z,ry,cW,cS,cR,y,lo,min)=>{if(T.hedge===2||inPv(x,z)||onAs(x,z,x,z)||inPlay(x,z)||inNew(x,z))return false;const top=y+Math.max(min||0,(T.terr?.45:T.h||0)+above(T)+.06),bot=Math.min(lo,y)-.4;
      if((T.mesh||(!T.cap&&!T.slat&&T.rail))&&!T.slat&&!min){tb(x,z,'det').box(x,bot,z,.07,top-bot,.07,ry,cR);return true}
      shaft(tb(x,z,T.w==='S'?'gwS':'gwP'),x,z,bot,top,.4,ry,T.col?C(T.col):T.w==='S'?cS:cW);capStone(tb(x,z,'gwS'),x,z,top,.48,ry,STC[1]);return true};
    // the street loop hands in one bay centre after the other; bays that follow each other become one run
    let RN_=null;
    const flushRun=()=>{const R=RN_;RN_=null;if(!R)return;const{T,cW,cS,cR,P}=R,n=P.length,h=STEP/2;const Q=[[P[0][0]-P[0][4]*h,P[0][1]-P[0][5]*h]];for(let i=1;i<n;i++)Q.push([(P[i-1][0]+P[i][0])/2,(P[i-1][1]+P[i][1])/2]);Q.push([P[n-1][0]+P[n-1][4]*h,P[n-1][1]+P[n-1][5]*h]);
      for(let r=0;r<2;r++){const O=Q.map(q=>q.slice());for(let i=1;i<n;i++){Q[i][0]=(O[i-1][0]+2*O[i][0]+O[i+1][0])/4;Q[i][1]=(O[i-1][1]+2*O[i][1]+O[i+1][1])/4}}// the kerb is probed in 25 cm steps
      const S=[0],LN=[];for(let i=0;i<n;i++){const dx=Q[i+1][0]-Q[i][0],dz=Q[i+1][1]-Q[i][1],l=Math.hypot(dx,dz)||1;S.push(S[i]+l);const s=(-dz*P[i][2]+dx*P[i][3])<0?-1:1;LN.push([-dz/l*s,dx/l*s])}
      const M=Q.map((q,i)=>i===0?LN[0]:i===n?LN[n-1]:mitre(LN[i-1],LN[i])),LV=Q.map((q,i)=>lvl(q[0],q[1],M[i][0],M[i][1],true)),Y=prof(S,LV.map(v=>Math.max(v[0],v[1])));
      for(let i=0;i<n;i++)piece(T,Q[i][0],Q[i][1],Q[i+1][0],Q[i+1][1],LN[i][0],LN[i][1],true,cW,cS,cR,{ya:Y[i],yb:Y[i+1],sa:LV[i][0],sb:LV[i+1][0],m0:M[i],m1:M[i+1]});
      if(!R.bare)for(let i=0;i<=n;i++)if(i===0||i===n||(T.cap||T.slat)&&i%3===0&&i<n-1)pillar(T,Q[i][0],Q[i][1],Math.atan2(M[i][0],M[i][1]),cW,cS,cR,Y[i],LV[i][0])};
    const feedRun=(T,x,z,nx,nz,dx,dz,cW,cS,cR,bare)=>{if(RN_){const p=RN_.P[RN_.P.length-1];if(RN_.T!==T||RN_.cW!==cW||Math.hypot(p[0]-x,p[1]-z)>STEP*1.7||p[4]*dx+p[5]*dz<.3)flushRun()}if(!RN_)RN_={T,cW,cS,cR,bare,P:[]};RN_.P.push([x,z,nx,nz,dx,dz])};
    const BARE={w:'S',h:.06,cap:1};
