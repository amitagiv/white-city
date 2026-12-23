/* ---------- instanced props ---------- */
let INAME='';// v151: every prop kind carries a name (tests/scale.js measures them by it)
function inst(g,m,list,fn,cast){const im=new THREE.InstancedMesh(g,m,Math.max(1,list.length));if(INAME){im.name=INAME;INAME=''}list.forEach((o,k)=>im.setMatrixAt(k,fn(o)));if(!list.length)im.setMatrixAt(0,TR(0,-90,0));im.castShadow=!!cast;im.receiveShadow=true;im.frustumCulled=false;im.userData.wcInst=1;scene.add(im);return im}
function foliage(n,R,cy,sz,sq){const b=new Batch();for(let k=0;k<n;k++){const y=1-2*(k+.5)/n,a=k*2.39996,q=Math.sqrt(1-y*y),rr=R*(.55+.45*sr()),px=Math.cos(a)*q*rr,py=cy+y*rr*sq,pz=Math.sin(a)*q*rr,s=sz*(.75+sr()*.5),u=sr()*PI,nx=Math.cos(a)*q,nz=Math.sin(a)*q,l=1/(hyp(nx,y,nz)||1);
  let ax=srr(-1,1),ay=srr(-1,1),az=srr(-1,1);const d=ax*nx+ay*y+az*nz;ax-=d*nx;ay-=d*y;az-=d*nz;const al=1/(hyp(ax,ay,az)||1);ax*=al;ay*=al;az*=al;let bx_=y*az-nz*ay,by=nz*ax-nx*az,bz=nx*ay-y*ax;const bl=1/(hyp(bx_,by,bz)||1);bx_*=bl;by*=bl;bz*=bl;
  const tilt=srr(-.5,.5);const v=lerp(.62,1.08,(y+1)/2)*(.9+sr()*.2),col=new THREE.Color(v,v,v*.95);b.quad2([px,py,pz],[ax*s,ay*s,az*s],[bx_*s+nx*tilt*s,by*s+y*tilt*s,bz*s+nz*tilt*s],[nx*l*.8,y*l*.8+.35,nz*l*.8],[0,0,1,1],col)}return b.geo()}
/*@include src/wild.js*//*@include src/life.js*//*@include src/evenyehuda.js*/N3TILE,NEARM,FARM,SCHX,dropCPU,mapImg,MIMG:()=>MIMG,groundC,update,park,lanes,name,mapDraw,ray,inBox,inEY,meshY,BL,ROADS,SIGNS,LIVE_ADD,OBB,NTILES,DET,routes:()=>ELN,nearRoad}
})();
window.__EYC=EYC;window.__wcPh&&__wcPh('eydone');



