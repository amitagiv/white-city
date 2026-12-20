/* ---------- sky, environment, light ---------- */
const hemi=new THREE.HemisphereLight(0xffffff,0x888888,.6),sun=new THREE.DirectionalLight(0xffffff,1);
sun.castShadow=true;sun.shadow.mapSize.set(window.__MAC||window.__WCQ==='med'?2048:4096,window.__MAC||window.__WCQ==='med'?2048:4096);sun.shadow.radius=2.2;const sc=sun.shadow.camera;sc.left=sc.bottom=-105;sc.right=sc.top=105;sc.near=10;sc.far=420;sun.shadow.bias=-.0004;sun.shadow.normalBias=.025;
scene.add(hemi,sun,sun.target);
const roomLights=[0,1].map(()=>{const l=new THREE.PointLight(0xffe9c8,0,15,1.6);l.position.set(0,-50,0);scene.add(l);return l});
const skyU={top:{value:new THREE.Color()},hor:{value:new THREE.Color()},sd:{value:new THREE.Vector3(0,1,0)},sc:{value:new THREE.Color()},nt:{value:0},ti:UT,cl:{value:new THREE.Color()},cvU:{value:.72}};
const sky=new THREE.Mesh(new THREE.SphereGeometry(900,32,20),new THREE.ShaderMaterial({uniforms:skyU,side:THREE.BackSide,depthWrite:false,fog:false,
 vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 d;uniform vec3 top,hor,sd,sc,cl;uniform float nt,ti,cvU;float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n2(p);p=p*2.03+7.1;a*=.5;}return s;}'
 +'void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec3 c=mix(hor,top,pow(y,.5));float s=max(dot(n,normalize(sd)),0.);c+=sc*(pow(s,1400.)*6.+pow(s,60.)*.22+pow(s,8.)*.12);float st=step(.9985,h(floor(n*300.)))*nt*nt*smoothstep(.06,.3,n.y);c+=vec3(st*.8);'
 +'if(n.y>.0){vec2 hp=n.xz/(n.y+.08)*.55+ti*.0025;float ci=fb(vec2(hp.x*1.2,hp.y*4.5)+fb(hp*2.)*1.5);c=mix(c,mix(cl,vec3(1.),.4)+sc*pow(s,6.)*.4,smoothstep(.55,.85,ci)*.35*smoothstep(.04,.3,n.y));vec2 p=n.xz/(n.y+.14)*1.05+ti*.006;vec2 w=vec2(fb(p*.8+3.1),fb(p*.8+7.7));float f=fb(p*1.7+w*1.3);float cov=cvU;float dns=smoothstep(cov,cov+.22,f);vec2 sdir=normalize(sd.xz+vec2(.0001))*.09;float f2=fb((p+sdir)*1.7+w*1.3),f3=fb((p+sdir*2.)*1.7+w*1.3);float occl=clamp((f2-cov)*2.2+(f3-cov)*1.4,0.,1.);float edge=1.-smoothstep(cov,cov+.12,f);vec3 lit=cl*mix(1.08,.58,occl)+sc*(pow(s,8.)*.6*edge+.06);vec3 base=mix(lit,cl*.52+hor*.18,smoothstep(.62,.92,f)*.5);float m=dns*smoothstep(.0,.18,n.y);c=mix(c,base,m*.93);}c=mix(c,hor*1.02,pow(1.-max(n.y,0.),9.)*.55);gl_FragColor=vec4(c,1.);\n#include <encodings_fragment>\n}'}));
