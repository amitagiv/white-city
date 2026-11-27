import sys
BOX=open('ext/box.js').read()
DEC=r"""
/* ---------- boxing moves (CMU mocap): uppercuts, power hook, knee; body shot reuses the cross with a bent torso ---------- */
for(const k in BOXMC){const c=BOXMC[k],b=atob(c.q),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);const q=new Int16Array(u.buffer),f=new Float32Array(q.length);for(let i=0;i<q.length;i++)f[i]=q[i]/32767;MC[k]={q:f,h:c.h,n:c.h.length,per:c.per,dist:0}}
MC.body=MC.cross;
const CLIPDUR={kick:.78,bat:.72,upper:.5,upper2:.7,hook2:.5,knee:.62,body:.5},FULLB={kick:1,knee:1,upper2:1,body:1};
"""
STRIKE=r"""
/* ---------- melee: GTA-style combo chains, guard combos, kick (V), knee (B), slip (Space while guarding) ---------- */
const MOVES_M={jab:{d:14,cd:.27,r:1.9,s:-1},cross:{d:20,cd:.34,r:1.9,s:1},hook:{d:24,cd:.4,r:1.8,s:-1},upper:{d:28,cd:.44,r:1.7,s:1,kd:.35},
  body:{d:18,cd:.34,r:1.8,s:1},hook2:{d:25,cd:.42,r:1.8,s:1},upper2:{d:34,cd:.68,r:1.75,s:1,kd:.7},knee:{d:26,cd:.55,r:1.4,s:1,kd:.4,k:1},kick:{d:28,cd:.7,r:2.3,s:1,kd:.5,k:1}};
const CHAIN=['jab','cross','hook','upper'],GCHAIN=['jab','body','hook2','upper2'];
function meleeStrike(mv){const h=player.hum,w=player.cur;if(player.car||player.veh||h.down>0||h.swim||(h.mv&&h.mv.lock))return;const M=w==='bat'?{d:42,cd:WEP.bat.rate,r:2.3,s:1,kd:.6}:MOVES_M[mv];
  inp.held=true;player.cd=M.cd;h.punch=1;h.pside=M.s;h.kick=!!M.k;h.mvk=w==='bat'?null:mv;h.clip=null;
  let best=null,bd=M.r;for(const o of humans){if(o===h||o.dead||o.hide)continue;const dx=o.x-h.x,dz=o.z-h.z,d=hyp(dx,dz);if(d<bd&&Math.abs(wrap(Math.atan2(dx,dz)-h.h))<1.1){bd=d;best=o}}
  if(best){h.h=wrap(h.h+wrap(Math.atan2(best.x-h.x,best.z-h.z)-h.h)*.7);setTimeout(()=>{if(best.dead||hyp(best.x-h.x,best.z-h.z)>M.r+.6)return;sfx('punch');const n=1/(hyp(best.x-h.x,best.z-h.z)||1),dx=(best.x-h.x)*n,dz=(best.z-h.z)*n,kd=Math.random()<(M.kd||.1),f=mv==='upper2'||mv==='kick'?3.2:2.4;
      if(best.remote)MP.hit(best,M.d,dx*f,dz*f,kd);else hurtHuman(best,M.d,'player',dx*f,dz*f,kd);if(mv==='upper2'||mv==='kick'||mv==='upper')shake=Math.max(shake,.18)},w==='bat'?160:mv==='kick'||mv==='upper2'?260:mv==='knee'?220:120)}
  else if(!NAT.hit(h,w))sfx('swing')}
window.__strike=m=>meleeStrike(m);window.__slip=()=>{const h=player.hum;h.slipT=.42;h.slipS=1};function nextCombo(){const h=player.hum,guard=inp.aim;if(game.time-(game.comboT||0)>1.1)game.comboI=0;game.comboT=game.time;const c=(guard?GCHAIN:CHAIN)[(game.comboI||0)%4];game.comboI=(game.comboI||0)+1;return c}
"""
R=[
("  // hit reaction: snap the torso","  if(h.clip==='body'&&M[4]>.01){_e.set(.38*M[4],0,0);b[1].quaternion.premultiply(_mqc.setFromEuler(_e));_e.set(.12*M[4],0,0);b[2].quaternion.premultiply(_mqc.setFromEuler(_e))}\n  // hit reaction: snap the torso"),
("if((h.asp||0)>5.2&&!aiming){h.crouch=false;playMove(h,'diveroll',{lock:true,sp:1.3,sc:1.3})}","if(inp.aim&&player.cur==='fist'){h.slipT=.42;h.slipS=ax?Math.sign(ax):(Math.random()<.5?-1:1)}else if((h.asp||0)>5.2&&!aiming){h.crouch=false;playMove(h,'diveroll',{lock:true,sp:1.3,sc:1.3})}"),
("  if(hipY!==null&&hipW>0)b[0].position.y=lerp(b[0].position.y,hipY,hipW);","  if(hipY!==null&&hipW>0)b[0].position.y=lerp(b[0].position.y,hipY,hipW);\n  if(h.slipT>0){h.slipT=Math.max(0,h.slipT-dt);const s=Math.sin(PI*(1-h.slipT/.42));_ve.set(.32*s,0,-h.slipS*.34*s);b[1].quaternion.premultiply(_vq.setFromEuler(_ve));b[0].position.y-=.2*s;for(const k of[11,14]){_ve.set(-.5*s,0,0);b[k].quaternion.premultiply(_vq.setFromEuler(_ve))}}"),
("o.h0=s/o.idle.h.length;return o})();","o.h0=s/o.idle.h.length;return o})();\n"+BOX+DEC),
("if(fighting&&!h.clip){h.clip=h.kick?'kick':wep==='bat'?'bat':h.pside===-1?'jab':((h.sd*7|0)%3===0?'hook':'cross');h.clipT=0}",
 "if(fighting&&!h.clip){h.clip=wep==='bat'?'bat':h.mvk||(h.kick?'kick':h.pside===-1?'jab':((h.sd*7|0)%3===0?'hook':'cross'));h.clipT=0}"),
("const C_=MC[h.clip],dur=h.clip==='kick'?.78:h.clip==='bat'?.72:.46;","const C_=MC[h.clip],dur=CLIPDUR[h.clip]||.46;"),
("if(h.punch>.95&&h.clip&&h.clipT>.12){h.clip=null;h.clip=h.kick?'kick':wep==='bat'?'bat':h.pside===-1?'jab':'cross';h.clipT=0;h.clipU=0}",
 "if(h.punch>.95&&h.clip&&h.clipT>.12){h.clip=null;h.clip=wep==='bat'?'bat':h.mvk||(h.kick?'kick':h.pside===-1?'jab':'cross');h.clipT=0;h.clipU=0}"),
("const lw=h.clip==='kick'?1:lower?still*.9:1;","const lw=FULLB[h.clip]?1:lower?still*.9:1;"),
("if(C_&&M[4]>.01)y=lerp(y,actH(C_,u),M[4]*(h.clip==='kick'?1:1-mv));","if(C_&&M[4]>.01)y=lerp(y,actH(C_,u)-(h.clip==='body'?.12:0),M[4]*(FULLB[h.clip]?1:1-mv));"),
("  if(w==='fist'||w==='bat'){if(player.car||h.down>0)return;inp.held=true;player.cd=W.rate;h.punch=1;h.pside=h.pside===1?-1:1;game.combo=((game.combo||0)+1)%3;h.kick=w==='fist'&&game.combo===2;",
 "  if(w==='fist'||w==='bat'){meleeStrike(w==='bat'?'bat':nextCombo());return;"),
("  else if(code==='KeyC'&&!player.car&&!player.veh){","  else if((code==='KeyV'||code==='KeyB')&&!player.car&&!player.veh&&player.cur==='fist'&&player.cd<=0){meleeStrike(code==='KeyV'?'kick':'knee')}\n  else if(code==='KeyC'&&!player.car&&!player.veh){"),
("function playerFire(dt){",STRIKE+"function playerFire(dt){"),
("['Shift+Space','צלילה וגלגול קדימה'],","['Shift+Space','צלילה וגלגול קדימה'],['לחיצה שמאלית (אגרופים)','קומבו: ג׳אב, קרוס, הוק, אפרקאט'],['קליק ימני + שמאלית','קומבו מגננה: ג׳אב, לגוף, הוק חזק, אפרקאט עוצמתי'],['V / B','בעיטה / ברך'],['קליק ימני + Space','התחמקות (סליפ)'],"),
]
for fn in sys.argv[1:]:
    s=open(fn).read()
    for a,b in R:
        c=s.count(a);assert c==1,(fn,c,a[:60]);s=s.replace(a,b)
    open(fn,'w').write(s)
print('build16 ok')
