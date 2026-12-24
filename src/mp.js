/* ---------- multiplayer: everyone who has the game open shares one city (Claude "room" capability) ---------- */
const MP=(()=>{
  const S={room:null,lobby:null,on:false,me:null,R:new Map(),t:0,hud:null,code:'',mine:'',offs:[],first:false,MAX:20};
  // ---- worlds: every player has their own world code; friends join it by typing the code (J). Up to 20 players per world.
  const ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';const mkCode=()=>{let c='';for(let i=0;i<6;i++)c+=ABC[Math.floor(Math.random()*ABC.length)];return c};
  S.mine=(()=>{try{let c=localStorage.getItem('wc-world');if(!c||!/^[A-Z2-9]{6}$/.test(c)){c=mkCode();localStorage.setItem('wc-world',c)}return c}catch(e){return mkCode()}})();
  const clean=c=>String(c||'').toUpperCase().replace(/[^A-Z2-9]/g,'').replace(/[IO]/g,'').slice(0,6);
  const r2=v=>Math.round(v*100)/100;
  function hud(){if(!S.hud){S.hud=document.createElement('div');S.hud.id='wcmp';S.hud.style.cssText='position:fixed;top:'+(window.matchMedia&&matchMedia('(pointer:coarse)').matches?'64px':'8px')+';left:50%;transform:translateX(-50%);z-index:50;font:600 13px system-ui,sans-serif;color:#fff;background:rgba(0,0,0,.45);padding:3px 10px;border-radius:10px;pointer-events:none;direction:rtl';document.body.appendChild(S.hud)}return S.hud}
  function tag(){const d=document.createElement('div');d.style.cssText='position:fixed;z-index:40;font:600 12px system-ui,sans-serif;color:#fff;text-shadow:0 1px 3px #000;pointer-events:none;transform:translate(-50%,-100%);white-space:nowrap;direction:rtl';document.body.appendChild(d);return d}
  const nick=p=>'שחקן '+(parseInt(String(p).slice(-4),36)%900+100);
  function remote(peer){let r=S.R.get(peer.peer);if(r)return r;
    const P=peer.presence||{},h=newHuman(+P.x||0,+P.z||0,{kind:'remote',keep:true,state:'stand',look:PLAYERLOOK((P.o|0)%5),hp:1e6,h:+P.h||0});h.remote=true;h.ai=null;
    r={h,P,car:null,tag:tag(),seen:performance.now(),key:peer.peer};r.tag.textContent=nick(peer.peer);S.R.set(peer.peer,r);return r}
  function drop(peer){const r=S.R.get(peer);if(!r)return;VEH.unghost(peer);const k=humans.indexOf(r.h);if(k>=0)humans.splice(k,1);if(r.car){r.car.gone=true;const i=cars.indexOf(r.car);if(i>=0){scene.remove(r.car.g);cars.splice(i,1)}}r.tag.remove();S.R.delete(peer)}
  function apply(peers){
    const live=new Set();
    for(const p of peers){if(p.sameTab){S.me=p.peer;continue}if(p.kind!=='viewer'||!p.presence||p.presence.v!==1||live.size>=S.MAX-1)continue;
      live.add(p.peer);const r=remote(p);r.P=p.presence;r.seen=performance.now()}
    for(const k of[...S.R.keys()])if(!live.has(k))drop(k);
    if(S.first){S.first=false;if(peers.filter(p=>!p.sameTab&&p.kind==='viewer'&&p.presence&&p.presence.v===1).length+1>S.MAX&&S.code!==S.mine){toast('העולם מלא','בעולם '+S.code+' כבר יש '+S.MAX+' שחקנים',3);joinWorld(S.mine);return}}
    hud().textContent='🌐 עולם '+S.code+' · '+(S.R.size+1)+'/'+S.MAX+(S.R.size?' שחקנים':' · J להזמנת חברים');
  }
  async function joinWorld(code){code=clean(code);if(code.length!==6)return false;if(!S.lobby)return false;
    try{for(const k of[...S.R.keys()])drop(k);if(S.room&&S.room!==S.lobby&&S.room.leave){try{await S.room.leave()}catch(e){}}
      const w=await Promise.resolve(S.lobby.join('wc-world-'+code));if(!w)return false;S.room=w;S.code=code;S.first=true;S.on=true;S.t=0;
      w.onPeers(ch=>apply(ch.peers),()=>{S.on=false;if(S.hud)S.hud.textContent=''});
      w.on('hit',m=>{const d=m.data||{};if(m.sameTab||d.to!==S.me||!player.hum||player.car)return;
        FIGHT.hitMe(clamp(+d.d||0,0,45),clamp(+d.x||0,-4,4),clamp(+d.z||0,-4,4),!!d.l)},()=>{});
      hud().textContent='🌐 עולם '+code+' · מתחבר…';if(S.panel)S.fill();return true}catch(e){console.warn('world',e);return false}}
  async function start(){
    try{let room=null;if(window.claude&&window.claude.use){try{room=await window.claude.use('room')}catch(e){room=null}}
      if(!room&&NET.ok){room={join:n=>NET.join(n)};S.p2p=true}if(!room)return;S.lobby=room;
      await joinWorld(S.mine);
    }catch(e){console.warn('multiplayer',e)}
  }
  // ---- the "play with friends" panel (J)
  function panel(open){if(!S.panel){const d=document.createElement('div');d.style.cssText='position:fixed;inset:0;z-index:70;display:none;align-items:center;justify-content:center;background:rgba(5,10,20,.55);font:600 16px system-ui,sans-serif;color:#fff;direction:rtl';
      d.innerHTML='<div style="background:#14202e;border-radius:16px;padding:22px 22px;width:min(380px,94vw);box-sizing:border-box;box-shadow:0 10px 40px rgba(0,0,0,.5)"><div style="font-size:22px;margin-bottom:10px">🌐 משחק עם חברים</div>'+
        '<div style="opacity:.8;font-size:14px">הקוד של העולם שלך (עד 20 שחקנים):</div><div data-k="mine" style="font:800 34px monospace;letter-spacing:4px;margin:6px 0 4px;direction:ltr;text-align:center;background:#0b131c;border-radius:10px;padding:8px"></div>'+
        '<button data-k="copy" style="width:100%;padding:8px;border-radius:9px;border:0;background:#2a6fdb;color:#fff;font:600 15px system-ui">העתקת הקוד</button>'+
        '<div style="opacity:.8;font-size:14px;margin-top:16px">הצטרפות לעולם של חבר:</div><div style="display:flex;gap:8px;margin-top:6px"><input data-k="in" maxlength="7" placeholder="ABC123" style="flex:1;min-width:0;width:100%;font:700 22px monospace;letter-spacing:3px;padding:8px;border-radius:9px;border:0;direction:ltr;text-align:center;text-transform:uppercase">'+
        '<button data-k="join" style="padding:8px 14px;border-radius:9px;border:0;background:#1f9d55;color:#fff;font:600 15px system-ui">הצטרפות</button></div>'+
        '<div data-k="now" style="margin-top:14px;font-size:14px;opacity:.85"></div><button data-k="home" style="margin-top:8px;width:100%;padding:8px;border-radius:9px;border:0;background:#3b4a5c;color:#fff;font:600 15px system-ui">חזרה לעולם שלי</button>'+
        '<button data-k="close" style="margin-top:8px;width:100%;padding:8px;border-radius:9px;border:0;background:#555;color:#fff;font:600 15px system-ui">סגירה (Esc)</button><div data-k="note" style="font-size:12px;opacity:.6;margin-top:10px"></div></div>';
      document.body.appendChild(d);S.panel=d;const q=k=>d.querySelector('[data-k="'+k+'"]');
      S.fill=()=>{q('mine').textContent=S.mine;q('now').textContent=S.lobby?('אתם בעולם: '+(S.code||'—')+' · '+(S.R.size+1)+'/'+S.MAX+' שחקנים'):'משחק מרובה משתתפים לא זמין כאן';q('note').textContent=S.p2p?'שלחו לחברים את הקוד. כולם צריכים את האפליקציה ואינטרנט.':'החברים צריכים גישה לקישור של המשחק כדי להיכנס.'};
      q('copy').onclick=()=>{try{navigator.clipboard.writeText(S.mine).then(()=>{q('copy').textContent='הועתק ✓'}).catch(()=>{q('copy').textContent='הקוד: '+S.mine})}catch(e){}};
      q('join').onclick=async()=>{const c=clean(q('in').value);if(c.length!==6){q('now').textContent='הקוד צריך להיות 6 תווים';return}q('now').textContent='מתחבר לעולם '+c+'…';const ok=await joinWorld(c);if(!ok)q('now').textContent='לא הצלחנו להתחבר';else{panel(false);toast('🌐 עולם '+c,'הצטרפתם לעולם של חבר',2.5)}};
      q('home').onclick=async()=>{await joinWorld(S.mine);panel(false)};q('close').onclick=()=>panel(false);
      d.addEventListener('keydown',e=>{e.stopPropagation();if(e.code==='Escape')panel(false);if(e.code==='Enter')q('join').click()})}
    S.fill();S.panel.style.display=open?'flex':'none';
    if(open){S.prev=game.mode;game.mode='world';clearInput();unlock();setTimeout(()=>S.panel.querySelector('[data-k="in"]').focus(),50)}else{if(game.mode==='world')game.mode=S.prev==='world'?'play':(S.prev||'play');canvas.focus();lock()}}
  setTimeout(start,1500);
  // ---- send my state ~20x/s (absolute, rounded)
  function send(dt){if(!S.on)return;S.t-=dt;if(S.t>0)return;S.t=.05;const h=player.hum;if(!h)return;const c=player.car||(window.SEAT&&SEAT.ownCar());const vp=VEH.presence();if(vp){const V=player.veh;S.room.presence({v:1,x:r2(V.p.x),y:r2(V.p.y),z:r2(V.p.z),h:r2(vp.h),sp:r2(V.spd||Math.abs(V.u||0)),o:player.outfit|0,pu:0,k:0,e:null,w:'fist',d:0,c:vp,g:window.__wcG?window.__wcG():null}).catch(()=>{});return}
    const o={v:1,x:r2(c?c.x:h.x),y:r2(c?c.y:h.y),z:r2(c?c.z:h.z),h:r2(c?c.h:h.h),sp:r2(c?hyp(c.vx,c.vz):h.sp||0),o:player.outfit|0,pu:r2(h.punch||0),k:h.kick?1:0,e:h.emote&&!h.emote.stop?h.emote.k:null,w:player.cur||'fist',fm:FIGHT.pres(),d:(game.mode==='dead'||h.dead)?1:0,
      c:c?{t:c.id,col:typeof c.col==='string'?c.col:'#888',p:r2(c.pitch||0),r:r2(c.roll||0),s:r2(c.steer||0),ds:window.SEAT?SEAT.ds(c):0,bo:c.opi|0,sl:window.SEAT?SEAT.sl(c):null}:null};
    o.g=window.__wcG?window.__wcG():null;if(window.SEAT)SEAT.pres(o);S.room.presence(o).catch(()=>{});}
  // ---- drive a remote player's body
  function step(h,dt){const r=[...S.R.values()].find(q=>q.h===h);if(!r)return;const P=r.P,k=1-Math.exp(-dt*12);if(window.SEAT&&SEAT.rstep(r,h,dt))return;
    h.hp=1e6;h.dead=false;h.down=0;
    if(P.c&&(P.c.t==='plane'||P.c.t==='boat'||P.c.t==='heli')){h.hide=true;if(r.car){const c=r.car;c.gone=true;scene.remove(c.g);const i=cars.indexOf(c);if(i>=0)cars.splice(i,1);r.car=null}VEH.ghost(r.key,P);h.x=+P.x;h.z=+P.z;h.y=+P.y;r.vg=1;return}
    if(r.vg){VEH.unghost(r.key);r.vg=0}
    if(P.c){ // in a car: hide the walker, show their car
      h.hide=true;let c=r.car;if(!c||c.id!==P.c.t||c.gone){if(c){c.gone=true;scene.remove(c.g);const i=cars.indexOf(c);if(i>=0)cars.splice(i,1)}
        try{c=r.car=newCar(CT[P.c.t]?P.c.t:'sedan',+P.x,+P.z,+P.h,{col:P.c.col,keep:true});c.remote=true;if(P.c.t==='bus')try{dressBus(c,+P.c.bo||0)}catch(e){}c.sleep=false;c.drv={look:h.look,sd:h.sd,ph:0,sp:0,kind:'drv',sit:'car',onG:true,aim:0,punch:0,flinch:0,recoil:0,down:0,vy:0,pitch:0}}catch(e){r.car=null}}
      if(c){const far=hyp(c.x-P.x,c.z-P.z)>12;c.x=far?+P.x:lerp(c.x,+P.x,k);c.z=far?+P.z:lerp(c.z,+P.z,k);c.y=lerp(c.y,+P.y,k);c.h=c.h+wrap(+P.h-c.h)*k;c.pitch=+P.c.p||0;c.roll=+P.c.r||0;c.steer=+P.c.s||0;c.vx=Math.sin(c.h)*(+P.sp||0);c.vz=Math.cos(c.h)*(+P.sp||0);c.vf=+P.sp||0;if(window.SEAT)SEAT.ownerPost(r,h,c,P)}
      h.x=+P.x;h.z=+P.z;h.y=+P.y;return}
    if(r.car){const c=r.car;c.gone=true;scene.remove(c.g);const i=cars.indexOf(c);if(i>=0)cars.splice(i,1);r.car=null}
    h.hide=false;const far=hyp(h.x-P.x,h.z-P.z)>8;h.x=far?+P.x:lerp(h.x,+P.x,k);h.z=far?+P.z:lerp(h.z,+P.z,k);h.y=far?+P.y:lerp(h.y,+P.y,k);
    h.h=h.h+wrap(+P.h-h.h)*k;h.sp=+P.sp||0;h.vx=Math.sin(h.h)*h.sp;h.vz=Math.cos(h.h)*h.sp;h.onG=true;h.state='stand';
    const wantLook=(P.o|0)%5;if(h.lookO!==wantLook){h.lookO=wantLook;h.look=PLAYERLOOK(wantLook)}
    {const cur=h.emote&&!h.emote.stop?h.emote.k:null,want=typeof P.e==='string'&&EM[P.e]?P.e:null;if(want!==cur){if(want)startEmote(h,want);else stopEmote(h)}}h.weapon=P.w==='fist'?null:P.w;h.punch=Math.max(0,(+P.pu||0));h.kick=!!P.k;FIGHT.remote(h,P.fm,dt);if(P.d){h.tilt=1.5}else h.tilt=0;
  }
  function stepCar(c,dt){} // remote cars are positioned by their owner (see step)
  // ---- name tags
  const _v=new THREE.Vector3();
  function frame(){for(const r of S.R.values()){const P=r.P,show=!P.c||true;_v.set(r.car?r.car.x:r.h.x,(r.car?r.car.y+2.1:r.h.y+2.05),r.car?r.car.z:r.h.z).project(camera);
      const vis=_v.z<1&&Math.abs(_v.x)<1.1&&Math.abs(_v.y)<1.1&&hyp(r.h.x-camera.position.x,r.h.z-camera.position.z)<90;
      r.tag.style.display=vis?'block':'none';if(vis){r.tag.style.left=((_v.x*.5+.5)*innerWidth)+'px';r.tag.style.top=((-_v.y*.5+.5)*innerHeight)+'px'}}}
  function hit(target,d,x,z,l){if(!S.on)return;for(const[peer,r]of S.R)if(r.h===target){S.room.emit('hit',{to:peer,d:Math.round(d),x:r2(x),z:r2(z),l:l?1:0}).catch(()=>{});return true}return false}
  return{send,step,stepCar,frame,hit,panel,joinWorld,get on(){return S.on},get code(){return S.code},S};
})();
window.__MP=MP;
