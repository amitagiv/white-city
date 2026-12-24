      // ---------------------------------------------------------------- v159: מרכז קרסו from the inside (Amit's walk video IMG_1536, reference only), part A: the plan.
      //  The shops round the courtyard stand far back: a 5 m covered terrace on the west, a deep covered hall on the north (lifts, tables), an arcade with the escalator on
      //  the east. The same line of shop fronts (S) serves both floors. Frame (u,v): u = from the street into the building along the courtyard's east edge, v = to the east.
      const UE=[P[1][0]-P[0][0],P[1][1]-P[0][1]],UL=Math.hypot(UE[0],UE[1]);UE[0]/=UL;UE[1]/=UL;const VE=[-UE[1],UE[0]];if((P[2][0]-P[0][0])*VE[0]+(P[2][1]-P[0][1])*VE[1]>0){VE[0]*=-1;VE[1]*=-1}
      const Ep=(u,v)=>[P[0][0]+UE[0]*u+VE[0]*v,P[0][1]+UE[1]*u+VE[1]*v],toE=(x,z)=>{const a=x-P[0][0],c=z-P[0][1];return[a*UE[0]+c*UE[1],a*VE[0]+c*VE[1]]};
      // the west edge, seen from its inner end: WD along it toward the street, WN into the building
      const W2=toE(P[2][0],P[2][1]),W3=toE(P[3][0],P[3][1]),WL=Math.hypot(W3[0]-W2[0],W3[1]-W2[1]),WD=[(W3[0]-W2[0])/WL,(W3[1]-W2[1])/WL],WN=[-WD[1],WD[0]];
      const Wp=(s,o)=>Ep(W2[0]+WD[0]*s+WN[0]*o,W2[1]+WD[1]*s+WN[1]*o),TW=5.2,HV=-13.4;
      const wl=(W2[1]+WN[1]*TW-HV)/-WD[1],wS=[W2[0]+WN[0]*TW+WD[0]*wl,HV],wE=(wS[0]+8)/-WD[0];
      const S_uv=[[-8,8.2],[21.6,8.2],[24.4,3.2],[29.4,3.2],[29.4,-1.4],[24.4,-1.4],[24.4,HV],wS,[wS[0]+WD[0]*wE,wS[1]+WD[1]*wE]],S=S_uv.map(q=>Ep(q[0],q[1]));
      const inV=(x,z)=>pip(S,x,z),nearS=(x,z)=>{for(let i=0;i<S.length-1;i++)if(segD(x,z,S[i],S[i+1])[0]<.35&&toE(x,z)[0]>-1.5)return true;return inV(x,z)};
      const dens=(R,st)=>{const o=[];for(let i=0;i<R.length;i++){const a=R[i],c=R[(i+1)%R.length],k=Math.max(1,Math.ceil(Math.hypot(c[0]-a[0],c[1]-a[1])/st));for(let j=0;j<k;j++)o.push([a[0]+(c[0]-a[0])*j/k,a[1]+(c[1]-a[1])*j/k])}return o};
      const isx=(a,b_,c,d)=>{const rx=b_[0]-a[0],rz=b_[1]-a[1],sx=d[0]-c[0],sz=d[1]-c[1],k=rx*sz-rz*sx;if(Math.abs(k)<1e-9)return null;const t=((c[0]-a[0])*sz-(c[1]-a[1])*sx)/k,w=((c[0]-a[0])*rz-(c[1]-a[1])*rx)/k;return t>=0&&t<=1&&w>=0&&w<=1?[a[0]+rx*t,a[1]+rz*t]:null};
      // the shop line moved d into the building (for the solid core)
      const offS=d=>S.map((p,i)=>{const e=i?outN(S[i-1],p):null,f=i<S.length-1?outN(p,S[i+1]):null,a=e||f,c=f||e,k=1+a[0]*c[0]+a[1]*c[1];return[p[0]-(a[0]+c[0])*d/k,p[1]-(a[1]+c[1])*d/k]});
      // cut a closed ring by S: st = its street part (SW -> north -> SE), pb = its part on the public side, all = the shop line of the whole floor, sol = the solid core
      const cut=R=>{const n=R.length,L=S.length;let ex=-1,en=-1,A=null,B=null;for(let i=0;i<n;i++){const a=R[i],c=R[(i+1)%n],q=isx(a,c,S[0],S[1]);if(q){en=i;A=q}}
        for(let k=0;k<n;k++){const i=(en-k+n)%n,q=isx(R[i],R[(i+1)%n],S[L-2],S[L-1]);if(q){ex=i;B=q;break}}if(!A||!B)throw new Error('karaso cut');
        const st=[B];for(let i=(ex+1)%n;;i=(i+1)%n){st.push(R[i]);if(i===en)break}st.push(A);const pb=[A];for(let i=(en+1)%n;;i=(i+1)%n){pb.push(R[i]);if(i===ex)break}pb.push(B);
        const mid=S.slice(1,L-1),cl=q=>q.filter((p,i)=>!i||Math.hypot(p[0]-q[i-1][0],p[1]-q[i-1][1])>.02),SO=offS(1.1),t1=toE(A[0],A[1]),q0=Ep(t1[0]+.2,9.3);
        return{st:cl(st),pb:cl(pb),A,B,all:cl(st.concat(mid)),pub:cl(pb.concat(mid.slice().reverse())),sol:cl(st.slice(1,-1).filter(p=>segD(p[0],p[1],S[L-2],S[L-1])[0]>1.1).concat([q0],SO.slice(1,L-1)))}};
      // the escalator (u0 top .. u1 foot) and the upper slab's edge, opened over it
      const ESC={v:3.7,w:1.62,uT:8,uB:16.5,u0:7.1,u1:17.4,e:.05},escH=u=>{let f=(ESC.uB-u)/(ESC.uB-ESC.uT);const e=ESC.e;f=f<=-e?0:f<e?(f+e)*(f+e)/(4*e):f>=1+e?1:f>1-e?1-(1+e-f)*(1+e-f)/(4*e):f;return y+.02+f*(Y1-y-.02)};
      const escY=(x,z,yy)=>{const e=toE(x,z);if(Math.abs(e[1]-ESC.v)>.62||e[0]<ESC.u0||e[0]>ESC.u1)return -99;const h=escH(e[0]);return yy>h-1&&yy<h+1.6?h:-99};
      const i0=(()=>{for(let i=0;i<m;i++)if(TG[i]===1&&TG[(i-1+m)%m]!==1)return i;return 0})();
      const Q1=[],TG1=[];for(let k=0;k<m;k++){const i=(i0+k)%m;if(k===1){for(const e of[[6.2,0],[6.2,6],[14.5,6],[14.5,1.4],[12.5,1.4]]){Q1.push(Ep(e[0],e[1]));TG1.push(1)}continue}Q1.push(Q[i].slice());TG1.push(TG[i])}
      const O1=mkO(Q1,TG1);
      // bar railing on a low curb with a timber handrail (both floors, everywhere in the video)
      const LO3=!!window.__LITE,TIM=C('#8a4a30'),CURB=C('#e6e1d6'),BAR=C('#34373a');
      const RAIL=(p0,p1,yy,nx,nz,up)=>{const l=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]);if(l<.05)return;const tx=(p1[0]-p0[0])/l,tz=(p1[1]-p0[1])/l,ry=Math.atan2(nx,nz),mx=(p0[0]+p1[0])/2,mz=(p0[1]+p1[1])/2;
        Gd.box(mx,yy,mz,l+.02,.13,.2,ry,CURB);Gd.box(mx,yy+.2,mz,l,.03,.035,ry,BAR);Gd.box(mx,yy+.98,mz,l,.03,.035,ry,BAR);Gd.box(mx,yy+1.04,mz,l+.04,.055,.1,ry,TIM);
        const k=Math.max(1,Math.round(l/(LO3?.2:.115)));for(let i=0;i<k;i++){const t=(i+.5)*l/k;Gd.box(p0[0]+tx*t,yy+.2,p0[1]+tz*t,.016,.79,.016,ry,BAR)}
        const n=Math.max(1,Math.round(l/1.7));for(let i=0;i<=n;i++){const t=i*l/n;Gd.box(p0[0]+tx*t,yy+.1,p0[1]+tz*t,.05,.95,.05,ry,BAR)}};
