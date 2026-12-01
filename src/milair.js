/* ---------- military jets (v41): F-22A Raptor, F-35I Adir, F-117A Nighthawk, SR-71A Blackbird, F-15 Baz, F-16I Sufa, F/A-18C Hornet.
   Built to real dimensions: lofted fuselages from measured cross-sections, wings/stabs/fins with true NACA airfoils on the real planforms,
   caret/D intakes, 2D or round nozzles with petals, bubble canopies with frames, ejection seat and pilot, detailed gear, weapons, panel-line
   paint with normal maps, national markings. Flight models balance thrust and drag at each type's real top speed.
   Origin = ground under the main wheels, nose towards +z. The cockpit area is kept out of the fuselage mesh so first person sees out. ---------- */
const MIL=(()=>{
  const V3_=(x,y,z)=>new THREE.Vector3(x,y,z);
  // ---------------- geometry helpers
  // fuselage loft: stations [z, halfWidth, yCentre, heightUp, depthDown, expTop, expBottom]
  function loft(S,n,opt){opt=opt||{};const P=[],I=[],R=n+1;
    for(const st of S){const[z,w,yc,ht,hb,et,eb]=st;for(let j=0;j<=n;j++){const a=j/n*2*PI,c=Math.cos(a),s=Math.sin(a),e=s>=0?(et||2.2):(eb||2.2);
        let x=w*Math.sign(c)*Math.pow(Math.abs(c),2/e),y=yc+(s>=0?ht:hb)*Math.sign(s)*Math.pow(Math.abs(s),2/e);P.push(x,y,z)}}
    for(let i=0;i<S.length-1;i++)for(let j=0;j<n;j++){const a=i*R+j,b=a+1,c=a+R,d=c+1;I.push(a,c,b,b,c,d)}
    if(opt.capEnd){const base=P.length/3,L=S[S.length-1];P.push(0,L[2],L[0]);const o=(S.length-1)*R;for(let j=0;j<n;j++)I.push(o+j,base,o+j+1)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
    const N=g.attributes.normal;for(let i=0;i<S.length;i++){const a=i*R,b=i*R+n;const nx=(N.getX(a)+N.getX(b))/2,ny=(N.getY(a)+N.getY(b))/2,nz=(N.getZ(a)+N.getZ(b))/2;N.setXYZ(a,nx,ny,nz);N.setXYZ(b,nx,ny,nz)}
    return g}
  // airfoil surface between spanwise stations: [{x, z(leading edge), c(chord), t(thickness/chord), y}] ; mirror=-1 builds the left side
  const NACA=x=>5*(.2969*Math.sqrt(x)-.126*x-.3516*x*x+.2843*x*x*x-.1036*x*x*x*x);
  function wing(St,mirror,m){m=m||12;const P=[],I=[],ring=[];
    for(let k=0;k<=m;k++)ring.push(.5-.5*Math.cos(k/m*PI));
    const R=2*m;for(const s of St){const sx=s.x*(mirror||1);for(let k=0;k<m;k++){const u=ring[k];P.push(sx,s.y+s.c*s.t*NACA(u),s.z-u*s.c)}for(let k=m;k>0;k--){const u=ring[k];P.push(sx,s.y-s.c*s.t*NACA(u),s.z-u*s.c)}}
    for(let i=0;i<St.length-1;i++)for(let j=0;j<R;j++){const a=i*R+j,b=i*R+(j+1)%R,c=a+R,d=b+R;if(mirror<0)I.push(a,b,c,b,d,c);else I.push(a,c,b,b,c,d)}
    const L=(St.length-1)*R,ct=P.length/3,lt=St[St.length-1];P.push(lt.x*(mirror||1),lt.y,lt.z-lt.c*.4);for(let j=0;j<R;j++){if(mirror<0)I.push(L+j,L+(j+1)%R,ct);else I.push(L+j,ct,L+(j+1)%R)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g}
  // a vertical/canted fin: stations along its height [{h, z, c, t}], placed at (x,y), canted outwards by `cant` (radians)
  function finG(St,x,y,cant){const s2=St.map(s=>({x:s.h,z:s.z,c:s.c,t:s.t,y:0}));const g=wing(s2,1,10);g.rotateZ(PI/2);g.scale(-1,1,1);
    const idx=g.index.array;for(let i=0;i<idx.length;i+=3){const t=idx[i+1];idx[i+1]=idx[i+2];idx[i+2]=t}g.computeVertexNormals();g.rotateZ(-(x>0?1:x<0?-1:0)*cant);g.translate(x,y,0);return g}
  function cyl(r1,r2,l,seg,x,y,z,open){const g=new THREE.CylinderGeometry(r1,r2,l,seg||18,1,!!open);g.rotateX(PI/2);g.translate(x,y,z);return g}
  function box(w,h,d,x,y,z,rx,ry,rz){const g=new THREE.BoxGeometry(w,h,d);if(rx||ry||rz)g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx||0,ry||0,rz||0)));g.translate(x,y,z);return g}
  // per-face box-mapped UVs (keeps the smooth normals) so the panel-line texture lies flat on every surface
  function boxUV(g,s){g=g.index?g.toNonIndexed():g;const P=g.attributes.position,N=g.attributes.normal,uv=new Float32Array(P.count*2),a=V3_(0,0,0),b=V3_(0,0,0),c=V3_(0,0,0),n=V3_(0,0,0);
    for(let i=0;i<P.count;i+=3){a.fromBufferAttribute(P,i);b.fromBufferAttribute(P,i+1);c.fromBufferAttribute(P,i+2);n.subVectors(b,a).cross(c.clone().sub(a));const ax=Math.abs(n.x),ay=Math.abs(n.y),az=Math.abs(n.z);
      for(let k=0;k<3;k++){const p=k?k===1?b:c:a;let u,v;if(ay>=ax&&ay>=az){u=p.x;v=p.z}else if(ax>=az){u=p.z;v=p.y}else{u=p.x;v=p.y}uv[(i+k)*2]=u*s;uv[(i+k)*2+1]=v*s}}
    g.setAttribute('uv',new THREE.BufferAttribute(uv,2));return g}
  function mergeG(list){const gs=list.map(g=>{g=g.index?g.toNonIndexed():g;if(!g.attributes.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));if(!g.attributes.normal)g.computeVertexNormals();return g});
    let n=0;for(const g of gs)n+=g.attributes.position.count;const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2);let o=0;
    for(const g of gs){P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);U.set(g.attributes.uv.array,o*2);o+=g.attributes.position.count}
    const m=new THREE.BufferGeometry();m.setAttribute('position',new THREE.BufferAttribute(P,3));m.setAttribute('normal',new THREE.BufferAttribute(N,3));m.setAttribute('uv',new THREE.BufferAttribute(U,2));return m}
  // ---------------- paint: panel lines, fasteners, faint weathering -> colour map + normal map (cached per scheme)
  const PAINT={};
  function paint(key,base,line,opt){if(PAINT[key])return PAINT[key];opt=opt||{};const S=1024,c=document.createElement('canvas'),h=document.createElement('canvas');c.width=c.height=h.width=h.height=S;
    const g=c.getContext('2d'),H=h.getContext('2d');let seed=key.length*97+13;const rr=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
    g.fillStyle=base;g.fillRect(0,0,S,S);H.fillStyle='#808080';H.fillRect(0,0,S,S);
    if(opt.patch)for(let i=0;i<46;i++){const w=40+rr()*220,hh=30+rr()*160,x=rr()*S,y=rr()*S;g.fillStyle=opt.patch[Math.floor(rr()*opt.patch.length)];g.globalAlpha=.55+rr()*.4;g.fillRect(x,y,w,hh);g.globalAlpha=1}
    if(opt.camo)for(let i=0;i<(opt.cn||70);i++){g.fillStyle=opt.camo[i%opt.camo.length];g.beginPath();const x=rr()*S,y=rr()*S,r=(opt.cr||60)+rr()*(opt.cr||60)*2;g.moveTo(x+r,y);for(let a=0;a<6.3;a+=.5){const rad=r*(.6+rr()*.5);g.lineTo(x+Math.cos(a)*rad,y+Math.sin(a)*rad*.7)}g.fill()}
    for(let i=0;i<2200;i++){const v=rr();g.fillStyle=`rgba(${v<.5?0:255},${v<.5?0:255},${v<.5?0:255},${.012+rr()*.02})`;g.fillRect(rr()*S,rr()*S,2+rr()*30,2+rr()*30)}
    // panel grid with offsets, then fasteners along the lines
    g.strokeStyle=line;H.strokeStyle='#2a2a2a';g.lineWidth=1.6;H.lineWidth=2.2;
    for(let y=0;y<S;){const hh=60+rr()*110;let x=rr()*40;while(x<S){const w=70+rr()*170;g.globalAlpha=.55;g.strokeRect(x,y,w,hh);H.strokeRect(x,y,w,hh);g.globalAlpha=1;
        if(rr()<.35){g.fillStyle=line;for(let k=6;k<w;k+=9){g.globalAlpha=.35;g.fillRect(x+k,y+4,1.6,1.6);g.fillRect(x+k,y+hh-5,1.6,1.6);H.fillStyle='#555';H.fillRect(x+k,y+4,2,2)}g.globalAlpha=1}x+=w}y+=hh}
    if(opt.grime){const gr=g.createLinearGradient(0,0,0,S);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,opt.grime);g.fillStyle=gr;g.fillRect(0,0,S,S)}
    const map=new THREE.CanvasTexture(c);map.encoding=THREE.sRGBEncoding;map.wrapS=map.wrapT=THREE.RepeatWrapping;map.anisotropy=8;
    let nm=null;try{nm=normalFrom(h,2.2);nm=canvasTex(nm,false,true)}catch(e){nm=null}
    return PAINT[key]={map,nm}}
  function skinMat(key,base,line,opt,rough,metal){const p=paint(key,base,line,opt),un=opt&&opt.under;const m=new THREE.MeshPhysicalMaterial({color:0xffffff,map:p.map,roughness:rough===undefined?.52:rough,metalness:metal===undefined?.18:metal,clearcoat:.12,clearcoatRoughness:.5,envMapIntensity:.55});
    if(p.nm){m.normalMap=p.nm;m.normalScale=new THREE.Vector2(.35,.35)}
    if(un){const uc=C(un);m.onBeforeCompile=sh=>{sh.uniforms.uUnder={value:uc};
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying float vUy;').replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nvUy=objectNormal.y;');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uUnder;varying float vUy;').replace('#include <map_fragment>','#include <map_fragment>\n{float kU=smoothstep(-.08,-.5,vUy);float ln=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(diffuseColor.rgb,uUnder*(.72+.4*clamp(ln/.25,0.,1.)),kU*.9);}')};
      m.customProgramCacheKey=()=>'milUnder'}
    return m}
  // ---------------- markings
  const DEC={};function decal(kind,txt,col){const key=kind+txt+col;if(DEC[key])return DEC[key];const c=document.createElement('canvas');const W=kind==='text'?512:256,H=kind==='text'?160:256;c.width=W;c.height=H;const g=c.getContext('2d');
    if(kind==='usaf'||kind==='usn'){g.translate(128,128);g.fillStyle=col||'#2b3138';g.fillRect(-120,-26,240,52);g.fillStyle='#d9dcde';g.fillRect(-116,-22,232,44);g.fillStyle=col||'#2b3138';g.fillRect(-112,-18,224,36);
      g.beginPath();g.arc(0,0,64,0,7);g.fill();g.fillStyle='#d9dcde';g.beginPath();for(let i=0;i<10;i++){const r=i%2?24:58,a=-PI/2+i*PI/5;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.fill()}
    else if(kind==='iaf'){g.translate(128,128);g.fillStyle='#f4f4f2';g.beginPath();g.arc(0,0,118,0,7);g.fill();g.strokeStyle='#1f4fa0';g.lineWidth=13;g.beginPath();g.arc(0,0,112,0,7);g.stroke();
      g.lineWidth=12;for(const s of[1,-1]){g.beginPath();g.moveTo(0,-62*s);g.lineTo(54*s,31*s);g.lineTo(-54*s,31*s);g.closePath();g.stroke()}}
    else{g.fillStyle=col||'#2b3138';g.font='bold 120px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,W/2,H/2+6)}
    const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return DEC[key]=t}
  function stick(G,tex,w,h,x,y,z,ry,rx,rz){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:tex,transparent:true,depthWrite:false,roughness:.6,polygonOffset:true,polygonOffsetFactor:-4}));
    m.position.set(x,y,z);m.rotation.set(rx||0,ry||0,rz||0,'YXZ');G.add(m);return m}
  // ---------------- shared materials
  const glassM=tint=>new THREE.MeshPhysicalMaterial({color:C(tint||'#c9a14a'),roughness:.02,metalness:.55,transparent:true,opacity:.42,depthWrite:false,envMapIntensity:2.6,clearcoat:1,side:THREE.DoubleSide});
  const darkM=new THREE.MeshStandardMaterial({color:C('#121315'),roughness:.7,metalness:.2,side:THREE.DoubleSide});
  const nozM=new THREE.MeshStandardMaterial({color:C('#5a5652'),roughness:.42,metalness:.85,envMapIntensity:1.1,side:THREE.DoubleSide});
  const gearM=new THREE.MeshStandardMaterial({color:C('#d8dadc'),roughness:.35,metalness:.55});const tireM=new THREE.MeshStandardMaterial({color:C('#161616'),roughness:.88});
  const seatM=new THREE.MeshStandardMaterial({color:C('#2b2d27'),roughness:.8});const suitM=new THREE.MeshStandardMaterial({color:C('#5b5d3e'),roughness:.85});const helmM=new THREE.MeshStandardMaterial({color:C('#e9ebed'),roughness:.3});
  const visorM=new THREE.MeshPhysicalMaterial({color:C('#3a2a10'),roughness:.05,metalness:.8,clearcoat:1});const missM=new THREE.MeshStandardMaterial({color:C('#e8e9e6'),roughness:.45,metalness:.2});
  // ---------------- the seven aircraft (metres; z forward, y up, x left)
  const T={
    f22:{n:'F-22 ראפטור',m:27000,S:78,AR:2.36,v:669,T:312000,ab:.36,len:18.9,ins:'usaf',code:'AK',paint:['f22','#737a80','#4a4f54',{camo:['#878e94','#6a7177'],cr:140,cn:26,patch:['#6e757b','#7b8288'],under:'#7f868c'}],glass:'#c8a040',
      fus:[[9.46,.02,2.1,.01,.01,2,2],[9.0,.2,2.06,.18,.16,1.6,1.6],[8.2,.42,2.0,.36,.3,1.5,1.5],[7.2,.62,1.96,.5,.42,1.5,1.4],[6.2,.78,1.92,.6,.5,1.5,1.4],[5.2,.95,1.9,.64,.54,1.6,1.4],
           [4.2,1.55,1.88,.7,.56,1.7,1.3],[3.2,2.05,1.84,.66,.58,1.9,1.3],[1.6,2.25,1.8,.62,.58,2,1.3],[-1,2.25,1.78,.6,.56,2,1.3],[-4,2.2,1.8,.52,.52,2,1.4],[-6.4,2.05,1.82,.46,.46,2,1.5],[-8.2,1.8,1.84,.4,.38,2.2,1.6],[-9.2,1.55,1.85,.34,.32,2.4,1.8]],
      cock:[5.9,3.2],can:{z0:7.35,z1:2.9,w:.5,h:.62,y:2.42},
      wing:[{x:1.6,z:3.6,c:8.6,t:.045,y:1.72},{x:3.4,z:1.8,c:6.0,t:.04,y:1.7},{x:6.78,z:-1.3,c:2.0,t:.035,y:1.66}],
      stab:[{x:1.7,z:-6.2,c:3.4,t:.04,y:1.86},{x:4.4,z:-8.3,c:1.45,t:.035,y:1.86}],stabPiv:[2.2,1.86,-7.6],
      fins:[{x:1.55,y:2.22,cant:.49,st:[{h:0,z:-4.2,c:4.6,t:.05},{h:3.0,z:-7.2,c:2.3,t:.045}]}],
      intake:{type:'caret',z:3.3,x:1.6,y:1.62,w:.95,h:1.05},noz:{type:'2d',x:.72,y:1.84,z:-9.3,w:1.1,h:.62},
      gear:[[0,0,5.8,.27],[1.55,0,-1.2,.45],[-1.55,0,-1.2,.45]],pil:[0,2.58,5.0]},
    f35:{n:'F-35I אדיר',m:22000,S:42.7,AR:2.68,v:536,T:191000,ab:.32,len:15.7,ins:'iaf',paint:['f35','#62686d','#3f4347',{patch:['#6a7075','#5a6065','#70767b'],grime:'rgba(30,30,30,.12)'}],glass:'#c4a050',
      fus:[[7.9,.02,1.98,.01,.01,2,2],[7.4,.24,1.94,.2,.18,1.6,1.6],[6.6,.46,1.9,.38,.32,1.5,1.5],[5.6,.66,1.86,.52,.42,1.5,1.4],[4.6,.8,1.84,.6,.5,1.6,1.4],[3.6,1.35,1.82,.66,.56,1.8,1.3],
           [2.4,1.72,1.8,.66,.6,2,1.3],[0,1.8,1.78,.62,.6,2,1.3],[-2.6,1.7,1.8,.55,.56,2,1.4],[-4.6,1.35,1.84,.46,.48,2.2,1.6],[-6.2,.92,1.86,.4,.4,2.4,2],[-7.2,.7,1.86,.36,.36,2.4,2.2]],
      cock:[4.9,2.0],can:{z0:5.95,z1:1.8,w:.48,h:.6,y:2.36},
      wing:[{x:1.4,z:1.8,c:6.2,t:.05,y:1.66},{x:5.35,z:-2.2,c:2.0,t:.04,y:1.62}],stab:[{x:1.2,z:-4.6,c:2.8,t:.045,y:1.82},{x:3.35,z:-6.3,c:1.3,t:.04,y:1.82}],stabPiv:[1.8,1.82,-5.8],
      fins:[{x:1.2,y:2.12,cant:.45,st:[{h:0,z:-3.3,c:3.6,t:.05},{h:2.4,z:-5.6,c:1.7,t:.045}]}],
      intake:{type:'dsi',z:2.6,x:1.45,y:1.72,w:.8,h:.9},noz:{type:'round',x:0,y:1.86,z:-7.4,r:.62,petal:1},
      gear:[[0,0,4.6,.25],[1.55,0,-.9,.42],[-1.55,0,-.9,.42]],pil:[0,2.5,3.9]},
    f117:{n:'F-117 נייטהוק',m:18000,S:85,AR:1.65,v:276,T:96000,ab:0,len:20.1,ins:'usaf-lv',code:'HO',paint:['f117','#1b1d20','#0d0e10',{patch:['#202326','#17191b']}],glass:'#9a7a30',facet:1,noAB:1,
      fus:[[10.05,.02,1.82,.01,.01,1,1],[8.6,.48,1.8,.36,.12,1,1],[6.8,.95,1.76,.74,.24,1,1],[5.2,1.45,1.72,1.0,.32,1,1],[3.4,2.1,1.7,1.12,.34,1,1],[1,2.6,1.7,1.06,.34,1,1],[-2.5,2.6,1.72,.9,.32,1,1],[-6,2.3,1.75,.62,.28,1,1],[-8.6,1.9,1.78,.4,.22,1,1],[-10,1.5,1.8,.26,.16,1,1]],
      cock:[5.6,2.6],can:{z0:6.9,z1:2.9,w:.62,h:.5,y:2.6,facet:1},
      wing:[{x:2.2,z:2.6,c:10.0,t:.06,y:1.56},{x:6.65,z:-4.5,c:3.0,t:.05,y:1.58}],stab:null,
      fins:[{x:1.35,y:2.35,cant:.72,st:[{h:0,z:-6.0,c:4.2,t:.05},{h:3.25,z:-8.6,c:2.0,t:.05}],moving:1}],
      intake:{type:'grid',z:3.1,x:1.7,y:2.05,w:.9,h:.6},noz:{type:'slot',x:0,y:1.78,z:-9.9,w:3.6,h:.18},
      gear:[[0,0,6.4,.28],[1.85,0,-1.0,.44],[-1.85,0,-1.0,.44]],pil:[0,2.62,5.3]},
    sr71:{n:'SR-71 בלקבירד',m:55000,S:170,AR:1.7,v:983,T:520000,ab:.4,len:32.7,vr:200,ins:'usaf-sr',code:'17972',paint:['sr71','#15171a','#0a0b0c',{patch:['#191b1e','#111315']}],glass:'#5d4a20',
      fus:[[16.4,.02,2.4,.01,.01,2,2],[15.2,.28,2.38,.22,.2,2,2],[13.6,.55,2.36,.42,.36,2,2],[12,1.15,2.32,.6,.4,2.6,1.6],[10,1.8,2.3,.72,.42,3,1.6],[7.5,2.2,2.3,.78,.42,3.2,1.6],
           [4,2.3,2.3,.76,.4,3.2,1.6],[0,2.2,2.3,.7,.4,3.2,1.6],[-5,1.9,2.32,.6,.38,3,1.7],[-10,1.3,2.35,.48,.34,2.6,1.8],[-14.5,.6,2.4,.34,.26,2.2,2],[-16.3,.15,2.42,.18,.16,2,2]],
      cock:[11.6,9.2],can:{z0:12.4,z1:8.6,w:.42,h:.46,y:2.86},
      wing:[{x:2.0,z:2.0,c:13.5,t:.025,y:2.32},{x:4.2,z:-2.6,c:10.0,t:.025,y:2.32},{x:8.4,z:-11.0,c:3.4,t:.02,y:2.3}],stab:null,
      nac:{x:4.2,y:2.42,z0:5.6,z1:-15.8,r:.98},
      fins:[{x:4.2,y:3.2,cant:-.26,st:[{h:0,z:-10.2,c:4.6,t:.05},{h:3.0,z:-12.7,c:2.3,t:.045}],moving:1}],
      intake:null,noz:{type:'nac'},gear:[[0,0,9.6,.3],[2.25,0,-3.6,.5],[-2.25,0,-3.6,.5]],pil:[0,2.95,11.0]},
    f15:{n:'F-15 בז',m:20000,S:56.5,AR:3.0,v:736,T:258000,ab:.38,len:19.4,ins:'iaf',paint:['f15','#7b848c','#4f555b',{camo:['#99a1a8'],cr:110,cn:30,patch:['#767f87','#858d94'],grime:'rgba(40,40,40,.12)',under:'#a2a9af'}],glass:'#bcd0d8',
      fus:[[9.7,.02,2.02,.01,.01,2,2],[9.0,.26,2.0,.24,.22,2,2],[7.8,.5,1.98,.44,.4,2,2],[6.6,.66,1.98,.58,.5,2,2],[5.4,.74,2.0,.7,.56,2.2,2],[4.2,1.85,1.94,.62,.6,4,4],
           [2,2.05,1.92,.6,.6,5,4],[-1,2.0,1.92,.56,.6,5,4],[-4,1.85,1.94,.52,.56,5,4],[-7,1.6,1.98,.48,.5,4,4],[-9.2,1.35,2.0,.42,.42,3,3]],
      cock:[6.1,3.6],can:{z0:7.0,z1:3.4,w:.52,h:.68,y:2.56},
      wing:[{x:1.9,z:1.6,c:6.8,t:.05,y:2.18},{x:6.5,z:-2.9,c:2.4,t:.03,y:2.08}],stab:[{x:1.8,z:-6.1,c:3.1,t:.045,y:1.9},{x:4.3,z:-7.9,c:1.6,t:.04,y:1.9}],stabPiv:[2.4,1.9,-7.4],
      fins:[{x:1.45,y:2.4,cant:0,st:[{h:0,z:-5.2,c:3.9,t:.05},{h:3.15,z:-7.6,c:1.9,t:.045}]}],
      intake:{type:'box',z:4.6,x:1.4,y:1.95,w:1.0,h:1.25},noz:{type:'round',x:.64,y:1.96,z:-9.25,r:.58,petal:1},
      gear:[[0,0,5.6,.27],[1.4,0,-1.1,.45],[-1.4,0,-1.1,.45]],pil:[0,2.72,5.3],tanks:1},
    f16:{n:'F-16I סופה',m:12000,S:27.9,AR:3.2,v:589,T:129000,ab:.36,len:15.1,ins:'iaf',paint:['f16','#c4b18a','#6f604a',{camo:['#8a6a4b','#8c996b'],cr:120,cn:34,under:'#a8afb4'}],glass:'#cdb050',
      fus:[[7.55,.02,2.0,.01,.01,2,2],[6.9,.24,1.98,.22,.2,2,2],[5.9,.44,1.96,.4,.36,2,2],[4.8,.56,1.96,.54,.44,2.2,2],[3.4,.66,1.98,.66,.52,2.4,2],[1.6,.86,1.95,.58,.62,2.4,2],
           [-.8,.98,1.95,.56,.6,2.4,2.2],[-3.6,.9,1.97,.5,.52,2.2,2.2],[-6,.66,2.0,.44,.44,2,2],[-7.3,.52,2.02,.4,.4,2,2]],
      cock:[4.6,1.3],can:{z0:5.75,z1:1.15,w:.46,h:.64,y:2.5},spine:{z0:1.3,z1:-3.6,w:.3,h:.26},cft:{x:.72,z0:1.6,z1:-3.3,w:.3,h:.24,y:2.18},
      wing:[{x:.9,z:2.3,c:5.4,t:.04,y:1.82},{x:4.7,z:-1.3,c:1.6,t:.04,y:1.82}],lex:[{x:.85,z:4.4,c:2.6,t:.04,y:1.82},{x:1.0,z:2.6,c:.9,t:.04,y:1.82}],
      stab:[{x:1.0,z:-4.9,c:2.6,t:.045,y:1.86},{x:2.85,z:-6.5,c:1.2,t:.04,y:1.86}],stabPiv:[1.6,1.86,-6.0],
      fins:[{x:0,y:2.4,cant:0,st:[{h:0,z:-3.4,c:3.5,t:.05},{h:3.0,z:-6.2,c:1.4,t:.045}]}],
      intake:{type:'chin',z:3.2,y:1.3,w:.62,h:.5},noz:{type:'round',x:0,y:2.0,z:-7.25,r:.56,petal:1},
      gear:[[0,0,4.5,.25],[1.2,0,-.5,.4],[-1.2,0,-.5,.4]],pil:[0,2.66,4.0],aim9:4.85,tanks:1},
    fa18:{n:'F/A-18 הורנט',m:16800,S:38,AR:3.5,v:532,T:196000,ab:.34,len:17.1,ins:'usn',code:'NAVY',paint:['fa18','#7b848c','#4c5258',{patch:['#838b92','#737b82'],grime:'rgba(30,30,30,.14)',under:'#a0a8ae'}],glass:'#b8c8d0',
      fus:[[8.55,.02,2.02,.01,.01,2,2],[7.9,.26,2.0,.24,.22,2,2],[6.8,.48,1.98,.44,.38,2,2],[5.6,.62,1.98,.58,.48,2.2,2],[4.4,.72,2.0,.66,.54,2.4,2],[3.0,1.2,1.96,.62,.6,3,2.4],
           [.5,1.5,1.94,.58,.62,3.4,2.6],[-2.6,1.45,1.95,.54,.6,3.4,2.6],[-5.6,1.15,1.98,.48,.52,3,2.6],[-8.0,.92,2.0,.42,.44,2.6,2.4],[-8.7,.85,2.0,.4,.42,2.6,2.4]],
      cock:[5.3,2.7],can:{z0:6.3,z1:2.4,w:.5,h:.66,y:2.58},
      wing:[{x:1.4,z:1.2,c:4.6,t:.05,y:1.86},{x:6.2,z:-1.7,c:1.6,t:.04,y:1.84}],lex:[{x:1.2,z:5.0,c:4.0,t:.035,y:1.98},{x:1.6,z:1.6,c:.8,t:.03,y:1.9}],
      stab:[{x:1.3,z:-5.5,c:2.9,t:.045,y:1.9},{x:3.3,z:-7.2,c:1.3,t:.04,y:1.9}],stabPiv:[1.9,1.9,-6.7],
      fins:[{x:1.3,y:2.25,cant:.35,st:[{h:0,z:-3.0,c:3.4,t:.05},{h:3.0,z:-5.6,c:1.7,t:.045}]}],
      intake:{type:'d',z:2.2,x:1.45,y:1.62,w:.72,h:.82},noz:{type:'round',x:.58,y:1.98,z:-8.6,r:.5,petal:1},
      gear:[[0,0,5.1,.28],[1.6,0,-.8,.42],[-1.6,0,-.8,.42]],pil:[0,2.72,4.4],aim9:6.25}};
  // ---------------- assembly
  const GEO={};
  function build(k){if(GEO[k])return GEO[k];const D=T[k],sc=.11;const body=[],cock=[],dark=[],noz=[],gl=[],frame=[],gearL=[],tire=[],miss=[];
    // fuselage: forward part, cockpit sills and the rear part are separate so the camera can sit in the cockpit
    const zf=D.cock[0],zb=D.cock[1],F=D.fus;const iz=z=>{for(let i=0;i<F.length-1;i++)if(z<=F[i][0]&&z>=F[i+1][0]){const t=(F[i][0]-z)/(F[i][0]-F[i+1][0]);return F[i].map((v,j)=>j?v+(F[i+1][j]-v)*t:z)}return F[F.length-1]};
    const fwd=F.filter(s=>s[0]>zf).concat([iz(zf)]),aft=[iz(zb)].concat(F.filter(s=>s[0]<zb)),mid=[iz(zf),iz((zf+zb)/2),iz(zb)];
    const parts=[];parts.push(boxUV(loft(fwd,D.facet?6:40),sc),boxUV(loft(aft,D.facet?6:40,{capEnd:1}),sc));
    // mid section around the cockpit: cut the opening out and keep the sills (left, right) and the belly as separate meshes
    {const g=boxUV(loft(mid,D.facet?6:40),sc),P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,yc=mid[1][2],cw=D.can.w*.92;const bins=[[],[],[]];
     for(let i=0;i<P.count;i+=3){const cx=(P.getX(i)+P.getX(i+1)+P.getX(i+2))/3,cy=(P.getY(i)+P.getY(i+1)+P.getY(i+2))/3;if(cy>yc&&Math.abs(cx)<cw)continue;const b=cy<=yc?0:cx>0?1:2;for(let k=0;k<3;k++)bins[b].push(i+k)}
     for(const L of bins){if(!L.length)continue;const p=new Float32Array(L.length*3),n=new Float32Array(L.length*3),u=new Float32Array(L.length*2);L.forEach((v,j)=>{p.set([P.getX(v),P.getY(v),P.getZ(v)],j*3);n.set([N.getX(v),N.getY(v),N.getZ(v)],j*3);u.set([U.getX(v),U.getY(v)],j*2)});
       const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.BufferAttribute(p,3));q.setAttribute('normal',new THREE.BufferAttribute(n,3));q.setAttribute('uv',new THREE.BufferAttribute(u,2));parts.push(q)}
     cock.push(box(D.can.w*1.7,.05,zf-zb,0,yc+.02,(zf+zb)/2))}
    const ws=D.wing[D.wing.length-1];
    {const W=[];for(const s of[1,-1]){W.push(boxUV(wing(D.wing,s),sc));if(D.lex)W.push(boxUV(wing(D.lex,s,8),sc))}parts.push(mergeG(W))}
    {const Fi=[];for(const f of D.fins){const xs=f.x?[f.x,-f.x]:[0];for(const x of xs)if(!f.moving)Fi.push(boxUV(finG(f.st,x,f.y,f.cant),sc))}if(Fi.length)parts.push(mergeG(Fi))}
    if(D.nac){const N=D.nac;for(const s of[1,-1]){const L=N.z0-N.z1;const st=[];for(let i=0;i<=12;i++){const t=i/12,z=N.z0-t*L,r=N.r*(t<.1?.82+t*1.8:t>.85?1-(t-.85)*.5:1);st.push([z,r,N.y,r,r,2,2])}
        const g=loft(st,28);g.translate(s*N.x,0,0);parts.push(boxUV(g,sc));
        const sp=new THREE.ConeGeometry(N.r*.62,4.0,24);sp.rotateX(PI/2);sp.translate(s*N.x,N.y,N.z0+1.4);noz.push(sp);
        dark.push(cyl(N.r*.8,N.r*.8,.4,24,s*N.x,N.y,N.z0-.15,1));noz.push(cyl(N.r*.98,N.r*.85,1.6,28,s*N.x,N.y,N.z1-.6,1));dark.push(cyl(.02,N.r*.78,.05,24,s*N.x,N.y,N.z1+.1))}}
    // intakes
    const I=D.intake;if(I)for(const s of(I.type==='chin'?[0]:[1,-1])){const x=s*(I.x||0);
      if(I.type==='chin'){body.push(boxUV(box(I.w*2+.12,I.h+.1,2.4,0,I.y,I.z-1.1),sc));dark.push(box(I.w*2,I.h-.06,.06,0,I.y,I.z+.12))}
      else if(I.type==='grid'){body.push(boxUV(box(I.w+.1,I.h+.1,1.6,x,I.y,I.z-.7,0,s*.15,0),sc));dark.push(box(I.w,I.h,.04,x,I.y,I.z+.12,0,s*.15,0))}
      else{ // side intake: a duct lofted back into the fuselage; caret intakes get a raked, diamond-ish mouth
        const e=I.type==='caret'||I.type==='dsi'?1.5:I.type==='d'?2.6:4,hw=I.w/2,hh=I.h/2,st=[];
        for(const[dz,f]of[[0,1],[-.6,1.02],[-2.2,.98],[-4.2,.8],[-6.2,.45]])st.push([I.z+dz,hw*f,I.y,hh*f,hh*f,e,e]);
        const g=loft(st,24);if(I.type==='caret'){const P=g.attributes.position;for(let i=0;i<P.count;i++){const z=P.getZ(i);if(z>I.z-.7){const y=P.getY(i)-I.y;P.setZ(i,z-y*.45-s*(P.getX(i))*.25)}}g.computeVertexNormals()}
        g.translate(x,0,0);parts.push(boxUV(g,sc));const m=box(I.w*.86,I.h*.86,.04,x,I.y,I.z-.55);dark.push(m)}}
    // nozzles
    const Nz=D.noz;if(Nz.type==='round'){for(const x of(Nz.x?[Nz.x,-Nz.x]:[0])){noz.push(cyl(Nz.r,Nz.r*1.05,1.4,24,x,Nz.y,Nz.z+.6,1));
        for(let i=0;i<14;i++){const a=i/14*2*PI;const g=box(.2,.03,.9,0,0,0,-.12);g.translate(0,Nz.r*1.02,-.4);g.rotateZ(a);g.translate(x,Nz.y,Nz.z-.05);noz.push(g)}
        dark.push(cyl(.02,Nz.r*.92,.06,24,x,Nz.y,Nz.z+.9));noz.push(cyl(Nz.r*.5,Nz.r*.55,.3,18,x,Nz.y,Nz.z+.75))}}
    else if(Nz.type==='2d'){for(const x of[Nz.x,-Nz.x]){noz.push(box(Nz.w,.06,1.6,x,Nz.y+Nz.h/2,Nz.z+.2,.08),box(Nz.w,.06,1.6,x,Nz.y-Nz.h/2,Nz.z+.2,-.08),box(.06,Nz.h,1.4,x+Nz.w/2,Nz.y,Nz.z+.3),box(.06,Nz.h,1.4,x-Nz.w/2,Nz.y,Nz.z+.3));dark.push(box(Nz.w,Nz.h,.05,x,Nz.y,Nz.z+.9))}}
    else if(Nz.type==='slot'){dark.push(box(Nz.w,Nz.h,1.0,0,Nz.y,Nz.z+.4));for(let i=-5;i<=5;i++)noz.push(box(.03,Nz.h,.8,i*Nz.w/11,Nz.y,Nz.z+.4))}
    // canopy glass + frame
    {const c=D.can,st=[];const n=9;for(let i=0;i<=n;i++){const t=i/n,z=c.z0-t*(c.z0-c.z1),bulge=Math.sin(Math.min(1,t*1.25)*PI/2)*(t>.7?1-(t-.7)*1.6:1);
        st.push([z,c.w*Math.max(.12,bulge),c.y-.18,c.h*Math.max(.08,bulge),.001,c.facet?1:2.2,2])}
      const g=loft(st,c.facet?6:28);gl.push(g);
      const arch=(z,f)=>{const a=new THREE.TorusGeometry(c.w*f,.035,6,20,PI);a.scale(1,c.h/c.w,1);a.translate(0,c.y-.18,z);frame.push(a)};

      for(const s of[1,-1])frame.push(box(.06,.06,c.z0-c.z1,s*c.w*.96,c.y-.17,(c.z0+c.z1)/2))}
    // seat, pilot is a separate group (see make), instrument coaming
    cock.push(box(.6,.12,.5,0,D.can.y-.72,D.pil[2]-.2),box(.62,.95,.16,0,D.can.y-.45,D.pil[2]-.5),box(.36,.2,.18,0,D.can.y-.02,D.pil[2]-.52));
    // landing gear: struts with oleo, torque links, wheels (twin nose wheel on the Hornet), open doors
    for(let i=0;i<D.gear.length;i++){const[x,,z,r]=D.gear[i];const top=D.fus.length?iz(z)[2]-iz(z)[4]*.6:1.6,len=top-r;
      gearL.push(cyl(.075,.075,len,10,x,0,0));const st=gearL[gearL.length-1];st.rotateX(PI/2);st.translate(0,r+len/2,z);
      gearL.push(cyl(.11,.11,len*.35,10,0,0,0).rotateX(PI/2).translate(x,top-len*.2,z),box(.06,.3,.06,x,r+.25,z+.08,.6));
      const wheel=(wx)=>{const t=new THREE.CylinderGeometry(r,r,r*.62,22);t.rotateZ(PI/2);t.translate(wx,r,z);tire.push(t);const h=new THREE.CylinderGeometry(r*.6,r*.6,r*.66,16);h.rotateZ(PI/2);h.translate(wx,r,z);gearL.push(h)};
      if(i===0&&k==='fa18'){wheel(x+.18);wheel(x-.18)}else wheel(x+(i?Math.sign(x)*.05:0));
      for(const s of(i?[1]:[1,-1]))body.push(boxUV(box(.03,len*.45,i?.9:.7,x+(i?Math.sign(x)*.42:s*.24),top-len*.26,z+(i?.1:-.25)),sc))}
    // weapons: wingtip Sidewinders, centre/wing fuel tanks
    if(D.aim9)for(const s of[1,-1]){const x=s*(D.aim9+.12),y=ws.y-.05,z=ws.z-ws.c*.4;miss.push(cyl(.064,.064,2.9,12,x,y,z,0));const nose=new THREE.ConeGeometry(.064,.3,12);nose.rotateX(PI/2);nose.translate(x,y,z+1.6);miss.push(nose);
      for(let i=0;i<4;i++){const f=box(.42,.02,.36,0,0,0);f.rotateZ(i*PI/2+PI/4);f.translate(x,y,z-1.2);miss.push(f);const c=box(.22,.02,.2,0,0,0);c.rotateZ(i*PI/2+PI/4);c.translate(x,y,z+1.05);miss.push(c)}}
    if(D.tanks){const tk=(x,y,z,r,l)=>{const g=cyl(r,r,l,16,x,y,z,0);body.push(boxUV(g,sc));const a=new THREE.SphereGeometry(r,16,10);a.scale(1,1,2.4);a.translate(x,y,z+l/2);body.push(boxUV(a,sc));const b2=new THREE.SphereGeometry(r,16,10);b2.scale(1,1,2.6);b2.translate(x,y,z-l/2);body.push(boxUV(b2,sc))};
      tk(0,D.fus[3][2]-D.fus[3][4]-.55,-.6,.36,2.6)}
    const flame=(r)=>{const L=[];const em=Nz.type==='nac'?[[D.nac.x,D.nac.y,D.nac.z1-1.4,D.nac.r*.8],[-D.nac.x,D.nac.y,D.nac.z1-1.4,D.nac.r*.8]]:Nz.type==='2d'?[[Nz.x,Nz.y,Nz.z,.42],[-Nz.x,Nz.y,Nz.z,.42]]:Nz.type==='slot'?[]:(Nz.x?[[Nz.x,Nz.y,Nz.z,Nz.r*.85],[-Nz.x,Nz.y,Nz.z,Nz.r*.85]]:[[0,Nz.y,Nz.z,Nz.r*.85]]);
      for(const[x,y,z,rr]of em){const c=new THREE.ConeGeometry(rr,r*rr*5,18,1,true);c.rotateX(-PI/2);c.translate(x,y,z-r*rr*2.5);L.push(c)}return L.length?mergeG(L):new THREE.BufferGeometry()};
    if(D.spine){const S2=D.spine,st=[];for(let i=0;i<=8;i++){const t=i/8,z=S2.z0-t*(S2.z0-S2.z1),f=Math.sin(Math.min(1,t*3,(1-t)*4+.25)*PI/2),q=iz(z);st.push([z,S2.w*Math.max(.15,f),q[2]+q[3]-.12,S2.h*Math.max(.1,f)+.1,.05,2.6,2])}body.push(boxUV(loft(st,20),sc))}
    if(D.cft)for(const s of[1,-1]){const c2=D.cft,st=[];for(let i=0;i<=8;i++){const t=i/8,z=c2.z0-t*(c2.z0-c2.z1),f=Math.sin(Math.min(1,t*3.2,(1-t)*3)*PI/2);st.push([z,c2.w*Math.max(.1,f),c2.y,c2.h*Math.max(.1,f),.08,2.4,2])}const g=loft(st,20);g.translate(s*c2.x,0,0);body.push(boxUV(g,sc))}
    if(body.length)parts.push(mergeG(body));
    if(D.facet)for(let i=0;i<parts.length;i++)parts[i].computeVertexNormals();
    return GEO[k]={parts,frames:frame,cock:mergeG(cock),dark:mergeG(dark),noz:mergeG(noz),glass:mergeG(gl),frame:mergeG(frame),gear:mergeG(gearL),tire:mergeG(tire),miss:miss.length?mergeG(miss):null,fl:flame(1),fl2:flame(.55),D}}
  const MATS={};
  function make(k){const B=build(k),D=B.D,G=new THREE.Group();const ws=D.wing[D.wing.length-1];const p=D.paint;const mat=MATS[k]||(MATS[k]=skinMat(p[0],p[1],p[2],p[3],k==='sr71'||k==='f117'?.62:.5,k==='sr71'?.35:.18));
    const mk=(g,m,sh,par)=>{const o=new THREE.Mesh(g,m);o.castShadow=sh!==false;o.receiveShadow=true;(par||G).add(o);return o};
    for(const g of B.parts)mk(g,mat);mk(B.dark,darkM);mk(B.noz,nozM);mk(B.cock,seatM,false);mk(B.glass,glassM(D.glass),false);for(const f of B.frames)mk(f,darkM,false);if(B.miss)mk(B.miss,missM);
    const gear=new THREE.Group();G.add(gear);mk(B.gear,gearM,true,gear);mk(B.tire,tireM,true,gear);
    // moving tail surfaces
    const piv=(x,y,z)=>{const g=new THREE.Group();g.position.set(x,y,z);G.add(g);return g};let sL=new THREE.Group(),sR=new THREE.Group(),rud=new THREE.Group();G.add(sL,sR,rud);
    if(D.stab){const P=D.stabPiv;for(const s of[1,-1]){const pv=piv(s*P[0],P[1],P[2]);const g=boxUV(wing(D.stab,s),.11);g.translate(-s*P[0],-P[1],-P[2]);mk(g,mat,true,pv);if(s>0)sL=pv;else sR=pv}}
    for(const f of D.fins)if(f.moving){for(const x of[f.x,-f.x]){const z0=f.st[0].z-f.st[0].c*.45;const pv=piv(0,0,z0);const g=boxUV(finG(f.st,x,f.y,f.cant),.11);g.translate(0,0,-z0);mk(g,mat,true,pv);if(x>0)sL=pv;else{sR=pv;rud=pv}}}
    // markings
    const L=D.len,ins=D.ins;const fz=D.fus.find(s=>s[0]<D.cock[1]-1)||D.fus[6];
    const side=(tex,w,h,z,dy)=>{const s=D.fus.reduce((a,q)=>Math.abs(q[0]-z)<Math.abs(a[0]-z)?q:a);for(const sg of[1,-1])stick(G,tex,w,h,sg*(s[1]+.02),s[2]+(dy||0),z,sg*PI/2)};
    if(ins==='iaf'){const t=decal('iaf');for(const sg of[1,-1])stick(G,t,1.1,1.1,sg*(ws.x-1.0),ws.y+.12,ws.z-ws.c*.45,0,-PI/2);side(t,.75,.75,D.cock[1]-2.4,-.05)}
    else if(ins==='usaf'||ins==='usn'){const t=decal('usaf');side(t,1.2,1.2,D.cock[1]-2.6,0);stick(G,t,1.3,1.3,ws.x-1.2,ws.y+.1,ws.z-ws.c*.45,0,-PI/2)}
    else if(ins==='usaf-lv'){side(decal('text','USAF','#2c2f33'),1.4,.44,D.cock[1]-3.2,0)}
    if(ins==='usaf-sr')side(decal('text','U.S. AIR FORCE','#c22'),3.2,.55,-2,.1);
    if(D.code){for(const f of D.fins){if(f.moving&&k!=='f117')continue;const x=f.x||0,h=f.st[1].h*.55,z=f.st[0].z-f.st[0].c*.55;
        const dx=Math.sin(f.cant||0)*h,dy=Math.cos(f.cant||0)*h;for(const sg of[1,-1]){const nx=Math.cos(f.cant||0),ny=-Math.sin(f.cant||0)*(x?1:0);const xx=x?sg*(Math.abs(x)+dx+nx*.16):sg*.16,yy=f.y+(x?dy:h)+(x?ny*.16:0);
        const m=stick(G,decal('text',D.code,k==='sr71'?'#c9cbcd':k==='f117'?'#3a3d41':'#2b3138'),1.6,.5,xx,yy,z,sg*PI/2);if(x&&f.cant)m.rotateOnWorldAxis(new THREE.Vector3(0,0,1),-sg*f.cant)}}}
    if(ins==='usn')side(decal('text','NAVY','#2b3138'),1.9,.6,-3.2,-.05);
    // lights
    const lamp=(c,x,y,z,s)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(s||.06,8,6),new THREE.MeshBasicMaterial({color:C(c)}));m.position.set(x,y,z);G.add(m);return m};
    const tipz=ws.z-ws.c*.3,navL=lamp('#ff2a1a',ws.x,ws.y+.04,tipz),navR=lamp('#22ff5a',-ws.x,ws.y+.04,tipz),navT=lamp('#ffffff',0,D.fus[D.fus.length-1][2]+.2,-L/2+.2),beacon=lamp('#ff1a10',0,D.fus[4][2]-D.fus[4][4]-.04,D.fus[4][0]),
      strL=lamp('#ffffff',ws.x,ws.y+.05,tipz-.3,.04),strR=lamp('#ffffff',-ws.x,ws.y+.05,tipz-.3,.04),land=lamp('#fff6dc',.12,.9,D.gear[0][2]+.1,.07);
    // pilot (hidden by the first-person view when the camera is inside the helmet)
    const pil=new THREE.Group();{const z=D.pil[2],y=D.pil[1];const b=new THREE.Mesh(new THREE.BoxGeometry(.5,.55,.32),suitM);b.position.set(0,y-.45,z-.15);
      const hd=new THREE.Mesh(new THREE.SphereGeometry(.15,16,12),helmM);hd.position.set(0,y,z);const vz=new THREE.Mesh(new THREE.SphereGeometry(.152,16,10,-.9,1.8,.9,.8),visorM);vz.rotation.y=PI;vz.position.set(0,y,z);pil.add(b,hd,vz)}
    pil.visible=false;G.add(pil);
    const fl=new THREE.Mesh(B.fl,flameMat.clone()),fl2=new THREE.Mesh(B.fl2,flameMat2.clone());G.add(fl,fl2);
    scene.add(G);const S={flapL:new THREE.Group(),flapR:new THREE.Group(),ailL:new THREE.Group(),ailR:new THREE.Group()};
    return{G,S,elev:sL,elev2:sR,rud,gear,fl,fl2,pr:new THREE.Group(),pm:new THREE.Group(),disc:{material:{opacity:0}},lights:{navL,navR,navT,beacon,strL,strR,land},pil,jet:true,noAB:!!D.noAB}}
  function cfg(k){const D=T[k],dry=D.T*(1-D.ab),abT=D.T*D.ab;const cd0=2*D.T/(RHO*D.S*D.v*D.v);const L=D.len/2,ws=D.wing[D.wing.length-1];const g=D.gear;
    return{m:D.m,S:D.S,AR:D.AR,cd0,cl0:.12,CLa:4.2,stall:.42,flaps:false,pr:2.2,rr:D.v>800?2.6:4.8,yr:.8,crash:7.5,rot:-.2,vr:D.vr||140,mb:1.2,tr:1.5,
      thrust:(V,s)=>D.ab?(V.thr<=.92?V.thr*dry/.92:dry+(V.thr-.92)/.08*abT):V.thr*D.T,
      pts:[['n',V3_(g[0][0],0,g[0][2])],['l',V3_(g[1][0],0,g[1][2])],['r',V3_(g[2][0],0,g[2][2])],['t',V3_(0,1.2,-L+.3)],['wl',V3_(ws.x,ws.y,ws.z-ws.c*.5)],['wr',V3_(-ws.x,ws.y,ws.z-ws.c*.5)],['p',V3_(0,D.fus[0][2],D.fus[0][0])],['b',V3_(0,1.0,0)]]}}
  const CF={};for(const k in T)CF[k]=cfg(k);
  return{T,make,cfg:k=>CF[k],name:k=>T[k].n};
})();
