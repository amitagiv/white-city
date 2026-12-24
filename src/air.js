/* ================= AIR & SEA: a light single-engine high-wing plane, a runway, and motorboats ================= */
/* three.js r128 GLTFLoader (MIT) */
/*@include src/ext/GLTFLoader.js*/
const VEH=(()=>{
const V3=(x,y,z)=>new THREE.Vector3(x,y,z),cl=clamp;
/* ---------- tiny geometry builder (positions, colours, uvs, indices) ---------- */
function GB(){this.p=[];this.c=[];this.u=[];this.i=[]}
GB.prototype.v=function(x,y,z,c,u,v){this.p.push(x,y,z);this.c.push(c.r,c.g,c.b);this.u.push(u||0,v||0);return this.p.length/3-1};
GB.prototype.geo=function(flat){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));g.setIndex(this.i);g.computeVertexNormals();return g};
// grid of rings: rings[k][j] = Vector3; colFn(p,k,j) ; skip(k,j) -> quad omitted ; closed ring if loop
GB.prototype.rings=function(R,colFn,skip,loop,flip){const b=this.p.length/3,M=R[0].length;
  R.forEach((r,k)=>r.forEach((p,j)=>this.v(p.x,p.y,p.z,colFn(p,k,j),j/M,k/R.length)));
  for(let k=0;k<R.length-1;k++)for(let j=0;j<(loop?M:M-1);j++){if(skip&&skip(k,j))continue;const j2=(j+1)%M,a=b+k*M+j,bb=b+k*M+j2,c=b+(k+1)*M+j,d=b+(k+1)*M+j2;
    if(flip)this.i.push(a,bb,c,bb,d,c);else this.i.push(a,c,bb,bb,c,d)}
  return b};
GB.prototype.fan=function(pts,ctr,col,flip){const b=this.p.length/3;this.v(ctr.x,ctr.y,ctr.z,col);for(const p of pts)this.v(p.x,p.y,p.z,col);const n=pts.length;for(let k=0;k<n;k++){const a=b+1+k,c=b+1+(k+1)%n;if(flip)this.i.push(b,c,a);else this.i.push(b,a,c)}};
// put a THREE geometry in, with a matrix and a colour
GB.prototype.add=function(g,m,col){g=g.index?g:g;const P=g.attributes.position,U=g.attributes.uv,b=this.p.length/3,v=new THREE.Vector3();
  for(let k=0;k<P.count;k++){v.fromBufferAttribute(P,k);if(m)v.applyMatrix4(m);this.v(v.x,v.y,v.z,col,U?U.getX(k):0,U?U.getY(k):0)}
  if(g.index)for(let k=0;k<g.index.count;k++)this.i.push(b+g.index.getX(k));else for(let k=0;k<P.count;k++)this.i.push(b+k)};
const MX=(x,y,z,rx,ry,rz,sx,sy,sz)=>new THREE.Matrix4().compose(V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0,'YXZ')),V3(sx||1,sy||1,sz||1));
function along(a,b){const d=b.clone().sub(a),L=d.length();const q=new THREE.Quaternion().setFromUnitVectors(V3(0,1,0),d.clone().normalize());return new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(.5),q,V3(1,1,1)).multiply(new THREE.Matrix4().makeScale(1,L,1))}
const lerpK=(K,z,i)=>{if(z>=K[0][0])return K[0][i];for(let k=1;k<K.length;k++)if(z>=K[k][0]){const a=K[k-1],b=K[k],t=(z-b[0])/(a[0]-b[0]),s=t*t*(3-2*t)*.35+t*.65;return b[i]+(a[i]-b[i])*s}return K[K.length-1][i]};
// NACA 4-digit section, points from TE over the top to LE and back underneath
function naca(m,p,t,n){const up=[],lo=[];for(let k=0;k<=n;k++){const x=(1-Math.cos(k/n*PI))/2,yt=5*t*(.2969*Math.sqrt(x)-.126*x-.3516*x*x+.2843*x*x*x-.1036*x*x*x*x),yc=m?(x<p?m/(p*p)*(2*p*x-x*x):m/((1-p)*(1-p))*((1-2*p)+2*p*x-x*x)):0;up.push([x,yc+yt]);lo.push([x,yc-yt])}
  const r=[];for(let k=n;k>=0;k--)r.push(up[k]);for(let k=1;k<n;k++)r.push(lo[k]);return r}

function orientIn(g){const p=g.attributes.position,n=g.attributes.normal;let dot=0;for(let k=0;k<p.count;k+=37){const cy=1.25;dot+=n.getX(k)*p.getX(k)+n.getY(k)*(p.getY(k)-cy)}
  if(dot>0){const I=g.index.array;for(let k=0;k<I.length;k+=3){const t=I[k+1];I[k+1]=I[k+2];I[k+2]=t}g.index.needsUpdate=true;g.computeVertexNormals()}return g}
