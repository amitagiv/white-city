/* ---------- effects ---------- */
const FX={n:420,i:0,a:[]};
{
  const g=new THREE.BufferGeometry();FX.pos=new Float32Array(FX.n*3);FX.col=new Float32Array(FX.n*4);FX.siz=new Float32Array(FX.n);
  g.setAttribute('position',new THREE.BufferAttribute(FX.pos,3));g.setAttribute('col',new THREE.BufferAttribute(FX.col,4));g.setAttribute('siz',new THREE.BufferAttribute(FX.siz,1));
  FX.pts=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:softTex},s:{value:600}},vertexShader:'attribute vec4 col;attribute float siz;varying vec4 c;uniform float s;void main(){c=col;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=min(siz*s/max(-m.z,.1),400.);gl_Position=projectionMatrix*m;}',fragmentShader:'uniform sampler2D t;varying vec4 c;void main(){float a=texture2D(t,gl_PointCoord).a*c.a;if(a<.01)discard;vec3 q=c.rgb*c.rgb;q*=1.+1.6*step(.95,c.r)*step(c.b,.5);gl_FragColor=vec4(q,a);\n#include <encodings_fragment>\n}'}));
  FX.pts.frustumCulled=false;scene.add(FX.pts);for(let i=0;i<FX.n;i++)FX.a.push({l:0});
}
function puff(x,y,z,o){const p=FX.a[FX.i];FX.i=(FX.i+1)%FX.n;p.x=x;p.y=y;p.z=z;p.vx=o.vx||0;p.vy=o.vy||0;p.vz=o.vz||0;p.g=o.g||0;p.l=p.L=o.l||1;p.s=o.s||.5;p.ds=o.ds||0;p.r=o.r;p.gg=o.gr;p.b=o.b;p.a=o.a===undefined?1:o.a}
const smoke=(x,y,z,k,d)=>puff(x,y,z,{vx:rnd(-.4,.4),vy:rnd(1,2),vz:rnd(-.4,.4),l:rnd(1,2),s:.8*k,ds:1.4*k,r:d,gr:d,b:d+.02,a:.45});
const fire=(x,y,z,k)=>puff(x,y,z,{vx:rnd(-.6,.6),vy:rnd(1.5,3.2),vz:rnd(-.6,.6),l:rnd(.35,.8),s:1.2*k,ds:-.6*k,r:1,gr:rnd(.4,.8),b:.12,a:.85});
const spark=(x,y,z,n)=>{for(let i=0;i<n;i++)puff(x,y,z,{vx:rnd(-4,4),vy:rnd(0,5),vz:rnd(-4,4),g:12,l:rnd(.15,.4),s:.16,r:1,gr:.8,b:.4})};
const dust=(x,y,z,n)=>{for(let i=0;i<n;i++)puff(x,y,z,{vx:rnd(-1,1),vy:rnd(.3,1.6),vz:rnd(-1,1),l:rnd(.4,.9),s:.35,ds:.8,r:.78,gr:.74,b:.66,a:.5})};
const hitFx=(x,y,z,n)=>{for(let i=0;i<n;i++)puff(x,y,z,{vx:rnd(-1.6,1.6),vy:rnd(0,2),vz:rnd(-1.6,1.6),g:7,l:rnd(.25,.55),s:.18,r:.55,gr:.06,b:.06,a:.8})};
function updateFX(dt){
  for(let i=0;i<FX.n;i++){const p=FX.a[i];if(p.l>0){p.l-=dt;p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.s=Math.max(.02,p.s+p.ds*dt)}
    if(p.l>0){FX.pos[i*3]=p.x;FX.pos[i*3+1]=p.y;FX.pos[i*3+2]=p.z;FX.col[i*4]=p.r;FX.col[i*4+1]=p.gg;FX.col[i*4+2]=p.b;FX.col[i*4+3]=p.a*Math.min(1,p.l/p.L*1.6);FX.siz[i]=p.s}else{FX.siz[i]=0;FX.col[i*4+3]=0;FX.pos[i*3+1]=-99}}
  const at=FX.pts.geometry.attributes;at.position.needsUpdate=at.col.needsUpdate=at.siz.needsUpdate=true;
}
const tracers=[];for(let i=0;i<14;i++){const g=new THREE.BoxGeometry(.035,.035,1);g.translate(0,0,.5);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xffe9a8,transparent:true,opacity:.8}));m.visible=false;scene.add(m);tracers.push({m,l:0})}
let trI=0;const _va=new THREE.Vector3();
function tracer(ax,ay,az,bx,by,bz){const t=tracers[trI=(trI+1)%tracers.length];t.m.visible=true;t.l=.06;t.m.position.set(ax,ay,az);t.m.lookAt(_va.set(bx,by,bz));t.m.scale.set(1,1,Math.max(.1,hyp(bx-ax,by-ay,bz-az)))}
const SK=260;const skIM=(()=>{const g=new THREE.PlaneGeometry(.26,1);g.rotateX(-PI/2);const m=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({color:0x111214,transparent:true,opacity:.42,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),SK);m.frustumCulled=false;for(let i=0;i<SK;i++)m.setMatrixAt(i,TR(0,-60,0));scene.add(m);return m})();let skI=0;
function skid(x,y,z,h,l){skIM.setMatrixAt(skI,TR(x,y+.03,z,0,h,0,1,1,l));skI=(skI+1)%SK;skIM.instanceMatrix.needsUpdate=true}



/*@include src/ext/mocap.js*//*@include src/people2.js*/
/*@include src/anim.js*/
const TOPS=['#1d2023','#f2f0ea','#2b3a52','#5a5f63','#7a2830','#3d4a3a','#c9c2ae','#2f5a7a','#8a8478','#b5523b','#d8d4c8','#43414a','#6b7f8e','#a63d4a'],BOTS=['#2d3f55','#1f2428','#3a4a60','#c2ad85','#5b5e57','#4a4a48','#263448','#7a6a52'],HAIRS=['#1d1612','#3a261a','#6b4526','#b98a48','#8d8d8d','#0f0f12','#7a2f1c'],SHOES=['#202020','#e8e8e4','#7a4a2c','#b8322b','#2b5f9e'];
const LOOKS=[],LK={ped:[],cop:[],thug:[],clerk:[],player:[]};
const addLook=(g,d)=>{d.face=LOOKS.length%6;if(d.sex!=='f'&&d.stub===undefined)d.stub=sr()<.55;LOOKS.push({def:d,geo:null});LK[g].push(LOOKS.length-1);return LOOKS.length-1};
for(let k=0;k<30;k++){const f=k%2===0,dr=f&&sr()<.22,lg=dr?'dress':f&&sr()<.25?'skirt':sr()<.28?'shorts':'pants';
  addLook('ped',{sex:f?'f':'m',skin:SKIN[Math.floor(sr()*5)],top:C(spick(TOPS)),top2:C(spick(TOPS)),open:!dr&&sr()<.25,bottom:C(spick(BOTS)),shoe:C(spick(SHOES)),hair:C(spick(HAIRS)),style:f?spick(['long','long','bun','pony','curly','short']):spick(['short','short','short','curly','bald','short']),sleeve:sr()<.3?'long':f&&sr()<.25?'none':'short',legs:lg,dress:dr,fat:srr(.94,1.14),beard:!f&&sr()<.35,hat:sr()<.12?'cap':!f&&sr()<.14?'kippa':f&&sr()<.1?'sun':null,hatC:C(spick(TOPS)),glasses:sr()<.14?'sun':sr()<.12?'clear':null,bag:sr()<.17?C(spick(TOPS)):null,eye:spick(['#2d1d12','#3a2a18','#2f5a6b','#3f5a34'])})}
