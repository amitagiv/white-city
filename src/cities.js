/* ---------- the Sharon towns around אבן יהודה: נתניה (coastal towers on the cliff), הרצליה (city + הרצליה פיתוח villas), רעננה (אחוזה, low-rise), כפר סבא ---------- */
const CLANES=[];
const CITYZ=[];       // name boxes
function cityTerrain(X0,X1,Z0,Z1,st,pal){const nx=Math.round((X1-X0)/st),nz=Math.round((Z1-Z0)/st),g=new THREE.PlaneGeometry(X1-X0,Z1-Z0,nx,nz);g.rotateX(-PI/2);
  const p=g.attributes.position,col=new Float32Array(p.count*3),uv=g.attributes.uv;
  for(let k=0;k<p.count;k++){const x=p.getX(k)+(X0+X1)/2,z=p.getZ(k)+(Z0+Z1)/2;let y=cityY(x,z);if(y===null)y=-4;p.setXYZ(k,x,Math.max(y,-9),z);uv.setXY(k,x/8,z/8);const c=pal(x,z,y);col.set([c.r,c.g,c.b],k*3)}
  g.setAttribute('color',new THREE.BufferAttribute(col,3));g.computeVertexNormals();const m=new THREE.Mesh(g,weather(vc({map:gSand.map,normalMap:gGrass.normalMap,roughness:.95}),3));m.receiveShadow=true;scene.add(m)}
const cyBase=(x,z,w,d)=>Math.min(SG(x-w/2,z-d/2),SG(x+w/2,z-d/2),SG(x-w/2,z+d/2),SG(x+w/2,z+d/2))-.12;
function cBuild(x,z,w,d,fl,st,tint){building(x,z,w,d,fl,st,tint,{square:true,base:cyBase(x,z,w,d)})}
function cFill(x0,x1,z0,z1,fl,pick){const W=x1-x0,D=z1-z0,dd=Math.min(13,Math.max(9,Math.min(W,D)/2-1));
  const put=(cx,cz,w,d)=>{const[st,tint]=pick();cBuild(cx,cz,w,d,fl[0]+Math.floor(sr()*(fl[1]-fl[0]+1)),st,tint)};
  for(const side of(D<2*dd+2?[0]:[0,1])){let x=x0;while(x<x1-8){const w=Math.min(x1-x,srr(12,18));if(w<8)break;const d=Math.min(dd,srr(10,13),D);put(x+w/2,side?z1-d/2:z0+d/2,w-.6,d);x+=w}}
  if(D>2*dd+9)for(const side of[0,1]){let z=z0+dd+.6;while(z<z1-dd-8){const w=Math.min(z1-dd-.6-z,srr(12,16));if(w<8)break;const d=Math.min(dd,srr(10,13),W/2);put(side?x1-d/2:x0+d/2,z+w/2,d,w-.6);z+=w}}return dd}
function grid(XL,ZL,xr,zr){for(const z of ZL)for(const[a,b]of gaps(XL,xr[0],xr[1]))hStreet([[a,z],[b,z]],10);for(const x of XL)for(const[a,b]of gaps(ZL,zr[0],zr[1]))hStreet([[x,a],[x,b]],10);for(const x of XL)for(const z of ZL)hPatch(x,z,10)}
function runway(x0,x1,z0,z1,along){const W_=C('#f4f4ef');const o=hRoad.p.length/3;
  for(const[a,c]of[[0,0],[1,0],[0,1],[1,1]]){const x=x0+(x1-x0)*a,z=z0+(z1-z0)*c;hRoad.v(x,SG(x,z)+.06,z,W_,x/10,z/10)}hRoad.i.push(o,o+2,o+1,o+1,o+2,o+3);
  const cx=(x0+x1)/2,cz=(z0+z1)/2;if(along==='x'){line([[x0+40,cz],[x1-40,cz]],0,.9,W_,30,20,.08);line([[x0+3,cz],[x1-3,cz]],13.5,.6,W_,0,0,.08);line([[x0+3,cz],[x1-3,cz]],-13.5,.6,W_,0,0,.08);for(const e of[x0+8,x1-38])for(let k=0;k<6;k++)for(const s of[-1,1])line([[e,cz+s*(2.5+k*1.9)],[e+30,cz+s*(2.5+k*1.9)]],0,.9,W_,0,0,.08)}
  else{line([[cx,z0+40],[cx,z1-40]],0,.9,W_,30,20,.08);line([[cx,z0+3],[cx,z1-3]],13.5,.6,W_,0,0,.08);line([[cx,z0+3],[cx,z1-3]],-13.5,.6,W_,0,0,.08);for(const e of[z0+8,z1-38])for(let k=0;k<6;k++)for(const s of[-1,1])line([[cx+s*(2.5+k*1.9),e],[cx+s*(2.5+k*1.9),e+30]],0,.9,W_,0,0,.08)}}
