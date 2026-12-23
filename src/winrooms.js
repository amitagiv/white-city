/* ---------- v54: rooms behind the windows. The 3D window glass near the camera (FAC3) is now real glass: a thin dark pane with
   Fresnel sky reflections, and behind it a parallax "interior mapped" room (floor, ceiling, side walls, back wall with a sofa / bed,
   a picture, a bookcase, a door), different in every window (wall colour, depth, furniture, curtains), lit by daylight from the
   window and, at night, by the ceiling lamp in the lit flats. ---------- */
const ROOMU={n:{value:0}};
try{window.__roomGlass=roomGlass}catch(e){}function roomGlass(lit){const m=new THREE.MeshStandardMaterial({color:C('#0b0d10'),roughness:.035,metalness:0,envMapIntensity:1});
  const uL={value:0};m.userData.uLit=uL;
  m.onBeforeCompile=s=>{s.uniforms.uNight=ROOMU.n;s.uniforms.uLit=uL;GLASS.ROOM.bind(s);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRP;varying vec2 vLoc,vWin;varying vec3 vIX,vIY,vIZ;varying float vSeed;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\n{vec3 ax=vec3(instanceMatrix[0]),ay=vec3(instanceMatrix[1]),az=vec3(instanceMatrix[2]);float sx=length(ax),sy=length(ay);vIX=ax/sx;vIY=ay/sy;vIZ=normalize(az);vWin=vec2(sx,sy);vLoc=vec2(position.x*sx,position.y*sy);vec3 o=instanceMatrix[3].xyz;vSeed=fract(sin(dot(o,vec3(12.9898,78.233,37.719)))*43758.5453);vRP=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;}\n#else\nvIX=vec3(1,0,0);vIY=vec3(0,1,0);vIZ=vec3(0,0,1);vWin=vec2(1.);vLoc=position.xy;vSeed=.5;vRP=(modelMatrix*vec4(position,1.)).xyz;\n#endif');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
${GLASS.ROOM.PARS}
uniform float uNight,uLit;varying vec3 vRP;varying vec2 vLoc,vWin;varying vec3 vIX,vIY,vIZ;varying float vSeed;
float rh(float n){return fract(sin(n*91.3458)*47453.5453);}
vec3 roomCol(float lit){
  vec3 rd=normalize(vRP-cameraPosition);vec3 d=vec3(dot(rd,vIX),dot(rd,vIY),dot(rd,vIZ));d.z=min(d.z,-.002);
  if(abs(d.x)<1e-4)d.x=1e-4;if(abs(d.y)<1e-4)d.y=1e-4;
  float s=floor(vSeed*997.+.5)*.0731;float RW=max(vWin.x+1.1,2.9+rh(s+1.)*1.6),RD=3.+rh(s+2.)*2.6,yf=vWin.y>2.4?-1.45:-(vWin.y*.5+.92),RH=2.75;
  vec3 p=vec3(vLoc,0.);
  float tx=((d.x>0.?RW*.5:-RW*.5)-p.x)/d.x,ty=((d.y>0.?yf+RH:yf)-p.y)/d.y,tz=-RD/d.z,t=min(tz,min(tx,ty));vec3 q=p+d*t;
  vec3 wall=mix(vec3(.84,.8,.73),vec3(.74,.79,.82),rh(s+3.));wall=mix(wall,vec3(.88,.75,.6),step(.72,rh(s+4.))*.7);wall=mix(wall,vec3(.7,.82,.72),step(.88,rh(s+5.))*.6);
  vec3 c;float v=q.y-yf;
  if(t==ty){if(d.y<0.){vec3 fl=mix(vec3(.42,.3,.2),vec3(.66,.63,.58),step(.45,rh(s+6.)));c=fl*(.88+.12*step(.5,fract(q.x*2.2+floor(q.z*1.1)*.5)));
      float rug=step(abs(q.x),RW*.25)*step(abs(q.z+RD*.55),RD*.22);c=mix(c,mix(vec3(.55,.2,.18),vec3(.25,.35,.5),rh(s+7.)),rug*step(.4,rh(s+8.)));}
    else{c=vec3(.93,.92,.9);float lp=1.-smoothstep(.12,.32,length(vec2(q.x,q.z+RD*.5)));c+=lp*(lit*4.+.4);}}
  else if(t==tx){c=wall*.86;float dz=-q.z;
    if(rh(s+9.)>.45&&dz>RD*.5&&dz<RD*.5+.85&&v<2.05)c=mix(vec3(.45,.32,.22),vec3(.85,.84,.8),step(.5,rh(s+10.)));
    if(rh(s+11.)>.55&&dz>.3&&dz<1.5&&v<2.1&&q.x*sign(d.x)>0.&&d.x*(rh(s+12.)-.5)>0.)c=mix(vec3(.55,.42,.3),vec3(.9,.89,.86),rh(s+13.));}
  else{c=wall;float u=q.x/RW+.5;
    float fx=.08+rh(s+14.)*.45,fw=.3+rh(s+15.)*.2;if(u>fx&&u<fx+fw&&v<.82){vec3 so=mix(mix(vec3(.38,.32,.3),vec3(.28,.36,.5),rh(s+16.)),vec3(.62,.3,.22),step(.8,rh(s+17.)));c=so*(v>.42?1.:.82);if(v>.82-.05)c*=1.1;}
    float px=fx+fw*.5;if(abs(u-px)<.06+rh(s+18.)*.06&&v>1.25&&v<1.8)c=mix(vec3(.3,.42,.55),vec3(.7,.55,.3),rh(s+19.))*(.75+.4*rh(s+20.));
    if(rh(s+21.)>.5){float bx=fx>.4?.07:.72;if(u>bx&&u<bx+.2&&v<1.95){c=vec3(.4,.29,.19);float sh=fract(v*2.4);if(sh>.12)c=mix(vec3(.35,.25,.2),vec3(.6,.5,.35),rh(floor(u*40.)+floor(v*2.4)*7.+s));}}
    if(lit>.5&&rh(s+22.)>.6&&u>.55&&u<.62&&v>.9&&v<1.4)c=vec3(.4,.6,.9)*2.5;}
  float dep=clamp(-q.z/RD,0.,1.),day=(1.-uNight)*(.62-.42*dep)*(t==ty&&d.y>0.?.55:1.);
  vec3 L=c*(day*vec3(1.,.97,.93)+lit*(1.15-.35*dep)*vec3(1.,.76,.48)+(1.-lit)*uNight*.035+.012);
  float ax=vLoc.x/vWin.x+.5,ay=vLoc.y/vWin.y+.5,cl=rh(s+23.)*.38,cr=rh(s+24.)*.38,bl=step(.7,rh(s+25.))*rh(s+26.)*.55;
  vec3 cu=mix(vec3(.88,.85,.78),mix(vec3(.62,.27,.22),vec3(.3,.42,.58),rh(s+27.)),step(.62,rh(s+28.)));
  if(ax<cl||ax>1.-cr){float f=.86+.14*sin(vLoc.x*55.);L=cu*f*((1.-uNight)*.55+lit*1.1+.02);}
  if(ay>1.-bl){float f=step(.25,fract(vLoc.y*14.));L=mix(vec3(.62,.6,.56),vec3(.85,.83,.78),f)*((1.-uNight)*.5+lit*.9+.02);}
  return L;}`)
      // v153: every pane hangs a hair out of true (its reflection sits a little differently from the next one) and is slightly wavy
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{vec3 wv=vIX*((fract(vSeed*17.3)-.5)*.034+.004*sin(vLoc.y*6.+vSeed*40.))+vIY*((fract(vSeed*53.7)-.5)*.026+.004*sin(vLoc.x*5.+vSeed*70.));normal=normalize(normal+mat3(viewMatrix)*wv);}')
      .replace('#include <emissivemap_fragment>','if(gIn(vRP))discard;\n#include <emissivemap_fragment>\nvec3 vv=normalize(cameraPosition-vRP);float gCt=clamp(abs(dot(vv,vIZ)),0.,1.),gFr=.11+.89*pow(1.-gCt,5.);vec2 gBr=gBreak(vRP,vIZ);gFr*=1.-gBr.x;totalEmissiveRadiance+=roomCol(uLit)*(1.-gFr)*mix(.62,.8,gBr.x);')
      .replace('gl_FragColor = vec4( outgoingLight, diffuseColor.a );','vec4 gm=gMir(vRP,vIZ);outgoingLight=totalEmissiveRadiance+mix(radiance,gm.rgb,gm.a)*gFr+reflectedLight.directSpecular;outgoingLight=mix(outgoingLight,vec3(clamp(dot(irradiance,vec3(.24))+.05,.05,1.6)),gBr.y*.75);gl_FragColor=vec4(outgoingLight,diffuseColor.a);')};
  try{XENV.push(m)}catch(e){}m.customProgramCacheKey=()=>'wcroom153';return m}