for(let k=0;k<3;k++)addLook('cop',{sex:k===1?'f':'m',skin:SKIN[k+1],top:C('#2f5d9e'),bottom:C('#1b2a44'),shoe:C('#14171a'),hair:C(HAIRS[k]),style:k===1?'bun':'short',sleeve:'short',legs:'pants',hat:'police',hatC:C('#1b2a44'),vest:C('#16222f'),holster:true,glasses:k===2?'sun':null,fat:1.04});
for(let k=0;k<3;k++)addLook('thug',{sex:'m',skin:SKIN[k+1],top:C('#6e1f2e'),top2:C('#1a1416'),open:k===1,bottom:C('#1f2428'),shoe:C('#e8e8e4'),hair:C(HAIRS[5]),style:['hood','short','bald'][k],sleeve:k===2?'none':'long',legs:'pants',mask:k===0,beard:k===2,glasses:k===1?'sun':null,fat:1.06});
for(let k=0;k<6;k++)addLook('clerk',{sex:k%2?'f':'m',skin:SKIN[k%5],top:C(['#f7f7f4','#e6e0d0','#d9e4ea'][k%3]),top2:C(['#b23a2e','#2f6b4a','#23495e','#5a3a24','#c2527a','#4b2f7a'][k]),apron:true,bottom:C('#26303a'),shoe:C('#202020'),hair:C(HAIRS[k]),style:k%2?spick(['bun','pony']):'short',sleeve:k<3?'short':'long',legs:'pants',beard:k===2||k===4,hat:k===0?'cap':null,hatC:C('#b23a2e'),glasses:k===4?'clear':null});
const OUTFITS=[['חולצה לבנה וג׳ינס',{top:'#f7f7f2',bottom:'#2d3f55',shoe:'#e8e8e4',sleeve:'short',legs:'pants'}],['ז׳קט עור',{top:'#1d2023',top2:'#f2eee2',open:true,bottom:'#26303a',shoe:'#202020',sleeve:'long',legs:'pants'}],['חולצת חוף',{top:'#e8873a',top2:'#f7e6b8',open:true,bottom:'#c9b48c',shoe:'#7a4a2c',sleeve:'short',legs:'shorts',glasses:'sun'}],['חליפה',{top:'#23304a',top2:'#f7f7f4',open:true,bottom:'#23304a',shoe:'#1a1410',sleeve:'long',legs:'pants'}],['קפוצ׳ון וכובע',{top:'#3aa0a5',bottom:'#2a2d30',shoe:'#b8322b',sleeve:'long',legs:'pants',hat:'cap'}]];
OUTFITS.forEach(([n,o])=>addLook('player',{sex:'m',skin:SKIN[1],top:C(o.top),top2:C(o.top2||o.top),open:o.open,bottom:C(o.bottom),shoe:C(o.shoe),hair:C('#1d1612'),style:'short',sleeve:o.sleeve,legs:o.legs,hat:o.hat,hatC:C('#b8322b'),glasses:o.glasses,fat:1.0,eye:'#3a2a18'}));
{let q=91;const rr=()=>{q=(q*16807)%2147483647;return q/2147483647};const PCS=['#e8e2d0','#d9a23a','#c23a2e','#f2f0ea','#1d2023','#3a6aa5'];
  for(const L of LOOKS){const d=L.def;if(LK.ped.indexOf(LOOKS.indexOf(L))<0)continue;
    if(d.sleeve==='long'&&!d.open)d.topType=rr()<.55?'hoodie':'long';else if(d.sleeve==='none')d.topType='tank';else d.topType='tee';
    if(d.topType==='tee'&&rr()<.45){d.print=1+Math.floor(rr()*3);d.pc=C(PCS[Math.floor(rr()*PCS.length)])}
    if(d.open)d.leather=rr()<.5;if(rr()<.3&&!d.open&&d.topType==='tee'){d.open=true;d.top2=d.top;d.top=C(['#1d2023','#3b2a20','#2b3a52','#4a4f45'][Math.floor(rr()*4)]);d.leather=rr()<.6}}}
{const P=LK.player.map(i=>LOOKS[i].def);if(P[1])P[1].leather=true;if(P[4])P[4].topType='hoodie';if(P[0]){P[0].jeans=true}}
/* v192: the old simple bodies are only made if somebody really needs one (an avatar that could not be loaded); 40 of them were built at every start */
for(const L of LOOKS){L.geo=null;Object.defineProperty(L,'lo',{configurable:true,get(){const g=makeBody(L.def,true);Object.defineProperty(L,'lo',{value:g});return g}})}
const LO0=LOOKS[0].lo,HIQ=[];let hiBudget=1;
function hiGeo(L){if(L.geo){L.used=game.time;return L.geo}if(hiBudget<=0)return L.lo;hiBudget--;L.geo=makeBody(L.def);L.used=game.time;HIQ.push(L);if(HIQ.length>14){HIQ.sort((a,b)=>a.used-b.used);const o=HIQ.shift();if(game.time-o.used>2){o.geo.dispose();o.geo=null}else HIQ.push(o)}return L.geo}
// v155: people dress for the day: coats, hoodies and long sleeves when it is cold, shorts and summer dresses when it is hot
const DRESS={warm:new Set(['M05','M07','M09','M10','M12','F03','F04','F14']),cool:new Set(['M04','M06','M11','F06','F07','F10','F12','M02'])};
function dressFor(){let g=pick(LK.ped);for(let q=0;q<6;q++){const n=LOOKS[g].rbn,t=WX.temp;if(!n)break;if(t<18?(DRESS.cool.has(n)&&Math.random()<.93||!DRESS.warm.has(n)&&Math.random()<.55):t>24&&(DRESS.warm.has(n)?Math.random()<.88:!DRESS.cool.has(n)&&Math.random()<.35))g=pick(LK.ped);else break}return rbReady(g)}
const newLook=()=>({g:dressFor(),k:rnd(.95,1.05)}),COPLOOK=()=>({g:pick(LK.cop),k:1.02}),THUGLOOK=()=>({g:pick(LK.thug),k:1.04}),PLAYERLOOK=n=>({g:LK.player[clamp(n|0,0,OUTFITS.length-1)],k:1.02});
const humans=[];
function newHuman(x,z,o){const h=Object.assign({x,z,y:groundY(x,z),vx:0,vy:0,vz:0,h:rnd(-PI,PI),sp:0,ph:rnd(0,6),hp:60,look:newLook(),kind:'ped',state:'walk',tilt:0,tiltT:0,down:0,dead:false,aim:0,pitch:0,punch:0,flee:0,cd:rnd(.5,1.5),weapon:null,onG:true,seen:false,ai:{},hide:false,sd:Math.random()*100,act:null,flinch:0,recoil:0,pose:null},o||{});humans.push(h);return h}
function doAct(h,n,d,prop){h.act={n,t:0,d,prop:prop||null}}
/* held items */
const bx3=(w,h,d,x,y,z,c,rx,ry,rz)=>({g:new THREE.BoxGeometry(w,h,d),m:TR(x,y,z,rx,ry,rz),c:C(c)}),cy3=(a,b,h,x,y,z,c,rx,ry,rz)=>({g:new THREE.CylinderGeometry(a,b,h,12),m:TR(x,y,z,rx,ry,rz),c:C(c)}),sp3=(r,x,y,z,c,sx,sy,sz)=>({g:new THREE.SphereGeometry(r,12,8),m:TR(x,y,z,0,0,0,sx||1,sy||1,sz||1),c:C(c)});
const ST='#2b3035',BK='#15181b',WD='#7a5230',DK='#3c4247';
const PROP={
  pistol:merge([bx3(.036,.2,.042,0,-.17,.052,ST),bx3(.032,.2,.03,0,-.165,.022,BK),bx3(.034,.05,.12,0,-.085,-.005,BK,.25),bx3(.02,.045,.02,0,-.125,-.005,DK),bx3(.008,.02,.012,0,-.262,.078,BK)]),
  smg:merge([bx3(.045,.3,.07,0,-.2,.04,ST),cy3(.014,.014,.14,0,-.41,.05,BK),bx3(.034,.05,.13,0,-.1,-.03,BK,.2),bx3(.032,.05,.2,0,-.23,-.08,DK,-.12),bx3(.02,.18,.05,0,.03,.04,BK),bx3(.014,.04,.03,0,-.3,.09,BK)]),
  shotgun:merge([cy3(.017,.017,.6,0,-.42,.06,ST),cy3(.015,.015,.5,0,-.4,.025,DK),bx3(.045,.16,.08,0,-.33,.028,WD),bx3(.045,.2,.085,0,-.08,.04,ST),bx3(.04,.26,.08,0,.12,.0,WD,.18)]),
  rifle:merge([bx3(.045,.34,.075,0,-.2,.04,ST),cy3(.013,.013,.34,0,-.52,.05,BK),bx3(.044,.2,.062,0,-.44,.042,WD),bx3(.034,.05,.13,0,-.1,-.03,BK,.2),bx3(.032,.06,.19,0,-.25,-.075,DK,-.28),bx3(.04,.22,.085,0,.1,.02,WD,.1),bx3(.012,.02,.05,0,-.66,.07,BK)]),
  bat:merge([cy3(.018,.022,.3,0,-.16,.03,'#4a3524'),cy3(.024,.04,.5,0,-.55,.03,'#c79a62'),sp3(.04,0,-.8,.03,'#c79a62')]),
  pita:merge([sp3(.075,0,-.1,.05,'#e6c58c',1,1,.55),sp3(.03,-.02,-.05,.06,'#7a4a22'),sp3(.028,.03,-.05,.05,'#5f9a44'),sp3(.022,.0,-.04,.08,'#d9483b')]),
  pizza:merge([{g:new THREE.CylinderGeometry(.11,.11,.015,3),m:TR(0,-.1,.08,.3,0,0,1,1,1.2),c:C('#e8b84a')},sp3(.02,.02,-.09,.09,'#c2352a',1,.4,1),sp3(.02,-.03,-.09,.06,'#c2352a',1,.4,1)]),
  burger:merge([sp3(.07,0,-.07,.06,'#d79a4a',1,.55,1),cy3(.07,.07,.02,0,-.095,.06,'#5a3018'),cy3(.076,.076,.01,0,-.082,.06,'#6fae4a'),cy3(.066,.06,.03,0,-.12,.06,'#d79a4a')]),
  sand:merge([bx3(.1,.05,.12,0,-.09,.06,'#e2b878'),bx3(.105,.015,.125,0,-.09,.06,'#6fae4a')]),
  bar:merge([bx3(.05,.12,.03,0,-.09,.04,'#c8632c')]),bowl:merge([cy3(.09,.06,.06,0,-.08,.07,'#f2efe6'),cy3(.08,.08,.01,0,-.05,.07,'#e2c48c')]),
  cup:merge([cy3(.042,.033,.11,0,-.09,.05,'#f4f1ea'),cy3(.044,.044,.015,0,-.03,.05,'#3a2a20'),cy3(.0405,.0375,.045,0,-.09,.05,'#8a5a34')]),
  soda:merge([cy3(.034,.034,.12,0,-.09,.05,'#c2352a'),cy3(.03,.034,.012,0,-.026,.05,'#d5d9da')]),
  cone:merge([{g:new THREE.ConeGeometry(.04,.12,12),m:TR(0,-.1,.05,PI),c:C('#d8a35a')},sp3(.046,0,-.03,.05,'#f2a6bc'),sp3(.038,0,.02,.05,'#f6eacb')]),
  phone:merge([bx3(.045,.1,.01,0,-.1,.05,BK),bx3(.04,.085,.004,0,-.1,.057,'#7fd0e6')]),cash:merge([bx3(.09,.03,.16,0,-.09,.05,'#58a368'),bx3(.092,.032,.03,0,-.09,.05,'#f3f0da')])
};
const propMat=vc({roughness:.5,metalness:.1});
const GUNS={pistol:1,smg:1,shotgun:1,rifle:1};
/* body pool */
const MAXB=58,pool=[];
const PM=(()=>{const skin=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.58,metalness:0,envMapIntensity:.3,normalMap:PTX.skinN,normalScale:new THREE.Vector2(.25,.25),skinning:true,morphTargets:true});
  skin.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <lights_physical_pars_fragment>',THREE.ShaderChunk.lights_physical_pars_fragment.replace('reflectedLight.directDiffuse += ( 1.0 - clearcoatDHR ) * irradiance * BRDF_Diffuse_Lambert( material.diffuseColor );',
    '{float wr=dot(geometry.normal,directLight.direction);vec3 wv=vec3(.42,.2,.12);vec3 sss=directLight.color*clamp((vec3(wr)+wv)/(1.+wv),0.,1.);\n#ifndef PHYSICALLY_CORRECT_LIGHTS\nsss*=PI;\n#endif\nreflectedLight.directDiffuse += ( 1.0 - clearcoatDHR ) * sss * BRDF_Diffuse_Lambert( material.diffuseColor );}'))};
  return[new THREE.MeshStandardMaterial({vertexColors:true,roughness:.88,metalness:0,envMapIntensity:.3,normalMap:PTX.clothN,normalScale:new THREE.Vector2(.4,.4),skinning:true,side:THREE.DoubleSide}),skin,
    new THREE.MeshStandardMaterial({vertexColors:true,map:PTX.hair,alphaTest:.42,side:THREE.DoubleSide,roughness:.62,metalness:0,envMapIntensity:.28,skinning:true,morphTargets:true}),
    new THREE.MeshStandardMaterial({vertexColors:true,roughness:.05,metalness:0,envMapIntensity:1.1,skinning:true}),new THREE.MeshStandardMaterial({map:EYETEX,alphaTest:.5,roughness:.06,metalness:0,envMapIntensity:1,skinning:true}),(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#808080';g.fillRect(0,0,128,128);for(let i=-128;i<256;i+=4){g.strokeStyle=i%8?'#a8a8a8':'#5a5a5a';g.lineWidth=2;g.beginPath();g.moveTo(i,0);g.lineTo(i+128,128);g.stroke()}const t=new THREE.CanvasTexture(normalFrom(c,1.2));t.wrapS=t.wrapT=THREE.RepeatWrapping;return new THREE.MeshStandardMaterial({vertexColors:true,roughness:.93,metalness:0,envMapIntensity:.3,normalMap:t,normalScale:new THREE.Vector2(.45,.45),skinning:true,side:THREE.DoubleSide})})(),
    new THREE.MeshStandardMaterial({vertexColors:true,roughness:.36,metalness:0,envMapIntensity:.7,normalMap:PTX.skinN,normalScale:new THREE.Vector2(.3,.3),skinning:true,side:THREE.DoubleSide})]})();
