/* ---------- v183: nothing is one flat colour any more (SURFX, window.__SURFX) ----------
   Most small things (car paint, trim, rims, poles, bins, frames, boxes, handles) had a colour and no picture. One shared picture (tools/tex/wear183.py: moulded
   grain, dust blotches, scratches, dried drops) is laid over them in the object's own metres, so it needs no uv, never stretches and moves with the object.
   Every built-in lit material understands the define WCSX:
     1 = anything plain (metal, plastic, paint: decided by its metalness and roughness)   2 = car paint   3 = car trim, rubber, rims   4 = car glass   5 = cabin
   SURFX.on(material, kind, {d: dirt 0-1, s: size}). scan() finds plain materials by itself and leaves alone what already has a picture or its own surface shader. */
const SURFX=(()=>{const OFF=/[?&]nosx\b/.test(location.search)||!!window.__ULTRA&&!/[?&]sx\b/.test(location.search),LO=!!(window.__LITE||window.__MOB)&&!/[?&]pp\b/.test(location.search),CH=THREE.ShaderChunk;
  // one picture for all of them, known to every standard material as a built-in uniform (clone() hands back the same one); only materials with the define read it
  const c0=document.createElement('canvas');c0.width=c0.height=4;{const g=c0.getContext('2d');g.fillStyle='#808080';g.fillRect(0,0,4,4)}
  const T=new THREE.Texture(c0);T.clone=function(){return this};T.wrapS=T.wrapT=THREE.RepeatWrapping;T.minFilter=THREE.LinearMipmapLinearFilter;T.anisotropy=LO?2:8;T.needsUpdate=true;
  for(const k of['standard','physical'])THREE.ShaderLib[k].uniforms.wcSX={value:T};
  if(!OFF){const i=new Image();i.crossOrigin='anonymous';i.onload=()=>{T.image=i;T.needsUpdate=true};i.src=(window.__MODEL_BASE||'')+'tex/ey/wear.webp'}
  for(const K of['MeshStandardMaterial','MeshPhysicalMaterial']){const p=THREE[K].prototype,c=p.copy;p.copy=function(s){c.call(this,s);const d=s.defines;if(d&&d.WCSX)Object.assign(this.defines,{WCSX:d.WCSX,SXS:d.SXS});return this}}
  // o.off = where the mesh sits in the car (its node's own shift), so that height above the road is right
  const on=(m,k,o)=>{if(OFF||!m||!m.isMeshStandardMaterial||m.defines&&m.defines.WCSX)return m;o=o||{};m.defines=Object.assign(m.defines||{},{WCSX:k,SXS:(+(o.s||1)).toFixed(2)});if(k>1){const v={value:new THREE.Vector4(o.off?o.off.x:0,o.off?o.off.y:0,o.off?o.off.z:0,o.d===undefined?.5:+o.d)/* w = how dirty: a number and not a define, or every car colour would be a shader of its own */},ob=m.onBeforeCompile,own=Object.prototype.hasOwnProperty.call(m,'customProgramCacheKey'),ok=m.customProgramCacheKey,has=Object.prototype.hasOwnProperty.call(m,'onBeforeCompile');
      m.onBeforeCompile=function(sh,r){if(has)ob.call(this,sh,r);sh.uniforms.uSXo=v};m.customProgramCacheKey=function(){return(own?ok.call(this):has?ob.toString():'')+'|sx'+k}}
    m.needsUpdate=true;return m};
  // the object's own metres: scale kept, copies of one prop start at another place of the picture
  CH.common+='\n#ifdef WCSX\nvarying vec3 vSX;\n#if WCSX > 1\nuniform vec4 uSXo;\n#define SXD uSXo.w\n#else\n#define SXD .5\n#endif\n#endif\n';
  CH.begin_vertex+=`
#ifdef WCSX
 vSX=position*vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));
 #if WCSX > 1
 vSX+=uSXo.xyz;
 #endif
 #ifdef USE_INSTANCING
 vSX*=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vSX.xz+=fract(instanceMatrix[3].xz*.137)*9.;
 #endif
#endif`;
  CH.map_pars_fragment+=`
#ifdef WCSX
#if WCSX > 1 || ( ! defined( USE_MAP ) && ! defined( USE_NORMALMAP ) && ! defined( USE_BUMPMAP ) )
#define SXON
uniform sampler2D wcSX;
float sxF=0.,sxR=0.,sxH=0.,sxM=0.,sxDu=0.;vec3 sxN;
vec4 sxT(vec3 p){${LO?'return texture2D(wcSX,abs(sxN.y)>.6?p.xz:abs(sxN.x)>abs(sxN.z)?p.zy:p.xy);':'vec3 w=pow(abs(sxN),vec3(5.));w/=w.x+w.y+w.z;return texture2D(wcSX,p.zy)*w.x+texture2D(wcSX,p.xz)*w.y+texture2D(wcSX,p.xy)*w.z;'}}
#endif
#endif`;
  CH.color_fragment+=`
#ifdef SXON
{float sd=length(vViewPosition);sxF=1.-smoothstep(${LO?'14.,34.':'26.,70.'},sd);
 if(sxF>.002){vec3 q0=cross(dFdx(vSX),dFdy(vSX));sxN=q0/max(length(q0),1e-12);float up=abs(sxN.y),nr=1.-smoothstep(${LO?'2.,7.':'4.,14.'},sd);
 #ifdef WCIN
 sxF*=.14;nr*=.3;// furniture inside a home is clean
 #endif
 vec3 P=vSX/SXS;vec4 a=sxT(P*.9);float b=a.g-.5,wet=0.;
 #if WCSX == 2
  // paint: road dust low down and behind the wheels, a film on roof and bonnet, dried drops, hairlines that show in the light
  float y=vSX.y,hi=smoothstep(.55,.9,up)*step(.5,y),lo=1.-smoothstep(.14,.74,y+b*.12);vec4 c=sxT(P*2.3+.37);
  float st=texture2D(wcSX,vec2((vSX.x+vSX.z)*1.7,y*.16)).g-.5;
  float fine=sxT(P*3.1+.6).g-.5;
  sxDu=SXD*clamp(lo*lo*(.50+b*.35+fine*.35)+lo*smoothstep(.62,.95,c.a)*.55+hi*(.07+b*.07+fine*.09)+(1.-hi)*max(0.,st)*.10+max(0.,c.a-.5)*(hi*.42+.10),0.,.7);
  diffuseColor.rgb=mix(diffuseColor.rgb*(1.+b*.05),vec3(.34,.30,.245),sxDu*sxF);
  sxR=sxDu*.5+(c.b-.5)*.08+b*.03;sxH=(c.b-.5)*.00011+(c.r-.5)*.00004+max(0.,c.a-.5)*.00012*hi;
 #elif WCSX == 4
  float y=vSX.y,e=texture2D(wcSX,vec2((vSX.x+vSX.z)*1.3,y*.2)).g-.5;vec4 c=sxT(P*2.1+.21);
  sxDu=SXD*clamp(.10+b*.22+max(0.,e)*.25+max(0.,c.a-.5)*.55,0.,.5);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.34,.30),sxDu*sxF);diffuseColor.a=clamp(diffuseColor.a+sxDu*.5*sxF,0.,1.);sxR=sxDu*.5;
 #elif WCSX == 5
  vec4 c=sxT(P*4.);diffuseColor.rgb*=1.+((c.r-.5)*.34*nr+b*.18)*sxF;sxH=(c.r-.5)*.0006;sxR=(c.r-.5)*-.2+b*.15;
 #else
  bool me=metalness>.35;vec4 c=sxT(P*(me?1.9:4.6)+.13);
  float st=(texture2D(wcSX,vec2((vSX.x+vSX.z)*1.45,vSX.y*.13)).g-.5)*(1.-up);
  if(me){diffuseColor.rgb*=1.+(b*.28+st*.32+(c.b-.5)*.36*nr)*sxF;sxR=b*.26+(c.b-.5)*.22;sxH=(c.b-.5)*.00016+(c.g-.5)*.0002;}
  else{vec4 h=sxT(P*2.3+.4);float ch=0.;
  #if WCSX == 1
  ch=smoothstep(.80,.93,h.g)*smoothstep(.45,.7,c.g);
  #endif
  diffuseColor.rgb*=1.+(b*.30+st*.42+(h.g-.5)*.16+(c.r-.5)*.30*nr+(h.b-.5)*.30*nr)*sxF;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.45+vec3(.035,.026,.018),ch*.75*sxF);sxR=b*.22-(c.r-.5)*.12+ch*.25;sxH=(c.r-.5)*.00055-ch*.0005+(h.b-.5)*-.0002;}
  #if WCSX == 3
  float lo=1.-smoothstep(.1,.72,vSX.y+b*.12);sxDu=SXD*clamp(lo*lo*(.42+b*.4)+max(0.,b)*.12*up,0.,.7);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.262,.21),sxDu*sxF);sxR+=sxDu*.4;
  #else
  // dust settles on flat tops, dirt gathers in patches
  float du=smoothstep(.75,.95,up)*clamp(.12+b*.5,0.,.4)*SXD*2.;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.333)))*.5+vec3(.17,.155,.13),du*sxF);
  #endif
 #endif
 sxH*=nr;}
}
#endif`;
  CH.roughnessmap_fragment+=`
#ifdef SXON
 roughnessFactor=clamp(roughnessFactor+sxR*sxF,.03,1.);
#endif`;
  const BUMP=(n,k)=>`{vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition),r1x=cross(py,${n}),r2x=cross(${n},px);float dt=dot(px,r1x),hx=dFdx(sxH),hy=dFdy(sxH);if(abs(dt)>1e-12){vec3 g=(r1x*hx+r2x*hy)*sign(dt)*${k};${n}=normalize(abs(dt)*${n}-g);}}`;
  CH.normal_fragment_maps+=`
#ifdef SXON
 if(sxF>.002)${BUMP('normal','1.')}
#endif`;
  CH.clearcoat_normal_fragment_maps+=`
#if defined( SXON ) && defined( CLEARCOAT )
 if(sxF>.002)${BUMP('clearcoatNormal','.6')}
#endif`;
  CH.lights_physical_fragment+=`
#if defined( SXON ) && defined( CLEARCOAT )
 material.clearcoat*=1.-min(.85,sxDu*1.25)*sxF;material.clearcoatRoughness=clamp(material.clearcoatRoughness+(sxDu*.35+max(0.,sxR)*.12)*sxF,.02,.7);
#endif`;
  // plain materials of the whole game: no picture, no own shader, not see-through, not glowing
  let n=0;const seen=new WeakSet();const plain=m=>m&&m.isMeshStandardMaterial&&!m.map&&!m.normalMap&&!m.bumpMap&&!m.roughnessMap&&!m.alphaMap&&!m.transparent&&!m.skinning&&!m.userData.noTD&&!m.userData.nosx&&!m.userData.wcAO&&
    !Object.prototype.hasOwnProperty.call(m,'onBeforeCompile')&&!(m.emissive&&(m.emissive.r+m.emissive.g+m.emissive.b)>.05&&m.emissiveIntensity>.05);
  const look=o=>{const L=o.material;if(!L)return;for(const m of Array.isArray(L)?L:[L]){if(seen.has(m))continue;seen.add(m);if(plain(m)){on(m,1);n++}}};
  let t=0,q=null,i=0;const frame=dt=>{if(OFF)return;if(q){const e=Math.min(q.length,i+400);for(;i<e;i++)if(q[i].isMesh)look(q[i]);if(i>=q.length)q=null;return}t-=dt;if(t>0)return;t=1.5;q=[];i=0;scene.traverse(o=>{if(o.isMesh)q.push(o)})};
  const R={on,look,frame,scan:()=>{if(!OFF)scene.traverse(o=>{if(o.isMesh)look(o)})},T,get n(){return n},OFF};window.__SURFX=R;return R})();
