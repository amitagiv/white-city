/* v168: the whole land to the horizon, no fog. Pushing the camera's end out would put the entire map on the graphics card (that crashed iPads),
   so the real world is still drawn only up to FARV.R metres (the same reach as before, by moving the far plane of three's own view test) and
   behind it stands a light copy of everything: ground from the real heights with a painted picture of roads and fields, one box per building
   (its own wall and roof colour), one round card per tree. Three draw calls, about 9 MB. Built in small steps after the start.
   FARV.VF = how far the camera sees, FARV.k = 0..1 built and faded in. The fog only closes the last part of the way; weather may bring it
   nearer (wet.js). window.__FARV; ?nofar = as before. */
const FARV=(()=>{
  const LT_=!!(window.__LITE||window.__MOB),ON=!window.__MIN&&!/[?&]nofar\b/.test(location.search),VF=10000,X0=-2700,X1=5600,Z0=-9800,Z1=1300;
  const A={ON,VF,R:1100,far:1100,k:0,n:{},on:true,meshes:[]},U={uC:{value:new THREE.Vector3(1100,1e9,0)},uT:{value:500},uN:{value:0}};
  /* v175: the mirror pictures of the cars look only d metres far, the light copy of the land stands behind that; returns what puts it back */
  A.env=d=>{if(!A.lim||A.R<=d)return()=>{};const r=A.R,c=U.uC.value,x=c.x,y=c.y,t=U.uT.value;A.R=d;c.x=1e9;c.y=d;U.uT.value=d;return()=>{A.R=r;c.x=x;c.y=y;U.uT.value=t}};
  if(!ON){A.frame=()=>{};return window.__FARV=A}
  /* three's view test: everything of the real world ends at A.R although the camera sees further */
  {const F=THREE.Frustum.prototype,o=F.setFromProjectionMatrix;F.setFromProjectionMatrix=function(m){o.call(this,m);const e=m.elements;
    if(A.lim&&(e[3]||e[7]||e[11])){const p=this.planes,L=p[4].constant+p[5].constant;if(L>A.R+2&&L<1e6)p[4].constant-=L-A.R}return this}}
  const lin=h=>new THREE.Color(h).convertSRGBToLinear();
  function cut(m,pts,win){m.onBeforeCompile=s=>{s.uniforms.uC=U.uC;s.uniforms.uT=U.uT;s.uniforms.uN=U.uN;
      s.vertexShader=(pts?'attribute vec2 aS;varying vec2 vPQ;\n':'')+'varying vec2 vFR;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvFR=vec2(-mvPosition.z,length(mvPosition.xyz));');
      if(pts)s.vertexShader=s.vertexShader.replace('vFR=vec2(','vPQ=sign(aS);mvPosition.xy+=aS;gl_Position=projectionMatrix*mvPosition;\nvFR=vec2(');
      if(win)s.vertexShader='varying vec4 vFW;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvFW=vec4(transformed,normal.y);');
      s.fragmentShader='uniform vec3 uC;uniform float uT;varying vec2 vFR;\n'+(pts?'varying vec2 vPQ;\n':'')+s.fragmentShader.replace('void main() {','void main() {\n'+(pts?'if(dot(vPQ,vPQ)>1.||vFR.y<uT)discard;float pS=.8+vPQ.y*.38;':'if(vFR.x<uC.x&&vFR.y<uC.y)discard;'));
      if(pts)s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=pS;');
      // lit windows at night
      if(win)s.fragmentShader='varying vec4 vFW;uniform float uN;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nif(uN>.01&&vFW.w<.5){vec2 wq=vec2((vFW.x+vFW.z)*.34,vFW.y*.33);float wf=clamp(max(fwidth(wq.x),fwidth(wq.y))*1.4-.3,0.,1.);vec2 wc=fract(wq);float wh=step(.7,fract(sin(dot(floor(wq),vec2(12.99,78.23)))*4375.5))*step(.25,wc.x)*step(wc.x,.8)*step(.25,wc.y)*step(wc.y,.8);totalEmissiveRadiance+=vec3(1.,.72,.38)*uN*mix(wh,.09,wf)*.9;}')};
    m.customProgramCacheKey=()=>'farv'+(pts?1:win?2:0);return m}
  const nearC=()=>Math.min(U.uC.value.x,U.uC.value.y);
  const add=(o,name,cutD)=>{o.name=name;o.matrixAutoUpdate=false;o.castShadow=o.receiveShadow=false;o.layers.set(1);o.visible=false;o.userData.farv=1;scene.add(o);RGN.far_(o,420,cutD);A.meshes.push(o)};
  const drop=function(){this.array=null};
  function geo(at,ix){const G=new THREE.BufferGeometry();for(const k in at){const[a,n,nm]=at[k],b=new THREE.BufferAttribute(a,n,!!nm);b.onUpload(drop);G.setAttribute(k,b)}if(ix){const b=new THREE.BufferAttribute(ix,1);b.onUpload(drop);G.setIndex(b)}G.boundingSphere=new THREE.Sphere(new THREE.Vector3(1450,0,-4250),9000);G.boundingBox=new THREE.Box3(new THREE.Vector3(X0,-20,Z0),new THREE.Vector3(X1,250,Z1));return G}
  /* the steps: a generator that gives way every few milliseconds */
  function* build(){
    // 1 the ground picture: the map's own drawing of roads, fields and water, in the colours of the land
    const W=LT_?1024:2048,R=(X1-X0)/W,H=Math.round((Z1-Z0)/R),c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
    {const im=g.createImageData(W,64),D=im.data;for(let y0=0;y0<H;y0+=64){for(let y=0;y<64;y++)for(let x=0;x<W;x++){const wx=x*R,wz=(y+y0)*R,n=Math.sin(wx*.011+Math.sin(wz*.007)*2)*Math.sin(wz*.013+Math.sin(wx*.005)*2.2)*.5+Math.sin(wx*.043+wz*.031)*Math.sin(wz*.051-wx*.023)*.25+(Math.random()-.5)*.3,i=(y*W+x)*4;
          D[i]=101+n*22;D[i+1]=108+n*14;D[i+2]=66+n*14;D[i+3]=255}g.putImageData(im,0,y0);yield}}
    const P={sea:'#4f7f8c',shal:'#7fa0a0',land:'#656c42',sand:'#cdb98c',park:'#5c7040',wood:'#465a30',bld:'#77736a',bldE:'#6b675c',bldT:'#99948a',road:'#6d6b67',roadE:'#8a8474',main:'#676561',mainE:'#8a8474',hwy:'#605f5d',hwyE:'#8a8474',path:'#857b5e',water:'#4f7f8c',deck:'#8f8b82'};
    // the map draws fields and gardens in pale fixed colours: turned into the tones of real land while painting here
    const FS=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,'fillStyle'),SS=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,'strokeStyle'),own=new Set(Object.values(P)),tone=v=>{const m=typeof v==='string'&&!own.has(v)&&/^#([0-9a-f]{6})$/i.exec(v);if(!m)return v;const n=parseInt(m[1],16),r=n>>16,q=n>>8&255,b=n&255;return(r+q+b)/3<165?v:'rgb('+(r*.42|0)+','+(q*.45|0)+','+(b*.31|0)+')'};
    for(const[k,D]of[['fillStyle',FS],['strokeStyle',SS]])Object.defineProperty(g,k,{configurable:true,get(){return D.get.call(g)},set(v){D.set.call(g,tone(v))}});
    const paint=f=>{const M=window.__GMC,o=Object.assign({},M);Object.assign(M,P);try{f()}catch(e){console.warn('farview',e)}Object.assign(M,o)};
    paint(()=>window.__LIFE&&__LIFE.mapDraw(g,X0,Z0,R));yield 1;g.setTransform(1,0,0,1,0,0);
    paint(()=>window.__EYC&&__EYC.mapDraw(g,X0,Z0,R));yield 1;g.setTransform(1,0,0,1,0,0);
    const tx=new THREE.CanvasTexture(c);tx.encoding=THREE.sRGBEncoding;tx.anisotropy=LT_?2:8;tx.__wcKeep=1;c.__wcKeep=1;
    // 2 the ground from the real heights
    const S=LT_?60:45,nx=Math.ceil((X1-X0)/S)+1,nz=Math.ceil((Z1-Z0)/S)+1,Y=new Float32Array(nx*nz),V=new Float32Array(nx*nz*3),UV=new Float32Array(nx*nz*2),N=new Int8Array(nx*nz*4);
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){Y[j*nx+i]=groundY(X0+i*S,Z0+j*S);if(!(i&31))yield}
    const I=[];for(let j=0;j<nz;j++){for(let i=0;i<nx;i++){const k=j*nx+i,x=X0+i*S,z=Z0+j*S,y=Y[k],a=Y[k-(i>0?1:0)],b=Y[k+(i<nx-1?1:0)],d=Y[k-(j>0?nx:0)],e=Y[k+(j<nz-1?nx:0)];V[k*3]=x;V[k*3+1]=Math.min(y,(a+b+d+e)/4+2)-1.4;V[k*3+2]=z;UV[k*2]=(x-X0)/(X1-X0);UV[k*2+1]=1-(z-Z0)/(H*R);
        const q=Math.hypot(a-b,2*S,d-e);N[k*4]=(a-b)/q*127;N[k*4+1]=2*S/q*127;N[k*4+2]=(d-e)/q*127;
        if(i&&j){const p=k-nx-1,t=k-nx,l=k-1;if(Math.max(Y[p],Y[t],Y[l],y)>.05)I.push(p,l,t,t,l,k)}}if(!(j&15))yield}
    add(new THREE.Mesh(geo({position:[V,3],normal:[N,4,1],uv:[UV,2]},new Uint32Array(I)),cut(new THREE.MeshLambertMaterial({map:tx}))),'far_land',nearC);yield 1;
    // 3 the buildings: one box each, turned like the longest wall
    const B=[],wh=[lin('#e6dfd2'),lin('#d8d0c2'),lin('#ece8e0'),lin('#cfc6b6')],rf=lin('#b9b3a8'),tile=lin('#a4694e'),C=new THREE.Color();
    try{let n=0;for(const b of __EYC.BL){if(++n%200===0)yield;const F=b.P;if(!F||F.length<3||b.cust&&b.i!==1115&&b.i!==1267&&b.i!==1104)continue;let m=0,ax=1,az=0;for(let i=0;i<F.length;i++){const p=F[i],q=F[(i+1)%F.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(l>m){m=l;ax=(q[0]-p[0])/l;az=(q[1]-p[1])/l}}
        let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(const p of F){const u=p[0]*ax+p[1]*az,v=-p[0]*az+p[1]*ax;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)}
        const k=Math.sqrt(Math.min(1,(b.A||(u1-u0)*(v1-v0))/((u1-u0)*(v1-v0))))*.97,uc=(u0+u1)/2,vc=(v0+v1)/2,y=b.base!=null?b.base:groundY(uc*ax-vc*az,uc*az+vc*ax),h=Math.min(80,b.top!=null&&b.base!=null?b.top-b.base:b.h||4),Q=typeof EYRC!=='undefined'&&EYRC[b.i],T=typeof EYRF!=='undefined'&&EYRF[b.i]&&EYRF[b.i][0]===1||b.roof===1;
        const rc=Q&&(T&&Q[1]||Q[0]);B.push([uc*ax-vc*az,y,uc*az+vc*ax,(u1-u0)/2*k,(v1-v0)/2*k,h+(T?1.2:-.2),ax,az,b.wc||wh[n%4],rc?lin(rc):T?tile:rf])}}catch(e){console.warn('farview EY',e)}
    try{let n=0;for(const b of boxes){if(++n%2000===0)yield;const w=b.x1-b.x0,d=b.z1-b.z0;if(b.h<3||b.y0>40||w<3||d<3||w*d<30)continue;const x=(b.x0+b.x1)/2,z=(b.z0+b.z1)/2;if(x<X0||x>X1||z<Z0||z>Z1||__EYC.inBox(x,z))continue;B.push([x,groundY(x,z),z,w/2*.97,d/2*.97,Math.min(b.h,160)-.3,1,0,wh[(x*7+z*3&3)],b.h<9?tile:rf])}}catch(e){}
    {const n=B.length,p=new Float32Array(n*60),nn=new Int8Array(n*80),cc=new Uint8Array(n*80),ix=new Uint32Array(n*30);let v=0,t=0;const b8=x=>Math.max(0,Math.min(255,Math.round(x*255)));
      const FC=[[1,0,[[1,0,1],[1,0,-1],[1,1,-1],[1,1,1]]],[-1,0,[[-1,0,-1],[-1,0,1],[-1,1,1],[-1,1,-1]]],[0,1,[[-1,0,1],[1,0,1],[1,1,1],[-1,1,1]]],[0,-1,[[1,0,-1],[-1,0,-1],[-1,1,-1],[1,1,-1]]],[0,0,[[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]]]];
      for(let i=0;i<n;i++){if(i%400===399)yield;const q=B[i],ax=q[6],az=q[7];for(const f of FC){const top=!f[0]&&!f[1],co=top?q[9]:q[8];for(const e of f[2]){const a=e[0]*q[3],b=e[2]*q[4];p[v*3]=q[0]+a*ax-b*az;p[v*3+1]=e[1]?q[1]+q[5]:q[1]-3;p[v*3+2]=q[2]+a*az+b*ax;nn[v*4]=(f[0]*ax-f[1]*az)*127;nn[v*4+1]=top?127:0;nn[v*4+2]=(f[0]*az+f[1]*ax)*127;cc[v*4]=b8(co.r);cc[v*4+1]=b8(co.g);cc[v*4+2]=b8(co.b);cc[v*4+3]=255;v++}
          ix[t++]=v-4;ix[t++]=v-3;ix[t++]=v-2;ix[t++]=v-4;ix[t++]=v-2;ix[t++]=v-1}}
      A.n.houses=n;add(new THREE.Mesh(geo({position:[p,3],normal:[nn,4,1],color:[cc,4,1]},ix),cut(new THREE.MeshLambertMaterial({vertexColors:true}),0,1)),'far_houses',nearC);yield 1}
    // 4 the trees: a round card each, always turned to the eye
    const T=window.__TRS||[],n=T.length;if(n){const p=new Float32Array(n*12),s=new Float32Array(n*8),cc=new Uint8Array(n*16),ix=new Uint32Array(n*6);
      for(let i=0;i<n;i++){if(i%600===599)yield;const t=T[i],r=Math.max(2.2,Math.min(6.5,(t.s||1)*2.9)),h=(i*7919%100)/100,y=groundY(t.x,t.z)+r*.9;
        for(let c=0;c<4;c++){const v=i*4+c;p[v*3]=t.x;p[v*3+1]=y;p[v*3+2]=t.z;s[v*2]=c&1?r:-r;s[v*2+1]=(c&2?r:-r)*.95;cc[v*4]=(13+h*9)|0;cc[v*4+1]=(22+h*11)|0;cc[v*4+2]=(5+h*4)|0;cc[v*4+3]=255}
        ix.set([i*4,i*4+1,i*4+3,i*4,i*4+3,i*4+2],i*6)}
      const G=geo({position:[p,3],aS:[s,2],color:[cc,4,1]},ix),m=cut(new THREE.MeshBasicMaterial({vertexColors:true}),1);A.tm=m;add(new THREE.Mesh(G,m),'far_trees',()=>U.uT.value);A.n.trees=n}
    A.n.land=I.length/3;A.done=true}
  let it=null,t0=0;
  A.frame=(dt,vd)=>{const real=window.__M3DREAL,veh=player.veh&&player.veh.type!=='boat',alt=veh?Math.max(0,player.veh.p.y):0;
    if(!t0)t0=performance.now();if(!it&&performance.now()-t0>1500)it=build();
    if(it&&!A.done){const a=performance.now();try{do{const r=it.next();if(r.done||r.value)break}while(performance.now()-a<(game.mode==='play'?2.5:9))}catch(e){A.done=true;A.bad=e;console.warn('farview',e)}}
    if(A.done&&!A.bad&&A.k<1)A.k=Math.min(1,A.k+(dt||.016)*.7);
    A.R=real?1e9:Math.max(420,Math.min(4000,1100*(veh?Math.max(.85,vd):vd)+alt*5));A.lim=!real;
    const s=A.k>0&&A.on&&!INTON&&!real&&!(window.OCEAN&&OCEAN.under);for(const m of A.meshes)m.visible=s;
    A.far=s?lerp(A.R,Math.max(A.R,VF*Math.max(.35,vd*vd)),A.k*A.k):Math.min(A.R,4000);
    U.uC.value.set(A.R,window.__LITE&&camera.position.y<=80?600:1e9,0);U.uT.value=A.treeR||500;U.uN.value=nightF;
    if(A.tm){const n=nightF;A.tm.color.setScalar(lerp(1,.07,n)*(1-.45*WX.dark))}};
  return window.__FARV=A})();
