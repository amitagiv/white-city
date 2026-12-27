/* ---------- input ---------- */
let touchMode=false;const isTouch=()=>touchMode;
let locked=false,noLock=false,wantUnlock=false;
function lock(){if(isTouch()||!canvas.requestPointerLock)return;try{const p=canvas.requestPointerLock();if(p&&p.catch)p.catch(()=>{noLock=!locked})}catch(e){noLock=true}}
function unlock(){wantUnlock=true;if(document.pointerLockElement&&document.exitPointerLock)document.exitPointerLock();setTimeout(()=>{wantUnlock=false},200)}
document.addEventListener('pointerlockchange',()=>{const was=locked;locked=document.pointerLockElement===canvas;if(locked)noLock=false;if(was&&!locked&&!wantUnlock&&game.mode==='play')setPause(true)});
document.addEventListener('pointerlockerror',()=>{noLock=true});
document.addEventListener('mousemove',e=>{if(game.mode!=='play'||isTouch())return;if(locked||noLock||e.buttons){inp.mx+=clamp(e.movementX||0,-300,300);inp.my+=clamp(e.movementY||0,-300,300);if(Math.abs(e.movementX)+Math.abs(e.movementY)>1)inp.lastMouse=game.time}});
canvas.addEventListener('mousedown',e=>{if(game.mode!=='play'||isTouch())return;if(!locked&&!noLock){lock();return}if(e.button===0)inp.fire=true;if(e.button===2)inp.aim=true});
window.addEventListener('mouseup',e=>{if(e.button===0)inp.fire=false;if(e.button===2)inp.aim=false});
document.addEventListener('contextmenu',e=>{if(e.target===canvas)e.preventDefault()});
canvas.addEventListener('wheel',e=>{if(game.mode==='play'){cycleWeapon(e.deltaY>0?1:-1);e.preventDefault()}},{passive:false});
window.addEventListener('blur',()=>{inp.k={};inp.fire=inp.aim=false;if(game.mode==='play'&&!window.__test&&!isTouch())setPause(true)});
document.addEventListener('visibilitychange',()=>{if(document.hidden){window.__wcHidT=performance.now();/* v131: the phone may drop a background tab; keep the spot so it opens where you were */if(game.mode==='play'){try{save()}catch(e){}}}else window.__wcHidT=performance.now();if(document.hidden&&game.mode==='play'&&!window.__test){if(isTouch())clearInput();else setPause(true)}if(isTouch()&&AU.ctx)try{document.hidden?AU.ctx.suspend():AU.ctx.resume()}catch(e){}});addEventListener('pagehide',()=>{if(game.mode==='play'){try{save()}catch(e){}}});setInterval(()=>{if(game.mode==='play'&&!window.__test){try{save()}catch(e){}}},20000);
function act(code){if(window.HOUSE2&&game.mode==='play'){if(HOUSE2.key(code))return;if(code==='KeyH'&&!player.car&&!player.veh){HOUSE2.goHome();return}}if(window.SEAT&&game.mode==='play'&&SEAT.act(code))return;if(code==='KeyK'){V46.respawnNow();return}if(code==='KeyL'){V46.panel(true);return}if(code==='KeyJ'){MP.panel(true);return}if(code==='KeyO'){window.__EXTRA&&window.__EXTRA.settings(true);return}if(code==='KeyU'){window.__EXTRA&&window.__EXTRA.unstuck();return}if(code==='KeyN'){FPON=!FPON;toast('',FPON?'מבט גוף ראשון  (N)':'מבט מגוף שלישי  (N)',1.4);return}if(game.mode==='play'&&CPART.key(code))return;if(VEH.act(code))return;
  if(code==='KeyF'||code==='Enter'){if(player.seq){if(player.seq.k==='walk')cancelSeq()}else if(player.car)startExit();else{const c=nearestCar(2.6);if(c)startEnter(c)}}
  else if(code==='KeyE'){updatePrompt();if(prompt&&prompt.f&&(prompt.k==='E'||prompt.w))prompt.f()}
  else if(code==='KeyT'){if(taxi)endTaxi(true,'');else if(player.car&&player.car.id==='taxi')startTaxi()}
  else if(code==='KeyG'){EMUI.toggle()}
  else if(code==='KeyQ')cycleWeapon(1);
  else if(/^Digit[1-6]$/.test(code)){const w=ORDER[+code[5]-1];if(hasW(w)&&w!==player.cur&&!player.seq){player.rl=0;if(player.hum.act&&player.hum.act.n==='reload')player.hum.act=null;player.cur=w}}
  else if(code==='KeyR'&&!player.car){startReload()}
  else if(code==='KeyR'&&player.car){AU.st=(AU.st+1)%STATIONS.length;AU.step=0;toast('',STATIONS[AU.st],1.4)}
  else if(code==='KeyH'&&player.car){sfx('horn');CATS.horn();for(const h of humans)if(h.kind==='ped'&&pd(h)<11&&h.state==='walk'){h.state='flee';h.flee=1.5;h.ai.fx=focus.x;h.ai.fz=focus.z}for(const c of cars)if(c.ai&&c.ai.mode==='traffic'&&pd(c)<16)c.ai.rude=2}
  else if(code==='KeyX'){inp.walk=!inp.walk;toast('',inp.walk?'הליכה איטית':'הליכה רגילה',1.2)}
  else if((code==='KeyV'||code==='KeyY')&&!player.car&&!player.veh&&player.cur==='fist'){FIGHT.press(code==='KeyY'?'close':inp.aim?'push':'kick')}
  else if(code==='KeyZ'&&!player.car&&!player.veh&&player.cur==='fist')FIGHT.press('grab')
  else if(code==='KeyC'&&!player.car&&!player.veh){const h=player.hum;if(!h.swim){h.crouch=!h.crouch;toast('',h.crouch?'התכופפות / התגנבות':'עמידה',1)}}
  else if(code==='KeyC'&&player.veh){FPON=!FPON;toast('',FPON?'מבט מתא הטייס':'מבט מבחוץ',1.2)}
  else if(code==='KeyC'){carZoom=(carZoom+1)%4;if(player.car)toast('',['מצלמה קרובה','מצלמה רגילה','מצלמה רחוקה','מבט נהג'][carZoom],1.2)}
  else if(code==='KeyB'){const on=SIGHT.toggle();toast('',on?'מצמוץ בגוף ראשון: פועל':'מצמוץ בגוף ראשון: כבוי',1.4)}
  else if(code==='KeyM')openMap();
  else if(code==='KeyP'||code==='Escape')setPause(true);
}
window.addEventListener('keydown',e=>{
  if(e.ctrlKey&&e.code!=='ControlLeft'||e.metaKey||e.altKey)return;
  if(game.mode==='play'){if(/^(Space|Arrow|Tab)/.test(e.code)||e.code==='Enter')e.preventDefault();inp.k[e.code]=true;if(!e.repeat)act(e.code)}
  else if(!e.repeat&&(e.code==='Escape'||e.code==='KeyP')&&game.mode==='pause'){e.preventDefault();setPause(false)}
  else if(!e.repeat&&(e.code==='KeyM'||e.code==='Escape')&&game.mode==='map')closeMap();
  else if(!e.repeat&&(e.code==='KeyE'||e.code==='Escape')&&game.mode==='shop')closeShop();
});
window.addEventListener('keyup',e=>{inp.k[e.code]=false});
/* touch */
const gameEl=$('game'),tp={};
function enableTouch(){if(touchMode)return;touchMode=true;gameEl.classList.add('touch')}
if(window.matchMedia&&matchMedia('(pointer:coarse)').matches&&navigator.maxTouchPoints>0){enableTouch();pr=Math.min(pr,1.2);resize()}
gameEl.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='touch')return;enableTouch();if(game.mode!=='play')return;const b=e.target.closest&&e.target.closest('.tb');
  if(b){const k=b.dataset.k;b.classList.add('on');tp[e.pointerId]={b,k};if(k==='fire')inp.fire=true;else if(k==='jump'||k==='run')inp.tb[k]=true;else if(k==='enter')act('KeyF');else if(k==='friends'){MP.panel(true)}else if(k==='settings'){window.__EXTRA&&window.__EXTRA.settings(true)}else if(k==='use'){updatePrompt();if(prompt&&prompt.f)prompt.f();else act('KeyR')}else if(k==='cparts')CPART.panel();else if(k==='kick')FIGHT.press(inp.aim?'push':'kick');else if(k==='grab')FIGHT.press('grab');else if(k==='guard'){inp.aim=!inp.aim;b.classList.toggle('lit',inp.aim)}else if(k==='gun')cycleWeapon(1);else if(k==='pause')setPause(true);e.preventDefault();return}
  const w=window.innerWidth,h=window.innerHeight;
  if(e.clientX<w*.46&&e.clientY>h*.42){tp[e.pointerId]={st:true};inp.stick.on=true;stick(e)}else tp[e.pointerId]={x:e.clientX,y:e.clientY};
});
function stick(e){const r=$('stick').getBoundingClientRect(),x=clamp((e.clientX-r.left-r.width/2)/(r.width*.4),-1,1),y=clamp((e.clientY-r.top-r.height/2)/(r.height*.4),-1,1);inp.stick.x=Math.abs(x)<.12?0:x;inp.stick.y=Math.abs(y)<.12?0:-y;$('knob').style.transform='translate('+x*r.width*.29+'px,'+y*r.height*.29+'px)'}
gameEl.addEventListener('pointermove',e=>{const t=tp[e.pointerId];if(!t)return;if(t.st)stick(e);else if(t.x!==undefined){inp.mx+=(e.clientX-t.x)*2.4;inp.my+=(e.clientY-t.y)*2;t.x=e.clientX;t.y=e.clientY;inp.lastMouse=game.time}});
const tend=e=>{const t=tp[e.pointerId];if(!t)return;delete tp[e.pointerId];if(t.b){t.b.classList.remove('on');if(t.k==='fire')inp.fire=false;else if(t.k==='jump'||t.k==='run'||t.k==='tp')inp.tb[t.k]=false}if(t.st){inp.stick.on=false;inp.stick.x=inp.stick.y=0;$('knob').style.transform=''}};
gameEl.addEventListener('pointerup',tend);gameEl.addEventListener('pointercancel',tend);