sky.frustumCulled=false;sky.renderOrder=-1;scene.add(sky);
const PAL={n:{top:'#0b1424',hor:'#2c3240',sun:'#c4b48e',hem:'#8a7d62',gr:'#3a3226',cl:'#2a2e38'},d:{top:'#3c5f93',hor:'#ffb27c',sun:'#ffac68',hem:'#c8b4b0',gr:'#75625a',cl:'#f0a88c'},y:{top:'#8ab8e8',hor:'#dbe6ee',sun:'#fff0dc',hem:'#d3dbe4',gr:'#a3957e',cl:'#ffffff'}};
// v129: live light knobs (calibrated against KartaView street photos of Even Yehuda; tests change them at runtime)
const LT=window.__LIGHT={sun:.95,hemi:2,fogN:110,fogF:1500,fogNM:120,fogFM:800};window.__PAL=PAL;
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
let nightF=0;
function updateSky(hour,px,pz){
  const a=(hour-6)/12*PI,e=Math.sin(a);nightF=smooth(.12,-.1,e);
  skyU.top.value.copy(pal3('top',e));skyU.hor.value.copy(pal3('hor',e));skyU.sc.value.copy(pal3('sun',e)).multiplyScalar(e<-.1?.12:1);skyU.cl.value.copy(pal3('cl',e));skyU.nt.value=nightF;
  const ek=e<-.04?'n':e<.22?'d':'y';if(ek!==envNow&&ENV[ek]){envNow=ek;scene.environment=ENV[ek]}
  scene.fog.color.copy(skyU.hor.value);{const FM=window.__MOB||window.__LITE;scene.fog.near=lerp(FM?LT.fogNM:LT.fogN,90,nightF);scene.fog.far=lerp(FM?LT.fogFM:LT.fogF,600,nightF)}
  let dx=Math.cos(a),dy=e,dz=.45;if(e<-.02){dx=.35;dy=.8;dz=-.4}const l=hyp(dx,dy,dz);dx/=l;dy=Math.max(dy/l,.12);dz/=l;
  skyU.sd.value.set(dx,e<-.02?-1:dy,dz);
  sun.color.copy(pal3('sun',e));sun.intensity=(INTON&&window.__intDim?.25:1)*(e<-.02?.5*nightF+.06:lerp(.9,2.4,smooth(0,.4,e))*lerp(1,LT.sun,smooth(0,.3,e)));
  hemi.color.copy(pal3('hem',e));hemi.groundColor.copy(pal3('gr',e));hemi.intensity=lerp(.42*LT.hemi,.6,nightF)*(INTON&&window.__intDim?.3:1);
  // v112: snap the shadow camera to whole shadow texels in light space (the 3 m world grid made edges crawl)
  {const l=Math.hypot(dx,dy,dz)||1,zx=dx/l,zy=dy/l,zz=dz/l;let xx=zz,xz=-zx;const xl=Math.hypot(xx,xz)||1;xx/=xl;xz/=xl;const yx=zy*xz,yy=zz*xx-zx*xz,yz=-zy*xx;
    const T=(sc.right-sc.left)/sun.shadow.mapSize.x,u=Math.round((px*xx+pz*xz)/T)*T,w=Math.round((px*yx+pz*yz)/T)*T,dd=px*zx+pz*zz;
    const tx=xx*u+yx*w+zx*dd,ty=yy*w+zy*dd,tz=xz*u+yz*w+zz*dd;sun.target.position.set(tx,ty,tz);sun.position.set(tx+zx*160,ty+zy*160,tz+zz*160)}
  for(const f of FAC)f.emissiveIntensity=nightF*1.15;signMat.emissiveIntensity=.08+nightF*1.1;shopSignMat.emissiveIntensity=.12+nightF*1.5;frontMat.emissiveIntensity=nightF*.8;
  UG.value=lerp(.26,.4,nightF);for(const r of roomLights)r.intensity=lerp(.5,1.1,nightF);
  bulbMat.color.copy(C('#8a8f8c')).lerp(C('#ffd889').multiplyScalar(2.4),nightF);poolMat.opacity=nightF*.42;poolIM.visible=nightF>.02;
  glowLine.color.copy(C('#31444c')).lerp(C('#7fe6ea').multiplyScalar(1.8),nightF);redMat.color.setRGB(.4+2.2*nightF*(Math.sin(UT.value*3)>0?1:.1),.03,.03);
  waterMat.color.copy(C('#2a93a6')).multiplyScalar(lerp(1,.35,nightF));foamMat.opacity=lerp(.62,.25,nightF);
}
