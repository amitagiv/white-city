// ---------------------------------------------------------------- v167: the wall material of the town (WALLX): Jerusalem stone, plaster, concrete.
// One shader for house walls, garden walls and every plain part, on phones too. Everything is measured in metres on the wall itself (world space along
// the wall and up from its foot), so nothing stretches and nothing repeats: each stone block has its own length, tone, tint and piece of chipped face,
// joints with depth; plaster has grain, tonal patches, rain streaks, hairline cracks, dirt splashed up at the foot. Three shared maps (tools/tex/wall167.py).
// kind: 0 plaster, 1 stone blocks, 2 concrete / plain painted parts. o.foot = the material has uv.y in storeys of 3.05 m from the foot of the wall.
// Ground kinds for every town (v167): 5 asphalt, 6 pavement slabs, 7 lawn, 8 open ground coloured by its vertices; the same photo scans as Even Yehuda
// (window.__TX = one shared copy of each picture), laid out in world metres and turned/blended so they never repeat.
{const TL=new THREE.ImageLoader(),M=new Map();window.__TX=(f,srgb,keep)=>{let p=M.get(f);if(!p)M.set(f,p=new Promise(res=>TL.load((window.__MODEL_BASE||'')+'tex/ey/'+f,im=>{if(keep)im.__wcKeep=1;const t=new THREE.Texture(im);t.format=THREE.RGBFormat;t.wrapS=t.wrapT=THREE.RepeatWrapping;
  t.anisotropy=window.__MT0==='1'?4:Math.min(window.__LITE?4:8,renderer.capabilities.getMaxAnisotropy());if(srgb)t.encoding=THREE.sRGBEncoding;t.needsUpdate=true;res(t)},undefined,()=>res(null))));return p}}
