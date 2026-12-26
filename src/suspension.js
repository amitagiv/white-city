// v179: real suspension. Every car near you stands on four separate springs (SUSP, window.__SUSP): each wheel follows the ground under itself (kerbs, speed bumps,
//  potholes, stones off the road), pushes the body up through a spring and a damper, and the body has its own weight: it lags, dives under braking, squats, leans out of
//  bends, rocks after a hit and hangs on its springs in the air. Numbers per metre and second like a real car: 1.1-2 Hz springs, damping .3-.45, 8-11 cm of travel, then a
//  hard rubber stop.  Damage: a spring that runs into its stop hard (a jump, a kerb at speed) or a crash next to a wheel breaks that corner (c.su.hp 1 -> 0): the car sags
//  there, bounces, pulls to that side, grips less, scrapes the road; what the springs swallow does not hurt the car, what they cannot goes into its health; a nose that dives under
//  braking takes the dent higher up on the car and slides under the other one. Far cars keep the old cheap lean. repaint / garage = new struts (fix).
const SUSP=(()=>{const LO=!!(window.__LITE||window.__MOB),RN2=(LO?34:70)**2,HCG=.5,TR_=new Map();
  // spring data of a type: w2 = (2 pi f)^2, travel to the stop, anti-roll factor
  const spec=t=>{let q=TR_.get(t);if(q)return q;const hv=t.m>2.4,sp=t.max>50,off=t.wr>.385&&!hv,f=hv?1.15:sp?1.95:off?1.3:1.5,w=2*Math.PI*f;q={w2:w*w,dz:2*w,T:hv?.1:sp?.06:off?.12:.085,ar:sp?2.2:off?1.35:1.7,hx:t.W*.42,hz:t.wb/2,hv};q.rp=q.hz*q.hz*.95;q.rr=q.hx*q.hx*1.05;TR_.set(t,q);return q};
  const mk=c=>c.su={Y:c.y,VY:0,P:0,VP:0,R:0,VR:0,G:[c.y,c.y,c.y,c.y],w:[0,0,0,0],hp:[1,1,1,1],av:1,stop:[0,0,0,0],vf:c.vf||0,py:c.y,pp:c.pitch||0,on:0,z:0,sc:0};
  // small unevenness: potholes (eycracks.js fills __EYPOT) and stones / ruts off the paving
  const PG=new Map();let PN=0;const rough=(x,z,v)=>{const L=window.__EYPOT;if(L&&L.length!==PN){PN=L.length;PG.clear();for(const q of L){const k=Math.floor(q[0]/6)*100003+Math.floor(q[1]/6);if(!PG.has(k))PG.set(k,[]);PG.get(k).push(q)}}
    let h=0;if(PN){const a=Math.floor(x/6),b=Math.floor(z/6);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const l=PG.get((a+i)*100003+b+j);if(l)for(const q of l){const d=Math.hypot(q[0]-x,q[1]-z)/q[2];if(d<1)h-=q[3]*(1-d*d)}}}
    if(window.__PAVE&&window.__EYGY&&!INTON&&!(__PAVE(x,z)&3))h+=(Math.sin(x*2.3+z*1.1)*Math.sin(z*2.9-x*.7)+Math.sin(x*5.1-z*4.3)*.5)*.016;return h};
  const damage=(c,i,a)=>{const S=c.su;if(!S||a<=0||ADM.god&&c===player.car)return;const o=S.hp[i];S.hp[i]=Math.max(0,o-a);S.av=(S.hp[0]+S.hp[1]+S.hp[2]+S.hp[3])/4;if(o>.45&&S.hp[i]<=.45){const p=at(c,i);sfx('crash',p[0],p[1]);spark(p[0],c.y+.3,p[1],9);if(c.driver===player)toast('המתלה נשבר',i<2?'הרכב מושך הצידה · צבע/מוסך מתקן':'הרכב יושב נמוך מאחור · צבע/מוסך מתקן',3)}};
  const at=(c,i)=>{const s=Math.sin(c.h),k=Math.cos(c.h),q=spec(c.t),x=i&1?-q.hx:q.hx,z=i<2?q.hz:-q.hz;return[c.x+x*k+z*s,c.z-x*s+z*k]};
  function step(c,dt,on){const t=c.t,q=spec(t),S=c.su||mk(c),dx=c.x-focus.x,dz=c.z-focus.z,near=dx*dx+dz*dz<RN2;
    if(!near||c.dead){S.on=0;const e=Math.min(1,dt*6);c.roll=lerp(c.roll,clamp(c.yaw*c.vf*.0055,-.09,.09),e);c.dive=lerp(c.dive||0,clamp(-c.throttle*.025,-.03,.03),e);c.hv=lerp(c.hv||0,c.dead?-.05:0,e);S.w[0]=S.w[1]=S.w[2]=S.w[3]=0;return}
    if(!S.on||Math.abs(c.y-S.py)>1.2){S.on=1;S.Y=c.y+(c.hv||0);S.VY=0;S.P=(c.pitch||0)+(c.dive||0);S.R=c.roll||0;if(c.onG){const a=at(c,0),b=at(c,1);S.R=clamp((carFloor(a[0],a[1],c.y)-carFloor(b[0],b[1],c.y))/(2*q.hx),-.1,.1)}S.VP=S.VR=0;for(let i=0;i<4;i++)S.G[i]=c.y-Math.sin(c.pitch||0)*(i<2?q.hz:-q.hz);S.vf=c.vf}
    const v=Math.abs(c.vf),sp=Math.sin(c.pitch),al=clamp((c.vf-S.vf)/Math.max(dt,.004),-12,9);S.vf=c.vf;const la=clamp(c.yaw*c.vf,-11,11),n=dt>.017?2:1,h=dt/n,G=S.G,W=S.w;
    const T=[0,0,0,0];for(let i=0;i<4;i++){const z=i<2?q.hz:-q.hz,pl=c.y-sp*z;if(c.onG){const p=at(c,i);T[i]=pl+clamp(carFloor(p[0],p[1],c.y)+(v>.5?rough(p[0],p[1],v):0)-pl,-.17,.17)}else T[i]=pl-q.T*.8}
    for(let k=0;k<n;k++){let F=0,MP=0,MR=0;const e=Math.min(1,h*(16+v*2.2));for(let i=0;i<4;i++){const x=i&1?-q.hx:q.hx,z=i<2?q.hz:-q.hz,g0=G[i];G[i]+=(T[i]-G[i])*e;const gv=clamp((G[i]-g0)/h,-5,5),H=S.hp[i];
        const ci=G[i]-(S.Y-S.P*z+S.R*x)-.17*(1-H),cv=gv-(S.VY-S.VP*z+S.VR*x);let f=0;
        if(c.onG){f=q.w2*(.4+.6*H)*ci+q.dz*(cv>0?.26:.42)*(.22+.78*H)*cv;
          if(ci>q.T){f+=q.w2*9*(ci-q.T)+q.dz*1.1*Math.max(0,cv);if(!S.stop[i]&&cv>.9){S.stop[i]=1;bottom(c,i,cv,v)}}else{if(ci<q.T*.6)S.stop[i]=0;if(ci<-q.T)f+=q.w2*5*(ci+q.T)}}
        f=clamp(f,-60,160)*.25;F+=f;MP-=z*f;MR+=x*f;W[i]=G[i]}
      if(!c.onG){S.VY+=(c.vy-S.VY)*Math.min(1,h*14);S.VP+=((c.pitch-S.P)*30-S.VP*8)*h;S.VR+=(-S.R*20-S.VR*6)*h}
      else{S.VY+=F*h;S.VP+=(MP/q.rp-al*HCG*.8/q.rp)*h;S.VR+=((MR-(q.ar-1)*q.w2*q.hx*q.hx*S.R)/q.rr+la*HCG/q.rr)*h}
      S.VY=clamp(S.VY,-14,9);S.VP=clamp(S.VP,-3,3);S.VR=clamp(S.VR,-3,3);S.Y+=S.VY*h;S.P+=S.VP*h;S.R+=S.VR*h}
    // back to what the drawing needs: the body against the wheels' plane, each wheel against the same plane
    let z=S.Y-c.y;if(z<-.16){S.Y=c.y-.16;z=-.16;if(S.VY<0)S.VY*=.2}else if(z>.14){S.Y=c.y+.14;z=.14}
    let p=S.P-c.pitch;if(Math.abs(p)>.11){p=clamp(p,-.11,.11);S.P=c.pitch+p;S.VP*=.5}if(Math.abs(S.R)>.13){S.R=clamp(S.R,-.13,.13);S.VR*=.5}
    c.hv=z;c.dive=p;c.roll=S.R;S.py=c.y;for(let i=0;i<4;i++)W[i]=clamp(G[i]-(c.y-sp*(i<2?q.hz:-q.hz)),-.15,.15);
    // a broken corner: the car pulls to it, grips less and drags its belly
    if(S.av<.97&&c.onG&&v>1.5){c.h=wrap(c.h+((S.hp[1]-S.hp[0])*.5+(S.hp[3]-S.hp[2])*.12)*Math.min(1,v/14)*.22*dt*Math.sign(-c.vf||1)*-1);
      if(v>6&&(S.sc-=dt)<0){S.sc=.05+Math.random()*.12;for(let i=0;i<4;i++)if(S.hp[i]<.35&&Math.random()<.5){const a=at(c,i);spark(a[0],c.y+.1,a[1],2)}}}}
  // a spring at the end of its travel: cv = how fast it still moved
  function bottom(c,i,cv,v){const p=at(c,i),mine=c.driver===player;if(cv>1.3&&mine){shake=Math.max(shake,Math.min(.4,cv*.05));if(cv>1.8)sfx('bump',p[0],p[1])}if(cv>3.8)damage(c,i,Math.min(.6,(cv-3.8)*.09))}
  // landing after a jump: true = the springs take it (what is too much for them hurts the car)
  function land(c,imp){const S=c.su;if(!S||!S.on)return false;S.VY=-imp;const e=Math.max(0,imp-5.5-S.av*4);for(let i=0;i<4;i++)damage(c,i,Math.max(0,imp-6)*.045*(.7+.6*Math.random())*(c.pitch*(i<2?1:-1)>.08?1.5:1));if(e>0)hurtCar(c,e*2);return true}
  // a crash: the body rocks on its springs, a hit beside a wheel breaks its strut. n = push direction (world), dv = speed lost, dep = dent depth
  function crash(c,px,pz,nx,nz,dv,dep){const S=c.su;if(!S||!S.on)return;const s=Math.sin(c.h),k=Math.cos(c.h),ux=nx*k-nz*s,uz=nx*s+nz*k,q=spec(c.t),m=Math.min(dv,14);S.VP-=uz*m*.085;S.VR-=ux*m*.1;S.VY+=m*.035;
    if(dep>.05){const lx=(px-c.x)*k-(pz-c.z)*s,lz=(px-c.x)*s+(pz-c.z)*k;for(let i=0;i<4;i++){const d=Math.hypot(lx-(i&1?-q.hx:q.hx),(lz-(i<2?q.hz:-q.hz))*.8);if(d<1.15)damage(c,i,dep*2.8*(1-d/1.15)*(Math.abs(ux)>.6?1.5:1))}}}
  // how much lower (-) or higher the body stands at a world point than at rest: a dent sits that much higher up on it
  const at_=(c,px,pz)=>{const S=c.su;if(!S||!S.on)return 0;const s=Math.sin(c.h),k=Math.cos(c.h),dx=px-c.x,dz=pz-c.z;return(c.hv||0)-(c.dive||0)*(dx*s+dz*k)+(c.roll||0)*(dx*k-dz*s)};
  function draw(c){c.b.position.y=c.hv||0;const S=c.su;if(!S)return;const r=c.t.wr,W=S.w;c.wF[0].position.y=r+W[0];c.wF[1].position.y=r+W[1];c.wR.position.y=r+(W[2]+W[3])/2;c.wR.rotation.order='ZYX';c.wR.rotation.z=(W[2]-W[3])/(c.t.W*.84);
    if(S.av<.99){for(let i=0;i<2;i++)c.wF[i].rotation.z=(i?-1:1)*(1-S.hp[i])*.14;c.wR.rotation.z+=(S.hp[3]-S.hp[2])*.05}else if(S.fx){S.fx=0;c.wF[0].rotation.z=c.wF[1].rotation.z=0}}
  const fix=c=>{if(c.su){c.su.hp=[1,1,1,1];c.su.av=1;c.su.fx=1}};
  return{step,land,crash,bodyAt:at_,draw,fix,damage,spec,grip:c=>c.su?.62+.38*c.su.av:1}})();window.__SUSP=SUSP;
