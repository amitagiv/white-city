// node tests/fightview.js out.jpg moves [side|front|q] : the game's own fight code (src/fight.js) on two real characters, without the game.
// moves = names of strikes (rows; 'jab1>cross1>hookL' = a chain), or *hBody = a reaction alone. A=P2 (attacker) B=M01. CHECK=1 prints how far the blow lands from the body, and foot slide
const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path'),cp=require('child_process');const R=path.resolve(__dirname,'..');
const [out,moves,view='side']=process.argv.slice(2);
const inc=f=>fs.readFileSync(R+'/'+f,'utf8').replace(/\/\*@include ([^*]+?)\*\//g,(_,q)=>inc(q.trim()));
const html=`<body style="margin:0"><script src="/three"></script><script>
const PI=Math.PI,SAVE='x',LOOKS=[],LK={player:[],cop:[]};window.__RB_BASE='/rb/';window.__LITE=${process.env.LITE?'true':'false'};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,wrap=a=>{while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;return a},smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const game={time:0},player={hum:null},inp={},BP={hips:[0,0,.93]};
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.setPixelRatio(1);
${inc('src/rbload.js')}
${inc('src/physique.js')}
${inc('src/ext/mocap.js')}
${inc(process.env.ANIM||'src/anim.js')}
const camera=new THREE.PerspectiveCamera(26,1,.1,60);
const humans=[],cars=[],hyp=Math.hypot,rnd=(a,b)=>a+Math.random()*(b-a),pd=h=>0,cells=new Map(),CELL=8,ck=(a,b)=>a+','+b,groundY=()=>0,pushOut=(x,z)=>({x,z,hit:0}),gameEl=document.body,isTouch=()=>false,axis=()=>[0,0],focus={x:0,z:0},navTo=(h,x,z)=>[x,z],steer=()=>{},pedTarget=()=>{};let shake=0,camYaw=0;
const sfx=()=>{},toast=()=>{},puff=()=>{},hitFx=()=>{},NAT={hit:()=>false},GLASS={hit:()=>false},MP={hit:()=>{}};
function moveHuman(h,dt){h.x+=h.vx*dt;h.z+=h.vz*dt;if(!h.onG){h.vy-=9.81*dt;h.y+=h.vy*dt;if(h.y<=0){h.y=0;h.onG=true;h.vy=0}}}
function hurtHuman(h,d){h.hp-=d}
${inc('src/ext/moves.js')}
${inc('src/moves.js')}
${inc('src/ext/fightclips.js')}
${inc('src/fight.js')}
const scene=new THREE.Scene();scene.background=new THREE.Color('#9fb2c0').convertSRGBToLinear();const sun=new THREE.DirectionalLight('#fff0dc',1.5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-1.6,right:1.6,top:2,bottom:-1.6});sun.shadow.bias=-.0006;sun.shadow.normalBias=.012;scene.add(sun,sun.target,new THREE.HemisphereLight('#cfe0f2','#8d8270',.7));
{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#8d8b86';g.fillRect(0,0,128,128);g.fillStyle='#7d7b77';g.fillRect(0,0,64,64);g.fillRect(64,64,64,64);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=1000;t.repeat.set(60,60);t.anisotropy=8;const f=new THREE.Mesh(new THREE.PlaneGeometry(60,60),new THREE.MeshStandardMaterial({map:t,roughness:1}));f.rotation.x=-PI/2;f.receiveShadow=true;scene.add(f)}
const P=[];window.setup=async names=>{for(const n of names){const A=RBX.load(n);while(!A.ready||A.pend>0){if(A.fail)throw n+' failed';await new Promise(q=>setTimeout(q,40))}
  const g=LOOKS.length;LOOKS.push({rbn:n,def:{sex:n[0]==='F'?'f':'m'}});
  const b=RBX.BN.map((q,i)=>{const o=new THREE.Bone();o.position.copy(A.sk.pos[i]);return o});RBX.PARI.forEach((p,i)=>{if(p>=0)b[p].add(b[i])});const o_={b,m:null};const mm=PHY.mats(o_,A);for(const q of mm){const U=q.userData.U;if(U&&A.mh)U.uMH.value.set(A.mh[0],A.mh[1],A.mh[2],1)}
  const m=new THREE.SkinnedMesh(A.geo,mm);m.add(b[0]);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.bind(new THREE.Skeleton(b,A.sk.inv),new THREE.Matrix4());scene.add(m);o_.m=m;const h={look:{g,k:1},sd:3,kind:'ped'};o_._h=h;humans.push(h);P.push({off:A.sk.hip-.93,n,m,o:o_,h})}player.cur='fist';player.hp=100;player.hum={look:{g:0}};game.mode='play'};
const reset=(d,B)=>{P.forEach((p,i)=>{for(const k in p.h)if(!['look','sd','kind'].includes(k))delete p.h[k];Object.assign(p.h,{sp:0,asp:0,onG:true,x:0,y:0,z:i*d,h:i&&!B?PI:0,down:0,aim:0,punch:0,flinch:0,vx:0,vy:0,vz:0,hp:500,tiltT:0,tilt:0,guardT:9})});for(let i=0;i<30;i++)step(1/60)};
const upd=(h,dt)=>{if(h.down>0){h.down-=dt;h.vx*=Math.exp(-4*dt*(h.onG?1:.1));h.vz*=Math.exp(-4*dt*(h.onG?1:.1));moveHuman(h,dt);if(h.down<=0)h.tiltT=0}h.guardT=Math.max(h.guardT,2);FIGHT.npc(h,dt,2)};
window.step=dt=>{game.time+=dt;for(const p of P)upd(p.h,dt);for(const p of P){const h=p.h;for(const q of p.o.b)q.rotation.set(0,0,0);p.o.b[0].position.y=BP.hips[2];mocapPose(h,p.o.b,dt,null);movePose(h,p.o.b,dt,null);p.o.b[0].position.y+=p.off;p.m.position.set(h.x,h.y,h.z);p.m.rotation.y=h.h;p.m.updateMatrixWorld(true);p.m.morphTargetInfluences[1]=h.fistW||.22}for(const p of P)FIGHT.reach(p.o,p.h)};
window.draw=(x,y,w,h,view)=>{const a=P[0].h,b=P[1].h,cx=(a.x+b.x)/2,cz=(a.z+b.z)/2;camera.aspect=w/h;const V={side:[-6.4,1.2,0],right:[6.4,1.2,0],front:[1.6,1.4,6.2],q:[-4.2,1.6,4.6]}[view];camera.position.set(V[0]+cx,V[1],V[2]+cz);camera.lookAt(cx,.9,cz);camera.updateProjectionMatrix();sun.position.set(cx-3,5,cz+3);sun.target.position.set(cx,.6,cz);
  const H=renderer.domElement.height;renderer.setViewport(x,H-y-h,w,h);renderer.setScissor(x,H-y-h,w,h);renderer.setScissorTest(true);renderer.render(scene,camera)};
// one row: play the chain, return the moments worth drawing
window.row=(spec,C,y,W,H,view,check)=>{const solo=spec[0]==='*',L=spec.replace('*','').split('>'),F=FIGHT,A=P[0].h,B=P[1].h,c0=F.get(L[0]);reset(solo?2:(L[0]==='throw'?.95:c0.at[2]+.25+(F.MV[L[0]].far?.8:0)),spec.includes('sweep'));if(L[0]==='stomp'){F.down(B,0,1,1,9);for(let i=0;i<70;i++)step(1/60);A.z=B.z-.2}
  const dt=1/120;let i=0,T=0;const tot=solo?c0.T+.3:L.reduce((s,k)=>s+F.MV[k].tc+.1,0)+.75+(L[0]==='throw'?1:0),shots=[];if(solo)F.play(B,L[0]);else F.strike(A,L[0],B);
  const con=solo?[]:[];const N=Math.round(tot/dt),every=N/C;let next=1,out=[],drawn=0;const tips=[],v=new THREE.Vector3(),u=new THREE.Vector3();let fmA=A.fm,done=false;
  // contact frames always get a picture
  const marks=[];for(let k=0;k<C;k++)marks.push(Math.round((k+.5)*every));if(!solo){let t=0;L.forEach((k,q)=>{t+=F.MV[k].tc+(q?.09:0);const m=Math.round((t+.012)/dt);let bi=0;marks.forEach((x,j)=>{if(Math.abs(x-m)<Math.abs(marks[bi]-m))bi=j});marks[bi]=m})}
  marks.sort((a,b)=>a-b);
  for(let n=0;n<=N&&drawn<C;n++){const was=A.fm;step(dt);if(!solo&&was&&was.M&&was.hit&&!was._m){was._m=1;const l=was.C.l,j={hL:6,hR:9,oL:12,oR:15,fL:5,fR:8,sL:11,sR:14}[l],a=was.M.a,tb=P[1].o.b[a==='h'?3:a==='l'?(l[1]==='R'?10:13):a==='x'?2:1];P[0].o.b[j].getWorldPosition(v);tb.getWorldPosition(u);out.push(was.k+' '+Math.hypot(v.x-u.x,v.z-u.z).toFixed(2)+' m, dy '+(v.y-u.y).toFixed(2)+' ex '+was.ex.toFixed(2)+' -> '+(B.fm?B.fm.k:B.down>0?'down':'-'))}
    if(!solo&&L[i+1]&&A.fm&&A.fm.M&&A.fm.t>A.fm.c+.08&&A.fm.k===L[i]){i++;F.strike(A,L[i],B)}
    if(n===marks[drawn]){if(!check)draw(drawn*W,y,W,H,view);drawn++}}
  return out.join(' | ')};
window.size=(w,h)=>{renderer.setSize(w,h);document.body.appendChild(renderer.domElement)};
window.sole=()=>P.map(p=>{const g=p.m.geometry,pa=g.attributes.position,si=g.attributes.skinIndex,I=[[],[]],v=new THREE.Vector3();for(let i=0;i<pa.count;i+=2){const j=si.getX(i);if(j===12||j===15)I[j===12?0:1].push(i)}let o=[];for(let t=0;t<40;t++){step(1/40);p.m.updateMatrixWorld(true);o.push(I.map(L=>{let m=9;for(let k=0;k<L.length;k+=3){v.fromBufferAttribute(pa,L[k]);p.m.skeleton.update();p.m.boneTransform(L[k],v);v.multiplyScalar(1/(g.attributes.skinWeight.array instanceof Uint8Array?255:1));v.applyMatrix4(p.m.matrixWorld);if(v.y<m)m=v.y}return m}))}const l=o.map(a=>Math.min(...a)).sort((a,b)=>a-b);return[p.n,p.v,'hip',p.off.toFixed(3),'sole min',l[0].toFixed(3),'median',l[20].toFixed(3),'ankles',P.length&&p.o.b[10].position.y.toFixed(3),p.o.b[11].position.y.toFixed(3),p.o.b[12].position.y.toFixed(3),p.v?o.map(a=>a.map(x=>Math.round(x*1000)).join('/')).join(' '):''].join(' ')});
// foot check: how fast the lowest foot moves over the ground (m/s) and how deep it sinks
window.feet=()=>{const A=P.map(()=>[]),a=new THREE.Vector3();for(let i=0;i<240;i++){step(1/120);P.forEach((p,k)=>{p.m.updateMatrixWorld(true);A[k].push([12,15].flatMap(j=>[[0,-.07,.158],[0,-.07,-.055]].map(q=>{a.set(...q).applyMatrix4(p.o.b[j].matrixWorld);return[a.x,a.y,a.z+Math.floor(p.h.z/8)*8]})))})}
  return P.map((p,k)=>{const F=A[k].slice(60),lo=Math.min(...F.flat().map(v=>v[1])),T=[];let air=0;for(let i=1;i<F.length;i++){let j=0;for(let q=1;q<4;q++)if(F[i][q][1]<F[i][j][1])j=q;if(F[i][j][1]>lo+.03){air++;continue}T.push(Math.abs(F[i][j][2]-F[i-1][j][2])*120)}T.sort((x,y)=>x-y);return[p.n,p.v+' m/s','slide median',T[T.length>>1].toFixed(2),'lowest',lo.toFixed(3),'air',(air/F.length).toFixed(2)].join(' ')})};
</script>`;
const S=http.createServer((q,s)=>{const u=q.url.split('?')[0];if(u==='/')return s.setHeader('content-type','text/html'),s.end(html);const f=u==='/three'?R+'/www/three.min.js':u.startsWith('/rb/')?R+'/www/rb/'+u.slice(4):'';fs.readFile(f,(e,d)=>{if(e){s.statusCode=404;return s.end()}s.end(d)})}).listen(0,async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),W=+process.env.CW||240,H=+process.env.CH||240,C=+process.env.C||8,L=moves.split(',');
 const p=await b.newPage({viewport:{width:1280,height:900}});p.on('console',m=>m.type()==='error'&&console.log(m.text().slice(0,300)));p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('http://localhost:'+S.address().port+'/');await p.evaluate(a=>setup(a),(process.env.WHO||'P2,M01').split(','));
 await p.evaluate(([w,h])=>size(w,h),[W*C,H*L.length]);for(let i=0;i<L.length;i++)console.log(L[i],'::',await p.evaluate(([l,C,y,W,H,v,c])=>row(l,C,y,W,H,v,c),[L[i],C,i*H,W,H,view,!!process.env.CHECK]));
 if(!process.env.CHECK)fs.writeFileSync(out,Buffer.from((await p.evaluate(()=>renderer.domElement.toDataURL('image/jpeg',.92))).split(',')[1],'base64'));
 await b.close();process.exit()});
