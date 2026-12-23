/* ---------- geometry batching ---------- */
class Batch{
  constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.i=[]}
  quad(c,r,up,n,uv,col){
    const b=this.p.length/3,s=[[-1,-1],[1,-1],[1,1],[-1,1]];
    for(let k=0;k<4;k++){const[a,e]=s[k];this.p.push(c[0]+r[0]*a+up[0]*e,c[1]+r[1]*a+up[1]*e,c[2]+r[2]*a+up[2]*e);this.n.push(n[0],n[1],n[2]);this.c.push(col.r,col.g,col.b)}
    this.u.push(uv[0],uv[1],uv[2],uv[1],uv[2],uv[3],uv[0],uv[3]);this.i.push(b,b+1,b+2,b,b+2,b+3);
  }
  sides(x,y,z,w,h,d,col,tile,ou,ov){
    const y2=y+h/2,T=tile||1,o=ou||0,v=ov||0,v0=v/T,v1=(v+h)/T;
    this.quad([x,y2,z+d/2],[w/2,0,0],[0,h/2,0],[0,0,1],[o,v0,o+w/T,v1],col);
    this.quad([x,y2,z-d/2],[-w/2,0,0],[0,h/2,0],[0,0,-1],[o,v0,o+w/T,v1],col);
    this.quad([x+w/2,y2,z],[0,0,-d/2],[0,h/2,0],[1,0,0],[o,v0,o+d/T,v1],col);
    this.quad([x-w/2,y2,z],[0,0,d/2],[0,h/2,0],[-1,0,0],[o,v0,o+d/T,v1],col);
  }
  top(x,y,z,w,d,col,tile){const T=tile||1;this.quad([x,y,z],[w/2,0,0],[0,0,-d/2],[0,1,0],[(x-w/2)/T,-(z+d/2)/T,(x+w/2)/T,-(z-d/2)/T],col)}
  box(x,y,z,w,h,d,col,bottom){this.sides(x,y,z,w,h,d,col);this.top(x,y+h,z,w,d,col);if(bottom)this.quad([x,y,z],[w/2,0,0],[0,0,d/2],[0,-1,0],[0,0,1,1],col)}
  geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setIndex(this.i);if(window.__LITE&&this.p.length>30000){this.p=[];this.n=[];this.u=[];this.c=[];this.i=[]}return g}
}
let MPARTS=new WeakMap();// v150: geometry -> its parts, for the simpler levels of instanced props (lodinst.js); dropped after chunks.js
function merge(list){ // [{g,m,c}]
  const P_=[],N_=[],C_=[],I_=[];const v=new THREE.Vector3(),nm=new THREE.Matrix3();
  for(const it of list){
    const g=it.g,pa=g.attributes.position,na=g.attributes.normal,b=P_.length/3,m=it.m||new THREE.Matrix4();nm.getNormalMatrix(m);const c=it.c||new THREE.Color(1,1,1);
    for(let k=0;k<pa.count;k++){v.fromBufferAttribute(pa,k).applyMatrix4(m);P_.push(v.x,v.y,v.z);v.fromBufferAttribute(na,k).applyMatrix3(nm).normalize();N_.push(v.x,v.y,v.z);C_.push(c.r,c.g,c.b)}
    if(g.index)for(let k=0;k<g.index.count;k++)I_.push(b+g.index.getX(k));else for(let k=0;k<pa.count;k++)I_.push(b+k);
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P_,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N_,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C_,3));g.setIndex(I_);if(MPARTS&&list.length<=160)MPARTS.set(g,list);return g;
}
const T_=(x,y,z)=>new THREE.Matrix4().makeTranslation(x,y,z);
const TR=(x,y,z,rx,ry,rz,sx,sy,sz)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0)),new THREE.Vector3(sx||1,sy||1,sz||1));
function tex(w,h,draw,repeat){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;if(repeat)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t}