const WALLX=(()=>{
  const U={wxP:{value:null},wxS:{value:null},wxW:{value:null},wxT:{value:null},wxA:{value:1}};let asked=0;
  const load=()=>{if(asked)return;asked=1;const B=(window.__MODEL_BASE||'')+'tex/ey/',L=new THREE.TextureLoader(),AN=window.__MT0==='1'?4:Math.min(window.__LITE?4:8,renderer.capabilities.getMaxAnisotropy());
    const flat=new THREE.DataTexture(new Uint8Array([128,128,128,255]),1,1,THREE.RGBAFormat),none=new THREE.DataTexture(new Uint8Array([128,0,0,255]),1,1,THREE.RGBAFormat),none2=new THREE.DataTexture(new Uint8Array([0,128,128,255]),1,1,THREE.RGBAFormat);none2.needsUpdate=true;flat.needsUpdate=none.needsUpdate=true;U.wxP.value=U.wxS.value=flat;U.wxW.value=none;U.wxT.value=none2;
    for(const[k,f]of[['wxP','wx_pl'],['wxS','wx_st'],['wxW','wx_we'],['wxT','wx_pt']])L.load(B+f+'.jpg',t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=AN;if(k!=='wxW')t.__wcKeep=1024;t.needsUpdate=true;U[k].value=t})};
  const HEAD=`uniform sampler2D wxP,wxS,wxW,wxT;uniform float wxA;varying vec3 vXW;varying vec3 vXN;
float wxH(vec2 p){p=fract(p*vec2(.1031,.1030)+.137);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float wxJ(float i,float r){return i*.46+(wxH(vec2(i,r))-.5)*.25;}
`;
  const V0='varying vec3 vXW;varying vec3 vXN;\n',V1=`#include <worldpos_vertex>
{vec4 xw=vec4(transformed,1.);vec3 xn=objectNormal;
#ifdef USE_INSTANCING
xw=instanceMatrix*xw;xn=mat3(instanceMatrix)*xn;
#endif
vXW=(modelMatrix*xw).xyz;vXN=normalize(mat3(modelMatrix)*xn);}`;
  const body=(kind,o)=>`#include <color_fragment>
vec3 xT,xB;vec2 xD=vec2(0.);float xR=0.;
{vec3 N=normalize(vXN);float tp=${kind===9?'0.':'step(.72,abs(N.y))'};vec2 tn=normalize(vec2(-N.z,N.x)+vec2(1e-5,0.));xT=mix(vec3(tn.x,0.,tn.y),vec3(1.,0.,0.),tp);xB=mix(vec3(0.,1.,0.),vec3(0.,0.,1.),tp);
 float up=${o.foot?'vUv.y*3.05':'vXW.y'};vec2 q=mix(vec2(dot(vXW.xz,tn),up),vXW.xz,tp);vec3 col=diffuseColor.rgb;float px=max(fwidth(q.x),fwidth(q.y));
 vec3 we=texture2D(wxW,q*.16+vec2(.0,.13)).rgb;${kind>4&&kind<9?'q=vXW.xz;':''}float big=texture2D(wxW,q.yx*.043+.31).r-.5;float hood=texture2D(wxW,vXW.xz*.0061).r;
${kind===1?`
 // blocks: rows of 25 cm (garden walls 20 cm), lengths 21-71 cm. v171, from the walk videos: some walls sawn and smooth, some split; in some blocks worm holes
 const float RH=${(o.row||.25).toFixed(3)};float row=floor(q.y/RH),fy=q.y-row*RH,x=q.x+wxH(vec2(row,3.))*9.,i=floor(x/.46);if(x<wxJ(i,row))i-=1.;else if(x>wxJ(i+1.,row))i+=1.;
 float l=wxJ(i,row),r=wxJ(i+1.,row),h1=wxH(vec2(i,row)+.5),h2=wxH(vec2(row,i)+7.7);vec4 ed=vec4(x-l,r-x,fy,RH-fy);float ro=mix(.22,1.5,smoothstep(.46,.64,hood+(h2-.5)*.1)),pb=step(.84,fract(h1*7.3+h2*3.1));vec3 pt=texture2D(wxT,q*.9+vec2(h2*3.,h1*7.)).rgb;
 vec3 f=texture2D(wxS,q*vec2(h1>.5?.9:-.9,.9)+vec2(h1*7.,h2*5.)).rgb;vec3 f2=texture2D(wxS,q*.31+h2).rgb;float e=min(min(ed.x,ed.y),min(ed.z,ed.w))+(f2.b-.5)*.009;
 float jw=.0036,jt=(1.-smoothstep(jw-px,jw+px,e))*min(1.,jw*2.6/max(px,1e-4)),nk=1.-smoothstep(.004,.02,px);
 col*=mix(.9,1.08,h1)*mix(vec3(1.05,.99,.88),vec3(1.01,1.,.96),h2)*(h2>.92?vec3(1.02,.93,.83):vec3(1.));
 {float t=(f.b-.5)*.46*ro*wxA+(f2.b-.5)*.3*ro;col*=(1.+t)*mix(vec3(1.),vec3(1.06,.97,.84),clamp(-t*2.6,0.,1.));}col*=1.+(pt.b-.5)*.5*max(1.3-ro,0.)*wxA+(pt.g-.5)*.3;float ph=pt.r*mix(.45*ro*step(.55,h2),1.,pb);col*=1.-.6*ph*vec3(.88,1.,1.14);col*=1.-.13*(1.-smoothstep(.003,.02,e))*nk;col*=mix(vec3(1.),vec3(.8,.78,.68),pb*.7);
 col*=vec3(.95,.98,1.13);col=mix(col,diffuseColor.rgb*vec3(.24,.21,.17),jt*.9);
 vec4 b=1.-smoothstep(vec4(.0),vec4(.03),ed);xD=(vec2(b.y-b.x,b.w-b.z)*.75*nk+(f.rg-.5)*1.3*ro)*(1.-jt);if(${o.foot?'h1>-1.':'h1>-1.'})xR=.04-(f.b-.5)*.2;
 col*=1.+(we.r-.5)*.26+big*.22;col*=1.-we.b*.24*hood*1.6*(1.-tp);
`:kind===0?`
 vec3 a=texture2D(wxP,q*.8).rgb,c=texture2D(wxP,q.yx*.21+.37).rgb;float gr=mix(.55,1.35,smoothstep(.35,.65,hood));
 col*=1.+((a.b-.5)*.42*gr+(c.b-.5)*.26)*wxA;col*=1.+(we.r-.5)*.24+big*.26;
 float ck=we.g*smoothstep(.1,.2,big)*(1.-smoothstep(.006,.03,px));col*=1.-.24*ck;
 col*=mix(vec3(1.),vec3(.74,.71,.66),we.b*(.35+hood)*.75*(1.-tp));
 xD=(a.rg-.5)*.85*gr+(c.rg-.5)*.45;xD.y-=ck*.35;xR=.05*we.b;
`:kind===3?`
 vec3 a=texture2D(wxP,q*.8).rgb;float gl=smoothstep(.05,.22,dot(col,vec3(.333)));col*=mix(1.,1.+(a.b-.5)*.4*wxA+(we.r-.5)*.3+big*.3,gl);
 col*=mix(vec3(1.),vec3(.74,.71,.66),we.b*(.35+hood)*.7*(1.-tp)*gl);xD=(a.rg-.5)*.9*gl;xR=.05*we.b;
`:kind===4?`
 // crazy paving: random flat stones 20-50 cm with sand joints (terraces)
 vec2 g=q*3.3,gi=floor(g);float d1=9.,d2=9.;vec2 id=gi;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c=gi+vec2(float(i),float(j));vec2 o=vec2(wxH(c),wxH(c+31.7))*.8+.1;float d=length(c+o-g);if(d<d1){d2=d1;d1=d;id=c;}else d2=min(d2,d);}
 float e=(d2-d1)*.158,h1=wxH(id+3.3),nk=1.-smoothstep(.006,.03,px),jt=(1.-smoothstep(.004-px,.007+px,e+(we.r-.5)*.004));vec3 f=texture2D(wxS,q*.7+h1*5.).rgb;
 float h3=wxH(id+17.3);vec3 pt=texture2D(wxT,q*.8+h1*3.).rgb;col*=(h3>.9?vec3(.66,.44,.42):mix(vec3(.80,.77,.74),vec3(.74,.78,.83),wxH(id+9.1)))*mix(.86,1.12,h1);col*=1.+(f.b-.5)*.42+(pt.g-.5)*.4+(we.r-.5)*.3;col*=1.-.25*smoothstep(.8,1.,pt.r)*step(.7,h1);col=mix(col,diffuseColor.rgb*vec3(.34,.31,.27),jt*.85*nk+.12*(1.-nk));xD=(f.rg-.5)*.45*(1.-jt);
