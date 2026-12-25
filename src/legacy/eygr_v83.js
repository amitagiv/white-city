  const EYGR=(()=>{try{if(window.__ULTRA)return null;const IOS=window.__MT0==='1',NL=LITE?6:IOS?7:window.__MOB?10:16,R=LITE?16:IOS?20:window.__MOB?24:32,H=.075,CELL=1;
    const N=Math.ceil(R*2/CELL)+1,pos=new Float32Array(N*N*3),ix=[];for(let j=0;j<N-1;j++)for(let i=0;i<N-1;i++){const a=j*N+i,b=a+1,c=a+N,d=c+1;ix.push(a,c,b,b,c,d)}
    const geo=new THREE.BufferGeometry();const pa=new THREE.BufferAttribute(pos,3);pa.setUsage(THREE.DynamicDrawUsage);geo.setAttribute('position',pa);
    const nrm=new Float32Array(N*N*3);for(let k=0;k<N*N;k++)nrm[k*3+1]=1;geo.setAttribute('normal',new THREE.BufferAttribute(nrm,3));geo.setIndex(ix);
    // v139: strand map with real blade sizes: every blade is a small cone (~5 mm) on a jittered grid, 1024 px over 2.4 m (512 on phones)
    const SN=LITE||window.__MOB?512:1024,ST_=5,NB=Math.floor(SN/ST_),sC=cvs(SN),sg=sC.getContext('2d'),sim=sg.createImageData(SN,SN),sD=sim.data;let sd=77;const r=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
    for(let k=0;k<SN*SN;k++)sD[k*4+3]=255;for(let j=0;j<NB;j++)for(let i=0;i<NB;i++){if(r()<.06)continue;const x=(i+r())*SN/NB,y=(j+r())*SN/NB,h=90+Math.pow(r(),.6)*190,g1=r()*255,b1=r()<.15?255:r()*90,rd=(SN>512?2.1:1.5)+r()*.9;
      for(let b=-3;b<=3;b++)for(let a=-3;a<=3;a++){const X=Math.floor(x)+a,Y=Math.floor(y)+b,d=Math.hypot(X+.5-x,Y+.5-y)/rd;if(d>=1)continue;const o=((((Y%SN)+SN)%SN)*SN+(((X%SN)+SN)%SN))*4,v=Math.min(255,h*(1-d*d*.75));if(v>sD[o]){sD[o]=v;sD[o+1]=g1;sD[o+2]=b1}}}sg.putImageData(sim,0,0);
    const sT=new THREE.CanvasTexture(sC);sT.wrapS=sT.wrapT=THREE.RepeatWrapping;sT.flipY=false;sT.magFilter=THREE.LinearFilter;sT.minFilter=THREE.LinearMipmapLinearFilter;
    const U={uB:{value:new THREE.Vector4(B[0],B[2],B[1]-B[0],B[3]-B[2])},tG:{value:groundT},tDM:{value:DMT},tLawn:{value:LAWN.t},uLM:{value:LAWN.mean},tS:{value:sT},uNB:{value:0},uT:{value:0},uH:{value:H},uR:{value:R},uKH:(window.__KHOLE=window.__KHOLE||{value:[0,1,2,3].map(()=>new THREE.Vector4(0,0,-1e9,0))})};window.__EYGRU=U;if(window.__EYTER){U.tLawn.value=__EYTER.tL.value;U.uLM.value=__EYTER.mL.value}
    const mat=new THREE.MeshStandardMaterial({roughness:.95,metalness:0,envMapIntensity:.25,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
    mat.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
      sh.vertexShader='uniform float uH;varying vec3 vSW;varying float vHL;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nvHL=instanceMatrix[3].y/uH;vSW=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;\n#endif');
      sh.fragmentShader='uniform sampler2D tG,tDM,tLawn,tS;uniform vec4 uB;uniform vec3 uLM;uniform float uT,uR,uNB;uniform vec4 uKH[4];varying vec3 vSW;varying float vHL;\n'+sh.fragmentShader.replace('#include <map_fragment>',`
 if(dot(uKH[0].xy,vSW.xz)<uKH[0].z&&dot(uKH[1].xy,vSW.xz)<uKH[1].z&&dot(uKH[2].xy,vSW.xz)<uKH[2].z&&dot(uKH[3].xy,vSW.xz)<uKH[3].z)discard;
 vec3 gc=texture2D(tG,(vSW.xz-uB.xy)/uB.zw).rgb;float gr=smoothstep(1.04,1.2,gc.g/max(max(gc.r,gc.b),1e-3));
 float dm=texture2D(tDM,vSW.xz/23.).r*.6+texture2D(tDM,vSW.zx/61.+.37).r*.4;float bare=smoothstep(.6,.652,dm);
 float cd=distance(cameraPosition.xz,vSW.xz),fade=1.-smoothstep(min(12.,uR*.55),min(20.,uR),cd);float h=vHL;
 vec2 w=vec2(sin(uT*1.4+vSW.x*.31+vSW.z*.17)+.4*sin(uT*3.1+vSW.z*1.3),cos(uT*1.2+vSW.z*.27))*.016*h*h;
 vec4 sn=texture2D(tS,(vSW.xz+w)*.42);float clump=texture2D(tS,vSW.zx*.021).g;
 float hh=sn.r*gr*fade*(1.-bare)*mix(.7,1.15,clump);if(uNB>0.)hh*=mix(uNB>8.?.34:.66,1.,smoothstep(uNB*.5,uNB,cd));/* the modelled blades (eyground3d) take over near the camera */if(hh<h)discard;
 vec3 lw=sRGBToLinear(texture2D(tLawn,vSW.xz*.5)).rgb,base=sRGBToLinear(vec4(gc,1.)).rgb;
 base=mix(base,vec3(.056,.098,.0155),.74);vec3 col=base*mix(vec3(1.),lw/uLM,.55)*vec3(.9,.84,1.1);col=mix(vec3(dot(col,vec3(.3,.59,.11))),col,.82);col*=mix(.62,1.4,h)*mix(.8,1.22,sn.g)*mix(.88,1.12,clump);
 col=mix(col,col*vec3(1.22,1.1,.62),h*h*sn.b*.5);diffuseColor.rgb=col;`).replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);')};
    mat.customProgramCacheKey=()=>'eyshell';
    const IM=new THREE.InstancedMesh(geo,mat,NL);const _m=new THREE.Matrix4();for(let k=0;k<NL;k++){_m.makeTranslation(0,H*(k+1)/NL,0);IM.setMatrixAt(k,_m)}
    IM.frustumCulled=false;IM.castShadow=false;IM.receiveShadow=true;IM.name='ey_lawn';IM.visible=false;scene.add(IM);
    let lx=1e9,lz=1e9;return function(){const cx=camera.position.x,cz=camera.position.z;U.uT.value=performance.now()/1000;
      if(!Q_.grass||!inBox(cx,cz)||camera.position.y-meshY(cx,cz)>60||(typeof INTON!=='undefined'&&INTON)){IM.visible=false;lx=1e9;return}IM.visible=true;
      const sx=Math.round(cx/4)*4,sz=Math.round(cz/4)*4;if(sx===lx&&sz===lz)return;lx=sx;lz=sz;const x0=sx-R,z0=sz-R;
      for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=(j*N+i)*3,x=x0+i*CELL,z=z0+j*CELL;pos[k]=x;pos[k+1]=meshY(x,z)+.006;pos[k+2]=z}pa.needsUpdate=true}}catch(e){console.error('eylawn',e);return null}})();