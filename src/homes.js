/* ---------- v54: every home is different and somebody lives there.
   Apartment blocks: entrance lobby (mailboxes, lift, stairs, ground-floor flats) → lift / stairs to every floor →
   a landing with 2–4 front doors, each with the family name on it → each flat is its own seeded floor plan
   (rooms picked for the family that lives there, open or closed kitchen, corridor or not, balcony, safe room ממ"ד),
   its own decor style (modern, classic, Bauhaus, family, religious, students, savta) and its own family:
   parents, kids (smaller, bigger heads), teens, grandparents, roommates, each doing something (TV, cooking,
   dinner, homework, playing, phone on the balcony). Walk up to anyone and press E to talk. ---------- */
const HOMES=(()=>{
const SUR=['כהן','לוי','מזרחי','פרץ','ביטון','אברהם','פרידמן','אזולאי','דהן','אוחיון','גבאי','שפירא','רוזנברג','קליין','חדד','עמר','בן דוד','נחום','שושן','יוסף','אלון','ברק','גולן','כץ','סגל','אשכנזי','מלכה','טל','רבינוביץ','שטרן','חסון','וקנין','סויסה','בוזגלו','זילברמן','גרינברג','אדרי','בירנבאום','שמעוני','רחמים','נגר','קדוש','פישר','אוחנה','עזרא','ששון','הלוי','מור','לנדאו','בנימין'];
const NM={m:['אבי','משה','יוסי','דני','רון','אלי','עמית','איתי','גיל','אורן','שי','רועי','ניר','מוטי','עידן','יובל'],f:['מיכל','רונית','שירה','יעל','אורית','נועה','דנה','סיגל','ענבל','הילה','לימור','קרן','אסתי','רחלי','טלי','מורן'],
  b:['נועם','איתי','אורי','יונתן','דניאל','עידו','אריאל','אלון','יהונתן','עומר','ליאור','אביב'],g:['מאיה','תמר','נויה','אביגיל','רוני','הדר','אגם','שקד','ליה','עלמה','יעלי','אלה'],
  om:['שמעון','יעקב','אברהם','מנחם','חיים','שלמה'],of:['רחל','שושנה','מזל','אסתר','חנה','פנינה']};
const ROLE={dad:'אבא',mom:'אמא',kid:'',teen:'',grandpa:'סבא',grandma:'סבתא',man:'',woman:'',student:'שותף/ה'};
const LINES={
  dad:['שלום! תיכנס, תרגיש בבית','ראית את המשחק אתמול? איזה גול!','סגור את הדלת, המזגן דולק!','רוצה קפה? יש שחור ויש נמס','אני רק רואה חדשות, שב שב'],
  mom:['שלום! אכלת משהו? יש שניצל','תוריד נעליים בבקשה, עכשיו שטפתי','תכף ארוחת ערב, תישאר?','תגיד לילדים לסדר את החדר','קח פרי, זה בריא'],
  kid:['רוצה לשחק איתי?','אמא! יש פה מישהו!','מחר יש לי מבחן בחשבון 😬','תראה מה אני יודע לעשות!','יש לנו כלב! טוב, אין. אבל אני רוצה'],
  teen:['אה... היי','אני באמצע משחק, רגע','אל תספר לאבא שאני בטלפון','יש לך מטען לאייפון?'],
  grandma:['שלום מותק, קח עוגה','כמה רזית! תאכל משהו','בימים שלי לא היו טלפונים','שב, אני אכין לך תה עם נענע'],
  grandpa:['שלום שלום, שב שב','פעם כל זה היה חולות','רוצה לשחק שש-בש?','תגיד, איך מגיעים לתחנה המרכזית?'],
  man:['היי, מה נשמע?','סליחה על הבלגן, עברנו דירה','רוצה בירה? יש במקרר'],
  woman:['היי! מה שלומך?','סליחה על הבלגן','השכנים מלמעלה שוב עושים שיפוצים...'],
  student:['היי, אתה השותף החדש?','יש מבחן מחר, אל תפריע 😅','מי גמר את החלב?!','בא לך לשחק פיפ״א?']};
// ---- small extra textures
const TX2={
  terrazzo:cv(512,512,(g,w,h)=>{g.fillStyle='#e7e1d6';g.fillRect(0,0,w,h);for(let i=0;i<5200;i++){const v=Math.random();g.fillStyle=v<.25?'#9b8f7e':v<.45?'#c8bca8':v<.6?'#7f8a8e':v<.7?'#b88f6a':'#f5f1ea';const r=.8+Math.random()*2.6;g.beginPath();g.arc(Math.random()*w,Math.random()*h,r,0,7);g.fill()}
    g.strokeStyle='rgba(120,110,95,.45)';g.lineWidth=2;for(let i=0;i<=2;i++){g.beginPath();g.moveTo(i*256,0);g.lineTo(i*256,h);g.stroke();g.beginPath();g.moveTo(0,i*256);g.lineTo(w,i*256);g.stroke()}}),
  porc:cv(512,512,(g,w,h)=>{g.fillStyle='#d9d7d2';g.fillRect(0,0,w,h);for(let i=0;i<2;i++)for(let j=0;j<2;j++){const v=Math.random()*10;g.fillStyle=`rgb(${236-v|0},${234-v|0},${230-v|0})`;g.fillRect(i*256+1,j*256+1,254,254);
      g.globalAlpha=.05;for(let k=0;k<60;k++){g.strokeStyle=Math.random()<.5?'#777':'#fff';g.beginPath();const x=i*256+Math.random()*256,y=j*256+Math.random()*256;g.moveTo(x,y);g.bezierCurveTo(x+40,y+20,x+60,y-30,x+120,y+10);g.stroke()}g.globalAlpha=1}}),
  herring:cv(512,512,(g,w,h)=>{g.fillStyle='#6b4a2e';g.fillRect(0,0,w,h);for(let y=-512;y<1024;y+=32)for(let x=-512;x<1024;x+=64){for(const s of[0,1]){g.save();g.translate(x+s*32,y+(s?32:0));g.rotate(s?-PI/4:PI/4);const v=Math.random();g.fillStyle=`rgb(${156+v*36|0},${108+v*26|0},${66+v*20|0})`;g.fillRect(0,0,90,22);g.restore()}}}),
  wtile:cv(256,256,(g,w,h)=>{g.fillStyle='#cfd3d4';g.fillRect(0,0,w,h);for(let i=0;i<4;i++)for(let j=0;j<8;j++){const v=Math.random()*8;g.fillStyle=`rgb(${246-v|0},${246-v|0},${244-v|0})`;g.fillRect(i*64+1+(j%2)*32,j*32+1,62,30)}}),
  kids:cv(256,256,(g,w,h)=>{g.fillStyle='#8fc4e8';g.fillRect(0,0,w,h);const c=['#f6c945','#e85d5d','#5dbb63','#ffffff','#f08fc0'];for(let i=0;i<14;i++){g.fillStyle=c[i%5];g.beginPath();g.arc(Math.random()*w,Math.random()*h,8+Math.random()*16,0,7);g.fill()}
    g.strokeStyle='#ffffff';g.lineWidth=6;g.beginPath();g.moveTo(0,200);for(let x=0;x<=w;x+=32)g.lineTo(x,200+Math.sin(x/20)*10);g.stroke()})};
const FLOORS={porc:[TX2.porc,1.2],herring:[TX2.herring,2],terrazzo:[TX2.terrazzo,1.6],tile:[TX.tile,1.1],parquet:[TX.parquet,2.2]};
const STY={
  modern:{n:'מודרני',wall:['#f2f1ee','#eceae6','#f4f2ec','#e9ebec'],floor:['porc','parquet'],sofa:['#6f7479','#3d4247','#9aa0a4','#c9c3b8','#55606b'],wood:'#c8a57a',dark:'#2b2d30',acc:['#d9a441','#3f6f8f','#b4553c','#2f6b5a'],rug:['#bdb6aa','#8f969c','#d6cfc2']},
  classic:{n:'קלאסי',wall:['#efe6d6','#ece2cf','#f0e8dc'],floor:['herring','terrazzo'],sofa:['#8a4f3d','#6b5a3a','#a8743a','#7c4f5a','#5a4632'],wood:'#6b4a2e',dark:'#3a2a1e',acc:['#c9a24a','#8c2f2a','#2f4d7a'],rug:['#8c2f2a','#2f4d7a','#a6762a']},
  family:{n:'משפחתי',wall:['#eef3ef','#f3ece2','#e9eef5','#f5efe4'],floor:['terrazzo','porc','parquet'],sofa:['#3f5f7a','#5b6b4a','#7a5b8a','#8a5b3f'],wood:'#b08a5a',dark:'#333333',acc:['#e3a33a','#3d8fd6','#d8262f','#4caf50'],rug:['#9db39a','#c7a3a3','#8f9fb0','#d8c08a']},
  religious:{n:'דתי',wall:['#f3eee3','#efe9dc','#f1ece2'],floor:['terrazzo','tile'],sofa:['#5a4632','#2f3a56','#6b5a4a'],wood:'#5a3c24',dark:'#2a1d14',acc:['#c9a24a','#2f4d7a'],rug:['#7b2a2a','#3a3f5a','#5a4a3a']},
  student:{n:'סטודנטים',wall:['#e6e9ec','#ebe6dc','#e2e6df'],floor:['tile','terrazzo'],sofa:['#2f5d4a','#7b3d3d','#454c66','#6b6b6b'],wood:'#a88a63',dark:'#222222',acc:['#ff6f3c','#2ec4b6','#ffbf00','#8e44ad'],rug:['#5a5f66','#7a4a4a']},
  savta:{n:'של סבתא',wall:['#f1e6d8','#eadfd0','#efe3d3'],floor:['terrazzo'],sofa:['#9a6b5a','#7a8a6a','#b08a8a','#8a7a5a'],wood:'#7a5232',dark:'#3a2a1e',acc:['#b05a5a','#5a7ab0','#c9a24a'],rug:['#8c4a3a','#6a5a8a','#7a6a4a']},
  bauhaus:{n:'באוהאוס',wall:['#fbfaf6','#f6f3ea'],floor:['parquet','porc'],sofa:['#c2412d','#1f4e8c','#e6b531','#2d2d2d'],wood:'#d2b48c',dark:'#1d1d1d',acc:['#c2412d','#1f4e8c','#e6b531'],rug:['#e8e2d4','#2d2d2d','#c2412d']}};
// ---- seeded helpers
const rng=s=>{s=Math.floor(Math.abs(s)*2147483646)%2147483647||7;return()=>(s=s*16807%2147483647)/2147483647};
const pk=(R,a)=>a[Math.floor(R()*a.length)%a.length];
const aptSeed=(D,f,a)=>hsh(D.x+f*13.17,D.z-a*7.31,5.5+f*.37+a*.71);
let SX=null;function sexLooks(){if(SX)return SX;SX={m:[],f:[]};for(const i of LK.ped)(LOOKS[i].def&&LOOKS[i].def.sex==='f'?SX.f:SX.m).push(i);if(!SX.m.length)SX.m=LK.ped.slice();if(!SX.f.length)SX.f=LK.ped.slice();return SX}
// ---- who lives here (deterministic per flat)
function family(D,f,a){const R=rng(aptSeed(D,f,a));const sur=pk(R,SUR),M=[],t=R();let type;
  const add=(r,s)=>{const kidish=r==='kid'||r==='teen';const nm=r==='grandpa'?NM.om:r==='grandma'?NM.of:kidish?(s==='m'?NM.b:NM.g):NM[s];let name=pk(R,nm);for(let k=0;k<4&&M.some(q=>q.name===name);k++)name=pk(R,nm);M.push({r,s,name})};
  if(D.k==='house'&&t<.2){type='kids'}
  if(t<.42||type==='kids'){type='kids';add('dad','m');add('mom','f');const n=1+Math.floor(R()*3);for(let i=0;i<n;i++)add(R()<.35?'teen':'kid',R()<.5?'m':'f');if(R()<.25)R()<.6?add('grandma','f'):add('grandpa','m')}
  else if(t<.55){type='couple';add('man','m');add('woman','f')}
  else if(t<.67){type='old';add('grandpa','m');add('grandma','f')}
  else if(t<.75){type='single';R()<.5?add('man','m'):add('woman','f')}
  else if(t<.86){type='students';const n=2+(R()<.45?1:0);for(let i=0;i<n;i++)add('student',R()<.5?'m':'f')}
  else{type='religious';add('dad','m');add('mom','f');const n=4+Math.floor(R()*3);for(let i=0;i<n;i++)add(R()<.3?'teen':'kid',R()<.5?'m':'f')}
  const style=type==='religious'?'religious':type==='students'?'student':type==='old'?pk(R,['savta','savta','classic']):type==='kids'?pk(R,['family','family','modern','classic','bauhaus']):pk(R,['modern','modern','bauhaus','classic']);
  return{sur,M,type,style,R}}
const famTitle=F=>F.type==='students'?'דירת שותפים':F.type==='single'?F.M[0].name+' '+F.sur:'משפחת '+F.sur;

// ================================================================== the flat
function flat(K,D,f,a,num){const F=family(D,f,a),R=F.R,S=STY[F.style],P=a=>pk(R,a);
  const H=2.75,wc=P(S.wall),fl=FLOORS[P(S.floor)];
  // rooms, from the family
  const kids=F.M.filter(m=>m.r==='kid'||m.r==='teen'),rooms=[];const W_=(a,b)=>a+R()*(b-a);
  if(F.type==='students'){for(const m of F.M)rooms.push({t:'bed1',w:W_(2.8,3.3),who:[m]})}
  else{const main=F.M.filter(m=>m.r==='dad'||m.r==='man'||m.r==='mom'||m.r==='woman'||(F.type==='old'&&(m.r==='grandpa'||m.r==='grandma')));rooms.push({t:'master',w:W_(3.5,4.1),who:main});
    const ks=kids.slice();const nk=Math.min(3,Math.ceil(ks.length/(F.type==='religious'?2.2:1.6)));for(let i=0;i<nk;i++){const share=ks.splice(0,Math.ceil(ks.length/(nk-i)));rooms.push({t:'kid',w:W_(2.9,3.4),who:share,bunk:share.length>2||(share.length===2&&R()<.5)})}
    for(const m of F.M)if(F.type!=='old'&&(m.r==='grandpa'||m.r==='grandma'))rooms.push({t:'bed1',w:W_(2.8,3.1),who:[m]});
    if(rooms.length<3)rooms.push({t:R()<.6?'study':'guest',w:W_(2.6,3.0),who:[]})}
  rooms.push({t:'bath',w:W_(2.1,2.5),who:[]});if(rooms.length>=4&&R()<.7)rooms.push({t:'wc',w:1.35,who:[]});
  {const cand=rooms.filter(r=>r.t==='kid'||r.t==='study'||r.t==='guest'||r.t==='bed1');if(cand.length&&R()<.6)pk(R,cand).mamad=true}
  for(let i=rooms.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[rooms[i],rooms[j]]=[rooms[j],rooms[i]]}
  const kw=W_(2.8,3.4),closed=R()<.55||F.type==='old'||F.type==='religious';
  let W=rooms.reduce((s,r)=>s+r.w,0);const Wmin=kw+6.6;if(W<Wmin){const big=rooms.filter(r=>r.t!=='bath'&&r.t!=='wc');const add=(Wmin-W)/Math.max(1,big.length);for(const r of big)r.w+=add;W=Wmin}
  const Fd=W_(4.9,6.2),cor=R()<.6?1.25:0,Bd=W_(3.45,4.1),Dp=Fd+cor+Bd,zb=Fd+cor;
  const ud=kw+1.15+R()*Math.max(0,(W-4.9)-(kw+1.15)),mir=R()<.5,tvU=W-2.35;
  const Xu=u=>mir?ud-u:u-ud,ry_=r=>mir?-r:r,hU=(du,dz)=>Math.atan2(mir?-du:du,dz);
  const sideU0=mir?'x1':'x0',sideUW=mir?'x0':'x1';
  const b=(w,h,d,u,y,z,c,list)=>B(K,w,h,d,Xu(u),y,z,c,0,list),sb=(w,h,d,u,y,z,c)=>SB(K,w,h,d,Xu(u),y,z,c),gl=(w,h,d,u,y,z,c)=>glowBox(K,w,h,d,Xu(u),y,z,c);
  const cy=(rt,rb,h,u,y,z,c,seg,list)=>CY(K,rt,rb,h,Xu(u),y,z,c,seg,list),sol=(u0,u1,z0,z1,y1)=>solid(K,Math.min(Xu(u0),Xu(u1)),Math.max(Xu(u0),Xu(u1)),Math.min(z0,z1),Math.max(z0,z1),y1);
  const rug=(u0,u1,z0,z1,col,map)=>floorP(K,Math.min(Xu(u0),Xu(u1)),Math.max(Xu(u0),Xu(u1)),z0,z1,.008,map||TX.carpet,1.2,col);
  const SP=[];const spot=(kind,u,z,du,dz,o)=>SP.push(Object.assign({kind,x:Xu(u),z,h:hU(du,dz)},o||{}));
  // shell, balcony door, windows
  const xa=Math.min(Xu(0),Xu(W)),xb=Math.max(Xu(0),Xu(W));const bal=R()<.75,bz0=Math.max(.9,Fd-3.6),bz1=Fd-.5;
  const hx={};hx[sideUW==='x0'?'hx0':'hx1']=bal?[[(bz0+bz1)/2-.35,1.9,2.25]]:[];
  shell(K,xa,xb,0,Dp,H,Object.assign({floor:fl[0],rep:fl[1],wc},hx));
  // interior walls
  const doorsZb=[];let u=0;for(const r of rooms){r.u0=u;r.u1=u+r.w;u+=r.w;r.du=r.t==='wc'?(r.u0+r.u1)/2:(R()<.5?r.u0+.62:r.u1-.62);doorsZb.push([Xu(r.du),.86,2.12])}
  const arch=cor?Math.min(W-1.4,Math.max(kw+.9,ud+(R()<.5?-1:1)*(.8+R()*1.4))):0;
  if(cor){wall(K,'x',Fd,xa,xb,H,[[Xu(arch),1.3,2.3]],wc);wall(K,'x',zb,xa,xb,H,doorsZb,wc);floorP(K,xa,xb,Fd+.09,zb-.09,.004,fl[0],fl[1])}
  else wall(K,'x',Fd,xa,xb,H,doorsZb,wc);
  for(let i=1;i<rooms.length;i++)wall(K,'z',Xu(rooms[i].u0),zb,Dp,H,[],wc);
  if(closed)wall(K,'z',Xu(kw),0,Fd,H,[[Fd-1.0,1.0,2.15]],wc);
  // door leaves + frames for the inner rooms (open, swung against the wall)
  for(const r of rooms){const zc=cor?zb:Fd;b(.08,2.16,.12,r.du-.47,1.08,zc,'#ebe6dc');b(.08,2.16,.12,r.du+.47,1.08,zc,'#ebe6dc');b(1.02,.08,.12,r.du,2.16,zc,'#ebe6dc');
    const steel=r.mamad;b(.05,2.04,.82,r.du+(R()<.5?-.44:.44),1.02,zc+.47,steel?'#7d858c':P(['#f1eee8','#d9cdb8',S.wood]));
    if(steel){for(const o of[-.53,.53])b(.12,2.26,.26,r.du+o,1.13,zc,'#8f979d');b(1.18,.12,.26,r.du,2.22,zc,'#8f979d')}}
  // ---------------- front zone: kitchen
  const counterC=P(['#f2efe9','#e6e1d6','#3b4148','#7a8b7a','#c9b79c','#2f3a4a']),top=P(['#2f3236','#d8d3c8','#6b5a4a','#e9e7e2']);
  const counter=(u0,u1,z0,z1)=>{const w=Math.abs(u1-u0),d=Math.abs(z1-z0);sb(w,.88,d,(u0+u1)/2,.44,(z0+z1)/2,counterC);b(w+.02,.04,d+.03,(u0+u1)/2,.9,(z0+z1)/2,top);b(w,.1,d-.05,(u0+u1)/2,.05,(z0+z1)/2,'#2a2a2a')};
  counter(.05,.68,.35,Fd-(closed?1.6:.45));counter(.68,kw-1.05,.05,.68);
  b(.36,.72,Fd-(closed?2.1:1.2),.2,1.9,(.6+Fd-(closed?1.6:.45))/2,counterC);b(kw-1.73,.72,.36,(.68+kw-1.05)/2,1.9,.2,counterC);
  b(.5,.03,.6,.36,.93,1.7,'#9aa0a6');b(.04,.3,.04,.12,1.1,1.7,'#c0c4c8');                          // sink + tap
  for(const dz of[-.13,.13])for(const dx of[-.13,.13])cy(.09,.09,.02,.36+dx,.935,2.75+dz,'#1a1a1a');b(.5,.32,.5,.3,1.62,2.75,'#b9bec2');   // hob + hood
  sb(.75,1.95,.72,kw-.62,.98,.4,P(['#d7dadd','#b9bcbf','#f2f2f0','#2b2d30']));b(.02,1.4,.02,kw-.98,1.0,.78,'#9aa0a6');                   // fridge
  b(.45,.28,.32,1.1,1.07,.3,'#2b2d30');gl(.3,.08,.02,1.1,1.12,.47,'#5fd0ff');if(kw-1.05>1.75){cy(.08,.07,.22,1.55,1.03,.3,P(['#c0392b','#e9e9e6','#2b2d30']));cy(.12,.12,.08,.36,.96,3.4,'#e8e2d6');for(let k=0;k<3;k++)cy(.05,.05,.05,.3+k*.06,1.0,3.4+(k-1)*.07,P(S.acc))}   // microwave, kettle, fruit bowl
  win(K,sideU0,Xu(0),2.0,1.55,1.1,1.0);
  if(!closed){counter(kw-.6,kw+.05,1.6,Fd-1.2);for(let k=0;k<3;k++){const z=1.95+k*.6;if(z>Fd-1.35)break;cy(.2,.18,.06,kw+.45,.72,z,S.dark);cy(.03,.03,.7,kw+.45,.36,z,'#888');spot('chair',kw+.45,z,-1,0,{stool:1})}}
  else if(kw>2.95&&Fd>5.2){const tu=kw-.9,tz=Fd-1.9;sb(.75,.05,.75,tu,.74,tz,S.wood);b(.05,.72,.05,tu,.36,tz,'#555');sb(.4,.45,.4,tu-.6,.23,tz,P(S.acc));spot('chair',tu-.6,tz,1,0)}
  spot('cook',.85,1.7,-1,0);spot('cook',.9,.9,0,-1);
  lamp(K,Xu(kw/2),H-.02,Fd/2);
  // ---------------- living / dining
  const sofaC=P(S.sofa),sx=Xu(tvU);const sp=sofa(K,sx,3.2,ry_(PI),sofaC);
  for(const dx of[-.55,.55]){const s=Math.sin(ry_(PI)),c=Math.cos(ry_(PI));spot('sofa',0,0,0,0,{x:sx+dx*c+.1*s,z:3.2-dx*s+.1*c,h:ry_(PI)})}
  rug(tvU-1.5,tvU+1.5,1.2,3.0,P(S.rug));
  b(1.1,.4,.6,tvU,.2,2.0,S.wood);sol(tvU-.55,tvU+.55,1.7,2.3,.42);for(let k=0;k<3;k++)b(.18,.03,.26,tvU-.3+k*.25,.42,2.0,P(S.acc));
  sb(1.8,.48,.42,tvU,.24,.24,S.dark);b(1.45,.84,.06,tvU,1.18,.16,'#111');
  {const tv=new THREE.Mesh(new THREE.PlaneGeometry(1.34,.74),new THREE.MeshBasicMaterial({color:C('#3c5d86')}));tv.position.set(sx,1.18,.2);K.meshes.push(tv);let tt=0;const cols=['#3c5d86','#5a7a4a','#7a4a3a','#4a6a8a','#8a7a5a','#2e3e6e','#6a8aa0'];
    K.anim.push(dt=>{tt-=dt;if(tt<0){tt=.4+Math.random()*2.2;tv.material.color.set(pk(Math.random,cols)).multiplyScalar(.8+Math.random()*.5)}})}
  if(!bal){cy(.02,.02,1.6,W-.4,.8,.6,'#333');cy(.25,.18,.3,W-.4,1.7,.6,'#fff2d6',14,K.G);B(K,.75,.75,.75,Xu(W-.6),.38,3.8,sofaC);sol(W-1,W-.2,3.4,4.2,.8);spot('arm',W-.6,3.8,-1,0)}
  plant(K,Xu(tvU-1.35),.45,.8);
  b(.9,.3,.22,tvU,2.35,Fd-.15,'#f4f4f2');b(.8,.03,.05,tvU,2.22,Fd-.28,'#d9d9d6');                                         // AC split unit
  // dining table
  const seats=Math.min(10,Math.max(4,F.M.length+(F.type==='religious'?2:1)+(F.M.length%2))),lo=kw+(closed?.45:1.0),hi=tvU-2.1;let half=Math.ceil(seats/2),tl=Math.max(1.3,half*.62);tl=Math.min(tl,Math.max(1.3,hi-lo));half=Math.max(2,Math.floor(tl/.62+.01));const dn=Math.min(hi-tl/2,Math.max(lo+tl/2,ud)),dz=Math.min(Fd-1.35,3.05);
  const tcol=F.type==='religious'?'#f4f1ea':S.wood;sb(tl,.06,.95,dn,.75,dz,tcol);for(const[ox,oz]of[[-1,-1],[1,-1],[-1,1],[1,1]])b(.06,.72,.06,dn+ox*(tl/2-.1),.36,dz+oz*.38,S.dark);
  if(F.type==='religious'){for(const o of[-.12,.12]){cy(.04,.06,.32,dn+o,.94,dz,'#d6d6d6');cy(.012,.012,.1,dn+o,1.13,dz,'#fff8e0',6,K.G)}}else cy(.18,.12,.1,dn,.83,dz,P(S.acc));
  for(let i=0;i<half;i++)for(const s of[-1,1]){const cu=dn-tl/2+.31+i*.62,cz=dz+s*.68;if(cz<.5)continue;b(.44,.05,.44,cu,.46,cz,S.wood);b(.44,.5,.05,cu,.74,cz+s*.2,S.wood);for(const[ox,oz]of[[-.18,-.18],[.18,-.18],[-.18,.18],[.18,.18]])b(.04,.44,.04,cu+ox,.22,cz+oz,S.dark);spot('chair',cu,cz,0,-s)}
  cy(.02,.02,.7,dn,H-.35,dz,'#444');cy(.32,.18,.22,dn,H-.75,dz,P(['#f2e6c8','#d8d4cc','#2b2d30','#c9a24a']));cy(.16,.16,.03,dn,H-.87,dz,'#fff0d0',12,K.G);
  // shelf / library on the inner wall where there is no doorway
  {const zc=Fd-.2,holes=(cor?[arch]:rooms.map(r=>r.du)).concat(closed?[kw-1]:[]);let best=null;for(let s=kw+.3;s<W-1.6;s+=.25){const e=s+1.6;if(holes.some(h=>h>s-.6&&h<e+.6))continue;if(e>tvU-1.3&&s<tvU+1.3)continue;best=s;break}
    if(best!==null){const lib=F.type==='religious'||F.type==='old'||R()<.5;sb(1.6,lib?2.1:1.1,.34,best+.8,lib?1.05:.55,zc,S.wood);const n=lib?5:2;for(let i=0;i<n;i++){b(1.5,.03,.3,best+.8,.4+i*.4,zc-.02,S.dark);for(let k=0;k<9;k++)if(R()<.8)b(.1+R()*.05,.28,.22,best+.2+k*.15,.56+i*.4,zc-.04,F.type==='religious'?P(['#3a2a1e','#1e2a3a','#5a1e1e']):P(S.acc.concat(['#e8e2d6','#3a3f44'])))}}}
  picture(K,'z0',0,Xu(tvU+1.3),1.7,.7,.9,P(S.acc));picture(K,'z0',0,Xu(dn),1.6,1.2,.8,P(['#6f93b5','#c9a24a','#8a6a4a','#5a8a6a']));
  if(F.type==='religious')picture(K,'z0',0,Xu(Math.max(kw+.6,ud-1.3)),1.75,.6,.45,'#e9dcc0');
  // entrance: shoe cabinet, hamsa, mezuzah, key hooks
  sb(.9,.95,.32,ud+(ud-1.4>kw+.2?-1.05:1.05),.48,.17,S.wood);B(K,.32,.38,.03,Xu(ud)+.9,1.65,.12,'#2f6fb0');mezuzah(K,Xu(ud)+(mir?-.72:.72),.1,0);
  for(const r of rooms)mezuzah(K,Xu(r.du+(r.du>r.u0+r.w/2?-.42:.42)),(cor?zb:Fd)-.1,0);
  for(const[x,z]of[[Xu(dn),dz],[sx,2.6]])lamp(K,x,H-.02,z);
  // ceiling fan in some homes (turning)
  if(F.style==='savta'||F.style==='student'||F.style==='family'&&R()<.5){const fan=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:C(S.wood),roughness:.6});for(let k=0;k<4;k++){const bl=new THREE.Mesh(new THREE.BoxGeometry(.9,.015,.14),m);bl.position.x=.5;const p=new THREE.Group();p.rotation.y=k*PI/2;p.add(bl);fan.add(p)}
    const hub=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.16,12),new THREE.MeshStandardMaterial({color:C('#d8d4cc')}));fan.add(hub);fan.position.set(sx,H-.32,1.9);K.meshes.push(fan);cy(.015,.015,.3,tvU,H-.15,1.9,'#888');K.anim.push(dt=>fan.rotation.y+=dt*4.2)}
  // ---------------- balcony
  if(bal){const bu=W,bw=1.85,zc=(bz0+bz1)/2;
    floorP(K,Math.min(Xu(bu),Xu(bu+bw)),Math.max(Xu(bu),Xu(bu+bw)),bz0-.6,bz1+.6,.0,TX.tile,.9,'#d8cfc0');B(K,bw+.2,.18,bz1-bz0+1.6,Xu(bu+bw/2),H+.05,zc,'#efece6');
    const gl_=R()<.5;if(gl_){B(K,.04,1.05,bz1-bz0+1.2,Xu(bu+bw),.55,zc,'#9fc3d1')}else for(let z=bz0-.5;z<=bz1+.5;z+=.12)B(K,.025,1.05,.025,Xu(bu+bw),.55,z,'#3a3d40');B(K,.08,.06,bz1-bz0+1.25,Xu(bu+bw),1.1,zc,'#dcd8d0');
    for(const z of[bz0-.6,bz1+.6]){B(K,bw+.1,1.1,.14,Xu(bu+bw/2),.55,z,wc);solid(K,Math.min(Xu(bu),Xu(bu+bw)),Math.max(Xu(bu),Xu(bu+bw)),z-.07,z+.07,2)}
    solid(K,Math.min(Xu(bu+bw-.05),Xu(bu+bw+.2)),Math.max(Xu(bu+bw-.05),Xu(bu+bw+.2)),bz0-.7,bz1+.7,2.5);
    // the street outside: the view picture far beyond the railing
    {const night=game.hour<6||game.hour>19.2,m=new THREE.Mesh(new THREE.PlaneGeometry(40,18),new THREE.MeshBasicMaterial({map:night?VIEW.night:VIEW.day}));m.position.set(Xu(bu+14),3.5,zc);m.rotation.y=mir?PI/2:-PI/2;K.meshes.push(m);
      const s=new THREE.Mesh(new THREE.PlaneGeometry(40,40),new THREE.MeshBasicMaterial({color:C(night?'#0c1426':'#9fb8cf')}));s.position.set(Xu(bu+14),3.5,zc);s.rotation.y=mir?PI/2:-PI/2;s.position.y=-12;K.meshes.push(s)}
    // sliding door frame + a glass leaf pushed aside
    for(const o of[-.95,.95])B(K,.1,2.25,.06,Xu(bu),1.12,zc-.35+o,'#d6d9db');B(K,.1,.06,1.96,Xu(bu),2.25,zc-.35,'#d6d9db');B(K,.03,2.18,.95,Xu(bu)+(mir?-.06:.06),1.1,zc-.35+.46,'#9fc3d1');
    // furniture outside
    sb(.6,.04,.6,bu+.9,.7,zc+.5,'#e9e5dc');b(.05,.68,.05,bu+.9,.35,zc+.5,'#777');for(const o of[-.55,.55]){b(.42,.05,.42,bu+.9,.44,zc+.5+o,'#5a5a5a');b(.42,.45,.04,bu+.9,.7,zc+.5+o+(o>0?.2:-.2),'#5a5a5a')}spot('balc',bu+.9,zc+1.05,0,-1);
    for(let k=0;k<3;k++)plant(K,Xu(bu+bw-.35),bz0-.15+k*.55,.55+R()*.25);
    if(R()<.6){for(const o of[-.4,.4])b(.04,1.0,.04,bu+.5,.5,bz1+.15+o*.5,'#c8ccd0');for(let k=0;k<5;k++)b(.02,.02,.9,bu+.5-.3+k*.15,1.0,bz1+.15,'#c8ccd0');for(let k=0;k<4;k++)b(.03,.5,.4,bu+.3+k*.14,.75,bz1+.15,P(S.acc.concat(['#ffffff','#9ab'])))}   // laundry rack
    b(.8,.55,.32,bu+.35,.3,bz0-.35,'#e9e9e6');}                                                                          // AC compressor
  else win(K,sideUW,Xu(W),Fd/2,1.55,1.6,1.25);
  // ---------------- back rooms
  for(const r of rooms){const u0=r.u0+.12,u1=r.u1-.12,z0=zb+.12,z1=Dp-.12,cu=(r.u0+r.u1)/2,w=u1-u0,dl=r.du<cu;   // dl: door on the low-u side
    const far=dl?u1:u0,near=dl?u0:u1,sg=dl?-1:1;   // sg: direction from far wall back toward the door side
    if(r.t!=='bath'&&r.t!=='wc'){win(K,'z1',Dp,Xu(cu),1.55,Math.min(1.5,w-.8),1.15);lamp(K,Xu(cu),H-.02,(z0+z1)/2)}
    if(r.mamad){b(.7,.7,.06,cu,1.55,z1-.04,'#7d858c');b(w,.08,.02,cu,.3,z0+.02,'#8f979d')}
    if(r.t==='master'){const bw=1.65,bc=P(S.acc.concat(['#e8e2d6','#c9c3b8']));sb(bw,.42,2.0,cu,.21,z1-1.0,'#e8e2d6');b(bw+.04,.16,1.95,cu,.5,z1-1.02,bc);b(bw+.1,1.0,.08,cu,.6,z1-.04,S.wood);for(const o of[-.4,.4])b(.6,.13,.36,cu+o,.62,z1-.35,'#f4f1ea');
      for(const o of[-1,1]){if(Math.abs(o*(bw/2+.25))+.25>w/2)continue;sb(.42,.48,.38,cu+o*(bw/2+.26),.24,z1-.26,S.wood);cy(.1,.08,.28,cu+o*(bw/2+.26),.62,z1-.26,'#fff1d0',12,K.G)}
      const ww=Math.min(2.2,w-1.15);sb(ww,2.25,.6,far+sg*(ww/2),1.12,z0+.3,P(['#e9e4da','#d9d2c4',S.wood]));b(.02,2.05,.02,far+sg*ww/2,1.12,z0+.61,'#777');
      spot('bed',cu+(R()<.5?-.5:.5),z1-2.18,0,-1);rug(cu-1,cu+1,z1-2.6,z1-2.05,P(S.rug))}
    else if(r.t==='kid'||r.t==='bed1'||r.t==='guest'){const two=r.t==='kid'&&r.who.length>=2&&!r.bunk&&w>=2.95,bc=r.t==='kid'?P(['#5dade2','#f1948a','#82e0aa','#f7dc6f','#bb8fce']):P(S.acc);
      const bed1=(uu,hi)=>{sb(.95,.38,1.95,uu,.19,z1-.98,S.wood);b(.92,.14,1.9,uu,.45,z1-1.0,bc);b(.6,.12,.32,uu,.58,z1-.25,'#f4f1ea');b(.98,.7,.06,uu,.4,z1-.04,S.wood);if(hi){sb(.95,.08,1.95,uu,1.55,z1-.98,S.wood);b(.92,.14,1.9,uu,1.66,z1-1.0,P(['#5dade2','#f1948a','#82e0aa']));for(const o of[-1,1])b(.06,1.8,.06,uu+o*.45,.9,z1-1.92,S.wood);for(let k=0;k<4;k++)b(.04,.04,.5,uu+.46,.5+k*.3,z1-1.96,S.wood)}};
      bed1(far+sg*.55,r.bunk);if(two)bed1(near-sg*.55,false);
      if(!two){const du_=near-sg*.42;sb(.75,.05,1.15,du_,.74,z1-.8,S.wood);for(const o of[-.5,.5])b(.05,.72,.05,du_,.36,z1-.8+o,S.dark);gl(.04,.32,.5,du_+sg*.3,1.0,z1-.8,'#2b4a6e');b(.06,.36,.56,du_+sg*.33,1.0,z1-.8,'#222');b(.45,.05,.45,du_-sg*.45,.46,z1-.8,S.dark);b(.05,.45,.45,du_-sg*.68,.7,z1-.8,S.dark);spot('desk',du_-sg*.42,z1-.8,sg,0)}
      const ww=Math.min(1.4,w-1.3);if(ww>.7&&!two)sb(ww,2.0,.55,far+sg*(.12+ww/2),1.0,z0+.29,P(['#e9e4da',S.wood]));
      if(r.t==='kid'){rug(cu-.8,cu+.8,z0+1.0,z1-2.2>z0+1.6?z1-2.2:z0+1.8,'#ffffff',TX2.kids);for(let k=0;k<6;k++){const tu=cu+(R()-.5)*1.2,tz=z0+1.1+R()*.8;if(R()<.5)b(.18,.18,.18,tu,.09,tz,P(['#e85d5d','#f6c945','#5dbb63','#3d8fd6']));else{K.L.push({g:new THREE.SphereGeometry(.11,10,8),m:T_(Xu(tu),.11,tz),c:C(P(['#e85d5d','#f6c945','#3d8fd6']))})}}
        picture(K,'z0',zb,Xu(cu+.6),1.7,.5,.7,P(['#f6c945','#5dade2','#e85d5d']));spot('play',cu,z0+1.25,0,1);spot('play',cu+(R()-.5)*.6,z0+1.7,0,-1)}
      else spot('bed',far+sg*.9,z1-1.2,sg,0)}
    else if(r.t==='study'){const dk=near-sg*.8;sb(1.3,.05,.65,dk,.74,z1-.4,S.wood);for(const o of[-.6,.6])b(.05,.72,.6,dk+o,.36,z1-.4,S.dark);gl(.6,.36,.04,dk,1.02,z1-.6,'#2b4a6e');b(.66,.4,.05,dk,1.02,z1-.58,'#222');b(.5,.05,.5,dk,.47,z1-1.05,'#2b2d30');b(.5,.5,.05,dk,.75,z1-1.3,'#2b2d30');spot('desk',dk,z1-1.05,0,1);
      sb(.35,2.0,Math.min(1.8,z1-z0-.6),near-sg*.2,1.0,(z0+z1)/2,S.wood);sofa(K,Xu(far+sg*.5),(z0+z1)/2,ry_(sg*PI/2),P(S.sofa))}
    else if(r.t==='bath'){floorP(K,Math.min(Xu(r.u0),Xu(r.u1)),Math.max(Xu(r.u0),Xu(r.u1)),zb+.09,Dp-.09,.004,TX.btile,.6,P(['#ffffff','#e8e0d4','#d4e0e8']));
      for(const[side,c]of[['z1',Dp]]){b(r.w-.2,1.6,.02,cu,.8,c-.1,'#e9eef0')}const tub=w>=2.05;
      if(tub){sb(w-.05,.55,.75,cu,.28,z1-.38,'#f7f7f5');b(w-.25,.06,.6,cu,.52,z1-.38,'#9ad0e6');b(.03,1.25,.7,near-sg*.35,1.3,z1-.4,'#d4e6ee');cy(.06,.06,.02,far+sg*.2,1.9,z1-.38,'#c0c4c8')}else{floorP(K,Math.min(Xu(far),Xu(far+sg*.95)),Math.max(Xu(far),Xu(far+sg*.95)),z1-.95,z1,.012,TX.btile,.3,'#cfd8dc');b(.02,2.0,.95,far+sg*.95,1.0,z1-.47,'#d4e6ee');cy(.1,.1,.02,far+sg*.45,2.1,z1-.45,'#c0c4c8')}
      sb(.4,.42,.62,far+sg*.25,.21,z0+(tub?1.25:1.0),'#f7f7f5');b(.4,.45,.16,far+sg*.12,.62,z0+(tub?1.25:1.0),'#f7f7f5');
      sb(.75,.8,.46,far+sg*.5,.4,z0+.24,'#ecebe7');b(.55,.05,.36,far+sg*.5,.82,z0+.26,'#f7f7f5');b(.6,.7,.02,far+sg*.5,1.55,z0+.03,'#bcd6e0');
      if(w>2.2)sb(.6,.85,.6,near-sg*.32,.43,z1-1.2,'#f4f4f4')}
    else if(r.t==='wc'){floorP(K,Math.min(Xu(r.u0),Xu(r.u1)),Math.max(Xu(r.u0),Xu(r.u1)),zb+.09,Dp-.09,.004,TX.btile,.6);sb(.4,.42,.62,cu,.21,z1-.4,'#f7f7f5');b(.4,.45,.16,cu,.62,z1-.1,'#f7f7f5');b(.4,.2,.3,cu,.9,z0+.2,'#f7f7f5')}
  }
  if(cor)lamp(K,Xu(W/2),H-.02,Fd+cor/2);
  // ---------------- the family
  const S_=sexLooks(),HM=[];const lookFor=(m)=>{const lk=pk(R,S_[m.s]);const kid=m.r==='kid',teen=m.r==='teen',old=m.r==='grandpa'||m.r==='grandma';return{look:{g:lk,k:kid?.58+R()*.08:teen?.84+R()*.06:old?.93+R()*.03:.96+R()*.08},hk:kid?1.24:teen?1.06:1}};
  const pref={dad:['sofa','arm','balc','chair'],mom:['cook','chair','sofa','balc'],man:['sofa','cook','balc','chair','desk'],woman:['cook','sofa','chair','balc','desk'],kid:['play','play'],teen:['desk','bed','sofa','chair'],
    grandpa:['arm','chair','sofa','balc'],grandma:['arm','chair','sofa','cook'],student:['desk','sofa','cook','balc','chair']};
  const used=new Set();
  for(const m of F.M){let s=null;for(const k of pref[m.r]){const c=SP.filter(q=>q.kind===k&&!used.has(q)&&!(m.r==='kid'&&q.kind!=='play'));if(c.length){s=pk(R,c);break}}
    if(!s){const c=SP.filter(q=>!used.has(q)&&(m.r==='kid'?(q.kind==='play'||q.kind==='cook'||q.kind==='balc'):q.kind!=='play'));if(c.length)s=pk(R,c)}
    if(!s){s={kind:'stand',x:Xu(ud+(R()-.5)*2),z:1.9+R()*.8,h:R()*6}}used.add(s);
    const sit=['sofa','chair','arm','desk','bed'].includes(s.kind)&&m.r!=='kid';
    const n=sit?seatNPC(K,s.x,s.z,s.h):standNPC(K,s.x,s.z,s.h);const L=lookFor(m);n.look=L.look;n.hk=L.hk;n.res=m;m.n=n;HM.push(n);
    const em=m.r==='kid'?['soccer','jacks','cheer','salsa','chicken','laugh','wave','cartwheel']:s.kind==='balc'?['drink','phone','smoke','stretch']:s.kind==='cook'?['pickup','drink','laugh']:m.r==='teen'?['phone','dial']:['phone','laugh','drink','stretch','wave'];
    if(!sit){let t=1+R()*4;K.anim.push(dt=>{t-=dt;if(t<0&&!n.emote&&!n.dead){t=4+Math.random()*(m.r==='kid'?5:12);if(m.r==='kid'||Math.random()<.6)startEmote(n,pk(Math.random,em))}})}
    const who=(ROLE[m.r]?ROLE[m.r]+' · ':'')+m.name;K.acts.push({n,r:1.45,t:'לדבר עם '+who,f:()=>{toast('',m.name+': '+pk(Math.random,LINES[m.r]),3.2);try{n.h=Math.atan2(player.hum.x-n.x,player.hum.z-n.z)}catch(e){};if(!n.sit&&!n.emote)startEmote(n,'wave')}})}
  K.lights=[[sx-.0,2.4,2.4],[Xu(dn),2.4,dz],[Xu(W/2),2.3,zb+Bd/2]];
  K.exit=[0,0];K.spawn=[0,1.5,0];K.fam=F;K.li=.75;K.hemi=.32;K.env=.3;
  K.name=famTitle(F)+(num?' · דירה '+num:'')+' · '+(F.M.length>1?F.M.length+' נפשות · ':'')+'סגנון '+S.n;return F}

