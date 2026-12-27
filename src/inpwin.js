// ================================================================== v153: windows that work, in the walk-in houses, flats and shops (inside the INP scope).
//  mk(list,grp,fg)  two sashes per window (one slides over the other; narrow ones swing in) as two instanced meshes per floor: frame bars and glass
//  step / prompt    E next to a window opens or closes it
//  sun(H)           sunlight through every opening that faces the sun: warm patches on the floor with the shadow of the frame, clipped to the room,
//                   only where nothing outside (a house, a wall) stands in the way of the sun
const WINS=(()=>{
MS.pane=GLASS.patch(new THREE.MeshStandardMaterial({color:C('#e6f0f2'),roughness:.04,side:THREE.DoubleSide}),{tint:.05,own:1,f0:.1});MINE.add(MS.pane);
const PG=new THREE.PlaneGeometry(1,1),q=new THREE.Quaternion(),E_=new THREE.Euler(),v=new THREE.Vector3(),s=new THREE.Vector3(),m=new THREE.Matrix4();DEC.keepG.add(PG);
const T=.045;
// bars of one sash: [dx,dy,w,h] in the sash plane
const bars=(w,h)=>[[0,-h/2+T/2,w,T],[0,h/2-T/2,w,T],[-w/2+T/2,0,T,h],[w/2-T/2,0,T,h]];
function place(W,i,fr,gl){const n=W.n[i],a=W.sw?0:(i?1:-1)*(W.w/4-T/4)+(i?-1:0)*0,sl=i&&!W.sw?-W.o*(W.w/2-T/2):0,off=W.sw?0:i?.022:-.012;
  // centre of the sash in the wall frame: along t, inward n
  let ct=a+sl,cn=off,ry=W.ry;const sw=W.sw?W.w:W.w/2+T/2;if(W.sw){const g=W.o*1.45;ct=-W.w/2+Math.cos(g)*W.w/2;cn=Math.sin(g)*W.w/2;ry=W.ry+g*W.hs}
  const cx=W.u+W.tu*ct+W.nu*cn,cz=W.v+W.tv*ct+W.nv*cn,cy=W.y+W.h/2;q.setFromEuler(E_.set(0,ry,0));const c=Math.cos(ry),z=Math.sin(ry);
  bars(sw,W.h).forEach((b,k)=>{m.compose(v.set(cx+c*b[0],cy+b[1],cz-z*b[0]),q,s.set(b[2],b[3],.032));fr.setMatrixAt(n*4+k,m)});m.compose(v.set(cx,cy,cz),q,s.set(sw-T,W.h-T,1));gl.setMatrixAt(n,m);
  const c2=toWd(W.H,cx,cz);W.pn[i]=[c2[0],cy,c2[1],0,0,sw/2,W.h/2];const[wx,wz]=toWd(W.H,cx+Math.sin(ry),cz+Math.cos(ry));W.pn[i][3]=wx-c2[0];W.pn[i][4]=wz-c2[1]}
const toWd=(H,u,v_)=>H.toW(u,v_);
function mk(H,list){H.win=list;H.wm=[];const by={};for(const W of list){W.H=H;W.o=W.t=0;W.pn=[];W.sw=W.w<.95&&W.kd!==2;W.n=[];W.hs=(W.nu*W.tv-W.nv*W.tu)>0?1:-1;(by[W.k]=by[W.k]||[]).push(W)}
  for(const k in by){const L=by[k];let n=0;for(const W of L){W.n[0]=n++;if(!W.sw)W.n[1]=n++}const fr=new THREE.InstancedMesh(BG,MS.furn,n*4),gl=new THREE.InstancedMesh(PG,MS.pane,n),col_=new THREE.Color();
    for(const W of L){W.fr=fr;W.gl=gl;for(let i=0;i<W.n.length;i++){place(W,i,fr,gl);for(let j=0;j<4;j++)fr.setColorAt(W.n[i]*4+j,col_.copy(col(W.c)))}}
    for(const o of[fr,gl]){o.userData.inp=1;o.frustumCulled=false;o.receiveShadow=true;(H.fg[Math.min(H.fg.length-1,+k)]||H.grp).add(o);H.wm.push(o)}gl.renderOrder=4;gl.receiveShadow=false}
  panes(H)}
function panes(H){const L=[];for(const W of H.win||[])for(const p of W.pn)L.push(p);
  // mirrors of the furniture
  H.grp.updateMatrixWorld(true);H.grp.traverse(o=>{if(o.userData.mir)for(const r of o.userData.mir){v.set(r[0],r[1],r[2]).applyMatrix4(o.matrixWorld);s.set(r[3],r[4],r[5]).transformDirection(o.matrixWorld);if(Math.abs(s.y)<.3)L.push([v.x,v.y,v.z,s.x,s.z,r[6],r[7]])}});GLASS.dyn(L)}
function step(H,dt){let ch=0;for(const W of H.win||[]){if(W.go){const h=player.hum,[u,w]=H.toL(h.x,h.z),du=u-W.u,dv=w-W.v,t=!player.car&&Math.abs(h.y-H.fy(0)-W.k*H.SH)<1&&Math.abs(du*W.nu+dv*W.nv)<1.7&&Math.abs(du*W.tu+dv*W.tv)<W.w/2+.5?1:0;if(t!==W.t){W.t=t;sfx('slide',h.x,h.z)}W.go.off=W.o>.45?1:0}if(W.o===W.t)continue;W.o+=Math.max(-dt*1.7,Math.min(dt*1.7,W.t-W.o));if(Math.abs(W.o-W.t)<.005)W.o=W.t;for(let i=0;i<W.n.length;i++)place(W,i,W.fr,W.gl);W.fr.instanceMatrix.needsUpdate=W.gl.instanceMatrix.needsUpdate=true;ch=1}
  if((H.pT=(H.pT||0)-dt)<0||ch){H.pT=1.5;panes(H)}sunT-=dt;if(sunT<0){sunT=.8;sun(H)}}
function prompt(H,h){if(!H.win)return null;const[u,w]=H.toL(h.x,h.z);let b=null,bd=1.25;const y=h.y-H.fy(0);for(const W of H.win){if(W.kd===2||W.go||Math.abs(W.k*H.SH-y)>1)continue;const du=u-W.u,dv=w-W.v,out=du*W.nu+dv*W.nv,al=Math.abs(du*W.tu+dv*W.tv);if(out<-.1||out>1.25||al>W.w/2+.25)continue;
    // facing it
    const f=[Math.sin(camYaw),Math.cos(camYaw)],[au,av]=[f[0]*Math.cos(H.ang)+f[1]*Math.sin(H.ang),-f[0]*Math.sin(H.ang)+f[1]*Math.cos(H.ang)];if(au*W.nu+av*W.nv>-.55)continue;const d=out+al*.4;if(d<bd){bd=d;b=W}}
  return b?{k:'E',t:b.t>.5?'לסגור את החלון':'לפתוח את החלון',f:()=>{b.t=b.t>.5?0:1;sfx('slide',h.x,h.z)}}:null}
// ---- sunlight
let sunT=0;const SUNT=(()=>{const c=document.createElement('canvas');c.width=128;c.height=128;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,128,128);g.filter='blur(3px)';g.fillStyle='#fff';g.fillRect(9,9,51,110);g.fillRect(68,9,51,110);g.filter='none';const t=new THREE.CanvasTexture(c);t.__wcNoRel=1;return t})();
const SM=new THREE.MeshBasicMaterial({map:SUNT,color:0,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,side:THREE.DoubleSide});MINE.add(SM);
const clip=(P,ax,v0,sg)=>{const o=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],da=(a[ax]-v0)*sg,db=(b[ax]-v0)*sg;if(da>=0)o.push(a);if(da>=0!==db>=0){const t=da/(da-db);o.push(a.map((x,k)=>x+(b[k]-x)*t))}}return o};
function sun(H){const S=skyU.sd.value,up=S.y;const k=up>.06&&nightF<.5?Math.min(1,(up-.06)*5)*(1-nightF*2)*(1-Math.min(1,Math.max(0,((WX.cov||0)-.5)/.35))):0;SM.color.setRGB(1,.86,.62).multiplyScalar(k*.27);
  const kk=Math.round(S.x*40)+','+Math.round(S.z*40)+','+(k>0);if(H.sunK===kk)return;H.sunK=kk;if(H.sunM){H.grp.remove(H.sunM);H.sunM.geometry.dispose();H.sunM=null}if(!k)return;
  const ca=Math.cos(H.ang),sa=Math.sin(H.ang),su=S.x*ca+S.z*sa,sv=-S.x*sa+S.z*ca,P=[],U_=[],I=[];
  for(const o of H.OPN){if(o.shut)continue;const f=-(su*o.nu+sv*o.nv);if(f<.08)continue;const y0=H.fy(o.k),r=H.rooms.find(r=>r.k===o.k&&o.u+o.nu*.35>r.x0&&o.u+o.nu*.35<r.x1&&o.v+o.nv*.35>r.z0&&o.v+o.nv*.35<r.z1);if(!r)continue;const lo=o.lo+.03,hi=o.hi-.03,hw=o.hw-.04;
    const[wx,wz]=H.toW(o.u-o.nu*.5,o.v-o.nv*.5);if(rayBoxes(wx,y0+(lo+hi)/2,wz,S.x,S.y,S.z,60)<59)continue;
    let Q=[[-hw,lo,0,0],[hw,lo,1,0],[hw,hi,1,1],[-hw,hi,0,1]].map(c=>{const t=c[1]/up;return[o.u+o.tu*c[0]-su*t,o.v+o.tv*c[0]-sv*t,c[2],c[3]]});const W=H.WT+.02,ex=(z,s_)=>z;
    Q=clip(Q,0,r.x0+(Math.abs(r.x0+H.RW)<.05?W:.06),1);Q=clip(Q,0,r.x1-(Math.abs(r.x1-H.RW)<.05?W:.06),-1);Q=clip(Q,1,r.z0+(Math.abs(r.z0+H.RD)<.05?W:.06),1);Q=clip(Q,1,r.z1-(Math.abs(r.z1-H.RD)<.05?W:.06),-1);if(Q.length<3)continue;
    const b=P.length/3;for(const p of Q){P.push(p[0],y0+.012,p[1]);U_.push(p[2],p[3])}for(let i=2;i<Q.length;i++)I.push(b,b+i-1,b+i)}
  if(!I.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U_,2));g.setIndex(I);const M=H.sunM=new THREE.Mesh(g,SM);M.userData.inp=1;M.renderOrder=2;H.grp.add(M)}
return{mk,step,prompt,sun,panes}})();
