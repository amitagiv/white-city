/* ---------- missions ---------- */
const curb=(i,j,o)=>({x:roadC(i)+10.2,z:roadC(j)+32+(o===undefined?5:o)});
const lane=(i,j,o)=>({x:roadC(i)+LANE,z:roadC(j)+32+(o||0)});
const PIERGATE={x:-253,z:16},PIEREND={x:-358,z:0};
let mission=null,taxi=null;
const near=(p,r)=>hyp(p.x-focus.x,p.z-focus.z)<r;
const inCar=()=>!!player.car&&!player.car.dead;
const RACE=[[256,180],[256,238],[238,256],[100,256],[-100,256],[-238,256],[-256,238],[-256,100],[-256,-100],[-256,-238],[-238,-256],[-100,-256],[100,-256],[238,-256],[256,-238],[256,-100],[256,70]];
const pathLen=l=>{let s=0,p=focus;for(const q of l){s+=Math.abs(q.x-p.x)+Math.abs(q.z-p.z);p=q}return s};
const MISSIONS=[
 {t:'ההסעה הראשונה',who:'תיקווה',pos:curb(3,5),pay:250,
  intro:[['תיקווה','סוף סוף! כל הרחוב כבר יודע שחזרת.'],['תיקווה','קחו את הצבר הכחול שלי ותביאו אותו לרציף. בלי שריטות.']],
  st:[{o:'היכנסו לרכב הכחול',en:m=>{m.car=newCar('hatch',roadC(3)+6.75,roadC(5)+26,PI,{col:'#2b6fb3',keep:true})},tg:m=>m.car,done:m=>player.car===m.car,car:1},
      {o:'סעו אל הרציף שבמערב העיר',tg:()=>PIERGATE,done:m=>player.car===m.car&&near(PIERGATE,5.5)&&Math.abs(m.car.vf)<6,r:4.5,car:1,en:()=>subtitle('תיקווה','קו כתום במפה הקטנה מראה את הדרך. סעו לפיו.')}],
  fin:[['נמרוד','יופי של נהיגה. כשתרצו עבודה, אני כאן ברציף.']]},
 {t:'משלוחים לפני שבת',who:'נמרוד',pos:curb(0,4),pay:600,
  intro:[['נמרוד','ארבע חבילות, ארבע כתובות, והשוק נסגר עוד רגע.'],['נמרוד','כל רכב יתאים. העיקר שיהיה מהיר.']],
  st:[{o:'היכנסו לרכב כלשהו',done:()=>inCar()},
      {o:'מסרו את החבילות',en:m=>{m.l=[lane(2,1),lane(5,0,6),lane(7,3),lane(4,6)];m.c=0;m.timer=Math.round(pathLen(m.l)/10.5+30)},tg:m=>m.l[m.c],r:4,up:m=>{m.txt='חבילה '+(m.c+1)+' מתוך '+m.l.length;if(inCar()&&near(m.l[m.c],5.5)){m.c++;sfx('pick');toast('',m.c<m.l.length?'נמסר! לכתובת הבאה':'הכול נמסר',1.5)}},done:m=>m.c>=m.l.length}],
  fin:[['נמרוד','הגעתם בזמן? אני חייב לשבת רגע. הנה הכסף.']]},
 {t:'הסופה האדומה',who:'ברק',pos:curb(5,2),pay:1100,
  intro:[['ברק','מישהו לקח לי סופה אדומה וחונה איתה בחניון בצפון.'],['ברק','שני בריונים שומרים עליה. קחו את האקדח הזה, ותחזירו את הרכב למוסך הכחול.']],
  st:[{o:'הגיעו אל הסופה האדומה וקחו אותה',en:m=>{giveWeapon('pistol',36);const c=blockC(3,0);m.car=newCar('sport',c.x,c.z,0,{col:'#c92a2a',keep:true});m.th=[[-4,3],[4.5,-2]].map(([a,b])=>newHuman(c.x+a,c.z+b,{kind:'thug',hp:70,weapon:'pistol',look:THUGLOOK(),keep:true}))},tg:m=>m.car,done:m=>player.car===m.car,car:1,bad:m=>m.th},
      {o:'התחמקו מהמשטרה והביאו את הסופה למוסך',en:m=>{setStars(Math.max(2,player.stars));subtitle('ברק','מישהו הזעיק משטרה! היעלמו להם מהעיניים לפני שתגיעו.')},tg:()=>SPOT.garage[0],r:4,car:1,up:m=>{m.txt=player.stars?'התחמקו מהמשטרה לפני הכניסה למוסך':'הביאו את הסופה למוסך הכחול'},done:m=>player.car===m.car&&!player.stars&&near(SPOT.garage[0],5)&&Math.abs(m.car.vf)<4}],
  fin:[['ברק','זו היא! אתם אלופים. אני אצבע אותה מחדש עוד הלילה.']]},
 {t:'מרוץ הטיילת',who:'ליה',pos:curb(7,6),pay:1500,
  intro:[['ליה','סיבוב אחד סביב כל העיר. שלושה נהגים נגדכם.'],['ליה','הסופה הכתומה שלכם למרוץ. מי שמגיע ראשון לוקח הכול.']],
  st:[{o:'היכנסו לסופה הכתומה ועלו לקו הזינוק',en:m=>{m.car=newCar('sport',254,118,0,{col:'#f08a24',keep:true,hp:260});m.rc=[['#8e44ad',258.4,118],['#e8e8e8',253.6,109],['#27a567',258.6,109]].map(([col,x,z],k)=>newCar('sport',x,z,0,{col,keep:true,locked:true,rk:k,hp:400}))},tg:m=>m.car,done:m=>player.car===m.car,car:1},
      {o:'היכונו',en:m=>{m.cd=3.9;m.car.vx=m.car.vz=0},up:(m,dt)=>{m.cd-=dt;m.car.vx=m.car.vz=0;m.car.x=254;m.car.z=118;m.car.h=0;m.txt=Math.ceil(m.cd)>3?'היכונו':String(Math.max(1,Math.ceil(m.cd)))},done:m=>m.cd<=0,car:1},
      {o:'עברו בכל נקודות הביקורת',en:m=>{toast('צאו!','',1.4);sfx('win');m.c=0;for(const c of m.rc){c.sleep=false;c.ai={mode:'race',k:0}}},tg:m=>({x:RACE[m.c][0],z:RACE[m.c][1]}),r:8,up:m=>{if(near({x:RACE[m.c][0],z:RACE[m.c][1]},13)){m.c++;sfx('pick')}const pr=m.c-Math.min(1,m.c<RACE.length?hyp(RACE[m.c][0]-focus.x,RACE[m.c][1]-focus.z)/250:0);let pos=1;for(const c of m.rc){const q=c.ai?c.ai.k-(c.ai.k<RACE.length?Math.min(1,hyp(RACE[c.ai.k][0]-c.x,RACE[c.ai.k][1]-c.z)/250):0):-9;if(q>pr)pos++;if(c.ai&&c.ai.k>=RACE.length&&m.c<RACE.length)m.lost=1}m.txt='מקום '+pos+' מתוך 4 · נקודה '+Math.min(m.c+1,RACE.length)+'/'+RACE.length},done:m=>m.c>=RACE.length,fail:m=>m.lost?'נהג אחר הגיע ראשון':player.car!==m.car?(m.out=(m.out||0)+1)>600?'עזבתם את המרוץ':null:(m.out=0,null),car:1}],
  fin:[['ליה','מקום ראשון. לא האמנתי שמישהו ינצח אותם.']]},
 {t:'החצר האחורית',who:'תיקווה',pos:curb(3,5),pay:2200,
  intro:[['תיקווה','חבורת הארגמן השתלטה על הפארק ליד המגדלים.'],['תיקווה','פנו אותם משם ותחזירו לי את התיק. קחו מגן וכדורים.']],
  st:[{o:'הגיעו לפארק והביסו את חבורת הארגמן',en:m=>{giveWeapon('pistol',48);giveWeapon('smg',60);player.armor=100;const c=blockC(3,4);m.th=[[-8,-8],[8,-8],[-8,8],[8,8],[1,-13],[-1,13]].map(([a,b],k)=>{const r=pushOut(c.x+a,c.z+b,.5,.2);return newHuman(r.x,r.z,{kind:'thug',hp:70,weapon:k>3?'smg':'pistol',look:THUGLOOK(),keep:true,range:24})})},tg:()=>blockC(3,4),bad:m=>m.th,up:m=>{m.txt='נשארו '+m.th.filter(h=>!h.dead).length+' יריבים'},done:m=>m.th.every(h=>h.dead)},
      {o:'קחו את התיק ממרכז הפארק',en:m=>{const c=blockC(3,4);m.bag=addPick('bag',c.x,c.z)},tg:m=>m.bag,done:m=>m.bag.got},
      {o:'החזירו את התיק לתיקווה',tg:()=>curb(3,5),r:2.2,done:()=>near(curb(3,5),4)&&!player.stars,up:m=>{m.txt=player.stars?'התחמקו מהמשטרה לפני שתחזרו לתיקווה':'החזירו את התיק לתיקווה'}}],
  fin:[['תיקווה','ידעתי שאפשר לסמוך עליכם. נשארה רק עבודה אחת. הגדולה.']]},
 {t:'לילה לבן',who:'תיקווה',pos:curb(3,5),pay:10000,
  intro:[['תיקווה','הלילה כל העיר ערה, ואף אחד לא שם לב לשלושה תיקים.'],['תיקווה','אספו את שלושתם, תנערו את המשטרה, וסירה תחכה לכם בקצה הרציף.']],
  st:[{o:'אספו את שלושת התיקים',en:m=>{game.hour=21;giveWeapon('smg',120);giveWeapon('shotgun',16);player.armor=100;m.b=[curb(5,1,9),curb(6,5,9),curb(1,2,9)].map(p=>addPick('bag',p.x,p.z));m.n=0},tg:m=>m.b.find(b=>!b.got),up:m=>{const n=m.b.filter(b=>b.got).length;if(n>m.n){m.n=n;setStars(Math.max(player.stars,n+1));toast('','תיק '+n+' מתוך 3',1.6)}m.txt='תיקים: '+n+' מתוך 3'},done:m=>m.b.every(b=>b.got)},
      {o:'התחמקו מהמשטרה',en:()=>subtitle('תיקווה','כולם אחריכם! היעלמו, או צבעו את הרכב במוסך הכחול.'),done:()=>!player.stars},
      {o:'הגיעו לסירה בקצה הרציף',tg:()=>PIEREND,r:3,done:()=>near(PIEREND,5)}],
  fin:[['תיקווה','תסתכלו על העיר מאחור. כולה לבנה, וכולה שלכם.']],end:true}
];
function startMission(k){
  const d=MISSIONS[k];mission={d,k,s:-1,timer:0,txt:''};game.sub.length=0;d.intro.forEach(l=>subtitle(l[0],l[1]));toast(d.t,'',3);nextStage();
}
function nextStage(){const m=mission;m.s++;m.txt='';if(m.s>=m.d.st.length)return passMission();const s=m.d.st[m.s];if(s.en)s.en(m)}
function cleanMission(m){if(m.car){m.car.keep=false;m.car.mine=true}if(m.rc)m.rc.forEach(c=>{if(!c.gone){c.keep=false;c.locked=false;c.traffic=true;if(c.ai)joinTraffic(c)}});if(m.th)m.th.forEach(h=>{h.keep=false});(m.b||[]).concat(m.bag||[]).forEach(b=>{if(b&&!b.got)removePick(b)})}
function passMission(){const m=mission;mission=null;cleanMission(m);money(m.d.pay);sfx('win');toast('המשימה הושלמה','₪'+m.d.pay.toLocaleString('en-US'),4);m.d.fin.forEach(l=>subtitle(l[0],l[1]));player.done=Math.max(player.done,m.k+1);
  if(m.d.end){subtitle('','סיימתם את הסיפור. העיר נשארת פתוחה: חמסות, מוניות, קפיצות וכל מה שתרצו.',7);toast('עיר לבנה','סוף הסיפור',6)}save()}
