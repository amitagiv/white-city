const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:640,height:360}});
await p.goto('http://localhost:8080/index.html?lite#test',{waitUntil:'domcontentloaded',timeout:180000});await p.waitForFunction(()=>window.__go,null,{timeout:300000});await p.evaluate(()=>window.__go(9));await p.waitForTimeout(20000);
console.log(await p.evaluate(()=>{const seen=new Set();let canv=0,img=0,data=0,nc=0,ni=0,nd=0,big=[];const add=t=>{if(!t||seen.has(t))return;seen.add(t);const im=t.image;if(!im)return;
  if(Array.isArray(im)){for(const x of im)if(x&&x.width)img+=x.width*x.height*4;return}
  const px=(im.width||0)*(im.height||0)*4;if(im instanceof HTMLCanvasElement){canv+=px;nc++;if(px>=4e6)big.push(im.width+'x'+im.height)}else if(im.data){data+=im.data.byteLength||px;nd++}else{img+=px;ni++}};
  __wc.scene.traverse(o=>{const ms=Array.isArray(o.material)?o.material:[o.material];for(const m of ms){if(!m)continue;for(const k in m){const v=m[k];if(v&&v.isTexture)add(v)}if(m.uniforms)for(const k in m.uniforms){const v=m.uniforms[k].value;if(v&&v.isTexture)add(v)}}});
  return 'canvas '+nc+' '+(canv/1e6|0)+'MB | images '+ni+' '+(img/1e6|0)+'MB | data '+nd+' '+(data/1e6|0)+'MB | big canvases '+big.length+' '+big.slice(0,12).join(',')}));
await b.close()})();
