/* ---------- objective / prompts ---------- */
function target(){{const ft=window.__wcTarget&&window.__wcTarget();if(ft)return ft}
  if(mission){const s=mission.d.st[mission.s];if(!s||!s.tg)return null;const t=s.tg(mission);return t?{x:t.x,z:t.z,r:s.r||1.6,car:t===mission.car}:null}
  if(taxi)return taxi.s?{x:taxi.d.x,z:taxi.d.z,r:3}:{x:taxi.p.x,z:taxi.p.z,r:2};
  return null}
function offer(){return!mission&&!taxi&&player.done<MISSIONS.length?MISSIONS[player.done]:null}
let prompt=null;
function updatePrompt(){
  prompt=null;const kb=k=>isTouch()?'פעולה':k;{const sp_=window.SEAT&&SEAT.prompt();if(sp_){prompt=sp_;return}}{const ep=window.__EXTRA&&window.__EXTRA.prompt();if(ep){prompt=ep;return}}{const H=window.__wcPH;if(H)for(const f of H){const r=f();if(r){prompt=r;return}}}
  const o=offer();
  if(o&&near(o.pos,player.car?6:2.6)&&(!player.car||Math.abs(player.car.vf)<4)){prompt=player.stars?{t:'התחמקו מהמשטרה לפני שמתחילים משימה'}:{k:'E',t:'התחלת המשימה: '+o.t,f:()=>startMission(player.done)};return}
  if(player.seq)return;
  {const sp_=shopPrompt();if(sp_){prompt=sp_;return}}
  {const ip=INT.prompt();if(ip){prompt=ip;return}}
  if(!player.car&&near(SPOT.hospital,3)&&player.hp<100){prompt={k:'E',t:'טיפול רפואי, ₪50',f:()=>{if(player.money<50)return toast('','אין מספיק כסף',1.4);player.money-=50;player.hp=100;sfx('pick')}};return}
  if(player.car)for(const g of SPOT.garage)if(near(g,4.5)&&Math.abs(player.car.vf)<3){
    if(mission&&mission.d.t==='הסופה האדומה'&&player.car===mission.car)continue;
    prompt={k:'E',t:'צבע ותיקון, ₪120',f:()=>{const c=player.car;if(player.money<120)return toast('','אין מספיק כסף',1.4);if(player.stars&&player.unseen<1.5)return toast('','המשטרה רואה אתכם. התרחקו קודם',2);player.money-=120;c.hp=c.t.hp;c.burn=0;c.warned=false;if(!c.cop)repaint(c,pick(carCols.filter(q=>q!==c.col)));clearStars();sfx('pick');toast('','כמו חדש',1.6);game.fadeFx=1}};return}
  if(!player.car){const c=nearestCar(2.2);if(c&&!c.locked&&player.hum.down<=0){prompt=CPART.prompt(c)||{k:'F',t:'כניסה לרכב: '+c.t.n,car:c};return}}
  else if(player.car.id==='taxi'&&!taxi&&!mission&&game.carT>0){prompt={k:'T',t:'התחלת משמרת מונית',f:startTaxi}}
}
