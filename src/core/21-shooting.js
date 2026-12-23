/* ---------- shooting ---------- */
function shootRay(ox,oy,oz,dx,dy,dz,max,noH,noC,from){
  let t=rayBoxes(ox,oy,oz,dx,dy,dz,max),type=t<max?'wall':null,obj=null;from=from||0;
  if(dy<-1e-4){const g=(.05-oy)/dy;if(g>0&&g<t){t=g;type='ground'}}
  for(const c of cars){if(c===noC)continue;const rx=ox-c.x,rz=oz-c.z;const q=rx*dx+rz*dz;if(q>6||(rx*rx+rz*rz)>(t+6)*(t+6))continue;
    const s=Math.sin(c.h),k=Math.cos(c.h),la=rx*s+rz*k,lb=rx*k-rz*s,da=dx*s+dz*k,db=dx*k-dz*s;let t0=from,t1=t,ok=true;
    for(const[o,d,h0,h1]of[[la,da,-c.t.L/2,c.t.L/2],[lb,db,-c.t.W/2,c.t.W/2],[oy-c.y,dy,.15,c.t.roof[1]+.05]]){if(Math.abs(d)<1e-9){if(o<h0||o>h1){ok=false;break}}else{let a=(h0-o)/d,b=(h1-o)/d;if(a>b){const w=a;a=b;b=w}if(a>t0)t0=a;if(b<t1)t1=b;if(t0>t1){ok=false;break}}}
    if(ok&&t0<t){t=t0;type='car';obj=c}}
  for(const h of humans){if(h===noH||h.hide||h.dead)continue;const rx=ox-h.x,rz=oz-h.z,a=dx*dx+dz*dz,b=rx*dx+rz*dz,c=rx*rx+rz*rz-.36*.36;if(a<1e-9)continue;const D=b*b-a*c;if(D<0)continue;const q=(-b-Math.sqrt(D))/a;if(q<from||q>=t)continue;const y=oy+dy*q-h.y,top=h.down>0?.6:1.82;if(y<0||y>top)continue;t=q;type='human';obj=h}
  if(heli.on){const rx=heli.x-ox,ry=heli.y-oy,rz=heli.z-oz,q=rx*dx+ry*dy+rz*dz;if(q>0&&q<t){const d2=(rx-dx*q)**2+(ry-dy*q)**2+(rz-dz*q)**2;if(d2<4.8){t=q;type='heli'}}}
  return{t,type,obj,x:ox+dx*t,y:oy+dy*t,z:oz+dz*t};
}
function fireGun(w,mx,my,mz,dx,dy,dz,by,noH,noC,acc){
  const W=WEP[w];sfx(w,mx,mz);if(noH)noH.recoil=1;puff(mx+dx*.5,my+dy*.5,mz+dz*.5,{l:.07,s:.75,ds:-3,r:1,gr:.85,b:.45});
  let hit=false;
  for(let k=0;k<W.rays;k++){
    const sp=W.spread*(acc||1);let x=dx+rnd(-sp,sp),y=dy+rnd(-sp,sp),z=dz+rnd(-sp,sp);const l=hyp(x,y,z);x/=l;y/=l;z/=l;
    const r=shootRay(mx,my,mz,x,y,z,W.range,noH,noC);if(W.rays<3||k%3===0)tracer(mx,my,mz,r.x,r.y,r.z);
    if(r.type==='human'){const head=r.y-r.obj.y>1.52&&r.obj.down<=0,mult=by==='player'?1:.2;hurtHuman(r.obj,W.dmg*(head?2.4:1)*mult,by,x*1.2,z*1.2,W.rays>3&&r.t<7);hitFx(r.x,r.y,r.z,3);hit=true}
    else if(r.type==='car'){hurtCar(r.obj,W.dmg*(by==='player'?.32:.09),by);spark(r.x,r.y,r.z,3);if(r.obj===player.car&&by!=='player')hurtPlayer(W.dmg*.12);if(by==='player'&&r.obj.cop&&r.obj.ai)crime(.35,r.x,r.z,true);hit=true}
    else if(r.type==='heli'){heli.hp-=W.dmg;spark(r.x,r.y,r.z,4);hit=true}
    else if(r.type==='wall'&&GLASS.hit(r.x,r.y,r.z,W.rays>3?.3:.52)){}
    else if(r.type)dust(r.x-x*.1,r.y-y*.1,r.z-z*.1,2);
  }
  return hit;
}
function camDir(){const p=Math.cos(camPitch);return[Math.sin(camYaw)*p,Math.sin(camPitch),Math.cos(camYaw)*p]}
function assistTarget(){let best=null,bs=.55;for(const h of humans){if(h===player.hum||h.dead||h.hide||(h.kind==='ped'&&!h.alert))continue;const d=pd(h);if(d>38)continue;const a=Math.abs(wrap(Math.atan2(h.x-focus.x,h.z-focus.z)-camYaw));if(a<bs&&los(focus.x,focus.y+1.5,focus.z,h.x,h.y+1.3,h.z)){bs=a;best=h}}return best}

