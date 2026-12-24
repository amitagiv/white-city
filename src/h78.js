// v165: ההדרים 78 inside, from Amit's walk video (reference only; nobody and nothing personal from it is shown). Lives inside INP. plan() = walls and rooms,
// arch() = what a normal house does not have (vaulted plank ceiling, beams, divider with the framed opening, wood wall, stairs), model() = the furniture as
// normal catalogue items, so the design mode can change this home like every other one.
const H78=(()=>{const O=H78O,UD=O.UD,WH='#f1ede4',DK='#3a3026',WD='#8a5836',PL='#c08a58',VS=-.21,VF=-1.31;
const ST=(SH)=>({x0:0,x1:4.86,z0:-1.25,z1:-.27,dir:1,nR:18,rise:SH/18,tr:.27,SL:4.86,sc:0});
function plan(part,rooms,RW,RD){
  part(0,-.1,VS,RW,VS,6.75);part(0,1.2,VF,5,VF,-1);part(0,1.2,-RD,1.2,VF,1.45);part(0,5,-RD,5,VS,-1);
  rooms.push({k:0,t:'living',x0:-RW,x1:UD,z0:-RD,z1:RD,lt:[-5.6,-1.6,2.55,1.75]},{k:0,t:'corr',x0:UD,x1:1.2,z0:-RD,z1:VS,lt:[-.6,.6,2.35,.95]},{k:0,t:'kitchen',x0:UD,x1:RW,z0:VS,z1:RD,lt:[4.9,1.75,2.3,1.7]},{k:0,t:'office',x0:1.2,x1:5,z0:-RD,z1:VF},{k:0,t:'guest',x0:5,x1:RW,z0:-RD,z1:VS});
  part(1,UD,-RD,UD,RD,-1);part(1,UD,VS,4.8,VS,-1);part(1,-.06,VF,4.8,VF,-1);part(1,-.06,VF,-.06,VS,-1);part(1,4.8,VS,4.8,RD,.66);part(1,4.8,-RD,4.8,VF,1.4);part(1,4.8,1.1,RW,1.1,.62);
  rooms.push({k:1,t:'kids',x0:UD,x1:4.8,z0:VS,z1:RD,lt:[.5,2.2,2.0,1.6]},{k:1,t:'master',x0:UD,x1:4.8,z0:-RD,z1:VF},{k:1,t:'office',x0:UD,x1:-.06,z0:VF,z1:VS},{k:1,t:'corr',x0:4.8,x1:RW,z0:-RD,z1:1.1},{k:1,t:'bath',x0:4.8,x1:RW,z0:1.1,z1:RD})}
const MP=.35,EV=2.74,vault=v=>EV+(3.73-Math.abs(v))*MP,low=v=>EV-Math.abs(v+.15)*.062;
// quads with a scanned finish: P 4 points, uv in metres along (a,b)
const batch=()=>({p:[],n:[],c:[],u:[],i:[]});
function quad(g,P,uv,col,s,flip){const a=P[0],b=P[1],c=P[2],ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];let n=[uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx];const l=Math.hypot(...n)||1,f=flip?-1:1;n=n.map(x=>x/l*f);const q=g.p.length/3,k=DEC.col(col);
  P.forEach((p,j)=>{g.p.push(...p);g.n.push(...n);g.c.push(k.r,k.g,k.b);g.u.push(uv[j][0]*s,uv[j][1]*s)});for(let j=1;j<P.length-1;j++)flip?g.i.push(q,q+j+1,q+j):g.i.push(q,q+j,q+j+1)}
function mesh(g,mat,grp,ceil){const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(g.p,3));o.setAttribute('normal',new THREE.Float32BufferAttribute(g.n,3));o.setAttribute('color',new THREE.Float32BufferAttribute(g.c,3));o.setAttribute('uv',new THREE.Float32BufferAttribute(g.u,2));o.setIndex(g.i);const m=new THREE.Mesh(o,mat);m.receiveShadow=true;m.userData.inp=1;if(ceil)m.userData.ceil=1;grp.add(m);return m}
function arch(H,grp,obb,W){const y0=H.fy(0),RW=H.RW-.2,RD=H.RD-.2,yy=y=>y0+y,wood=DEC.finM('w','planks'),pnt=DEC.finM('w','paint'),sW=1/(wood.userData.s||1.4),sP=1/(pnt.userData.s||1.5);
  const C1=batch(),W1=batch(),P1=batch(),Q=DEC.newQ(),QC=DEC.newQ(),q=DEC.painter(Q,TR(0,y0,0)),qc=DEC.painter(QC,TR(0,y0,0));
  // ---- the vault over the living room: long boards along the ridge, dark rafters, a heavy ridge beam
  const ux=[-RW-.06,UD];for(const s of[-1,1]){const N=8;for(let i=0;i<N;i++){const a=i/N*(RD+.06),b=(i+1)/N*(RD+.06),t=.93+.1*Math.abs(Math.sin(i*7.3+s));const c='#'+new THREE.Color(PL).multiplyScalar(t).getHexString();quad(C1,[[ux[0],yy(vault(a)),s*a],[ux[1],yy(vault(a)),s*a],[ux[1],yy(vault(b)),s*b],[ux[0],yy(vault(b)),s*b]],[[a,ux[0]],[a,ux[1]],[b,ux[1]],[b,ux[0]]],c,sW,s<0)}
    const sl=Math.atan(MP),L=RD/Math.cos(sl);for(let u=-6.7;u<UD-.2;u+=1.22)qc.b('W',.1,.13,L,u,vault(RD/2)-.14,s*RD/2,DK,s*sl)}
  qc.b('W',RW+UD,.3,.15,(UD-RW)/2,vault(0)-.3,0,'#4a3222');
  // gable ends (both sides of the wing), painted like the walls
  for(const[u,f]of[[-RW+.012,0],[UD-.075,1]]){const P=[[u,yy(EV-.02),-RD-.02],[u,yy(EV-.02),RD+.02],[u,yy(vault(0)),0]];quad(P1,P,P.map(p=>[p[2],p[1]-y0]),WH,sP,!f)}
  // ---- hall, dining room and kitchen: the same boards, almost flat, beams across
  for(const[a,b]of[[-RD-.05,-.15],[-.15,RD+.05]]){const zs=a<-1?[[UD+.02,1.2]]:[[UD+.02,RW+.05]];for(const[x0,x1]of zs)quad(C1,[[x0,yy(low(a)),a],[x1,yy(low(a)),a],[x1,yy(low(b)),b],[x0,yy(low(b)),b]],[[a,x0],[a,x1],[b,x1],[b,x0]],'#a87a50',sW)}
  const sl2=Math.atan(.062);for(let u=-1.15;u<RW;u+=1.3)qc.b('W',.1,.12,RD+.15,u,low(RD/2)-.12,(RD-.15)/2,DK,sl2);for(const u of[-1.15,.15])qc.b('W',.1,.12,RD-.15,u,low(-RD/2-.1)-.12,-(RD+.15)/2,DK,-sl2);
  // ---- divider between living room and hall: post, wall with the wood-framed opening, low wall, white beam above
  const wh=(w,h,d,u,y,v)=>q.b('P',w,h,d,u,y,v,WH);wh(.17,.21,2*RD,UD,EV-.24,0);const a=-1.75,b=.75,o0=-1.2,o1=.25,lo=1.05,hi=2.12,tw=.12,H_=EV-.22;
  wh(.2,H_,.2,UD,0,a+.1);wh(tw,H_,o0-a-.2,UD,0,(a+.2+o0)/2);wh(tw,H_,b-o1,UD,0,(b+o1)/2);wh(tw,lo,o1-o0,UD,0,(o0+o1)/2);wh(tw,H_-hi,o1-o0,UD,hi,(o0+o1)/2);
  const fr=(w,h,d,y,v)=>q.r('W',w,h,d,UD,y,v,'#5a4632',.008);fr(.17,.075,o1-o0+.15,lo-.04,(o0+o1)/2);fr(.17,.075,o1-o0+.15,hi-.035,(o0+o1)/2);for(const v of[o0-.0375,o1+.0375])fr(.17,hi-lo,.075,lo,v);q.r('W',.16,H_,.06,UD,0,b+.03,'#7d6043',.008);q.r('W',.05,H_,.1,UD+.12,0,a+.12,'#7d6043',.008);
  wh(.14,.98,RD-1.75,UD,0,(RD+1.75)/2);q.r('W',.22,.05,RD-1.72,UD,.98,(RD+1.74)/2,DK,.01);
  for(const s of[-1,1])q.b('P',.014,.09,b-a,UD+s*.068,.012,(a+b)/2,'#f7f5ef');
  obb(UD,a,UD,b,.16,y0-.1,y0+2.7);obb(UD,1.75,UD,RD,.16,y0-.1,y0+1.03);
  // ---- the wood wall between the stairs and the dining room (its end faces the hall), a white wall end beside the fridge
  {const c='#8d6a48',L=[[-.1,3]];for(const[x0,x1]of L){for(let x=x0;x<x1-.01;x+=.145){const t=.86+.2*Math.abs(Math.sin(x*37.7)),e=Math.min(x1,x+.145);q.b('W',e-x-.004,low(-.15),.02,(x+e)/2,0,-.137,'#'+new THREE.Color(c).multiplyScalar(t).getHexString())}}
    q.b('W',.025,EV,.17,-.112,0,VS,c);for(let x=.0;x<1.2;x+=.145)q.b('W',.141,EV,.018,x+.07,0,-.268-.012,c);q.r('W',3.1,.08,.03,1.45,.012,-.125,'#5b3a24',.006)}
  wh(.1,EV-.05,.62,3.06,0,.16);obb(3.06,-.15,3.06,.47,.1,y0-.1,y0+2.7);wh(.62,EV-.1,.11,RW-.31,0,.76);obb(RW-.62,.76,RW,.76,.11,y0-.1,y0+2.7);
  // ---- stairs: dark varnished treads between the wood wall and a white half wall with a wooden cap
  const s=H.ST;for(let j=0;j<s.nR;j++){const x=s.x0+j*s.tr,t=(j+1)*s.rise;q.b('P',s.tr,t-.035,1,x+s.tr/2,0,-.76,'#2a211c');q.r('W',s.tr+.03,.035,1,x+s.tr/2-.015,t-.035,-.76,'#4a3428',.008);q.b('M',.012,.006,.98,x-.004,t-.002,-.76,'#7d746c')}
  {const n=5;for(let i=0;i<n;i++){const x0=-.05+i*.25,h=.98+i*.02;wh(.25,h,.12,x0+.125,0,VF)}q.r('W',1.3,.05,.2,.57,1.05,VF,'#7a5b3e',.012,0,0,.08);q.r('W',.08,1.06,.16,-.07,0,VF,'#7a5b3e',.012);obb(-.08,VF,1.2,VF,.14,y0-.1,y0+1.05)}
  {const L=s.SL-1.2,h=s.rise/s.tr;q.c('W',.024,Math.hypot(L,L*h),1.25+L/2,1.25*h+.95+L*h/2-Math.hypot(L,L*h)/2,-1.2,'#7a5b3e',.024,10,0,0,-Math.PI/2+Math.atan(h))}
  // the brown kitchen door stands open into the laundry
  q.r('W',.04,2.08,.86,7.06,.01,-.7,'#71573f',.006);q.c('M',.012,.12,7.02,1.0,-1.04,'#d9dcde',.012,8,0,0,Math.PI/2);
  // ---- upstairs: the panel behind the bed, dark door leaves with their frames
  const y1=H.SH;q.b('C',.05,1.15,2.0,UD+.09,y1+.02,2.7,'#27365c');q.b('P',.02,1.2,2.0,UD+.075,y1+1.17,2.7,'#cdb79c');
  for(const[u,v,w,d]of[[4.32,-.08+1.0,.86,.04],[4.35,-2.98,.86,.04],[5.86,1.58,.04,.86]]){q.r('W',w,2.06,d,u,y1+.012,v,'#5c4533',.006);q.c('M',.012,.05,w>d?u-.36:u,y1+1.0,w>d?v+.03:v+.36,'#d9dcde',.012,8,Math.PI/2)}
  mesh(C1,wood,grp,1);mesh(P1,pnt,grp);DEC.meshes(Q,grp);const g=new THREE.Group();g.userData.inp=1;grp.add(g);DEC.meshes(QC,g);g.children.forEach(m=>m.userData.ceil=1)}
