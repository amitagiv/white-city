// v188: רחוב אירוס הארגמן 8 from the walk video of the house (reference only; nobody and nothing personal from it is shown). Lives inside INP, same hooks as h78.js:
// ST = the stairs in three flights with two landings, plan() = walls and rooms, arch() = what a normal house does not have, model() = furniture as catalogue
// items (so the design mode edits this home like any other), out() = the pergola terrace on the garden side and the entrance, seen from the street too.
const H8=(()=>{const O=H8O,WH='#f3f1ec',DK='#1d1e21',DR='#5a4436',P=Math.PI,h=P/2;
const ST=SH=>{const nR=19,r=SH/nR,R=[];for(let j=0;j<3;j++)R.push([1+j*.28,1+(j+1)*.28,.78,1.84,j+1]);R.push([1.84,3.04,.75,1.84,4]);for(let j=0;j<8;j++)R.push([2.06,3.04,.75-(j+1)*.28,.75-j*.28,j+5]);R.push([2,3.04,-2.69,-1.49,13]);for(let j=0;j<5;j++)R.push([2-(j+1)*.28,2-j*.28,-2.69,-1.65,14+j]);
  const hole=[.6,3.1,-2.75,1.9];hole.hr=[[.6,3.1,-2.75,-1.65],[2,3.1,-1.65,1.9]];hole.poly=[[.6,-2.75],[3.1,-2.75],[3.1,1.9],[2,1.9],[2,-1.65],[.6,-1.65]];hole.polyC=[[1,-2.75],[3.1,-2.75],[3.1,1.9],[2,1.9],[2,-1.65],[1,-1.65]];
  return{x0:.6,x1:3.1,z0:-2.75,z1:1.9,dir:1,nR,rise:r,tr:.28,SL:2.5,sc:0,R,hole,fl(H,u,v,y){let b=H.fy(0);const inH=hole.hr.some(q=>u>q[0]&&u<q[1]&&v>q[2]&&v<q[3]);if(!inH&&H.fy(1)<=y+.6)b=H.fy(1);if(u>.6&&u<3.1&&v>-2.75&&v<1.9)for(const q of R)if(u>=q[0]-.03&&u<=q[1]+.03&&v>=q[2]-.06&&v<=q[3]+.06){const t=H.fy(0)+q[4]*r;if(t<=y+.6&&t>b)b=t}return b}}};
function plan(part,rooms,RW,RD){
  // ground floor
  part(0,1,-3.7,1,.75,-1);part(0,1,-3.7,4.6,-3.7,-1);part(0,4.6,-RD,4.6,-3.7,-1);part(0,2,-1.65,2,.75,-1);part(0,3.1,-2.75,3.1,1.9,-1);part(0,1,-2.75,3.1,-2.75,-1);part(0,1,1.9,4.9,1.9,-1);part(0,.85,4.35,.85,5.86,-1);
  part(0,-1.2,4.2,-1.2,5.86,-1);part(0,-3,4.2,-1.14,4.2,-1);part(0,-4.9,2.2,-1.2,2.2,-1);part(0,-1.2,.2,-1.2,2.2,-1);part(0,-4.9,.2,-1.2,.2,-1);part(0,-4.86,-1,-4.86,.2,-1);part(0,-3,2.2,-3,4.2,.62);part(0,-4.9,4.2,-3,4.2,-1);part(0,-4.9,2.2,-4.9,4.2,-1);
  rooms.push({k:0,t:'corr',x0:-4.9,x1:1,z0:-5.8,z1:5.86,lt:[-2.3,-3.1,1.95,1.25,'#ffe4c0']},{k:0,t:'living',x0:-1.9,x1:4.6,z0:-RD,z1:-3.7,lt:[1.5,-6.8,2.0,1.15,'#ffd6a0']},{k:0,t:'kitchen',x0:1,x1:4.9,z0:1.9,z1:5.86,lt:[2.3,3.8,2.45,1.35,'#ffeed8']},{k:0,t:'corr',x0:1,x1:3.1,z0:-2.75,z1:1.9,lt:[2.5,.9,2.3,.6,'#ffeed8']},
    {k:0,t:'corr',x0:-3,x1:-1.2,z0:2.2,z1:4.2,lt:[-1.4,3.1,2.4,.5,'#ffeed8']},{k:0,t:'bath',x0:-4.9,x1:-3,z0:2.2,z1:4.2,lt:[-3.9,3.2,2.4,.9,'#ffeed8']});
  // upstairs
  part(1,-1.9,-4.7,1.2,-4.7,.72);part(1,1.2,-4.7,3.1,-4.7,-1);part(1,1.2,-RD,1.2,-4.7,-1);part(1,3.1,-4.7,3.1,1.9,-1);part(1,2,-1.65,2,1.9,-1);part(1,1.05,-1.65,1.05,1.9,-1);part(1,1.05,-1.65,2,-1.65,-1);part(1,-.9,1.9,3.1,1.9,-1);
  part(1,-1.95,-5.8,-1.95,-.9,4.1);part(1,-1.95,-.9,-1.95,1.9,1.5);part(1,-4.9,-.9,-1.95,-.9,-1);part(1,-4.85,-.9,-4.85,1.9,-1);part(1,-RW,1.9,-1.95,1.9,-1);part(1,-3,1.9,-3,4.6,1.2);part(1,-RW,4.6,-3,4.6,-1);part(1,-3,4.6,-.9,4.6,.62);part(1,-.9,1.9,-.9,4.6,-1);
  part(1,-1.15,4.6,-1.15,5.86,.58);part(1,-.9,3.3,1.2,3.3,-1);part(1,1.2,3.3,1.2,5.86,-1);part(1,-3.4,7,-3.4,RD,1.62);part(1,-3.4,7,-1.2,7,-1);
  rooms.push({k:1,t:'corr',x0:-1.95,x1:3.1,z0:-4.7,z1:1.9,lt:[-.7,-1.6,2.45,1.35,'#ffeed8']},{k:1,t:'office',x0:.65,x1:3.1,z0:-4.7,z1:-2.75,lt:[1.7,-3.5,2.3,.9,'#ffeed8']},{k:1,t:'kids',x0:-1.95,x1:1.2,z0:-RD,z1:-4.7,lt:[-.35,-7,2.45,1.35,'#ffeed8']},{k:1,t:'kids',x0:-4.9,x1:-1.95,z0:-5.8,z1:-.9,lt:[-3.4,-3.3,1.9,1.1,'#ffe4c0']},{k:1,t:'bath',x0:-4.85,x1:-1.95,z0:-.9,z1:1.9,lt:[-3.4,.5,2.45,1.1,'#ffeed8']},
    {k:1,t:'corr',x0:-3,x1:-.9,z0:1.9,z1:4.6,lt:[-1.9,3.1,2.45,.8,'#ffeed8']},{k:1,t:'kids',x0:-RW,x1:-3,z0:1.9,z1:4.6,lt:[-5.4,3.2,2.45,1.2,'#ffeed8']},{k:1,t:'master',x0:-RW,x1:-3.4,z0:4.6,z1:RD,lt:[-5.4,6.9,2.45,1.4,'#ffe4c0']},{k:1,t:'corr',x0:-3.4,x1:-1.15,z0:4.6,z1:7,lt:[-2.3,5.8,2.4,.6,'#ffeed8']},{k:1,t:'bath',x0:-3.4,x1:-1.2,z0:7,z1:RD,lt:[-2.3,8.1,2.4,.9,'#ffeed8']},{k:1,t:'corr',x0:-1.15,x1:1.2,z0:3.3,z1:5.86,lt:[.1,4.6,2.35,.7,'#ffeed8']})}
function arch(H,grp,obb,W){const y0=H.fy(0),y1=H.fy(1),S=H.ST,r=S.rise,Q=DEC.newQ(),q=DEC.painter(Q,TR(0,0,0)),TB=y1-y0-H.ch(0);
  // large light tiles: thin joints every metre
  for(let u=-4;u<5;u++)for(const[a,b]of u<-1?[[-5.5,.1]]:u<1?[[-9.2,.1],[.1,5.7]]:u===1?[[-9.2,-3.8]]:[[-9.2,-3.8],[2,5.6]])if(!(u>=4&&a===-9.2&&u>4))q.b('P',.004,.001,b-a,u-.2,y0+.0125,(a+b)/2,'#8f8c86');
  for(let v=-9;v<6;v++){const[a,b]=v<-5?[-1.7,4.5]:v<-3?[-4.6,4.5]:v<1?[-4.7,.95]:[-1.1,v>1?4.7:.95];q.b('P',b-a,.001,.004,(a+b)/2,y0+.0125,v+.3,'#8f8c86')}
  // ---- stairs: light stone treads with a thin nosing, white risers
  for(const[a,b,c,d,n]of S.R){const t=n*r,lo=n>13?t-.22:0,cx=(a+b)/2,cz=(c+d)/2;q.b('P',b-a,t-.035-lo,d-c,cx,y0+lo,cz,'#d9d5cb');const e=n<4||n>13?[.03,0]:n>4&&n<13?[0,.03]:[.0,.0];q.r('T',b-a+e[0],.035,d-c+e[1],cx+(n<4?-.015:n>13?.015:0),y0+t-.035,cz+(e[1]?.015:0),'#ddd9cf',.006)}
  // slab edges round the stairwell
  for(const[a,b,c,d]of[[3.04,3.16,-2.81,1.96],[2,3.1,1.84,1.96],[1.94,2.06,-1.65,1.9],[.6,2.06,-1.71,-1.59],[.6,3.1,-2.81,-2.69]])q.b('P',b-a,TB+.02,d-c,(a+b)/2,y1-TB-.01,(c+d)/2,WH);
  // wooden handrails on the walls
  const rail=(a,b)=>{const g=new THREE.CylinderGeometry(.024,.024,1,10),A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),L=d.length();q.add('W',g,new THREE.Matrix4().compose(A.clone().add(B).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()),new THREE.Vector3(1,L,1)),'#7a4f33');for(const k of[.12,.88]){const p=A.clone().lerp(B,k);q.b('M',.05,.014,.014,p.x+(a[0]===b[0]?.03:0),p.y-.03,p.z+(a[0]===b[0]?0:.03),'#3a3d40')}};
  rail([2.98,y0+5*r+.85,.7],[2.98,y0+13*r+.85,-1.45]);rail([1.95,y0+14*r+.85,-2.63],[.75,y0+18.6*r+.85,-2.63]);
  // the open back of the library beside the second flight
  for(let i=0;i<4;i++)for(let j=0;j<3;j++){const v=-1.35+i*.52,y=y0+[1.62,1.95,2.28][j]-(i===3?.0:0);if(y<y0+(12-i*1.8)*r+.05)continue;q.b('P',.012,.3,.48,2.066,y,v,'#17181a');q.b('W',.03,.33,.03,2.078,y-.015,v-.25,'#6b4a33');q.b('W',.05,.026,.52,2.085,y-.02,v,'#6b4a33');if((i+j)%2)for(let k=0;k<5;k++)q.b('P',.03,.18+k%2*.05,.03,2.09,y+.006,v-.16+k*.036,['#8b2e2e','#2e4d6b','#d9c07a','#3c6b44','#efece4'][k])}
  // ---- ground floor: the white sliding door on its black pipe rail, end posts, the panel of the wc
  q.r('P',.045,2.25,1.0,.915,y0+.012,-3.17,'#f5f4f1',.006);for(const v of[-3.55,-2.8])q.b('M',.02,.2,.035,.89,y0+2.2,v,DK);q.c('M',.014,1.2,.885,y0+2.42-.6,-3.12,DK,.014,12,h);q.b('M',.03,.18,.02,.885,y0+1.0,-2.76,DK);
  // beam and curtain pelmet lines
  q.b('P',.14,.16,2.45,1,y0+H.ch(0)-.16,3.12,WH);
  // wc: tiles up to 1.2 m with a white ledge are in the finishes; a small dark window high in the wall
  {const u=-4.82,v=3.2;q.b('P',.03,.62,.62,u,y0+1.35,v,'#2f3338');q.b('G',.032,.5,.5,u+.003,y0+1.41,v,'#39454b');q.b('P',.04,.03,.56,u+.006,y0+1.64,v,'#2f3338')}
  // doors: brown leaves standing open, with dark red-brown frames (the frames come from part)
  const leaf=(k,u,v,w,d)=>{const y=H.fy(k);q.r('W',w,2.06,d,u,y+.012,v,'#6f5644',.006);const al=w>d;for(const s of[-1,1]){const a=al?.62*w/2:.62*d/2,hx=al?u+(-.39)*1:u+s*.035,hz=al?v+s*.035:v+(-.39);q.c('M',.011,.11,hx,y+1.0,hz,'#d9dcde',.011,8,al?0:0,0,al?h:0);q.b('P',al?w*.72:.004,.8,al?.004:d*.72,al?u:u+s*(w/2+.001),y+.18,al?v+s*(d/2+.001):v,'#644c3b');q.b('P',al?w*.72:.004,.85,al?.004:d*.72,al?u:u+s*(w/2+.001),y+1.1,al?v+s*(d/2+.001):v,'#644c3b')}};
  leaf(0,-3.5,3.29,.86,.04);
  leaf(1,-.74,-5.16,.04,.86);leaf(1,-2.42,-1.27,.86,.04);leaf(1,-2.42,1.08,.86,.04);leaf(1,-3.46,2.67,.86,.04);leaf(1,-2.82,5.06,.04,.86);leaf(1,-.7,5.6,.86,.04);
  // ensuite: a frosted glass leaf
  {const y=y1;q.b('N',.012,2.05,.86,-3.32,y+.02,7.62,'#fff');q.b('S',.008,2.0,.82,-3.32,y+.04,7.62,'#dfe9ea')}
  // ---- upstairs: the half wall beside the last flight, with its cap
  q.b('P',2.5,1.02,.12,1.85,y1,-2.75,WH);q.r('P',2.54,.035,.17,1.85,y1+1.02,-2.75,'#f7f6f2',.006);obb(.6,-2.75,3.1,-2.75,.12,y1-.1,y1+1.05);
  // a fake shuttered window of the bathroom that faces inside the house in the plan
  {const u=-4.77,v=.9;q.b('P',.04,1.1,1.0,u,y1+1.1,v,'#33373c');for(let k=0;k<18;k++)q.b('P',.02,.05,.92,u+.022,y1+1.15+k*.056,v,k%2?'#c9ccce':'#b9bcbf')}
  // ceiling lights that belong to the walls: spots in the living room are catalogue items
  DEC.meshes(Q,grp)}
