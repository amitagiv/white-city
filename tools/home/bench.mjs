// v165: writes www/_home.html (decor.js + the catalogue without the game) and runs thumbs.cjs on it: node tools/home/bench.mjs   (static server on :8080)
import fs from'fs';import{execFileSync}from'child_process';
const inc=f=>fs.readFileSync(f,'utf8').replace(/\/\*@include (\S+?)\*\//g,(_,p)=>inc(p)).replace(/\/\*@if test\*\/([\s\S]*?)\/\*@endif\*\//g,'');
const page=`<!doctype html><meta charset=utf-8><body style="margin:0"><script src="three.min.js"></script><script>${inc('src/ext/GLTFLoader.js')}</script><script>"use strict";const PI=Math.PI,P2=PI/2;
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(innerWidth,innerHeight);renderer.outputEncoding=THREE.sRGBEncoding;
THREE.ShaderChunk.tonemapping_pars_fragment=THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }','vec3 CustomToneMapping( vec3 color ) { vec3 c=color*toneMappingExposure*.93; c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.); return c; }');renderer.toneMapping=THREE.CustomToneMapping;renderer.toneMappingExposure=1.05;document.body.appendChild(renderer.domElement);
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(70,innerWidth/innerHeight,.05,200),C=h=>new THREE.Color(h).convertSRGBToLinear();scene.background=C('#b9d3e6');
const TR=(x,y,z,rx,ry,rz,sx,sy,sz)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0)),new THREE.Vector3(sx||1,sy||1,sz||1)),T_=(x,y,z)=>TR(x,y,z);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),game={mode:'play',time:0},player={hum:{x:0,y:0,z:0}},XENV=[],GLASS={patch:m=>m,floor:m=>m,dyn(){}},groundY=()=>0;const toast=()=>{};
{const s=new THREE.Scene();s.background=new THREE.Color(.75,.78,.82);const b=(x,y,z,w,h,d,c)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color:new THREE.Color(c,c,c*.95)}));m.position.set(x,y,z);s.add(m)};b(0,-3,0,20,.1,20,.35);b(0,4,0,3,.1,3,3);b(-6,0,0,.1,4,8,1.4);const g=new THREE.PMREMGenerator(renderer);scene.environment=g.fromScene(s,.03).texture}
scene.add(new THREE.HemisphereLight(0xffffff,0xb8a890,.45));const LT=[0,1,2].map(()=>{const l=new THREE.PointLight(0xfff0d8,.7,14,2);scene.add(l);return l});
${inc('src/decor.js')}
</script>`;
fs.writeFileSync('www/_home.html',page);try{execFileSync('node',['tools/home/thumbs.cjs','http://localhost:8080/_home.html'],{stdio:'inherit'})}finally{fs.unlinkSync('www/_home.html')}
