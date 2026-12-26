/* ---------- v174: clothes with weight ----------
   The people near the camera wear simulated cloth. Every garment gets a coarse net of points: shirt 16 round x 6 down, each sleeve 8 x 5,
   each trouser leg 8 x 6 (or one skirt 16 x 6). The top row is sewn to the body, the rest are free: gravity, the wind of the weather, the air the
   person runs through, threads that do not stretch, and the body underneath that they cannot enter. The visible garment follows the net in the
   vertex shader (two rows of texels per point: how far it moved, how its surface turned), so all its folds and seams stay.
   People far away keep the simple sway of v141. window.__CSIM {n = simulated now, K = strength, step} */
const CSIM=(()=>{
  const OFF=window.__MIN||window.__ULTRA||/[?&]nocloth\b/.test(location.search),PH=!!window.__MOB,LT=!!window.__LITE,S=PH?3:LT?5:8,FAR=PH?11:LT?15:20,NR=17,CW=32,NN=NR*16;
  // tubes: id -> [first column, columns, first row, rows, longest way from the body in metres, room towards the skin]
  const TB=[null,[0,16,0,6,.11,.012],[0,8,6,5,.06,.010],[8,8,6,5,.06,.010],[0,8,11,6,.055,.012],[8,8,11,6,.055,.012],[0,16,11,6,.17,.018]];
  const data=new Float32Array(CW*NR*S*4),tex=new THREE.DataTexture(data,CW,NR*S,THREE.RGBAFormat,THREE.FloatType);tex.minFilter=tex.magFilter=THREE.NearestFilter;tex.generateMipmaps=false;tex.needsUpdate=true;
  const GLV=`uniform sampler2D tCL;uniform vec4 uCL;attribute vec4 aCL;
vec4 clT(float c,float r){return texture2D(tCL,vec2((c+.5)/${CW}.,(uCL.x+r+.5)/${NR*S}.));}
void clS(out vec3 D,out vec3 N){D=vec3(0.);N=vec3(0.);if(uCL.x<0.||aCL.z<.5)return;float t=aCL.z,c0=(t>2.5&&t<3.5||t>4.5&&t<5.5)?8.:0.,n=(t<1.5||t>5.5)?16.:8.,r0=t<1.5?0.:t<3.5?6.:11.,nr=(t>1.5&&t<3.5)?5.:6.;
 float u=aCL.x/256.*n,v=min(aCL.y/255.,.9999)*(nr-1.),a=floor(u),b=floor(v),fu=u-a,fv=v-b;fu=fu*fu*(3.-2.*fu);float a1=c0+mod(a+1.,n);a=c0+mod(a,n);b+=r0;
 float w=smoothstep(0.,26.,aCL.w);
 D=mix(mix(clT(a,b).xyz,clT(a1,b).xyz,fu),mix(clT(a,b+1.).xyz,clT(a1,b+1.).xyz,fu),fv)*w;a+=16.;a1+=16.;
 N=mix(mix(clT(a,b).xyz,clT(a1,b).xyz,fu),mix(clT(a,b+1.).xyz,clT(a1,b+1.).xyz,fu),fv)*w;}
`;
  // how loose a garment hangs at least, from its sewn edge (0) to its free edge (1)
  const lsn=(t,h)=>t===1?.8*Math.pow(h,1.25):t===6?Math.pow(h,.8):t<4?.75*Math.pow(h,.9):.62*Math.pow(h,1.1);
  const cache=new WeakMap();
  // ---- the net of one avatar, made once from its garment ----
  function net(A){const g=A.geo;let R=cache.get(g);if(R!==undefined)return R;R=null;cache.set(g,null);const P=g.attributes.position&&g.attributes.position.array,HT=g.attributes.aHT&&g.attributes.aHT.array;if(!P||!HT||!A.sk)return null;
    const V=P.length/3,N=g.attributes.normal.array,U=g.attributes.uv.array,SI=g.attributes.skinIndex.array,SW=g.attributes.skinWeight.array,I=g.index.array,body=new Uint8Array(V),tube=new Uint8Array(V),cl=new Uint8Array(V*4);
    for(const q of g.groups)if(A.mats[q.materialIndex]&&A.mats[q.materialIndex].customProgramCacheKey&&/^rbskin2/.test(A.mats[q.materialIndex].customProgramCacheKey()))for(let i=q.start;i<q.start+q.count;i++)body[I[i]]=1;
    const J=i=>{const e=A.sk.inv[i].elements;return[-e[12],-e[13],-e[14]]},JT=[...Array(16).keys()].map(J);const ov=[0,0];let skirt=0,legs=0,inn=0;
    for(let v=0;v<V;v++){if(!body[v]||HT[v*4+3]<3)continue;let ar=0,al=0,lr=0,ll=0;for(let q=0;q<4;q++){const b=SI[v*4+q],w=SW[v*4+q];if(b>=4&&b<=6)al+=w;else if(b>=7&&b<=9)ar+=w;else if(b>=10&&b<=12)ll+=w;else if(b>=13&&b<=15)lr+=w}
      const part=Math.floor(U[v*2]+1e-4),x=P[v*3];let t=0;if(part===1){t=al>150?2:ar>150?3:1;if(t===1&&P[v*3+1]<JT[0][1]-.24&&Math.abs(x)<.02){ov[0]++;if(Math.abs(P[v*3+2]+.01)<.055)ov[1]++}}else if(part===2){t=x>=0?4:5;if(P[v*3+1]<JT[0][1]-.24){legs++;if(Math.abs(x)<.02){skirt++;if(Math.abs(P[v*3+2]+.01)<.055)inn++}}}tube[v]=t}
    const SK=legs>200&&skirt/legs>.02&&inn/skirt<.12;/* a skirt has cloth in front and behind but none between the legs */if(SK)for(let v=0;v<V;v++)if(tube[v]>3)tube[v]=6;
    if(ov[0]>12&&ov[1]/ov[0]>.12)for(let v=0;v<V;v++)if(tube[v]===1)tube[v]=P[v*3+1]<JT[0][1]-.05?(P[v*3]>=0?4:5):0;   // overalls: a stiff bib, two loose legs
    const hi=new Float32Array(7).fill(-9),lo=new Float32Array(7).fill(9);for(let v=0;v<V;v++){const t=tube[v];if(!t)continue;const y=P[v*3+1];if(y>hi[t])hi[t]=y;if(y<lo[t])lo[t]=y}
    const ctr=(t,y)=>{if(t===1||t===6)return[0,-.01];const[a,b,c]=t===2?[4,5,6]:t===3?[7,8,9]:t===4?[10,11,12]:[13,14,15],p=JT[a],q=JT[b],r=JT[c];const f=(m,n)=>{const k=Math.min(1,Math.max(0,(m[1]-y)/Math.max(.01,m[1]-n[1])));return[m[0]+(n[0]-m[0])*k,m[2]+(n[2]-m[2])*k]};return y>q[1]?f(p,q):f(q,r)};
    const acc=new Float32Array(NN*8),bw=new Float32Array(NN*16),used=[];
    for(let v=0;v<V;v++){const t=tube[v];if(!t||hi[t]-lo[t]<.03){tube[v]=0;continue}const T=TB[t],y=P[v*3+1],c=ctr(t,y),dx=P[v*3]-c[0],dz=P[v*3+2]-c[1],u=((Math.atan2(dx,dz)/6.283185307+1)%1),h=(hi[t]-y)/(hi[t]-lo[t]);
      cl[v*4]=Math.floor(u*256)&255;cl[v*4+1]=Math.round(Math.min(1,Math.max(0,h))*255);cl[v*4+2]=t;cl[v*4+3]=Math.min(255,Math.max(HT[v*4+3]*2,255*lsn(t,h)));
      const l=Math.hypot(dx,dz)||1,ow=(N[v*3]*dx+N[v*3+2]*dz)/l;if(ow<.15)continue;   // linings and the inner side of a hem do not count
      const a=u*T[1],b=h*(T[3]-1),a0=Math.floor(a),b0=Math.min(T[3]-2,Math.floor(b));for(let p=0;p<2;p++)for(let q=0;q<2;q++){const w=(p?a-a0:1-a+a0)*(q?b-b0:1-b+b0);if(w<.01)continue;const k=(T[2]+b0+q)*16+T[0]+(a0+p)%T[1],W=w*w;
        acc[k*8]+=P[v*3]*W;acc[k*8+1]+=P[v*3+1]*W;acc[k*8+2]+=P[v*3+2]*W;acc[k*8+3]+=N[v*3]*W;acc[k*8+4]+=N[v*3+1]*W;acc[k*8+5]+=N[v*3+2]*W;acc[k*8+6]+=HT[v*4+3]/127*W;acc[k*8+7]+=W;for(let q=0;q<4;q++)bw[k*16+SI[v*4+q]]+=SW[v*4+q]/255*W}}
    // points nobody owns take the mean of their neighbours
    const tb=SK?[1,2,3,6]:[1,2,3,4,5];
    for(const t of tb){const T=TB[t];let has=0;for(let r=0;r<T[3];r++)for(let c=0;c<T[1];c++)if(acc[((T[2]+r)*16+T[0]+c)*8+7]>.02)has++;if(has<T[1]*T[3]*.45){for(let v=0;v<V;v++)if(cl[v*4+2]===t)cl[v*4+2]=0;continue}used.push(t);
      for(let it=0;it<12;it++){let miss=0;for(let r=0;r<T[3];r++)for(let c=0;c<T[1];c++){const k=(T[2]+r)*16+T[0]+c;if(acc[k*8+7]>.02)continue;miss++;const L=[(T[2]+r)*16+T[0]+(c+1)%T[1],(T[2]+r)*16+T[0]+(c+T[1]-1)%T[1]];if(r)L.push(k-16);if(r<T[3]-1)L.push(k+16);
          let s=0;const b=new Float32Array(8),bb=new Float32Array(16);for(const q of L){const w=acc[q*8+7];if(w<=.02)continue;s++;for(let e=0;e<7;e++)b[e]+=acc[q*8+e]/w;for(let e=0;e<16;e++)bb[e]+=bw[q*16+e]/w}if(s){for(let e=0;e<7;e++)acc[k*8+e]=b[e]/s*.03;acc[k*8+7]=.03;for(let e=0;e<16;e++)bw[k*16+e]=bb[e]/s*.03}}if(!miss)break}}
    if(!used.length)return null;
    const p=new Float32Array(NN*3),n=new Float32Array(NN*3),w=new Float32Array(NN),bi=new Uint8Array(NN*4),bv=new Float64Array(NN*4);
    for(const t of used){const T=TB[t];for(let r=0;r<T[3];r++)for(let c=0;c<T[1];c++){const k=(T[2]+r)*16+T[0]+c,m=1/(acc[k*8+7]||1);for(let e=0;e<3;e++){p[k*3+e]=acc[k*8+e]*m;n[k*3+e]=acc[k*8+3+e]}const l=1/(Math.hypot(n[k*3],n[k*3+1],n[k*3+2])||1);n[k*3]*=l;n[k*3+1]*=l;n[k*3+2]*=l;w[k]=r?Math.max(acc[k*8+6]*m,lsn(t,r/(T[3]-1))):0;
      const o=[...Array(16).keys()].sort((a,b)=>bw[k*16+b]-bw[k*16+a]).slice(0,4);let s=0;for(const b of o)s+=bw[k*16+b];const lm=s*.005;s=0;for(const b of o)if(bw[k*16+b]>=lm)s+=bw[k*16+b];   // the weights must add up to exactly 1: leaving out tiny ones moved a point by centimetres 6 km from the origin and tore every shirt in town (v175-v180)
      for(let e=0;e<4;e++){const W=bw[k*16+o[e]];bi[k*4+e]=o[e];bv[k*4+e]=W>=lm?W/(s||1):0}}}
    const dr=lo[1]<JT[0][1]-.28;   // a dress: long, swings wide
    // threads: along the garment and round it, and one bending thread over two rows
    const E=[];const th=(a,b,s,ease)=>{E.push(a,b,Math.hypot(p[a*3]-p[b*3],p[a*3+1]-p[b*3+1],p[a*3+2]-p[b*3+2])*(ease||1.015),s)}/* ease: clothes are cut wider than the body, so the wind can fill them */;
    for(const t of used){const T=TB[t];for(let r=0;r<T[3];r++)for(let c=0;c<T[1];c++){const k=(T[2]+r)*16+T[0]+c;if(r)th(k-16,k,1);if(r>1)th(k-32,k,.25);if(r)th(k,(T[2]+r)*16+T[0]+(c+1)%T[1],.8,1+(t===6||dr?.3:t===1?.2:.1)*r/(T[3]-1))}}
    g.setAttribute('aCL',new THREE.BufferAttribute(cl,4));   // [round, down, tube, looseness], whole numbers
    R={p,n,w,bi,bv,E:new Float32Array(E),used,SK,dr,dbg:[skirt/legs,inn/skirt]};cache.set(g,R);return R}
  const slots=[];   // places in the world need 64 bits: the town lies 6 km from the origin, where 32 bits count in half millimetres
  for(let i=0;i<S;i++)slots.push({h:null,f:0,R:null,x:new Float64Array(NN*3),v:new Float64Array(NN*3),q:new Float64Array(NN*3),q0:new Float64Array(NN*3),nq:new Float32Array(NN*3),gd:new Float32Array(NN*3),dirty:0});
  let frame=0,cnt=0,did=false;const BM=[...Array(16)].map(()=>new THREE.Matrix4()),_i=new THREE.Matrix4();
  const wob=(x,y)=>Math.sin(x*1.7+Math.sin(y*2.3))*.6+Math.sin(x*3.9-y*1.3)*.4;
  function begin(){frame++;cnt=0;did=false}
  function end(){if(did)tex.needsUpdate=true;for(const s of slots)if(s.h&&s.f<frame-90){s.h=null}}
  function mat(o,row,dr){if(!o._pa)return;for(const m of o._pa){const U=m.userData&&m.userData.U;if(U&&U.uCL){U.uCL.value.x=row;U.uCL.value.y=dr?1:0;if(row>=0){U.uSw.value.x=U.uSw.value.y=0;U.uSw.value.z*=.55;U.uSy.value=0}}}}
  // after all poses of the frame are final
  function step(o,h,A,dt,d2,car){if(OFF||!A||!A.mh||A.mh[3]===undefined&&!A.mh)return;const max=api.max;
    if(car||h.umb===7||d2>FAR*FAR||cnt>=max||!o.m.visible){mat(o,-1);return}
    const R=net(A);if(!R){mat(o,-1);return}
    let s=null,old=null;for(const q of slots){if(q.h===h){s=q;break}if(!q.h){if(!old||old.h)old=q}else if(q.f<frame-1&&(!old||old.h&&q.f<old.f))old=q}
    let fresh=0;if(!s){if(!old){mat(o,-1);return}s=old;s.h=h;fresh=1}if(s.R!==R){s.R=R;fresh=1}if(s.f<frame-6)fresh=1;s.f=frame;cnt++;did=true;const row=slots.indexOf(s)*NR;
    const m=o.m;m.updateMatrixWorld(true);const inv=A.sk.inv;for(let i=0;i<16;i++)BM[i].multiplyMatrices(o.b[i].matrixWorld,inv[i]);
    const{p,n,w,bi,bv,E,used}=R,{x,v,q,q0,nq,gd}=s,sc=m.scale.x||1;let far=0;
    for(const t of used){const T=TB[t];for(let r=0;r<T[3];r++)for(let c=0;c<T[1];c++){const k=(T[2]+r)*16+T[0]+c,a=k*3,px=p[a],py=p[a+1],pz=p[a+2],nx=n[a],ny=n[a+1],nz=n[a+2];let X=0,Y=0,Z=0,NX=0,NY=0,NZ=0,GX=0,GY=0,GZ=0;
        for(let e=0;e<4;e++){const W=bv[k*4+e];if(!W)continue;const M=BM[bi[k*4+e]].elements;X+=W*(M[0]*px+M[4]*py+M[8]*pz+M[12]);Y+=W*(M[1]*px+M[5]*py+M[9]*pz+M[13]);Z+=W*(M[2]*px+M[6]*py+M[10]*pz+M[14]);NX+=W*(M[0]*nx+M[4]*ny+M[8]*nz);NY+=W*(M[1]*nx+M[5]*ny+M[9]*nz);NZ+=W*(M[2]*nx+M[6]*ny+M[10]*nz);GX-=W*M[4];GY-=W*M[5];GZ-=W*M[6]}
        const l=1/(Math.hypot(NX,NY,NZ)||1),gl=1/(Math.hypot(GX,GY,GZ)||1);nq[a]=NX*l;nq[a+1]=NY*l;nq[a+2]=NZ*l;gd[a]=-GX*gl;gd[a+1]=-1-GY*gl;gd[a+2]=-GZ*gl;q0[a]=q[a];q0[a+1]=q[a+1];q0[a+2]=q[a+2];q[a]=X;q[a+1]=Y;q[a+2]=Z;far=Math.max(far,Math.abs(X-q0[a])+Math.abs(Z-q0[a+2]))}}
    if(fresh||far>1.1){x.set(q);q0.set(q);v.fill(0)}
    // the arms: a shirt blown sideways stops at them
    const AR=api.arm;for(let i=0;i<6;i++){const e=o.b[4+i].matrixWorld.elements;AR[i*3]=e[12];AR[i*3+1]=e[13];AR[i*3+2]=e[14]}
    const near=(X,Y,Z)=>{let m=9;for(const i of[0,1,3,4]){const a=i*3,ux=AR[a+3]-AR[a],uy=AR[a+4]-AR[a+1],uz=AR[a+5]-AR[a+2],t=clamp(((X-AR[a])*ux+(Y-AR[a+1])*uy+(Z-AR[a+2])*uz)/(ux*ux+uy*uy+uz*uz||1),0,1),d=Math.hypot(X-AR[a]-ux*t,Y-AR[a+1]-uy*t,Z-AR[a+2]-uz*t);if(d<m)m=d}return m};
    // a skirt lies on the thighs: they push it out of their way
    const LG=api.leg;for(let i=0;i<6;i++){const e=o.b[10+i].matrixWorld.elements;LG[i*3]=e[12];LG[i*3+1]=e[13];LG[i*3+2]=e[14]}
    const RL=[.098,.072,.056,.098,.072,.056],legs=a=>{for(const i of[0,1,3,4]){const b=i*3,ux=LG[b+3]-LG[b],uy=LG[b+4]-LG[b+1],uz=LG[b+5]-LG[b+2],t=((x[a]-LG[b])*ux+(x[a+1]-LG[b+1])*uy+(x[a+2]-LG[b+2])*uz)/(ux*ux+uy*uy+uz*uz||1);if(t<.12&&(i===0||i===3)||t<0||t>1)continue;
        let dx=x[a]-LG[b]-ux*t,dy=x[a+1]-LG[b+1]-uy*t,dz=x[a+2]-LG[b+2]-uz*t;const d=Math.hypot(dx,dy,dz)||1e-5,R0=(RL[i]+(RL[i+1]-RL[i])*t)*sc;if(d>=R0)continue;const nd=(dx*nq[a]+dy*nq[a+1]+dz*nq[a+2])/d;if(nd<-.2){dx=nq[a];dy=nq[a+1];dz=nq[a+2];const g=R0+d*.5;x[a]=LG[b]+ux*t+dx*g;x[a+1]=LG[b+1]+uy*t+dy*g;x[a+2]=LG[b+2]+uz*t+dz*g}else{const g=R0/d;x[a]=LG[b]+ux*t+dx*g;x[a+1]=LG[b+1]+uy*t+dy*g;x[a+2]=LG[b+2]+uz*t+dz*g}}};
    // the person covers ground: the cloth is carried along by most of it, or a sprint would leave it at its limit all the time
    dt=Math.min(dt,.05);const ns=Math.min(PH?2:3,Math.max(1,Math.ceil(dt*75))),hs=dt/ns,wd=WX?WX.wind:2,wx=WX?WX.wx:1,wz=WX?WX.wz:0,ins=window.__INPIN||INTON?0:1,tm=game.time,K=api.K;
    const gust=ins*wd*(.55+.45*wob(tm*.9+h.sd,h.sd*.3)),damp=Math.exp(-hs*3.2),gr=9.81,it=PH?2:3;
    for(let z=1;z<=ns;z++){const f=z/ns;
      for(const t of used){const T=TB[t],soft=t===6||t===1&&R.dr?4.5:t===1?12:20;for(let r=0;r<T[3];r++)for(let c=0;c<T[1];c++){const k=(T[2]+r)*16+T[0]+c,a=k*3,W=w[k],X=q0[a]+(q[a]-q0[a])*f,Y=q0[a+1]+(q[a+1]-q0[a+1])*f,Z=q0[a+2]+(q[a+2]-q0[a+2])*f;if(W<.03){x[a]=X;x[a+1]=Y;x[a+2]=Z;continue}
          let vx=v[a]*damp,vy=v[a+1]*damp,vz=v[a+2]*damp;const nx=nq[a],ny=nq[a+1],nz=nq[a+2],fl=1+.7*wob(tm*5.1+c*1.9+r*.8+h.sd,r*1.7+tm*2.2);
          const ax=gust*wx*fl-vx,ay=-vy*.6,az=gust*wz*fl-vz,pr=ax*nx+ay*ny+az*nz,ap=clamp(pr*Math.abs(pr)*.55+pr*1.2,-60,60)*(pr>0?.42:1);   // the side away from the wind is sheltered by the body
            // wind and air resistance push square on the cloth
          vx+=(nx*ap+gd[a]*gr+(X-x[a])*soft)*hs;vy+=(ny*ap+gd[a+1]*gr+(Y-x[a+1])*soft)*hs;vz+=(nz*ap+gd[a+2]*gr+(Z-x[a+2])*soft)*hs;
          v[a]=x[a];v[a+1]=x[a+1];v[a+2]=x[a+2];x[a]+=vx*hs;x[a+1]+=vy*hs;x[a+2]+=vz*hs}}
      for(let i=0;i<it;i++){for(let e=0;e<E.length;e+=4){const a=E[e]*3,b=E[e+1]*3,wa=w[E[e]]<.03?0:1,wb=w[E[e+1]]<.03?0:1;if(!wa&&!wb||(e&0)!==0)continue;const dx=x[b]-x[a],dy=x[b+1]-x[a+1],dz=x[b+2]-x[a+2],l=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-6,L=E[e+2]*sc;let g=(l-L)/l/(wa+wb)*E[e+3];if(g<0)g*=.18;   // cloth does not stretch, but it folds
          x[a]+=dx*g*wa;x[a+1]+=dy*g*wa;x[a+2]+=dz*g*wa;x[b]-=dx*g*wb;x[b+1]-=dy*g*wb;x[b+2]-=dz*g*wb}
        for(const t of used){const T=TB[t];for(let r=1;r<T[3];r++)for(let c=0;c<T[1];c++){const k=(T[2]+r)*16+T[0]+c,a=k*3,W=w[k];if(W<.03)continue;const X=q0[a]+(q[a]-q0[a])*f,Y=q0[a+1]+(q[a+1]-q0[a+1])*f,Z=q0[a+2]+(q[a+2]-q0[a+2])*f;let dx=x[a]-X,dy=x[a+1]-Y,dz=x[a+2]-Z;
            const nx=nq[a],ny=nq[a+1],nz=nq[a+2],b=dx*nx+dy*ny+dz*nz,lim=-.0015+Math.min(.012,(dx*dx+dy*dy+dz*dz)*1.6);if(b<lim){const g=lim-b;dx+=nx*g;dy+=ny*g;dz+=nz*g}   // the skin is right behind it
            const l=Math.sqrt(dx*dx+dy*dy+dz*dz),M=(t===1&&R.dr?.2:T[4])*W*K;if(l>M){const g=M/l;dx*=g;dy*=g;dz*=g}if(t===1&&i===it-1&&(c>1&&c<7||c>9&&c<15)&&l>.012){for(let q=0;q<4;q++){const d=near(X+dx,Y+dy,Z+dz);if(d>.078||d>=near(X,Y,Z)-.002)break;dx*=.55;dy*=.55;dz*=.55}}x[a]=X+dx;x[a+1]=Y+dy;x[a+2]=Z+dz;if(t===6?r>1:t===1&&R.dr&&r>2)legs(a)}}}
      const ih=1/hs;for(const t of used){const T=TB[t];for(let r=0;r<T[3];r++)for(let c=0;c<T[1];c++){const k=(T[2]+r)*16+T[0]+c,a=k*3;if(w[k]<.03){v[a]=v[a+1]=v[a+2]=0;continue}v[a]=clamp((x[a]-v[a])*ih,-12,12);v[a+1]=clamp((x[a+1]-v[a+1])*ih,-12,12);v[a+2]=clamp((x[a+2]-v[a+2])*ih,-12,12)}}}
    // to the shader, in the person's own frame
    const M=m.matrixWorld.elements,i2=1/(M[0]*M[0]+M[1]*M[1]+M[2]*M[2]),i1=Math.sqrt(i2);
    for(const t of used){const T=TB[t],C=T[1],r0=T[2]*16+T[0];for(let r=0;r<T[3];r++)for(let c=0;c<C;c++){const k=r0+r*16+c,a=k*3,dx=x[a]-q[a],dy=x[a+1]-q[a+1],dz=x[a+2]-q[a+2],D=((row+T[2]+r)*CW+T[0]+c)*4;
        data[D]=(M[0]*dx+M[1]*dy+M[2]*dz)*i2;data[D+1]=(M[4]*dx+M[5]*dy+M[6]*dz)*i2;data[D+2]=(M[8]*dx+M[9]*dy+M[10]*dz)*i2;
        // turn of the surface = difference of the net's normals, now and at rest
        const L=(r0+r*16+(c+C-1)%C)*3,Rr=(r0+r*16+(c+1)%C)*3,U=(r?k-16:k)*3,B=(r<T[3]-1?k+16:k)*3;let nx=0,ny=0,nz=0;
        for(let g=0;g<2;g++){const z=g?q:x,sg=g?-1:1,ax=z[Rr]-z[L],ay=z[Rr+1]-z[L+1],az=z[Rr+2]-z[L+2],bx=z[B]-z[U],by=z[B+1]-z[U+1],bz=z[B+2]-z[U+2];const cx=by*az-bz*ay,cy=bz*ax-bx*az,cz=bx*ay-by*ax,l=sg/(Math.sqrt(cx*cx+cy*cy+cz*cz)||1);nx+=cx*l;ny+=cy*l;nz+=cz*l}
        const E1=D+64;data[E1]=(M[0]*nx+M[1]*ny+M[2]*nz)*i1;data[E1+1]=(M[4]*nx+M[5]*ny+M[6]*nz)*i1;data[E1+2]=(M[8]*nx+M[9]*ny+M[10]*nz)*i1}}
    mat(o,row,R.dr)}
  const api={begin,end,step,GLV,tex,slots,net,K:1,max:S,arm:new Float64Array(18),leg:new Float64Array(18),off:OFF,get n(){return cnt}};window.__CSIM=api;return api})();
