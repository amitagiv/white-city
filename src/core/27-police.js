/* ---------- police ---------- */
function updateCop(h,dt,d){
  if(!player.stars){if(!h.tx){h.kind='ped';h.state='walk';h.spd=1.4;h.weapon=null;h.aim=0;h.hp=80;h.ai={};h.wasCop=true}return}
  h.st=(h.st||0)-dt;if(h.st<=0){h.st=.3;h.seen=d<60&&los(h.x,h.y+1.6,h.z,focus.x,focus.y+1.3,focus.z);if(h.seen)sawPlayer()}
  const hc=h.home;if(hc&&!hc.dead&&!hc.gone&&!hc.driver&&d>38&&hc.ai&&hyp(hc.x-h.x,hc.z-h.z)<60){const q=hyp(hc.x-h.x,hc.z-h.z);if(q<3.2){hc.ai.crew++;const k=humans.indexOf(h);if(k>=0)humans.splice(k,1);return}const l=1/q;steer(h,(hc.x-h.x)*l,(hc.z-h.z)*l,5.2,dt);h.aim=0;return}
  const t=player.unseen<3||player.room&&player.unseen<12?focus:player.lastSeen,arrestMode=player.stars===1;
  combat(h,dt,t.x,t.z,h.seen,arrestMode?.9:player.room?3.5:player.stars>3?16:player.car&&player.stars<3&&Math.abs(player.car.vf)<2?2.2:10,player.stars>3?.5:.95,arrestMode?null:(player.stars>3?'smg':'pistol'),4.2);
  if(!player.car&&d<1.7&&player.stars<=2&&h.seen&&player.hum.down<=0){player.arrest+=dt*1.4;player.arrested=true}
  if(player.car&&d<3.1&&Math.abs(player.car.vf)<1.5&&player.stars<=3){player.arrest+=dt;player.arrested=true}
}
function sawPlayer(){player.unseen=Math.min(0,player.unseen);player.lastSeen.x=focus.x;player.lastSeen.z=focus.z}
function spawnCopCar(){
  for(let q=0;q<14;q++){const a=rnd(-PI,PI),r=rnd(60,115),i=clamp(Math.round((focus.x+Math.sin(a)*r+HALF)/P),0,N),j=clamp(Math.round((focus.z+Math.cos(a)*r+HALF)/P),0,N),d=pick(DIRS);if(!okN(i+d[0],j+d[1]))continue;
    const[nx,nz]=nodeP(i,j),u=rnd(12,50),x=nx+d[0]*u-d[1]*LANE,z=nz+d[1]*u+d[0]*LANE,dd=hyp(x-focus.x,z-focus.z);if(dd<55||dd>170||(dd<120&&onScreen(x,z))||cars.some(c=>hyp(c.x-x,c.z-z)<8))continue;
    const c=newCar(player.stars>=4&&Math.random()<.45?'swat':Math.random()<.4?'police2':'police',x,z,Math.atan2(d[0],d[1]));c.sleep=false;c.siren=true;c.ai={mode:'cop',crew:2,t:0};c.vx=d[0]*10;c.vz=d[1]*10;return}
}
function updateCopCar(c,dt){
  const a=c.ai,d=pd(c);
  if(!player.stars){c.siren=false;joinTraffic(c);return}
  a.t-=dt;if(a.t<=0){a.t=.3;a.see=d<75&&los(c.x,c.y+1.4,c.z,focus.x,focus.y+1.3,focus.z);if(a.see)sawPlayer()}
  if(c.rev>0){c.rev-=dt;c.inT=-.8;c.inS=c.revS;c.inH=false;return}
  const T=player.unseen<3?focus:player.lastSeen,td=hyp(T.x-c.x,T.z-c.z),slow=!player.car||Math.abs(player.car.vf)<3;
  if(a.crew<=0){c.inT=0;c.inS=0;c.inH=true;if(d>110&&!onScreen(c.x,c.z)){removeCar(c)}else if(!humans.some(h=>h.home===c&&!h.dead)){c.ai=null;c.siren=false}return}
  if(slow&&(d<15&&a.see||player.room&&d<26&&player.unseen<10)){c.inT=Math.abs(c.vf)>1?-Math.sign(c.vf):0;c.inS=0;c.inH=true;if(Math.abs(c.vf)<3){for(const s of[1,-1]){if(a.crew<=0)break;const x=c.x+Math.cos(c.h)*s*1.6,z=c.z-Math.sin(c.h)*s*1.6,r=pushOut(x,z,.32,c.y),n_=newHuman(r.x,r.z,{kind:'cop',hp:c.id==='swat'?130:80,weapon:player.stars>3?'smg':'pistol',look:COPLOOK(),home:c,h:c.h,alert:true});if(!r.hit)GET.leave(n_,c,s);a.crew--}c.doorT=1;c.autoClose=1.5;sfx('door',c.x,c.z)}return}
  let tx=T.x,tz=T.z,want=c.t.max*.72;
  const clear=td<55&&los(c.x,c.y+.8,c.z,T.x,.95,T.z);
  if(clear){if(player.car&&player.unseen<2&&d>8){tx+=player.car.vx*.5;tz+=player.car.vz*.5}want=player.car?Math.max(12,Math.abs(player.car.vf)+10):Math.min(want,4+td*.6);a.node=null}
  else{
    if(!a.node){let b=null,bd=1e9;const f=fwd(c.h);for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){const[nx,nz]=nodeP(i,j),q=hyp(nx-c.x,nz-c.z);if(q>90)continue;const s=q-((nx-c.x)*f[0]+(nz-c.z)*f[1])/(q||1)*14+hyp(nx-T.x,nz-T.z)*.5+(los(c.x,1,c.z,nx,1,nz)?0:120);if(s<bd){bd=s;b=[i,j]}}a.node=b||[clamp(Math.round((c.x+HALF)/P),0,N),clamp(Math.round((c.z+HALF)/P),0,N)]}
    const[nx,nz]=nodeP(a.node[0],a.node[1]),q=hyp(nx-c.x,nz-c.z);
    if(q<9){let b=a.node,bd=1e9;for(const k of DIRS){const i=a.node[0]+k[0],j=a.node[1]+k[1];if(!okN(i,j))continue;const[mx,mz]=nodeP(i,j),s=Math.abs(mx-T.x)+Math.abs(mz-T.z)+(a.prevN&&a.prevN[0]===i&&a.prevN[1]===j?25:0);if(s<bd){bd=s;b=[i,j]}}a.prevN=a.node;a.node=b}
    const[mx,mz]=nodeP(a.node[0],a.node[1]);tx=mx;tz=mz;const an=Math.abs(wrap(Math.atan2(mx-c.x,mz-c.z)-c.h));want=an>.5?10:Math.min(want,9+hyp(mx-c.x,mz-c.z)*.42);
  }
  const an=follow(c,tx,tz,want,dt);if(Math.abs(an)>1.1&&c.vf>9)c.inH=true;
  if(Math.abs(c.vf)<.9)c.stuck+=dt;else c.stuck=0;if(c.stuck>1.5){c.rev=1.2;c.revS=c.inS>0?-1:1;c.stuck=0;a.node=null;a.fails=(a.fails||0)+1}
  if((a.fails>4&&d>45&&!onScreen(c.x,c.z))||d>230)removeCar(c);
}
/* helicopter */

