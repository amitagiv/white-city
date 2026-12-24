/* ---------- loop ---------- */
function step(dt){
  game.time+=dt;if(!WX.freeze)game.hour=(game.hour+dt/60)%24;updateSignals(game.time);
  if(game.mode==='play'&&ADM.fly&&!player.car){player.hum.vx=player.hum.vz=0;player.hum.sp=0;syncFocus()}else if(game.mode==='play'){updatePlayer(dt)}
  else if(game.mode==='dead'&&!player.car){const h=player.hum;h.vx*=Math.exp(-4*dt);h.vz*=Math.exp(-4*dt);moveHuman(h,dt);h.sp=0;h.tilt=lerp(h.tilt,h.tiltT,Math.min(1,dt*9));syncFocus()}
  else if(game.mode==='dead'&&player.car){player.car.inT=0;player.car.inH=true;syncFocus()}
  if(game.mode==='world'){player.hum.sp=0;player.hum.vx=player.hum.vz=0;if(player.car){player.car.inT=0;player.car.inH=true}}
  updateHumans(dt);updateCars(dt);
  if(player.car)syncFocus();
  updateActs(dt);updateShops(dt);updateAmbient(dt);NAT.update(dt);VEH.update(dt);
  if(game.mode==='play'){updateWanted(dt)}
  if(game.mode!=='menu')updateHeli(dt);if(game.mode==='play')updateRoadblocks(dt);
  if(game.mode==='play'){updateMission(dt);updateTaxi(dt);updatePicks(dt);game.carT=Math.max(0,(game.carT||0)-dt)}
  updateFallen(dt);updateFX(dt);for(const t of tracers)if(t.m.visible){t.l-=dt;if(t.l<=0)t.m.visible=false}
}
function beaconsFrame(){
  bcI=0;if(game.mode!=='menu'){for(const g of SPOT.garage)if(player.car)beacon(g.x,g.z,3,0x3cc4c6,1.6);for(const S of SHOPS)if(player.room===S&&!S.rob&&S.cl&&!S.cl.dead&&S.t<=0)beacon(S.ctr[0],S.ctr[1],.45,0xc9a93a,.28);const o=offer();if(o)beacon(o.pos.x,o.pos.z,1.5,0xffb25c,3.4);const t=target();if(t&&!t.car)beacon(t.x,t.z,t.r,0xff6a52,t.r>3?6:3.4);else if(t&&t.car&&!player.car)beacon(t.x,t.z,2.6,0xff6a52,3)}
  for(let k=bcI;k<beacons.length;k++)beacons[k].visible=false;
}
function frame(dt){
  if(game.mode==='map'&&M3D.on){try{M3D.render();return}catch(e){console.warn('M3D',e)}}
  if(game.mode==='design'){DSG.frame(dt);audioFrame(dt);return}
  const live=game.mode==='play'||game.mode==='dead'||game.mode==='menu'||game.mode==='world'&&ADM.open;ADM.frame();
  if(live){const n=Math.max(1,Math.ceil(dt/(1/60)-.01)),q=dt/n;for(let k=0;k<n;k++)step(q)}
  if(game.mode==='menu'){const a=performance.now()*.00005+2.2;camera.position.set(Math.cos(a)*118,40,Math.sin(a)*118);camera.lookAt(0,13,0);if(camera.fov!==58){camera.fov=58;camera.updateProjectionMatrix()}}
  else if(live)updateCamera(dt);
  if(game.mode==='dead'){game.fadeT+=dt;const f=$('fade');f.style.opacity=smooth(.7,2,game.fadeT);f.firstChild.textContent=game.deadTitle;if(game.fadeT>3.6)respawn()}
  else{const f=$('fade');if(game.fadeFx>0){game.fadeFx-=dt*1.4;f.firstChild.textContent='';f.style.opacity=clamp(game.fadeFx,0,1)}else if(f.style.opacity!=='0')f.style.opacity=clamp((+f.style.opacity||0)-dt*1.4,0,1)}
  sky.position.copy(camera.position);const fx=game.mode==='menu'?MENU.t.x:focus.x,fz=game.mode==='menu'?MENU.t.z:focus.z;
  updateSky(game.mode==='menu'?WX.sunset()-.75:game.hour,fx,fz);beamMat.opacity=nightF*.34;
  waterTex.offset.x+=dt*.02;waterTex.offset.y+=dt*.013;carLightsFrame(dt);game.boat.position.y=-.9+Math.sin(game.time*1.2)*.12;
  for(const c of cars)syncCar(c,live?dt:0);CDMG.frame(dt);cockpitFrame(dt);carEnvFrame(dt);camera.updateMatrixWorld();drawPeople(live?dt:.0001);beaconsFrame();CLD.frame(live?dt:0);BEAM.frame();FX.pts.material.uniforms.s.value=renderer.domElement.height/(2*Math.tan(camera.fov*PI/360));
  if(game.mode!=='menu'&&live)updateHUD(dt);NAT.frame(live?dt:0);if(window.__BUSH3)__BUSH3.frame();MP.send(dt);MP.frame();VEH.frame(live?dt:0);audioFrame(dt);renderFrame();
}
let last=0,slow=0,fast=0;
// v154: a PC remembers how much its graphics card could take (3 days), so the next start does not choke the computer again before the governor reacts
const PCQ=!window.__MOB&&!window.__test&&!window.__NOGOV?{pr,t:0,n:0,s:0}:null;
function pcSave(){if(PCQ&&game.mode==='play')try{localStorage.setItem('wc-pcq',JSON.stringify({pr,ao:!AO||AO.on?1:0,sm:sun.shadow.mapSize.x,q:window.__WCQ||'',t:Date.now()}))}catch(e){}}
if(PCQ)try{const q=JSON.parse(localStorage.getItem('wc-pcq')||'null');if(q&&q.q===(window.__WCQ||'')&&Date.now()-q.t<3*864e5){if(q.pr<pr){pr=Math.max(.75,q.pr);resize()}if(!q.ao&&AO)AO.on=false;if(q.sm<sun.shadow.mapSize.x&&q.sm>=1024)sun.shadow.mapSize.set(q.sm,q.sm)}}catch(e){}
if(window.__SWGL)setTimeout(()=>{const d=document.createElement('div');d.id='wcsw';d.style.cssText='position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:99999;max-width:min(560px,92vw);background:#14202e;color:#fff;border-radius:14px;padding:14px 18px;font:600 15px/1.5 system-ui,sans-serif;direction:rtl;box-shadow:0 8px 30px rgba(0,0,0,.5)';
  d.innerHTML='⚠️ הדפדפן לא משתמש בכרטיס המסך, ולכן המחשב כולו נתקע.<div style="font-weight:400;font-size:14px;margin-top:4px">בהגדרות הדפדפן ← מערכת, הפעילו "שימוש בהאצת חומרה" והפעילו את הדפדפן מחדש. בינתיים המשחק רץ בגרפיקה קלה.</div>';const b=document.createElement('button');b.textContent='הבנתי';b.style.cssText='margin-top:8px;padding:6px 16px;border:0;border-radius:9px;background:#2a6fdb;color:#fff;font:600 14px system-ui';b.onclick=()=>d.remove();d.appendChild(b);document.body.appendChild(d)},1500);
