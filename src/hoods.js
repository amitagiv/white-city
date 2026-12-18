/* ---------- new neighbourhoods on the coastal plain north and south of the airport:
   רמת גן (towers and mid-rise), פתח תקווה (1950s-60s שיכונים), סביון (villas with red tile roofs, gardens and pools), מודיעין (rows of cottages) ---------- */
const HSEG=[],HPARK=[],HBLK=[];
const HX=[476,556,636,716,796,866],HZN=[-680,-600,-520,-440],HZS=[440,520,600,680];
const hRoofTex=tex(256,256,(g,w,h)=>{g.fillStyle='#9a3b25';g.fillRect(0,0,w,h);for(let r=0;r<8;r++)for(let k=0;k<8;k++){const x=k*32+(r%2)*16,y=r*32,v=Math.random();
    const gr=g.createLinearGradient(0,y,0,y+32);gr.addColorStop(0,`rgb(${178+v*30|0},${72+v*20|0},${44+v*14|0})`);gr.addColorStop(1,`rgb(${120+v*20|0},${44+v*12|0},${28+v*10|0})`);g.fillStyle=gr;g.beginPath();g.ellipse(x+16,y+18,15,17,0,0,PI);g.lineTo(x+1,y);g.lineTo(x+31,y);g.fill()}
  for(let i=0;i<500;i++){g.fillStyle=`rgba(${Math.random()<.5?40:230},${Math.random()<.5?30:200},20,${Math.random()*.08})`;g.fillRect(Math.random()*w,Math.random()*h,4,4)}},true);
const hRoofMat=weather(new THREE.MeshStandardMaterial({map:hRoofTex,vertexColors:true,roughness:.72,side:THREE.DoubleSide}),3);
const hRoof=new GB(),hWalk=new GB(),hPool=new GB(),hRoad=new GB();
const HWH=C('#ffffff');
// a quad with UVs projected on its own plane (u along a->b, v along a->d), world scale s metres per tile
function pq(G,a,b,c,d,col,s){const U=b.clone().sub(a).normalize(),Vv=d.clone().sub(a);Vv.sub(U.clone().multiplyScalar(Vv.dot(U))).normalize();const o=G.p.length/3;
  for(const p of[a,b,c,d]){const r=p.clone().sub(a);G.v(p.x,p.y,p.z,col,r.dot(U)/s,r.dot(Vv)/s)}G.i.push(o,o+1,o+2,o,o+2,o+3)}
function ptri(G,a,b,c,col,s){const U=b.clone().sub(a).normalize(),Vv=c.clone().sub(a);Vv.sub(U.clone().multiplyScalar(Vv.dot(U))).normalize();const o=G.p.length/3;
  for(const p of[a,b,c]){const r=p.clone().sub(a);G.v(p.x,p.y,p.z,col,r.dot(U)/s,r.dot(Vv)/s)}G.i.push(o,o+1,o+2)}
// hip roof (or gable when gable=true) over a w x d footprint at height y
function hipRoof(x,z,w,d,y,col,gable){const o=.55,W=w/2+o,D=d/2+o,alongX=w>=d,rh=(alongX?d:w)*.33,r=alongX?Math.max(0,W-(gable?0:D)):Math.max(0,D-(gable?0:W)),Y=y+rh,V=(a,b,c)=>V3(a,b,c);
  const c1=V(x-W,y,z-D),c2=V(x+W,y,z-D),c3=V(x+W,y,z+D),c4=V(x-W,y,z+D);
  if(alongX){const r1=V(x-(gable?W:r),Y,z),r2=V(x+(gable?W:r),Y,z);pq(hRoof,c1,c2,r2,r1,col,1.6);pq(hRoof,c3,c4,r1,r2,col,1.6);if(gable){ptri(hRoof,c4,c1,r1,C('#f1ece2'),1.6);ptri(hRoof,c2,c3,r2,C('#f1ece2'),1.6)}else{ptri(hRoof,c4,c1,r1,col,1.6);ptri(hRoof,c2,c3,r2,col,1.6)}}
  else{const r1=V(x,Y,z-(gable?D:r)),r2=V(x,Y,z+(gable?D:r));pq(hRoof,c2,c3,r2,r1,col,1.6);pq(hRoof,c4,c1,r1,r2,col,1.6);if(gable){ptri(hRoof,c1,c2,r1,C('#f1ece2'),1.6);ptri(hRoof,c3,c4,r2,C('#f1ece2'),1.6)}else{ptri(hRoof,c1,c2,r1,col,1.6);ptri(hRoof,c3,c4,r2,col,1.6)}}
  return rh}