function door(piv){const Q=DEC.newQ(),q=DEC.painter(Q,TR(.475,0,.0));q.b('P',.6,.9,.004,0,1.04,-.018,'#cfd9df');for(const x of[-.2,-.1,0,.1,.2])q.b('P',.018,.9,.012,x,1.04,-.026,'#dfe4e8');q.r('P',.07,.2,.03,.42,1.2,-.035,'#1d2023',.01);DEC.meshes(Q,piv)}
const SC={wood:'#9a6a42',dark:'#2b2320',acc:'#b9826e',sofa:'#6b5548',cloth:'#b9ae9b'};
function model(H,U){const I=[];let u=1;const rm=(k,x,z)=>{let b=0,A=1e9;for(const r of U.rooms)if(r.k===k&&x>=r.x0&&x<=r.x1&&z>=r.z0&&z<=r.z1){const a=(r.x1-r.x0)*(r.z1-r.z0);if(a<A){A=a;b=r.id}}return b},c0=H.ch(0),c1=H.ch(1);
  const a=(k,id,x,z,r,o)=>{if(!DEC.CAT[id])return console.warn('h8',id);const it=Object.assign({id,k,x,z,y:0,r:r||0,q:rm(k,x,z),u:u++},o||{}),dc=SC[DEC.CAT[id].c];if(!it.c&&dc)it.c=dc;I.push(it)};
  // living room
  a(0,'rugdia',1.05,-6.9,h,{w:3.7});a(0,'cordL',3.05,-5.85,-h,{c:'#8d7d78'});a(0,'cowth',3.0,-7.0,.5,{y:.5});a(0,'ctstep',1.05,-6.85,h);a(0,'papers',.95,-6.5,.3,{y:.42});a(0,'candl',1.0,-7.2,0,{y:.42});a(0,'pend5',1.2,-6.8,h,{y:c0});
  a(0,'tvw',-1.68,-6.9,h,{y:1.42,s:1.08});a(0,'tvcon',-1.44,-6.9,h);a(0,'bagb',-1.02,-6.35,.5);a(0,'tray',-1.42,-7.35,h,{y:.55});a(0,'ac',-1.68,-6.7,h,{y:2.4,s:1.05});a(0,'meshc',-1.42,-8.5,h);
  a(0,'curtc',-.75,-9.19,0,{w:1.5,c:'#ece4d2'});a(0,'curtc',3.45,-9.19,0,{w:1.75,c:'#ece4d2'});a(0,'zebch',0,-8.55,.25);a(0,'zebch',.8,-8.6,-.1);a(0,'beanb',-.75,-8.75,.3,{c:'#d9c3a0',s:.95});
  a(0,'lampf',4.15,-8.75,-.6);a(0,'plst4',4.25,-4.05,P+.25);a(0,'gall',4.53,-6.0,-h,{y:1.72});a(0,'zebpr',4.53,-7.45,-h,{y:1.65});a(0,'miro',4.53,-8.3,-h,{y:1.55});a(0,'updn',4.53,-6.95,-h,{y:1.95});a(0,'updn',4.53,-4.6,-h,{y:1.95});a(0,'spots',.3,-8.2,0,{y:c0});a(0,'spots',3.3,-5.2,0,{y:c0});a(0,'spots',.2,-5.0,0,{y:c0});
  // dining room and the library wall
  a(0,'curtc',-4.58,-3.75,h,{w:3.4,c:'#f1eee6'});a(0,'curtc',-3.9,-5.5,0,{w:1.25,c:'#f1eee6'});a(0,'mandal',-2.5,-5.53,0,{y:1.65});a(0,'dinblk',-2.85,-3.35,h,{w:2.0});for(const[x,z,r]of[[-3.62,-3.9,h],[-3.62,-2.85,h+.12],[-2.05,-3.95,-h],[-2.05,-2.85,-h-.15],[-2.85,-4.75,0],[-2.8,-1.95,P+.2]])a(0,'chblk',x,z,r);a(0,'pendh',-2.85,-3.35,0,{y:c0});
  a(0,'lap',-2.95,-2.9,h,{y:.76});a(0,'papers',-2.7,-3.5,.8,{y:.76});a(0,'mess',-2.95,-4.0,h,{y:.76,c:'#e9e2d2',s:.8});a(0,'lampd',-2.6,-4.1,0,{y:.76});a(0,'walkpad',-4.1,-.85,.03);a(0,'libw',.71,-.95,-h,{w:3.3,c:'#745a48'});a(0,'crateb',.25,.35,.35);a(0,'track',-.15,-1.6,h,{y:c0});a(0,'track',-.15,.3,h,{y:c0});a(0,'track',-.15,2.6,h,{y:c0});
  // hall, coats, wc
  a(0,'hallb',-.92,4.95,h);a(0,'basket',-.95,4.42,0,{s:.85});a(0,'pic11',-1.13,5.0,h,{y:1.65,w:.55});a(0,'trolw',.5,2.35,.1);a(0,'bags',-.95,1.6,.2,{s:.8});a(0,'coatp',-2.1,2.27,0,{y:1.15});a(0,'stickv',-1.62,3.9,P-.4);a(0,'coat',-2.4,4.13,P,{y:1.65});a(0,'sneak',-2.62,3.86,.3);a(0,'shoesp',-1.95,2.36,1.4,{c:'#e9e9e6'});a(0,'plaf',-.2,4.9,0,{y:c0,s:.8});
  a(0,'wcwall',-4.28,2.62,0);a(0,'sinks',-3.75,4.13,P,{y:.95});a(0,'mat',-3.9,3.35,h,{c:'#9a7f70',s:1.2});a(0,'mirr',-3.7,4.13,P,{y:1.65,s:.7});a(0,'plaf',-3.9,3.2,0,{y:c0,s:.7});
  // kitchen
  a(0,'ktall',3.62,2.32,0,{w:2.05,c:'#86684f'});a(0,'kbase',4.32,4.05,-h,{w:2.35,m:'u',c:'#857361'});a(0,'kbase',2.85,5.27,P,{w:3.55,m:'s'});a(0,'kpen',2.2,4.0,h,{w:2.0});for(const z of[3.3,3.95,4.6])a(0,'barst',1.42,z,h+(z-3.9)*.15);a(0,'potrk',2.95,4.75,0,{y:c0});a(0,'kshelf',1.65,5.59,P,{w:.95,y:1.65});a(0,'coffm',1.55,5.35,P,{y:.92});a(0,'toastb',4.25,5.2,-h-.5,{y:.92});a(0,'track',2.3,3.6,h,{y:c0});a(0,'spjars',2.1,5.45,P,{y:.92});a(0,'dishes',3.75,5.35,P,{y:.92,s:.8});
  // landing with the big bookcase
  a(1,'bookw',.8,-.45,-h,{w:2.25});a(1,'cupw',.68,1.28,-h,{w:1.05});a(1,'bagb',.05,-.9,.6);a(1,'clothp',.1,-.2,.4,{c:'#2f4a7a'});a(1,'plaf',-.6,-1.6,0,{y:c1});a(1,'lbask',-1.68,-.45,0,{c:'#4aa3a0',s:.7});a(1,'shoesp',-1.6,-4.3,.4,{c:'#2a2c30'});a(1,'pic3',-1.88,-2.9,h,{y:1.6,w:.5});
  // study nook
  a(1,'nookd',1.75,-4.32,0,{w:2.0});a(1,'cupw',2.78,-3.5,-h,{w:1.1,s:.96});a(1,'chairo',1.7,-3.55,P+.4,{c:'#eceae5'});a(1,'flcush',1.25,-3.15,.2,{s:.85});
  // his room: grey-blue wall, white bed, desk with two screens, models on black shelves
  a(1,'bedwhite',.52,-7.55,0);a(1,'dkblk',-1.32,-8.0,h,{w:1.6});a(1,'eamesb',-.6,-8.55,-h+.5);a(1,'chairg',.35,-8.75,.5,{c:'#c2202c'});a(1,'chwood',-1.25,-6.75,h-.2);a(1,'tvw',-1.72,-5.95,h,{y:1.5,s:.7,c:'#0c0d0f'});a(1,'modsh',-1.72,-6.35,h,{y:1.55,w:2.3});a(1,'side3',-1.45,-5.95,h,{w:1.1,c:'#1a1b1d',s:.85});a(1,'suitc',-.35,-6.35,.35);
  a(1,'cupw',.88,-9.0,-h,{w:.5,s:.7});a(1,'clothp',-.2,-8.95,.3,{c:'#24262b'});a(1,'plaf',-.35,-7,0,{y:c1,s:1.2});a(1,'bagb',.95,-5.95,-.4);a(1,'cubeb',.85,-5.35,.1,{s:.9});
  // the room with the green bed
  a(1,'bedgreen',-3.85,-4.35,0);a(1,'cubeb',-2.9,-5.2,0);a(1,'dryfl',-4.62,-2.9,h,{y:1.95});a(1,'pendr',-3.3,-3.2,0,{y:c1,c:'#c9a673'});a(1,'vanity',-4.3,-1.5,h,{c:'#e6b9b4'});a(1,'pouf',-3.55,-1.45,0,{c:'#d98f98'});a(1,'longbd',-2.3,-5.5,-.4);a(1,'cupw',-2.28,-3.3,-h,{w:2.0});a(1,'gall',-3.2,-.96,P,{y:1.7,s:.6});a(1,'rug10',-3.25,-2.5,h,{w:1.5});a(1,'trailp',-4.62,-2.15,h,{y:1.6});
  // the family bathroom
  a(1,'vanwh',-3.0,-.55,0,{w:1.05});a(1,'mosmir',-3.0,-.83,0,{y:1.5});a(1,'tallcab',-2.3,-.62,0);a(1,'wcwall',-4.32,-.45,0,{s:.95});a(1,'showr',-4.28,1.32,P,{s:.98});a(1,'lbaskw',-3.3,1.55,0);a(1,'towel',-2.02,1.55,-h,{y:1.2});a(1,'plaf',-3.4,.5,0,{y:c1,s:.8});
  // corridor
  a(1,'cupw',-1.26,3.55,-h,{w:1.6});a(1,'coatp',-2.45,1.97,0,{y:1.2,s:.7});a(1,'basket',-2.72,4.2,0);a(1,'plaf',-2,3.1,0,{y:c1,s:.7});
  // the room with the long white wardrobe
  a(1,'cupw',-5.6,2.28,0,{w:3.8});a(1,'bedgrey',-6.85,3.95,h);a(1,'kilimg',-4.75,3.55,0,{w:2.3});a(1,'smsh',-6.7,4.53,P,{y:1.6});a(1,'trailp',-5.6,4.53,P,{y:1.6});a(1,'rgbst',-7.7,2.75,0);a(1,'pinec',-4.2,4.53,P,{y:1.95});a(1,'toybx',-4.0,4.25,P);a(1,'side3',-5.0,4.28,P,{w:.8,s:.8,c:'#c39a6b'});a(1,'throw',-5.9,3.9,.4,{y:.55,c:'#e08a3c',s:.8});a(1,'plaf',-5.4,3.2,0,{y:c1});
  // the parents' room
  a(1,'bedblue',-6.8,6.95,h);a(1,'nst',-7.65,5.72,h,{c:'#4a4d52',s:.9});a(1,'nst',-7.65,8.2,h,{c:'#4a4d52',s:.9});a(1,'drlong',-5.75,8.92,P,{w:3.4});a(1,'rugpm',-4.85,6.9,h,{w:2.9});a(1,'tvw',-3.47,7.55,-h,{y:1.55,s:.72});a(1,'deskm',-4.4,4.98,0,{w:1.3,c:'#b98a55'});a(1,'mirr',-4.4,4.67,0,{y:1.5,s:1.0,c:'#1b1c1e'});a(1,'chs',-4.3,5.55,P);a(1,'lbaskw',-5.0,6.0,.3);a(1,'bagclo',-3.9,6.35,.4);a(1,'ac',-5.8,4.67,0,{y:2.4});a(1,'plaf',-5.3,6.9,0,{y:c1,s:1.2});
  a(1,'wcwall',-1.75,7.4,0,{s:.85});a(1,'vanwh',-1.65,8.6,-h,{w:.8,s:.92});a(1,'mirr',-1.47,8.6,-h,{y:1.5,s:.8});a(1,'towelh',-2.5,7.07,0,{y:1.45,c:'#24262b'});a(1,'plaf',-2.4,8.1,0,{y:c1,s:.7});
  // walk-in closet
  a(1,'wardo',.82,4.6,-h,{w:2.2,c:'#4a2f22'});a(1,'wardo',.1,3.66,0,{w:1.4,c:'#4a2f22'});a(1,'bagclo',-.3,5.3,.5);a(1,'clothp',.0,4.7,.7,{c:'#c22a5a'});a(1,'plaf',0,4.6,0,{y:c1,s:.7});
  const R={},id=(k,x,z)=>rm(k,x,z),w=(k,x,z,o)=>{R[id(k,x,z)]=Object.assign({w:'paint',wc:WH,f:'gres',fc:'#d9d7d2',cu:'none'},o||{})};
  w(0,-3,-3);w(0,0,-7,{wc:'#f1ece1'});w(0,2,3);w(0,2.5,0);w(0,-2,3);w(0,-4,3,{wc:'#b9c4b4',wn:'metro',wnc:'#f3f1ea',wh:1.2,f:'gres',fc:'#cfccc6'});
  const lam={f:'oak',fc:'#ab9280'};w(1,-.5,-1);w(1,1.5,-3.6);w(1,-.5,-7,Object.assign({wc:'#c3ccd4',cu:'vene',cuc:'#4a5058'},lam));w(1,-3.4,-3,Object.assign({wc:'#ece4d6',cu:'sheer'},lam));w(1,-3.4,.5,{wn:'btile',wnc:'#f2f1ed',wh:1.3,f:'slate',fc:'#8f9cae'});w(1,-2,3);w(1,-5,3,Object.assign({wc:'#eef1f4'},lam));w(1,-5,7,lam);w(1,-2.3,5.8,lam);w(1,-2.3,8.1,{wn:'btile',wnc:'#eef0ee',wh:2.1,f:'slate',fc:'#8f9cae'});w(1,0,4.6,lam);
  return{v:1,st:'villa',P:Object.assign({},SC),R,I,own:1}}
