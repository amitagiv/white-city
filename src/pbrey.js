  // ---------------------------------------------------------------- v102 phase 2: photo-scanned CC0 PBR materials (Poly Haven) for Even Yehuda.
  // Colour + normal + roughness for the near plaster and Jerusalem-stone walls, the clay roof tiles (its displacement map also drives the
  // v100 roof relief), garden walls. Loaded after start; the procedural canvases stay until each set arrives. Each colour map is scaled so its
  // mean (linear) equals the old texture's mean, so the measured roof/wall vertex colours keep their tone.
  {const L=new THREE.TextureLoader(),AN=window.__MT0==='1'?4:Math.min(window.__LITE?4:8,renderer.capabilities.getMaxAnisotropy()),B=(window.__MODEL_BASE||'')+'tex/ey/';
    const meanOf=img=>{try{const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d');g.drawImage(img,0,0,32,32);const d=g.getImageData(0,0,32,32).data;const s=[0,0,0];
      const lin=v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)};for(let i=0;i<d.length;i+=4){s[0]+=lin(d[i]);s[1]+=lin(d[i+1]);s[2]+=lin(d[i+2])}const n=d.length/4;return[s[0]/n,s[1]/n,s[2]/n]}catch(e){return null}};
    const ld=(f,srgb)=>/^(asph4|paver4|gpav4|dirt4|curb4)_[cn]/.test(f)?__TX(f,srgb,1):/^roof3_(diff|nor)/.test(f)?__TX(f,srgb):new Promise(res=>L.load(B+f,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=AN;if(srgb)t.encoding=THREE.sRGBEncoding;res(t)},undefined,()=>res(null)));
    const apply=(m,name,o)=>{if(!m)return;o=o||{};Promise.all([ld(name+'_diff.jpg',true),o.nor===false?null:ld(name+'_nor.jpg'),o.rough===false?null:ld(name+'_rough.jpg')]).then(([d,n,r])=>{
      if(!d)return;const a=m.map&&m.map.image?meanOf(m.map.image):null,b=meanOf(d.image);
      if(a&&b){const k=[a[0]/b[0],a[1]/b[1],a[2]/b[2]],mx=Math.max(k[0],k[1],k[2]);if(mx>1.25){k[0]*=1.25/mx;k[1]*=1.25/mx;k[2]*=1.25/mx}m.color.setRGB(m.color.r*k[0],m.color.g*k[1],m.color.b*k[2])}if(o.lift)m.color.multiplyScalar(o.lift);
      m.map=d;if(n){m.normalMap=n;m.normalScale=new THREE.Vector2(o.ns||1,o.ns||1)}if(r){m.roughnessMap=r;m.roughness=o.rg||1}m.needsUpdate=true;if(o.then)o.then()})};
    // v117: the textures are a new procedural set (tools/tex/gen117.py, `<name>2_*`): skip-trowel stucco, Jerusalem stone courses with
    // chiselled pillow faces, barrel clay tiles; creamy colours, strong height/normal/AO.
    // v124: back to real photo scans (Poly Haven CC0, tools/tex/ph3_prep.py, `<name>3_*`), at their real size, colour means matched to the
    // v117 set they replace so the GovMap calibration holds; no softening: the surface is the photographed one (fine stucco, Jerusalem-stone
    // courses, red interlocking clay tiles, grey herringbone sidewalks with red bands, worn asphalt, composite wood slats, metal shutters).
    // v167: plaster and stone walls are the shared wall material (wallx.js), no maps of their own any more
    apply(N3.n_wd,'slat3',{ns:1});
    apply(MATS.roofT,'roof3',{ns:1.1,then:()=>{if(window.__EYRCN)__EYRCN(MATS.roofT,MATS.roofT.map.image,'roofT');if(window.__RELIEF&&__RELIEF.RU.roofT)ld('roof3_disp.jpg').then(t=>{if(t)__RELIEF.RU.roofT.value=t})}});
    {let n=0;const w=()=>{if(N3.shut)apply(N3.shut,'shut3',{ns:1});else if(n++<60)setTimeout(w,2000)};w()}
    // ---------------------------------------------------------------- v113: scanned ground set (Poly Haven CC0, tools/tex/ph2_prep.py): asphalt, red/grey
    // interlocking sidewalk pavers, grey I-pavers on footways and garden paths, dirt, kerbs, flat roofs. Colour + normal + roughness, and on PC the
    // scan's displacement drives the v100 parallax relief (pavers stand out of their joints). Asphalt and dirt are de-tiled: a second sample on a
    // rotated, shifted uv is blended in by a slow noise, plus a broad brightness drift, so a 3 m scan never repeats visibly on a long road.
    const ULT=window.__ULTRA;
    const DT=`float dtH(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float dtN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(dtH(i),dtH(i+vec2(1.,0.)),f.x),mix(dtH(i+vec2(0.,1.)),dtH(i+vec2(1.,1.)),f.x),f.y);}
const mat2 dtR=mat2(.8,-.6,.6,.8);`;
    const detile=(m,key,fq)=>{const ob=m.onBeforeCompile;m.customProgramCacheKey=()=>'dtl_'+key;m.onBeforeCompile=(sh,r)=>{if(ob)ob(sh,r);
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+DT)
      .replace('#include <map_fragment>',`vec2 dU2=dtR*vUv+vec2(.37,.71);float dB=smoothstep(.3,.7,dtN(vUv*${fq.toFixed(3)}));
 vec4 texelColor=mix(texture2D(map,vUv),texture2D(map,dU2),dB);texelColor=mapTexelToLinear(texelColor);diffuseColor*=texelColor;diffuseColor.rgb*=${key==='asph4'?`mix(.78,1.1,dtN(vUv*.62+3.1)*.55+dtN(vUv*.17+1.7)*.45)`:`mix(.9,1.07,dtN(vUv*${(fq*.27).toFixed(3)}+3.1))`};`)
      .replace('#include <roughnessmap_fragment>',THREE.ShaderChunk.roughnessmap_fragment.replace('vec4 texelRoughness = texture2D( roughnessMap, vUv );','vec4 texelRoughness = mix(texture2D( roughnessMap, vUv ),texture2D( roughnessMap, dU2 ),dB);'))
      .replace('#include <normal_fragment_maps>',THREE.ShaderChunk.normal_fragment_maps.replace('vec3 mapN = texture2D( normalMap, vUv ).xyz * 2.0 - 1.0;','vec3 mapN1=texture2D( normalMap, vUv ).xyz*2.-1.,mapN2=texture2D( normalMap, dU2 ).xyz*2.-1.;mapN2.xy=mapN2.xy*dtR;vec3 mapN=normalize(mix(mapN1,mapN2,dB));'))};m.needsUpdate=true};
    const soften=(m,key,k)=>{const ob=m.onBeforeCompile,ok=m.customProgramCacheKey;m.customProgramCacheKey=()=>(ok?ok.call(m):'')+'_sft'+k;m.onBeforeCompile=(sh,r)=>{if(ob)ob(sh,r);
      sh.fragmentShader=sh.fragmentShader.replace('#include <color_fragment>',`{vec3 sfM=mapTexelToLinear(texture2D(map,vUv,10.)).rgb*diffuse;diffuseColor.rgb=max(mix(sfM,diffuseColor.rgb,${k.toFixed(2)}),sfM*.3);}
#include <color_fragment>`)}};
    const set=(m,name,o)=>{if(!m)return;o=o||{};const L_=['diff',o.nor===false?0:'nor',o.rough===false?0:'rough',(o.relief&&window.__RELIEF&&!ULT)?'disp':0];
      const own=/4$/.test(name),sx=own&&o.big&&window.__SX171||'.jpg',KN={diff:'_c'+sx,nor:'_n'+sx,disp:'_d.jpg'};if(own)L_[2]=0;/* v171: our own set, tools/tex/own171.py */
      Promise.all(L_.map((k,i)=>k?ld(own?name+KN[k]:name+'_'+k+'.jpg',i===0):null)).then(([d,n,r,h])=>{if(!d)return;if(o.rep)d.repeat.set(o.rep,o.rep);
        if(o.keepTone&&m.map&&m.map.image){const a=meanOf(m.map.image),b=meanOf(d.image);if(a&&b){const k=[a[0]/b[0],a[1]/b[1],a[2]/b[2]];m.color.setRGB(m.color.r*k[0],m.color.g*k[1],m.color.b*k[2])}}
        m.map=d;if(n){m.normalMap=n;m.normalScale=new THREE.Vector2(o.ns||1,o.ns||1)}if(r){m.roughnessMap=r;m.roughness=o.rg||1}
        if(h){const RL=__RELIEF;if(RL.RU[o.relief])RL.RU[o.relief].value=h;else RL.relief(m,h,o.depth||.02,o.relief)}
        if(o.detile)detile(m,name,o.detile);if(o.soft)soften(m,name,o.soft);if(o.env!==undefined)m.envMapIntensity=o.env;if(o.then)o.then();if(o.cal)__EYCALREG(m,o.cal);m.needsUpdate=true})};
    set(MATS.asph,'asph4',{big:1,rep:2,cal:'asph',ns:1.25,rg:.9,detile:.115,env:.45,soft:1.55/* v172: over 1 = the single stones stand out more */});
    set(MATS.walk,'gpav4',{cal:'walk',ns:1,rg:.88,relief:'walk',depth:.012,env:.45});
    set(MATS.paver,'paver4',{big:1,cal:'paver',ns:1,rg:.88,relief:'paver',depth:.01,env:.4});
    set(MATS.gpath,'gpav4',{cal:'gpath',ns:1,rg:.88,relief:'gpath',depth:.012,env:.4});
    set(MATS.dirt,'dirt4',{ns:.9,rg:1,detile:.3,env:.25});
    set(MATS.curb,'curb4',{cal:'curb',nor:false,rough:false,keepTone:true});
    set(MATS.roofF,'roofc',{ns:.9,rg:1,keepTone:true,env:.35,then:()=>{if(window.__EYRCN)__EYRCN(MATS.roofF,MATS.roofF.map.image,'roofF')}});
    window.__PBREY=1}