// ================================================================== stairwells
function doorOnWall(K,x,z,nx,nz,label,deco,R){x+=nx*.1;z+=nz*.1;const ry=Math.atan2(nx,nz),s=Math.sin(ry),c=Math.cos(ry),P=(dx,dy,dz,w,h,d,col,list)=>B(K,w,h,d,x+dx*c+dz*s,dy,z-dx*s+dz*c,col,ry,list);
  P(0,1.07,.05,1.0,2.14,.06,pk(R,['#6b4a2e','#5a3c24','#8a6a4a','#3b3f44','#7a2a2a','#2f4d3a']));P(-.56,1.12,.05,.12,2.3,.12,'#3b3530');P(.56,1.12,.05,.12,2.3,.12,'#3b3530');P(0,2.28,.05,1.24,.12,.12,'#3b3530');
  P(.36,1.05,.1,.05,.18,.05,'#d6c27a');P(0,1.55,.09,.04,.04,.02,'#111');P(.44,1.62,.09,.03,.14,.03,'#c9b37a');P(0,.012,.55,.8,.02,.5,pk(R,['#6a4a3a','#3a4a5a','#5a5a3a']));
  const m=new THREE.Mesh(new THREE.PlaneGeometry(.42,.2),new THREE.MeshBasicMaterial({map:signTex(label,'#e9e2cf','#2a2622',256,128)}));m.position.set(x+.0*c+.09*s,1.82,z+.09*c);m.rotation.y=ry;K.meshes.push(m);
  if(deco==='kids')P(-.95,.45,.45,.5,.9,.8,'#3d6fa8');else if(deco==='shoes')for(let k=0;k<3;k++)P(-.8+k*.12,.05,.4,.1,.08,.26,pk(R,['#222','#7a4a2a','#e8e8e8']));else if(deco==='plant')plant(K,x-.95*c+.35*s,z+.95*s+.35*c,.7)}