function tick(t){
  requestAnimationFrame(tick);
  // v154: at most 60-100 pictures a second (144/240 Hz screens drew 2-3 times as many for nothing), 10 while another window is in front, so the computer stays free
  if(!window.__test){const gap=t-last,bg=!isTouch()&&!document.hasFocus();if(gap<(bg?95:Q_.fps?1000/Q_.fps-3:9.5))return;if(bg||tick.bg){slow=0;tick.ft=tick.fn=tick.fs=0;if(PCQ)PCQ.t=PCQ.n=PCQ.s=0}tick.nb=bg||tick.bg;tick.bg=bg}
  const real=(t-last)/1000;last=t;if(real<=0)return;const dt=Math.min(.06,real);if((tick.vc=(tick.vc||0)+1)%20===0){const[vw,vh]=vpSize();if(vw!==VPW||vh!==VPH)resize()}
  if((real<.5||!isTouch()&&real<3)&&!window.__NOGOV&&!Q_.man&&!tick.nb){if(real>.03)slow+=isTouch()?real:Math.min(real,.12)/* one long hitch (a model arriving) says nothing about the graphics card, fourteen slow frames do */;else slow=Math.max(0,slow-real*.5);if(slow>(isTouch()?1.4:1.6)){slow=0;tick.cap=Math.max(.6,pr-.2);tick.ft=tick.fn=tick.fs=0;if(AO&&AO.on){AO.on=false}else if(sun.shadow.mapSize.x>1536){sun.shadow.mapSize.set(1536,1536);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}else if(pr>1){pr=Math.max(1,pr*.8);resize()}else if(POST&&POST.on&&(isTouch()||window.__MAC)){POST.on=false;if(window.__wcNoPost)window.__wcNoPost()}else if(pr>(window.__WCQ==='max'?1.2:isTouch()?.6:.75)){pr=Math.max(window.__WCQ==='max'?1.2:isTouch()?.6:.75,pr*.8);resize()}else if(sun.shadow.mapSize.x>1024){sun.shadow.mapSize.set(1024,1024);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}PEDS=34;TRAFFIC=18}else if(renderer.shadowMap.enabled&&sun.castShadow){sun.castShadow=false}pcSave()}}
  if(PCQ&&!Q_.man&&!window.__MAC&&!tick.nb&&real<.5&&game.mode==='play'&&pr<PCQ.pr-.01){/* v154: a PC climbs back too, slowly, once it has time to spare */const q=PCQ;q.t+=real;q.n++;if(real>.022)q.s++;if(q.t>12){if(q.t/q.n<.0178&&q.s/q.n<.03&&pr<(tick.cap||9)-.01){pr=Math.min(q.pr,tick.cap||9,pr+.1);resize();pcSave()}q.t=q.n=q.s=0}}
  if((isTouch()||window.__MAC)&&!Q_.man&&real<.5&&game.mode==='play'){tick.ft=(tick.ft||0)+real;tick.fn=(tick.fn||0)+1;if(real>.028)tick.fs=(tick.fs||0)+1;
    if(tick.ft>5){const mx=Math.min(tick.cap||9,Math.min(window.devicePixelRatio||1,window.__WCQ==='max'?2.6:window.__MIN?.85:window.__MT0==='1'?(window.__ULTRA?1:1.5):window.__MAC?1.8:2));if(tick.ft/tick.fn<.0185&&tick.fs/tick.fn<.02&&pr<mx-.01){pr=Math.min(mx,Math.round((pr+.2)*100)/100);resize()}tick.ft=tick.fn=tick.fs=0}}
  frame(dt);
}
/*@include src/interiors.js*/
/*@include src/followers.js*/
parkCars();try{FOLW.init()}catch(e){console.warn('FOLW',e)}try{SHOWCARS()}catch(e){console.warn('show',e)}ISR.park();WILD.park();LIFE.park();INT.init();EYC.park();FAC3.init();initPicks();
for(const b of[...bFac,bPlain,bPave,bGrass,bMark,bSign,bLot,bFront,bRail,bGlass,bInt,bTile,bWood,bGlow,bRed,bLum,bShopSign,bAtlas,bLeaf]){b.p=[];b.n=[];b.u=[];b.c=[];b.i=[]}
/*@include src/chunks.js*/
/*@include src/extras.js*//*@include src/karmgr.js*//*@include src/menu.js*/
/*@include src/ocean.js*/
/*@include src/realcars.js*/Object.assign(RCAR.MAP,CAR3.MAP);if(window.__ILC)Object.assign(RCAR.MAP,__ILC.MAP);