const leafMat=windy(vc({map:leafTex,alphaTest:.45,roughness:.95,envMapIntensity:.3}),.035),leafDepth=windy(new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:leafTex,alphaTest:.45}),.035);
{
  const trunk=merge([{g:new THREE.CylinderGeometry(.13,.24,2.6,8),m:T_(0,1.3,0),c:C('#6d5138')},{g:new THREE.CylinderGeometry(.06,.11,1.7,6),m:TR(.45,3,.1,0,0,-.6),c:C('#6d5138')},{g:new THREE.CylinderGeometry(.06,.11,1.7,6),m:TR(-.42,3,-.2,.25,0,.6),c:C('#64492f')},{g:new THREE.CylinderGeometry(.05,.1,1.6,6),m:TR(0,3.2,.3,.4,0,0),c:C('#6d5138')}]);
  const f=o=>TR(o[0],.15,o[1],0,o[0]*3.1+o[1],0,o[2],o[2]*(1+.12*Math.sin(o[0])),o[2]);
  NAT.trees(trees);
  trees.forEach(o=>solidCirc(o[0],o[1],.28*o[2],3));
  {/*@include src/bush3d.js*/
BUSH3.init(bushes);if(window.__EYFLOW)BUSH3.add(window.__EYFLOW,{pink:1})}if(!window.__LITE)NAT.laundry();
  const tp=[];for(let k=0;k<9;k++)tp.push({g:new THREE.CylinderGeometry(.19-.008*k,.23-.008*k,.82,9),m:T_(Math.sin(k*.35)*.05,.4+k*.78,0),c:C(k%2?'#8f7350':'#a08460')});
  const fr=new Batch();for(let k=0;k<15;k++){const a=k/15*2*PI+(k%3)*.1,ca=Math.cos(a),sa=Math.sin(a),lift=[.55,.2,-.1][k%3];let y=7.1,r=.05;const n=5;for(let s=0;s<n;s++){const t=s/n,dy=lift*(1-t*2.2)-.12-t*.62,y2=y+dy*.75,r2=r+.72-t*.2,w=.62,mid=[ca*(r+r2)/2,(y+y2)/2,sa*(r+r2)/2],al=[ca*(r2-r)/2,(y2-y)/2,sa*(r2-r)/2];fr.quad2(mid,[-sa*w,0,ca*w],al,[ca*.3,.9,sa*.3],[0,t,1,t+1/n],WHITE);y=y2;r=r2}}
  // v151: real palms: 11-18 m to the top (they were 6-9 m); the trunk stretches, the crown keeps its natural size on top of it. Small potted ones (<.7) stay small
  const palmH=o=>o[2]<.7?7*o[2]:10+Math.max(0,Math.min(1,(o[2]-.75)/.45))*6.4,pb_=(o,h,w)=>TR(o[0],o[3]!==undefined?o[3]+.02:.1,o[1],Math.sin(o[0]*7)*.03,o[0]+o[1]*2,Math.cos(o[1]*5)*.03,w,h,w),
    pf=o=>pb_(o,palmH(o)/7.1,o[2]<.7?o[2]:.95+o[2]*.12),pfr=o=>{const w=o[2]<.7?o[2]:.95+o[2]*.2,h=palmH(o);return pb_(o,1,1).multiply(TR(0,h-7.1*w,0,0,0,0,w,w,w))};
  (INAME='palm_trunk',inst(merge(tp),vc(),palms,pf,true));const frm=windy(vc({map:frondTex,alphaTest:.4,roughness:.9,envMapIntensity:.3}),.02),frd=windy(new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:frondTex,alphaTest:.4}),.02);
  (INAME='palm_crown',inst(fr.geo(),frm,palms,pfr,true)).customDepthMaterial=frd;palms.forEach(o=>solidCirc(o[0],o[1],.32,14));
  const sol=(()=>{const L=[],A=.70,ca=Math.cos(A),sa=Math.sin(A),GAL='#9ea4a6',AL='#c9cdcf';
  const bx=(w,h,d,x,y,z,rx,c)=>L.push({g:new THREE.BoxGeometry(w,h,d),m:TR(x,y,z,rx||0,0,0),c:C(c)});
  // tank: enamel cylinder with domed ends, two straps
  L.push({g:new THREE.CylinderGeometry(.27,.27,1.22,20,1,true),m:TR(0,1.62,-.78,0,0,PI/2),c:C('#efeee9')});
  for(const s of[-1,1])L.push({g:new THREE.SphereGeometry(.27,16,8,0,PI*2,0,PI/2),m:TR(s*.61,1.62,-.78,0,0,-s*PI/2,1,.35,1),c:C('#e6e5df')});
  for(const s of[-.38,.38])L.push({g:new THREE.TorusGeometry(.28,.018,5,20),m:TR(s,1.62,-.78,0,PI/2,0),c:C(GAL)});
  // stand under the tank and the collectors
  for(const s of[-.85,.85]){bx(.05,1.36,.05,s,.68,-.78,0,GAL);bx(.05,.3,.05,s,.15,1.18,0,GAL);
    const ln=Math.hypot(1.96,1.2);L.push({g:new THREE.BoxGeometry(.045,.045,ln),m:TR(s,.88,.2,Math.atan2(1.2,1.96),0,0),c:C(GAL)})}
  bx(1.76,.045,.045,0,1.34,-.78,0,GAL);bx(1.76,.045,.045,0,.3,1.18,0,GAL);bx(1.76,.045,.045,0,.03,-.2,0,GAL);
  // two collectors, tilted to the south (+z), lower edge at the front
  for(const s of[-.49,.49]){const cy=.94,cz=.22;
    bx(.95,.08,1.9,s,cy,cz,A,AL);bx(.89,.012,1.84,s,cy+.045*ca,cz+.045*sa,A,'#132232');
    for(let k=-3;k<=3;k++)bx(.012,.012,1.78,s+k*.12,cy+.034*ca,cz+.034*sa,A,'#26384c')}
  // copper pipes from the collectors' top manifold to the tank
  for(const s of[-.6,.6])L.push({g:new THREE.CylinderGeometry(.022,.022,.5,6),m:TR(s,1.62,-.42,PI/2,0,0),c:C('#b0703f')});
  return merge(L)})();
  (INAME='solar_heater',inst(sol,vc({roughness:.45}),solar,o=>T_(o[0],o[1],o[2]),true));
  (INAME='ac_unit',inst(merge([{g:new THREE.BoxGeometry(.85,.6,.31),m:T_(0,0,0),c:C('#e9ebe8')},{g:new THREE.CylinderGeometry(.22,.22,.03,16),m:TR(-.12,0,.16,PI/2),c:C('#4b5356')},{g:new THREE.BoxGeometry(.88,.04,.34),m:T_(0,-.32,0),c:C('#7d8588')}]),vc(),acs,o=>TR(o[0],o[1],o[2],0,o[3],0,o[4],o[4],o[4]),true));
  (INAME='roof_tank',inst(merge([{g:new THREE.CylinderGeometry(.55,.6,1.3,14),m:T_(0,.65,0),c:C('#2f3437')},{g:new THREE.CylinderGeometry(.2,.5,.2,14),m:T_(0,1.4,0),c:C('#3a4043')}]),vc(),tanks,o=>T_(o[0],o[1],o[2]),true));
  (INAME='sat_dish',inst(merge([{g:new THREE.SphereGeometry(.5,14,6,0,2*PI,0,.9),m:TR(0,1,0,1.1,0,0),c:C('#dfe3e3')},{g:new THREE.CylinderGeometry(.04,.04,1,6),m:T_(0,.5,0),c:C('#7d8588')}]),vc(),dishes,o=>TR(o[0],o[1],o[2],0,o[3],0),true));
  inst(new THREE.SphereGeometry(1,20,10,0,2*PI,0,PI/2),mk('#f2ead6'),domes,o=>TR(o[0],o[1],o[2],0,0,0,o[3],o[3],o[3]),true);
  NAT.props(merge([{g:new THREE.CylinderGeometry(.27,.23,.85,14),m:T_(0,.45,0),c:C('#2f6b4a')},{g:new THREE.CylinderGeometry(.3,.3,.06,14),m:T_(0,.9,0),c:C('#24513a')},{g:new THREE.CylinderGeometry(.17,.17,.02,12),m:T_(0,.94,0),c:C('#101412')}]),vc());
  (INAME='hydrant_ta',inst(merge([{g:new THREE.CylinderGeometry(.13,.16,.6,10),m:T_(0,.3,0),c:C('#c2352a')},{g:new THREE.SphereGeometry(.14,10,6),m:T_(0,.62,0),c:C('#c2352a')},{g:new THREE.CylinderGeometry(.07,.07,.42,8),m:TR(0,.42,0,0,0,PI/2),c:C('#d8a93a')}]),vc({roughness:.5}),hydrants,o=>T_(o[0],.15,o[1]),true));
  const bp=[];for(let k=0;k<4;k++)bp.push({g:new THREE.BoxGeometry(1.8,.05,.11),m:T_(0,.45,-.17+k*.13),c:C('#9a6a3c')});for(let k=0;k<3;k++)bp.push({g:new THREE.BoxGeometry(1.8,.11,.04),m:TR(0,.6+k*.14,-.27-k*.02,-.12),c:C('#9a6a3c')});for(const s of[-.75,.75])bp.push({g:new THREE.BoxGeometry(.07,.45,.5),m:T_(s,.22,0),c:C('#2d3437')},{g:new THREE.BoxGeometry(.07,.5,.06),m:TR(s,.7,-.28,-.12),c:C('#2d3437')});
  (INAME='bench_wood',inst(merge(bp),vc(),benches,o=>TR(o[0],o[3]!==undefined?o[3]:.15,o[1],0,o[2],0),true));benches.forEach(o=>{const s=Math.abs(Math.sin(o[2]))>.7;if(Math.abs(Math.abs(o[0])-269)>.5||true)solidBox(o[0],o[1],s?.5:1.8,s?1.8:.5,.62)});
  const ug=merge([{g:new THREE.ConeGeometry(1.6,.6,10,1,true),m:T_(0,2.35,0)}]),us=merge([{g:new THREE.CylinderGeometry(.03,.03,2.5,6),m:T_(0,1.25,0),c:C('#e8e4d8')}]);const um=(INAME='umbrella_pole',inst(ug,mk('#ffffff',{side:THREE.DoubleSide}),umbrellas,o=>TR(o[0],groundY(o[0],o[1]),o[1],.12,o[2],.1),true));umbrellas.forEach((o,k)=>um.setColorAt(k,C(o[3])));inst(us,vc(),umbrellas,o=>TR(o[0],groundY(o[0],o[1]),o[1],.12,o[2],.1),true);
}
const lampGeo=merge([{g:new THREE.CylinderGeometry(.06,.11,6.4,8),m:T_(0,3.2,0),c:C('#33434a')},{g:new THREE.CylinderGeometry(.16,.2,.5,10),m:T_(0,.25,0),c:C('#2b383d')},{g:new THREE.CylinderGeometry(.04,.05,2,6),m:TR(0,6.42,.95,PI/2-.08),c:C('#33434a')},{g:new THREE.BoxGeometry(.34,.1,.8),m:T_(0,6.4,1.75),c:C('#33434a')}]);
const lampF=o=>TR(o[0],.15,o[1],0,Math.atan2(o[2],o[3]),0);
const lampIM=(INAME='lamp_ta',inst(lampGeo,vc({roughness:.5,metalness:.3}),lamps,lampF,true));
const bulbMat=new THREE.MeshBasicMaterial({color:C('#8a8f8c')});
const bulbG=new THREE.BoxGeometry(.26,.06,.66);bulbG.translate(0,6.33,1.75);const bulbIM=inst(bulbG,bulbMat,lamps,lampF);
const poolMat=new THREE.MeshBasicMaterial({map:softTex,color:C('#ffcf85'),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});
const poolG=new THREE.PlaneGeometry(15,15);poolG.rotateX(-PI/2);poolG.translate(0,.1,2.2);const poolIM=inst(poolG,poolMat,lamps,lampF);poolIM.receiveShadow=false;
const lampCells=new Map();lamps.forEach((o,k)=>{const key=ck(Math.floor(o[0]/CELL),Math.floor(o[1]/CELL));if(!lampCells.has(key))lampCells.set(key,[]);lampCells.get(key).push(k)});
const fallen=[];
function knockLamp(k,dx,dz){lamps[k][4]=false;fallen.push({k,t:0,a:Math.atan2(dx,dz)});}
function updateFallen(dt){for(let q=fallen.length-1;q>=0;q--){const f=fallen[q];f.t=Math.min(1,f.t+dt*2.2);const o=lamps[f.k];const base=lampF(o),tl=new THREE.Matrix4().makeRotationAxis(new THREE.Vector3(Math.cos(f.a),0,-Math.sin(f.a)),f.t*f.t*1.5);const m=T_(o[0],.15,o[1]).multiply(tl).multiply(T_(-o[0],-.15,-o[1])).multiply(base);lampIM.setMatrixAt(f.k,m);bulbIM.setMatrixAt(f.k,m);poolIM.setMatrixAt(f.k,TR(0,-50,0));lampIM.instanceMatrix.needsUpdate=bulbIM.instanceMatrix.needsUpdate=poolIM.instanceMatrix.needsUpdate=true;if(f.t>=1)fallen.splice(q,1)}}
// traffic lights
const sigMats=[];const CYC=18;
function sig(i,j,axis,t){let q=(t+((i+j)&1)*CYC/2+(axis?CYC/2:0))%CYC;return q<CYC/2-2.4?2:q<CYC/2-.9?1:0}
for(let par=0;par<2;par++)for(let ax=0;ax<2;ax++){
  const l=[];for(let i=0;i<=N;i++)for(let j=0;j<=N;j++)if(((i+j)&1)===par)for(const s of[-1,1])l.push(ax===0?[roadC(i)-s*8.6,roadC(j)-s*8.6,0,s]:[roadC(i)-s*8.6,roadC(j)+s*8.6,s,0]);
  const f=o=>TR(o[0],0,o[1],0,Math.atan2(o[2],o[3]),0),set={par,ax,m:[],s:-1};
  [['#ff3b2f',3.62],['#ffc23d',3.3],['#35e07a',2.98]].forEach(([c,y],k)=>{const m=new THREE.MeshBasicMaterial({color:0x111111});m.userData.c=C(c);set.m[k]=m;const g=new THREE.SphereGeometry(.12,10,8);g.translate(0,y,-.25);inst(g,m,l,f)});sigMats.push(set);
  inst(merge([{g:new THREE.CylinderGeometry(.06,.09,3.4,8),m:T_(0,1.7,0),c:C('#2f3b40')},{g:new THREE.BoxGeometry(.42,1.15,.3),m:T_(0,3.3,-.05),c:C('#1c2529')},{g:new THREE.BoxGeometry(.46,1.19,.04),m:T_(0,3.3,-.18),c:C('#11181b')}]),vc(),l,f,true);
}
function updateSignals(t){for(const s of sigMats){const v=sig(s.par,0,s.ax,t);if(v!==s.s){s.s=v;s.m.forEach((m,k)=>{m.color.copy(m.userData.c).multiplyScalar(k===v?2.2:.06)})}}}
