/* --- real garments: separate cloth shells cut from the body with smooth hems, drape, folds and seams --- */
const GT=(()=>{// per-key representative data, built once
  const nk=MH.nk,rep=new Int32Array(nk).fill(-1);for(let i=0;i<MH.n;i++){const k=MH.nid[i];if(rep[k]<0&&!MH.isLash[i])rep[k]=i}
  const tris=[];const I=MH.idx;for(let t=0;t<I.length;t+=3){const a=MH.nid[I[t]],b=MH.nid[I[t+1]],c=MH.nid[I[t+2]];if(a!==b&&b!==c&&a!==c)tris.push(a,b,c)}
  return{nk,rep,tris:Int32Array.from(tris)}})();
function buildGarments(ctx){
  const{b,P,d,f,EY}=ctx,nk=GT.nk,rep=GT.rep,BNk=new Array(nk);
  const kp=new Float32Array(nk*3);for(let k=0;k<nk;k++){const i=rep[k];if(i<0)continue;kp[k*3]=P[i*3];kp[k*3+1]=P[i*3+1];kp[k*3+2]=P[i*3+2];BNk[k]=BN[MH.wi[i*4]]}
  // smoothed body: garments do not follow fine anatomy
  const sb=kp.slice(),mov=new Uint8Array(nk);for(let k=0;k<nk;k++){const bn=BNk[k];mov[k]=bn&&(bn!=='head'||kp[k*3+1]<1.5)&&(bn!=='hL'&&bn!=='hR')&&bn[0]!=='o'?1:0}
  // Taubin smoothing (no shrinking); breasts/chest get extra passes so tops drape over them
  const chestK=new Uint8Array(nk);for(let k=0;k<nk;k++){const y=kp[k*3+1];if(BNk[k]==='chest'&&kp[k*3+2]>-.02&&y>1.12&&y<1.42)chestK[k]=1}
  for(let it=0;it<36;it++){const lam=it%2?-.53:.5,np=sb.slice();for(let k=0;k<nk;k++){if(!mov[k]||(it>=16&&!chestK[k]))continue;const A=MH.adj[k];let x=0,y=0,z=0;for(const q of A){x+=sb[q*3];y+=sb[q*3+1];z+=sb[q*3+2]}const m=1/A.length;np[k*3]=sb[k*3]+(x*m-sb[k*3])*lam;np[k*3+1]=sb[k*3+1]+(y*m-sb[k*3+1])*lam;np[k*3+2]=sb[k*3+2]+(z*m-sb[k*3+2])*lam}sb.set(np)}
  for(let it=0;it<30;it++){const np=sb.slice();for(let k=0;k<nk;k++){if(!chestK[k])continue;const A=MH.adj[k];let x=0,y=0,z=0;for(const q of A){x+=sb[q*3];y+=sb[q*3+1];z+=sb[q*3+2]}const m=1/A.length;np[k*3]=sb[k*3]*.4+x*m*.6;np[k*3+1]=sb[k*3+1]*.4+y*m*.6;np[k*3+2]=sb[k*3+2]*.4+z*m*.6}sb.set(np)}
  // fabric bridges over the bust: dilate the chest front so it forms a soft dome instead of following the shape
  {const ck=[];for(let k=0;k<nk;k++)if(chestK[k]&&mov[k])ck.push(k);const nz=new Float32Array(ck.length);
    ck.forEach((k,i)=>{const x=sb[k*3],y=sb[k*3+1];let z=sb[k*3+2];for(const j of ck){const dx=sb[j*3]-x,dy=sb[j*3+1]-y,d2=dx*dx+dy*dy;if(d2>.0049)continue;const zz=sb[j*3+2]-d2*(dy<0?3.5:9)-(Math.sign(x)!==Math.sign(sb[j*3])?0:0);if(zz>z)z=zz}nz[i]=z});
    ck.forEach((k,i)=>{sb[k*3+2]=Math.max(sb[k*3+2],nz[i])});
    for(let it=0;it<8;it++){const np=sb.slice();for(const k of ck){const A=MH.adj[k];let z=0;for(const q of A)z+=sb[q*3+2];np[k*3+2]=sb[k*3+2]*.5+z/A.length*.5}sb.set(np)}}
  // never sink below the real skin
  for(let k=0;k<nk;k++){if(!mov[k])continue;const dx=sb[k*3]-kp[k*3],dy=sb[k*3+1]-kp[k*3+1],dz=sb[k*3+2]-kp[k*3+2];if(dx*dx+dy*dy+dz*dz<1e-10)continue}
  const nrm=(pos)=>{const acc=new Float32Array(nk*3),T=GT.tris;for(let t=0;t<T.length;t+=3){const a=T[t]*3,c1=T[t+1]*3,c2=T[t+2]*3,ux=pos[c1]-pos[a],uy=pos[c1+1]-pos[a+1],uz=pos[c1+2]-pos[a+2],vx=pos[c2]-pos[a],vy=pos[c2+1]-pos[a+1],vz=pos[c2+2]-pos[a+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;for(const q of[a,c1,c2]){acc[q]+=nx;acc[q+1]+=ny;acc[q+2]+=nz}}
    for(let k=0;k<nk;k++){const l=Math.hypot(acc[k*3],acc[k*3+1],acc[k*3+2])||1;acc[k*3]/=l;acc[k*3+1]/=l;acc[k*3+2]/=l}return acc};
  const kn=nrm(kp),sn=nrm(sb),cover=new Float32Array(nk).fill(-1);
  const B=MH.bones,leg=s=>{const t=B['t'+s],kn=B['s'+s],an=B['o'+s];return{t,kn,an}},LG={L:leg('L'),R:leg('R')};
  const chestR=(()=>{const bins=new Float32Array(36);for(let k=0;k<nk;k++){const y=sb[k*3+1];if(y<1.18||y>1.34)continue;const bn=BNk[k];if(bn!=='chest'&&bn!=='spine')continue;const x=sb[k*3],z=sb[k*3+2]+.03,a=Math.atan2(z,x),bi=((a/(2*PI)+1)%1*36)|0,r=Math.hypot(x,z);if(r>bins[bi])bins[bi]=r}
    for(let i=0;i<36;i++)if(!bins[i])bins[i]=(bins[(i+35)%36]+bins[(i+1)%36])/2;return a=>{const t=(a/(2*PI)+1)%1*36,i=Math.floor(t)%36,u=t-Math.floor(t);return bins[i]*(1-u)+bins[(i+1)%36]*u}})();
  const make=(spec)=>{
    const s=new Float32Array(nk),gp=new Float32Array(nk*3),use=new Uint8Array(nk);
    for(let k=0;k<nk;k++){if(rep[k]<0){s[k]=-1;continue}s[k]=spec.S(sb[k*3],sb[k*3+1],sb[k*3+2],BNk[k],k);if(s[k]>-.04)use[k]=1}
    for(let k=0;k<nk;k++){if(!use[k])continue;const x=sb[k*3],y=sb[k*3+1],z=sb[k*3+2],e=spec.E(x,y,z,BNk[k]);let px=x+sn[k*3]*e,py=y+sn[k*3+1]*e,pz=z+sn[k*3+2]*e;
      if(spec.drape){const r=spec.drape(px,py,pz,BNk[k]);if(r){px=r[0];py=r[1];pz=r[2]}}gp[k*3]=px;gp[k*3+1]=py;gp[k*3+2]=pz}
    for(let it=0;it<4;it++){const np=gp.slice();for(let k=0;k<nk;k++){if(!use[k]||!mov[k])continue;const A=MH.adj[k];let x=0,y=0,z=0,c=0;for(const q of A){if(!use[q])continue;x+=gp[q*3];y+=gp[q*3+1];z+=gp[q*3+2];c++}if(c){np[k*3]=gp[k*3]*.5+x/c*.5;np[k*3+1]=gp[k*3+1]*.5+y/c*.5;np[k*3+2]=gp[k*3+2]*.5+z/c*.5}}gp.set(np)}
    // cloth never dips inside the real skin (prevents poke-through at hems and collars)
    const minE=spec.minE||.0045;for(let k=0;k<nk;k++){if(!use[k]||!mov[k])continue;const dx=gp[k*3]-kp[k*3],dy=gp[k*3+1]-kp[k*3+1],dz=gp[k*3+2]-kp[k*3+2],dd=dx*kn[k*3]+dy*kn[k*3+1]+dz*kn[k*3+2];if(dd<minE){const m=minE-dd;gp[k*3]+=kn[k*3]*m;gp[k*3+1]+=kn[k*3+1]*m;gp[k*3+2]+=kn[k*3+2]*m}}
    const gn=nrm(gp);
    if(spec.F)for(let k=0;k<nk;k++){if(!use[k])continue;const a=spec.F(gp[k*3],gp[k*3+1],gp[k*3+2],BNk[k]);if(a){gp[k*3]+=gn[k*3]*a;gp[k*3+1]+=gn[k*3+1]*a;gp[k*3+2]+=gn[k*3+2]*a}}
    for(let k=0;k<nk;k++)if(s[k]>cover[k])cover[k]=s[k];
    const ids=new Int32Array(nk).fill(-1),cut=new Map(),W=(k)=>{const i=rep[k];return[0,1,2,3].map(q=>[BN[MH.wi[i*4+q]],MH.ww[i*4+q]/255])};
    const col=(x,y,z,k,edge)=>{const c=spec.C(x,y,z,BNk[k],edge);c.grp=spec.g;return c};
    const V=k=>{if(ids[k]<0){const x=gp[k*3],y=gp[k*3+1],z=gp[k*3+2];ids[k]=b.v(x,y,z,col(x,y,z,k,s[k]),W(k),(x+z)*9,y*9)}return ids[k]};
    const CUT=(a,c)=>{const key=a<c?a*nk+c:c*nk+a;if(cut.has(key))return cut.get(key);const t=s[a]/(s[a]-s[c]),x=lerp(gp[a*3],gp[c*3],t),y=lerp(gp[a*3+1],gp[c*3+1],t),z=lerp(gp[a*3+2],gp[c*3+2],t),kk=t<.5?a:c;
      const nx=lerp(gn[a*3],gn[c*3],t),ny=lerp(gn[a*3+1],gn[c*3+1],t),nz=lerp(gn[a*3+2],gn[c*3+2],t);const id=b.v(x,y,z,col(x,y,z,kk,0),W(kk),(x+z)*9,y*9);cut.set(key,id);hemN.set(id,[nx,ny,nz,x,y,z,kk]);return id};
    const hemN=new Map(),rim=[],T=GT.tris;
    for(let t=0;t<T.length;t+=3){const q=[T[t],T[t+1],T[t+2]];if(!use[q[0]]||!use[q[1]]||!use[q[2]])continue;const sv=q.map(k=>s[k]);if(sv[0]<0&&sv[1]<0&&sv[2]<0)continue;
      const poly=[],cuts=[];for(let e=0;e<3;e++){const a=q[e],c=q[(e+1)%3];if(s[a]>=0)poly.push(V(a));if((s[a]>=0)!==(s[c]>=0)){const id=CUT(a,c);poly.push(id);cuts.push(id)}}
      for(let e=1;e<poly.length-1;e++)b.t(poly[0],poly[e],poly[e+1]);if(cuts.length===2)rim.push(cuts)}
    // folded hem: give every opening a visible thickness
    const th=spec.th||.005;for(const[a,c]of rim){const A=hemN.get(a),C2=hemN.get(c);const ia=b.v(A[3]-A[0]*th,A[4]-A[1]*th-.003,A[5]-A[2]*th,col(A[3],A[4],A[5],A[6],0).multiplyScalar(.8),W(A[6]),0,0),ic=b.v(C2[3]-C2[0]*th,C2[4]-C2[1]*th-.003,C2[5]-C2[2]*th,col(C2[3],C2[4],C2[5],C2[6],0).multiplyScalar(.8),W(C2[6]),0,0);
      b.t(a,c,ic);b.t(a,ic,ia)}
  };
  /* ----- garment specs ----- */
  const sh=(c,k)=>c.clone().multiplyScalar(k),G0=0,DEN=5,LEA=6;
  const neckS=(x,y,z,big)=>{const r=Math.hypot(x/(big?.1:.083),(z+.012)/(big?.092:.077)),ny=1.41+.028*sm(.03,-.06,z)+(big?.03:0);return Math.max((r-1)*.08,ny-y)};
  const sideFold=(x,y,z)=>.0022*Math.sin(y*95+Math.atan2(z,x)*3);
  const top=(o)=>{const hem=o.hem||.925,sl=o.sleeve,ease=o.ease||.009;
    return{g:o.g||G0,th:o.th,
      S:(x,y,z,bn)=>{if(bn&&(bn==='hL'||bn==='hR'))return -1;if(bn==='head'&&y>1.49)return -1;if(bn&&(bn[0]==='u'||bn[0]==='f')){if(sl==='none')return -1;return y-(sl==='long'?.905:sl==='3q'?1.08:1.245)}
        let v=Math.min(y-hem,neckS(x,y,z,o.bigNeck));if(sl==='none'){const sx=Math.sign(x)*.17,dd=Math.hypot(x-sx,y-1.36,z+.01);v=Math.min(v,dd-.1)}if(o.open&&z>0&&y<1.44)v=Math.min(v,Math.abs(x)-.035-.025*sm(1.25,1.42,y));return v},
      E:(x,y,z,bn)=>ease+(bn&&(bn[0]==='u'||bn[0]==='f')?.004+(o.sleeve==='long'&&y<1.0?.005:0):0)+(y<1.05&&!(bn&&(bn!=='hL'&&bn!=='hR')&&bn[0]!=='c'&&bn[0]!=='s'&&(bn!=='hL'&&bn!=='hR'))?.0:0),
      drape:(x,y,z,bn)=>{if(!(bn==='hips'||bn==='spine'||bn==='chest'||bn[0]==='t'))return null;const a=Math.atan2(z+.03,x),r=Math.hypot(x,z+.03),R=chestR(a)+ease+(o.loose||0),w=sm(1.24,1.1,y)*.85;if(r>=R||w<=0)return null;const nr=lerp(r,R,w);return[x*nr/r,y,(z+.03)*nr/r-.03]},
      F:(x,y,z,bn)=>{let v=0;if(y<1.08&&(bn==='hips'||bn==='spine'||bn[0]==='t'))v+=.0026*Math.sin(y*110+Math.atan2(z,x)*2)*sm(1.08,.95,y);if(bn&&bn[0]==='f')v+=.003*Math.sin(y*140)*sm(1.04,1.12,y)*sm(1.2,1.12,y);if(bn&&bn[0]==='u'&&o.sleeve!=='long')v+=.002*Math.sin(y*120+x*60);return v},
      C:(x,y,z,bn,edge)=>{let c=o.col.clone();if(o.open&&z>0&&Math.abs(x)<.06&&y<1.44)c=c;if(edge<.014&&edge>=0)c=sh(c,.86);
        if(o.print&&z>.05&&Math.abs(x)<.075&&y>1.2&&y<1.34){const px=x/.075,py=(y-1.27)/.07;const pr=o.print;if(pr===1&&Math.hypot(px,py)<.65)c=o.pc.clone();if(pr===2&&Math.abs(py)<.18)c=o.pc.clone();if(pr===3&&Math.abs(px)<.8&&Math.abs(py)<.55&&((px*5|0)+(py*4|0))%2)c=o.pc.clone()}
        if(o.pocket&&z>.04&&Math.abs(x)<.115&&y>.95&&y<1.07){c=sh(c,Math.abs(Math.abs(x)-.115)<.008||Math.abs(y-1.07)<.007?.75:.95)}
        if(o.zip&&z>0&&Math.abs(Math.abs(x)-.035)<.006)c=sh(c,.7);
        return c}}};
  const pants=(o)=>{const cuff=o.short?.5:.085,waist=o.waist||1.0;
    const rmin=y=>o.short?.074:y<.5?lerp(.06,.067,sm(.1,.5,y)):.067+(y-.5)*.03;
    return{g:o.g||G0,th:.006,
      S:(x,y,z,bn)=>{if(!bn||bn[0]==='u'||bn[0]==='f'||(bn==='hL'||bn==='hR')||bn==='head')return -1;if(bn[0]==='o')return -1;return Math.min(waist-y,y-cuff)},
      E:(x,y,z,bn)=>(o.ease||.01)+(y<.55?.004:0),
      drape:(x,y,z,bn)=>{if(!(bn[0]==='t'||bn[0]==='s')||y>.8)return null;const L=LG[x>0?'L':'R'],a=y>L.kn[1]?L.kn:L.an,c_=y>L.kn[1]?L.t:L.kn,t=(y-a[1])/(c_[1]-a[1]),ax=lerp(a[0],c_[0],t),az=lerp(a[2],c_[2],t)+.008,dx=x-ax,dz=z-az,r=Math.hypot(dx,dz),R=rmin(y);if(r>=R)return null;const w=sm(.8,.62,y);const nr=lerp(r,R,w);return[ax+dx*nr/r,y,az+dz*nr/r]},
      F:(x,y,z,bn)=>{let v=0;if(!o.short&&y<.24)v+=.0045*Math.sin(y*150+Math.atan2(z,x)*3)*sm(.24,.12,y);if(y>.44&&y<.58)v+=.003*Math.sin(y*130+x*40)*(z<0?1:.5);if(y>.8&&y<.95&&Math.abs(x)<.12&&z>0)v+=.0018*Math.sin(x*160+y*40);return v},
      C:(x,y,z,bn,edge)=>{let c=o.col.clone();const lx=Math.abs(x);
        if(y>waist-.036){c=sh(c,.82);if(o.belt&&y<waist-.006&&y>waist-.03)c=o.belt.clone()}
        if(o.jeans){const L=LG[x>0?'L':'R'],ang=Math.atan2(z-L.kn[2],(x-L.kn[0])*Math.sign(x));if(y<.85&&Math.abs(ang)<.12)c=sh(c,.72);if(y<.8&&Math.abs(Math.abs(ang)-PI)<.1)c=sh(c,.78);
          if(z<-.04&&y>.84&&y<.95&&lx>.025&&lx<.12&&(Math.abs(lx-.025)<.006||Math.abs(lx-.12)<.006||Math.abs(y-.84)<.006))c=sh(c,.7);
          if(z>.02&&lx<.012&&y>.84&&y<waist-.03)c=sh(c,.75);if(z>0&&y>.6&&y<.85)c=c.lerp(C('#a9bccf'),.12*sm(.8,.65,y)*(z>.04?1:0));if(z>0&&y>.44&&y<.56)c=c.lerp(C('#b4c4d4'),.1)}
        if(edge<.012&&edge>=0&&y<.6)c=sh(c,.85);return c}}};
  const apron=(colr)=>{const NX=12,NY=16,ids=[],cc=colr.clone();cc.grp=0;
    for(let j=0;j<=NY;j++){const y=lerp(.58,1.38,j/NY);let zf=0;for(let k=0;k<nk;k++){const yy=sb[k*3+1];if(Math.abs(yy-y)<.025&&Math.abs(sb[k*3])<.15&&sb[k*3+2]>zf)zf=sb[k*3+2]}
      const row=[];for(let i=0;i<=NX;i++){const x=lerp(-.16,.16,i/NX)*(y>1.15?lerp(1,.62,sm(1.15,1.38,y)):1),z=zf+.022-Math.abs(x)*.12+.003*Math.sin(x*60+y*20);const w=y>1.02?[['chest',sm(1.02,1.2,y)],['spine',1-sm(1.02,1.2,y)]]:y>.9?[['hips',1]]:[['hips',.5],[x>0?'tL':'tR',.5]];row.push(b.v(x,y,z,cc,w,x*9,y*9))}ids.push(row)}
    for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){b.t(ids[j][i],ids[j][i+1],ids[j+1][i]);b.t(ids[j][i+1],ids[j+1][i+1],ids[j+1][i])}};
  return{make,cover,tops:{top,pants},apron,sh,G0,DEN,LEA};
}