/*@include src/v46.js*/
/*@include src/extras2.js*//*@include src/fx114.js*//*@include src/crashw.js*/
/*@include src/rain.js*/
/*@include src/season.js*/
/*@include src/admin.js*/
/*@include src/perfmenu.js*/
/*@include src/cats.js*//*@include src/tex118.js*/

try{if(window.__EYC)__EYC.dropCPU()}catch(e){}try{(function(){const R=window.__REAL,C=window.__RCAR;if(!R)return;
  // v135: the real car models load first, right at start (every device): the street cars (Israeli set), then the classic real cars, then the rest
  // (PC only), so a car never swaps from the simple body to the real one while you drive it. Aircraft after them, PC only.
  let K=0;const LO=!!window.__LITE,ul=new Set(),CQ=[],add=k=>{if(k&&!ul.has(k)){ul.add(k);CQ.push(k)}};
  if(C&&!window.__ULTRA){try{if(window.__ILC)for(const v of Object.values(__ILC.MAP))v.forEach(add)}catch(e){}for(const id of['sedan','hatch','mini','sport','super','muscle'])(C.MAP[id]||[]).forEach(add);K=CQ.length}/* v154: the other cars, the aircraft and the cockpits load when one comes near (REAL.loadD, RCAR nearD); loading all of them at the start took 150 MB of download and gigabytes of memory on a PC */
  const Q=[];
  let i=0,j=0,t0=Date.now();window.__WCCARS=0;
  (function nx(){if(C&&j<CQ.length){const k=CQ[j];C.load(k);if(C.TPL[k]||Date.now()-t0>20000){j++;t0=Date.now();window.__WCCARS=Math.min(1,j/Math.max(1,K))}else return setTimeout(nx,60);return setTimeout(nx,10)}window.__WCCARS=1;
    if(i<Q.length){const k=Q[i];R.load(k);if(R.TPL[k]||Date.now()-t0>20000){i++;t0=Date.now()}else return setTimeout(nx,120);return setTimeout(nx,30)}window.__WCPRE=1;console.log('LOG preload done',i,j)})()})()}catch(e){}{const drop=function(){this.__dv=this.version;this.array=null};for(const o of [...scene.children,...__CHUNKS]){if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh)continue;const G=o.geometry,A=G.attributes;if(!A.position||A.position.count<(o.parent===scene?20000:2000))continue;let ok=true;for(const k in A)if(A[k].usage!==THREE.StaticDrawUsage||A[k].isInterleavedBufferAttribute)ok=false;if(!ok)continue;G.computeBoundingSphere();G.computeBoundingBox();for(const k in A)A[k].onUpload(drop);if(G.index)G.index.onUpload(drop)}}