// streets: a grid per side, with gaps at the crossings filled by square patches (nothing overlaps, so nothing flickers)
function hStreet(P,w){const o=hRoad.p.length/3;const[a,b]=P,dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),nx=-dz/l,nz=dx/l;
  for(const p of[a,b])for(const s of[-1,1]){const x=p[0]+nx*s*w/2,z=p[1]+nz*s*w/2;hRoad.v(x,SG(x,z)+.05,z,HWH,x/10,z/10)}hRoad.i.push(o,o+2,o+1,o+1,o+2,o+3);
  line(P,0,.12,HWH,3,5);for(const s of[-1,1]){const P2=[[a[0]+dx/l*3,a[1]+dz/l*3],[b[0]-dx/l*3,b[1]-dz/l*3]];if(l>8){const ox=nx*s*6.5,oz=nz*s*6.5;
      const q=hWalk.p.length/3;for(const p of P2)for(const e of[-1.5,1.5]){const x=p[0]+ox+nx*e,z=p[1]+oz+nz*e;hWalk.v(x,SG(x,z)+.045,z,HWH,x/2.5,z/2.5)}hWalk.i.push(q,q+2,q+1,q+1,q+2,q+3);
      HSEG.push({s:[P2[0][0]+ox,P2[0][1]+oz,P2[1][0]+ox,P2[1][1]+oz],w:1,L:Math.hypot(P2[1][0]-P2[0][0],P2[1][1]-P2[0][1])})}}}
function hPatch(x,z,s){const o=hRoad.p.length/3;for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])hRoad.v(x+a*s/2,SG(x,z)+.05,z+b*s/2,HWH,(x+a*s/2)/10,(z+b*s/2)/10);hRoad.i.push(o,o+2,o+1,o+1,o+2,o+3)}
function gaps(L,a0,a1){const o=[];let a=a0;for(const c of L){if(c-5<=a0||c+5>=a1)continue;o.push([a,c-5]);a=c+5}o.push([a,a1]);return o}
for(const side of[-1,1]){const ZL=side<0?HZN:HZS,zEnd=side<0?-735:735,zIn=side<0?-395:395;
  for(const z of ZL)for(const[a,b]of gaps(HX,380,878))hStreet([[a,z],[b,z]],10);
  for(const x of HX){const zs=x===476?(side<0?[-735,-150]:[350,735]):(side<0?[-735,-445]:[445,735]);const lines=ZL.slice();for(const[a,b]of gaps(lines.map(v=>v),Math.min(...zs),Math.max(...zs)))hStreet([[x,a],[x,b]],10);
    for(const z of ZL)hPatch(x,z,10)}}
// a strip of buildings around the edge of a block (perimeter), centre left for courtyards / towers
function hFill(x0,x1,z0,z1,fl,pick){const W=x1-x0,D=z1-z0,dd=Math.min(13,Math.max(9,Math.min(W,D)/2-1));
  const put=(cx,cz,w,d)=>{const[st,tint]=pick();building(cx,cz,w,d,fl[0]+Math.floor(sr()*(fl[1]-fl[0]+1)),st,tint,{square:true})};
  for(const side of(D<2*dd+2?[0]:[0,1])){let x=x0;while(x<x1-8){const w=Math.min(x1-x,srr(12,18));if(w<8)break;const d=Math.min(dd,srr(10,13),D);put(x+w/2,side?z1-d/2:z0+d/2,w-.6,d);x+=w}}
  if(D>2*dd+9)for(const side of[0,1]){let z=z0+dd+.6;while(z<z1-dd-8){const w=Math.min(z1-dd-.6-z,srr(12,16));if(w<8)break;const d=Math.min(dd,srr(10,13),W/2);put(side?x1-d/2:x0+d/2,z+w/2,d,w-.6);z+=w}}
  return dd}
