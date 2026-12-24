/* ---------- menus ---------- */
const KEYS=[['Tab','הגדרות: מהירות ואיכות תמונה'],['WASD','תנועה ונהיגה'],['עכבר','מבט וכיוון'],['F','כניסה ויציאה מרכב'],['Shift','ספרינט'],['X','הליכה / ריצה קלה'],['G','תפריט אנימציות (29 פעולות)'],['F ליד מטוס/מסוק/סירה','כניסה · במטוס: Shift/Ctrl מצערת, W/S, A/D, Q/E, V מדפים · במסוק: Shift עלייה, Ctrl ירידה, W/S/A/D תנועה, Q/E סיבוב'],['Space','קפיצה · ליד קיר/גדר/רכב: טיפוס או קפיצה מעל · בלם יד ברכב'],['Shift+Space','צלילה וגלגול קדימה'],['לחיצה שמאלית (בלי נשק)','מכה; לחיצות חוזרות = שרשרת של 2-5 מכות, החזקה = מכה חזקה'],['V','בעיטה (עם W קדימה, A/D צד, S בסיבוב)'],['B','מרפק או ברך מקרוב'],['קליק ימני (בלי נשק)','הגנה; ממש לפני המכה = הדיפה'],['קליק ימני + Space','התחמקות: צד, התכופפות או צעד אחורה'],['קליק ימני + V','דחיפה'],['Z','תפיסה והטלה'],['Space + כיוון (קליק ימני)','גלגול קרבי'],['C','התכופפות / התגנבות'],['מים עמוקים','שחייה (Shift לשחייה מהירה)'],['לחיצה שמאלית','מכה או ירי'],['לחיצה ימנית','כיוון ושוד חנויות'],['Q','החלפת נשק'],['E','פעולה, דיבור ומעלית'],['הליכה לדלת','כניסה ויציאה מבניין'],['M','מפה'],['R','טעינת נשק, רדיו ברכב'],['T','משמרת מונית'],['H','צופר'],['P','הפסקה']];
for(const id of['keys1','keys2']){const e=$(id);if(touchMode){e.textContent='הג׳ויסטיק משמאל מזיז ונוהג, גרירה על המסך מסובבת את המבט.';e.style.display='block';continue}KEYS.forEach(([k,t])=>{const b=document.createElement('div'),s=document.createElement('div'),kb=document.createElement('kbd');kb.textContent=k;b.appendChild(kb);s.textContent=t;e.append(b,s)})}
function clearInput(){inp.k={};inp.fire=inp.aim=false;inp.tb={};inp.stick.on=false;inp.stick.x=inp.stick.y=0;inp.mx=inp.my=0}
function setPause(v){if(v){if(game.mode!=='play')return;game.mode='pause';clearInput();$('bquit').disabled=!mission&&!taxi;show('pause',true);unlock()}else{if(game.mode!=='pause')return;game.mode='play';show('pause',false);canvas.focus();lock()}}
function openMap(){if(game.mode!=='play'&&game.mode!=='pause')return;show('pause',false);game.mode='map';clearInput();drawBig();show('mapwrap',true);unlock()}
function closeMap(){show('mapwrap',false);game.mode='play';try{M3D.close()}catch(e){}canvas.focus();lock()}
const SAVE=location.hash==='#test'?'white-city-test':'white-city-1';
function save(){try{localStorage.setItem(SAVE,JSON.stringify({outfit:player.outfit,robs:player.robs,money:player.money,ammo:player.ammo,own:player.own,done:player.done,found:player.found,hour:game.hour,pos:wcPos()}))}catch(e){}}
/* v131: where you were (on foot or driving, outdoors) so a phone that dropped the tab in the background opens on the same spot */
function wcPos(){try{if(game.mode!=='play'||!player.hum||(window.__INT&&__INT.on)||player.veh)return null;const o=player.car||player.hum;if(!isFinite(o.x)||!isFinite(o.z))return null;return[Math.round(o.x*10)/10,Math.round(o.z*10)/10,Math.round((o.h||0)*100)/100,Date.now()]}catch(e){return null}}
function load(){try{const s=JSON.parse(localStorage.getItem(SAVE)||'null');return s&&typeof s.money==='number'&&Array.isArray(s.found)&&s.ammo&&s.own?s:null}catch(e){return null}}
function startGame(s){
  // v135: wait (at most 25 s) until the real car models are loaded, so every car is already the best model when the game starts
  if((!window.__test||/carwait/.test(location.search))&&window.__WCCARS!==undefined&&window.__WCCARS<1&&!startGame.ok){if(!startGame.t0){startGame.t0=performance.now();
      const o=document.createElement('div');o.id='wccarsld';o.style.cssText='position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;background:rgba(12,32,40,.82);color:#fff;font:700 20px system-ui,sans-serif;direction:rtl';document.body.appendChild(o);startGame.o=o}
    startGame.o.textContent='🚗 טוענים את המכוניות האמיתיות… '+Math.round((window.__WCCARS||0)*100)+'%';
    if(performance.now()-startGame.t0<25000){setTimeout(()=>startGame(s),150);return}}
  // v137: and until the player's own character (Rocketbox avatar + textures) is loaded, so you never start as the old procedural body
  if(window.__WCME&&!__WCME()&&!startGame.ok2){if(!startGame.t1)startGame.t1=performance.now();if(!startGame.o){const o=document.createElement('div');o.id='wccarsld';o.style.cssText='position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;background:rgba(12,32,40,.82);color:#fff;font:700 20px system-ui,sans-serif;direction:rtl';document.body.appendChild(o);startGame.o=o}
    startGame.o.textContent='👤 טוענים את הדמות שלך…';if(performance.now()-startGame.t1<20000){setTimeout(()=>startGame(s),150);return}}
  startGame.ok2=1;
  startGame.ok=1;if(startGame.o){startGame.o.remove();startGame.o=null}
  audioInit();for(const c of cars.slice())removeCar(c);humans.length=0;for(const p of parked)p.c=null;for(const p of picks.slice())if(p.life||p.type==='bag')removePick(p);
  for(const S of SHOPS){S.people=[];S.live=false;S.cl=null;S.rob=null;S.t=0;S.alarm=0;S.deadT=0;S.reg=undefined}player.room=null;player.seq=null;
  mission=null;taxi=null;game.sub.length=0;heli.on=false;heli.rest=0;game.warm=false;game.zone='';
  const P_=s&&s.pos&&Date.now()-s.pos[3]<6*3600e3&&Math.abs(s.pos[0])<9000&&Math.abs(s.pos[1])<12000?{x:s.pos[0],z:s.pos[1]}:null;const a=P_||(window.__EYSPAWN&&__EYSPAWN())||(window.__SHOWSPAWN&&__SHOWSPAWN())||curb(3,5,-4);player.hum=newHuman(a.x,a.z,{kind:'player',hp:100,h:0,look:PLAYERLOOK(s&&s.outfit)});
  Object.assign(player,{car:null,hp:100,armor:0,money:s?s.money:100,outfit:s&&s.outfit|0||0,robs:s&&s.robs|0||0,mag:{},rl:0,ammo:Object.assign({pistol:0,smg:0,shotgun:0,rifle:0},s&&s.ammo),own:Object.assign({fist:true},s&&s.own),cur:'fist',cd:0,done:s?clamp(s.done|0,0,MISSIONS.length):0,found:s?s.found.slice():[],shots:0,hurt:0,inv:2,arrest:0});clearStars();
  for(const p of picks){p.wait=0;p.m.visible=true}
  game.hour=s&&typeof s.hour==='number'?s.hour:9;game.mode='play';camYaw=window.__SHOWYAW!=null?__SHOWYAW:0;window.__SHOWYAW=null;camPitch=-.15;syncFocus();updateParked();game.warm=true;
  for(let k=0;k<24;k++){spawnTraffic();spawnPed()}
  show('menu',false);show('hud',true);clearInput();canvas.focus();lock();toast('עיר לבנה',s?'ברוכים השבים':'לכו אל הסימון הכתום כדי לפגוש את תיקווה',4);
}
window.__EYSPAWN=()=>{try{if(location.hash==='#test'&&!/[?&]ey\b/.test(location.search))return null;const b=window.__EYC&&__EYC.BL[1115];if(!b||!b.door||!b.dn)return null;const x=b.door[0]+b.dn[0]*12+b.dn[1]*3,z=b.door[1]+b.dn[1]*12-b.dn[0]*3;window.__SHOWYAW=Math.atan2(-b.dn[0],-b.dn[1]);try{localStorage.setItem('wc-show45','1')}catch(e){}setTimeout(()=>{try{toast('אבן יהודה','מרכז קרסו · כיכר המייסדים',5)}catch(e){}},900);return{x,z}}catch(e){return null}};$('bstart').onclick=()=>startGame(null);$('bcont').onclick=()=>startGame(load());show('bcont',!!load());
$('bresume').onclick=()=>setPause(false);$('bmap').onclick=openMap;$('bmapx').onclick=closeMap;$('bshopx').onclick=()=>closeShop();
$('bquit').onclick=()=>{if(mission)failMission('ביטלתם את המשימה');if(taxi)endTaxi(true,'');setPause(false)};
$('bsound').onclick=()=>{AU.on=!AU.on;if(AU.master)AU.master.gain.value=AU.on?.6*(window.__VOL===undefined?1:window.__VOL):0;$('bsound').textContent='צליל: '+(AU.on?'פועל':'כבוי')};
