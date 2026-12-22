/* ---------- v110: every character is a different person (PHY).
   Each human gets its own physique and appearance, made once from a seed and kept on the human object:
   - anatomy: height, build (thin / average / athletic / heavy / stocky), shoulder width, chest/belly depth, hip + leg thickness, head shape;
     applied as bone scales on the pooled Rocketbox skeleton every frame (hips, spine, chest, head), feet stay on the ground (the root is at the feet).
   - appearance: skin tone, hair colour, a top and a bottom clothing colour from realistic palettes. Applied in the avatar shaders: skin pixels
     (hue/saturation test on the photo texture) take the tone, cloth pixels are re-coloured with their folds kept, split at the waist by the
     bind-pose height of the vertex; hair (the alpha hair cards) is re-coloured. Every pool slot has its own material clones (same programs), so
     the uniforms change per person.
   Police/security keep their uniforms; the player keeps the chosen outfit with a fixed athletic build. */
const PHY=(()=>{
  const lin=h=>{const c=new THREE.Color(h);c.convertSRGBToLinear();return c};
  const TOPS=['#1c2433','#f2f0ea','#2b2b2d','#7b1f2a','#3f5f3a','#c9b48a','#5b6f8f','#b8452f','#e7d9b5','#3a6f8f','#8a8f94','#d9a43b','#6a4a7a','#20405f','#e5e5e0','#9c2f45','#4c5a3a','#c7c9cc','#2f6f6a','#f0c9b0','#101012','#d05b2a'],
    BOTS=['#2c3e5c','#1c2a44','#3a4a66','#151518','#55585c','#8b7a5a','#c2b08a','#3e3a33','#6b6f74','#24324f','#4a3b2c','#e8e4da'],
    HAIR=['#0d0b0a','#1a1310','#2a1d15','#3b2a1d','#5a3f28','#7a5534','#a8814f','#c9a86b','#6e2f1b','#9a9a98','#c8c8c4'],
    SKIN=[[1.10,1.05,1.00],[1.04,.98,.92],[.98,.91,.83],[.90,.80,.70],[.80,.68,.57],[.66,.54,.45],[.52,.41,.34]],SKW=[.12,.22,.24,.18,.12,.08,.04];
  const BUILD=[ // p, belly, shoulders, depth, hips/legs, height bias
    {n:'thin',p:.2,g:.88,s:.92,d:.9,w:.92,h:1.02},{n:'avg',p:.34,g:1,s:1,d:1,w:1,h:1},{n:'ath',p:.2,g:.97,s:1.09,d:1.04,w:1.03,h:1.01},
    {n:'heavy',p:.16,g:1.34,s:1.07,d:1.26,w:1.14,h:.99},{n:'stocky',p:.1,g:1.1,s:1.1,d:1.08,w:1.08,h:.96}];
  const rng=s=>()=>{s=(s*16807+11)%2147483647;return s/2147483647};
  const wpick=(r,W)=>{let t=r(),i=0;for(;i<W.length-1;i++){t-=W[i];if(t<0)break}return i};
  const gauss=r=>(r()+r()+r()-1.5)/1.5;
  let seedN=1;
  function of(h,look){if(h._phy)return h._phy;
    const L=LOOKS[look.g],sex=L&&L.def&&L.def.sex,cop=LK.cop.includes(look.g),me=LK.player.includes(look.g);
    const r=rng(((h.sd||0)*7919+(seedN++)*104729)%2147483646+1);
    let B=BUILD[0];{let t=r();for(const b of BUILD){t-=b.p;if(t<0){B=b;break}}}
    const CH=me&&window.__WCCH||{};if(me)B=BUILD.find(b=>b.n===(CH.b||'ath'))||BUILD[2];if(cop&&B.n==='thin')B=BUILD[1];
    const j=k=>1+gauss(r)*k;
    const P={b:B.n,hgt:me?1:Math.max(.9,Math.min(1.1,B.h*j(.045)*(sex==='f'?.985:1))),g:B.g*j(.03),s:B.s*j(.025)*(sex==='f'?.95:1),d:B.d*j(.03),w:B.w*j(.025)*(sex==='f'?1.05:1),
      hx:j(.03),hy:j(.025),hz:j(.03)};
    if(sex==='f'){P.g=Math.min(P.g,1.18)}
    const sk=me?(CH.skn!=null&&SKIN[+CH.skn]?SKIN[+CH.skn]:[1,1,1]):SKIN[wpick(r,SKW)];P.skin=new THREE.Vector3(sk[0],sk[1],sk[2]);P.skin2=me?P.skin:new THREE.Vector3().copy(P.skin).multiplyScalar(0).addScalar(.9+r()*.16);P.dye=me||r()<.7;P.dyeH=me||r()<.6;   // v140 people have their own skin tone and outfit: only a light variation, 7 of 10 get other colours
    
    const top=lin(me&&CH.tp||TOPS[Math.floor(r()*TOPS.length)]),bot=lin(me&&CH.bt||BOTS[Math.floor(r()*BOTS.length)]);const dress=sex==='f'&&r()<.2;
    const amt=me||cop?0:.78+r()*.14;P.top=new THREE.Vector4(top.r,top.g,top.b,me?(CH.tp?.86:0):amt);P.bot=dress&&!me?P.top.clone():new THREE.Vector4(bot.r,bot.g,bot.b,me?(CH.bt?.86:0):amt);
    const old=r()<.12,hc=lin(old?HAIR[9+Math.floor(r()*2)]:HAIR[Math.floor(r()*(sex==='f'?9:7))]);const hc2=me&&CH.hr?lin(CH.hr):hc;P.hair=new THREE.Vector4(hc2.r,hc2.g,hc2.b,me?(CH.hr?.85:0):.85);
    return h._phy=P}
  const GL_COMMON=`uniform vec3 uSkin;uniform vec4 uTop;uniform vec4 uBot;uniform vec4 uHair;uniform vec4 uMH;varying float vBY;float phCl=0.;
vec3 phyHSV(vec3 c){vec4 K=vec4(0.,-1./3.,2./3.,-1.);vec4 p=mix(vec4(c.bg,K.wz),vec4(c.gb,K.xy),step(c.b,c.g));vec4 q=mix(vec4(p.xyw,c.r),vec4(c.r,p.yzx),step(p.x,c.r));float d=q.x-min(q.w,q.y);return vec3(abs(q.z+(q.w-q.y)/(6.*d+1e-6)),d/(q.x+1e-6),q.x);}
`;
  const SKINF=`{vec3 phS=pow(max(diffuseColor.rgb,vec3(0.)),vec3(.4545));vec3 hv=phyHSV(phS);float hu=hv.x<.5?hv.x:hv.x-1.;
 float phK=smoothstep(-.05,-.005,hu)*(1.-smoothstep(.1,.15,hu))*smoothstep(.12,.22,hv.y)*(1.-smoothstep(.72,.82,hv.y))*smoothstep(.12,.28,hv.z);
 #ifdef PHYCLOTH
 phK*=1.-uMH.w;
#endif
 diffuseColor.rgb*=mix(vec3(1.),uSkin,phK);
#ifdef PHYCLOTH
 float l=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));float pt=floor(vUv.x+.0005),mh=uMH.w;vec4 T=mix(uBot,uTop,mix(smoothstep(.93,1.03,vBY),step(pt,1.5),mh));T.a*=mix(1.,step(.5,pt),mh);float tl=max(dot(T.rgb,vec3(.2126,.7152,.0722)),.02);
 vec3 cz=clamp(T.rgb*mix(clamp(.38+.62*pow(l/.16,.7),0.,1.7),clamp(pow(l/(pt>1.5?uMH.y:uMH.x),.8),0.,2.),mh),0.,1.);diffuseColor.rgb=mix(diffuseColor.rgb,cz,(1.-phK)*T.a*mix(smoothstep(.07,.15,vBY),1.,mh));
 phCl=(1.-phK)*smoothstep(.07,.15,vBY);
#endif
}`;
  const HAIRF=`{float l=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));vec3 cz=clamp(uHair.rgb*mix(clamp(.35+.65*pow(l/.12,.75),0.,1.8),clamp(pow(l/uMH.z,.75),0.,2.2),uMH.w),0.,1.);diffuseColor.rgb=mix(diffuseColor.rgb,cz,uHair.a);}`;

  // v115: clothes read as real fabric instead of paint: a fine knit/twill bump from the uv (fades out where it would alias), cloth roughness and a soft sheen at grazing angles
  const FABN=`#ifdef PHYCLOTH
{float fq=520.;vec2 fu=vUv*fq;float tw=sin(fu.x*6.2832+fu.y*3.1416)*.5+.5,kn=sin(fu.y*6.2832)*.5+.5;float h=mix(tw,kn,step(1.02,vBY))*.6+.4*sin(fu.x*2.1+fu.y*1.3);
 float fw=fwidth(fu.x)+fwidth(fu.y);vec2 dH=vec2(dFdx(h),dFdy(h))*(phCl*(1.-smoothstep(.35,.9,fw))*.00045);
 vec3 sX=dFdx(-vViewPosition),sY=dFdy(-vViewPosition),R1=cross(sY,normal),R2=cross(normal,sX);float fD=dot(sX,R1);normal=normalize(abs(fD)*normal-sign(fD)*(dH.x*R1+dH.y*R2));}
#endif`;
  const FABR=`#ifdef PHYCLOTH
roughnessFactor=mix(roughnessFactor,max(roughnessFactor,.86),phCl);
#endif`;
  const FABS=`#ifdef PHYCLOTH
{float sv=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);reflectedLight.indirectDiffuse+=diffuseColor.rgb*pow(sv,3.)*.35*phCl;}
#endif`;
  function cloneMat(m0,kind){const c=m0.clone(),ob=m0.onBeforeCompile,key=m0.customProgramCacheKey?m0.customProgramCacheKey():'';
    const U={uSkin:{value:new THREE.Vector3(1,1,1)},uTop:{value:new THREE.Vector4(0,0,0,0)},uBot:{value:new THREE.Vector4(0,0,0,0)},uHair:{value:new THREE.Vector4(0,0,0,0)},uMH:{value:new THREE.Vector4(.1,.1,.1,0)}};c.userData.U=U;c.userData.phy=kind;
    c.onBeforeCompile=(sh,r)=>{if(ob)ob.call(m0,sh,r);Object.assign(sh.uniforms,U);
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying float vBY;').replace('#include <begin_vertex>','#include <begin_vertex>\nvBY=position.y;');
      sh.fragmentShader=(kind==='body'?'#define PHYCLOTH\n':'')+sh.fragmentShader.replace('#include <common>','#include <common>\n'+GL_COMMON).replace('#include <map_fragment>','#include <map_fragment>\n'+(kind==='hair'?HAIRF:SKINF));
      if(kind==='body'&&window.__MT0!=='1'&&!window.__ULTRA&&/vViewPosition/.test(sh.fragmentShader)&&sh.fragmentShader.includes('#include <normal_fragment_maps>')){sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+FABN).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+FABR).replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+FABS)}};
    if(kind==='body')c.extensions=Object.assign({},c.extensions||{},{derivatives:true});
    c.customProgramCacheKey=()=>key+'|phy'+kind+'|fab140';return c}
  const kindOf=m=>{const k=m.customProgramCacheKey?m.customProgramCacheKey():'';return k==='rbskinh'?'head':k==='rbskin2'?'body':k==='rbhair'?'hair':null};
  function mats(o,A){const M=o._pm||(o._pm=new Map());let a=M.get(A);if(!a){a=A.mats.map(m=>{const k=kindOf(m);return k?cloneMat(m,k):m});M.set(A,a)}o._pa=a;return a}
  function apply(o,h,look,A){const b=o.b;
    if(!A){b[0].scale.set(1,1,1);b[1].scale.set(1,1,1);b[2].scale.set(1,1,1);return 1}
    const P=of(h,look),mh=A.mh,q=v=>mh?1+(v-1)*.45:v,Pw=q(P.w),Pg=q(P.g),Ps=q(P.s),Pd=q(P.d);b[0].scale.set(Pw,1,Pw);b[1].scale.set(Pg/Pw,1,Pg/Pw);b[2].scale.set(Ps/Pg,1,Pd/Pg);
    const hs=b[3].scale.x;b[3].scale.set(hs*P.hx/Ps,hs*P.hy,hs*P.hz/Pd);
    if(o._pa)for(const m of o._pa){const U=m.userData&&m.userData.U;if(!U)continue;U.uSkin.value.copy(mh?P.skin2:P.skin);U.uTop.value.copy(P.top);U.uBot.value.copy(P.bot);U.uHair.value.copy(P.hair);if(mh){U.uMH.value.set(mh[0],mh[1],mh[2],1);if(!P.dye)U.uTop.value.w=U.uBot.value.w=0;if(!P.dyeH||/^C/.test(A.n))U.uHair.value.w=0}else U.uMH.value.w=0}
    return P.hgt}
  const api={of,mats,apply,BUILD,SKIN,HAIR,TOPS,BOTS};window.__PHY=api;return api})();
