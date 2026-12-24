/* ---------- v163: the Tab panel: how heavy the game is, changed live ----------
   Tab opens and closes it (phones: ⚙️ settings has a button for it). Four one-tap levels and every knob on its own; the picture behind the panel changes
   at once and the frame rate is shown, so you see what each one gives. The choice is saved on the device (localStorage wc-perf). In "auto" the frame-rate
   governor of 41-loop.js decides as before; as soon as something is chosen here the governor keeps its hands off (Q_.man).
   The knobs live in window.__Q (core/01-basics.js); tests: window.__PERF {apply,set,preset,open,v}. */
const PERF=(()=>{
  const LS=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};
  const TCH=isTouch(),B0={pr:Math.max(pr,Math.min(window.devicePixelRatio||1,window.__MOB?1.2:window.__MAC?1.2:1.6)),sm:sun.shadow.mapSize.x,sh:renderer.shadowMap.enabled&&sun.castShadow,ao:!!(AO&&AO.on),post:!!(POST&&POST.on),beam:BEAM.on,p:PEDS,t:TRAFFIC,far:camera.far,tm:renderer.toneMapping,te:renderer.toneMappingExposure};
  // sh: 0 off, 1 low, 2 medium, 3 as good as this device gets
  const TOP={res:1,sh:B0.sh?3:0,vd:1,det:1,tree:1,grass:1,refl:1,ao:B0.ao?1:0,post:B0.post?1:0,beam:1,peds:1,traf:1,rain:1,fps:0};
  const PRE={min:{res:.55,sh:0,vd:.35,det:.5,tree:.35,grass:0,refl:0,ao:0,post:0,beam:0,peds:.35,traf:.45,rain:.3},
    smooth:{res:.75,sh:1,vd:.5,det:.65,tree:.55,grass:0,refl:0,ao:0,post:B0.post?1:0,beam:0,peds:.6,traf:.65,rain:.5},
    mid:{res:.88,sh:2,vd:.75,det:.85,tree:.8,grass:1,refl:1,ao:0,post:B0.post?1:0,beam:1,peds:.85,traf:.85,rain:.8},top:{}};
  for(const k in PRE)PRE[k]=Object.assign({},TOP,PRE[k]);
  let mode='auto',v=Object.assign({},TOP),el=null,open_=false,prev='play';
  const mats=()=>scene.traverse(o=>{for(const m of[].concat(o.material||[]))if(m&&m.needsUpdate!==undefined)m.needsUpdate=true});
  function post(on){if(!POST||POST.on===on||!B0.post)return;POST.on=on;if(on){window.__wcNP=0;renderer.toneMapping=B0.tm;renderer.toneMappingExposure=B0.te;const g=document.getElementById('wcvig');if(g)g.remove()}else if(window.__wcNoPost)__wcNoPost();mats()}
  function shadows(s){const on=s>0&&B0.sh,z=s===1?Math.min(1024,B0.sm):s===2?Math.min(1536,B0.sm):B0.sm;if(on&&sun.shadow.mapSize.x!==z){sun.shadow.mapSize.set(z,z);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}if(sun.castShadow!==on)sun.castShadow=on}
  function apply(){const Q=Q_,a=mode==='auto';Q.man=a?0:1;const q=a?TOP:v;
    Q.vd=q.vd;Q.det=q.det;Q.tree=q.tree;Q.grass=q.grass;Q.refl=q.refl;Q.rain=q.rain;Q.fps=v.fps;PEDS=Math.round(B0.p*q.peds);TRAFFIC=Math.round(B0.t*q.traf);BEAM.on=B0.beam&&!!q.beam;
    if(!a){const p=Math.max(.35,Math.round(B0.pr*q.res*100)/100);if(Math.abs(p-pr)>.005){pr=p;resize()}shadows(q.sh);if(AO&&B0.ao)AO.on=!!q.ao;post(!!q.post)}
    else if(apply.was){pr=Math.min(B0.pr,1.2);resize();shadows(3);if(AO&&B0.ao)AO.on=true;post(true)}apply.was=!a;
    LODI.tiles&&LODI.frame(true)}
  const save_=()=>LS('wc-perf',JSON.stringify({mode,v}));
  // how far you see: the camera's end and the sky dome come nearer together with the mist (wet.js); in the air you always see far
  function frame(){const d=player.veh?Math.max(.85,Q_.vd):Q_.vd,f=Math.max(420,B0.far*d);if(!window.__M3DREAL&&camera.far!==f&&game.mode!=='map'){camera.far=f;camera.updateProjectionMatrix();sky.scale.setScalar(Math.min(1,f/B0.far))}
    const n=performance.now();fc++;if(n-ft>500){fps=fc*1000/(n-ft);ft=n;fc=0;if(open_&&fe){fe.textContent=Math.round(fps);fe.style.color=fps>50?'#7dff9a':fps>28?'#ffd76a':'#ff8f7d'}}}
  let fc=0,ft=performance.now(),fps=0,fe=null;
  const CSS=`#wcperf{position:fixed;top:0;right:0;bottom:0;z-index:88;width:min(380px,92vw);background:rgba(14,22,32,.93);color:#eef3f7;direction:rtl;font:500 14px system-ui,sans-serif;display:none;flex-direction:column;box-shadow:-8px 0 30px #0007}
#wcperf header{display:flex;align-items:center;gap:10px;padding:calc(12px + env(safe-area-inset-top)) 16px 8px}#wcperf header b{flex:1;font-size:19px}#wcperf header i{font:800 24px system-ui;min-width:36px;text-align:left}
#wcperf main{flex:1;overflow:auto;padding:0 16px calc(18px + env(safe-area-inset-bottom));-webkit-overflow-scrolling:touch}#wcperf button{border:0;border-radius:10px;background:#2d3d4e;color:#fff;font:600 14px system-ui;padding:10px;min-height:42px;cursor:pointer}#wcperf button:hover{background:#3b5068}#wcperf button.on{background:#ffb25c;color:#2a1500}
#wcperf .g{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin:8px 0}#wcperf .g button small{display:block;font-weight:500;opacity:.75;font-size:11.5px;margin-top:2px}#wcperf h4{margin:16px 0 2px;color:#ffcf96;font-size:14px}
#wcperf label{display:flex;align-items:center;gap:10px;min-height:38px}#wcperf label span{flex:0 0 118px}#wcperf label u{text-decoration:none;min-width:44px;text-align:left;font-size:12.5px;opacity:.85}#wcperf input[type=range]{flex:1;min-width:0;accent-color:#ffb25c;height:26px}#wcperf input[type=checkbox]{width:24px;height:24px;accent-color:#ffb25c;margin-right:auto}#wcperf select{flex:1;min-width:0;border:0;border-radius:9px;padding:8px;font:600 14px system-ui;background:#223040;color:#fff}#wcperf p{margin:4px 0 0;font-size:12px;opacity:.7;line-height:1.45}`;
  const mk=(t,p,o)=>{const e=document.createElement(t);Object.assign(e,o||{});if(p)p.appendChild(e);return e};
  function build(){mk('style',document.head,{textContent:CSS});el=mk('div',document.body,{id:'wcperf'});const H=mk('header',el);mk('b',H,{textContent:'⚙️ הגדרות'});mk('span',H,{textContent:'תמונות בשנייה'});fe=mk('i',H,{textContent:'–'});mk('button',H,{textContent:'✕',onclick:()=>toggle(false)}).setAttribute('aria-label','סגירה');
    const M=mk('main',el),R=[];const G=mk('div',M,{className:'g'}),PB={};
    for(const[k,t,s]of[['auto','🤖 אוטומטי','המשחק מחליט לבד'],['min','🚀 הכי מהיר','למחשב חלש מאוד'],['smooth','⚡ חלק','פחות עומס, עדיין יפה'],['mid','⚖️ מאוזן','רוב הפרטים'],['top','✨ הכי יפה','הכול פתוח']]){const b=PB[k]=mk('button',G);b.append(t);mk('small',b,{textContent:s});b.onclick=()=>preset(k)}
    PB.fps=mk('button',G,{onclick:()=>{const o=[0,30,60];v.fps=o[(o.indexOf(v.fps)+1)%3];done()}});
    const ch=(k,x)=>{if(mode==='auto')Object.assign(v,TOP,{fps:v.fps,res:Math.min(1,Math.round(pr/B0.pr*100)/100),sh:sun.castShadow?3:0,ao:AO&&AO.on?1:0});mode='custom';v[k]=x;done()};
    const range=(k,t,a,b,st)=>{const l=mk('label',M);mk('span',l,{textContent:t});const i=mk('input',l,{type:'range',min:a,max:b,step:st}),u=mk('u',l);i.oninput=()=>{u.textContent=Math.round(i.value*100)+'%'};i.onchange=()=>ch(k,+i.value);R.push(()=>{i.value=v[k];u.textContent=Math.round(v[k]*100)+'%'})};
    const box=(k,t,ok)=>{if(ok===false)return;const l=mk('label',M);l.append(t);const i=mk('input',l,{type:'checkbox'});i.onchange=()=>ch(k,i.checked?1:0);R.push(()=>{i.checked=!!v[k]})};
    mk('h4',M,{textContent:'הכי משפיע על המהירות'});range('res','חדות התמונה',.35,1,.05);range('vd','מרחק ראייה',.35,1,.05);
    if(B0.sh){const l=mk('label',M);mk('span',l,{textContent:'צללים'});const s=mk('select',l);for(const[a,t]of[[3,'גבוה'],[2,'בינוני'],[1,'נמוך'],[0,'בלי צללים']])mk('option',s,{value:a,textContent:t});s.onchange=()=>ch('sh',+s.value);R.push(()=>{s.value=v.sh})}
    range('tree','פירוט עצים',.3,1,.05);range('det','פירוט חפצים',.4,1,.05);range('traf','מכוניות',0,1.5,.05);range('peds','הולכי רגל',0,1.5,.05);
    mk('h4',M,{textContent:'אפקטים'});box('grass','דשא תלת־ממדי');box('refl','השתקפויות ברכב ובחלונות');box('ao','הצללה בפינות',B0.ao);box('post','תאורת קולנוע (זוהר, עומק)',B0.post);box('beam','קרני אור',B0.beam);range('rain','כמות טיפות גשם',.2,1,.1);
    mk('p',M,{textContent:'שינוי של צללים או תאורה יכול לתקוע את התמונה לשנייה אחת, וזה בסדר.'});
    mk('h4',M,{textContent:'שליטה וקול'});{const sl=(t,a,b,st,g,s)=>{const l=mk('label',M);mk('span',l,{textContent:t});const i=mk('input',l,{type:'range',min:a,max:b,step:st});i.oninput=()=>s(+i.value);R.push(()=>{i.value=g()})};
      sl('רגישות עכבר',.4,2.2,.1,()=>window.__SENS,x=>{window.__SENS=x;LS('wc-sens',x)});sl('עוצמת קול',0,1,.05,()=>window.__VOL,x=>{window.__VOL=x;LS('wc-vol',x);if(AU.master&&AU.on)AU.master.gain.value=.6*x})}
    const g2=mk('div',M,{className:'g'});mk('button',g2,{textContent:'🌦️ מזג אוויר ועוד',onclick:()=>{toggle(false);__EXTRA.settings(true)}});mk('button',g2,{textContent:'▶️ חזרה למשחק',onclick:()=>toggle(false)});
    el.addEventListener('keydown',e=>{if(e.code==='Tab'||e.code==='Escape'){e.preventDefault();e.stopPropagation();if(!e.repeat)toggle(false)}else e.stopPropagation()});
    build.ref=()=>{for(const f of R)f();for(const k in PB)PB[k].classList.toggle('on',k===mode);PB.fps.textContent='';PB.fps.append(v.fps?'🔒 עד '+v.fps+' תמונות':'🔓 בלי הגבלה');mk('small',PB.fps,{textContent:'הגבלה = מחשב קריר ושקט'})}}
  const done=()=>{apply();save_();if(build.ref)build.ref()};
  function preset(k){mode=k;const f=v.fps;v=Object.assign({},k==='auto'?TOP:PRE[k],{fps:f});done()}
  function toggle(on){if(on===open_)return;if(on){if(!/^(play|pause|menu)$/.test(game.mode))return;if(!el)build();prev=game.mode;if(prev==='pause')show('pause',false);if(prev!=='menu'){game.mode='world';clearInput();unlock()}build.ref();el.style.display='flex';open_=true;el.tabIndex=-1;el.focus({preventScroll:true})}
    else{open_=false;el.style.display='none';if(game.mode==='world')game.mode='play';if(game.mode==='play'){canvas.focus();lock()}else el.blur()}}
  addEventListener('keydown',e=>{if(e.code!=='Tab'||e.ctrlKey||e.altKey||e.metaKey)return;if(open_){e.preventDefault();if(!e.repeat)toggle(false)}else if(!e.repeat&&/^(play|pause|menu)$/.test(game.mode)&&!/^(INPUT|TEXTAREA|SELECT)$/.test((e.target||{}).tagName||'')){e.preventDefault();toggle(true)}});
  try{const s=JSON.parse(LS('wc-perf')||'null');if(s&&s.v&&(s.mode==='custom'||s.mode==='auto'||PRE[s.mode])){mode=s.mode;for(const k in TOP)if(typeof s.v[k]==='number'&&isFinite(s.v[k]))v[k]=s.v[k];if(mode!=='auto'||v.fps)apply()}}catch(e){}
  return window.__PERF={apply,preset,frame,open:toggle,set(k,x){mode='custom';v[k]=x;done()},get v(){return v},get mode(){return mode},get fps(){return fps}}})();
