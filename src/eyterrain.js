  // ---------------------------------------------------------------- v113: the Even Yehuda ground from scanned CC0 layers (Poly Haven, tools/tex/ph2_prep.py).
  // The painted ground canvas (aerial classes + landuse, blurred) stays the colour guide; per pixel it decides how much lawn, dry grass, sand,
  // red soil and dark soil there is, and each layer's real scan adds its detail tinted to that colour (so the far view still matches the aerial
  // photo and neighbouring classes fade into each other, never a hard edge). Layer weights are height-blended with the scans' brightness
  // (grass blades / pebbles poke through instead of a cross-fade), the lawn is de-tiled with a rotated second sample, and the lawn / ground
  // normal maps light the relief by the sun. The worn bare patches (dmAt) take the soil scan, the Karaso hole still discards.
  // The shell-grass carpet takes the same lawn scan and mean, so blades and ground are one colour.
  if(!window.__ULTRA&&!window.__MIN){
    const TL=new THREE.TextureLoader(),B_=(window.__MODEL_BASE||'')+'tex/ey/',AN=window.__MT0==='1'?4:Math.min(window.__LITE?4:8,renderer.capabilities.getMaxAnisotropy());
    const ld=(f,srgb)=>new Promise(res=>TL.load(B_+f,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=AN;if(srgb)t.encoding=THREE.sRGBEncoding;res(t)},undefined,()=>res(null)));
    const mean=img=>{try{const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d');g.drawImage(img,0,0,32,32);const d=g.getImageData(0,0,32,32).data;const s=[0,0,0];
      const lin=v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)};for(let i=0;i<d.length;i+=4){s[0]+=lin(d[i]);s[1]+=lin(d[i+1]);s[2]+=lin(d[i+2])}const n=d.length/4;return new THREE.Vector3(s[0]/n,s[1]/n,s[2]/n)}catch(e){return new THREE.Vector3(.2,.2,.2)}};
    Promise.all([ld('t_lawn_diff.jpg',1),ld('t_dry3_diff.jpg',1),ld('t_sand_diff.jpg',1),ld('t_red_diff.jpg',1),ld('dirt3_diff.jpg',1),ld('t_lawn_nor.jpg'),ld('dirt3_nor.jpg')]).then(T=>{
      if(T.some(t=>!t))return;const[tL,tY,tS,tR,tD,nL,nD]=T,M=[tL,tY,tS,tR,tD].map(t=>mean(t.image));
      const U={tL:{value:tL},tY:{value:tY},tS:{value:tS},tR:{value:tR},tD:{value:tD},nL:{value:nL},nD:{value:nD},mL:{value:M[0]},mY:{value:M[1]},mS:{value:M[2]},mR:{value:M[3]},mD:{value:M[4]}};
      terrMat.extensions=Object.assign(terrMat.extensions||{},{derivatives:true});terrMat.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.uniforms.tDet={value:detT};s.uniforms.tDM={value:DMT};
        s.uniforms.uEYN=(window.__EYTN=window.__EYTN||{value:__EYCAL.tn.slice()});s.uniforms.uEYK=(window.__EYK=window.__EYK||{value:__EYCAL.terr.map(v=>new THREE.Vector3().fromArray(v))});s.uniforms.uKH=(window.__KHOLE=window.__KHOLE||{value:[0,1,2,3].map(()=>new THREE.Vector4(0,0,-1e9,0))});
        s.vertexShader='varying vec3 vEyW;\n'+s.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvEyW=(modelMatrix*vec4(transformed,1.0)).xyz;');
        s.fragmentShader=`uniform vec4 uKH[4];uniform vec3 uEYK[6];uniform float uEYN[6];uniform sampler2D tDet,tDM,tL,tY,tS,tR,tD,nL,nD;uniform vec3 mL,mY,mS,mR,mD;varying vec3 vEyW;float tW;vec2 tNrm;
const mat2 tRo=mat2(.8,-.6,.6,.8);
float tN(vec2 p){return texture2D(tDet,p).r;}
float tLum(vec3 c){return dot(c,vec3(.3,.59,.11));}
float eyH(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float eyVN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(eyH(i),eyH(i+vec2(1.,0.)),f.x),mix(eyH(i+vec2(0.,1.)),eyH(i+vec2(1.,1.)),f.x),f.y)-.5;}
`+s.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(dot(uKH[0].xy,vEyW.xz)<uKH[0].z&&dot(uKH[1].xy,vEyW.xz)<uKH[1].z&&dot(uKH[2].xy,vEyW.xz)<uKH[2].z&&dot(uKH[3].xy,vEyW.xz)<uKH[3].z)discard;')
        .replace('#include <map_fragment>',`#include <map_fragment>
{vec3 base=diffuseColor.rgb;vec2 w=vEyW.xz;float camD=distance(cameraPosition,vEyW);float near=1.-smoothstep(90.,520.,camD)*.75;
 float mx=max(max(base.r,base.g),base.b),lb=tLum(base);
 float wG=smoothstep(1.03,1.22,base.g/max(max(base.r,base.b),1e-4));
 float wR=smoothstep(1.45,1.95,base.r/max(base.g,1e-4))*(1.-wG);
 float wY=smoothstep(.86,.66,base.b/max(base.g,1e-4))*(1.-wG-wR);
 float rest=max(0.,1.-wG-wR-wY),wS=rest*smoothstep(.16,.3,lb),wD=rest-wS;
 float dm=texture2D(tDM,w/23.).r*.6+texture2D(tDM,w.yx/61.+.37).r*.4,bare=smoothstep(.635,.665,dm)*wG,ring=smoothstep(.57,.64,dm)*wG;
 wD+=bare;wG-=bare;
 float lb2=smoothstep(.3,.7,tN(w*.021+.13));
 vec3 cL=mix(mapTexelToLinear(texture2D(tL,w/2.51)).rgb,mapTexelToLinear(texture2D(tL,tRo*w/3.3+.41)).rgb,lb2);
 vec3 cY=mapTexelToLinear(texture2D(tY,w/2.)).rgb,cS=mapTexelToLinear(texture2D(tS,w/1.8)).rgb,cR=mapTexelToLinear(texture2D(tR,w/2.)).rgb,cD=mapTexelToLinear(texture2D(tD,w/6.)).rgb;
 // height blend: the scans' brightness relative to their mean is the height
 float hL=tLum(cL)/tLum(mL),hY=tLum(cY)/tLum(mY),hS=tLum(cS)/tLum(mS),hR=tLum(cR)/tLum(mR),hD=tLum(cD)/tLum(mD);
 vec4 W4=vec4(wG*(.35+hL),wY*(.35+hY),wS*(.35+hS),wR*(.35+hR));float W5=wD*(.35+hD);
 vec4 Wq=max(W4-vec4(.05),0.);float Wq5=max(W5-.05,0.);float sw=Wq.x+Wq.y+Wq.z+Wq.w+Wq5;
 if(sw<1e-4){Wq=vec4(W4);Wq5=W5;sw=W4.x+W4.y+W4.z+W4.w+W5+1e-4;}Wq/=sw;Wq5/=sw;tW=Wq.x;
 // each layer: tinted to the guide colour, with a third of the scan's own hue kept (scaled to the guide brightness)
 #define TLAY(c,m) mix(base*mix(vec3(1.),mix(vec3(1.),(c)/(m),.4),near),(c)*(lb/max(tLum(m),1e-4)),.14*near)
 vec3 col=(TLAY(cL,mL)*Wq.x*uEYK[1]+TLAY(cY,mY)*Wq.y*uEYK[2]+TLAY(cS,mS)*Wq.z*uEYK[3]+TLAY(cR,mR)*Wq.w*uEYK[4]+TLAY(cD,mD)*Wq5*uEYK[5])*uEYK[0];
 col=mix(col,col*vec3(1.06,1.02,.88),ring*.35*(1.-bare));
 col*=mix(.96,1.04,tN(w*.043));
 {float na=Wq.x*uEYN[1]+Wq.y*uEYN[2]+Wq.z*uEYN[3]+Wq.w*uEYN[4]+Wq5*uEYN[5];vec2 fw=fwidth(w);float px=max(fw.x,fw.y);col*=max(.2,1.+na*(eyVN(w*.55)*.55*smoothstep(1.4,.5,px)+eyVN(tRo*w*1.3+7.1)*.45*smoothstep(.6,.2,px)+eyVN(w*3.1+3.3)*.3*smoothstep(.25,.08,px)));}
 diffuseColor.rgb=col;}`)
        .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{float camD=distance(cameraPosition,vEyW);float k=(1.-smoothstep(30.,160.,camD));if(k>0.){vec2 w=vEyW.xz;
 vec3 a=texture2D(nL,w/2.51).xyz*2.-1.,b=texture2D(nD,w/6.).xyz*2.-1.;vec2 t=mix(b.xy*.35,a.xy,tW);
 vec3 Tv=normalize((viewMatrix*vec4(1.,0.,0.,0.)).xyz),Bv=normalize((viewMatrix*vec4(0.,0.,1.,0.)).xyz);
 normal=normalize(normal+(Tv*t.x-Bv*t.y)*.45*k);}}`)};
      terrMat.customProgramCacheKey=()=>'eyterr124';terrMat.needsUpdate=true;
      if(window.__EYGRU){__EYGRU.tLawn.value=tL;__EYGRU.uLM.value=M[0]}
      window.__EYTER=U})}
