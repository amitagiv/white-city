/* ---------- traffic ---------- */
const DIRS=[[1,0],[-1,0],[0,1],[0,-1]],okN=(i,j)=>i>=0&&j>=0&&i<=N&&j<=N;
const nodeP=(i,j)=>[roadC(i),roadC(j)];
function beginEdge(c,i,j,d,nd){
  const a=c.ai;a.i=i+d[0];a.j=j+d[1];a.d=d;const opts=DIRS.filter(q=>okN(a.i+q[0],a.j+q[1])&&!(q[0]===-d[0]&&q[1]===-d[1]));
  a.nd=nd||(Math.random()<.6&&opts.find(q=>q[0]===d[0]&&q[1]===d[1]))||pick(opts);
  const[bx,bz]=nodeP(a.i,a.j),rx=-d[1]*LANE,rz=d[0]*LANE,n=a.nd,qx=-n[1]*LANE,qz=n[0]*LANE;
  const E={x:bx-d[0]*11.5+rx,z:bz-d[1]*11.5+rz,k:'stop'},S={x:bx+n[0]*11.5+qx,z:bz+n[1]*11.5+qz,k:'end'};a.path.push(E);
  if(n[0]!==d[0]||n[1]!==d[1]){const cx=bx+rx+qx,cz=bz+rz+qz;for(const t of[.25,.5,.75]){const u=1-t;a.path.push({x:u*u*E.x+2*u*t*cx+t*t*S.x,z:u*u*E.z+2*u*t*cz+t*t*S.z,k:'turn'})}S.turn=true}
  a.path.push(S);
}
function makeTraffic(c,i,j,d){c.ai={mode:'traffic',path:[],prev:{x:c.x,z:c.z},panic:0,rude:0,v:rnd(9.5,12.5)};beginEdge(c,i,j,d)}
function joinTraffic(c){
  let best=null,bs=1e9;const f=fwd(c.h);const i0=clamp(Math.round((c.x+HALF)/P),0,N),j0=clamp(Math.round((c.z+HALF)/P),0,N),ix=clamp(Math.floor((c.x+HALF)/P),0,N-1),jz=clamp(Math.floor((c.z+HALF)/P),0,N-1);
  const ex=Math.abs(c.x-roadC(i0)),ez=Math.abs(c.z-roadC(j0));
  for(const[i,j,d,e]of[[i0,jz,[0,1],ex],[i0,jz+1,[0,-1],ex],[ix,j0,[1,0],ez],[ix+1,j0,[-1,0],ez]]){const s=e-(f[0]*d[0]+f[1]*d[1])*8;if(s<bs){bs=s;best=[i,j,d]}}
  makeTraffic(c,...best);
}
/*@include src/bus.js*/
function spawnTraffic(){
  for(let q=0;q<10;q++){
    const a=rnd(-PI,PI),r=rnd(60,170),i=clamp(Math.round((focus.x+Math.sin(a)*r+HALF)/P),0,N),j=clamp(Math.round((focus.z+Math.cos(a)*r+HALF)/P),0,N),d=pick(DIRS);if(!okN(i+d[0],j+d[1]))continue;
    const[nx,nz]=nodeP(i,j),u=rnd(13,44),x=nx+d[0]*u-d[1]*LANE,z=nz+d[1]*u+d[0]*LANE,dd=hyp(x-focus.x,z-focus.z);if(dd<50||dd>190||(dd<105&&onScreen(x,z)))continue;
    if(cars.some(c=>hyp(c.x-x,c.z-z)<11))continue;
    const id=trafficPick();if(!CT[id].geo&&game.warm){carGeos(id);return}
    const c=newCar(id,x,z,Math.atan2(d[0],d[1]),id==='van'?{col:'#f2c230'}:id==='truck'?{col:pick(TRUCKCOL)}:{});if(id==='bus')dressBus(c,Math.floor(Math.random()*BUSOPS.length));if(id==='truck')dressTruck(c);c.sleep=false;c.vx=d[0]*8;c.vz=d[1]*8;c.traffic=true;makeTraffic(c,i,j,d);return;
  }
}
function follow(c,tx,tz,want,dt){const an=wrap(Math.atan2(tx-c.x,tz-c.z)-c.h);c.inS=clamp(-an*2.4,-1,1);const e=want-c.vf;c.inT=e>0?clamp(e*.45,0,1):e<-.3?clamp(e*.7,-1,0):0;if(want<.3&&Math.abs(c.vf)<1.5){c.inT=0;c.vx*=Math.exp(-6*dt);c.vz*=Math.exp(-6*dt);}c.inH=false;return an}
function ahead(c,range,ignoreH){
  let best=1e9;const s=Math.sin(c.h),k=Math.cos(c.h);
  for(const o of cars){if(o===c)continue;const dx=o.x-c.x,dz=o.z-c.z;if(Math.abs(dx)>range+4||Math.abs(dz)>range+4)continue;const a=dx*s+dz*k,b=Math.abs(dx*k-dz*s);if(a<.5||a>range+3)continue;const al=Math.abs(Math.cos(o.h-c.h)),ext=al*o.t.W/2+(1-al)*o.t.L*.42,ln=al*o.t.L/2+(1-al)*o.t.W/2;if(b<c.t.W/2+ext+.1)best=Math.min(best,a-c.t.L/2-ln)}
  if(!ignoreH)for(const h of humans){if(h.hide||h.dead||h.rideC)continue;const dx=h.x-c.x,dz=h.z-c.z;if(Math.abs(dx)>range||Math.abs(dz)>range)continue;const a=dx*s+dz*k,b=Math.abs(dx*k-dz*s);if(a>0&&a<range&&b<c.t.W/2+.7)best=Math.min(best,a-c.t.L/2-.8)}
  return best;
}
function updateTrafficCar(c,dt){
  const a=c.ai;if(a.panic>0)a.panic-=dt;if(a.rude>0)a.rude-=dt;
  if(c.rev>0){c.rev-=dt;c.inT=-.6;c.inS=(c.revS||.6);c.inH=false;return}
  let L=0,t=0,dx=0,dz=0,g=0;
  while(g++<8){const p=a.path[0];dx=p.x-a.prev.x;dz=p.z-a.prev.z;L=hyp(dx,dz)||.01;dx/=L;dz/=L;t=(c.x-a.prev.x)*dx+(c.z-a.prev.z)*dz;if(t>=L-.5||(p.k!=='stop'&&hyp(p.x-c.x,p.z-c.z)<1.6)){a.prev=a.path.shift();if(a.prev.k==='end')beginEdge(c,a.i,a.j,a.nd)}else break}
  const p=a.path[0];t=clamp(t,0,L);let la=3.6+Math.abs(c.vf)*.35,ax=a.prev.x+dx*t,az=a.prev.z+dz*t,rem=L-t;
  if(la<=rem){ax+=dx*la;az+=dz*la}else{la-=rem;let q=p,n=1;while(n<a.path.length){const w=a.path[n],ex=w.x-q.x,ez=w.z-q.z,el=hyp(ex,ez)||.01;if(la<=el){ax=q.x+ex/el*la;az=q.z+ez/el*la;la=0;break}la-=el;q=w;n++}if(la>0){ax=q.x;az=q.z}}
  let want=a.panic>0?19:a.v*WX.road();const turning=a.nd[0]!==a.d[0]||a.nd[1]!==a.d[1];
  if(p.k==='stop'){const ds=L-t;if(turning)want=Math.min(want,Math.sqrt(36+2*5*Math.max(0,ds)));
    const sg=sig(a.i,a.j,a.d[0]!==0?1:0,game.time);if(!(a.panic>0)&&(sg===0&&ds>.9||(sg===1&&ds>7)))want=Math.min(want,Math.sqrt(2*3.6*Math.max(0,ds-2)))}
  else if(p.k==='turn'||p.turn)want=Math.min(want,a.panic>0?9:6.2);
  if(!(a.rude>0)){const gap=ahead(c,6+Math.abs(c.vf)*1.5,a.panic>0);if(gap<60)want=Math.min(want,Math.sqrt(2*5.5*Math.max(0,gap-1.6)));if(gap<3&&player.car&&pd(c)<14&&Math.random()<dt*.25)sfx('horn',c.x,c.z)}
  follow(c,ax,az,want,dt);
  if(want>1.5&&Math.abs(c.vf)<.5)c.stuck+=dt;else if(want<.6&&Math.abs(c.vf)<.6){c.wait=(c.wait||0)+dt;if(c.wait>24&&p.k!=='stop'){a.rude=2.5;c.wait=0}}else{c.stuck=Math.max(0,c.stuck-dt*2);c.wait=0}
  if(c.stuck>3.5&&!c.didRude){a.rude=2;c.didRude=true}
  if(c.stuck>6){c.rev=1.4;c.revS=rnd(-.8,.8);c.stuck=2;c.didRude=false}
  if(c.cop&&player.stars&&pd(c)<75){c.ai={mode:'cop',crew:2,t:0};c.siren=true}
}