// ---- outside: seen from the garden and the street, whether or not the inside is built
let OG=null,OL=[];
function out(b,hx,hz){const F=O.frame(b),d=Math.hypot(hx-F.Ox,hz-F.Oz);if(!OG){if(d>75||!window.__EYGY)return;OG=new THREE.Group();const gy=(u,v)=>{const p=F.toW(u,v);return groundY(p[0],p[1])},y0=b.base;OG.position.set(F.Ox,0,F.Oz);OG.rotation.y=-F.ang;const Q=DEC.newQ(),q=DEC.painter(Q,TR(0,0,0));
    const ob=(u,v,hw,hd,ya,hh)=>{const p=F.toW(u,v);addO(OL,p[0],p[1],F.ang,hw,hd,ya,ya+hh)};
    // the pergola along the garden front: u 0..5.4, v −13.2..−9.45
    const U0=-1.6,U1=5.6,V0=-12.9,V1=-9.42,WD='#7a4b2c';let g=1e9,gm=-1e9;for(let i=0;i<=4;i++)for(let j=0;j<=3;j++){const y=gy(U0+(U1-U0)*i/4,V0+(V1-V0)*j/3);g=Math.min(g,y);gm=Math.max(gm,y)}const fy_=y0-.03;O.TER=[U0-.15,U1+.15,V0-.15,V1+.1,fy_];
    q.b('P',U1-U0+.3,fy_-g+.3,V1-V0+.25,(U0+U1)/2,g-.3,(V0+V1)/2-.025,'#bdb9b0');for(let u=Math.ceil(U0);u<U1;u++)q.b('P',.005,.002,V1-V0,u,fy_,(V0+V1)/2,'#8f8b83');for(let v=-12;v<-9.4;v++)q.b('P',U1-U0,.002,.005,(U0+U1)/2,fy_,v,'#8f8b83');
    {const n=Math.ceil((fy_-g)/.17);for(let j=1;j<n;j++)q.b('P',1.6,fy_-j*.17-g+.2,.3,1.5,g-.2,V0-.15-j*.3+.15,'#c9c5bc')}
    const T=fy_+2.62;for(const u of[U0+.1,(U0+U1)/2,U1-.1]){q.r('W',.13,2.62,.13,u,fy_,V0+.1,WD,.01);q.b('M',.17,.05,.17,u,fy_,V0+.1,'#3a3d40');ob(u,V0+.1,.08,.08,fy_-.2,2.7)}q.r('W',U1-U0+.3,.2,.1,(U0+U1)/2,T,V0+.1,WD,.008);q.r('W',U1-U0+.3,.2,.07,(U0+U1)/2,T,V1-.02,WD,.008);for(let u=U0+.05;u<U1;u+=.6)q.r('W',.08,.16,V1-V0+.35,u,T+.17,(V0+V1)/2,'#6d4227',.006);q.b('W',U1-U0+.4,.02,V1-V0+.4,(U0+U1)/2,T+.33,(V0+V1)/2,'#8a5a38');
    // fan, bulbs, heater
    {const x=1.6,z=-11.2;q.c('M',.02,.3,x,T-.12,z,'#4a4d50');q.c('M',.1,.12,x,T-.22,z,'#4a4d50',.08,18);q.s('G',.075,x,T-.26,z,'#fff0cf',1,.6,1);for(let k=0;k<4;k++){const a=k*h+.4;q.r('W',.62,.014,.13,x+Math.cos(a)*.42,T-.16,z+Math.sin(a)*.42,'#8a3f22',.006,.12,-a)}}
    for(const z of[V0+.2,-11.2])for(let k=0;k<11;k++){const u=U0+.4+k*(U1-U0-.8)/10,s=.12*Math.sin(k/10*P*2)**2;if(z>-12&&k>3&&k<6)continue;q.c('P',.003,.1+s,u,T-.1-s,z,DK,.003,5);q.s('G',.034,u,T-.13-s,z,'#ffe0a0')}
    {const x=4.9,z=-12.3;q.c('M',.2,.7,x,fy_,z,'#b9bcbf',.2,20);q.c('M',.03,1.35,x,fy_+.7,z,'#b9bcbf');q.c('M',.08,.18,x,fy_+2.0,z,'#8d9296',.1,18);q.c('M',.4,.07,x,fy_+2.2,z,'#d9dcde',.12,28);ob(x,z,.2,.2,fy_-.1,2.2)}
    const it=(id,u,v,r,o)=>{const f=DEC.CAT[id];o=o||{};const s=o.s||1;f.b(DEC.painter(Q,TR(u,fy_+(o.y||0),v,0,r,0,s,s,s)),o.c||f.c,o.w||f.w,DEC.rs(Math.round(u*71+v*37)+4001),o);if(f.h>.3&&!o.y){const p=F.toW(u,v);addO(OL,p[0],p[1],F.ang-r,f.w*s/2*.95,f.d*s/2*.95,fy_-.1,fy_+f.h*s)}};
    // low outdoor sofa with beige cushions, stone table, two woven chairs, dining corner, lit shelves on the wall
    const sf=(u,v,r,w)=>{const p=DEC.painter(Q,TR(u,fy_,v,0,r,0));p.r('W',w,.1,.8,0,.16,0,'#8a6240',.01);for(const x of[-w/2+.06,w/2-.06])for(const z of[-.34,.34])p.r('W',.06,.16,.06,x,0,z,'#7a5436',.006);const n=Math.round(w/.75);for(let i=0;i<n;i++){const x=-w/2+w*(i+.5)/n;p.q('C',w/n-.02,.17,.74,x,.26,.02,'#d9cbb3',.12);p.q('C',w/n-.04,.17,.42,x,.36,-.3,'#d9cbb3',.4,-1.25)}p.q('C',.44,.15,.4,w*.28,.46,-.12,'#a8705e',.8,-1.0,-.3);ob(u,v,Math.abs(Math.cos(r))*w/2+Math.abs(Math.sin(r))*.4,Math.abs(Math.sin(r))*w/2+Math.abs(Math.cos(r))*.4,fy_-.1,.75)};sf(4.4,-10.15,P*1.5,1.5);sf(2.6,-12.35,0,2.0);
    q.r('T',.95,.05,.55,2.75,fy_+.36,-11.2,'#cfcabf',.01);q.r('W',.85,.36,.42,2.75,fy_,-11.2,'#6b4a33',.01);ob(2.75,-11.2,.45,.27,fy_-.1,.45);for(const[x,k]of[[2.5,'#5a7a3a'],[2.62,'#7fb0c9'],[3.0,'#5a3526']])q.c('N',.03,.2,x,fy_+.41,-11.15,'#fff',.022,12),q.c('P',.028,.1,x,fy_+.412,-11.15,k,.028,12);
    const wv=(u,v,r)=>{const p=DEC.painter(Q,TR(u,fy_,v,0,r,0)),c='#cdbb98';for(const x of[-.28,.28])for(const z of[-.26,.26])p.c('W',.016,z<0?.8:.62,x,0,z,'#a8835a',.02,8,z*.15,0,-x*.1);p.q('C',.54,.12,.52,0,.32,0,'#cfc2ab',.2);p.q('C',.38,.12,.34,0,.42,-.12,'#8a5a50',.7,-1.05);for(let k=0;k<9;k++){p.b('C',.56,.016,.012,0,.42+k*.042,-.29-k*.006,c);for(const s of[-1,1])p.b('C',.012,.016,.52,s*.31,.4+k*.024,0,c)}ob(u,v,.3,.3,fy_-.1,.8)};wv(1.45,-10.95,h-.3);wv(1.55,-11.75,h+.35);
    it('dinblk',-.55,-11.4,h,{w:1.5,c:'#8a6240'});for(const[u,v,r]of[[-1.15,-11.7,h],[-1.15,-11.05,h],[.05,-11.35,-h]])it('chblk',u,v,r,{s:.95});q.c('P',.07,.14,-.5,fy_+.76,-11.4,'#c9beb0',.09,16);
    {const u=3.55,z=V1-.02;for(const y of[1.25,1.65,2.0]){q.r('W',1.3,.035,.2,u,fy_+y,z-.1,'#8a5a38',.006);q.b('G',1.2,.006,.012,u,fy_+y-.004,z-.03,'#ffdf9a');for(let k=0;k<5;k++)q.c(k%2?'P':'N',.035,.1+.03*(k%3),u-.5+k*.25,fy_+y+.035,z-.1,['#c9705a','#8fa07a','#e9e4da','#5a7a8a','#d9a441'][k],.03,12)}}
    // ---- the entrance: landing at the door, wide steps with big pavers down to the blue gate, low white wall with a rail, the lower yard with its pergola
    {const G=O.gate,gl=G?(()=>{const dx=G.x-F.Ox,dz=G.z-F.Oz;return[dx*F.ca+dz*F.sa,-dx*F.sa+dz*F.ca,G.y]})():[-.15,10.6,gy(-.15,10.4)+.05],yT=y0-.006,gm_=(()=>{let m=-1e9;for(const u of[-1.1,0,1])for(let v=7.4;v<gl[1]-.4;v+=.4)m=Math.max(m,gy(u,v));return m})(),yB=Math.min(Math.max(gl[2]+.02,gm_+.03),yT-.15),n=Math.max(1,Math.round((yT-yB)/.16)),rs=(yT-yB)/n,TD=.4,a0=-1.14,a1=1.02,L1=7.15,GV=gl[1]-.1,PV='#c9c5bc',JO='#8d8980';const m2=Math.max(0,Math.round((yB-gl[2])/.155)),r2=m2?(yB-gl[2])/m2:0,T2=.36,V2=GV-Math.max(0,m2-1)*T2;O.EN=[a0,1.72,5.75,L1,yT,n,rs,TD,yB,GV,a1,V2,m2,r2,T2];
      const slab=(u0,u1,v0,v1,y,j)=>{q.b('P',u1-u0,y-yB+.6,v1-v0,(u0+u1)/2,yB-.6,(v0+v1)/2,PV);if(j){for(let u=u0+.6;u<u1-.1;u+=.6)q.b('P',.006,.002,v1-v0,u,y,(v0+v1)/2,JO);for(let v=v0+.4;v<v1-.1;v+=.4)q.b('P',u1-u0,.002,.006,(u0+u1)/2,y,v,JO)}};
      slab(a0,1.72,5.8,L1,yT,1);for(let k=1;k<n;k++){const v=L1+(k-1)*TD;slab(a0,a1,v,v+TD,yT-k*rs,0);q.r('P',a1-a0,.03,.05,(a0+a1)/2,yT-k*rs-.028,v+TD-.02,'#dedad1',.006);for(let u=a0+.6;u<a1-.1;u+=.6)q.b('P',.006,.002,TD,u,yT-k*rs,v+TD/2,JO)}
      const vE=L1+(n-1)*TD;slab(a0,a1,vE,Math.max(vE+.3,V2),yB,1);for(let k=1;k<m2;k++){const v=V2+(k-1)*T2;q.b('P',a1-a0,.7,T2,(a0+a1)/2,yB-k*r2-.7,v+T2/2,PV)}
      // low wall with a stone coping that follows the steps, bar rail in blue-grey on top
      const RB='#7f94a6',wy=v=>v<L1?yT:v<vE?yT-(v-L1)/TD*rs:yB,seg=(u0,v0,u1,v1,hh)=>{const L=Math.hypot(u1-u0,v1-v0),N=Math.max(1,Math.round(L/.4)),ry=Math.atan2(-(v1-v0),u1-u0);for(let k=0;k<N;k++){const f=(k+.5)/N,u=u0+(u1-u0)*f,v=v0+(v1-v0)*f,y=wy(v);q.b('P',L/N+.004,y+hh-yB+.6,.16,u,yB-.6,v,'#efeee9',0,ry);q.b('P',L/N+.01,.045,.24,u,y+hh,v,'#dcd7cb',0,ry);for(const b_ of[.28,.72]){const uu=u0+(u1-u0)*(k+b_)/N,vv=v0+(v1-v0)*(k+b_)/N;q.b('P',.016,.5,.016,uu,wy(vv)+hh+.05,vv,RB)}}
          const P0=new THREE.Vector3(u0,wy(v0)+hh+.55,v0),P1=new THREE.Vector3(u1,wy(v1)+hh+.55,v1),pts=[P0];if(v0<L1&&v1>L1&&u0===u1)pts.push(new THREE.Vector3(u0,yT+hh+.55,L1));if(v1>vE&&u0===u1)pts.push(new THREE.Vector3(u0,yB+hh+.55,vE));pts.push(P1);for(let k=0;k+1<pts.length;k++)for(const o of[0,-.46]){const d=pts[k+1].clone().sub(pts[k]),l=d.length();if(l<.02)continue;const m=pts[k].clone().add(pts[k+1]).multiplyScalar(.5);m.y+=o;q.add('P',new THREE.BoxGeometry(o?.018:.04,1,o?.018:.03),new THREE.Matrix4().compose(m,new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()),new THREE.Vector3(1,l,1)),RB)}
          ob((u0+u1)/2,(v0+v1)/2,Math.max(.08,Math.abs(u1-u0)/2),Math.max(.08,Math.abs(v1-v0)/2),yB-.3,yT-yB+1.2)};
      seg(1.72,6.6,1.72,L1+.08,.5);seg(1.72,L1+.08,1.1,L1+.08,.5);seg(1.1,L1+.08,1.1,GV-.25,.5);
      // bin and bowls by the door
      q.r('P',.42,.75,.4,1.42,yT,6.2,'#2a2c30',.03);q.r('P',.46,.05,.44,1.42,yT+.75,6.2,'#2f5bd0',.015);for(const[u,v,c]of[[.95,6.1,DK],[.8,6.4,'#b9c4cc']]){q.c('P',.09,.05,u,yT,v,c,.11,18);q.c('N',.085,.004,u,yT+.044,v,'#fff',.085,14)}ob(1.42,6.2,.22,.22,yT-.3,1.1);
      // the lower yard beside the steps: pavers, a small white pergola with slats, wooden box and pots
      {const u0=1.3,u1=2.75,v0=7.5,v1=9.35,yy=Math.max(gy(1.6,8),gy(2.6,8),gy(2,9.2),yB)+.03;q.b('P',u1-u0,.4,v1-v0+.2,(u0+u1)/2,yy-.4,(v0+v1)/2,'#8f7f70');for(let v=v0;v<v1;v+=.2)q.b('P',u1-u0,.002,.005,(u0+u1)/2,yy,v,'#75675a');
        for(const u of[u0+.05,u1-.05])for(const v of[v0+.05,v1-.05]){q.b('P',.08,2.35,.08,u,yy,v,'#eceae5');ob(u,v,.05,.05,yy-.1,2.4)}for(const v of[v0+.05,v1-.05])q.b('P',u1-u0+.3,.12,.06,(u0+u1)/2,yy+2.35,v,'#eceae5');for(const u of[u0+.05,u1-.05])q.b('P',.06,.12,v1-v0+.3,u,yy+2.35,(v0+v1)/2,'#eceae5');for(let v=v0-.05;v<=v1+.1;v+=.14)q.b('W',u1-u0+.36,.05,.07,(u0+u1)/2,yy+2.48,v,'#8a5f40');
        q.r('W',.7,.42,.42,2.2,yy,8.0,'#9a6a42',.01);for(const[u,v,s]of[[1.55,9.1,.16],[2.5,8.7,.13]]){q.c('P',s*.8,s*1.7,u,yy,v,'#a8583c',s,18);for(let k=0;k<26;k++){const a=k*2.4,r=s*(.2+k*.035);q.add('K',new THREE.SphereGeometry(1,5,4),TR(u+Math.cos(a)*r,yy+s*1.9+(26-k)*.012,v+Math.sin(a)*r,.3,a,.4,.055,.018,.09),k%3?'#4d7a36':'#6a9447')}}}
      // the flag on the pillar of the gate
      if(G){const D=(du,dv)=>[gl[0]+du,gl[1]+dv],[fu,fv]=D(.73,0),y=G.y+1.66;q.c('M',.013,1.5,fu,y,fv,'#d9dcde',.013,10);const N=14,wv=k=>Math.sin(k*.5)*.035,sl=k=>-Math.cos(k*.5)*.36;for(const[hh,dy,c,t]of[[.66,0,'#f6f6f4',.006],[.09,.07,'#2456b8',.0085],[.09,.5,'#2456b8',.0085]])for(let k=0;k<N;k++)q.b('F',.0535,hh,t,fu+.04+k*.05,y+.72+dy-k*k*.0008,fv+wv(k),c,0,sl(k));
        for(const s_ of[1,-1])for(let i=0;i<3;i++){const a=i*P*2/3+(s_>0?-P/2:P/2);q.b('F',.19,.014,.012,fu+.39+Math.cos(a)*.055,y+1.005+Math.sin(a)*.055,fv+wv(7),'#2456b8',0,0,a+P/2)}}}
    DEC.meshes(Q,OG);const CM=new Map();OG.traverse(o=>{if(o.isMesh){const m0=o.material;if(m0.defines&&'WCIN'in m0.defines&&!m0.transparent&&!m0.userData.own){let m=CM.get(m0);if(!m){m=m0.clone();m.defines=Object.assign({},m0.defines);delete m.defines.WCIN;CM.set(m0,m)}o.material=m}/* out here the full sun counts */o.castShadow=o.receiveShadow=true;o.userData.ey=1}});scene.add(OG)}
  OG.visible=d<130}
window.__H8GY=(x,z)=>{const T=O.TER;if(!T)return -99;const F=O.F||(O.F=O.frame(window.__EYC.BL[O.id])),dx=x-F.Ox,dz=z-F.Oz;if(Math.abs(dx)>16||Math.abs(dz)>16)return -99;const u=dx*F.ca+dz*F.sa,v=-dx*F.sa+dz*F.ca;if(u>T[0]&&u<T[1]&&v>T[2]&&v<T[3])return T[4];
  const E=O.EN;if(!E||u<E[0]||v<E[2]||v>E[9])return -99;if(v<E[3])return u<E[1]?E[4]:-99;if(u>E[10])return -99;if(E[12]&&v>E[11])return E[8]-Math.min(E[12],1+Math.floor((v-E[11])/E[14]))*E[13];return Math.max(E[8],E[4]-Math.min(E[5],1+Math.floor((v-E[3])/E[7]))*E[6])};
return{id:O.id,O,ST,plan,arch,door,model,out,pf:DR}})();
