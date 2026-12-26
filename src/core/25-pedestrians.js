/* ---------- pedestrians ---------- */
const CO=[[-1,-1],[1,-1],[1,1],[-1,1]],EDGE=21.8;
function pedRoute(h,bi,bj){const a=h.ai;if(a.zone){pedTarget(h);return}a.bi=bi;a.bj=bj;const c=blockC(bi,bj);let b=0,bd=1e9;CO.forEach((k,q)=>{const d=hyp(c.x+k[0]*EDGE-h.x,c.z+k[1]*EDGE-h.z);if(d<bd){bd=d;b=q}});a.co=b;a.dir=a.dir||(Math.random()<.5?1:-1);pedTarget(h)}
function pedTarget(h){const a=h.ai;if(a.zone){const q=a.zone,t=Math.random();a.tx=q[0]+(q[2]-q[0])*t+rnd(-.4,.4);a.tz=q[1]+(q[3]-q[1])*t+rnd(-.4,.4);return}const c=blockC(a.bi,a.bj);a.tx=c.x+CO[a.co][0]*EDGE+rnd(-.5,.5);a.tz=c.z+CO[a.co][1]*EDGE+rnd(-.5,.5)}
function spawnPed(){if(ISR.ped())return;
  if(Math.random()<.3){const b=pick(benches),d=hyp(b[0]-focus.x,b[1]-focus.z);if(d>25&&d<95&&!(onScreen(b[0],b[1])&&d<60)&&!humans.some(h=>hyp(h.x-b[0],h.z-b[1])<1.2)){const o=Math.random()<.5?.45:-.45,s=Math.sin(b[2]),c=Math.cos(b[2]);newHuman(b[0]+c*o,b[1]-s*o,{state:'stand',sit:'bench',h:b[2],spd:1.4});return}}
  for(let q=0;q<8;q++){const a=rnd(-PI,PI),d=rnd(30,100),x=focus.x+Math.sin(a)*d,z=focus.z+Math.cos(a)*d;
    const bi=Math.floor((x+HALF)/P),bj=Math.floor((z+HALF)/P);if(bi<0||bj<0||bi>=N||bj>=N)continue;
    const c=blockC(bi,bj),s=Math.floor(Math.random()*4),u=rnd(-EDGE,EDGE),px=c.x+(s<2?(s?EDGE:-EDGE):u),pz=c.z+(s<2?u:(s===2?EDGE:-EDGE));
    if(hyp(px-focus.x,pz-focus.z)<22||(onScreen(px,pz)&&hyp(px-focus.x,pz-focus.z)<60))continue;
    const h=newHuman(px,pz,{spd:rnd(1.15,1.75)});h.ai.dir=Math.random()<.5?1:-1;pedRoute(h,bi,bj);return}
}
function updatePed(h,dt){
  const a=h.ai;let tx=0,tz=0,sp=0;
  if(h.sit){h.sp=0;h.vx=h.vz=0;return}
  if(h.state==='cower'){h.cow=(h.cow||4)-dt;if(h.cow<=0){h.state='flee';h.flee=7;a.fx=focus.x;a.fz=focus.z}steer(h,0,0,0,dt);return}
  if(h.state==='flee'&&h.room){if(!h.room.has(h.x,h.z,.1)&&h.room.loc(h.x,h.z)[1]>h.room.H+1.2){h.room=null;h.keep=false}else{const[la,lb]=h.room.loc(h.x,h.z),q=Math.abs(la)<.8&&lb>h.room.H-2.4?h.room.out:h.room.inn,l=hyp(q[0]-h.x,q[1]-h.z)||1;steer(h,(q[0]-h.x)/l,(q[1]-h.z)/l,4.6,dt);return}}
  if(h.state==='flee'){h.flee-=dt;const dx=h.x-a.fx,dz=h.z-a.fz,l=hyp(dx,dz)||1;if(a.jit===undefined||Math.random()<dt*.8)a.jit=rnd(-.7,.7);const an=Math.atan2(dx,dz)+a.jit;tx=Math.sin(an);tz=Math.cos(an);sp=5.4;if(isleD(h.x+tx*6,h.z+tz*6)>284&&!ISR.land(h.x+tx*6,h.z+tz*6)){tx=-h.x/hyp(h.x,h.z);tz=-h.z/hyp(h.x,h.z)}
    if(h.flee<=0){h.state='walk';pedRoute(h,clamp(Math.floor((h.x+HALF)/P),0,N-1),clamp(Math.floor((h.z+HALF)/P),0,N-1))}}
  else if(h.state==='stand'){sp=0}
  else{
    if(a.tx===undefined)pedRoute(h,clamp(Math.floor((h.x+HALF)/P),0,N-1),clamp(Math.floor((h.z+HALF)/P),0,N-1));
    if(a.wait>0){a.wait-=dt;if(a.wx!==undefined&&sig(a.wi,a.wj,a.wx,game.time)===0)a.wait=0;if(a.wait<=0)a.wx=undefined}
    else{const dx=a.tx-h.x,dz=a.tz-h.z,d=hyp(dx,dz);
      if(d<.7&&a.zone){pedTarget(h);if(Math.random()<.3)a.wait=rnd(1,5)}else if(d<.7){
        const k=CO[a.co];const X=Math.random()<.5,ni=a.bi+(X?k[0]:0),nj=a.bj+(X?0:k[1]);
        if(Math.random()<.4&&ni>=0&&nj>=0&&ni<N&&nj<N){a.wi=a.bi+(k[0]>0?1:0);a.wj=a.bj+(k[1]>0?1:0);a.wx=X?0:1;a.wait=12;a.bi=ni;a.bj=nj;a.co=CO.findIndex(c=>c[0]===(X?-k[0]:k[0])&&c[1]===(X?k[1]:-k[1]));pedTarget(h)}
        else{a.co=(a.co+a.dir+4)%4;pedTarget(h);if(Math.random()<.1)a.wait=rnd(1,4)}
      }else{tx=dx/d;tz=dz/d;sp=(h.spd||1.4)*(WX.rain>.06&&!h.keep?h.umb?1.12:1.75:1)}
      a.chk=(a.chk||0)+dt;if(a.chk>2.5){if(hyp(h.x-(a.lx||0),h.z-(a.lz||0))<.6&&a.wait<=0){a.dir*=-1;a.co=(a.co+a.dir+4)%4;pedTarget(h)}a.chk=0;a.lx=h.x;a.lz=h.z}
    }
    if(player.car&&Math.abs(player.car.vf)>9){const c=player.car,dx=h.x-c.x,dz=h.z-c.z,d=hyp(dx,dz);if(d<13&&(dx*c.vx+dz*c.vz)/(d||1)>6){h.state='flee';h.flee=2.2;a.fx=c.x;a.fz=c.z;a.jit=rnd(-.9,.9)}}
  }
  steer(h,tx,tz,sp,dt);
}
function steer(h,tx,tz,sp,dt){h.vx=lerp(h.vx,tx*sp,Math.min(1,dt*8));h.vz=lerp(h.vz,tz*sp,Math.min(1,dt*8));if(sp>.1)h.h=wrap(h.h+wrap(Math.atan2(tx,tz)-h.h)*Math.min(1,dt*8));moveHuman(h,dt);h.sp=hyp(h.vx,h.vz);h.ph+=h.sp*dt*lerp(2.7,1.75,smooth(2,6,h.sp))}
function combat(h,dt,tx_,tz_,see,pref,rate,dmgW,acc){
  const dx=tx_-h.x,dz=tz_-h.z,d=hyp(dx,dz)||1;let mx=0,mz=0,sp=0;
  if(!see||d>pref){const nv=navTo(h,tx_,tz_),nx_=nv[0]-h.x,nz_=nv[1]-h.z,nl=hyp(nx_,nz_)||1;mx=nx_/nl;mz=nz_/nl;sp=d>8?5.2:3;const a=h.ai;a.chk=(a.chk||0)+dt;if(a.chk>.8){if(hyp(h.x-(a.lx||0),h.z-(a.lz||0))<.9)a.side=1.1;a.chk=0;a.lx=h.x;a.lz=h.z;a.sd=a.sd||(Math.random()<.5?1:-1);if(Math.random()<.3)a.sd*=-1}
    if(a.side>0){a.side-=dt;const q=a.sd*1.35,c=Math.cos(q),s=Math.sin(q),nx=mx*c+mz*s,nz=-mx*s+mz*c;mx=nx;mz=nz}}
  else if(d<pref*.4){mx=-dx/d;mz=-dz/d;sp=1.6}
  steer(h,mx,mz,sp,dt);
  const shoot=see&&d<pref*2.2;h.aim=lerp(h.aim,shoot&&dmgW?1:0,Math.min(1,dt*8));h.pitch=0;
  if(see)h.h=wrap(h.h+wrap(Math.atan2(dx,dz)-h.h)*Math.min(1,dt*10));
  if(shoot&&dmgW){h.cd-=dt;if(h.cd<=0){h.cd=rnd(rate*.7,rate*1.4);const ty=focus.y+1.1,my=h.y+1.42,f=fwd(h.h),mx_=h.x+f[0]*.5,mz_=h.z+f[1]*.5,vx=focus.x-mx_,vy=ty-my,vz=focus.z-mz_,l=hyp(vx,vy,vz)||1;const mv=player.car?hyp(player.car.vx,player.car.vz):player.hum.sp;
    fireGun(dmgW,mx_,my,mz_,vx/l,vy/l,vz/l,h.kind,h,null,(acc||4)+mv*.5)}}
}
function updateHumans(dt){
  let ped=0;
  for(let k=humans.length-1;k>=0;k--){
    const h=humans[k];if(h===player.hum)continue;if(h.remote){MP.step(h,dt);continue}const d=pd(h);
    if(h.dead){h.hands=false;h.act=null;if(!h.onG||hyp(h.vx,h.vz)>.1){h.vx*=Math.exp(-3*dt);h.vz*=Math.exp(-3*dt);moveHuman(h,dt)}h.tilt=lerp(h.tilt,h.tiltT,Math.min(1,dt*9));h.sp=0;if(game.time-h.deadT>22||d>120)humans.splice(k,1);continue}
    if(h.kind==='ped')ped++;ambientEmote(h,dt);if(h.emote&&(h.sp||0)>.6)stopEmote(h);
    if(!h.keep&&(d>135||(h.kind==='cop'&&!player.stars&&d>50&&!onScreen(h.x,h.z,h.y)))){humans.splice(k,1);continue}
    if(h.cs&&h.cs.m==='f')continue;
    if(h.y<-1.3){h.dead=true;h.deadT=game.time;continue}
    if(h.kind!=='ped'&&h.kind!=='clerk'||!h.room)h.punch=Math.max(0,h.punch-dt*3);
    h.tilt=lerp(h.tilt,h.tiltT,Math.min(1,dt*9));
    if(h.down>0){h.down-=dt;const f=h.onG?4:.3;h.vx*=Math.exp(-f*dt);h.vz*=Math.exp(-f*dt);h.sp=0;h.aim=0;moveHuman(h,dt);if(h.down<=0){h.tiltT=0;h.gup=1.15}continue}
    if(h.gup>0){h.gup-=dt;if(h.fallS){h.sp=0;h.vx=h.vz=0;h.aim=0;moveHuman(h,dt);continue}}/* v185: nobody runs before they stand */
    if((h.fgt||h.fm||h.kind==='thug')&&FIGHT.npc(h,dt,d))continue;
    if(h.kind==='clerk')updateClerk(h,dt);
    else if(h.kind==='ped')updatePed(h,dt);
    else if(h.kind==='cop')updateCop(h,dt,d);
    else if(h.kind==='thug'){if(!h.alert&&d<(h.range||17)&&!player.car)h.alert=true;if(h.alert&&!h.warnd){h.warnd=true;for(const o of humans)if(o.kind==='thug'&&hyp(o.x-h.x,o.z-h.z)<22)o.alert=true}
      if(h.alert&&d<75){h.st=(h.st||0)-dt;if(h.st<=0){h.st=.35;h.seen=d<45&&los(h.x,h.y+1.5,h.z,focus.x,focus.y+1.2,focus.z)}combat(h,dt,focus.x,focus.z,h.seen,15,1.25,h.weapon,5)}else{h.sp=0;h.aim=0}}
    if(!player.car&&!player.seq&&!h.sit&&h.kind!=='clerk'&&d<.6&&d>.01){const n=(.6-d)/d;h.x+=(h.x-focus.x)*n;h.z+=(h.z-focus.z)*n}
  }
  game.spT=(game.spT||0)-dt;if(game.spT<=0&&ped<PEDS*(1-.6*Math.min(1,WX.rain*1.4)-(WX.fog>.5?.15:0))){game.spT=.12;spawnPed()}
  // car hits
  for(const c of cars){const v=hyp(c.vx,c.vz);if(v<2.6||c.sleep)continue;const s=Math.sin(c.h),k=Math.cos(c.h);
    for(const h of humans){if(h.hide||h.dead||h.down>1.6||h===player.hum&&player.seq||h.cs||h.rideC)continue;const dx=h.x-c.x,dz=h.z-c.z;if(dx*dx+dz*dz>14||h.y>c.y+1.3||h.y<c.y-1.5)continue;const a=dx*s+dz*k,b=dx*k-dz*s;if(Math.abs(a)>c.t.L/2+.36||Math.abs(b)>c.t.W/2+.34)continue;
      if((c.vx*dx+c.vz*dz)<0)continue;const by=c.driver===player?'player':'car';
      if(v>3.6){sfx('punch',h.x,h.z);hurtHuman(h,v*(h===player.hum?2.3:4.6),by,c.vx*.75+dx*.6,c.vz*.75+dz*.6,true);if(by==='player'){c.vx*=.96;c.vz*=.96;if(!h.dead&&h.kind!=='ped')crime(.4,h.x,h.z)}}}}
}
let PEDS=window.__MIN?16:window.__MT0==='1'?34:56,TRAFFIC=window.__MIN?9:window.__MT0==='1'?18:30;