function lift(K,x,z,f,d){d=d||1;B(K,1.3,2.3,.08,x,1.15,z+.12*d,'#8a9096');B(K,1.12,2.15,.04,x,1.08,z+.17*d,'#b9bec2');B(K,.01,2.1,.05,x,1.07,z+.19*d,'#555');B(K,.12,.26,.03,x+.82*d,1.15,z+.12*d,'#3a3d40');glowBox(K,.05,.05,.02,x+.82*d,1.2,z+.14*d,'#ff9a3c');
  const m=new THREE.Mesh(new THREE.PlaneGeometry(.26,.16),new THREE.MeshBasicMaterial({map:signTex(String(f===0?'ק':f),'#111','#ff6a3c',128,80)}));m.position.set(x,2.45,z+.13*d);if(d<0)m.rotation.y=PI;K.meshes.push(m)}
function stairs(K,x0,x1,z0,z1,up){const n=12;for(let k=0;k<n;k++){const t=(k+.5)/n;B(K,x1-x0,.17*(k+1),(z1-z0)/n,(x0+x1)/2,.085*(k+1),z0+(z1-z0)*t,'#d4cfc4')}
  for(let k=0;k<=6;k++)B(K,.03,.95,.03,x0+.03,.17*n*k/6+.45,z0+(z1-z0)*k/6,'#3a3d40');B(K,.05,.05,z1-z0+.1,x0+.03,1.45,(z0+z1)/2,'#3a3d40',0);solid(K,x0,x1,Math.min(z0,z1),Math.max(z0,z1),3)}
