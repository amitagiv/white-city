/* ---------- v156: the admin panel (Amit only) ----------
   Opens with Ctrl+Alt+A (or Ctrl+Shift+A where the browser leaves it free) or five quick taps on the version label of the start menu; on phones also
   five quick taps on the clock while playing. Then a passcode: the page holds only its salted PBKDF2 hash (src/ext/adminkey.js). After one unlock the
   device is remembered (random token in localStorage wc-adm); a wrong code shuts the lock for a minute.
   What this does NOT stop: the game is a public page, so somebody who edits the page's code in their own browser can open the panel there. It would
   change only their own game: nothing in the panel touches anybody else's world. window.__ADM = switches the rest of the game reads:
   god, noWanted, fly (free camera), cam(dt). */
/*@include src/ext/adminkey.js*/
const ADM=(()=>{
  const LS=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){return null}};
  const A={god:false,noWanted:false,fly:false,open:false,ok:false,stat:false},SUB=window.crypto&&crypto.subtle,hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join(''),un=h=>new Uint8Array(h.match(/../g).map(x=>parseInt(x,16)));
  const KEY=/^WCADM1\.(\d+)\.([0-9a-f]{32})\.([0-9a-f]{64})$/.exec(ADMKEY);
  const derive=async(t,s,n)=>hex(await SUB.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:s,iterations:n},await SUB.importKey('raw',new TextEncoder().encode(t.normalize('NFC')),'PBKDF2',false,['deriveBits']),256));
  const proof=async t=>hex(await SUB.digest('SHA-256',new TextEncoder().encode(t+KEY[3])));
  async function known(){try{const v=(LS('wc-adm')||'').split('.');return!!(KEY&&SUB&&v.length===2&&v[1]===await proof(v[0]))}catch(e){return false}}
  async function tryCode(t){const till=+LS('wc-adm-lk')||0,w=till-Date.now();if(w>0&&w<=6e4)return'נעול לעוד '+Math.ceil(w/1000)+' שניות';
    if(await derive(t,un(KEY[2]),+KEY[1])!==KEY[3]){LS('wc-adm-lk',String(Date.now()+6e4));return'קוד שגוי. נעול לדקה'}
    const k=hex(crypto.getRandomValues(new Uint8Array(24)));LS('wc-adm',k+'.'+await proof(k));LS('wc-adm-lk',null);return''}
  // ---------------- look
  const st=document.createElement('style');st.textContent=`
#wcadm{position:fixed;top:0;right:0;bottom:0;z-index:90;width:min(390px,88vw);background:rgba(16,24,34,.95);color:#eef3f7;direction:rtl;font:500 14px system-ui,sans-serif;display:none;flex-direction:column;box-shadow:-8px 0 30px #0007}
#wcadm header{display:flex;align-items:center;gap:8px;padding:calc(10px + env(safe-area-inset-top)) 14px 8px}#wcadm header b{flex:1;font-size:18px}
#wcadm nav{display:flex;gap:4px;padding:0 10px 8px;flex-wrap:wrap}#wcadm main{flex:1;overflow:auto;padding:4px 14px calc(16px + env(safe-area-inset-bottom));-webkit-overflow-scrolling:touch}
#wcadm button{border:0;border-radius:9px;background:#2d3d4e;color:#fff;font:600 13px system-ui;padding:9px 11px;min-height:38px;cursor:pointer}#wcadm button:hover{background:#3a4e63}#wcadm button.on{background:#ffb25c;color:#2a1500}#wcadm button.w{width:100%}#wcadm button.red{background:#8c3434}
#wcadm .g{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:6px 0 4px}#wcadm .g2{grid-template-columns:repeat(2,1fr)}#wcadm h4{margin:16px 0 4px;font-size:14px;color:#ffcf96}#wcadm h4:first-child{margin-top:4px}
#wcadm label{display:flex;align-items:center;gap:10px;margin:8px 0}#wcadm label span{min-width:84px}#wcadm label i{font-style:normal;min-width:52px;text-align:left;direction:ltr}#wcadm input[type=range]{flex:1;min-width:0;height:28px;accent-color:#ffb25c}
#wcadm select,#wcadm input:not([type=range]){flex:1;min-width:0;border:0;border-radius:9px;padding:9px;font:600 16px system-ui;background:#223040;color:#fff;box-sizing:border-box}#wcadm p{margin:6px 0;opacity:.75;font-size:12.5px;line-height:1.5}#wcadm code{display:block;direction:ltr;word-break:break-all;background:#0c131b;padding:9px;border-radius:8px;user-select:all;-webkit-user-select:all;font-size:12px}
#wcaim{position:fixed;left:50%;top:50%;width:14px;height:14px;margin:-8px;border:2px solid #ffb25c;border-radius:50%;z-index:70;pointer-events:none;display:none}#wcstat{position:fixed;left:50%;transform:translateX(-50%);bottom:6px;z-index:71;background:#000a;color:#c8ffce;font:600 12px ui-monospace,monospace;padding:4px 10px;border-radius:7px;pointer-events:none;display:none;white-space:pre;direction:ltr}
#wcflyb{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:89;display:none;gap:8px}#wcflyb button{width:58px;height:58px;border-radius:50%;border:0;background:#1a2632cc;color:#fff;font:700 22px system-ui;touch-action:none}
body.wcshot>*:not(#game):not(#wcshotx):not(canvas),body.wcshot #game>*:not(canvas){visibility:hidden!important}body.wcshot canvas#c,body.wcshot #game>canvas{visibility:visible!important}`;document.head.appendChild(st);
  const el=(t,p,o)=>{const e=document.createElement(t);Object.assign(e,o||{});if(p)p.appendChild(e);return e};
  const D=el('div',document.body,{id:'wcadm'}),aim=el('div',document.body,{id:'wcaim'}),stat=el('div',document.body,{id:'wcstat'});let M=null,tab='weather',pm=null;
  for(const n of['keydown','keyup','wheel','touchstart','touchmove','pointerdown','mousedown'])D.addEventListener(n,e=>{e.stopPropagation();if(n==='keydown'&&(e.code==='Escape'||hot(e))){e.preventDefault();close()}},{passive:n!=='keydown'});
  const hot=e=>e.code==='KeyA'&&e.ctrlKey&&(e.altKey||e.shiftKey);
  // ---------------- the spot in the middle of the picture
  const _d=new THREE.Vector3();
  function aimAt(max){camera.getWorldDirection(_d);const o=camera.position;let x=o.x,y=o.y,z=o.z;for(let d=0;d<(max||140);d+=.35){x=o.x+_d.x*d;y=o.y+_d.y*d;z=o.z+_d.z*d;const g=groundY(x,z);if(y<=g)return{x,y:g,z,hit:true}}const d=12,l=Math.hypot(_d.x,_d.z)||1;x=o.x+_d.x/l*d;z=o.z+_d.z/l*d;return{x,z,y:groundY(x,z)}}
  const face=()=>{camera.getWorldDirection(_d);return Math.atan2(_d.x,_d.z)};
  const mine=new Set(),say=(a,b)=>toast(a,b||'',1.6);
  const free=(R,r)=>{const p=aimAt();for(let k=0;k<40;k++){const a=k*2.4,d=k*.45,x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d;let ok=!pushOut(x,z,r,groundY(x,z)).hit;if(ok)for(const c of cars)if(!c.gone&&hyp(c.x-x,c.z-z)<r+2.2){ok=false;break}if(ok)return{x,z,y:groundY(x,z)}}return p};
  function sumCar(id){if(!CT[id])id='sedan';const T=CT[id],p=free(0,Math.min(3,(T&&T.W||1.9)*.75));let c=null;
    if(id==='bus'||id==='truck'){c=newCar(id,p.x,p.z,face()+PI/2);id==='bus'?dressBus(c):dressTruck(c)}else c=newCar(id,p.x,p.z,face()+PI/2);c.keep=true;c.mine=false;c.adm=true;mine.add(c);say('🚗 '+((T&&T.n)||'רכב'),'כאן');return c}
  const AIR=[['light','ססנה',{}],['biz','מטוס מנהלים',{kind:'biz',li:0}],['liner','מטוס נוסעים',{kind:'liner',li:1}],['f16','F-16'],['f15','F-15'],['f22','F-22'],['f35','F-35'],['fa18','F/A-18'],['f117','F-117'],['sr71','SR-71'],['heli','מסוק'],['boat','סירה']];
  function sumAir(k){const{newPlane,newHeli,newBoat,MIL}=window.__veh,a=AIR.find(q=>q[0]===k);let V;const p=k==='boat'?aimAt(400):free(0,k==='liner'?16:k==='heli'?5:7);if(k==='boat'&&p.y>-.3)return say('סירה צריכה מים','כוונו אל הים');
    if(k==='heli')V=newHeli(p.x,p.z,face(),{li:Math.random()<.5?0:1});else if(k==='boat')V=newBoat(p.x,p.z,face(),Math.floor(Math.random()*5));else V=newPlane(p.x,p.z,face(),a[2]?Object.assign({},a[2]):{kind:'jet',mil:k,cfg:MIL.cfg(k),n:MIL.name(k)});V.adm=true;mine.add(V);say('✈️ '+a[1],'כאן')}
  function sumPerson(rb){const p=free(0,.5),i=LOOKS.findIndex(l=>l.rbn===rb),h=newHuman(p.x,p.z,{state:'stand',h:face()+PI,keep:true,adm:true});if(i>=0&&h.look)h.look.g=i;try{RBX.load(rb)}catch(e){}mine.add(h);say('🧍',(NAMES.find(q=>q[0]===rb)||['',''])[1])}
  const NAMES=V46.AV||[];
  function sumCat(){const C=window.__CATS;if(!C||!C.spawn)return say('אין חתולים במצב הגרפיקה הזה');const p=aimAt();C.spawn([p.x,p.y,p.z,Math.random()*6.28,'adm',null]);say('🐈')}
  const PR=[['bin','פח אשפה'],['cone','קונוס'],['bench','ספסל'],['box','ארגז'],['barrier','מחסום']];
  // props are loose bodies (FX114): cars and people knock them about
  function sumProp(k){const p=free(0,.5),ry=face(),B=(w,h,d,x,y,z,c,rx)=>({g:new THREE.BoxGeometry(w,h,d),m:TR(x,y,z,rx||0),c:C(c)});let G=null;
    if(k==='bench')G={hx:.85,hy:.45,hz:.3,mass:3,g:merge([...[0,1,2,3].map(i=>B(1.7,.035,.095,0,.45,-.17+i*.115,'#8a5a34')),...[0,1,2].map(i=>B(1.7,.1,.03,0,.6+i*.125,-.235-i*.03,'#8a5a34',-.22)),...[-.68,.68].flatMap(x=>[B(.05,.45,.05,x,.225,.15,'#2b3035'),B(.05,.9,.05,x,.45,-.25,'#2b3035',-.1),B(.05,.05,.46,x,.42,-.03,'#2b3035')])])};
    else if(k==='box')G={hx:.42,hy:.41,hz:.42,mass:1.5,g:merge([B(.8,.8,.8,0,.4,0,'#a87b4c'),...[-.37,.37].flatMap(a=>[B(.84,.09,.03,0,.41+a,.41,'#805932'),B(.84,.09,.03,0,.41+a,-.41,'#805932'),B(.03,.09,.84,.41,.41+a,0,'#805932'),B(.03,.09,.84,-.41,.41+a,0,'#805932')])])};
    else if(k==='barrier')G={hx:1.2,hy:.5,hz:.3,mass:1.5,g:merge([...[0,1,2,3,4,5].map(i=>B(.4,.24,.05,-1+i*.4,.86,0,i%2?'#f3f1ea':'#c43127')),B(2.4,.06,.05,0,.45,0,'#f3f1ea'),...[-1,1].flatMap(x=>[B(.06,1,.06,x,.5,0,'#3c4247'),B(.07,.05,.6,x,.03,0,'#3c4247')])])};
    const b=FX114.spawn(k,p.x,p.z,ry,G);if(!b)return say('יותר מדי חפצים','מחקו כמה');b.adm=true;mine.add(b);say('📦',PR.find(q=>q[0]===k)[1])}
  function kill(o){mine.delete(o);if(!o)return;if(o.im)FX114.unspawn(o);
    else if(o.m&&o.p&&o.q){if(player.veh===o)return;const L=window.__veh.LIST,i=L.indexOf(o);if(i>=0)L.splice(i,1);scene.remove(o.m.G)}
    else if(o.look){const i=humans.indexOf(o);if(i>=0&&o!==player.hum)humans.splice(i,1)}else if(o.t&&o.g&&o!==player.car)removeCar(o)}
  // what the middle of the picture points at: the nearest thing to the line of sight
  function pointed(){camera.getWorldDirection(_d);const c0=camera.position;let b=null,bs=1;const g=aimAt(160),far=hyp(g.x-c0.x,g.z-c0.z)+4,T=(o,x,y,z,r)=>{const t=(x-c0.x)*_d.x+(y-c0.y)*_d.y+(z-c0.z)*_d.z;if(t<.5||t>far+r)return;const e=Math.hypot(c0.x+_d.x*t-x,c0.y+_d.y*t-y,c0.z+_d.z*t-z)/r;if(e<bs){bs=e;b=o}};
    for(const c of cars)if(!c.gone&&c!==player.car)T(c,c.x,c.y+.8,c.z,Math.max(1.5,c.t.L*.5));for(const h of humans)if(h!==player.hum&&!h.hide)T(h,h.x,h.y+.95,h.z,.75);for(const V of window.__veh.LIST)if(V!==player.veh)T(V,V.p.x,V.p.y+1.5,V.p.z,V.kind==='liner'?16:6);
    for(const o of mine)if(o.im)T(o,o.x,o.y+.4,o.z,Math.max(.6,o.hx));return b}
  function zap(){const o=pointed();if(!o)return say('אין כאן מה למחוק','כוונו את העיגול');if(o.remote||o.peer)return say('זה של חבר, לא נוגעים');kill(o);say('🗑️ נמחק')}
  function fix(){const c=player.car;if(!c)return say('שבו ברכב קודם');if(window.restoreCar||typeof restoreCar==='function')restoreCar(c);c.hp=c.t.hp;c.burn=0;c.smk=0;c.wr=0;if(!c.dead)say('🔧 הרכב כמו חדש')}
  // ---------------- free camera
  const F={x:0,y:0,z:0,yaw:0,pit:0,v:14,up:0};
  function fly(on){if(on===A.fly)return;if(on&&(player.veh||INTON))return say('צאו קודם אל הרחוב');A.fly=on;if(on){F.x=camera.position.x;F.y=camera.position.y;F.z=camera.position.z;F.yaw=camYaw;F.pit=camPitch;fb.style.display=isTouch()?'flex':'none';say('🎥 מצלמה חופשית','WASD, רווח למעלה, C למטה, Shift מהר')}else{fb.style.display='none';say('🎥 חזרה לדמות')}}
  A.cam=dt=>{const s=.0023*(window.__SENS||1)*(camera.fov/55);camYaw=wrap(camYaw-inp.mx*s);camPitch=clamp(camPitch-inp.my*s,-1.5,1.5);inp.mx=inp.my=0;const K=inp.k,cp=Math.cos(camPitch),dx=Math.sin(camYaw)*cp,dy=Math.sin(camPitch),dz=Math.cos(camYaw)*cp;
    const[r,f]=axis(),u=(K.Space?1:0)-(K.KeyC?1:0)+F.up;const v=F.v*(K.ShiftLeft||K.ShiftRight?4:1)*dt;
    F.x+=(dx*f-Math.cos(camYaw)*r)*v;F.z+=(dz*f+Math.sin(camYaw)*r)*v;F.y+=(dy*f+u)*v;const g=groundY(F.x,F.z);F.y=clamp(F.y,Math.max(g,-.5)+.25,900);
    // the world is built around the player: far away he comes along, standing on the ground below
    const h=player.hum;if(!player.car&&hyp(h.x-F.x,h.z-F.z)>130){h.x=F.x-dx*14;h.z=F.z-dz*14;h.y=groundY(h.x,h.z);h.vx=h.vy=h.vz=0;syncFocus()}
    if(camera.near!==.1){camera.near=.1;camera.updateProjectionMatrix()}const want=A.fov||50;if(Math.abs(camera.fov-want)>.05){camera.fov=fov=want;camera.updateProjectionMatrix()}
    camera.up.set(0,1,0);camera.position.set(F.x,F.y,F.z);camera.lookAt(F.x+dx,F.y+dy,F.z+dz)};
  const fb=el('div',document.body,{id:'wcflyb'});for(const[t,u]of[['▲',1],['▼',-1]]){const b=el('button',fb,{textContent:t});b.addEventListener('pointerdown',e=>{F.up=u;e.stopPropagation()});for(const n of['pointerup','pointercancel','pointerleave'])b.addEventListener(n,()=>{F.up=0})}
  {const b=el('button',fb,{textContent:'✕'});b.onclick=()=>fly(false)}
  // ---------------- picture without the HUD
  const sx=el('div',document.body,{id:'wcshotx'});sx.style.cssText='position:fixed;inset:0;z-index:95;display:none';function shot(on){document.body.classList.toggle('wcshot',on);A.shot=on;if(on){close();setTimeout(()=>addEventListener('keydown',endS,true),200)}else removeEventListener('keydown',endS,true)}
  const endS=e=>{if(e.code==='Escape'||e.code==='KeyP'||hot(e)){e.preventDefault();e.stopPropagation();shot(false)}};let tp=0,tt=0;addEventListener('touchstart',e=>{if(!A.shot)return;const n=performance.now();tp=n-tt<450?tp+1:1;tt=n;if(tp>=3){tp=0;shot(false)}},{passive:true});
  // ---------------- the tabs
  const bt=(p,t,f,on,c)=>{const b=el('button',p,{textContent:t,className:(c||'')+(on?' on':'')});b.onclick=()=>f(b);return b},grid=(t,c)=>{if(t)el('h4',M,{textContent:t});return el('div',M,{className:'g '+(c||'')})};
  const range=(t,a,b,s,v,fmt,f)=>{const l=el('label',M);el('span',l,{textContent:t});const i=el('input',l,{type:'range',min:a,max:b,step:s,value:v}),o=el('i',l,{textContent:fmt(v)});i.oninput=()=>{o.textContent=fmt(+i.value);f(+i.value)};return i};
  const sel=(t,L,v,f)=>{const l=el('label',M);if(t)el('span',l,{textContent:t});const s=el('select',l);for(const[k,n]of L)el('option',s,{value:k,textContent:n});s.value=v;s.onchange=()=>f(s.value);return s},redo=()=>draw(tab);
  const now=()=>{SEAS.step(0);redo()},P0={};
  const hh=h=>String(Math.floor(h)).padStart(2,'0')+':'+String(Math.floor(h%1*60)).padStart(2,'0');
  const spots=()=>{try{return JSON.parse(LS('wc-adm-sp')||'[]')}catch(e){return[]}};
  let cc='il_hatch',pp='P1';
  const TABS={
    weather:['מזג אוויר',()=>{let g=grid('עכשיו');for(const k of Object.keys(WX.K))bt(g,WX.HE[k][1]+' '+WX.HE[k][0],()=>{WX.set(k);WX.sel=k;WX.jump=1;redo()},WX.sel===k);g=grid('','g2');bt(g,'↺ מזג האוויר של היום',()=>{WX.set('auto');WX.windSet=null;WX.power=1;WX.jump=1;redo()},WX.sel==='auto');bt(g,'📡 אמיתי עכשיו',()=>{WX.set('live');redo()},WX.sel==='live');
      range('עוצמת הגשם',.3,1.6,.05,WX.power,v=>Math.round(v*100)+'%',v=>WX.power=v);range('רוח',0,20,.5,WX.windSet==null?+WX.wind.toFixed(1):WX.windSet,v=>v+' m/s',v=>WX.windSet=v);bt(M,'⚡ ברק',()=>{try{RAIN.strike()}catch(e){}},false,'w')}],
    time:['זמן ועונה',()=>{let g=grid('עונה');for(const[n,m,d]of[['❄️ חורף',1,20],['🌼 אביב',3,25],['💜 תחילת קיץ',5,28],['☀️ קיץ',8,1],['🍂 סתיו',10,20]])bt(g,n,()=>{WX.date={y:2026,m,d};now()},WX.date&&WX.date.m===m&&WX.date.d===d);bt(g,'📅 היום',()=>{WX.date=null;now()},!WX.date);
      const l=el('label',M);el('span',l,{textContent:'תאריך'});const n=WX.now,i=el('input',l,{type:'date',value:n.y+'-'+String(n.m).padStart(2,'0')+'-'+String(n.d).padStart(2,'0')});i.onchange=()=>{const v=i.value.split('-').map(Number);if(v.length===3&&v[1]){WX.date={y:v[0],m:v[1],d:v[2]};now()}};
      el('h4',M,{textContent:'שעה'});range('שעה',0,23.95,.05,game.hour,hh,v=>game.hour=v);el('p',M,{textContent:'זריחה '+hh(WX.sunrise())+' · שקיעה '+hh(WX.sunset())});bt(M,WX.freeze?'▶️ הזמן עצור. להמשיך':'⏸️ לעצור את הזמן',()=>{WX.freeze=!WX.freeze;redo()},WX.freeze,'w')}],
    summon:['זימון',()=>{el('p',M,{textContent:'הדברים מופיעים במקום שהעיגול הכתום באמצע המסך מצביע עליו.'});el('h4',M,{textContent:'רכב'});const L=Object.keys(CT).map(k=>[k,CT[k].n||k]).sort((a,b)=>a[1].localeCompare(b[1],'he'));sel('',L,CT[cc]?cc:'sedan',v=>cc=v);bt(M,'🚗 לזמן רכב',()=>sumCar(CT[cc]?cc:'sedan'),false,'w');
      let g=grid('כלי טיס וסירה');for(const a of AIR)bt(g,a[1],()=>sumAir(a[0]));el('h4',M,{textContent:'אנשים'});if(NAMES.length){sel('',NAMES,pp,v=>pp=v);bt(M,'🧍 לזמן אדם',()=>sumPerson(pp),false,'w')}
      g=grid('חפצים וחתולים');for(const p of PR)bt(g,p[1],()=>sumProp(p[0]));bt(g,'🐈 חתול',sumCat);g=grid('ניקוי','g2');bt(g,'🗑️ למחוק את מה שבעיגול',zap,false,'red');bt(g,'לנקות כל מה שזומן',()=>{for(const o of[...mine])kill(o);say('נקי')},false,'red');
      g=grid('רכב שלי ומשטרה');bt(g,'🔧 לתקן',fix);for(const n of[1,3,5])bt(g,'🚓 '+'★'.repeat(n),()=>{A.noWanted=false;setStars(n);redo()});bt(g,'🚫 לשלוח הביתה',()=>{clearStars();for(const c of cars.slice())if(c.cop&&!c.keep&&c!==player.car)removeCar(c)})}],
    me:['אני',()=>{let g=grid('יכולות','g2');bt(g,'🛡️ בלי פגיעות',()=>{A.god=!A.god;if(A.god)player.hp=100;redo()},A.god);bt(g,'🕊️ בלי משטרה',()=>{A.noWanted=!A.noWanted;if(A.noWanted)clearStars();redo()},A.noWanted);bt(g,'🎥 מצלמה חופשית',()=>{fly(!A.fly);redo()},A.fly);bt(g,'👤 דמות ובגדים',()=>{close();V46.panel(true)});
      if(A.fly){range('מהירות',2,60,1,F.v,v=>v+' m/s',v=>F.v=v);range('זום',15,90,1,A.fov||50,v=>v+'°',v=>A.fov=v)}
      el('h4',M,{textContent:'שיגור'});bt(M,'🗺️ לבחור על המפה',()=>{close();openMap()},false,'w');g=grid('','g2');const E=__EYC.BL[1115]&&__EYC.BL[1115].door;const go=(x,z)=>{if(A.fly)fly(false);window.__wcTP&&__wcTP(x,z);close()};if(E)bt(g,'מרכז קרסו',()=>go(E[0]+__EYC.BL[1115].dn[0]*12,E[1]+__EYC.BL[1115].dn[1]*12));
      for(const[i,s]of spots().entries()){const b=bt(g,'📍 '+s.n,()=>go(s.x,s.z));b.oncontextmenu=e=>{e.preventDefault();const q=spots();q.splice(i,1);LS('wc-adm-sp',JSON.stringify(q));redo()}}
      const l=el('label',M),i=el('input',l,{placeholder:'שם למקום הזה',maxLength:24});bt(l,'💾 שמירה',()=>{const q=spots(),h=player.hum;q.push({n:i.value.trim()||'מקום '+(q.length+1),x:+h.x.toFixed(1),z:+h.z.toFixed(1)});LS('wc-adm-sp',JSON.stringify(q.slice(-30)));redo()});if(spots().length){const b=bt(M,'למחוק את המקום האחרון ששמרתי',()=>{const q=spots();q.pop();LS('wc-adm-sp',JSON.stringify(q));redo()},false,'w')}}],
    world:['עולם',()=>{if(P0.p===undefined){P0.p=PEDS;P0.t=TRAFFIC;P0.mp=P0.mt=1}el('h4',M,{textContent:'כמה תנועה'});range('הולכי רגל',0,2,.1,P0.mp,v=>Math.round(v*100)+'%',v=>{P0.mp=v;PEDS=Math.round(P0.p*v)});range('מכוניות',0,2,.1,P0.mt,v=>Math.round(v*100)+'%',v=>{P0.mt=v;TRAFFIC=Math.round(P0.t*v)});el('p',M,{textContent:'יותר מ-100% יכול להאט את המשחק.'});
      const g=grid('מסך','g2');bt(g,'📊 מהירות וזיכרון',()=>{A.stat=!A.stat;stat.style.display=A.stat?'block':'none';redo()},A.stat);bt(g,'📸 בלי כפתורים',()=>shot(true));el('p',M,{textContent:'במצב צילום: Esc מחזיר את הכפתורים, בטלפון שלוש נגיעות מהירות.'})}]};
  function draw(t){tab=t;const y=M?M.scrollTop:0,same=D.dataset.t===t;D.dataset.t=t;D.innerHTML='';const h=el('header',D);el('b',h,{textContent:'⚙️ ניהול · רק אצלי'});bt(h,'✕',close);const n=el('nav',D);for(const k in TABS)bt(n,TABS[k][0],()=>draw(k),k===t);M=el('main',D);TABS[t][1]();if(same)M.scrollTop=y}
  function gate(){D.innerHTML='';const h=el('header',D);el('b',h,{textContent:'🔒 ניהול'});bt(h,'✕',close);M=el('main',D);
    if(!SUB)return el('p',M,{textContent:'הדפדפן הזה לא תומך בנעילה.'});
    const f=el('form',M),row=p=>{const l=el('label',f);return el('input',l,{type:'password',placeholder:p,autocomplete:'off'})};f.style.margin=0;
    if(KEY){const i=row('קוד'),b=el('button',f,{textContent:'פתיחה',className:'w'}),m=el('p',f);f.onsubmit=async e=>{e.preventDefault();if(b.disabled||!i.value)return;b.disabled=true;m.textContent='בודק…';let r;try{r=await tryCode(i.value)}catch(x){r='שגיאה'}i.value='';b.disabled=false;m.textContent=r;if(!r){A.ok=true;draw('weather');aim.style.display='block'}};setTimeout(()=>i.focus(),50);return}
    el('p',f,{textContent:'עוד לא נבחר קוד. בוחרים כאן קוד של 10 תווים או יותר. הקוד עצמו לא נשמר ולא נשלח: נוצרת ממנו שורת נעילה, ואותה שולחים ל-Claude כדי שייכנס למשחק.'});const a=row('קוד חדש'),b2=row('שוב אותו קוד'),b=el('button',f,{textContent:'ליצור שורת נעילה',className:'w'}),m=el('p',f);
    f.onsubmit=async e=>{e.preventDefault();if(a.value!==b2.value)return m.textContent='הקודים לא זהים';if(a.value.length<10)return m.textContent='לפחות 10 תווים';b.disabled=true;m.textContent='רגע…';const s=crypto.getRandomValues(new Uint8Array(16)),N=600000,line='WCADM1.'+N+'.'+hex(s)+'.'+await derive(a.value,s,N);a.value=b2.value='';b.disabled=false;m.textContent='זו השורה לשלוח:';const old=f.querySelector('code');if(old)old.remove();el('code',f,{textContent:line});bt(f,'📋 העתקה',x=>{try{navigator.clipboard.writeText(line).then(()=>{x.textContent='✓ הועתק'})}catch(q){}},false,'w').type='button'}}
  async function open(){if(A.open)return close();if(!['play','menu','pause'].includes(game.mode))return;if(game.mode==='pause')setPause(false);A.open=true;pm=game.mode;if(pm==='play'){game.mode='world';clearInput();unlock()}D.style.display='flex';if(!A.ok)A.ok=await known();if(!A.open)return;if(A.ok&&pm==='menu'){D.innerHTML='';const h=el('header',D);el('b',h,{textContent:'🔓 המכשיר הזה מוכר'});bt(h,'✕',close);M=el('main',D);el('p',M,{textContent:'התחילו לשחק ופתחו שוב: Ctrl+Alt+A, או חמש נגיעות על השעון.'});return}if(A.ok){draw(tab);aim.style.display='block'}else gate()}
  function close(){if(!A.open)return;A.open=false;D.style.display='none';aim.style.display='none';if(game.mode==='world')game.mode='play';if(game.mode==='play'){canvas.focus();if(!A.shot)lock()}}
  // ---------------- how it opens
  addEventListener('keydown',e=>{if(hot(e)){e.preventDefault();e.stopImmediatePropagation();open()}else if(e.code==='Delete'&&A.ok&&game.mode==='play'){zap()}},true);
  const taps=e=>{let n=0,t=0;if(!e)return;e.style.pointerEvents='auto';e.addEventListener('pointerdown',v=>{const k=performance.now();n=k-t<600?n+1:1;t=k;if(n>=5){n=0;v.preventDefault();v.stopPropagation();open()}})};taps(document.getElementById('wcver'));setTimeout(()=>taps(document.getElementById('wcmtag')),2000);taps(document.getElementById('clock'));
  let ft=0,fn=0,fm=0,tl=performance.now();
  A.frame=()=>{if(!A.stat)return;const t=performance.now(),d=t-tl;tl=t;ft+=d;fn++;fm=Math.max(fm,d);if(ft>500){const I=renderer.info,m=performance.memory;stat.textContent=(1000*fn/ft).toFixed(0)+' FPS  max '+fm.toFixed(0)+' ms  '+(m?(m.usedJSHeapSize/1048576).toFixed(0)+' MB  ':'')+I.memory.geometries+' geo  '+I.memory.textures+' tex  '+pr.toFixed(2)+'x';ft=fn=fm=0}};
  Object.assign(A,{open_:open,close,sumCar,sumAir,sumPerson,sumProp,sumCat,zap,kill,fix,flyTo:fly,shot_:shot,mine,F,draw/*@if test*/,unlock_(){A.ok=true}/*@endif*/});return window.__ADM=A})();
