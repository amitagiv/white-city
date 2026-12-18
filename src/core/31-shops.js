/* ---------- shops: people, doors, buying, robbing ---------- */
const roomOf=(x,z)=>{for(const S of SHOPS)if(Math.abs(S.x-x)<9&&Math.abs(S.z-z)<9&&S.has(x,z))return S;return null};
function navTo(h,tx,tz){
  const A=roomOf(tx,tz),B=roomOf(h.x,h.z);if(A===B)return[tx,tz];
  if(B){const[a,b]=B.loc(h.x,h.z);return Math.abs(a)<.8&&b>B.H-2.4?B.out:B.inn}
  const[a,b]=A.loc(h.x,h.z);return Math.abs(a)<.95&&b<A.H+3?A.inn:A.out;
}
const inRoom=h=>h.room&&h.room.has(h.x,h.z,.3);
/* doors */
{const g=merge([{g:new THREE.BoxGeometry(.07,3.2,.06),m:T_(-.6,1.6,0),c:C('#3b474c')},{g:new THREE.BoxGeometry(.07,3.2,.06),m:T_(.6,1.6,0),c:C('#3b474c')},{g:new THREE.BoxGeometry(1.27,.1,.06),m:T_(0,3.15,0),c:C('#3b474c')},{g:new THREE.BoxGeometry(1.27,.22,.06),m:T_(0,.11,0),c:C('#3b474c')},{g:new THREE.BoxGeometry(.05,.7,.12),m:T_(.48,1.25,0),c:C('#d3d8da')}]),gl=new THREE.BoxGeometry(1.14,2.9,.03);gl.translate(0,1.65,0);const fm=vc({roughness:.4,metalness:.5});
for(const S of SHOPS){S.pan=[1,-1].map(s=>{const G=new THREE.Group();G.add(new THREE.Mesh(g,fm),new THREE.Mesh(gl,glassMat));G.rotation.y=S.hc;if(s>0)G.children[0].scale.x=-1;fm.side=THREE.DoubleSide;scene.add(G);return{G,s}})}}
function placeDoors(S){for(const p of S.pan){const a=p.s*(.64+1.2*S.open),q=S.L(a,S.H-.42);p.G.position.set(q[0],.16,q[1])}}
for(const S of SHOPS)placeDoors(S);
/* weapons on the wall of the gun shops */
for(const S of SHOPS)if(S.k==='gun'){const up=new THREE.Vector3(0,1,0),R=new THREE.Vector3(S.r[0],0,S.r[1]),Y=R.clone().negate(),X=new THREE.Vector3().crossVectors(Y,up);
  const put_=(p,a,y,b,sc_)=>{const m=new THREE.Mesh(PROP[p],propMat),q=S.L(a,b);m.matrixAutoUpdate=false;m.matrix.makeBasis(X,Y,up).scale(new THREE.Vector3(sc_,sc_,sc_)).setPosition(q[0],y,q[1]);scene.add(m)};
  ['rifle','shotgun','rifle','shotgun'].forEach((p,k)=>put_(p,-4.2+k*2.2,3.05,S.BB+.14,1.7));['smg','smg','pistol','pistol','smg'].forEach((p,k)=>put_(p,-4+k*1.9,2.35,S.BB+.14,1.7));['pistol','bat','pistol','bat'].forEach((p,k)=>put_(p,-3.7+k*2.1,1.75,S.BB+.14,1.4));['pistol','smg','pistol','pistol'].forEach((p,k)=>put_(p,-2.2+k*1.25,1.2,-.3,1.1));}