function aptsOn(D,f){const R=rng(aptSeed(D,f,99));return f===0?2:2+Math.floor(R()*3)}
function aptNum(D,f,a){let n=0;for(let k=0;k<f;k++)n+=aptsOn(D,k);return n+a+1}
function lobby(K,D){const R=rng(aptSeed(D,0,77)),floors=Math.max(2,D.floors|0);
  shell(K,-4.2,4.2,0,7.5,3.2,{floor:pk(R,[TX2.terrazzo,TX.terr,TX2.porc]),rep:1.6,wc:pk(R,['#eae5da','#e6e8e6','#efe8dc'])});
  B(K,8.4,1.1,.04,0,.55,7.38,pk(R,['#b8a98f','#9aa1a7','#c9bfae']));B(K,.04,1.1,7.2,-4.08,.55,3.75,'#b8a98f');                // stone dado
  for(let i=0;i<4;i++)for(let j=0;j<Math.min(6,floors+1);j++)B(K,.05,.26,.4,-4.1,1.1+j*.3,1.1+i*.44,'#8d949b');                // mailboxes
  lift(K,-1.6,7.5,0,-1);
  stairs(K,2.45,4.1,4.1,7.35);
  B(K,.9,.6,.03,2.3,1.5,.12,'#f1efe6');B(K,.95,.65,.02,2.3,1.5,.11,'#7b5a3a');{const m=new THREE.Mesh(new THREE.PlaneGeometry(.8,.5),new THREE.MeshBasicMaterial({map:signTex('ועד הבית\nתשלום חודשי: 120 ₪','#f7f3e6','#333',256,160)}));m.position.set(2.3,1.5,.14);K.meshes.push(m)}
  B(K,.16,.3,.04,1.0,1.35,.12,'#3a3d40');plant(K,-3.5,6.6,.9);if(R()<.6){B(K,1.6,.05,.05,3.4,.55,1.6,'#2b2d30');for(const o of[-.6,.6])CY(K,.32,.32,.04,3.4+o,.34,1.6,'#222')}
  if(R()<.5){B(K,.55,.6,.85,3.6,.7,3.0,'#3d6fa8');CY(K,.15,.15,.04,3.6,.15,2.7,'#222')}
  lamp(K,0,3.18,2.5);lamp(K,0,3.18,5.5);mezuzah(K,.72,.1,0);
  const doors=[[-4.2,5.6,1,0],[1.0,7.5,0,-1]];K.acts=K.acts||[];
  doors.forEach(([x,z,nx,nz],a)=>{const F=family(D,0,a),num=aptNum(D,0,a);doorOnWall(K,x+nx*.0,z+nz*.0,nx,nz,famTitle(F)+'\n'+num,F.type==='kids'||F.type==='religious'?'kids':pk(R,['shoes','plant','']),R);
    K.acts.push({x:x+nx*.8,z:z+nz*.8,w:[x,z,-nx,-nz],r:1.2,t:'כניסה · '+famTitle(F)+' · דירה '+num,f:()=>INT.enter(D,{f:0,a})})});
  K.acts.push({x:-1.6,z:6.5,r:1.2,t:'מעלית ↑ לקומה 1',f:()=>INT.enter(D,{f:1,a:-1,by:'lift'})},{x:2.0,z:4.6,r:1.1,go:1,t:'מדרגות ↑ לקומה 1',f:()=>INT.enter(D,{f:1,a:-1,by:'stairs'})});
  K.env=.35;K.doorsAt=doors;K.lights=[[0,2.8,2.5],[0,2.8,5.6]];K.exit=[0,0];K.spawn=[0,1.5,0];K.name='בניין מגורים · '+floors+' קומות · '+(2+Array.from({length:floors-1},(_,i)=>aptsOn(D,i+1)).reduce((s,v)=>s+v,0))+' דירות'}
