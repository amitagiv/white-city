// v38: Haifa / Eilat sanity — liner takeoffs from the city runways, city traffic + peds, nav HUD, friends panel (J)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:800,height:500}});p.on('pageerror',e=>console.log('PAGEERR',e.message,(e.stack||'').split('\n')[1]));
await p.goto('http://localhost:8080/index.html#test',{waitUntil:'domcontentloaded',timeout:180000});await p.waitForFunction(()=>window.__go,null,{timeout:300000});
await p.evaluate(()=>{window.__go(9);const W=__wc;W.exitCar(true);W.game.hour=11;window.__cam=null;window.requestAnimationFrame=()=>0});await p.waitForTimeout(1500);
console.log(await p.evaluate(()=>{const W=__wc,h=W.player.hum,out=[];let t=0;const S=n=>{for(let i=0;i<n;i++){W.step(1/60);t+=1/60}};
  const L=__veh.LIST;out.push('vehicles '+L.length+' liners '+L.filter(v=>v.kind==='liner').length);
  for(const[nm,x,z]of[['haifa',432,-3041],['eilat',1030,4378]]){const V=L.find(v=>Math.hypot(v.p.x-x,v.p.z-z)<3);if(!V){out.push(nm+' NO LINER');continue}
    h.x=V.p.x+3;h.z=V.p.z;h.y=W.groundY(h.x,h.z);__veh.enter(V);V.flaps=1;const k=W.inp.k;k.ShiftLeft=true;const x0=V.p.x,z0=V.p.z;t=0;
    for(let i=0;i<80&&V.spd*1.944<130;i++)S(15);k.KeyS=true;for(let i=0;i<60&&V.onG;i++)S(10);const roll=Math.hypot(V.p.x-x0,V.p.z-z0);S(90);k.KeyS=false;S(120);
    out.push(nm+' liner: y0 '+V.spawn&&'' +' takeoff roll '+roll.toFixed(0)+'m  after climb alt '+V.p.y.toFixed(0)+' at '+V.p.x.toFixed(0)+','+V.p.z.toFixed(0)+(V.dead?' DEAD':'')+' onG '+V.onG);
    const nav=[...document.querySelectorAll('div')].find(d=>d.textContent.startsWith('ניווט'));out.push('nav: '+(nav?nav.style.display+' '+nav.textContent.slice(0,140):'none'));
    k.ShiftLeft=false;k.KeyS=false;__veh.exit&&__veh.exit(V,true)}
  W.exitCar&&W.exitCar(true);
  const tp=(x,z)=>{h.x=x;h.z=z;h.y=W.groundY(x,z);h.vx=h.vz=h.vy=0};
  for(const[nm,x,z]of[['carmel',600,-2560],['eilat',760,4100]]){tp(x,z);const S3=n=>{for(let i=0;i<n;i++)W.step(1/30)};S3(30*40);
    const rc=W.cars.filter(c=>c.ai&&c.ai.mode==='road'&&Math.hypot(c.x-x,c.z-z)<300);const peds=W.humansList.filter(q=>q.kind==='ped'&&Math.hypot(q.x-x,q.z-z)<200);
    out.push(nm+': road cars '+rc.length+' off-ground '+rc.filter(c=>Math.abs(c.y-W.groundY(c.x,c.z))>1).length+' | peds '+peds.length+' off-ground '+peds.filter(q=>Math.abs(q.y-W.groundY(q.x,q.z))>.6).length+' | player y '+h.y.toFixed(2)+' g '+W.groundY(h.x,h.z).toFixed(2)+' zone '+__zoneName(h.x,h.z))}
  W.act('KeyJ');const pn=[...document.querySelectorAll('div')].find(d=>d.style.zIndex==='70');out.push('panel '+(pn?pn.style.display+' mode '+W.game.mode+' :: '+pn.textContent.slice(0,200):'none'));
  pn.querySelector('[data-k="close"]').click();out.push('after close mode '+W.game.mode+' '+pn.style.display);
  for(const[x,z]of[[300,-3050],[700,-3040],[600,-2990],[600,-2850],[600,-2500],[700,4380],[1030,4100],[400,3800],[0,-1500],[2000,0],[800,6000]])out.push(x+','+z+' → '+__zoneName(x,z)+'  y '+W.groundY(x,z).toFixed(2));
  return out.join('\n')}));
await b.close()})();
