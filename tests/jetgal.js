// close-up gallery of every military jet (3/4 front and 3/4 rear)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:960,height:600}});let ne=0;p.on('pageerror',e=>{if(ne++<4)console.log('PAGEERR',e.message,(e.stack||'').split('\n')[1])});
await p.goto('http://localhost:8080/index.html#test',{waitUntil:'domcontentloaded',timeout:180000});await p.waitForFunction(()=>window.__go,null,{timeout:300000});
await p.evaluate(()=>{window.__go(9);__wc.exitCar(true);__wc.game.hour=10.5;const h=__wc.player.hum;h.x=-2000;h.z=-1250;h.y=__wc.groundY(-2000,-1250)});await p.evaluate(()=>{const st=document.createElement('style');st.textContent='#hud,#buildtag,#wcmp,div[style*="z-index: 45"]{display:none!important}';document.head.appendChild(st)});await p.waitForTimeout(3000);
const ks=(process.argv[2]||'f22,f35,f117,sr71,f15,f16,fa18').split(',');const views=(process.argv[3]||'f,r').split(',');
for(const k of ks)for(const v of views){const ok=await p.evaluate(([k,v])=>{const V=__veh.LIST.find(q=>q.mil===k&&q.p.x<-1500);if(!V)return false;const L=__wc.THREE?null:null;const len=k==='sr71'?34:20;
    const x=V.p.x,z=V.p.z;const h=__wc.player.hum;h.x=x+12;h.z=z+30;h.y=__wc.groundY(h.x,h.z);
    window.__cam=T=>v==='f'?[new T.Vector3(x+len*.55,len*.22,z+len*.75),new T.Vector3(x,1.8,z+len*.05),40]:v==='r'?[new T.Vector3(x-len*.6,len*.3,z-len*.7),new T.Vector3(x,2,z),40]:v==='s'?[new T.Vector3(x+len*.95,2.2,z),new T.Vector3(x,2.1,z),40]:[new T.Vector3(x+.01,len*1.1,z),new T.Vector3(x,0,z),45];return true},[k,v]);
  if(!ok){console.log('no',k);continue}await p.waitForTimeout(4500);await p.screenshot({path:'shots/jet_'+k+'_'+v+'.png',timeout:300000});console.log('shot',k,v)}
await b.close()})();
