// node tests/gaitview.js out.jpg|out.mp4 names speeds [views=side] : the game's own animation code (src/anim.js) on the real characters, without the game
// jpg = strips (8 moments of one stride per character/speed), mp4 = 6 s side by side, ground moving at the real speed
const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path'),cp=require('child_process');const R=path.resolve(__dirname,'..');
const [out,names,speeds='1.4,3.9,7',view='side']=process.argv.slice(2),mp4=out.endsWith('.mp4');
const inc=f=>fs.readFileSync(R+'/'+f,'utf8').replace(/\/\*@include ([^*]+?)\*\//g,(_,q)=>inc(q.trim()));
const mv=fs.readFileSync(R+'/src/moves.js','utf8'),fl=mv.slice(mv.indexOf('const _fA='),mv.indexOf('window.__footw'));
const html=`<body style="margin:0"><script src="/three"></script><script>
const PI=Math.PI,SAVE='x',LOOKS=[],LK={player:[],cop:[]};window.__RB_BASE='/rb/';window.__LITE=${process.env.LITE?'true':'false'};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,wrap=a=>{while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;return a},smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const game={time:0},player={hum:null},inp={},BP={hips:[0,0,.93]};
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.setPixelRatio(1);
const CSIM={off:true,tex:{value:null},GLV:''};
${inc('src/rbload.js')}
${inc('src/physique.js')}
${inc('src/ext/mocap.js')}
${inc(process.env.ANIM||'src/anim.js')}
const camera=new THREE.PerspectiveCamera(26,1,.1,60);${fl}
const scene=new THREE.Scene();scene.background=new THREE.Color('#9fb2c0').convertSRGBToLinear();const sun=new THREE.DirectionalLight('#fff0dc',1.5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-1.6,right:1.6,top:2,bottom:-1.6});sun.shadow.bias=-.0006;sun.shadow.normalBias=.012;scene.add(sun,sun.target,new THREE.HemisphereLight('#cfe0f2','#8d8270',.7));
{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#8d8b86';g.fillRect(0,0,128,128);g.fillStyle='#7d7b77';g.fillRect(0,0,64,64);g.fillRect(64,64,64,64);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=1000;t.repeat.set(60,60);t.anisotropy=8;const f=new THREE.Mesh(new THREE.PlaneGeometry(60,60),new THREE.MeshStandardMaterial({map:t,roughness:1}));f.rotation.x=-PI/2;f.receiveShadow=true;scene.add(f)}
const P=[];window.setup=async(names,speeds)=>{for(const n of names)for(const v of speeds){const A=RBX.load(n);while(!A.ready||A.pend>0){if(A.fail)throw n+' failed';await new Promise(q=>setTimeout(q,40))}
  let g=LOOKS.findIndex(l=>l.rbn===n);if(g<0){g=LOOKS.length;LOOKS.push({rbn:n,def:{sex:n[0]==='F'||n==='C3'?'f':'m'}})}
  const b=RBX.BN.map((q,i)=>{const o=new THREE.Bone();o.position.copy(A.sk.pos[i]);return o});RBX.PARI.forEach((p,i)=>{if(p>=0)b[p].add(b[i])});const o_={b,m:null};const mm=PHY.mats(o_,A);for(const q of mm){const U=q.userData.U;if(U&&A.mh)U.uMH.value.set(A.mh[0],A.mh[1],A.mh[2],1)}
  const m=new THREE.SkinnedMesh(A.geo,mm);m.add(b[0]);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.bind(new THREE.Skeleton(b,A.sk.inv),new THREE.Matrix4());scene.add(m);m.visible=false;o_.m=m;
  P.push({off:A.sk.hip-.93,n,v,m,o:o_,h:{look:{g,k:1},sd:3,sp:v,asp:v,onG:true,x:0,y:0,z:0,h:0,kind:'x',down:0,aim:0,punch:0,flinch:0}})}return P.length};
window.step=dt=>{game.time+=dt;for(const p of P){for(const q of p.o.b)q.rotation.set(0,0,0);p.o.b[0].position.y=BP.hips[2];mocapPose(p.h,p.o.b,dt,null);p.o.b[0].position.y+=p.off;player.hum=p.h;footLines(p.h,p.o.b,dt);player.hum=null;p.h.z+=p.v*dt;p.m.position.set(0,0,p.h.z%8);p.m.morphTargetInfluences[1]=p.h.fistW||.22}};
window.draw=(k,x,y,w,h,view)=>{const p=P[k];for(const q of P)q.m.visible=q===p;const z=p.m.position.z;camera.aspect=w/h;const V={side:[-6,1.15,.35],front:[1.1,1.3,5.8],q:[-3.9,1.3,4.3],back:[.9,1.5,-5.6]}[view];camera.position.set(V[0],V[1],V[2]+z);camera.lookAt(0,.93,z);camera.updateProjectionMatrix();sun.position.set(-3,5,z+3);sun.target.position.set(0,.6,z);
  const H=renderer.domElement.height;renderer.setViewport(x,H-y-h,w,h);renderer.setScissor(x,H-y-h,w,h);renderer.setScissorTest(true);renderer.render(scene,camera)};
window.size=(w,h)=>{renderer.setSize(w,h);document.body.appendChild(renderer.domElement)};
window.sole=()=>P.map(p=>{const g=p.m.geometry,pa=g.attributes.position,si=g.attributes.skinIndex,I=[[],[]],v=new THREE.Vector3();for(let i=0;i<pa.count;i+=2){const j=si.getX(i);if(j===12||j===15)I[j===12?0:1].push(i)}let o=[];for(let t=0;t<40;t++){step(1/40);p.m.updateMatrixWorld(true);o.push(I.map(L=>{let m=9;for(let k=0;k<L.length;k+=3){v.fromBufferAttribute(pa,L[k]);p.m.skeleton.update();p.m.boneTransform(L[k],v);v.multiplyScalar(1/(g.attributes.skinWeight.array instanceof Uint8Array?255:1));v.applyMatrix4(p.m.matrixWorld);if(v.y<m)m=v.y}return m}))}const l=o.map(a=>Math.min(...a)).sort((a,b)=>a-b);return[p.n,p.v,'hip',p.off.toFixed(3),'sole min',l[0].toFixed(3),'median',l[20].toFixed(3),'ankles',P.length&&p.o.b[10].position.y.toFixed(3),p.o.b[11].position.y.toFixed(3),p.o.b[12].position.y.toFixed(3),p.v?o.map(a=>a.map(x=>Math.round(x*1000)).join('/')).join(' '):''].join(' ')});
// foot check: how fast the lowest foot moves over the ground (m/s) and how deep it sinks
window.feet=()=>{const A=P.map(()=>[]),a=new THREE.Vector3();for(let i=0;i<240;i++){step(1/120);P.forEach((p,k)=>{p.m.updateMatrixWorld(true);A[k].push([12,15].flatMap(j=>[[0,-.07,.158],[0,-.07,-.055]].map(q=>{a.set(...q).applyMatrix4(p.o.b[j].matrixWorld);return[a.x,a.y,a.z+Math.floor(p.h.z/8)*8]})))})}
  return P.map((p,k)=>{const F=A[k].slice(60),lo=Math.min(...F.flat().map(v=>v[1])),T=[];let air=0;for(let i=1;i<F.length;i++){let j=0;for(let q=1;q<4;q++)if(F[i][q][1]<F[i][j][1])j=q;if(F[i][j][1]>lo+.03){air++;continue}T.push(Math.abs(F[i][j][2]-F[i-1][j][2])*120)}T.sort((x,y)=>x-y);return[p.n,p.v+' m/s','slide median',T[T.length>>1].toFixed(2),'lowest',lo.toFixed(3),'air',(air/F.length).toFixed(2)].join(' ')})};
</script>`;
const S=http.createServer((q,s)=>{const u=q.url.split('?')[0];if(u==='/')return s.setHeader('content-type','text/html'),s.end(html);const f=u==='/three'?R+'/www/three.min.js':u.startsWith('/rb/')?R+'/www/rb/'+u.slice(4):'';fs.readFile(f,(e,d)=>{if(e){s.statusCode=404;return s.end()}s.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),W=+process.env.CW||(mp4?320:210),H=+process.env.CH||(mp4?480:300),N=names.split(','),V=speeds.split(',').map(Number);
 const p=await b.newPage({viewport:{width:1280,height:900}});p.on('console',m=>m.type()==='error'&&console.log(m.text().slice(0,300)));p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('http://localhost:'+S.address().port+'/');const n=await p.evaluate(([a,v])=>setup(a,v),[N,V]);
 if(process.env.FEET){console.log((await p.evaluate(()=>[...feet(),...sole()])).join('\n'));await b.close();process.exit()}
 const shot=async()=>Buffer.from((await p.evaluate(()=>renderer.domElement.toDataURL('image/jpeg',.93))).split(',')[1],'base64');
 if(!mp4){const C=8;await p.evaluate(([w,h])=>size(w,h),[W*C,H*n]);await p.evaluate(()=>{for(let i=0;i<20;i++)step(1/60);for(const q of P)q.h.mph=0});for(let c=0;c<C;c++)await p.evaluate(([c,C,W,H,view])=>{for(let k=0;k<P.length;k++){const q=P[k];q.h.mph=c/C;}step(1e-6);for(let k=0;k<P.length;k++)draw(k,c*W,k*H,W,H,view)},[c,C,W,H,view]);fs.writeFileSync(out,await shot())}
 else{const C=+process.env.COLS||n,FPS=30,F=+process.env.FRAMES||150,d=fs.mkdtempSync('/tmp/gv');await p.evaluate(([w,h])=>size(w,h),[W*C,H*Math.ceil(n/C)]);for(let i=0;i<F;i++){await p.evaluate(([dt,W,H,C,view])=>{step(dt/2);step(dt/2);for(let k=0;k<P.length;k++)draw(k,(k%C)*W,Math.floor(k/C)*H,W,H,view)},[(+process.env.SLOW||1)/FPS,W,H,C,view]);fs.writeFileSync(d+'/'+String(i).padStart(4,'0')+'.jpg',await shot())}
  cp.execSync('ffmpeg -v error -y -framerate '+FPS+' -i '+d+'/%04d.jpg -pix_fmt yuv420p -crf 20 '+out);fs.rmSync(d,{recursive:true})}
 await b.close();process.exit()});
