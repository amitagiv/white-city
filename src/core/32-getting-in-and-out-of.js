/* ---------- getting in and out of cars ---------- */
function doorPos(c,k){const g=c.t.geo,s=Math.sin(c.h),q=Math.cos(c.h),a=c.t.W/2+(k===undefined?.5:k),b=g.dz-g.dl*.55;return[c.x+q*a+s*b,c.z-s*a+q*b]}
function eject(c){
  if(!c.ai)return;if(c.cop)crime(1.6,c.x,c.z,true);else crime(.9,c.x,c.z);
  const p=doorPos(c,1.15),r=pushOut(p[0],p[1],.32,c.y),lk=c.drv&&c.drv.look;const n=newHuman(r.x,r.z,c.cop?{kind:'cop',hp:80,weapon:'pistol',look:lk||COPLOOK(),alert:true}:{look:lk||newLook()});
  n.h=wrap(c.h+PI/2);n.vx=Math.cos(c.h)*2;n.vz=-Math.sin(c.h)*2;n.down=c.cop?.9:1.5;n.tilt=-.5;n.tiltT=-PI/2;if(!c.cop){n.state='flee';n.flee=9;n.ai.fx=c.x;n.ai.fz=c.z}c.ai=null;sfx('punch',c.x,c.z);
}
function startEnter(c){
  const h=player.hum;if(player.seq||h.down>0||h.hands)return;if(c.locked){toast('','הרכב הזה נעול',1.6);return}
  h.act=null;const p=doorPos(c),r=pushOut(p[0],p[1],.3,c.y),blocked=r.hit&&hyp(r.x-p[0],r.z-p[1])>.35;
  if(blocked){if(c.ai)eject(c);enterCar(c);return}
  player.seq={k:'walk',c,t:0};if(c.ai)c.held=2.6;
}
function cancelSeq(){const q=player.seq;if(!q)return;player.seq=null;q.c.doorT=0;q.c.held=0;player.hum.act=null}
function updateSeq(dt){
  const q=player.seq,c=q.c,h=player.hum;q.t+=dt;h.aim=0;h.aimHold=0;h.weapon=null;
  if(q.k==='exit'){c.inT=0;c.inS=0;c.inH=true;if(q.t>.34){player.seq=null;exitCar(true);c.autoClose=.55}return}
  if(c.dead||c.gone||h.down>0||c.driver){cancelSeq();return}
  if(c.ai){c.held=Math.max(c.held||0,.6)}
  const p=doorPos(c),dx=p[0]-h.x,dz=p[1]-h.z,d=hyp(dx,dz);
  if(q.k==='walk'){
    if(d>6){cancelSeq();return}
    if(d>.22&&q.t<1.7){const l=c.W;let mx=dx/d,mz=dz/d;const s=Math.sin(c.h),k=Math.cos(c.h),rx=h.x-c.x,rz=h.z-c.z,lat=rx*k-rz*s,lon=rx*s+rz*k;
      if(lat<c.t.W/2-.1){const e=lon>=0?1:-1,ex=c.x+s*e*(c.t.L/2+.6)+k*(c.t.W/2+.5),ez=c.z+k*e*(c.t.L/2+.6)-s*(c.t.W/2+.5);let gx=ex-h.x,gz=ez-h.z;if(Math.abs(lon)<c.t.L/2+.25){gx=s*e-k*.12;gz=k*e+s*.12}const gl=hyp(gx,gz)||1;mx=gx/gl;mz=gz/gl}
      h.vx=mx*5.4;h.vz=mz*5.4;h.h=wrap(h.h+wrap(Math.atan2(mx,mz)-h.h)*Math.min(1,dt*14));moveHuman(h,dt);h.sp=5.4;h.ph+=h.sp*dt*1.9;return}
    q.k='open';q.t=0;q.x=h.x;q.z=h.z;c.doorT=1;doAct(h,c.ai?'pull':'door',.4);sfx('door');
  }
  h.sp=0;h.vx=h.vz=0;const face=c.h-PI/2;h.h=wrap(h.h+wrap(face-h.h)*Math.min(1,dt*14));
  if(q.k==='open'){const t=Math.min(1,q.t/.2);h.x=lerp(q.x,p[0],t);h.z=lerp(q.z,p[1],t);h.y=lerp(h.y,groundY(h.x,h.z),.3);if(c.ai&&q.t>.22)eject(c);if(q.t>.4){q.k='in';q.t=0;doAct(h,'getin',.5)}}
  else if(q.k==='in'){const t=smooth(0,.42,q.t),e=doorPos(c,-.35);h.x=lerp(p[0],e[0],t);h.z=lerp(p[1],e[1],t);h.h=wrap(h.h+wrap(c.h-h.h)*Math.min(1,dt*9));if(q.t>.42){player.seq=null;h.act=null;c.held=0;enterCar(c);c.doorT=0}}
}
function startExit(){const c=player.car;if(!c||player.seq)return;if(Math.abs(c.vf)>14){toast('','מהר מדי. האטו לפני היציאה',1.4);return}if(Math.abs(c.vf)>4.5){const v=c.vf;exitCar(true);const h=player.hum;h.down=.9;h.tiltT=-PI/2;h.vx=c.vx*.6;h.vz=c.vz*.6;hurtPlayer(v*.6);return}player.seq={k:'exit',c,t:0};c.doorT=1;sfx('door')}
/* reload */
function startReload(){const w=player.cur,W=WEP[w];if(!W.mag||player.rl>0||player.car&&w==='shotgun')return;const m=player.mag[w]||0;if(m>=W.mag||player.ammo[w]<=m)return;player.rl=W.rl;player.hum.aimHold=0;doAct(player.hum,'reload',W.rl);sfx('reload')}
function updateReload(dt){if(player.rl>0){player.rl-=dt;if(player.rl<=0){player.rl=0;const w=player.cur,W=WEP[w];if(W.mag)player.mag[w]=Math.min(W.mag,player.ammo[w]);sfx('click')}}}