function apron(x0,x1,z0,z1){const o=hRoad.p.length/3,c=C('#d9d6cf');for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]]){const x=a?x1:x0,z=b?z1:z0;hRoad.v(x,SG(x,z)+.055,z,c,x/10,z/10)}hRoad.i.push(o,o+2,o+1,o+1,o+2,o+3);
  line([[x0+2,(z0+z1)/2],[x1-2,(z0+z1)/2]],0,.25,C('#e8c547'),0,0,.09)}
const corrTex=tex(256,256,(g,w,h)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=8){g.fillStyle='rgba(0,0,0,.18)';g.fillRect(x,0,3,h);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(x+4,0,2,h)}g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=4;g.strokeRect(2,2,w-4,h-4)},true);
const corrMat=new THREE.MeshStandardMaterial({map:corrTex,vertexColors:true,roughness:.6,metalness:.3});

// free-standing apartment blocks around a block (gaps between them, Israeli style), lawn + trees in the middle
function sFill(x0,x1,z0,z1,fl,tints,shop){const dd=srr(11,14),put=(cx,cz,w,d,sh)=>building(cx,cz,w,d,(sh?2:fl[0])+Math.floor(sr()*(fl[1]-fl[0]+1)),sr()<.55?1:0,spick(tints||tintB),{square:true,base:cyBase(cx,cz,w,d),shop:sh});
  for(const s of[0,1]){let x=x0;while(x<x1-12){const w=Math.min(x1-x,srr(15,22));if(w<12)break;const sd=s?1:-1;put(x+w/2,s?z1-dd/2:z0+dd/2,w,dd,shop===sd?[[0,sd]]:undefined);x+=w+srr(shop===sd?.6:4,shop===sd?1.2:8)}}
  for(const s of[0,1]){let z=z0+dd+5;while(z<z1-dd-16){const w=Math.min(z1-dd-5-z,srr(15,20));if(w<12)break;put(s?x1-dd/2:x0+dd/2,z+w/2,dd,w);z+=w+srr(4,8)}}
  const ix0=x0+dd+3,ix1=x1-dd-3,iz0=z0+dd+3,iz1=z1-dd-3;if(ix1-ix0>6&&iz1-iz0>6){lawn2(ix0,ix1,iz0,iz1);for(let k=0;k<4;k++)trees.push([srr(ix0+2,ix1-2),srr(iz0+2,iz1-2),srr(.8,1.2)])}}
const lawn2=(x0,x1,z0,z1)=>{const cx=(x0+x1)/2,cz=(z0+z1)/2;bGrass.top(cx,SG(cx,cz)+.04,cz,x1-x0,z1-z0,WHITE,8)};
// 2-4 residential towers in a park
function sTowers(x0,x1,z0,z1,fl){lawn2(x0,x1,z0,z1);const n=x1-x0>100?3:2;for(let k=0;k<n;k++){const tw=srr(16,20),td=srr(14,18),cx=x0+(x1-x0)*(k+.5)/n,cz=(z0+z1)/2+(k%2?1:-1)*(z1-z0)*.18,f=fl[0]+Math.floor(sr()*(fl[1]-fl[0]+1));
    tower(cx,cz,tw,td,f,{base:cyBase(cx,cz,tw,td),v:sr()<.6?2:1});DOORS.push({x:cx,z:cz,w:tw,d:td,y:SG(cx,cz)+.03,floors:f,style:2,kind:'home'})}
  for(let k=0;k<8;k++)(sr()<.5?palms:trees).push([srr(x0+3,x1-3),sr()<.5?z0+4:z1-4,srr(.8,1.15)])}
function sPark(x0,x1,z0,z1){lawn2(x0,x1,z0,z1);const cx=(x0+x1)/2,cz=(z0+z1)/2,y=SG(cx,cz);bPave.top(cx,y+.06,cz,3.5,z1-z0-4,WHITE,4);bPave.top(cx,y+.065,cz,x1-x0-4,3.5,WHITE,4);
  for(let k=0;k<22;k++)trees.push([srr(x0+4,x1-4),srr(z0+4,z1-4),srr(.8,1.3)]);for(let k=0;k<6;k++)palms.push([cx+srr(-8,8),cz+srr(-8,8),srr(.9,1.1)])}
