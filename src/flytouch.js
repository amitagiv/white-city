/* ---------- v43: phone flight controls. Shown only on touch screens while flying a plane or helicopter.
   Left stick = pitch/roll (unchanged). Right: throttle lever (planes, top 8% = afterburner) or collective ▲▼ (helicopters),
   rudder ◀ ▶ above the stick, and buttons for exit, camera, gear, flaps, brakes and stick inversion. ---------- */
const FLYT=(()=>{const T=$('touch');if(!T)return{tick(){}};
  const R='max(14px,env(safe-area-inset-right))',L='max(18px,env(safe-area-inset-left))';
  const st=document.createElement('style');st.textContent=
   '.wcfly .tb[data-k=fire],.wcfly .tb[data-k=jump],.wcfly .tb[data-k=run],.wcfly .tb[data-k=use],.wcfly .tb[data-k=gun],.wcfly .tb[data-k=enter],.wcfly .tb[data-k=tp],.wcfly .wcpedal{display:none!important}'+
   '.wcft{position:absolute;display:none;align-items:center;justify-content:center;font:800 14px system-ui,sans-serif;color:#f3f5f1;background:rgba(12,32,40,.58);box-shadow:inset 0 0 0 2px rgba(243,245,241,.5);border-radius:14px;pointer-events:auto;touch-action:none;user-select:none;-webkit-user-select:none}'+
   '.wcft.on{background:#ffb25c;color:#2a1500}.wcfly .wcft.p{display:flex}.wcfly.wch .wcft.p{display:none}.wcfly.wch .wcft.h{display:flex}.wcfly .wcft.b{display:flex}'+
   '#wcthr{width:62px;height:200px;border-radius:16px;overflow:hidden}#wcthr i{position:absolute;left:0;right:0;bottom:0;background:linear-gradient(#ff7a3c,#ffb25c 30%,#4fc3ff);opacity:.75}'+
   '#wcthr b{position:absolute;left:6px;right:6px;height:16px;border-radius:6px;background:#f3f5f1;box-shadow:0 1px 4px rgba(0,0,0,.5)}#wcthr em{position:absolute;top:0;left:0;right:0;height:8%;background:rgba(255,80,40,.35);font:800 10px system-ui;font-style:normal;text-align:center;line-height:16px}'+
   'body.wcflyb:not(.wcnavon) .wcnav{display:none!important}body.wcflyb.wcnavon .wcnav{display:grid!important;grid-template-columns:1fr 1fr;column-gap:14px;top:max(78px,env(safe-area-inset-top))!important;left:50%!important;transform:translateX(-50%);font-size:12px!important;line-height:1.4!important;padding:4px 10px!important}body.wcflyb .wcnav>div:first-child{grid-column:1/3}'+
   'body.wcflyb .wcmach{left:50%!important;transform:translateX(-50%);bottom:auto!important;top:max(78px,env(safe-area-inset-top));font-size:12px!important}body.wcflyb .wcins{font-size:11px!important;gap:4px 9px!important;padding:5px 10px!important;max-width:calc(100vw - 350px);flex-wrap:wrap!important;white-space:normal!important;justify-content:center;bottom:max(8px,env(safe-area-inset-bottom))!important}body.wcflyb.wcnavon .wcmach{display:none!important}'+
   '.wcfly #stick{width:164px!important;height:164px!important;background:radial-gradient(circle,rgba(243,245,241,.10) 0,rgba(243,245,241,.16) 70%)!important}.wcfly #knob{opacity:0}#wcyk{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:none;overflow:visible}.wcfly #wcyk{display:block}'+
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
  const rl=mk('b','◀ הגה','left:'+L+';bottom:200px;width:64px;height:44px'),rr=mk('b','הגה ▶','left:calc('+L+' + 72px);bottom:200px;width:64px;height:44px');key(rl,'KeyQ');key(rr,'KeyE');
  // stick inversion (default: finger up = nose up; flipped: like a real stick, push = nose down)
  let inv=false;try{inv=localStorage.getItem('wc-inv')==='1'}catch(e){}
  const bi=mk('b','','left:calc('+L+' + 144px);bottom:200px;width:52px;height:44px;font-size:12px');const li=()=>{bi.textContent=inv?'⇅ הפוך':'⇅ רגיל'};li();
  tap(bi,()=>{inv=!inv;li();try{localStorage.setItem('wc-inv',inv?'1':'0')}catch(e){}toast('',inv?'מקל כמו במטוס אמיתי: דחיפה למעלה = אף למטה':'מקל רגיל: למעלה = אף למעלה',1.8)});
  const bn=mk('b','🧭','left:calc('+L+' + 204px);bottom:200px;width:48px;height:44px;font-size:20px');tap(bn,()=>{const o=document.body.classList.toggle('wcnavon');bn.classList.toggle('on',o)});
  window.__wcInp=inp;window.__wcInv=()=>inv&&isTouch()?-1:1;
  // ---- on-screen yoke (airliners, bizjets, light planes) or fighter side/centre stick (jets, helicopter cyclic)
  const SV='http://www.w3.org/2000/svg',stEl=$('stick');let svg=null,gY=null,gS=null,shaft=null,grip=null;
  if(stEl){svg=document.createElementNS(SV,'svg');svg.id='wcyk';svg.setAttribute('viewBox','-100 -100 200 200');
    svg.innerHTML='<g id="wcyY"><circle r="13" fill="#2b3036" stroke="#9aa3ab" stroke-width="3"/><g id="wcyH"><path d="M-74,-14 Q-74,-30 -56,-30 L56,-30 Q74,-30 74,-14 L74,34 Q74,46 62,46 L50,46 Q44,46 44,38 L44,4 L-44,4 L-44,38 Q-44,46 -50,46 L-62,46 Q-74,46 -74,34 Z" fill="rgba(30,34,40,.82)" stroke="#f3f5f1" stroke-width="3.5"/>'+
      '<rect x="-12" y="-26" width="24" height="12" rx="3" fill="#ffb25c"/><circle cx="-58" cy="-16" r="4" fill="#e0523f"/><circle cx="58" cy="-16" r="4" fill="#5fd08a"/></g></g>'+
      '<g id="wcyS"><circle r="30" fill="rgba(20,24,28,.7)" stroke="#9aa3ab" stroke-width="3"/><circle r="17" fill="none" stroke="rgba(243,245,241,.35)" stroke-width="2"/><line id="wcyL" x1="0" y1="0" x2="0" y2="0" stroke="#3a4048" stroke-width="16" stroke-linecap="round"/>'+
      '<g id="wcyG"><rect x="-17" y="-24" width="34" height="44" rx="14" fill="#23272c" stroke="#f3f5f1" stroke-width="3"/><circle cx="0" cy="-12" r="5" fill="#9aa3ab"/><rect x="-6" y="2" width="12" height="9" rx="3" fill="#e0523f"/></g></g>';
    stEl.appendChild(svg);gY=svg.querySelector('#wcyY');gS=svg.querySelector('#wcyS');shaft=svg.querySelector('#wcyL');grip=svg.querySelector('#wcyG')}
  let sx=0,sy=0;
  // ---- a moving control column / stick in the 3D cockpit (built on demand next to the pilot)
  const ckM=new THREE.MeshStandardMaterial({color:C('#1c1f23'),roughness:.55,metalness:.3}),ckG=new THREE.MeshStandardMaterial({color:C('#3a3d42'),roughness:.8});
  function cockpitCtl(V){if(V.m._ck!==undefined)return V.m._ck;V.m._ck=null;try{const G=V.m.G,pil=V.m.pil;if(!pil)return null;G.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(pil);if(bb.isEmpty())return null;
      const inv=new THREE.Matrix4().copy(G.matrixWorld).invert(),a=bb.min.clone().applyMatrix4(inv),b=bb.max.clone().applyMatrix4(inv);const cx=(a.x+b.x)/2,top=Math.max(a.y,b.y),cz=(a.z+b.z)/2;
      const stick=V.kind==='jet'||V.type==='heli',root=new THREE.Group();
      if(stick){root.position.set(cx,top-1.02,cz+.34);const sh=new THREE.Mesh(new THREE.CylinderGeometry(.014,.018,.3,10),ckM);sh.position.y=.15;const gr=new THREE.Mesh(new THREE.CylinderGeometry(.024,.02,.11,12),ckG);gr.position.set(0,.33,-.005);gr.rotation.x=-.25;
        const boot=new THREE.Mesh(new THREE.CylinderGeometry(.05,.07,.05,12),ckG);boot.position.y=.02;root.add(sh,gr,boot)}
      else{root.position.set(cx,top-.78,cz+.52);const col=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.32,10),ckM);col.rotation.x=PI/2;col.position.z=.16;const bar=new THREE.Mesh(new THREE.BoxGeometry(.26,.026,.026),ckM);
        const l=new THREE.Mesh(new THREE.BoxGeometry(.03,.11,.034),ckG),r=l.clone();l.position.set(.13,.035,0);r.position.set(-.13,.035,0);const hub=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.03,12),ckM);hub.rotation.x=PI/2;const wh=new THREE.Group();wh.add(bar,l,r,hub);root.add(col,wh);root.userData.wh=wh}
      root.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false}});G.add(root);V.m._ck={root,stick,z0:root.position.z};return V.m._ck}catch(e){return null}}
  function anim(){requestAnimationFrame(anim);const V=player.veh;if(!V||(V.type!=='plane'&&V.type!=='heli')||game.mode==='menu')return;const c=V.ctl||{e:0,a:0};
    const ck=cockpitCtl(V);if(ck){const e=clamp(c.e||0,-1,1),a=clamp(c.a||0,-1,1);
      if(ck.stick){ck.root.rotation.set(e*.32,0,a*.32,'ZXY')}else{ck.root.userData.wh.rotation.z=a*.85;ck.root.position.z=ck.z0+e*.09}}
    if(!svg||!was)return;const st=inp.stick,tx=st.on?st.x:0,ty=st.on?st.y:0;sx+=(tx-sx)*.35;sy+=(ty-sy)*.35;
    const stickType=V.kind==='jet'||V.type==='heli';gY.style.display=stickType?'none':'';gS.style.display=stickType?'':'none';
    if(stickType){const gx=sx*44,gy=-sy*44;shaft.setAttribute('x2',gx.toFixed(1));shaft.setAttribute('y2',gy.toFixed(1));grip.setAttribute('transform','translate('+gx.toFixed(1)+','+gy.toFixed(1)+') rotate('+(sx*12).toFixed(1)+')')}
    else{gY.setAttribute('transform','translate(0,'+(-sy*34).toFixed(1)+') scale('+(1-sy*.12).toFixed(3)+')');svg.querySelector('#wcyH').setAttribute('transform','rotate('+(sx*75).toFixed(1)+')')}}
  requestAnimationFrame(anim);
  let was=false,wasH=false;
  function tick(){const V=player.veh,on=isTouch()&&game.mode==='play'&&!!V&&!V.dead&&(V.type==='plane'||V.type==='heli'),h=on&&V.type==='heli';
    if(on!==was){was=on;gameEl.classList.toggle('wcfly',on);document.body.classList.toggle('wcflyb',on);if(!on){inp.k.KeyQ=inp.k.KeyE=inp.k.KeyZ=inp.k.Space=false;inp.tb.run=false}}
    if(h!==wasH){wasH=h;gameEl.classList.toggle('wch',h)}
    if(on&&!h&&!thr._d)sync()}
  setInterval(tick,120);return{tick}})();
