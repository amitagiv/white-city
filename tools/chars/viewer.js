// node tools/chars/viewer.js <dir> <out.jpg> name[,name..] [views]   views: front,back,face,face34,walk,arms,fist   (uses the game's own loader src/rbload.js)
const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');const R=path.resolve(__dirname,'../..');
const [dir,out,names,views='front,back,face,face34,walk,arms',lite='']=process.argv.slice(2);
const html=`<body style="margin:0"><script src="/three"></script><script>
const PI=Math.PI,SAVE='x',LOOKS=[],LK={player:[]};window.__RB_BASE='/rb/';window.__LITE=${lite?'true':'false'};
const CW=${process.env.CW||300},CH=${process.env.CH||460};const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
${fs.readFileSync(R+'/src/rbload.js','utf8')}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),wrap=a=>a;
const CSIM={off:true};
${fs.readFileSync(R+'/src/physique.js','utf8')}
const scene=new THREE.Scene();scene.background=new THREE.Color('#8fa3b2').convertSRGBToLinear();const sun=new THREE.DirectionalLight('#fff0dc',1.35);sun.position.set(2.5,4,4);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-1.3,right:1.3,top:1.3,bottom:-1.3});sun.shadow.bias=-.0006;sun.shadow.normalBias=.01;sun.target.position.set(0,1,0);scene.add(sun,sun.target,new THREE.HemisphereLight('#cfe0f2','#8d8270',.62));{const bk=new THREE.DirectionalLight('#dfe8ff',.35);bk.position.set(-3,3,-4);scene.add(bk)}
const fl=new THREE.Mesh(new THREE.PlaneGeometry(9,9),new THREE.MeshStandardMaterial({color:'#9b968c'}));fl.rotation.x=-PI/2;fl.receiveShadow=true;scene.add(fl);
window.go=async(names,views)=>{renderer.setSize(CW*views.length,CH*names.length);document.body.appendChild(renderer.domElement);renderer.setScissorTest(true);const info=[];
 for(let r=0;r<names.length;r++){const A=RBX.load(names[r]);while(!A.ready||A.pend>0){if(A.fail)throw names[r]+' failed';await new Promise(q=>setTimeout(q,50))}
  const b=RBX.BN.map((n,i)=>{const o=new THREE.Bone();o.position.copy(A.sk.pos[i]);return o});RBX.PARI.forEach((p,i)=>{if(p>=0)b[p].add(b[i])});const o_={};const mm=PHY.mats(o_,A);for(const q of mm){const U=q.userData.U;if(U&&A.mh){U.uMH.value.set(A.mh[0],A.mh[1],A.mh[2],1);U.uFab.value.set(A.mh[3]>>2&7,A.mh[3]>>5&7)}}const m=new THREE.SkinnedMesh(A.geo,mm);m.add(b[0]);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.bind(new THREE.Skeleton(b,A.sk.inv),new THREE.Matrix4());scene.add(m);info.push(A.geo.index.count/3);
  for(let c=0;c<views.length;c++){const v=views[c];for(const o of b)o.rotation.set(0,0,0);m.morphTargetInfluences[0]=v==='blink'?1:0;m.morphTargetInfluences[1]=v==='fist'?1:.22;
   const cam=new THREE.PerspectiveCamera(24,CW/CH,.05,50),B={};RBX.BN.forEach((n,i)=>B[n]=b[i]);let p=[.9,1.25,4.9],t=[0,.93,0];
   if(v==='back')p=[-1.4,1.3,-4.7];if(v==='side')p=[4.9,1.2,.2];if(v==='ear'){t=[0,1.62,0];p=[1.0,1.66,.3]}if(v==='swayH'||v==='stillH'){t=[0,1.45,0];p=[1.5,1.5,.1]}if(v==='face'||v==='blink'){const y=A.sk.inv[3].elements[13]*-1+.13;t=[0,y,.03];p=[.08,y+.02,1.12]}if(v==='face34'){const y=A.sk.inv[3].elements[13]*-1+.13;t=[0,y,.02];p=[.72,y+.04,.86]}
   if(v==='shoe'){t=[0,.06,.05];p=[.75,.42,.95]}if(v==='shoe2'){t=[0,.06,.0];p=[1.0,.16,-.5]}if(v==='hoodb'){t=[0,1.4,0];p=[-.9,1.75,-1.7]}if(v==='wrist'){t=[.25,.88,0];p=[1.1,1.0,.6]}
   {const q=v.match(/^c([-0-9.]+)_([0-9.]+)_([0-9.]+)$/);if(q){const g=+q[1]*Math.PI/180;t=[0,+q[2],0];p=[Math.sin(g)*q[3],+q[2]+.12*q[3],Math.cos(g)*q[3]]}}if(v==='chest'){t=[0,1.22,0];p=[.75,1.35,2.15]}if(v==='hem'){t=[0,.55,0];p=[1.0,.75,2.6]}if(v==='nape'){const y=A.sk.inv[3].elements[13]*-1+.1;t=[0,y,0];p=[-.75,y+.12,-1.15]}if(v==='top'){const y=A.sk.inv[3].elements[13]*-1+.16;t=[0,y,0];p=[.45,y+.75,.85]}
   for(const q of mm){const U=q.userData.U;if(U){const w=/^sway/.test(v);U.uSw.value.set(0,w?-.055:0,w?1:0,v==='sway2'?3.6:1.3);U.uSy.value=w?-.12:0;U._later=1}}
   if(v==='walk'||v==='sway'||v==='sway2'){B.tL.rotation.x=-.5;B.sL.rotation.x=.25;B.tR.rotation.x=.3;B.sR.rotation.x=.6;B.uL.rotation.x=.45;B.uR.rotation.x=-.45;B.fR.rotation.x=-.5;p=[3.4,1.2,3.5]}
   if(v==='arms'){B.uL.rotation.z=1.35;B.uR.rotation.z=-1.35;B.fR.rotation.x=-1.4}
   if(v==='fist'||v==='hand'){t=[-.25,.82,0];p=[-1,.95,1.0]}
   if(v==='sit'){B.tL.rotation.x=B.tR.rotation.x=-1.5;B.sL.rotation.x=B.sR.rotation.x=1.5;p=[3.4,1.2,3.5]}
   for(const q of mm){const U=q.userData.U;if(U&&U.uWr){const w=n=>Math.min(1,Math.max(0,(2*Math.acos(Math.min(1,Math.abs(B[n].quaternion.w)))-.12)/1.1)),y=i=>-A.sk.inv[i].elements[13];U.uWr.value.set(w('sL'),w('sR'),w('fL'),w('fR'));U.uWh.value.set(w('tL'),w('tR'));U.uWj.value.set(y(11),y(0),y(5))}}
   cam.position.set(...p);cam.lookAt(...t);cam.updateMatrixWorld();const y=CH*(names.length-1-r);renderer.setViewport(c*CW,y,CW,CH);renderer.setScissor(c*CW,y,CW,CH);renderer.render(scene,cam)}
  scene.remove(m)}return info}
</script>`;
const S=http.createServer((q,s)=>{const u=q.url.split('?')[0];if(u==='/')return s.setHeader('content-type','text/html'),s.end(html);const f=u==='/three'?R+'/www/three.min.js':u.startsWith('/rb/')?path.join(dir,u.slice(4)):'';fs.readFile(f,(e,d)=>{if(e){s.statusCode=404;return s.end()}s.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage();p.on('console',m=>m.type()==='error'&&console.log(m.text().slice(0,300)));p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto('http://localhost:'+S.address().port+'/');console.log(await p.evaluate(([n,v])=>go(n,v),[names.split(','),views.split(',')]));await p.locator('canvas').screenshot({path:out,type:'jpeg',quality:92});await b.close();process.exit()});