/*@include src/dmg.js*/
const heli={on:false,x:0,y:30,z:0,h:0,hp:260,t:0,cd:2,rest:0,g:new THREE.Group()};
{const b=new THREE.Mesh(merge([{g:new THREE.SphereGeometry(1.25,14,10),m:TR(0,0,.3,0,0,0,.9,.95,1.5),c:C('#1f4a86')},{g:new THREE.BoxGeometry(.4,.45,4.2),m:T_(0,.25,-3),c:C('#f2f4f6')},{g:new THREE.BoxGeometry(.12,1.3,.7),m:T_(0,.8,-4.9),c:C('#1f4a86')},{g:new THREE.SphereGeometry(1.1,12,8),m:TR(0,.05,1.1,0,0,0,.85,.75,1),c:C('#16242c')},{g:new THREE.BoxGeometry(.1,.1,3),m:T_(.9,-1.35,.2),c:C('#23282b')},{g:new THREE.BoxGeometry(.1,.1,3),m:T_(-.9,-1.35,.2),c:C('#23282b')}]),trimMat);b.castShadow=true;heli.r=new THREE.Mesh(new THREE.BoxGeometry(9,.06,.3),new THREE.MeshBasicMaterial({color:0x14181a}));heli.r.position.y=1.4;heli.spot=new THREE.Mesh(poolG.clone().translate(0,0,-2.2),new THREE.MeshBasicMaterial({map:softTex,color:0xffffff,transparent:true,opacity:.35,blending:THREE.AdditiveBlending,depthWrite:false}));heli.g.add(b,heli.r);heli.g.visible=heli.spot.visible=false;scene.add(heli.g,heli.spot)}
function updateHeli(dt){
  if(!heli.nm&&typeof VEH!=='undefined'&&VEH.heliModel){heli.nm=VEH.heliModel();for(const ch of heli.g.children)ch.visible=false;heli.nm.G.position.y=-1.45;heli.g.add(heli.nm.G);heli.r=heli.nm.mr}
  if(!heli.on){heli.rest-=dt;if(player.stars>=3&&heli.rest<=0){heli.on=true;heli.hp=260;heli.t=0;heli.x=focus.x+rnd(-1,1)*140;heli.z=focus.z+140;heli.y=45}heli.g.visible=heli.spot.visible=false;if(!heli.on)return}
  heli.t+=dt;heli.g.visible=true;const leave=player.stars<3||heli.t>70;
  const a=game.time*.35,tx=leave?focus.x+400:focus.x+Math.sin(a)*16,tz=leave?focus.z+200:focus.z+Math.cos(a)*16;const dx=tx-heli.x,dz=tz-heli.z,d=hyp(dx,dz)||1,sp=Math.min(27,d*1.1);heli.x+=dx/d*sp*dt;heli.z+=dz/d*sp*dt;
  heli.y=lerp(heli.y,rayBoxes(heli.x,160,heli.z,0,-1,0,160)<128?100:32,dt*.9);heli.h=wrap(heli.h+wrap(Math.atan2(focus.x-heli.x,focus.z-heli.z)-heli.h)*Math.min(1,dt*2));
  heli.g.position.set(heli.x,heli.y,heli.z);heli.g.rotation.set(clamp(sp*.012,0,.3),heli.h,0,'YXZ');heli.r.rotation.y+=dt*40;
  const see=!leave&&hyp(heli.x-focus.x,heli.z-focus.z)<60&&los(heli.x,heli.y-1.5,heli.z,focus.x,focus.y+1.5,focus.z);
  heli.spot.visible=see;heli.spot.position.set(focus.x,groundY(focus.x,focus.z)+.1,focus.z);
  if(see){sawPlayer();heli.cd-=dt;if(heli.cd<=0&&player.stars>=4){heli.cd=rnd(.9,1.8);const vx=focus.x-heli.x,vy=focus.y+1-heli.y+1.5,vz=focus.z-heli.z,l=hyp(vx,vy,vz);fireGun('smg',heli.x+vx/l*3,heli.y-1.5+vy/l*3,heli.z+vz/l*3,vx/l,vy/l,vz/l,'cop',null,null,2.2)}}
  if(heli.hp<=0){sfx('boom',heli.x,heli.z);for(let i=0;i<40;i++)fire(heli.x+rnd(-2,2),heli.y+rnd(-2,2),heli.z+rnd(-2,2),3);heli.on=false;heli.rest=60;crime(4,focus.x,focus.z,true)}
  else if(leave&&d<40||heli.t>75){heli.on=false;heli.rest=30}
}
function updateWanted(dt){
  if(!player.arrested)player.arrest=Math.max(0,player.arrest-dt*1.5);player.arrested=false;
  if(player.arrest>1.5){player.arrest=0;endLife('מעצר','police');return}
  if(!player.stars)return;
  player.unseen+=dt;const need=9+player.stars*2;
  if(player.unseen>need){player.unseen=3;player.stars--;player.heat=HEAT[player.stars];if(!player.stars){clearStars();toast('','התחמקתם מהמשטרה',2.4)}}
  game.copT=(game.copT||0)-dt;if(game.copT<=0){game.copT=3.2;const n=cars.filter(c=>c.cop&&c.ai&&c.ai.mode==='cop').length;if(n<[0,1,2,3,5,6][player.stars])spawnCopCar()}
}

