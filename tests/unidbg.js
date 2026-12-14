// finds the uniform that breaks rendering ("callable @@iterator" in setValue): logs its name + the material
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await (await b.newContext({viewport:{width:900,height:500}})).newPage();
await p.addInitScript(()=>{for(const C of [WebGL2RenderingContext,WebGLRenderingContext]){const P=C.prototype,g=P.getUniformLocation;P.getUniformLocation=function(pr,n){const l=g.call(this,pr,n);if(l)l.__n=n;return l};
 for(const f of ['uniform3fv','uniform2fv','uniform4fv','uniform1fv']){const o=P[f];P[f]=function(l,v){if(v==null||typeof v[Symbol.iterator]!=='function'&&!(v instanceof Float32Array)){if(!window.__ubad)window.__ubad={};const k=f+' '+(l&&l.__n)+' '+String(v)+' keys:'+Object.keys(v||{}).slice(0,8).join(',')+' ctor:'+(v&&v.constructor&&v.constructor.name)+' '+JSON.stringify(v).slice(0,120)+' '+new Error().stack.split('\n').slice(2,6).join(' | ').replace(/http:\/\/localhost:8080\//g,'');if(!__ubad[k]){__ubad[k]=1;console.log('LOGBAD',k)}}return o.apply(this,arguments)}}}});
p.on('console',x=>{const t=x.text();if(/LOGBAD/.test(t))console.log(t)});let n=0;p.on('pageerror',e=>{if(n++<2)console.log('PAGEERR',e.message.slice(0,120))});
await p.goto('http://localhost:8080/index.html#test',{timeout:180000});await p.waitForFunction(()=>window.__go,null,{timeout:400000});
await p.evaluate(()=>{__go(9);__wc.exitCar(true);__wc.game.hour=11;const h=__wc.player.hum;h.x=__SHOWP.midX;h.z=-60;h.y=3.2;window.__cam=T=>[[__SHOWP.midX-30,25,-130],[__SHOWP.midX,2,-28],55]});await p.waitForTimeout(40000);
console.log(await p.evaluate(()=>{const out=[];__wc.scene&&0;return JSON.stringify(Object.keys(window.__ubad||{}))}));await b.close()})();
