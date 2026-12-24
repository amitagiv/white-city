/* ---------- HUD ---------- */
const STR_NS=['הירקון','בן יהודה','דיזנגוף','המלך ג׳ורג׳','אבן גבירול','ויצמן','נמיר','דרך בגין','איילון'],STR_EW=['נורדאו','ארלוזורוב','גורדון','פרישמן','בוגרשוב','אלנבי','שדרות רוטשילד','יהודה הלוי','דרך שלמה'];
const stName=s=>/^(דרך|שדרות)/.test(s)?s:'רחוב '+s;
const zoneName=(x,z)=>{if(INTON)return INT.name;const r=ISR.zone(x,z);if(r)return r;if(onPier(x,z))return'נמל תל אביב';if(z<-284&&Math.abs(x)<220)return'הרצליה · האי';if(z>284&&Math.abs(x)<240)return inTown(x,z,4)?'כפר בן שמן':'יער בן שמן';if(isleD(x,z)>268)return'חוף גורדון';
  if(Math.abs(x)<HALF+RH&&Math.abs(z)<HALF+RH){const u=((x+HALF)%P+P)%P,v=((z+HALF)%P+P)%P,ri=Math.round((x+HALF)/P),rj=Math.round((z+HALF)/P),rx=u<RH||u>P-RH,rz=v<RH||v>P-RH;if(rx&&rz)return STR_NS[ri]+' פינת '+STR_EW[rj];if(rx)return stName(STR_NS[ri]);if(rz)return stName(STR_EW[rj])}
  const i=Math.floor((x+HALF)/P),j=Math.floor((z+HALF)/P);if(i<0||j<0||i>=N||j>=N)return'הטיילת';if(i>=3&&i<=6&&j>=1&&j<=4)return'מרכז העיר · מגדלי רוטשילד';if(i<=2&&j>=5)return'יפו העתיקה';if(j>=5)return'פלורנטין';if(j<=1)return'הצפון הישן';return i<3?'כרם התימנים':'שרונה'};window.__zoneName=zoneName;
