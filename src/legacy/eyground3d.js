  // ---------------------------------------------------------------- v139: modelled ground near the camera: real grass blades standing in the lawn carpet, straw on dry
  // ground, stones and earth clods on soil. One tile of geometry (1 m) per kind, instanced on the 1 m grid around the camera and sheared onto the
  // slope (meshY); the vertex shader reads the painted ground + the worn-patch mask at every blade / stone, so each grows only on its own ground.
  const GND3=(()=>{try{if(window.__ULTRA||window.__MIN)return null;const MB=window.__MOB,P=/[?&]gndhi/.test(location.search)?2:LITE||window.__MT0==='1'?0:MB?1:2,RB=[4.5,6,9][P],RS=[6,8,12][P];
    let sd=1391;const r=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
    const mk=(p,c,n,ix)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('aC',new THREE.Float32BufferAttribute(c,4));g.setIndex(ix);return g};
    const blades=N=>{const p=[],c=[],n=[],ix=[];for(let k=0;k<N;k++){const x=r()-.5,z=r()-.5,a=r()*6.283,b=a+1.2+r()*.8,h=.035+Math.pow(r(),1.3)*.055,w=.0026+r()*.0022,l=h*(.15+r()*.75),q=p.length/3,s=r(),t=r(),dx=Math.cos(a)*w,dz=Math.sin(a)*w,bx=Math.cos(b)*l,bz=Math.sin(b)*l;
        for(const[u,v,f]of[[-1,0,0],[1,0,0],[-.8,.55,.35],[.8,.55,.35],[0,1,1]]){p.push(x+dx*u+bx*f,h*v,z+dz*u+bz*f);c.push(x,z,s,t);n.push(0,1,0)}ix.push(q,q+1,q+2,q+1,q+3,q+2,q+2,q+3,q+4)}return mk(p,c,n,ix)};
    const stones=N=>{const p=[],c=[],n=[],ix=[];for(let k=0;k<N;k++){const R=.005+Math.pow(r(),4)*.03,G=new THREE.IcosahedronGeometry(1,R>.014?1:0).attributes.position,x=r()-.5,z=r()-.5,s=r(),t=r(),a=r()*6.283,sx=.8+r()*.6,sz=.7+r()*.4,sy=.45+r()*.35,f1=r()*9,f2=r()*9,V=new Map();
        for(let i=0;i<G.count;i++){const X=G.getX(i),Y=G.getY(i),Z=G.getZ(i),K=X.toFixed(3)+Y.toFixed(3)+Z.toFixed(3);let q=V.get(K);if(q===undefined){const d=1+.22*Math.sin(X*4.1+f1)*Math.cos(Z*3.7+f2)+.12*Math.sin(Y*7+f2),u=X*sx*d*R,v=Z*sz*d*R;q=p.length/3;V.set(K,q);p.push(x+u*Math.cos(a)-v*Math.sin(a),(Y*d*sy+.18)*R,z+u*Math.sin(a)+v*Math.cos(a));c.push(x,z,s,t);const nx=X/sx,nz=Z/sz,ny=Y/sy,l=Math.hypot(nx,ny,nz);n.push((nx*Math.cos(a)-nz*Math.sin(a))/l,ny/l,(nx*Math.sin(a)+nz*Math.cos(a))/l)}ix.push(q)}}return mk(p,c,n,ix)};
    // v155: wild flowers on the unwatered ground, by season: five petals on a stem (yellow, white, red anemones) and the tall white spikes of the sea squill
    const flowers=(N,q)=>{const p=[],c=[],n=[],ix=[],put=(x,y,z,X,Z,s,t,part)=>{p.push(X+x,y,Z+z);c.push(X,Z,part+s*.98,t);n.push(0,1,0);return p.length/3-1};
      const star=(X,Z,s,t,y,cx,cz,R,tl)=>{const o=put(cx,y,cz,X,Z,s,t,2);for(let i=0;i<5;i++){const a=i/5*6.283+s*6,b=.52,e=r()*.25+.1,A=put(cx+Math.cos(a-b)*R*.72,y+R*(.18+tl),cz+Math.sin(a-b)*R*.72,X,Z,s,t,1),B=put(cx+Math.cos(a)*R,y+R*(e+tl*.6),cz+Math.sin(a)*R,X,Z,s,t,1),D=put(cx+Math.cos(a+b)*R*.72,y+R*(.18+tl),cz+Math.sin(a+b)*R*.72,X,Z,s,t,1);ix.push(o,B,A,o,D,B)}};
      const stem=(X,Z,s,t,h,bx,bz,w)=>{const v=[];for(let i=0;i<3;i++){const a=i*2.094;v.push(put(Math.cos(a)*w,0,Math.sin(a)*w,X,Z,s,t,0),put(bx+Math.cos(a)*w*.7,h,bz+Math.sin(a)*w*.7,X,Z,s,t,0))}for(let i=0;i<3;i++){const a=v[i*2],b=v[i*2+1],d=v[(i*2+2)%6],e=v[(i*2+3)%6];ix.push(a,b,d,d,b,e)}};
      for(let k=0;k<N;k++){const X=r()-.5,Z=r()-.5,s=r(),t=r()*.98,h=.09+r()*.13,bx=(r()-.5)*.05,bz=(r()-.5)*.05;stem(X,Z,s,t,h,bx,bz,.0016);star(X,Z,s,t,h,bx,bz,.017+r()*.012,.1)}
      for(let k=0;k<q;k++){const X=r()*.8-.4,Z=r()*.8-.4,s=r(),t=1+r()*.98,h=.75+r()*.35;stem(X,Z,s,t,h,.03,.01,.006);for(let i=0;i<30;i++){const u=.42+.58*i/30,a=i*2.4;star(X,Z,s,t,h*u,.03*u+Math.cos(a)*.03*(1.15-u*.8),Math.sin(a)*.03*(1.15-u*.8),.013*(1.25-u*.7),.3)}}return mk(p,c,n,ix)};
    const U={uSea:SEAS.U,uFl:SEAS.F,uB:{value:new THREE.Vector4(B[0],B[2],B[1]-B[0],B[3]-B[2])},tG:{value:groundT},tDM:{value:DMT},uT:{value:0},uKH:(window.__KHOLE=window.__KHOLE||{value:[0,1,2,3].map(()=>new THREE.Vector4(0,0,-1e9,0))}),uEYK:(window.__EYK=window.__EYK||{value:__EYCAL.terr.map(v=>new THREE.Vector3().fromArray(v))})};
    const mat=(kind,R)=>{const m=new THREE.MeshStandardMaterial({roughness:.92,metalness:0,envMapIntensity:kind?.8:.3,side:kind===1?THREE.FrontSide:THREE.DoubleSide});
      m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.uniforms.uR={value:R};
        s.vertexShader=`attribute vec4 aC;uniform vec4 uB,uKH[4];uniform sampler2D tG,tDM;uniform float uT,uR;uniform vec4 uSea,uFl;uniform vec3 uEYK[6];varying vec3 vGc;varying float vGs;
`+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
{vec3 cc=(instanceMatrix*vec4(aC.x,0.,aC.y,1.)).xyz;vec3 gc=texture2D(tG,(cc.xz-uB.xy)/uB.zw).rgb;
 float gr=smoothstep(1.02,1.14,gc.g/max(max(gc.r,gc.b),1e-3)),ye=smoothstep(.86,.66,gc.b/max(gc.g,1e-3))*(1.-gr);
 float dm=texture2D(tDM,cc.xz/23.).r*.6+texture2D(tDM,cc.zx/61.+.37).r*.4,bare=smoothstep(.645,.70,dm)*gr;gr-=bare;float wl=ye,gn=smoothstep(.0,.35,uSea.x*1.75-(texture2D(tDM,cc.zx/47.).r*.9)+.1)*step(.01,uSea.x);
 float fd=1.-smoothstep(uR*.55,uR,distance(cameraPosition.xz,cc.xz)+aC.z*uR*.2);
 if(dot(uKH[0].xy,cc.xz)<uKH[0].z&&dot(uKH[1].xy,cc.xz)<uKH[1].z&&dot(uKH[2].xy,cc.xz)<uKH[2].z&&dot(uKH[3].xy,cc.xz)<uKH[3].z)fd=0.;
 vec3 b=pow(gc,vec3(2.2));b=mix(b,vec3(.056,.098,.0155),gr*.74);float lu=dot(b,vec3(.3,.59,.11));float sc;vec3 pc=transformed-vec3(aC.x,0.,aC.y);
`+(kind===2?` float ty=fract(aC.w*7.31),pn=texture2D(tDM,cc.xz/9.).r,part=floor(aC.z),am=aC.w>=1.?uFl.w*.16:ty<.5?uFl.x*smoothstep(.3,.62,pn):ty<.72?uFl.y*smoothstep(.62,.4,pn):uFl.z*smoothstep(.35,.7,texture2D(tDM,cc.zx/6.).r)*.9;
 sc=step(fract(aC.w*13.7),am*(wl+.35*(1.-wl)*(1.-gr)))*fd;float wv=sin(uT*1.6+cc.x*.7+cc.z*.5)*.5+.4*sin(uT*3.1+cc.z*2.);pc.xz+=vec2(wv,wv*.5)*pc.y*pc.y*.5;
 vec3 pe=aC.w>=1.?vec3(.80,.80,.74):ty<.5?vec3(.86,.60,.035):ty<.72?vec3(.80,.80,.76):vec3(.66,.022,.022);vGc=part<.5?vec3(.055,.11,.03):part<1.5?pe:ty<.72?vec3(.62,.36,.02):vec3(.02,.015,.02);vGs=1.;`:kind?` sc=step(aC.w,smoothstep(.6,0.,gr)*mix(1.,.45,ye))*smoothstep(0.,.35,fd);
 lu=max(lu,.085);b=max(b,vec3(.1,.08,.055));vec3 tint=aC.z<.6?mix(b,vec3(lu)*vec3(1.12,1.,.84),.3)*mix(.95,1.35,aC.z/.6):vec3(lu)*mix(vec3(1.25,1.15,1.),vec3(1.75,1.68,1.55),(aC.z-.6)/.4);
 vGc=tint*vec3(.84,.7,.6);vGs=mix(.8,1.05,smoothstep(-.3,.8,normal.y));`
:` float grow=max(step(aC.w,gr*1.8),step(aC.w,ye*mix(.22,.95,gn)+bare*.06+gn*.12*(1.-gr))*step(.02,ye+bare+gn));sc=grow*fd*mix(1.,mix(.8,1.5+aC.z*.9,gn),ye);b=mix(b,clamp(lu,.05,.12)*vec3(.66,1.02,.24),gn*max(ye,.6*(1.-gr)));lu=dot(b,vec3(.3,.59,.11));
 float wv=sin(uT*1.7+cc.x*.6+cc.z*.4)+.5*sin(uT*3.9+cc.z*2.1+aC.z*6.);pc.xz+=vec2(wv,wv*.6)*pc.y*pc.y*1.6;
 vec3 g0=b*mix(vec3(.85,.95,.7),vec3(1.5,1.5,1.1),aC.z);if(aC.w>.93||gr<.3&&aC.z>gn*1.05)g0=vec3(lu)*vec3(1.75,1.5,.85)*mix(.8,1.2,aC.z);
 vGc=g0*mix(vec3(.86,.8,.6),vec3(.86,.86,.95),step(.3,max(gr,gn)));vGs=mix(.45,1.5,clamp(position.y/.07,0.,1.));`)+`
 transformed=vec3(aC.x,0.,aC.y)+pc*sc-vec3(0.,(1.-min(sc,1.))*.03,0.);}
#endif`);
        s.fragmentShader='varying vec3 vGc;varying float vGs;\n'+s.fragmentShader.replace('#include <map_fragment>','diffuseColor.rgb=vGc*vGs;')
          .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>'+(kind===1?'':'\nnormal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);'))};
      m.customProgramCacheKey=()=>'eygnd155'+kind;return m};
    const KS=[[blades([650,900,1900][P]),0,RB],[stones([14,20,34][P]),1,RS],[flowers([5,7,15][P],[0,1,1][P]),2,[7,9,14][P]]].map(([g,k,R])=>{const N=Math.ceil(R)*2+1,L=[];for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=i-(N-1)/2,z=j-(N-1)/2;if(Math.hypot(x,z)<=R+.7)L.push([x,z])}
      const m=new THREE.InstancedMesh(g,mat(k,R),L.length);m.frustumCulled=false;m.castShadow=false;m.receiveShadow=true;if(!LITE)m.layers.set(1);m.name='ey_gnd3_'+k;m.visible=false;scene.add(m);return{m,L,R:k,buf:new Float32Array(L.length*16),y:new Float32Array(L.length),sig:-1}});const FG=new THREE.Frustum(),PG=new THREE.Matrix4(),SG=new THREE.Sphere();
    const M=new THREE.Matrix4(),RT=[[1,0,0,1],[0,1,-1,0],[-1,0,0,-1],[0,-1,1,0]];let lx=1e9,lz=1e9;window.__GND3=KS;if(window.__EYGRU)__EYGRU.uNB.value=RB;
    return()=>{const cx=camera.position.x,cz=camera.position.z;U.uT.value=performance.now()/1000;
      if(!Q_.grass||!inBox(cx,cz)||camera.position.y-meshY(cx,cz)>14||(typeof INTON!=='undefined'&&INTON)){for(const k of KS)k.m.visible=false;lx=1e9;return}
      const sx=Math.round(cx),sz=Math.round(cz);if(Math.abs(sx-lx)>=2||Math.abs(sz-lz)>=2){lx=sx;lz=sz;
      for(const k of KS){k.sig=-1;for(let i=0;i<k.L.length;i++){const x=sx+k.L[i][0],z=sz+k.L[i][1];if(mask(x,z)&3&&mask(x-.6,z-.6)&3&&mask(x+.6,z-.6)&3&&mask(x-.6,z+.6)&3&&mask(x+.6,z+.6)&3){k.y[i]=-1e9;continue}
          const a=meshY(x-.5,z),b=meshY(x+.5,z),c=meshY(x,z-.5),d=meshY(x,z+.5),q=RT[Math.floor(hs(x,z)*3.999)],gx=b-a,gz=d-c;k.y[i]=(a+b+c+d)/4;
          M.set(q[0],0,q[1],x,q[0]*gx+q[2]*gz,1,q[1]*gx+q[3]*gz,k.y[i],q[2],0,q[3],z,0,0,0,1);M.toArray(k.buf,i*16)}}}
      // v150: only the 1 m tiles in view are drawn (all of them were, also behind you and under the street)
      PG.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);FG.setFromProjectionMatrix(PG);
      for(const k of KS){const A=k.m.instanceMatrix.array;let n=0,sg=lx*31+lz;for(let i=0;i<k.L.length;i++){if(k.y[i]<-1e8)continue;SG.center.set(lx+k.L[i][0],k.y[i],lz+k.L[i][1]);SG.radius=1.1;if(!window.__cam&&!FG.intersectsSphere(SG))continue;sg=(sg*33+i)|0;k.ix=k.ix||new Uint16Array(k.L.length);k.ix[n++]=i}
        k.m.count=n;k.m.visible=n>0&&(k.R!==2||SEAS.F.value.length()>.02);if(sg===k.sig||!n)continue;k.sig=sg;for(let j=0;j<n;j++){const o=k.ix[j]*16;for(let e=0;e<16;e++)A[j*16+e]=k.buf[o+e]}const q=k.m.instanceMatrix;q.updateRange.offset=0;q.updateRange.count=n*16;q.needsUpdate=true}}}catch(e){console.error('gnd3',e);return null}})();