function landing(K,D,f){const R=rng(aptSeed(D,f,55)),floors=Math.max(2,D.floors|0),n=aptsOn(D,f);
  shell(K,-5,5,0,5.2,2.9,{floor:pk(R,[TX2.terrazzo,TX.terr]),rep:1.6,wc:pk(R,['#eae5da','#e6e8e6','#efe8dc','#e9e4e9'])});K.noDoor=true;
  lift(K,0,0,f);stairs(K,3.35,4.9,1.0,4.95);
  const pos=[[-2.6,5.2,0,-1],[1.2,5.2,0,-1],[-5,2.6,1,0],[-3.2,0,0,1]].slice(0,n);K.acts=[];
  pos.forEach(([x,z,nx,nz],a)=>{const F=family(D,f,a),num=aptNum(D,f,a);doorOnWall(K,x,z,nx,nz,famTitle(F)+'\n'+num,F.type==='kids'||F.type==='religious'?'kids':pk(R,['shoes','plant','']),R);
    K.acts.push({x:x+nx*.8,z:z+nz*.8,w:[x,z,-nx,-nz],r:1.2,t:'כניסה · '+famTitle(F)+' · דירה '+num,f:()=>INT.enter(D,{f,a})})});
  K.acts.push({x:0,z:.9,r:1.0,t:f+1<floors?'מעלית ↑ לקומה '+(f+1):'מעלית ↓ לקומת הכניסה',f:()=>INT.enter(D,f+1<floors?{f:f+1,a:-1,by:'lift'}:{by:'lift'})});
  K.acts.push({x:2.9,z:1.2,r:1.0,go:1,t:f-1>0?'מדרגות ↓ לקומה '+(f-1):'מדרגות ↓ לקומת הכניסה',f:()=>INT.enter(D,f-1>0?{f:f-1,a:-1,by:'stairs'}:{by:'stairs'})});
  plant(K,4.4,.5,.7);lamp(K,-2,2.88,2.6);lamp(K,2,2.88,2.6);B(K,.3,.12,.06,-4.9+.1,2.2,1.2,'#e9e4d8');
  K.env=.35;K.doorsAt=pos;K.lights=[[-2,2.5,2.6],[2,2.5,2.6]];K.exit=[999,999];K.spawn=[0,1.2,0];K.name='קומה '+f+' · '+n+' דירות'}
