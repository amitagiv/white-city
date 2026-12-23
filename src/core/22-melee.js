/* ---------- melee: GTA-style combo chains, guard combos, kick (V), knee (B), slip (Space while guarding) ---------- */
const MOVES_M={jab:{d:14,cd:.27,r:1.9,s:-1},cross:{d:20,cd:.34,r:1.9,s:1},hook:{d:24,cd:.4,r:1.8,s:-1},upper:{d:28,cd:.44,r:1.7,s:1,kd:.35},
  body:{d:18,cd:.34,r:1.8,s:1},hook2:{d:25,cd:.42,r:1.8,s:1},upper2:{d:34,cd:.68,r:1.75,s:1,kd:.7},knee:{d:26,cd:.55,r:1.4,s:1,kd:.4,k:1},kick:{d:28,cd:.7,r:2.3,s:1,kd:.5,k:1}};
const CHAIN=['jab','cross','hook','upper'],GCHAIN=['jab','body','hook2','upper2'];
function meleeStrike(mv){const h=player.hum,w=player.cur;if(player.car||player.veh||h.down>0||h.swim||(h.mv&&h.mv.lock))return;const M=w==='bat'?{d:42,cd:WEP.bat.rate,r:2.3,s:1,kd:.6}:MOVES_M[mv];
  inp.held=true;player.cd=M.cd;h.punch=1;h.pside=M.s;h.kick=!!M.k;h.mvk=w==='bat'?null:mv;h.clip=null;
  let best=null,bd=M.r;for(const o of humans){if(o===h||o.dead||o.hide)continue;const dx=o.x-h.x,dz=o.z-h.z,d=hyp(dx,dz);if(d<bd&&Math.abs(wrap(Math.atan2(dx,dz)-h.h))<1.1){bd=d;best=o}}
  if(best){h.h=wrap(h.h+wrap(Math.atan2(best.x-h.x,best.z-h.z)-h.h)*.7);setTimeout(()=>{if(best.dead||hyp(best.x-h.x,best.z-h.z)>M.r+.6)return;sfx('punch');const n=1/(hyp(best.x-h.x,best.z-h.z)||1),dx=(best.x-h.x)*n,dz=(best.z-h.z)*n,kd=Math.random()<(M.kd||.1),f=mv==='upper2'||mv==='kick'?3.2:2.4;
      if(best.remote)MP.hit(best,M.d,dx*f,dz*f,kd);else hurtHuman(best,M.d,'player',dx*f,dz*f,kd);if(mv==='upper2'||mv==='kick'||mv==='upper')shake=Math.max(shake,.18)},w==='bat'?160:mv==='kick'||mv==='upper2'?260:mv==='knee'?220:120)}
  else if(!NAT.hit(h,w)){const s=Math.sin(h.h),c=Math.cos(h.h);let g=false;for(const q of[.45,.8,1.1])if(GLASS.hit(h.x+s*q,h.y+(M.k?.95:1.4),h.z+c*q,w==='bat'?1.1:M.k?.55:.28)){g=true;break}if(!g)sfx('swing')}}
window.__strike=m=>meleeStrike(m);window.__slip=()=>{const h=player.hum;h.slipT=.42;h.slipS=1};function nextCombo(){const h=player.hum,guard=inp.aim;if(game.time-(game.comboT||0)>1.1)game.comboI=0;game.comboT=game.time;const c=(guard?GCHAIN:CHAIN)[(game.comboI||0)%4];game.comboI=(game.comboI||0)+1;return c}
function playerFire(dt){
  player.cd-=dt;const h=player.hum,w=player.cur,W=WEP[w];
  if(player.seq){inp.held=true;return}
  if(!inp.fire){inp.held=false;return}
  if(player.rl>0||h.swim)return;
  if(player.cd>0||(inp.held&&!W.auto))return;
  if(h.act){h.act=null}
  if(w==='fist'||w==='bat'){meleeStrike(w==='bat'?'bat':nextCombo());return;
    let best=null,bd=w==='bat'?2.3:1.9;for(const o of humans){if(o===h||o.dead||o.hide)continue;const dx=o.x-h.x,dz=o.z-h.z,d=hyp(dx,dz);if(d<bd&&Math.abs(wrap(Math.atan2(dx,dz)-h.h))<1.1){bd=d;best=o}}
    if(best){sfx('punch');const n=1/(bd||1),dx=(best.x-h.x)*n,dz=(best.z-h.z)*n;(best.remote?MP.hit(best,w==='bat'?42:h.kick?28:20,dx*2.4,dz*2.4,w==='bat'||h.kick):0),hurtHuman(best,w==='bat'?42:h.kick?28:20,'player',dx*2.4,dz*2.4,w==='bat'?Math.random()<.6:h.kick||Math.random()<.15)}else if(!NAT.hit(h,w))sfx('swing');return}
  if(player.ammo[w]<=0){inp.held=true;sfx('click');player.cur=ORDER.slice().reverse().find(hasW);return}
  if(player.mag[w]===undefined)player.mag[w]=Math.min(W.mag,player.ammo[w]);
  if(player.mag[w]<=0){startReload();return}
  if(player.car&&w==='shotgun'){inp.held=true;return}
  if(h.down>0)return;
  inp.held=true;player.cd=W.rate;player.ammo[w]--;player.mag[w]--;
  const d=camDir();let tx,ty,tz;const as=isTouch?assistTarget():null;
  if(as){tx=as.x;ty=as.y+1.2;tz=as.z}
  else{const o=camera.position,back=hyp(o.x-focus.x,o.y-focus.y-1.4,o.z-focus.z);const r=shootRay(o.x,o.y,o.z,d[0],d[1],d[2],160,h,player.car,Math.max(0,back-.4));tx=r.x;ty=r.y;tz=r.z;
    if(r.t<back){tx=o.x+d[0]*60;ty=o.y+d[1]*60;tz=o.z+d[2]*60}}
  let mx,my,mz;
  if(player.car){const c=player.car;mx=c.x;my=c.y+1.15;mz=c.z}
  else{h.h=Math.atan2(tx-h.x,tz-h.z);const f=fwd(h.h);mx=h.x+f[0]*.35-f[1]*.18;my=h.y+1.42;mz=h.z+f[1]*.35+f[0]*.18;h.aimHold=.7}
  const vx=tx-mx,vy=ty-my,vz=tz-mz,l=hyp(vx,vy,vz)||1;
  const hit=fireGun(w,mx,my,mz,vx/l,vy/l,vz/l,'player',h,player.car,player.car?1.8:inp.aim?.6:1);
  if(hit)game.hitT=.14;camPitch+=w==='shotgun'?.03:.006;shake=Math.max(shake,w==='shotgun'?.16:.05);
  panic(focus.x,focus.z,34);player.shots++;if(player.shots%3===1||w==='shotgun')crime(.35,focus.x,focus.z);
  for(const o of humans)if((o.kind==='thug'||o.kind==='cop')&&pd(o)<40&&o.kind==='thug')o.alert=true;
}
function cycleWeapon(d){if(player.seq)return;player.rl=0;if(player.hum.act&&player.hum.act.n==='reload')player.hum.act=null;const l=ORDER.filter(hasW);let i=l.indexOf(player.cur);i=(i+d+l.length)%l.length;player.cur=l[i];sfx('click')}
function giveWeapon(w,n){player.own[w]=true;player.ammo[w]+=n;if(player.cur==='fist')player.cur=w}