`:kind===9?`
 // clay roof tiles: along the eaves and up the slope, 2.5 m of real tiles per picture
 xB=normalize(cross(vec3(xT.x,0.,xT.z),N));if(xB.y<0.)xB=-xB;q.y=vXW.y/max(sqrt(1.-N.y*N.y),.2);vec3 g1=pow(texture2D(gC,q*.4).rgb,vec3(2.2)),n1=texture2D(gN,q*.4).rgb;float lv=dot(col,vec3(.333));
 col=g1*1.05*mix(1.,lv,.7)*(1.+(we.r-.5)*.5+big*.5);xD=(n1.xy-.5)*2.*(1.-smoothstep(.01,.06,px));
`:kind>4?`
 {float s=${[.3333,.25,.4,.5][kind-5]};vec2 u=q*s,u2=mat2(.8,-.6,.6,.8)*u*.83+vec2(.37,.71);float bl=smoothstep(.38,.62,texture2D(wxW,q*.037).r)${kind===6?'*0.':''};float lv=dot(col,vec3(.333));
 vec3 g1=pow(texture2D(gC,u).rgb,vec3(2.2)),n1=texture2D(gN,u).rgb;${kind===6?'':'g1=mix(g1,pow(texture2D(gC,u2).rgb,vec3(2.2)),bl);vec3 n2=texture2D(gN,u2).rgb;n2.xy=(n2.xy-.5)*mat2(.8,-.6,.6,.8)+.5;n1=mix(n1,n2,bl);'}
 ${kind===5?`col=g1/vec3(.082,.08,.071)*vec3(.084,.084,.083)*mix(1.,lv,.45)*(1.+(we.r-.5)*.3+big*.5);col*=1.-.3*smoothstep(.62,.8,texture2D(wxW,q*.071+.4).r);xR=-.12*smoothstep(.6,.8,we.r);`
  :kind===6?`col=g1/vec3(.396,.343,.271)*vec3(.372,.332,.285)*mix(1.,lv,.6)*(1.+(we.r-.5)*.36+big*.35);{vec2 gc=floor(q*3.),gp=(q*3.-gc-.2-.6*vec2(wxH(gc),wxH(gc+5.)))*.333;float gr=wxH(gc+11.);col*=1.+(gr>.86?.45:gr<.05?-.35:0.)*(1.-smoothstep(.008,.014,length(gp)+(we.r-.5)*.012))*(1.-smoothstep(.004,.02,px));}/* trodden chewing gum */`
  :kind===7?`col=g1/vec3(.123,.137,.035)*mix(vec3(.058,.088,.022),vec3(.115,.115,.05),smoothstep(.1,.42,big+(we.r-.5)*.35))*clamp(.55+lv*.8,.6,1.15);`
  :`float gr=smoothstep(.0,.05,col.g-col.r);vec3 sd=pow(texture2D(gS,q*.55).rgb,vec3(2.2))/vec3(.297,.216,.125);col*=mix(sd,g1/vec3(.123,.137,.035),gr)*.62*(1.+(we.r-.5)*.4+big*.4);`}
 xD=(n1.xy-.5)*${['1.5','1.3','1.6','1.2'][kind-5]}*(1.-smoothstep(.01,.08,px));}
`:`
 vec3 a=texture2D(wxP,q*1.25+vXW.y*.37).rgb;col*=1.+(a.b-.5)*.4*wxA+(we.r-.5)*.3+big*.12;col*=1.-we.b*.22*(1.-tp);xD=(a.rg-.5)*.9;
