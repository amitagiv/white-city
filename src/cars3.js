/* ---------- v51: 52 more real cars (VDrift GPL-2.0 + Speed Dreams GPL / Free Art License models, converted by tools/models/ac2glb.py) ----------
   Every model gets its own car type, sized from the model itself (tools/models/cardata.py -> CAR3D): body length / width / height,
   wheelbase, track and tyre radius, so the real body sits on the game's wheels without stretching. Far away (LOD) the procedural body
   uses the parent shape ("like") scaled to the same size. Handling comes from the car's class. */
const CAR3=(()=>{
  // [glb, Hebrew name, class]   classes: s street, p sport, x super, r race, l rally, v vintage, o off-road
  const LIST=[
    ['car_3s','ברק GT','p'],['car_att','טייפון קופה','p'],['car_ax2','אב-טיפוס לה-מאן','r'],['car_c7','זרזיר רודסטר','p'],['car_co','צפע רודסטר','p'],
    ['car_cs','זאב 73','v'],['car_ct','שועל טורבו','p'],['car_ef','אש איטלקית','x'],['car_f102','פורמולה 02','r'],['car_f40','ברקן 40','x'],
    ['car_fe','עשור 78','s'],['car_ff','פורמולה צעירים','r'],['car_g4','לה-מאן 69','r'],['car_gp34','שישה גלגלים 76','r'],['car_gt','סוס פרא GT','p'],
    ['car_gtv6','ספרינט 6','s'],['car_le','נוצה רודסטר','p'],['car_m3','בווריה M מרוץ','p'],['car_m7','סיבוב 7','p'],['car_m8','סיבוב 8','s'],
    ['car_ns','גודזילה','p'],['car_rg','גורדי 12','s'],['car_rs2','אוונט RS','s'],['car_sb','באגי חולות','o'],['car_t73','פורמולה 67','v'],
    ['car_tc','ספרינטר','s'],['car_tc6','ספרינטר 6','s'],['car_tl','טרואנו','s'],['car_tl2','טרואנו ספורט','s'],['car_xg','זינוק','s'],
    ['car_xm','צרפתייה XM','s'],['car_xs','שמש רודסטר','p'],['car_z06','קורבה Z','p'],
    ['car_sd_aichiaidoru','אייצ׳י GT','r'],['car_sd_archerr9','קשת R9','r'],['car_sd_bavariag3gtr','בווריה GTR','r'],['car_sd_boxer96','בוקסר 96','p'],
    ['car_sd_cavallo360','קבאלו 360','x'],['car_sd_citruscs4','הדר ראלי','l'],['car_sd_faidot','נקודה ראלי','l'],['car_sd_fmccentre','מרכז ראלי','l'],
    ['car_sd_fmcgt4','FMC GT','x'],['car_sd_kanagawaz35gts','קנאגאווה Z','p'],['car_sd_kenji08','קנג׳י ראלי','l'],['car_sd_kongeikk8s','קונגיי','x'],
    ['car_sd_lion2m','אריה ראלי','l'],['car_sd_lynx220','לינקס 220','x'],['car_sd_milano12c36','מילאנו 1936','v'],['car_sd_murasamansx','מורסאמה','p'],
    ['car_sd_silberw25b','חץ הכסף 1935','v'],['car_sd_spirit300','ספיריט 300','p'],['car_sd_zentekz7r','זנטק Z7','r']];
  const CLS={s:{max:42,acc:10.5,grip:8.3,m:1.2,hp:100,w:5},p:{max:58,acc:15,grip:8.9,m:1.25,hp:100,w:1.6},x:{max:76,acc:20,grip:9.6,m:1.35,hp:90,w:.5},
    r:{max:82,acc:22,grip:10.4,m:.95,hp:80,w:.15},l:{max:52,acc:14,grip:8.8,m:1.15,hp:110,w:.5},v:{max:48,acc:10,grip:7.2,m:1,hp:80,w:.25},o:{max:40,acc:12,grip:7.6,m:.9,hp:120,w:.3}};
  const OPEN={car_ax2:0,car_f102:1,car_ff:1,car_gp34:1,car_t73:1,car_sd_milano12c36:1,car_sd_silberw25b:1,car_sb:1,car_c7:1};   // open wheels: body narrower than the wheels
  const IDS=[],W8=[],MAP={};
  const sc=(P,zlo,zhi,Lp,k)=>P.map(([z,y])=>[zlo+(z+Lp/2)/Lp*(zhi-zlo),y*k]);
  for(const[k,n,c]of LIST){const D=CAR3D[k];if(!D)continue;
    const id='r_'+k.slice(4),C=CLS[c],tall=D.H>1.33,like=c==='x'||c==='r'||D.H<1.22?'sport':D.L<4.05||tall?'hatch':'sedan',P=CT[like];
    const bb=D.bb.length?D.bb:[-D.W/2,0,-D.L/2,D.W/2,D.H,D.L/2],zlo=bb[2],zhi=bb[5],Lp=P.L,k2=D.H/P.roof[1];
    // body width from the model; tyre width chosen so the game's wheel x (W/2 - tw/2 - .018) lands on the model's track
    const W=k in OPEN?Math.max(1.3,Math.min(2.1,D.tr*2+D.tw+.04)):Math.max(1.4,Math.min(2.25,D.W)),tw=Math.max(.17,Math.min(.42,2*(W/2-.018-D.tr)));
    CT[id]={like,n,L:D.L,W,max:C.max,acc:C.acc,grip:C.grip,m:C.m,hp:C.hp,wr:Math.max(.24,Math.min(.42,D.wr)),wb:D.wb,tw,rim:P.rim||'ten',
      seat:Math.max(-.6,Math.min(.4,D.eye[2]+.08)),low:sc(P.low,zlo,zhi,Lp,k2),cab:sc(P.cab,zlo,zhi,Lp,k2),roof:[D.eye[2]-.15,Math.max(.9,D.H),P.roof[2]*D.L/Lp],
      real:k,cls:c,cal:c==='x'||c==='r'?'#f2c230':undefined};
    if(k.indexOf('car_sd_')===0)CT[id].col='#ffffff';   // Speed Dreams cars keep their own painted livery
    MAP[id]=[k];IDS.push(id);W8.push(k in OPEN||c==='r'||c==='o'?0:C.w)}
  const TOT=W8.reduce((a,b)=>a+b,0);
  function rnd(){let r=Math.random()*TOT;for(let i=0;i<IDS.length;i++){r-=W8[i];if(r<=0)return IDS[i]}return IDS[0]}
  // traffic / parking: a share of the civilian cars become one of the new real models (street cars most, race cars rare)
  const CIV={sedan:1,hatch:1,mini:1,suv:1,wagon:1,ev:1,jeep:1,minivan:1,sport:1,muscle:1,super:1};
  const tp=trafficPick,pp=parkPick;
  const SH=.72;   // share of civilian traffic / parked cars that are one of the new real models
  trafficPick=function(){const t=tp();return CIV[t]&&Math.random()<SH?rnd():t};
  parkPick=function(e){const t=pp(e);return CIV[t]&&Math.random()<SH?rnd():t};if(window.__MT0==='1'){const SUB={wagon:'sedan',ev:'hatch',jeep:'suv',minivan:'van',muscle:'sport',super:'sport',police2:'police',pickup:'van'};trafficPick=function(){const t=tp();return SUB[t]||t};parkPick=function(e){const t=pp(e);return SUB[t]||t}}
  return{IDS,MAP,rnd,LIST}})();
window.__CAR3=CAR3;
