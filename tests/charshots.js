// Player-character close-ups + a gameplay view, for before/after comparison of character realism and graphics.
// usage: node tests/charshots.js <prefix> [outfit 0-4] [hour]   (needs python serve.py / any static server on :8080)
const {chromium}=require('playwright');
(async()=>{const pre=process.argv[2]||'cur',outfit=+(process.argv[3]||0),hour=+(process.argv[4]||10.5);
const b=await chromium.launch({args:['--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu']});
const p=await b.newPage({viewport:{width:1280,height:800}});
p.on('pageerror',e=>console.log('PAGEERR',e.message,(e.stack||'').split('\n')[1]));
p.on('console',m=>{if(m.type()==='error'||m.text().startsWith('LOG'))console.log(m.type(),m.text().slice(0,300))});
await p.goto('http://localhost:8080/index.html#test',{waitUntil:'commit',timeout:60000});
await p.waitForFunction(()=>window.__go,null,{timeout:900000,polling:2000});
console.log('GPU',await p.evaluate(()=>{const g=document.createElement('canvas').getContext('webgl');const e=g.getExtension('WEBGL_debug_renderer_info');return e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):'?'}));
await p.evaluate(([o,hr])=>{window.__go(9);const W=__wc;W.exitCar(true);W.game.hour=hr;const P=W.player;if(o){P.outfit=o;P.hum.look={g:W.LK.player[o],k:1.02}}},[outfit,hour]);
await p.waitForTimeout(6000);
const H=()=>{const h=__wc.player.hum;return h};
const view=(fx,fz,dist,hy,ty,fov)=>`const h=__wc.player.hum,s=Math.sin(h.h),c=Math.cos(h.h),rx=c,rz=-s;window.__cam=T=>[new T.Vector3(h.x+s*${dist}+rx*${fx},h.y+${hy},h.z+c*${dist}+rz*${fx}),new T.Vector3(h.x,h.y+${ty},h.z),${fov}];`;
const shots=[
 ['body',view(.9,0,3.2,1.25,.95,38),5000],
 ['face',view(.18,0,.75,1.68,1.62,30),4000],
 ['face3q',view(.5,0,.62,1.66,1.6,30),4000],
 ['back',view(.6,0,-2.8,1.4,1.0,40),3000],
 ['game','window.__cam=null;',5000],
];
for(const[n,c,w]of shots){await p.evaluate(c);await p.waitForTimeout(w);await p.screenshot({path:`shots/${pre}_${n}.png`});console.log('shot',n)}
console.log('fps',await p.evaluate(()=>new Promise(r=>{let n=0;const t0=performance.now();const f=()=>{n++;if(performance.now()-t0<3000)requestAnimationFrame(f);else r((n/3).toFixed(1))};requestAnimationFrame(f)})));
await b.close()})();
