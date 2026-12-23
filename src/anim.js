/* --- motion capture locomotion (CMU mocap, retargeted) layered under the procedural poses --- */
const MC=(()=>{const o={};for(const k in MOCAP){const c=MOCAP[k],b=atob(c.q),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);const q=new Int16Array(u.buffer),f=new Float32Array(q.length);for(let i=0;i<q.length;i++)f[i]=q[i]/32767;o[k]={q:f,h:c.h,n:c.h.length,per:c.per,dist:c.dist}}
  let s=0;for(const v of o.idle.h)s+=v;o.h0=s/o.idle.h.length;return o})();
/*@include src/ext/gaits.js*/
/* v143: every character has a personal walk, run and sprint (CMU mocap of different people, planted feet; tools/mocap/gaits.py). Decoded on first use. */
const GAIT=(()=>{const C={},dec=c=>{const b=atob(c.q),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);const s=new Int16Array(u.buffer),n=c.h.length,f=new Float32Array(n*64);
    for(let t=0;t<n;t++)for(let j=0,k=0;j<16;j++){const o=(t*16+j)*4;if(j===6||j===9){f[o+3]=1;continue}const i=(t*14+k++)*3,x=s[i]/32767,y=s[i+1]/32767,z=s[i+2]/32767;f[o]=x;f[o+1]=y;f[o+2]=z;f[o+3]=Math.sqrt(Math.max(0,1-x*x-y*y-z*z))}
    return{q:f,h:c.h.map(v=>v/1e4),n,dist:c.dist}};
  const get=k=>C[k]||(GAITS[k]?C[k]=GAITS[k].map(dec):null);
  const M=['M01','M04','M05','M08','M09','M11','M12','M13'],F=['F01','F02','F04','F07','F10','F11','F12','F14'];
  // the player may borrow another character's way of moving (character panel); everybody else moves like themselves
  return h=>{const me=h===player.hum||h.kind==='drv',g=h.look&&LOOKS[h.look.g],k=h.gait||(me&&window.__WCCH&&__WCCH.gt)||(g&&g.rbn);let r=k&&get(k);
    if(!r){const L=g&&g.def&&g.def.sex==='f'?F:M;r=get(L[Math.floor(h.sd||0)%8])}return r}})();
/*@include src/ext/box.js*/
/* ---------- boxing moves (CMU mocap): uppercuts, power hook, knee; body shot reuses the cross with a bent torso ---------- */
for(const k in BOXMC){const c=BOXMC[k],b=atob(c.q),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);const q=new Int16Array(u.buffer),f=new Float32Array(q.length);for(let i=0;i<q.length;i++)f[i]=q[i]/32767;MC[k]={q:f,h:c.h,n:c.h.length,per:c.per,dist:0}}
MC.body=MC.cross;
const CLIPDUR={kick:.78,bat:.72,upper:.5,upper2:.7,hook2:.5,knee:.62,body:.5},FULLB={kick:1,knee:1,upper2:1,body:1};

