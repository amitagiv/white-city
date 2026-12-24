/* ---------- static collision ---------- */
const CELL=32,cells=new Map(),boxes=[];
const ck=(a,b)=>(a+64)*512+(b+64);
function put(o,x0,x1,z0,z1){for(let a=Math.floor(x0/CELL);a<=Math.floor(x1/CELL);a++)for(let b=Math.floor(z0/CELL);b<=Math.floor(z1/CELL);b++){const k=ck(a,b);let c=cells.get(k);if(!c)cells.set(k,c={b:[],c:[]});(o.r!==undefined?c.c:c.b).push(o)}}
function solidBox(x,z,w,d,h,y0,glass){const b={x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,h,y0:y0||0,glass:!!glass};boxes.push(b);put(b,b.x0,b.x1,b.z0,b.z1);return b}
function solidCirc(x,z,r,h){put({x,z,r,h},x-r,x+r,z-r,z+r)}
const PO={x:0,z:0,nx:0,nz:0,hit:false,q:null};// q = the last solid that was touched
function pushOut(x,z,r,y){
  PO.x=x;PO.z=z;PO.nx=PO.nz=0;PO.hit=false;PO.q=null;
  const a0=Math.floor((x-r)/CELL),a1=Math.floor((x+r)/CELL),b0=Math.floor((z-r)/CELL),b1=Math.floor((z+r)/CELL);
  for(let a=a0;a<=a1;a++)for(let b=b0;b<=b1;b++){
    const c=cells.get(ck(a,b));if(!c)continue;
    if(c.o)for(const q of c.o){if(q.off||y>=q.h||y+1.5<q.y0)continue;const rx=PO.x-q.cx,rz=PO.z-q.cz,lx=rx*q.ca+rz*q.sa,lz=-rx*q.sa+rz*q.ca,qx=clamp(lx,-q.hw,q.hw),qz=clamp(lz,-q.hd,q.hd),ddx=lx-qx,ddz=lz-qz,d2=ddx*ddx+ddz*ddz;if(d2>=r*r)continue;
      let nx,nz,p;if(d2>1e-8){const d=Math.sqrt(d2);nx=ddx/d;nz=ddz/d;p=r-d}else{const l=lx+q.hw,ri=q.hw-lx,t=lz+q.hd,bt=q.hd-lz,m=Math.min(l,ri,t,bt);nx=m===l?-1:m===ri?1:0;nz=nx?0:m===t?-1:1;p=m+r}
      const wx=nx*q.ca-nz*q.sa,wz=nx*q.sa+nz*q.ca;PO.x+=wx*p;PO.z+=wz*p;PO.nx+=wx;PO.nz+=wz;PO.hit=true;PO.q=q}
    for(const q of c.b){
      if(y>=q.h||y+1.5<q.y0)continue;
      const cx=clamp(PO.x,q.x0,q.x1),cz=clamp(PO.z,q.z0,q.z1),dx=PO.x-cx,dz=PO.z-cz,d2=dx*dx+dz*dz;
      if(d2>=r*r)continue;
      let nx,nz,p;
      if(d2>1e-8){const d=Math.sqrt(d2);nx=dx/d;nz=dz/d;p=r-d}
      else{const l=PO.x-q.x0,ri=q.x1-PO.x,t=PO.z-q.z0,bt=q.z1-PO.z,m=Math.min(l,ri,t,bt);nx=m===l?-1:m===ri?1:0;nz=nx?0:m===t?-1:1;p=m+r}
      PO.x+=nx*p;PO.z+=nz*p;PO.nx+=nx;PO.nz+=nz;PO.hit=true;PO.q=q;
    }
    for(const q of c.c){
      if(y>=q.h||q.off)continue;
      const dx=PO.x-q.x,dz=PO.z-q.z,R=r+q.r,d2=dx*dx+dz*dz;if(d2>=R*R)continue;
      const d=Math.sqrt(d2)||.001,nx=dx/d,nz=dz/d;PO.x+=nx*(R-d);PO.z+=nz*(R-d);PO.nx+=nx;PO.nz+=nz;PO.hit=true;PO.q=q;
    }
  }
  if(PO.hit){const l=hyp(PO.nx,PO.nz);if(l>1e-6){PO.nx/=l;PO.nz/=l}}
  return PO;
}
function rayBoxes(ox,oy,oz,dx,dy,dz,max,solidGlass){
  let best=max;
  for(const b of boxes){if(b.glass&&!solidGlass)continue;
    let t0=0,t1=best,a,c;
    if(Math.abs(dx)<1e-9){if(ox<b.x0||ox>b.x1)continue}else{a=(b.x0-ox)/dx;c=(b.x1-ox)/dx;if(a>c){const s=a;a=c;c=s}if(a>t0)t0=a;if(c<t1)t1=c;if(t0>t1)continue}
    if(Math.abs(dz)<1e-9){if(oz<b.z0||oz>b.z1)continue}else{a=(b.z0-oz)/dz;c=(b.z1-oz)/dz;if(a>c){const s=a;a=c;c=s}if(a>t0)t0=a;if(c<t1)t1=c;if(t0>t1)continue}
    if(Math.abs(dy)<1e-9){if(oy<b.y0||oy>b.h)continue}else{a=(b.y0-oy)/dy;c=(b.h-oy)/dy;if(a>c){const s=a;a=c;c=s}if(a>t0)t0=a;if(c<t1)t1=c;if(t0>t1)continue}
    if(t0<best)best=t0;
  }
  if(window.__EYC)best=__EYC.ray(ox,oy,oz,dx,dy,dz,best);
  return best;
}
function los(ax,ay,az,bx,by,bz){const dx=bx-ax,dy=by-ay,dz=bz-az,d=hyp(dx,dy,dz);if(d<.01)return true;return rayBoxes(ax,ay,az,dx/d,dy/d,dz/d,d)>=d-.01}

