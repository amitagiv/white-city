/* ---------- v160: street fighting (docs/fighting.md). Clips: src/ext/fightclips.js (tools/mocap/fight.py) ----------
   h.fm = the move being played {k,t,c,T,rate,...}; h.gd = guard is up; h.fgt = this person is fighting the player; h.bal = shaken 0..100; h.dz = dazed seconds left */
const FIGHT=(()=>{
  const C={},get=k=>{if(C[k])return C[k];const c=FCLIP[k];if(!c)return null;const b=atob(c.q),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);const s=new Int16Array(u.buffer),n=c.n,q=new Float32Array(n*64),p=new Float32Array(n*3);
    for(let t=0;t<n;t++){let k_=0;const o0=t*45;for(let j=0;j<16;j++){const o=(t*16+j)*4;if(j===6||j===9){q[o+3]=1;continue}const i=o0+3*k_++,x=s[i]/32767,y=s[i+1]/32767,z=s[i+2]/32767;q[o]=x;q[o+1]=y;q[o+2]=z;q[o+3]=Math.sqrt(Math.max(0,1-x*x-y*y-z*z))}for(let a=0;a<3;a++)p[t*3+a]=s[o0+42+a]/1e4}
    return C[k]={q,p,n,T:c.T,c:c.c,l:c.l,at:c.p}};
  // d damage, b balance, a area (h head, b belly, r ribs, l leg, x chest push), s way (0 straight, 1 from the side, 2 up), tc seconds to contact, v heavy, kd chance to knock down
  const S=(d,b,a,s,tc,o)=>Object.assign({d,b,a,s,tc},o),MV_={
    jab1:S(6,9,'h',0,.14),jab2:S(6,9,'h',0,.15),jab3:S(6,9,'h',0,.15),cross1:S(10,16,'h',0,.17),cross2:S(10,16,'h',0,.16),cross3:S(10,16,'h',0,.17),
    hookR:S(12,22,'h',1,.18),hookL:S(12,22,'h',1,.18),hookL2:S(12,22,'h',1,.19),upR:S(14,28,'h',2,.21,{kd:.12}),upR2:S(14,28,'h',2,.23,{kd:.15}),upL:S(13,26,'h',2,.21,{kd:.1}),over:S(17,36,'h',0,.34,{v:1,kd:.3,far:1}),
    bodyR:S(9,14,'b',0,.18),bodyR2:S(9,14,'b',0,.18),bodyL:S(9,14,'r',1,.17),bodyL2:S(9,14,'b',0,.19),elbR:S(14,30,'h',1,.16,{v:1,kd:.1}),elbL:S(14,30,'h',1,.16,{v:1,kd:.1}),kneeR:S(14,26,'b',0,.24,{v:1}),kneeL:S(14,26,'b',0,.24,{v:1}),
    teep:S(12,22,'x',0,.3,{v:1,kd:.1,kick:1}),frontH:S(14,30,'h',2,.36,{v:1,kd:.25,kick:1}),frontL:S(12,22,'x',0,.32,{v:1,kick:1}),kstep:S(15,30,'x',0,.32,{v:1,kd:.25,kick:1}),
    roundH:S(18,40,'h',1,.33,{v:1,kd:.35,kick:1}),roundM:S(14,26,'r',1,.31,{v:1,kick:1}),roundL:S(14,26,'r',1,.31,{v:1,kick:1}),lowR:S(8,14,'l',1,.27,{kick:1}),lowL:S(8,14,'l',1,.27,{kick:1}),
    side:S(16,34,'x',0,.36,{v:1,kd:.3,kick:1}),sideL:S(15,30,'x',0,.32,{v:1,kd:.2,kick:1}),back:S(20,50,'x',0,.5,{v:1,kd:.6,kick:1}),flyk:S(20,60,'h',0,.52,{v:1,kd:.9,kick:1,far:2}),
    sweep:S(10,30,'l',1,.3,{v:1,kd:1,kick:1}),stomp:S(16,0,'g',0,.42,{v:1,kick:1}),push:S(2,20,'x',0,.2,{push:1}),throw:S(18,0,'t',0,.54,{v:1})};
  const SET={J:['jab1','jab2','jab3'],X:['cross1','cross2','cross3'],H:['hookL','hookL2','hookR'],U:['upR','upR2','upL'],B:['bodyR','bodyL','bodyR2','bodyL2'],R:['roundM','roundL','roundH'],L:['lowR','lowL'],S:['side','sideL'],E:['elbR','elbL'],K:['kneeR','kneeL'],F:['teep','kstep','frontL','frontH'],O:['over'],P:['push'],T:['throw'],Z:['back'],Y:['flyk']};
  const CH=['JXHUR','JJXLH','XHBUE','LXHS','JBHUZ','XBXR'],NEAR=['EKEHT','KEBEP','HEKUE'];
  const pk=s=>s[Math.random()*s.length|0],ang=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z),dist=(a,b)=>hyp(b.x-a.x,b.z-a.z),kid=o=>o.look&&(o.look.k<.86||o.hk>1.12);
  const busy=h=>h.dead||h.down>0||h.hide||h.fallS||h.swim||h.sit||h.car||(h.mv&&h.mv.lock);
  const vuln=o=>!o.dead&&!o.hide&&!kid(o)&&o.sit!=='car';
  // ---- start a clip
  function play(h,k,o){const c=get(k);if(!c)return null;h.emote=null;h.act=null;if(h.sit&&h!==player.hum)h.sit=null;h.crouch=false;
    const M=MV_[k];h.fm=Object.assign({k,t:0,C:c,c:c.c,T:c.T,r0:M?c.c/M.tc:1,r1:1.12,px:0,pz:0,M,id:FS.id=(FS.id||0)+1},o||{});h.fxT=0;h.fxD=M||k==='block'?.09:.07;h.guardT=2.8;return h.fm}
  const FS={id:0},_p={x:0,z:0};
  // somebody on the ground lies away from the spot they stood on: aim at the hips you see
  const spot=(o,M)=>{if(M.a!=='g'||!o._o||o._o._h!==o)return o;const e=o._o.b[0].matrixWorld.elements;_p.x=e[12];_p.z=e[14];return _p};
  function pickTarget(h,R,yaw){let b=null,bs=1e9;for(const o of humans){if(o===h||!vuln(o)||Math.abs(o.y-h.y)>1)continue;const d=dist(h,o);if(d>R)continue;const a=Math.abs(wrap(ang(h,o)-yaw));if(a>(d<1.1?2.4:1.25))continue;const s=d+a*.8+(o.down>0?1.4:0)-(o.fgt?.7:0)+(o.kind==='clerk'?.4:0);if(s<bs){bs=s;b=o}}return b}
  // ---- choose the move from the situation
  function choose(h,kind,T){const d=T?dist(h,T):0,L=h.fHist||(h.fHist=[]);let list;
    if(T&&T.down>0||T&&T.fallS)return d<1.7?['stomp']:null;
    const behind=T&&Math.abs(wrap(ang(T,h)-T.h))>2.1&&!T.fgt,run=(h.sp0||0)>4;
    if(T&&T.dz>0&&kind!=='push'&&kind!=='grab')list=d>1.9?['flyk','side']:d<.8?['upR2','elbR','kneeR','throw']:['back','roundH','upR2','flyk','frontH'];
    else if(kind==='push')list=SET.P;else if(kind==='grab')list=SET.T;
    else if(run&&(!T||d>1.3))list=kind==='kick'||Math.random()<.55?['flyk']:['over'];
    else if(kind==='kick'){const[ax,ay]=h===player.hum?axis():[0,0];list=ay>.4?SET.F:ay<-.4?SET.Z:Math.abs(ax)>.4?SET.S.concat('roundH'):behind?['sweep','roundM']:Math.random()<.3?SET.L:SET.R.concat(SET.F)}
    else if(kind==='close')list=d>1.05&&T?['kneeR','kneeL']:SET.E.concat(SET.K);
    else if(kind==='heavy')list=d>1.75?['side','kstep','over','flyk']:['over','upR2','roundH','elbR','side','frontH'];
    else if(behind&&d<1.5)list=['sweep','bodyR','throw','lowR','hookR'];
    else if(T&&d>2.1)list=['flyk','over'];else if(T&&d>1.62)list=SET.F.concat(SET.S);
    else{if(!(h.fcT>0)||!h.fch||h.fci>=h.fch.length){h.fch=pk(T&&d<.78?NEAR:CH);h.fci=0}
      if(T&&T.gd&&Math.random()<.35)list=pk([SET.L,SET.B,SET.P]);else list=SET[h.fch[h.fci]];h.fci++}
    h.fcT=1.15;let b=null,bs=1e9;for(const k of list){const e=T?Math.abs(d-(get(k).at[2]+.1)):0,s=e*1.6+Math.random()*.35+(L[0]===k?1.4:L[1]===k?.7:L[2]===k?.3:0);if(s<bs){bs=s;b=k}}
    L.unshift(b);L.length=Math.min(4,L.length);return[b]}
  function strike(h,k,T,o){const c=get(k),M=MV_[k],f=play(h,k,o);f.tgt=T;f.hit=false;f.yaw=h.h;
    if(T){const q=spot(T,M),d=dist(h,q),need=d-(c.at[2]+(M.a==='h'?.12:.15)),mx=M.far?1.5:h===player.hum?.75:.5;f.ex=clamp(k==='throw'?d-.62:need,-.3,mx);f.yaw=wrap(ang(h,q)-(k==='throw'||k==='push'?0:Math.atan2(c.at[0],c.at[2])))}else{f.ex=0;if((h.sp0||0)>3)f.ex=.6}
    f.r0*=o&&o.slow||1;return f}
  // ---- the blow arrives
  function whiff(h,f){const s=Math.sin(h.h),c=Math.cos(h.h),M=f.M;if(h===player.hum){if(NAT.hit(h,M.kick?'kick':'fist'))return;for(const q of[.45,.8,1.1])if(GLASS.hit(h.x+s*q,h.y+(M.kick?.95:1.4),h.z+c*q,M.v?.55:.28))return}if(pd(h)<14)sfx('swing')}
  const react=(o,k,sp)=>play(o,k,{re:1,r0:sp||1,r1:sp||1});
  function shove(o,x,z,p){const s=o.sg||(o.sg={x:0,z:0,vx:0,vz:0}),a=Math.sin(o.h),c=Math.cos(o.h);s.vz+=(x*a+z*c)*p;s.vx+=(x*c-z*a)*p}
  function down(o,x,z,v,t){o.fm=null;o.dz=0;o.bal=0;o.gd=false;o.down=t||2.4;o.vx=x*v;o.vz=z*v;const F=x*Math.sin(o.h)+z*Math.cos(o.h)>0;o.vy=F?0:.5+v*.12;o.onG=F;if(F){const m=2/Math.max(.1,hyp(o.vx,o.vz));o.vx*=m;o.vz*=m}o.tiltT=F?PI/2:-PI/2}
  function land(h,o,M,k){const P=player.hum,me=h===P,you=o===P,l=dist(h,o)||1,x=(o.x-h.x)/l,z=(o.z-h.z)/l,front=Math.abs(wrap(ang(o,h)-o.h))<1.25,f=o.fm;
    if(o.dead)return;
    // dodge
    if(f&&f.t>.03&&f.t<.4&&(f.k==='hopB'||((f.k==='slipL'||f.k==='slipR'||f.k==='duck')&&M.a==='h'))){sfx('swing',o.x,o.z);o.bal=Math.max(0,(o.bal||0)-15);return}
    if(o.gd&&front&&M.a!=='l'&&M.a!=='t'&&!M.push){
      if(o.gdT<.22){play(o,'parry');h.fm=null;react(h,'hBack',1);h.open=1;h.bal=(h.bal||0)+18;sfx('punch',o.x,o.z);if(you)toast('','הדיפה!',.8);return}
      sfx('punch',o.x,o.z);react(o,'blockhit');shove(o,x,z,.5);o.bal=(o.bal||0)+M.b*.35;if(!o.remote)hurtHuman(o,M.d*.2*(you?.55:1),me?'player':h.kind,0,0,false,true);else MP.hit(o,Math.round(M.d*.2),0,0,false);if(o.bal>=100&&!o.dead){o.gd=false;daze(o)}return}
    const fin=o.dz>0,behind=x*Math.sin(o.h)+z*Math.cos(o.h)>.35;let d=M.d*(you?.55:1)*(h.open>0?1:1)*(o.open>0?1.5:1);if(fin&&M.v)d=Math.max(d*1.6,40);
    {const y=o.y+(M.a==='h'?1.55:M.a==='l'?.7:M.a==='g'?.25:1.15),red=M.a==='h'&&M.v;for(let i=0;i<(M.v?6:3);i++)puff(o.x-x*.14,y,o.z-z*.14,{vx:rnd(-1,1)+x*.6,vy:rnd(.1,1.2),vz:rnd(-1,1)+z*.6,g:7,l:rnd(.2,.4),s:red?.035:.05,r:red?.5:.8,gr:red?.06:.78,b:red?.05:.74,a:red?.8:.35})}sfx('punch',o.x,o.z);if(me)shake=Math.max(shake,M.v?.17:.06);if(you)shake=Math.max(shake,M.v?.2:.1);
    h.hs=M.v?.07:.035;o.hs=h.hs;
    const pow=M.v?2.6:1.5;let kd=M.a!=='g'&&(M.kd===1||fin&&M.v||Math.random()<(M.kd||0)*(me?1:.45)||(o.hp||0)<=d&&!you);if(you&&kd&&!M.v)kd=false;
    if(o.remote){MP.hit(o,d,x*pow,z*pow,kd);shove(o,x,z,pow);return}
    o.bal=(o.bal||0)+M.b*(you?.6:1);const was=o.hp;
    if(M.a==='t')return;
    if(M.a==='g'){if(o.kind==='ped')o.hp=Math.max(o.hp,d+6);hurtHuman(o,d,me?'player':h.kind,0,0,false,true);if(!o.dead&&o.down>0)o.down=Math.max(o.down,1.1);return}
    // bare hands do not kill passers-by: they are knocked out, come round and leave
    if(o.kind==='ped'&&!you&&o.hp-d<=0){o.hp=d+12;hurtHuman(o,d,me?'player':h.kind,0,0,false,true);calm(o,true);down(o,x,z,pow,13);o.flinch=0;return}
    hurtHuman(o,d,me?'player':h.kind,x*(kd?pow:.1),z*(kd?pow:.1),false,true);o.flinch=0;if(you&&player.hp<=0)return;if(o.dead){o.vx=x*pow;o.vz=z*pow;o.fm=null;return}
    if(o.kind==='clerk'&&o.state==='cower')return;
    if(kd){down(o,x,z,pow+(M.push?1:0),you?1.5:2.4);return}
    if(o.bal>=100&&!fin){daze(o);shove(o,x,z,pow);return}
    // which way the body gives in, seen from the one who is hit
    const L=(FCLIP[k]&&FCLIP[k].l||'hR')[1]==='L',lx=x*Math.cos(o.h)-z*Math.sin(o.h);let r;
    if(M.a==='l')r='hLeg';else if(behind)r='hFwd';else if(M.a==='h')r=M.s===2?'hUp':M.s===1||Math.abs(lx)>.7?((Math.abs(lx)>.7?lx>0:L)?'hHeadR':'hHeadL'):M.v?'hBack':'hHead';else if(M.a==='x')r='hBack';else r=M.a==='r'?'hRib':'hBody';
    react(o,r,M.v?1:1.1);shove(o,x+(M.s===1?z*(L?.8:-.8):0),z-(M.s===1?x*(L?.8:-.8):0),pow*(M.s===2?1.2:1))}
  function daze(o){o.fm=null;o.dz=o===player.hum?1.3:2.4;o.bal=0;o.gd=false;play(o,'daze',{loop:1});o.fxD=.22}
  // ---- every frame: time, root motion, contact. true = the fight moves this body now
  function step(h,dt,mx,mz){const f=h.fm;h.hs=Math.max(0,(h.hs||0)-dt);h.open=Math.max(0,(h.open||0)-dt);h.bal=Math.max(0,(h.bal||0)-dt*9);h.fcT=(h.fcT||0)-dt;h.guardT=Math.max(0,(h.guardT||0)-dt);
    if(h.dz>0){h.dz-=dt;if(h.dz<=0&&f&&f.k==='daze')h.fm=null}
    if(busy(h)){h.fm=null;h.gd=false;return false}
    if(!f)return false;const o=f.tgt,M=f.M;if(h.hs>0)dt*=.12;const t0=f.t;f.t+=dt*(M&&t0<f.c?f.r0:f.r1||1);
    if(f.loop&&f.t>=f.T)f.t-=f.T;
    // turn to the opponent until the blow lands
    if(M){if(o&&t0<f.c&&f.k!=='throw')f.yaw=wrap(ang(h,spot(o,M))-(f.k==='push'?0:Math.atan2(f.C.at[0],f.C.at[2])));if(t0<f.c)h.h=wrap(h.h+wrap(f.yaw-h.h)*Math.min(1,dt*22))}
    const t=Math.min(f.t,f.T),i=t/f.T*(f.C.n-1),a=Math.min(f.C.n-2,Math.floor(i)),u=i-a,p=f.C.p;let x=p[a*3]*(1-u)+p[a*3+3]*u,z=p[a*3+2]*(1-u)+p[a*3+5]*u;if(f.ex)z+=f.ex*smooth(0,f.c*.95,t);if(f.loop){x=p[a*3]*(1-u)+p[a*3+3]*u}
    const dx=x-f.px,dz=z-f.pz;f.px=x;f.pz=z;const s=Math.sin(h.h),c=Math.cos(h.h);if(dt>0&&!h.remote){h.vx=(dx*c+dz*s)/dt;h.vz=(-dx*s+dz*c)/dt;if(o&&M&&f.k!=='throw'&&M.a!=='g'&&t0>f.c+.04&&!(o.down>0)){const l=dist(h,o)||1,nx=(o.x-h.x)/l,nz=(o.z-h.z)/l,v=h.vx*nx+h.vz*nz,want=clamp((l-1.02)*4,-1.1,3);if(v>want){h.vx+=nx*(want-v);h.vz+=nz*(want-v)}}   // never walk into the other body
      const vm=hyp(h.vx,h.vz);if(vm>14){h.vx*=14/vm;h.vz*=14/vm}moveHuman(h,dt)}h.vx=h.vz=0;h.sp=0;
    if(f.k==='throw')hold(h,f,dt);
    else if(M&&!f.hit&&f.t>=f.c){f.hit=true;let q=o;if(q&&!vuln(q))q=null;const R=f.C.at[2]-0+.62;
      const w=q&&spot(q,M);if(q&&hyp(w.x-h.x,w.z-h.z)<R-(f.C.p[Math.round(f.c/f.T*(f.C.n-1))*3+2]||0)+.12&&Math.abs(q.y-h.y)<1.1)land(h,q,M,f.k);else whiff(h,f)}
    if(f.t>=f.T&&!f.loop){h.fm=null;h.gph=0;h.fxT=h.fxD=1}
    return true}
  // grab, swing round and let go
  function hold(h,f,dt){const o=f.tgt;if(f.off)return;if(!f.got){if(f.t<.18)return;if(!o||!vuln(o)||o.down>0||dist(h,o)>1.05){f.off=1;whiff(h,f);return}f.got=1;o.gd=false;if(!o.remote){react(o,'hBody',.8)}}
    if(!vuln(o)){f.off=1;return}const u=smooth(.22,.8,f.t),a=h.h+u*1.75,r=lerp(.62,.72,u);if(o.remote){if(f.t>.7){f.off=1;MP.hit(o,f.M.d,Math.sin(a)*3,Math.cos(a)*3,true)}return}
    o.x=lerp(o.x,h.x+Math.sin(a)*r,Math.min(1,dt*22));o.z=lerp(o.z,h.z+Math.cos(a)*r,Math.min(1,dt*22));o.vx=o.vz=0;o.h=wrap(o.h+wrap(a+PI-o.h)*Math.min(1,dt*10));
    if(f.t>.74){f.off=1;const x=Math.sin(a+.5),z=Math.cos(a+.5);sfx('punch',o.x,o.z);if(o.kind==='ped')o.hp=Math.max(o.hp,f.M.d+12);hurtHuman(o,f.M.d*(o===player.hum?.55:1),h===player.hum?'player':h.kind,x*3,z*3,false,true);if(o===player.hum&&player.hp<=0)return;if(!o.dead)down(o,x,z,3.4,2.8);else{o.vx=x*3;o.vz=z*3}shake=Math.max(shake,.16)}}
  // ---- the player
  let held=0,heavy=false,nearT=0,sit=false;
  function press(kind){const h=player.hum;if(player.car||player.veh||player.seq||busy(h)||h.hands||player.cur!=='fist')return;h.fq={k:kind,t:.38}}
  function dodge(ax,ay){const h=player.hum;if(h.fm&&!(h.fm.M&&h.fm.t>h.fm.c)&&!h.fm.step&&h.fm.k!=='block')return;play(h,ay<-.4?'hopB':ax<-.3?'slipL':ax>.3?'slipR':ay>.4?'duck':pk(['slipL','slipR','duck']))}
  // called instead of walking; true = handled
  function player_(h,dt,ax,ay,mx,mz,can){const fist=player.cur==='fist';h.sp0=h.asp||0;const f0=h.fm;
    if(!can||!fist&&!f0){h.gd=false;h.fq=null;if(f0&&!fist&&!f0.re)h.fm=null;if(!h.fm)return step(h,dt)}
    if(inp.fire&&fist){held+=dt;if(held>.34&&!heavy){heavy=true;press('heavy')}}else{held=0;heavy=false}
    const g=fist&&can&&inp.aim&&!(h.dz>0);if(g&&!h.gd)h.gdT=0;h.gd=!!g&&(!h.fm||!h.fm.M&&!h.fm.re||h.fm.k==='blockhit');h.gdT=(h.gdT||0)+dt;if(g)h.guardT=Math.max(h.guardT||0,1.2);
    const f=h.fm,q=h.fq;if(q){q.t-=dt;const free=!f||f.step||f.k==='block'||(f.M&&f.t>f.c+.08&&!(f.k==='throw'&&f.t<.95))||((f.k==='slipL'||f.k==='slipR'||f.k==='duck'||f.k==='parry'||f.k==='blockhit')&&f.t>.16)||(f.re&&f.t>f.T*.62);
      if(q.t<=0)h.fq=null;else if(free&&!(h.dz>0)){h.fq=null;const yaw=mx||mz?Math.atan2(mx,mz):g?camYaw:h.h,T=pickTarget(h,(h.sp0>4?3.6:2.9),yaw)||(g||mx||mz?null:pickTarget(h,2.2,camYaw)),l=choose(h,q.k,T);if(l){if(!T&&!(mx||mz)&&g)h.h=camYaw;else if(!T&&(mx||mz))h.h=yaw;strike(h,l[0],T)}}}
    else if(f&&f.M&&(mx||mz)&&f.t>f.c+.2&&f.k!=='throw'){h.fm=null}   // walking on cuts the way back
    // guard: small steps round the opponent
    if(g&&(!h.fm||h.fm.step||h.fm.k==='block')){const T=pickTarget(h,4.2,camYaw),y=T?ang(h,T):camYaw;h.h=wrap(h.h+wrap(y-h.h)*Math.min(1,dt*12));
      if((ax||ay)&&(!h.fm||h.fm.k==='block'||h.fm.t>h.fm.T-.03)){const a=wrap(Math.atan2(mx,mz)-h.h),k=Math.abs(a)<.8?'cF':Math.abs(a)>2.35?'cB':a>0?'cL':'cR';const c=h.fm&&h.fm.step;play(h,k,{step:1,r0:1.7,r1:1.7});if(c)h.fxD=.03}
      else if(!ax&&!ay&&!h.fm&&T&&(T.fm&&T.fm.M&&T.fm.tgt===h&&!T.fm.hit)){play(h,'block',{hold:1})}
      if(h.fm&&h.fm.k==='block'&&h.fm.t>.38&&T&&T.fm&&T.fm.M&&!T.fm.hit)h.fm.t=.38}
    return step(h,dt)||g}
  // ---- everybody else: false = not fighting, let the normal behaviour run
  const OLD=new Set(['M03','M06','M10','M14','F05','F08','F13']);
  const brave=h=>h.brv===undefined?(h.brv=h.kind==='thug'||h.kind==='cop'||(((h.sd||0)*7.31)%1<.36&&!h.room&&!kid(h)&&h.kind==='ped'&&!OLD.has((LOOKS[h.look.g]||{}).rbn))):h.brv;
  function rouse(h){if(h.dead||!brave(h)||player.cur!=='fist'&&h.kind==='ped')return false;if(!h.fgt)h.fgt={cd:rnd(.25,.7),t:0,s:Math.random()<.5?1:-1,n:0,hold:h.weapon};if(h.weapon&&h.kind!=='ped'){h.fgt.hold=h.weapon}h.weapon=null;h.aim=0;h.state=h.kind==='ped'?'walk':h.state;return true}
  function calm(h,flee){const g=h.fgt;if(!g)return;h.fgt=null;h.gd=false;if(g.hold)h.weapon=g.hold;if(h.kind==='ped'){if(flee){h.state='flee';h.flee=9;h.ai.fx=focus.x;h.ai.fz=focus.z}else{h.state='walk';h.ai.tx=undefined;if(h.ai.zone)pedTarget(h)}}}
  let tok=0,tokT=-1;
  function npc(h,dt,d){const P=player.hum;
    if(h.kind==='thug'&&!h.fgt&&h.alert&&d<2.6&&player.cur==='fist'&&!player.car&&!player.veh&&player.hp>0)rouse(h);
    const g=h.fgt,moved=step(h,dt);if(!g)return moved;
    h.sp0=0;if(g.gu>0){g.gu-=dt;h.gd=g.gu>0&&(!h.fm||h.fm.k==='blockhit'||h.fm.step||h.fm.k==='block');h.gdT=1}else h.gd=false;
    if(h.sit||player.car||player.veh||d>16||game.mode!=='play'||P.hide){g.t+=dt;if(g.t>1.5||h.sit){calm(h);return false}}else g.t=0;
    if(h.kind!=='thug'&&player.cur!=='fist'&&player.cur!=='bat'){calm(h,true);return false}
    if(h.kind==='ped'&&h.hp<26&&!h.fm&&!(h.dz>0)){calm(h,Math.random()<2);return false}
    if(moved){const f=h.fm;   // a chain goes on
      if(f&&f.M&&f.hit&&g.n>0&&f.t>f.c+.12){if(P.down>0||P.fallS||dist(h,P)>1.7)g.n=0;else{g.n--;strike(h,npcPick(h,dist(h,P)),P,{slow:.72})}}
      return true}
    if(h.dz>0)return true;
    const to=ang(h,P),pf=P.fm;h.guardT=2;
    // see it coming: block or get out of the way, once per attack
    if(pf&&pf.M&&pf.tgt===h&&!pf.hit&&g.seen!==pf.id){g.seen=pf.id;const same=g.la===pf.M.a?1:0;g.la=pf.M.a;const r=Math.random(),bl=(h.kind==='ped'?.2:.3)+same*.12;if(r<bl){g.gu=rnd(.5,1);h.gd=true;h.gdT=1;play(h,'block',{hold:1});return true}else if(r<bl+.13){play(h,pk(['hopB','slipL','slipR','duck']));return true}}
    if(d>2.7){const nv=navTo(h,P.x,P.z),nx=nv[0]-h.x,nz=nv[1]-h.z,l=hyp(nx,nz)||1;steer(h,nx/l,nz/l,d>5?4.6:3,dt);h.guardT=d<4?1:0;return true}
    h.vx=h.vz=0;h.sp=0;h.h=wrap(h.h+wrap(to-h.h)*Math.min(1,dt*9));if(P.down>0||P.fallS||P.dead||player.hp<=0){g.cd=Math.max(g.cd,.8);if(d<1.4)play(h,'cB',{step:1,r1:1.2});return true}
    if(tokT!==game.time){tokT=game.time;tok=0;for(const o of humans)if(o.fgt&&o.fm&&o.fm.M&&!o.fm.hit)tok++}
    g.cd-=dt;if(g.cd<=0&&tok<2&&d<(g.fr=g.fr||1.55)&&P.y-h.y<1){tok++;g.cd=rnd(.8,h.kind==='ped'?2.1:1.6);g.n=Math.random()<.55?Math.random()<.4?2:1:0;g.fr=pk([1.4,1.55,1.9]);strike(h,npcPick(h,d),P,{slow:.62});return true}
    if(d>1.5)play(h,'cF',{step:1,r1:1.35});else if(d<.85)play(h,'cB',{step:1,r1:1.3});else if(Math.random()<dt*1.6){if(Math.random()<.25)g.s*=-1;play(h,g.s>0?'cL':'cR',{step:1,r1:1.05})}
    return true}
  function npcPick(h,d){const L=h.fHist||(h.fHist=[]),l=d<.85?['elbR','kneeR','kneeL','hookR','bodyR','upL']:d<1.35?['jab1','jab2','jab3','cross1','cross2','cross3','hookL','hookR','upR','bodyL','bodyR','lowR','lowL','roundM']:['teep','sideL','lowR','kstep','roundL','over','cross1'];let b;for(let i=0;i<6;i++){b=pk(l);if(!L.includes(b))break}L.unshift(b);L.length=Math.min(3,L.length);return b}
  // ---- pose
  const Q=()=>new THREE.Quaternion(),qa=Q(),qb=Q(),qc=Q(),qd=Q(),qe=Q(),e=new THREE.Euler(),buf=new Float32Array(65);
  function sample(c,t){const i=clamp(t/c.T,0,1)*(c.n-1),a=Math.min(c.n-2,Math.floor(i)),u=i-a;for(let j=0;j<16;j++){qa.fromArray(c.q,(a*16+j)*4);qb.fromArray(c.q,((a+1)*16+j)*4);qa.slerp(qb,u).toArray(buf,j*4)}buf[64]=c.p[a*3+1]*(1-u)+c.p[a*3+4]*u}
  function pose(h,b,dt,car){const s=h.sg,f=h.fm,on=!car&&!h.dead&&!(h.down>0)&&!h.fallS&&!h.swim&&!h.sit&&(f||(h.guardT>0&&!h.weapon&&(h!==player.hum||player.cur==='fist')));
    h.fw=(h.fw||0)+((on?1:0)-(h.fw||0))*(1-Math.exp(-dt*(f?22:on?10:7)));if(h.fw<.01){h.fw=0;h.fL=null;if(s)s.x=s.z=s.vx=s.vz=0;return}
    h.gph=(h.gph||0)+dt*.62;const G=get('guard');
    if(f){sample(f.C,f.t);if(f.k==='throw'||f.k==='block'){}}else sample(G,h.gph%G.T);
    const L=h.fL||(h.fL=new Float32Array(65)),F=h.fF||(h.fF=new Float32Array(65));if(h.fxT===0)F.set(L);h.fxT=(h.fxT===undefined?1:h.fxT)+dt+1e-5;const x=h.fw<.3?1:smooth(0,h.fxD||.09,h.fxT);
    if(x<1){for(let j=0;j<16;j++){qa.fromArray(F,j*4);if(qa.lengthSq()<.5)continue;qb.fromArray(buf,j*4);qa.slerp(qb,x).toArray(buf,j*4)}buf[64]=lerp(F[64],buf[64],x)}
    L.set(buf);const mv=f?0:smooth(.15,.9,h.asp||0),lo=h.fw*(1-mv),up=h.fw*(1-.3*mv);
    for(let j=0;j<16;j++){qa.fromArray(buf,j*4);b[j].quaternion.slerp(qa,j===0||j>9?lo:up)}b[0].position.y=lerp(b[0].position.y,BP.hips[2]+buf[64],lo);
    // the blow goes on through the body: a damped spring bends spine, neck and arms along its real direction
    if(s){const n=Math.min(4,Math.ceil(dt*120)),q=dt/n;for(let i=0;i<n;i++){s.vx+=(-150*s.x-15*s.vx)*q;s.vz+=(-150*s.z-15*s.vz)*q;s.x+=s.vx*q;s.z+=s.vz*q}
      if(Math.abs(s.x)+Math.abs(s.z)>.002){const X=clamp(s.x,-.35,.35),Z=clamp(s.z,-.35,.35);for(const[j,k]of[[1,.7],[2,.6],[3,-1.1],[4,-.9],[7,-.9]]){e.set(Z*k,0,-X*k);qc.setFromEuler(e);b[j].quaternion.premultiply(qc)}}}
    h.fistW=lerp(h.fistW||.2,h.dz>0?.3:f&&(f.k==='push'||f.k==='throw')?.35:1,.4)}
  function fallF(b,t){sample(get('dnF'),t);const w=smooth(0,.09,t);for(let j=0;j<16;j++){qa.fromArray(buf,j*4);b[j].quaternion.slerp(qa,w)}return BP.hips[2]+buf[64]}
  // ---- the last centimetres: arm or leg bends to the real spot on the opponent
  const V=()=>new THREE.Vector3(),A=V(),B=V(),K=V(),D=V(),E=V(),N=V(),W1=V(),W2=V(),CH_={h:[4,5,6],f:[4,5,5],s:[10,11,11],o:[10,11,12]};
  function rotW(b,q){b.parent.getWorldQuaternion(qd);qe.copy(qd).invert();b.quaternion.premultiply(qd).premultiply(q).premultiply(qe);b.updateMatrixWorld(true)}
  // a shopping bag hangs from the hand: while the arms are up it keeps pointing down instead of turning with the fist
  const BAG={M11:6,F01:6,F09:9},qp=new THREE.Quaternion(),qy=new THREE.Quaternion(),UP=new THREE.Vector3(0,1,0);
  function bag(o,h){const L=h.look&&LOOKS[h.look.g],i=L&&BAG[L.rbn],w=h.fw||0;if(!i||w<.02)return;const b=o.b[i];o.m.updateMatrixWorld(true);b.parent.getWorldQuaternion(qp).invert();qy.setFromAxisAngle(UP,h.h);b.quaternion.slerp(qp.multiply(qy),Math.min(1,w))}
  function reach(o,h){h._o=o;bag(o,h);const f=h.fm;if(!f||!f.M||!f.tgt||!f.C.l||f.k==='throw'||f.M.a==='g'||f.k==='push')return;const w=smooth(f.c-.13,f.c-.01,f.t)*(1-smooth(f.c+.03,f.c+.17,f.t)),t=f.tgt,O=t._o;if(w<.02||!O||O._h!==t||!O.m.visible)return;
    const l=f.C.l,I=CH_[l[0]].map(j=>l[1]==='R'?j+3:j),b=o.b,a=f.M.a,tb=O.b[f.k==='sweep'?(l[1]==='R'?11:14):a==='h'?3:a==='l'?(l[1]==='R'?10:13):a==='x'?2:1];o.m.updateMatrixWorld(true);
    b[I[0]].getWorldPosition(A);b[I[1]].getWorldPosition(B);tb.getWorldPosition(D);
    // tip: knuckles, elbow, knee or ball of the foot
    if(l[0]==='h'){b[I[2]].getWorldPosition(K);E.copy(K).sub(B).normalize();K.addScaledVector(E,.085)}else if(l[0]==='o'){b[I[2]].getWorldPosition(K)}else if(l[0]==='f'){K.copy(B)}else K.copy(B);
    N.set(D.x-A.x,0,D.z-A.z).normalize();if(a==='h')D.y+=.1;else if(a==='l')D.y-=f.k==='sweep'?.12:.18;else if(a==='x')D.y+=.02;else D.y+=.05;D.addScaledVector(N,-(a==='h'?.105:a==='l'?.09:.14)-(l[0]==='o'?.05:0));
    E.copy(D).sub(K);const m=E.length();if(m>.55)return;K.addScaledVector(E,0);D.copy(K).addScaledVector(E,w);
    const two=l[0]==='h'||l[0]==='o';if(two){b[I[2]].getWorldPosition(W1);const off=W2.copy(K).sub(W1);D.sub(off);K.copy(W1);const p=A.distanceTo(B),q=B.distanceTo(K),r=clamp(A.distanceTo(D),Math.abs(p-q)+.03,(p+q)*.995),c0=clamp((p*p+q*q-A.distanceToSquared(K))/(2*p*q),-1,1),c1=clamp((p*p+q*q-r*r)/(2*p*q),-1,1);
      W1.copy(B).sub(A);W2.copy(K).sub(B);E.crossVectors(W1,W2);if(E.lengthSq()<1e-6)E.set(Math.cos(h.h),0,-Math.sin(h.h));E.normalize();qc.setFromAxisAngle(E,Math.acos(c0)-Math.acos(c1));rotW(b[I[1]],qc);b[I[2]].getWorldPosition(K)}
    W1.copy(K).sub(A).normalize();W2.copy(D).sub(A).normalize();qc.setFromUnitVectors(W1,W2);rotW(b[I[0]],qc)}
  // ---- friends: the move travels in the presence record
  const pres=()=>{const h=player.hum,f=h.fm;return f&&!f.step?[f.k,f.id]:h.guardT>0&&player.cur==='fist'?1:0};
  function remote(h,p,dt){if(h.weapon){h.fm=null;h.guardT=0;return}if(Array.isArray(p)&&typeof p[0]==='string'&&Object.prototype.hasOwnProperty.call(FCLIP,p[0])){if(h.fid!==p[1]){h.fid=p[1];play(h,p[0],{noM:1});h.fm.M=null;h.fm.r0=h.fm.r1=MV_[p[0]]?h.fm.r0:1;h.fm.loop=p[0]==='daze'}}else if(h.fm&&h.fm.loop)h.fm=null;if(p)h.guardT=1;const f=h.fm;if(f){f.t+=dt*(f.t<f.c?f.r0||1:1.1);if(f.t>=f.T){if(f.loop)f.t-=f.T;else{h.fm=null;h.gph=0}}}h.guardT=Math.max(0,(h.guardT||0)-dt);h.hs=0}
  // ---- phone buttons appear when there is somebody to fight
  let uiT=0,uiOn=null;function ui(dt){uiT-=dt;if(uiT>0)return;uiT=.25;if(!isTouch())return;const h=player.hum,on=player.cur==='fist'&&!player.car&&!player.veh&&!h.swim&&(h.guardT>0||inp.aim||humans.some(o=>o!==h&&vuln(o)&&dist(o,h)<3.2));if(on!==uiOn){uiOn=on;gameEl.classList.toggle('wcfight',on);if(!on&&inp.aim){inp.aim=false;const b=gameEl.querySelector('[data-k=guard]');if(b)b.classList.remove('lit')}}}
  // a friend hit me
  function hitMe(d,x,z,l){const h=player.hum;if(h.gd&&!l){play(h,'blockhit');sfx('punch');hurtHuman(h,d*.2,'remote',0,0,false,true);return}sfx('punch');hurtHuman(h,d,'remote',x,z,l,true);if(!l&&player.hp>0&&h.down<=0){h.flinch=0;const lz=x*Math.sin(h.h)+z*Math.cos(h.h);react(h,lz>.4?'hFwd':d>12?'hBack':pk(['hHead','hBody','hHeadL','hHeadR']));shove(h,x,z,1)}}
  // knuckles against bat: same reactions
  const bat=(h,o)=>land(h,o,{d:42/1.25,b:45,a:Math.random()<.5?'h':'r',s:1,v:1,kd:.6},'hookR');
  return{fallF,press,dodge,player:player_,npc,pose,reach,remote,pres,ui,rouse,calm,brave,hitMe,strike:(h,k,T,o)=>strike(h,k,T,o),play,land,bat,get,MV:MV_,SET,pickTarget,down,daze}})();
window.__FIGHT=FIGHT;