const _mq=[...Array(16)].map(()=>new THREE.Quaternion()),_mq2=new THREE.Quaternion(),_mqa=new THREE.Quaternion(),_mqb=new THREE.Quaternion();
function clipQ(c,ph,k,out){const t=(ph-Math.floor(ph))*c.n,a=Math.floor(t)%c.n,b=(a+1)%c.n,u=t-Math.floor(t);_mqa.fromArray(c.q,(a*16+k)*4);_mqb.fromArray(c.q,(b*16+k)*4);return out.copy(_mqa).slerp(_mqb,u)}
function actQ(c,u,k,out){const t=clamp(u,0,1)*(c.n-1),a=Math.min(c.n-2,Math.floor(t)),v=t-a;_mqa.fromArray(c.q,(a*16+k)*4);_mqb.fromArray(c.q,((a+1)*16+k)*4);return out.copy(_mqa).slerp(_mqb,v)}
function actH(c,u){const t=clamp(u,0,1)*(c.n-1),a=Math.min(c.n-2,Math.floor(t)),v=t-a;return c.h[a]*(1-v)+c.h[a+1]*v}
function clipH(c,ph){const t=(ph-Math.floor(ph))*c.n,a=Math.floor(t)%c.n,b=(a+1)%c.n,u=t-Math.floor(t);return c.h[a]*(1-u)+c.h[b]*u}
// bone groups: 0 hips,1 spine,2 chest,3 head,4-9 arms,10-15 legs
const _mqc=new THREE.Quaternion(),_e=new THREE.Euler();
function mocapPose(h,b,dt,car){
  if(car||h.swim)return;
  const sp=h.sp||0;h.asp=h.asp===undefined?sp:h.asp+(sp-h.asp)*(1-Math.exp(-dt*7));const as=h.asp,run=smooth(2.2,3.2,as),spr=smooth(4.2,5.7,as),mv=smooth(.08,.8,as);
  const G_=GAIT(h),W=G_[0],R_=G_[1],S_=G_[2],bk=(h.look&&h.look.k||1)*(h._phy&&h._phy.hgt||1),L=lerp(lerp(W.dist,R_.dist,run),S_.dist,spr)*bk*(run>0?1:lerp(.8,1,smooth(.4,1.1,as)));   // taller people take longer steps
  h.mph=(h.mph||0)+dt*Math.max(h.asp,.0)/L;
  const iph=(game.time+(h.sd||0)*5)/MC.idle.per,gph=(game.time+(h.sd||0)*3)/MC.guard.per;
  const isP=h===player.hum,wep=isP?player.cur:h.weapon,a=h.act&&h.act.n,dead=h.dead||h.down>0,air=!h.onG&&!dead;
  // melee: real punch / kick / bat clips, a fighting stance between blows
  const fighting=h.punch>0&&!dead&&!h.sit&&!h.swim;
  if(fighting&&!h.clip){h.clip=wep==='bat'?'bat':h.mvk||(h.kick?'kick':h.pside===-1?'jab':((h.sd*7|0)%3===0?'hook':'cross'));h.clipT=0}
  if(h.clip){h.clipT+=dt;const C_=MC[h.clip],dur=CLIPDUR[h.clip]||.46;if(h.clipT>=dur||dead){h.clip=null}else h.clipU=h.clipT/dur}
  if(h.punch>.95&&h.clip&&h.clipT>.12){h.clip=null;h.clip=wep==='bat'?'bat':h.mvk||(h.kick?'kick':h.pside===-1?'jab':'cross');h.clipT=0;h.clipU=0}
  if(fighting||h.clip)h.guardT=2.6;else h.guardT=Math.max(0,(h.guardT||0)-dt);
  const wantGuard=(wep==='fist'||!wep)&&!dead&&!h.sit&&((h.guardT||0)>0||(isP&&inp.aim&&player.cur==='fist'));
  const a2=a,armsOv=dead||air||h.sit||h.hands||h.state==='cower'||(h.aim>.02&&!h.clip)||(!!a2&&!h.clip)||(wep&&wep!=='fist'&&wep!=='pistol'&&wep!=='bat'&&!h.clip)||(!h.clip&&!wantGuard&&mv<.2&&h.kind==='ped'&&Math.floor(h.sd||0)%6>0)?1:0;
  const legsOv=dead||air||h.sit||h.state==='cower'||h.land>0||a2==='getin'||a2==='pick'?1:0;
  const bodyOv=dead||air||h.sit||h.state==='cower'||a2==='getin'||a2==='pick'?1:(h.aim>.02&&!h.clip)?.7:0;
  const k=1-Math.exp(-dt*12),M=h.moW||(h.moW=[armsOv,legsOv,bodyOv,0,0]);M[0]+=(armsOv-M[0])*k;M[1]+=(legsOv-M[1])*k;M[2]+=(bodyOv-M[2])*k;
  M[3]+=((wantGuard?1:0)-M[3])*(1-Math.exp(-dt*8));
  const actW=h.clip?Math.min(smooth(0,.07,h.clipU),1-smooth(.86,1,h.clipU)*(M[3]>.5?0:1)):0;M[4]+=(actW-M[4])*(1-Math.exp(-dt*30));
  const C_=h.clip?MC[h.clip]:null,u=h.clipU||0,gu=.015+.02*(1+Math.sin(game.time*4.2+(h.sd||0)));
  for(let j=0;j<16;j++){
    const ov=j<4?M[2]:j<10?M[0]:M[1],w=1-ov;if(w<.01)continue;
    clipQ(W,h.mph,j,_mq[j]);if(run>0){clipQ(R_,h.mph,j,_mq2);_mq[j].slerp(_mq2,run)}if(spr>0){clipQ(S_,h.mph,j,_mq2);_mq[j].slerp(_mq2,spr)}
    if(mv<1){clipQ(MC.idle,iph,j,_mq2);_mqa.identity().slerp(_mq2,j<1||j>9?.12:j<4?.45:.3);_mqa.slerp(_mq[j],mv);_mq[j].copy(_mqa)}
    // stance: upper body always, legs/hips only when standing still
    const lower=j===0||j>9,still=1-mv;
    if(M[3]>.01){actQ(MC.cross,gu,j,_mqc);_mq[j].slerp(_mqc,M[3]*(lower?still*.85:1))}
    if(C_&&M[4]>.01){actQ(C_,u,j,_mqc);const lw=FULLB[h.clip]?1:lower?still*.9:1;_mq[j].slerp(_mqc,M[4]*lw)}
    b[j].quaternion.slerp(_mq[j],w)}
  const hw=1-Math.max(M[1],M[2]);if(hw>.01){let y=lerp(clipH(W,h.mph),clipH(R_,h.mph),run);if(spr>0)y=lerp(y,clipH(S_,h.mph),spr);y=MC.h0+y*mv;
    if(M[3]>.01)y=lerp(y,actH(MC.cross,gu)-.012*(1+Math.sin(game.time*6+(h.sd||0))),M[3]*(1-mv));if(C_&&M[4]>.01)y=lerp(y,actH(C_,u)-(h.clip==='body'?.12:0),M[4]*(FULLB[h.clip]?1:1-mv));b[0].position.y=lerp(b[0].position.y,BP.hips[2]+y-MC.h0,hw)}
  // upright, steady back: pull spine and chest toward the neutral standing posture and take most of the forward pitch out of the pelvis
  if(!dead&&!air&&!h.sit&&!h.swim&&!(h.clip&&M[4]>.3)){const up=.6*(1-M[2])*(1-mv);if(up>.01){_e.setFromQuaternion(b[0].quaternion,'YXZ');_e.x*=1-.65*up;_e.z*=1-.4*up;b[0].quaternion.setFromEuler(_e);_mqc.identity();b[1].quaternion.slerp(_mqc,up);b[2].quaternion.slerp(_mqc,up*.85)}}
  // give limbs room: open the arms away from the torso and keep the feet tracking under the hips
  {const AA=[.05*(1-mv),0,0],aw=(1-M[0])*(1-.6*M[3]),lw=1-M[1];
   if(aw>.01){for(const[k,sg]of[[4,1],[7,-1]]){_e.set(0,0,sg*AA[0]*aw);b[k].quaternion.premultiply(_mqc.setFromEuler(_e))}for(const[k,sg]of[[5,1],[8,-1]]){_e.set(0,0,sg*AA[1]*aw);b[k].quaternion.premultiply(_mqc.setFromEuler(_e))}}
   if(lw>.01){for(const[k,sg]of[[10,1],[13,-1]]){_e.set(0,0,sg*AA[2]*lw);b[k].quaternion.premultiply(_mqc.setFromEuler(_e))}for(const[k,sg]of[[12,1],[15,-1]]){_e.set(0,0,-sg*AA[2]*lw*.85);b[k].quaternion.multiply(_mqc.setFromEuler(_e))}}}
  // fighting stance: fists up in front of the face, elbows down, hands a shoulder apart
  {const gw=M[3]*(1-M[4])*(1-M[0]);if(gw>.01){for(const[k,sg]of[[4,1],[7,-1]]){_e.set(-.22*gw,0,sg*.12*gw);b[k].quaternion.premultiply(_mqc.setFromEuler(_e))}for(const k of[5,8]){_e.set(.38*gw,0,0);b[k].quaternion.premultiply(_mqc.setFromEuler(_e))}}}
  // momentum: lean into acceleration, rock back when braking; keep the head steady like a real walker
  if(!dead&&!air&&hw>.01){const acc=dt>0?(as-(h.asP===undefined?as:h.asP))/dt:0;h.asP=as;h.accF=lerp(h.accF||0,clamp(acc,-8,8),1-Math.exp(-dt*3));h.accL=lerp(h.accL||0,clamp(h.accF*.022,-.09,.1),1-Math.exp(-dt*2.5));
    if(Math.abs(h.accL)>.003){_e.set(h.accL*hw,0,0);b[1].quaternion.premultiply(_mqc.setFromEuler(_e));_e.set(-h.accL*.5*hw,0,0);b[3].quaternion.premultiply(_mqc.setFromEuler(_e))}
    }
  // bank into turns like a real runner
  if(!dead&&!air&&hw>.01){const dh=wrap(h.h-(h.hP===undefined?h.h:h.hP));h.hP=h.h;const rate=dt>0?dh/dt:0;h.lean=lerp(h.lean||0,clamp(-rate*as*.013,-.15,.15)*run,1-Math.exp(-dt*5));if(Math.abs(h.lean)>.002){_e.set(0,0,h.lean*mv*hw);b[0].quaternion.premultiply(_mqc.setFromEuler(_e))}}
  if(h.clip==='body'&&M[4]>.01){_e.set(.38*M[4],0,0);b[1].quaternion.premultiply(_mqc.setFromEuler(_e));_e.set(.12*M[4],0,0);b[2].quaternion.premultiply(_mqc.setFromEuler(_e))}
  // hit reaction: snap the torso and head back from the blow
  if(h.flinch>0&&!dead){const q=Math.sin(Math.min(1,h.flinch)*PI*.5),sd=(Math.floor(h.sd||0)%2?1:-1);_e.set(-.32*q,.2*q*sd,.1*q*sd);b[1].quaternion.multiply(_mqc.setFromEuler(_e));_e.set(-.22*q,.1*q*sd,0);b[2].quaternion.multiply(_mqc.setFromEuler(_e));_e.set(-.35*q,-.25*q*sd,.15*q*sd);b[3].quaternion.multiply(_mqc.setFromEuler(_e))}
  // hands: closed fists when fighting or holding something, relaxed otherwise
  h.fistW=lerp(h.fistW||.2,(h.clip||M[3]>.3||(wep&&wep!=='fist')||h.idleProp||h.sit==='car')?1:lerp(.22,.62,run),1-Math.exp(-dt*14));
}
