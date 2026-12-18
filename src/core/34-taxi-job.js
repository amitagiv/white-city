/* ---------- taxi job ---------- */
function taxiSpot(min,max){for(let q=0;q<30;q++){const i=Math.floor(Math.random()*N),j=Math.floor(Math.random()*N),p=curb(i,j,rnd(-9,-3)),d=pd(p);if(d>min&&d<max)return p}return curb(3,3)}
function startTaxi(){if(mission){toast('','סיימו קודם את המשימה',1.6);return}const p=taxiSpot(50,190);taxi={s:0,p,n:0,h:newHuman(p.x,p.z,{state:'stand',keep:true,h:-PI/2}),t:70};toast('משמרת מונית','אספו את הנוסע',2.2)}
function endTaxi(ok,why){if(!taxi)return;if(taxi.h){taxi.h.keep=false;taxi.h.state='walk'}taxi=null;if(why)toast('המשמרת נגמרה',why,2.4)}
function updateTaxi(dt){
  if(!taxi)return;const c=player.car;if(!c||c.id!=='taxi'){return endTaxi(false,'יצאתם מהמונית')}
  taxi.t-=dt;if(taxi.t<=0)return endTaxi(false,'הנוסע התייאש');
  if(taxi.s===0){if(taxi.h.dead||taxi.h.state==='flee')return endTaxi(false,'הנוסע ברח');if(near(taxi.p,7.5)&&Math.abs(c.vf)<1.5){const k=humans.indexOf(taxi.h);if(k>=0)humans.splice(k,1);taxi.h=null;taxi.s=1;sfx('door');taxi.d=taxiSpot(120,420);const L=Math.abs(taxi.d.x-c.x)+Math.abs(taxi.d.z-c.z);taxi.t=L/9+16;taxi.f=Math.round(25+L*.45)}}
  else if(near(taxi.d,8)&&Math.abs(c.vf)<1.5){const tip=Math.round(Math.max(0,taxi.t)*2);money(taxi.f+tip);taxi.n++;sfx('door');toast('₪'+(taxi.f+tip),'כולל טיפ של ₪'+tip,2);const p=taxiSpot(40,160);taxi.s=0;taxi.p=p;taxi.t=70;taxi.h=newHuman(p.x,p.z,{state:'stand',keep:true,h:-PI/2})}
}