const bodyMat3=PM;
for(let k=0;k<MAXB;k++){
  const bones=BN.map(()=>new THREE.Bone());BN.forEach((n,q)=>{const d=BP[n],p=d[0]>=0?BP[BN[d[0]]]:null;bones[q].position.set(d[1]-(p?p[1]:0),d[2]-(p?p[2]:0),d[3]-(p?p[3]:0));bones[q].rotation.order='YXZ';if(p)bones[d[0]].add(bones[q])});
  const m=new THREE.SkinnedMesh(LO0,PM);m.add(bones[0]);m.updateMatrixWorld(true);m.bind(new THREE.Skeleton(bones));m._pp=true;/* v187: always in view, but not behind a house (RGN.one) */m.visible=false;m.receiveShadow=true;m.rotation.order='YXZ';
  const pr_=new THREE.Mesh(PROP.pistol,propMat);pr_.visible=false;bones[9].add(pr_);scene.add(m);pool.push({m,b:bones,p:pr_});
}
/* pose: index map */
const HY=0,HX=1,HR=2,HZ=3,SX=4,SY=5,SZ=6,CX=7,CY_=8,NX=9,NY=10,NZ=11,LX=12,LZ=13,LY=14,LE=15,LW=16,RX=17,RZ=18,RY=19,RE=20,RW_=21,TL=22,TLZ=23,KL_=24,FL=25,TR_=26,TRZ=27,KR=28,FR=29,PN=30;
const _tp=new Float32Array(PN);
function targetPose(h,o){
  o.fill(0);if(h.cs&&h.cs.m==='f'){GET.pose(h,o);return}const t=game.time+h.sd,run=smooth(2.2,5.2,h.sp),mv=smooth(.1,1.1,h.sp),s=Math.sin(h.ph),c=Math.cos(h.ph),air=!h.onG&&h.down<=0&&!h.dead;
  // breathing idle
  const br=Math.sin(t*1.7);o[CX]=br*.012;o[SX]=.02+br*.008;o[LX]=.03;o[RX]=.03;o[LZ]=.1+br*.008;o[RZ]=-.1-br*.008;o[LE]=-.2;o[RE]=-.2;o[TLZ]=.05;o[TRZ]=-.05;o[HZ]=Math.sin(t*.45)*.02*(1-mv);o[NY]=Math.sin(t*.37)*.35*(1-mv)*(h.aim>.2?0:1);o[NX]=Math.sin(t*.61)*.05;
  if(mv>0){
    const A=lerp(.48,.92,run),B=lerp(.42,1.0,run);
    o[TL]=-s*A*mv+run*-.08;o[TR_]=s*A*mv+run*-.08;o[KL_]=(Math.max(0,c)*lerp(.75,1.75,run)+lerp(.08,.22,run))*mv;o[KR]=(Math.max(0,-c)*lerp(.75,1.75,run)+lerp(.08,.22,run))*mv;
    o[FL]=(-o[TL]-o[KL_])*.55+Math.max(0,-s)*.3*mv;o[FR]=(-o[TR_]-o[KR])*.55+Math.max(0,s)*.3*mv;
    o[HY]=(-.025-run*.03+Math.abs(c)*lerp(.028,.06,run))*mv;o[HR]=s*.11*mv;o[HZ]+=c*.035*mv;o[SY]=-s*.16*mv;o[CY_]=-s*.1*mv;o[SX]=lerp(.04,.2,run)*mv;o[CX]+=run*.06;o[NX]=-run*.16;o[NY]*=1-mv;
    o[LX]=s*B*mv;o[RX]=-s*B*mv;o[LE]=-lerp(.28,1.5,run)*mv-.15;o[RE]=o[LE];o[LZ]=.1+run*.06;o[RZ]=-.1-run*.06;
  }
  if(h.swim){const q=t*3.4;o[SX]=.5;o[NX]=-.5;o[LX]=-1.5+Math.sin(q)*1.3;o[RX]=-1.5-Math.sin(q)*1.3;o[LE]=o[RE]=-.35;o[TL]=Math.sin(q*1.6)*.4;o[TR_]=-Math.sin(q*1.6)*.4;o[HY]=-.1;return}
  if(air){const up=clamp(h.vy/5,-1,1);o[TL]=-.75+up*-.25;o[KL_]=1.25;o[TR_]=.15;o[KR]=.55;o[LX]=-.6-up*.6;o[RX]=-.4-up*.5;o[LZ]=.65;o[RZ]=-.65;o[LE]=o[RE]=-.55;o[SX]=.12}
  else if(h.land>0){const q=h.land;o[HY]-=.16*q;o[TL]-=.5*q;o[TR_]-=.5*q;o[KL_]+=1*q;o[KR]+=1*q;o[SX]+=.35*q}
  // idle personalities
  if(mv<.2&&h.kind==='ped'&&!h.act&&h.state!=='cower'&&!h.sit){const k=Math.floor(h.sd)%6;
    if(k===1){o[RX]=-.55;o[RE]=-1.75;o[RY]=.35;o[NX]=.42;o[NY]=-.1;h.idleProp='phone'}
    else if(k===2){const g=Math.sin(t*2.6);o[RX]=-.5+g*.2;o[RE]=-1.25-g*.3;o[LX]=-.3-Math.sin(t*1.9)*.2;o[LE]=-1.1;o[NX]=Math.sin(t*2.2)*.09;o[NY]=.2}
    else if(k===3){o[LX]=-.32;o[RX]=-.32;o[LE]=-1.75;o[RE]=-1.75;o[LY]=-.75;o[RY]=.75}
    else if(k===4){o[LZ]=.55;o[LE]=-1.5;o[LY]=.9;o[LX]=.25;o[HZ]=.06}
  }
  if(h.sit){o[HY]=h.sit==='car'?0:-.43;o[TL]=o[TR_]=-1.5;o[KL_]=o[KR]=1.45;o[TLZ]=.12;o[TRZ]=-.12;o[SX]=h.sit==='car'?-.12:.02;
    if(h.sit==='car'&&!h.pax){const w=(h.steer||0);o[LX]=-.95-w*.4;o[RX]=-.95+w*.4;o[LE]=o[RE]=-.62;o[LY]=-.16;o[RY]=.16;o[NY]=-w*.9;o[NX]=.06}
    else if(h.sit==='swing'){const v=clamp((h.swv||0)*.45,-1,1);o[HY]=-.45;o[KL_]=o[KR]=1.15-v*.9;o[SX]=.05-v*.28;o[LX]=o[RX]=-1.25-v*.1;o[LE]=o[RE]=-1.15;o[LZ]=.28;o[RZ]=-.28;o[NX]=.05+v*.15}
    else if(h.sit==='slide'){o[HY]=-.78;o[TL]=o[TR_]=-1.42;o[KL_]=o[KR]=.22;o[SX]=-.08;o[LX]=o[RX]=-.75;o[LE]=o[RE]=-.45;o[LZ]=.35;o[RZ]=-.35}
    else{o[LX]=-.5;o[RX]=-.5;o[LE]=o[RE]=-1;o[LY]=-.3;o[RY]=.3;const e=(t*.35)%1;if(e<.4){const q=Math.sin(e/.4*PI);o[RX]=lerp(o[RX],-.95,q);o[RE]=lerp(o[RE],-2.35,q);o[RY]=.5;o[NX]=.12*q}else if(e>.6){o[LX]-=Math.sin(t*3)*.2;o[NY]=Math.sin(t*.8)*.3}}
  }
  if(h.hands){const q=Math.sin(t*9)*.02;o[LX]=-2.75+q;o[RX]=-2.75-q;o[LZ]=.35;o[RZ]=-.35;o[LE]=o[RE]=-.55;o[NX]=.05}
  else if(h.state==='cower'){const q=Math.sin(t*14)*.02;o[HY]=-.46;o[TL]=-1.75;o[TR_]=-1.5;o[KL_]=2.15;o[KR]=2.2;o[SX]=.55;o[CX]=.35+q;o[NX]=.5;o[LX]=-2.2;o[RX]=-2.2;o[LE]=o[RE]=-1.75;o[LY]=-.35;o[RY]=.35}
  else if(h.aim>.02&&h.weapon&&GUNS[h.weapon]){const a=h.aim,p=h.pitch,r=h.recoil*.22;const mix=(i,v)=>{o[i]=lerp(o[i],v,a)};
    if(h.weapon==='pistol'){mix(RX,-PI/2-p-r);mix(RE,-.06);mix(RY,.2);mix(RZ,0);mix(LX,-1.42-p-r);mix(LE,-.32);mix(LY,-.62);mix(LZ,0)}
    else{mix(RX,-.78-p-r*.6);mix(RE,-.79);mix(RY,.12);mix(RZ,-.05);mix(LX,-1.22-p);mix(LE,-.3);mix(LY,-.52);mix(LZ,.02)}
    mix(NX,-p*.6+.05);mix(NY,0);o[CX]-=p*.12*a;o[SY]*=1-a;o[CY_]*=1-a}
  else if(h.weapon&&h.weapon!=='fist'&&h.weapon!=='pistol'&&h.weapon!=='bat'&&!h.sit){o[RX]=-.42+o[RX]*.3;o[RE]=-.75;o[RY]=.3;o[LX]=-.75+o[LX]*.2;o[LE]=-.85;o[LY]=-.55}
  if(h.punch>0){const q=1-h.punch,p=Math.sin(Math.min(1,q*1.25)*PI),R_=h.pside===-1;
    if(h.weapon==='bat'){o[RX]=lerp(-2.7,-.7,smooth(.15,.55,q));o[RE]=lerp(-1.2,-.1,smooth(.15,.55,q));o[RY]=.4;o[LX]=o[RX]*.8;o[LE]=-.8;o[LY]=-.6;o[SY]=lerp(-.5,.6,smooth(.15,.6,q))}
    else if(h.kick){o[TR_]=lerp(o[TR_],-1.5,p);o[KR]=lerp(.9,.1,p);o[SX]=-.25*p;o[LX]=-.6;o[RX]=-.4;o[LE]=o[RE]=-1.8;o[FR]=-.2}
    else{o[LX]=-.75;o[RX]=-.75;o[LE]=o[RE]=-2.05;o[LY]=-.3;o[RY]=.3;o[SY]=(R_?1:-1)*p*.5;o[CY_]=o[SY]*.6;if(R_){o[RX]=lerp(-.75,-1.6,p);o[RE]=lerp(-2.05,-.1,p);o[RY]=.1}else{o[LX]=lerp(-.75,-1.6,p);o[LE]=lerp(-2.05,-.1,p);o[LY]=-.1}o[SX]+=.12*p}}
  const a=h.act;if(a){const q=a.t/a.d,e=Math.min(1,Math.min(a.t,a.d-a.t)*5);const mix=(i,v)=>{o[i]=lerp(o[i],v,e)};
    if(a.n==='eat'){const b=Math.max(0,Math.sin(a.t*3.6));mix(RX,-.72-b*.22);mix(RE,-1.75-b*.75);mix(RY,.5);mix(LX,-.5);mix(LE,-1.2);mix(LY,-.45);mix(NX,.12+b*.1+Math.sin(a.t*11)*.03)}
    else if(a.n==='drink'){const b=smooth(.1,.35,q)*(1-smooth(.75,.95,q));mix(RX,-.7-b*.5);mix(RE,-1.6-b*.7);mix(RY,.45);mix(NX,-.3*b)}
    else if(a.n==='pay'){mix(RX,-1.1);mix(RE,-.35);mix(SX,.15)}
    else if(a.n==='give'){const b=Math.sin(a.t*5);mix(RX,-1.15+b*.12);mix(RE,-.3);mix(LX,-1.0-b*.12);mix(LE,-.4);mix(SX,.25);mix(NX,.1)}
    else if(a.n==='reload'){const b=Math.sin(q*PI*2);mix(RX,-.85);mix(RE,-1.15);mix(RY,.35);mix(LX,-.75-b*.35);mix(LE,-1.45+b*.4);mix(LY,-.65);mix(NX,.32)}
    else if(a.n==='door'){mix(LX,-1.15);mix(LE,-.25);mix(LY,-.1);mix(SX,.12)}
    else if(a.n==='getin'){mix(HY,-.22*q);mix(TL,-.9*q);mix(KL_,1.1*q);mix(TR_,-.5*q);mix(KR,.9*q);mix(SX,.5*q);mix(NX,-.2)}
    else if(a.n==='wave'){mix(RX,-2.7);mix(RE,-.5+Math.sin(a.t*10)*.3);mix(RZ,-.4)}
    else if(a.n==='pick'){const b=Math.sin(q*PI);mix(HY,-.3*b);mix(TL,-1.0*b);mix(TR_,-.6*b);mix(KL_,1.5*b);mix(KR,1.5*b);mix(SX,.7*b);mix(RX,-1.1*b)}
    else if(a.n==='pull'){mix(LX,-1.3);mix(RX,-1.3);mix(LE,-.5);mix(RE,-.5);mix(SX,lerp(.35,-.25,q))}}
  if(h.flinch>0){const q=h.flinch;o[SX]-=.35*q;o[SZ]+=.25*q*(Math.floor(h.sd)%2?1:-1);o[NX]-=.3*q;o[LX]-=.5*q;o[RX]-=.3*q}
  if(h.dead||h.down>0){const v=Math.floor(h.sd)%3,lie=h.onG?1:0,fl=lie?0:Math.sin(t*13)*.5;o.fill(0);o[LZ]=[1.15,.5,1.5][v]+fl;o[RZ]=-[.6,1.3,.3][v]+fl;o[LX]=[.2,-.3,.1][v];o[RX]=[.1,.2,-.4][v]-fl;o[LE]=-[.5,.2,1.1][v];o[RE]=-[.3,.9,.2][v];o[TL]=[-.15,.1,-.55][v]+fl*.6;o[TLZ]=.18;o[TR_]=[.1,-.4,.05][v]-fl*.6;o[TRZ]=-.15;o[KL_]=[.3,.15,.9][v];o[KR]=[.1,.8,.3][v];o[NY]=[.5,-.5,.2][v];o[NX]=.05;
    if(!h.dead&&h.down<.75&&lie){const q=1-h.down/.75;o[TL]=lerp(o[TL],-1.5,q);o[KL_]=lerp(o[KL_],1.9,q);o[TR_]=lerp(o[TR_],-.6,q);o[KR]=lerp(o[KR],1.6,q);o[SX]=.7*q;o[LX]=-1.1*q;o[RX]=-.9*q;o[HY]=-.3*q}}
}
function applyPose(b,p){
  b[0].position.y=.93+p[HY];b[0].rotation.set(p[HX],p[HR],p[HZ]);b[1].rotation.set(p[SX],p[SY],p[SZ]);b[2].rotation.set(p[CX],p[CY_],0);b[3].rotation.set(p[NX],p[NY],p[NZ]);
  b[4].rotation.set(p[LX],p[LY],p[LZ]);b[5].rotation.set(p[LE],0,0);b[6].rotation.set(p[LW],0,0);b[7].rotation.set(p[RX],p[RY],p[RZ]);b[8].rotation.set(p[RE],0,0);b[9].rotation.set(p[RW_],0,0);
  b[10].rotation.set(p[TL],0,p[TLZ]);b[11].rotation.set(p[KL_],0,0);b[12].rotation.set(p[FL],0,0);b[13].rotation.set(p[TR_],0,p[TRZ]);b[14].rotation.set(p[KR],0,0);b[15].rotation.set(p[FR],0,0);
}
const _fr=new THREE.Frustum(),_pm=new THREE.Matrix4(),_sph=new THREE.Sphere(new THREE.Vector3(),1.3);
function updateActs(dt){for(const h of humans){if(h.act){h.act.t+=dt;if(h.act.t>=h.act.d){const f=h.act.done;h.act=null;if(f)f()}}h.flinch=Math.max(0,h.flinch-dt*2.6);h.recoil=Math.max(0,h.recoil-dt*8);if(h.land>0)h.land=Math.max(0,h.land-dt*3.4)}}
function drawPeople(dt){
  /*@if test*/if(window.__cam){const q=window.__cam(THREE);camera.position.copy(q[0]);camera.fov=q[2]||50;camera.updateProjectionMatrix();camera.lookAt(q[1]);camera.updateMatrixWorld()}/*@endif*/
  GET.frame(dt);if(window.SEAT)SEAT.frame(dt);if(window.__EYPK)__EYPK.frame(dt);if(window.__KAR3)__KAR3.frame(dt);_pm.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);_fr.setFromProjectionMatrix(_pm);const cp=camera.position,list=[];
  for(const h of humans){if(h.hide)continue;const d=(h.x-cp.x)**2+(h.z-cp.z)**2+(h.y-cp.y)**2;if(d<130*130)list.push([d,h,null])}
  for(const c of cars){const p=c.driver===player;if(p&&(carZoom===3||FPON))continue;if(c.dead||!(p||c.remote||c.ai&&c.ai.crew!==0)||c.hideDrv)continue;const d=(c.x-cp.x)**2+(c.z-cp.z)**2;if(d<(p?1e9:48*48)){const v=c.drv||(c.drv={look:c.cop?COPLOOK():newLook(),sd:Math.random()*100,ph:0,sp:0,kind:'drv',sit:'car',onG:true,aim:0,punch:0,flinch:0,recoil:0,down:0,vy:0,pitch:0});list.push([d,v,c])}}
  if(window.SEAT)SEAT.pax(list,cp);list.sort((a,b)=>a[0]-b[0]);let n=0;LIFEWX.begin();CSIM.begin();hiBudget=game.mode==='play'?1:0;const kk=1-Math.exp(-dt*20);
  for(const[d,h,c]of list){
    if(n>=MAXB)break;const x=c?c.x:h.x,y=c?c.y:h.y,z=c?c.z:h.z;_sph.center.set(x,y+.9,z);if(!_fr.intersectsSphere(_sph)&&d>200)continue;
    const o=pool[n++],m=o.m;o._h=h;const look=c&&c.driver===player?player.hum.look:h.look;{const me=FPON&&!player.veh&&!c&&h===player.hum;o.b[3].scale.setScalar(me?.001:(h.hk||1));if(me)FPH.o=o}m.visible=!(((c&&c===player.car)||(!c&&h===player.hum&&player.car))&&player.car&&player.car._realOn&&(FPON||carZoom===3));const A=(rbAdopt(h,look),rbLook(LOOKS[look.g])),LL=LOOKS[look.g];if(!A&&RBX.cache[LL.rbn]&&!RBX.cache[LL.rbn].fail)m.visible=false;const g=A?(d>14*14&&A.far||A.geo):d<15*15?hiGeo(LL):LL.lo;if(m.geometry!==g||(A&&o._pa&&m.material!==o._pa)){m.geometry=g;m.material=A?PHY.mats(o,A):PM;rbSkel(o,A)}m.castShadow=d<42*42;
    m.renderOrder=c?-1:0;   // the soft edges of the hair are blended: people in a car draw before its windows
    if(c){h.steer=h.pax?0:c.steer*1.6;const s=Math.sin(c.h),k=Math.cos(c.h),sx=h.psx!=null?h.psx:c.t.W*.21,sz=h.psz!=null?h.psz:(c.t.seat||-.05);m.position.set(c.x+k*sx+s*sz,c.y+c.t.roof[1]-.06-.97*look.k-(.93-.0)*look.k*0-.0,c.z-s*sx+k*sz);m.position.y=c.y+GET.seatY(c,h);m.rotation.set(c.pitch,c.h,0,'XYZ')}
    else{m.position.set(h.x,h.y+(h.tilt?.14*Math.abs(Math.sin(h.tilt)):0),h.z);if(h.swg!==undefined)m.rotation.set(h.swg,h.h,0,'YXZ');else m.rotation.set(h.tilt,h.h,0,'XYZ')}
    m.scale.setScalar(look.k*(A?1:LOOKS[look.g].def.sex==='f'?.93:1));h.idleProp=null;targetPose(h,_tp);if(!h.pose){h.pose=new Float32Array(_tp)}else for(let q=0;q<PN;q++)h.pose[q]+=(_tp[q]-h.pose[q])*kk;
    applyPose(o.b,h.pose);mocapPose(h,o.b,dt,c);emotePose(h,o.b,dt,c);movePose(h,o.b,dt,c);if(!c&&WX.rain>.04&&h!==player.hum){if(h.umb===undefined)h.umb=((h.sd||0)*3.7)%1<.62;LIFEWX.pose(o,h,d)}if(o.hipOff)o.b[0].position.y+=o.hipOff;{const hg=PHY.apply(o,h,look,A);if(hg!==1)m.scale.multiplyScalar(hg)}
    if(!c)LOCO.step(h,o,dt,d);
    if(!c&&d<40*40)FIGHT.reach(o,h);if(!c&&h.cs&&d<70*70)GET.ik(o,h);
    if(A&&d<45*45)PHY.sway(o,h,dt,x,y,z,c?c.h:h.h,!!c||!!h.dead);if(A)CSIM.step(o,h,A,dt,d,c);
    if(c&&!c.custom&&c.id!=='bus'&&c.id!=='truck'){o.b[3].updateWorldMatrix(true,false);const dy=c.y+(c.hv||0)+c.t.roof[1]-.35-o.b[3].matrixWorld.elements[13];if(dy<0&&dy>-1)m.position.y+=dy}   // v137: whoever sits in a car keeps the head under the roof, whatever their height
    if(c)GET.driver(o,h,c,dt);
    {const tt=game.time+(h.sd||0)*3.7,per=2.6+(((h.sd||0)*13)%3.4),ph=tt%per,bl=ph<.17?Math.sin(ph/.17*PI):0;m.morphTargetInfluences[0]=h.dead?.92:h.down>0?.6:bl;m.morphTargetInfluences[1]=c?1:(h.fistW||.22);
      const sq=Math.floor(tt*.8+(h.sd||0));let ey=Math.sin(sq*12.9898)*.22,ex=Math.sin(sq*78.233)*.07-.02;
      if(d<9*9&&!c){const a=Math.atan2(cp.x-h.x,cp.z-h.z);m.updateMatrixWorld(true);const he=o.b[3].matrixWorld.elements,hy=Math.atan2(he[8],he[10]);ey=clamp(wrap(a-hy),-.34,.34);ex=clamp(-Math.atan2(cp.y-(h.y+1.64),Math.sqrt(d))*.6,-.3,.3)}
      o.b[16].rotation.set(ex,ey,0);o.b[17].rotation.set(ex,ey,0)}
    let pr_=h.act&&h.act.prop||h.idleProp||(h.sit==='seat'?'cup':null);if(!pr_&&h.weapon&&PROP[h.weapon]&&!h.dead&&h.down<=0&&!h.sit&&!h.hands)pr_=h.weapon;
    if(pr_&&d<70*70){o.p.visible=true;if(o.p.geometry!==PROP[pr_])o.p.geometry=PROP[pr_];o.p.castShadow=d<400}else o.p.visible=false;
  }
  for(let k=n;k<MAXB;k++)pool[k].m.visible=false;LIFEWX.end();CSIM.end();
  rbSweep();
}


