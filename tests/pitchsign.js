// which way does the nose go when the touch stick is pushed up? also roll: fighter keeps bank when released
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const ctx=await b.newContext({...devices['Pixel 7 landscape'],deviceScaleFactor:1});const p=await ctx.newPage();p.on('pageerror',e=>console.log('PAGEERR',e.message,(e.stack||'').split('\n')[1]));
await p.goto('http://localhost:8080/index.html#test',{waitUntil:'domcontentloaded',timeout:180000});await p.waitForFunction(()=>window.__go,null,{timeout:300000});
await p.evaluate(()=>{window.__go(9);__wc.game.hour=11});await p.waitForTimeout(4000);
const air=k=>p.evaluate(k=>{const V=__veh.LIST.find(v=>v.type==='plane'&&(k==='jet'?v.m.jet:v.kind===k)&&!v.ai&&!v.ghost);__veh.enter(V);V.p.set(0,600,-1500);V.q.setFromEuler(new THREE.Euler(0,0,0,'YXZ'));V.v.set(0,0,k==='jet'?220:70);V.onG=false;V.gearUp=true;V.thr=.8;return V.kind+' '+(V.n||'')},k);
const att=()=>p.evaluate(()=>{const V=__wc.player.veh,e=new THREE.Euler().setFromQuaternion(V.q,'YXZ');const lf=new THREE.Vector3(1,0,0).applyQuaternion(V.q),up=new THREE.Vector3(0,1,0).applyQuaternion(V.q);return{pitch:+(e.x*57.3).toFixed(1),bank:+(Math.atan2(lf.y,up.y)*57.3).toFixed(1),e:+V.ctl.e.toFixed(2),a:+V.ctl.a.toFixed(2),ck:!!V.m._ck}});
const stick=(x,y)=>p.evaluate(([x,y])=>{const s=__wc.inp?__wc.inp.stick:null;window.__S=[x,y]},[x,y]);
for(const k of ['jet','liner']){console.log('enter',await air(k));await p.waitForTimeout(800);
  await p.evaluate(()=>{window.__hold=setInterval(()=>{const st=window.__wcInp.stick;st.on=true;st.x=window.__S[0];st.y=window.__S[1]},16)});
  await stick(0,.6);await p.waitForTimeout(1200);console.log(k,'finger up',await att());
  await stick(.8,0);await p.waitForTimeout(900);console.log(k,'finger right',await att());
  await stick(0,0);await p.waitForTimeout(1500);console.log(k,'released',await att());
  await p.evaluate(()=>{clearInterval(window.__hold);const st=window.__wcInp.stick;st.on=false;st.x=st.y=0});
  await p.screenshot({path:'shots/ps_'+k+'.png'});
  await p.evaluate(()=>{window.__wc.FPON=true});}
await b.close()})();
