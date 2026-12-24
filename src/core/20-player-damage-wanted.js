/* ---------- player damage / wanted ---------- */
const HEAT=[0,1,4,9,16,26];
function crime(a,x,z,force){
  if(game.mode!=='play'||ADM.noWanted)return;
  let witness=!!force;if(!witness)for(const h of humans)if(h!==player.hum&&!h.dead&&!h.hide&&h.kind!=='thug'&&hyp(h.x-x,h.z-z)<32){witness=true;break}
  if(!witness)return;
  player.heat=Math.min(34,Math.max(player.heat,HEAT[player.stars])+a);
  let s=0;for(let k=1;k<=5;k++)if(player.heat>=HEAT[k])s=k;
  if(s>player.stars){setStars(s)}
  if(player.stars){player.unseen=Math.min(0,player.unseen);player.lastSeen.x=focus.x;player.lastSeen.z=focus.z}
}
function setStars(s){const fresh=!player.stars;if(s>player.stars)sfx('star');player.stars=s;player.heat=s?Math.max(player.heat,HEAT[s]):0;if(fresh)game.copT=.5;if(s){player.unseen=fresh?-9:Math.min(0,player.unseen);player.lastSeen.x=focus.x;player.lastSeen.z=focus.z}}
function clearStars(){player.stars=0;player.heat=0;player.unseen=0;player.arrest=0}
function hurtPlayer(d){
  if(game.mode!=='play'||player.inv>0||d<=0||ADM.god)return;
  if(player.armor>0){const a=Math.min(player.armor,d*.7);player.armor-=a;d-=a}
  player.hum.flinch=Math.min(1,player.hum.flinch+.5);player.hp-=d;player.hurt=Math.min(1,player.hurt+.15+d/60);
  if(player.hp<=0){player.hp=0;endLife('אשפוז','hospital')}
}
function drown(){player.armor=0;hurtPlayer(999)}
function endLife(title,where){
  if(game.mode!=='play')return;
  cancelSeq();player.rl=0;game.mode='dead';game.fadeT=0;player.hum.act=null;game.deadTitle=title;game.deadWhere=where;const h=player.hum;
  if(where==='hospital'&&!player.car){h.tiltT=-PI/2;h.down=99}
  else if(!player.car){h.hands=true}
  sfx('fail');if(mission)failMission(where==='hospital'?'הגעתם לבית החולים':'נעצרתם');if(taxi)endTaxi(false,'');
}
function respawn(){if(player.veh){const V=player.veh;player.veh=null;V.driver=false;V.m.pil.visible=false;player.hum.hide=false;VEH.fpOff(V)}
  const s=SPOT[game.deadWhere],h=player.hum;if(player.car){player.car.driver=null;player.car.inT=player.car.inS=0;player.car=null}
  const fee=game.deadWhere==='police'?Math.min(400,Math.floor(player.money*.12)):Math.min(250,Math.floor(player.money*.08));player.money-=fee;
  Object.assign(h,{x:s.x,z:s.z,y:groundY(s.x,s.z),vx:0,vy:0,vz:0,h:0,tilt:0,tiltT:0,down:0,hide:false,hands:false,sp:0,aim:0,dead:false,onG:true,swim:false,act:null,pose:null});player.seq=null;player.rl=0;player.arrest=0;
  player.hp=100;player.inv=3;player.hurt=0;clearStars();camYaw=0;camPitch=-.15;
  for(const c of cars.slice())if(c.cop&&!c.keep)removeCar(c);for(let k=humans.length-1;k>=0;k--)if(humans[k].kind==='cop')humans.splice(k,1);
  game.hour=(game.hour+3)%24;game.mode='play';syncFocus();if(fee)toast(game.deadWhere==='police'?'שוחררתם':'בריאים שוב','שילמתם ₪'+fee);save();
}
function hurtHuman(h,d,by,ix,iz,launch,fist){
  if(h===player.hum){if(player.car)return;hurtPlayer(launch?d*.55:d);if(launch&&player.hp>0&&d>14){h.down=1.3;h.vx=ix;h.vz=iz;h.vy=3;h.onG=false;h.tiltT=-PI/2}return}
  if(h.dead)return;
  h.hp-=d;if(!fist)hitFx(h.x,h.y+1.1,h.z,4);h.sit=null;h.flinch=1;h.act=null;
  if(launch){h.vx=ix;h.vz=iz;h.vy=Math.min(6,1.5+hyp(ix,iz)*.3);h.onG=false;h.down=Math.max(h.down,2.6);h.tiltT=-PI/2;h.y+=.05}
  else{h.vx+=ix||0;h.vz+=iz||0}
  if(h.kind==='cop'||h.kind==='thug')h.alert=true;
  if(h.hp<=0){h.dead=true;h.deadT=game.time;h.down=99;h.tiltT=ix*Math.sin(h.h)+iz*Math.cos(h.h)>0?PI/2:-PI/2;h.aim=0;
    if(by==='player'){crime(h.kind==='cop'?3:h.kind==='thug'?.5:1.3,h.x,h.z,h.kind==='cop');if(h.kind!=='thug'||true)dropPickup('cash',h.x,h.z,h.kind==='thug'?Math.floor(rnd(40,90)):Math.floor(rnd(8,45)));if(h.kind==='cop'||h.kind==='thug'){if(Math.random()<.5)dropPickup('pistol',h.x+.6,h.z+.4,10)}}
  }else if(fist&&by==='player'&&(h.fgt||FIGHT.rouse(h))){crime(h.kind==='cop'?1.4:h.kind==='thug'?0:.25,h.x,h.z,h.kind==='cop')}
  else if(h.kind==='ped'){h.state='flee';h.flee=10;h.ai.fx=focus.x;h.ai.fz=focus.z;if(by==='player')crime(.45,h.x,h.z)}
  else if(h.kind==='cop'&&by==='player')crime(1.4,h.x,h.z,true);
  else if(h.kind==='clerk'){h.hands=false;h.state='cower';h.cow=20;if(by==='player')crime(.8,h.x,h.z,true)}
  if(by==='player')panic(h.x,h.z,16);
}
function panic(x,z,r){for(const h of humans)if(h.kind==='clerk'&&!h.dead&&!h.hands&&!(h.room&&h.room.rob)&&hyp(h.x-x,h.z-z)<Math.min(r,14)){h.state='cower';h.cow=8}else if(h.kind==='ped'&&!h.dead&&!h.fgt&&h!==player.hum&&hyp(h.x-x,h.z-z)<r){h.sit=null;h.state='flee';h.flee=rnd(5,9);h.ai.fx=x;h.ai.fz=z}for(const c of cars)if(c.ai&&c.ai.mode==='traffic'&&!c.cop&&hyp(c.x-x,c.z-z)<r*.9)c.ai.panic=rnd(6,10)}

