/* ---------- Microsoft Rocketbox avatars (MIT licence) — photo-scanned heads, retargeted onto the game skeleton ---------- */
const RBX=(()=>{
const BN=['hips','spine','chest','head','uL','fL','hL','uR','fR','hR','tL','sL','oL','tR','sR','oR','eL','eR'],PARI=[-1,0,1,2,2,4,5,2,7,8,0,10,11,0,13,14,3,3];
const BASE=(window.__RB_BASE!==undefined?window.__RB_BASE:'rb/'),TLd=new THREE.TextureLoader(),ANI=Math.min(8,renderer.capabilities.getMaxAnisotropy()),cache={};
let TCN=null;function tx(P,k,srgb){const u=P[k];if(!u)return null;const A=TCN;if(A)A.pend=(A.pend|0)+1;const dn=()=>{if(A)A.pend--};const t=TLd.load(u,dn,undefined,dn);if(srgb)t.encoding=THREE.sRGBEncoding;t.anisotropy=ANI;return t}
function decode(M,buf){
  const V=M.V,o=M.offs,A=(T,k,n)=>new T(buf,o[k],n);
  const q=A(Uint16Array,0,V*3),n8=A(Int8Array,1,V*4),u16=A(Uint16Array,2,V*2),s8=A(Uint8Array,3,V*4),w8=A(Uint8Array,4,V*4);
  const P=new Float32Array(V*3),N=new Float32Array(V*3),U=new Float32Array(V*2);
  for(let i=0;i<V*3;i++){const k=i%3;P[i]=M.pmin[k]+q[i]/65535*(M.pmax[k]-M.pmin[k])}
  for(let i=0;i<V;i++){const x=n8[i*4]/127,y=n8[i*4+1]/127,z=n8[i*4+2]/127,l=1/(Math.hypot(x,y,z)||1);N[i*3]=x*l;N[i*3+1]=y*l;N[i*3+2]=z*l}
  for(let i=0;i<V*2;i++){const k=i%2;U[i]=M.umin[k]+u16[i]/65535*(M.umax[k]-M.umin[k])}
  const IT=M.i32?Uint32Array:Uint16Array,morph=(ki,kd,n)=>{const ix=A(IT,ki,n),d=A(Int16Array,kd,n*3),out=new Float32Array(V*3);for(let j=0;j<n;j++){const v=ix[j]*3;out[v]=d[j*3]*M.ms;out[v+1]=d[j*3+1]*M.ms;out[v+2]=d[j*3+2]*M.ms}return out};
  let fist=morph(5,6,M.nf),blink=morph(7,8,M.nb),idx=new IT(buf.slice(o[9],o[9]+M.I*IT.BYTES_PER_ELEMENT));
  let P_=P,N_=N,U_=U,S_=s8,W_=w8,GR=M.groups;
  // v83: rounder, more lifelike bodies and faces: one level of Phong tessellation (every triangle -> 4, new edge points pushed onto the curved
  // surface the vertex normals describe; skin weights, UVs and the blink/fist morphs interpolated). Hair cards stay flat. Not on phones.
  if(!M.mh&&!window.__LITE&&window.__MT0!=='1'){try{const hm=M.mats.indexOf('opacity'),hair=new Uint8Array(M.I/3);for(const[s0,c,m]of M.groups)if(m===hm)for(let t=s0/3;t<(s0+c)/3;t++)hair[t]=1;
      const E=new Map(),nP=[...P],nN=[...N],nU=[...U],nS=[...s8],nW=[...w8],nB=[...blink],nF=[...fist];let nv=V;
      const mid=(a,b,flat)=>{const k=a<b?a*262144+b:b*262144+a;let m=E.get(k);if(m!==undefined)return m;m=nv++;E.set(k,m);
        const mx=(P[a*3]+P[b*3])/2,my=(P[a*3+1]+P[b*3+1])/2,mz=(P[a*3+2]+P[b*3+2])/2;let px=mx,py=my,pz=mz;
        if(!flat){const da=(mx-P[a*3])*N[a*3]+(my-P[a*3+1])*N[a*3+1]+(mz-P[a*3+2])*N[a*3+2],db=(mx-P[b*3])*N[b*3]+(my-P[b*3+1])*N[b*3+1]+(mz-P[b*3+2])*N[b*3+2];
          const qx=mx-(da*N[a*3]+db*N[b*3])/2,qy=my-(da*N[a*3+1]+db*N[b*3+1])/2,qz=mz-(da*N[a*3+2]+db*N[b*3+2])/2;px=mx*.25+qx*.75;py=my*.25+qy*.75;pz=mz*.25+qz*.75}
        nP.push(px,py,pz);let x=N[a*3]+N[b*3],y=N[a*3+1]+N[b*3+1],z=N[a*3+2]+N[b*3+2];const l=1/(Math.hypot(x,y,z)||1);nN.push(x*l,y*l,z*l);
        nU.push((U[a*2]+U[b*2])/2,(U[a*2+1]+U[b*2+1])/2);for(let q=0;q<3;q++){nB.push((blink[a*3+q]+blink[b*3+q])/2);nF.push((fist[a*3+q]+fist[b*3+q])/2)}
        const W={};for(const v of[a,b])for(let q=0;q<4;q++){const w=w8[v*4+q];if(w)W[s8[v*4+q]]=(W[s8[v*4+q]]||0)+w}
        const top=Object.entries(W).sort((p,q)=>q[1]-p[1]).slice(0,4),tw=top.reduce((t,e)=>t+e[1],0)||1;let acc=0;
        for(let q=0;q<4;q++){if(q<top.length){const w=q===top.length-1?255-acc:Math.round(top[q][1]/tw*255);acc+=w;nS.push(+top[q][0]);nW.push(w)}else{nS.push(0);nW.push(0)}}return m};
      const ni=[];for(let t=0;t<M.I/3;t++){const a=idx[t*3],b=idx[t*3+1],c=idx[t*3+2],f=hair[t]===1,ab=mid(a,b,f),bc=mid(b,c,f),ca=mid(c,a,f);ni.push(a,ab,ca,ab,b,bc,ca,bc,c,ab,bc,ca)}
      P_=new Float32Array(nP);N_=new Float32Array(nN);U_=new Float32Array(nU);S_=new Uint8Array(nS);W_=new Uint8Array(nW);blink=new Float32Array(nB);fist=new Float32Array(nF);
      idx=nv>65535?new Uint32Array(ni):new Uint16Array(ni);GR=M.groups.map(([s0,c,m])=>[s0*4,c*4,m])}catch(e){console.error('rb subdiv',e)}}
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(P_,3));g.setAttribute('normal',new THREE.BufferAttribute(N_,3));g.setAttribute('uv',new THREE.BufferAttribute(U_,2));
  g.setAttribute('skinIndex',new THREE.BufferAttribute(new Uint8Array(S_),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(new Uint8Array(W_),4,true));
  g.morphAttributes.position=[new THREE.BufferAttribute(blink,3),new THREE.BufferAttribute(fist,3)];
  if(M.mh>1)g.setAttribute('aHT',new THREE.BufferAttribute(new Int8Array(buf.slice(o[10],o[10]+V*4)),4,true));   // v141: hair direction (xyz) + how freely the cloth / hair hangs (w)
  g.morphTargetsRelative=true;g.setIndex(new THREE.BufferAttribute(idx,1));for(const[s,c,m]of GR)g.addGroup(s,c,m);
  {const hc=[M.J.head[0],M.J.head[1]+.13,M.J.head[2]-.01],seen=new Uint8Array(P_.length/3);const hm=M.mats.indexOf('opacity');for(const[s0,c,m]of GR)if(m===hm)for(let t=s0;t<s0+c;t++){const v=idx[t];if(seen[v])continue;seen[v]=1;
    let rx=P_[v*3]-hc[0],ry=P_[v*3+1]-hc[1],rz=P_[v*3+2]-hc[2];const rl=1/(Math.hypot(rx,ry,rz)||1);rx=rx*rl*.8+N_[v*3]*.2;ry=ry*rl*.8+N_[v*3+1]*.2;rz=rz*rl*.8+N_[v*3+2]*.2;const nl=1/(Math.hypot(rx,ry,rz)||1);N_[v*3]=rx*nl;N_[v*3+1]=ry*nl;N_[v*3+2]=rz*nl}}
  g.computeBoundingSphere();g.boundingSphere.radius+=.6;return g}
function skel(J){const pos=[],inv=[];BN.forEach((k,i)=>{const p=PARI[i],j=J[k];pos.push(new THREE.Vector3(j[0]-(p>=0?J[BN[p]][0]:0),j[1]-(p>=0?J[BN[p]][1]:0),j[2]-(p>=0?J[BN[p]][2]:0)));inv.push(new THREE.Matrix4().makeTranslation(-j[0],-j[1],-j[2]))});return{pos,inv,hip:J.hips[1]}}
// gentle subsurface wrap for photo-textured skin + softened self-shadowing
const SOFTSH=k=>THREE.ShaderChunk.lights_fragment_begin.split('? getShadow( directionalShadowMap').join('? '+k.toFixed(2)+'+'+(1-k).toFixed(2)+'*getShadow( directionalShadowMap');
const SKIN=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <lights_fragment_begin>',SOFTSH(.2)).replace('#include <lights_physical_pars_fragment>',THREE.ShaderChunk.lights_physical_pars_fragment.replace('reflectedLight.directDiffuse += ( 1.0 - clearcoatDHR ) * irradiance * BRDF_Diffuse_Lambert( material.diffuseColor );',
  '{float wr=dot(geometry.normal,directLight.direction);vec3 wv=vec3(.13,.055,.03);vec3 sss=directLight.color*clamp((vec3(wr)+wv)/(1.+wv),0.,1.);\n#ifndef PHYSICALLY_CORRECT_LIGHTS\nsss*=PI;\n#endif\nreflectedLight.directDiffuse += ( 1.0 - clearcoatDHR ) * sss * BRDF_Diffuse_Lambert( material.diffuseColor );}'))};
