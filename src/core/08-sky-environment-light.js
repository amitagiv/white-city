/* ---------- sky, environment, light ---------- */
const hemi=new THREE.HemisphereLight(0xffffff,0x888888,.6),sun=new THREE.DirectionalLight(0xffffff,1);
sun.castShadow=true;sun.shadow.mapSize.set(...(window.__MT0==='1'?[768,768]:(window.__LITE||window.__MOB)&&!/[?&]pp\b/.test(location.search)?[1024,1024]:window.__MAC||window.__WCQ==='med'?[1536,1536]:[2048,2048]));sun.shadow.radius=1.9;sun.shadow.bias=-.0004;sun.shadow.normalBias=.006;
scene.add(hemi,sun,sun.target);
/*@include src/csm.js*/
/*@include src/wet.js*/
/*@include src/surfx.js*/
/*@include src/lodinst.js*/
const roomLights=[0,1].map(()=>{const l=new THREE.PointLight(0xffe9c8,0,15,1.6);l.position.set(0,-50,0);scene.add(l);return l});
const skyU={top:{value:new THREE.Color()},hor:{value:new THREE.Color()},sd:{value:new THREE.Vector3(0,1,0)},sc:{value:new THREE.Color()},nt:{value:0},ti:UT,cl:{value:new THREE.Color()},cvU:{value:.72},uFg:{value:0},uSt:{value:1},uC0:{value:null},uC1:{value:null},uCk:{value:1},uCo:{value:0},uCy:{value:0},uCp0:{value:new THREE.Vector3()},uCp1:{value:new THREE.Vector3()}};
const sky=new THREE.Mesh(new THREE.SphereGeometry(900,32,20),new THREE.ShaderMaterial({uniforms:skyU,side:THREE.BackSide,depthWrite:false,fog:false,
 vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 // v145: fair-weather heaps in 3-5 height layers (flat grey base, bright round top, silver edge at the sun), wispy cirrus, deeper blue overhead
 fragmentShader:(window.__LITE||window.__MOB?'#define OCT 4\n#define LAY 3\n':'#define OCT 5\n#define LAY 5\n')+`varying vec3 d;uniform vec3 top,hor,sd,sc,cl,uCp0,uCp1;uniform float nt,ti,cvU,uFg,uSt,uCk,uCo,uCy;uniform sampler2D uC0,uC1;
vec2 octE(vec3 n){n/=abs(n.x)+abs(n.y)+abs(n.z);vec2 f=n.xz;if(n.y<0.){vec2 s=vec2(n.x>=0.?1.:-1.,n.z>=0.?1.:-1.);f=(1.-abs(n.zx))*s;}return f*.5+.5;}
vec4 cM(sampler2D t,vec3 n,vec3 off){float D=(1500.-uCy)/(abs(n.y)<.03?sign(n.y+.0001)*.03:n.y);D=D>0.?min(D,30000.):9000.;vec3 q=normalize(n*D+off);return texture2D(t,octE(q));}
float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<OCT;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.1;a*=.5;}return s;}
float bl(vec2 p){float a=.5,s=0.;for(int i=0;i<3;i++){s+=a*(1.-abs(n2(p)*2.-1.));p=mat2(1.7,1.3,-1.3,1.7)*p+3.7;a*=.5;}return s;}
// cumulus density: big patches x billowy detail
float cu(vec2 p,float cov){float b=fb(p*.55+vec2(3.1,9.2)),g=fb(p*1.9);float v=b*.62+g*.38+(bl(p*3.1)-.55)*.17;return smoothstep(cov,cov+.105,v);}
void main(){vec3 n=normalize(d),L=normalize(sd);float y=max(n.y,0.);
 float s=max(dot(n,L),0.),day=1.-nt;
 vec3 c=mix(hor,top,pow(y,.42));c=mix(c,top*vec3(.62,.74,.9),smoothstep(.12,.9,y)*.75*day);
 c+=sc*(pow(s,1400.)*6.+pow(s,60.)*.22+pow(s,8.)*.12);
 float st=step(.9985,h(floor(n*300.)))*nt*nt*smoothstep(.06,.3,n.y);c+=vec3(st*.8*uSt);
 if(uCo>.5&&(n.y>0.||uCy>1000.)){
  vec2 hp=n.xz/(max(n.y,0.)+.08)*.55+ti*.0025;float ci=fb(vec2(hp.x*1.1,hp.y*4.2)+fb(hp*2.)*1.6);c=mix(c,mix(cl,vec3(1.),.4)*mix(.35,1.,day)+sc*pow(s,6.)*.4,smoothstep(.5,.9,ci)*.3*smoothstep(.05,.35,n.y));
  vec4 a=cM(uC0,n,uCp0),b=cM(uC1,n,uCp1),q=uCk>.999?b:mix(a,b,uCk);vec3 K=(sc*mix(.95,1.12,day))*q.r*q.r*1.55+mix(top*.55+hor*.5,cl*.8,.45)*q.g*q.g*.62;K=mix(dot(K,vec3(.33))*vec3(.13,.16,.24)+hor*q.g*.35,K,day);
  float m=uCy>1000.?1.:smoothstep(.0,.13,n.y);K=mix(hor*(1.-q.a),K,mix(.35,1.,m));c=mix(c,c*q.a+K,uCy>1000.?1.:smoothstep(0.,.05,n.y));
 }else if(n.y>.0){
  vec2 hp=n.xz/(n.y+.08)*.55+ti*.0025;float ci=fb(vec2(hp.x*1.1,hp.y*4.2)+fb(hp*2.)*1.6);
  c=mix(c,mix(cl,vec3(1.),.4)*mix(.35,1.,day)+sc*pow(s,6.)*.4,smoothstep(.46,.85,ci)*.42*smoothstep(.05,.35,n.y));
  float cov=cvU-.165;vec2 ld=normalize(L.xz+vec2(.0001));
  // three heights of the same cloud field: the tops shift toward the horizon, which gives the heaps a flat base and a round top
  vec3 acc=vec3(0.);float tr=1.;
  for(int i=0;i<LAY;i++){float t=float(i)/float(LAY-1);vec2 p=n.xz*(1.+t*.16)/(n.y+.13)*1.15+ti*.006;float q=cu(p,cov+t*t*.17);if(q<.004)continue;
   float o1=cu(p+ld*.10,cov+.05),o2=cu(p+ld*.24,cov+.09);float sh=exp(-(o1*1.0+o2*.8+(1.-t)*.55*q));
   vec3 col=mix(mix(cl*.50+hor*.14,cl*.56,t),cl*1.12+sc*.05,sh)+sc*pow(s,10.)*.55*(1.-q)*sh;float a=q*mix(.62,.5,t);acc+=tr*a*col;tr*=1.-a;}
  float m=smoothstep(.015,.16,n.y);c=mix(c,c*tr+acc,m);}
 c=mix(c,hor*1.02,pow(1.-max(n.y,0.),14.)*.35);
 if(uFg>.001)c=mix(c,hor*mix(1.,1.08,y),uFg*mix(1.,.86,smoothstep(.25,1.,y)));gl_FragColor=vec4(c,1.);
 #include <encodings_fragment>
}
`}));
sky.frustumCulled=false;sky.renderOrder=-1;scene.add(sky);
const PAL={n:{top:'#0b1424',hor:'#2c3240',sun:'#c4b48e',hem:'#8a7d62',gr:'#3a3226',cl:'#2a2e38'},d:{top:'#3c5f93',hor:'#ffb27c',sun:'#ffac68',hem:'#c8b4b0',gr:'#75625a',cl:'#f0a88c'},y:{top:'#5c97da',hor:'#bcd5ec',sun:'#fff7ec',hem:'#d3d9e0',gr:'#b0a494',cl:'#ffffff'}};
// v129: live light knobs (calibrated against KartaView street photos of Even Yehuda; tests change them at runtime)
const LT=window.__LIGHT={sun:1.06,hemi:3,fogN:.7,fogF:1.15,fogNM:.7,fogFM:1.15};window.__PAL=PAL;
const pal3=(k,e)=>{const a=C(PAL.n[k]),b=C(PAL.d[k]),c=C(PAL.y[k]);return e<.04?a.lerp(b,smooth(-.22,.04,e)):b.lerp(c,smooth(.04,.34,e))};
const ENV={};let envNow='';
(function(){
  try{const pm=new THREE.PMREMGenerator(renderer);
  for(const k in PAL){const t=tex(512,256,g=>{const p=PAL[k],gr=g.createLinearGradient(0,0,0,128);gr.addColorStop(0,p.top);gr.addColorStop(.75,p.hor);gr.addColorStop(1,p.hor);g.fillStyle=gr;g.fillRect(0,0,512,130);
    if(k!=='n'){for(let i=0;i<40;i++){g.fillStyle='rgba(255,255,255,.1)';g.beginPath();g.ellipse(sr()*512,20+sr()*80,20+sr()*40,4+sr()*8,0,0,7);g.fill()}const s=g.createRadialGradient(150,k==='y'?30:104,0,150,k==='y'?30:104,40);s.addColorStop(0,'#fff');s.addColorStop(.25,'#fff6e0');s.addColorStop(1,'rgba(255,240,210,0)');g.fillStyle=s;g.fillRect(90,0,130,160)}
    for(let x=0;x<512;){const w=10+sr()*26,hh=8+sr()*34;g.fillStyle=k==='n'?'#16222e':k==='d'?'#8a6f6a':'#aab4b8';g.fillRect(x,128-hh,w,hh);if(k==='n')for(let i=0;i<8;i++){g.fillStyle='#ffc877';g.fillRect(x+sr()*w,128-sr()*hh,2,2)}x+=w+sr()*8}
    g.fillStyle=k==='n'?'#141a22':k==='d'?'#5a4d48':'#6f6f6a';g.fillRect(0,128,512,128)});
    t.mapping=THREE.EquirectangularReflectionMapping;ENV[k]=pm.fromEquirectangular(t).texture;t.dispose()}
  }catch(e){}
})();
/*@include src/wx.js*/
let nightF=0;
function updateSky(hour,px,pz){
  // v155: the real sun of the date over Even Yehuda (height and direction)
  const SD=WX.sun(hour),e=SD[1];nightF=smooth(.12,-.1,e);
  skyU.top.value.copy(pal3('top',e));skyU.hor.value.copy(pal3('hor',e));skyU.sc.value.copy(pal3('sun',e)).multiplyScalar(e<-.1?.12:1);skyU.cl.value.copy(pal3('cl',e));skyU.nt.value=nightF;
  const ek=e<-.04?'n':e<.22?'d':'y';if(ek!==envNow&&ENV[ek]){envNow=ek;scene.environment=ENV[ek]}
  scene.fog.color.copy(skyU.hor.value);{const FM=window.__MOB||window.__LITE;const V=window.__FARV,E=V&&V.lim?V.R:camera.far;/* v185: haze only hides the end of what is drawn (it used to start 110 m away) */scene.fog.near=E*(FM?LT.fogNM:LT.fogN);scene.fog.far=E*(FM?LT.fogFM:LT.fogF);if(V&&V.k>0){const q=V.k,e=V.far;scene.fog.near=lerp(scene.fog.near,e*.8,q);scene.fog.far=lerp(scene.fog.far,e*1.1,q)}}
  let dx=SD[0],dy=e,dz=SD[2];if(e<-.02){dx=.35;dy=.8;dz=-.4}const l=hyp(dx,dy,dz);dx/=l;dy=Math.max(dy/l,.12);dz/=l;
  skyU.sd.value.set(dx,e<-.02?-1:dy,dz);
  sun.color.copy(pal3('sun',e));sun.intensity=(INTON&&window.__intDim?.25:1)*(e<-.02?.5*nightF+.06:lerp(.9,2.4,smooth(0,.4,e))*lerp(1,LT.sun,smooth(0,.3,e)));
  hemi.color.copy(pal3('hem',e));hemi.groundColor.copy(pal3('gr',e));hemi.intensity=lerp(.42*LT.hemi,.6,nightF)*(INTON&&window.__intDim?.3:1);
  // v112: snap the shadow camera to whole shadow texels in light space (the 3 m world grid made edges crawl)
  {const HX_=px,HZ_=pz;if(game.mode!=='menu'){/* v170: the fine tile lies in front of the camera, not half behind it */const m=camera.matrixWorld.elements,q=hyp(m[8],m[10])||1,f=CSM.R1/CSM.RAT*.5*Math.min(1,q*1.5);px-=m[8]/q*f;pz-=m[10]/q*f}const l=Math.hypot(dx,dy,dz)||1,zx=dx/l,zy=dy/l,zz=dz/l;let xx=zz,xz=-zx;const xl=Math.hypot(xx,xz)||1;xx/=xl;xz/=xl;const yx=zy*xz,yy=zz*xx-zx*xz,yz=-zy*xx;
    const T=CSM.snap(),u=Math.round((px*xx+pz*xz)/T)*T,py=game.mode==='menu'?groundY(px,pz):focus.y,wy=Math.round((px*yx+py*yy+pz*yz)/T)*T,dd=px*zx+py*zy+pz*zz;
    const tx=xx*u+yx*wy+zx*dd,ty=yy*wy+zy*dd,tz=xz*u+yz*wy+zz*dd;sun.target.position.set(tx,ty,tz);sun.position.set(tx+zx*CSM.D,ty+zy*CSM.D,tz+zz*CSM.D);CSM.set(u,wy,dd);CSM.frame(HX_,HZ_,!INTON);px=HX_;pz=HZ_}
  WET.light(e);WET.upd();
  for(const f of FAC)f.emissiveIntensity=nightF*1.15;signMat.emissiveIntensity=.08+nightF*1.1;shopSignMat.emissiveIntensity=.12+nightF*1.5;frontMat.emissiveIntensity=nightF*.8;
  UG.value=lerp(.26,.4,nightF);for(const r of roomLights)r.intensity=lerp(.5,1.1,nightF);
  bulbMat.color.copy(C('#8a8f8c')).lerp(C('#ffd889').multiplyScalar(2.4),nightF);poolMat.opacity=nightF*.42;poolIM.visible=nightF>.02;
  glowLine.color.copy(C('#31444c')).lerp(C('#7fe6ea').multiplyScalar(1.8),nightF);redMat.color.setRGB(.4+2.2*nightF*(Math.sin(UT.value*3)>0?1:.1),.03,.03);
  waterMat.color.copy(C('#2a93a6')).multiplyScalar(lerp(1,.35,nightF));foamMat.opacity=lerp(.62,.25,nightF);
}
/*@include src/clouds.js*/