// ================================================================== entry point (called from INT.build)
function scene(K,R,D,V){K.acts=K.acts||[];V=V||{};
  if(D.k==='house'){if(HOUSE2.scene(K,R,D,V))return;flat(K,D,0,0,0);return}
  const f=V.f||0;
  if(V.a===undefined||V.a<0){if(f===0)lobby(K,D);else landing(K,D,f);
    // arriving: by the lift / stairs, or coming out of a flat
    if(V.from!==undefined&&K.doorsAt&&K.doorsAt[V.from]){const[x,z,nx,nz]=K.doorsAt[V.from];K.spawn=[x+nx*1.1,z+nz*1.1,Math.atan2(nx,nz)]}
    else if(V.by==='stairs')K.spawn=f===0?[1.9,3.9,PI]:[2.6,1.6,0];else if(V.by==='lift')K.spawn=f===0?[-1.6,6.2,PI]:[0,1.3,0];
    return}
  if(!HOUSE2.flat2(K,R,D,f,V.a,aptNum(D,f,V.a)))flat(K,D,f,V.a,aptNum(D,f,V.a));K.back=()=>INT.enter(D,{f,a:-1,from:V.a});K.backT=f===0?'יציאה ללובי':'יציאה לחדר המדרגות'}
/*@include src/house2.js*/
return{scene,family,famTitle,aptsOn,ROLE,looks:s=>sexLooks()[s==='f'?'f':'m'],line:m=>{const L=LINES[m.r]||LINES.man;return L[Math.floor(Math.random()*L.length)]}}})();window.__HOMES=HOMES;
