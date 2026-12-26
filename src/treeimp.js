/* v145: far trees = pictures of the real tree. At start every tree variant is photographed from 64 directions (hemisphere) into one atlas (colour + normals);
   far trees are one InstancedMesh of quads that show the view nearest to the camera, lit, fogged and tinted like the near ones. Shadow-only crowns (SHT)
   let far trees throw shadows into the far tile of csm.js. Included in nature.js (NAT scope). */
const TIMP=(()=>{const N=8,LO=!!(window.__LITE||window.__MOB),F=window.__ULTRA?48:LO?96:128,NR=Math.ceil(VAR.length/2),AT=F*N*2,AH=F*N*NR,INF=[];let IM=null,aV=null,done=false,tint=null;
const oct=(i,j)=>{const ex=i/(N-1)*2-1,ey=j/(N-1)*2-1,x=(ex+ey)/2,z=(ex-ey)/2;return new THREE.Vector3(x,Math.max(1-Math.abs(x)-Math.abs(z),0),z).normalize()};
const ready=()=>[barkC,...VAR.map(V=>LEAFT[V[2]])].every(t=>t.image&&(t.image.complete===undefined||t.image.complete)&&t.image.width);
const TLSL='vec3 rgt(vec3 d){return abs(d.y)>.995?vec3(1.,0.,0.):normalize(vec3(d.z,0.,-d.x));}\n';
function bake(){
  const o={minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:false,stencilBuffer:false},A=new THREE.WebGLRenderTarget(AT,AH,o),B=new THREE.WebGLRenderTarget(AT,AH,o);
  A.texture.anisotropy=B.texture.anisotropy=4;
  const vs='attribute vec3 color;varying vec2 u;varying vec3 n,c;void main(){u=uv;n=normal;c=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
  const mk=(leaf,nrm,t,tc)=>new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexShader:leaf?vs:vs.replace('attribute vec3 color;','').replace('c=color','c=vec3(1.)'),uniforms:{t:{value:t},k:{value:tc},rp:{value:leaf?new THREE.Vector2(1,1):t.repeat}},
    fragmentShader:'varying vec2 u;varying vec3 n,c;uniform sampler2D t;uniform vec3 k;uniform vec2 rp;void main(){vec4 a=texture2D(t,u*rp);'+(leaf?'if(a.a<.42)discard;':'')+(nrm?'gl_FragColor=vec4(normalize(n)*.5+.5,1.);}':'gl_FragColor=vec4(sqrt(pow(a.rgb,vec3(2.2))*k*c),1.);}')});
  const sc_=new THREE.Scene(),cam=new THREE.OrthographicCamera(-1,1,1,-1,.1,60),R=renderer,pt=R.getRenderTarget(),ac=R.autoClear,au=R.shadowMap.autoUpdate,cc=R.getClearColor(new THREE.Color()).clone(),ca=R.getClearAlpha(),tm=R.toneMapping;
  R.shadowMap.autoUpdate=false;R.toneMapping=THREE.NoToneMapping;R.autoClear=false;
  for(const nrm of[0,1]){const rt=nrm?B:A;R.setClearColor(nrm?0x80ff80:0x4a5a30,0);R.setRenderTarget(rt);R.clear();
    TV.forEach((G,vi)=>{if(!G)return;const g=G[LO?1:0],bb=new THREE.Box3().setFromBufferAttribute(g.leaves.attributes.position).union(new THREE.Box3().setFromBufferAttribute(g.branches.attributes.position));
      const c=bb.getCenter(new THREE.Vector3()),r=bb.getSize(new THREE.Vector3()).length()*.5*.86;INF[vi]=[c.x,c.y,c.z,r];
      const a=new THREE.Mesh(g.branches,mk(false,nrm,barkC,barkMat.color)),l=new THREE.Mesh(g.leaves,mk(true,nrm,LEAFT[VAR[vi][2]],treeIM[vi][0].l.material.color));a.frustumCulled=l.frustumCulled=false;sc_.add(a,l);
      cam.left=cam.bottom=-r;cam.right=cam.top=r;cam.updateProjectionMatrix();
      for(let i=0;i<N;i++)for(let j=0;j<N;j++){const d=oct(i,j);cam.position.copy(c).addScaledVector(d,30);cam.up.set(0,1,0);if(Math.abs(d.y)>.995)cam.up.set(0,0,-1);cam.lookAt(c);cam.updateMatrixWorld();
        const last=vi===TV.length-1&&i===N-1&&j===N-1;if(last)rt.texture.generateMipmaps=true;
        rt.viewport.set(((vi%2)*N+i)*F,(Math.floor(vi/2)*N+j)*F,F,F);rt.scissorTest=true;rt.scissor.copy(rt.viewport);R.setRenderTarget(rt);R.render(sc_,cam)}
      sc_.remove(a,l);a.material.dispose();l.material.dispose()})}
  R.setRenderTarget(pt);R.autoClear=ac;R.shadowMap.autoUpdate=au;R.setClearColor(cc,ca);R.toneMapping=tm;
  // the quads
  const n=Math.min(TR_.length,26000),g=new THREE.PlaneGeometry(2,2);aV=new THREE.InstancedBufferAttribute(new Float32Array(n),1);aV.setUsage(THREE.DynamicDrawUsage);g.setAttribute('aV',aV);
  const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.8,envMapIntensity:.3,alphaTest:.4,side:THREE.DoubleSide}),inf=INF.map(q=>new THREE.Vector4(...(q||[0,0,0,1])));while(inf.length<6)inf.push(new THREE.Vector4(0,0,0,1));
  m.customProgramCacheKey=()=>'timp145';m.extensions={derivatives:true};m.defines=Object.assign(m.defines||{},{WCLEAF:1});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{tA:{value:A.texture},tB:{value:B.texture},inf:{value:inf},uBA:{value:SEAS.BL[2].concat(SEAS.BL[3])},spA:{value:SPT.concat([0,0].map(()=>new THREE.Vector3(1,1,1))).slice(0,6)}});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aV;uniform vec4 inf[6];uniform vec3 spA[6];varying vec3 spT;varying vec2 iQ;varying vec4 iG;varying vec2 iO;varying vec3 iX,iZ;uniform vec4 uBA[4];varying vec4 vBl;\n'+SEAS.GL+'\n'+TLSL).replace('#include <begin_vertex>',`
      int vi=int(aV+.5);vec4 q=vi==0?inf[0]:vi==1?inf[1]:vi==2?inf[2]:vi==3?inf[3]:vi==4?inf[4]:inf[5];spT=vi==0?spA[0]:vi==1?spA[1]:vi==2?spA[2]:vi==3?spA[3]:vi==4?spA[4]:spA[5];vBl=vi==2?wcBh(instanceMatrix[3].xyz,uBA[0],uBA[1]):vi==3?wcBh(instanceMatrix[3].xyz,uBA[2],uBA[3]):vec4(0.);mat3 iM=mat3(instanceMatrix);vec3 cw=(instanceMatrix*vec4(q.xyz,1.)).xyz,dw=cameraPosition-cw;
      vec3 dl=normalize(vec3(dot(iM[0],dw)/dot(iM[0],iM[0]),dot(iM[1],dw)/dot(iM[1],iM[1]),dot(iM[2],dw)/dot(iM[2],iM[2])));dl.y=max(dl.y,0.);dl=normalize(dl);
      vec3 rr=rgt(dl),uu=cross(dl,rr);vec3 transformed=q.xyz+(rr*position.x+uu*position.y)*q.w+dl*q.w*.2;
      vec2 p=dl.xz/(abs(dl.x)+dl.y+abs(dl.z));vec2 e=(vec2(p.x+p.y,p.x-p.y)*.5+.5)*${(N-1).toFixed(1)};vec2 fl=min(floor(e),${(N-2).toFixed(1)});vec2 f=smoothstep(.38,.62,e-fl);
      iG=vec4(fl,f);iQ=position.xy*.5+.5;iO=vec2(mod(float(vi),2.),floor(float(vi)*.5))*${N}.;iX=normalize(iM[0]);iZ=normalize(iM[2]);`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D tA,tB;varying vec2 iQ;varying vec4 iG;varying vec2 iO;varying vec3 iX,iZ,spT;varying vec4 vBl;'+LEAFG)
     .replace('#include <map_fragment>',`vec2 iq=clamp(iQ,.01,.99);const vec2 iK=vec2(1./${(N*2).toFixed(1)},1./${(N*NR).toFixed(1)});
      vec4 c0=texture2D(tA,(iO+iG.xy+iq)*iK),c1=texture2D(tA,(iO+iG.xy+vec2(1.,0.)+iq)*iK),c2=texture2D(tA,(iO+iG.xy+vec2(0.,1.)+iq)*iK),c3=texture2D(tA,(iO+iG.xy+vec2(1.,1.)+iq)*iK);
      vec4 ic=mix(mix(c0,c1,iG.z),mix(c2,c3,iG.z),iG.w);ic.rgb/=max(ic.a,.05);/* the clear colour is black (premultiplied): undo it at the edges */diffuseColor.rgb*=wcGr(ic.rgb*ic.rgb)*spT;${SEAS.FR.replace(',.86)',',.86*smoothstep(-.02,.05,ic.g-ic.r))')/* leaves only: the bark stays bark */}diffuseColor.a=clamp((ic.a-.4)/max(fwidth(ic.a),.08)+.5,0.,1.);`)
     .replace('#include <normal_fragment_begin>',`vec4 iM4=texture2D(tB,(iO+iG.xy+step(.5,iG.zw)+iq)*iK);vec3 iN=iM4.xyz/max(iM4.w,.05)*2.-1.;vec3 normal=normalize((viewMatrix*vec4(iX*iN.x+vec3(0.,iN.y,0.)+iZ*iN.z,0.)).xyz);vec3 geometryNormal=normal;float faceDirection=1.;`)
     .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+LEAFTR)};
  IM=new THREE.InstancedMesh(g,m,n);IM.count=0;IM.frustumCulled=false;IM.castShadow=false;IM.receiveShadow=false;IM.layers.set(1);IM.instanceMatrix.setUsage(THREE.DynamicDrawUsage);IM.name='timp';tint=new THREE.Color();
  scene.add(IM);window.__TIMP={IM,A,B,INF};done=true}
// shadow-only crowns
let SHT=null,SH1=null;function shInit(){if(SHT||!TV.length||window.__ULTRA)return;const g=new THREE.IcosahedronGeometry(1,1),p=g.attributes.position;for(let k=0;k<p.count;k++){const x=p.getX(k),y=p.getY(k),z=p.getZ(k),n=1+.16*Math.sin(x*5.1+z*3.3)+.12*Math.sin(y*6.3+x*2.1);p.setXYZ(k,x*n,y*n,z*n)}
  SHT=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}),LO?4000:9000);SHT.count=0;SHT.frustumCulled=false;SHT.castShadow=true;SHT.visible=false;SHT.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(SHT);
  SH1=new THREE.InstancedMesh(g,SHT.material,LO?500:1500);SH1.count=0;SH1.frustumCulled=false;SH1.castShadow=true;SH1.visible=false;SH1.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(SH1);
  // tile 1 (224 m): the trees that are not drawn as real trees this frame; tiles 2 and 3: every tree
  CSM.hooks.push(k=>{SH1.visible=k===1&&SH1.count>0;for(const g of treeIM)if(g){g[0].b.castShadow=g[0].l.castShadow=k===4;g[1].b.castShadow=g[1].l.castShadow=k===1||k===4}treeSh(k);/* v187: the fine tile has its own short list */if(k<2||k===4){SHT.visible=false;return}const R=(k===2?CSM.R:112)+10,mx=SHT.instanceMatrix.count,fx=focus.x,fz=focus.z;let c=0;for(const t of TR_){const dx=t.x-fx,dz=t.z-fz;if(dx>R||dx<-R||dz>R||dz<-R)continue;if(c<mx)SHT.setMatrixAt(c++,cmOf(t))}SHT.count=c;wcUp(SHT);SHT.visible=true})}
const cmOf=t=>t.cm||(t.cm=new THREE.Matrix4().multiplyMatrices(t.m,CRNV[t.v]));
return{get on(){return done},begin(){if(SHT){SHT.visible=SH1.visible=false;SH1.count=0}else shInit();if(!done&&TV.length&&!window.__NOIMP&&ready())try{bake()}catch(e){console.error('timp',e);window.__NOIMP=1}if(IM)IM.count=0},
  add(t){if(!IM||IM.count>=IM.instanceMatrix.count)return;const i=IM.count++;IM.setMatrixAt(i,t.m);aV.array[i]=t.v;if(IM.instanceColor){const h=Math.abs(Math.sin(t.x*12.9898+t.z*4.1)*43758.5453)%1;tint.setRGB(.84+.3*h,.88+.2*h,.8+.25*((h*7)%1));IM.setColorAt(i,tint)}},
  cast(t){if(SH1&&Math.abs(t.x-focus.x)<170&&Math.abs(t.z-focus.z)<170&&SH1.count<SH1.instanceMatrix.count)SH1.setMatrixAt(SH1.count++,cmOf(t))},
  end(){if(SH1)wcUp(SH1);if(!IM||!IM.count)return;wcUp(IM);wcUp(aV,IM.count);if(IM.instanceColor)wcUp(IM.instanceColor,IM.count)}}})();
