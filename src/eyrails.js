  // ---------------------------------------------------------------- v161: steel guard rails (מעקה בטיחות). Even Yehuda's fast edges had none, so a car left the road into the fields.
  //  Where they stand is a rule, not a measurement: roads of class secondary and up, on stretches with no sidewalk, building or junction, where the road bends (outer side) or the
  //  ground falls or rises beside it, .6 m outside the asphalt, runs of at least 24 m. The W-beam is one 4 m module (posts every 2 m, spacer blocks, bolts, reflectors) that bends in the shader where a car hits it (crashhole.js, k:'rail').
  if(!window.__ULTRA&&!window.__MIN){try{const T0=performance.now(),GP=[],BIG=new Set(['trunk','primary','secondary','motorway']);let runs=0;const used=new Set();
    const at=(R,i,t)=>{const a=R.P[i],b=R.P[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,k=Math.min(1,t/l);return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,(b[0]-a[0])/l,(b[1]-a[1])/l]};
    for(const R of ROADS){if(!BIG.has(R.cls))continue;
      // direction 12 m before and after every metre: how sharply it bends, and to which side
      const S=[];for(let i=0;i<R.P.length-1;i++){const l=Math.hypot(R.P[i+1][0]-R.P[i][0],R.P[i+1][1]-R.P[i][1]);for(let t=0;t<l;t+=1)S.push(at(R,i,t))}const N_=S.length;
      for(const sg of[1,-1]){let run=[];const need=S.map((p,i)=>{const a=S[Math.max(0,i-12)],b=S[Math.min(N_-1,i+12)],cr=(a[2]*b[3]-a[3]*b[2])*sg,ex=p[0]-p[3]*sg*(R.w/2+1),ez=p[1]+p[2]*sg*(R.w/2+1),fx=p[0]-p[3]*sg*(R.w/2+7),fz=p[1]+p[2]*sg*(R.w/2+7);return cr<-.13||Math.abs(meshY0(ex,ez)-meshY0(fx,fz))>1.1?1:0}),nd=new Uint8Array(N_);need.forEach((v,i)=>{if(v)for(let k=Math.max(0,i-18);k<=Math.min(N_-1,i+18);k++)nd[k]=1});let si=-1;
        const end=()=>{let L=0;for(let i=1;i<run.length;i++)L+=Math.hypot(run[i][0]-run[i-1][0],run[i][1]-run[i-1][1]);if(L>=24){runs++;// re-cut into 4 m modules
            let c=run[0],acc=0;for(let i=1;i<run.length;i++){const p=run[i];const d=Math.hypot(p[0]-c[0],p[1]-c[1]);if(d>=3.7){GP.push([c[0],c[1],p[0],p[1],p[2]]);c=p}}}run=[]};
        for(let i=0;i<R.P.length-1;i++){const l=Math.hypot(R.P[i+1][0]-R.P[i][0],R.P[i+1][1]-R.P[i][1]);for(let t=0;t<l;t+=1){si++;const[x,z,dx,dz]=at(R,i,t),nx=-dz*sg,nz=dx*sg;let o=1.5;while(o<R.w/2+3&&(paveAt(x+nx*o,z+nz*o)&1))o+=.25;const X=x+nx*(o+.6),Z=z+nz*(o+.6),key=Math.round(X/3)+'_'+Math.round(Z/3);
            const ok=nd[si]&&o<R.w/2+2.5&&!paveAt(X,Z)&&!paveAt(X+nx*2.2,Z+nz*2.2)&&!paveAt(X+nx*5,Z+nz*5)&&!(paveAt(X+dx*3,Z+dz*3)|paveAt(X-dx*3,Z-dz*3))&&!used.has(key)&&!nearB(X,Z,9)&&Math.abs(meshY0(X,Z)-meshY0(x+nx*(o-.4),z+nz*(o-.4)))<.6&&!INF.some(p=>p.c==='bus_stop'&&Math.abs(p.x-X)<9&&Math.abs(p.z-Z)<9);
            const last=run[run.length-1];if(!ok||last&&Math.hypot(last[0]-X,last[1]-Z)>2.2){end();if(!ok)continue}run.push([X,Z,sg])}}
        for(const q of run)used.add(Math.round(q[0]/3)+'_'+Math.round(q[1]/3));end()}}
    if(GP.length){const gal=C('#a9afb1'),dk=C('#8b9193'),L=[];
      // the beam: two waves, along x, facing +z (the road)
      const PR=[[-.155,0],[-.135,.035],[-.1,.075],[-.055,.075],[-.02,.012],[.02,.012],[.055,.075],[.1,.075],[.135,.035],[.155,0]],NX=LITE?8:20,P=[],I=[];for(let i=0;i<=NX;i++)for(const q of PR)P.push(-2.02+4.04*i/NX,.6+q[0],q[1]);const w=PR.length;for(let i=0;i<NX;i++)for(let j=0;j<w-1;j++){const a=i*w+j;I.push(a,a+w,a+1,a+1,a+w,a+w+1)}
      const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute(P,3));bg.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(P.length/3*2),2));bg.setIndex(I);bg.computeVertexNormals();L.push({g:bg,m:T_(0,0,0),c:gal});
      const post=x=>{L.push({g:new THREE.BoxGeometry(.012,1.1,.12,1,5,1),m:T_(x,.2,-.17),c:dk},{g:new THREE.BoxGeometry(.06,1.1,.012,1,5,1),m:T_(x,.2,-.23),c:dk},{g:new THREE.BoxGeometry(.06,1.1,.012,1,5,1),m:T_(x,.2,-.11),c:dk},{g:new THREE.BoxGeometry(.1,.28,.11),m:T_(x,.6,-.05),c:dk});for(const y of[.6])L.push({g:new THREE.SphereGeometry(.02,8,5),m:T_(x,y,.02),c:C('#70777a')})};post(-1);post(1);
      L.push({g:new THREE.BoxGeometry(.012,.07,.09),m:T_(0,.6,.055),c:C('#e8b21e')});
      const M=vcm({roughness:.42,metalness:.55,side:THREE.DoubleSide,envMapIntensity:.8});CRH.tag(M);INAME='guard_rail';
      const mt=o=>{const mx=(o[0]+o[2])/2,mz=(o[1]+o[3])/2,l=Math.hypot(o[2]-o[0],o[3]-o[1]),y0=meshY0(o[0],o[1]),y1=meshY0(o[2],o[3]);let ax=new THREE.Vector3(o[2]-o[0],y1-y0,o[3]-o[1]).normalize(),up=new THREE.Vector3(0,1,0),az=new THREE.Vector3().crossVectors(ax,up).normalize();if(o[4]>0){az.negate();ax.negate()}// the road lies on the other side of the outward normal
        const m=new THREE.Matrix4().makeBasis(ax.multiplyScalar(l/4),up,az);return m.setPosition(mx,(y0+y1)/2+.05,mz)};
      im(merge(L),M,GP,mt,true);for(const o of GP){const mx=(o[0]+o[2])/2,mz=(o[1]+o[3])/2,l=Math.hypot(o[2]-o[0],o[3]-o[1]),y=Math.max(meshY0(o[0],o[1]),meshY0(o[2],o[3]));obb(mx,mz,Math.atan2(o[3]-o[1],o[2]-o[0]),l/2,.1,y+.86,y-1).k={k:'rail',g:meshY0(mx,mz)+.05,lo:0}}}
    window.__EYGR_={GP,runs};console.log('EY v161 guard rails: runs',runs,'modules',GP.length,Math.round(performance.now()-T0),'ms')}catch(e){console.error('EY rails',e)}}