`}
${o.foot?` // the foot: earth splashed up by rain, a damp dark line at the ground, a little green in places
 {float y=q.y+(we.r-.5)*.5;float sp=exp(-max(y,0.)*3.2);col*=mix(vec3(1.),vec3(.80,.70,.58),sp*.75);col*=1.-.3*(1.-smoothstep(0.,.09,q.y));
  float mo=smoothstep(.55,.75,texture2D(wxW,q*.41).r+big*.6)*(1.-smoothstep(.1,.9,q.y));col=mix(col,col*vec3(.66,.74,.55),mo*.6);}
`:''}${o.base?` {float db=1.-smoothstep(.05,1.3,vXW.y+(we.r-.5)*.8);col*=mix(vec3(1.),vec3(.78,.71,.62),db*.8);}
`:''} diffuseColor.rgb=max(col,0.);}`;
  const SX=window.__SX171=!window.__MOB&&!window.__LITE&&window.__WCQ!=='med'||/[?&]gndhi/.test(location.search)?'2.jpg':'.jpg';
  const GT_={5:['asph4_c'+SX,'asph4_n'+SX,1],6:['paver4_c'+SX,'paver4_n'+SX,1],7:['hd/lawn_c.jpg','hd/lawn_n.jpg'],8:['hd/lawn_c.jpg','hd/lawn_n.jpg'],9:['roof3_diff.jpg','roof3_nor.jpg']},GU={};
  const ground=k=>{if(GU[k])return GU[k];const f=GT_[k],G=GU[k]={gC:{value:U.wxP.value},gN:{value:U.wxP.value},gS:{value:U.wxP.value}},hd=k===7||k===8||!!f[2];__TX(f[0],1,hd).then(t=>{if(t)G.gC.value=t});__TX(f[1],0,hd).then(t=>{if(t)G.gN.value=t});if(k===8)__TX('hd/sand_c.jpg',1,1).then(t=>{if(t)G.gS.value=t});return G};
  function apply(m,kind,o){o=o||{};load();if(kind>4){m.map=m.normalMap=m.roughnessMap=null;m.userData.wxg=kind;m.roughness=kind===5?.88:kind===9?.8:.95;m.envMapIntensity=.9}else if(kind===2||kind===3)m.envMapIntensity=Math.max(m.envMapIntensity,.85);const GR=kind>4?ground(kind):null;const ob=m.onBeforeCompile,ok=m.customProgramCacheKey,had=o.keep;m.onBeforeCompile=(s,r)=>{if(had&&ob)ob.call(m,s,r);Object.assign(s.uniforms,U,GR);
      s.vertexShader=V0+s.vertexShader.replace('#include <worldpos_vertex>',V1);
      s.fragmentShader=HEAD+(GR?'uniform sampler2D gC,gN,gS;\n':'')+s.fragmentShader.replace('#include <color_fragment>',body(kind,o)).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+xR,.05,1.);')
        .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
normal=normalize(normal+(viewMatrix*vec4(xT*xD.x+xB*xD.y,0.)).xyz*${(o.ns||1).toFixed(2)});`)};
    m.customProgramCacheKey=()=>(had&&ok?ok.call(m):'')+'wallx'+kind+(o.row||'')+(o.foot?'f':'')+(o.base?'b':'')+(o.ns||'');
    if(o.foot){m.map=m.map||null}m.extensions=Object.assign({derivatives:true},m.extensions);m.needsUpdate=true;return m}
  // every painted part without a picture of its own (posts, kerbs, slabs, frames, steps) gets grain and stains on phones too (PC: tex118.js)
  const seen=new WeakSet();if((window.__MOB||window.__LITE)&&!window.__ULTRA&&!window.__MIN&&!/[?&]notd/.test(location.search)){let k=0;setTimeout(function f(){for(const O of[window.__N3,window.__EYMATS])if(O)for(const n in O)for(const m of[].concat(O[n])){
      if(!m||!m.isMeshStandardMaterial||seen.has(m))continue;seen.add(m);if(m.map||m.normalMap||m.bumpMap||m.alphaMap||m.skinning||m.metalness>.5||m.clearcoat>0||(m.transparent&&m.opacity<.92)||(m.userData&&m.userData.noTD)||(m.defines&&m.defines.USE_UV!==undefined))continue;
      if(m.emissive&&m.emissiveIntensity>0&&m.emissive.r+m.emissive.g+m.emissive.b>.06)continue;if(/wallx/.test(m.customProgramCacheKey()))continue;apply(m,2,{keep:1,ns:.6})}if(++k<4)setTimeout(f,5000)},2500)}
  return window.__WALLX={U,apply}})();
