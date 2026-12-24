/* ---------- player update ---------- */
function axis(){let x=0,y=0;const k=inp.k;if(k.KeyW||k.ArrowUp)y+=1;if(k.KeyS||k.ArrowDown)y-=1;if(k.KeyD||k.ArrowRight)x+=1;if(k.KeyA||k.ArrowLeft)x-=1;if(inp.stick.on){x+=inp.stick.x;y+=inp.stick.y}return[clamp(x,-1,1),clamp(y,-1,1)]}
function updatePlayer(dt){
  const h=player.hum,[ax,ay]=axis();player.inv=Math.max(0,player.inv-dt);updateReload(dt);if(window.SEAT&&SEAT.upd(dt,ax,ay)){syncFocus();return}if(window.__EYPK&&__EYPK.upd(dt,ax,ay)){syncFocus();return}if(player.veh){VEH.control(dt);syncFocus();return}if(h.emote&&!h.emote.stop&&(ax||ay||inp.fire||inp.k.Space||player.car||inp.aim))stopEmote(h);
  if(player.seq){updateSeq(dt);if(!player.car&&player.seq===null&&h.hide===false){h.onG=h.y<=groundY(h.x,h.z)+.05}}
  else if(player.car){
    const c=player.car;c.inT=ay;c.inS=ax;c.inH=!!(inp.k.Space||inp.tb.jump);h.x=c.x;h.z=c.z;h.y=c.y;h.h=c.h;
    if(c.burn&&!c.warned){c.warned=true;toast('','הרכב בוער! צאו מיד',2)}
  }else{
    if(h.down>0){h.down-=dt;if(h.down<=0)h.tiltT=0}
    const can=h.down<=0&&!h.hands&&!h.getS;let mx=0,mz=0;
    if(can&&(ax||ay)){const f=fwd(camYaw);mx=f[0]*ay-f[1]*ax;mz=f[1]*ay+f[0]*ax;const l=hyp(mx,mz),m=Math.min(1,l);mx=mx/l*m;mz=mz/l*m}
    const gun=!!GUNS[player.cur];h.weapon=player.cur==='fist'?null:player.cur;h.aimHold=Math.max(0,(h.aimHold||0)-dt);
    const aiming=can&&gun&&(inp.aim||h.aimHold>0);h.aim=lerp(h.aim,aiming?1:0,Math.min(1,dt*14));h.pitch=camPitch;
    h.swim=groundY(h.x,h.z)<-1.25&&h.y<-.3;if(h.swim)h.crouch=false;const water=h.y<-.35||WILD.wet(h.x,h.z,h.y),run=inp.k.ShiftLeft||inp.k.ShiftRight||inp.tb.run;let sp=aiming&&inp.aim?1.5:run?5.8:inp.walk?1.35:2.1;/* v151: real speeds: a brisk walk, a fast run */if(h.crouch)sp=run?2.2:1.1;if(h.swim)sp=run?1.8:1.1;else if(water)sp*=.5;if(h.mv&&h.mv.k==='qstop'&&(mx||mz))h.mv.stop=true;
    const tvx=mx*sp,tvz=mz*sp,g=h.onG?(h.mv&&h.mv.k==='qstop'&&!mx&&!mz?2.4:h.down>0?3:(Math.hypot(tvx,tvz)>Math.hypot(h.vx,h.vz)+.3?(sp>5?2.6:4.5):7.5)):1.6;h.vx=lerp(h.vx,tvx,Math.min(1,dt*g));h.vz=lerp(h.vz,tvz,Math.min(1,dt*g));
    if(aiming&&inp.aim)h.h=wrap(h.h+wrap(camYaw-h.h)*Math.min(1,dt*16));else if(mx||mz){const dh=wrap(Math.atan2(mx,mz)-h.h),sp_=h.asp||0;h.h=wrap(h.h+dh*Math.min(1,dt*(Math.abs(dh)>2.3&&sp_<4.5?14:sp_>5.5?5.5:8.5)))}
    const jp=can&&h.onG&&!h.swim&&(inp.k.Space||inp.tb.jump)&&!inp.jumpHeld;inp.jumpHeld=!!(inp.k.Space||inp.tb.jump);
    if(!(h.mv&&h.mv.lock)&&!h.swim&&(h.onG||h.fm)&&FIGHT.player(h,dt,ax,ay,mx,mz,can)){if(jp&&inp.aim)FIGHT.dodge(ax,ay);if(!h.fm&&!h.gd){h.vx=tvx;h.vz=tvz}if(!h.fm)moveHuman(h,dt)}
    else if(h.mv&&h.mv.lock){moveCtl(h,dt,mx,mz,run,aiming);h.sp=h.mv&&h.mv.k==='diveroll'?2.5:0}
    else{if(jp){if(!tryParkour(h,mx,mz,run)){if((h.asp||0)>5.2&&!aiming){h.crouch=false;playMove(h,'diveroll',{lock:true,sp:1.3,sc:1.3})}
        else if(aiming&&inp.aim&&(mx||mz)){h.h=Math.atan2(mx,mz);playMove(h,'diveroll',{lock:true,sp:1.5,sc:.9,H:h.h})}else{h.vy=2.97;/* 0.45 m, a real standing jump */h.onG=false;h.crouch=false}}}
      if(!h.mv&&h.onG&&!h.crouch&&!h.swim&&(h.asp||0)>5&&!mx&&!mz)playMove(h,'qstop',{sp:1.05});
      if(!(h.mv&&h.mv.lock)){moveHuman(h,dt);if(h.swim){h.dv=OCEAN.dive(h,dt);h.y=lerp(h.y,-.8-(h.dv||0)+(h.dv>.5?0:.05*Math.sin(game.time*1.3+h.x*.13)+OCEAN.h(h.x,h.z)),Math.min(1,dt*3));h.vy=0;h.onG=true}}h.sp=hyp(h.vx,h.vz);}h.ph+=h.sp*dt*lerp(2.6,1.75,smooth(2,6,h.sp));
    if(h.swim&&isleD(h.x,h.z)>1050){const l=hyp(h.x,h.z+200)||1;h.x-=h.x/l*dt*4;h.z-=(h.z+200)/l*dt*4;if(!h.farT||game.time-h.farT>6){h.farT=game.time;toast('','רחוק מדי — חזרו לחוף',1.6)}}
  }
  h.punch=Math.max(0,h.punch-dt*3.2);h.tilt=lerp(h.tilt,h.tiltT,Math.min(1,dt*9));
  syncFocus();playerFire(dt);FIGHT.ui(dt);
}
function moveHuman(h,dt){
  const ox=h.x,oz=h.z;h.x+=h.vx*dt;h.z+=h.vz*dt;const r=pushOut(h.x,h.z,.32,h.y+.1);if(r.hit){h.x=r.x;h.z=r.z;const vn=h.vx*r.nx+h.vz*r.nz;if(vn<0){h.vx-=r.nx*vn;h.vz-=r.nz*vn}}
  if(!h.hide&&h.down<=0)for(const c of cars){const dx=h.x-c.x,dz=h.z-c.z;if(dx*dx+dz*dz>12||h.y>c.y+c.t.roof[1]-.1)continue;const s=Math.sin(c.h),k=Math.cos(c.h),a=dx*s+dz*k,b=dx*k-dz*s,pa=c.t.L/2+.28-Math.abs(a),pb=c.t.W/2+.28-Math.abs(b);if(pa>0&&pb>0){if(pb<pa){const q=Math.sign(b)||1;h.x+=k*q*pb;h.z-=s*q*pb}else{const q=Math.sign(a)||1;h.x+=s*q*pa;h.z+=k*q*pa}}}
  const pl_=h===player.hum,fl_=pl_?-1.4:-99;let gy=Math.max(fl_,groundY(h.x,h.z),pl_?topAt(h.x,h.z,h.y):-99,window.__INPF?__INPF(h.x,h.z,h.y):-99,window.__KARF?__KARF(h.x,h.z,h.y):-99,INTON&&window.__INTF?__INTF(h.x,h.z,h.y):-99);if(gy-h.y>(pl_?.45+Math.hypot(h.vx,h.vz)*dt*.9:.75)&&!(pl_&&h.swim&&gy<.2)){h.x=ox;h.z=oz;gy=Math.max(fl_,groundY(ox,oz),window.__KARF?__KARF(ox,oz,h.y):-99,INTON&&window.__INTF?__INTF(ox,oz,h.y):-99);h.vx=h.vz=0}
  if(pl_&&h.swim){h.onG=true;h.vy=0}else{if(h.onG){if(h.y-gy>.45){h.onG=false;h.vy=0}else h.y=lerp(h.y,gy,Math.min(1,dt*18))}}
  if(!h.onG){h.vy-=9.81*dt;h.y+=h.vy*dt;if(h.y<=gy){if(h.vy<-3.4)h.land=1;if(h.vy<-10.1&&h===player.hum&&!h.swim){hurtPlayer(Math.min(70,(-h.vy-10.1)*11));h.down=1.5;h.tiltT=-PI/2;h.vx*=.4;h.vz*=.4}h.y=gy;h.onG=true;h.vy=0}}
}