// v149: the head atlas holds the eyes too (the only very smooth texels of the roughness map): wet cornea with a window of sky and the sun in it, dark rim where the lids touch
const SKINH=sh=>{SKIN(sh);sh.fragmentShader=sh.fragmentShader.replace('vec3 wv=vec3(.13,.055,.03);','vec3 wv=vec3(.18,.10,.07);').replace('#include <common>','#include <common>\nfloat eyK=0.;').replace('#include <map_fragment>','#include <map_fragment>\n{float l=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));diffuseColor.rgb=mix(vec3(l),diffuseColor.rgb,.62)*1.2;}/* v191: the sun and the tone curve made skin orange (181 89 61 for a sunlit face, real 200 150 125) */')
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\neyK=1.-smoothstep(.16,.24,roughnessFactor);roughnessFactor=mix(roughnessFactor,.3,eyK);')
  .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
if(eyK>.01){vec3 Ve=normalize(vViewPosition),Ne=normalize(normal),Re=reflect(-Ve,Ne);vec3 am=irradiance*RECIPROCAL_PI;float fr=.03+.6*pow(1.-clamp(dot(Ve,Ne),0.,1.),4.);
 float wn=smoothstep(.955,.975,dot(Re,normalize(vec3(-.36,.52,.78))))+.35*smoothstep(.985,.992,dot(Re,normalize(vec3(.40,.18,.9))));vec3 sp=am*(wn*1.5+fr*smoothstep(-.2,.7,Re.y));
#if NUM_DIR_LIGHTS > 0
 sp+=directionalLights[0].color*pow(max(dot(Re,directionalLights[0].direction),0.),700.)*2.5*step(.02,dot(reflectedLight.directDiffuse,vec3(1.)));
#endif
 reflectedLight.directSpecular=mix(reflectedLight.directSpecular,sp,eyK);reflectedLight.indirectSpecular*=1.-eyK;}`)};

// v141 strand hair: every lock knows its direction, so light runs across it in the two shifted bands of real hair; darker at the roots, fuller alpha far away
let STRAND=null;const STRM=.584;
const HAIRSH=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aHT;varying vec3 vHT;').replace('#include <skinnormal_include>','').replace('#include <defaultnormal_vertex>','#include <defaultnormal_vertex>\n{vec3 ht=aHT.xyz;\n#ifdef USE_SKINNING\nht=vec4(skinMatrix*vec4(ht,0.)).xyz;\n#endif\nvHT=normalMatrix*ht;}');
  s.fragmentShader=s.fragmentShader.split('normal = normal * faceDirection;').join('').replace('#include <common>','#include <common>\nvarying vec3 vHT;float hrB;').replace('#include <map_fragment>',`#include <map_fragment>
{vec2 t=vUv*1024.;float ml=max(0.,.5*log2(max(dot(dFdx(t),dFdx(t)),dot(dFdy(t),dFdy(t)))));diffuseColor.a*=1.+ml*.34;hrB=texture2D(map,vUv).g;float rt=1.-vUv.y;diffuseColor.rgb*=mix(.40,1.08,smoothstep(0.,.5,rt))*(1.+.18*rt);}`)
  .replace('#include <lights_fragment_begin>',SOFTSH(.3)).replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
#if NUM_DIR_LIGHTS > 0
{vec3 T=normalize(vHT),L=directionalLights[0].direction,Vw=normalize(vViewPosition),H=normalize(L+Vw);float j=(hrB-.5)*.32;vec3 T1=normalize(T+normal*(.10+j)),T2=normalize(T-normal*(.12-j));
 float d1=dot(T1,H),d2=dot(T2,H),s1=pow(max(1.-d1*d1,0.),46.),s2=pow(max(1.-d2*d2,0.),11.);vec3 dl=reflectedLight.directDiffuse/max(diffuseColor.rgb,vec3(.004));float sh=dot(dl,vec3(.3333));float rt=smoothstep(.02,.35,1.-vUv.y);
 reflectedLight.directSpecular=reflectedLight.directSpecular*.25+directionalLights[0].color*0.+vec3(1.,.96,.9)*sh*s1*.085*rt+diffuseColor.rgb*sh*s2*.75*rt;
 float bk=pow(max(dot(-L,Vw)*-1.,0.),0.)*0.;reflectedLight.directDiffuse*=.86;}
#endif`)};
const RBPORE=(()=>{let T=null;return()=>{if(T)return T;const N=512,h=new Float32Array(N*N);let sd=12345;const r=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
  for(let k=0;k<N*N;k++)h[k]=r()*.18;
  for(let i=0;i<14000;i++){const x=r()*N|0,y=r()*N|0,R=r()<.85?1:2,d=.6+r()*.8;for(let a=-R;a<=R;a++)for(let b=-R;b<=R;b++){const q=((y+b+N)%N)*N+((x+a+N)%N),f=1-Math.hypot(a,b)/(R+.6);if(f>0)h[q]-=d*f}}
  for(let i=0;i<900;i++){let x=r()*N,y=r()*N;const an=r()*6.28,L=6+r()*20;for(let s=0;s<L;s++){x+=Math.cos(an);y+=Math.sin(an)*.4;const q=((y|0)%N+N)%N*N+((x|0)%N+N)%N;h[q]-=.35}}
  const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),im=g.createImageData(N,N);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=y*N+x,dx=h[y*N+(x+1)%N]-h[y*N+(x+N-1)%N],dy=h[((y+1)%N)*N+x]-h[((y+N-1)%N)*N+x];let nx=-dx,ny=-dy,nz=1.2;const l=1/Math.hypot(nx,ny,nz);
    im.data[k*4]=(nx*l*.5+.5)*255;im.data[k*4+1]=(ny*l*.5+.5)*255;im.data[k*4+2]=(nz*l*.5+.5)*255;im.data[k*4+3]=255}
  g.putImageData(im,0,0);T=new THREE.CanvasTexture(c);T.wrapS=T.wrapT=THREE.RepeatWrapping;return T}})();
