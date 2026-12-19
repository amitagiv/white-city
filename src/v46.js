/* ---------- v46: respawn any time (K / 🔄), character designer (L / 👤), "מקסימום" graphics preset ---------- */
const V46=(()=>{
  const LS=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
  // ---------------- respawn: leave any vehicle / interior / train, full health, no wanted stars, back at the start corner
  let rsT=0;
  function respawnNow(){if(performance.now()-rsT<1500)return;rsT=performance.now();
    if(game.mode==='dead'){try{respawn()}catch(e){}return}
    if(game.mode!=='play'&&game.mode!=='world')return;
    try{const E=window.__EXTRA;if(E&&(E.ride||(typeof INT!=='undefined'&&INT.on)))E.unstuck()}catch(e){}
    try{if(player.veh&&VEH.exit)VEH.exit(player.veh,true)}catch(e){}
    try{if(player.car)exitCar(true)}catch(e){}
    const a=curb(3,5,-4),h=player.hum;cancelSeq&&cancelSeq();
    Object.assign(h,{x:a.x,z:a.z,y:groundY(a.x,a.z),vx:0,vy:0,vz:0,h:0,tilt:0,tiltT:0,down:0,hide:false,hands:false,sp:0,aim:0,dead:false,onG:true,swim:false,act:null,pose:null,fallS:null,getS:null});
    if('crouch'in h)h.crouch=false;player.seq=null;player.rl=0;player.arrest=0;player.hp=100;player.inv=3;player.hurt=0;
    try{clearStars()}catch(e){}camYaw=0;camPitch=-.15;game.mode='play';syncFocus();try{sfx('pick')}catch(e){}
    toast('🔄 התחדשתם','חזרתם לנקודת ההתחלה עם בריאות מלאה',2.5);try{save()}catch(e){}}
  // ---------------- character designer: any Rocketbox avatar, height, walk style; saved per device
  const AV=[['Male_Adult_08','גבר 1'],['Male_Adult_04','גבר 2'],['Male_Adult_01','גבר 3'],['Male_Adult_02','גבר 4'],['Male_Adult_03','גבר 5'],['Male_Adult_06','גבר 6'],['Male_Adult_07','גבר 7'],['Male_Adult_09','גבר 8'],
    ['Male_Adult_10','גבר 9'],['Male_Adult_11','גבר 10'],['Male_Adult_12','גבר 11'],['Male_Adult_13','גבר 12'],['Male_Adult_14','גבר 13'],['Male_Adult_16','גבר 14'],['Male_Adult_17','גבר 15'],['Male_Adult_18','גבר 16'],['Male_Adult_20','גבר 17'],
    ['Business_Male_02','איש עסקים'],['Police_Male_01','שוטר'],['Police_Male_03','שוטר 2'],
    ['Female_Adult_01','אישה 1'],['Female_Adult_02','אישה 2'],['Female_Adult_03','אישה 3'],['Female_Adult_04','אישה 4'],['Female_Adult_05','אישה 5'],['Female_Adult_07','אישה 6'],['Female_Adult_08','אישה 7'],
    ['Female_Adult_09','אישה 8'],['Female_Adult_11','אישה 9'],['Female_Adult_12','אישה 10'],['Female_Adult_13','אישה 11'],['Female_Adult_14','אישה 12'],['Female_Adult_15','אישה 13'],['Female_Adult_17','אישה 14'],
    ['Female_Party_02','אישה במסיבה'],['Business_Female_02','אשת עסקים'],['Security_Female_01','מאבטחת']];
  let CH=null;try{CH=JSON.parse(LS('wc-char')||'null')}catch(e){CH=null}
  CH=Object.assign({rb:null,k:1.02,st:0},CH||{});window.__WCCH=CH;
  function applyChar(){if(CH.rb)for(const i of LK.player)LOOKS[i].rbn=CH.rb;const h=player.hum;if(!h)return;if(h.look)h.look.k=CH.k;h.sd=CH.st?1:0}
  function saveChar(){window.__WCCH=CH;LS('wc-char',JSON.stringify(CH));applyChar();if(player.hum)delete player.hum._phy;for(const c of cars)if(c.drv)delete c.drv._phy}
  let CP=null,prev=null;
  function panel(open){
    if(!CP){const d=document.createElement('div');d.style.cssText='position:fixed;top:0;right:0;bottom:0;z-index:72;display:none;font:600 15px system-ui,sans-serif;color:#fff;direction:rtl;pointer-events:none';
      const btn='padding:7px 10px;border-radius:9px;border:0;color:#fff;font:600 13px system-ui;background:#3b4a5c;cursor:pointer';
      d.innerHTML='<div style="pointer-events:auto;background:rgba(20,32,46,.93);height:100%;width:min(340px,58vw);padding:14px 14px calc(14px + env(safe-area-inset-bottom));box-sizing:border-box;overflow:auto">'+
        '<div style="font-size:20px">👤 עיצוב הדמות</div><div style="font-size:12px;opacity:.7;margin:4px 0 10px">בחרו דמות, גובה וסגנון הליכה. השינוי נשמר במכשיר.</div>'+
        '<div data-k="grid" style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px"></div>'+
        '<div style="margin-top:14px;display:flex;align-items:center;justify-content:space-between;gap:8px"><span>גובה</span><input data-k="k" type="range" min="0.9" max="1.12" step="0.01" style="width:60%"><span data-k="kv" style="width:52px;text-align:left"></span></div>'+
        '<div style="margin-top:12px;display:flex;align-items:center;justify-content:space-between"><span>סגנון הליכה</span><select data-k="st" style="font:600 14px system-ui;padding:5px;border-radius:8px"><option value="0">רגיל</option><option value="1">אלגנטי</option></select></div>'+
        '<div style="margin-top:14px">מבנה גוף</div><div data-k="bld" style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:6px"></div>'+
        '<div style="margin-top:12px">גוון עור</div><div data-k="skn" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px"></div>'+
        '<div style="margin-top:12px">צבע שיער</div><div data-k="hr" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px"></div>'+
        '<div style="margin-top:12px">חולצה</div><div data-k="tp" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px"></div>'+
        '<div style="margin-top:12px">מכנסיים</div><div data-k="bt" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px"></div>'+
        '<button data-k="rnd" style="'+btn+';width:100%;margin-top:12px;background:#8a5cc8">🎲 דמות אקראית</button>'+
        '<div style="display:flex;gap:8px;margin-top:16px"><button data-k="def" style="'+btn+';background:#555">ברירת מחדל</button><button data-k="close" style="'+btn+';flex:1;background:#1f9d55">סיום</button></div></div>';
      document.body.appendChild(d);CP=d;const q=k=>d.querySelector('[data-k="'+k+'"]');CP.q=q;d.addEventListener('keydown',e=>{e.stopPropagation();if(e.code==='Escape'||e.code==='KeyL')panel(false)});
      for(const[rb,nm]of AV){const b=document.createElement('button');b.textContent=nm;b.dataset.rb=rb;b.style.cssText=btn+';width:100%';b.onclick=()=>{CH.rb=rb;saveChar();mark();try{RBX.load(rb)}catch(e){}};q('grid').appendChild(b)}
      q('k').oninput=()=>{CH.k=+q('k').value;q('kv').textContent=Math.round(CH.k/1.02*178)+' ס״מ';saveChar()};
      q('st').onchange=()=>{CH.st=+q('st').value;saveChar()};
      q('def').onclick=()=>{CH={rb:null,k:1.02,st:0};window.__WCCH=CH;LK.player.forEach((i,k)=>LOOKS[i].rbn=['Male_Adult_08','Male_Adult_04','Male_Adult_01','Business_Male_02','Male_Adult_17'][k%5]);saveChar();sync()};
      q('close').onclick=()=>panel(false);
      // v111: body build, skin tone, hair, shirt and trousers (PHY reads window.__WCCH for the player)
      {const P=window.__PHY,sw=(k,list,col)=>{for(const v of list){const e=document.createElement('button');e.dataset.v=v;e.title=v;e.style.cssText='width:30px;height:30px;border-radius:50%;border:2px solid #fff3;cursor:pointer;background:'+col(v);e.onclick=()=>{CH[k]=CH[k]===v?null:v;saveChar();mark2()};q(k).appendChild(e)}};
        const BN={thin:'רזה',avg:'ממוצע',ath:'אתלטי',heavy:'כבד',stocky:'מוצק'};for(const b of P.BUILD){const e=document.createElement('button');e.textContent=BN[b.n];e.dataset.v=b.n;e.style.cssText=btn+';width:100%';e.onclick=()=>{CH.b=b.n;saveChar();mark2()};q('bld').appendChild(e)}
        sw('skn',P.SKIN.map((_,i)=>String(i)),v=>{const t=P.SKIN[+v];return'rgb('+Math.round(Math.min(1,t[0]*.86)*255)+','+Math.round(Math.min(1,t[1]*.72)*255)+','+Math.round(Math.min(1,t[2]*.62)*255)+')'});
        sw('hr',P.HAIR,v=>v);sw('tp',P.TOPS,v=>v);sw('bt',P.BOTS,v=>v);
        q('rnd').onclick=()=>{const r=a=>a[Math.floor(Math.random()*a.length)];CH.b=r(P.BUILD).n;CH.skn=String(Math.floor(Math.random()*P.SKIN.length));CH.hr=r(P.HAIR);CH.tp=r(P.TOPS);CH.bt=r(P.BOTS);CH.k=+(0.94+Math.random()*.16).toFixed(2);saveChar();sync()}}}
    function mark2(){const q=CP.q;for(const k of['bld','skn','hr','tp','bt']){const cur=k==='bld'?(CH.b||'ath'):CH[k];for(const e of q(k).children){const on=e.dataset.v===cur;if(k==='bld')e.style.background=on?'#2a6fdb':'#3b4a5c';else e.style.borderColor=on?'#fff':'#fff3';e.style.transform=on&&k!=='bld'?'scale(1.15)':''}}}
    function mark(){for(const b of CP.q('grid').children){const on=(CH.rb||LOOKS[LK.player[player.outfit|0]].rbn)===b.dataset.rb;b.style.background=on?'#2a6fdb':'#3b4a5c';b.style.outline=on?'2px solid #9cc4ff':'none'}}
    function sync(){const q=CP.q;q('k').value=CH.k;q('kv').textContent=Math.round(CH.k/1.02*178)+' ס״מ';q('st').value=CH.st;mark();mark2()}
    if(open){if(game.mode!=='play'&&game.mode!=='menu')return;CP.prevMode=game.mode;sync();CP.style.display='block';prev={d:typeof camDist!=='undefined'?camDist:null};game.mode='world';clearInput();unlock();
      const h=player.hum;if(h){camYaw=(h.h||0)+PI;camPitch=-.06}}
    else{CP.style.display='none';if(game.mode==='world')game.mode=CP.prevMode||'play';if(game.mode==='play'){canvas.focus();lock()}}
    CP.open=open}
  // keep the player on the chosen look (new game / outfit change / multiplayer re-spawns build a new human)
  function update(){if(player.hum&&(CH.rb||CH.k!==1.02||CH.st)){const h=player.hum;if(h.look&&h.look.k!==CH.k)h.look.k=CH.k;if(CH.rb&&LOOKS[LK.player[0]].rbn!==CH.rb)applyChar();if((CH.st?1:0)!==(h.sd|0))h.sd=CH.st?1:0}
    if(CP&&CP.open&&player.hum){const h=player.hum;camYaw=(h.h||0)+PI}}
  applyChar();
  // ---------------- buttons: 🔄 respawn and 👤 character, for mouse and touch (next to ⚙️)
  {const mk=(txt,ml,f,title)=>{const b=document.createElement('div');b.textContent=txt;b.title=title;
      b.style.cssText='position:fixed;left:50%;top:max(12px,env(safe-area-inset-top));width:44px;height:44px;margin-left:'+ml+'px;font-size:20px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(20,30,44,.55);color:#fff;z-index:46;cursor:pointer;user-select:none;-webkit-user-select:none;touch-action:manipulation';
      const go=e=>{e.preventDefault();e.stopPropagation();f()};b.addEventListener('touchstart',go,{passive:false});b.addEventListener('mousedown',go);document.body.appendChild(b);return b};
    window.__wcRsBtn=mk('🔄',146,respawnNow,'התחדשות (K)');window.__wcChBtn=mk('👤',198,()=>panel(!(CP&&CP.open)),'עיצוב דמות (L)');
    const vis=()=>{const on=game.mode==='play'||game.mode==='world'||game.mode==='dead';__wcRsBtn.style.display=__wcChBtn.style.display=on?'flex':'none'};setInterval(vis,500)}
  window.__RESPAWN=respawnNow;
/* v47: hide the cursor whenever the game is being played; it only shows in menus (pause, settings, map, character, shops) */
{const st=document.createElement('style');st.textContent='body.wcnocur,body.wcnocur *{cursor:none!important}';document.head.appendChild(st);
 setInterval(()=>{const play=game.mode==='play'&&!isTouch();document.body.classList.toggle('wcnocur',play)},100);
 {const cr=document.createElement('div');cr.id='wccred';cr.textContent='מפה: OpenStreetMap, Overture · צילום אוויר 2026: המרכז למיפוי ישראל (GovMap) · תמונות רחוב: KartaView';cr.style.cssText='position:fixed;left:12px;bottom:6px;z-index:60;font:11px system-ui,sans-serif;color:#fff;opacity:.8;text-shadow:0 1px 2px #000;pointer-events:none;direction:rtl';document.body.appendChild(cr);setInterval(()=>{cr.style.display=game.mode==='menu'?'block':'none'},500)}
 {const vb=document.createElement('div');vb.id='wcver';vb.textContent='גרסה 116';vb.style.cssText='position:fixed;left:max(14px,env(safe-area-inset-left));top:max(12px,env(safe-area-inset-top));z-index:60;background:#ffb25c;color:#2a1500;font:800 18px system-ui,sans-serif;padding:6px 14px;border-radius:10px;direction:rtl;pointer-events:none';document.body.appendChild(vb);setInterval(()=>{vb.style.display=game.mode==='menu'?'block':'none'},300)}
 canvas.addEventListener('mousedown',()=>{if(game.mode==='play'&&!document.pointerLockElement)lock()});
 addEventListener('keydown',e=>{if(game.mode==='play'&&!document.pointerLockElement&&!isTouch()&&!/Escape|KeyP/.test(e.code)){try{lock()}catch(err){}}})}

  return{respawnNow,panel,update,CH}})();