// a detached house on its lot: plastered walls, red tile hip roof or flat roof with solar heaters, lawn, low garden wall, parked car
function sHouse(cx,cz,pw,pd,fz){const y=cyBase(cx,cz,pw,pd)+.27,w=srr(9,12),d=srr(8.5,10.5),hx=cx+srr(-pw/2+w/2+1,pw/2-w/2-3),front=cz+fz*pd/2,hz=front-fz*(d/2+srr(4,6));
  const tint=sr()<.3?spick(tintJ):spick(tintB),fl=sr()<.8?2:1,h=fl*F;bFac[1].wall(hx,y,hz,w,h,d,tint,TILE,Math.floor(sr()*8)/8,Math.floor(sr()*8)*F,true);
  if(sr()<.35){bPlain.top(hx,y+h+.02,hz,w,d,spick(roofC));for(const[a,b,ww,dd]of[[0,d/2,w,.3],[0,-d/2,w,.3],[w/2,0,.3,d],[-w/2,0,.3,d]])bPlain.box(hx+a,y+h-.1,hz+b,ww,.95,dd,tint);roofKit(hx,y+h,hz,w,d,'home')}
  else{const rh=hipRoof(hx,hz,w,d,y+h,C(spick(['#ffffff','#f3e9e4','#e8ddd2'])),sr()<.25);solar.push([hx+srr(-w*.2,w*.2),y+h+rh*.55,hz-fz*d*.2])}
  bGrass.top(cx,y-.08,cz,pw-.6,pd-.6,WHITE,8);const wc=sr()<.5?C('#e6dcc6'):C('#f2f0ea'),fwz=front-fz*.3;bPlain.box(cx-1.6,y-.12,fwz,pw-4.2,1.1,.25,wc);
  solidBox(hx,hz,w,d,h+3,y);DOORS.push({x:hx,z:hz,w,d,y,floors:fl,style:1,kind:'house',door:[0,fz],ent:false});
  if(sr()<.5)palms.push([cx-pw/2+1.4,front-fz*1.4,1]);else trees.push([cx+pw/2-1.6,cz-fz*pd*.3,srr(.6,.9)]);for(let k=0;k<2;k++)bushes.push([hx+srr(-w/2,w/2),y+.4,hz+fz*(d/2+1),srr(.4,.6)]);
  if(sr()<.7)HPARK.push({x:cx+pw/2-2.4,z:front-fz*3.2,h:fz>0?PI:0})}
function sHouses(x0,x1,z0,z1){const pd=Math.min(30,(z1-z0)/2);for(const fz of[-1,1]){const cz=fz<0?z0+pd/2:z1-pd/2;let n=Math.floor((x1-x0)/24),pw=(x1-x0)/n;for(let k=0;k<n;k++)sHouse(x0+pw*(k+.5),cz,pw-.4,pd-.4,fz)}
  if(z1-z0>2*pd+6)lawn2(x0,x1,z0+pd,z1-pd)}
// a town: street grid + a block type per block
function town(XL,ZL,kind,cut){grid(XL,ZL,[XL[0],XL[XL.length-1]],[ZL[0],ZL[ZL.length-1]]);
  for(let i=0;i<XL.length-1;i++)for(let j=0;j<ZL.length-1;j++){const x0=XL[i]+9,x1=XL[i+1]-9,z0=ZL[j]+9,z1=ZL[j+1]-9;if(cut&&cut(x0,x1,z0,z1))continue;
    let k=kind(i,j,(x0+x1)/2,(z0+z1)/2);if(window.__LITE&&k!=='park'&&k!=='houses'&&(i+j)%2)k='lawn';
    if(k==='mid')sFill(x0,x1,z0,z1,[3,6]);else if(k==='shopN')sFill(x0,x1,z0,z1,[2,4],tintB,-1);else if(k==='shopS')sFill(x0,x1,z0,z1,[2,4],tintB,1);else if(k==='mid2')sFill(x0,x1,z0,z1,[5,9],tintT);else if(k==='tw')sTowers(x0,x1,z0,z1,[14,26]);else if(k==='park')sPark(x0,x1,z0,z1);else if(k==='houses')sHouses(x0,x1,z0,z1);else lawn2(x0,x1,z0,z1)}}