function mats(P,M){
  const sk=(o,hd)=>{const PH=hd&&!window.__LITE&&window.__MT0!=='1';const m=new (PH?THREE.MeshPhysicalMaterial:THREE.MeshStandardMaterial)(Object.assign({skinning:true,morphTargets:true,metalness:0,envMapIntensity:.3},PH?{clearcoat:.16,clearcoatRoughness:.42,clearcoatNormalMap:RBPORE(),clearcoatNormalScale:new THREE.Vector2(.7,.7)}:{},o));m.onBeforeCompile=hd?SKINH:SKIN;m.customProgramCacheKey=()=>hd?'rbskinh':'rbskin2';return m};
  // v140 people: the clothes atlas carries the garment part in the whole number of uv.x (0 shoes, 1 top, 2 bottom), so it repeats
  const rw=m=>{if(M.mh)for(const k of['map','normalMap','roughnessMap'])if(m[k])m[k].wrapS=THREE.RepeatWrapping;return m};
  return M.mats.map(k=>{
    if(k==='hair'){if(!STRAND){STRAND=TLd.load(BASE+'strands.webp');STRAND.encoding=THREE.sRGBEncoding;STRAND.anisotropy=ANI}
      const h=new THREE.MeshStandardMaterial({map:STRAND,alphaTest:.36,alphaToCoverage:true,side:THREE.DoubleSide,roughness:.62,metalness:0,envMapIntensity:.35,skinning:true,morphTargets:true});h.color.setRGB(M.hc[0]/STRM,M.hc[1]/STRM,M.hc[2]/STRM);h.onBeforeCompile=HAIRSH;h.customProgramCacheKey=()=>'rbstrand';h.extensions={derivatives:true};return h}
    if(k==='opacity'){const h=new THREE.MeshStandardMaterial({map:tx(P,'opacity',true),alphaTest:.45,alphaToCoverage:true,side:THREE.DoubleSide,roughness:.72,metalness:0,envMapIntensity:.15,skinning:true,morphTargets:true});h.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.split('normal = normal * faceDirection;').join('').replace('#include <lights_fragment_begin>',SOFTSH(.5))};h.customProgramCacheKey=()=>'rbhair';return h}
    if(k==='head')return sk({map:tx(P,'head',true),normalMap:tx(P,'head_n'),normalScale:new THREE.Vector2(P.body_r?.9:.7,P.body_r?.9:.7),roughnessMap:tx(P,'head_r'),roughness:1,envMapIntensity:P.body_r?.4:.3},true);
    if(k==='body'){const r=tx(P,'body_r');return rw(sk({side:M.mh?THREE.DoubleSide:THREE.FrontSide,shadowSide:THREE.FrontSide,map:tx(P,'body',true),normalMap:tx(P,'body_n'),normalScale:new THREE.Vector2(r?.95:.75,r?.95:.75),roughness:r?1:.86,roughnessMap:r,envMapIntensity:r?.32:.18}))}
    if(k==='glasses')return new THREE.MeshStandardMaterial({color:0x15181a,roughness:.08,metalness:.3,transparent:true,opacity:.75,envMapIntensity:1,skinning:true,morphTargets:true});
    const m=new THREE.MeshStandardMaterial({map:tx(P,k,true),normalMap:tx(P,k+'_n'),roughness:.55,metalness:.1,envMapIntensity:.5,skinning:true,morphTargets:true});if(!m.map)m.color.set(0x2a2d30);return m})}