function shopPeople(S){
  S.live=true;S.people=[];
  if(S.deadT>game.time)return;
  const c=S.cl=newHuman(S.clerk[0],S.clerk[1],{kind:'clerk',state:'stand',keep:true,h:S.hc,room:S,hp:70,look:{g:LK.clerk[S.id%LK.clerk.length],k:1}});S.people.push(c);
  if(S.t>0){c.state='cower';c.cow=30}
  if(S.K.cat==='food'){const l=S.seats.slice();for(let k=0;k<3&&l.length;k++){const s=l.splice(Math.floor(Math.random()*l.length),1)[0];S.people.push(newHuman(s.x,s.z,{state:'stand',sit:'seat',keep:true,room:S,h:s.h}))}}
  for(let k=0;k<(S.K.cat==='food'?1:2);k++){const s=k?-1:1,p=S.L(s*rnd(2,2.7),rnd(2.4,6.4));S.people.push(newHuman(p[0],p[1],{state:'stand',keep:true,room:S,h:rnd(-PI,PI)}))}
}
function clearShop(S){for(const h of S.people){const k=humans.indexOf(h);if(k>=0&&h!==player.hum)humans.splice(k,1)}S.people=[];S.live=false;S.cl=null;S.rob=null}
function updateClerk(h,dt){
  const S=h.room;if(!S){h.kind='ped';return}
  if(h.cow>0){h.cow-=dt;h.state='cower';if(h.cow<=0)h.state='stand'}
  const dx=focus.x-h.x,dz=focus.z-h.z,d=hyp(dx,dz),sees=S===player.room;
  const want=(h.hands||sees&&d<6)?Math.atan2(dx,dz):S.hc;h.h=wrap(h.h+wrap(want-h.h)*Math.min(1,dt*6));
  if(sees&&!h.greet&&d<9&&!h.hands&&h.state==='stand'){h.greet=true;doAct(h,'wave',1.4)}if(!sees)h.greet=false;
  const px=S.clerk[0]-h.x,pz=S.clerk[1]-h.z,pl=hyp(px,pz);steer(h,pl>.2?px/pl:0,pl>.2?pz/pl:0,pl>.2?1.4:0,dt);if(pl<=.2){h.sp=0;h.h=wrap(h.h+wrap(want-h.h)*Math.min(1,dt*6))}
}
const armed=()=>!!GUNS[player.cur]&&player.ammo[player.cur]>0;
function startRob(S){
  if(S.rob||S.t>0||!S.cl||S.cl.dead||S.cl.kind!=='clerk'||!armed())return false;
  const T=Math.round(rnd(S.K.cash[0],S.K.cash[1]));S.rob={t:0,total:T,paid:0,next:1.6,idle:0};S.cl.hands=true;S.cl.act=null;S.cl.state='stand';S.cl.cow=0;player.hum.aimHold=1;
  subtitle('מוכר',pick(['בבקשה, רק אל תירו! הכול בקופה!','רגע רגע, אני פותח את הקופה!','קחו הכול, רק תירגעו!']),3);
  for(const h of S.people)if(h!==S.cl&&!h.dead){h.sit=null;h.state='cower';h.cow=rnd(5,9)}
  sfx('star');return true;
}
function endRob(S,done){
  const r=S.rob;if(!r)return;S.rob=null;S.t=done?260:200;if(S.cl&&!S.cl.dead){S.cl.hands=false;if(S.cl.kind==='clerk'){S.cl.state='cower';S.cl.cow=45}}
  if(r.paid>0){player.robs=(player.robs||0)+1;toast('₪'+r.paid.toLocaleString('en-US'),done?'רוקנתם את הקופה. ברחו!':'ברחתם עם חלק מהכסף',3);save()}
}
function alarm(S){if(S.alarm>0)return;S.alarm=26;setStars(Math.max(player.stars,S.K.stars||2));toast('אזעקה!','המשטרה בדרך',2);}
function updateRob(S,dt){
  const r=S.rob,h=player.hum,c=S.cl;
  if(!c||c.dead){S.rob=null;S.reg=Math.round((r.total-r.paid)*.5);alarm(S);toast('','הקופה נשארה פתוחה',1.8);return}
  if(player.room!==S||player.car){alarm(S);return endRob(S,false)}
  if(!armed()||hyp(h.x-c.x,h.z-c.z)>9.5||h.down>0){r.idle+=dt;if(r.idle>6)endRob(S,false);return}
  r.idle=0;r.t+=dt;h.aimHold=Math.max(h.aimHold||0,.4);
  if(r.t>1.3&&c.hands){c.hands=false;doAct(c,'give',30,'cash')}
  if(r.t>2.6)alarm(S);
  if(S.k==='gun'&&r.t>4&&!r.roll){r.roll=true;if(Math.random()<.7){c.act=null;c.hands=false;c.kind='thug';c.weapon='shotgun';c.alert=true;c.hp=110;c.range=20;subtitle('מוכר','בחנות שלי? לא היום!',2.4);return endRob(S,false)}}
  if(r.t>r.next){r.next+=.75;const left=r.total-r.paid,n=Math.min(left,Math.ceil(r.total/10));r.paid+=n;money(n);for(let k=0;k<3;k++)puff(c.x+(h.x-c.x)*.4,1.4,c.z+(h.z-c.z)*.4,{vx:(h.x-c.x)*.6+rnd(-.4,.4),vy:rnd(.6,1.6),vz:(h.z-c.z)*.6+rnd(-.4,.4),g:4,l:.7,s:.16,r:.4,gr:.75,b:.45});
    if(r.paid>=r.total){c.act=null;return endRob(S,true)}}
}
function updateShops(dt){
  player.room=player.car||game.mode==='menu'?null:roomOf(focus.x,focus.z);
  let l=[];
  for(const S of SHOPS){
    const d=hyp(S.x-focus.x,S.z-focus.z);S.t=Math.max(0,S.t-dt);
    if(S.alarm>0){S.alarm-=dt;S.bell=(S.bell||0)-dt;if(S.bell<=0&&d<70){S.bell=.42;if(AU.ctx&&AU.on)tone(S.bl?1180:940,AU.ctx.currentTime,.3,'square',.045/(1+d*.04));S.bl=!S.bl}}
    if(!S.live&&d<72)shopPeople(S);else if(S.live&&d>105&&!S.rob)clearShop(S);
    if(d<80)l.push([d,S]);
    if(d<60){let near_=0;for(const h of humans)if(!h.hide&&!h.dead&&Math.abs(h.x-S.door[0])<2.6&&Math.abs(h.z-S.door[1])<2.6)near_=1;if(S.open!==near_){S.open=clamp(S.open+(near_?dt*3:-dt*2.2),0,1);placeDoors(S)}
      if(S.cl&&S.cl.dead&&!S.cl.cnt){S.cl.cnt=true;S.deadT=game.time+300;if(!S.rob&&S.reg===undefined&&S.t<=0)S.reg=Math.round(rnd(S.K.cash[0],S.K.cash[1])*.5);alarm(S)}}
    if(S.rob)updateRob(S,dt);
    if(S.t<=0&&S.deadT&&S.deadT<game.time){S.deadT=0;S.reg=undefined;if(S.live&&d>60)clearShop(S)}
  }
  l.sort((a,b)=>a[0]-b[0]);roomLights.forEach((r,k)=>{const S=l[k]&&l[k][1];if(S){const p=S.L(0,3.2);r.position.set(p[0],3.6,p[1])}else r.position.set(0,-60,0)});
  // aiming a gun at the clerk starts a robbery
  const S=player.room;if(S&&game.mode==='play'&&!S.rob&&S.t<=0&&S.cl&&!S.cl.dead&&S.cl.kind==='clerk'&&armed()&&inp.aim){const c=S.cl,d=hyp(c.x-focus.x,c.z-focus.z),a=Math.abs(wrap(Math.atan2(c.x-focus.x,c.z-focus.z)-camYaw));if(d<8&&a<.3){S.aimT=(S.aimT||0)+dt;if(S.aimT>.35){S.aimT=0;startRob(S)}}else S.aimT=0}
}
function shopPrompt(){
  const S=player.room;if(!S||player.car||player.seq)return null;
  if(S.rob)return{t:'שוד: ₪'+S.rob.paid+' מתוך ₪'+S.rob.total+' · המשיכו לכוון'};
  const n=hyp(S.ctr[0]-focus.x,S.ctr[1]-focus.z)<2.7||hyp(S.clerk[0]-focus.x,S.clerk[1]-focus.z)<2;if(!n)return null;
  if(!S.cl||S.cl.dead){if(S.reg>0)return{k:'E',t:'לקחת את הכסף מהקופה',f:()=>{const v=S.reg;S.reg=0;S.t=260;doAct(player.hum,'pick',.8);money(v);player.robs=(player.robs||0)+1;alarm(S);toast('₪'+v,'מהקופה',2)}};return{t:'החנות סגורה כרגע'}}
  if(S.cl.kind!=='clerk')return null;
  if(S.cl.state==='cower'||S.t>0)return{t:'המוכר מתחבא. נסו שוב מאוחר יותר'};
  return{k:'E',t:S.K.n,f:()=>openShop(S)};
}
let curShop=null;
function consume(it){const h=player.hum,drink=it[1]==='soda'||it[1]==='cup';doAct(h,drink?'drink':'eat',drink?2.4:3.4,it[1]);h.act.done=()=>{player.hp=Math.min(100,player.hp+it[3]);toast('','+'+it[3]+' בריאות',1.5);sfx('pick')}}
function fillShop(){
  const S=curShop;if(!S)return;$('shopname').textContent=S.K.n;$('shopcash').textContent='יש לכם ₪'+player.money.toLocaleString('en-US')+' · בריאות '+Math.ceil(player.hp);const l=$('shoplist');l.textContent='';
  const items=[]; // text, price, action, disabled, closes
  if(S.K.cat==='gun'){for(const w of ORDER.slice(1)){const W=WEP[w];if(w==='bat'){items.push([W.n,W.price,()=>{player.own.bat=true;player.cur='bat'},player.own.bat]);continue}items.push(player.own[w]?['תחמושת ל'+W.n+' (×'+W.ammo+')',Math.round(W.price*.2),()=>{player.ammo[w]+=W.ammo}]:[W.n+' עם '+W.ammo+' כדורים',W.price,()=>{giveWeapon(w,W.ammo);player.cur=w}])}items.push(['אפוד מגן',400,()=>{player.armor=100},player.armor>=100])}
  else if(S.K.cat==='wear')OUTFITS.forEach(([n],k)=>items.push([n,player.outfit===k?0:140,()=>{player.outfit=k;player.hum.look=PLAYERLOOK(k)},player.outfit===k]));
  else for(const it of S.K.items){if(it[1]==='heal')items.push([it[0],it[2],()=>{player.hp=100},player.hp>=100]);else items.push([it[0]+' (+'+it[3]+' בריאות)',it[2],()=>consume(it),false,true])}
  if(!items.length){const p=document.createElement('p');p.textContent='המוכר מביט בכם בחשד ומזיז את הקופה קצת אחורה.';l.appendChild(p)}
  for(const[t,p,f,x,close]of items){const b=document.createElement('button'),a=document.createElement('b'),s=document.createElement('span');a.textContent=t;s.textContent=x&&!p?'עליכם':'₪'+p.toLocaleString('en-US');b.append(a,s);b.disabled=player.money<p||!!x;b.onclick=()=>{if(player.money<p||curShop!==S)return;player.money-=p;if(S.cl&&!S.cl.dead)doAct(S.cl,'pay',.9);f();sfx('cash');save();if(close)closeShop();else fillShop()};l.appendChild(b)}
  const rb=$('bshoprob');rb.disabled=!armed();rb.textContent=armed()?'זה שוד!':'לשוד צריך נשק חם';rb.onclick=()=>{closeShop();startRob(S)};
}
function openShop(S){curShop=S;game.mode='shop';clearInput();fillShop();show('shop',true);unlock();if(S.cl)S.cl.act=null}
function closeShop(){show('shop',false);curShop=null;if(game.mode==='shop')game.mode='play';canvas.focus();lock()}

