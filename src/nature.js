/* ================= NATURE & PHYSICS: wind, ez-tree trees, falling leaves, hanging laundry (verlet cloth), rigid props ================= */
const NAT=(()=>{
const TL=new THREE.TextureLoader(),ANI=Math.min(8,renderer.capabilities.getMaxAnisotropy());
function dtex(url,srgb,rep){const t=TL.load(url);if(srgb)t.encoding=THREE.sRGBEncoding;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=ANI;return t}
let rs=90731;const rr=()=>{rs=(rs*16807)%2147483647;return(rs-1)/2147483646},rb=(a,b)=>a+(b-a)*rr(),rp=a=>a[Math.floor(rr()*a.length)];

/* ---------- wind ---------- */
const UW={value:new THREE.Vector4(1,0,.5,0)};  // dir.x, dir.z, strength (≈ m/s / 8), time
const WIND={x:1,z:0,s:.5,v:4};
function updateWind(t){
  const a=.7+.8*Math.sin(t*.0093)+.3*Math.sin(t*.031+1.1);
  const n=Math.sin(t*.29)*.5+Math.sin(t*.71+1.7)*.3+Math.sin(t*1.83+.4)*.2;
  const g=Math.max(0,Math.sin(t*.13)*Math.sin(t*.043+2.1)+.15*Math.sin(t*.9));
  WIND.x=Math.cos(a);WIND.z=Math.sin(a);WIND.s=clamp(.42+.16*n+1.25*g*g,.12,1.7);WIND.v=WIND.s*8;
  UW.value.set(WIND.x,WIND.z,WIND.s,t);
}
// mode: 0 tree (meters, base at y=0, 7.2m reference), 1 palm/legacy (amt), 2 bush flutter (amt)
function windShader(m,mode,amt,leaf){
  m.customProgramCacheKey=()=>'wind'+mode+'_'+amt+'_'+(leaf?1:0)+(m.isMeshDepthMaterial?'d':'');
  m.onBeforeCompile=s=>{s.uniforms.uW=UW;
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform vec4 uW;').replace('#include <begin_vertex>',`#include <begin_vertex>
{
#ifdef USE_INSTANCING
 vec3 iP=instanceMatrix[3].xyz;mat3 iM=mat3(instanceMatrix);
#else
 vec3 iP=vec3(modelMatrix[3].xyz);mat3 iM=mat3(1.);
#endif
 float iS=max(length(iM[0]),.001);vec3 wd=vec3(uW.x,0.,uW.y);
 vec3 ld=vec3(dot(iM[0],wd),dot(iM[1],wd),dot(iM[2],wd))/(iS*iS);
 vec3 lp=vec3(dot(iM[0],vec3(-uW.y,0.,uW.x)),dot(iM[1],vec3(-uW.y,0.,uW.x)),dot(iM[2],vec3(-uW.y,0.,uW.x)))/(iS*iS);
 float ph=dot(iP.xz,vec2(.131,.173)),t=uW.w,S=uW.z;
 ${mode===0?`float hn=max(0.,transformed.y)/7.2;
 float B=S*(.42+.22*sin(t*.83+ph)+.12*sin(t*2.1+ph*1.7))*hn*hn*1.15;
 float P=S*.16*sin(t*1.13+ph*2.3)*hn*hn;
 transformed+=ld*B+lp*P;transformed.y-=B*B*.35/max(transformed.y,1.);`
 :mode===1?`float hy=max(0.,transformed.y-1.);float B=S*${(amt*6).toFixed(4)}*hy*hy/7.*(.75+.25*sin(t*.9+ph));
 transformed+=ld*B+lp*S*${(amt*1.2).toFixed(4)}*hy*sin(t*1.7+ph+transformed.x);`
 :`float B=S*${amt.toFixed(4)}*(.6+transformed.y);transformed+=ld*B*(.5+.5*sin(t*1.4+ph));`}
 ${leaf?`float fl=S*${mode===0?'.045':(amt*1.5).toFixed(4)}*${mode===0?'(.3+hn)':'1.'};
 transformed+=normalize(normal+vec3(.001))*fl*sin(t*(5.3+S*3.)+dot(transformed,vec3(3.1,2.3,2.7))+ph)*.8+ld*fl*.6*sin(t*7.1+dot(transformed,vec3(1.7,3.3,2.1)));`:''}
}`)};
  return m}
// legacy hook used by palms
windy=function(m,amt){return windShader(m,1,amt,true)};

/* ---------- textures ---------- */
const barkC=dtex(NTX.bark,true,true),barkN=dtex(NTX.barkn,false,true),LEAFT={oak:dtex(NTX.oak,true),ash:dtex(NTX.ash,true)};
function ctex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=ANI;return t}
const oneLeaf=ctex(64,64,g=>{g.clearRect(0,0,64,64);g.fillStyle='#fff';g.beginPath();g.moveTo(32,3);g.bezierCurveTo(54,14,56,40,32,60);g.bezierCurveTo(8,40,10,14,32,3);g.fill();g.strokeStyle='rgba(120,110,90,.55)';g.lineWidth=2;g.beginPath();g.moveTo(32,6);g.lineTo(32,60);g.stroke();g.lineWidth=1;for(let k=0;k<5;k++){const y=16+k*8;g.beginPath();g.moveTo(32,y+4);g.lineTo(20+k,y-3);g.moveTo(32,y+4);g.lineTo(44-k,y-3);g.stroke()}});

/* ---------- trees (ez-tree, MIT — procedural, 3 LODs, instanced) ---------- */
// v152: the trees of the Sharon: [preset, seed, leaf, width, {k crown start, h height, w leaf size, n leaf count, t leaf tint, b bark tint}]
//  0 ficus / carob, 1 olive, 2 jacaranda / poinciana, 3 citrus and garden fruit; PC also 4 eucalyptus, 5 stone pine
const VAR=[['Oak Medium',35729,'oak',2.9,{k:.38,h:1,w:1.22,n:1.9,t:[.80,.90,.74]}],['Oak Medium',1207,'oak',2.8,{k:.30,h:.86,w:1.0,n:1.7,t:[1.22,1.22,1.34]}],
 ['Ash Medium',36330,'ash',2.8,{k:.42,h:1.02,w:1.12,n:1.7,t:[.98,1.04,.84]}],['Ash Small',26867,'oak',2.5,{k:.24,h:.86,w:1.12,n:2.0,t:[.84,1.04,.62]}],
 ['Ash Medium',7741,'ash',2.5,{k:.46,h:1.42,w:1.18,n:1.35,t:[1.06,1.08,1.08]}],['Oak Medium',52011,'ash',3.0,{k:.62,h:1.18,w:.92,n:2.0,t:[.74,.92,.80]}]].slice(0,window.__LITE||window.__MOB||window.__ULTRA?4:6);
const SPT=VAR.map(V=>new THREE.Vector3(...V[4].t));
const LODD=[{},{sectionStride:3,segmentFactor:.75,leafStride:2,leafScale:1.3},{sectionStride:6,segmentFactor:.4,leafStride:3,leafScale:1.6,billboard:'single'}];
function prepLeaves(g,ctr,rad){
  const p=g.attributes.position,n=g.attributes.normal,cnt=p.count,col=new Float32Array(cnt*3);
  const v=new THREE.Vector3(),o=new THREE.Vector3();let h=1;
  for(let k=0;k<cnt;k++){
    if(k%4===0)h=.82+.3*rr();
    v.set((p.getX(k)-ctr.x)/rad.x,(p.getY(k)-ctr.y)/rad.y,(p.getZ(k)-ctr.z)/rad.z);const L=v.length();
    o.copy(v).normalize();o.y+=.25;o.normalize();
    const nx=n.getX(k)*.25+o.x*.75,ny=n.getY(k)*.25+o.y*.75,nz=n.getZ(k)*.25+o.z*.75,nl=1/Math.hypot(nx,ny,nz);n.setXYZ(k,nx*nl,ny*nl,nz*nl);
    const ao=(.6+.4*smooth(.15,1,L))*(.8+.2*clamp(v.y*.5+.5,0,1));
    col[k*3]=ao*h*.96;col[k*3+1]=ao*h;col[k*3+2]=ao*h*.9;
  }
  g.setAttribute('color',new THREE.BufferAttribute(col,3));
}
function buildVariant(V){
  const t=new EZT.Tree();t.loadFromJson(EZT.loadPreset(V[0]));t.options.seed=V[1];
  // v82: fuller crowns like the real street trees (ficus, oak, ash): ~1.8x the leaf clusters, a bit smaller each
  if(window.__MT0!=='1'){t.options.leaves.count=Math.round(t.options.leaves.count*V[4].n);t.options.leaves.size*=V[4].w;t.generate()}
  const geos=LODD.map(d=>t.createGeometry(d));
  const hb=new THREE.Box3().setFromBufferAttribute(geos[0].branches.attributes.position).union(new THREE.Box3().setFromBufferAttribute(geos[0].leaves.attributes.position));
  const H=hb.max.y-hb.min.y,W=Math.max(hb.max.x-hb.min.x,hb.max.z-hb.min.z)/2;
  // v151: town trees are pruned to a clear trunk: the crown starts at 42 % of the height, not at a quarter
  {const lp=geos[0].leaves.attributes.position,ys=[];for(let i=0;i<lp.count;i+=7)ys.push(lp.getY(i)-hb.min.y);ys.sort((a,b)=>a-b);const y0=ys[ys.length*.03|0],KS=V[4].k,k0=KS*H/y0;
    if(Math.abs(k0-1)>.02&&y0>0)for(const G of geos)for(const g of[G.branches,G.leaves]){const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)-hb.min.y;p.setY(i,hb.min.y+(y<y0?(g===G.leaves?KS*H-(y0-y)*.3:y*k0):KS*H+(y-y0)*(1-KS)*H/(H-y0)))}p.needsUpdate=true}}
  const s=Math.min(7.2/H,V[3]/W);
  const lb=new THREE.Box3().setFromBufferAttribute(geos[0].leaves.attributes.position);
  const ctr=lb.getCenter(new THREE.Vector3()).sub(new THREE.Vector3(0,hb.min.y,0)).multiplyScalar(s),rad=lb.getSize(new THREE.Vector3()).multiplyScalar(s*.5);
  return geos.map(G=>{for(const g of[G.branches,G.leaves]){g.translate(0,-hb.min.y,0);g.scale(s,s,s);if(!g.attributes.normal)g.computeVertexNormals()}
    prepLeaves(G.leaves,ctr,rad);G.branches.computeBoundingSphere();G.leaves.computeBoundingSphere();return G});
}
const barkMat=windShader(new THREE.MeshStandardMaterial({map:barkC,normalMap:barkN,normalScale:new THREE.Vector2(1.2,1.2),color:C('#a89c8f'),roughness:.93,envMapIntensity:.25}),0,0,false);
barkC.repeat.set(1,1/8);barkN.repeat.set(1,1/8);
const VCOL=['#a9ac90','#bdb994','#a8ab8e','#a3a894','#aeb097','#a5a890'];   // v145: tints of the photographed leaves (was a calibration that made them blue)
// v145: leaves let the sun through (yellow-green glow when it stands behind them); alpha keeps its coverage in the mipmaps and gets a clean edge
const LEAFTR=`#if NUM_DIR_LIGHTS > 0
{vec3 tl=directionalLights[0].direction;float bk=max(dot(-geometry.normal,tl)*.6+.25,0.),vw=pow(max(dot(-geometry.viewDir,tl),0.),4.);reflectedLight.directDiffuse+=directionalLights[0].color*wcLS*(bk*.26+vw*.4)*diffuseColor.rgb*vec3(1.3,1.2,.45);}
#endif
`,LEAFA=`#include <map_fragment>
{vec2 lt=vUv*512.;float ml=.5*log2(max(max(dot(dFdx(lt),dFdx(lt)),dot(dFdy(lt),dFdy(lt))),1.));diffuseColor.a*=1.+max(ml,0.)*.28;diffuseColor.a=clamp((diffuseColor.a-.5)/max(fwidth(diffuseColor.a),.02)+.5,0.,1.);diffuseColor.rgb=wcGr(diffuseColor.rgb)*spT;
#ifdef WCBL
${SEAS.FR}
#endif
}`,
  // photo leaves are lime; the town's ficus, oak and carob are a dustier olive
  LEAFG='\nvec3 wcGr(vec3 c){float l=dot(c,vec3(.3,.6,.1));return mix(c,l*vec3(.88,1.12,.7),.74)*1.08;}/* v146: measured on 11 street photos: real crowns are far less saturated (blue 55, the game had 7) */\n';
function leafMatFor(type,depth,vi,bush){
  const m=depth?new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:LEAFT[type],alphaTest:.5,side:THREE.DoubleSide})
    :new THREE.MeshStandardMaterial({map:LEAFT[type],alphaTest:.5,side:THREE.DoubleSide,vertexColors:true,roughness:.72,envMapIntensity:.3,color:C(vi!==undefined?VCOL[vi]:type==='oak'?'#d6dcc4':'#e2e6d0')});
  if(bush)windShader(m,2,.03,true);else windShader(m,0,0,true);
  if(!depth)m.defines=Object.assign(m.defines||{},{WCLEAF:1});// csm.js: a crown must not count itself as its own roof
  const BB=!depth&&!bush&&(vi===2||vi===3);if(BB){m.defines=Object.assign(m.defines||{},{WCBL:''})}
  if(!depth){window.__EYCALREG(m,'leaf');const ob=m.onBeforeCompile;m.onBeforeCompile=s=>{ob(s);s.uniforms.spT={value:vi===undefined?new THREE.Vector3(1,1,1):SPT[vi]};if(BB){s.uniforms.uB1={value:SEAS.BL[vi][0]};s.uniforms.uB2={value:SEAS.BL[vi][1]};s.vertexShader='uniform vec4 uB1,uB2;varying vec4 vBl;\n'+SEAS.GL+'\n'+s.vertexShader.replace('#include <project_vertex>','#ifdef USE_INSTANCING\nvBl=wcBh(instanceMatrix[3].xyz,uB1,uB2);\n#else\nvBl=vec4(0.);\n#endif\n#include <project_vertex>');s.fragmentShader='varying vec4 vBl;\n'+s.fragmentShader}s.fragmentShader=s.fragmentShader.split('normal = normal * faceDirection;').join('').replace('#include <common>','#include <common>\nuniform vec3 spT;'+LEAFG).replace('#include <map_fragment>',(bush?'':'{float nd=length(vViewPosition);if(nd<2.4&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>smoothstep(.9,2.4,nd))discard;}/* v151: leaves in front of the lens melt away */\n')+LEAFA).replace('#include <normal_fragment_begin>',THREE.ShaderChunk.normal_fragment_begin.replace('normal = normal * faceDirection;','')).replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+LEAFTR)}}
  return m}
const TV=[];   // variants
const treeIM=[];   // [variant][lod] -> {b,l,idx:[]}
const barkDepth=windShader(new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking}),0,0,false);
function initTrees(list){
  const mats={oak:[leafMatFor('oak'),leafMatFor('oak',1)],ash:[leafMatFor('ash'),leafMatFor('ash',1)]},vm=VAR.map((V,vi)=>leafMatFor(V[2],0,vi));
  VAR.forEach((V,vi)=>{let G;try{G=buildVariant(V)}catch(e){console.error('tree',e);return}TV[vi]=G;
    const n=Math.max(1,list.filter(o=>o.v===vi).length);
    treeIM[vi]=G.map((g,li)=>{const b=new THREE.InstancedMesh(g.branches,barkMat,n),l=new THREE.InstancedMesh(g.leaves,vm[vi],n);
      for(const m of[b,l]){m.count=0;m.wcOn=0;/* v158: trees outside the view sit at the end of the buffer: they only cast shadows (and show in the car reflections) */m.onBeforeRender=(r,s,c)=>{m.wcAll=m.count;if(c===camera)m.count=m.wcOn};m.onAfterRender=()=>{m.count=m.wcAll};m.frustumCulled=false;m.receiveShadow=true;m.castShadow=li<2;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(m)}
      l.customDepthMaterial=mats[V[2]][1];b.customDepthMaterial=barkDepth;return{b,l}})});
}
const CRNV=[];const TR_=[];   // {x,z,s,v,m:Matrix4,y}
function addTrees(list){
  for(const o of list){const v=o[3]!==undefined?(o[3]<VAR.length?o[3]:o[3]===4?2:0):(Math.abs(Math.floor(o[0]*7.31+o[1]*3.17))%7)<3?(o[2]>1.15?0:1):(o[2]<.85?3:2),m=new THREE.Matrix4().compose(new THREE.Vector3(o[0],groundY(o[0],o[1])+.02,o[1]),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,o[0]*3.1+o[1],0)),new THREE.Vector3(o[2],o[4]/* v158: height measured on the canopy height map (reads a little low), kept near what the crown width suggests */?clamp(1.15*o[4],.75*(2.9+2.9*o[2]),1.7*(2.9+2.9*o[2]))/7.2*(1+.03*Math.sin(o[0])):Math.min(o[2]*1.05,(2.9+2.9*o[2])/7.2)*(1+.08*Math.sin(o[0]))*VAR[v][4].h,o[2]));// v151: height follows the real crown width (5 m wide = 6 m tall, 12 m wide = 12 m); it was 1.85 x the width, up to 23 m
    TR_.push({x:o[0],z:o[1],s:o[2],v,m,d:0,y:groundY(o[0],o[1])})}
  initTrees(TR_);window.__TRS=TR_;window.__TV=TV;
  // v119: far trees (LOD 2) are solid leafy crowns instead of alpha cards: the cards' leaves thin out in the mipmaps, so from the air or a few
  // hundred metres away the town looked almost treeless next to the photo. One InstancedMesh of a lumpy icosphere sized to each variant's crown.
  // v145: that lump is gone; its size is kept for the far shadow casters (treeimp.js draws far trees)
  for(let vi=0;vi<TV.length;vi++){const G=TV[vi];if(!G){CRNV[vi]=new THREE.Matrix4();continue}const bb=new THREE.Box3().setFromBufferAttribute(G[0].leaves.attributes.position),c=bb.getCenter(new THREE.Vector3()),sz=bb.getSize(new THREE.Vector3()).multiply(new THREE.Vector3(.31,.38,.31));
      CRNV[vi]=new THREE.Matrix4().compose(c,new THREE.Quaternion(),sz)}
}
/*@include src/treeimp.js*/
const FR=new THREE.Frustum(),PM_=new THREE.Matrix4(),SP=new THREE.Sphere();
let nearTrees=[];
// send only the instances in use to the GPU, not the whole buffer
function wcUp(m,n){const a=m.instanceMatrix||m,k=(n===undefined?m.count:n)*a.itemSize;if(!k)return;a.updateRange.offset=0;a.updateRange.count=k;a.needsUpdate=true}
let TCN=-1,TCA=[];const TCL=new Map();
const TOFF=[];
function treesFrame(){
  if(!TV.length)return;
  PM_.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);FR.setFromProjectionMatrix(PM_);
  const CP=window.__cam?window.__cam(THREE)[0]:camera.position,cx=CP.x,cz=CP.z,cy=CP.y;
  for(const g of treeIM)if(g)for(const L of g){L.b.count=L.l.count=0}TOFF.length=0;
  TIMP.begin();const TI=TIMP.on;
  nearTrees.length=0;
  const FARD=window.__LITE?TI?520:300:TI?900:560,FAR2=FARD*FARD;
  // v150: only the 96 m cells within reach are looked at (it was all 34,000 trees every frame)
  if(TCN!==TR_.length){TCN=TR_.length;TCL.clear();for(const t of TR_){t.d=1e3;const k=Math.floor(t.x/96)*100003+Math.floor(t.z/96);let a=TCL.get(k);if(!a)TCL.set(k,a=[]);a.push(t)}}
  const TC0=TCA;TCA=[];for(let i=Math.floor((cx-FARD)/96),i1=Math.floor((cx+FARD)/96);i<=i1;i++)for(let j=Math.floor((cz-FARD)/96),j1=Math.floor((cz+FARD)/96);j<=j1;j++){const a=TCL.get(i*100003+j);if(a)TCA.push(a)}
  for(const a of TC0)if(!TCA.includes(a))for(const t of a){t.d=1e3;t.seed=0}
  for(const a of TCA)for(const t of a){const tx=t.x-cx,tz=t.z-cz,d2=tx*tx+tz*tz;if(d2>FAR2){t.d=1e3;t.seed=0;continue}const d=Math.sqrt(d2);t.d=d;if(d<55){nearTrees.push(t);if(!t.seed){t.seed=1;for(let k=0;k<7;k++){const a=rr()*6.28,r=.4+Math.sqrt(rr())*2.6*t.s,x=t.x+Math.cos(a)*r,z=t.z+Math.sin(a)*r;spawnLeaf(x,groundY(x,z)+.5,z,{leaf:1});const f=LF[(LI+LN-1)%LN];f.y=groundY(x,z)+.012;f.g=true;f.rx=-PI/2+rb(-.15,.15);f.l=rb(40,90)}}}else if(d>95)t.seed=0;
    SP.center.set(t.x,4*t.s+(t.y||0),t.z);SP.radius=5.5*t.s;
    if(d>(window.__LITE?44:62)&&!window.__cam&&!FR.intersectsSphere(SP)){TIMP.cast(t);continue}
    const d3=Math.hypot(d,cy-(t.y||0)),li=window.__LITE?(d3<22?0:d3<70?1:2):(d3<40?0:d3<115?1:2),G=treeIM[t.v];if(!G)continue;const L=G[li];
    if(li===2){TIMP.cast(t);if(TI){TIMP.add(t);continue}}
    if(li===0)TIMP.cast(t);
    if(!window.__cam){SP.radius=8*t.s+2.5;if(!FR.intersectsSphere(SP)){TOFF.push(L,t.m);continue}}
    L.b.setMatrixAt(L.b.count++,t.m);L.l.setMatrixAt(L.l.count++,t.m)}
  for(const g of treeIM)if(g)for(const L of g){L.b.wcOn=L.b.count;L.l.wcOn=L.l.count}
  for(let i=0;i<TOFF.length;i+=2){const L=TOFF[i],m=TOFF[i+1];L.b.setMatrixAt(L.b.count++,m);L.l.setMatrixAt(L.l.count++,m)}
  TIMP.end();
  for(const g of treeIM)if(g)for(const L of g)if(L.b.count){wcUp(L.b);wcUp(L.l)}
}
// bushes: legacy foliage cards, now with photographic oak sprigs + flutter
const BUSHT=(()=>{const N=256,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');let sd=917;const r=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
  const G=[[38,62,28],[50,80,34],[62,96,40],[78,112,48],[96,128,58],[56,74,40]];
  // twigs first, then leaves from the shaded inside out to the sunlit tips
  g.strokeStyle='rgba(70,55,40,.9)';g.lineWidth=1.6;for(let i=0;i<26;i++){const a=r()*6.28,l=40+r()*70;g.beginPath();g.moveTo(N/2,N/2);g.quadraticCurveTo(N/2+Math.cos(a+.4)*l*.5,N/2+Math.sin(a+.4)*l*.5,N/2+Math.cos(a)*l,N/2+Math.sin(a)*l);g.stroke()}
  for(let i=0;i<1300;i++){const a=r()*6.28,d=Math.pow(r(),.62)*118*(.72+.16*Math.sin(a*5+1.3)+.12*Math.sin(a*9+4.1)),x=N/2+Math.cos(a)*d,y=N/2+Math.sin(a)*d*.94,len=11+r()*10,w=len*(.38+r()*.14),k=i/1300,sh=.55+.5*k+.18*(r()-.5)-(y-N/2)/N*.35;
    const c0=G[Math.floor(r()*G.length)];g.save();g.translate(x,y);g.rotate(r()*6.28);g.fillStyle=`rgb(${Math.min(255,c0[0]*sh)|0},${Math.min(255,c0[1]*sh)|0},${Math.min(255,c0[2]*sh)|0})`;
    g.beginPath();g.ellipse(0,0,len/2,w/2,0,0,7);g.fill();g.strokeStyle=`rgba(${Math.min(255,c0[0]*sh*1.35)|0},${Math.min(255,c0[1]*sh*1.3)|0},${Math.min(255,c0[2]*sh*1.2)|0},.55)`;g.lineWidth=.8;g.beginPath();g.moveTo(-len/2+1,0);g.lineTo(len/2-1,0);g.stroke();
    if(k>.6&&r()<.5){g.fillStyle='rgba(255,255,235,.16)';g.beginPath();g.ellipse(-len*.1,-w*.15,len*.28,w*.2,0,0,7);g.fill()}g.restore()}
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=ANI;return t})();
const bushMat=windShader(vc({map:BUSHT,alphaTest:.5,roughness:.8,envMapIntensity:.3,side:THREE.DoubleSide,color:C('#ffffff')}),2,.035,true);
const bushDepth=windShader(new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:BUSHT,alphaTest:.5,side:THREE.DoubleSide}),2,.035,true);

/* ---------- falling leaves & blown litter ---------- */
const LN=900,leafIM=new THREE.InstancedMesh((()=>{const g=new THREE.PlaneGeometry(.12,.12);return g})(),new THREE.MeshStandardMaterial({map:oneLeaf,alphaTest:.5,side:THREE.DoubleSide,roughness:.8}),LN);
leafIM.frustumCulled=false;leafIM.castShadow=false;leafIM.receiveShadow=true;leafIM.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(leafIM);
const LF=[];const LCOL=['#9a7430','#8a6428','#74572a','#a88a3a','#66733a','#7e4a22','#5c6a30','#b0944c'].map(c=>C(c));
for(let k=0;k<LN;k++){LF.push({a:0,x:0,y:-50,z:0,vx:0,vy:0,vz:0,rx:0,ry:0,rz:0,wx:0,wy:0,wz:0,ph:0,g:false,l:0,s:1});leafIM.setColorAt(k,LCOL[k%LCOL.length])}
leafIM.instanceColor.needsUpdate=true;
let LI=0,spawnAcc=0;const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_v=new THREE.Vector3(),_s=new THREE.Vector3();
function spawnLeaf(x,y,z,o){const f=LF[LI];LI=(LI+1)%LN;Object.assign(f,{a:1,x,y,z,vx:(o&&o.vx)||0,vy:(o&&o.vy)||0,vz:(o&&o.vz)||0,rx:rr()*6,ry:rr()*6,rz:rr()*6,wx:rb(-6,6),wy:rb(-4,4),wz:rb(-6,6),ph:rr()*6,g:false,l:rb(18,32),s:(o&&o.s)||rb(1,1.4)});
  if(o&&o.col){leafIM.setColorAt((LI+LN-1)%LN,o.col);leafIM.instanceColor.needsUpdate=true}else if(o&&o.leaf){leafIM.setColorAt((LI+LN-1)%LN,LCOL[Math.floor(rr()*LCOL.length)]);leafIM.instanceColor.needsUpdate=true}}
function burstTree(t,n,vx,vz){for(let k=0;k<n;k++){const a=rr()*6.28,r=Math.sqrt(rr())*2.3*t.s;spawnLeaf(t.x+Math.cos(a)*r,(t.y||0)+(3+rr()*3.5)*t.s,t.z+Math.sin(a)*r,{vx:vx*.2+rb(-1,1),vy:rb(-.5,1),vz:vz*.2+rb(-1,1),leaf:1})}}
function leavesStep(dt){
  // spawn from nearby crowns, more in gusts
  if(nearTrees.length){spawnAcc+=dt*(5+24*WIND.s*WIND.s)*Math.min(1,nearTrees.length/4);
    while(spawnAcc>1){spawnAcc-=1;const t=nearTrees[Math.floor(rr()*nearTrees.length)],a=rr()*6.28,r=Math.sqrt(rr())*2.2*t.s;spawnLeaf(t.x+Math.cos(a)*r,(t.y||0)+(3.2+rr()*3.2)*t.s,t.z+Math.sin(a)*r,{leaf:1})}}
  const wx=WIND.x*WIND.v,wz=WIND.z*WIND.v,T=game.time;
  for(let k=0;k<LN;k++){const f=LF[k];if(!f.a)continue;
    if(!f.g){
      const tur=Math.sin(T*1.7+f.ph)*.35+.65;
      f.vx+=(wx*.75*tur-f.vx)*Math.min(1,dt*1.6);f.vz+=(wz*.75*tur-f.vz)*Math.min(1,dt*1.6);
      f.vy+=(-1.05+.35*Math.sin(T*3+f.ph)-f.vy)*Math.min(1,dt*2.2);
      const sw=Math.sin(T*2.6+f.ph)*.9;
      f.x+=(f.vx+sw*Math.cos(f.ph))*dt;f.z+=(f.vz+sw*Math.sin(f.ph))*dt;f.y+=f.vy*dt;
      f.rx+=f.wx*dt;f.ry+=f.wy*dt;f.rz+=f.wz*dt;
      const gy=groundY(f.x,f.z)+.012;if(f.y<=gy){f.y=gy;f.g=true;f.rx=-PI/2+rb(-.15,.15);f.rz=rb(-.15,.15);f.vx=f.vz=0}
    }else{
      f.l-=dt;if(f.l<=0){f.a=0;f.y=-50}
      if(WIND.s>.95){const q=(WIND.s-.95)*1.6*(.5+.5*Math.sin(T*2+f.ph));f.x+=wx*q*.12*dt;f.z+=wz*q*.12*dt;f.ry+=q*dt*2}
    }
  }
  // traffic & people kick up ground leaves
  for(const c of cars){if(c.gone)continue;const sp=Math.hypot(c.vx,c.vz);if(sp<6)continue;
    for(let k=0;k<LN;k++){const f=LF[k];if(!f.a)continue;const dx=f.x-c.x,dz=f.z-c.z;if(dx*dx+dz*dz<6.5&&f.y<c.y+1){f.g=false;f.vy=rb(1.5,1.5+sp*.12);f.vx=c.vx*.55+dx;f.vz=c.vz*.55+dz;f.wx=rb(-9,9);f.wz=rb(-9,9)}}}
}
function leavesFrame(){
  const cx=camera.position.x,cz=camera.position.z;
  for(let k=0;k<LN;k++){const f=LF[k];
    if(!f.a||Math.abs(f.x-cx)>90||Math.abs(f.z-cz)>90){_m.makeTranslation(0,-60,0);leafIM.setMatrixAt(k,_m);if(f.a&&f.g)f.a=0;continue}
    const sc=f.s*(f.g?clamp(f.l/2,0,1):1);_e.set(f.rx,f.ry,f.rz);_q.setFromEuler(_e);_v.set(f.x,f.y,f.z);_s.set(sc,sc,sc);_m.compose(_v,_q,_s);leafIM.setMatrixAt(k,_m)}
  leafIM.instanceMatrix.needsUpdate=true;
}

/* ---------- hanging laundry: verlet cloth ---------- */
const NX=6,NY=8,NP=NX*NY;
const atlas=ctex(512,512,g=>{
  g.clearRect(0,0,512,512);
  const cell=(i,f)=>{g.save();g.translate((i%2)*256,Math.floor(i/2)*256);f();g.restore()};
  // 0 t-shirt (hung by the shoulders)
  cell(0,()=>{g.fillStyle='#f4f4f4';g.beginPath();g.moveTo(8,4);g.lineTo(96,4);g.quadraticCurveTo(128,30,160,4);g.lineTo(248,4);g.lineTo(250,70);g.lineTo(196,78);g.lineTo(196,252);g.lineTo(60,252);g.lineTo(60,78);g.lineTo(6,70);g.closePath();g.fill();
    g.strokeStyle='rgba(0,0,0,.13)';g.lineWidth=3;g.beginPath();g.moveTo(60,78);g.lineTo(64,20);g.moveTo(196,78);g.lineTo(192,20);g.moveTo(96,6);g.quadraticCurveTo(128,36,160,6);g.stroke();g.fillStyle='rgba(0,0,0,.07)';g.fillRect(60,240,136,12);
    for(let k=0;k<6;k++){g.fillStyle='rgba(0,0,0,'+(.03+.03*(k%2))+')';g.fillRect(70+k*22,90,8,150)}});
  // 1 towel with stripes
  cell(1,()=>{g.fillStyle='#f2f2f2';g.fillRect(6,2,244,252);g.fillStyle='rgba(255,255,255,1)';g.fillRect(6,30,244,14);g.fillRect(6,212,244,14);g.fillStyle='rgba(0,0,0,.12)';g.fillRect(6,48,244,6);g.fillRect(6,202,244,6);
    for(let y=0;y<256;y+=3){g.fillStyle='rgba(0,0,0,'+(.02+.03*Math.random())+')';g.fillRect(6,y,244,1)}g.fillStyle='rgba(0,0,0,.18)';for(let x=8;x<250;x+=6){g.fillRect(x,244,2,10)}});
  // 2 trousers (hung by the waist)
  cell(2,()=>{g.fillStyle='#ededed';g.beginPath();g.moveTo(40,2);g.lineTo(216,2);g.lineTo(226,254);g.lineTo(140,254);g.lineTo(128,70);g.lineTo(116,254);g.lineTo(30,254);g.closePath();g.fill();
    g.strokeStyle='rgba(0,0,0,.16)';g.lineWidth=3;g.beginPath();g.moveTo(40,22);g.lineTo(216,22);g.moveTo(128,22);g.lineTo(128,70);g.moveTo(72,24);g.lineTo(74,250);g.moveTo(184,24);g.lineTo(182,250);g.stroke()});
  // 3 tank top / dress
  cell(3,()=>{g.fillStyle='#f4f4f4';g.beginPath();g.moveTo(60,2);g.lineTo(84,2);g.quadraticCurveTo(128,60,172,2);g.lineTo(196,2);g.quadraticCurveTo(200,60,214,90);g.lineTo(236,254);g.lineTo(20,254);g.lineTo(42,90);g.quadraticCurveTo(56,60,60,2);g.fill();
    g.strokeStyle='rgba(0,0,0,.1)';g.lineWidth=3;for(let k=0;k<5;k++){g.beginPath();g.moveTo(80+k*24,110);g.lineTo(60+k*34,250);g.stroke()}});
});
atlas.flipY=false;atlas.needsUpdate=true;
// size, pins (column indices on top row), stiffness of wind response
const GT=[{w:.56,h:.62,pins:[0,NX-1],k:1.15},{w:.62,h:.82,pins:[0,2,3,NX-1],k:.8},{w:.44,h:.92,pins:[0,NX-1],k:.9},{w:.42,h:.78,pins:[1,NX-2],k:1.1}];
const CLC=['#f2f0ea','#e9e6df','#2b3445','#3b4f6b','#8a2f2c','#c9b48f','#5e6b4e','#d8d2c4','#1f2226','#a64b3c','#6f8fa8','#e2c25a','#b7b9b6','#44566e','#d4a0a6'].map(c=>C(c));
const CON=[];   // shared constraint template [i,j,type]
for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){const i=y*NX+x;if(x<NX-1)CON.push(i,i+1,0);if(y<NY-1)CON.push(i,i+NX,1);if(x<NX-1&&y<NY-1){CON.push(i,i+NX+1,2);CON.push(i+1,i+NX,2)}if(x<NX-2)CON.push(i,i+2,3);if(y<NY-2)CON.push(i,i+2*NX,4)}
const CLOTH=[],CH=new Map(),lineB={p:[],n:[],c:[]};
function prism(a,b,r,col){ // thin 4-sided rod a->b
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],L=Math.hypot(dx,dy,dz)||1,ux=dx/L,uy=dy/L,uz=dz/L;
  let px=-uz,py=0,pz=ux;if(Math.abs(uy)>.9){px=1;py=0;pz=0}const pl=Math.hypot(px,py,pz);px/=pl;py/=pl;pz/=pl;
  const qx=uy*pz-uz*py,qy=uz*px-ux*pz,qz=ux*py-uy*px;
  const S=[[px,py,pz],[qx,qy,qz],[-px,-py,-pz],[-qx,-qy,-qz]];
  for(let k=0;k<4;k++){const s0=S[k],s1=S[(k+1)%4],nn=[(s0[0]+s1[0])*.7,(s0[1]+s1[1])*.7,(s0[2]+s1[2])*.7];
    const v=[[a,s0],[b,s0],[b,s1],[a,s0],[b,s1],[a,s1]];for(const[o,s]of v){lineB.p.push(o[0]+s[0]*r,o[1]+s[1]*r,o[2]+s[2]*r);lineB.n.push(nn[0],nn[1],nn[2]);lineB.c.push(col.r,col.g,col.b)}}
}
const ROPE=C('#d9d6cc'),METAL=C('#8b9196'),PINC=[C('#3d8fd1'),C('#e05a4a'),C('#f0c53c'),C('#59b36a')];
function addLine(A,B,sag,o){ // o: {wall:[nx,nz,px,pz], fill:0..1}
  const L=Math.hypot(B[0]-A[0],B[2]-A[2]),at=t=>[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t-sag*4*t*(1-t),A[2]+(B[2]-A[2])*t];
  for(let k=0;k<8;k++)prism(at(k/8),at((k+1)/8),.006,ROPE);
  let u=.06+rr()*.15;const dirx=(B[0]-A[0])/L,dirz=(B[2]-A[2])/L;
  while(u<L-.3){if(rr()>(o.fill||.8)){u+=rb(.2,.5);continue}
    const ti=rr()<.42?0:rr()<.35?1:rr()<.5?2:3,T=GT[ti],sc=rb(.85,1.08),w=T.w*sc;if(u+w>L-.05)break;
    const col=o.cols&&rr()<.5?C(rp(o.cols)):CLC[Math.floor(rr()*CLC.length)];
    const g={T,ti,w,h:T.h*sc,p:new Float32Array(NP*3),q:null,pin:new Uint8Array(NP),pp:null,col,wall:o.wall,dx:w/(NX-1),dy:T.h*sc/(NY-1),x:0,z:0,y:0,ph:rr()*6,k:T.k*rb(.85,1.15),last:0,flip:rr()<.5};
    for(let i=0;i<NX;i++){const t0=(u+w*i/(NX-1))/L,top=at(t0);
      for(let j=0;j<NY;j++){const k=(j*NX+i)*3;g.p[k]=top[0];g.p[k+1]=top[1]-j*g.dy-.01;g.p[k+2]=top[2]}}
    // g.q (= p) and g.pp (= p at the pins) are made in settleCh: nothing moves g.p before that, so the values are the same
    for(const pi of T.pins){g.pin[pi]=1;const k=pi*3;
      const pc=PINC[Math.floor(rr()*4)];prism([g.p[k],g.p[k+1]+.035,g.p[k+2]],[g.p[k],g.p[k+1]-.045,g.p[k+2]],.008,pc)}
    g.x=(A[0]+B[0])/2;g.z=(A[2]+B[2])/2;g.y=A[1];
    CLOTH.push(g);u+=w+rb(.05,.16);
  }
}
function buildLaundry(){
  // balconies: [x,y,z,nx,nz,len,dep,cols]
  for(const b of laundryBal){if(window.__LITE&&rr()>.2)continue;const[x,y,z,nx,nz,len,dep,cols,sty]=b,rx=nz,rz=-nx,hl=len/2-(sty===0?Math.min(.55,dep*.45)+.04:.05),ly=y+2.06,d=dep-.07;
    const A=[x+nx*d-rx*hl,ly,z+nz*d-rz*hl],B=[x+nx*d+rx*hl,ly,z+nz*d+rz*hl];
    prism([A[0],y+1.0,A[2]],[A[0],ly+.04,A[2]],.012,METAL);prism([B[0],y+1.0,B[2]],[B[0],ly+.04,B[2]],.012,METAL);
    addLine(A,B,.025+len*.008,{wall:[nx,nz,x+nx*.12,z+nz*.12],fill:.75,cols:cols});}
  // rooftops: T-frames with three lines
  for(const r of roofs){if(rr()>.55)continue;if(window.__LITE&&rr()>.2)continue;const{x,y,z,w,d}=r;
    const cand=[];for(const s of[-1,1])for(const f of[-.25,0,.25]){cand.push({ax:1,cx:x+f*w,cz:z+s*(d/2-1.35)});cand.push({ax:0,cx:x+s*(w/2-1.35),cz:z+f*d})}
    for(let k=cand.length-1;k>0;k--){const j=Math.floor(rr()*(k+1));[cand[k],cand[j]]=[cand[j],cand[k]]}
    for(const c of cand){const L=Math.min(3.2,(c.ax?w:d)*.36);if(L<1.8)continue;
      const hx=c.ax?L/2+.2:.85,hz=c.ax?.85:L/2+.2;
      if(Math.abs(c.cx-x)+hx>w/2-.35||Math.abs(c.cz-z)+hz>d/2-.35)continue;
      const hit=(bx,bz,ex,ez)=>Math.abs(bx-c.cx)<hx+ex&&Math.abs(bz-c.cz)<hz+ez;
      if(hit(x,z,2.7,2.9))continue;
      if(r.sol.some(s=>hit(s[0],s[2]+.35,.85,1.25)))continue;
      if(r.dish.some(s=>hit(s[0],s[2],.7,.7)))continue;
      if(r.bush.some(s=>hit(s[0],s[2],.7,.7)))continue;
      if(r.perg&&hit(x-w*.25,z+d*.22,1.85,1.95))continue;
      const ux=c.ax?1:0,uz=c.ax?0:1,vx=uz,vz=-ux,H=y+1.85;
      for(const e of[-1,1]){const px=c.cx+ux*e*L/2,pz=c.cz+uz*e*L/2;prism([px,y,pz],[px,H+.05,pz],.022,METAL);prism([px-vx*.5,H,pz-vz*.5],[px+vx*.5,H,pz+vz*.5],.018,METAL)}
      for(const q of[-.38,0,.38])addLine([c.cx-ux*L/2+vx*q,H+.02,c.cz-uz*L/2+vz*q],[c.cx+ux*L/2+vx*q,H+.02,c.cz+uz*L/2+vz*q],.03,{fill:.7});
      break}
  }
  // rods & pins mesh
  if(lineB.p.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(lineB.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(lineB.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(lineB.c,3));
    const m=new THREE.Mesh(g,vc({roughness:.6,metalness:.2}));m.castShadow=true;m.receiveShadow=true;scene.add(m);lineB.p=[];lineB.n=[];lineB.c=[]}
  // garments -> spatial chunks
  for(const g of CLOTH){const key=Math.floor(g.x/48)+','+Math.floor(g.z/48);let c=CH.get(key);if(!c)CH.set(key,c={list:[]});g.ch=c;g.off=c.list.length*NP;c.list.push(g)}
  CM_=new THREE.MeshStandardMaterial({map:atlas,alphaTest:.5,side:THREE.DoubleSide,vertexColors:true,roughness:.92,envMapIntensity:.25});
  CD_=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:atlas,alphaTest:.5,side:THREE.DoubleSide});
  // v59: a chunk's mesh is only built when it comes within 360 m (chunkMesh). Its bounding sphere is computed now, from the same
  // positions the mesh would get, so culling is unchanged. 28k garments city-wide were ~100 MB of mostly never-seen geometry.
  for(const c of CH.values()){const n=c.list.length,pos=new Float32Array(n*NP*3);c.list.forEach((g,gi)=>pos.set(g.p,gi*NP*3));
    const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(pos,3));G.computeBoundingSphere();c.bs=G.boundingSphere;c.bs.radius+=1.5;c.m=null}
}
let CM_=null,CD_=null;
function chunkMesh(c){const n=c.list.length,pos=new Float32Array(n*NP*3),nor=new Float32Array(n*NP*3),uv=new Float32Array(n*NP*2),col=new Float32Array(n*NP*3),idx=[];
    c.list.forEach((g,gi)=>{const o=gi*NP,cu=(g.ti%2)*.5,cv=Math.floor(g.ti/2)*.5;
      for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const k=o+j*NX+i,ii=g.flip&&g.ti===1?NX-1-i:i;uv[k*2]=cu+(ii/(NX-1))*.5*.98+.005;uv[k*2+1]=cv+(j/(NY-1))*.5*.98+.005;col[k*3]=g.col.r;col[k*3+1]=g.col.g;col[k*3+2]=g.col.b}
      for(let j=0;j<NY-1;j++)for(let i=0;i<NX-1;i++){const a=o+j*NX+i;idx.push(a,a+NX,a+1,a+1,a+NX,a+NX+1)}});
    const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(pos,3).setUsage(THREE.DynamicDrawUsage));G.setAttribute('normal',new THREE.BufferAttribute(nor,3).setUsage(THREE.DynamicDrawUsage));G.setAttribute('uv',new THREE.BufferAttribute(uv,2));G.setAttribute('color',new THREE.BufferAttribute(col,3));G.setIndex(idx);
    c.G=G;c.list.forEach(writeCloth);G.boundingSphere=c.bs;
    const m=new THREE.Mesh(G,CM_);m.castShadow=true;m.receiveShadow=true;m.customDepthMaterial=CD_;m.visible=false;scene.add(m);c.m=m}
function writeCloth(g){const P=g.ch.G.attributes.position.array,N=g.ch.G.attributes.normal.array,o=g.off*3,p=g.p;
  P.set(p,o);
  for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const k=(j*NX+i)*3,l=(j*NX+Math.max(0,i-1))*3,r=(j*NX+Math.min(NX-1,i+1))*3,u=(Math.max(0,j-1)*NX+i)*3,d=(Math.min(NY-1,j+1)*NX+i)*3;
    const ax=p[r]-p[l],ay=p[r+1]-p[l+1],az=p[r+2]-p[l+2],bx=p[d]-p[u],by=p[d+1]-p[u+1],bz=p[d+2]-p[u+2];let nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;const L=Math.hypot(nx,ny,nz)||1;
    N[o+k]=nx/L;N[o+k+1]=ny/L;N[o+k+2]=nz/L}
}
const RL=[0,0,0,0,0];
function simCloth(g,dt){
  const p=g.p,q=g.q,T=NT,S=WIND.v*(.7+.3*Math.sin(T*.9+g.ph)+.25*Math.sin(T*2.7+g.ph*1.3)+.12*Math.sin(T*6.1+g.ph*.7)),wx=WIND.x*S,wz=WIND.z*S,dt2=dt*dt,inv=1/dt;
  RL[0]=g.dx;RL[1]=g.dy;RL[2]=Math.hypot(g.dx,g.dy);RL[3]=2*g.dx;RL[4]=2*g.dy;
  for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const n=j*NX+i,k=n*3;if(g.pin[n])continue;
    const l=(j*NX+Math.max(0,i-1))*3,r=(j*NX+Math.min(NX-1,i+1))*3,u=(Math.max(0,j-1)*NX+i)*3,d=(Math.min(NY-1,j+1)*NX+i)*3;
    const ax=p[r]-p[l],ay=p[r+1]-p[l+1],az=p[r+2]-p[l+2],bx=p[d]-p[u],by=p[d+1]-p[u+1],bz=p[d+2]-p[u+2];let nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;const L=Math.hypot(nx,ny,nz)||1;nx/=L;ny/=L;nz/=L;
    const vx=(p[k]-q[k])*inv,vy=(p[k+1]-q[k+1])*inv,vz=(p[k+2]-q[k+2])*inv,rel=(wx-vx)*nx+(-vy)*ny+(wz-vz)*nz;
    const fx=nx*rel*g.k*Math.abs(rel)*.32+(wx-vx)*.05,fy=ny*rel*g.k*Math.abs(rel)*.32-9.8-vy*.05,fz=nz*rel*g.k*Math.abs(rel)*.32+(wz-vz)*.05;
    const x=p[k],y=p[k+1],z=p[k+2];
    p[k]=x+(x-q[k])*.986+fx*dt2;p[k+1]=y+(y-q[k+1])*.986+fy*dt2;p[k+2]=z+(z-q[k+2])*.986+fz*dt2;q[k]=x;q[k+1]=y;q[k+2]=z}
  for(let it=0;it<4;it++){
    for(let c=0;c<CON.length;c+=3){const a=CON[c],b=CON[c+1],ka=a*3,kb=b*3,rl=RL[CON[c+2]];
      const dx=p[kb]-p[ka],dy=p[kb+1]-p[ka+1],dz=p[kb+2]-p[ka+2],d=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-6;
      const st=CON[c+2]>2?.35:1;let df=(d-rl)/d*st;if(CON[c+2]>2&&d>rl)continue; // bend only resists folding
      const wa=g.pin[a]?0:1,wb=g.pin[b]?0:1,ws=wa+wb;if(!ws)continue;df/=ws;
      p[ka]+=dx*df*wa;p[ka+1]+=dy*df*wa;p[ka+2]+=dz*df*wa;p[kb]-=dx*df*wb;p[kb+1]-=dy*df*wb;p[kb+2]-=dz*df*wb}
    if(g.wall){const W=g.wall;for(let n=0;n<NP;n++){const k=n*3,s=(p[k]-W[2])*W[0]+(p[k+2]-W[3])*W[1];if(s<0){p[k]-=W[0]*s;p[k+2]-=W[1]*s}}}
  }
  for(let n=0;n<NP;n++)if(g.pin[n]){const k=n*3;p[k]=g.pp[k];p[k+1]=g.pp[k+1];p[k+2]=g.pp[k+2]}
}
let clothAcc=0,NT=0;const simSet=[];
function clothStep(dt){
  if(!CLOTH.length)return;clothAcc+=dt;if(clothAcc<1/40)return;const h=Math.min(clothAcc,1/20);clothAcc=0;
  const cx=camera.position.x,cz=camera.position.z;simSet.length=0;
  for(const c of CH.values()){if(!c.m||!c.m.visible)continue;for(const g of c.list){const d=Math.abs(g.x-cx)+Math.abs(g.z-cz);if(d<70){g.dd=d;simSet.push(g)}}}
  simSet.sort((a,b)=>a.dd-b.dd);const n=Math.min(simSet.length,56);
  for(let k=0;k<n;k++){const g=simSet[k];simCloth(g,h);writeCloth(g);g.ch.dirty=true}
  for(const c of CH.values())if(c.dirty){c.dirty=false;c.G.attributes.position.needsUpdate=c.G.attributes.normal.needsUpdate=true}
}
function clothCull(){const cx=camera.position.x,cz=camera.position.z;let t0=0;
  for(const c of CH.values()){const s=c.bs,d=Math.hypot(s.center.x-cx,s.center.z-cz),v=d<260;
    if(c.ns){if(v)settleCh(c);else if(d<360){if(!t0)t0=performance.now();if(t0>0&&performance.now()-t0<1.5)settleCh(c,t0);else t0=-1}}
    if(c.m)c.m.visible=v}}
// settle garments once so even distant laundry hangs naturally. Done lazily: a chunk is settled the moment it comes into view
// (clothCull runs before every render), and chunks 260-360 m away are pre-settled within a 1.5 ms/frame budget so that rarely
// happens on screen. Wind is off while settling, so the pose is exactly the same as settling everything at load.
function settleCh(c,t0){if(!c.m)chunkMesh(c);const w=WIND.v;WIND.v=0;let left=false;
  for(const g of c.list){if(g.st)continue;if(t0&&performance.now()-t0>1.5){left=true;break}
    g.q=Float32Array.from(g.p);g.pp=new Float32Array(NP*3);for(const pi of g.T.pins){const k=pi*3;g.pp[k]=g.p[k];g.pp[k+1]=g.p[k+1];g.pp[k+2]=g.p[k+2]}
    for(let k=0;k<10;k++)simCloth(g,1/20);g.q.set(g.p);writeCloth(g);g.st=1}
  WIND.v=w;c.ns=left;c.G.attributes.position.needsUpdate=c.G.attributes.normal.needsUpdate=true}
function preSettle(){for(const c of CH.values())c.ns=true}
function settleAll(){for(const c of CH.values())if(c.ns)settleCh(c)}

/* ---------- rigid props (bins, cardboard boxes) ---------- */
const BODIES=[],GRID=new Map(),GK=(x,z)=>Math.floor(x/6)*4096+Math.floor(z/6);
const KINDS=[];
function gridAdd(b){const k=GK(b.p.x,b.p.z);b.gk=k;let s=GRID.get(k);if(!s)GRID.set(k,s=[]);s.push(b)}
function gridMove(b){const k=GK(b.p.x,b.p.z);if(k===b.gk)return;const s=GRID.get(b.gk);if(s){const i=s.indexOf(b);if(i>=0)s.splice(i,1)}gridAdd(b)}
function near(x,z,r,f){const a0=Math.floor((x-r)/6),a1=Math.floor((x+r)/6),b0=Math.floor((z-r)/6),b1=Math.floor((z+r)/6);for(let a=a0;a<=a1;a++)for(let b=b0;b<=b1;b++){const s=GRID.get(a*4096+b);if(s)for(const o of s)f(o)}}
function cylPts(r,h){const P=[];for(let k=0;k<8;k++){const a=k/8*2*PI;P.push(new THREE.Vector3(Math.cos(a)*r,-h/2,Math.sin(a)*r),new THREE.Vector3(Math.cos(a)*r,h/2,Math.sin(a)*r))}return P}
function boxPts(x,y,z){const P=[];for(const a of[-1,1])for(const b of[-1,1])for(const c of[-1,1])P.push(new THREE.Vector3(a*x/2,b*y/2,c*z/2));return P}
function kind(geo,mat,n,o){const im=new THREE.InstancedMesh(geo,mat,Math.max(1,n));im.castShadow=true;im.receiveShadow=true;im.frustumCulled=false;im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(im);const K=Object.assign({im,n:0},o);KINDS.push(K);return K}
function body(K,x,y,z,yaw,o){const b=Object.assign({K,i:K.n++,p:new THREE.Vector3(x,y,z),q:new THREE.Quaternion().setFromEuler(new THREE.Euler(0,yaw,0)),v:new THREE.Vector3(),w:new THREE.Vector3(),sleep:true,st:0,r:K.r,m:K.m,pts:K.pts,sc:new THREE.Vector3(1,1,1),hy:K.hy,spill:K.spill},o||{});
  b.Ii=1/(b.m*K.k2);BODIES.push(b);gridAdd(b);drawBody(b);return b}
function drawBody(b){_m.compose(b.p,b.q,b.sc);b.K.im.setMatrixAt(b.i,_m);b.K.dirty=true}
const _r=new THREE.Vector3(),_vp=new THREE.Vector3(),_t=new THREE.Vector3(),_dq=new THREE.Quaternion();
function wake(b){if(b.sleep){b.sleep=false;b.st=0}}
function bodyStep(b,dt){
  b.v.y-=9.8*dt;b.p.addScaledVector(b.v,dt);
  const wl=b.w.length();if(wl>1e-5){_dq.setFromAxisAngle(_t.copy(b.w).multiplyScalar(1/wl),wl*dt);b.q.premultiply(_dq).normalize()}
  let pen=0,touch=false;
  for(const s of b.pts){_r.copy(s).multiply(b.sc).applyQuaternion(b.q);const px=b.p.x+_r.x,py=b.p.y+_r.y,pz=b.p.z+_r.z,gy=groundY(px,pz),d=gy-py;
    if(d<=0)continue;touch=true;pen=Math.max(pen,d);
    _vp.copy(b.w).cross(_r).add(b.v);const vn=_vp.y;if(vn>=0)continue;
    const den=1/b.m+(_r.x*_r.x+_r.z*_r.z)*b.Ii,j=-(1+.25)*vn/den;
    b.v.y+=j/b.m;b.w.x+=-_r.z*j*b.Ii;b.w.z+=_r.x*j*b.Ii;
    _vp.copy(b.w).cross(_r).add(b.v);_t.set(_vp.x,0,_vp.z);const vt=_t.length();
    if(vt>1e-4){_t.multiplyScalar(1/vt);const rt=_r.clone().cross(_t),dt_=1/b.m+rt.lengthSq()*b.Ii,jt=Math.min(vt/dt_,.55*j);
      b.v.addScaledVector(_t,-jt/b.m);b.w.addScaledVector(_r.clone().cross(_t),-jt*b.Ii)}}
  if(pen>0)b.p.y+=pen*.85;
  if(touch){b.w.multiplyScalar(Math.exp(-1.6*dt));b.v.x*=Math.exp(-.6*dt);b.v.z*=Math.exp(-.6*dt)}else b.w.multiplyScalar(Math.exp(-.1*dt));
  // walls & buildings
  const r=pushOut(b.p.x,b.p.z,b.r,b.p.y-.4);if(r.hit){b.p.x=r.x;b.p.z=r.z;const vn=b.v.x*r.nx+b.v.z*r.nz;if(vn<0){b.v.x-=1.4*vn*r.nx;b.v.z-=1.4*vn*r.nz;b.w.y+=vn*.3}}
  if(touch&&b.v.lengthSq()<.012&&b.w.lengthSq()<.03){b.st+=dt;if(b.st>.6){b.sleep=true;b.v.set(0,0,0);b.w.set(0,0,0)}}else b.st=0;
  if(b.p.y<-20){b.p.y=-20;b.sleep=true}
  gridMove(b);drawBody(b);
}
function kick(b,vx,vy,vz,spin){wake(b);const im=1/Math.sqrt(b.m/8);b.v.x+=vx*im;b.v.y+=vy*im;b.v.z+=vz*im;b.w.x+=rb(-1,1)*spin+vz*.9*im;b.w.y+=rb(-1,1)*spin*.4;b.w.z+=rb(-1,1)*spin-vx*.9*im;
  if(b.spill&&!b.spilt&&Math.hypot(vx,vz)>2.5){b.spilt=true;for(let k=0;k<8;k++)spawnLeaf(b.p.x,b.p.y+.4,b.p.z,{vx:vx*.4+rb(-1.5,1.5),vy:rb(1.5,3.5),vz:vz*.4+rb(-1.5,1.5),s:rb(1.6,2.4),col:rp(PAPER)})}}
const PAPER=[C('#f1efe8'),C('#d9d3c3'),C('#c9b38a'),C('#e8e2d0'),C('#b0bcc4')];
function propsStep(dt){
  // vehicles
  for(const c of cars){if(c.gone)continue;const sp=Math.hypot(c.vx,c.vz),hw=c.t.W/2,hl=c.t.L/2,sh=Math.sin(c.h),chh=Math.cos(c.h);
    near(c.x,c.z,hl+1,b=>{const dx=b.p.x-c.x,dz=b.p.z-c.z,lx=dx*chh-dz*sh,lz=dx*sh+dz*chh;if(Math.abs(lx)>hw+b.r||Math.abs(lz)>hl+b.r||b.p.y>c.y+1.6)return;
      const ox=hw+b.r-Math.abs(lx),oz=hl+b.r-Math.abs(lz);let nx,nz;if(ox<oz){const s=Math.sign(lx)||1;nx=chh*s;nz=-sh*s;b.p.x+=nx*ox;b.p.z+=nz*ox}else{const s=Math.sign(lz)||1;nx=sh*s;nz=chh*s;b.p.x+=nx*oz;b.p.z+=nz*oz}
      const rv=(c.vx-b.v.x)*nx+(c.vz-b.v.z)*nz;
      if(rv>.4){const f=1.25*rv;kick(b,nx*f*.9+c.vx*.25,Math.min(6,1+rv*.22),nz*f*.9+c.vz*.25,Math.min(9,rv*.6));if(rv>4)sfx('bump',b.p.x,b.p.z);c.vx*=1-.018*b.m/12;c.vz*=1-.018*b.m/12}else wake(b)})}
  // pedestrians shove things
  for(const h of humans){if(h.hide||h.dead)continue;const hs=Math.hypot(h.vx||0,h.vz||0);if(hs<.4)continue;
    near(h.x,h.z,1.2,b=>{const dx=b.p.x-h.x,dz=b.p.z-h.z,d=Math.hypot(dx,dz),R=b.r+.26;if(d>R||d<1e-4||b.p.y>(h.y||0)+1.1)return;const nx=dx/d,nz=dz/d;b.p.x+=nx*(R-d)*.5;b.p.z+=nz*(R-d)*.5;
      const rv=(h.vx||0)*nx+(h.vz||0)*nz;if(rv>.2){wake(b);const f=Math.min(1,8/b.m);b.v.x+=nx*rv*f*.6;b.v.z+=nz*rv*f*.6;if(hs>4.5&&rv>3)kick(b,nx*rv*.5,1,nz*rv*.5,3)}})}
  // body vs body (simple sphere separation)
  for(const b of BODIES){if(b.sleep)continue;near(b.p.x,b.p.z,1,o=>{if(o===b)return;const dx=o.p.x-b.p.x,dy=o.p.y-b.p.y,dz=o.p.z-b.p.z,d=Math.hypot(dx,dy,dz),R=(b.r+o.r)*.9;if(d>=R||d<1e-4)return;
    const nx=dx/d,ny=dy/d,nz=dz/d,c=(R-d)*.5;b.p.x-=nx*c;b.p.y-=ny*c*.5;b.p.z-=nz*c;o.p.x+=nx*c;o.p.y+=ny*c*.5;o.p.z+=nz*c;
    const rv=(b.v.x-o.v.x)*nx+(b.v.y-o.v.y)*ny+(b.v.z-o.v.z)*nz;if(rv>0){const j=rv/(1/b.m+1/o.m)*1.2;b.v.addScaledVector(_t.set(nx,ny,nz),-j/b.m);wake(o);o.v.addScaledVector(_t,j/o.m)}})}
  for(const b of BODIES)if(!b.sleep)bodyStep(b,dt);
  for(const K of KINDS)if(K.dirty){K.dirty=false;K.im.instanceMatrix.needsUpdate=true}
}
function initProps(binGeo,binMat){
  // bins: COM-centred geometry, open-top cylinder hull
  const bg=binGeo.clone();bg.translate(0,-.47,0);
  const BK=kind(bg,binMat,bins.length,{r:.3,m:14,k2:(3*.3*.3+.94*.94)/12,pts:cylPts(.29,.94),spill:true});
  const boxTex=ctex(128,128,g=>{g.fillStyle='#c49a63';g.fillRect(0,0,128,128);for(let k=0;k<500;k++){g.fillStyle='rgba('+(90+Math.random()*60|0)+','+(60+Math.random()*40|0)+',30,.08)';g.fillRect(Math.random()*128,Math.random()*128,2,1+Math.random()*3)}g.fillStyle='rgba(210,200,170,.85)';g.fillRect(56,0,16,128);g.strokeStyle='rgba(60,40,20,.5)';g.lineWidth=2;g.strokeRect(1,1,126,126);g.fillStyle='rgba(40,30,20,.55)';g.font='bold 14px sans-serif';g.fillText('↑↑',16,30)});
  const bxs=[];for(const o of bins){if(rr()<.42){const n=1+Math.floor(rr()*3),bx=o[0]+(rr()<.5?-.15:.15),bz=o[1]+rb(.7,1.1)*(rr()<.5?-1:1);let y=groundY(bx,bz);for(let k=0;k<n;k++){const s=[rb(.42,.62),rb(.3,.48),rb(.38,.55)];bxs.push([bx+rb(-.05,.05),y+s[1]/2+.002,bz+rb(-.05,.05),rb(-.4,.4),s]);y+=s[1]}}}
  const XK=kind(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial({map:boxTex,roughness:.95,envMapIntensity:.2}),bxs.length,{r:.3,m:3,k2:(.25+.25)/12,pts:boxPts(1,1,1)});
  for(const o of bins)body(BK,o[0],groundY(o[0],o[1])+.47+.002,o[1],o[0]*1.7);
  bxs.forEach((o,k)=>{const b=body(XK,o[0],o[2]*0+o[1],o[2],o[3],{sc:new THREE.Vector3(o[4][0],o[4][1],o[4][2]),r:Math.max(o[4][0],o[4][2])*.55,m:2+o[4][0]*o[4][1]*o[4][2]*30});b.p.set(o[0],o[1],o[2]);b.Ii=1/(b.m*(o[4][0]*o[4][0]+o[4][1]*o[4][1])/12);drawBody(b);XK.im.setColorAt(k,new THREE.Color().setHSL(.08,.35,rb(.55,.75)))});
  if(XK.im.instanceColor)XK.im.instanceColor.needsUpdate=true;
  for(const K of KINDS){K.im.count=K.n;K.im.instanceMatrix.needsUpdate=true}
}
function hit(h,w){let best=null,bd=w==='bat'?2.2:1.7;const fx=Math.sin(h.h),fz=Math.cos(h.h);
  near(h.x,h.z,bd,b=>{const dx=b.p.x-h.x,dz=b.p.z-h.z,d=Math.hypot(dx,dz);if(d<bd&&(dx*fx+dz*fz)/(d||1)>.45&&b.p.y<(h.y||0)+1.5){bd=d;best=b}});
  if(!best)return false;const f=w==='bat'?8:h.kick?6.5:4.2;kick(best,fx*f,2+f*.25,fz*f,f*.9);sfx('punch');return true}
function blast(x,z,R,F){near(x,z,R,b=>{const dx=b.p.x-x,dz=b.p.z-z,d=Math.hypot(dx,dz);if(d>R)return;const k=(1-d/R)*F,n=1/(d||1);kick(b,dx*n*k,4+k*.6,dz*n*k,k)});
  for(const t of nearTrees){const d=Math.hypot(t.x-x,t.z-z);if(d<R*1.6)burstTree(t,Math.round(40*(1-d/(R*1.6))),t.x-x,t.z-z)}
  for(const f of LF){if(!f.a)continue;const dx=f.x-x,dz=f.z-z,d=Math.hypot(dx,dz);if(d<R*1.5){f.g=false;f.vy=rb(2,6);f.vx+=dx/(d||1)*8;f.vz+=dz/(d||1)*8}}}
// cars clipping trees shake leaves loose
let treeHitT=0;function treeContacts(dt){treeHitT-=dt;if(treeHitT>0)return;treeHitT=.1;for(const c of cars){if(c.gone)continue;const sp=Math.hypot(c.vx,c.vz);if(sp<3)continue;for(const t of nearTrees){const d=Math.hypot(t.x-c.x,t.z-c.z);if(d<c.t.L/2+.5&&!(t.hitT>game.time)){t.hitT=game.time+1.2;burstTree(t,Math.round(10+sp*1.5),c.vx,c.vz)}}}}

let inited=false;
return{
  SPT,CRNV,UW,WIND,windShader,sprigMat:()=>{const m=leafMatFor('ash',0,3,true);m.color.set('#979a80');return m},bushMat,bushDepth,
  trees(list){try{const t0=performance.now();addTrees(list);console.log('nature trees ms',Math.round(performance.now()-t0))}catch(e){console.error('nature trees',e)}},
  props(g,m){try{initProps(g,m)}catch(e){console.error('nature props',e)}},
  laundry(){try{const t0=performance.now();buildLaundry();preSettle();console.log('nature laundry ms',Math.round(performance.now()-t0))}catch(e){console.error('nature laundry',e)}},
  update(dt){NT=game.time;updateWind(game.time);leavesStep(dt);propsStep(dt);treeContacts(dt)},
  frame(dt){updateWind(game.time);treesFrame();leavesFrame();clothCull();if(dt>0)clothStep(dt)},
  hit,blast,spawnLeaf,settleAll,get near(){return nearTrees},get leaves(){return LF.filter(f=>f.a).length},get counts(){return{trees:TR_.length,cloth:CLOTH.length,bodies:BODIES.length,lines:laundryBal.length,roofs:roofs.length}},BODIES,CLOTH,TR_
};
})();
window.__NAT=NAT;
