/* ---------- batches ---------- */
const bFac=[0,1,2,3,4].map(()=>new Batch()),bPlain=new Batch(),bPave=new Batch(),bGrass=new Batch(),bMark=new Batch(),bSign=new Batch(),bLot=new Batch(),bFront=new Batch(),bRail=new Batch(),bGlass=new Batch(),bInt=new Batch(),bTile=new Batch(),bWood=new Batch(),bGlow=new Batch(),bRed=new Batch(),bLum=new Batch(),bShopSign=new Batch(),bAtlas=new Batch(),bLeaf=new Batch();
const WHITE=C('#ffffff'),trees=[],palms=[],lamps=[],solar=[],acs=[],tanks=[],bins=[],benches=[],hydrants=[],dishes=[],bushes=[],umbrellas=[],laundryBal=[],roofs=[];
const F=3.2,TILE=25.6;
const tintB=['#fbf8f0','#f6f2e6','#eff3ef','#f9ecd8','#e9f0f2','#fdf5e8','#f3e6d6','#f4ded0','#e6ece0'].map(C),tintJ=['#eed6a6','#e4ca9a','#f2e2bc','#dfc298'].map(C),tintT=['#ffffff','#d7ecf2','#c4d7e6','#e8e0d0','#cfe6df'].map(C),tintO=['#f2f1ec','#e4e6e6','#efe4d6'].map(C);
const roofC=['#c9c4b6','#b9bfbd','#d2cbba'].map(C),AWN=['#c8483a','#1f7f8c','#e2a544','#4d7d4a','#7a5a9a'].map(C),shade=(c,k)=>c.clone().multiplyScalar(k);
// walls with ground contact shading
const LEDGES=[];Batch.prototype.wall=function(x,y,z,w,h,d,col,tile,ou,ov,ao){{const st_=bFac.indexOf(this);if(st_===0||st_===1||st_===3||st_===4)FAC3.wall(x,y,z,w,h,d,st_)}if(h>5&&bFac.includes(this))LEDGES.push({x,y,z,w,h,d,c:col});
  if(!ao||h<3){this.sides(x,y,z,w,h,d,col,tile,ou,ov);return}
  const k=this.c.length,g=2.4;this.sides(x,y,z,w,g,d,col,tile,ou,ov);
  for(let q=0;q<4;q++)for(const v of[0,1]){const i=k+(q*4+v)*3;this.c[i]*=.62;this.c[i+1]*=.62;this.c[i+2]*=.64}
  this.sides(x,y+g,z,w,h-g,d,col,tile,ou,(ov||0)+g);
};
function roundRect(x,z,w,d,r,seg){const p=[],c=[[w/2-r,d/2-r,0],[-(w/2-r),d/2-r,1],[-(w/2-r),-(d/2-r),2],[w/2-r,-(d/2-r),3]];for(const[cx,cz,q]of c)for(let k=0;k<=seg;k++){const a=(q+k/seg)*PI/2,nx=Math.cos(a),nz=Math.sin(a);p.push({x:x+cx+nx*r,z:z+cz+nz*r,nx,nz})}return p}
const circlePts=(x,z,r,n)=>{const p=[];for(let k=0;k<n;k++){const a=k/n*2*PI;p.push({x:x+Math.cos(a)*r,z:z+Math.sin(a)*r,nx:Math.cos(a),nz:Math.sin(a)})}return p};
Batch.prototype.ring=function(p,y0,y1,col,tile,ou,ov,k0,inward){{const st_=bFac.indexOf(this);if((st_===0||st_===1||st_===4)&&!inward&&tile===TILE)FAC3.ring(p,y0,y1,st_,ov)}
  const b=this.p.length/3,n=p.length,T=tile||1;let u=ou||0;const s=inward?-1:1,v0=(ov||0)/T,v1=((ov||0)+y1-y0)/T;
  for(let k=0;k<=n;k++){const q=p[k%n];if(k){const o=p[k-1];u+=hyp(q.x-o.x,q.z-o.z)/T}
    this.p.push(q.x,y0,q.z,q.x,y1,q.z);this.n.push(q.nx*s,0,q.nz*s,q.nx*s,0,q.nz*s);this.u.push(-u,v0,-u,v1);const a=k0||1;this.c.push(col.r*a,col.g*a,col.b*a,col.r,col.g,col.b)}
  for(let k=0;k<n;k++){const i=b+k*2;if(inward)this.i.push(i,i+2,i+1,i+1,i+2,i+3);else this.i.push(i,i+1,i+2,i+1,i+3,i+2)}
};
Batch.prototype.cap=function(p,y,col,tile,down){const b=this.p.length/3,T=tile||1;let cx=0,cz=0;for(const q of p){cx+=q.x;cz+=q.z}cx/=p.length;cz/=p.length;const ny=down?-1:1;this.p.push(cx,y,cz);this.n.push(0,ny,0);this.u.push(cx/T,-cz/T);this.c.push(col.r,col.g,col.b);for(const q of p){this.p.push(q.x,y,q.z);this.n.push(0,ny,0);this.u.push(q.x/T,-q.z/T);this.c.push(col.r,col.g,col.b)}const n=p.length;for(let k=0;k<n;k++){const a=b+1+k,c=b+1+(k+1)%n;if(down)this.i.push(b,a,c);else this.i.push(b,c,a)}};
Batch.prototype.annulus=function(p,q,y,col){const b=this.p.length/3,n=p.length;for(let k=0;k<n;k++){this.p.push(p[k].x,y,p[k].z,q[k].x,y,q[k].z);this.n.push(0,1,0,0,1,0);this.u.push(0,0,1,0);this.c.push(col.r,col.g,col.b,col.r,col.g,col.b)}for(let k=0;k<n;k++){const i=b+k*2,j=b+((k+1)%n)*2;this.i.push(i,j,i+1,j,j+1,i+1)}};
Batch.prototype.quad2=function(c,r,u,n,uv,col){this.quad(c,r,u,n,uv,col);this.quad(c,[-r[0],-r[1],-r[2]],u,n,[uv[2],uv[1],uv[0],uv[3]],col)};
function roofKit(x,y,z,w,d,kind){
  if(kind==='home'){const s0=solar.length,d0=dishes.length,b0=bushes.length;let pg=false;const k=Math.max(1,Math.floor(w*d/58));for(let q=0;q<k;q++)solar.push([x+srr(-w/2+2,w/2-2),y,z+srr(-d/2+2,d/2-2)]);
    bPlain.box(x+srr(-1,1),y,z+srr(-1,1),3.2,2.5,3.6,C('#e8e4d8'));if(sr()<.6)dishes.push([x+srr(-w/2+1,w/2-1),y,z+srr(-d/2+1,d/2-1),sr()*6]);
    if(pg=sr()<.4){const px=x-w*.25,pz=z+d*.22;for(const a of[-1,1])for(const b of[-1,1])bPlain.box(px+a*1.6,y,pz+b*1.4,.12,2.3,.12,C('#8a6238'));for(let k=-4;k<=4;k++)bPlain.box(px+k*.42,y+2.3,pz,.1,.12,3.4,C('#9a7246'))}
    if(sr()<.5)for(let k=0;k<4;k++)bushes.push([x+srr(-w/2+1,w/2-1),y+.5,z+(sr()<.5?1:-1)*(d/2-.9),srr(.35,.6)]);
    roofs.push({x,y,z,w,d,sol:solar.slice(s0),dish:dishes.slice(d0),bush:bushes.slice(b0),perg:pg});
  }else for(let q=0;q<4;q++)acs.push([x+srr(-w*.3,w*.3),y+.5,z+srr(-d*.3,d*.3),sr()*6,1.7]);
}
function balcony(x,y,z,nx,nz,len,dep,style,tint){FAC3.balcony(x,y,z,nx,nz,len);
  const w=nx?dep:len,d=nx?len:dep,cx=x+nx*dep/2,cz=z+nz*dep/2,rx=nz,rz=-nx;
  if(style===0){const p=roundRect(cx,cz,w,d,Math.min(.55,dep*.45),3);bPlain.ring(p,y,y+1,tint);bPlain.cap(p,y,shade(tint,.75),1,true);const q=roundRect(cx,cz,w-.22,d-.22,Math.min(.45,dep*.4),3);bPlain.ring(q,y+.16,y+1,shade(tint,.85),1,0,0,1,true);bPlain.annulus(q,p,y+1,tint);bPlain.cap(q,y+.16,C('#c9bfa8'))}
  else{bPlain.box(cx,y,cz,w,.17,d,tint,true);const uv=[0,0,len,1];bRail.quad2([x+nx*(dep-.06),y+.66,z+nz*(dep-.06)],[rx*len/2,0,rz*len/2],[0,.5,0],[nx,0,nz],uv,WHITE);for(const s of[-1,1])bRail.quad2([cx+rx*s*(len/2-.04),y+.66,cz+rz*s*(len/2-.04)],[nx*dep/2,0,nz*dep/2],[0,.5,0],[rx*s,0,rz*s],[0,0,dep,1],WHITE)}
  // glass door behind, plants, laundry
  bPlain.quad([x+nx*.03,y+1.25,z+nz*.03],[rx*len*.3,0,rz*len*.3],[0,1.1,0],[nx,0,nz],[0,0,1,1],C('#33505c'));
  if(sr()<.45)bushes.push([x+nx*(dep-.3)+rx*len*.3,y+.95,z+nz*(dep-.3)+rz*len*.3,srr(.28,.42)]);
  if(sr()<.3){const cs=[0,1,2].map(()=>spick(['#e8e4da','#d9483b','#3f86a8','#e8b23f','#7aa56a']));laundryBal.push([x,y,z,nx,nz,len,dep,cs,style])}
  if(sr()<.22){const a=spick(AWN);bPlain.quad2([x+nx*dep*.5,y+2.45,z+nz*dep*.5],[rx*len/2,0,rz*len/2],[nx*dep*.5,-.28,nz*dep*.5],[nx*.4,.9,nz*.4],[0,0,1,1],a)}
}
function shopStrip(x,z,w,d,y,sides){
  for(const s of sides){const[nx,nz]=s,wl=nx?d:w,rx=nz,rz=-nx,n=Math.max(1,Math.floor((wl-1.6)/4.9)),st=(wl-1.2)/n;
    for(let k=0;k<n;k++){const pos=-wl/2+.6+st*(k+.5),cx=x+nx*w/2+rx*pos,cz=z+nz*d/2+rz*pos,h=st*.44,v=Math.floor(sr()*3.6);FAC3.shop(cx+nx*.06,y+.06,cz+nz*.06,nx,nz,h*2);
      bFront.quad([cx+nx*.05,y+1.42,cz+nz*.05],[rx*h,0,rz*h],[0,1.36,0],[nx,0,nz],frontUV(Math.min(3,v)),WHITE);
      const j=w2=>[cx+nx*.1+rx*w2,0,cz+nz*.1+rz*w2];for(const e of[-1,1]){const q=j(e*st*.48);bPlain.box(q[0],y,q[2],nx?.28:.24,3.5,nx?.24:.28,C('#d8d3c6'))}
      bSign.quad([cx+nx*.24,y+3.12,cz+nz*.24],[rx*h,0,rz*h],[0,.36,0],[nx,0,nz],signUV(Math.floor(sr()*20)),WHITE);
      bPlain.box(cx+nx*.1,y+2.72,cz+nz*.1,nx?.22:h*2,.78,nx?h*2:.22,C('#3a4449'));
      const a=spick(AWN),stripes=6;if(v<3)for(let q=0;q<stripes;q++){const o=(q-stripes/2+.5)*h*2/stripes,col=q%2?a:C('#f3efe4');bPlain.quad2([cx+nx*.82+rx*o,y+2.5,cz+nz*.82+rz*o],[rx*h/stripes,0,rz*h/stripes],[-nx*.66,.22,-nz*.66],[nx*.3,.95,nz*.3],[0,0,1,1],col)}
    }}
}
function entrance(x,z,w,d,y,nx,nz){const rx=nz,rz=-nx,cx=x+nx*(w/2+.04),cz=z+nz*(d/2+.04);bPlain.quad([cx,y+1.25,cz],[rx*.95,0,rz*.95],[0,1.25,0],[nx,0,nz],[0,0,1,1],C('#4a3524'));bPlain.quad([cx+nx*.02,y+1.35,cz+nz*.02],[rx*.6,0,rz*.6],[0,.95,0],[nx,0,nz],[0,0,1,1],C('#7fa0a8'));bPlain.box(cx+nx*.6,y+2.65,cz+nz*.6,nx?1.3:2.6,.16,nx?2.6:1.3,C('#e6e1d4'),true);bPlain.box(cx+nx*.4,y,cz+nz*.4,nx?.8:2.4,.1,nx?2.4:.8,C('#bdb7a8'))}
/*@include src/facade3d.js*/