/* ---------- materials ---------- */
// aircraft skin: glossy paint + procedural panel seams, tonal panel variation, belly grime (object space, no UVs needed)
function skinMat(o){const m=new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:o.r,metalness:o.m||0,clearcoat:o.cc,clearcoatRoughness:o.ccr,envMapIntensity:o.e,side:THREE.DoubleSide});
  m.extensions={derivatives:true};const U={uSp:{value:new THREE.Vector3(...o.sp)},uTn:{value:o.tint||0},uGr:{value:o.gr||0},uSw:{value:o.sw||.007},uBp:{value:o.bp||.0035},uAf:{value:o.af||0}};
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
    sh.vertexShader='varying vec3 vOP;varying vec3 vON;\n'+sh.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nvON=objectNormal;').replace('#include <begin_vertex>','#include <begin_vertex>\nvOP=position;');
    sh.fragmentShader='varying vec3 vOP;varying vec3 vON;uniform vec3 uSp;uniform float uTn,uGr,uSw,uBp,uAf;\nfloat h31(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}\nfloat vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}\n'
      +sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec3 q=vOP/uSp+vec3(.37,.21,.13),dq=abs(fract(q)-.5),dist=(.5-dq)*uSp,dw=fwidth(vOP)*1.5+1e-5;
  vec3 an=abs(normalize(vON)),wt=(1.-smoothstep(.55,.9,an))*(1.-smoothstep(.006,.03,dw));
  vec3 ln=(1.-smoothstep(vec3(uSw),vec3(uSw)+dw,dist))*wt;float sm=max(ln.x,max(ln.y,ln.z));
  vec3 rb=(1.-smoothstep(vec3(.0035),vec3(.0035)+dw,abs(dist-.02)))*wt*(1.-smoothstep(.002,.008,dw));
  vec3 rt=vec3(vOP.x+vOP.y,vOP.x+vOP.z,vOP.y+vOP.x)/.042;vec3 rd=abs(fract(vec3(vOP.y+vOP.z,vOP.x+vOP.z,vOP.x+vOP.y)/.042)-.5)*.042;
  vec3 rdot=1.-smoothstep(vec3(.0028),vec3(.0028)+dw,rd);float rv=max(rb.x*rdot.x,max(rb.y*rdot.y,rb.z*rdot.z));
  float soot=uAf*smoothstep(-5.3,-7.1,vOP.z)*(.55+.45*vn(vOP*vec3(3.,3.,.7)));
  float tn=(h31(floor(q))-.5)*uTn;float nz=vn(vOP*vec3(2.,6.,.9));
  float gr=uGr*(1.-smoothstep(.3,.72,vOP.y))*(.35+.65*nz)*(.6+.4*smoothstep(-4.5,2.6,vOP.z));
  diffuseColor.rgb*=(1.+tn)*(1.-sm*.42)*(1.-gr*.5)*(1.-soot*.55)*(1.-rv*.12);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.14,.12)*diffuseColor.rgb*3.,gr*.25);`)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n  roughnessFactor=clamp(roughnessFactor+sm*.35+gr*.4+soot*.25-rv*.1+(nz-.5)*.04,.03,1.);')
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n  {float hb=-sm-rv*.7+rv*1.4*step(.5,rv);vec3 vSX=dFdx(-vViewPosition),vSY=dFdy(-vViewPosition);float dBx=dFdx(hb)*uBp,dBy=dFdy(hb)*uBp;vec3 R1=cross(vSY,normal),R2=cross(normal,vSX);float fD=dot(vSX,R1);vec3 vG=sign(fD)*(dBx*R1+dBy*R2);normal=normalize(abs(fD)*normal-vG);}')
      .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n#ifdef CLEARCOAT\n  material.clearcoat*=(1.-sm*.8)*(1.-gr*.7);\n#endif')};
  m.customProgramCacheKey=()=>'skin2';return m}
const MAT={
  paint:skinMat({r:.13,cc:1,ccr:.025,e:1.0,sp:[.5,.33,.58],tint:.01,gr:.55}),
  jskin:skinMat({r:.44,m:.1,cc:.32,ccr:.28,e:.9,sp:[.92,.6,1.12],tint:.07,gr:.15,sw:.008,af:1,bp:.005}),
  bskin:skinMat({r:.09,cc:1,ccr:.018,e:.95,sp:[.75,.46,.82],tint:.008,gr:.3,sw:.006}),
  winDk:new THREE.MeshPhysicalMaterial({color:C('#0b0f13'),roughness:.04,metalness:.2,clearcoat:1,clearcoatRoughness:.01,envMapIntensity:2.2}),
  dark:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6,metalness:.2,envMapIntensity:.6}),
  metal:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.25,metalness:.9,envMapIntensity:1.3}),
  glass:new THREE.MeshPhysicalMaterial({color:C('#1a2a30'),roughness:.02,metalness:0,transparent:true,opacity:.42,depthWrite:false,side:THREE.DoubleSide,envMapIntensity:2.2,clearcoat:1}),
  intr:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,metalness:0,envMapIntensity:.25}),
  cab:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,metalness:0,envMapIntensity:.3}),
  tire:new THREE.MeshStandardMaterial({color:C('#1b1c1d'),roughness:.88,metalness:0,envMapIntensity:.3}),
  prop:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.45,metalness:.5,side:THREE.DoubleSide,envMapIntensity:.9}),
  vinyl:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.55,metalness:0,envMapIntensity:.5,side:THREE.DoubleSide}),
};
const lampMat=c=>new THREE.MeshBasicMaterial({color:C(c)});
// clean outdoor reflection environment for aircraft paint: open sky, bright horizon, sea/apron below, sun (like a plane photographed on a ramp)
const SKYENV=(()=>{try{const sc=new THREE.Scene(),g=new THREE.SphereGeometry(10,96,48),P=g.attributes.position,col=new Float32Array(P.count*3);
  const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),Z=[.16,.33,.78],H=[.86,.9,.95],G=[.32,.33,.33],S=[.1,.2,.24];
  for(let i=0;i<P.count;i++){const y=P.getY(i)/10;let c;if(y>=0){const t=Math.pow(y,.45);c=mix(H.map(v=>v*1.25),Z.map(v=>v*.85),t)}else{const t=Math.min(1,-y*4);c=mix(mix(S,G,.5).map(v=>v*.7),G.map(v=>v*.55),t)}col.set(c,i*3)}
  g.setAttribute('color',new THREE.BufferAttribute(col,3));sc.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));
  const sun=new THREE.Mesh(new THREE.SphereGeometry(.45,16,8),new THREE.MeshBasicMaterial({color:new THREE.Color(30,28,25)}));sun.position.set(4,7,-5);sc.add(sun);
  for(let k=0;k<7;k++){const c=new THREE.Mesh(new THREE.SphereGeometry(1.2+Math.random(),10,6),new THREE.MeshBasicMaterial({color:new THREE.Color(1.35,1.35,1.4)}));const a=k/7*6.28+Math.random(),e=.15+Math.random()*.35;c.position.set(Math.cos(a)*9*Math.cos(e),9*Math.sin(e),Math.sin(a)*9*Math.cos(e));c.scale.set(1.6,.5,1.6);sc.add(c)}
  const pm=new THREE.PMREMGenerator(renderer);const t=pm.fromScene(sc,0,.1,100).texture;pm.dispose();return t}catch(e){console.warn('skyenv',e);return null}})();
function skyEnvSync(){const want=(typeof envNow!=='undefined'&&envNow!=='y')?null:(typeof CENV!=='undefined'&&CENV.tex&&player.veh)?CENV.tex:SKYENV;for(const m of[MAT.paint,MAT.jskin,MAT.bskin,MAT.glass,MAT.winDk,MAT.metal])if(m.envMap!==want){m.envMap=want;m.needsUpdate=true}try{REAL.envSync(want)}catch(e){}}
const propDiscTex=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),gr=g.createRadialGradient(128,128,20,128,128,128);gr.addColorStop(0,'rgba(40,40,40,0)');gr.addColorStop(.25,'rgba(40,40,40,.18)');gr.addColorStop(.86,'rgba(50,50,50,.14)');gr.addColorStop(.9,'rgba(240,200,40,.35)');gr.addColorStop(.97,'rgba(240,200,40,.25)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,256,256);const t=new THREE.CanvasTexture(c);return t})();
function textTex(txt,w,h,font,col){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.clearRect(0,0,w,h);g.fillStyle=col||'#16181a';g.font=font;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,w/2,h/2+2);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t}

/* =========================================================== PLANE =========================================================== */
const PL={},SCHEMES=[{a:'#1d2f5e',b:'#b0202b',reg:'4X-CNA'},{a:'#0f6b4f',b:'#d39b1c',reg:'4X-CKL'},{a:'#7a1420',b:'#2a2a2a',reg:'4X-CDR'},{a:'#1a1a1c',b:'#e0a812',reg:'4X-CYB'},{a:'#3a6ea8',b:'#9aa4ad',reg:'4X-CSB'}],PLB=[];
function buildPlane(sc){
  const WHITE=C('#f2f2ee'),NAVY=C(sc.a),RED=C(sc.b),GASK=C('#222426'),GREY=C('#8c9296'),BLK=C('#151617'),SILV=C('#c8cdd0');
  // fuselage stations: z, half width, bottom y, top y, superellipse exponent
  const K=[[2.80,.30,.80,1.30,2.2],[2.62,.42,.70,1.38,2.4],[2.32,.49,.63,1.45,2.8],[1.95,.53,.60,1.50,3.0],[1.55,.56,.58,1.56,3.2],[1.10,.57,.58,1.79,3.4],[0.80,.57,.58,1.965,3.4],[0.30,.57,.59,1.98,3.4],
    [-0.30,.565,.60,1.98,3.4],[-0.85,.55,.62,1.96,3.2],[-1.30,.50,.67,1.80,3.0],[-1.90,.43,.76,1.58,2.7],[-2.60,.35,.88,1.44,2.5],[-3.40,.25,1.00,1.36,2.3],[-4.20,.15,1.12,1.31,2.2],[-4.86,.055,1.20,1.29,2.0]];
  const M=48,Z=[];for(let z=2.80;z>-4.861;z-=.055)Z.push(z);
  const ring=(z,s)=>{const hw=lerpK(K,z,1)*(s||1),yb=lerpK(K,z,2),yt=lerpK(K,z,3),n=lerpK(K,z,4),cy=(yb+yt)/2,ry=(yt-yb)/2*(s||1),r=[];
    for(let j=0;j<M;j++){const a=j/M*2*PI,c=Math.cos(a),s2=Math.sin(a);r.push(V3(hw*Math.sign(c)*Math.pow(Math.abs(c),2/n),cy+ry*Math.sign(s2)*Math.pow(Math.abs(s2),2/n),z))}return r};
  const R=Z.map(z=>ring(z));
  // window regions (local coords)
  const WIN=[p=>p.z>.83&&p.z<1.5&&p.y>1.53+Math.max(0,(1.5-p.z))*0&&Math.abs(p.x)>.025&&p.y>1.5+(1.5-p.z)*.0,
    p=>p.z>-.05&&p.z<.72&&p.y>1.33&&p.y<1.9&&Math.abs(p.x)>.42,
    p=>p.z>-.95&&p.z<-.15&&p.y>1.33&&p.y<1.86&&Math.abs(p.x)>.42,
    p=>p.z>-1.55&&p.z<-1.0&&p.y>1.6&&Math.abs(p.x)>.12&&Math.abs(p.x)<.42];
  const inWin=p=>WIN.some(f=>f(p));
  const grow=(p,d)=>[V3(p.x,p.y,p.z),V3(p.x,p.y+d,p.z),V3(p.x,p.y-d,p.z),V3(p.x,p.y,p.z+d),V3(p.x,p.y,p.z-d)];
  const stripeY=z=>1.16+Math.max(0,-z-1.0)*.036,stripeYc=stripeY;
  const fcol=p=>{if(!inWin(p)&&grow(p,.035).some(inWin))return GASK;const side=Math.abs(p.x)>.6*lerpK(K,p.z,1);
    if(side){const s=stripeY(p.z),d=p.y-s;if(d>-.045&&d<.045)return NAVY;if(d>-.085&&d<-.06)return RED}
    if(p.z>2.0&&p.y<.66)return C('#d8d8d4');return WHITE};
  const quadC=(k,j)=>{const a=R[k][j],b=R[k+1][(j+1)%M];return V3((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2)};
  const hole=(k,j)=>inWin(quadC(k,j));
  const body=new GB();body.rings(R,fcol,hole,true,true);
  // nose cap with cooling inlets, tail cap
  {const r0=R[0],ctr=V3(0,1.05,2.81);body.fan(r0.map(p=>V3(p.x*.98,p.y,2.80)),ctr,WHITE,true);
   const rl=R[R.length-1];body.fan(rl,V3(0,1.25,-4.9),WHITE,false)}
  // glass: same surface in the window regions, a hair outside
  const glass=new GB();{const Rg=Z.map(z=>ring(z,1.004));glass.rings(Rg,()=>WHITE,(k,j)=>!hole(k,j),true,true)}
  // cabin interior shell (seen through the glass)
  const inner=new GB();{const Zi=Z.filter(z=>z<1.6&&z>-1.7),Ri=Zi.map(z=>ring(z,.97));inner.rings(Ri,p=>p.y<.9?C('#3a3632'):C('#8f8a80'),null,true,true)}
  // ---- wing (NACA 2412) ----
  const AF=naca(.02,.4,.12,14),wing=new GB();
  const chord=x=>{const a=Math.abs(x);return a<2.6?1.63:1.63-(a-2.6)/2.9*.51},zle=x=>.85-(1.63-chord(x))*.3,wy=x=>1.985+Math.abs(x)*Math.tan(1.7*PI/180);
  const secPt=(x,f0,f1,pt)=>{const c=chord(x),twist=-(Math.max(0,Math.abs(x)-2.6)/2.9)*.026,xc=f0+(f1-f0)*pt[0]?pt[0]:pt[0];const u=pt[0],y=pt[1];
    const zz=zle(x)-u*c,yy=wy(x)+y*c+(u-.25)*c*Math.sin(twist);return V3(x,yy,zz)};
  const wcol=p=>{const a=Math.abs(p.x);if(a>5.0)return a>5.38?RED:WHITE;return WHITE};
  const span=[];for(let x=-5.5;x<=5.5001;x+=.25)span.push(+x.toFixed(3));
  const ctrlZone=x=>{const a=Math.abs(x);return(a>.62&&a<3.3)||(a>3.36&&a<5.2)};
  // main wing: full chord where there is no control surface, 0..75% elsewhere
  const cut=AF.map(p=>p),AFfront=AF.filter(p=>p[0]<=.75);
  {const Rw=span.map(x=>AF.map(pt=>{const q=pt[0]>.75&&ctrlZone(x)?[.75,pt[1]*.55]:pt;return secPt(x,0,1,q)}));wing.rings(Rw,wcol,null,true,false);
   // tip caps
   for(const s of[0,span.length-1]){const r=Rw[s],c=r.reduce((a,p)=>a.add(p),V3(0,0,0)).multiplyScalar(1/r.length);wing.fan(r,c,RED,s===0)}}
  // control surfaces (hinged): each returns {mesh,pivot}
  function surface(x0,x1){const g=new GB(),xs=[];for(let x=x0;x<=x1+1e-4;x+=(x1-x0)/6)xs.push(x);
    const hx=(x0+x1)/2,hc=secPt(hx,0,1,[.75,0]);
    const Rs=xs.map(x=>AF.filter(p=>p[0]>=.74).map(pt=>{const q=pt[0]<.76?[.76,pt[1]*.5]:pt;return secPt(x,0,1,q).sub(hc)}));g.rings(Rs,()=>WHITE,null,true,false);
    const r0=Rs[0],r1=Rs[Rs.length-1];g.fan(r0,r0[0].clone().add(r0[Math.floor(r0.length/2)]).multiplyScalar(.5),WHITE,true);g.fan(r1,r1[0].clone().add(r1[Math.floor(r1.length/2)]).multiplyScalar(.5),WHITE,false);
    const m=new THREE.Mesh(g.geo(),MAT.paint),pv=new THREE.Group();pv.position.copy(hc);pv.add(m);m.castShadow=true;return pv}
  PL.surf=PL.surf||{flapL:[.62,3.3],flapR:[-3.3,-.62],ailL:[3.36,5.2],ailR:[-5.2,-3.36]};
  // ---- tailplane (NACA 0009) and fin ----
  const AT=naca(0,0,.09,10),tail=new GB();
  const tc=x=>1.12-Math.abs(x)/1.73*.36,tz=x=>-3.86-(1.12-tc(x))*.15;
  {const xs=[];for(let x=-1.73;x<=1.7301;x+=.1)xs.push(x);const Rt=xs.map(x=>AT.map(pt=>{const q=pt[0]>.58?[.58,pt[1]*.6]:pt;return V3(x,1.27+pt[1]*tc(x),tz(x)-q[0]*tc(x))}));tail.rings(Rt,()=>WHITE,null,true,false);
   for(const s of[0,xs.length-1]){const r=Rt[s];tail.fan(r,r.reduce((a,p)=>a.add(p),V3(0,0,0)).multiplyScalar(1/r.length),WHITE,s===0)}}
  function elevator(){const g=new GB(),xs=[];for(let x=-1.73;x<=1.7301;x+=.1)xs.push(x);const hz=tz(0)-.58*tc(0),h=V3(0,1.27,hz);
    const Rs=xs.map(x=>AT.filter(p=>p[0]>=.57).map(pt=>{const q=pt[0]<.59?[.59,pt[1]*.6]:pt;return V3(x,1.27+pt[1]*tc(x),tz(x)-q[0]*tc(x)).sub(h)}));g.rings(Rs,()=>WHITE,null,true,false);
    const pv=new THREE.Group();pv.position.copy(h);const m=new THREE.Mesh(g.geo(),MAT.paint);m.castShadow=true;pv.add(m);return pv}
  const finCol=g=>{const P=g.attributes.position,c=new Float32Array(P.count*3);for(let k=0;k<P.count;k++){const z=P.getZ(k),y=P.getY(k),d=(y-1.3)-(-z-3.3)*.85;const col=d>.18&&d<.3?NAVY:d>.34&&d<.4?RED:WHITE;c.set([col.r,col.g,col.b],k*3)}g.setAttribute('color',new THREE.BufferAttribute(c,3));return g};
  const finShape=pts=>{const s=new THREE.Shape();pts.forEach(([z,y],k)=>k?s.lineTo(-z,y):s.moveTo(-z,y));return s};
  const fin=finCol((()=>{const g=new THREE.ExtrudeGeometry(finShape([[-3.0,1.40],[-3.6,1.52],[-4.05,1.75],[-4.5,2.55],[-4.56,2.68],[-4.66,2.70],[-4.66,1.30],[-4.2,1.30]]),{depth:.07,bevelEnabled:true,bevelThickness:.012,bevelSize:.01,bevelSegments:2,steps:1,curveSegments:4});g.rotateY(PI/2);g.translate(-.035,0,0);return g})());
  function rudder(){const h=V3(0,0,-4.66);const g=finCol((()=>{const gg=new THREE.ExtrudeGeometry(finShape([[-4.665,1.24],[-4.665,2.69],[-4.98,2.72],[-5.10,2.42],[-5.12,1.45],[-4.96,1.22]]),{depth:.045,bevelEnabled:true,bevelThickness:.01,bevelSize:.008,bevelSegments:2,steps:1});gg.rotateY(PI/2);gg.translate(-.0225,0,0);return gg})());
    g.translate(0,0,4.66);const pv=new THREE.Group();pv.position.copy(h);const m=new THREE.Mesh(g,MAT.paint);m.castShadow=true;pv.add(m);return pv}
  // ---- struts, gear, spinner, details ----
  const det=new GB(),dk=new GB(),mt=new GB(),tires=new GB(),cab=new GB();
  for(const s of[1,-1]){
    det.add(new THREE.CylinderGeometry(1,1,1,10),along(V3(s*.56,.82,-.12),V3(s*2.62,wy(2.62)-.02,.18)).multiply(new THREE.Matrix4().makeScale(.034,1,.085)),WHITE);
    // spring-steel main gear leg, wheel, wheel pant
    dk.add(new THREE.BoxGeometry(1,1,1),along(V3(s*.42,.64,-.52),V3(s*1.13,.31,-.55)).multiply(new THREE.Matrix4().makeScale(.03,1,.09)),C('#e8e8e2'));
    tires.add(new THREE.CylinderGeometry(.3,.3,.15,24),MX(s*1.15,.3,-.55,0,0,PI/2),BLK);
    mt.add(new THREE.CylinderGeometry(.11,.11,.17,16),MX(s*1.15,.3,-.55,0,0,PI/2),SILV);
    det.add(new THREE.SphereGeometry(1,20,12),MX(s*1.15,.37,-.52,0,0,0,.14,.23,.5),WHITE);
    // step on the strut, door handle, nav light housings
    mt.add(new THREE.BoxGeometry(.14,.02,.09),MX(s*.72,.52,-.52),SILV);
    mt.add(new THREE.BoxGeometry(.02,.02,.12),MX(s*.575,1.28,.62),SILV);
  }
  dk.add(new THREE.CylinderGeometry(.04,.04,1,10),along(V3(0,.66,2.15),V3(0,.27,2.3)),SILV);
  tires.add(new THREE.CylinderGeometry(.23,.23,.13,22),MX(0,.23,2.33,0,0,PI/2),BLK);mt.add(new THREE.CylinderGeometry(.08,.08,.15,12),MX(0,.23,2.33,0,0,PI/2),SILV);
  det.add(new THREE.SphereGeometry(1,18,10),MX(0,.3,2.33,0,0,0,.11,.18,.4),WHITE);
  dk.add(new THREE.CylinderGeometry(.045,.05,.5,10),MX(.18,.62,2.0,PI/2-.25),C('#3b3734')); // exhaust
  for(const s of[1,-1])dk.add(new THREE.SphereGeometry(1,16,10),MX(s*.2,.88,2.79,0,0,0,.12,.07,.03),C('#101214')); // cooling inlets
  dk.add(new THREE.CylinderGeometry(.006,.006,1.3,6),along(V3(0,1.98,-1.0),V3(0,2.68,-4.6)),C('#222')); // antenna wire
  dk.add(new THREE.BoxGeometry(.02,.22,.12),MX(0,2.04,-1.35,-.3),C('#2a2c2e')); // com antenna
  mt.add(new THREE.CylinderGeometry(.01,.01,.36,6),MX(3.4,1.97,.78,PI/2),SILV); // pitot
  // spinner (lathe) and beacon
  const sp=[];for(let k=0;k<=10;k++){const t=k/10;sp.push(new THREE.Vector2(.205*Math.sqrt(1-t*t*.98)+.001,t*.38))}
  const spin=new THREE.LatheGeometry(sp,24);spin.rotateX(PI/2);spin.translate(0,1.05,2.80);det.add(spin,null,WHITE);
  // cabin: panel, glare shield, seats, yokes
  cab.add(new THREE.BoxGeometry(1.06,.34,.12),MX(0,1.3,1.18,.2),C('#26282a'));cab.add(new THREE.BoxGeometry(1.08,.05,.3),MX(0,1.48,1.12),C('#1c1d1e'));
  for(const s of[1,-1]){cab.add(new THREE.BoxGeometry(.42,.12,.46),MX(s*.27,.86,.2),C('#6a5e50'));cab.add(new THREE.BoxGeometry(.42,.62,.1),MX(s*.27,1.18,-.07,-.2),C('#6a5e50'));
    cab.add(new THREE.BoxGeometry(.9,.12,.46),MX(0,.86,-.72),C('#6a5e50'));cab.add(new THREE.BoxGeometry(.9,.6,.1),MX(0,1.18,-1.0,-.2),C('#6a5e50'));
    cab.add(new THREE.CylinderGeometry(.015,.015,.3,6),MX(s*.27,1.24,.98,PI/2),C('#222'));cab.add(new THREE.BoxGeometry(.24,.05,.03),MX(s*.27,1.27,.84),C('#1a1a1a'))}
  // registration
  const regT=textTex(sc.reg,512,96,'bold 78px Arial, sans-serif','#1b1d20');
  const regs=[],sx=(z,y)=>{const hw=lerpK(K,z,1),yb=lerpK(K,z,2),yt=lerpK(K,z,3),n=lerpK(K,z,4),cy=(yb+yt)/2,ry=(yt-yb)/2,t=Math.min(.999,Math.abs((y-cy)/ry));return hw*Math.pow(1-Math.pow(t,n),1/n)};
  for(const s2 of[1,-1]){const z0=-1.9,z1=-3.2,ym=stripeYc(-2.55)-.2,x0=sx(z0,ym)+.006,x1=sx(z1,ym)+.006;const A=[s2*x0,z0],B2=[s2*x1,z1],P=s2>0?[A,B2]:[B2,A];
    const tx=P[1][0]-P[0][0],tz=P[1][1]-P[0][1],L=Math.hypot(tx,tz);const m=new THREE.Mesh(new THREE.PlaneGeometry(L,.24),new THREE.MeshStandardMaterial({map:regT,transparent:true,roughness:.4,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
    m.position.set(s2*(x0+x1)/2,ym,(z0+z1)/2);m.rotation.y=Math.atan2(-tz/L,tx/L);regs.push(m)}
  // propeller
  const prop=new GB();for(const s2 of[1,-1]){const b=prop.p.length/3;for(let k=0;k<=8;k++){const r=.17+k/8*.78,ch=.15-k/8*.08,tw=(32-k/8*20)*PI/180,col=r>.86?C('#e8c53a'):C('#2c2e30');
      for(const e of[-1,1])prop.v(s2*e*ch/2*Math.cos(tw),s2*r,e*ch/2*Math.sin(tw),col)}
    for(let k=0;k<8;k++){const a=b+k*2;prop.i.push(a,a+1,a+2,a+1,a+3,a+2)}}
  return {body:body.geo(),glass:glass.geo(),inner:orientIn(inner.geo()),wing:wing.geo(),tail:tail.geo(),fin,det:det.geo(),dk:dk.geo(),mt:mt.geo(),tires:tires.geo(),cab:cab.geo(),prop:prop.geo(),surface,elevator,rudder,regs};
}
function makePlane(si){si=si|0;
  const B=PLB[si]||(PLB[si]=buildPlane(SCHEMES[si])),G=new THREE.Group(),mk=(g,m,sh)=>{const o=new THREE.Mesh(g,m);o.castShadow=sh!==false;o.receiveShadow=true;G.add(o);return o};
  mk(B.body,MAT.paint);mk(B.glass,MAT.glass,false);mk(B.inner,MAT.intr,false);mk(B.wing,MAT.paint);mk(B.tail,MAT.paint);mk(B.fin,MAT.paint);mk(B.det,MAT.paint);mk(B.dk,MAT.dark);mk(B.mt,MAT.metal);mk(B.tires,MAT.tire);mk(B.cab,MAT.cab,false);
  for(const r of B.regs)G.add(r.clone());
  const S={};for(const k in PL.surf){S[k]=B.surface(...PL.surf[k]);G.add(S[k])}
  const elev=B.elevator(),rud=B.rudder();G.add(elev,rud);
  const pr=new THREE.Group();pr.position.set(0,1.05,3.0);const pm=new THREE.Mesh(B.prop,MAT.prop);pm.castShadow=true;pr.add(pm);G.add(pr);
  const disc=new THREE.Mesh(new THREE.CircleGeometry(.97,40),new THREE.MeshBasicMaterial({map:propDiscTex,transparent:true,depthWrite:false,opacity:0,side:THREE.DoubleSide}));disc.position.set(0,1.05,3.0);G.add(disc);
  // lights
  const L=(c,x,y,z,s)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(s||.045,10,8),lampMat(c));m.position.set(x,y,z);G.add(m);return m};
  const navL=L('#ff2a1a',5.52,2.17,.5),navR=L('#22ff5a',-5.52,2.17,.5),navT=L('#ffffff',0,1.3,-5.13,.035),beacon=L('#ff1a10',0,2.74,-4.62,.05),strL=L('#ffffff',5.52,2.19,.3,.035),strR=L('#ffffff',-5.52,2.19,.3,.035),land=L('#fff6dc',2.0,2.0,.86,.06);
  // pilot (shown when someone sits inside)
  const pil=new THREE.Group();{const sk=new THREE.MeshStandardMaterial({color:C('#c58f6a'),roughness:.7}),sh=new THREE.MeshStandardMaterial({color:C('#4a5a70'),roughness:.8}),hs=new THREE.MeshStandardMaterial({color:C('#2a2a2a'),roughness:.6});
    const t=new THREE.Mesh(new THREE.BoxGeometry(.38,.5,.24),sh);t.position.set(.27,1.17,.05);const hd=new THREE.Mesh(new THREE.SphereGeometry(.11,14,10),sk);hd.position.set(.27,1.55,.07);const hp=new THREE.Mesh(new THREE.BoxGeometry(.3,.06,.16),hs);hp.position.set(.27,1.63,.05);pil.add(t,hd,hp)}
  pil.visible=false;G.add(pil);
  scene.add(G);
  return{G,S,elev,rud,pr,pm,disc,lights:{navL,navR,navT,beacon,strL,strR,land},pil};
}

/* ---------- fighter jet (generic single-engine multirole fighter, fictional markings) ---------- */
const JLIV=[{up:'#7f8892',lo:'#aab1b8',num:'042'},{up:'#4e5a6a',lo:'#808b98',num:'117',tip:'#2b2f33'},{up:'#b39668',c2:'#866544',c3:'#cdb68c',lo:'#c9c3b2',camo:1,num:'305'},
  {up:'#5d7896',c2:'#8ea2b8',c3:'#3d5470',lo:'#b7c2cd',camo:2,num:'219'},{up:'#2a2d31',lo:'#3b3f44',num:'901',numC:'#cfd3d6',tip:'#a3141a'}];
const JBS=[];const getJB=i=>JBS[i]||(JBS[i]=buildJet(JLIV[i]));
function buildJet(LV){
  // single-engine lightweight multirole fighter (blended wing-body, chin intake, bubble canopy) — fictional markings
  const UP0=C(LV.up),LO=C(LV.lo),RAD=C(LV.rad||'#6b7178'),DK=C(LV.tip||'#2b2f33'),MET=C('#6d6f70'),WH=C('#e8eaea'),BLK=C('#121314');
  const C2=LV.c2?C(LV.c2):UP0,C3=LV.c3?C(LV.c3):UP0;
  const UPf=p=>{if(!LV.camo)return UP0;const n=LV.camo===1?Math.sin(p.x*.75+Math.sin(p.z*.55)*1.6)*Math.cos(p.z*.42+Math.sin(p.x*.9+p.y)*1.2):Math.sin((p.x*.8+p.z*.5)*1.3+Math.floor(p.z*.35)*2.1);return n>.32?C2:n<-.38?C3:UP0};
  const CY=1.95;
  // fuselage: [z, half-width, bottom, top, superellipse exponent]
  const K=[[7.75,.02,1.93,1.97,2],[7.35,.15,1.81,2.09,2],[6.7,.31,1.68,2.22,2],[5.9,.45,1.58,2.34,2.1],[5.0,.54,1.51,2.45,2.2],[4.0,.61,1.47,2.54,2.4],[3.0,.67,1.45,2.59,2.6],[1.5,.73,1.44,2.61,2.8],[0,.79,1.44,2.6,3],[-2,.81,1.46,2.55,3],[-4,.77,1.5,2.47,2.8],[-5.5,.66,1.57,2.37,2.4],[-6.6,.58,1.64,2.3,2.1],[-7.12,.56,1.67,2.27,2]];
  const sup=(hw,yb,yt,n,z,M,colFn)=>{const cy=(yb+yt)/2,ry=(yt-yb)/2,r=[];for(let j=0;j<M;j++){const a=j/M*2*PI,c=Math.cos(a),s2=Math.sin(a);r.push(V3(hw*Math.sign(c)*Math.pow(Math.abs(c),2/n),cy+ry*Math.sign(s2)*Math.pow(Math.abs(s2),2/n),z))}return r};
  const M=48,Z=[];for(let z=7.75;z>-7.121;z-=.08)Z.push(z);
  const body=new GB(),R=Z.map(z=>sup(lerpK(K,z,1),lerpK(K,z,2),lerpK(K,z,3),lerpK(K,z,4),z,M));
  body.rings(R,p=>{if(p.z>6.35)return RAD;const cy=(lerpK(K,p.z,2)+lerpK(K,p.z,3))/2;return p.y>cy-.02?UPf(p):LO},null,true,true);
  {const r=R[R.length-1];body.fan(r,V3(0,1.97,-7.12),DK,false)}
  // dorsal spine behind the canopy
  {const Zs=[];for(let z=3.0;z>-5.21;z-=.1)Zs.push(z);const Rs=Zs.map(z=>{const t=(3.0-z)/8.2,yt=2.83-t*t*.38-t*.0,hw=.36-t*.08;return sup(hw,2.2,yt,2.3,z,28)});body.rings(Rs,p=>UPf(p),null,true,true);
   body.fan(Rs[0],V3(0,2.55,3.04),UPf(V3(0,2.6,3)),true);body.fan(Rs[Rs.length-1],V3(0,2.32,-5.25),UPf(V3(0,2.4,-5.2)),false)}
  // chin intake: duct under the fuselage, open mouth
  const dk=new GB(),det=new GB(),mt=new GB();
  {const Zi=[];for(let z=2.78;z>-1.21;z-=.1)Zi.push(z);const Ri=Zi.map(z=>{const t=(2.78-z)/4,hw=.53+t*.12,yb=.9+t*t*.4,yt=1.62;return sup(hw,yb,yt,2.7,z,32)});
   body.rings(Ri,p=>p.y>1.4?UPf(p):LO,null,true,true);
   const r0=Ri[0];const lip=r0.map(p=>V3(p.x*.86,1.26+(p.y-1.26)*.82,2.7));body.rings([r0,lip],()=>C('#8d939a'),null,true,true);
   dk.fan(lip.map(p=>V3(p.x,p.y,2.45)),V3(0,1.26,2.45),C('#0a0b0c'),true);body.rings([lip,lip.map(p=>V3(p.x,p.y,2.45))],()=>C('#2a2d30'),null,true,true)}
  // wing: 40 deg leading edge, leading-edge root extension blending into the fuselage, thin 4% section
  const AF=naca(0,0,.042,12),wing=new GB();
  const wle=x=>{const a=Math.abs(x);return .62-(a-1.0)*.839+3.5*Math.pow(Math.max(0,(1.78-a)/1.03),1.7)},wte=x=>-4.35+(Math.abs(x)-.75)*.18;
  const xs=[];for(let x=-4.62;x<=4.6201;x+=.21)xs.push(+x.toFixed(3));const xs2=xs.filter(x=>Math.abs(x)>=.74);
  const Rw=xs2.map(x=>{const le=wle(x),te=wte(x),c=le-te;return AF.map(([u,y])=>V3(x,CY+y*Math.min(c,3.2),le-u*c))});
  // split into two halves so the root sits inside the fuselage
  const L=Rw.filter((r,i)=>xs2[i]>0),Rr=Rw.filter((r,i)=>xs2[i]<0);
  wing.rings(Rr,p=>p.y>=CY?UPf(p):LO,null,true,false);wing.rings(L,p=>p.y>=CY?UPf(p):LO,null,true,false);
  for(const r of[Rr[0],L[L.length-1]]){const c=r.reduce((a,p)=>a.add(p),V3(0,0,0)).multiplyScalar(1/r.length);wing.fan(r,c,UPf(c),r===Rr[0])}
  // all-moving stabilators with anhedral
  const AS=naca(0,0,.05,10);
  function stab(s){const g=new GB(),piv=V3(s*.95,CY-.02,-6.05),xs3=[];for(let x=.62;x<=3.01;x+=.24)xs3.push(s*x);
    const R2=xs3.map(x=>{const a=Math.abs(x),le=-4.95-(a-.62)*.84,c=2.55-(a-.62)*.66,y0=CY-.02-(a-.62)*.176;return AS.map(([u,y])=>V3(x,y0+y*c,le-u*c).sub(piv))});
    g.rings(R2,p=>UPf(p.clone().add(piv)),null,true,s<0);for(const k of[0,R2.length-1]){const r=R2[k];g.fan(r,r.reduce((a,p)=>a.add(p),V3(0,0,0)).multiplyScalar(1/r.length),UPf(piv),(k===0)!==(s<0))}
    const pv=new THREE.Group();pv.position.copy(piv);const m=new THREE.Mesh(g.geo(),MAT.jskin);m.castShadow=true;m.receiveShadow=true;pv.add(m);return pv}
  // fin (with dorsal fillet) and rudder
  const finShape=pts=>{const sh=new THREE.Shape();pts.forEach(([z,y],k)=>k?sh.lineTo(-z,y):sh.moveTo(-z,y));return sh};
  const fin=(()=>{const g=new THREE.ExtrudeGeometry(finShape([[-2.7,2.42],[-4.1,2.62],[-5.95,5.02],[-6.95,5.05],[-6.55,4.72],[-6.55,2.75],[-7.15,2.4]]),{depth:.13,bevelEnabled:true,bevelThickness:.03,bevelSize:.025,bevelSegments:2,steps:1,curveSegments:4});g.rotateY(PI/2);g.translate(-.065,0,0);
    const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const y=p.getY(i),col=y>4.78?DK:(LV.band&&y>4.25&&y<4.55)?C(LV.band):UPf(V3(p.getX(i),y,p.getZ(i)));c.set([col.r,col.g,col.b],i*3)}g.setAttribute('color',new THREE.BufferAttribute(c,3));return g})();
  function rudder(){const g=new THREE.ExtrudeGeometry(finShape([[-6.55,2.78],[-6.55,4.7],[-7.02,4.7],[-7.18,2.8]]),{depth:.08,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:1,steps:1});g.rotateY(PI/2);g.translate(-.04,0,6.55);
    const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const u=UPf(V3(p.getX(i),p.getY(i),p.getZ(i)-6.55));c.set([u.r,u.g,u.b],i*3)}g.setAttribute('color',new THREE.BufferAttribute(c,3));
    const pv=new THREE.Group();pv.position.set(0,0,-6.55);const m=new THREE.Mesh(g,MAT.jskin);m.castShadow=true;pv.add(m);return pv}
  // ventral fins
  for(const s of[1,-1]){const g=new THREE.ExtrudeGeometry(finShape([[-4.5,0],[-5.85,0],[-5.85,-.42],[-5.25,-.42]]),{depth:.05,bevelEnabled:false});g.rotateY(PI/2);g.rotateZ(s*.55);g.translate(s*.42,1.52,0);det.add(g,null,LO)}
  // engine nozzle: convergent-divergent petals
  {const pr=[[.57,0],[.56,.25],[.53,.5],[.5,.7],[.48,.86]].map(([r,y])=>new THREE.Vector2(r,y));const n=new THREE.LatheGeometry(pr,32);n.rotateX(-PI/2);n.translate(0,1.97,-7.1);mt.add(n,null,C('#5b5754'));
   for(let k=0;k<16;k++){const a=k/16*2*PI;mt.add(new THREE.BoxGeometry(.2,.018,.62),MX(Math.cos(a)*.505,1.97+Math.sin(a)*.505,-7.6,0,0,a+PI/2),C(k%2?'#6c6862':'#4e4b48'))}
   dk.add(new THREE.CircleGeometry(.47,28),MX(0,1.97,-7.35,0,PI),C('#151210'));mt.add(new THREE.TorusGeometry(.3,.03,6,24),MX(0,1.97,-7.33,0,PI),C('#3a3633'));mt.add(new THREE.ConeGeometry(.16,.3,16),MX(0,1.97,-7.25,-PI/2),C('#2b2724'))}
  // wingtip launch rails + short-range missiles; underwing pylons with fuel tanks
  for(const s of[1,-1]){const x=s*4.72;det.add(new THREE.BoxGeometry(.09,.12,2.3),MX(x,CY,-2.9),UPf(V3(x,CY,-2.9)));
    det.add(new THREE.CylinderGeometry(.064,.064,2.75,12),MX(x,CY-.11,-2.6,PI/2),C('#d7d9d6'));det.add(new THREE.ConeGeometry(.064,.32,12),MX(x,CY-.11,-1.07,PI/2),C('#8d9093'));
    for(const r of[0,PI/2]){det.add(new THREE.BoxGeometry(.36,.01,.28),MX(x,CY-.11,-3.8,0,0,r),C('#c9cdd0'));det.add(new THREE.BoxGeometry(.24,.01,.16),MX(x,CY-.11,-1.55,0,0,r),C('#c9cdd0'))}
    det.add(new THREE.CylinderGeometry(.02,.02,.4,6),MX(x,CY-.11,-1.0,PI/2),C('#ccc'));
    const tx=s*2.35;det.add(new THREE.BoxGeometry(.08,.34,1.5),MX(tx,CY-.22,-2.25),UPf(V3(tx,1.8,-2)));
    const tank=new THREE.LatheGeometry([[.001,0],[.14,.25],[.26,.7],[.3,1.2],[.3,2.9],[.26,3.5],[.15,4.0],[.001,4.25]].map(([r,y])=>new THREE.Vector2(r,y)),20);tank.rotateX(PI/2);tank.translate(tx,1.38,-.2);det.add(tank,null,LO);
    for(const r of[-PI/2,0])det.add(new THREE.BoxGeometry(.012,.32,.4),MX(tx,1.38,-4.15,0,0,r),LO);
    det.add(new THREE.BoxGeometry(.05,.35,1.1),MX(s*.95,1.6,-6.0,0,0,s*-.2),LO)}
  // pitot boom, antennas, gun port, refuelling door, air data probes
  mt.add(new THREE.CylinderGeometry(.018,.03,.75,8),MX(0,1.95,8.08,PI/2),C('#bfc3c6'));
  for(const[z,y,r]of[[1.0,2.83,0],[-2.6,2.66,0]])dk.add(new THREE.BoxGeometry(.02,.13,.17),MX(0,y+.05,z,-.4),C('#2c2f33'));
  dk.add(new THREE.BoxGeometry(.02,.12,.16),MX(0,1.47,4.6,.4+PI),C('#2c2f33'));
  dk.add(new THREE.BoxGeometry(.12,.06,.42),MX(-.78,2.1,2.4,0,-.15,0),C('#1b1c1d'));
  for(const s of[1,-1])mt.add(new THREE.CylinderGeometry(.012,.012,.2,6),MX(s*.4,2.0,6.9,PI/2,s*.4,0),C('#bbb'));
  // canopy: one-piece bubble, gold-tinted, with a rear frame
  const can=new THREE.SphereGeometry(1,32,16,0,2*PI,0,PI/2);can.scale(.43,.53,1.6);can.translate(0,2.46,4.35);
  {const ring=[];for(let k=0;k<=16;k++){const a=k/16*PI;ring.push(V3(Math.cos(a)*.45,2.46+Math.sin(a)*.55,2.95))}for(let k=0;k<16;k++)dk.add(new THREE.BoxGeometry(.05,1,.07),along(ring[k],ring[k+1]),C("#2a2c2e"))}
  const cab=new GB();cab.add(new THREE.BoxGeometry(.5,.75,.55),MX(0,2.3,3.55,-.5),C('#2a2c2e'));cab.add(new THREE.BoxGeometry(.78,.32,.42),MX(0,2.45,5.1,.3),C('#1c1d1e'));cab.add(new THREE.BoxGeometry(.32,.18,.04),MX(0,2.72,5.3,-.5),C('#3a5a40'));
  // landing gear (retractable), with doors
  const gear=new GB(),T=C('#1b1c1d'),G2=C('#c8ccd0');
  gear.add(new THREE.CylinderGeometry(.055,.055,.75,10),along(V3(0,.95,2.25),V3(0,.28,2.32)),G2);gear.add(new THREE.CylinderGeometry(.28,.28,.17,20),MX(0,.28,2.35,0,0,PI/2),T);gear.add(new THREE.CylinderGeometry(.12,.12,.19,12),MX(0,.28,2.35,0,0,PI/2),G2);
  gear.add(new THREE.BoxGeometry(.03,.5,.9),MX(.3,.95,1.9),LO);gear.add(new THREE.BoxGeometry(.03,.5,.9),MX(-.3,.95,1.9),LO);
  for(const s of[1,-1]){gear.add(new THREE.CylinderGeometry(.075,.075,1.2,10),along(V3(s*.62,1.45,-1.05),V3(s*1.2,.38,-1.2)),G2);gear.add(new THREE.CylinderGeometry(.04,.04,1.1,8),along(V3(s*.75,1.45,-.6),V3(s*1.15,.5,-1.15)),G2);
    gear.add(new THREE.CylinderGeometry(.38,.38,.23,22),MX(s*1.22,.38,-1.2,0,0,PI/2),T);gear.add(new THREE.CylinderGeometry(.17,.17,.25,14),MX(s*1.22,.38,-1.2,0,0,PI/2),G2);
    gear.add(new THREE.BoxGeometry(.03,.75,1.1),MX(s*.78,1.15,-1.1,0,0,s*.25),LO)}
  const numT=textTex(LV.num,256,128,'bold 96px Arial',LV.numC||'#2b2f33');
  return{body:body.geo(),wing:wing.geo(),fin,det:det.geo(),dk:dk.geo(),mt:mt.geo(),can,cab:cab.geo(),gear:gear.geo(),stab,rudder,numT,UPf};
}
const flameMat=new THREE.MeshBasicMaterial({color:C('#ff9a3c'),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
const flameMat2=new THREE.MeshBasicMaterial({color:C('#6fb6ff'),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
const DECT={};
function decTex(k){if(DECT[k])return DECT[k];const c=document.createElement('canvas'),g=c.getContext('2d');let w=256,h=128;
  if(k==='nostep'){c.width=256;c.height=64;g.font='bold 30px Arial';g.fillStyle='rgba(40,42,45,.85)';g.textAlign='center';g.textBaseline='middle';g.fillText('NO STEP',128,34);g.strokeStyle='rgba(40,42,45,.85)';g.lineWidth=3;g.strokeRect(6,6,244,52)}
  else if(k==='roundel'){c.width=c.height=256;g.fillStyle='rgba(60,66,74,.85)';g.beginPath();g.arc(128,128,110,0,7);g.fill();g.fillStyle='rgba(205,210,214,.9)';g.beginPath();g.arc(128,128,72,0,7);g.fill();g.fillStyle='rgba(60,66,74,.9)';g.beginPath();g.moveTo(128,72);g.lineTo(176,156);g.lineTo(80,156);g.closePath();g.fill()}
  else if(k==='rescue'){c.width=256;c.height=96;g.fillStyle='#e8b524';g.beginPath();g.moveTo(10,30);g.lineTo(170,30);g.lineTo(170,10);g.lineTo(246,48);g.lineTo(170,86);g.lineTo(170,66);g.lineTo(10,66);g.closePath();g.fill();g.fillStyle='#1a1a1a';g.font='bold 26px Arial';g.textBaseline='middle';g.fillText('RESCUE',22,49)}
  else if(k==='danger'){c.width=256;c.height=128;g.fillStyle='#c8281f';g.beginPath();g.moveTo(128,8);g.lineTo(248,120);g.lineTo(8,120);g.closePath();g.fill();g.fillStyle='#fff';g.font='bold 24px Arial';g.textAlign='center';g.fillText('DANGER',128,92);g.fillText('INTAKE',128,64)}
  else if(k==='stencil'){c.width=512;c.height=128;g.fillStyle='rgba(38,40,43,.8)';g.font='bold 17px Arial';const L=['JET FUEL JP-8   CAP 3.2 L','GROUND HERE  ⏚','HYD SERVICE  MIL-PRF-87257','A/C 88-0042   USE NO OIL'];L.forEach((t,i)=>g.fillText(t,8,24+i*28))}
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return DECT[k]=t}
const decMat={};function decal(G,k,w,h,x,y,z,rx,ry,rz,op){const m=decMat[k]||(decMat[k]=new THREE.MeshStandardMaterial({map:decTex(k),transparent:true,depthWrite:false,roughness:.55,metalness:0,polygonOffset:true,polygonOffsetFactor:-3,opacity:op||1}));
  const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);o.position.set(x,y,z);o.rotation.set(rx||0,ry||0,rz||0,'YXZ');o.receiveShadow=true;G.add(o);return o}
const _rc=new THREE.Raycaster();
function decalAt(G,targets,k,w,h,o,d,spin,op){G.updateMatrixWorld(true);_rc.set(o,d);const hit=_rc.intersectObjects(targets,false)[0];if(!hit||!hit.face)return null;
  const n=hit.face.normal.clone();if(n.dot(d)>0)n.negate();const m=decal(G,k,w,h,0,0,0,0,0,0,op);m.position.copy(hit.point).addScaledVector(n,.006);
  m.quaternion.setFromUnitVectors(V3(0,0,1),n);if(spin)m.rotateZ(spin);return m}
function jetDecals(G,B){const TB=[G.children[0]],TW=[G.children[1]];
  for(const s of[1,-1]){const dn=V3(0,-1,0),sd=V3(-s,0,0);
    decalAt(G,TW,'nostep',.85,.21,V3(s*2.25,5,-3.5),dn,s>0?PI/2:-PI/2,.8);decalAt(G,TW,'nostep',.55,.14,V3(s*1.3,5,-.6),dn,s>0?PI/2:-PI/2,.7);
    decalAt(G,TW,'roundel',.95,.95,V3(s*3.25,5,-2.75),dn,0);decalAt(G,TB,'roundel',.55,.55,V3(s*3,2.18,-3.2),sd,0);
    decalAt(G,TB,'danger',.36,.18,V3(s*3,1.27,2.3),sd,0);decalAt(G,TB,'rescue',.5,.18,V3(s*3,2.25,2.6),sd,s>0?0:PI);decalAt(G,TB,'stencil',.8,.2,V3(s*3,2.05,-.4),sd,0,.85)}}
function makeJet(li){const B=getJB(li|0),G=new THREE.Group(),mk=(g,m,sh)=>{const o=new THREE.Mesh(g,m);o.castShadow=sh!==false;o.receiveShadow=true;G.add(o);return o};
  mk(B.body,MAT.jskin);mk(B.wing,MAT.jskin);mk(B.fin,MAT.jskin);mk(B.det,MAT.jskin);mk(B.dk,MAT.dark);mk(B.mt,MAT.metal);mk(B.cab,MAT.cab,false);
  const can=new THREE.Mesh(B.can,new THREE.MeshPhysicalMaterial({color:C('#c9a55a'),roughness:.02,metalness:.3,transparent:true,opacity:.45,depthWrite:false,envMapIntensity:2.5,clearcoat:1}));G.add(can);
  const gear=mk(B.gear,MAT.tire);gear.material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6,metalness:.3});
  const sL=B.stab(1),sR=B.stab(-1),rud=B.rudder();G.add(sL,sR,rud);
  for(const s of[1,-1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(.9,.45),new THREE.MeshStandardMaterial({map:B.numT,transparent:true,depthWrite:false,roughness:.5,polygonOffset:true,polygonOffsetFactor:-2}));m.position.set(s*.1,3.55,-5.15);m.rotation.y=s*PI/2;G.add(m)}
  jetDecals(G,B);
  const fl=new THREE.Mesh(new THREE.ConeGeometry(.46,4.2,20,1,true),flameMat.clone());fl.rotation.x=-PI/2;fl.position.set(0,1.97,-9.95);G.add(fl);
  const fl2=new THREE.Mesh(new THREE.ConeGeometry(.36,2.2,16,1,true),flameMat2.clone());fl2.rotation.x=-PI/2;fl2.position.set(0,1.97,-8.95);G.add(fl2);
  const L=(c,x,y,z,s)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(s||.05,8,6),lampMat(c));m.position.set(x,y,z);G.add(m);return m};
  const navL=L('#ff2a1a',.7,1.62,2.0,.04),navR=L('#22ff5a',-.7,1.62,2.0,.04),navT=L('#ffffff',0,5.0,-6.98),beacon=L('#ff1a10',0,5.08,-6.3),strL=L('#ffffff',4.72,1.98,-1.75,.035),strR=L('#ffffff',-4.72,1.98,-1.75,.035),land=L('#fff6dc',0,.72,2.42,.06);
  const pil=new THREE.Group();{const sk=new THREE.MeshStandardMaterial({color:C('#6b6e4a'),roughness:.7}),hm=new THREE.MeshStandardMaterial({color:C('#dfe2e4'),roughness:.35});
    const t=new THREE.Mesh(new THREE.BoxGeometry(.42,.5,.3),sk);t.position.set(0,2.45,3.85);const hd=new THREE.Mesh(new THREE.SphereGeometry(.15,14,10),hm);hd.position.set(0,2.88,3.95);pil.add(t,hd)}pil.visible=false;G.add(pil);
  scene.add(G);
  const S={flapL:new THREE.Group(),flapR:new THREE.Group(),ailL:new THREE.Group(),ailR:new THREE.Group()};
  return{G,S,elev:sL,elev2:sR,rud,gear,fl,fl2,pr:new THREE.Group(),pm:new THREE.Group(),disc:{material:{opacity:0}},lights:{navL,navR,navT,beacon,strL,strR,land},pil,jet:true};
}

/* ---------- business jet (twin rear-mounted turbofans, T-tail, swept wing with winglets; fictional markings) ---------- */
const BLIV=[{a:'#14284a',b:'#b8923c',reg:'4X-CBJ'},{a:'#6a0f1c',b:'#8d949a',reg:'4X-CRV'},{a:'#2f3338',b:'#c7342c',reg:'4X-CGX'}];
const BBS=[];const getBB=i=>BBS[i]||(BBS[i]=buildBiz(BLIV[i]));
function buildBiz(LV){
  const WH=C('#f4f4f1'),A=C(LV.a),B2=C(LV.b),BEL=C('#c9ccce'),GL=C('#0d1216'),DK=C('#26292c'),MET=C('#9a9da0');
  const K=[[7.6,.02,1.74,1.78,2],[7.25,.34,1.45,2.12,2],[6.5,.64,1.22,2.42,2.1],[5.5,.8,1.1,2.6,2.2],[4.4,.87,1.06,2.7,2.3],[2,.9,1.05,2.74,2.35],[-2,.9,1.05,2.74,2.35],[-3.4,.85,1.13,2.72,2.25],[-4.8,.7,1.4,2.66,2.15],[-6.2,.46,1.8,2.58,2],[-7.45,.07,2.22,2.42,2]];
  const M=76,Z=[];for(let z=7.6;z>-7.451;z-=.075)Z.push(z);
  const ring=(z,s)=>{s=s||1;const hw=lerpK(K,z,1)*s,yb=lerpK(K,z,2),yt=lerpK(K,z,3),n=lerpK(K,z,4),cy=(yb+yt)/2,ry=(yt-yb)/2*s,r=[];for(let j=0;j<M;j++){const a=j/M*2*PI,c=Math.cos(a),s2=Math.sin(a);r.push(V3(hw*Math.sign(c)*Math.pow(Math.abs(c),2/n),cy+ry*Math.sign(s2)*Math.pow(Math.abs(s2),2/n),z))}return r};
  const cheat=z=>1.62+Math.max(0,z-4.6)*.12+Math.max(0,-z-2.5)*.14;
  const ws=p=>{if(p.z>5.15&&p.z<6.55){const yl=2.16+(p.z-5.15)*-.04,yh=2.5-(p.z-5.15)*.2;if(p.y>yl&&p.y<yh&&Math.abs(p.x)>.03)return true}return false};
  const fcol=p=>{if(ws(p))return GL;const hw=lerpK(K,p.z,1),side=Math.abs(p.x)>.5*hw;const cy=(lerpK(K,p.z,2)+lerpK(K,p.z,3))/2;
    const d=p.y-cheat(p.z);if(d<-.42&&p.y<cy-.62)return BEL;if(d<0)return A;if(d<.1&&side)return B2;
    if(p.z<-6.4&&p.y>2.3)return A;return WH};
  const body=new GB();const R=Z.map(z=>ring(z));body.rings(R,fcol,null,true,true);
  {const rl=R[R.length-1];body.fan(rl,V3(0,2.32,-7.5),A,false);const r0=R[0];body.fan(r0,V3(0,1.76,7.64),WH,true)}
  // wing: low, 27deg sweep, NACA 64-ish (cambered 4-digit), dihedral, winglets
  const AF=naca(.02,.4,.11,12),wing=new GB();
  const wch=x=>{const a=Math.abs(x);return 3.1-(a-.85)/6.85*2.0},wle=x=>1.15-(Math.abs(x)-.85)*.5,wy=x=>1.18+Math.abs(x)*.052;
  const xs=[];for(let x=-7.7;x<=7.7001;x+=.35)xs.push(+x.toFixed(3));
  const Rw=xs.map(x=>{const a=Math.max(Math.abs(x),.85),c=wch(a),le=wle(a),tw=-(a-.85)/6.85*.04;return AF.map(([u,y])=>V3(x,wy(a)+y*c+(u-.25)*c*Math.sin(tw),le-u*c))});
  wing.rings(Rw,p=>{const a=Math.abs(p.x);return a>7.2?A:WH},null,true,false);
  for(const s of[0,xs.length-1]){const r=Rw[s];wing.fan(r,r.reduce((a,p)=>a.add(p),V3(0,0,0)).multiplyScalar(1/r.length),A,s===0)}
  // winglets
  const finShape=pts=>{const sh=new THREE.Shape();pts.forEach(([z,y],k)=>k?sh.lineTo(-z,y):sh.moveTo(-z,y));return sh};
  const colG=(g,fn)=>{const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const u=fn(V3(p.getX(i),p.getY(i),p.getZ(i)));c.set([u.r,u.g,u.b],i*3)}g.setAttribute('color',new THREE.BufferAttribute(c,3));return g};
  const det=new GB(),dk=new GB(),mt=new GB(),win=new GB(),cab=new GB();
  for(const s of[1,-1]){const tx=7.72,ty=wy(7.7),tz=wle(7.7);
    const g=new THREE.ExtrudeGeometry(finShape([[0,0],[-.55,1.25],[-.95,1.3],[-1.1,0]]),{depth:.06,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:1,steps:1});g.rotateY(PI/2);g.translate(-.03,0,0);g.rotateZ(-s*.22);g.translate(s*tx,ty,tz);
    colG(g,()=>A);det.add(g,null,WH);
    // flap track fairings
    for(const fx of[2.2,3.7,5.1])det.add(new THREE.SphereGeometry(1,10,6),MX(s*fx,wy(fx)-.08,wle(fx)-wch(fx)*.85,0,0,0,.08,.08,.55),WH);
  }
  // engines: lathe nacelles on pylons
  const np=[[.35,0],[.47,.05],[.52,.25],[.55,.9],[.54,1.7],[.49,2.4],[.4,2.85],[.36,3.0]].map(([r,y])=>new THREE.Vector2(r,y));
  for(const s of[1,-1]){const ex=s*1.62,ey=2.36,ez0=-2.55;
    const n=new THREE.LatheGeometry(np,32);n.rotateX(-PI/2);n.translate(ex,ey,ez0);det.add(n,null,WH);
    const lip=new THREE.TorusGeometry(.4,.06,10,32);lip.translate(ex,ey,ez0);mt.add(lip,null,C('#c9ccd0'));
    dk.add(new THREE.CircleGeometry(.4,28),MX(ex,ey,ez0-.15,0,0,0),C('#16181a'));
    for(let k=0;k<18;k++){const a=k/18*2*PI;dk.add(new THREE.BoxGeometry(.3,.012,.04),MX(ex+Math.cos(a)*.2,ey+Math.sin(a)*.2,ez0-.17,0,.35,a),C('#5a5d60'))}
    dk.add(new THREE.ConeGeometry(.12,.3,16),MX(ex,ey,ez0-.05,PI/2),C('#2a2c2e'));
    mt.add(new THREE.CylinderGeometry(.34,.3,.35,24,1,true),MX(ex,ey,ez0-3.12,PI/2),MET);mt.add(new THREE.ConeGeometry(.17,.5,16),MX(ex,ey,ez0-3.2,-PI/2),C('#3c3a38'));
    det.add(new THREE.BoxGeometry(.75,.16,1.5),MX(s*1.02,2.36,-3.9,0,0,0),WH);
    // windows (oval cabin row)
    for(let k=0;k<7;k++){const z=3.1-k*.82,y=2.2,hw=lerpK(K,z,1),yb=lerpK(K,z,2),yt=lerpK(K,z,3),nn=lerpK(K,z,4),cy=(yb+yt)/2,ry=(yt-yb)/2,t=Math.min(.999,Math.abs((y-cy)/ry)),x=hw*Math.pow(1-Math.pow(t,nn),1/nn)+.004;
      win.add(new THREE.CircleGeometry(.15,20),MX(s*x,y,z,0,s*PI/2,0,1,1.25,1),GL);mt.add(new THREE.RingGeometry(.15,.175,20),MX(s*(x-.001),y,z,0,s*PI/2,0,1,1.25,1),C('#b9bdc0'))}
    // entry door outline (left), emergency exit
    if(s>0){const z=4.55,x=.88;for(const[a,b,c,d]of[[x,1.45,z,0],[x,2.55,z,0]])dk.add(new THREE.BoxGeometry(.01,.012,.82),MX(a,b,c),C('#8e9296'));for(const zz of[4.14,4.96])dk.add(new THREE.BoxGeometry(.01,1.1,.012),MX(x,2.0,zz),C('#8e9296'))}
  }
  // T-tail: swept fin, horizontal stab on top (elevators are separate)
  const fin=colG((()=>{const g=new THREE.ExtrudeGeometry(finShape([[-4.7,2.5],[-6.55,4.95],[-7.45,5.0],[-7.15,2.9],[-7.4,2.35]]),{depth:.14,bevelEnabled:true,bevelThickness:.025,bevelSize:.02,bevelSegments:2,steps:1});g.rotateY(PI/2);g.translate(-.07,0,0);return g})(),p=>p.y>4.55?A:p.y>4.35?B2:A);
  const AT=naca(0,0,.1,10);
  function stabT(s){const g=new GB(),xs2=[];for(let x=.05;x<=2.851;x+=.35)xs2.push(s*x);const piv=V3(0,5.0,-7.35);
    const R2=xs2.map(x=>{const a=Math.abs(x),c=1.25-a*.18,le=-6.55-a*.42;return AT.map(([u,y])=>V3(x,5.0+y*c+a*-.02,le-u*c).sub(piv))});g.rings(R2,()=>WH,null,true,false);
    for(const k of[0,R2.length-1]){const r=R2[k];g.fan(r,r.reduce((a,p)=>a.add(p),V3(0,0,0)).multiplyScalar(1/r.length),WH,k===0)}
    const pv=new THREE.Group();pv.position.copy(piv);const m=new THREE.Mesh(g.geo(),MAT.bskin);m.castShadow=true;pv.add(m);return pv}
  dk.add(new THREE.SphereGeometry(1,16,10),MX(0,5.0,-6.9,0,0,0,.16,.14,.75),A);
  function rudder(){const g=colG((()=>{const gg=new THREE.ExtrudeGeometry(finShape([[-7.2,2.95],[-7.42,4.85],[-7.85,4.8],[-7.8,3.0]]),{depth:.08,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:1,steps:1});gg.rotateY(PI/2);gg.translate(-.04,0,7.2);return gg})(),()=>A);
    const pv=new THREE.Group();pv.position.set(0,0,-7.2);const m=new THREE.Mesh(g,MAT.bskin);m.castShadow=true;pv.add(m);return pv}
  // antennas, pitot, wingroot fairing
  for(const s of[1,-1]){mt.add(new THREE.CylinderGeometry(.01,.01,.3,6),MX(s*.72,2.05,6.3,PI/2),C('#bbb'));det.add(new THREE.SphereGeometry(1,16,8),MX(s*.82,1.32,-.4,0,0,0,.35,.28,2.4),BEL)}
  dk.add(new THREE.BoxGeometry(.03,.25,.3),MX(0,2.85,1.2,-.4),C('#2a2c2e'));dk.add(new THREE.BoxGeometry(.03,.18,.25),MX(0,.98,-1.8,.4),C('#2a2c2e'));
  // cockpit interior
  cab.add(new THREE.BoxGeometry(1.2,.3,.4),MX(0,1.95,5.75,.3),C('#1d1f21'));for(const s of[1,-1]){cab.add(new THREE.BoxGeometry(.48,.14,.5),MX(s*.32,1.5,4.9),C('#cbbfa8'));cab.add(new THREE.BoxGeometry(.48,.7,.12),MX(s*.32,1.9,4.62,-.15),C('#cbbfa8'))}
  // landing gear (retractable): nose leg + twin mains
  const gear=new GB(),T=C('#1b1c1d'),G2=C('#c8ccd0');
  gear.add(new THREE.CylinderGeometry(.06,.06,1.0,10),along(V3(0,1.2,5.35),V3(0,.26,5.4)),G2);for(const s of[1,-1])gear.add(new THREE.CylinderGeometry(.26,.26,.15,20),MX(s*.1,.26,5.4,0,0,PI/2),T);
  for(const s of[1,-1]){gear.add(new THREE.CylinderGeometry(.08,.08,1.05,10),along(V3(s*1.5,1.2,-.5),V3(s*1.65,.34,-.6)),G2);gear.add(new THREE.CylinderGeometry(.34,.34,.22,22),MX(s*1.65,.34,-.6,0,0,PI/2),T);gear.add(new THREE.CylinderGeometry(.15,.15,.24,14),MX(s*1.65,.34,-.6,0,0,PI/2),G2);
    gear.add(new THREE.BoxGeometry(.02,.5,.7),MX(s*1.45,1.0,-.5,0,0,s*.1),WH)}
  const regT=textTex(LV.reg,512,96,'bold 78px Arial, sans-serif','#f2f2ee');
  return{body:body.geo(),wing:wing.geo(),fin,det:det.geo(),dk:dk.geo(),mt:mt.geo(),win:win.geo(),cab:cab.geo(),gear:gear.geo(),stabT,rudder,regT};
}
function makeBiz(li){const B=getBB(li|0),G=new THREE.Group(),mk=(g,m,sh)=>{const o=new THREE.Mesh(g,m);o.castShadow=sh!==false;o.receiveShadow=true;G.add(o);return o};
  mk(B.body,MAT.bskin);mk(B.wing,MAT.bskin);mk(B.fin,MAT.bskin);mk(B.det,MAT.bskin);mk(B.dk,MAT.dark);mk(B.mt,MAT.metal);mk(B.win,MAT.winDk,false);mk(B.cab,MAT.cab,false);
  const gear=mk(B.gear,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.55,metalness:.35}));
  const sL=B.stabT(1),sR=B.stabT(-1),rud=B.rudder();G.add(sL,sR,rud);
  for(const s of[1,-1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.28),new THREE.MeshStandardMaterial({map:B.regT,transparent:true,depthWrite:false,roughness:.3,polygonOffset:true,polygonOffsetFactor:-2}));m.position.set(s*.095,3.75,-6.75);m.rotation.y=s*PI/2;G.add(m)}
  const dummy=()=>new THREE.Mesh(new THREE.BufferGeometry(),flameMat.clone());
  const L=(c,x,y,z,s)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(s||.05,8,6),lampMat(c));m.position.set(x,y,z);G.add(m);return m};
  const navL=L('#ff2a1a',7.78,1.62,-1.9),navR=L('#22ff5a',-7.78,1.62,-1.9),navT=L('#ffffff',0,5.05,-7.5),beacon=L('#ff1a10',0,2.78,0),strL=L('#ffffff',7.8,1.62,-2.1),strR=L('#ffffff',-7.8,1.62,-2.1),land=L('#fff6dc',0,1.0,5.45,.06);
  const pil=new THREE.Group();{const sk=new THREE.MeshStandardMaterial({color:C('#c58f6a'),roughness:.7}),sh=new THREE.MeshStandardMaterial({color:C('#22252a'),roughness:.8});
    const t=new THREE.Mesh(new THREE.BoxGeometry(.42,.5,.26),sh);t.position.set(.32,1.82,4.95);const hd=new THREE.Mesh(new THREE.SphereGeometry(.11,14,10),sk);hd.position.set(.32,2.2,4.98);pil.add(t,hd)}pil.visible=false;G.add(pil);
  scene.add(G);
  const S={flapL:new THREE.Group(),flapR:new THREE.Group(),ailL:new THREE.Group(),ailR:new THREE.Group()};
  return{G,S,elev:sL,elev2:sR,rud,gear,fl:dummy(),fl2:dummy(),noAB:true,pr:new THREE.Group(),pm:new THREE.Group(),disc:{material:{opacity:0}},lights:{navL,navR,navT,beacon,strL,strR,land},pil,jet:true};
}

/*@include src/liner.js*/
/*@include src/fp.js*/
/* =========================================================== HELICOPTER =========================================================== */
/* light single-engine utility helicopter (3-blade main rotor, enclosed tail boom, skids) — fictional markings */
const HLIV=[{a:'#b51f28',b:'#f3f3ef',reg:'4X-BHA'},{a:'#163a78',b:'#f3f3ef',reg:'4X-BNW',txt:'NEWS 12'},{a:'#0f1f3d',b:'#f3f3ef',reg:'4X-PLC',txt:'משטרה',pol:1}];
const HBS=[];const getHB=i=>HBS[i]||(HBS[i]=buildHeli(HLIV[i]));
function buildHeli(LV){
  const A=C(LV.a),Bc=C(LV.b),GL=C('#0d1216'),DK=C('#26292c'),GR=C('#5c6166'),MET=C('#9a9da0');
  const sup=(hw,yb,yt,n,z,M)=>{const cy=(yb+yt)/2,ry=(yt-yb)/2,r=[];for(let j=0;j<M;j++){const a=j/M*2*PI,c=Math.cos(a),s2=Math.sin(a);r.push(V3(hw*Math.sign(c)*Math.pow(Math.abs(c),2/n),cy+ry*Math.sign(s2)*Math.pow(Math.abs(s2),2/n),z))}return r};
  const K=[[2.78,.05,1.02,1.12,2],[2.55,.46,.7,1.55,2],[2.1,.72,.58,1.86,2.2],[1.3,.82,.55,2.02,2.5],[0,.84,.55,2.07,2.7],[-1.0,.8,.58,2.07,2.6],[-1.8,.64,.74,2.02,2.3],[-2.4,.44,1.04,1.94,2.1],[-2.95,.32,1.3,1.86,2]];
  const glass=p=>{if(p.z>1.05&&p.y>1.02+Math.max(0,(2.5-p.z))*0&&p.y<1.98&&!(Math.abs(p.x)<.04&&p.z<2.4))return p.y>1.0;if(Math.abs(p.x)>.6&&p.y>1.12&&p.y<1.86&&p.z>-1.05&&p.z<.95&&!(p.z>-.08&&p.z<.04))return true;return false};
  const col=p=>{if(glass(p))return GL;if(p.y<.92)return Bc;const s=p.y-(1.0+Math.max(0,-p.z-1)*.12);if(s>-.06&&s<.06)return A;if(p.y>1.92||p.z<-1.4)return A;return Bc};
  const M=56,Z=[];for(let z=2.78;z>-2.951;z-=.07)Z.push(z);
  const body=new GB(),R=Z.map(z=>sup(lerpK(K,z,1),lerpK(K,z,2),lerpK(K,z,3),lerpK(K,z,4),z,M));body.rings(R,col,null,true,true);
  body.fan(R[0],V3(0,1.07,2.8),col(V3(0,1.07,2.8)),true);
  // engine cowling and tail boom
  {const Zc=[];for(let z=.9;z>-2.31;z-=.1)Zc.push(z);const Rc=Zc.map(z=>{const t=(z+2.3)/3.2;return sup(.44*Math.min(1,t*2.2+.2),1.9,2.52-Math.max(0,.9-t)*.1,2.6,z,28)});body.rings(Rc,()=>A,null,true,true);body.fan(Rc[0],V3(0,2.2,.95),A,true);body.fan(Rc[Rc.length-1],V3(0,2.2,-2.35),A,false)}
  {const Zb=[];for(let z=-2.6;z>-7.31;z-=.12)Zb.push(z);const Rb=Zb.map(z=>{const t=(-2.6-z)/4.7,r=.33-t*.2;return sup(r,1.62-r+t*.12,1.62+r*.9+t*.12,2,z,22)});body.rings(Rb,p=>p.y>1.76+(-2.6-p.z)*.025?A:Bc,null,true,true);body.fan(Rb[Rb.length-1],V3(0,1.75,-7.35),A,false)}
  const det=new GB(),dk=new GB(),mt=new GB();
  // fin (above and below the boom), horizontal stabiliser with end plates
  const finShape=pts=>{const sh=new THREE.Shape();pts.forEach(([z,y],k)=>k?sh.lineTo(-z,y):sh.moveTo(-z,y));return sh};
  {const g=new THREE.ExtrudeGeometry(finShape([[-6.55,1.75],[-7.15,2.85],[-7.55,2.85],[-7.35,1.8],[-7.45,1.1],[-7.1,1.15]]),{depth:.08,bevelEnabled:true,bevelThickness:.015,bevelSize:.015,bevelSegments:1,steps:1});g.rotateY(PI/2);g.translate(-.04,0,0);det.add(g,null,A)}
  for(const s of[1,-1]){det.add(new THREE.BoxGeometry(1.3,.05,.42),MX(s*.75,1.8,-5.7,0,0,0),Bc);det.add(new THREE.BoxGeometry(.04,.36,.4),MX(s*1.4,1.84,-5.72),A)}
  // skids: tubes with upturned toes, two cross tubes
  for(const s of[1,-1]){const x=s*1.08;mt.add(new THREE.CylinderGeometry(.045,.045,3.1,10),MX(x,.06,-.05,PI/2),MET);mt.add(new THREE.CylinderGeometry(.045,.045,.5,10),along(V3(x,.06,1.5),V3(x,.32,1.82)),MET);
    for(const z of[.95,-.85]){mt.add(new THREE.CylinderGeometry(.05,.05,1,10),along(V3(x,.06,z),V3(s*.62,.62,z)),MET)}det.add(new THREE.BoxGeometry(.28,.3,.6),MX(s*.62,.7,.95),Bc)}
  // doors (outline), steps, antennas, exhaust, cargo hook, searchlight / camera ball
  for(const s of[1,-1]){const x=s*.84;for(const z of[-1.08,.97])dk.add(new THREE.BoxGeometry(.012,1.0,.02),MX(x,1.38,z),C('#30343a'));dk.add(new THREE.BoxGeometry(.012,.02,2.05),MX(x,.88,-.05),C('#30343a'));mt.add(new THREE.BoxGeometry(.02,.03,.14),MX(s*.86,1.3,.85),MET)}
  dk.add(new THREE.CylinderGeometry(.13,.16,.42,14),MX(.24,2.25,-2.35,PI/2),C('#3a3633'));dk.add(new THREE.CylinderGeometry(.13,.13,.42,14),MX(-.24,2.25,-2.35,PI/2),C('#3a3633'));
  for(const s of[1,-1])dk.add(new THREE.BoxGeometry(.03,.25,.55),MX(s*.4,2.3,.2),C('#1b1d1f'));
  dk.add(new THREE.BoxGeometry(.02,.25,.2),MX(0,.5,-1.6,.35),C('#2c2f33'));dk.add(new THREE.BoxGeometry(.02,.28,.18),MX(0,2.55,-1.7,-.4),C('#2c2f33'));
  if(LV.txt){mt.add(new THREE.SphereGeometry(.2,14,10),MX(0,.42,2.05),C('#8e9398'));dk.add(new THREE.CircleGeometry(.1,14),MX(0,.42,2.25),C('#0a0a0a'))}
  // cabin interior (visible through the glass): seats, panel, pilots' sticks
  const cab=new GB();cab.add(new THREE.BoxGeometry(1.4,.32,.4),MX(0,1.15,1.9,.35),C('#1c1d1e'));for(const s of[1,-1]){cab.add(new THREE.BoxGeometry(.5,.14,.5),MX(s*.38,.88,.95),C('#4b4e52'));cab.add(new THREE.BoxGeometry(.5,.7,.12),MX(s*.38,1.25,.68,-.12),C('#4b4e52'))}
  cab.add(new THREE.BoxGeometry(1.5,.14,.5),MX(0,.88,-.35),C('#4b4e52'));cab.add(new THREE.BoxGeometry(1.5,.7,.12),MX(0,1.25,-.62,-.1),C('#4b4e52'));cab.add(new THREE.BoxGeometry(1.6,.05,3.6),MX(0,.62,0),C('#2a2b2c'));
  // main rotor: mast, hub, 3 blades (tips painted), tail rotor 2 blades
  const mast=new GB();mast.add(new THREE.CylinderGeometry(.09,.12,.5,12),MX(0,0,0),MET);mast.add(new THREE.CylinderGeometry(.28,.28,.12,16),MX(0,.24,0),C('#3c3f42'));mast.add(new THREE.SphereGeometry(.2,14,8,0,2*PI,0,PI/2),MX(0,.29,0),C('#55595d'));
  const blades=new GB();for(let k=0;k<3;k++){const a=k/3*2*PI;for(let i=0;i<10;i++){const r0=.25+i*.5,r1=r0+.5,tw=-.12+i*.012;const m=new THREE.Matrix4().makeRotationY(a).multiply(new THREE.Matrix4().compose(V3(0,.25,(r0+r1)/2),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0,tw)),V3(1,1,1)));
    blades.add(new THREE.BoxGeometry(.3,.035,.5),m,i===9?C('#e8c22b'):C('#2b2e31'))}}
  const tblades=new GB();for(const s of[1,-1]){tblades.add(new THREE.BoxGeometry(.04,.14,.85),MX(0,s*.45,0,0,0,0),DK);tblades.add(new THREE.BoxGeometry(.045,.14,.1),MX(0,s*.84,0),C('#e8c22b'))}tblades.add(new THREE.CylinderGeometry(.07,.07,.12,10),MX(0,0,0,0,0,PI/2),MET);
  // police: wording on the boom, a stripe and roof light bar
  const regT=textTex(LV.txt||LV.reg,512,96,'bold 70px Arial, sans-serif',LV.pol?'#f3f3ef':'#1b1d20'),reg2=textTex(LV.reg,512,96,'bold 70px Arial, sans-serif',LV.pol?'#f3f3ef':'#1b1d20');
  return{body:body.geo(),det:det.geo(),dk:dk.geo(),mt:mt.geo(),cab:cab.geo(),mast:mast.geo(),blades:blades.geo(),tblades:tblades.geo(),regT,reg2};
}
const rotorDiscTex=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),gr=g.createRadialGradient(128,128,10,128,128,128);gr.addColorStop(0,'rgba(30,30,30,0)');gr.addColorStop(.15,'rgba(30,30,30,.1)');gr.addColorStop(.9,'rgba(35,35,35,.13)');gr.addColorStop(.94,'rgba(230,190,40,.22)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,256,256);const t=new THREE.CanvasTexture(c);return t})();
const POLH=[];
function makeHeli(li,noScene){const B=getHB(li|0),G=new THREE.Group(),mk=(g,m,sh)=>{const o=new THREE.Mesh(g,m);o.castShadow=sh!==false;o.receiveShadow=true;G.add(o);return o};
  mk(B.body,MAT.paint);mk(B.det,MAT.paint);mk(B.dk,MAT.dark);mk(B.mt,MAT.metal);mk(B.cab,MAT.cab,false);
  const mr=new THREE.Group();mr.position.set(0,2.55,-.1);mr.add(new THREE.Mesh(B.mast,MAT.metal));const bl=new THREE.Mesh(B.blades,MAT.prop);bl.castShadow=true;mr.add(bl);G.add(mr);
  const disc=new THREE.Mesh(new THREE.CircleGeometry(5.25,48),new THREE.MeshBasicMaterial({map:rotorDiscTex,transparent:true,depthWrite:false,opacity:0,side:THREE.DoubleSide}));disc.rotation.x=-PI/2;disc.position.set(0,2.81,-.1);G.add(disc);
  const tr=new THREE.Group();tr.position.set(.16,2.15,-7.1);tr.add(new THREE.Mesh(B.tblades,MAT.prop));G.add(tr);
  for(const s of[1,-1]){const m=new THREE.Mesh(new THREE.PlaneGeometry(1.7,.32),new THREE.MeshStandardMaterial({map:s>0?B.regT:B.reg2,transparent:true,depthWrite:false,roughness:.4,polygonOffset:true,polygonOffsetFactor:-2}));m.position.set(s*.27,1.85,-4.0);m.rotation.y=s*PI/2;G.add(m)}
  const L=(c,x,y,z,s)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(s||.045,8,6),lampMat(c));m.position.set(x,y,z);G.add(m);return m};
  const navL=L('#ff2a1a',1.42,1.84,-5.72),navR=L('#22ff5a',-1.42,1.84,-5.72),navT=L('#ffffff',0,2.86,-7.5),beacon=L('#ff1a10',0,2.6,-1.6,.06),strL=L('#ffffff',0,.48,-1.0,.04),strR=L('#ffffff',0,2.9,-7.4,.03),land=L('#fff6dc',0,.55,1.9,.07);
  const pol=HLIV[li|0].pol?[L('#ff2020',.3,2.58,.6,.06),L('#2040ff',-.3,2.58,.6,.06)]:null;
  const pil=new THREE.Group();{const sk=new THREE.MeshStandardMaterial({color:C('#c58f6a'),roughness:.7}),sh=new THREE.MeshStandardMaterial({color:C('#2d3640'),roughness:.8}),hs=new THREE.MeshStandardMaterial({color:C('#e8e8e8'),roughness:.4});
    const t=new THREE.Mesh(new THREE.BoxGeometry(.42,.5,.26),sh);t.position.set(.38,1.2,.9);const hd=new THREE.Mesh(new THREE.SphereGeometry(.13,14,10),hs);hd.position.set(.38,1.6,.92);pil.add(t,hd)}pil.visible=false;G.add(pil);
  if(!noScene)scene.add(G);
  return{G,mr,bl,disc,tr,lights:{navL,navR,navT,beacon,strL,strR,land},pol,pil,heli:true};
}
function newHeli(x,z,h,o){o=o||{};const m=makeHeli(o.li);const y=Math.max(groundY(x,z),roofAt(x,z,999))+.002;
  const V=Object.assign({type:'heli',kind:'heli',n:'מסוק',m,p:V3(x,y,z),q:new THREE.Quaternion().setFromEuler(new THREE.Euler(0,h,0,'YXZ')),v:V3(0,0,0),yaw:h,pit:0,rol:0,rr:0,onG:true,dead:false,ctl:{e:0,a:0,r:0,u:0},spawn:{x,z,h,o:Object.assign({},o)},col:'#ffffff',thr:0,spd:0},o);LIST.push(V);place(V);return V}
// highest static box roof under a point (lets helicopters land on rooftops)
function roofAt(x,z,y){let top=-99;const c=cells.get(ck(Math.floor(x/CELL),Math.floor(z/CELL)));if(c)for(const q of c.b){if(x<q.x0||x>q.x1||z<q.z0||z>q.z1||q.h>y+.9||q.glass)continue;if(q.h>top)top=q.h}return top}
function heliStep(V,dt){const c=V.ctl,Mm=1650,g=9.81,on=V.eng&&!V.dead;
  V.rr+=((on?1:0)-V.rr)*Math.min(1,dt*(on?.45:.18));V.thr=V.rr;
  const vel=V.v,spd=vel.length();
  const f=_f.set(Math.sin(V.yaw),0,Math.cos(V.yaw)),fs=vel.dot(f);
  // attitude: stick sets a target attitude, the aircraft eases into it and levels itself when released
  const tp=V.onG?0:c.e*.5,tr=V.onG?0:c.a*.5;V.pit+=(tp-V.pit)*Math.min(1,dt*5);V.rol+=(tr-V.rol)*Math.min(1,dt*5);
  const yr=(V.rr>.5?-c.r*2.4:0)-(V.onG?0:V.rol*cl(Math.abs(fs)/10,0,1)*2.6*Math.sign(fs||1));V.yaw+=yr*dt;
  V.q.setFromEuler(_e.set(V.pit,V.yaw,V.rol,'YXZ'));
  const up=_u.set(0,1,0).applyQuaternion(V.q);
  // collective: hold altitude with the keys released, climb / descend with Shift / Ctrl
  const vyc=c.u>0?c.u*8:c.u*6.5;let T=Mm*(g+2.4*(vyc-vel.y))/Math.max(.55,up.y);T=cl(T,0,Mm*g*1.9)*V.rr*V.rr*(V.rr>.92?1:.85);
  const F=V3(0,-Mm*g,0).addScaledVector(up,T).addScaledVector(vel,-Mm*.06).addScaledVector(vel,-Mm*.0012*spd);
  // a little translational lift and ground effect
  if(!V.onG)F.y+=Mm*cl(spd/30,0,1)*.6;
  vel.addScaledVector(F,dt/Mm);
  if(V.onG){vel.x*=Math.exp(-dt*3);vel.z*=Math.exp(-dt*3)}
  V.p.addScaledVector(vel,dt);
  const gy=groundY(V.p.x,V.p.z),water=gy<-.3,gnd=Math.max(water?-.6:gy,roofAt(V.p.x,V.p.z,V.p.y));V.agl=V.p.y-gnd;
  if(V.p.y<=gnd){const vs=vel.y,hs=Math.hypot(vel.x,vel.z);
    if(!V.dead&&(water||vs<-6.5||((Math.abs(V.pit)>.4||Math.abs(V.rol)>.4)&&(vs<-2||hs>4))||hs>14)){V.p.y=gnd;crash(V,'ground');vel.set(0,0,0);return}
    V.p.y=gnd;if(vel.y<0)vel.y=0;V.onG=true;V.pit*=.8;V.rol*=.8}
  else if(V.p.y>gnd+.08)V.onG=false;
  if(!V.dead){const r=pushOut(V.p.x,V.p.z,4.8,V.p.y+.3);if(r.hit&&spd>5)crash(V,'building');else if(r.hit){V.p.x=r.x;V.p.z=r.z;vel.multiplyScalar(.3)}}
  V.spd=spd;
}

/* =========================================================== BOAT =========================================================== */
const BT={};
(function buildBoat(){
  const K=[[3.40,.03,.96,.01,.70,.60],[3.0,.45,.90,.26,.40,.14],[2.2,.86,.80,.62,.18,-.10],[1.0,1.08,.70,.88,.06,-.20],[-0.5,1.15,.65,1.0,.02,-.24],[-2.0,1.12,.62,1.0,.03,-.22],[-3.1,1.06,.62,.96,.05,-.18]];
  const Z=[];for(let z=3.4;z>=-3.1001;z-=.1)Z.push(z);
  BT.ring=(z)=>{const bw=lerpK(K,z,1),yg=lerpK(K,z,2),cw=lerpK(K,z,3),yc=lerpK(K,z,4),yk=lerpK(K,z,5);
    const P=[[bw,yg],[bw*.99,yg-.08],[bw*.97,(yg+yc)/2+.04],[cw+.04,yc+.05],[cw,yc],[cw*.55,(yc+yk)/2-.03],[0,yk]];const r=[];
    for(const[x,y]of P)r.push(V3(x,y,z));for(let k=P.length-2;k>=0;k--)r.push(V3(-P[k][0],P[k][1],z));return r};
  BT.Z=Z;BT.K=K;
})();
const BOATCOL=['#1d3557','#a4161a','#f1f1ee','#0f5257','#2b2d42'];
function makeBoat(ci){
  const HULL=C(BOATCOL[ci%BOATCOL.length]),WHITE=C('#f3f3f0'),BOOT=C('#c9a227'),G=new THREE.Group();
  const hull=new GB(),R=BT.Z.map(z=>BT.ring(z));
  hull.rings(R,(p,k,j)=>{const yg=lerpK(BT.K,p.z,2),yc=lerpK(BT.K,p.z,4);if(p.y>yg-.03)return WHITE;if(p.y<yc+.06)return WHITE;if(p.y<yc+.11)return BOOT;return HULL},null,false,false);
  {const r=R[R.length-1];hull.fan(r,V3(0,.3,-3.1),WHITE,true)}
  // deck: foredeck closed, cockpit open with a floor and inner walls
  const deck=new GB();
  {const Zf=BT.Z.filter(z=>z>=.9);const Rf=Zf.map(z=>{const bw=lerpK(BT.K,z,1)*.995,yg=lerpK(BT.K,z,2);const r=[];for(let k=0;k<=8;k++){const t=k/8*2-1;r.push(V3(t*bw,yg+.06*(1-t*t),z))}return r});deck.rings(Rf,()=>C('#ecebe5'),null,false,true)}
  {const Zc=BT.Z.filter(z=>z<=.95);const ws=Zc.map(z=>{const bw=lerpK(BT.K,z,1),yg=lerpK(BT.K,z,2);return[V3(bw,yg,z),V3(bw-.1,yg,z),V3(bw-.1,.16,z),V3(-bw+.1,.16,z),V3(-bw+.1,yg,z),V3(-bw,yg,z)]});deck.rings(ws,(p)=>p.y<.2?C('#9a948a'):C('#dedcd4'),null,false,false)}
  const det=new GB(),met=new GB(),vin=new GB(),dk=new GB();
  // console with windshield, wheel; leaning post; stern bench; bow rail; cleats
  det.add(new THREE.BoxGeometry(.72,.9,.62),MX(0,.6,.25),C('#f0efea'));dk.add(new THREE.BoxGeometry(.6,.2,.04),MX(0,.98,.0,-.5),C('#1a1c1e'));
  dk.add(new THREE.TorusGeometry(.16,.018,8,20),MX(0,1.03,-.06,-.6),C('#151617'));
  vin.add(new THREE.BoxGeometry(.9,.42,.5),MX(0,.38,-.85),C('#efe7d6'));vin.add(new THREE.BoxGeometry(.9,.4,.12),MX(0,.78,-1.08),C('#efe7d6'));
  vin.add(new THREE.BoxGeometry(1.9,.38,.55),MX(0,.36,-2.62),C('#efe7d6'));vin.add(new THREE.BoxGeometry(1.9,.45,.12),MX(0,.74,-2.88,-.15),C('#efe7d6'));
  for(const s of[1,-1]){for(let z=1.3;z<=3.0;z+=.42){const bw=lerpK(BT.K,z,1),yg=lerpK(BT.K,z,2);met.add(new THREE.CylinderGeometry(.012,.012,.32,6),MX(s*(bw-.06),yg+.16,z),C('#d8dcde'))}
    const pts=[];for(let z=1.2;z<=3.2;z+=.2){const bw=lerpK(BT.K,z,1),yg=lerpK(BT.K,z,2);pts.push(V3(s*(bw-.06),yg+.32,z))}pts.push(V3(0,1.28,3.33));
    for(let k=0;k<pts.length-1;k++)met.add(new THREE.CylinderGeometry(.016,.016,1,6),along(pts[k],pts[k+1]),C('#d8dcde'));
    met.add(new THREE.BoxGeometry(.04,.04,.2),MX(s*.9,.68,-2.95),C('#c8cdd0'))}
  // rub rail
  for(const s of[1,-1]){const pts=BT.Z.map(z=>V3(s*lerpK(BT.K,z,1)*1.01,lerpK(BT.K,z,2)-.03,z));for(let k=0;k<pts.length-1;k++)dk.add(new THREE.CylinderGeometry(.03,.03,1,6),along(pts[k],pts[k+1]),C('#2a2c2e'))}
  // outboard motor
  const mot=new GB();mot.add(new THREE.SphereGeometry(1,16,12),MX(0,1.0,-3.45,0,0,0,.27,.34,.36),C('#202224'));mot.add(new THREE.BoxGeometry(.26,.55,.3),MX(0,.5,-3.42),C('#202224'));
  mot.add(new THREE.BoxGeometry(.12,.75,.2),MX(0,-.05,-3.44),C('#2a2c2e'));mot.add(new THREE.BoxGeometry(.14,.1,.5),MX(0,-.38,-3.42),C('#2a2c2e'));
  const mk=(g,m,sh)=>{const o=new THREE.Mesh(g,m);o.castShadow=sh!==false;o.receiveShadow=true;G.add(o);return o};
  mk(hull.geo(),MAT.paint);mk(deck.geo(),MAT.vinyl);mk(det.geo(),MAT.paint);mk(met.geo(),MAT.metal);mk(vin.geo(),MAT.vinyl);mk(dk.geo(),MAT.dark);mk(mot.geo(),MAT.paint);
  const ws=new THREE.Mesh(new THREE.PlaneGeometry(.78,.34),MAT.glass);ws.position.set(0,1.18,.55);ws.rotation.x=-.75;G.add(ws);
  const pil=new THREE.Group();{const sk=new THREE.MeshStandardMaterial({color:C('#c58f6a'),roughness:.7}),sh=new THREE.MeshStandardMaterial({color:C('#e7e3da'),roughness:.8});
    const t=new THREE.Mesh(new THREE.BoxGeometry(.4,.6,.26),sh);t.position.set(0,1.12,-.55);const hd=new THREE.Mesh(new THREE.SphereGeometry(.12,14,10),sk);hd.position.set(0,1.58,-.52);pil.add(t,hd)}pil.visible=false;G.add(pil);
  const nav=[['#ff2a1a',.18],['#22ff5a',-.18]].map(([c,x])=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.035,8,6),lampMat(c));m.position.set(x,1.05,3.25);G.add(m);return m});
  scene.add(G);return{G,pil,nav};
}

/* =========================================================== RUNWAY =========================================================== */
const RW={x0:288,x1:350,z0:-322,z1:322,cx:315,w:30,top:.12};
(function buildRunway(){
  const L=RW.z1-RW.z0,W=RW.x1-RW.x0,cx=(RW.x0+RW.x1)/2;
  const slab=new THREE.Mesh(new THREE.BoxGeometry(W,3.6,L),new THREE.MeshStandardMaterial({color:C('#9c978c'),roughness:.9}));slab.position.set(cx,RW.top-1.8-.01,0);slab.receiveShadow=true;scene.add(slab);
  const top=new THREE.PlaneGeometry(W,L);top.rotateX(-PI/2);{const uv=top.attributes.uv,p=top.attributes.position;for(let k=0;k<uv.count;k++)uv.setXY(k,(p.getX(k)+cx)/10,p.getZ(k)/10)}
  const tm=weather(new THREE.MeshStandardMaterial({map:gAsphalt.map,normalMap:gAsphalt.normalMap,roughness:.88,color:C('#8b8d90')}),2);const tp=new THREE.Mesh(top,tm);tp.position.set(cx,RW.top,0);tp.receiveShadow=true;scene.add(tp);
  // apron and shoulders in lighter concrete
  const cm=weather(new THREE.MeshStandardMaterial({map:gPave.map,normalMap:gPave.normalMap,roughness:.92,color:C('#d7d3c9')}),1);
  const plate=(x0,x1,z0,z1,m)=>{const g=new THREE.PlaneGeometry(x1-x0,z1-z0);g.rotateX(-PI/2);const uv=g.attributes.uv,p=g.attributes.position;for(let k=0;k<uv.count;k++)uv.setXY(k,(p.getX(k)+x0)/4,(p.getZ(k)+z0)/4);const o=new THREE.Mesh(g,m);o.position.set((x0+x1)/2,RW.top+.004,(z0+z1)/2);o.receiveShadow=true;scene.add(o)};
  plate(333,349.5,226,306,cm);plate(333,349.5,-306,-226,cm);plate(288.5,298,-321,321,cm);
  // markings
  const paint=new GB(),W_=C('#f4f4ef'),Y=C('#e8b923');
  const q=(x0,x1,z0,z1,c)=>{const b=paint.p.length/3;paint.v(x0,0,z0,c);paint.v(x1,0,z0,c);paint.v(x1,0,z1,c);paint.v(x0,0,z1,c);paint.i.push(b,b+2,b+1,b,b+3,b+2)};
  const a=RW.cx-RW.w/2,b=RW.cx+RW.w/2;q(a+.3,a+1.2,RW.z0+4,RW.z1-4,W_);q(b-1.2,b-.3,RW.z0+4,RW.z1-4,W_);
  for(let z=RW.z0+70;z<RW.z1-70;z+=50)q(RW.cx-.45,RW.cx+.45,z,z+30,W_);
  for(const e of[1,-1]){const z0=e>0?RW.z1-6:RW.z0+6;for(let k=0;k<6;k++)for(const s of[1,-1]){const x=RW.cx+s*(2.2+k*2.2);q(x-.9,x+.9,Math.min(z0,z0-e*30),Math.max(z0,z0-e*30),W_)}
    const za=e>0?RW.z1-150:RW.z0+150;for(const s of[1,-1])q(RW.cx+s*4.5-3,RW.cx+s*4.5+3,Math.min(za,za-e*45),Math.max(za,za-e*45),W_);
    for(let t=1;t<4;t++){const zt=(e>0?RW.z1:RW.z0)-e*(60+t*45);for(const s of[1,-1])for(let k=0;k<3-Math.floor(t/2);k++)q(RW.cx+s*(4+k*1.6),RW.cx+s*(4+k*1.6)+.9,Math.min(zt,zt-e*22),Math.max(zt,zt-e*22),W_)}}
  // taxi line from the apron
  for(let z=232;z<300;z+=1)q(RW.cx+RW.w/2+.5+(z-232)*0+(-1),RW.cx+RW.w/2+.5,z,z+.6,Y);
  for(let x=RW.cx;x<341;x+=.6)q(x,x+.6,267.6,268.1,Y);
  const pm=new THREE.Mesh(paint.geo(),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7,polygonOffset:true,polygonOffsetFactor:-1}));pm.position.y=RW.top+.006;pm.receiveShadow=true;scene.add(pm);
  // runway numbers
  for(const[t,z,ry]of[['21',RW.z0+46,PI],['03',RW.z1-46,0]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(14,16),new THREE.MeshStandardMaterial({map:textTex(t,512,512,'bold 380px Arial','#f4f4ef'),transparent:true,depthWrite:false,roughness:.7,polygonOffset:true,polygonOffsetFactor:-2}));m.rotation.set(-PI/2,0,ry);m.position.set(RW.cx,RW.top+.008,z);scene.add(m)}
  // edge lights, windsock
  const lg=new THREE.CylinderGeometry(.08,.1,.35,8),lm=new THREE.MeshStandardMaterial({color:C('#ccd2d6'),emissive:C('#fff3c2'),emissiveIntensity:0,roughness:.4});RW.lm=lm;
  const n=Math.floor((RW.z1-RW.z0-8)/60)+1,li=new THREE.InstancedMesh(lg,lm,n*2);let k=0;for(let z=RW.z0+4;z<=RW.z1-4;z+=60)for(const s of[1,-1])li.setMatrixAt(k++,MX(RW.cx+s*(RW.w/2+1.5),RW.top+.17,z));li.count=k;scene.add(li);
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.06,.08,6,8),new THREE.MeshStandardMaterial({color:C('#d0d3d4'),roughness:.4,metalness:.6}));pole.position.set(345,RW.top+3,180);pole.castShadow=true;scene.add(pole);
  const sock=new THREE.Group();sock.position.set(345,RW.top+5.8,180);const sg=new THREE.CylinderGeometry(.42,.16,3,16,5,true);sg.rotateZ(-PI/2);sg.translate(1.5,0,0);
  {const p=sg.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const s=Math.floor(p.getX(i)/.6)%2?C('#f4f4f0'):C('#ff6a14');c.set([s.r,s.g,s.b],i*3)}sg.setAttribute('color',new THREE.BufferAttribute(c,3))}
  const so=new THREE.Mesh(sg,new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.8}));so.castShadow=true;sock.add(so);scene.add(sock);RW.sock=sock;RW.sockM=so;
  solidCirc(345,180,.12,6);
})();

/* =========================================================== VEHICLES =========================================================== */
const LIST=[];
const ZERO=V3(0,0,0),_q=new THREE.Quaternion(),_e=new THREE.Euler(0,0,0,'YXZ'),_v=V3(0,0,0),_w=V3(0,0,0),_f=V3(0,0,0),_u=V3(0,0,0),_l=V3(0,0,0);
function newPlane(x,z,h,o){o=o||{};const m=o.mil?MIL.make(o.mil):o.kind==='jet'?makeJet(o.li):o.kind==='liner'?makeLiner(o.li):o.kind==='biz'?makeBiz(o.li):makePlane(o.si);const V=Object.assign({type:'plane',n:o.kind==='jet'?'מטוס קרב':o.kind==='liner'?'מטוס נוסעים':o.kind==='biz'?'מטוס מנהלים':'מטוס קל',m,p:V3(x,groundY(x,z)+.002,z),q:new THREE.Quaternion().setFromEuler(new THREE.Euler(0,h,0,'YXZ')),v:V3(0,0,0),w:V3(0,0,0),thr:0,flaps:0,rpm:0,onG:true,dead:false,ctl:{e:0,a:0,r:0},spawn:{x,z,h,o:Object.assign({},o)},col:'#f2f2ee',kind:'light'},o);LIST.push(V);place(V);return V}
function newBoat(x,z,h,ci){const m=makeBoat(ci);const V={type:'boat',n:'סירת מנוע',m,p:V3(x,-.6,z),hd:h,u:0,vs:0,st:0,thr:0,pitch:0,roll:0,q:new THREE.Quaternion(),dead:false,spawn:{x,z,h},ci,col:BOATCOL[ci%BOATCOL.length]};LIST.push(V);place(V);return V}
function place(V){V.m.G.position.copy(V.p);if(V.type==='boat'){let wp=0,wr=0;try{const w=OCEAN.hs(V.p.x,V.p.z),s=Math.sin(V.hd),c=Math.cos(V.hd);V.m.G.position.y+=w[0];wp=Math.atan(w[1]*s+w[2]*c);wr=Math.atan(w[1]*c-w[2]*s)}catch(e){}V.q.setFromEuler(_e.set(-V.pitch-wp,V.hd,V.roll+wr,'YXZ'))}V.m.G.quaternion.copy(V.q)}
const NOSE=V3(0,.0,2.33),MAINL=V3(1.15,0,-.55),MAINR=V3(-1.15,0,-.55),TAIL=V3(0,1.08,-4.75),TIPL=V3(5.5,2.1,0),TIPR=V3(-5.5,2.1,0),NOSEP=V3(0,1.05,3.2);
const wp=(V,l)=>l.clone().applyQuaternion(V.q).add(V.p);
function crash(V,why){if(V.dead)return;V.dead=true;V.deadT=game.time;V.thr=0;V.rpm=0;
  sfx('boom',V.p.x,V.p.z);for(let i=0;i<30;i++)fire(V.p.x+rnd(-2,2),V.p.y+rnd(.3,2),V.p.z+rnd(-2,2),2.4);for(let i=0;i<14;i++)smoke(V.p.x+rnd(-2,2),V.p.y+rnd(.5,3),V.p.z+rnd(-2,2),2.2,.12);spark(V.p.x,V.p.y+1,V.p.z,20);
  if(player.veh===V){exit(true);hurtPlayer(V.type!=='boat'?70:30)}
  try{NAT.blast(V.p.x,V.p.z,8,12)}catch(e){}
  V.m.G.traverse(o=>{if(o.isMesh&&o.material&&o.material.color&&!o.material.isMeshBasicMaterial){o.material=o.material.clone();o.material.color.multiplyScalar(.25);if(o.material.vertexColors)o.material.color.setRGB(.22,.2,.19)}})}
function respawn(V){V.m.G.parent&&scene.remove(V.m.G);const i=LIST.indexOf(V);if(i>=0)LIST.splice(i,1);const s=V.spawn;return V.type==='heli'?newHeli(s.x,s.z,s.h,s.o):V.type==='plane'?newPlane(s.x,s.z,s.h,s.o):newBoat(s.x,s.z,s.h,V.ci)}
/* ---------- plane flight model ---------- */
const RHO=1.225;const JK=V=>V.kind==='jet'||V.kind==='biz'||V.kind==='liner';
const CFG={light:{m:1050,S:16.2,AR:7.5,cd0:.031,cl0:.25,CLa:5.1,stall:.27,flaps:true,pr:1.6,rr:3.6,yr:.8,crash:6.5,rot:-.24,vr:50,mb:.62,tr:1.05,
    thrust:(V,s)=>V.thr*Math.min(3600,140000*.8/Math.max(s,12)),pts:[['n',V3(0,0,2.33)],['l',V3(1.15,0,-.55)],['r',V3(-1.15,0,-.55)],['t',V3(0,1.08,-4.75)],['wl',V3(5.5,2.1,0)],['wr',V3(-5.5,2.1,0)],['p',V3(0,1.05,3.2)]]},
  jet:{m:9500,S:28,AR:3.2,cd0:.021,cl0:.03,CLa:3.7,stall:.42,flaps:false,pr:2.3,rr:5.2,yr:.9,crash:7.5,rot:-.26,vr:135,mb:1.25,tr:1.65,
    thrust:(V,s)=>V.thr*76000+(V.thr>.92?(V.thr-.92)/.08*52000:0),pts:[['n',V3(0,0,2.35)],['l',V3(1.22,0,-1.2)],['r',V3(-1.22,0,-1.2)],['t',V3(0,1.55,-7.4)],['wl',V3(4.72,1.84,-2.6)],['wr',V3(-4.72,1.84,-2.6)],['p',V3(0,1.95,8.4)],['b',V3(0,.9,1.5)]]},
  liner:{m:45000,S:124,AR:9.4,cd0:.023,cl0:.28,CLa:5.2,stall:.24,flaps:true,pr:1.05,rr:2.6,yr:.45,crash:6,rot:-.15,vr:120,mb:.62,tr:.8,
    thrust:(V,s)=>V.thr*262000,pts:[['n',V3(0,0,15.25)],['l',V3(2.85,0,0)],['r',V3(-2.85,0,0)],['t',V3(0,2.55,-15.5)],['wl',V3(17.9,3.55,-4.3)],['wr',V3(-17.9,3.55,-4.3)],['p',V3(0,2.6,19.6)],['b',V3(0,1.42,0)]]},
  biz:{m:7600,S:30,AR:8,cd0:.022,cl0:.26,CLa:5.0,stall:.26,flaps:true,pr:1.5,rr:3.2,yr:.8,crash:6.5,rot:-.2,vr:115,mb:.72,tr:.88,
    thrust:(V,s)=>V.thr*38000,pts:[['n',V3(0,0,5.4)],['l',V3(1.65,0,-.6)],['r',V3(-1.65,0,-.6)],['t',V3(0,1.75,-6.6)],['wl',V3(7.7,1.6,-2.3)],['wr',V3(-7.7,1.6,-2.3)],['p',V3(0,1.76,7.6)],['b',V3(0,1.05,0)]]}};
/*@include src/milair.js*/
function planeStep(V,dt){
  if(V.ai){aiPlane(V,dt);return}const cf=(V.cfg||CFG[V.kind||'light']),MASS=cf.m,S_=cf.S,AR=cf.AR;
  const c=V.ctl,q=V.q,fw=_f.set(0,0,1).applyQuaternion(q),up=_u.set(0,1,0).applyQuaternion(q),lf=_l.set(1,0,0).applyQuaternion(q);
  V.rpm+=((V.dead?0:600+V.thr*2100)*(V.eng?1:0)-V.rpm)*Math.min(1,dt*1.8);
  const vel=V.v,spd=vel.length(),vb=_v.copy(vel).applyQuaternion(_q.copy(q).invert());
  const alpha=spd>1?Math.atan2(-vb.y,vb.z):0,beta=spd>1?Math.atan2(vb.x,vb.z):0,qd=.5*RHO*spd*spd,eff=cl((spd-4)/30,0,1.25);
  // aerodynamics
  const fl=cf.flaps?[0,.18,.34,.5][V.flaps]:0,stall=cf.stall-(cf.flaps?V.flaps*.012:0),cl0=cf.cl0+fl,CLa=cf.CLa;
  let CL=cl0+CLa*alpha;const CLmax=cl0+CLa*stall;if(alpha>stall)CL=Math.max(.35,CLmax-(alpha-stall)*3.2);if(alpha<-.2)CL=cl0+CLa*-.2+(alpha+.2)*2;
  V.stall=alpha>stall&&!V.onG&&spd>8;
  const CD=cf.cd0+(cf.flaps?V.flaps*.018:0)+(JK(V)&&!V.gearUp?.012:0)+CL*CL/(PI*.76*AR);
  const F=V3(0,-9.81*MASS,0);
  if(spd>.5){const vh=vel.clone().multiplyScalar(1/spd);const ld=up.clone().sub(vh.clone().multiplyScalar(up.dot(vh)));if(ld.lengthSq()>1e-6){ld.normalize();F.addScaledVector(ld,qd*S_*CL)}
    F.addScaledVector(vh,-qd*S_*CD);F.addScaledVector(lf,-vb.x*Math.abs(vb.x)*.5*RHO*3.2)}
  const thrust=V.eng&&!V.dead?cf.thrust(V,spd):0;F.addScaledVector(fw,thrust);
  // ground contact
  const gy=groundY(V.p.x,V.p.z),water=gy<-.3;
  if(V.onG){const n=MASS*9.81;const fwv=vel.dot(fw);const lat=vel.dot(lf);
    F.addScaledVector(fw,-Math.sign(fwv)*Math.min(Math.abs(fwv)*MASS/dt*.5,n*(.025+(V.brake?.55:0))));F.addScaledVector(lf,-lat*MASS*6)}
  vel.addScaledVector(F,dt/MASS);
  if(!V.onG&&spd>10){const sl=vel.dot(lf);vel.addScaledVector(lf,-sl*Math.min(1,dt*2.6*eff))}
  {const agl=V.p.y-Math.max(gy,-.6);V.agl=agl;if(!V.onG&&!V.gearUp&&agl<9&&vel.y<-1.2&&vel.y>-cf.crash*1.6&&!V.dead){const want=-1.2-agl*.25;if(vel.y<want)vel.y+=(want-vel.y)*Math.min(1,dt*2.2)}}
  V.p.addScaledVector(vel,dt);
  // attitude: commanded rates + aerodynamic stability (auto-trim keeps 1 g with the stick centred)
  _e.setFromQuaternion(q,'YXZ');const bank=Math.asin(cl(lf.y,-1,1)),pitchAng=-_e.x;
  const needCL=cl(MASS*9.81/Math.max(qd*S_,1)/Math.max(.4,Math.cos(bank)),-.3,CLmax*.92),aTrim=cl((needCL-cl0)/CLa,-.15,stall*.85);
  let wx=c.e*cf.pr*eff+(alpha-aTrim)*2.0*eff*(c.e?0.35:1),wy=-c.r*cf.yr*eff+beta*2.2*eff,bf=Math.atan2(lf.y,up.y),wz=(V.kind==='jet'?(Math.abs(c.a)>.04?c.a*cf.rr:(Math.abs(bf)<.14?-bf*2.5:0)):cl((c.a*cf.mb-bf)*7,-cf.rr,cf.rr))*Math.max(eff,.6);
  if(V.onG){const sp2=vel.length();wx=c.e*1.0*eff;wy=-(c.r+c.a)*.75*cl(sp2/6,0,1)*(vel.dot(fw)<0?-1:1)/(1+sp2*.04);wz=-bank*6;if(pitchAng<=0.001&&wx>0)wx=0;if(eff<.75&&c.e>=0)wx=Math.max(wx,pitchAng>0?pitchAng*2:0)}
  if(!V.onG&&spd>12&&eff>.3){const om=-(V.kind==='jet'?cl(Math.sin(bf)/Math.sin(cf.mb),-1.2,1.2)*(up.y>0?1:.3):cl(bf/cf.mb,-1.2,1.2))*cf.tr*cl(eff*1.4,0,1);_q.setFromAxisAngle(_w.set(0,1,0),om*dt);q.premultiply(_q).normalize();vel.applyQuaternion(_q);wy*=.4}
  V.w.x+=(wx-V.w.x)*Math.min(1,dt*6);V.w.y+=(wy-V.w.y)*Math.min(1,dt*5);V.w.z+=(wz-V.w.z)*Math.min(1,dt*6);
  const ang=V.w.length();if(ang>1e-6){_q.setFromAxisAngle(_w.copy(V.w).multiplyScalar(1/ang),ang*dt);q.multiply(_q).normalize()}
  // ground: wheels, nose gear, tail strike, crash
  const base=water?-.6:gy;let lowest=1e9,which=null;
  for(const[k,pt]of cf.pts){if((V.gearUp||(V.gT||0)>.6)&&(k==='n'||k==='l'||k==='r'))continue;const y=wp(V,pt).y-base;if(y<lowest){lowest=y;which=k}}
  if(lowest<0){
    const vs=vel.y;
    if(water||(which!=='n'&&which!=='l'&&which!=='r'&&which!=='t')||vs<-cf.crash||Math.abs(bank)>.62){crash(V,'ground');V.p.y-=lowest;vel.set(0,0,0);return}
    V.p.y-=lowest;if(vel.y<0)vel.y=0;V.onG=true;
    _e.setFromQuaternion(q,'YXZ');_e.z=0;_e.x=cl(_e.x,cf.rot,0);q.setFromEuler(_e);V.w.z=0;
  }else if(lowest>.06)V.onG=false;
  // buildings and trees in the way
  if(!V.dead){const r=pushOut(V.p.x,V.p.z,JK(V)?4:3.4,V.p.y+.5);if(r.hit&&spd>4)crash(V,'building');else if(r.hit){V.p.x=r.x;V.p.z=r.z;vel.multiplyScalar(.2)}}
  V.alpha=alpha;V.spd=spd;
}
function aiPlane(V,dt){V.t=(V.t||0)+dt;const R=V.R||620,spd=V.sp||52,w=spd/R,a=V.t*w+V.ph,x=Math.cos(a)*R,z=Math.sin(a)*R,y=(V.alt||230)+Math.sin(V.t*.07)*25;
  V.p.set(x,y,z);const h=Math.atan2(-Math.sin(a),Math.cos(a));V.q.setFromEuler(_e.set(-.03,h,.32,'YXZ'));V.rpm=2300;V.eng=true;V.thr=JK(V)?.85:.7;V.v.set(-Math.sin(a)*spd,0,Math.cos(a)*spd)}
/* ---------- boat model ---------- */
const WY=(x,z,t)=>-.6+.07*Math.sin(t*1.3+x*.13+z*.07)+.05*Math.sin(t*1.9-x*.05+z*.17);
function boatStep(V,dt){const t=game.time;
  const thr=V.dead?0:V.thr,st=V.st,u=V.u;
  V.u+=(thr>0?thr*7.5:thr*4)*dt-Math.sign(u)*u*u*.016*dt-u*.06*dt;
  V.hd+=st*-1*cl(Math.abs(u)/3,0,1)*Math.sign(u||1)*1.6*dt;V.vs+=(-V.vs)*Math.min(1,dt*2.5)+st*u*.02*dt;
  const s=Math.sin(V.hd),c=Math.cos(V.hd),nx=V.p.x+(s*V.u-c*V.vs)*dt,nz=V.p.z+(c*V.u+s*V.vs)*dt;
  // shore / pier check ahead
  const ahead=groundY(nx+s*3.3*Math.sign(V.u||1),nz+c*3.3*Math.sign(V.u||1));
  if(ahead>-.75||onPier(nx+s*3.3,nz+c*3.3)){if(Math.abs(V.u)>6){sfx('bump',V.p.x,V.p.z);spark(nx,0,nz,6)}V.u*=-.25;V.vs*=.3}else{V.p.x=nx;V.p.z=nz}
  const y=WY(V.p.x,V.p.z,t),plane=cl(Math.abs(V.u)/9,0,1);V.p.y=y+(plane*.1);
  const slp=(WY(V.p.x+s*2,V.p.z+c*2,t)-WY(V.p.x-s*2,V.p.z-c*2,t))/4,slr=(WY(V.p.x+c,V.p.z-s,t)-WY(V.p.x-c,V.p.z+s,t))/2;
  const hump=Math.sin(cl(Math.abs(V.u)/10,0,1)*PI)*.09+plane*.035;
  V.pitch+=((Math.atan(slp)*(1-plane*.7)+hump)-V.pitch)*Math.min(1,dt*3);V.roll+=((Math.atan(slr)*(1-plane*.6)+st*V.u*.012)-V.roll)*Math.min(1,dt*3);
  if(Math.abs(V.u)>5&&Math.random()<dt*28){for(const e of[1,-1]){const bx=V.p.x+s*2.3+c*e*1.0,bz=V.p.z+c*2.3-s*e*1.0;puff(bx,y+.2,bz,{vx:c*e*2.2+s*V.u*.15,vy:rnd(1,2.4),vz:-s*e*2.2+c*V.u*.15,g:9,l:rnd(.4,.8),s:.45,ds:1.2,r:.95,gr:.97,b:1,a:.55})}}
  if(Math.abs(V.u)>2&&Math.random()<dt*20){const bx=V.p.x-s*3.4,bz=V.p.z-c*3.4;puff(bx,y+.05,bz,{vx:rnd(-.6,.6),vy:.2,vz:rnd(-.6,.6),l:rnd(1.2,2.4),s:.8,ds:1.6,r:.95,gr:.97,b:1,a:.45})}
  V.q.setFromEuler(_e.set(-V.pitch,V.hd,V.roll,'YXZ'));
}
/* ---------- player in a vehicle ---------- */
function enter(V){const h=player.hum;if(V.dead||V.ai)return;if(h.emote)h.emote=null;player.veh=V;V.driver=true;h.hide=true;h.sp=0;h.act=null;V.eng=true;V.m.pil.visible=true;sfx('door');camPitch=-.18;if(isTouch()){toast('',V.type==='heli'?'מסוק: ▲▼ עלייה וירידה · המקל השמאלי מטה ומסיע · ◀▶ סיבוב':V.type==='plane'?'מטוס: מנוף המצערת מימין · המקל השמאלי לגובה והטיה · ◀▶ הגה כיוון':'סירה: המקל לגז והיגוי',5);return}
  toast('',V.type==='heli'?'מסוק: Shift עלייה · Ctrl ירידה · W/S קדימה/אחורה · A/D הטיה · Q/E סיבוב במקום':V.kind==='liner'?'מטוס נוסעים: Shift/Ctrl מצערת · W/S · A/D · Q/E · V מדפים (המראה עם 10°–20°) · G גלגלים · Space בלמים':V.kind==='biz'?'מטוס מנהלים: Shift/Ctrl מצערת · W/S · A/D · Q/E · V מדפים · G גלגלים · Space בלמים':V.kind==='jet'?'מטוס קרב: Shift/Ctrl מצערת (מעל 92% מבער אחורי) · W/S · A/D · Q/E · G גלגלים · Space בלמים':V.type==='plane'?'מטוס: Shift/Ctrl מצערת · W/S גובה · A/D הטיה · Q/E הגה כיוון · V מדפים · Space בלמים':'סירה: W/S גז · A/D היגוי',5)}
function exit(force){const V=player.veh,h=player.hum;if(!V)return;
  if(!force&&V.type!=='boat'&&!V.onG&&V.p.y-groundY(V.p.x,V.p.z)>3&&!confirmBail()){return}
  fpOff(V);player.veh=null;V.driver=false;V.m.pil.visible=false;camera.up.set(0,1,0);V.cq=null;if(V.type==='plane'){V.brake=true;V.thr=0}else V.thr=0;
  const s=Math.sin(V.type==='boat'?V.hd:yawOf(V)),c=Math.cos(V.type==='boat'?V.hd:yawOf(V));let x=V.p.x+c*1.6,z=V.p.z-s*1.6;
  if(V.type==='boat'){// step onto the nearest dry spot (pier / beach) if one is close, else into the water
    let best=null,bd=9;for(let a=0;a<16;a++){const an=a/16*2*PI;for(const r of[2,3,4,6,8]){const px=V.p.x+Math.cos(an)*r,pz=V.p.z+Math.sin(an)*r;if(groundY(px,pz)>-.2&&r<bd){bd=r;best=[px,pz]}}}if(best){x=best[0];z=best[1]}}
  Object.assign(h,{x,z,y:Math.max(groundY(x,z),V.p.y+(V.type!=='boat'?.4:0)),vx:V.type!=='boat'?V.v.x*.6:0,vz:V.type!=='boat'?V.v.z*.6:0,vy:0,hide:false,onG:false,tilt:0,tiltT:0,h:yawOf(V)});sfx('door');syncFocus()}
let bailAsk=0;function confirmBail(){if(game.time-bailAsk<3)return true;bailAsk=game.time;toast('','לחצו F שוב כדי לקפוץ החוצה',2);return false}
const yawOf=V=>V.type==='boat'?V.hd:V.type==='heli'?V.yaw:(_e.setFromQuaternion(V.q,'YXZ'),_e.y);
function nearest(r){let best=null,bd=r;const h=player.hum;for(const V of LIST){if(V.dead||V.ai||V.ghost)continue;const d=Math.hypot(V.p.x-h.x,V.p.z-h.z)-(V.type==='heli'?1.8:V.type==='plane'?1.2:(h.swim||h.y<-.3?3.5:2.2));if(d<bd){bd=d;best=V}}return best}
function control(dt){const V=player.veh,k=inp.k,h=player.hum;h.x=V.p.x;h.y=V.p.y;h.z=V.p.z;h.h=yawOf(V);
  if(V.type==='plane'){const tu=k.ShiftLeft||k.ShiftRight||inp.tb.run,td=k.ControlLeft||k.ControlRight||k.KeyZ;if(tu)V.thr=Math.min(1,V.thr+dt*.55);if(td)V.thr=Math.max(0,V.thr-dt*.7);
    const e=(k.KeyW||k.ArrowUp?1:0)-(k.KeyS||k.ArrowDown?1:0),a=(k.KeyD||k.ArrowRight?1:0)-(k.KeyA||k.ArrowLeft?1:0),r=(k.KeyE?1:0)-(k.KeyQ?1:0);
    const st=inp.stick.on?inp.stick:null;V.ctl.e+=((st?-st.y*(.4+.6*st.y*st.y)*(window.__wcInv?__wcInv():1):e)-V.ctl.e)*Math.min(1,dt*6);V.ctl.a+=((st?st.x*(.4+.6*st.x*st.x):a)-V.ctl.a)*Math.min(1,dt*12);V.ctl.r+=(r-V.ctl.r)*Math.min(1,dt*6);
    V.brake=!!(k.Space||inp.tb.jump)}
  else if(V.type==='heli'){const u=(k.ShiftLeft||k.ShiftRight||inp.tb.run||k.Space||inp.tb.jump?1:0)-(k.ControlLeft||k.ControlRight||k.KeyZ?1:0),e=(k.KeyW||k.ArrowUp?1:0)-(k.KeyS||k.ArrowDown?1:0),a=(k.KeyD||k.ArrowRight?1:0)-(k.KeyA||k.ArrowLeft?1:0),r=(k.KeyE?1:0)-(k.KeyQ?1:0);
    const st=inp.stick.on?inp.stick:null,K=Math.min(1,dt*10);V.ctl.e+=((st?-st.y*(.4+.6*st.y*st.y)*(window.__wcInv?__wcInv():1):e)-V.ctl.e)*K;V.ctl.a+=((st?st.x*(.4+.6*st.x*st.x):a)-V.ctl.a)*K;V.ctl.r+=(r-V.ctl.r)*K;V.ctl.u+=(u-V.ctl.u)*K}
  else{const [ax,ay]=axis();V.thr=ay;V.st=ax}
}
function vAct(code){
  if(code==='KeyF'||code==='Enter'){if(player.veh){exit(false);return true}if(player.car||player.seq)return false;const V=nearest(3.2);if(V){enter(V);return true}return false}
  if(!player.veh)return false;const V=player.veh;
  if(code==='KeyG'&&JK(V)){if(V.onG){toast('','אי אפשר לקפל גלגלים על הקרקע',1.2);return true}V.gearUp=!V.gearUp;toast('',V.gearUp?'גלגלים מקופלים':'גלגלים למטה',1.2);return true}
  if(code==='KeyV'&&V.type==='plane'&&(V.cfg||CFG[V.kind||'light']).flaps){V.flaps=(V.flaps+1)%4;toast('','מדפים: '+[0,10,20,30][V.flaps]+'°',1.2);return true}
  if(code==='KeyQ'||code==='KeyE'||code==='KeyR'||code==='KeyT'||code==='KeyG'||code==='KeyX'||/^Digit/.test(code))return true;
  return false}
/* ---------- camera ---------- */
const _cq=new THREE.Quaternion(),_cf=V3(0,0,1),_cu=V3(0,1,0),_ct=V3(0,0,0),_WU=V3(0,1,0);
function camera_(dt,moved){place(player.veh);player.veh.m.G.updateMatrixWorld(true);if(FPON&&!player.veh.dead){fpCam(dt,moved);return}if(player.veh.fpOn)fpOff(player.veh);const V=player.veh,isP=V.type==='plane',yaw=yawOf(V);
  const isH=V.type==='heli',dist=isH?14:isP?(V.kind==='liner'?46:V.kind==='biz'?20:V.kind==='jet'?15.5:12):9.5,hgt=isH?3.4:isP?(V.kind==='liner'?8.5:JK(V)?3.6:2.6):1.6;
  if(isP&&moved>1.0){ // GTA-style chase cam: trails the plane's nose (pitch included), rolls a little with it
    if(!V.cq)V.cq=V.q.clone();V.cq.slerp(V.q,Math.min(1,dt*(V.onG?4:2.8)));_cf.set(0,0,1).applyQuaternion(V.cq);_cu.set(0,1,0).applyQuaternion(V.cq);
    if(V.onG||V.agl<2){_cf.y=Math.min(_cf.y,.15);_cf.normalize();_cu.copy(_WU)}
    const ru=_cu.multiplyScalar(.3).add(_WU).normalize();
    _ct.copy(V.p).addScaledVector(_cf,-dist).addScaledVector(ru,hgt);const gy=Math.max(groundY(_ct.x,_ct.z),-.6)+.7;if(_ct.y<gy)_ct.y=gy;
    const k=Math.min(1,dt*12);camera.position.lerp(_ct,k);if(camera.position.distanceTo(_ct)>60)camera.position.copy(_ct);
    const sh=V.dead?0:cl(((V.spd||0)-(V.kind==='jet'?120:45))/90,0,1)*.05+(V.onG&&(V.spd||0)>8?.012:0)+(V.kind==='jet'&&V.thr>.92&&V.eng?.03:0);
    if(sh>0)camera.position.add(_ct.set((Math.random()-.5)*sh,(Math.random()-.5)*sh,(Math.random()-.5)*sh));
    camera.up.copy(ru);camera.lookAt(_ct.copy(V.p).addScaledVector(_cf,10).addScaledVector(ru,1.3));
    camYaw=Math.atan2(_cf.x,_cf.z);camPitch=-.12}
  else{camera.up.set(0,1,0);if(V.cq)V.cq.copy(V.q);
    if(moved>1.2){camYaw=wrap(camYaw+wrap(yaw-camYaw)*Math.min(1,dt*(isP||isH?2.4:3)));camPitch=lerp(camPitch,isH?-.2:isP?-.12:-.2,Math.min(1,dt*1.5))}
    const cp=Math.cos(camPitch),px=V.p.x-Math.sin(camYaw)*dist*cp,pz=V.p.z-Math.cos(camYaw)*dist*cp;let py=V.p.y+hgt-Math.sin(camPitch)*dist;
    const gy=Math.max(groundY(px,pz),-.6)+.6;if(py<gy)py=gy;
    const k=Math.min(1,dt*8);camera.position.x=lerp(camera.position.x,px,k);camera.position.y=lerp(camera.position.y,py,k);camera.position.z=lerp(camera.position.z,pz,k);
    if(hyp(camera.position.x-px,camera.position.z-pz)>40)camera.position.set(px,py,pz);
    camera.lookAt(V.p.x,V.p.y+(isP||isH?1.6:1),V.p.z)}
  const fov=isH?62+cl((V.spd||0)-15,0,60)*.12:isP?62+cl((V.spd||0)-30,0,JK(V)?150:40)*(JK(V)?.09:.2):62;if(Math.abs(camera.fov-fov)>.1){camera.fov=lerp(camera.fov,fov,Math.min(1,dt*2));camera.updateProjectionMatrix()}}
/* ---------- engine sound for the player's aircraft / boat (and a deeper car exhaust) ---------- */
const VA={};
function vehAudio(dt){const c=typeof AU!=='undefined'&&AU.ctx;if(!c||!AU.master)return;const t=c.currentTime;
  if(!VA.ok){try{VA.ok=true;const nz=()=>{const s=c.createBufferSource();s.buffer=AU.noise;s.loop=true;s.start(0,Math.random());return s};
    const G=v=>{const g=c.createGain();g.gain.value=v;return g},F=(type,f,q)=>{const b=c.createBiquadFilter();b.type=type;b.frequency.value=f;if(q)b.Q.value=q;return b};
    VA.saw=c.createOscillator();VA.saw.type='sawtooth';VA.sq=c.createOscillator();VA.sq.type='square';VA.pl=F('lowpass',900);VA.pg=G(0);VA.saw.connect(VA.pl);const g2=G(.4);VA.sq.connect(g2);g2.connect(VA.pl);VA.pl.connect(VA.pg);VA.pg.connect(AU.master);VA.saw.start();VA.sq.start();
    VA.wh=c.createOscillator();VA.wh.type='sine';VA.whg=G(0);VA.wh.connect(VA.whg);VA.whg.connect(AU.master);VA.wh.start();
    VA.rn=nz();VA.rl=F('lowpass',400);VA.rg=G(0);VA.rn.connect(VA.rl);VA.rl.connect(VA.rg);VA.rg.connect(AU.master);
    VA.sn=nz();VA.sb=F('bandpass',320,1.2);VA.am=G(0);VA.sg=G(0);VA.sn.connect(VA.sb);VA.sb.connect(VA.am);VA.am.connect(VA.sg);VA.sg.connect(AU.master);
    VA.lfo=c.createOscillator();VA.lfo.type='sawtooth';VA.lfo.frequency.value=20;VA.lfoG=G(.5);VA.lfo.connect(VA.lfoG);VA.lfoG.connect(VA.am.gain);VA.lfo.start();
    VA.wn=nz();VA.wb=F('bandpass',900,.7);VA.wg=G(0);VA.wn.connect(VA.wb);VA.wb.connect(VA.wg);VA.wg.connect(AU.master);
    VA.cn=nz();VA.cl=F('lowpass',160);VA.cg=G(0);VA.cn.connect(VA.cl);VA.cl.connect(VA.cg);VA.cg.connect(AU.master)}catch(e){VA.ok='fail'}}
  if(VA.ok!==true)return;const V=player.veh,play=game.mode==='play',S=(p,v,k)=>p.setTargetAtTime(v,t,k||.08);
  let pg=0,wg=0,rg=0,sg=0,wind=0,cg=0;
  if(V&&play&&!V.dead){const sp=V.spd||Math.abs(V.u||0);wind=cl(sp/120,0,1);
    if(V.type==='heli'){const r=V.rr;S(VA.lfo.frequency,6.5*3*r+1);S(VA.sb.frequency,240+r*160);sg=.55*r*r;S(VA.wh.frequency,2600+r*900);wg=.025*r;S(VA.rl.frequency,250+r*500);rg=.12*r;S(VA.am.gain,.5,.05)}
    else if(V.type==='boat'){const th=Math.abs(V.thr||0);S(VA.saw.frequency,48+th*40+Math.abs(V.u||0)*1.5);S(VA.sq.frequency,24+th*20);S(VA.pl.frequency,500+th*900);pg=.07+th*.16;S(VA.rl.frequency,700);rg=cl(Math.abs(V.u||0)/14,0,1)*.08}
    else if(V.kind==='jet'||V.kind==='biz'||V.kind==='liner'){const th=V.eng?V.thr:0,ab=V.kind==='jet'?cl((th-.9)/.1,0,1):0;S(VA.wh.frequency,(V.kind==='jet'?1500:2400)+th*(V.kind==='jet'?2800:1900));wg=.02+th*.045;S(VA.rl.frequency,260+th*900+ab*300);rg=.07+th*.32+ab*.35}
    else{const f=(V.rpm||0)/60;S(VA.saw.frequency,Math.max(20,f*2));S(VA.sq.frequency,Math.max(10,f));S(VA.pl.frequency,500+V.thr*1100);pg=V.eng?.06+V.thr*.18:0;S(VA.rl.frequency,500);rg=V.eng?.04+V.thr*.05:0}}
  else if(player.car&&play&&!player.car.dead){const p=player.car,v=Math.abs(p.vf||0),r=Math.min(v/p.t.max,1);S(VA.cl.frequency,90+r*260+(Math.abs(p.throttle||0)>.1?140:0));cg=.05+r*.07+(Math.abs(p.throttle||0)>.1?.06:0);wind=cl(v/60,0,1)*.6}
  S(VA.pg.gain,pg,.1);S(VA.whg.gain,wg,.1);S(VA.rg.gain,rg,.1);S(VA.sg.gain,sg,.1);S(VA.cg.gain,cg,.1);S(VA.wb.frequency,500+wind*1400);S(VA.wg.gain,wind*wind*.12,.2)}
/* ---------- HUD ---------- */
let hud=null;function hudEl(){if(hud)return hud;hud=document.createElement('div');hud.className='wcins';hud.style.cssText='position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:45;display:none;gap:16px;font:600 14px system-ui,sans-serif;color:#fff;background:rgba(10,14,18,.55);padding:8px 16px;border-radius:12px;direction:rtl;white-space:nowrap;text-shadow:0 1px 2px #000;pointer-events:none';document.body.appendChild(hud);return hud}
function hudFrame(){const V=player.veh,el=hudEl();if(!V){if(el.style.display!=='none')el.style.display='none';return}el.style.display='flex';
  if(V.type==='plane'){const kt=Math.round((V.spd||0)*1.944),ft=Math.round(Math.max(0,V.p.y-Math.max(groundY(V.p.x,V.p.z),-.6))*3.281),vs=Math.round(V.v.y*196.85),hdg=((Math.round(-yawOf(V)*180/PI)%360)+360)%360;
    el.innerHTML='<span>מהירות '+kt+' קשר</span><span>גובה '+ft+' רגל</span><span>קצב טיפוס '+(vs>0?'+':'')+vs+' רגל/דקה</span><span>כיוון '+String(hdg).padStart(3,'0')+'°</span><span>מצערת '+Math.round(V.thr*100)+'%</span>'+(JK(V)?'<span>'+(V.gearUp?'גלגלים למעלה':'גלגלים למטה')+'</span>':'')+(V.kind==='jet'?(V.thr>.92&&V.eng?'<span style="color:#ffa040">מבער אחורי</span>':''):'<span>מדפים '+[0,10,20,30][V.flaps]+'°</span>')+(V.onG&&kt>=(V.cfg||CFG[V.kind||'light']).vr&&V.thr>.3?'<span style="color:#7dff9a">S — המראה</span>':'')+(!V.onG&&V.agl<12&&V.v.y<-1?'<span style="color:#9ad8ff">נחיתה</span>':'')+(V.stall?'<span style="color:#ff5a4a">⚠ הזדקרות</span>':'')+(V.onG&&V.brake?'<span style="color:#ffc04a">בלמים</span>':'')}
  else if(V.type==='heli'){const kt=Math.round((V.spd||0)*1.944),ft=Math.round(Math.max(0,V.agl||0)*3.281),vs=Math.round(V.v.y*196.85),hdg=((Math.round(-V.yaw*180/PI)%360)+360)%360;
    el.innerHTML='<span>מהירות '+kt+' קשר</span><span>גובה '+ft+' רגל</span><span>קצב '+(vs>0?'+':'')+vs+' רגל/דקה</span><span>כיוון '+String(hdg).padStart(3,'0')+'°</span><span>רוטור '+Math.round(V.rr*100)+'%</span>'+(V.rr<.9&&V.eng?'<span style="color:#ffc04a">מתניע...</span>':'')}
  else el.innerHTML='<span>'+Math.round(Math.abs(V.u)*1.944)+' קשר</span><span>'+(V.thr>0?'קדימה':V.thr<0?'אחורה':'סרק')+'</span>'}
/* ---------- per frame visuals ---------- */
let hint=null;
function frame(dt){drawMapOnce();skyEnvSync();const t=game.time,night=typeof nightF!=='undefined'?nightF:0;
  for(const m of POLH){m.tr.rotation.x+=dt*220;m.disc.material.opacity=.85;m.bl.visible=false;const L=m.lights;L.navL.visible=L.navR.visible=L.navT.visible=true;L.beacon.visible=Math.sin(t*6.3)>.6;L.strL.visible=L.strR.visible=(t*1.1%1)<.06;if(m.pol){const f=Math.floor(t*7)%2;m.pol[0].visible=!!f;m.pol[1].visible=!f}}
  for(const V of LIST){place(V);const m=V.m;
    if(V.type==='heli'){const w=V.rr*42;m.mr.rotation.y+=w*dt;m.tr.rotation.x+=w*5.2*dt;m.disc.material.opacity=cl((V.rr-.35)/.5,0,1)*.9;m.bl.visible=V.rr<.8;
      const on=V.eng&&!V.dead,L=m.lights;L.navL.visible=L.navR.visible=L.navT.visible=on;L.beacon.visible=on&&Math.sin(t*6.3)>.6;L.strL.visible=L.strR.visible=on&&(t*1.1%1)<.06;L.land.visible=on&&(V.agl<40)&&(night>.3||V.agl<8);
      if(V.dead&&t-V.deadT<20&&Math.random()<dt*14)smoke(V.p.x+rnd(-1,1),V.p.y+1.5,V.p.z+rnd(-1,1),2,.1);if(V.dead&&t-V.deadT>25&&player.veh!==V){respawn(V);break}
      if(!V.dead&&V.rr>.6&&V.agl<9&&Math.random()<dt*V.rr*(9-V.agl)*1.2){const a=Math.random()*6.28,r=3+Math.random()*4;dust(V.p.x+Math.cos(a)*r,Math.max(groundY(V.p.x,V.p.z),-.55)+.1,V.p.z+Math.sin(a)*r,2)}
      continue}
    if(V.type==='plane'&&m.jet){const c=V.ctl||{e:0,a:0,r:0};m.elev.rotation.x=lerp(m.elev.rotation.x,-c.e*.25+c.a*.15,.3);m.elev2.rotation.x=lerp(m.elev2.rotation.x,-c.e*.25-c.a*.15,.3);m.rud.rotation.y=lerp(m.rud.rotation.y,c.r*.35,.3);
      const ab=V.eng&&!V.dead&&!m.noAB?cl((V.thr-.9)/.1,0,1):0,fk=.85+Math.random()*.3;m.fl.material.opacity=ab*.75*fk;m.fl.scale.set(1,.6+ab*.6*fk,1);m.fl2.material.opacity=(V.eng&&!V.dead?.15+V.thr*.4:0)*fk;
      GEAR.step(V,m,dt);const on=V.eng&&!V.dead,L=m.lights;L.navL.visible=L.navR.visible=L.navT.visible=on||!!V.ai;L.beacon.visible=on&&Math.sin(t*6.3)>.6;L.strL.visible=L.strR.visible=on&&(t*1.1%1)<.06;L.land.visible=on&&!V.gearUp&&(V.thr>.3||night>.3);
      if(V.dead&&t-V.deadT<20&&Math.random()<dt*14)smoke(V.p.x+rnd(-1,1),V.p.y+1.5,V.p.z+rnd(-1,1),2,.1);if(V.dead&&t-V.deadT>25&&player.veh!==V){respawn(V);break}}
    else if(V.type==='plane'){m.pr.rotation.z-=V.rpm/60*2*PI*dt;const fast=V.rpm>700;m.pm.visible=!fast||V.rpm<1100;m.disc.material.opacity=cl((V.rpm-600)/900,0,1)*.85;
      const c=V.ctl||{e:0,a:0,r:0};m.S.ailL.rotation.x=lerp(m.S.ailL.rotation.x,-c.a*.35,.3);m.S.ailR.rotation.x=lerp(m.S.ailR.rotation.x,c.a*.35,.3);
      const fl=[0,10,20,30][V.flaps||0]*PI/180;m.S.flapL.rotation.x=lerp(m.S.flapL.rotation.x,-fl,.05);m.S.flapR.rotation.x=lerp(m.S.flapR.rotation.x,-fl,.05);
      m.elev.rotation.x=lerp(m.elev.rotation.x,-c.e*.4,.3);m.rud.rotation.y=lerp(m.rud.rotation.y,c.r*.4,.3);
      const on=V.eng&&!V.dead;const L=m.lights;L.navL.visible=L.navR.visible=L.navT.visible=on||!!V.ai;L.beacon.visible=on&&Math.sin(t*6.3)>.6;L.strL.visible=L.strR.visible=on&&(t*1.1%1)<.06;L.land.visible=on&&(V.thr>.3||night>.3);
      if(V.dead&&t-V.deadT<20&&Math.random()<dt*14)smoke(V.p.x+rnd(-1,1),V.p.y+1.5,V.p.z+rnd(-1,1),2,.1);
      if(V.dead&&t-V.deadT>25&&player.veh!==V){respawn(V);break}}
    else{for(const n of m.nav)n.visible=night>.25||player.veh===V;if(V.dead&&t-V.deadT>25&&player.veh!==V){respawn(V);break}}}
  try{REAL.update(dt);if(SHOWP.S.lm)SHOWP.S.lm.emissiveIntensity=.6+night*3}catch(e){if(!window.__realErr){window.__realErr=1;console.warn('REAL',e)}}
  // windsock follows the wind
  try{const W=NAT.WIND,a=Math.atan2(-W.z,W.x);RW.sock.rotation.set(0,a,-(1-cl(W.s,0,1))*.9+Math.sin(t*3)*.04*W.s)}catch(e){}
  RW.lm.emissiveIntensity=night*2.2;
  // high altitude: see further
  if(player.veh&&player.veh.type!=='boat'){const alt=Math.max(0,player.veh.p.y);scene.fog.near+=alt*1.5;scene.fog.far+=alt*4;const far=Math.min(4000,1100+alt*5);if(!FARV.ON&&Math.abs(camera.far-far)>20){camera.far=far;camera.updateProjectionMatrix()}}
  else if(camera.far!==1100){camera.far=1100;camera.updateProjectionMatrix()}
  hudFrame();
  // walk-up hint
  if(!hint){hint=document.createElement('div');hint.style.cssText='position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:44;font:600 14px system-ui,sans-serif;color:#fff;background:rgba(0,0,0,.5);padding:5px 12px;border-radius:9px;direction:rtl;pointer-events:none;display:none';document.body.appendChild(hint)}
  const nv=!player.veh&&!player.car&&game.mode==='play'?nearest(3.2):null;hint.style.display=nv?'block':'none';if(nv)hint.textContent='F — כניסה ל'+(nv.type==='heli'?'מסוק':nv.type==='plane'?'מטוס':'סירה');
}
// map: draw the runway on the map once, and show the plane and boats as icons
let mapDone=false;function drawMapOnce(){if(mapDone||typeof mapBase==='undefined')return;mapDone=true;const g=mapBase.getContext('2d'),k=MS,X=x=>(x+MR)*k;g.save();g.setTransform(1,0,0,1,0,0);
  {const cx=X(0),cz=X(-640);g.fillStyle='#e6d3a2';g.beginPath();for(let i=0;i<=64;i++){const an=i/64*2*PI,r=islShore(Math.cos(an)*150,-640+Math.sin(an)*150)*k;g.lineTo(cx+Math.cos(an)*r,cz+Math.sin(an)*r)}g.fill();
   g.fillStyle='#86b25e';g.beginPath();for(let i=0;i<=64;i++){const an=i/64*2*PI,r=(islShore(Math.cos(an)*150,-640+Math.sin(an)*150)-24)*k;g.lineTo(cx+Math.cos(an)*r,cz+Math.sin(an)*r)}g.fill();
   g.strokeStyle='#5d6166';g.lineWidth=9*k;g.beginPath();g.arc(cx,cz,95*k,0,2*PI);g.stroke();g.fillStyle='#8d8a83';g.fillRect(X(-7),X(-494),14*k,208*k);g.fillStyle='#5d6166';g.fillRect(X(-4.5),X(-545),9*k,52*k);g.fillStyle='#c62d2d';g.beginPath();g.arc(X(60),X(-700),4*k,0,7);g.fill()}
  g.fillStyle='#9c978c';g.fillRect(X(RW.x0),X(RW.z0),(RW.x1-RW.x0)*k,(RW.z1-RW.z0)*k);g.fillStyle='#45484c';g.fillRect(X(RW.cx-RW.w/2),X(RW.z0+2),RW.w*k,(RW.z1-RW.z0-4)*k);
  g.fillStyle='#f4f4ef';for(let z=RW.z0+70;z<RW.z1-70;z+=50)g.fillRect(X(RW.cx-.6),X(z),1.2*k,30*k);if(window.drawForestMap)drawForestMap(g,k,X);if(window.drawIsraelMap)drawIsraelMap(g,k,X);g.restore()}
function blips(l){for(const V of LIST){if(V.dead||V.ai||V.ghost||player.veh===V)continue;l.push([V.p.x,V.p.z,V.type==='heli'?'#ffd54f':V.type==='plane'?'#ffffff':'#4fc3ff',V.type!=='boat'?1:0,V.type!=='boat'?8:5])}}
function update(dt){for(const V of LIST){if(V.ghost)continue;if(V.type==='plane')planeStep(V,dt);else if(V.type==='heli')heliStep(V,dt);else boatStep(V,dt)}vehAudio(dt)}
/* ---------- multiplayer ghosts ---------- */
function ghost(key,P){let V=LIST.find(v=>v.ghostKey===key);const t=P.c&&P.c.t;
  if(V&&V.type!==t){scene.remove(V.m.G);LIST.splice(LIST.indexOf(V),1);V=null}
  if(!V){V=t==='heli'?newHeli(+P.x,+P.z,+P.h,{li:P.c.li|0}):t==='plane'?newPlane(+P.x,+P.z,+P.h,{kind:P.c.j==3?'liner':P.c.j==2?'biz':P.c.j?'jet':'light',li:P.c.li|0,si:P.c.li|0}):newBoat(+P.x,+P.z,+P.h,(P.c.k|0));V.ghost=true;V.ghostKey=key;V.m.pil.visible=true;V.eng=true}
  const k=.25;V.p.x=lerp(V.p.x,+P.x,k);V.p.y=lerp(V.p.y,+P.y,k);V.p.z=lerp(V.p.z,+P.z,k);
  if(t==='heli'){V.yaw=+P.h;V.pit=+P.c.p||0;V.rol=+P.c.r||0;V.q.setFromEuler(_e.set(V.pit,V.yaw,V.rol,'YXZ'));V.rr=1;V.spd=+P.sp||0}
  else if(t==='plane'){V.q.slerp(_q.setFromEuler(_e.set(-(+P.c.p||0),+P.h,+P.c.r||0,'YXZ')),k);V.rpm=+P.c.rpm||2000;V.thr=+P.c.thr||.5;V.spd=+P.sp||0}
  else{V.hd=+P.h;V.pitch=+P.c.p||0;V.roll=+P.c.r||0;V.u=+P.sp||0}}
function unghost(key){const V=LIST.find(v=>v.ghostKey===key);if(V){scene.remove(V.m.G);LIST.splice(LIST.indexOf(V),1)}}
function presence(){const V=player.veh;if(!V)return null;if(V.type==='heli')return{t:'heli',li:V.li|0,p:Math.round(V.pit*100)/100,r:Math.round(V.rol*100)/100,h:V.yaw,col:V.col};if(V.type==='plane'){_e.setFromQuaternion(V.q,'YXZ');return{t:'plane',j:V.kind==='liner'?3:V.kind==='biz'?2:V.kind==='jet'?1:0,li:(V.kind==='light'?V.si:V.li)|0,p:Math.round(-_e.x*100)/100,r:Math.round(_e.z*100)/100,rpm:Math.round(V.rpm),thr:Math.round(V.thr*100)/100,h:_e.y,col:V.col}}
  return{t:'boat',p:Math.round(V.pitch*100)/100,r:Math.round(V.roll*100)/100,k:V.ci,h:V.hd,col:V.col}}
/* ---------- spawn ---------- */
const P0=newPlane(342,272,-PI/2,{si:0});newPlane(342,252,-PI/2,{si:1});newPlane(342,-252,-PI/2,{si:2});
const J0=newPlane(341.5,296,-PI/2,{kind:'jet',li:0});newPlane(341.5,284,-PI/2,{kind:'jet',li:1});newPlane(341.5,-269,-PI/2,{kind:'jet',li:2});newPlane(341.5,-286,-PI/2,{kind:'jet',li:3});
const BZ0=newPlane(342,234,-PI/2,{kind:'biz',li:0});newPlane(342,-236,-PI/2,{kind:'biz',li:1});
const LN0=newPlane(378,190,-PI/2,{kind:'liner',li:0});newPlane(378,-190,-PI/2,{kind:'liner',li:2});
const AIL=newPlane(1000,0,0,{ai:true,ph:.4,kind:'liner',li:1,R:1350,sp:95,alt:430});AIL.onG=false;AIL.gearUp=true;
newPlane(378,150,-PI/2,{kind:'liner',li:1});newPlane(378,-150,-PI/2,{kind:'liner',li:0});
/* v71 summit + Netanya coast */newHeli(4925,-5625,PI/2,{li:1});newBoat(-1060,-7600,PI,1);newBoat(-760,-2000,PI,4);
/* v40 military jets: carrier deck and Nevatim airbase */newPlane(-1165,889,-PI/2,{kind:'jet',mil:'fa18',cfg:MIL.cfg('fa18'),n:MIL.name('fa18')});newPlane(-1165,899,-PI/2,{kind:'jet',mil:'f35',cfg:MIL.cfg('f35'),n:MIL.name('f35')});newPlane(-1340,914,-PI/2,{kind:'jet',mil:'f22',cfg:MIL.cfg('f22'),n:MIL.name('f22')});newPlane(-1312,914,-PI/2,{kind:'jet',mil:'f22',cfg:MIL.cfg('f22'),n:MIL.name('f22')});newPlane(-1284,914,-PI/2,{kind:'jet',mil:'f35',cfg:MIL.cfg('f35'),n:MIL.name('f35')});newPlane(-1256,914,-PI/2,{kind:'jet',mil:'fa18',cfg:MIL.cfg('fa18'),n:MIL.name('fa18')});newPlane(-1228,914,-PI/2,{kind:'jet',mil:'fa18',cfg:MIL.cfg('fa18'),n:MIL.name('fa18')});newPlane(-1128,914,-PI/2,{kind:'jet',mil:'f117',cfg:MIL.cfg('f117'),n:MIL.name('f117')});newPlane(-1100,914,-PI/2,{kind:'jet',mil:'f35',cfg:MIL.cfg('f35'),n:MIL.name('f35')});newPlane(-1072,914,-PI/2,{kind:'jet',mil:'f16',cfg:MIL.cfg('f16'),n:MIL.name('f16')});newPlane(-2250,-1330,0,{kind:'jet',mil:'sr71',cfg:MIL.cfg('sr71'),n:MIL.name('sr71')});newPlane(-2204,-1330,0,{kind:'jet',mil:'f15',cfg:MIL.cfg('f15'),n:MIL.name('f15')});newPlane(-2158,-1330,0,{kind:'jet',mil:'f15',cfg:MIL.cfg('f15'),n:MIL.name('f15')});newPlane(-2112,-1330,0,{kind:'jet',mil:'f16',cfg:MIL.cfg('f16'),n:MIL.name('f16')});newPlane(-2066,-1330,0,{kind:'jet',mil:'f16',cfg:MIL.cfg('f16'),n:MIL.name('f16')});newPlane(-2020,-1330,0,{kind:'jet',mil:'f22',cfg:MIL.cfg('f22'),n:MIL.name('f22')});newPlane(-1974,-1330,0,{kind:'jet',mil:'f117',cfg:MIL.cfg('f117'),n:MIL.name('f117')});newPlane(-1928,-1330,0,{kind:'jet',mil:'f35',cfg:MIL.cfg('f35'),n:MIL.name('f35')});newPlane(-1882,-1330,0,{kind:'jet',mil:'fa18',cfg:MIL.cfg('fa18'),n:MIL.name('fa18')});
const AIP=newPlane(600,0,0,{ai:true,ph:1.3,si:3});const AIP2=newPlane(600,0,0,{ai:true,ph:3.6,si:4,R:520,sp:48,alt:180});AIP2.onG=false;const AIB=newPlane(900,0,0,{ai:true,ph:5.2,kind:'biz',li:2,R:1150,sp:105,alt:320});AIB.onG=false;AIB.gearUp=true;AIP.onG=false;const AIJ=newPlane(800,0,0,{ai:true,ph:4,kind:'jet',li:4,R:900,sp:160,alt:420});AIJ.onG=false;AIJ.gearUp=true;
newBoat(-322,7.7,-PI/2,0);newBoat(-348,-7.7,-PI/2,1);newBoat(-362,7.7,-PI/2,4);newBoat(-330,-140,PI,2);newBoat(60,322,PI/2,3);
// helipads beside the runway
const PADS=[[338,118],[338,-118],[338,160]];
{const t=(()=>{const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle='#6f7174';g.fillRect(0,0,512,512);for(let i=0;i<2600;i++){g.fillStyle='rgba('+(Math.random()<.5?0:255)+','+(Math.random()<.5?0:255)+',255,'+(Math.random()*.05)+')';g.fillRect(Math.random()*512,Math.random()*512,2,2)}
   g.strokeStyle='#f2c230';g.lineWidth=16;g.beginPath();g.arc(256,256,214,0,7);g.stroke();g.strokeStyle='#f4f4ef';g.lineWidth=10;g.beginPath();g.arc(256,256,244,0,7);g.stroke();g.fillStyle='#f4f4ef';g.fillRect(170,140,40,232);g.fillRect(302,140,40,232);g.fillRect(170,236,172,40);const tx=new THREE.CanvasTexture(c);tx.encoding=THREE.sRGBEncoding;tx.anisotropy=8;return tx})();
 const mat=new THREE.MeshStandardMaterial({map:t,roughness:.82,metalness:0});for(const[x,z]of PADS){const m=new THREE.Mesh(new THREE.CircleGeometry(9,48),mat);m.rotation.x=-PI/2;m.rotation.z=PI/2;m.position.set(x,.135,z);m.receiveShadow=true;scene.add(m)}}
const H0=newHeli(338,118,-PI/2,{li:0});newHeli(338,-118,-PI/2,{li:1});
function heliModel(){const m=makeHeli(2,true);POLH.push(m);return m}