/*@include src/rbload.js*/
/*@include src/rbgame.js*/
/*@include src/clothsim.js*/
/*@include src/physique.js*/
/*@include src/net.js*/
/*@include src/mp.js*/
/*@include src/ext/emotes.js*//*@include src/emote.js*//*@include src/ext/moves.js*//*@include src/moves.js*//*@include src/ext/fightclips.js*//*@include src/fight.js*//*@include src/loco.js*/

/*@include src/air.js*//*@include src/realair.js*/
/*@include src/showcase.js*/
window.__REAL=REAL;window.__SHOWP=SHOWP;
/*@include src/gear.js*/
/*@include src/liners2.js*/
/*@include src/runways.js*/
/*@include src/acoll.js*/
window.__veh={newPlane,newHeli,newBoat,MIL,LIST,enter,exit,P0,J0,BZ0,H0,MAT,LN0,POLH};
return{fpOff,blips,update,frame,control,act:vAct,camera:camera_,ghost,unghost,presence,heliModel,LIST,get near(){return nearest(3.2)}};
})();

/*@include src/cars.js*/
const fwd=h=>[Math.sin(h),Math.cos(h)];
const off=c=>{const t=c.t;if(t.offs)return t.offs;const r=t.W/2,k=t.L/2-r;if(k<=r*1.7)return t.offs=[-k,0,k];const n=Math.ceil(k/(r*.9)),a=[];for(let i=-n;i<=n;i++)a.push(k*i/n);return t.offs=a};
function hurtCar(c,d,by){if(c.dead||d<=0||ADM.god&&c===player.car)return;c.hp-=d;if(by)c.lastBy=by;if(c.hp<=0&&!c.burn)c.burn=.01;if(c.ai&&c.ai.mode==='traffic'&&by==='player'&&d>3)c.ai.panic=14}
// v142: wheels climb anything up to CLIMB over the road (kerbs, low stones, planter rims) instead of treating it as a wall.
// carFloor = the ground or the top of a low solid under the point; pushOut() is asked from CLIMB above the car, so low solids never block.
const CLIMB=.5;
function carFloor(x,z,y){let g=groundY(x,z);const c=cells.get(ck(Math.floor(x/CELL),Math.floor(z/CELL)));if(!c)return g;const m=y+CLIMB;
  if(c.o)for(const q of c.o){if(q.off||q.h>m||q.h<=g)continue;const rx=x-q.cx,rz=z-q.cz;if(Math.abs(rx*q.ca+rz*q.sa)<q.hw+.15&&Math.abs(-rx*q.sa+rz*q.ca)<q.hd+.15)g=q.h}
  for(const q of c.b)if(q.h<=m&&q.h>g&&x>q.x0-.15&&x<q.x1+.15&&z>q.z0-.15&&z<q.z1+.15)g=q.h;
  for(const q of c.c){if(q.h>m||q.h<=g||q.off)continue;const dx=x-q.x,dz=z-q.z,R=q.r+.15;if(dx*dx+dz*dz<R*R)g=q.h}
  return g}