const setT=(id,v)=>{const e=$(id);if(e._v!==v){e._v=v;e.textContent=v}};
const show=(id,v)=>$(id).classList.toggle('hidden',!v);
// v132: every map (big map, minimap, Even Yehuda, the Sharon) is drawn in the style of the GovMap street map
const GMC=window.__GMC={sea:'#a7cfeb',shal:'#bddcf1',land:'#f2efe9',sand:'#f6edd2',park:'#cfe6b8',wood:'#b7d79e',bld:'#ddd6cb',bldE:'#b9afa1',bldT:'#d2cabf',road:'#ffffff',roadE:'#cbc3b6',main:'#fdeaa2',mainE:'#dfbd62',hwy:'#f8c46c',hwyE:'#d18f35',path:'#e3d7c3',water:'#a7cfeb',txt:'#4b4741',deck:'#e6e2db'};
const mapBase=document.createElement('canvas');const MS=1.6,MR=930;mapBase.width=mapBase.height=MR*2*MS;
(function(){const g=mapBase.getContext('2d');g.scale(MS,MS);g.translate(MR,MR);g.fillStyle=GMC.sea;g.fillRect(-MR,-MR,MR*2,MR*2);const rr=(r,c)=>{g.fillStyle=c;const q=r-262,s=262;g.beginPath();g.moveTo(-s,-s-q);g.arcTo(s+q,-s-q,s+q,s,q);g.lineTo(s,-s-q);g.arcTo(s+q,-s-q,s+q,-s,q);g.arcTo(s+q,s+q,s,s+q,q);g.arcTo(-s-q,s+q,-s-q,s,q);g.arcTo(-s-q,-s-q,-s,-s-q,q);g.fill()};
  rr(304,GMC.sand);g.fillStyle=GMC.land;g.fillRect(-272,-272,544,544);g.fillStyle=GMC.road;g.fillRect(-264,-264,528,528);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const c=blockC(i,j),t=blockType(i,j);g.fillStyle=t==='P'?GMC.park:t==='L'||t==='G'?GMC.deck:t==='S'?GMC.sand:GMC.land;g.fillRect(c.x-24,c.z-24,48,48);g.strokeStyle=GMC.roadE;g.lineWidth=.9;g.strokeRect(c.x-24.4,c.z-24.4,48.8,48.8)}
  for(const b of boxes){if(b.h<2)continue;g.fillStyle=b.h>30?GMC.bldT:GMC.bld;g.fillRect(b.x0,b.z0,b.x1-b.x0,b.z1-b.z0);g.strokeStyle=GMC.bldE;g.lineWidth=.6;g.strokeRect(b.x0,b.z0,b.x1-b.x0,b.z1-b.z0)}
  g.fillStyle=GMC.deck;g.fillRect(PIER.x0,PIER.z0,PIER.x1-PIER.x0,PIER.z1-PIER.z0);g.fillStyle='#d8793c';for(const r of ramps){g.save();g.translate(r.x,r.z);g.rotate(Math.atan2(r.d[1],r.d[0]));g.fillRect(0,-3,r.L,6);g.restore()}
})();
function route(t){
  const near_=p=>[clamp(Math.round((p.x+HALF)/P),0,N),clamp(Math.round((p.z+HALF)/P),0,N)];
  const a=near_(focus),b=near_(t),l=[[focus.x,focus.z]];if(hyp(t.x-focus.x,t.z-focus.z)<50){l.push([t.x,t.z]);return l}
  l.push([roadC(a[0]),roadC(a[1])],[roadC(b[0]),roadC(a[1])],[roadC(b[0]),roadC(b[1])],[t.x,t.z]);
  if(l.length>2&&(l[2][0]-l[1][0])*(focus.x-l[1][0])>0&&Math.abs(focus.z-l[1][1])<12)l.splice(1,1);
  return l}
function blips(){
  const l=[];SPOT.garage.forEach(g=>l.push([g.x,g.z,'#1fa3a8',0]));for(const S of SHOPS)l.push([S.door[0],S.door[1],{food:'#ff8a6b',store:'#ffe14a',gun:'#b78cff',wear:'#f59bd0'}[S.K.cat],0,S.K.cat==='gun'?7:5]);l.push([SPOT.hospital.x,SPOT.hospital.z,'#5fd08a',0]);
  const o=offer();if(o)l.push([o.pos.x,o.pos.z,'#ffb25c',1]);const t=target();if(t)l.push([t.x,t.z,'#e0523f',1]);
  if(mission){const s=mission.d.st[mission.s];if(s&&s.bad)for(const h of s.bad(mission))if(!h.dead)l.push([h.x,h.z,'#ff3b3b',0,3]);if(mission.rc&&mission.s===2)for(const c of mission.rc)l.push([c.x,c.z,'#ffffff',0,4])}
  if(player.stars){for(const c of cars)if(c.cop&&c.ai&&c.ai.mode==='cop')l.push([c.x,c.z,Math.floor(game.time*4)%2?'#ff4a4a':'#4a86ff',0]);for(const h of humans)if(h.kind==='cop'&&!h.dead)l.push([h.x,h.z,'#4a86ff',0,3])}
  VEH.blips(l);return l}
const mini=$('mini').getContext('2d');
// v132: tap / click the minimap = open the big map (phones too)
{const mc=$('mini');mc.style.pointerEvents='auto';mc.style.cursor='pointer';mc.style.touchAction='none';const stop=e=>e.stopPropagation();
  for(const ev of['pointerdown','touchstart','mousedown'])mc.addEventListener(ev,stop,{passive:true});
  mc.addEventListener('pointerup',e=>{e.stopPropagation();e.preventDefault();try{if(game.mode==='play')openMap()}catch(_){}})}
