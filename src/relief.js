  // ---------------------------------------------------------------- v100: relief on the near paving and roof tiles (PC). A height map drawn
  // with the same layout as each colour texture drives parallax occlusion mapping (12 steps, real depth in metres, fades by 32 m) and bends
  // the normal, so herringbone bricks, garden pavers and clay tiles stand out of their joints instead of being painted flat.
  if(!window.__MOB&&!window.__LITE&&!window.__ULTRA){
    const hc=()=>{const c=cvs(256),g=c.getContext('2d');return[c,g]};
    const bev=(g,x,y,w,h,v)=>{for(const[i,a]of[[0,.45],[1,.75],[2,.92],[3,1]]){if(w-2*i<=0||h-2*i<=0)break;const q=Math.round(v*a);g.fillStyle=`rgb(${q},${q},${q})`;g.fillRect(x+i,y+i,w-2*i,h-2*i)}};
    // herringbone sidewalk (same lattice as walkC)
    const HW=(()=>{const[c,g]=hc();g.fillStyle='#000';g.fillRect(0,0,256,256);const u=16,N=16,seen=new Set();
      for(let i=0;i<N;i++)for(let j=-4;j<8;j++)for(const[a,b,w,h]of[[i+4*j,i,2,1],[i+4*j+2,i-1,1,2]]){const ca=((a%N)+N)%N,cb=((b%N)+N)%N,k=ca+'_'+cb+'_'+w;if(seen.has(k))continue;seen.add(k);
        const v=215+Math.random()*40;for(const ox of[0,-256])for(const oy of[0,-256])bev(g,ca*u+ox+1,cb*u+oy+1,w*u-2,h*u-2,v)}return c})();
    // square garden pavers (paverC grid, 5 x 5)
    const HP=(()=>{const[c,g]=hc();g.fillStyle='#000';g.fillRect(0,0,256,256);for(let i=0;i<5;i++)for(let j=0;j<5;j++){const x0=Math.round(i*51.2),y0=Math.round(j*51.2),x1=Math.round((i+1)*51.2),y1=Math.round((j+1)*51.2);bev(g,x0+2,y0+2,x1-x0-3,y1-y0-3,225+Math.random()*30)}return c})();
    // clay tiles (roofTileC layout): each tile rises from its covered top to its rounded lower lip and is barrel-curved across
    const HT=(()=>{const[c,g]=hc();g.fillStyle='#1c1c1c';g.fillRect(0,0,256,256);
      for(let r=0;r<8;r++){const y=r*32;for(let k=-1;k<9;k++){const x=k*32+(r%2)*16;g.save();g.beginPath();g.moveTo(x+1,y);g.lineTo(x+31,y);g.quadraticCurveTo(x+32,y+30,x+16,y+31);g.quadraticCurveTo(x,y+30,x+1,y);g.clip();
        const gv=g.createLinearGradient(0,y,0,y+31);gv.addColorStop(0,'#3a3a3a');gv.addColorStop(.85,'#f4f4f4');gv.addColorStop(1,'#cfcfcf');g.fillStyle=gv;g.fillRect(x,y,32,32);
        const gh=g.createLinearGradient(x,0,x+32,0);gh.addColorStop(0,'rgba(0,0,0,.55)');gh.addColorStop(.5,'rgba(0,0,0,0)');gh.addColorStop(1,'rgba(0,0,0,.55)');g.fillStyle=gh;g.fillRect(x,y,32,32);g.restore()}}return c})();
    const mkH=c=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t};
    const RU={};const relief=(m,H,depth,key)=>{if(!m||!m.map)return;const U=RU[key]={value:H};const ob=m.onBeforeCompile;m.extensions=m.extensions||{};m.extensions.derivatives=true;
      if(m.bumpMap){m.bumpMap=null}
      m.customProgramCacheKey=()=>'relief_'+key;
      m.onBeforeCompile=(s,r)=>{if(ob)ob(s,r);s.uniforms.uRH=U;
        s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uRH;')
        .replace('#include <map_fragment>',`
 vec2 pUv=vUv;vec3 rT=vec3(1.,0.,0.),rB=vec3(0.,1.,0.);float rF=0.,rUpm=1.;
 {vec3 dp1=dFdx(-vViewPosition),dp2=dFdy(-vViewPosition);vec2 du1=dFdx(vUv),du2=dFdy(vUv);vec3 Nn=normalize(vNormal);
  vec3 p2=cross(dp2,Nn),p1=cross(Nn,dp1);rT=p2*du1.x+p1*du2.x;rB=p2*du1.y+p1*du2.y;float im=inversesqrt(max(max(dot(rT,rT),dot(rB,rB)),1e-12));rT*=im;rB*=im;
  rUpm=length(du1)/max(length(dp1),1e-6);
  float dist=length(vViewPosition);rF=1.-smoothstep(20.,32.,dist);
  if(rF>0.){vec3 V=normalize(vViewPosition);vec3 Vt=vec3(dot(V,rT),dot(V,rB),dot(V,Nn));
   const int NS=12;float ls=1./float(NS);vec2 dUv=Vt.xy/max(Vt.z,.22)*${depth.toFixed(4)}*rUpm*rF*ls;float lh=0.;vec2 cuv=vUv;float hm=1.-texture2D(uRH,cuv).r;
   for(int i=0;i<NS;i++){vec2 nuv=cuv-dUv;float nh=1.-texture2D(uRH,nuv).r,go=1.-step(hm,lh);cuv=mix(cuv,nuv,go);hm=mix(hm,nh,go);lh+=ls*go;}
   vec2 prv=cuv+dUv;float af=hm-lh,bf=(1.-texture2D(uRH,prv).r)-lh+ls;float w=af/(af-bf+1e-5);pUv=mix(cuv,prv,clamp(w,0.,1.));}}
 float rH=texture2D(uRH,pUv).r;
 vec4 texelColor=texture2D(map,pUv);texelColor=mapTexelToLinear(texelColor);diffuseColor*=texelColor;diffuseColor.rgb*=mix(1.,.8+.2*rH,rF);`)
        .replace('#include <roughnessmap_fragment>',THREE.ShaderChunk.roughnessmap_fragment.replace(/vUv/g,'pUv'))
        .replace('#include <normal_fragment_maps>',THREE.ShaderChunk.normal_fragment_maps.replace(/vUv/g,'pUv')+`
 if(rF>0.){float e=1./256.;float hx=texture2D(uRH,pUv+vec2(e,0.)).r-texture2D(uRH,pUv-vec2(e,0.)).r,hy=texture2D(uRH,pUv+vec2(0.,e)).r-texture2D(uRH,pUv-vec2(0.,e)).r;
  float k=${(depth*(m.normalMap?.3:1)).toFixed(4)}*rUpm*128.*rF;normal=normalize(normal-(rT*hx+rB*hy)*k*faceDirection);}`)};
      m.needsUpdate=true};
    relief(MATS.walk,mkH(HW),.014,'walk');relief(MATS.gpath,mkH(HP),.014,'gpath');relief(MATS.roofT,mkH(HT),.035,'roofT');
    window.__RELIEF={HW,HP,HT,RU,relief}}
