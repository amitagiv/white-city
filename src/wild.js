/* ---------- v59 ארץ הנחלים (visuals): splat-textured terrain (grass / dirt / rock / gravel, triplanar rock on cliffs), flowing rivers,
   a lake, waterfalls (falling sheet, plunge-pool foam, spray, mist, sound), dirt tracks with ruts and fords, dense 3D grass and wildflowers
   streamed around the camera, boulders and river stones, forests, trail signs and lookouts. Heights come from WL (wild_gy.js). ---------- */
const WILD=(()=>{
  const LITE=!!window.__LITE,ULTRA=!!window.__ULTRA,MOB=!!window.__MOB;
  const{sm}=WLG,REG=WLG.REG;
  let WS=90210;const wr=()=>{WS|=0;WS=WS+0x6D2B79F5|0;let t=Math.imul(WS^WS>>>15,1|WS);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const wrr=(a,b)=>a+wr()*(b-a),wpick=a=>a[Math.floor(wr()*a.length)];
  // ---------------------------------------------------------------- procedural textures (tileable value-noise fbm + painted detail)
  function vnoise(N,c){const g=new Float32Array(c*c);for(let i=0;i<g.length;i++)g[i]=wr();const o=new Float32Array(N*N);
    for(let y=0;y<N;y++){const fy=y/N*c,j=Math.floor(fy),v=fy-j,vv=v*v*(3-2*v),j0=j%c*c,j1=(j+1)%c*c;for(let x=0;x<N;x++){const fx=x/N*c,i=Math.floor(fx),u=fx-i,uu=u*u*(3-2*u),i0=i%c,i1=(i+1)%c;
      const a=g[j0+i0],b=g[j0+i1],cc=g[j1+i0],d=g[j1+i1],t=a+(b-a)*uu;o[y*N+x]=t+((cc+(d-cc)*uu)-t)*vv}}return o}
  function fbmT(N,oct,c0){const o=new Float32Array(N*N);let amp=.5,tot=0;for(let k=0;k<oct;k++){const n=vnoise(N,c0<<k);for(let i=0;i<o.length;i++)o[i]+=n[i]*amp;tot+=amp;amp*=.5}for(let i=0;i<o.length;i++)o[i]/=tot;return o}
  const cv=N=>{const c=document.createElement('canvas');c.width=c.height=N;return c};
  const hexc=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
  function ramp(ctx,N,n,stops,n2,dark){const im=ctx.createImageData(N,N),d=im.data,st=stops.map(s=>[s[0],hexc(s[1])]);
    for(let i=0;i<N*N;i++){let v=n[i];v=(v-.18)/.64;v=v<0?0:v>1?1:v;let k=0;while(k<st.length-2&&v>st[k+1][0])k++;const a=st[k],b=st[k+1],t=Math.min(1,Math.max(0,(v-a[0])/(b[0]-a[0])));
      const m=n2?1-dark*(n2[i]-.5):1;for(let c=0;c<3;c++)d[i*4+c]=Math.max(0,Math.min(255,(a[1][c]+(b[1][c]-a[1][c])*t)*m));d[i*4+3]=255}ctx.putImageData(im,0,0)}
  function grayC(N,n,lo,hi){const c=cv(N),g=c.getContext('2d'),im=g.createImageData(N,N),d=im.data;for(let i=0;i<N*N;i++){const v=(lo+(hi-lo)*n[i])|0;d[i*4]=d[i*4+1]=d[i*4+2]=v;d[i*4+3]=255}g.putImageData(im,0,0);return c}
  const TS=512;
  // grass meadow
  const cG=cv(TS),gG=cG.getContext('2d');{const n=fbmT(TS,4,8),n2=fbmT(TS,3,16);ramp(gG,TS,n,[[0,'#4c6230'],[.35,'#566c33'],[.62,'#677a3a'],[.82,'#838449'],[1,'#9a8f5e']],n2,.2);
    for(let i=0;i<26000;i++){const x=wr()*TS,y=wr()*TS,l=2+wr()*7,c=wpick(['rgba(150,190,90,.45)','rgba(40,72,30,.5)','rgba(98,140,60,.5)','rgba(190,190,110,.25)','rgba(70,110,45,.45)']);gG.strokeStyle=c;gG.lineWidth=.9+wr()*.8;gG.beginPath();for(const ox of[0,-TS,TS])for(const oy of[0,-TS,TS]){if((ox||oy)&&x>l&&x<TS-l&&y>l&&y<TS-l)continue;gG.moveTo(x+ox,y+oy);gG.lineTo(x+ox+wrr(-2.5,2.5),y+oy-l)}gG.stroke()}
    for(let i=0;i<140;i++){gG.fillStyle=wpick(['rgba(30,50,22,.35)','rgba(120,110,60,.25)']);gG.beginPath();gG.arc(wr()*TS,wr()*TS,1+wr()*3,0,7);gG.fill()}}
  // dirt / track soil with pebbles
  const cD=cv(TS),gD=cD.getContext('2d'),cDh=cv(TS),hD=cDh.getContext('2d');{const n=fbmT(TS,5,4),n2=fbmT(TS,3,8);ramp(gD,TS,n,[[0,'#5e4a36'],[.4,'#7a6247'],[.75,'#977c5c'],[1,'#ad9670']],n2,.3);hD.drawImage(grayC(TS,n,90,150),0,0);
    for(let i=0;i<1400;i++){const x=wr()*TS,y=wr()*TS,r=.8+wr()*wr()*5,a=wr()*3;const c=wpick(['#8d8679','#a49c8c','#6f6658','#b4a68c','#7d6e5a']);
      for(const ox of[0,-TS,TS])for(const oy of[0,-TS,TS]){if((ox||oy)&&x>8&&x<TS-8&&y>8&&y<TS-8)continue;const X=x+ox,Y=y+oy;
        gD.fillStyle='rgba(30,22,14,.35)';gD.beginPath();gD.ellipse(X+r*.3,Y+r*.35,r*1.05,r*.8,a,0,7);gD.fill();gD.fillStyle=c;gD.beginPath();gD.ellipse(X,Y,r,r*.75,a,0,7);gD.fill();
        gD.fillStyle='rgba(255,250,235,.25)';gD.beginPath();gD.ellipse(X-r*.3,Y-r*.3,r*.45,r*.3,a,0,7);gD.fill();hD.fillStyle='rgba(255,255,255,.6)';hD.beginPath();hD.ellipse(X,Y,r,r*.75,a,0,7);hD.fill()}}
    for(let i=0;i<30;i++){gD.strokeStyle='rgba(40,28,18,.4)';gD.lineWidth=.8;gD.beginPath();let x=wr()*TS,y=wr()*TS;gD.moveTo(x,y);for(let k=0;k<6;k++){x+=wrr(-14,14);y+=wrr(-14,14);gD.lineTo(x,y)}gD.stroke()}}
  // limestone rock: strata, cracks, lichen
  const cR=cv(TS),gR=cR.getContext('2d'),cRh=cv(TS),hR=cRh.getContext('2d');{const n=fbmT(TS,5,8),n2=fbmT(TS,3,4);ramp(gR,TS,n,[[0,'#8a8478'],[.4,'#9d9788'],[.7,'#b0a998'],[1,'#c4bdac']],n2,.08);
    const im=gR.getImageData(0,0,TS,TS),d=im.data;for(let y=0;y<TS;y++){const b=.97+.035*Math.sin(y*.09+Math.sin(y*.021)*3)+.015*Math.sin(y*.43);for(let x=0;x<TS;x++){const k=(y*TS+x)*4;for(let c=0;c<3;c++)d[k+c]*=b}}gR.putImageData(im,0,0);
    hR.drawImage(grayC(TS,n,60,200),0,0);
    for(let i=0;i<34;i++){let x=wr()*TS,y=wr()*TS;const w=.5+wr()*1.1;gR.strokeStyle='rgba(48,42,36,.38)';hR.strokeStyle='rgb(20,20,20)';gR.lineWidth=w;hR.lineWidth=w*2;gR.beginPath();hR.beginPath();gR.moveTo(x,y);hR.moveTo(x,y);
      for(let k=0;k<6;k++){x+=wrr(-9,9);y+=wrr(4,22);gR.lineTo(x,y);hR.lineTo(x,y)}gR.stroke();hR.stroke()}
    for(let i=0;i<260;i++){gR.fillStyle=wpick(['rgba(190,180,90,.22)','rgba(220,140,60,.16)','rgba(120,130,90,.25)','rgba(230,230,215,.2)']);gR.beginPath();gR.arc(wr()*TS,wr()*TS,1.5+wr()*7,0,7);gR.fill()}}
  // gravel / beach sand
  const cS=cv(TS),gS=cS.getContext('2d');{const n=fbmT(TS,4,8),n2=fbmT(TS,3,4);ramp(gS,TS,n,[[0,'#a8916c'],[.5,'#c4ad86'],[1,'#ddc9a2']],n2,.25);
    for(let i=0;i<9000;i++){gS.fillStyle=wpick(['rgba(255,250,230,.4)','rgba(110,92,66,.35)','rgba(150,140,120,.4)']);gS.fillRect(wr()*TS,wr()*TS,1.4,1.4)}
    for(let i=0;i<500;i++){const x=wr()*TS,y=wr()*TS,r=1+wr()*3;gS.fillStyle='rgba(40,30,20,.3)';gS.beginPath();gS.ellipse(x+.6,y+.7,r,r*.75,0,0,7);gS.fill();gS.fillStyle=wpick(['#9c9488','#b7ab96','#857c70','#c9bfae']);gS.beginPath();gS.ellipse(x,y,r,r*.75,wr()*3,0,7);gS.fill()}}
  const lin=(c,rep)=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(16,renderer.capabilities.getMaxAnisotropy());if(!rep)t.encoding=THREE.LinearEncoding;return t};
  const srgb=c=>{const t=lin(c,1);t.encoding=THREE.sRGBEncoding;return t};
  const tG=lin(cG),tD=lin(cD),tR=lin(cR),tS=lin(cS),tNz=lin(grayC(256,fbmT(256,5,4),0,255));
  const nTer=lin(normalFrom(cRh,1.4)),nRock=lin(normalFrom(cRh,2.2)),nDirt=lin(normalFrom(cDh,2));
  // ---------------------------------------------------------------- terrain mesh with splat weights
  function terrGeo(W){const{X0,Z0,S,NX,NZ,H,LV,RD,RW,TD,LK,RL,out}=W;
  const SPL=new Uint8Array(NX*NZ*4);W.SPL=SPL;
  for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const k=j*NX+i,h=H[k];if(h!==h)continue;const x=X0+i*S,z=Z0+j*S;
    const hx=(H[j*NX+Math.min(NX-1,i+1)]-H[j*NX+Math.max(0,i-1)])/(2*S),hz=(H[Math.min(NZ-1,j+1)*NX+i]-H[Math.max(0,j-1)*NX+i])/(2*S),sl=Math.hypot(hx||0,hz||0);
    const n=.5+.5*Math.sin(x*.021+z*.013)*Math.cos(z*.017-x*.009),n3=.5+.5*Math.sin(x*.047-z*.031+1)*Math.cos(x*.019+z*.043);
    const o=out(x,z),dl=LK?Math.hypot(x-LK.x,z-LK.z):1e9,rl=LK?RL(Math.atan2(z-LK.z,x-LK.x)):0;
    let r=Math.min(1,sm(.34,.72,sl)+.55*sm(.62,.82,n)*sm(55,75,h));
    let s=Math.max(sm(-26,-5,o),RD[k]<RW[k]+2.2?.95:0,dl<rl+5?.95:0,h<.4?.8:0);
    let d=Math.max(1-sm(2.2,5,TD[k]),.55*sm(.6,.82,n3),RD[k]<RW[k]+7?.45:0);
    r=r;s=s*(1-r*.7);d=d*(1-r)*(1-s);const g=Math.max(0,1-r-s-d);
    SPL[k*4]=g*255;SPL[k*4+1]=d*255;SPL[k*4+2]=r*255;SPL[k*4+3]=s*255}
  const isS=W.isS,st=isS?(LITE?2:1):(LITE||MOB?2:1),MX=isS?Math.floor((1140-X0)/S):NX-1,cols=Math.floor(MX/st)+2,rows=Math.floor((NZ-1)/st)+1,nv=cols*rows;
  const nanV=new Uint8Array(nv),pos=new Float32Array(nv*3),uvA=new Float32Array(nv*2),col=new Float32Array(nv*3),spl=new Uint8Array(nv*4);
  const lush=C('#dfe6cf'),dry=C('#f4e4bc'),rockT=C('#f4efe6'),wetT=C('#c5c8c0');
  for(let b=0;b<rows;b++)for(let a=0;a<cols;a++){const v=b*cols+a,i=a===cols-1?MX:Math.min(MX,a*st),j=Math.min(NZ-1,b*st),k=j*NX+i;let x=X0+i*S;const z=Z0+j*S;if(isS&&a===cols-1)x=1142.2;
    let y=groundY(x,z);const wy=H[k];
    if(wy!==wy){y=-9;nanV[v]=1}else if(isS&&a===cols-1)y=Math.min(y,.125);else if(WLG.inB(x,z)>.5)y=wy;else if(hwyY(x,z)!==null)y=.02;else if(WLG.mg(x,z)){let m=-1e9;for(const f of[eastY,forestY,cityY]){const q=f(x,z);if(q!==null&&q>m)m=q}if(m>=wy-.02)y=m-.4}
    pos[v*3]=x;pos[v*3+1]=Math.max(y,-9);pos[v*3+2]=z;uvA[v*2]=x/4;uvA[v*2+1]=z/4;
    for(let c=0;c<4;c++)spl[v*4+c]=SPL[k*4+c];
    const h=wy===wy?wy:0,wet=RD[k]<1e8?1-sm(4,60,RD[k]-RW[k]):0,alt=sm(25,95,h),nn=.5+.5*Math.sin(x*.013+z*.009)*Math.cos(z*.011-x*.006);
    const c=lush.clone().lerp(dry,Math.min(1,Math.max(0,.75*nn+alt*.7-wet*.6)));c.lerp(rockT,SPL[k*4+2]/255*.6);if(LV[k]===LV[k]&&h<LV[k])c.lerp(wetT,.7);
    col[v*3]=c.r;col[v*3+1]=c.g;col[v*3+2]=c.b}
  const idx=new Uint32Array((cols-1)*(rows-1)*6);let q=0;for(let b=0;b<rows-1;b++)for(let a=0;a<cols-1;a++){const v=b*cols+a;if(nanV[v]&&nanV[v+1]&&nanV[v+cols]&&nanV[v+cols+1])continue;idx[q++]=v;idx[q++]=v+cols;idx[q++]=v+1;idx[q++]=v+1;idx[q++]=v+cols;idx[q++]=v+cols+1}
  const tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.BufferAttribute(pos,3));tg.setAttribute('uv',new THREE.BufferAttribute(uvA,2));tg.setAttribute('color',new THREE.BufferAttribute(col,3));
  tg.setAttribute('splat',new THREE.BufferAttribute(spl,4,true));tg.setIndex(new THREE.BufferAttribute(idx.slice(0,q),1));tg.computeVertexNormals();return tg}
  const SPLAT=`{vec2 wp=vWW2.xz;float nz=texture2D(tNz,wp*.0071).r*.6+texture2D(tNz,mat2(.6,.8,-.8,.6)*wp*.0193).r*.4,nz2=texture2D(tNz,mat2(.8,-.6,.6,.8)*wp*.031+.37).r;
    vec4 sp=max(vSpl,0.);sp.y*=.55+.9*nz2;sp.z*=.6+.8*nz;sp.w*=.75+.5*nz2;sp.x+=.002;sp/=dot(sp,vec4(1.));
    vec2 wq=mat2(.8,-.6,.6,.8)*wp;vec3 g=.88*gK*mix(wcL(texture2D(tG,wp*gF.x).rgb),wcL(texture2D(tG,wq*gF.y+.5).rgb),.45);
    vec3 d=dK*mix(wcL(texture2D(tD,wp*gF.z).rgb),wcL(texture2D(tD,wq*gF.w+.2).rgb),.42);
    vec3 bw=pow(abs(vWN2),vec3(4.));bw/=bw.x+bw.y+bw.z;
    vec3 r=wcL(texture2D(tR,vWW2.zy*.07).rgb)*bw.x+wcL(texture2D(tR,wp*.07).rgb)*bw.y+wcL(texture2D(tR,vWW2.xy*.07).rgb)*bw.z;r*=.85+.3*nz2;
    vec3 sa=sK*wcL(texture2D(tS,wp*.23).rgb);
    diffuseColor.rgb*=(g*sp.x+d*sp.y+r*sp.z+sa*sp.w)*(.86+.28*nz);
    {float gn=smoothstep(.0,.4,uSea.x*1.3-nz*.6)*step(.01,uSea.x)*clamp(sp.x+sp.y*.55,0.,1.);diffuseColor.rgb=mix(diffuseColor.rgb,min(.17,dot(diffuseColor.rgb,vec3(.3,.59,.11)))*vec3(.74,1.22,.26),gn*.75);}/* v155: green after the winter rains */}`;
  // v167: the open land wears the same photo scans as Even Yehuda (lawn, soil, sand); the painted canvases stay until they arrive
  const WT={tG:{value:tG},tD:{value:tD},tS:{value:tS}},WU={gF:{value:new THREE.Vector4(.19,.053,.21,.067)},gK:{value:new THREE.Vector3(1,1,1)},dK:{value:new THREE.Vector3(1,1,1)},sK:{value:new THREE.Vector3(1,1,1)}};
  if(!window.__ULTRA)Promise.all([__TX('hd/lawn_c.jpg',1,1),__TX('hd/soil_c.jpg',1,1),__TX('hd/sand_c.jpg',1,1)]).then(([a,b,c])=>{if(!a||!b||!c)return;WT.tG.value=a;WT.tD.value=b;WT.tS.value=c;WU.gF.value.set(.4,.113,.33,.092);WU.gK.value.set(.82,1.12,.78);WU.dK.value.set(.72,.68,.86);WU.sK.value.set(1.6,1.6,1.6)});
  const tMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.96,metalness:0,envMapIntensity:.35,normalMap:nTer,normalScale:new THREE.Vector2(.85,.85)});
  tMat.onBeforeCompile=s=>{s.uniforms.uSea=SEAS.U;s.uniforms.uN=(window.__TURFN=window.__TURFN||{value:0});s.uniforms.uGF={value:LITE||window.__MT0==='1'?new THREE.Vector2(7,20):MOB?new THREE.Vector2(9,26):new THREE.Vector2(14,40)};Object.assign(s.uniforms,WU,{tG:WT.tG,tD:WT.tD,tR:{value:tR},tS:WT.tS,tNz:{value:tNz}});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 splat;varying vec4 vSpl;varying vec3 vWW2;varying vec3 vWN2;')
      .replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvSpl=splat;vWW2=(modelMatrix*vec4(transformed,1.)).xyz;vWN2=normalize(mat3(modelMatrix)*objectNormal);');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uN;uniform vec2 uGF;uniform vec4 uSea;uniform sampler2D tG,tD,tR,tS,tNz;uniform vec4 gF;uniform vec3 gK,dK,sK;varying vec4 vSpl;varying vec3 vWW2;varying vec3 vWN2;\nvec3 wcL(vec3 c){return pow(c,vec3(2.2));}')
      .replace('#include <map_fragment>',SPLAT+`\n{float gd=distance(cameraPosition.xz,vWW2.xz);diffuseColor.rgb*=mix(1.,mix(.42,1.,smoothstep(uGF.x,uGF.y,gd)),uN*smoothstep(.3,.8,vSpl.x));}/* v177: dark thatch under the modelled blades */\n#include <map_fragment>`).replace('#include <lights_fragment_end>',`#include <lights_fragment_end>\n{float wcDry=mix(.2,1.,1.-smoothstep(.5,.75,material.specularRoughness));reflectedLight.directSpecular*=wcDry;reflectedLight.indirectSpecular*=wcDry;}`)};
  weather(tMat,3);{const k0=tMat.customProgramCacheKey;tMat.customProgramCacheKey=()=>'wild177'+k0()}
  const tMeshes=REG.map(W=>{const m=new THREE.Mesh(terrGeo(W),tMat);m.receiveShadow=true;scene.add(m);return m}),tMesh=tMeshes[0];
  // ---------------------------------------------------------------- water: rivers, lake, waterfalls
  const deep=C('#123c45'),mid=C('#2d6a6c'),shal=C('#6aa29a'),foam=C('#e8f0ee');
  const wMat=new THREE.MeshStandardMaterial({vertexColors:true,normalMap:waterTex,normalScale:new THREE.Vector2(.6,.6),roughness:.05,metalness:.04,transparent:true,opacity:.86,envMapIntensity:1.15,side:THREE.DoubleSide});
  wMat.onBeforeCompile=s=>{s.uniforms.uWT2=UT;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uWT2;')
    .replace('vec3 mapN = texture2D( normalMap, vUv ).xyz * 2.0 - 1.0;','vec3 mapN=(texture2D(normalMap,vUv+vec2(0.,-uWT2*.42)).xyz*2.-1.)*.6+(texture2D(normalMap,vUv*1.9+vec2(.31,-uWT2*.77)).xyz*2.-1.)*.45+(texture2D(normalMap,vUv*.37+vec2(uWT2*.011,-uWT2*.09)).xyz*2.-1.)*.35;')};
  wMat.customProgramCacheKey=()=>'wildwater';
  const fallTex=(()=>{const c=document.createElement('canvas');c.width=128;c.height=512;const g=c.getContext('2d');g.clearRect(0,0,128,512);
    g.fillStyle='rgba(196,214,218,.5)';g.fillRect(0,0,128,512);for(let i=0;i<700;i++){const x=wr()*128,y=wr()*512,l=40+wr()*220,w=1+wr()*5,a=.35+wr()*.6;const gr=g.createLinearGradient(0,y,0,y+l);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.3,'rgba(240,248,250,'+a+')');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;
      for(const oy of[0,-512,512])g.fillRect(x,y+oy,w,l)}
    const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;return t})();
  const fMat=new THREE.MeshStandardMaterial({map:fallTex,color:C('#e4eeee'),transparent:true,depthWrite:false,side:THREE.DoubleSide,roughness:.55,metalness:0,emissive:C('#9fb4b4'),emissiveIntensity:.1});
  fMat.onBeforeCompile=s=>{s.uniforms.uWT2=UT;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uWT2;')
    .replace('#include <map_fragment>','vec4 fA=texture2D(map,vec2(vUv.x,vUv.y-uWT2*1.6)),fB=texture2D(map,vec2(vUv.x*1.63+.3,vUv.y*1.31-uWT2*2.45));vec4 texelColor=mapTexelToLinear(max(fA,fB*.9));texelColor.a=clamp(texelColor.a*1.25+.32,0.,1.);diffuseColor*=texelColor;')};
  fMat.customProgramCacheKey=()=>'wildfall';
  const foamTex=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
    for(let i=0;i<500;i++){const x=wr()*256,y=wr()*256,r=3+wr()*16,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(255,255,255,'+(.25+wr()*.5)+')');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;for(const ox of[0,-256,256])for(const oy of[0,-256,256])g.fillRect(x-r+ox,y-r+oy,2*r,2*r)}
    const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t})();
  const foamMat=new THREE.MeshStandardMaterial({map:foamTex,color:C('#f2f6f6'),transparent:true,depthWrite:false,roughness:.6,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  foamMat.onBeforeCompile=s=>{s.uniforms.uWT2=UT;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uWT2;')
    .replace('#include <map_fragment>','vec2 fc=vUv-.5;float fr=length(fc);float an=atan(fc.y,fc.x);vec4 fA=texture2D(map,vec2(an*.6,fr*2.-uWT2*.35)),fB=texture2D(map,vec2(an*.9+1.,fr*3.-uWT2*.6));vec4 texelColor=max(fA,fB);texelColor.a*=1.-smoothstep(.32,.5,fr);diffuseColor*=texelColor;')};
  foamMat.customProgramCacheKey=()=>'wildfoam';
  const FALLS=[];
  function sheet(P,f){const t0=P[f.i0],t1=P[f.i1],a=P[Math.max(0,f.i0-3)],dx0=t0.x-a.x,dz0=t0.z-a.z,l0=Math.hypot(dx0,dz0)||1,ux=dx0/l0,uz=dz0/l0,nx=-uz,nz=ux;
    const span=Math.max(2,(t1.x-t0.x)*ux+(t1.z-t0.z)*uz)+1.5,hgt=t0.L-t1.L,N=22,p=[],u=[],ix=[];
    for(let r=0;r<=N;r++){const t=r/N,y=t0.L+.15-hgt*Math.pow(t,1.15)-(r===N?.1:0),fw=span*(1-Math.pow(1-t,2.2))+.8*Math.sin(t*3.1),cx=t0.x+ux*fw,cz=t0.z+uz*fw,w=t0.w*(.92+.45*t)+.5,M=8;
      for(let c=0;c<=M;c++){const sd=c/M*2-1,bow=(1-sd*sd)*.6*Math.sin(t*3.1);p.push(cx+nx*w*sd+ux*bow,y,cz+nz*w*sd+uz*bow);u.push(c/M*w/3,t*hgt/4)}
      if(r)for(let c=0;c<M;c++){const o=(r-1)*(M+1)+c,q=r*(M+1)+c;ix.push(o,q,o+1,o+1,q,q+1)}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();return g}
  for(const W of REG)for(const R of W.RIV){const P=R.pts;if(P.length<3)continue;
    const isFall=i=>R.falls.some(f=>i>=f.i0-1&&i<=f.i1+1);
    const mk=(sel)=>{const p=[],u=[],c=[],ix=[];let prev=-2;
      for(let i=0;i<P.length;i++){if(!sel(i))continue;const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)];let dx=b.x-a.x,dz=b.z-a.z;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;const nx=-dz,nz=dx,w=P[i].w+3.6,y=P[i].L+.04;
        const fo=sm(.06,.45,P[i].sl),base=p.length/3;
        for(const sd of[-1,0,1]){p.push(P[i].x+nx*w*sd,y,P[i].z+nz*w*sd);u.push((sd+1)*w/3,P[i].s/3);const cc=(sd?shal.clone().lerp(mid,.3):deep.clone().lerp(mid,.25)).lerp(foam,fo);c.push(cc.r,cc.g,cc.b)}
        if(prev===i-1&&base>=3){const o=base-3;ix.push(o,base,o+1,o+1,base,base+1,o+1,base+1,o+2,o+2,base+1,base+2)}prev=i}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();
      const nr=g.attributes.normal;for(let k=0;k<nr.count;k++)nr.setXYZ(k,0,1,0);return g};
    const wm=new THREE.Mesh(mk(i=>!isFall(i)||R.falls.some(f=>i===f.i0-1||i===f.i1+1)),wMat);wm.renderOrder=2;wm.receiveShadow=true;scene.add(wm);
    for(const f of R.falls){const fg=sheet(P,f);const fm=new THREE.Mesh(fg,fMat);fm.renderOrder=3;scene.add(fm);
      const bt=f.bot,a=P[Math.max(0,f.i1-2)],dx=bt.x-a.x,dz=bt.z-a.z,l=Math.hypot(dx,dz)||1,px=bt.x+dx/l*bt.w*.6,pz=bt.z+dz/l*bt.w*.6;
      const fd=new THREE.Mesh(new THREE.CircleGeometry(bt.w*2.1,40).rotateX(-Math.PI/2),foamMat);fd.position.set(px,bt.L+.05,pz);fd.renderOrder=4;scene.add(fd);
      FALLS.push({x:px,z:pz,y:bt.L,top:f.top.L,w:bt.w,n:R.fall,tx:f.top.x,tz:f.top.z})}}
  // lake
  for(const W of REG){const LK=W.LK,RL=W.RL;if(!LK)continue;const N=128,p=[LK.x,LK.L+.02,LK.z],u=[LK.x/3,LK.z/3],c=[deep.r,deep.g,deep.b],ix=[];for(let k=0;k<=N;k++){const a=k/N*Math.PI*2,r=RL(a)+4,x=LK.x+Math.cos(a)*r,z=LK.z+Math.sin(a)*r;p.push(x,LK.L+.02,z);u.push(x/3,z/3);const cc=shal.clone().lerp(mid,.35);c.push(cc.r,cc.g,cc.b);if(k)ix.push(0,k+1,k)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);
    g.setAttribute('normal',new THREE.Float32BufferAttribute(new Float32Array(p.length).map((_,i)=>i%3===1?1:0),3));const m=new THREE.Mesh(g,wMat);m.renderOrder=2;m.receiveShadow=true;scene.add(m)}
  // spray + mist at the foot of every waterfall
  const dotTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.4,'rgba(255,255,255,.45)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
  const cloudTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');for(let i=0;i<40;i++){const x=34+wr()*60,y=34+wr()*60,r=14+wr()*26,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(255,255,255,.22)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,128,128)}return new THREE.CanvasTexture(c)})();
  const NP=ULTRA?0:LITE?110:260;
  for(const F of FALLS){F.P=[];if(!NP)continue;const g=new THREE.BufferGeometry(),pa=new Float32Array(NP*3);g.setAttribute('position',new THREE.BufferAttribute(pa,3));
    const pts=new THREE.Points(g,new THREE.PointsMaterial({map:dotTex,size:1.5,transparent:true,depthWrite:false,opacity:.5,color:C('#eef6f6'),sizeAttenuation:true}));pts.frustumCulled=false;pts.renderOrder=5;scene.add(pts);F.pts=pts;F.pa=pa;
    for(let k=0;k<NP;k++)F.P.push({x:F.x,y:F.y,z:F.z,vx:0,vy:0,vz:0,l:-wr()*2});
    F.mist=[];for(let k=0;k<6;k++){const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:cloudTex,color:C('#f2f7f7'),transparent:true,depthWrite:false,opacity:.3}));sp.renderOrder=6;scene.add(sp);F.mist.push({sp,a:wr()*6,r:wrr(2,F.w*1.4),s:wrr(.6,1.1)})}}
  // ---------------------------------------------------------------- dirt tracks (ruts, a grass strip in the middle, crumbly edges)
  const trkTex=(()=>{const W=128,Hh=512,c=document.createElement('canvas');c.width=W;c.height=Hh;const g=c.getContext('2d');g.drawImage(cD,0,0,W,Hh);
    const im=g.getImageData(0,0,W,Hh),d=im.data;const nE=fbmT(128,4,8);
    for(let y=0;y<Hh;y++)for(let x=0;x<W;x++){const k=(y*W+x)*4,u=x/W,e=Math.min(u,1-u),nn=nE[(y%128)*128+x];
      const rut=Math.exp(-((u-.3)**2)/.004)+Math.exp(-((u-.7)**2)/.004),mid_=Math.exp(-((u-.5)**2)/.006);
      d[k]*=1-.22*rut;d[k+1]*=1-.2*rut;d[k+2]*=1-.18*rut;if(mid_>.3&&nn>.42){const t=Math.min(1,(mid_-.3)*1.6)*(nn-.42)*3;d[k]=d[k]*(1-t)+70*t;d[k+1]=d[k+1]*(1-t)+102*t;d[k+2]=d[k+2]*(1-t)+48*t}
      d[k+3]=e>.16?255:e<.04?0:(e-.04)/.12+(nn-.5)*.9>.5?255:0}
    g.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;t.anisotropy=Math.min(16,renderer.capabilities.getMaxAnisotropy());return t})();
  const trkMat=new THREE.MeshStandardMaterial({map:trkTex,normalMap:nDirt,alphaTest:.5,roughness:.95,metalness:0,envMapIntensity:.3,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});
  {const p=[],u=[],ix=[];for(const T of WLG.ROADS){if(T.pv)continue;const prof=T.prof;let s=0;for(let i=0;i<prof.length;i++){const a=prof[Math.max(0,i-1)],b=prof[Math.min(prof.length-1,i+1)];let dx=b.x-a.x,dz=b.z-a.z;const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;if(i)s+=Math.hypot(prof[i].x-prof[i-1].x,prof[i].z-prof[i-1].z);
      const base=p.length/3;for(const sd of[-1,1]){const x=prof[i].x-dz*2.5*sd,z=prof[i].z+dx*2.5*sd;p.push(x,groundY(x,z)+.04,z);u.push(sd<0?0:1,s/5)}if(i)ix.push(base-2,base-1,base,base-1,base+1,base)}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();const m=new THREE.Mesh(g,trkMat);m.receiveShadow=true;m.renderOrder=1;scene.add(m)}
  // ---------------------------------------------------------------- forests, bushes, boulders, river stones
  const AREA=W=>(W.X1-W.X0)*(W.Z1-W.Z0)/(1850*2820)*.5;
  const otherLand=(x,z)=>WLG.mg(x,z)&&(eastY(x,z)!==null&&eastY(x,z)>.3||forestY(x,z)!==null&&forestY(x,z)>.3||cityY(x,z)!==null&&cityY(x,z)>.3);
  for(const W of REG){const{X0,X1,Z0,Z1,H,TD,PV,RD,RW,LV,VM,FM,LK,RL,cell,SPL}=W,ar=AREA(W),NT=Math.round((ULTRA?300:LITE?900:MOB?1800:2600)*ar),NB=Math.round((ULTRA?200:LITE?800:2400)*ar);let t=0,b=0;
    for(let n=0;n<70000*ar&&(t<NT||b<NB);n++){const x=wrr(X0+20,Math.min(X1-10,W.isS?1120:X1)),z=wrr(Z0+20,Z1-20),k=cell(x,z);if(k<0)continue;const h=H[k];if(h!==h||h<.7)continue;
      if(SPL[k*4]<150||TD[k]<(PV[k]?10:7)||RD[k]<RW[k]+5||LV[k]===LV[k]||VM[k]||FM[k])continue;
      if(LK){const dl=Math.hypot(x-LK.x,z-LK.z);if(dl<RL(Math.atan2(z-LK.z,x-LK.x))+8)continue}if(otherLand(x,z)||hwyY(x,z)!==null||WLG.regAt(x,z)!==W)continue;
      const fo=.5+.5*Math.sin(x*.0093+1.1)*Math.cos(z*.0071-.4)+.25*Math.sin(x*.027+z*.019),wet=RD[k]<1e8?1-sm(10,70,RD[k]-RW[k]):0,dens=Math.max(0,fo-.25)*1.4+wet*.6;
      if(t<NT&&wr()<dens*.55){trees.push([x,z,wrr(.85,1.5)]);t++}else if(b<NB&&wr()<.25+dens*.3){const s=wrr(.7,1.6);if(!ULTRA&&Math.sin(Math.floor(x/60)*12.9+Math.floor(z/60)*78.2)>.86){const FP=window.__FLP=window.__FLP||{},k=wr()<.75?'sabra':'agave';for(let c=0;c<(k==='sabra'?3:1);c++){const X=x+(c?wrr(-1.8,1.8):0),Z=z+(c?wrr(-1.8,1.8):0);(FP[k]=FP[k]||[]).push([X,groundY(X,Z)-.05,Z,wr()*6.3,wrr(.9,1.5)])}}bushes.push([x,groundY(x,z)+.25*s,z,s,undefined,1]);b++}}}
  const rockGeo=sd=>{WS=sd;const g=new THREE.IcosahedronGeometry(1,2),p=g.attributes.position;const ph=[wr()*6,wr()*6,wr()*6];
    for(let k=0;k<p.count;k++){const x=p.getX(k),y=p.getY(k),z=p.getZ(k);const n=1+.22*Math.sin(x*2.3+ph[0])*Math.cos(y*2.1+ph[1])+.12*Math.sin(z*4.7+ph[2]+x*3)+.06*Math.sin(y*9+z*7);p.setXYZ(k,x*n*1.15,Math.max(-.35,y*n*.68),z*n)}
    g.computeVertexNormals();return g};
  const rMat=new THREE.MeshStandardMaterial({map:srgb(cR),normalMap:nRock,roughness:.92,metalness:0,envMapIntensity:.35,color:C('#e6e0d4')});
  {const L=[[],[],[]];for(const W of REG){const{X0,X1,Z0,Z1,H,TD,PV,RD,RW,cell,SPL}=W,NR=Math.round((ULTRA?250:LITE?900:2600)*AREA(W)*.4);let n=0;
    for(let tries=0;tries<90000*AREA(W)&&n<NR;tries++){const x=wrr(X0+10,W.isS?1130:X1-10),z=wrr(Z0+10,Z1-10),k=cell(x,z);if(k<0)continue;const h=H[k];if(h!==h||h<.25||TD[k]<(PV[k]?8:4.5)||W.VM[k]||W.FM[k]||hwyY(x,z)!==null||WLG.regAt(x,z)!==W)continue;
      const rk=SPL[k*4+2]/255,bank=RD[k]<1e8&&RD[k]>RW[k]-.5&&RD[k]<RW[k]+3.5,lav=wr();
      if(bank&&lav<.5||rk>.35&&lav<.35+rk*.4||lav<.03){const s=bank?wrr(.25,.9):rk>.35?wrr(.6,2.6):wrr(.3,1.2);const y=groundY(x,z)-.18*s;L[n%3].push([x,y,z,s,wr()*6.3,wrr(-.25,.25)]);if(s>1.1)solidCirc(x,z,s*.95,y+s*.7);n++}}}
    for(const F of FALLS)for(let k=0;k<16;k++){const a=wr()*6.3,r=F.w*wrr(1.9,3.2),x=F.x+Math.cos(a)*r,z=F.z+Math.sin(a)*r,s=wrr(.9,2.4),y=groundY(x,z)-.2*s;L[k%3].push([x,y,z,s,wr()*6.3,0]);if(s>1.1)solidCirc(x,z,s*.95,y+s*.7)}
    L.forEach((list,i)=>{const im=inst(rockGeo(777+i*31),rMat,list,o=>TR(o[0],o[1],o[2],o[5],o[4],0,o[3],o[3]*wrr(.8,1.15),o[3]),!LITE)})}
  // ---------------------------------------------------------------- trail signs, lookouts and picnic tables
  const wood=mk('#7a5636',{roughness:.85}),SIGNS=[
    [4890,-5540,-Math.PI*.75,'פסגת השומרון','תצפית · כל השרון מתחת לרגליים'],[4240,-4420,Math.PI/2,'דרך הפסגה','↑ פסגת השומרון · נוף לים'],
    [600,-9255,0,'נחל אלכסנדר','שמורת טבע · צבי ים בשפך'],[3470,-8930,Math.PI*.6,'צומת כפר יונה','← כביש 2 · נתניה   כביש 4 · אבן יהודה ↓'],
    [500,-915,Math.PI,'צומת גלילות','↑ כביש 2 · הרצליה · נתניה   ↗ כביש 4 · רעננה · אבן יהודה'],[2360,-2420,0,'מחלף אבן יהודה','↑ אבן יהודה · קדימה   ↓ רעננה · כפר סבא'],
    [-160,-4250,0,'מחלף אבן יהודה מערב','→ כביש 553 · אבן יהודה'],[-110,-7580,0,'מחלף נתניה','← נתניה מרכז · החוף   → אבן יהודה']];
  for(const[x,z,r,t1,t2]of SIGNS){const c=document.createElement('canvas');c.width=512;c.height=192;const g=c.getContext('2d');g.fillStyle='#6b4a2c';g.fillRect(0,0,512,192);
    for(let i=0;i<14;i++){g.fillStyle='rgba('+(wr()<.5?'40,24,10':'180,140,90')+','+wr()*.15+')';g.fillRect(0,wr()*192,512,2+wr()*6)}g.strokeStyle='#f1e6cf';g.lineWidth=6;g.strokeRect(10,10,492,172);
    g.fillStyle='#f6ecd6';g.textAlign='center';g.direction='rtl';g.font='bold 62px Arial, sans-serif';g.fillText(t1,256,86);g.font='34px Arial, sans-serif';g.fillText(t2,256,146);
    const tx=new THREE.CanvasTexture(c);tx.encoding=THREE.sRGBEncoding;const y=groundY(x,z),G=new THREE.Group();G.position.set(x,y,z);G.rotation.y=r;
    for(const s of[-.85,.85]){const p=new THREE.Mesh(new THREE.BoxGeometry(.12,2.3,.12),wood);p.position.set(s,1.15,0);p.castShadow=true;G.add(p)}
    const bd=new THREE.Mesh(new THREE.BoxGeometry(2.1,.8,.07),[wood,wood,wood,wood,new THREE.MeshStandardMaterial({map:tx,roughness:.8}),new THREE.MeshStandardMaterial({map:tx,roughness:.8})]);bd.position.y=1.85;bd.castShadow=true;G.add(bd);
    scene.add(G);solidCirc(x,z,.4,2.4)}
  {const B=[];const bench=(x,z,r)=>{const y=groundY(x,z);B.push({g:new THREE.BoxGeometry(1.9,.07,.42),m:TR(x,y+.46,z,0,r,0),c:C('#8a6440')},{g:new THREE.BoxGeometry(1.9,.3,.06),m:new THREE.Matrix4().makeTranslation(0,0,0).premultiply(TR(x,y+.72,z,-.15,r,0)).multiply(T_(0,0,-.2)),c:C('#8a6440')});
      for(const s of[-.8,.8])B.push({g:new THREE.BoxGeometry(.08,.46,.42),m:TR(x,y+.23,z,0,r,0).multiply(T_(s,0,0)),c:C('#3d3a36')})};
    const table=(x,z,r)=>{const y=groundY(x,z);B.push({g:new THREE.BoxGeometry(2,.08,.85),m:TR(x,y+.76,z,0,r,0),c:C('#8a6440')});for(const s of[-1,1])B.push({g:new THREE.BoxGeometry(2,.06,.3),m:TR(x,y+.45,z,0,r,0).multiply(T_(0,0,s*.65)),c:C('#7d5a3a')});for(const s of[-.8,.8])B.push({g:new THREE.BoxGeometry(.1,.76,1.5),m:TR(x,y+.38,z,0,r,0).multiply(T_(s,0,0)),c:C('#6a4c30')});solidBox(x,z,2,2,.8)};
    bench(4885,-5548,-Math.PI*.75);bench(4895,-5552,-Math.PI*.6);bench(610,-9262,0);for(const[a,b,r]of[[4870,-5560,.4],[4860,-5552,1.1],[630,-9250,.2]])table(a,b,r);
    if(B.length){const m=new THREE.Mesh(merge(B),vc({roughness:.85}));m.castShadow=m.receiveShadow=true;scene.add(m)}}
  // ---------------------------------------------------------------- 3D grass + wildflowers, streamed in 8 m cells around the camera
  const bladeTex=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
    for(let i=0;i<110;i++){const x=8+wr()*240,h=90+wr()*160,lean=wrr(-40,40),w=3+wr()*5,cTop=wpick(['#9aa45e','#82974a','#b3ad72','#738e44','#a8a06a']),cB=wpick(['#24361a','#2d4220','#344a24']);
      const gr=g.createLinearGradient(0,256,0,256-h);gr.addColorStop(0,cB);gr.addColorStop(1,cTop);g.fillStyle=gr;g.beginPath();g.moveTo(x-w/2,256);g.quadraticCurveTo(x-w/2+lean*.3,256-h*.6,x+lean,256-h);g.quadraticCurveTo(x+w/2+lean*.3,256-h*.6,x+w/2,256);g.fill()}
    const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t})();
  const flowerTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
    for(let i=0;i<9;i++){const x=12+wr()*104,top=20+wr()*50,kind=wr();g.strokeStyle='#3f6a2a';g.lineWidth=2;g.beginPath();g.moveTo(x,128);g.quadraticCurveTo(x+wrr(-8,8),(128+top)/2,x+wrr(-5,5),top);g.stroke();
      const col=kind<.45?'#d1262b':kind<.7?'#f3d23a':kind<.88?'#f4f2ea':'#9a5bc6',r=kind<.45?8:6;g.fillStyle=col;for(let p=0;p<6;p++){const a=p/6*6.28;g.beginPath();g.ellipse(x+Math.cos(a)*r*.6,top+Math.sin(a)*r*.6,r*.6,r*.4,a,0,7);g.fill()}
      g.fillStyle=kind<.45?'#1a1414':'#e0a420';g.beginPath();g.arc(x,top,r*.33,0,7);g.fill()}
    const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t})();
  const cardGeo=(w,h)=>{const p=[],u=[],n=[],ix=[];for(let k=0;k<3;k++){const a=k*Math.PI/3,c=Math.cos(a)*w/2,s=Math.sin(a)*w/2,b=p.length/3;p.push(-c,0,-s,c,0,s,c,h,s,-c,h,-s);u.push(0,0,1,0,1,1,0,1);n.push(0,1,0,0,1,0,0,1,0,0,1,0);ix.push(b,b+1,b+2,b,b+2,b+3)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setIndex(ix);return g};
  const GRR=ULTRA?0:LITE?30:MOB?42:56,uR={value:GRR};
  const grassMat=(map,key)=>{const m=new THREE.MeshStandardMaterial({map,alphaTest:.42,side:THREE.DoubleSide,roughness:.92,metalness:0,envMapIntensity:.25});
    m.onBeforeCompile=s=>{s.uniforms.uT=UT;s.uniforms.uR=uR;s.uniforms.uN=(window.__TURFN=window.__TURFN||{value:0});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uT,uR,uN;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nvec3 ip=instanceMatrix[3].xyz;float dc=distance(ip.xz,cameraPosition.xz);transformed*=(1.-smoothstep(uR*.68,uR,dc))*mix(1.,smoothstep(uR*.18,uR*.42,dc),uN);/* v177: near the camera the modelled blades of turf.js stand here */float hh=position.y;float ph=uT*1.7+ip.x*.23+ip.z*.31;transformed.x+=(sin(ph)*.55+sin(ph*2.7+ip.z)*.22)*hh*hh*.5;transformed.z+=cos(ph*.83)*hh*hh*.3;\n#endif')};
    const ob=m.onBeforeCompile;m.onBeforeCompile=s=>{ob(s);s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);').replace('#include <lights_fragment_end>',`#include <lights_fragment_end>\n{float wcDry=mix(.12,1.,1.-smoothstep(.5,.75,material.specularRoughness));reflectedLight.directSpecular*=wcDry;reflectedLight.indirectSpecular*=wcDry;}`)};m.customProgramCacheKey=()=>'wildgrass3'+key;return m};
  const GCAP=GRR?(LITE?4600:MOB?10500:20000):1,FCAP=GRR?(LITE?700:MOB?2400:4000):1;
  const gIM=new THREE.InstancedMesh(cardGeo(.8,.4),grassMat(bladeTex,'g'),GCAP),fIM=new THREE.InstancedMesh(cardGeo(.55,.5),grassMat(flowerTex,'f'),FCAP);
  for(const m of[gIM,fIM]){m.count=0;m.frustumCulled=false;m.receiveShadow=true;m.castShadow=false;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(m.count===0?(m===gIM?GCAP:FCAP)*3:0),3);m.instanceColor.setUsage(THREE.DynamicDrawUsage);scene.add(m)}
  const CS=8,PER=LITE?46:MOB?66:92,cache=new Map(),_m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_p=new THREE.Vector3(),_s=new THREE.Vector3();
  const GCOL=[C('#d6dcc0'),C('#c2cca4'),C('#e2dcb4'),C('#ccd4b0'),C('#b4c09a')].map(c=>[c.r,c.g,c.b]);
  function cellData(ci,cj){const key=ci*100003+cj;let D=cache.get(key);if(D)return D;const sv=WS;WS=(ci*73856093^cj*19349663)|0;
    const gm=[],gc=[],fm=[],fc=[];for(let n=0;n<PER;n++){const x=(ci+wr())*CS,z=(cj+wr())*CS,r1=wr(),r2=wr(),r3=wr(),r4=wr();const W=WLG.regAt(x,z);if(!W)continue;const k=W.cell(x,z),h=W.H[k];if(h<.3)continue;const fmk=W.FM[k];if(W.VM[k]||fmk&&fmk<6&&fmk!==1)continue;const wh=fmk===1;
      const g=W.SPL[k*4]/255;if(W.TD[k]<(W.PV[k]?5.5:2.6)||(W.LV[k]===W.LV[k])||(wh?r1>.9:r1>g*1.15-.05))continue;if(WLG.mg(x,z)&&(eastY(x,z)!==null&&eastY(x,z)>=h-.02||forestY(x,z)!==null&&forestY(x,z)>=h-.02||cityY(x,z)!==null&&cityY(x,z)>=h-.02))continue;if(hwyY(x,z)!==null)continue;
      const y=groundY(x,z)-.03;const fl=wh?false:fmk===6?r2<.8:r2<.06+.1*sm(.55,.85,.5+.5*Math.sin(x*.05+1)*Math.cos(z*.043));const sc=fl?.8+r3*.6:wh?1.15+r3*.4:.65+r3*.8;
      _e.set((r4-.5)*.25,r2*6.28,(r3-.5)*.25);_q.setFromEuler(_e);_p.set(x,y,z);_s.set(sc,sc*(.75+r4*.6),sc);_m.compose(_p,_q,_s);
      if(fl){fm.push(..._m.elements);const cc=[1,1,1];fc.push(...cc)}else{gm.push(..._m.elements);const cc=GCOL[Math.floor(r4*GCOL.length)],dk=.85+.3*r3;const dry=sm(30,90,h)*.5;if(wh)gc.push(1.45*dk,1.12*dk,.42*dk);else gc.push(cc[0]*dk*(1+dry*.12),cc[1]*dk,cc[2]*dk*(1-dry*.3))}}
    WS=sv;D={gm:new Float32Array(gm),gc:new Float32Array(gc),fm:new Float32Array(fm),fc:new Float32Array(fc)};cache.set(key,D);if(cache.size>2600){const k0=cache.keys().next().value;cache.delete(k0)}return D}
  let lastX=1e9,lastZ=1e9,shown=false;
  function grass(){if(!GRR)return;const cx=camera.position.x,cz=camera.position.z;
    const near=REG.some(W=>cx>W.X0-GRR&&cx<W.X1+GRR&&cz>W.Z0-GRR&&cz<W.Z1+GRR)&&camera.position.y-groundY(cx,cz)<140&&!(typeof INTON!=='undefined'&&INTON);
    if(!near){if(shown){gIM.count=fIM.count=0;shown=false;lastX=1e9}return}
    if(Math.hypot(cx-lastX,cz-lastZ)<3.5&&shown)return;lastX=cx;lastZ=cz;shown=true;
    let n=0,nf=0;const A=gIM.instanceMatrix.array,AC=gIM.instanceColor.array,F=fIM.instanceMatrix.array,FC=fIM.instanceColor.array,r=GRR+CS*.75;
    const i0=Math.floor((cx-r)/CS),i1=Math.floor((cx+r)/CS),j0=Math.floor((cz-r)/CS),j1=Math.floor((cz+r)/CS);
    for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const dx=(i+.5)*CS-cx,dz=(j+.5)*CS-cz;if(dx*dx+dz*dz>r*r)continue;const D=cellData(i,j);
      const ng=D.gm.length/16;if(ng&&n+ng<=GCAP){A.set(D.gm,n*16);AC.set(D.gc,n*3);n+=ng}const nfl=D.fm.length/16;if(nfl&&nf+nfl<=FCAP){F.set(D.fm,nf*16);FC.set(D.fc,nf*3);nf+=nfl}}
    gIM.count=n;fIM.count=nf;gIM.instanceMatrix.needsUpdate=fIM.instanceMatrix.needsUpdate=gIM.instanceColor.needsUpdate=fIM.instanceColor.needsUpdate=true}
  // ---------------------------------------------------------------- waterfall spray / mist / sound
  let snd=null;function sound(dn){try{if(typeof AU==='undefined'||!AU.ctx||!AU.master)return;if(!snd){const c=AU.ctx,len=c.sampleRate*3,b=c.createBuffer(1,len,c.sampleRate),d=b.getChannelData(0);let l=0,l2=0;
      for(let i=0;i<len;i++){const w=Math.random()*2-1;l=(l+.02*w)/1.02;l2=.97*l2+.03*w;d[i]=l*3+l2*.6}const s=c.createBufferSource();s.buffer=b;s.loop=true;const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=1400;const gn=c.createGain();gn.gain.value=0;s.connect(f);f.connect(gn);gn.connect(AU.master);s.start();snd={gn,c}}
    const play=typeof game!=='undefined'&&game.mode==='play';const v=play?Math.max(.55*(1-sm(12,300,dn.f)),.14*(1-sm(3,40,dn.r))):0;snd.gn.gain.setTargetAtTime(v,snd.c.currentTime,.3)}catch(e){}}
  function falls(dt){const cx=camera.position.x,cy=camera.position.y,cz=camera.position.z,T=UT.value;let df=1e9;
    for(const F of FALLS){const d=Math.hypot(F.x-cx,F.z-cz,F.y-cy);df=Math.min(df,d);if(!F.pts)continue;const on=d<420;F.pts.visible=on;for(const m of F.mist)m.sp.visible=on;if(!on)continue;
      const pa=F.pa,h=F.top-F.y;for(let k=0;k<F.P.length;k++){const p=F.P[k];p.l-=dt;if(p.l<=0){const a=wr()*6.28,sp=wrr(2,7);p.x=F.x+Math.cos(a)*F.w*.5*wr();p.z=F.z+Math.sin(a)*F.w*.5*wr();p.y=F.y+.2;p.vx=Math.cos(a)*sp;p.vz=Math.sin(a)*sp;p.vy=wrr(2,6+h*.12);p.l=wrr(.8,2.2)}
        p.vy-=6*dt;p.vx*=1-dt*.8;p.vz*=1-dt*.8;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<F.y)p.l=0;pa[k*3]=p.x;pa[k*3+1]=p.y;pa[k*3+2]=p.z}F.pts.geometry.attributes.position.needsUpdate=true;
      for(const m of F.mist){const a=m.a+T*.07,s=(5+F.w*.9)*m.s*(1+.15*Math.sin(T*.6+m.a));m.sp.position.set(F.x+Math.cos(a)*m.r,F.y+2+s*.25+Math.sin(T*.4+m.a)*.6,F.z+Math.sin(a)*m.r);m.sp.scale.set(s,s,1);m.sp.material.opacity=.2+.1*Math.sin(T*.5+m.a*3)}}
    let dr=1e9;{const W=WLG.regAt(cx,cz);if(W){const k=W.cell(cx,cz);if(W.RD[k]<1e8)dr=Math.max(0,W.RD[k]-W.RW[k])}}sound({f:df,r:dr})}
  // ---------------------------------------------------------------- names, wading, parked jeeps
  const fallName=(x,z)=>{for(const F of FALLS)if(Math.hypot(F.x-x,F.z-z)<110||Math.hypot(F.tx-x,F.tz-z)<70)return F.n;return null};
  function name(x,z){const W=WLG.regAt(x,z);if(!W)return null;const k=W.cell(x,z),h=W.H[k];if(W.out(x,z)>-2)return null;
    if(WLG.mg(x,z)&&(eastY(x,z)!==null&&eastY(x,z)>=h-.02||forestY(x,z)!==null&&forestY(x,z)>=h-.02||cityY(x,z)!==null&&cityY(x,z)>=h-.02))return null;
    const fn=fallName(x,z);if(fn)return fn;const LK=W.LK;if(LK){const dl=Math.hypot(x-LK.x,z-LK.z);if(dl<W.RL(Math.atan2(z-LK.z,x-LK.x))+60)return LK.n}
    for(const V of WLG.VILS)if(Math.abs(x-V.x)<V.R+25&&Math.abs(z-V.z)<V.R+25)return V.n;
    for(const P of W.PL)if(Math.hypot(x-P.x,z-P.z)<P.R)return P.n;
    if(W.RD[k]<W.RW[k]+18&&W.RID[k]>=1&&W.RID[k]<=W.RIV.length)return W.RIV[W.RID[k]-1].n;
    if(W.TD[k]<(W.PV[k]?6:4)){if(W.PV[k]){let best=null,bd=40;for(const T of WLG.ROADS)if(T.pv&&T.n)for(let i=0;i<T.prof.length;i+=4){const p=T.prof[i],d=Math.abs(p.x-x)+Math.abs(p.z-z);if(d<bd){bd=d;best=T.n}}return(best||'כביש אזורי')+' · '+W.n}return'דרך עפר · '+W.n}
    if(W.FM[k]){for(const F of WLG.FIELDS)if(x>=F.x0&&x<=F.x1&&z>=F.z0&&z<=F.z1)return(F.t===4?'מטע':F.t===5?'כרם':F.t===7?'מרעה':F.t===6?'שדה פרחים':'שדות')+' '+F.v.n;}
    return W.n}
  function wet(x,z,y){const W=WLG.regAt(x,z);if(!W)return false;const L=W.LV[W.cell(x,z)];return L===L&&y<L-.3}
  const inLand=(x,z)=>{const W=WLG.regAt(x,z);return!!W&&W.out(x,z)<-2&&hwyY(x,z)===null};
  function park(){try{for(const[x,z,h,id,c]of[[4880,-5530,.6,'jeep','#56603f'],[4872,-5524,.9,'suv','#8a8f86'],[580,-9240,0,'jeep','#b48c4e'],[4520,-4870,1.2,'jeep','#3f4c3a']])parked.push({x,z,h,id,col:c})}catch(e){}}
  function update(dt){try{grass();falls(dt)}catch(e){if(!update.e){update.e=1;console.error('wild',e)}}}
  return{update,name,wet,park,inLand,FALLS,SPL:REG[0].SPL,mesh:tMesh,meshes:tMeshes,trkTex,trkMat,nDirt,tG,tD,cD,cG,fbmT,grayC,normalFrom,wr,wrr,wpick,srgb,lin,cardGeo,grassMat,flowerTex,bladeTex,rockGeo,rMat,wood}
})();
window.__WILD=WILD;