function drawMini(){
  const W=392,H=300,s=player.car?1.25:1.9;mini.setTransform(1,0,0,1,0,0);mini.fillStyle=GMC.sea;mini.fillRect(0,0,W,H);
  const rot=-PI/2-Math.atan2(Math.cos(camYaw),Math.sin(camYaw));
  mini.translate(W/2,H*.6);mini.rotate(rot);mini.scale(s,s);mini.translate(-focus.x,-focus.z);WM.mini(mini);mini.drawImage(mapBase,-MR,-MR,MR*2,MR*2);
  const t=target()||(offer()?{x:offer().pos.x,z:offer().pos.z}:null);
  if(t){const r=route(t);mini.strokeStyle='#ff9d3c';mini.lineWidth=4.5/s*1.4;mini.lineJoin='round';mini.beginPath();r.forEach((p,k)=>k?mini.lineTo(p[0],p[1]):mini.moveTo(p[0],p[1]));mini.stroke()}
  mini.setTransform(1,0,0,1,0,0);const c=Math.cos(rot),q=Math.sin(rot);
  for(const b of blips()){let dx=(b[0]-focus.x)*s,dz=(b[1]-focus.z)*s,x=dx*c-dz*q+W/2,y=dx*q+dz*c+H*.6;const out=x<12||y<12||x>W-12||y>H-12;if(out&&!b[3])continue;x=clamp(x,12,W-12);y=clamp(y,12,H-12);mini.fillStyle='#10262e';mini.beginPath();mini.arc(x,y,(b[4]||7)+3,0,7);mini.fill();mini.fillStyle=b[2];mini.beginPath();mini.arc(x,y,b[4]||7,0,7);mini.fill()}
  const hd=player.car?player.car.h:player.hum.h,a=wrap(camYaw-hd);mini.translate(W/2,H*.6);mini.rotate(a);mini.fillStyle='#10262e';mini.beginPath();mini.moveTo(0,-17);mini.lineTo(12,13);mini.lineTo(0,7);mini.lineTo(-12,13);mini.fill();mini.fillStyle='#fff';mini.beginPath();mini.moveTo(0,-12);mini.lineTo(8,9);mini.lineTo(0,4);mini.lineTo(-8,9);mini.fill();
}
function drawBig(){WM.open();try{M3D.open()}catch(e){console.warn('M3D',e)}return;
  const c=$('bigmap'),g=c.getContext('2d'),s=900/(MR*2);g.setTransform(1,0,0,1,0,0);g.drawImage(mapBase,0,0,900,900);g.setTransform(s,0,0,s,450,450);
  const t=target()||(offer()?offer().pos:null);if(t){g.strokeStyle='#ff9d3c';g.lineWidth=5;g.lineJoin='round';g.beginPath();route(t).forEach((p,k)=>k?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke()}
  for(const b of blips()){g.fillStyle='#10262e';g.beginPath();g.arc(b[0],b[1],11,0,7);g.fill();g.fillStyle=b[2];g.beginPath();g.arc(b[0],b[1],8,0,7);g.fill()}
  const h=player.car?player.car.h:player.hum.h;g.save();g.translate(focus.x,focus.z);g.rotate(PI-h);g.fillStyle='#10262e';g.beginPath();g.moveTo(0,-19);g.lineTo(14,15);g.lineTo(0,8);g.lineTo(-14,15);g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(0,-13);g.lineTo(9,10);g.lineTo(0,5);g.lineTo(-9,10);g.fill();g.restore();
}
/*@include src/worldmap.js*/;try{const E=window.__EYC&&__EYC.MIMG();if(E)q.drawImage(E.c,E.x,E.z,E.w,E.h)}catch(e){}},get ready(){return ready},V,start}})();
/*@include src/map3d.js*/
window.__WM=WM;

