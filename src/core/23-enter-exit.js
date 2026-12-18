/* ---------- enter / exit ---------- */
function nearestCar(r){let best=null,bd=r;for(const c of cars){if(c.dead||c.remote||c.driver===player)continue;const s=Math.sin(c.h),k=Math.cos(c.h),dx=focus.x-c.x,dz=focus.z-c.z,a=Math.max(0,Math.abs(dx*s+dz*k)-c.t.L/2),b=Math.max(0,Math.abs(dx*k-dz*s)-c.t.W/2),d=hyp(a,b);if(d<bd&&Math.abs(c.y-focus.y)<1.6){bd=d;best=c}}return best}
function enterCar(c){
  const h=player.hum;if(h.down>0||h.hands)return;
  if(c.locked){toast('','הרכב הזה נעול',1.6);return}
  if(c.ai)eject(c);
  else if(!c.keep&&!c.mine&&c.cop)crime(.8,c.x,c.z);
  h.act=null;player.rl=0;c.siren=false;c.driver=player;c.mine=true;c.sleep=false;player.car=c;h.hide=true;h.sp=0;h.aim=0;sfx('door');camPitch=-.16;game.carT=2.5;
  if(AU.st===0)AU.st=1+Math.floor(Math.random()*3);toast('',c.t.n+' · '+STATIONS[AU.st],1.8);
}
function exitCar(force){
  const c=player.car,h=player.hum;if(!c)return;if(!force&&Math.abs(c.vf)>14){toast('','מהר מדי. האטו לפני היציאה',1.4);return}
  const s=Math.cos(c.h),k=-Math.sin(c.h),w=c.t.W/2+.55;let ok=false,x=c.x,z=c.z;
  for(const[a,b]of[[w,0],[-w,0],[0,-c.t.L/2-.8],[0,c.t.L/2+.8]]){const qx=c.x+s*a+Math.sin(c.h)*b,qz=c.z+k*a+Math.cos(c.h)*b,r=pushOut(qx,qz,.32,c.y);if(!r.hit){x=qx;z=qz;ok=true;break}}
  if(!ok){const r=pushOut(c.x+s*w,c.z+k*w,.32,c.y);x=r.x;z=r.z}
  c.driver=null;c.inT=c.inS=0;c.inH=false;player.car=null;Object.assign(h,{x,z,y:Math.max(groundY(x,z),c.y),vx:c.vx*.4,vz:c.vz*.4,vy:0,h:c.h,hide:false,tilt:0,tiltT:0,onG:false});sfx('door');syncFocus();
}
function syncFocus(){const o=player.veh?player.veh.p:(player.car||player.hum);focus.x=o.x;focus.y=o.y;focus.z=o.z}