player.hum=newHuman(0,0,{kind:'player',hide:true});game.hour=17.3;syncFocus();updateParked();game.warm=true;
for(let k=0;k<30;k++){spawnTraffic();spawnPed()}
updateSignals(0);
if(/*@if test*/true){window.__test=true;window.__wc={THREE,CT,LK,LOOKS,stepCar,cells,ck/*@else*/location.hostname==='localhost'&&location.hash==='#test'){window.__test=true;window.__wc={THREE/*@endif*/,SHOPS,OUTFITS,LOOKS,startRob,openShop,closeShop,consume,doAct,startEnter,startExit,roomOf,navTo,humansList:humans,POST,updatePrompt,get prompt(){return prompt},get pool(){return pool},scene,camera,game,player,cars,humans,inp,step,frame,startGame,startMission,MISSIONS,enterCar,exitCar,act,focus,picks,heli,SPOT,curb,groundY,pushOut,get mission(){return mission},get taxi(){return taxi},crime,setStars,clearStars,newCar,newHuman,explode,hurtPlayer,syncFocus,nearestCar,renderer,boxes,RACE,blockC,roadC,giveWeapon,setCam(y,p){camYaw=y;camPitch=p},follow,los,parked,startTaxi,load,save,target,fireGun,shootRay}}
requestAnimationFrame(t=>{last=t;tick(t+1);window.__wcStarted=true;window.__wcPh&&__wcPh('frame1');setTimeout(()=>{window.__wcPh&&__wcPh('play30')},30000);try{if(!/test/.test(location.hash)&&game.mode==='menu'){const s_=load();if(s_)setTimeout(()=>{if(game.mode!=='menu')return;startGame(s_);const au=()=>{try{audioInit()}catch(e){}};addEventListener('pointerdown',au,{once:true});addEventListener('keydown',au,{once:true});addEventListener('touchend',au,{once:true})},400)}}catch(e){}const L_=document.getElementById('wcload');if(L_)L_.style.display='none';if(!window.__MOB)setTimeout(()=>{try{localStorage.removeItem('wc-boot')}catch(e){}},25000);else setInterval(()=>{try{if(document.visibilityState!=='hidden')localStorage.setItem('wc-boot',String(Date.now()))}catch(e){}},60000)});window.__wcLostReload=function(){var n=Date.now(),l=0;try{l=+localStorage.getItem('wc-rl')||0}catch(e){}if(n-l>180000){try{localStorage.setItem('wc-rl',String(n))}catch(e){}location.reload();return}var L_=document.getElementById('wcload');if(L_){L_.style.display='flex';L_.children[1].textContent='המשחק עבר לגרפיקה קלה יותר כדי שלא יקרוס';if(L_.children[2])L_.children[2].textContent='לא נטען מחדש לבד שוב – לחצו כשאתם מוכנים';if(!document.getElementById('wclr')){var b=document.createElement('button');b.id='wclr';b.textContent='להמשיך לשחק';b.style.cssText='margin-top:14px;padding:12px 26px;border:0;border-radius:12px;background:#2a6fdb;color:#fff;font:600 17px system-ui';b.onclick=function(){try{localStorage.setItem('wc-rl',String(Date.now()))}catch(e){}location.reload()};L_.appendChild(b)}}};canvas.addEventListener('webglcontextlost',function(){try{if(window.__MOB&&!window.__WCQ&&!document.hidden&&performance.now()-(window.__wcHidT||-1e9)>4000){var v=(localStorage.getItem('wc-mtier5')||'0|0|0').split('|'),t=Math.min(3,(+v[0]||0)+1);localStorage.setItem('wc-mtier5',t+'|'+Date.now()+'|0')}if(window.__wcPh)window.__wcPh('ctxlost')}catch(e){}});canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();console.warn('LOG webgl context lost');try{save()}catch(x){}const L_=document.getElementById('wcload');if(L_){L_.style.display='flex';L_.children[1].textContent='המסך הגרפי אופס, טוענים מחדש…'}});canvas.addEventListener('webglcontextrestored',()=>{console.warn('LOG webgl context restored');window.__wcLostReload();if(0){const L_=document.getElementById('wcload');if(L_)L_.style.display='none'}});

})();
