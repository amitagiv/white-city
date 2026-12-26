  // ---------------------------------------------------------------- v146: planted medians. Where two one-way carriageways of the same street run side by side
  //  (הנוטר and the other divided streets), the street photos show a green strip between them: black-white kerb, low ground cover, young trees and tall dark
  //  green lamps with two arms. Without it the two asphalt strips touched and read as one very wide road.
  {try{const gctx=groundC.getContext('2d'),GRr=groundC.__GR||3,gx=x=>(x-B[0])/GRr,gz=z=>(z-B[2])/GRr,LM2=[],GRC=C('#a6a39b'),BLK=C('#2b2b2b'),WHT2=C('#e9e7e0'),TVM=(Gb,x,y,z)=>Gb.v(x,y,z,0,1,0,WHITE,(x-B[0])/(B[1]-B[0]),(z-B[2])/(B[3]-B[2]));
    const DV=ROADS.filter(R=>R.n&&R.mw>=8&&DRIVE.has(R.cls)&&R.cls!=='residential'&&!(window.__EYRBT||[]).some(q=>R.P.every(p=>Math.hypot(p[0]-q[0],p[1]-q[1])<q[2]+9)));let nM=0,mLen=0;
    const near2=(R,x,z,dx,dz)=>{let best=null;for(const Q of DV){if(Q===R||Q.n!==R.n)continue;for(let i=0;i<Q.P.length-1;i++){const a=Q.P[i],b=Q.P[i+1],ex=b[0]-a[0],ez=b[1]-a[1],L=Math.hypot(ex,ez);if(L<1)continue;if((ex*dx+ez*dz)/L>-.9)continue;const t=((x-a[0])*ex+(z-a[1])*ez)/(L*L);if(t<0||t>1)continue;const px=a[0]+ex*t,pz=a[1]+ez*t,d=Math.hypot(px-x,pz-z);if(d>5.5&&d<14&&(!best||d<best[2]))best=[px,pz,d]}}return best};
    const seen=[];
    for(const R of DV){let run=[];const flush=()=>{const S=run;run=[];if(S.length<10)return;const K=S.slice(3,-3);nM++;mLen+=K.length*1.5;
        const e=(k,o)=>{const p=K[k],a=K[Math.max(0,k-1)],b=K[Math.min(K.length-1,k+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,w=p[2]*(k===0||k===K.length-1?.35:1);return[p[0]-(b[1]-a[1])/l*w*o,p[1]+(b[0]-a[0])/l*w*o]};
        gctx.save();gctx.lineCap='butt';gctx.strokeStyle='#5f7f3c';gctx.lineWidth=Math.max(1.6,2.6/GRr);gctx.beginPath();K.forEach((p,i)=>i?gctx.lineTo(gx(p[0]),gz(p[1])):gctx.moveTo(gx(p[0]),gz(p[1])));gctx.stroke();gctx.restore();
        for(let k=0;k<K.length-1;k++){const A=e(k,-1),B_=e(k,1),D=e(k+1,1),E=e(k+1,-1),mx=(A[0]+D[0])/2,mz=(A[1]+D[1])/2,Y=(p,h)=>[p[0],meshY0(p[0],p[1])+h,p[1]],G=tb(mx,mz,'det'),Ga=tb(mx,mz,'apron'),col=k&1?BLK:WHT2;
          for(const[s,t,o]of[[A,E,-1],[B_,D,1]]){const l=Math.hypot(t[0]-s[0],t[1]-s[1])||1,nx=-(t[1]-s[1])/l*o,nz=(t[0]-s[0])/l*o,In=q=>[q[0]-nx*.2,q[1]-nz*.2];const a=o>0?s:t,b=o>0?t:s,ia=In(a),ib=In(b);
            G.quad(Y(b,.02),Y(a,.02),Y(a,.23),Y(b,.23),nx,0,nz,col);G.quad(Y(b,.23),Y(a,.23),Y(ia,.23),Y(ib,.23),0,1,0,col)}
          const v=[A,B_,D,E].map(p=>TVM(Ga,p[0],meshY0(p[0],p[1])+.215,p[1]));const up=(a,b,c)=>{const P=Ga.p,ux=P[b*3]-P[a*3],uz=P[b*3+2]-P[a*3+2],vx=P[c*3]-P[a*3],vz=P[c*3+2]-P[a*3+2];uz*vx-ux*vz>0?Ga.i.push(a,b,c):Ga.i.push(a,c,b)};up(v[0],v[1],v[2]);up(v[0],v[2],v[3]);
          const h=hs(mx*.7,mz*1.3);for(const s of LITE?[0]:[-.45,.45])bushes.push([mx+(B_[0]-A[0])*.5*s+(h-.5)*.3,meshY0(mx,mz)+.12,mz+(B_[1]-A[1])*.5*s+(h-.5)*.3,.34+h*.2]);
          if(k%6===0&&!LITE){const FP=window.__FLP=window.__FLP||{};(FP.fountain=FP.fountain||[]).push([mx,meshY0(mx,mz)+.2,mz,h*30,.72,h>.5?0:1])}if(k%20===9&&K.length>16){const y=meshY0(mx,mz)+.2,a=Math.atan2(E[0]-A[0],E[1]-A[1]);LM2.push([mx,mz,y,a]);obb(mx,mz,0,.12,.12,y+9,y-1)}
          else if(k%6===3){trees.push([mx,mz,.34+h*.14]);obb(mx,mz,0,.1,.1,meshY0(mx,mz)+4,meshY0(mx,mz)-1)}
          rbAdd(mx,mz,2.6,(x,z,d,h0)=>{const ex=D[0]-A[0]+E[0]-B_[0],ez=D[1]-A[1]+E[1]-B_[1],l=Math.hypot(ex,ez)||1,u=((x-mx)*ex+(z-mz)*ez)/l,w=((x-mx)*ez-(z-mz)*ex)/l;return Math.abs(u)<.85&&Math.abs(w)<K[k][2]?h0+.23:null})}};
      for(let i=0;i<R.P.length-1;i++){const a=R.P[i],b=R.P[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.5)continue;const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
        for(let t=0;t<L;t+=1.5){const x=a[0]+dx*t,z=a[1]+dz*t,q=near2(R,x,z,dx,dz);let ok=!!q;if(ok){const mx=(x+q[0])/2,mz=(z+q[1])/2,hw=Math.max(.75,Math.min(1.5,q[2]/2-2.95));
            if(!inEY(mx,mz)||XW.some(p=>Math.abs(p[0]-mx)<7&&Math.abs(p[1]-mz)<7&&Math.hypot(p[0]-mx,p[1]-mz)<6)||(window.__EYRBT||[]).some(p=>Math.hypot(p[0]-mx,p[1]-mz)<p[2]+15)||nearRoad(mx,mz,5,S=>DRIVE.has(S.cls)&&S.n!==R.n)||seen.some(p=>p[2]!==R&&Math.abs(p[0]-mx)<3&&Math.abs(p[1]-mz)<3))ok=false;else{seen.push([mx,mz,R]);if(run.length){const l=run[run.length-1],d=Math.hypot(l[0]-mx,l[1]-mz);if(d<.5)continue;if(d>4)flush()}run.push([mx,mz,hw])}}
          if(!ok)flush()}}
      flush()}
    if(LM2.length){const L=[],cG='#2c4238',add=(g,m)=>L.push({g,m,c:C(cG)});add(new THREE.CylinderGeometry(.07,.12,4.6,8),T_(0,2.3,0));add(new THREE.CylinderGeometry(.2,.24,.12,8),T_(0,.06,0));
      for(const s of[-1,1]){add(tubeG([[0,4.4,0],[s*.16,6,0],[s*.55,7.8,0],[s*1.15,8.9,0],[s*1.55,9.1,0]],.05),T_(0,0,0));add(new THREE.BoxGeometry(.62,.07,.26),T_(s*1.8,9.12,0))}
      const g=merge(L);(INAME='lamp_median',im(g,vcm({roughness:.45,metalness:.35}),LM2,o=>TR(o[0],o[2],o[1],0,o[3],0),true));if(N3.w_led)im(new THREE.BoxGeometry(.5,.02,.2),N3.w_led,LM2.flatMap(o=>[-1,1].map(s=>[...o,s])),o=>TR(o[0]+Math.cos(o[3])*1.8*o[4],o[2]+9.07,o[1]-Math.sin(o[3])*1.8*o[4],0,o[3],0),false)}
    if(nM)groundT.needsUpdate=true;window.__EYMED={nM,mLen,LM2};console.log('EY medians',nM,Math.round(mLen)+'m')}catch(e){console.error('EY medians',e)}}
