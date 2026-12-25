/* ---------- v100 BUSH3: bushes are 3D. A lumpy solid shrub body (displaced sphere, leafy triplanar shading, AO) is drawn for every
   bush; near the camera hundreds of real 3D leaves (folded along the midrib, 4 triangles each) grow out of its surface. No cards. ---------- */
const BUSH3=(()=>{
  const MOB=!!window.__MOB,IOS=window.__MT0==='1',LITE=!!window.__LITE||!!window.__ULTRA;
  let sd=4711;const rq=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
  const h3=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)};
  const vn=(x,y,z)=>{const xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z),xf=x-xi,yf=y-yi,zf=z-zi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),w=zf*zf*(3-2*zf);
    const L=(a,b,t)=>a+(b-a)*t,c=(i,j,k)=>h3(xi+i,yi+j,zi+k);
    return L(L(L(c(0,0,0),c(1,0,0),u),L(c(0,1,0),c(1,1,0),u),v),L(L(c(0,0,1),c(1,0,1),u),L(c(0,1,1),c(1,1,1),u),v),w)};
  // shape: radius .8 with soft lumps, squashed, flat skirt sunk under the ground
  const CY=.12,RX=.8,RY=.62;
  const shape=(dx,dy,dz)=>{const l=Math.hypot(dx,dy,dz)||1;dx/=l;dy/=l;dz/=l;
    const n=.62*vn(dx*1.9+3,dy*1.9+7,dz*1.9+1)+.38*vn(dx*4.3+9,dy*4.3+2,dz*4.3+5);
    const r=.78+.42*n;let x=dx*RX*r,y=dy*RY*r,z=dz*RX*r;if(y<-.25)y=-.25+(y+.25)*2.2;return[x,y+CY,z,n]};
  // ---- body
  const mkBody=(PK,DT)=>{const g0=new THREE.IcosahedronGeometry(1,DT||(IOS||LITE?2:3)),p0=g0.attributes.position,M=new Map(),P=[],I=[];
    for(let i=0;i<p0.count;i++){const x=p0.getX(i),y=p0.getY(i),z=p0.getZ(i),k=Math.round(x*1e4)+','+Math.round(y*1e4)+','+Math.round(z*1e4);let j=M.get(k);if(j===undefined){j=P.length/3;M.set(k,j);P.push(x,y,z)}I.push(j)}
    const N=P.length/3,col=new Float32Array(N*3),pos=new Float32Array(N*3),pk=new Float32Array(N);
    for(let i=0;i<N;i++){const q=shape(P[i*3],P[i*3+1],P[i*3+2]);pos[i*3]=q[0];pos[i*3+1]=q[1];pos[i*3+2]=q[2];
      const up=Math.max(0,Math.min(1,(q[1]-CY+.45)/1.0)),ao=(.38+.62*up)*(.75+.35*q[3]);col[i*3]=ao;col[i*3+1]=ao;col[i*3+2]=ao;if(PK){const v=vn(q[0]*3.1+5,q[1]*3.1+1,q[2]*3.1+8);pk[i]=Math.max(0,Math.min(1,(v-.42)*3+up*.6))}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setAttribute('pk',new THREE.BufferAttribute(pk,1));g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere();return g};
  const body=mkBody(0),bodyP=mkBody(1);if(!window.__ULTRA){body.__lods=[mkBody(0,IOS||LITE?1:2),mkBody(0,1)];bodyP.__lods=[mkBody(1,IOS||LITE?1:2),mkBody(1,1)]}// v150: rounder near, 80 triangles from ~120 m
  const leafT=NAT.bushMat.map;
  const bodyMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.82,metalness:0,envMapIntensity:.2,color:new THREE.Color(1,1,1)});bodyMat.defines=Object.assign(bodyMat.defines||{},{WCDULL:1});
  bodyMat.customProgramCacheKey=()=>'bush3body';
  bodyMat.onBeforeCompile=s=>{s.uniforms.uLT={value:leafT};
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float pk;varying float vPk;varying vec3 vBW;varying vec3 vBN;').replace('#include <begin_vertex>',`#include <begin_vertex>
 vPk=pk;
#ifdef USE_INSTANCING
 vBW=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;vBN=mat3(modelMatrix)*mat3(instanceMatrix)*normal;
#else
 vBW=(modelMatrix*vec4(position,1.)).xyz;vBN=mat3(modelMatrix)*normal;
#endif`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uLT;varying float vPk;varying vec3 vBW;varying vec3 vBN;').replace('#include <map_fragment>',`
 vec3 bw=abs(normalize(vBN));bw=pow(bw,vec3(4.));bw/=bw.x+bw.y+bw.z;vec3 q=vBW*1.9;
 vec4 t1=texture2D(uLT,q.zy)*bw.x+texture2D(uLT,q.xz+.37)*bw.y+texture2D(uLT,q.xy+.71)*bw.z;
 vec4 t2=texture2D(uLT,q.zy*.53+.19)*bw.x+texture2D(uLT,q.xz*.53+.6)*bw.y+texture2D(uLT,q.xy*.53+.4)*bw.z;
 vec4 tx=mix(t1,t2,step(t1.a,.5));vec3 lc=pow(tx.rgb,vec3(2.2));
 vec3 al=mix(vec3(.03,.05,.018),lc*.42,smoothstep(.2,.7,tx.a));al=mix(al,vec3(.42,.02,.16)*(.55+.6*tx.a),vPk*smoothstep(.15,.6,tx.a+.2));diffuseColor.rgb*=al;`)};
  // ---- 3D leaves: 6 vertices, folded along the midrib, slightly cupped
  const NL=IOS?220:MOB||LITE?380:900;
  const mkLeaves=(NL,PINK)=>{const P=[],Nn=[],Cc=[],I=[];const GR=[[.050,.120,.030],[.068,.155,.036],[.088,.180,.048],[.045,.100,.026],[.110,.200,.060],[.140,.195,.055]];
    const v3=(a,b,c)=>new THREE.Vector3(a,b,c),Q=new THREE.Quaternion();
    for(let k=0;k<NL;){
      let dx,dy,dz;do{dx=rq()*2-1;dy=rq()*2-1;dz=rq()*2-1}while(dx*dx+dy*dy+dz*dz>1||dx*dx+dy*dy+dz*dz<.05||dy<-.4);
      const q=shape(dx,dy,dz),c=v3(q[0],q[1],q[2]),n=v3(q[0],(q[1]-CY)*1.6,q[2]).normalize();c.addScaledVector(n,-.02+rq()*.05);
      const bract=PINK&&rq()<.42,up=Math.max(0,Math.min(1,(c.y-CY+.5)/1.2)),g0=bract?[.50,.025,.17]:GR[Math.floor(rq()*GR.length)],shC=(.6+.55*up)*(.85+rq()*.3),yl=rq()<.05;
      let t0=v3(rq()-.5,rq()-.5,rq()-.5);t0.addScaledVector(n,-t0.dot(n)).normalize();const m=bract?3:4+Math.floor(rq()*3),a0=rq()*6.28;
      for(let j=0;j<m&&k<NL;j++,k++){
        Q.setFromAxisAngle(n,a0+j*6.283/m+(rq()-.5)*.5);const dir=t0.clone().applyQuaternion(Q).multiplyScalar(.9).addScaledVector(n,.2+rq()*.3).normalize();
        // leaf plane: contains dir, tilted toward the sky
        let ln=n.clone().addScaledVector(dir,-n.dot(dir)).add(v3(0,.25,0));ln.addScaledVector(dir,-ln.dot(dir)).normalize();
        const sx=new THREE.Vector3().crossVectors(ln,dir).normalize();
        const L=bract?.1+rq()*.05:.16+rq()*.1,W=L*(bract?.75:.38+rq()*.14),fold=W*(.16+rq()*.14),droop=L*(.1+rq()*.15);
        const st=c.clone().addScaledVector(dir,.015),P0=st,
          l1=st.clone().addScaledVector(dir,L*.38).addScaledVector(sx,W*.5).addScaledVector(ln,fold),r1=st.clone().addScaledVector(dir,L*.38).addScaledVector(sx,-W*.5).addScaledVector(ln,fold),
          mid=st.clone().addScaledVector(dir,L*.45),
          l2=st.clone().addScaledVector(dir,L*.72).addScaledVector(sx,W*.34).addScaledVector(ln,fold*.5-droop*.4),r2=st.clone().addScaledVector(dir,L*.72).addScaledVector(sx,-W*.34).addScaledVector(ln,fold*.5-droop*.4),
          tip=st.clone().addScaledVector(dir,L).addScaledVector(ln,-droop);
        const i0=P.length/3,vs=[P0,l1,mid,r1,l2,r2,tip],ns=[ln,ln.clone().addScaledVector(sx,.5).normalize(),ln,ln.clone().addScaledVector(sx,-.5).normalize(),ln.clone().addScaledVector(sx,.35).normalize(),ln.clone().addScaledVector(sx,-.35).normalize(),ln];
        const sh=shC*(.9+rq()*.2);
        for(let e=0;e<7;e++){const v=vs[e];P.push(v.x,v.y,v.z);Nn.push(ns[e].x,ns[e].y,ns[e].z);const f=e===0?.55:e===6?1.12:e===2?.9:1;Cc.push(g0[0]*sh*f*(yl?2.2:1),g0[1]*sh*f*(yl?1.3:1),g0[2]*sh*f)}
        I.push(i0,i0+1,i0+2, i0,i0+2,i0+3, i0+1,i0+4,i0+2, i0+2,i0+5,i0+3, i0+4,i0+6,i0+2, i0+2,i0+6,i0+5)}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(Cc,3));g.setIndex(I);g.computeBoundingSphere();return g};
  // v145: green bushes wear a coat of photographed leaf sprigs (bent cards, round normals): dense at every distance, 1/10 of the triangles
  const mkSprigs=n=>{const P=[],Nn=[],U=[],Cc=[],I=[],v=(a,b,c)=>new THREE.Vector3(a,b,c);
    for(let k=0;k<n;k++){const y=1-(k+.5)/n*1.85,r=Math.sqrt(Math.max(0,1-y*y)),a=k*2.39996+rq()*.5,q=shape(Math.cos(a)*r,y,Math.sin(a)*r);
      const c=v(q[0],q[1],q[2]),nn=v(q[0],(q[1]-CY)*1.5+.12,q[2]).normalize();let t=v(rq()-.5,rq()*.9-.1,rq()-.5);t.addScaledVector(nn,-t.dot(nn)).normalize();
      const L=.5+rq()*.24,w=L*.52,out=.35+rq()*.5,d1=t.clone().addScaledVector(nn,out).normalize(),d2=t.clone().addScaledVector(nn,out-.75).normalize(),sx=new THREE.Vector3().crossVectors(nn,d1).normalize();
      const b0=c.clone().addScaledVector(nn,-.1).addScaledVector(t,-L*.35),b1=b0.clone().addScaledVector(d1,L*.55),b2=b1.clone().addScaledVector(d2,L*.45);
      const up=Math.max(0,Math.min(1,(c.y-CY+.5)/1.1)),sh=(.62+.5*up)*(.82+rq()*.36),yl=rq()*.25,u0=rq()<.5?0:1,i0=P.length/3;
      [[b0,0],[b1,.55],[b2,1]].forEach(([p,e])=>{for(const s of[-1,1]){const x=p.clone().addScaledVector(sx,s*w).addScaledVector(nn,-.05*L);P.push(x.x,x.y,x.z);const m=nn.clone().addScaledVector(d1,.3*(e-.3)).addScaledVector(sx,s*.25).normalize();Nn.push(m.x,m.y,m.z);U.push(s<0?u0:1-u0,e);const f=sh*(.62+.45*e);Cc.push(f*(.9+yl),f,f*.86)}});
      for(const o of[0,2])I.push(i0+o,i0+o+1,i0+o+2,i0+o+2,i0+o+1,i0+o+3)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(Cc,3));g.setIndex(I);g.computeBoundingSphere();return g};
  const leaves=mkSprigs(IOS||window.__ULTRA?90:MOB||LITE?130:210),sprigMat=NAT.sprigMat();let leavesP=null;
  const leafMat=NAT.windShader(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.74,metalness:0,envMapIntensity:.22,side:THREE.DoubleSide,color:new THREE.Color(1,1,1)}),2,.03,true);
  CRH.tag(bodyMat,sprigMat,leafMat);// v161: a car can break a gap into a hedge
  // ---- instancing: one set per list (bushes, flowering shrubs); near bushes get the leaves
  const SETS=[],RN=IOS?28:MOB||LITE?42:70,CS=16,last={x:1e9,z:1e9,t:0};
  const key=(i,j)=>(i+4096)*8192+(j+4096);
  function add(list,o){const pink=!!(o&&o.pink),mt=q=>{const s=q[3],sy=Math.max(.55,s)*(.85+.15*h3(q[0],q[2],1));
      return pink?TR(q[0],q[1]+.95*s,q[2],0,q[0]*3+q[2],0,s*1.05,s*1.55,s*1.05):q[4]!==undefined?TR(q[0],q[1],q[2],0,q[4]+(h3(q[2],q[0],2)>.5?Math.PI:0),0,s*1.5,sy*.92,s*.8)/* a hedge: long along the wall, narrow across */:TR(q[0],q[1],q[2],0,q[0]*5+q[2],0,s,sy,s)},MAT=new Float32Array(list.length*16);list.forEach((q,k)=>mt(q).toArray(MAT,k*16));// v167: plain numbers instead of 39,000 matrix objects
    INAME=pink?'bush_pink':'bush';let ki=0;const mm=new THREE.Matrix4(),im=inst(pink?bodyP:body,bodyMat,list,()=>mm.fromArray(MAT,16*ki++),true),GRID=new Map();
    for(let k=0;k<list.length;k++){const q=list[k],kk=key(Math.floor(q[0]/CS),Math.floor(q[2]/CS));let c=GRID.get(kk);if(!c)GRID.set(kk,c=[]);c.push(k)}
    if(pink&&!leavesP)leavesP=mkLeaves(Math.round(NL*.8),1);
    const cap=pink?(IOS?40:MOB||LITE?80:160):(IOS?260:MOB||LITE?500:1300),L=new THREE.InstancedMesh(pink?leavesP:leaves,pink?leafMat:sprigMat,cap);L.count=0;L.castShadow=false;L.receiveShadow=true;L.frustumCulled=false;
    L.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(L);SETS.push({list,MAT,GRID,L,cap});last.t=0;return im}
  LODI.RULE.push(n=>n==='bush'||n==='bush_pink'?(IOS||MOB||LITE?230:330):/^(door_|mail_)/.test(n)?(LITE?140:220):0);// v167: smaller than a pixel beyond this
  const init=list=>add(list);
  const put=(L,n,M,k)=>{const A=L.instanceMatrix.array;for(let a=0,o=n*16,p=k*16;a<16;a++)A[o+a]=M[p+a]};
  function fill(S,cx,cz){const{list,MAT,GRID,L,cap}=S,i0=Math.floor((cx-RN)/CS),i1=Math.floor((cx+RN)/CS),j0=Math.floor((cz-RN)/CS),j1=Math.floor((cz+RN)/CS),cand=[];
    for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const c=GRID.get(key(i,j));if(!c)continue;
      for(const k of c){const q=list[k],d=Math.hypot(q[0]-cx,q[2]-cz);if(d<=RN)cand.push(d,k)}}
    let n=0;const cp_=Math.round(cap*Math.min(1,Q_.tree));if(cand.length/2>cp_){const ix=[];for(let q=0;q<cand.length;q+=2)ix.push(q);ix.sort((a,b)=>cand[a]-cand[b]);for(const q of ix){if(n>=cp_)break;put(L,n++,MAT,cand[q+1])}}
    else for(let q=0;q<cand.length;q+=2)put(L,n++,MAT,cand[q+1]);
    L.count=n;L.instanceMatrix.needsUpdate=true}
  function frame(){if(!SETS.length)return;const cx=camera.position.x,cz=camera.position.z,now=performance.now();
    if(Math.hypot(cx-last.x,cz-last.z)<1.5&&now-last.t<350)return;last.x=cx;last.z=cz;last.t=now;for(const S of SETS)fill(S,cx,cz)}
  const B={init,add,frame,body,leaves,bodyMat,leafMat,SETS,get n(){return SETS.map(S=>S.L.count)},NL};window.__BUSH3=B;return B})();