function failMission(why){const m=mission;if(!m)return;mission=null;game.sub.length=0;cleanMission(m);sfx('fail');toast('המשימה נכשלה',why,3.6)}
function updateMission(dt){
  if(!mission)return;const m=mission,s=m.d.st[m.s];
  if(m.timer>0){m.timer-=dt;if(m.timer<=0)return failMission('נגמר הזמן')}
  if(m.car&&(m.car.dead||m.car.gone))return failMission('הרכב נהרס');
  if(s.up)s.up(m,dt);if(mission!==m)return;
  const f=s.fail&&s.fail(m);if(f)return failMission(f);
  if(s.done(m))nextStage();
}
function updateRacer(c,dt){
  const a=c.ai;if(a.k>=RACE.length){c.inT=0;c.inS=0;c.inH=true;return}
  if(c.rev>0){c.rev-=dt;c.inT=-.8;c.inS=c.revS;c.inH=false;return}
  const p=RACE[a.k],q=RACE[Math.min(a.k+1,RACE.length-1)],d=hyp(p[0]-c.x,p[1]-c.z);if(d<12){a.k++;return}
  let tx=p[0],tz=p[1];const ang=Math.abs(wrap(Math.atan2(q[0]-p[0],q[1]-p[1])-Math.atan2(p[0]-c.x,p[1]-c.z)));
  let want=25+c.rk*.9;if(mission&&mission.s===2&&mission.c!==undefined){const df=a.k-mission.c;if(df>1)want-=4;else if(df<-1)want+=3}
  if(ang>.3)want=Math.min(want,Math.sqrt(13*13+2*8*d));
  const gap=ahead(c,30,true);if(gap<24){const dx=(tx-c.x)/d,dz=(tz-c.z)/d;tx=c.x+dx*14+dz*3.4;tz=c.z+dz*14-dx*3.4;if(gap<5)want=Math.min(want,9)}
  const an=follow(c,tx,tz,want,dt);if(Math.abs(an)>.5)want=12;
  if(Math.abs(c.vf)<1)c.stuck+=dt;else c.stuck=0;if(c.stuck>1.5){c.rev=1.1;c.revS=c.inS>0?-1:1;c.stuck=0}
}
