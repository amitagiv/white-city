import sys,re
NEWCOMP=r"""const comp=M('varying vec2 v;uniform sampler2D t,b,ao;uniform float e,n,ti,aoK;uniform vec2 rp,sp;uniform float sI;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}void main(){vec3 c0=texture2D(t,v).rgb;vec3 nb=texture2D(t,v+vec2(rp.x,0.)).rgb+texture2D(t,v-vec2(rp.x,0.)).rgb+texture2D(t,v+vec2(0.,rp.y)).rgb+texture2D(t,v-vec2(0.,rp.y)).rgb;vec3 c=max(c0+(c0-nb*.25)*.4,0.);c*=mix(1.,texture2D(ao,v).r,aoK);c+=texture2D(b,v).rgb*.55;if(sI>.001){vec2 dl=(v-sp)/28.,u=v;float w=1.;vec3 gr=vec3(0.);for(int i=0;i<28;i++){u-=dl;gr+=texture2D(b,clamp(u,0.,1.)).rgb*w;w*=.93;}c+=gr*sI*.07*vec3(1.,.93,.8);}c*=e;c=aces(c*.95);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.07);float d=1.-n;c=mix(c,c*vec3(1.07,1.,.9),smoothstep(.35,.95,l)*d);c=mix(c,c*vec3(.9,.99,1.1),(1.-smoothstep(0.,.32,l))*d*.85);c=(c-.45)*1.07+.45;c*=mix(vec3(1.),vec3(.92,.97,1.08),n);vec2 q=v-.5;c*=1.-dot(q,q)*.55;c=pow(clamp(c,0.,1.),vec3(1./2.2));c+=(h(v+ti)-.5)/150.;gl_FragColor=vec4(c,1.);}',{t:{value:rt.texture},b:{value:b1.texture},ao:{value:null},aoK:{value:0},e:{value:1},n:{value:0},ti:{value:0},rp:{value:new THREE.Vector2(1/1024,1/768)},sp:{value:new THREE.Vector2(.5,.5)},sI:{value:0}});"""
PBR=r"""
/* ---------- photo-scanned PBR ground materials (Poly Haven, CC0): asphalt and beach sand ---------- */
(function(){const L=new THREE.TextureLoader(),an=Math.min(16,renderer.capabilities.getMaxAnisotropy());
  const set=(base,old,rep,col)=>{const ld=(k,srgb)=>new Promise(res=>L.load('tex/'+base+'_'+k+'_1k.jpg',t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);t.anisotropy=an;if(srgb)t.encoding=THREE.sRGBEncoding;res(t)},undefined,()=>res(null)));
    Promise.all([ld('diff',true),ld('nor_gl'),ld('rough')]).then(([d,nm,r])=>{if(!d)return;scene.traverse(o=>{const m=o.material;if(!m||Array.isArray(m)||m.map!==old.map)return;
      m.map=d;if(nm){m.normalMap=nm;m.normalScale=new THREE.Vector2(1,1)}if(r){m.roughnessMap=r;m.roughness=1}if(col)m.color.multiply(col);m.needsUpdate=true})})};
  set('asphalt_02',gAsphalt,3,new THREE.Color(1.08,1.08,1.1));set('coast_sand_01',gSand,2.6,new THREE.Color(1.28,1.2,1.06))})();
"""
R=[
(None,'comp'),
("load('env/potsdamer_platz_env.png','y',1);","load('env/german_town_street_env.png','y',.85);"),
("sun.intensity=e<-.02?.5*nightF+.06:lerp(.75,1.9,smooth(0,.4,e));","sun.intensity=e<-.02?.5*nightF+.06:lerp(.8,2.35,smooth(0,.4,e));"),
("hemi.intensity=lerp(.3,.5,nightF);","hemi.intensity=lerp(.22,.5,nightF);"),
("P.comp.uniforms.n.value=nightF;","P.comp.uniforms.rp.value.set(1/P.rt.width,1/P.rt.height);{const d=skyU.sd.value,cd=camera.getWorldDirection(_gv),f=cd.dot(d);_gv2.copy(d).multiplyScalar(2000).add(camera.position).project(camera);P.comp.uniforms.sp.value.set(_gv2.x*.5+.5,_gv2.y*.5+.5);P.comp.uniforms.sI.value=f>0&&d.y>0?smooth(.1,.6,f)*(1-nightF)*(1-smooth(1.1,1.6,Math.max(Math.abs(_gv2.x),Math.abs(_gv2.y)))):0}P.comp.uniforms.n.value=nightF;"),
("function renderFrame(){","const _gv=new THREE.Vector3(),_gv2=new THREE.Vector3();function renderFrame(){"),
("{const b=new Batch();b.top(0,0,0,528,528,WHITE,9);addMesh(b.geo(),weather(vc({map:gAsphalt.map,normalMap:gAsphalt.normalMap,roughness:.8}),2))}","{const b=new Batch();b.top(0,0,0,528,528,WHITE,9);addMesh(b.geo(),weather(vc({map:gAsphalt.map,normalMap:gAsphalt.normalMap,roughness:.8}),2))}"+PBR),
]
for fn in sys.argv[1:]:
    s=open(fn).read()
    i=s.index("const comp=M('");j=s.index("});",i)+3;s=s[:i]+NEWCOMP+s[j:]
    for a,b in R[1:]:
        c=s.count(a);assert c==1,(fn,c,a[:60]);s=s.replace(a,b)
    open(fn,'w').write(s)
print('build14 ok')
