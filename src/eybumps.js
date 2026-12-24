  // ---------------------------------------------------------------- v114: speed bumps and outdoor stairs in Even Yehuda.
  //  Speed bumps (פסי האטה): on residential / living streets inside the town, one every ~110 m of street, at least 32 m from either end of
  //  the OSM way (the junctions), 25 m from a crosswalk. A 3 m asphalt hump 8 cm high (sine profile) across the asphalt, painted with
  //  black/white blocks, drawn on the bare terrain (meshY0) and added to window.__EYGY so the player, peds and cars ride over it.
  //  Stairs: every OSM `steps` way, and footway/path/pedestrian segments steeper than 1:6, get concrete steps (0.16 m risers) with
  //  galvanised handrails; their tread height also goes into __EYGY so you walk up them.
  {try{const T0=performance.now();const BMP=[],STP=[],GRD=new Map(),gk=(x,z)=>Math.floor(x/16)*100003+Math.floor(z/16);
    const reg=(o,x0,z0,x1,z1)=>{for(let i=Math.floor(x0/16);i<=Math.floor(x1/16);i++)for(let j=Math.floor(z0/16);j<=Math.floor(z1/16);j++){const k=i*100003+j;let L=GRD.get(k);if(!L)GRD.set(k,L=[]);L.push(o)}};
    const XWs=window.__XW||[],nearXW=(x,z,r)=>{for(const q of XWs)if(Math.abs(q[0]-x)<r&&Math.abs(q[1]-z)<r&&Math.hypot(q[0]-x,q[1]-z)<r)return true;return false};
    const nearRB=(x,z)=>{for(const q of(window.__EYRBT||[]))if(Math.hypot(q[0]-x,q[1]-z)<q[2]+22)return true;return false};
    const BUMPC=new Set(['residential','living_street','unclassified']);
    // ---- speed bumps
    // v162: רחוב השרון has its bumps where the GovMap photo shows them (x of the painted ramps), not one every 110 m
    const REAL={'השרון':[2648,2524,2128,1923,1851]};
    const bv=[],bc=[],cW=C('#e9e7df'),cK=C('#2c2d2e'),cA=C('#4a4b4c');
    for(const R of ROADS){if(!BUMPC.has(R.cls)||R.P.length<2)continue;let Ltot=0;const S=[];for(let i=0;i+1<R.P.length;i++){const a=R.P[i],b=R.P[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);S.push(l);Ltot+=l}
      const RL_=REAL[R.n],AT=[];if(RL_){let acc=0;for(let i=0;i<S.length;i++){const a=R.P[i][0],b=R.P[i+1][0];for(const X of RL_)if((X-a)*(X-b)<=0&&Math.abs(b-a)>.01)AT.push(acc+S[i]*(X-a)/(b-a));acc+=S[i]}}
      if(RL_?!AT.length:Ltot<80)continue;const n=RL_?AT.length:Math.max(1,Math.floor((Ltot-40)/110));
      for(let k=0;k<n;k++)for(const of_ of RL_?[0]:[0,7,-7,14,-14]){const at=RL_?AT[k]:Ltot*(k+1)/(n+1)+of_;if(!RL_&&(at<32||Ltot-at<32))continue;let acc=0,i=0;while(i<S.length-1&&acc+S[i]<at){acc+=S[i];i++}
        const a=R.P[i],b=R.P[i+1],l=S[i]||1,t=(at-acc)/l,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l;
        if(!RL_&&PKS.some(p=>Math.abs(p[0]-x)<7&&Math.abs(p[1]-z)<7&&Math.abs((p[0]-x)*dx+(p[1]-z)*dz)<4.6))continue;// v146: never across a painted bay
        if(!RL_&&(!inTown(x,z)||nearXW(x,z,25)||nearRB(x,z))||!(mask(x,z)&1))continue;
        // asphalt half-width measured from the mask, both sides
        const nx=-dz,nz=dx;let hw=[0,0];for(const s of[1,-1]){let v=0;while(v<R.w&&(mask(x+nx*s*(v+.25),z+nz*s*(v+.25))&1))v+=.25;hw[s>0?0:1]=v}
        if(hw[0]+hw[1]<3.5)continue;const W0=-hw[1]+.15,W1=hw[0]-.15,LL=3.0,H=.08;
        const o={x,z,dx,dz,nx,nz,W0,W1,L:LL,H};BMP.push(o);reg(o,x-8,z-8,x+8,z+8);
        const NU=Math.max(4,Math.round((W1-W0)/.5)),NV=8;const P=(u,v)=>{const px=x+nx*u+dx*(v-LL/2),pz=z+nz*u+dz*(v-LL/2);return[px,meshY0(px,pz)+.07+H*Math.pow(Math.sin(Math.PI*v/LL),1.4)+.004,pz]};
        for(let iu=0;iu<NU;iu++)for(let iv=0;iv<NV;iv++){const u0=W0+(W1-W0)*iu/NU,u1=W0+(W1-W0)*(iu+1)/NU,v0=LL*iv/NV,v1=LL*(iv+1)/NV;
          const col=cA;const A=P(u0,v0),B_=P(u1,v0),Cc=P(u1,v1),Dd=P(u0,v1);
          for(const q of[A,B_,Cc,A,Cc,Dd]){bv.push(q[0],q[1],q[2]);bc.push(col.r,col.g,col.b)}}
        // v146: like the street photos: rows of white triangles on both ramps, pointing up the hump, on plain dark asphalt
        for(let u=W0+.35;u+.55<W1;u+=.8)for(const e of[0,1])for(let k=0;k<4;k++){const V=t=>e?LL-.12-t*1.15:.12+t*1.15,w=t=>.275*(1-t),t0=k/4,t1=(k+1)/4,c=u+.275,L_=(uu,v)=>{const p=P(uu,v);p[1]+=.007;return p};
          const q=[L_(c-w(t0),V(t0)),L_(c+w(t0),V(t0)),L_(c+w(t1),V(t1)),L_(c-w(t1),V(t1))];for(const i of e?[0,2,1,0,3,2]:[0,1,2,0,2,3]){bv.push(...q[i]);bc.push(cW.r,cW.g,cW.b)}}break}}
    if(bv.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(bv,3));g.setAttribute('color',new THREE.Float32BufferAttribute(bc,3));g.computeVertexNormals();
      const m=new THREE.Mesh(g,vcm({roughness:.82}));m.receiveShadow=true;m.userData.ey=1;m.name='ey_bumps';scene.add(m)}
    // ---- stairs
    const SV=[],RL=[],cS=C('#b9b4aa'),cN=C('#9f9a90');const box=(cx,cy,cz,w,h,d,ry,col)=>{const g=new THREE.BoxGeometry(w,h,d);g.rotateY(ry);g.translate(cx,cy,cz);SV.push({g,m:T_(0,0,0),c:col})};
    const STEPC=new Set(['steps','footway','path','pedestrian']);let nSt=0;
    for(const R of ROADS){if(!STEPC.has(R.cls))continue;for(let i=0;i+1<R.P.length;i++){const a=R.P[i],b=R.P[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<2.5)continue;
        if(!inTown(a[0],a[1])&&R.cls!=='steps')continue;
        const ya=meshY0(a[0],a[1])+.12,yb=meshY0(b[0],b[1])+.12,dh=yb-ya;if(R.cls!=='steps'&&Math.abs(dh)/l<1/9)continue;if(Math.abs(dh)<.35)continue;
        const n=Math.max(2,Math.round(Math.abs(dh)/.16)),dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l,ry=Math.atan2(dx,dz),w=Math.max(1.6,R.w),tr=l/n;
        const o={x0:a[0],z0:a[1],dx,dz,l,w,ya,yb,n};STP.push(o);reg(o,Math.min(a[0],b[0])-w,Math.min(a[1],b[1])-w,Math.max(a[0],b[0])+w,Math.max(a[1],b[1])+w);nSt++;
        for(let k=0;k<n;k++){const yt=ya+dh*(dh>0?(k+1)/n:k/n),cx=a[0]+dx*tr*(k+.5),cz=a[1]+dz*tr*(k+.5),gb=Math.min(meshY0(cx,cz),yt)-.4;
          box(cx,(yt+gb)/2,cz,w,yt-gb,tr+.02,ry,k%2?cS:cN)}
        // handrails on both sides: posts every ~1.6 m and a sloped tube
        for(const s of[1,-1]){const ox=-dz*s*(w/2-.08),oz=dx*s*(w/2-.08),np=Math.max(2,Math.ceil(l/1.6));
          for(let k=0;k<=np;k++){const t=k/np,px=a[0]+dx*l*t+ox,pz=a[1]+dz*l*t+oz,yy=ya+dh*t+(dh>0?.08:-.0);box(px,yy+.47,pz,.045,.94,.045,ry,C('#9aa0a4'))}
          const L3=Math.hypot(l,dh),g=new THREE.CylinderGeometry(.025,.025,L3,8);g.rotateX(Math.PI/2);g.rotateX(-Math.atan2(dh,l));g.rotateY(ry);g.translate(a[0]+dx*l/2+ox,(ya+yb)/2+.95,a[1]+dz*l/2+oz);SV.push({g,m:T_(0,0,0),c:C('#a7adb1')})}}}
    if(SV.length){const m=new THREE.Mesh(merge(SV),vcm({roughness:.7,metalness:.1}));m.castShadow=m.receiveShadow=true;m.userData.ey=1;m.name='ey_stairs';scene.add(m)}
    // ---- heights: bumps add their profile, stairs set the tread height
    const g0=window.__EYGY;if(g0)window.__EYGY=(x,z)=>{let h=g0(x,z);if(h===null)return h;const L=GRD.get(gk(x,z));if(!L)return h;
      for(const o of L){if(o.H!==undefined){const ex=x-o.x,ez=z-o.z,u=ex*o.nx+ez*o.nz,v=ex*o.dx+ez*o.dz+o.L/2;if(u>o.W0&&u<o.W1&&v>0&&v<o.L)h+=o.H*Math.pow(Math.sin(Math.PI*v/o.L),1.4)}
        else{const ex=x-o.x0,ez=z-o.z0,t=ex*o.dx+ez*o.dz,u=ex*-o.dz+ez*o.dx;if(t>=0&&t<=o.l&&Math.abs(u)<o.w/2){const k=Math.min(o.n-1,Math.floor(t/o.l*o.n)),dh=o.yb-o.ya,yt=o.ya+dh*(dh>0?(k+1)/o.n:k/o.n);if(yt>h-.6)h=Math.max(h,yt)}}}
      return h};
    // v146: the steps under the front doors carry the player (eydet.js fills __EYSTG: [x,z,nx,nz,top,rise,steps])
    {const g1=window.__EYGY,SG=window.__EYSTG;if(g1&&SG)window.__EYGY=(x,z)=>{const h=g1(x,z);if(h===null)return h;const L=SG.get(Math.floor(x/8)*100003+Math.floor(z/8));if(!L)return h;let H=h;
      for(const q of L){const ax=x-q[0],az=z-q[1],d=ax*q[2]+az*q[3];if(d<-.3||d>.95+(q[6]-1)*.29)continue;if(Math.abs(az*q[2]-ax*q[3])>.86)continue;H=Math.max(H,q[4]-Math.max(0,Math.ceil((d-.95)/.29))*q[5])}return H}}
    window.__EYBUMP={BMP,STP};console.log('EY v114 bumps',BMP.length,'stairs',nSt,Math.round(performance.now()-T0),'ms')}catch(e){console.error('EY bumps',e)}}
  // v114: shade sails and other hung fabric move in the wind (world-space ripple, stronger towards the middle of each panel)
  {try{const m=MATS.sail;if(m){const ob=m.onBeforeCompile;m.onBeforeCompile=(sh,r)=>{if(ob)ob(sh,r);sh.uniforms.uT114=UT;
    sh.vertexShader='uniform float uT114;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{float w=sin(uT114*1.3+position.x*.7+position.z*.5)*.5+sin(uT114*2.1+position.z*1.3)*.25;transformed.y+=w*.07;transformed.x+=w*.02;}')};
    m.customProgramCacheKey=()=>'sail114';m.needsUpdate=true}window.__EYMATS=MATS}catch(e){}}
