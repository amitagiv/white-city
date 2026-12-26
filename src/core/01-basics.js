/* ---------- basics ---------- */
// v114: every InstancedMesh carries a white per-instance colour. three r128 does not rebuild a program when only "has instance colour" changes,
// so the shared shadow-depth / AO override programs broke when coloured and plain instanced meshes were drawn in turn (null attribute errors).
if(!THREE.InstancedMesh.__wc114){const IM0=THREE.InstancedMesh;THREE.InstancedMesh=class extends IM0{constructor(g,m,n){super(g,m,n);if(!this.instanceColor)this.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1,n)*3).fill(1),3)}};THREE.InstancedMesh.__wc114=1}
// v163: what the player set in the Tab panel (perfmenu.js): vd view distance, det detail distance, tree, grass, refl, rain, fps (0 = no limit), man = the player chose, the governor keeps its hands off
const Q_=window.__Q={vd:1,det:1,tree:1,grass:1,refl:1,rain:1,mb:1,eye:1,fps:0,man:0};
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, rnd=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)], hyp=Math.hypot, PI=Math.PI;
const wrap=a=>{a%=2*PI;return a>PI?a-2*PI:a<-PI?a+2*PI:a};
const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const C=h=>new THREE.Color(h).convertSRGBToLinear();
let seed=4711;const sr=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const srr=(a,b)=>a+sr()*(b-a), spick=a=>a[Math.floor(sr()*a.length)];
// v150: positions are recalculated only for things that moved. three composed the matrix of every object (about 18,000) on every pass of every frame.
{const P=THREE.Object3D.prototype;P.updateMatrixWorld=function(force){
  if(this._st&&!force){const p=this.position;if(p.x===0&&p.y===0&&p.z===0)return;this._st=false}// town meshes: built in place, never move
  if(this.matrixAutoUpdate){if(this.isBone)this.updateMatrix();else{const p=this.position,q=this.quaternion,s=this.scale;let k=this._mk;
    if(!k||k[0]!==p.x||k[1]!==p.y||k[2]!==p.z||k[3]!==q._x||k[4]!==q._y||k[5]!==q._z||k[6]!==q._w||k[7]!==s.x||k[8]!==s.y||k[9]!==s.z){if(!k)k=this._mk=new Float64Array(10);k[0]=p.x;k[1]=p.y;k[2]=p.z;k[3]=q._x;k[4]=q._y;k[5]=q._z;k[6]=q._w;k[7]=s.x;k[8]=s.y;k[9]=s.z;this.updateMatrix()}}
    if(this._mp!==this.parent){this._mp=this.parent;this.matrixWorldNeedsUpdate=true}}else this.matrixWorldNeedsUpdate=true;// its owner writes .matrix directly
  if(this.matrixWorldNeedsUpdate||force){if(this.parent===null)this.matrixWorld.copy(this.matrix);else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix);this.matrixWorldNeedsUpdate=false;force=true}
  const c=this.children;
  // v164: hidden things need no place in the world (they look after themselves on the first frame they are shown again); things standing still far away are checked every 4th frame
  if(this.isScene&&!force){const f=this._fr=(this._fr|0)+1,w=this._cp;for(let i=0,n=c.length;i<n;i++){const o=c[i];if(o._st&&o.position.x===0&&o.position.z===0)continue;if(!o.visible)continue;
      if(o.isGroup&&w&&o._mk){const p=o.position,k=o._mk,dx=p.x-w.x,dz=p.z-w.z;if((f+i&3)&&k[0]===p.x&&k[1]===p.y&&k[2]===p.z&&k[4]===o.quaternion._y&&dx*dx+dz*dz>14400&&!o.matrixWorldNeedsUpdate&&o._vs){continue}}o._vs=true;o.updateMatrixWorld(false)}}
  else for(let i=0,n=c.length;i<n;i++)c[i].updateMatrixWorld(force);
  if(this._st===undefined){const u=this.userData,p=this.position;this._st=!!(this.isMesh&&(u.ey||u.ey3||u.fk)&&this.parent&&this.parent.isScene&&p.x===0&&p.y===0&&p.z===0&&this.quaternion._w===1)}}}
// v150: meshes that stand at the origin (the whole town) need no transform before the view test
{const P=THREE.Frustum.prototype,o0=P.intersectsObject;P.intersectsObject=function(o){if(o._rg)return RGN.vis(o,this);if(o._pp)return RGN.one(o,this);if(o._st||o._cs){const s=o.geometry.boundingSphere;if(s)return this.intersectsSphere(s)&&(!this._oc||RGN.one(o,this))}return o0.call(this,o)&&(!this._oc||RGN.one(o,this))}}
