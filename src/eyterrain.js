  // ---------------------------------------------------------------- v113: the Even Yehuda ground from scanned CC0 layers (Poly Haven, tools/tex/ph2_prep.py).
  // The painted ground canvas (aerial classes + landuse, blurred) stays the colour guide; per pixel it decides how much lawn, dry grass, sand,
  // red soil and dark soil there is, and each layer's real scan adds its detail tinted to that colour (so the far view still matches the aerial
  // photo and neighbouring classes fade into each other, never a hard edge). Layer weights are height-blended with the scans' brightness
  // (grass blades / pebbles poke through instead of a cross-fade), the lawn is de-tiled with a rotated second sample, and the lawn / ground
  // normal maps light the relief by the sun. The worn bare patches (dmAt) take the soil scan, the Karaso hole still discards.
  // The shell-grass carpet takes the same lawn scan and mean, so blades and ground are one colour.
  if(!window.__ULTRA&&!window.__MIN){const TURFR=/[?&]gndhi/.test(location.search)?['20.','42.']:LITE||window.__MT0==='1'?['10.','21.']:window.__MOB?['13.','27.']:['20.','42.'];
    const TL=new THREE.ImageLoader(),B_=(window.__MODEL_BASE||'')+'tex/ey/',AN=window.__MT0==='1'?4:Math.min(window.__LITE?4:8,renderer.capabilities.getMaxAnisotropy());TL.setCrossOrigin&&TL.setCrossOrigin('anonymous');
    // __wcKeep before the first upload, or iOS would shrink the scan to 512 px
    const ld=(f,srgb)=>__TX(f,srgb,1);// one shared copy with the other towns (wallx.js)
    const mean=img=>{try{const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d');g.drawImage(img,0,0,32,32);const d=g.getImageData(0,0,32,32).data;const s=[0,0,0];
      const lin=v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)};for(let i=0;i<d.length;i+=4){s[0]+=lin(d[i]);s[1]+=lin(d[i+1]);s[2]+=lin(d[i+2])}const n=d.length/4;return new THREE.Vector3(s[0]/n,s[1]/n,s[2]/n)}catch(e){return new THREE.Vector3(.2,.2,.2)}};
    // v139: full-resolution scans, one file per real scan (tools/tex/ph4_prep.py): 2048 px on PC, 1024 on phones/tablets (they had 512). *_n = normal xy + height.
    // Near the camera (PC) the height map gives real relief: parallax occlusion, the sun's shadow of the clods and darker hollows.
    const HI=!window.__MOB&&!window.__LITE&&window.__WCQ!=='med'||/[?&]gndhi/.test(location.search),sx=HI?'2.jpg':'.jpg',LY=['lawn','dry','sand','red','soil'];
    Promise.all([...LY.map(k=>ld('hd/'+k+'_c'+sx,1)),...LY.map(k=>ld('hd/'+k+'_n'+(k==='sand'||k==='red'?'.jpg':sx)))]).then(T=>{
      if(T.some(t=>!t))return;const[tL,tY,tS,tR,tD,nL,nY,nS,nR,nD]=T,M=[tL,tY,tS,tR,tD].map(t=>mean(t.image));
      const U={tL:{value:tL},tY:{value:tY},tS:{value:tS},tR:{value:tR},tD:{value:tD},nL:{value:nL},nY:{value:nY},nS:{value:nS},nR:{value:nR},nD:{value:nD},mL:{value:M[0]},mY:{value:M[1]},mS:{value:M[2]},mR:{value:M[3]},mD:{value:M[4]}};
      terrMat.extensions=Object.assign(terrMat.extensions||{},{derivatives:true,shaderTextureLOD:true});terrMat.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.uniforms.tDet={value:detT};s.uniforms.tDM={value:DMT};
        s.uniforms.uSea=SEAS.U;s.uniforms.uGon=(window.__EYGON=window.__EYGON||{value:0});s.uniforms.uEYN=(window.__EYTN=window.__EYTN||{value:__EYCAL.tn.slice()});s.uniforms.uEYK=(window.__EYK=window.__EYK||{value:__EYCAL.terr.map(v=>new THREE.Vector3().fromArray(v))});s.uniforms.uKH=(window.__KHOLE=window.__KHOLE||{value:[0,1,2,3].map(()=>new THREE.Vector4(0,0,-1e9,0))});
        s.vertexShader='varying vec3 vEyW;\n'+s.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvEyW=(modelMatrix*vec4(transformed,1.0)).xyz;');
        s.fragmentShader=`uniform vec4 uKH[4];uniform vec3 uEYK[6];uniform float uEYN[6];uniform vec4 uSea;uniform float uGon;uniform sampler2D tDet,tDM,tL,tY,tS,tR,tD,nL,nY,nS,nR,nD;uniform vec3 mL,mY,mS,mR,mD;varying vec3 vEyW;vec2 tNrm=vec2(0.),gX,gY;float kK=0.;
const mat2 tRo=mat2(.8,-.6,.6,.8);
float tN(vec2 p){return texture2D(tDet,p).r;}
// a scan at its real size s (1/m); where kK goes to 1 a rotated copy takes over, so no repeat shows
vec4 eyS(sampler2D t,vec2 w,float s){vec4 a=vec4(0.);if(kK<.995)a=texture2DGradEXT(t,w*s,gX*s,gY*s);if(kK>.005){vec4 b=texture2DGradEXT(t,tRo*w*s+.41,tRo*gX*s,tRo*gY*s);a=mix(a,b,kK);}return a;}
vec3 eyN(sampler2D t,vec2 w,float s){vec3 a=vec3(0.);if(kK<.995){a=texture2DGradEXT(t,w*s,gX*s,gY*s).xyz;a.xy=a.xy*2.-1.;}if(kK>.005){vec3 b=texture2DGradEXT(t,tRo*w*s+.41,tRo*gX*s,tRo*gY*s).xyz;b.xy=(b.xy*2.-1.)*tRo;a=mix(a,b,kK);}return a;}
float eyHt(vec2 w,vec4 q,float d){float h=q.x*.5;if(q.y>.08)h+=q.y*eyN(nY,w,.5).z;if(q.z>.08)h+=q.z*(.3+.4*eyN(nS,w,.5556).z);if(q.w>.08)h+=q.w*eyN(nR,w,.5).z;if(d>.08)h+=d*eyN(nD,w,.33333).z;return h;}
float tLum(vec3 c){return dot(c,vec3(.3,.59,.11));}
float eyH(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float eyVN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(eyH(i),eyH(i+vec2(1.,0.)),f.x),mix(eyH(i+vec2(0.,1.)),eyH(i+vec2(1.,1.)),f.x),f.y)-.5;}
`+s.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(dot(uKH[0].xy,vEyW.xz)<uKH[0].z&&dot(uKH[1].xy,vEyW.xz)<uKH[1].z&&dot(uKH[2].xy,vEyW.xz)<uKH[2].z&&dot(uKH[3].xy,vEyW.xz)<uKH[3].z)discard;')
        .replace('#include <map_fragment>',`#include <map_fragment>
{vec3 base=diffuseColor.rgb;vec2 w=vEyW.xz;float camD=distance(cameraPosition,vEyW);float near=1.-smoothstep(90.,520.,camD)*.75;
 float mx=max(max(base.r,base.g),base.b),lb=tLum(base);
 float wG=smoothstep(1.0,1.13,base.g/max(max(base.r,base.b),1e-4));
 float wR=smoothstep(1.45,1.95,base.r/max(base.g,1e-4))*(1.-wG);
 float wY=smoothstep(.86,.66,base.b/max(base.g,1e-4))*(1.-wG-wR);
 // winter: after the rains everything wild is green (patchy at first), dry again in May
 float wSe=0.;{float gn=smoothstep(.0,.35,uSea.x*1.75-(tN(w*.013)*.6+tN(w*.061+.2)*.4)*.9+.1)*step(.01,uSea.x),q=wY*gn;vec3 wg=min(lb,.12)*vec3(.66,1.02,.24);wg=mix(wg,vec3(.42,.34,.03),uSea.z*.42*smoothstep(.48,.72,tN(w*.031+.7))*smoothstep(.3,.7,tN(w*.21)));base=mix(base,wg,max(q,gn*.55*(1.-wG-wR-wY)));wSe=q;wG+=q;wY-=q;lb=tLum(base);}
 // v172: a lawn is one even deep green, not patches of yellow and brown
 base=mix(base,vec3(.056,.098,.0155)*mix(.82,1.16,tN(w*.027+.6)),wG*.74);lb=tLum(base);
 float rest=max(0.,1.-wG-wR-wY),wS=rest*smoothstep(.16,.3,lb),wD=rest-wS;
 float dm=texture2D(tDM,w/23.).r*.6+texture2D(tDM,w.yx/61.+.37).r*.4,bare=smoothstep(.675,.71,dm)*wG,ring=smoothstep(.61,.68,dm)*wG;
 wD+=bare;wG-=bare;
 gX=dFdx(w);gY=dFdy(w);kK=smoothstep(.4,.6,tN(w*.021+.13));
 float fine=1.-smoothstep(10.,34.,camD),sh=0.;vec2 w0=w;
#ifdef EYPOM
 float pf=1.-smoothstep(9.,20.,camD);vec4 q4=vec4(wG,wY,wS,wR);float DP=(wY*.03+wS*.014+wR*.03+wD*.045)*pf;
 if(DP>.0015){vec3 V=normalize(cameraPosition-vEyW);vec2 st=V.xz/max(V.y,.2)*DP/14.;float y=1.,hp=1.,hc=eyHt(w,q4,wD);vec2 p=w;
  for(int i=0;i<14;i++){if(hc>=y)break;hp=hc;y-=1./14.;p-=st;hc=eyHt(p,q4,wD);}
  if(y<1.){float a=hc-y,b=y+1./14.-hp;p+=st*clamp(a/max(a+b,1e-4),0.,1.);}w=p;
  #if NUM_DIR_LIGHTS>0
  {vec3 Ls=inverseTransformDirection(directionalLights[0].direction,viewMatrix);if(Ls.y>.05){vec2 ls=Ls.xz/max(Ls.y,.3)*DP;float h0=eyHt(w,q4,wD);for(int i=1;i<=5;i++){float f=float(i)*.09;sh=max(sh,eyHt(w+ls*f,q4,wD)-h0-f);}sh=clamp(sh*3.,0.,1.)*pf;}}
  #endif
 }
#endif
 vec3 cL=vec3(0.),cY=vec3(0.),cS=vec3(0.),cR=vec3(0.),cD=vec3(0.),hnL=vec3(0.,0.,.4),hnY=hnL,hnS=hnL,hnR=hnL,hnD=hnL;
 if(wG>.01){cL=mapTexelToLinear(eyS(tL,w,.3984)).rgb;hnL=eyN(nL,w,.3984);}if(wY>.01){cY=mapTexelToLinear(eyS(tY,w,.5)).rgb;hnY=eyN(nY,w,.5);}
 if(wS>.01){cS=mapTexelToLinear(eyS(tS,w,.5556)).rgb;hnS=eyN(nS,w,.5556);}if(wR>.01){cR=mapTexelToLinear(eyS(tR,w,.5)).rgb;hnR=eyN(nR,w,.5);}
 if(wD>.01){cD=mapTexelToLinear(eyS(tD,w,.33333)).rgb;hnD=eyN(nD,w,.33333);}
 // height blend with the real heights: pebbles and blades of one layer poke through the next
 vec4 W4=vec4(wG*(.35+hnL.z*2.),wY*(.35+hnY.z*2.),wS*(.35+hnS.z*2.),wR*(.35+hnR.z*2.));float W5=wD*(.35+hnD.z*2.);
 vec4 Wq=max(W4-vec4(.05),0.);float Wq5=max(W5-.05,0.);float sw=Wq.x+Wq.y+Wq.z+Wq.w+Wq5;
 if(sw<1e-4){Wq=vec4(W4);Wq5=W5;sw=W4.x+W4.y+W4.z+W4.w+W5+1e-4;}Wq/=sw;Wq5/=sw;w=w0;
 tNrm=hnL.xy*Wq.x*.55+hnY.xy*Wq.y*.75+hnS.xy*Wq.z*.8+hnR.xy*Wq.w*.85+hnD.xy*Wq5*.85;float hh=hnL.z*Wq.x+hnY.z*Wq.y+hnS.z*Wq.z+hnR.z*Wq.w+hnD.z*Wq5;
 // each layer: tinted to the guide colour, with a third of the scan's own hue kept (scaled to the guide brightness)
 #define TLAY(c,m) mix(base*mix(vec3(1.),mix(vec3(1.),(c)/(m),.5+.62*fine),near),(c)*(lb/max(tLum(m),1e-4)),.16*near+.36*fine)
 vec3 col=(TLAY(cL,mL)*Wq.x*uEYK[1]+TLAY(cY,mY)*Wq.y*uEYK[2]+TLAY(cS,mS)*Wq.z*uEYK[3]+TLAY(cR,mR)*Wq.w*uEYK[4]+TLAY(cD,mD)*Wq5*uEYK[5])*mix(mix(mix(vec3(.84,.7,.6),vec3(.98,.66,.47),clamp(Wq5+Wq.w,0.,1.)*.85),vec3(.70,.86,.46),Wq.x),/* v171: the bare earth of the town is orange-red hamra (IMG_0620) */ mix(uEYK[0]*mix(vec3(1.),vec3(.76,.62,.92),Wq.x),vec3(.92,1.,.8),wSe),smoothstep(45.,260.,camD));   // the photo calibration (bluish haze) from the air, sunlit earth and grass up close
 col=mix(col,col*vec3(1.06,1.02,.88),ring*.35*(1.-bare));
 col*=mix(.96,1.04,tN(w*.043));
 col*=(1.+(hh-.42)*.55*fine)*(1.-.5*sh);
 {float na=Wq.x*uEYN[1]+Wq.y*uEYN[2]+Wq.z*uEYN[3]+Wq.w*uEYN[4]+Wq5*uEYN[5];vec2 fw=fwidth(w);float px=max(fw.x,fw.y);col*=max(.2,1.+na*(eyVN(w*.55)*.55*smoothstep(1.4,.5,px)+eyVN(tRo*w*1.3+7.1)*.45*smoothstep(.6,.2,px)+eyVN(w*3.1+3.3)*.3*smoothstep(.25,.08,px)));}
 col=mix(vec3(min(col.r,col.g*1.46+.005),col.g,clamp(col.b,col.g*.5,col.g*.7)),col,clamp(Wq.x+smoothstep(45.,160.,camD),0.,1.));/* no pink or blue fibres in dry earth */
 /* v177: under the modelled blades (turf.js) the ground is dark thatch */col*=mix(1.,.55,uGon*Wq.x*(1.-smoothstep(${TURFR[0]},${TURFR[1]},camD)));
 diffuseColor.rgb=col;}`)
        .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
{float wcDry=mix(.2,1.,1.-smoothstep(.5,.75,material.specularRoughness));reflectedLight.directSpecular*=wcDry;reflectedLight.indirectSpecular*=wcDry;} // v177: dry earth and grass have no white sheen at a flat angle`)
        .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{float k=1.-smoothstep(30.,160.,distance(cameraPosition,vEyW));if(k>0.){vec3 Tv=(viewMatrix*vec4(1.,0.,0.,0.)).xyz,Bv=(viewMatrix*vec4(0.,0.,1.,0.)).xyz;
 normal=normalize(normal+(Tv*tNrm.x+Bv*tNrm.y)*k);}}   // GL normals, v up = +z (the old code had the z axis flipped)`)};
      terrMat.customProgramCacheKey=()=>'eyterr177'+(HI?'p':'');if(HI)terrMat.defines=Object.assign(terrMat.defines||{},{EYPOM:1});terrMat.needsUpdate=true;
      
      window.__EYTER=U;if(window.__TURFREL)__TURFREL(terrMat)})}
