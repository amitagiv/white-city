/* ---------- v50: living ocean ----------
   Waves: a dense 720 m patch that follows the camera, displaced by 5 Gerstner waves on the GPU (steep crests, whitecaps),
   faded out at its edge and near the shore; the big ocean plane is cut away under it. OCEAN.h/hs give the same surface on the CPU
   (swimmer bob, boats ride and pitch on the swell).
   Under water: hold C while swimming to dive, Space to come up. Sand sea floor, coral reefs (branching, brain, table, sea fans,
   anemones, kelp, rocks), schools of reef fish and sharks around the camera; blue fog, light shafts and caustics below the surface. */
const OCEAN=(()=>{
  const LITE=!!window.__LITE,ULTRA=!!window.__ULTRA,SEA=-.6,T=UT;
  function mergeG(list){const gs=list.map(g=>{g=g.index?g.toNonIndexed():g;if(!g.attributes.normal)g.computeVertexNormals();return g});let n=0;for(const g of gs)n+=g.attributes.position.count;
    const P=new Float32Array(n*3),N=new Float32Array(n*3);let o=0;for(const g of gs){P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);o+=g.attributes.position.count}
    const m=new THREE.BufferGeometry();m.setAttribute('position',new THREE.BufferAttribute(P,3));m.setAttribute('normal',new THREE.BufferAttribute(N,3));return m}
  // ---------------- waves (same maths on GPU and CPU)
  const WV=[[.97,.24,52,.75,.6],[.62,.78,29,.45,.65],[-.31,.95,16,.22,.7],[.89,-.45,9,.11,.75],[.12,-.99,4.8,.05,.8]];  // dir x,z, wavelength, amplitude, steepness
  let AMP=1;
  const shoreD=(x,z)=>{const d1=262+Math.hypot(Math.max(Math.abs(x)-262,0),Math.max(Math.abs(z)-262,0)),d2=Math.hypot(x,z+640)+146,d3=Math.hypot(Math.max(Math.abs(x-318)-31,0),Math.max(Math.abs(z)-322,0))+300;return Math.min(d1,d2,d3)};
  const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
  // waves never reach the ground: amplitude fades with water depth (total crest height <= .7 x depth), flat on land
  function depthK(x,z,amp){const d=SEA-groundY(x,z);return d<=0?0:Math.min(1,d*.45/Math.max(.2,amp))*sm(0,.3,d)}
  function ampAt(x,z){return AMP*(.25+.75*sm(296,360,shoreD(x,z)))*(Math.hypot(x+35,z-640)<45?0:1)*depthK(x,z,AMP)}
  // depth map around the camera for the GPU (R = water depth / 8 m), rebuilt in slices when the camera moves on
  const DN=window.__LITE?128:256,DS=1024,uDC={value:new THREE.Vector2(1e6,1e6)};
  const mkD=()=>{const t=new THREE.DataTexture(new Uint8Array(DN*DN),DN,DN,THREE.LuminanceFormat,THREE.UnsignedByteType);t.magFilter=t.minFilter=THREE.LinearFilter;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.generateMipmaps=false;t.needsUpdate=true;return t};
  const DT=[mkD(),mkD()],uDT={value:DT[0]};let dBuild=null,dCur=0;
  function depthStep(cx,cz){
    if(!dBuild){if(Math.hypot(cx-uDC.value.x,cz-uDC.value.y)<120)return;dBuild={x:Math.round(cx/8)*8,z:Math.round(cz/8)*8,row:0,t:DT[1-dCur]}}
    const B=dBuild,A=B.t.image.data,first=uDC.value.x>1e5,rows=first?DN:(window.__LITE?8:16);
    const t0=performance.now();for(let r=0;r<rows&&B.row<DN&&(first||performance.now()-t0<2);r++,B.row++){const z=B.z+((B.row+.5)/DN-.5)*DS;for(let i=B.col|0;i<DN;i++){if(!first&&!(i&7)&&performance.now()-t0>2){B.col=i;return}const x=B.x+((i+.5)/DN-.5)*DS,d=SEA-groundY(x,z);A[B.row*DN+i]=d<=0?0:Math.min(255,Math.round(d/8*255))}B.col=0}
    if(B.row>=DN){B.t.needsUpdate=true;uDT.value=B.t;uDC.value.set(B.x,B.z);dCur=1-dCur;dBuild=null}}
  function h(x,z){const t=T.value,a=ampAt(x,z);let y=0;for(const[dx,dz,L,A]of WV){const k=2*PI/L,c=Math.sqrt(9.8/k);y+=A*a*Math.sin(k*(dx*x+dz*z)-c*k*t)}return y}
  function hs(x,z){const e=1.2;return[h(x,z),(h(x+e,z)-h(x-e,z))/(2*e),(h(x,z+e)-h(x,z-e))/(2*e)]}
  const GL_WAVES=WV.map(([dx,dz,L,A,Q])=>'w(p,vec2('+dx.toFixed(3)+','+dz.toFixed(3)+'),'+L.toFixed(2)+','+A.toFixed(3)+','+Q.toFixed(2)+',D,N);').join('');
  let lpx=1e9,lpz=0,hasW=true;const PATCH=LITE?420:720,SEG=LITE?110:230;
  const uPC={value:new THREE.Vector2()},uPR={value:PATCH*.47},uAmp={value:1};
  const WGL=`uniform float uAmp;uniform vec2 uPC;uniform vec2 uDC;uniform sampler2D uDT;varying float vCrest;float wA;
float shD(vec2 q){float d1=262.+length(max(abs(q)-262.,0.));float d2=length(q-vec2(0.,-640.))+146.;float d3=length(max(abs(q-vec2(318.,0.))-vec2(31.,322.),0.))+300.;return min(min(d1,d2),d3);}
void w(vec2 p,vec2 d,float L,float A,float Q,inout vec3 D,inout vec3 N){float k=6.2831853/L,c=sqrt(9.8/k),f=k*(dot(d,p)-c*uWT);float a=A*uAmp*wA;
  D.x+=Q*a*d.x*cos(f);D.z+=Q*a*d.y*cos(f);D.y+=a*sin(f);N.x-=d.x*k*a*cos(f);N.z-=d.y*k*a*cos(f);N.y-=Q*k*a*sin(f);}
`;
  function patchMat(){const m=waterMat.clone();m.side=THREE.DoubleSide;m.opacity=.9;
    m.onBeforeCompile=s=>{waterMat.onBeforeCompile(s);s.uniforms.uPC=uPC;s.uniforms.uAmp=uAmp;s.uniforms.uDC=uDC;s.uniforms.uDT=uDT;
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uWT;'+WGL)
        .replace('#include <beginnormal_vertex>','vec3 wwp=(modelMatrix*vec4(position,1.)).xyz;vec2 p=wwp.xz;wA=(.25+.75*smoothstep(296.,360.,shD(p)))*(1.-smoothstep('+(PATCH*.33).toFixed(1)+','+(PATCH*.47).toFixed(1)+',length(p-uPC)))*(length(p-vec2(-35.,640.))<45.?0.:1.);{float dep=texture2D(uDT,(p-uDC)/1024.+.5).r*8.;wA*=min(1.,dep*.45/max(.2,uAmp))*smoothstep(0.,.3,dep);}vec3 D=vec3(0.),N=vec3(0.,1.,0.);'+GL_WAVES+'vec3 objectNormal=normalize(N);vCrest=clamp(D.y/(.7*uAmp+.01),0.,1.)*wA;\n#ifdef USE_TANGENT\nvec3 objectTangent=vec3(1.,0.,0.);\n#endif')
        .replace('#include <begin_vertex>','vec3 transformed=position+D;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vCrest;')
        .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{float fo=smoothstep(.55,.95,vCrest)*(.55+.45*sin(vWW.x*.9+vWW.z*.7+uWT*1.3));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.92,.96,.97),fo*.75);diffuseColor.a=mix(diffuseColor.a,1.,fo*.6);}')};
    m.customProgramCacheKey=()=>'wcwaves';return m}
  function oceanMat(){const m=waterMat.clone();m.onBeforeCompile=s=>{waterMat.onBeforeCompile(s);s.uniforms.uPC=uPC;s.uniforms.uPR=uPR;
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec2 uPC;uniform float uPR;').replace('#include <map_fragment>','if(length(vWW.xz-uPC)<uPR)discard;\n#include <map_fragment>')};
    m.customProgramCacheKey=()=>'wcocean';return m}
  let patch=null;
  if(!ULTRA){const g=new THREE.PlaneGeometry(PATCH,PATCH,SEG,SEG);g.rotateX(-PI/2);{const u=g.attributes.uv;for(let k=0;k<u.count;k++)u.setXY(k,u.getX(k)*PATCH/2600*150,u.getY(k)*PATCH/2600*150)}
    patch=new THREE.Mesh(g,patchMat());patch.position.y=SEA;patch.frustumCulled=false;patch.renderOrder=1;scene.add(patch);
    if(window.__WATER){window.__WATER.material=oceanMat()}}
  // ---------------- sea floor: sand mesh around the camera, rebuilt from groundY when the camera moves on
  const FLOOR=LITE?260:440,FS=LITE?52:96;let floor=null,fc=null;
  const sandM=new THREE.MeshStandardMaterial({map:gSand.map,normalMap:gSand.normalMap,color:C('#ffffff'),vertexColors:true,roughness:.95});
  const SC1=new THREE.Color('#d9c89c').convertSRGBToLinear(),SC2=new THREE.Color('#0b3f57').convertSRGBToLinear(),_sc=new THREE.Color();
  function buildFloor(cx,cz){const g=new THREE.PlaneGeometry(FLOOR,FLOOR,FS,FS);g.rotateX(-PI/2);const P=g.attributes.position,U=g.attributes.uv;
    const CA=new Float32Array(P.count*3);for(let k=0;k<P.count;k++){const x=P.getX(k)+cx,z=P.getZ(k)+cz,y=groundY(x,z);P.setY(k,y<-.4?y-.05:-60);U.setXY(k,x/6,z/6);_sc.copy(SC1).lerp(SC2,sm(.5,14,SEA-y));CA[k*3]=_sc.r;CA[k*3+1]=_sc.g;CA[k*3+2]=_sc.b}g.setAttribute('color',new THREE.BufferAttribute(CA,3));g.computeVertexNormals();
    if(floor){floor.geometry.dispose();floor.geometry=g}else{floor=new THREE.Mesh(g,sandM);floor.receiveShadow=true;scene.add(floor)}floor.position.set(cx,0,cz)}
  // ---------------- reefs: instanced corals placed on the sea floor in 40 m cells (deterministic), only within ~200 m
  const rnd=s=>{s=Math.sin(s*12.9898)*43758.5453;return s-Math.floor(s)};
  const CORALS=(()=>{const L=[];const M=(o)=>new THREE.MeshStandardMaterial(Object.assign({roughness:.8,metalness:0,vertexColors:false},o));
    const branch=(()=>{const parts=[];const add=(x,y,z,l,r,ax,az,d)=>{const c=new THREE.CylinderGeometry(r*.6,r,l,6,1);c.translate(0,l/2,0);c.rotateZ(az);c.rotateX(ax);c.translate(x,y,z);parts.push(c);
        if(d>0){const tx=x-Math.sin(az)*l*Math.cos(ax),ty=y+Math.cos(az)*l*Math.cos(ax),tz=z+Math.sin(ax)*l;for(let i=0;i<3;i++)add(tx,ty,tz,l*.72,r*.7,ax+(i-1)*.5,az+(i%2?.55:-.55),d-1)}};
      add(0,0,0,.45,.07,0,0,3);return mergeG(parts)})();
    const brain=new THREE.SphereGeometry(.6,18,12,0,PI*2,0,PI/2);{const p=brain.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=1+.07*Math.sin(x*22)*Math.sin(z*22)+.05*Math.sin((x+z)*31);p.setXYZ(i,x*n,y*n*.75,z*n)}brain.computeVertexNormals()}
    const table=mergeG([new THREE.CylinderGeometry(.08,.12,.4,7).translate(0,.2,0),new THREE.CylinderGeometry(.9,.7,.08,14).translate(0,.44,0)]);
    const fan=new THREE.PlaneGeometry(1.1,1.0,6,6);{const p=fan.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i)+.5;p.setY(i,y);p.setZ(i,.08*Math.sin(x*4)+.06*Math.sin(y*5))}fan.computeVertexNormals()}
    const anem=mergeG(Array.from({length:16},(_,i)=>{const c=new THREE.CylinderGeometry(.012,.025,.28,4);c.translate(0,.14,0);c.rotateZ(Math.cos(i*2.4)*.5);c.rotateX(Math.sin(i*2.4)*.5);c.translate(Math.cos(i)*.06,0,Math.sin(i)*.06);return c}));
    const kelp=new THREE.PlaneGeometry(.22,3.2,1,10);kelp.translate(0,1.6,0);
    const rock=new THREE.IcosahedronGeometry(.9,1);{const p=rock.attributes.position;for(let i=0;i<p.count;i++){const n=.75+.45*rnd(i*7.1);p.setXYZ(i,p.getX(i)*n,p.getY(i)*n*.6,p.getZ(i)*n)}rock.computeVertexNormals()}
    const sway=m=>{m.onBeforeCompile=s=>{s.uniforms.uWT=UT;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uWT;').replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat ph=instanceMatrix[3].x*.7+instanceMatrix[3].z*.4;transformed.x+=sin(uWT*1.1+ph+position.y*1.3)*.12*position.y;transformed.z+=cos(uWT*.9+ph)*.08*position.y;\n#endif')};m.customProgramCacheKey=()=>'wcsway';return m};
    L.push({g:branch,m:M({}),n:LITE?120:400,cols:['#ff7f50','#e8a0c8','#ffb347','#c86dd7','#f4e04d'],s:[1.2,2.6]},
      {g:brain,m:M({roughness:.9}),n:LITE?60:200,cols:['#c9a46a','#9fbf6b','#d98c5f','#b6a2d8'],s:[.8,2.0]},
      {g:table,m:M({}),n:LITE?40:125,cols:['#8fb9a8','#d6a77a','#a6c48a'],s:[1.0,2.2]},
      {g:fan,m:sway(M({side:THREE.DoubleSide,roughness:.7})),n:LITE?50:175,cols:['#b03a8a','#e2574c','#f2a93b','#7b4fb0'],s:[.7,1.6]},
      {g:anem,m:sway(M({emissive:C('#2a0a2a')})),n:LITE?60:225,cols:['#ff6fb5','#9b6bff','#55e0c8','#ffa24f'],s:[.8,1.6]},
      {g:kelp,m:sway(M({side:THREE.DoubleSide,roughness:.6})),n:LITE?100:375,cols:['#4f7a2a','#6b8c32','#3d6b3a'],s:[.6,1.4]},
      {g:rock,m:M({roughness:.95}),n:LITE?60:175,cols:['#6b6a63','#7d776b','#5d625f'],s:[.6,2.2]});
    for(const c of L){c.im=new THREE.InstancedMesh(c.g,c.m,c.n);c.im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);c.im.count=0;c.im.frustumCulled=false;c.im.castShadow=false;c.im.receiveShadow=true;
      c.im.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(c.n*3),3);scene.add(c.im)}
    return L})();
  const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_v=new THREE.Vector3(),_s=new THREE.Vector3(),_c=new THREE.Color(),_e=new THREE.Euler();
  function placeReefs(cx,cz){const used=CORALS.map(()=>0),R=LITE?120:210,cs=12;
    for(let gx=Math.floor((cx-R)/cs);gx<=Math.floor((cx+R)/cs);gx++)for(let gz=Math.floor((cz-R)/cs);gz<=Math.floor((cz+R)/cs);gz++){
      const seed=gx*73.13+gz*19.7,x0=gx*cs,z0=gz*cs;if(Math.hypot(x0-cx,z0-cz)>R)continue;
      const reef=Math.sin(x0*.021+1.3)*Math.cos(z0*.017-.4)+.6*Math.sin((x0+z0)*.011);if(reef<-.25)continue;   // reef bands
      const n=(reef>.4?6:3)+Math.floor(rnd(seed)*(reef>.4?8:4));
      for(let i=0;i<n;i++){const x=x0+rnd(seed+i*3.1)*cs,z=z0+rnd(seed+i*5.7)*cs,y=groundY(x,z),dep=SEA-y;if(dep<1.4||dep>16)continue;
        const ti=Math.floor(rnd(seed+i*9.3)*CORALS.length),C_=CORALS[ti];if(used[ti]>=C_.n)continue;
        let s=C_.s[0]+(C_.s[1]-C_.s[0])*rnd(seed+i*2.2);if(C_.g===CORALS[5].g)s=Math.min(s,(dep-.6)/3.2);else s=Math.min(s,dep*.45);if(s<.25)continue;_e.set((rnd(seed+i)-.5)*.3,rnd(seed+i*4.4)*6.3,(rnd(seed+i*6.6)-.5)*.3);_q.setFromEuler(_e);_v.set(x,y-.05,z);_s.set(s,s,s);_m.compose(_v,_q,_s);
        C_.im.setMatrixAt(used[ti],_m);_c.set(C_.cols[Math.floor(rnd(seed+i*8.8)*C_.cols.length)]).convertSRGBToLinear();C_.im.setColorAt(used[ti],_c);used[ti]++}}
    CORALS.forEach((C_,i)=>{C_.im.count=used[i];C_.im.instanceMatrix.needsUpdate=true;if(C_.im.instanceColor)C_.im.instanceColor.needsUpdate=true})}
  // ---------------- fish: schools of reef fish (instanced, tail wiggle in the vertex shader), each school wanders over the reef
  const fishG=(()=>{const g=new THREE.SphereGeometry(.5,10,6);g.scale(.16,.42,1);const t=new THREE.ConeGeometry(.22,.35,4);t.rotateX(-PI/2);t.scale(.15,1,1);t.translate(0,0,-.62);const d=new THREE.ConeGeometry(.12,.25,3);d.translate(0,.25,-.05);d.scale(.1,1,1);const m=mergeG([g,t,d]);m.rotateY(0);return m})();
  const fishM=new THREE.MeshStandardMaterial({roughness:.35,metalness:.35,envMapIntensity:.8});
  fishM.onBeforeCompile=s=>{s.uniforms.uWT=UT;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uWT;').replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat fp=instanceMatrix[3].x*3.1+instanceMatrix[3].y*1.7;transformed.x+=sin(uWT*14.+fp+position.z*4.)*.09*smoothstep(.1,-.6,position.z);\n#endif')};fishM.customProgramCacheKey=()=>'wcfish';
  const NF=LITE?120:420,fish=new THREE.InstancedMesh(fishG,fishM,NF);fish.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(NF*3),3);fish.frustumCulled=false;fish.count=0;scene.add(fish);
  const FCOL=['#ffd21f','#1e6cff','#ff7a1a','#2fd1d1','#f2f2f2','#8a2be2','#ff3d6e','#9be15d'];
  const schools=[];const fishes=[];
  function spawnSchools(cx,cz){schools.length=0;fishes.length=0;let n=0;const NS=LITE?6:14;
    for(let s=0;s<NS&&n<NF;s++){let x,z,y,ok=false;for(let t=0;t<12&&!ok;t++){x=cx+(Math.random()-.5)*(s<5?70:260);z=cz+(Math.random()-.5)*(s<5?70:260);y=groundY(x,z);ok=SEA-y>2.5&&SEA-y<30}if(!ok)continue;
      const sc={x,z,y:Math.min(SEA-1,y+1+Math.random()*Math.min(4,SEA-y-1.5)),a:Math.random()*6.3,sp:1+Math.random()*1.5,size:.3+Math.random()*.5,col:FCOL[s%FCOL.length]};schools.push(sc);
      const k=Math.min(NF-n,12+Math.floor(Math.random()*26));for(let i=0;i<k;i++){fishes.push({s:sc,o:new THREE.Vector3((Math.random()-.5)*5,(Math.random()-.5)*1.6,(Math.random()-.5)*5),ph:Math.random()*6.3,
        sz:sc.size*(.8+Math.random()*.4)});_c.set(sc.col).convertSRGBToLinear();fish.setColorAt(n,_c);n++}}
    fish.count=n;if(fish.instanceColor)fish.instanceColor.needsUpdate=true}
  function updateFish(dt){const t=T.value;
    for(const sc of schools){sc.a+=(Math.sin(t*.13+sc.x)*.25)*dt;const nx=sc.x+Math.sin(sc.a)*sc.sp*dt,nz=sc.z+Math.cos(sc.a)*sc.sp*dt,gy=groundY(nx,nz);
      if(SEA-gy<2.2||SEA-gy>35){sc.a+=PI*dt*2}else{sc.x=nx;sc.z=nz;sc.y+=((Math.min(SEA-.9,gy+1.2+1.5*Math.sin(t*.2+sc.x)))-sc.y)*dt*.5}}
    fishes.forEach((f,i)=>{const sc=f.s,w=Math.sin(t*.8+f.ph)*.6;_v.set(sc.x+f.o.x+Math.sin(t*.7+f.ph)*.8,sc.y+f.o.y+w*.3,sc.z+f.o.z+Math.cos(t*.6+f.ph)*.8);
      _e.set(0,sc.a+Math.sin(t*1.3+f.ph)*.25,0);_q.setFromEuler(_e);_s.setScalar(f.sz);_m.compose(_v,_q,_s);fish.setMatrixAt(i,_m)});fish.instanceMatrix.needsUpdate=true}
  // ---------------- sharks: lofted body with fins; tail sways; they patrol deeper water around the camera
  const sharkG=(()=>{const st=[[1.7,.02,.02],[1.4,.16,.18],[1.0,.3,.34],[.4,.42,.45],[-.2,.42,.44],[-.8,.32,.33],[-1.3,.18,.2],[-1.7,.08,.1],[-1.95,.04,.06]];
    const P=[],I=[],M=16;for(const[z,w,hh]of st)for(let j=0;j<=M;j++){const a=j/M*2*PI;P.push(Math.cos(a)*w,Math.sin(a)*hh*(Math.sin(a)<0?.85:1),z)}
    for(let i=0;i<st.length-1;i++)for(let j=0;j<M;j++){const a=i*(M+1)+j,b=a+1,c=a+M+1,d=c+1;I.push(a,c,b,b,c,d)}
    const body=new THREE.BufferGeometry();body.setAttribute('position',new THREE.Float32BufferAttribute(P,3));body.setIndex(I);body.computeVertexNormals();
    const fin=(pts,th)=>{const sh=new THREE.Shape();pts.forEach(([a,b],k)=>k?sh.lineTo(a,b):sh.moveTo(a,b));const g=new THREE.ExtrudeGeometry(sh,{depth:th,bevelEnabled:false});g.translate(0,0,-th/2);return g};
    const dorsal=fin([[0,0],[-.25,.62],[-.55,.6],[-.6,0]],.05);dorsal.rotateY(-PI/2);dorsal.translate(0,.4,.25);
    const tailU=fin([[0,0],[-.55,.85],[-.75,.82],[-.35,0]],.04);tailU.rotateY(-PI/2);tailU.translate(0,0,-1.75);
    const tailL=fin([[0,0],[-.4,-.5],[-.55,-.45],[-.3,0]],.04);tailL.rotateY(-PI/2);tailL.translate(0,0,-1.75);
    const pec=s=>{const g=fin([[0,0],[-.55,.15],[-.75,.1],[-.35,-.05]],.04);g.rotateX(PI/2);g.rotateZ(s*.35);g.translate(s*.38,-.18,.5);if(s<0)g.scale(1,1,1);return g};
    const m=mergeG([body,dorsal,tailU,tailL,pec(1),pec(-1)]);m.scale(1.25,1.25,1.25);return m})();
  const sharkM=new THREE.MeshStandardMaterial({color:C('#5f6d78'),roughness:.55,metalness:.15});
  sharkM.onBeforeCompile=s=>{s.uniforms.uWT=UT;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uWT;varying float vUy;').replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat sp=instanceMatrix[3].x*.37;transformed.x+=sin(uWT*3.2+sp-position.z*1.4)*.18*smoothstep(.6,-2.4,position.z);\n#endif\nvUy=normal.y;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vUy;').replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.88,.86),smoothstep(-.1,-.5,vUy));')};sharkM.customProgramCacheKey=()=>'wcshark';
  const NS=LITE?2:5,sharks=new THREE.InstancedMesh(sharkG,sharkM,NS);sharks.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(NS*3).fill(1),3);sharks.frustumCulled=false;sharks.count=0;scene.add(sharks);const SH=[];
  function spawnSharks(cx,cz){SH.length=0;for(let i=0;i<NS;i++){for(let t=0;t<20;t++){const x=cx+(Math.random()-.5)*(i<2?90:300),z=cz+(Math.random()-.5)*(i<2?90:300),y=groundY(x,z);if(SEA-y>5){SH.push({cx:x,cz:z,r:18+Math.random()*30,a:Math.random()*6.3,sp:(.12+Math.random()*.08)*(Math.random()<.5?1:-1),y:Math.min(SEA-2,y+2+Math.random()*(SEA-y-4)),s:.9+Math.random()*.7});break}}}sharks.count=SH.length}
  function updateSharks(dt){SH.forEach((S,i)=>{S.a+=S.sp*dt;const x=S.cx+Math.cos(S.a)*S.r,z=S.cz+Math.sin(S.a)*S.r,gy=groundY(x,z);if(SEA-gy<3){S.sp*=-1;S.a+=S.sp*dt*2}
      _v.set(x,Math.max(gy+1.2,S.y+Math.sin(T.value*.3+i)*.6),z);_e.set(0,Math.atan2(-Math.sin(S.a)*Math.sign(S.sp),Math.cos(S.a)*Math.sign(S.sp))+(S.sp>0?0:0),0);
      const dx=-Math.sin(S.a)*Math.sign(S.sp),dz=Math.cos(S.a)*Math.sign(S.sp);_e.set(0,Math.atan2(dx,dz),0);_q.setFromEuler(_e);_s.setScalar(S.s);_m.compose(_v,_q,_s);sharks.setMatrixAt(i,_m)});sharks.instanceMatrix.needsUpdate=true}
  // ---------------- under water: fog, tint, light shafts and caustics (CSS overlay), dive control
  const ov=document.createElement('div');ov.style.cssText='position:absolute;inset:0;pointer-events:none;display:none;z-index:2;mix-blend-mode:screen;background:radial-gradient(ellipse at 50% -10%,rgba(120,220,255,.35),rgba(10,60,90,.15) 60%,rgba(0,20,40,.35)),repeating-linear-gradient(100deg,rgba(255,255,255,.0) 0 40px,rgba(190,240,255,.05) 50px,rgba(255,255,255,0) 70px)';
  const cv=document.createElement('canvas');cv.width=256;cv.height=256;cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;opacity:.22;mix-blend-mode:screen;pointer-events:none';ov.appendChild(cv);
  {const g=document.getElementById('game');if(g)g.appendChild(ov)}
  const cg=cv.getContext('2d');function caustics(t){cg.clearRect(0,0,256,256);cg.strokeStyle='rgba(200,250,255,.9)';cg.lineWidth=1.6;
    for(let i=0;i<22;i++){cg.beginPath();for(let x=0;x<=256;x+=8){const y=(i*12+Math.sin(x*.05+t*1.3+i)*9+Math.sin(x*.11-t*.9+i*1.7)*5)%256;x?cg.lineTo(x,y):cg.moveTo(x,y)}cg.stroke()}}
  let under=false,fogS=null;
  let lastT=performance.now();
  scene.onBeforeRender=(r,s,cam)=>{if(cam!==camera)return;if(game.mode==='menu'){try{MENU.cam(cam)}catch(e){}}try{if(typeof sky!=='undefined'&&sky)sky.position.copy(cam.position)}catch(e){}{const now=performance.now(),dt=Math.min(.1,(now-lastT)/1000);lastT=now;try{update(dt)}catch(e){if(!window.__ocErr){window.__ocErr=1;console.warn('OCEAN',e)}}}const sy=SEA+h(cam.position.x,cam.position.z);const u=cam.position.y<sy-.05&&groundY(cam.position.x,cam.position.z)<SEA;
    if(u){if(!fogS)fogS={c:scene.fog.color.clone(),n:scene.fog.near,f:scene.fog.far,bg:scene.background};scene.fog.color.setRGB(.02,.22,.3);scene.fog.near=1;scene.fog.far=LITE?38:60}
    else if(fogS){scene.fog.color.copy(fogS.c);scene.fog.near=fogS.n;scene.fog.far=fogS.f;fogS=null}
    if(u!==under){under=u;ov.style.display=u?'block':'none'}};
  // touch: a dive button while swimming
  let dbtn=null;if(isTouch()){dbtn=document.createElement('div');dbtn.className='tb';dbtn.textContent='צלילה';dbtn.style.cssText='right:186px;bottom:44px;display:none';const T_=document.getElementById('touch');if(T_)T_.appendChild(dbtn);
    dbtn.addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();dbtn._on=true},{passive:false});dbtn.addEventListener('touchend',e=>{e.preventDefault();dbtn._on=false},{passive:false})}
  function dive(hm,dt){let dv=hm.dv||0;const down=inp.k.KeyC||inp.k.ControlLeft||(dbtn&&dbtn._on),up=inp.k.Space||inp.tb.jump;
    const max=Math.max(0,(SEA-.2)-groundY(hm.x,hm.z)-1.2);if(down)dv+=dt*1.6;else if(up)dv-=dt*2.4;else if(dv<.6)dv-=dt*.8;dv=Math.max(0,Math.min(max,dv));
    if(dv>.4&&!hm._dt){hm._dt=1;toast('','צלילה · C למטה · רווח למעלה',2.5)}return dv}
  // ---------------- per frame
  let lastF=null,lastR=null,lastS=null,ct=0;const cp=new THREE.Vector3();
  function update(dt){cp.copy(camera.position);try{depthStep(cp.x,cp.z)}catch(e){}try{AMP=.75+.9*Math.min(1,(NAT.WIND&&NAT.WIND.s)||.4)}catch(e){AMP=1}uAmp.value=AMP;
    if(patch){const st=PATCH/SEG;patch.position.x=Math.round(cp.x/st)*st;patch.position.z=Math.round(cp.z/st)*st;uPC.value.set(patch.position.x,patch.position.z);if(Math.hypot(cp.x-lpx,cp.z-lpz)>60){lpx=cp.x;lpz=cp.z;hasW=false;for(let i=-8;i<=8&&!hasW;i++)for(let j=-8;j<=8;j++){const h=groundY(cp.x+i*(PATCH/2+70)/8,cp.z+j*(PATCH/2+70)/8);if(!(h>SEA+.8)){hasW=true;break}}}patch.visible=cp.y<900&&hasW/* v187: no waves are worked out far inland */;const W=window.__WATER;if(W&&W.userData.lod){const g=W.userData.lod[cp.y>220?0:1];if(W.geometry!==g)W.geometry=g}}
    else uPR.value=0;
    const nearSea=groundY(cp.x,cp.z)<SEA||(player.hum&&player.hum.swim);
    if(!lastF||Math.hypot(cp.x-lastF.x,cp.z-lastF.z)>FLOOR*.22){lastF={x:cp.x,z:cp.z};buildFloor(Math.round(cp.x/10)*10,Math.round(cp.z/10)*10)}
    if(!lastR||Math.hypot(cp.x-lastR.x,cp.z-lastR.z)>45){lastR={x:cp.x,z:cp.z};placeReefs(cp.x,cp.z)}
    if(!lastS||Math.hypot(cp.x-lastS.x,cp.z-lastS.z)>120){lastS={x:cp.x,z:cp.z};spawnSchools(cp.x,cp.z);spawnSharks(cp.x,cp.z)}
    const show=nearSea&&cp.y<120;fish.visible=sharks.visible=show;for(const c of CORALS)c.im.visible=cp.y<160;
    if(show){updateFish(dt);updateSharks(dt)}
    const hm=player.hum;if(hm&&!hm.swim)hm.dv=0;if(dbtn)dbtn.style.display=hm&&hm.swim?'flex':'none';
    if(under){ct+=dt;if(ct>.06){ct=0;caustics(T.value)}}}
  return{update,h,hs,dive,get under(){return under}}})();
window.__OCEAN=OCEAN;
