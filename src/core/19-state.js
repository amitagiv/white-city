/* ---------- state ---------- */
const game={mode:'menu',time:0,hour:15.5,fadeT:0,sub:[],toastT:0,zone:'',hintT:0};
let shake=0;
const focus={x:0,y:0,z:0};
const WEP={
  fist:{n:'אגרופים',auto:false,rate:.42},
  bat:{n:'אלה',auto:false,rate:.6,price:120},
  pistol:{n:'אקדח',dmg:28,rate:.26,range:95,spread:.011,auto:false,rays:1,ammo:24,mag:12,rl:1.2,price:350},
  smg:{n:'תת־מקלע',dmg:14,rate:.085,range:85,spread:.03,auto:true,rays:1,ammo:60,mag:30,rl:1.5,price:900},
  shotgun:{n:'רובה ציד',dmg:15,rate:.85,range:34,spread:.075,auto:false,rays:8,ammo:12,mag:6,rl:1.9,price:1200},
  rifle:{n:'רובה סער',dmg:25,rate:.11,range:120,spread:.018,auto:true,rays:1,ammo:60,mag:30,rl:1.7,price:2200}};
const ORDER=['fist','bat','pistol','smg','shotgun','rifle'],hasW=k=>k==='fist'||!!player.own[k]&&(k==='bat'||player.ammo[k]>0);
const player={hum:null,car:null,hp:100,armor:0,money:0,ammo:{pistol:0,smg:0,shotgun:0,rifle:0},mag:{},rl:0,room:null,seq:null,outfit:0,robs:0,own:{fist:true},cur:'fist',cd:0,heat:0,stars:0,unseen:0,evadeT:0,lastSeen:{x:0,z:0},arrest:0,done:0,found:[],shots:0,hurt:0,inv:0};
const inp={k:{},fire:false,aim:false,mx:0,my:0,lastMouse:-9,stick:{x:0,y:0,on:false},tb:{}};
let camYaw=0,camPitch=-.15,camDist=4.4;
const money=n=>{player.money=Math.max(0,player.money+n);if(n>0)sfx('cash')};
function subtitle(who,text,t){game.sub.push({who,text,t:t||Math.max(2.6,text.length*.065)})}
function toast(big,small,t){$('toast').innerHTML='<b></b><span></span>';$('toast').firstChild.textContent=big;$('toast').lastChild.textContent=small||'';game.toastT=t||3.2}
function stunt(air){const c=Math.round(air*90)*2;money(c);toast('קפיצה!','באוויר '+air.toFixed(1)+' שניות · ₪'+c,2.4)}
function onScreen(x,z,y){_va.set(x,(y||0)+1,z).project(camera);return _va.z<1&&Math.abs(_va.x)<1.1&&Math.abs(_va.y)<1.2}
const pd=o=>hyp(o.x-focus.x,o.z-focus.z);