/*@include src/suspension.js*/
function stepCar(c,dt){
  const t=c.t;
  if(c.sleep&&!c.driver&&!c.ai){if(c.vx*c.vx+c.vz*c.vz<.02&&Math.abs(c.spin)<.02&&c.onG){c.vf=0;c.slip=0;return}c.sleep=false}
  const f=fwd(c.h),lx=f[1],lz=-f[0];
  let vf=c.vx*f[0]+c.vz*f[1],vl=c.vx*lx+c.vz*lz;
  let th=c.dead?0:c.inT,st=c.dead?0:c.inS,hb=c.inH;if(!c.driver&&!c.ai){th=0;st=0;hb=true}
  c.throttle=lerp(c.throttle,th,Math.min(1,dt*8));
  const maxS=.62/(1+Math.abs(vf)/13)+.035;c.steer=lerp(c.steer,st*maxS,Math.min(1,dt*9));
  if(c.onG){
    const slk=INTON?1:1-WX.wet*.26-WX.pud*.12;/* v155: wet road: longer braking, less side grip */const sand=c.y<.14&&c.y>-.05&&isleD(c.x,c.z)>272?.75:1,wet=c.y<-.4?.35:1;
    if(th!==0&&Math.sign(th)!==Math.sign(vf)&&Math.abs(vf)>1.2)vf-=Math.sign(vf)*Math.min(Math.abs(vf),24*slk*Math.abs(th)*dt);
    else if(th>0)vf+=t.acc*th*Math.max(0,1-Math.pow(Math.max(0,vf)/(t.max*sand*wet),1.6))*dt*(c.hp<25?.7:1);
    else if(th<0)vf+=th*t.acc*.7*Math.max(0,1-Math.max(0,-vf)/12)*dt;
    else vf-=Math.sign(vf)*Math.min(Math.abs(vf),2.6*dt);
    if(wet<1)vf*=Math.exp(-1.2*dt);
    if(hb)vf-=Math.sign(vf)*Math.min(Math.abs(vf),(c.driver?9:12)*slk*dt);
    const slipK=Math.abs(vl)>6?.55:1;vl*=Math.exp(-(hb&&c.driver?1.7:t.grip*sand*slk*slipK*SUSP.grip(c))*dt);
    const yt=-vf/t.wb*Math.tan(c.steer)*(hb&&Math.abs(vf)>5?1.35:1);c.yaw=lerp(c.yaw,yt,Math.min(1,dt*(hb?5:9)));
  }else c.yaw*=Math.exp(-.8*dt);
  c.vx=f[0]*vf+lx*vl;c.vz=f[1]*vf+lz*vl;
  c.spin*=Math.exp(-3.2*dt);c.h=wrap(c.h+(c.yaw+c.spin)*dt);
  const ox=c.x,oz=c.z;c.x+=c.vx*dt;c.z+=c.vz*dt;
  // terrain
  let gy=carFloor(c.x,c.z,c.y);
  // a wall of ground is a rise steeper than 45 degrees plus a kerb, measured from the ground the car left (c.y lags behind on hills)
  if(gy-c.y>.75){const g0=groundY(ox,oz),wall=(x,z)=>groundY(x,z)-g0>.6+hyp(x-ox,z-oz);
    if(wall(c.x,c.z)){const im=hyp(c.vx,c.vz);if(!wall(c.x,oz)){c.z=oz;c.vz*=-.1}else if(!wall(ox,c.z)){c.x=ox;c.vx*=-.1}else{c.x=ox;c.z=oz;c.vx*=-.3;c.vz*=-.3;if(im>5){hurtCar(c,(im-5)*(im-5)*.03);sfx('crash',c.x,c.z)}}gy=carFloor(c.x,c.z,c.y)}}
  if(c.onG){const was=c.y;if(gy>=c.y-.12-Math.abs(vf)*.012||c.y-gy<.2){c.y=lerp(c.y,gy,Math.min(1,dt*22));const rise=(gy-was);c.vy=rise>.01&&rampH(c.x,c.z)>0?rampSlope(c.x,c.z,c.vx,c.vz):0;if(c.vy)c.y=gy}
    else{c.onG=false;c.air=0}}
  if(!c.onG){c.vy-=19*dt;c.y+=c.vy*dt;c.air+=dt;if(c.y<=gy){c.y=gy;c.onG=true;const imp=-c.vy;c.vy=0;if(!SUSP.land(c,imp)&&imp>9)hurtCar(c,(imp-9)*1.6);if(imp>4){sfx('bump',c.x,c.z);dust(c.x,c.y+.2,c.z,6)}if(c.driver===player&&c.air>.75)stunt(c.air);c.air=0}}
  const k=1.2,gf=carFloor(c.x+f[0]*k,c.z+f[1]*k,c.y),gb=carFloor(c.x-f[0]*k,c.z-f[1]*k,c.y);const tp=c.onG?-Math.atan2(clamp(gf-gb,-1.4,1.4),2*k):clamp(-c.vy*.035,-.35,.35);c.pitch=lerp(c.pitch,tp,Math.min(1,dt*(c.onG?12:2.5)));
  // walls
  for(const o of off(c)){const fx=Math.sin(c.h)*o,fz=Math.cos(c.h)*o,r=pushOut(c.x+fx,c.z+fz,t.W/2,c.y+CLIMB);
    if(r.hit){const v0=-(c.vx*r.nx+c.vz*r.nz),PQ=PO.q,k0=v0>2.2?CRW.hit(c,c.x+fx,c.z+fz,r,v0):-1;if(k0>=0){// v161: it gave way: the car drives on, slower and dented
        crashCar(c,c.x+fx-r.nx*t.W/2,c.z+fz-r.nz*t.W/2,r.nx,r.nz,Math.max(v0*k0,Math.min(v0,6)*Math.min(1,k0*4)),hitWidth(c,r.nx,r.nz,PQ));c.vx*=1-k0;c.vz*=1-k0;if(c.driver===player)shake=Math.max(shake,Math.min(.3,.04+k0*v0*.02));continue}
      CRW.rub(c,c.x+fx,c.z+fz,r);const px=r.x-c.x-fx,pz=r.z-c.z-fz;c.x+=px;c.z+=pz;const vn=c.vx*r.nx+c.vz*r.nz;if(vn<0){c.vx-=r.nx*vn*1.22;c.vz-=r.nz*vn*1.22;c.vx*=.985;c.vz*=.985;c.spin+=clamp((fz*r.nx-fx*r.nz)*-vn*.045,-1.6,1.6);if(vn<-2)crashCar(c,c.x+fx-r.nx*t.W/2,c.z+fz-r.nz*t.W/2,r.nx,r.nz,-vn,hitWidth(c,r.nx,r.nz,PQ));if(vn<-4.5){GLASS.bump(c.x+fx-r.nx*t.W/2,c.y,c.z+fz-r.nz*t.W/2,-vn);sfx(vn<-9?'crash':'bump',c.x,c.z);spark(c.x+fx,c.y+.6,c.z+fz,6)}}}}
  // lamps
  if(Math.abs(vf)>5){const L=lampCells.get(ck(Math.floor(c.x/CELL),Math.floor(c.z/CELL)));if(L)for(const q of L){const l=lamps[q];if(l[4]&&hyp(l[0]-c.x-Math.sin(c.h)*1.4,l[1]-c.z-Math.cos(c.h)*1.4)<1.5){knockLamp(q,c.vx,c.vz);c.vx*=.82;c.vz*=.82;crashCar(c,c.x+Math.sin(c.h)*t.L*.49,c.z+Math.cos(c.h)*t.L*.49,-Math.sin(c.h),-Math.cos(c.h),Math.abs(vf)*.3,.2);sfx('crash',c.x,c.z);spark(l[0],1,l[1],8)}}}
  c.vf=c.vx*Math.sin(c.h)+c.vz*Math.cos(c.h);c.slip=Math.abs(c.vx*Math.cos(c.h)-c.vz*Math.sin(c.h));
  c.wr=(c.wr+c.vf/t.wr*dt)%(2*PI);SUSP.step(c,dt);
  if(c.onG&&c.slip>4.5){c.skT-=dt;if(c.skT<=0){c.skT=.035;for(const s of[-1,1]){const wx=c.x-Math.sin(c.h)*t.wb/2+Math.cos(c.h)*s*t.W*.42,wz=c.z-Math.cos(c.h)*t.wb/2-Math.sin(c.h)*s*t.W*.42;skid(wx,c.y,wz,Math.atan2(c.vx,c.vz),Math.max(.5,hyp(c.vx,c.vz)*.05))}if(Math.random()<.4)puff(c.x-Math.sin(c.h)*1.6,c.y+.2,c.z-Math.cos(c.h)*1.6,{vy:.6,l:.7,s:.5,ds:1.2,r:.85,gr:.85,b:.85,a:.28})}}
  if(!c.dead){
    if(c.hp<t.hp*.4&&Math.random()<dt*9)smoke(c.x+Math.sin(c.h)*1.5,c.y+1,c.z+Math.cos(c.h)*1.5,c.hp<t.hp*.2?1:.7,c.hp<t.hp*.2?.12:.5);
    if(c.burn){c.burn+=dt;if(Math.random()<dt*26)fire(c.x+Math.sin(c.h)*1.4+rnd(-.4,.4),c.y+.9,c.z+Math.cos(c.h)*1.4+rnd(-.4,.4),1);if(c.burn>4.5)explode(c)}
    if(gy<-1.5&&c.y<-1.1){c.hp=0;c.dead=true;c.ai=null;for(let i=0;i<8;i++)puff(c.x+rnd(-1,1),-.4,c.z+rnd(-1,1),{vy:rnd(1,3),g:5,l:1,s:.6,ds:.5,r:.85,gr:.95,b:1,a:.6});if(c.driver===player)drown()}
  }else if(c.smk>0){c.smk-=dt;if(Math.random()<dt*8)smoke(c.x,c.y+1,c.z,1.2,.1);if(c.smk>6&&Math.random()<dt*14)fire(c.x+rnd(-.8,.8),c.y+.8,c.z+rnd(-.8,.8),.9)}
  if(!c.driver&&!c.ai&&c.onG&&c.vx*c.vx+c.vz*c.vz<.02&&Math.abs(c.spin)<.03){c.sleep=true;c.vx=c.vz=0}
}
function rampSlope(x,z,vx,vz){for(const r of ramps){const a=(x-r.x)*r.d[0]+(z-r.z)*r.d[1],b=(x-r.x)*-r.d[1]+(z-r.z)*r.d[0];if(a>0&&a<r.L&&Math.abs(b)<r.W/2)return(vx*r.d[0]+vz*r.d[1])*r.H/r.L}return 0}
function explode(c){
  if(c.dead)return;c.dead=true;c.hp=0;c.smk=14;c.ai=null;c.siren=false;burnCar(c);c.door=c.doorT=0;c.vy=4.5;c.onG=false;c.y+=.1;c.sleep=false;c.deadT=game.time;
  sfx('boom',c.x,c.z);for(let i=0;i<34;i++)fire(c.x+rnd(-1.6,1.6),c.y+rnd(.2,2),c.z+rnd(-1.6,1.6),2.6);for(let i=0;i<14;i++)smoke(c.x+rnd(-2,2),c.y+rnd(.5,3),c.z+rnd(-2,2),2.4,.12);spark(c.x,c.y+1,c.z,24);
  shake=Math.max(shake,1-hyp(c.x-focus.x,c.z-focus.z)/50);NAT.blast(c.x,c.z,9,14);
  const mine=c.lastBy==='player';
  for(const h of humans){if(h.hide)continue;const d=hyp(h.x-c.x,h.z-c.z);if(d<8&&Math.abs(h.y-c.y)<5){const n=1/(d||1);hurtHuman(h,(8-d)*18,mine?'player':'boom',(h.x-c.x)*n*7,(h.z-c.z)*n*7,true)}}
  for(const o of cars)if(o!==c&&!o.dead){const d=hyp(o.x-c.x,o.z-c.z);if(d<8){const n=1/(d||1);o.vx+=(o.x-c.x)*n*4;o.vz+=(o.z-c.z)*n*4;o.sleep=false;hurtCar(o,(8-d)*9,c.lastBy)}}
  if(c.driver===player){exitCar(true);hurtPlayer(250)}
  if(mine)crime(1.6,c.x,c.z,true);
}
function collideCars(){
  for(let a=0;a<cars.length;a++){const A=cars[a];for(let b=a+1;b<cars.length;b++){const B=cars[b];if(A.sleep&&B.sleep)continue;
    const dx=B.x-A.x,dz=B.z-A.z;if(dx*dx+dz*dz>30||Math.abs(A.y-B.y)>1.3)continue;
    for(const oa of off(A))for(const ob of off(B)){
      const ax=Math.sin(A.h)*oa,az=Math.cos(A.h)*oa,bx=Math.sin(B.h)*ob,bz=Math.cos(B.h)*ob,ex=B.x+bx-A.x-ax,ez=B.z+bz-A.z-az,R=A.t.W/2+B.t.W/2,d2=ex*ex+ez*ez;if(d2>=R*R)continue;
      const d=Math.sqrt(d2)||.01,nx=ex/d,nz=ez/d,p=R-d,ma=A.t.m,mb=B.t.m,tot=ma+mb;
      A.x-=nx*p*mb/tot;A.z-=nz*p*mb/tot;B.x+=nx*p*ma/tot;B.z+=nz*p*ma/tot;
      const vn=(B.vx-A.vx)*nx+(B.vz-A.vz)*nz;if(vn<0){const j=-1.25*vn/(1/ma+1/mb);A.vx-=nx*j/ma;A.vz-=nz*j/ma;B.vx+=nx*j/mb;B.vz+=nz*j/mb;
        A.spin=clamp(A.spin-(az*nx-ax*nz)*j*.034/ma,-2.2,2.2);B.spin=clamp(B.spin+(bz*nx-bx*nz)*j*.034/mb,-2.2,2.2);A.sleep=B.sleep=false;
        if(vn<-2.5){const pa=A.driver===player,pb=B.driver===player,w=.7+.9*Math.abs(Math.cos(A.h-B.h));/* two cars: each takes the speed the other one's weight gives it */crashCar(A,A.x+ax+nx*A.t.W/2,A.z+az+nz*A.t.W/2,-nx,-nz,-vn*mb/tot*1.25,w,pb?'player':null,pa?.7:1);crashCar(B,B.x+bx-nx*B.t.W/2,B.z+bz-nz*B.t.W/2,nx,nz,-vn*ma/tot*1.25,w,pa?'player':null,pb?.7:1);sfx(vn<-9?'crash':'bump',A.x,A.z);spark(A.x+ax+nx*.9,A.y+.6,A.z+az+nz*.9,5);
          if((pa||pb)&&vn<-5){const o=pa?B:A;if(o.cop&&o.ai)crime(.7,o.x,o.z,true);shake=Math.max(shake,clamp(-vn/60,0,.35))}}}
    }}}
}