const pickW=(...w)=>{let r=sr();for(const[k,p]of w){r-=p;if(r<=0)return k}return w[0][0]};
// ============================================================ נתניה: towers along the cliff over the sea, a dense centre, כיכר העצמאות
{const XL=[-820,-680,-540,-400,-262],ZL=[-8560,-8400,-8240,-8080,-7920,-7764,-7608,-7450,-7290,-7130,-6970];
  town(XL,ZL,(i,j,cx,cz)=>i===1&&j===5?'park':pickW(['mid',.5],['tw',.3],['mid2',.12],['park',.08]));
  for(let z=-8520;z<-7000;z+=62){if(Math.abs(z+7608)<20)continue;const tw=srr(18,22),f=18+Math.floor(sr()*16),cx=-860;tower(cx,z,tw,tw,f,{base:cyBase(cx,z,tw,tw),v:Math.floor(sr()*4)});DOORS.push({x:cx,z,w:tw,d:tw,y:SG(cx,z)+.03,floors:f,style:2,kind:'home'});palms.push([cx+16,z+18,1])}
  hStreet([[-886,-8560],[-886,-6970]],10);for(let z=-8540;z<-6980;z+=9)palms.push([-895,z,srr(.9,1.1)]);
  CLANES.push([[-820,-7608],[-262,-7608]],[[-540,-8560],[-540,-6970]],[[-886,-8560],[-886,-6970]],[[-820,-7920],[-262,-7920]]);
  CITYZ.push({x0:-960,x1:-200,z0:-8660,z1:-6880,f:(x,z)=>x<-840?'נתניה · טיילת המצוק':Math.abs(z+7690)<90&&x>-700&&x<-540?'נתניה · כיכר העצמאות':'נתניה'})}
// ============================================================ הרצליה: the city east of כביש 2, הרצליה פיתוח villas between the highway and the sea
{const XL=[-180,-60,60,180,290],ZL=[-2280,-2150,-2020,-1890,-1760,-1630,-1500,-1370,-1240];
  town(XL,ZL,(i,j)=>i===3&&j===4?'park':j<2?'houses':pickW(['mid',.62],['tw',.12],['houses',.18],['park',.08]));
  const PX=[-540,-410,-290],PZ=[-2280,-2150,-2020,-1890,-1760,-1630,-1500,-1370,-1240];grid(PX,PZ,[-540,-290],[-2280,-1240]);
  for(let i=0;i<PX.length-1;i++)for(let j=0;j<PZ.length-1;j++)sHouses(PX[i]+9,PX[i+1]-9,PZ[j]+9,PZ[j+1]-9);
  hStreet([[-290,-1700],[-180,-1700]],10);hStreet([[-290,-2280],[-180,-2280]],10);hPatch(-290,-1700,10);hPatch(-180,-1700,10);
  CLANES.push([[-180,-1760],[290,-1760]],[[60,-2280],[60,-1240]],[[-540,-1760],[-290,-1760]],[[-290,-1700],[-180,-1700]]);
  CITYZ.push({x0:-600,x1:340,z0:-2340,z1:-1120,f:(x,z)=>x<-250?'הרצליה פיתוח':'הרצליה'})}
// ============================================================ רעננה: אחוזה (main street, shops), low-rise blocks, houses on the edges, פארק רעננה
{const XL=[740,900,1060,1220,1380,1540,1700,1860],ZL=[-2280,-2120,-1960,-1760,-1600,-1400,-1250];
  town(XL,ZL,(i,j,cx,cz)=>j===2&&i>0&&i<6?'shopS':j===3&&i>0&&i<6&&i!==4?'shopN':i===4&&j===4?'park':i===4&&j===5?'park':i===0||i===6||j===5?'houses':pickW(['mid',.7],['houses',.2],['tw',.1]));
  CLANES.push([[740,-1760],[1860,-1760]],[[1220,-2280],[1220,-1250]],[[740,-2280],[1860,-2280]]);
  CITYZ.push({x0:660,x1:2020,z0:-2330,z1:-1200,f:(x,z)=>Math.abs(z+1760)<24?'רעננה · אחוזה':x>1340&&x<1560&&z>-1620&&z<-1260?'פארק רעננה':'רעננה'})}
// ============================================================ כפר סבא: וייצמן street, mid-rise centre, houses in the east
{const XL=[2600,2760,2920,3080,3240,3400,3560],ZL=[-2280,-2120,-1960,-1760,-1600,-1440,-1280];
  town(XL,ZL,(i,j)=>j===2&&i<4?'shopS':j===3&&i<4&&i!==2?'shopN':i===2&&j===4?'park':i>=4?pickW(['houses',.6],['mid',.4]):pickW(['mid',.62],['mid2',.15],['tw',.13],['houses',.1]));
  CLANES.push([[2600,-1760],[3560,-1760]],[[2920,-2280],[2920,-1280]],[[2600,-1600],[3560,-1600]]);
  CITYZ.push({x0:2520,x1:3640,z0:-2330,z1:-1230,f:(x,z)=>Math.abs(z+1760)<24?'כפר סבא · ויצמן':'כפר סבא'})}
function cityName(x,z){for(const c of CITYZ)if(x>c.x0&&x<c.x1&&z>c.z0&&z<c.z1)return c.f(x,z);return null}
