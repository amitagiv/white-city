// v159: one picture of every glass-front shop room of Karaso and the strip, taken through its own window: node tools/shops/roompics.mjs
// The picture hangs on the back wall behind the glass and is what you see until the real 3D room is built. List: karaso_rooms.json (from window.__SHOPU in the game).
// Writes www/tex/ey/rooms.jpg (PC), rooms_l.jpg (phones) and src/ext/roompics.js. Needs the static server on :8080, playwright and python3 with PIL.
import fs from'fs';import{execFileSync}from'child_process';import{createRequire}from'module';const{chromium}=createRequire(process.env.NODE_PATH?process.env.NODE_PATH+'/':import.meta.url)('playwright');
const CW=408,CH=256,COLS=5,U=JSON.parse(fs.readFileSync('tools/shops/karaso_rooms.json','utf8'));
const inc=f=>fs.readFileSync(f,'utf8').replace(/\/\*@include (\S+?)\*\//g,(_,p)=>inc(p)).replace(/\/\*@if test\*\/([\s\S]*?)\/\*@endif\*\//g,'');
const page=`<!doctype html><meta charset=utf-8><body style="margin:0"><script src="three.min.js"></script><script>${inc('src/ext/GLTFLoader.js')}</script><script>"use strict";const PI=Math.PI,P2=PI/2;
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(innerWidth,innerHeight);renderer.outputEncoding=THREE.sRGBEncoding;
THREE.ShaderChunk.tonemapping_pars_fragment=THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }','vec3 CustomToneMapping( vec3 color ) { vec3 c=color*toneMappingExposure*.93; c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.); return c; }');renderer.toneMapping=THREE.NoToneMapping;renderer.toneMappingExposure=1.05;document.body.appendChild(renderer.domElement);
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(70,innerWidth/innerHeight,.05,200),C=h=>new THREE.Color(h).convertSRGBToLinear();scene.background=C('#b9d3e6');
const TR=(x,y,z,rx,ry,rz,sx,sy,sz)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0)),new THREE.Vector3(sx||1,sy||1,sz||1)),T_=(x,y,z)=>TR(x,y,z);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),game={mode:'play',time:0},player={hum:{x:0,y:0,z:0}},XENV=[],GLASS={patch:m=>m,floor:m=>m,dyn(){}},groundY=()=>0;const toast=()=>{};
{const s=new THREE.Scene();s.background=new THREE.Color(.75,.78,.82);const b=(x,y,z,w,h,d,c)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color:new THREE.Color(c,c,c*.95)}));m.position.set(x,y,z);s.add(m)};b(0,-3,0,20,.1,20,.35);b(0,4,0,3,.1,3,3);b(-6,0,0,.1,4,8,1.4);const g=new THREE.PMREMGenerator(renderer);scene.environment=g.fromScene(s,.03).texture}
scene.add(new THREE.HemisphereLight(0xffffff,0xb8a890,.45));const LT=[0,1,2].map(()=>{const l=new THREE.PointLight(0xfff0d8,.7,14,2);scene.add(l);return l});
${inc('src/decor.js')}
${inc('src/shopx.js')}
let S=null,G=null;window.mk=(t,seed,mode)=>{const[name,cat,w,d,h]=t.split('|');if(G){scene.remove(G);S.dispose()}const W=+w||9,D=+d||11,H=+h||3.5;const t0=performance.now();S=SHOPX.build({sh:window.SH_,W,D,H,seed:seed||77,dx:0,mode:'glass'});const ms=performance.now()-t0;G=new THREE.Group();G.add(S.grp,SHOPX.shell(S.L,W,D,H,true));scene.add(G);
 for(const p of []){const h=p.sit?1.25:1.72,m=new THREE.Mesh(new THREE.CylinderGeometry(.16,.2,h,8),new THREE.MeshStandardMaterial({color:C(p.staff?'#c33':'#456')}));m.position.set(p.x,h/2+(p.sit?0:0),p.z);G.add(m);const n=new THREE.Mesh(new THREE.BoxGeometry(.08,.08,.25),m.material);n.position.set(p.x+Math.sin(p.ry)*.2,h-.12,p.z+Math.cos(p.ry)*.2);n.rotation.y=p.ry;G.add(n)}
 LT.forEach((l,i)=>l.position.set(0,H-.5,D*[.3,.74,.5][i]));let tri=0,calls=0;S.grp.traverse(m=>{if(m.isMesh){calls++;const g=m.geometry;tri+=(g.index?g.index.count:g.attributes.position.count)/3*(m.isInstancedMesh?m.count:1)}});return[S.L.k,Math.round(ms)+'ms',Math.round(tri/1000)+'k',calls+'dc',S.ppl.length+'p',S.col.length+'col']};

window.shot=u=>{window.SH_={name:u[0],cat:u[1],v:u[2],bg:u[3],fg:u[4],sub:u[5]};const r=mk(['','',u[6],u[7],u[8]].join('|'),u[9]);const W=u[6],D=u[7],H=u[8],z=-1.3,e=1.5,n=.9,k=n/(D-z-.05);camera.position.set(0,e,z);camera.lookAt(0,e,D);camera.updateMatrixWorld();camera.projectionMatrix.makePerspective(-W/2*k,W/2*k,(H-e)*k,-e*k,n,60);camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();renderer.render(scene,camera);return r};
window.OK=1</script>`;
fs.writeFileSync('www/_shop.html',page);
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:CW*2,height:CH*2}});p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,300)));
await p.goto('http://localhost:8080/_shop.html');await p.waitForFunction('window.OK',{timeout:30000});const dir=fs.mkdtempSync('/tmp/rooms-');
for(const[i,u]of U.entries()){await p.evaluate(u=>shot(u),u);for(let k=0;k<50;k++){if(await p.evaluate('DEC.pend')===0)break;await p.waitForTimeout(60)}await p.waitForTimeout(200);console.log(u[0],JSON.stringify(await p.evaluate(u=>shot(u),u)));await p.screenshot({path:`${dir}/${i}.png`})}
await b.close();fs.unlinkSync('www/_shop.html');
const ROWS=Math.ceil(U.length/COLS);execFileSync('python3',['-c',`
import sys
from PIL import Image
d,n,cw,ch,c,r=sys.argv[1],*map(int,sys.argv[2:])
a=Image.new('RGB',(cw*c,ch*r))
for i in range(n):a.paste(Image.open(f'{d}/{i}.png').convert('RGB').resize((cw,ch),3),(i%c*cw,i//c*ch))
a.save('www/tex/ey/rooms.jpg',quality=86);a.resize((cw*c//2,ch*r//2),3).save('www/tex/ey/rooms_l.jpg',quality=84)`,dir,...[U.length,CW,CH,COLS,ROWS].map(String)]);
fs.writeFileSync('src/ext/roompics.js','// v159: made by tools/shops/roompics.mjs: shop name -> its picture in tex/ey/rooms.jpg [u0,v0,u1,v1]\nwindow.__RMP='+JSON.stringify(Object.fromEntries(U.map((u,i)=>{const x=i%COLS,y=Math.floor(i/COLS);return[u[0],[(x+.006)/COLS,1-(y+.99)/ROWS,(x+.994)/COLS,1-(y+.01)/ROWS].map(q=>+q.toFixed(5))]})))+';\n');
