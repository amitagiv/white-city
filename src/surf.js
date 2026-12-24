  // ---------------------------------------------------------------- v78: surface detail on the near 3D walls of Even Yehuda (SURF).
  // Procedural, so every bay is different and nothing is a repeating stamp: hairline and branching cracks (more around window corners),
  // dust and a darker splash zone, green-grey mould/algae at the foot of the wall and under the sills, rain streaks, chips and small holes
  // in the plaster, chipped block edges in the stone, wood grain + knots + carved plank grooves. A height field from the same functions bends
  // the normal (screen-space bump), so cracks, holes and grain catch the light; it fades out after ~60 m (no shimmer far away).
  // uv: x = bays of 3.4 m, y = floors of 3.05 m from the foot of the wall (the v73 WEATH layout).
  const SURF=(()=>{
    const LIB=`
float sfHa(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float sfN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(sfHa(i),sfHa(i+vec2(1,0)),f.x),mix(sfHa(i+vec2(0,1)),sfHa(i+vec2(1,1)),f.x),f.y);}
float sfF(vec2 p){float a=0.5,s=0.0;for(int i=0;i<4;i++){s+=a*sfN(p);p=p*2.03+vec2(17.1,9.3);a*=0.5;}return s;}
float sfLine(float v,float w){float fw=fwidth(v)+w;return 1.0-smoothstep(0.0,fw,abs(v));}
`;
    function apply(m,key,kind,amt){
      m.onBeforeCompile=sh=>{
        sh.fragmentShader=sh.fragmentShader.replace('void main() {',LIB+'void main() {\n float sfH=0.0,sfR=0.0;')
        .replace('#include <map_fragment>',`#include <map_fragment>
      {vec2 q=vUv;vec2 m=q*vec2(3.4,3.05);float fx=fract(q.x),fy=fract(q.y);float hb=sfHa(floor(q));
       float d=length(vViewPosition);float nearK=1.0-smoothstep(8.0,20.0,d);
       vec3 col=diffuseColor.rgb;
       // dust + tonal patches + splash zone at the foot + streaks under windows (v73)
       float foot=1.0-smoothstep(0.0,0.9,m.y);
       float st=(1.0-smoothstep(0.16,0.27,abs(fx-0.5)))*(1.0-smoothstep(0.02,0.36,fy))*(0.55+0.45*sin(fx*157.0+hb*6.0))*step(0.35,hb);
       float dust=sfF(m*0.45+hb*3.0);
       col*=(1.0-${amt}*(0.5*foot+0.35*st))*(0.955+0.07*dust);
       col=mix(col,col*vec3(0.93,0.88,0.8),0.35*smoothstep(0.45,0.8,sfF(m*1.7+7.0))*${amt});
       ${kind===2?`
       // wood: grain that flows around knots, darker latewood rings, carved plank grooves, knots
       float pl=floor(m.x/0.16);float u=fract(m.x/0.16);
       float wv=sfF(vec2(m.x*6.0,m.y*0.6)+pl*3.1);
       float gr=sin((m.x*95.0+wv*9.0+sfHa(vec2(pl,2.0))*20.0));
       col*=0.86+0.14*smoothstep(-0.6,0.9,gr);
       vec2 kc=vec2(pl,floor(m.y/0.7));float kh=sfHa(kc);
       if(kh>0.72){vec2 kp=vec2((pl+0.3+0.4*sfHa(kc+3.0))*0.16,(kc.y+0.2+0.6*sfHa(kc+5.0))*0.7);float kd=length((m-kp)*vec2(1.0,0.55));
         col*=mix(0.5,1.0,smoothstep(0.012,0.03,kd))*mix(0.85,1.0,smoothstep(0.03,0.06,kd));sfH-=0.0015*(1.0-smoothstep(0.01,0.03,kd));}
       float groove=1.0-smoothstep(0.0,0.06,min(u,1.0-u));
       col*=1.0-0.45*groove;sfH-=0.004*groove;sfH+=0.0004*gr*nearK;sfR+=0.15*groove;
       `:`
       // cracks: meandering hairlines in patches, denser at the corners of window openings, with branches
       float corner=(1.0-smoothstep(0.0,0.2,abs(abs(fx-0.5)-0.27)))*(1.0-smoothstep(0.0,0.25,min(abs(fy-0.28),abs(fy-0.78))));
       float patchK=smoothstep(${kind===1?'0.8,0.9':'0.7,0.82'},sfN(m*0.35+hb*11.0)+corner*0.35);
       // broken into short runs (a second noise gates the isoline) so they never close into loops
       float run=smoothstep(0.55,0.68,sfN(m*vec2(2.2,1.7)+hb*3.0+17.0));
       float c1=sfLine(sfF(m*vec2(1.6,1.2)+hb*5.0)-0.5,0.0015)*run;
       float c2=sfLine(sfF(m*vec2(4.5,3.5)+hb*9.0)-0.5,0.001)*smoothstep(0.6,0.75,sfN(m*1.4+3.0))*run;
       float cr=max(c1,c2*0.7)*patchK*nearK;
       col*=1.0-0.32*cr;sfH-=0.0015*cr;sfR+=0.15*cr;
       // chips and small holes (anchors, old pipe holes): one per few square metres
       vec2 cc=floor(m*1.6);float ch=sfHa(cc+hb);
       if(ch>${kind===1?'0.9':'0.94'}){vec2 cp=(cc+0.2+0.6*vec2(sfHa(cc+1.7),sfHa(cc+4.3)))/1.6;float r=0.012+0.035*sfHa(cc+8.1);float dd=length(m-cp);
         float hole=1.0-smoothstep(r*0.6,r,dd);float rim=smoothstep(r*0.6,r,dd)*(1.0-smoothstep(r,r*1.6,dd));
         col=mix(col,col*vec3(0.62,0.6,0.56),hole);col*=1.0+0.08*rim;sfH-=0.008*hole*nearK;sfR+=0.15*hole;}
       ${kind===1?`
       // stone: chipped block edges (rows of 0.305 m, blocks 0.25-0.55 m)
       float row=floor(m.y/0.305);float bx=m.x+sfHa(vec2(row,1.0))*0.4;float bw=0.25+0.3*sfHa(vec2(floor(bx/0.4),row));
       float ex=min(fract(bx/0.4),1.0-fract(bx/0.4))*0.4,ey=min(fract(m.y/0.305),1.0-fract(m.y/0.305))*0.305;
       float edge=1.0-smoothstep(0.0,0.012+0.02*sfN(m*14.0),min(ex,ey));
       col*=1.0-0.18*edge*step(0.4,sfN(m*9.0));sfH-=0.003*edge;
       sfH+=0.0012*(sfF(m*9.0)-0.5)*nearK;
       `:`
       // plaster: fine stucco grain
       // v98: plinth / skirting: grey-beige stone or concrete cladding, 0.45-0.6 m, with joints, a little darker at the ground
       {float ph=0.45+0.15*step(0.5,hb);float pb=1.0-smoothstep(ph-0.008,ph,m.y);if(pb>0.0){float bx=m.x+step(0.5,fract(m.y/0.3))*0.2;float jt=max(1.0-smoothstep(0.0,0.012,min(fract(bx/0.4),1.0-fract(bx/0.4))*0.4),step(ph-0.03,m.y));vec3 pc=mix(vec3(0.66,0.63,0.57),vec3(0.75,0.72,0.66),step(0.66,hb))*(0.9+0.18*sfN(m*vec2(2.5,6.0)+hb*7.0))*mix(0.82,1.0,smoothstep(0.0,0.25,m.y));col=mix(col,pc*(1.0-0.3*jt),pb);sfH-=0.003*jt*pb;}}
       `}
       // mould / algae: green-grey at the foot of the wall and in the drip line under sills, patchy
       float sill=(1.0-smoothstep(0.16,0.3,abs(fx-0.5)))*(1.0-smoothstep(0.0,0.12,abs(fy-0.24)))*step(0.6,hb);
       float mz=max(1.0-smoothstep(0.0,0.55,m.y),sill)*smoothstep(0.45,0.7,sfF(m*2.2+hb*13.0));
       col=mix(col,col*vec3(0.62,0.68,0.55),mz*0.7*${amt});
       col=mix(col,col*vec3(0.45,0.47,0.42),mz*smoothstep(0.62,0.8,sfF(m*6.0+2.0))*0.5);sfR+=0.1*mz;
       `}
       diffuseColor.rgb=col;}`)
        .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=min(1.0,roughnessFactor+sfR);')
        .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      {float sfFade=1.0-smoothstep(4.0,10.0,length(vViewPosition));
       if(sfFade>0.0){vec3 sfSX=dFdx(-vViewPosition),sfSY=dFdy(-vViewPosition);float sfHX=dFdx(sfH)*sfFade,sfHY=dFdy(sfH)*sfFade;
         vec3 sfR1=cross(sfSY,normal),sfR2=cross(normal,sfSX);float sfDet=dot(sfSX,sfR1);vec3 sfGr=sign(sfDet)*(sfHX*sfR1+sfHY*sfR2);normal=normalize(abs(sfDet)*normal-sfGr*.5);}}`)};
      m.customProgramCacheKey=()=>key;m.needsUpdate=true}
    return{apply}})();
  // v167: plaster and stone are the shared wall material now (wallx.js), on every device; SURF is left for the wooden walls
  for(const[m,k,e]of[[N3.n_pl,0,1.2],[N3.n_st,1,1.1]]){m.map=m.normalMap=m.roughnessMap=null;m.defines=Object.assign({},m.defines,{USE_UV:''});m.envMapIntensity=e;k?m.color.setRGB(.78,.735,.64):m.color.setScalar(.88);m.roughness=.93;WALLX.apply(m,k,{foot:1})}
  N3.hx_pave=WALLX.apply(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,envMapIntensity:.8}),4);
  if(window.__MT0!=='1')SURF.apply(N3.n_wd,'sf_wd',2,.35);
