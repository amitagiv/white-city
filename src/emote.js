/* ---------- emotes: 29 motion-captured actions (CMU mocap) the player — and people in the street — can perform ---------- */
const EM=(()=>{const o={};for(const k in EMOTES){const c=EMOTES[k],b=atob(c.q),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);const q=new Int16Array(u.buffer),f=new Float32Array(q.length);for(let i=0;i<q.length;i++)f[i]=q[i]/32767;o[k]={q:f,h:c.h,x:c.x,z:c.z,n:c.h.length,per:c.per,loop:c.loop}}return o})();
const EMLIST=[['salsa','סלסה','💃'],['chicken','ריקוד התרנגולת','🐔'],['drums','תופים באוויר','🥁'],['shadowbox','אגרוף צללים','🥊'],['jacks','קפיצות פיסוק','🤸'],['squat','סקוואט','🏋️'],
 ['warmup','חימום','🔄'],['stretch','מתיחות','🙆'],['taichi','טאי צ׳י','☯️'],['wave','נפנוף','👋'],['cheer','ידיים למעלה','🙌'],['laugh','צחוק','😂'],
 ['phone','שיחת טלפון','📱'],['dial','חיוג','☎️'],['drink','שתייה','🥤'],['smoke','עישון','🚬'],['sweep','טאטוא','🧹'],['pickup','הרמת חפץ','📦'],
 ['duck','התכופפות','🦆'],['archery','קשת וחץ','🏹'],['soccer','בעיטה בכדור','⚽'],['jumpfwd','קפיצה קדימה','🦘'],['cartwheel','גלגלון','🤸‍♂️'],['cartwheels','גלגלונים','🌀'],
 ['backflip','סלטה אחורית','🔙'],['flip2','סלטה','🤾'],['handstand','עמידת ידיים','🙃'],['kickflip','בעיטת סלטה','🦵'],['breakdance','ברייקדאנס','🕺']];
const _eq=new THREE.Quaternion(),_eq2=new THREE.Quaternion();
function startEmote(h,k){if(!EM[k]||h.dead||h.down>0||h.sit)return;h.emote={k,t:0,w:h.emote?h.emote.w:0,px:0,pz:0,stop:false}}
function stopEmote(h){if(h.emote)h.emote.stop=true}
function emotePose(h,b,dt,car){
  const E=h.emote;if(!E)return;if(car||h.dead||h.down>0||h.swim){h.emote=null;return}
  const C=EM[E.k];E.t+=dt;
  if(!C.loop&&E.t>=C.per)E.stop=true;
  E.w=E.stop?Math.max(0,E.w-dt*4):Math.min(1,E.w+dt*5);
  if(E.stop&&E.w<=0){h.emote=null;return}
  const u=C.loop?(E.t/C.per)%1:Math.min(.999,E.t/C.per),w=E.w*E.w*(3-2*E.w);
  for(let j=0;j<16;j++){if(C.loop)clipQ(C,u,j,_eq);else actQ(C,u,j,_eq);b[j].quaternion.slerp(_eq,w)}
  const hy=C.loop?clipH(C,u):actH(C,u);b[0].position.y=lerp(b[0].position.y,BP.hips[2]+hy-MC.h0+.0,w);
  if(!C.loop&&!h.remote&&!E.stop){ // travelling moves (cartwheels, flips, kicks) carry the body along
    const t=u*(C.n-1),a=Math.min(C.n-2,Math.floor(t)),f=t-a,x=C.x[a]*(1-f)+C.x[a+1]*f,z=C.z[a]*(1-f)+C.z[a+1]*f,dx=x-E.px,dz=z-E.pz;E.px=x;E.pz=z;
    const s=Math.sin(h.h),c=Math.cos(h.h);const r=pushOut(h.x+dx*c+dz*s,h.z-dx*s+dz*c,.3,h.y);h.x=r.x;h.z=r.z}
}
// ---------- menu (G) ----------
const EMUI=(()=>{let el=null,open=false;
  function build(){el=document.createElement('div');el.style.cssText='position:fixed;inset:0;z-index:60;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.35);direction:rtl;font-family:system-ui,sans-serif';
    const box=document.createElement('div');box.style.cssText='background:rgba(18,22,28,.88);border-radius:16px;padding:16px 18px;max-width:760px;color:#fff;box-shadow:0 10px 40px rgba(0,0,0,.5)';
    const t=document.createElement('div');t.textContent='אנימציות — בחרו פעולה (G לסגירה, תנועה מבטלת)';t.style.cssText='font-weight:700;margin-bottom:10px;font-size:15px';box.appendChild(t);
    const g=document.createElement('div');g.style.cssText='display:grid;grid-template-columns:repeat(6,1fr);gap:7px';
    for(const[k,n,i]of EMLIST){const b=document.createElement('button');b.style.cssText='background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.15);color:#fff;border-radius:10px;padding:8px 4px;cursor:pointer;font-size:12px;line-height:1.3';
      b.innerHTML='<div style="font-size:22px">'+i+'</div>';const s=document.createElement('div');s.textContent=n;b.appendChild(s);
      b.onmouseenter=()=>b.style.background='rgba(255,180,80,.35)';b.onmouseleave=()=>b.style.background='rgba(255,255,255,.08)';
      b.onclick=e=>{e.stopPropagation();close();if(!player.car&&!player.veh)startEmote(player.hum,k);try{canvas.focus();lock()}catch(_){}};g.appendChild(b)}
    box.appendChild(g);el.appendChild(box);el.onclick=()=>close();document.body.appendChild(el)}
  function toggle(){if(!el)build();open=!open;el.style.display=open?'flex':'none';if(open){try{document.exitPointerLock()}catch(_){}}}
  function close(){if(open)toggle()}
  return{toggle,close,get open(){return open}}})();
// people in the street sometimes do things too
const AMB=['phone','smoke','drink','laugh','dial','stretch','wave','warmup'];
function ambientEmote(h,dt){if(h.kind!=='ped'||h.emote||h.dead||h.sit||h.act||h.flee>0)return;if((h.sp||0)>.15||h.state==='walk'&&(h.sp||0)>.05)return;
  h.emT=(h.emT===undefined?3+Math.random()*12:h.emT)-dt;if(h.emT<0){h.emT=14+Math.random()*25;if(Math.random()<.55)startEmote(h,AMB[Math.floor(Math.random()*AMB.length)])}}
window.__emote=k=>startEmote(player.hum,k);
window.__EMP=Object.fromEntries(Object.entries(EM).map(([k,c])=>[k,c.per]));