/*@include src/flytouch.js*/
let hudT=0,miniT=0;
function updateHUD(dt){
  hudT-=dt;miniT-=dt;
  if(game.toastT>0){game.toastT-=dt;if(game.toastT<=0)$('toast').textContent=''}
  if(game.sub.length){const s=game.sub[0];if(!s.on){s.on=true;const e=$('sub');e.textContent='';if(s.who){const b=document.createElement('b');b.textContent=s.who+': ';e.appendChild(b)}e.appendChild(document.createTextNode(s.text))}s.t-=dt;if(s.t<=0){game.sub.shift();if(!game.sub.length)$('sub').textContent=''}}else if($('sub').textContent)$('sub').textContent='';
  player.hurt=Math.max(0,player.hurt-dt*1.4);$('hurt').style.opacity=Math.min(1,player.hurt+(player.hp<25?.28:0)).toFixed(2);
  game.hitT=Math.max(0,(game.hitT||0)-dt);$('cross').classList.toggle('hit',game.hitT>0);show('cross',!!GUNS[player.cur]&&game.mode==='play'&&!player.seq&&!(player.car&&player.cur==='shotgun'));
  if(miniT<=0){miniT=.033;drawMini()}
  if(hudT>0)return;hudT=.08;
  updatePrompt();const pe=$('prompt');if(prompt){const key=(prompt.k||'')+prompt.t;if(pe._k!==key){pe._k=key;pe.textContent='';if(prompt.k){const b=document.createElement('kbd');b.textContent=isTouch()?(prompt.k==='F'?'רכב':'פעולה'):prompt.k;pe.append(b,' ')}pe.append(prompt.t)}}show('prompt',!!prompt&&game.mode==='play');
  setT('money','₪'+player.money.toLocaleString('en-US'));const st=$('stars');if(st._v!==player.stars){st._v=player.stars;[...st.children].forEach((e,k)=>e.classList.toggle('on',k<player.stars))}st.classList.toggle('evade',player.stars>0&&player.unseen>3);
  {const w=player.cur,g=!!GUNS[w],m=g?Math.min(player.ammo[w],player.mag[w]===undefined?WEP[w].mag:player.mag[w]):0;setT('gun',WEP[w].n+(g?player.rl>0?' · טוען…':' · '+m+' / '+(player.ammo[w]-m):''))}setT('clock',String(Math.floor(game.hour)).padStart(2,'0')+':'+String(Math.floor(game.hour%1*60)).padStart(2,'0')+'  '+WX.icon()+' '+Math.round(WX.temp)+'°');
  $('hp').firstChild.style.width=clamp(player.hp,0,100)+'%';$('hp').classList.toggle('low',player.hp<30);$('ar').firstChild.style.width=clamp(player.armor,0,100)+'%';
  show('speed',!!player.car);if(player.car){const c=player.car;setT('kmh',String(Math.round(Math.abs(c.vf)*3.6)));setT('carname',c.t.n);$('carhp').firstChild.style.width=clamp(c.hp/c.t.hp*100,0,100)+'%'}
  let t='',x='',tm='';if(mission){const s=mission.d.st[mission.s];t=mission.d.t;x=mission.txt||(s?s.o:'');if(s&&s.car&&mission.car&&player.car!==mission.car&&mission.s>0)x='חזרו לרכב המשימה';if(mission.timer>0)tm=Math.floor(mission.timer/60)+':'+String(Math.floor(mission.timer%60)).padStart(2,'0')}
  else if(taxi){t='משמרת מונית';x=taxi.s?'הסיעו את הנוסע ליעד ועצרו':'עצרו ליד הנוסע';tm=String(Math.ceil(taxi.t))}
  else if(offer()&&!player.stars){t=offer().t;x='פגשו את '+offer().who+'. הסימון הכתום במפה'}
  setT('objt',t);setT('objx',x);setT('timer',tm);
  const z=zoneName(focus.x,focus.z);if(z!==game.zone){game.zone=z;const e=$('zone');e.textContent=z;e.style.opacity=1;game.zT=2.6}if(game.zT>0){game.zT-=.08;if(game.zT<=0)$('zone').style.opacity=0}
}