const lawn=(x0,x1,z0,z1)=>{if(x1-x0>1&&z1-z0>1)bGrass.top((x0+x1)/2,.17,(z0+z1)/2,x1-x0,z1-z0,WHITE,8)};
// ---- a villa: plastered or stone walls with shuttered windows, red tile hip roof (or a modern flat roof with solar heaters), garden wall, lawn, driveway, pool, palms
function villa(cx,cz,pw,pd,face){const[,fz]=face,front=cz+fz*pd/2,y=.15;
  const w=srr(10,13),d=srr(9,11),hx=cx+srr(-pw/2+w/2+1,pw/2-w/2-4),hz=front-fz*(d/2+srr(4.5,6.5));const tint=sr()<.25?spick(tintJ):spick(tintB);const flat=sr()<.32;const fl=sr()<.85?2:1,h=fl*F;
  bFac[1].wall(hx,y,hz,w,h,d,tint,TILE,Math.floor(sr()*8)/8,Math.floor(sr()*8)*F,true);
  if(flat){bPlain.top(hx,y+h+.02,hz,w,d,spick(roofC));for(const[a,b,ww,dd]of[[0,d/2,w,.3],[0,-d/2,w,.3],[w/2,0,.3,d],[-w/2,0,.3,d]])bPlain.box(hx+a,y+h-.1,hz+b,ww,.95,dd,tint);roofKit(hx,y+h,hz,w,d,'home');
    bWood.box(hx,y+1.2,hz+fz*(d/2+.02),w*.5,1.9,.06,WHITE)}
  else{const rh=hipRoof(hx,hz,w,d,y+h,C(spick(['#ffffff','#f3e9e4','#e8ddd2'])),sr()<.25);solar.push([hx+srr(-w*.2,w*.2),y+h+rh*.55,hz-fz*d*.2])}
  // balcony over the entrance, pergola at the back
  if(fl>1)bPlain.box(hx+w*.18,y+F-.08,hz+fz*(d/2+.8),w*.45,.18,1.6,tint,true);
  for(const a of[-1,1])bPlain.box(hx+a*2.2,y,hz-fz*(d/2+2.6),.15,2.5,.15,C('#7a5534'));bPlain.box(hx,y+2.5,hz-fz*(d/2+2.6),4.6,.14,.14,C('#8a6238'));for(let k=-5;k<=5;k++)bPlain.box(hx+k*.42,y+2.62,hz-fz*(d/2+1.6),.08,.1,2.4,C('#9a7246'));
  // garden: lawn, hedge/stone wall with a gate and a driveway, a pool behind the house
  const x0=cx-pw/2+.3,x1=cx+pw/2-.3,z0=cz-pd/2+.3,z1=cz+pd/2-.3,wallC=sr()<.5?C('#e6dcc6'):C('#f2f0ea');
  lawn(x0,x1,z0,z1);const gx=cx+pw/2-3.2,gz=front-fz*.3;bPave.top(gx,.19,(front+hz)/2+fz*0,4,Math.abs(front-hz)+d*.2,WHITE,4);
  const wh=1.25,fwz=fz>0?z1:z0,bwz=fz>0?z0:z1;bPlain.box(cx,.15,bwz,pw,wh,.25,wallC);bPlain.box(x0,.15,cz,.25,wh,pd,wallC);bPlain.box(x1,.15,cz,.25,wh,pd,wallC);
  for(const[a,b]of[[x0,hx-.7],[hx+.7,gx-2],[gx+2,x1]])if(b-a>.1)bPlain.box((a+b)/2,.15,fwz,b-a,wh,.25,wallC);
  bWood.box(hx,.15,fwz,1.3,1.3,.1,WHITE);bPlain.box(gx,.15,fwz,3.8,1.4,.08,C('#2f3337'));
  if(sr()<.55){const px=hx+srr(-1.5,1.5),pz=hz-fz*(d/2+7.6),pl=Math.min(8,pw-4),pdp=3.6;if(Math.abs(pz-cz)<pd/2-2.5){bTile.top(px,.2,pz,pl+1.6,pdp+1.6,C('#e8e4da'),2);const o=hPool.p.length/3;for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])hPool.v(px+a*pl/2,.22,pz+b*pdp/2,HWH,a,b);hPool.i.push(o,o+2,o+1,o+1,o+2,o+3)}}
  palms.push([x0+1.2,front-fz*1.4,1]);if(sr()<.6)trees.push([x1-1.5,cz-fz*pd*.3,srr(.6,.85)]);for(let k=0;k<3;k++)bushes.push([hx+srr(-w/2,w/2),.6,hz+fz*(d/2+1),srr(.4,.6)]);
  solidBox(hx,hz,w,d,y+h+3);for(const[bx,bz,bw,bd]of[[cx,z0,pw,.25],[cx,z1,pw,.25],[x0,cz,.25,pd],[x1,cz,.25,pd]]){if(bz===(fz>0?z1:z0)){solidBox(x0+(hx-.7-x0)/2,bz,hx-.7-x0,.25,1.4);solidBox((hx+.7+gx-2)/2,bz,gx-2-hx-.7,.25,1.4);solidBox((gx+2+x1)/2,bz,x1-gx-2,.25,1.4)}else solidBox(bx,bz,bw,bd,1.4)}
  DOORS.push({x:hx,z:hz,w,d,y,floors:fl,style:1,kind:'house',door:[0,fz],ent:false});
  if(sr()<.8)HPARK.push({x:gx,z:front-fz*3.2,h:fz>0?PI:0})}
