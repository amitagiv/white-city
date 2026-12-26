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
    const P={b:B.n,hgt:me?.985:Math.max(.86,Math.min(1.1,B.h*j(.045)*(sex==='f'?.947:1)))/* v151: women 1.62 m on average, men 1.76 (barefoot) */,g:B.g*j(.03),s:B.s*j(.025)*(sex==='f'?.95:1),d:B.d*j(.03),w:B.w*j(.025)*(sex==='f'?1.05:1),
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
  // v181: the weave in real millimetres, laid out on the body itself (vBP), by the kind of fabric of each garment (uFab: 1 jersey 2 fleece/knit 3 twill, denim 4 plain weave 5 linen 6 pique); fades out before it could shimmer
  const FABN=`#ifdef PHYCLOTH
if(phCl>.02){float wvk=floor(vUv.x+.0005)>1.5?uFab.y:uFab.x;vec3 wvn=abs(cross(dFdx(vBP),dFdy(vBP)));wvn/=wvn.x+wvn.y+wvn.z+1e-12;float wvp=wvk>1.5&&wvk<2.5?2.6:wvk>4.5?1.9:wvk<1.5?1.15:1.45,wvf=1.-smoothstep(.16,.50,length(fwidth(vBP))*1000./wvp);
 if(wvk>.5&&wvf>.01){vec3 wvq=vBP*1000./wvp;float wvh=mix(mix(wvH(wvq.zy,wvk),wvH(wvq.xy,wvk),smoothstep(.38,.62,wvn.z/(wvn.x+wvn.z+1e-5))),wvH(wvq.xz,wvk),smoothstep(.5,.75,wvn.y));
 diffuseColor.rgb*=1.+(wvh-.55)*wvf*phCl*(wvk>2.5&&wvk<3.5?.24:.12);vec2 dH=vec2(dFdx(wvh),dFdy(wvh))*(phCl*wvf*wvp*(wvk>2.5&&wvk<3.5?.00016:.00011));
 vec3 sX=dFdx(-vViewPosition),sY=dFdy(-vViewPosition),R1=cross(sY,normal),R2=cross(normal,sX);float fD=dot(sX,R1);normal=normalize(abs(fD)*normal-sign(fD)*(dH.x*R1+dH.y*R2));}}
#endif`;
  const FABH=`uniform vec2 uFab;
#ifdef PHYCLOTH
float wvH(vec2 p,float k){vec2 i=floor(p),f=fract(p);float r=fract(sin(dot(i,vec2(12.9898,78.233)))*43758.5);
 if(k<2.5){float c=abs(f.x-.5);float v=fract(p.y+c*1.1);return smoothstep(.0,.28,v)*smoothstep(1.,.72,v)*(1.-.75*smoothstep(.34,.5,c))*(.8+.35*r);}   // knit: columns of little V's
 if(k<3.5){float d=fract((p.x+p.y*.62)*.5+0.);return smoothstep(0.,.25,d)*smoothstep(1.,.55,d)*(.75+.45*fract(sin(floor(p.x*2.)*91.7)*437.5));}   // twill: diagonal ribs of uneven warp threads
 if(k>5.5){vec2 g=abs(fract(p*.5+vec2(.5*step(.5,fract(i.y*.25)),0.))-.5);return smoothstep(.10,.38,max(g.x,g.y));}   // pique: small waffles
 float o=mod(i.x+i.y,2.);vec2 a=mix(f,f.yx,o);return (1.-pow(abs(a.x-.5)*2.,2.))*(.62+.38*sin(a.y*3.1416))*(k>4.5?.55+.7*fract(sin(mix(i.x,i.y,o)*57.3)*917.):.85+.25*r);}   // one thread over, one under
#endif
`;
  // v152: creases that come and go with the joints. uWr = how far knees and elbows are bent (L,R,L,R), uWh = the hips; uWj = heights of knee, hip, elbow in the rest pose
  const FABW=`#ifdef PHYCLOTH
if(phCl>.02&&uWr.x+uWr.y+uWr.z+uWr.w+uWh.x+uWh.y>.12){vec3 q=vBP;float L=step(0.,q.x),ax=abs(q.x),wd=.35+.65*sin(q.x*31.+q.y*23.+sin(q.z*41.)*1.7)*sin(q.y*17.-q.z*29.),h=0.;
 if(ax>.165&&q.y>uWj.x+.25){float b=mix(uWr.w,uWr.z,L),d=q.y-uWj.z;h=b*exp(-d*d/.0042)*pow(.5+.5*sin(d*190.+q.z*26.+sin(q.x*47.)*1.2),1.6)*(.55+.45*smoothstep(-.03,.03,q.z))*wd*.0060;}
 else{float b=mix(uWr.y,uWr.x,L),d=q.y-uWj.x,bk=smoothstep(.035,-.035,q.z);h=b*exp(-d*d/.0072)*pow(.5+.5*sin(d*165.+abs(ax-.092)*60.+sin(q.z*39.)*1.1),1.6)*(.30+.70*bk)*wd*.0080;
  float hp=mix(uWh.y,uWh.x,L);vec2 c=vec2(ax+.01,q.y-uWj.y+.07);float r=length(c);h+=hp*smoothstep(.03,.07,r)*smoothstep(.25,.13,r)*smoothstep(-.02,.05,q.z)*pow(.5+.5*cos(atan(c.y,c.x)*11.+sin(q.y*33.)),1.6)*wd*.0070;}
 float fw=fwidth(q.y)*170.;vec2 dH=vec2(dFdx(h),dFdy(h))*phCl*(1.-smoothstep(1.2,3.,fw));vec3 sX=dFdx(-vViewPosition),sY=dFdy(-vViewPosition),R1=cross(sY,normal),R2=cross(normal,sX);float fD=dot(sX,R1);normal=normalize(abs(fD)*normal-sign(fD)*(dH.x*R1+dH.y*R2));}
#endif`;
  const FABR=`#ifdef PHYCLOTH
roughnessFactor=mix(roughnessFactor,max(roughnessFactor,.86),phCl);
#endif`;
  const FABS=`#ifdef PHYCLOTH
{float sv=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);reflectedLight.indirectDiffuse+=diffuseColor.rgb*pow(sv,3.)*.35*phCl;reflectedLight.directSpecular*=1.-.88*phCl;}
#endif`;
  // v141: cloth and long hair hang loose. aHT.w = how free a point is (0 at collar and scalp, 1 at hems and tips); it lags behind the movement and
  // the turn, flutters with speed and never goes into the body (motion along the inner normal is taken out)
  const SWC=`{float lw=max(aHT.w,0.);vec3 dv=vec3(uSw.x,0.,uSw.y)*lw*.95;float th=uSy*lw;dv.xz+=vec2(position.z,-position.x)*th*.5;dv-=normal*min(dot(dv,normal),0.)*.92;
 float fl=sin(position.y*19.+position.x*23.+uSw.w)*sin(position.z*17.-position.y*9.+uSw.w*.73);fl+=.55*sin(position.y*31.-uSw.w*1.9+position.x*9.);dv+=normal*(fl*.32+.5)*uSw.z*lw*.024;transformed+=dv;}`,
    SWH=`{float lw=max(aHT.w,0.);vec3 dv=vec3(uSw.x,abs(uSw.y)*.35,uSw.y)*lw*1.25;float th=uSy*lw;dv.xz+=vec2(position.z,-position.x)*th*1.5;dv-=normal*min(dot(dv,normal),0.)*.75;
 float fl=sin(position.y*13.+position.x*31.+uSw.w)*.6+sin(position.z*27.+position.y*7.+uSw.w*1.31)*.4;dv+=(normal*.6+vec3(.5,0.,.3))*fl*uSw.z*lw*.013;transformed+=dv;}`;
  function sway(o,h,dt,x,y,z,hd,still){let s=h._sw;if(!s)s=h._sw={x,y,z,hd,vx:0,vz:0,ox:0,oz:0,ux:0,uz:0,a:0,ua:0,f:0,ph:(h.sd||0)*7%6.28};
    const t=Math.min(Math.max(dt,.001),.05),dx=x-s.x,dz=z-s.z,dy=y-s.y;let vx=dx/Math.max(dt,.004),vz=dz/Math.max(dt,.004),w=wrap(hd-s.hd)/Math.max(dt,.004);s.x=x;s.y=y;s.z=z;s.hd=hd;
    if(still||dx*dx+dz*dz>4){vx=vz=w=0}const sp=Math.min(8,Math.hypot(vx,vz)),q=1-Math.exp(-t*12);s.vx+=(vx-s.vx)*q;s.vz+=(vz-s.vz)*q;
    const c=Math.cos(hd),n=Math.sin(hd),lx=s.vx*c-s.vz*n,lz=s.vx*n+s.vz*c,bob=Math.sin(s.ph*1.1)*Math.min(sp,6)*.0011,tx=clamp(-lx*.0095,-.05,.05),tz=clamp(-lz*.0095+bob,-.055,.055),ta=clamp(-w*.035,-.22,.22);
    for(let k=0;k<2;k++){const e=t/2;s.ux+=((tx-s.ox)*95-s.ux*8.5)*e;s.uz+=((tz-s.oz)*95-s.uz*8.5)*e;s.ua+=((ta-s.a)*70-s.ua*7)*e;s.ox+=s.ux*e;s.oz+=s.uz*e;s.a+=s.ua*e}
    s.f+=(clamp(.10+sp*.17+Math.abs(dy)/Math.max(dt,.004)*.12,0,1)-s.f)*q;s.ph=(s.ph+t*(1.6+sp*2.3))%628.318;
    if(o._pa)for(const m of o._pa){const U=m.userData&&m.userData.U;if(U){U.uSw.value.set(s.ox,s.oz,s.f,s.ph);U.uSy.value=s.a;if(U.uWr&&o.b){const q=i=>{const w=Math.abs(o.b[i].quaternion.w);return w>=1?0:clamp((2*Math.acos(w)-.12)/1.1,0,1)};U.uWr.value.set(q(11),q(14),q(5),q(8));U.uWh.value.set(q(10),q(13))}}}}
  function cloneMat(m0,kind){const c=m0.clone(),ob=m0.onBeforeCompile,key=m0.customProgramCacheKey?m0.customProgramCacheKey():'';
    const U={uSkin:{value:new THREE.Vector3(1,1,1)},uTop:{value:new THREE.Vector4(0,0,0,0)},uBot:{value:new THREE.Vector4(0,0,0,0)},uHair:{value:new THREE.Vector4(0,0,0,0)},uMH:{value:new THREE.Vector4(.1,.1,.1,0)},uSw:{value:new THREE.Vector4(0,0,0,0)},uSy:{value:0},tCL:{value:CSIM.tex},uCL:{value:new THREE.Vector4(-1,0,0,0)},uWr:{value:new THREE.Vector4(0,0,0,0)},uWh:{value:new THREE.Vector2(0,0)},uFab:{value:new THREE.Vector2(0,0)},uWj:{value:new THREE.Vector3(.496,.895,1.143)}};c.userData.U=U;c.userData.phy=kind;
    c.onBeforeCompile=(sh,r)=>{if(ob)ob.call(m0,sh,r);Object.assign(sh.uniforms,U);
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying float vBY;varying vec3 vBP;'+(kind==='head'?'':'uniform vec4 uSw;uniform float uSy;'+(sh.vertexShader.includes('attribute vec4 aHT')?'':'attribute vec4 aHT;'))).replace('#include <begin_vertex>','#include <begin_vertex>\nvBY=position.y;vBP=position;'+(kind==='head'?'':kind==='hair'?SWH:SWC));
      if(kind==='body'&&!CSIM.off&&sh.vertexShader.includes('#include <skinnormal_vertex>'))sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\n'+CSIM.GLV).replace('#include <skinnormal_vertex>','vec3 clD,clN;clS(clD,clN);\n#include <skinnormal_vertex>\nobjectNormal=normalize(objectNormal+clN);').replace('#include <skinning_vertex>','#include <skinning_vertex>\ntransformed+=clD;').replace('#include <project_vertex>','#include <project_vertex>\nif(uCL.x>=0.&&aCL.z>.5&&aCL.z<3.5){vec4 clq=projectionMatrix*vec4(mvPosition.xyz*(1.-(.024*smoothstep(4.,40.,aCL.w)+uCL.y*.075*smoothstep(150.,205.,aCL.y))/max(.3,length(mvPosition.xyz))),1.);gl_Position.z=clq.z/clq.w*gl_Position.w;}');   // v174: simulated cloth
      sh.fragmentShader=(kind==='body'?'#define PHYCLOTH\n':'')+sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vBP;uniform vec4 uWr;uniform vec2 uWh;uniform vec3 uWj;\n'+FABH+GL_COMMON).replace('#include <map_fragment>','#include <map_fragment>\n'+(kind==='hair'?HAIRF:SKINF));
      if(kind==='body'&&window.__MT0!=='1'&&!window.__ULTRA&&/vViewPosition/.test(sh.fragmentShader)&&sh.fragmentShader.includes('#include <normal_fragment_maps>')){sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+FABN+'\n'+FABW).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+FABR).replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+FABS)}};
    if(kind==='body')c.extensions=Object.assign({},c.extensions||{},{derivatives:true});
    c.customProgramCacheKey=()=>key+'|phy'+kind+'|sway181';return c}
  const kindOf=m=>{const k=m.customProgramCacheKey?m.customProgramCacheKey():'';return k==='rbskinh'?'head':k==='rbskin2'?'body':k==='rbhair'||k==='rbstrand'?'hair':null};
  function mats(o,A){const M=o._pm||(o._pm=new Map());let a=M.get(A);if(!a){a=A.mats.map(m=>{const k=kindOf(m);return k?cloneMat(m,k):m});M.set(A,a)}o._pa=a;return a}
  function apply(o,h,look,A){const b=o.b;
    if(!A){b[0].scale.set(1,1,1);b[1].scale.set(1,1,1);b[2].scale.set(1,1,1);return 1}
    const P=of(h,look),mh=A.mh,q=v=>mh?1+(v-1)*.45:v,Pw=q(P.w),Pg=q(P.g),Ps=q(P.s),Pd=q(P.d);b[0].scale.set(Pw,1,Pw);b[1].scale.set(Pg/Pw,1,Pg/Pw);b[2].scale.set(Ps/Pg,1,Pd/Pg);
    const hs=b[3].scale.x;b[3].scale.set(hs*P.hx/Ps,hs*P.hy,hs*P.hz/Pd);
    if(o._pa)for(const m of o._pa){const U=m.userData&&m.userData.U;if(!U)continue;if(A.sk&&A.sk.pos&&!U.wj){U.wj=1;const y=i=>-A.sk.inv[i].elements[13];U.uWj.value.set(y(11),y(0),y(5))}U.uSkin.value.copy(mh?P.skin2:P.skin);U.uTop.value.copy(P.top);U.uBot.value.copy(P.bot);U.uHair.value.copy(P.hair);if(mh){U.uMH.value.set(mh[0],mh[1],mh[2],1);U.uFab.value.set(mh[3]>>2&7,mh[3]>>5&7);if(!P.dye)U.uTop.value.w=U.uBot.value.w=0;if(mh[3]&&h!==player.hum){if(mh[3]&1)U.uTop.value.w=0;if(mh[3]&2)U.uBot.value.w=0}if(!P.dyeH||/^C|M03|M06|M10|M14|F05/.test(A.n)||(h!==player.hum&&P.hair.x>.2&&P.hair.x-P.hair.z<.06))U.uHair.value.w=0}else U.uMH.value.w=0}
    return P.hgt}
  const api={of,mats,apply,sway,BUILD,SKIN,HAIR,TOPS,BOTS};window.__PHY=api;return api})();
