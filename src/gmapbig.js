// v132: the real GovMap map (Survey of Israel) inside the big map (M), through the official GovMap JavaScript API.
// GovMap approved the API for amitagiv.github.io, client side only (docs/permits/govmap-survey-of-israel.md): the script is loaded
// only there, only when the big map is opened in GovMap mode, and only once. Map tiles then come from GovMap as in any embedded map.
// Token: localStorage 'wc-gm-token' (same key and origin as govmap.html), else gmkey.json next to the page ({"token":"..."}).
// Game x/z <-> ITM (EPSG:2039): quadratic fits of the exact transform (pyproj, game -> lon/lat via ey_build.py + EYSH), error < 2 mm.
const GMB=(function(){
  const HOST=location.hostname==='amitagiv.github.io',STUB=/[?&]gmstub/.test(location.search);
  const toITM=(X,Z)=>{const x=(X-1400)/5000,z=(Z+4000)/5000;
      return[188503.724+5000.8582*x-15.2957*z-.0058*x*x+2.4718*x*z+.0096*z*z,684512.2091-15.2981*x-5000.0852*z+1.2361*x*x+.0115*x*z+.0178*z*z]},
    toGame=(E,N)=>{const e=(E-188000)/5000,n=(N-685000)/5000;
      return[894.851+4999.3331*e-15.545*n+.0171*e*e+2.4708*e*n-.0171*n*n,-4486.2241-15.5466*e-4999.8615*n+1.2356*e*e-.0265*e*n+.0179*n*n]};
  const LS={g(k){try{return localStorage.getItem(k)}catch(e){return null}},s(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
  let on=LS.g('wc-gmmode')!=='game',box=null,mapDiv=null,msg=null,tabs=null,st=0,tok=null,lastMe='';
  const css='font:700 15px system-ui,sans-serif;padding:7px 14px;border-radius:10px;border:0;cursor:pointer';
  function ui(){if(box)return;const c=$('bigmap');if(!c)return;
    tabs=document.createElement('div');tabs.style.cssText='display:flex;gap:8px;justify-content:center';
    for(const[k,l]of[[1,'🛰️ GovMap'],[0,'🎮 מפת המשחק']]){const b=document.createElement('button');b.textContent=l;b.dataset.k=k;b.style.cssText=css;
      b.onclick=e=>{e.stopPropagation();on=!!k;LS.s('wc-gmmode',on?'gov':'game');sync()};tabs.appendChild(b)}
    c.parentNode.insertBefore(tabs,c);
    box=document.createElement('div');box.id='wcgm';box.style.cssText='position:relative;width:min(94vw,128vh);height:min(72vh,94vw);border-radius:6px;overflow:hidden;background:#dfe4e2;display:none';
    mapDiv=document.createElement('div');mapDiv.id='wcgmmap';mapDiv.style.cssText='position:absolute;inset:0';box.appendChild(mapDiv);
    msg=document.createElement('div');msg.style.cssText='position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:20px;text-align:center;font:600 16px system-ui,sans-serif;color:#10262e;background:#e9ede9;direction:rtl';box.appendChild(msg);
    const me=document.createElement('button');me.textContent='📍 איפה אני';me.style.cssText=css+';position:absolute;top:10px;left:50%;transform:translateX(-50%);z-index:5;background:rgba(243,245,241,.95);color:#10262e;box-shadow:0 1px 4px rgba(0,0,0,.3)';
    me.onclick=e=>{e.stopPropagation();center(9)};box.appendChild(me);
    const hint=document.createElement('div');hint.textContent='📍 לחיצה על המפה = שיגור למקום · מפה: GovMap, המרכז למיפוי ישראל';
    hint.style.cssText='position:absolute;bottom:6px;left:50%;transform:translateX(-50%);z-index:5;font:600 13px system-ui,sans-serif;color:#fff;background:rgba(12,32,40,.75);padding:3px 10px;border-radius:8px;white-space:nowrap;pointer-events:none';box.appendChild(hint);
    c.parentNode.insertBefore(box,c.nextSibling)}
  function say(h){msg.innerHTML=h;msg.style.display=h?'flex':'none'}
  function sync(){ui();if(!box)return;const c=$('bigmap'),bar=box.nextSibling;
    for(const b of tabs.children){const a=(+b.dataset.k===1)===on;b.style.background=a?'#ffd34d':'rgba(243,245,241,.9)';b.style.color='#10262e'}
    c.style.display=on?'none':'';c.style.width='min(62vh,92vw)';box.style.display=on?'block':'none';if(bar&&bar.tagName==='DIV'&&bar!==box)bar.style.display=on?'none':'flex';
    const lg=c.parentNode.querySelector('.legend');if(lg)lg.style.display=on?'none':'';
    if(on)start()}
  function needTok(){say('<div style="font-size:20px">🛰️ מפת GovMap</div><div>כדי לפתוח את המפה האמיתית צריך את מפתח ה-API של GovMap (נשמר רק במכשיר הזה).</div>'+
      '<input id="wcgmtok" type="password" autocomplete="off" placeholder="מפתח API" style="font:15px system-ui;padding:8px;border-radius:8px;border:1px solid #9aa;width:min(80%,360px);direction:ltr">'+
      '<button id="wcgmok" style="'+css+';background:#ffd34d;color:#10262e">שמירה ופתיחה</button>');
    const i=$('wcgmtok'),b=$('wcgmok');i.onkeydown=e=>e.stopPropagation();i.onkeyup=e=>e.stopPropagation();
    b.onclick=e=>{e.stopPropagation();const v=i.value.trim();if(!v)return;LS.s('wc-gm-token',v);tok=v;st=0;start()}}
  async function getTok(){if(tok)return tok;tok=LS.g('wc-gm-token');if(tok)return tok;
    try{const r=await fetch('gmkey.json',{cache:'no-store'});if(r.ok){const j=await r.json();if(j&&j.token)tok=String(j.token)}}catch(e){}return tok}
  function load(){return new Promise((res,rej)=>{if(window.govmap)return res();if(STUB&&window.__GMSTUB){window.__GMSTUB();return res()}
    const s=document.createElement('script');s.src='https://www.govmap.gov.il/govmap/api/govmap.api.js';s.onload=()=>res();s.onerror=()=>rej();document.head.appendChild(s)})}
  async function start(){if(st)return;if(!HOST&&!STUB){st=-1;say('<div style="font-size:20px">🛰️ מפת GovMap</div><div>המפה של GovMap מאושרת רק באתר amitagiv.github.io.<br>פתחו את המשחק שם, או עברו ל"מפת המשחק".</div>');return}
    st=1;say('<div>טוען את GovMap…</div>');const t=await getTok();if(!t){st=0;needTok();return}
    try{await load()}catch(e){st=0;say('<div>GovMap לא נטען (אין חיבור?). נסו שוב מאוחר יותר.</div>');return}
    const p=me();
    try{govmap.createMap('wcgmmap',{token:t,background:'0',layersMode:4,zoomButtons:true,bgButton:true,isEmbeddedToggle:true,identifyOnClick:false,showXY:false,
      center:{x:p[0],y:p[1]},level:9,
      onError:e=>{st=0;tok=null;say('<div>GovMap החזיר שגיאה. אולי המפתח לא נכון?</div><button id="wcgmre" style="'+css+';background:#ffd34d;color:#10262e">הזנת מפתח מחדש</button>');
        const b=$('wcgmre');if(b)b.onclick=ev=>{ev.stopPropagation();try{localStorage.removeItem('wc-gm-token')}catch(_){}needTok()}},
      onLoad:()=>{st=2;say('');try{govmap.onEvent(govmap.events.CLICK).progress(click)}catch(e){}mark(true)}})}
    catch(e){st=0;say('<div>GovMap לא נפתח.</div>')}}
  function me(){const f=(player.car||player.hum||focus);return toITM(f.x,f.z)}
  function center(l){if(st!==2)return;const p=me();try{govmap.zoomToXY({x:p[0],y:p[1],level:l,marker:false})}catch(e){}}
  // the player's position as a point symbol (drawn by the map client, no server request); redrawn only when it moved
  function mark(force){if(st!==2)return;const p=me(),k=Math.round(p[0])+','+Math.round(p[1]);if(!force&&k===lastMe)return;lastMe=k;
    try{govmap.clearGeometriesByName(['wcme'])}catch(e){}
    try{govmap.displayGeometries({wkts:['POINT('+p[0].toFixed(1)+' '+p[1].toFixed(1)+')'],names:['wcme'],geometryType:govmap.geometryType.POINT,
      defaultSymbol:{url:new URL('gmme.png',location.href).href,width:26,height:26},symbols:[],clearExisting:false,showBubble:false,data:{tooltips:['אתם כאן']}})}catch(e){}}
  function click(e){const m=e&&e.mapPoint;if(!m)return;const g=toGame(m.x,m.y);
    if(!(g[0]>=-2700&&g[0]<=5600&&g[1]>=-9800&&g[1]<=1300)){try{toast('🛰️ המקום הזה מחוץ לעולם המשחק','',1.8)}catch(_){}return}
    try{window.__wcTP(g[0],g[1])}catch(_){}}
  return{open(){sync();if(on&&st===2){mark();center(9)}},toITM,toGame,get st(){return st},get on(){return on}}})();
window.__GMB=GMB;