// ---- a row of attached cottages, each with its own gable, front garden and gate
function cottages(xa,xb,zf,face,d){const fz=face,uw=7.6,n=Math.floor((xb-xa)/uw);if(n<2)return;const y=.15,h=2*F,z=zf-fz*(4+d/2),cols=['#9a3b25','#8a3423','#a6492c','#7c2f20'];
  const x0=xa+((xb-xa)-n*uw)/2;for(let k=0;k<n;k++){const ux=x0+uw*(k+.5),tint=spick(tintB);bFac[1].wall(ux,y,z,uw,h,d,tint,TILE,Math.floor(sr()*8)/8,0,true);
    const rc=C(spick(['#ffffff','#f6ebe6','#ece1d6']));hipRoof(ux,z,uw-.6,d,y+h,rc,true);solar.push([ux,y+h+1.2,z-fz*d*.25]);
    lawn(ux-uw/2+.2,ux+uw/2-.2,Math.min(zf,z+fz*d/2),Math.max(zf,z+fz*d/2));bPlain.box(ux-uw/2+.1,.15,zf-fz*2,.18,1.0,4,C('#ece6da'));for(const[a,b]of[[ux-uw/2,ux-.65],[ux+.65,ux+uw/2]])bPlain.box((a+b)/2,.15,zf-fz*.1,b-a,1.0,.2,C('#ece6da'));bWood.box(ux,.15,zf-fz*.1,1.2,1.1,.08,WHITE);
    if(sr()<.5)bushes.push([ux-1.5,.6,zf-fz*2,srr(.4,.6)]);DOORS.push({x:ux,z,w:uw,d,y,floors:2,style:1,kind:'house',door:[0,fz],ent:false})}
  solidBox((xa+xb)/2,z,n*uw,d,y+h+3)}
