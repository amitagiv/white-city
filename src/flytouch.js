/* ---------- v43: phone flight controls. Shown only on touch screens while flying a plane or helicopter.
   Left stick = pitch/roll (unchanged). Right: throttle lever (planes, top 8% = afterburner) or collective ▲▼ (helicopters),
   rudder ◀ ▶ above the stick, and buttons for exit, camera, gear, flaps, brakes and stick inversion. ---------- */
const FLYT=(()=>{const T=$('touch');if(!T)return{tick(){}};
  const R='max(14px,env(safe-area-inset-right))',L='max(18px,env(safe-area-inset-left))';
  const st=document.createElement('style');st.textContent=
   '.wcfly .tb[data-k=fire],.wcfly .tb[data-k=jump],.wcfly .tb[data-k=run],.wcfly .tb[data-k=use],.wcfly .tb[data-k=gun],.wcfly .tb[data-k=enter],.wcfly .wcpedal{display:none!important}'+
   '.wcft{position:absolute;display:none;align-items:center;justify-content:center;font:800 14px system-ui,sans-serif;color:#f3f5f1;background:rgba(12,32,40,.58);box-shadow:inset 0 0 0 2px rgba(243,245,241,.5);border-radius:14px;pointer-events:auto;touch-action:none;user-select:none;-webkit-user-select:none}'+
   '.wcft.on{background:#ffb25c;color:#2a1500}.wcfly .wcft.p{display:flex}.wcfly.wch .wcft.p{display:none}.wcfly.wch .wcft.h{display:flex}.wcfly .wcft.b{display:flex}'+
   '#wcthr{width:62px;height:200px;border-radius:16px;overflow:hidden}#wcthr i{position:absolute;left:0;right:0;bottom:0;background:linear-gradient(#ff7a3c,#ffb25c 30%,#4fc3ff);opacity:.75}'+
   '#wcthr b{position:absolute;left:6px;right:6px;height:16px;border-radius:6px;background:#f3f5f1;box-shadow:0 1px 4px rgba(0,0,0,.5)}#wcthr em{position:absolute;top:0;left:0;right:0;height:8%;background:rgba(255,80,40,.35);font:800 10px system-ui;font-style:normal;text-align:center;line-height:16px}'+
   'body.wcflyb:not(.wcnavon) .wcnav{display:none!important}body.wcflyb.wcnavon .wcnav{display:grid!important;grid-template-columns:1fr 1fr;column-gap:14px;top:max(78px,env(safe-area-inset-top))!important;left:50%!important;transform:translateX(-50%);font-size:12px!important;line-height:1.4!important;padding:4px 10px!important}body.wcflyb .wcnav>div:first-child{grid-column:1/3}'+
   'body.wcflyb .wcmach{left:50%!important;transform:translateX(-50%);bottom:auto!important;top:max(78px,env(safe-area-inset-top));font-size:12px!important}body.wcflyb .wcins{font-size:11px!important;gap:4px 9px!important;padding:5px 10px!important;max-width:calc(100vw - 350px);flex-wrap:wrap!important;white-space:normal!important;justify-content:center;bottom:max(8px,env(safe-area-inset-bottom))!important}body.wcflyb.wcnavon .wcmach{display:none!important}'+
   '#wcthr span{position:absolute;top:22px;left:0;right:0;text-align:center;font:800 13px system-ui;text-shadow:0 1px 3px #000}';
  document.head.appendChild(st);
  const mk=(cls,txt,css)=>{const b=document.createElement('div');b.className='wcft '+cls;b.innerHTML=txt;b.style.cssText=css;T.appendChild(b);return b};
  const hold=(b,on,off)=>{const d=e=>{e.stopPropagation();e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(_){}b.classList.add('on');on(e)},u=e=>{if(!b.classList.contains('on'))return;b.classList.remove('on');off&&off(e)};
    b.addEventListener('pointerdown',d);b.addEventListener('pointerup',u);b.addEventListener('pointercancel',u);b.addEventListener('lostpointercapture',u)};
  const tap=(b,f)=>hold(b,()=>{if(game.mode==='play')f()});
  const key=(b,code)=>hold(b,()=>{inp.k[code]=true},()=>{inp.k[code]=false});
  // throttle lever (planes)
  const thr=mk('p','<i></i><em>AB</em><b></b><span></span>','right:'+R+';bottom:16px');thr.id='wcthr';
  const setThr=e=>{const V=player.veh;if(!V||V.type!=='plane')return;const r=thr.getBoundingClientRect();V.thr=clamp(1-(e.clientY-r.top)/r.height,0,1);if(V.thr<.03)V.thr=0;sync()};
  thr.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();try{thr.setPointerCapture(e.pointerId)}catch(_){}thr._d=true;setThr(e)});
  thr.addEventListener('pointermove',e=>{if(thr._d){e.stopPropagation();setThr(e)}});
  const tu=()=>{thr._d=false};thr.addEventListener('pointerup',tu);thr.addEventListener('pointercancel',tu);thr.addEventListener('lostpointercapture',tu);
  const fill=thr.querySelector('i'),knob=thr.querySelector('b'),lab=thr.querySelector('span'),ab=thr.querySelector('em');
  function sync(){const V=player.veh;if(!V||V.type!=='plane')return;const t=clamp(V.thr||0,0,1);fill.style.height=(t*100)+'%';knob.style.bottom='calc('+(t*100)+'% - 8px)';
    const hasAB=V.m&&V.m.jet&&!V.m.noAB;ab.style.display=hasAB?'block':'none';lab.textContent=hasAB&&t>.92?'AB':Math.round(t*100)+'%'}
  // collective (helicopters)
  const cu=mk('h','▲<br>עלייה','right:'+R+';bottom:112px;width:66px;height:84px;flex-direction:column;line-height:1.1'),cd=mk('h','▼<br>ירידה','right:'+R+';bottom:16px;width:66px;height:84px;flex-direction:column;line-height:1.1');
  hold(cu,()=>{inp.tb.run=true},()=>{inp.tb.run=false});key(cd,'KeyZ');
  // right column (both), plane-only extras
  const col='calc('+R+' + 76px)';const bw='width:62px;height:42px;font-size:13px;';
  const bx=mk('b','יציאה',bw+'right:'+col+';bottom:214px');tap(bx,()=>act('KeyF'));
  const bc=mk('b','מצלמה',bw+'right:'+col+';bottom:166px');tap(bc,()=>act('KeyC'));
  const bg=mk('p','גלגלים',bw+'right:'+col+';bottom:118px');tap(bg,()=>act('KeyG'));
  const bf=mk('p','מדפים',bw+'right:'+col+';bottom:70px');tap(bf,()=>act('KeyV'));
  const bb=mk('p','בלמים',bw+'right:'+col+';bottom:16px;height:48px;background:rgba(200,32,43,.55)');key(bb,'Space');
  // rudder / yaw above the stick
  const rl=mk('b','◀ הגה','left:'+L+';bottom:172px;width:64px;height:44px'),rr=mk('b','הגה ▶','left:calc('+L+' + 72px);bottom:172px;width:64px;height:44px');key(rl,'KeyQ');key(rr,'KeyE');
  // stick inversion (finger up = nose down, like a real stick; tap to flip)
  let inv=false;try{inv=localStorage.getItem('wc-inv')==='1'}catch(e){}
  const bi=mk('b','','left:calc('+L+' + 144px);bottom:172px;width:52px;height:44px;font-size:12px');const li=()=>{bi.textContent=inv?'⇅ הפוך':'⇅ רגיל'};li();
  tap(bi,()=>{inv=!inv;li();try{localStorage.setItem('wc-inv',inv?'1':'0')}catch(e){}toast('',inv?'מקל הפוך: למעלה = אף למעלה':'מקל רגיל: למעלה = אף למטה',1.6)});
  const bn=mk('b','🧭','left:calc('+L+' + 204px);bottom:172px;width:48px;height:44px;font-size:20px');tap(bn,()=>{const o=document.body.classList.toggle('wcnavon');bn.classList.toggle('on',o)});
  window.__wcInv=()=>inv&&isTouch()?-1:1;
  let was=false,wasH=false;
  function tick(){const V=player.veh,on=isTouch()&&game.mode==='play'&&!!V&&!V.dead&&(V.type==='plane'||V.type==='heli'),h=on&&V.type==='heli';
    if(on!==was){was=on;gameEl.classList.toggle('wcfly',on);document.body.classList.toggle('wcflyb',on);if(!on){inp.k.KeyQ=inp.k.KeyE=inp.k.KeyZ=inp.k.Space=false;inp.tb.run=false}}
    if(h!==wasH){wasH=h;gameEl.classList.toggle('wch',h)}
    if(on&&!h&&!thr._d)sync()}
  setInterval(tick,120);return{tick}})();
