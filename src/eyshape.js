  // v138: real house shapes (EYSHP from tools/evenyehuda/gm_shape.py): tiled wings with their own ridges, flat pits, lower volumes. window.__EYSHP
  const SHPS=typeof EYSHP!=='undefined'?EYSHP.S:{},SHPR=i=>{const s=SHPS[i];if(!s)return null;if(!s.R){const a=s[0]/1000,f=r=>({x:B[0]+r[0]/10,z:B[2]+r[1]/10,w:r[2]/10,d:r[3]/10,a,e:r[4]||0,p:r[5]||PITCH,ca:Math.cos(a),sa:Math.sin(a)});s.R={T:s[1].map(f),F:s[2].map(f),grey:s[3]}}return s.R};
  const PITCH=.56 /* r[4]&4: the ridge runs along w, r[5]: own pitch (v165) */,inR=(r,x,z,m)=>{const dx=x-r.x,dz=z-r.z,u=dx*r.ca+dz*r.sa,v=-dx*r.sa+dz*r.ca;return Math.abs(u)<r.w/2+m&&Math.abs(v)<r.d/2+m};
  // height of a wing's roof over its eaves at x,z (0 outside)
  const wingH=(r,x,z)=>{const dx=x-r.x,dz=z-r.z,u=Math.abs(dx*r.ca+dz*r.sa),v=Math.abs(-dx*r.sa+dz*r.ca),lu=r.w>=r.d||r.e>3,L=(lu?r.w:r.d)/2-(lu?u:v),W=(lu?r.d:r.w)/2-(lu?v:u),q=(r.e&3)===3?W:Math.min(L,W);return Math.max(0,Math.min(4.6,(q+.45)*r.p))};
  // a convex roof face minus the flat pits (rectangles in plan): up to 4 convex pieces per pit
  function cutPits(Q,F){let L=[Q];for(const f of F){const out=[];for(let q of L){for(const[ux,uz,m]of[[f.ca,f.sa,f.w/2],[-f.ca,-f.sa,f.w/2],[-f.sa,f.ca,f.d/2],[f.sa,-f.ca,f.d/2]]){const D=q.map(p=>(p[0]-f.x)*ux+(p[2]-f.z)*uz-m),A=[],I=[];
        for(let i=0;i<q.length;i++){const j=(i+1)%q.length;(D[i]>0?A:I).push(q[i]);if((D[i]>0)!==(D[j]>0)){const t=D[i]/(D[i]-D[j]),p=[0,1,2].map(k=>q[i][k]+(q[j][k]-q[i][k])*t);A.push(p);I.push(p)}}if(A.length>2)out.push(A);q=I;if(q.length<3)break}}L=out}return L}
  function wingRoof(b,r,y,col,wc,pits){const G=tb(b.cx,b.cz,'roofT'),o=.45,PITCH=r.p,lu=r.w>=r.d||r.e>3,W=(lu?r.w:r.d)/2+o,D=(lu?r.d:r.w)/2+o,rh=Math.min(4.6,D*PITCH),k=rh/PITCH,a=r.a+(lu?0:PI/2),ca=Math.cos(a),sa=Math.sin(a),g0=r.e&1,g1=r.e&2;
    const T=(u,h,v)=>[r.x+u*ca-v*sa,y+h,r.z+u*sa+v*ca],fl=D-k>.05,r0=g0?-W:-W+k,r1=g1?W:W-k;   // very deep wings end in a small flat top
    const face=(Q,n)=>{if(pits&&pits.length){const L=cutPits(Q,pits);for(const q of L)face1(q,n)}else face1(Q,n)},face1=(Q,n)=>{const N=[n[0]*ca-n[2]*sa,n[1],n[0]*sa+n[2]*ca],q0=G.p.length/3,ex=-N[2],ez=N[0],el=Math.hypot(ex,ez)||1;for(const q of Q)G.v(q[0],q[1],q[2],N[0],N[1],N[2],col,(q[0]*ex+q[2]*ez)/el/2.5,(q[1]-y)*.8);
      for(let i=1;i<Q.length-1;i++){const A=Q[0],U=Q[i],V=Q[i+1],cy=(U[2]-A[2])*(V[0]-A[0])-(U[0]-A[0])*(V[2]-A[2]);if(cy>0)G.i.push(q0,q0+i,q0+i+1);else G.i.push(q0,q0+i+1,q0+i)}};
    const c=Math.cos(Math.atan(PITCH)),s=Math.sin(Math.atan(PITCH)),m=D-k;
    face([T(-W,0,-D),T(W,0,-D),T(r1,rh,-m),T(r0,rh,-m)],[0,c,-s]);face([T(W,0,D),T(-W,0,D),T(r0,rh,m),T(r1,rh,m)],[0,c,s]);
    if(!g0)face(fl?[T(-W,0,D),T(-W,0,-D),T(r0,rh,-m),T(r0,rh,m)]:[T(-W,0,D),T(-W,0,-D),T(r0,rh,0)],[-s,c,0]);if(!g1)face(fl?[T(W,0,-D),T(W,0,D),T(r1,rh,m),T(r1,rh,-m)]:[T(W,0,-D),T(W,0,D),T(r1,rh,0)],[s,c,0]);
    if(fl)face([T(r0,rh,-m),T(r1,rh,-m),T(r1,rh,m),T(r0,rh,m)],[0,1,0]);
    // gable walls under the ends of the ridge
    const P=tb(b.cx,b.cz,'w_plain');for(const e of[-1,1]){if(e<0?!g0:!g1)continue;const u=e*(W-o),h=rh-o*PITCH,n=[e*ca,0,e*sa],q0=P.p.length/3,Q=[T(u,0,-D+o),T(u,0,D-o),T(u,h,m),T(u,h,-m)];for(const q of Q)P.v(q[0],q[1],q[2],n[0],0,n[2],wc,.5,.3);if(e>0)P.i.push(q0,q0+2,q0+1,q0,q0+3,q0+2);else P.i.push(q0,q0+1,q0+2,q0,q0+2,q0+3)}
    // boxed eaves
    if(LITE){const G=tb(b.cx,b.cz,'w_plain'),q0=G.p.length/3,SC=C('#d9d4ca');for(const q of[T(-W,-.02,-D),T(W,-.02,-D),T(W,-.02,D),T(-W,-.02,D)])G.v(q[0],q[1],q[2],0,-1,0,SC,.5,.3);G.i.push(q0,q0+1,q0+2,q0,q0+2,q0+3);return}
    const E=tb(b.cx,b.cz,'det'),SC=C('#d9d4ca'),ry=-a;for(const v of[-1,1]){const q=T(0,-.07,v*(D-o/2));E.box(q[0],q[1],q[2],W*2,.13,o,ry,SC)}for(const u of[-1,1]){const q=T(u*(W-o/2),-.07,0);E.box(q[0],q[1],q[2],o,.13,D*2-o*2,ry,SC)}}
  function shapeRoof(b,R,y,rt,rf,wc){const P=b.P,n=P.length;cap(tb(b.cx,b.cz,'roofF'),P,y+.02,rf||C('#9a958b'),4);for(const r of R.T)wingRoof(b,r,y,rt,wc,R.F);
    const top=(x,z)=>{let h=0;for(const r of R.T)h=Math.max(h,wingH(r,x,z));return h};
    // parapet only where the roof is flat up to the wall
    for(let i=0;i<n;i++){const a=P[i],c=P[(i+1)%n],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<.6)continue;const N=Math.max(1,Math.round(L/1.2)),[nx,nz]=outN(a,c);let s=-1;
      for(let k=0;k<=N;k++){const t=(k+.5)/N,x=a[0]+(c[0]-a[0])*t-nx*.1,z=a[1]+(c[1]-a[1])*t-nz*.1,f=k<N&&!R.T.some(r=>inR(r,x,z,.4));if(f&&s<0)s=k;else if(!f&&s>=0){const t0=s/N,t1=k/N,tm=(t0+t1)/2;tb(b.cx,b.cz,'det').box(a[0]+(c[0]-a[0])*tm-nx*.1,y+.27,a[1]+(c[1]-a[1])*tm-nz*.1,L*(t1-t0),.55,.2,Math.atan2(nx,nz),wc);s=-1}}}
    // the flat pit in the tiles (water heaters stand in it): a real opening with a floor and plaster walls up to the tiles
    for(const f of R.F){const at=(u,v)=>[f.x+u*f.ca-v*f.sa,f.z+u*f.sa+v*f.ca],E=[],hw=f.w/2,hd=f.d/2;let lo=9,hi=0;
      for(const[u0,v0,u1,v1]of[[-hw,-hd,hw,-hd],[hw,-hd,hw,hd],[hw,hd,-hw,hd],[-hw,hd,-hw,-hd]]){const n=Math.max(2,Math.ceil(Math.hypot(u1-u0,v1-v0)/.7)),q=[];for(let k=0;k<=n;k++){const p=at(u0+(u1-u0)*k/n,v0+(v1-v0)*k/n),h=top(p[0],p[1]);lo=Math.min(lo,h);hi=Math.max(hi,h);q.push([p[0],h,p[1]])}E.push(q)}
      if(hi<.05)continue;const fl=y+Math.max(.04,Math.min(lo,hi-1.1)-.25),c4=[at(-hw,-hd),at(hw,-hd),at(hw,hd),at(-hw,hd)];cap(tb(b.cx,b.cz,'roofF'),c4,fl,rf||C('#cfcac0'),4);
      const G=tb(b.cx,b.cz,'w_plain');for(const q of E)for(let k=0;k<q.length-1;k++){const a=q[k],c=q[k+1],mx=(a[0]+c[0])/2,mz=(a[2]+c[2])/2,L=Math.hypot(f.x-mx,f.z-mz)||1,dx=c[0]-a[0],dz=c[2]-a[2],l=Math.hypot(dx,dz)||1;let nx=dz/l,nz=-dx/l;if(nx*(f.x-mx)+nz*(f.z-mz)<0){nx=-nx;nz=-nz}
        const ta=y+Math.max(a[1],.02)+.12,tc=y+Math.max(c[1],.02)+.12,q0=G.p.length/3;for(const[p,h]of[[a,fl],[c,fl],[c,tc],[a,ta]])G.v(p[0],h,p[2],nx,0,nz,wc,.5,.3);G.i.push(q0,q0+1,q0+2,q0,q0+2,q0+3,q0,q0+2,q0+1,q0,q0+3,q0+2)}
      if(!b.anx)SOL.push([f.x,fl,f.z])}
    if(!R.F.length&&!b.anx)for(let i=0;i<n;i++){const x=b.cx+(P[i][0]-b.cx)*.72,z=b.cz+(P[i][1]-b.cz)*.72;if(pip(P,x,z)&&!R.T.some(r=>inR(r,x,z,1.2))){SOL.push([x,y+.04,z]);break}}}
