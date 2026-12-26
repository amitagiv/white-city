/* ---------- getting in and out of cars ---------- */
function doorPos(c,k){const g=c.t.geo,s=Math.sin(c.h),q=Math.cos(c.h),a=c.t.W/2+(k===undefined?.5:k),b=g.dz-g.dl*.55;return[c.x+q*a+s*b,c.z-s*a+q*b]}
function eject(c){
  if(!c.ai)return;if(c.cop)crime(1.6,c.x,c.z,true);else crime(.9,c.x,c.z);
  const p=doorPos(c,1.15),r=pushOut(p[0],p[1],.32,c.y),lk=c.drv&&c.drv.look;const n=newHuman(r.x,r.z,c.cop?{kind:'cop',hp:80,weapon:'pistol',look:lk||COPLOOK(),alert:true}:{look:lk||newLook()});
  n.h=wrap(c.h+PI/2);n.vx=Math.cos(c.h)*2;n.vz=-Math.sin(c.h)*2;n.down=c.cop?.9:1.5;n.tilt=-.5;n.tiltT=-PI/2;if(!c.cop){n.state='flee';n.flee=9;n.ai.fx=c.x;n.ai.fz=c.z}c.ai=null;sfx('punch',c.x,c.z);
}
/*@include src/getin.js*/
function startEnter(c){GET.start(c)}
function cancelSeq(){GET.cancel()}
function updateSeq(dt){GET.update(dt)}
function startExit(){GET.startOut()}
/* reload */
function startReload(){const w=player.cur,W=WEP[w];if(!W.mag||player.rl>0||player.car&&w==='shotgun')return;const m=player.mag[w]||0;if(m>=W.mag||player.ammo[w]<=m)return;player.rl=W.rl;player.hum.aimHold=0;doAct(player.hum,'reload',W.rl);sfx('reload')}
function updateReload(dt){if(player.rl>0){player.rl-=dt;if(player.rl<=0){player.rl=0;const w=player.cur,W=WEP[w];if(W.mag)player.mag[w]=Math.min(W.mag,player.ammo[w]);sfx('click')}}}