// ---- the blocks
const XB2=[[382,468],[484,548],[564,628],[644,708],[724,788],[804,858]];
const ZB2N=[[-733,-688],[-672,-608],[-592,-528],[-512,-448],[-432,-400]],ZB2S=[[400,432],[448,512],[528,592],[608,672],[688,733]];
const midPick=()=>[sr()<.55?0:sr()<.7?1:4,sr()<.2?spick(tintO):spick(tintB)];
for(const side of[-1,1])for(const[x0,x1]of XB2)for(const[z0,z1]of(side<0?ZB2N:ZB2S)){const name=side<0?(x0<636?'רמת גן':'פתח תקווה'):(x0<636?'סביון':'מודיעין');HBLK.push({x0,x1,z0,z1,name});
  const cx=(x0+x1)/2,cz=(z0+z1)/2,W=x1-x0,D=z1-z0;
  if(name==='רמת גן'){const dd=hFill(x0,x1,z0,z1,[5,9],midPick);if(W-2*dd>20&&D-2*dd>20){const tw=Math.min(22,W-2*dd-6),fl=14+Math.floor(sr()*18);tower(cx,cz,tw,tw*srr(.8,1),fl,{});DOORS.push({x:cx,z:cz,w:tw,d:tw,y:.15,floors:fl,style:2,kind:sr()<.5?'home':'office'});lawn(x0+dd+.5,x1-dd-.5,z0+dd+.5,z1-dd-.5)}}
  else if(name==='פתח תקווה'){const rows=D>40?[z0+6.5,cz,z1-6.5]:[cz];for(const rz of rows){const L=W-4;if(L>44){for(const s of[-1,1])building(cx+s*(L/4+1),rz,L/2-2,11,3+Math.floor(sr()*2),1,spick(tintB),{square:true})}else building(cx,rz,L,11,3+Math.floor(sr()*2),1,spick(tintB),{square:true})}
    if(rows.length>1){lawn(x0,x1,z0+12.5,cz-6);lawn(x0,x1,cz+6,z1-12.5);for(let k=0;k<6;k++){trees.push([x0+4+sr()*(W-8),z0+14+sr()*(cz-z0-21),srr(.8,1.2)]);trees.push([x0+4+sr()*(W-8),cz+7+sr()*(z1-cz-21),srr(.8,1.2)])}}}
  else if(name==='סביון'){const n=Math.max(2,Math.floor(W/16)),pw=W/n;for(let k=0;k<n;k++){const px=x0+pw*(k+.5);if(D>40){villa(px,z0+D/4,pw,D/2,[0,-1]);villa(px,z1-D/4,pw,D/2,[0,1])}else villa(px,cz,pw,D,[0,side<0?1:(z0<420?1:-1)])}}
  else{if(D>40){cottages(x0,x1,z0,-1,10);cottages(x0,x1,z1,1,10);lawn(x0,x1,z0+16,z1-16);for(let k=0;k<5;k++)trees.push([x0+4+sr()*(W-8),cz+srr(-6,6),srr(.8,1.1)])}else cottages(x0,x1,z1,1,10)}}
/*@include src/cities.js*/
mesh(hRoad.geo(),roadMat,false);
{const m=new THREE.Mesh(hWalk.geo(),weather(vc({map:gPave.map,normalMap:gPave.normalMap,roughness:.9,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1}),1));m.receiveShadow=true;scene.add(m)}
{const m=new THREE.Mesh(hRoof.geo(),hRoofMat);m.castShadow=m.receiveShadow=true;scene.add(m)}
{const m=new THREE.Mesh(hPool.geo(),new THREE.MeshStandardMaterial({color:C('#3fa8cf'),roughness:.04,metalness:.25,envMapIntensity:1.6}));scene.add(m)}
for(const G of[hRoof,hWalk,hPool,hRoad]){G.p=[];G.c=[];G.u=[];G.i=[]}
function hoodName(x,z){if(z>-398&&z<398)return null;for(const b of HBLK)if(x>b.x0-12&&x<b.x1+12&&z>b.z0-12&&z<b.z1+12)return b.name;if(x>380&&x<880)return z<0?(x<636?'רמת גן':'פתח תקווה'):(x<636?'סביון':'מודיעין');return null}