function wcIsPlayerRB(n){try{const c=JSON.parse(localStorage.getItem('wc-char')||'null');if(c&&c.rb)return n===c.rb;const s=JSON.parse(localStorage.getItem(SAVE)||'null');return n===LOOKS[LK.player[(s&&s.outfit|0)||0]].rbn}catch(e){return n==='P1'}}
const RBHD=new Set(['P1','P2','P3','P4','P5']);
// v154: two people at a time (your own character first): 28 at once meant 100 MB of download and decoding in the first seconds
const LQ=[];let LN=0;const pump=()=>{while(LN<2&&LQ.length){LN++;let i=LQ.findIndex(q=>q[1]);if(i<0)i=0;LQ.splice(i,1)[0][0]().then(()=>setTimeout(()=>{LN--;pump()},60))}};
function load(n){if(cache[n])return cache[n];const A=cache[n]={n,ready:false,fail:false};
  LQ.push([()=>fetch(BASE+n+(window.__LITE||window.__MT0==='1'?'_l':'')+'.json').then(r=>{if(!r.ok)throw r.status;return r.json()}).then(H=>{
    const b=atob(H.bin),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
    const P={};for(const k in H.tex)P[k]=BASE+n+'_'+k+H.tex[k];if(RBHD.has(n)&&!window.__ULTRA&&window.__WCQ!=='low'&&(!window.__LITE||wcIsPlayerRB(n))){for(const k of['head','head_n','head_r','body','body_n','body_r'])P[k]=BASE+'hd/'+n+'_'+k+'.jpg';P.opacity=BASE+'hd/'+n+'_opacity.webp';A.hd=true}
    const M=H.meta;A.geo=decode(M,u.buffer);A.mh=M.mh?[M.lum[0],M.lum[1],M.lum[2],M.nd|0]:null;   /* nd: 1 / 2 = patterned top / trousers, never re-coloured */if(H.far){const b2=atob(H.far.i),v=new Uint8Array(b2.length);for(let i=0;i<v.length;i++)v[i]=b2.charCodeAt(i);const g=A.far=new THREE.BufferGeometry(),G=A.geo;for(const k in G.attributes)g.setAttribute(k,G.attributes[k]);g.morphAttributes=G.morphAttributes;g.morphTargetsRelative=true;g.setIndex(new THREE.BufferAttribute(M.i32?new Uint32Array(v.buffer):new Uint16Array(v.buffer),1));for(const[s,c,m]of H.far.g)g.addGroup(s,c,m);g.boundingSphere=G.boundingSphere}A.sk=skel(M.J);TCN=A;A.mats=mats(P,M);TCN=null;
      // v140: the cut-out hair gets a second, blended pass so hairline, eyebrows and lashes end softly
      if(M.mh&&!window.__ULTRA&&(!window.__LITE||wcIsPlayerRB(n))){for(const hn of['opacity','hair']){const hi=M.mats.indexOf(hn);if(hi<0)continue;{const m0=A.mats[hi],s=m0.clone();s.onBeforeCompile=m0.onBeforeCompile;s.customProgramCacheKey=m0.customProgramCacheKey;s.transparent=true;s.alphaToCoverage=false;s.alphaTest=.03;s.depthWrite=false;s.name=m0.name;const k=A.mats.push(s)-1;for(const g of A.geo.groups.slice())if(g.materialIndex===hi)A.geo.addGroup(g.start,g.count,k)}}}
      A.h=M.pmax[1];A.ready=true})
    .catch(e=>{A.fail=true;console.warn('rocketbox',n,e)}),wcIsPlayerRB(n)]);pump();
  return A}
return{load,BN,PARI,cache}})();