// ---- on the inside of the front door: a wreath with bells
function door(piv){const Q=DEC.newQ(),q=DEC.painter(Q,TR(.47,0,.045));for(let k=0;k<16;k++){const a=k*.3927;q.s('P',.026,Math.cos(a)*.11,1.55+Math.sin(a)*.11,0,k%3?'#3f7d5c':'#a33a3a')}for(let k=0;k<7;k++)q.s('M',.016,Math.sin(k*2)*.03,1.36-k*.055,.01,k%2?'#d6b25e':'#c9ccd0');for(let k=0;k<4;k++)q.b('P',.05,.05,.004,-.16+k*.1,1.18-k%2*.09,0,['#f6f2e6','#e2a33e','#7fb0c9','#f6f2e6'][k],0,0,.5);DEC.meshes(Q,piv)}
const SC={wood:'#a9774a',dark:'#2b2320',acc:'#7d8c86',sofa:'#4d5f66',cloth:'#b9ae9b'};
function model(H,U){const I=[];let u=1;const rm=(k,x,z)=>{let b=0,A=1e9;for(const r of U.rooms)if(r.k===k&&x>=r.x0&&x<=r.x1&&z>=r.z0&&z<=r.z1){const a=(r.x1-r.x0)*(r.z1-r.z0);if(a<A){A=a;b=r.id}}return b};const P=Math.PI,h=P/2;
  const a=(k,id,x,z,r,o)=>{if(!DEC.CAT[id])return console.warn('h78',id);const it=Object.assign({id,k,x,z,y:0,r:r||0,q:rm(k,x,z),u:u++},o||{}),dc=SC[DEC.CAT[id].c];if(!it.c&&dc)it.c=dc;I.push(it)};
  // living room
  const GS='#65706f';a(0,'rugbd',-4.95,-.35,0,{w:3.5});a(0,'ctlow',-4.95,-.35,0);a(0,'tortoise',-5.05,-.32,.5,{y:.42});a(0,'papers',-4.55,-.4,.3,{y:.42});a(0,'sofsl',-4.75,1.5,P,{c:GS});a(0,'sofsl',-5.1,-3.18,0,{c:GS});a(0,'plush',-5.6,-3.05,.4,{y:.47});a(0,'ottsq',-3.2,-1.3,.12,{c:GS});
  a(0,'armch',-6.55,.05,h-.25,{c:'#d9d5cb'});a(0,'throw',-6.5,.05,h-.25,{y:.44,c:'#efe9da'});a(0,'pouf',-5.95,.75,0,{c:'#d3d0c8'});a(0,'lampf',-6.95,-3.4,0);a(0,'curtc',-7.22,-1.75,h,{w:2.7,y:.02});a(0,'chand',-4.8,0,0,{y:3.72});
  a(0,'side3',-5.4,3.48,P,{w:1.7,c:'#8a5836',s:.82});a(0,'books',-5.9,3.5,P,{y:.6});a(0,'flow',-4.8,3.5,P,{y:.6,s:.7});a(0,'phot',-5.4,3.52,P,{y:.6});a(0,'scrb',-4.35,3.55,P,{c:'#2c3d57'});a(0,'ac',-3.25,3.72,P,{y:2.35});a(0,'side3',-2.72,2.75,-h,{w:1.6,c:'#33261f'});a(0,'tray',-2.72,2.5,0,{y:.72});a(0,'basket',-3.0,3.4,0);a(0,'snake',-6.95,3.35,0);
  // hall
  a(0,'kilim',-1.3,-1.55,h,{w:3.3});a(0,'shoesp',-.35,-2.75,h);a(0,'shoesp',-.2,-3.35,h+.5,{c:'#8c8f94'});a(0,'coat',.5,-3.72,0,{y:1.65});a(0,'shoe',.65,-1.55,P,{c:'#4a3426',s:.8});a(0,'bagb',-.05,-2.1,.7);
  a(0,'plaf',-1.3,-2.3,0,{y:2.6});
  // dining room
  a(0,'cartq',-1.72,3.45,P);a(0,'lap',-1.95,3.48,P,{y:.9});a(0,'phot',-1.5,3.52,P,{y:.9});a(0,'papers',-1.45,3.35,P+.3,{y:.9});a(0,'dinrec',.75,2.05,0,{w:2.1,c:'#8f6a4b'});
  for(const x of[.1,1.35])a(0,'chx',x,1.42,(x-.7)*.12,{});a(0,'chxc',.75,1.3,-.1);for(const x of[.1,1.4])a(0,'chx',x,2.72,P+(x-.7)*.1);a(0,'chx',-.62,2.05,h+.2);a(0,'chx',2.1,2.05,-h-.15);
  a(0,'mess',.55,2.05,0,{y:.75});a(0,'lap',1.35,1.95,P+.2,{y:.75});a(0,'papers',1.0,2.25,.4,{y:.75});a(0,'fruit',-.05,2.25,0,{y:.75,s:.8});a(0,'plaf',.8,1.6,0,{y:2.53,s:.8});a(0,'sconce',1.75,-.12,0,{y:1.72});a(0,'stbox',2.55,.12,0);
  // kitchen
  const KC='#d4893a';a(0,'fr4',3.6,.24,0);a(0,'kitsh',4.79,.17,0,{w:1.36,c:KC,m:'a'});a(0,'ksht',5.79,.17,0,{c:KC});a(0,'bin',7.02,.5,0,{c:'#232427',s:.95});a(0,'kitsh',6.89,1.96,-h,{w:2.3,c:KC,m:'h'});a(0,'kitsh',5.13,3.38,P,{w:4.18,c:KC,m:'s'});
  a(0,'coffm',4.35,.1,0,{y:.915});a(0,'kettle',4.75,.12,0,{y:.915});a(0,'glasses',5.12,.1,0,{y:.915});a(0,'spjars',4.95,.28,0,{y:.915});a(0,'mixer',6.9,1.05,-h,{y:.915,c:'#b3262a'});a(0,'toastb',6.92,2.75,-h,{y:.915});a(0,'breadb',6.55,3.4,P,{y:.915});a(0,'spjars',6.0,3.5,P,{y:.915});a(0,'coland',3.95,3.4,P,{y:.915});a(0,'thermos',3.35,3.5,P,{y:.915});a(0,'dishes',5.35,3.4,P,{y:.915,s:.8});
  a(0,'rugpk',4.75,.95,0,{w:1.9});a(0,'rughx',6.05,2.35,h,{w:1.5});a(0,'bags',2.62,3.42,P);a(0,'plaf',5.2,1.75,0,{y:2.5,s:1.35});a(0,'g_clk1',2.35,3.72,P,{y:1.95});
  // the front room and the laundry (not seen in the video)
  a(0,'deskm',4.55,-2.9,-h);a(0,'chairo',3.85,-2.9,h);a(0,'mon',4.6,-2.9,-h,{y:.74});a(0,'shelfm',2.7,-1.55,P,{w:1.8});a(0,'sofa2',2.2,-3.2,0,{c:'#8a8f8c'});a(0,'rug3',2.9,-2.55,0,{w:1.8});a(0,'plaf',3,-2.5,0,{y:2.75});a(0,'pic4',1.28,-3.0,h,{y:1.6,w:.6});
  a(0,'washt',5.45,-3.38,0);a(0,'lbask',6.05,-3.45,0);a(0,'shelfo',6.9,-3.45,0,{});a(0,'plaf',6.1,-2,0,{y:2.75,s:.8});
  // upstairs: the gaming room
  a(1,'bedlow',-1.17,2.7,h,{c:'#223056'});a(1,'pendr',.3,2.9,0,{y:2.76,s:1.05,c:'#a8794a'});a(1,'rug10',.05,2.35,0,{w:1.9});a(1,'simrig',.95,2.1,P);a(1,'deskg',-.75,.28,0,{c:'#5a66ff'});a(1,'chairo',-.7,1.05,P+.35,{c:'#e6e9ec'});a(1,'lampd',-1.3,.2,0,{y:.74,c:'#f4f4f2'});a(1,'beanb',2.55,3.2,P,{c:'#20273a'});a(1,'wardl',2.6,.17,0);a(1,'ac',-2.28,.95,h,{y:2.35});a(1,'sneak',2.1,.7,.4);a(1,'shoesp',4.4,2.2,-h,{c:'#e9e9e9'});a(1,'pic9',2.4,3.72,P,{y:1.55,w:.7});a(1,'pic5',3.4,3.72,P,{y:1.55,w:.5});a(1,'shelfm',4.55,3.0,-h,{w:1.2,c:'#e9e4da'});a(1,'clothp',.55,3.35,.6,{c:'#5a6a8c'});a(1,'guitar',4.4,1.6,-h);
  // second bedroom
  a(1,'bedw',-1.15,-2.72,h);a(1,'nst',-2.0,-1.62,h);a(1,'dres',3.3,-1.62,P);a(1,'wardh',3.6,-3.4,0,{w:1.8});a(1,'rug6',.9,-2.6,0,{w:1.7});a(1,'plaf',1,-2.5,0,{y:2.75});a(1,'pic1',1.3,-1.38,P,{y:1.6,w:.8});a(1,'deskm',-1.2,-.57,P,{w:1.2});
  // corridor
  a(1,'chs',6.85,-3.2,-.6);a(1,'lbask',6.2,-3.42,0,{c:'#f4f3ef'});a(1,'plaf',6,-1.2,0,{y:2.75,s:.8});a(1,'pic7',7.24,-1.8,-h,{y:1.6,w:.7});a(1,'shelfo',5.1,-3.5,0,{s:.9});
  // the orange bathroom
  a(1,'wccis',6.93,1.5,-h);a(1,'vanw',6.98,2.4,-h,{w:1.1});a(1,'tubc',6.05,3.3,P,{w:2.36});a(1,'towelh',4.88,2.35,h,{y:1.35,c:'#2b3a58'});a(1,'clothp',5.55,2.55,.3,{c:'#5fa777'});a(1,'mat',6.2,2.65,0,{c:'#e9e2d2'});a(1,'plaf',6,2,0,{y:2.75,s:.8});
  const R={},w=(k,t,o)=>{for(const r of U.rooms)if(r.k===k&&r.t===t)R[r.id]=Object.assign({w:'paint',wc:WH,f:'oak',fc:'#f0dcc0',cu:'none'},o||{})};w(0,'living',{});w(0,'corr');w(0,'kitchen');w(0,'office',{cu:'roller',cuc:'#e6dfd0'});w(0,'guest',{f:'tile'});w(1,'kids');w(1,'master',{cu:'drape',cuc:'#cfc3ae'});w(1,'office');w(1,'corr');w(1,'bath',{w:'paint',wc:'#d9783f',f:'cotto',fc:'#f0b98c'});
  return{v:1,st:'villa',P:Object.assign({},SC),R,I,own:1}}
return{id:O.id,O,ST,plan,arch,door,model}})();
