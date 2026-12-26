/* ---------- v155: wet surfaces ----------
   One shared uniform wcWX (window.__WETU) read by every built-in lit material: [0] = wet 0-1, light from the sky map (dark clouds dim it), time, rain; [1] = puddles, wind, how much the live sky replaces the sunny sky photo in reflections; [2],[3] = live sky colour at the horizon and overhead.
   Rain only reaches what stands under open sky: the raw height map in the shadow atlas (csm.js tile 3) says how high the roof above a point is.
   Wet things are darker and glossier, walls get running streaks, ground with the define WCPUD (streets, pavements, squares) fills with puddles in its low
   spots, with rings where drops land; on the PC picture those puddles write their shine into alpha so GLASS.ssr mirrors the street in them.
   Phones: one height test, no mirror pass, the sky's reflection only. */
const WET=(()=>{const LO=!!(window.__LITE||window.__MOB)&&!/[?&]pp\b/.test(location.search),U=new Float32Array(16);U[1]=1;const CH=THREE.ShaderChunk,HR2=224;
  for(const k of['standard','physical','phong','lambert','toon'])if(THREE.ShaderLib[k])THREE.ShaderLib[k].uniforms.wcWX={value:U};
  const G='defined( USE_SHADOWMAP ) && ! defined( WCIN )';
  // is the sky open above P? (shared with the rain drops, which pass their own samplers)
  const OPEN=(n,m,su)=>`float ${n}(vec3 P){if(${su}[1].w<.5)return 1.;vec2 u=vec2(P.x-${su}[1].x,${su}[1].y-P.z)/${HR2}.+.5;vec2 e=abs(u-.5);if(max(e.x,e.y)>.495)return 1.;float y=(1.-unpackRGBAToDepth(texture2D(${m},vec2(.5)+u*.25)))*300.+${su}[1].z;return 1.-smoothstep(.45,.95,y-P.y);}`;
  CH.shadowmap_pars_fragment='uniform vec4 wcWX[4];\nfloat wcPu=0.;\n'+CH.shadowmap_pars_fragment.replace(/#endif\s*$/,`
 #if NUM_DIR_LIGHT_SHADOWS > 0 && defined( STANDARD ) && ! defined( WCIN )
 ${OPEN('wcOp','directionalShadowMap[0]','wcSU')}
 float wcHt(vec3 P){if(wcSU[1].w<.5)return -99.;vec2 u=vec2(P.x-wcSU[1].x,wcSU[1].y-P.z)/224.+.5;vec2 e=abs(u-.5);if(max(e.x,e.y)>.495)return -99.;return (1.-unpackRGBAToDepth(texture2D(directionalShadowMap[0],vec2(.5)+u*.25)))*300.+wcSU[1].z-P.y;}
 float wcH2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float wcNz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(wcH2(i),wcH2(i+vec2(1.,0.)),f.x),mix(wcH2(i+vec2(0.,1.)),wcH2(i+vec2(1.,1.)),f.x),f.y);}
 vec2 wcRing(vec2 p,float t){vec2 i=floor(p),f=fract(p)-.5;float h=wcH2(i),c=fract(t+h),r;f-=(vec2(wcH2(i+7.3+floor(t+h)),wcH2(i+3.1+floor(t+h)))-.5)*.5;r=length(f)+.0001;float w=r-c*.34;return f/r*sin(w*75.)*exp(-abs(w)*34.)*(1.-c)*step(r,.48);}
 #endif
#endif
`);
  CH.lights_physical_fragment+=`
#if ${G}
#if NUM_DIR_LIGHT_SHADOWS > 0
 if(wcWX[0].x>.004){vec3 wP=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz,wN=(vec4(normal,0.)*viewMatrix).xyz;float up=smoothstep(.25,.8,wN.y);
  ${LO?'float op=wcOp(wP+wN*.55+vec3(0.,.1,0.));':'vec3 q0=wP+wN*.55+vec3(0.,.1,0.);vec4 h4=vec4(wcHt(q0+vec3(.3,0.,.12)),wcHt(q0+vec3(-.12,0.,.3)),wcHt(q0+vec3(-.3,0.,-.12)),wcHt(q0+vec3(.12,0.,-.3)));float op=dot(1.-smoothstep(vec4(.45),vec4(.95),h4),vec4(.25));'}
  float wt=wcWX[0].x*mix(up*.32,1.,op);
  #ifdef WCLEAF
  material.diffuseColor*=1.-.16*wt;material.specularRoughness=mix(material.specularRoughness,.42,wt*.7);
  #else
  float pore=smoothstep(.12,.5,material.specularRoughness)*(1.-metalnessFactor);
  float st=1.;if(up<.5){/* walls: soft damp patches, a few narrow runs seen only from close by, most on the side the wind blows at */float s=wcNz(vec2((wP.x+wP.z)*.45,wP.y*.3))*.7+wcNz(vec2((wP.x-wP.z)*1.1,wP.y*.55+3.))*.3,nr=1.-smoothstep(7.,24.,length(vViewPosition)),rn=smoothstep(.62,.8,wcNz(vec2((wP.x+wP.z)*4.1,wP.y*.22)));st=mix(.25,1.,smoothstep(.3,.75,s))*(.62+.38*clamp(.5+wN.x*.6,0.,1.))+rn*.35*nr;}
  wt*=mix(st,1.,up);
  #ifdef USE_SKINNING
  wt*=.7;
  #endif
  material.diffuseColor*=1.-wt*pore*mix(.17,.42,up);
  material.specularRoughness=mix(material.specularRoughness,min(material.specularRoughness,mix(.6,.34,up)),wt*pore);
  #ifdef WCPUD
  if(up>.5&&wcWX[1].x>.01){
   float n=wcNz(wP.xz*.31)*.55+wcNz(wP.xz*.93+7.)*.3+wcNz(wP.xz*3.1)*.15,lv=mix(.86,.46,wcWX[1].x);wcPu=smoothstep(lv,lv+.055,n)*op*smoothstep(.93,.995,wN.y*wN.y+.02);
   ${LO?'':`// water runs along the kerb: where the height map finds a kerb step next to this point
   vec4 kb=smoothstep(vec4(-.59),vec4(-.545),h4)*(1.-smoothstep(vec4(-.4),vec4(-.25),h4));float gu=max(max(kb.x,kb.y),max(kb.z,kb.w))*op*smoothstep(.12,.5,wcWX[1].x);vec2 gd=vec2(kb.x*.9-kb.y*.36-kb.z*.9+kb.w*.36,kb.x*.36+kb.y*.9-kb.z*.36-kb.w*.9);gd=normalize(vec2(-gd.y,gd.x)+1e-4);if(gd.x+gd.y<0.)gd=-gd;wcPu=max(wcPu,gu);`}
   float film=wt*smoothstep(lv-.32,lv,n)*op;
   material.diffuseColor*=mix(1.,.4,max(wcPu,film*.22));material.specularRoughness=mix(mix(material.specularRoughness,.17,film*.6),.055,wcPu);
   if(wcPu>.01||film>.2){vec3 f=vec3(0.,1.,0.);float ds=length(vViewPosition);
    if(wcWX[0].w>.03&&ds<${LO?14:26}.){vec2 r=wcRing(wP.xz*3.1,wcWX[0].z*1.5)${LO?'':'+wcRing(wP.xz*4.3+11.,wcWX[0].z*1.9)+wcRing(wP.zx*2.3+5.,wcWX[0].z*1.2)'};f.xz+=r*min(1.,wcWX[0].w*1.6+.25)*.34*(1.-smoothstep(${LO?'7.,14.':'12.,26.'},ds));}
    f.xz+=(vec2(wcNz(wP.xz*2.+wcWX[0].z*.9),wcNz(wP.zx*2.-wcWX[0].z*.8))-.5)*.02*wcWX[1].y;
    ${LO?'':'if(gu>.05){vec2 gp=vec2(dot(wP.xz,gd),dot(wP.xz,vec2(-gd.y,gd.x)));f.xz+=(vec2(wcNz(vec2(gp.x*3.-wcWX[0].z*3.4,gp.y*14.)),wcNz(vec2(gp.x*3.6-wcWX[0].z*4.1+5.,gp.y*17.)))-.5)*.34*gu;}'}
    normal=normalize(mix(normal,(viewMatrix*vec4(normalize(f),0.)).xyz,max(wcPu,film*.45)));}
   wcPu=max(wcPu,film*.4);
  }
  #endif
  #endif
 }
#endif
#endif
`;
  CH.lights_fragment_end=CH.lights_fragment_end.replace('irradiance*=wv;iblIrradiance*=wv;','irradiance*=wv;iblIrradiance*=wv*wcWX[0].y;').replace('radiance*=mix(1.,wv,.8);',`radiance*=mix(1.,wv,.8)*wcWX[0].y;
 #ifdef STANDARD
 if(wcWX[1].z+wcPu>.01){vec3 rf=inverseTransformDirection(reflect(-geometry.viewDir,geometry.normal),viewMatrix),sk=mix(wcWX[2].rgb,wcWX[3].rgb,smoothstep(0.,.55,rf.y))*mix(1.,wv,.6);float ei=1.;
  #ifdef USE_ENVMAP
  ei=envMapIntensity;
  #endif
  radiance=mix(radiance,sk*ei,wcWX[1].z*.9);radiance=mix(radiance,sk*.92,min(1.,wcPu*1.2));iblIrradiance=mix(iblIrradiance,vec3(dot(iblIrradiance,vec3(.3,.59,.11)))*vec3(.97,1.,1.04),wcWX[1].z*.85);}
 #endif`);if(!CH.lights_fragment_end.includes('wcWX[1].z'))console.warn('wet light hook');
  // v177: crowns, hedges and bushes are thousands of leaves in every direction: no white sheen over the whole shape at a flat angle (wet leaves still shine)
  CH.lights_fragment_end+='\n#if defined( STANDARD ) && ( defined( WCLEAF ) || defined( WCDULL ) )\n{float wcD=mix(.22,1.,1.-smoothstep(.5,.72,material.specularRoughness));reflectedLight.directSpecular*=wcD;reflectedLight.indirectSpecular*=wcD;}\n#endif\n';
  if(!LO)CH.dithering_fragment+='\n#ifdef WCPUD\nif(wcPu>.04)gl_FragColor.a=2.02+1.9*min(wcPu,1.);\n#endif\n';
  // streets and squares: call with any MeshStandardMaterial
  const add=m=>{if(m&&m.isMeshStandardMaterial&&!m.transparent&&!(m.defines&&'WCPUD'in m.defines)&&!window.__ULTRA){m.defines=Object.assign({},m.defines,{WCPUD:''});m.needsUpdate=true}return m};
  const A={U,add,OPEN,on:0,upd(){const W=WX,i=INTON;U[0]=i?0:W.wet;U[2]=game.time%600;U[3]=i?0:W.rain;U[4]=i?0:W.pud;U[5]=Math.min(1,W.wind/12);U[6]=i?0:Math.min(1,Math.max(smooth(.05,.45,W.dark),W.fog,W.dust*.8));const H=skyU.hor.value,T=skyU.top.value;U[8]=H.r;U[9]=H.g;U[10]=H.b;U[12]=T.r;U[13]=T.g;U[14]=T.b;A.on=!i&&W.pud>.03}};
  // weather over the light: called at the end of updateSky with the sun's height
  const c1=new THREE.Color(),GD=new THREE.Color('#a4adb4'),GT=new THREE.Color('#8b959e'),GN=new THREE.Color('#07090d'),DS=new THREE.Color('#b8884a'),DT=new THREE.Color('#97744a'),FG=new THREE.Color('#c9d0d2');
  A.light=e=>{const W=WX,D=W.dark,F=W.fog,S=W.dust,n=nightF,d=lerp(1,.3,clamp((.25-e)*3,0,1)),T=skyU.top.value,H=skyU.hor.value;const g=(k,day,am,m=1)=>{if(am<=0)return;c1.copy(day).multiplyScalar(d*m*(1-n)).add(_n.copy(GN).multiplyScalar(n));k.lerp(c1,am)};
    const a=smooth(0,.55,D);g(T,GT,a*.94,1-D*.42);g(H,GD,a*.92,1-D*.34);g(T,DT,S*.8);g(H,DS,S*.88);g(T,FG,F*.8,.92);g(H,FG,F*.9);
    const sk=(1-.994*smooth(.05,.5,D))*(1-.42*S)*(1-.82*F);skyU.sc.value.multiplyScalar(sk);sun.intensity*=sk;g(skyU.cl.value,GD,a*.8,1-D*.45);
    if(S>.01)sun.color.lerp(c1.set('#ffcf8c'),S*.6);
    hemi.intensity*=(1-.2*D)*(1+.12*F)+W.flash*2.2*(1-n*.3);if(D>.01)hemi.color.lerp(GD,D*.7);if(F>.01)hemi.color.lerp(FG,F*.85);if(S>.01){hemi.color.lerp(DS,S*.5)}U[1]=lerp(1,lerp(1,.42,D)*(1-.2*S)*(1-.1*F),1-n*.3)+W.flash*1.2;
    if(W.flash>.01){c1.set('#b9c8e8');T.lerp(c1,W.flash*.5);H.lerp(c1,W.flash*.6)}
    scene.fog.color.copy(H);const f=scene.fog,R=W.rain;const q=window.__FARV?__FARV.k:0,vd=lerp(Math.min(1,Q_.vd*1.02),1,q);f.near=lerp(lerp(lerp(f.near,Math.min(f.near,lerp(420,1700,q)),Math.min(1,R*1.2)),Math.min(f.near,lerp(260,700,q)),S),1,F);f.far*=vd;f.near*=vd;f.far=lerp(lerp(lerp(f.far,Math.min(lerp(1000,9000,q),f.far),Math.min(1,R)),Math.min(f.far,lerp(900,6000,q)),S*.95),145,F);
    skyU.uSt.value=Math.max(0,1-Math.max(W.cov*1.25-.25,R*4,F*2));skyU.uFg.value=Math.max(F*.97,S*.4,Math.min(.22,R*.2));if(!CLD.on)skyU.cvU.value=lerp(.86,.3,W.cov)};const _n=new THREE.Color();
  return window.__WETU=A})();
