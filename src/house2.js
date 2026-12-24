// ================================================================== v85: HOUSE2 — homes as data.
// A home is a model: levels (basements < 0, ground 0, upper floors > 0), each with its own size, room walls, windows, floor finishes and
// furniture items {id,x,z,r,c}, plus the family. Private houses get a generated model with as many levels as the building has floors
// (and sometimes a basement), in one of 12 home styles, each with its own plan, finishes and furniture. About half the flats in apartment
// blocks use it too. The player can collect a house ("לאסוף את הבית"): it is saved, H takes you there, and in it you can design
// everything: add floors and basements, place / move / rotate / recolour / remove furniture from the catalogue, floor and wall finishes,
// and family members with their own names.
const HOUSE2=(()=>{
const P2=PI/2,rngH=s=>{s=Math.floor(Math.abs(s)*2147483646)%2147483647||7;return()=>(s=s*16807%2147483647)/2147483647},pkH=(R,a)=>a[Math.floor(R()*a.length)%a.length];
const FIN={parquet:[TX.parquet,2.2,'פרקט'],oak:[TX.parquet,2.2,'עץ אלון בהיר','#f3dcc0'],walnut:[TX.parquet,2.2,'עץ אגוז כהה','#8a6a55'],porc:[TX2.porc,1.2,'פורצלן'],herring:[TX2.herring,2,'אדרה'],terrazzo:[TX2.terrazzo,1.6,'טרצו'],
  marble:[TX.terr,2.6,'שיש','#f4f2ee'],concrete:[TX.terr,3,'בטון מוחלק','#8d8c88'],tile:[TX.tile,1.1,'אריחים'],stone:[TX.stone,2,'אבן'],carpet:[TX.carpet,1.2,'שטיח מקיר לקיר'],kids:[TX2.kids,1.5,'שטיח ילדים'],btile:[TX.btile,.6,'קרמיקה']};
// ---------------------------------------------------------------- home styles
const ARCH={
  villa:{n:'וילה מודרנית',wall:['#f6f6f3','#f1f0ec'],fl:'porc',up:'oak',sofa:['#6f7479','#c9c3b8','#3d4247'],wood:'#c8a57a',dark:'#1e1f21',acc:['#d9a441','#3f6f8f','#2f6b5a'],sp:['piano','plantbig','aquarium'],rooms:['office','gym','gaming']},
  moshava:{n:'בית מושבה',wall:['#efe3cc','#eadcc1'],stone:1,fl:'terrazzo',up:'herring',sofa:['#8a4f3d','#6b5a3a','#a8743a'],wood:'#6b4a2e',dark:'#3a2a1e',acc:['#c9a24a','#8c2f2a','#2f4d7a'],sp:['fireplace','rocking','bookcase'],rooms:['library','office']},
  scandi:{n:'סקנדינבי',wall:['#ffffff','#f7f5f0'],fl:'oak',up:'oak',sofa:['#d6d0c4','#9fb2a6','#e2c6b6'],wood:'#e2c79f',dark:'#3a3a3a',acc:['#9fb2a6','#e2a68f','#f0d58c'],sp:['plantbig','floorlamp','beanbag'],rooms:['office','kidsplay']},
  industrial:{n:'לופט תעשייתי',wall:['#9a5440','#8e4f3b'],brick:1,fl:'concrete',up:'concrete',sofa:['#5a3a28','#2d2d2d','#6b6b6b'],wood:'#7a5a3e',dark:'#1a1a1a',acc:['#e08a2e','#3c8dbc','#c0392b'],sp:['pooltable','bar','drums'],rooms:['music','gaming','workshop']},
  boho:{n:'בוהו',wall:['#ead7c3','#e6cdb3','#f1e2cf'],fl:'terrazzo',up:'oak',sofa:['#c46a3c','#d9a441','#7a8a5a'],wood:'#b78a5a',dark:'#4a3426',acc:['#c46a3c','#2f7a6b','#d9a441','#a84a6a'],sp:['plantbig','beanbag','guitar'],rooms:['studio','music']},
  luxury:{n:'יוקרתי',wall:['#f3efe7','#ece6da'],fl:'marble',up:'walnut',sofa:['#1f2a3a','#efe8da','#5a1f2a'],wood:'#4a2f1e',dark:'#141414',acc:['#c9a24a','#d4af37','#2f4d7a'],sp:['piano','chandelier','bar'],rooms:['cinema','library','gym']},
  family:{n:'משפחתי',wall:['#eef3ef','#f3ece2','#e9eef5'],fl:'porc',up:'parquet',sofa:['#3f5f7a','#5b6b4a','#7a5b8a'],wood:'#b08a5a',dark:'#333333',acc:['#e3a33a','#3d8fd6','#d8262f','#4caf50'],sp:['toys','aquarium','slide'],rooms:['kidsplay','office']},
  retro:{n:'רטרו שנות ה־70',wall:['#e9c98f','#d9b27a'],fl:'herring',up:'carpet',sofa:['#c2621f','#7a4a1e','#d8a23a'],wood:'#7a4f2a',dark:'#3a2414',acc:['#c2621f','#2f6b5a','#d8a23a'],sp:['rocking','tvold','floorlamp'],rooms:['music','library']},
  gamer:{n:'בית של גיימרים',wall:['#2c2f3a','#33364a'],fl:'concrete',up:'carpet',sofa:['#1b1d24','#3a1e4a','#18324a'],wood:'#3a3a44',dark:'#0e0e12',acc:['#7c3aed','#06b6d4','#ec4899','#22c55e'],sp:['arcade','gamingdesk','beanbag'],rooms:['gaming','cinema']},
  artist:{n:'בית של אמנים',wall:['#f8f6f0','#fbfaf6'],fl:'concrete',up:'oak',sofa:['#e6b531','#1f4e8c','#c2412d'],wood:'#d2b48c',dark:'#1d1d1d',acc:['#c2412d','#1f4e8c','#e6b531','#2a9d8f'],sp:['easel','plantbig','guitar'],rooms:['studio','music']},
  zen:{n:'יפני / זן',wall:['#efe8d8','#e9e0cc'],fl:'oak',up:'oak',sofa:['#8a7a5a','#5a6a4a','#cfc4a8'],wood:'#a8855a',dark:'#2a241c',acc:['#7a2a2a','#3a5a3a','#c9a24a'],sp:['bonsai','lowtable','plant'],rooms:['zen','library']},
  farm:{n:'כפרי',wall:['#f3ead8','#efe2c6'],wood2:1,fl:'stone',up:'parquet',sofa:['#7a5b3a','#5a6a4a','#8a3a2a'],wood:'#8a5a32',dark:'#3a2a1a',acc:['#8a3a2a','#3a5a7a','#c9a24a'],sp:['fireplace','rocking','plantbig'],rooms:['workshop','library']}};
const ARK=Object.keys(ARCH);
// ---------------------------------------------------------------- furniture catalogue (local frame: front faces +z)
const FC={};const F=(id,n,cat,w,d,b,o)=>FC[id]=Object.assign({id,n,cat,w,d,b},o||{});
const LBX=(K,o)=>{const s=Math.sin(o.r||0),c=Math.cos(o.r||0),r=o.r||0;const P=(lx,lz)=>[o.x+lx*c+lz*s,o.z-lx*s+lz*c];
  return{b:(w,h,d,lx,y,lz,col,list)=>{const[x,z]=P(lx,lz);B(K,w,h,d,x,y,z,col,r,list)},cy:(rt,rb,h,lx,y,lz,col,seg,list)=>{const[x,z]=P(lx,lz);CY(K,rt,rb,h,x,y,z,col,seg,list)},
    sp:(rad,lx,y,lz,col,sx,sy,sz)=>{const[x,z]=P(lx,lz);K.L.push({g:new THREE.SphereGeometry(rad,10,8),m:TR(x,y,z,0,r,0,sx||1,sy||1,sz||1),c:C(col)})},
    g:(w,h,d,lx,y,lz,col)=>{const[x,z]=P(lx,lz);B(K,w,h,d,x,y,z,col,r,K.G)},
    sol:(w,d,h,lx,lz)=>{const[x,z]=P(lx||0,lz||0);const sw=Math.abs(s)>.5,W=sw?d:w,D=sw?w:d;solid(K,x-W/2,x+W/2,z-D/2,z+D/2,h)},P}};
const legs4=(L,w,d,h,col,t)=>{t=t||.05;for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])L.b(t,h,t,a*(w/2-t),h/2,b*(d/2-t),col)};
// living
F('sofa3','ספה תלת','סלון',2.2,.95,(L,c,A)=>{L.b(2.2,.42,.9,0,.21,0,c);L.b(2.2,.5,.2,0,.62,-.36,c);L.b(.2,.62,.9,-1,.31,0,c);L.b(.2,.62,.9,1,.31,0,c);for(const x of[-.5,.5])L.b(.95,.12,.7,x,.47,.06,c);L.sol(2.2,.9,.7)},{sit:[[-.55,.1],[.55,.1]],col:'sofa'});
F('sofaL','ספה פינתית','סלון',3,2.2,(L,c)=>{L.b(3,.42,.9,0,.21,-.65,c);L.b(3,.5,.2,0,.62,-1.0,c);L.b(.9,.42,1.3,-1.05,.21,.45,c);L.b(.2,.5,2.1,-1.4,.62,0,c);for(let i=0;i<3;i++)L.b(.85,.12,.7,-.3+i*.85-.3,.47,-.58,c);L.b(.8,.12,1.1,-1.05,.47,.5,c);L.sol(3,.9,.7,0,-.65);L.sol(.9,1.3,.7,-1.05,.45)},{sit:[[0,-.55],[.8,-.55],[-1.05,.6]],col:'sofa'});
F('armchair','כורסה','סלון',.9,.9,(L,c)=>{L.b(.8,.42,.8,0,.21,0,c);L.b(.8,.5,.18,0,.62,-.32,c);for(const x of[-.37,.37])L.b(.14,.58,.8,x,.29,0,c);L.b(.6,.1,.6,0,.47,.05,c);L.sol(.85,.85,.7)},{sit:[[0,.05]],col:'sofa'});
F('coffee','שולחן סלון','סלון',1.2,.7,(L,c,A)=>{L.b(1.2,.05,.65,0,.42,0,c);legs4(L,1.2,.65,.4,A.dark,.04);L.b(.3,.05,.2,-.2,.47,0,A.acc[0]);L.sol(1.2,.65,.45)},{col:'wood'});
F('tvunit','מזנון וטלוויזיה','סלון',2,.45,(L,c,A)=>{L.b(2,.48,.42,0,.24,0,c);L.b(1.5,.86,.06,0,1.2,-.08,'#111');L.g(1.4,.78,.01,0,1.2,-.045,'#26405f');L.sol(2,.42,.5)},{col:'dark'});
F('tvbig','טלוויזיה ענקית 85״','סלון',2.4,.45,(L,c,A)=>{L.b(2.4,.4,.42,0,.2,0,c);L.b(2.1,1.2,.05,0,1.35,-.1,'#0c0c0c');L.g(2.0,1.12,.01,0,1.35,-.07,'#2e4f7a');L.b(.25,.95,.25,-1.05,.47,0,'#222');L.b(.25,.95,.25,1.05,.47,0,'#222');L.sol(2.4,.42,.5)},{col:'dark'});
F('bookcase','ספרייה','סלון',1.6,.36,(L,c,A)=>{L.b(1.6,2.1,.34,0,1.05,0,c);for(let i=0;i<5;i++){L.b(1.5,.03,.3,0,.4+i*.4,.02,A.dark);for(let k=0;k<9;k++)L.b(.1+(k*7%5)*.012,.28,.22,-.6+k*.15,.56+i*.4,.04,A.acc[(k+i)%A.acc.length])}L.sol(1.6,.34,2.1)},{col:'wood'});
F('rug','שטיח','סלון',2.4,1.7,(L,c)=>{L.b(2.4,.012,1.7,0,.006,0,c);L.b(2.2,.014,1.5,0,.007,0,'#'+C(c).multiplyScalar(.82).getHexString())},{col:'acc',flat:1});
F('plant','עציץ','צמחים',.5,.5,(L,c)=>{L.cy(.2,.16,.38,0,.19,0,'#b5654a');L.sp(.36,0,.66,0,c,1,1.3,1);L.sol(.45,.45,.9)},{col:'#3f7a3a'});
F('plantbig','עץ פיקוס','צמחים',.7,.7,(L,c)=>{L.cy(.28,.22,.5,0,.25,0,'#d9d2c4');L.cy(.04,.05,1.1,0,1,0,'#6b4a2e');L.sp(.55,0,1.7,0,c,1,1.15,1);L.sp(.4,.2,1.35,.1,c);L.sol(.6,.6,2)},{col:'#3d7a35'});
F('bonsai','בונסאי','צמחים',.6,.4,(L,c)=>{L.b(.5,.1,.3,0,.45,0,'#3a3a3a');L.b(.1,.4,.1,0,.2,0,'#3a3a3a');L.cy(.03,.04,.2,0,.6,0,'#5a3a22');L.sp(.2,.05,.78,0,c,1.4,.6,1);L.sol(.5,.35,.9)},{col:'#4a7a3a'});
F('floorlamp','מנורת עמידה','תאורה',.4,.4,(L,c)=>{L.cy(.18,.18,.03,0,.015,0,'#333');L.cy(.015,.015,1.6,0,.8,0,'#333');L.cy(.2,.26,.3,0,1.68,0,c);L.cy(.18,.18,.02,0,1.54,0,'#fff2d0',12,K_G(L))},{col:'#f2e6c8'});
F('chandelier','נברשת','תאורה',.9,.9,(L,c)=>{L.cy(.01,.01,.5,0,2.5,0,'#c9a24a');L.cy(.4,.2,.12,0,2.2,0,c);for(let k=0;k<8;k++){const a=k/8*6.283;L.cy(.03,.03,.12,Math.cos(a)*.38,2.2,Math.sin(a)*.38,'#fff6dc',6,K_G(L))}},{col:'#d4af37',flat:1});
F('piano','פסנתר','סלון',1.5,.65,(L,c)=>{L.b(1.5,1.25,.6,0,.62,-.02,c);L.b(1.4,.04,.22,0,.76,.36,'#f4f4f2');for(let k=0;k<14;k++)L.b(.03,.02,.12,-.6+k*.095,.79,.33,'#111');L.b(.8,.45,.35,0,.23,.8,c);L.sol(1.5,.6,1.3);L.sol(.8,.35,.5,0,.8)},{col:'#111111',sit:[[0,.8]]});
F('aquarium','אקווריום','סלון',1.4,.5,(L,c)=>{L.b(1.4,.8,.5,0,.4,0,c);L.g(1.35,.6,.45,0,1.1,0,'#3fa7c9');L.b(1.4,.06,.5,0,1.43,0,c);for(let k=0;k<6;k++)L.b(.06,.03,.02,-.5+k*.2,1.0+(k%3)*.12,.05,['#ff7f2a','#ffd23f','#ff3fa4'][k%3]);L.sol(1.4,.5,1.46)},{col:'#2b2d30'});
F('fireplace','אח','סלון',1.6,.5,(L,c)=>{L.b(1.6,1.1,.5,0,.55,0,c);L.b(.9,.6,.1,0,.4,.22,'#1a1a1a');L.g(.6,.25,.05,0,.25,.24,'#ff8a2a');L.b(1.8,.08,.6,0,1.14,0,'#d8d0c0');L.b(1,1.6,.4,0,1.95,-.05,c);L.sol(1.6,.5,2.8)},{col:'#bfb6a6'});
F('rocking','כיסא נדנדה','סלון',.7,.9,(L,c)=>{L.b(.55,.06,.5,0,.42,0,c);L.b(.55,.7,.06,0,.8,-.27,c);for(const x of[-.28,.28]){L.b(.05,.42,.05,x,.21,-.2,c);L.b(.05,.42,.05,x,.21,.2,c);L.b(.04,.05,.85,x,.02,0,c)}L.sol(.6,.8,.9)},{col:'wood',sit:[[0,.05]]});
F('beanbag','פוף','סלון',.9,.9,(L,c)=>{L.sp(.45,0,.3,0,c,1,.65,1);L.sol(.8,.8,.5)},{col:'acc',sit:[[0,0]]});
F('lowtable','שולחן נמוך יפני','סלון',1.3,.8,(L,c)=>{L.b(1.3,.05,.8,0,.32,0,c);legs4(L,1.3,.8,.3,c,.06);for(const z of[-.6,.6])L.b(.55,.06,.5,0,.03,z,'#7a2a2a');L.sol(1.3,.8,.35)},{col:'wood',sit:[[0,-.6],[0,.6]]});
F('tvold','טלוויזיה ישנה','סלון',.9,.6,(L,c)=>{L.b(.9,.5,.5,0,.25,0,c);L.b(.75,.6,.55,0,.8,0,'#3a3026');L.g(.55,.42,.01,0,.82,.28,'#6a8a7a');L.sol(.9,.55,1.1)},{col:'wood'});
F('painting','תמונה','דקור',1.2,.1,(L,c)=>{L.b(1.2,.9,.04,0,1.6,0,'#2a2622');L.b(1.1,.8,.05,0,1.6,.005,c)},{col:'acc',flat:1});
F('mirror','מראה גדולה','דקור',.8,.1,(L,c)=>{L.b(.8,1.8,.05,0,1.0,0,c);L.b(.7,1.7,.05,0,1.0,.01,'#cfe3ee');L.sol(.8,.1,1.9)},{col:'#c9a24a'});
F('vase','אגרטל פרחים','דקור',.4,.4,(L,c)=>{L.b(.4,.7,.4,0,.35,0,'#d8d0c0');L.cy(.1,.08,.3,0,.85,0,c);for(let k=0;k<5;k++)L.sp(.06,Math.cos(k)*.08,1.08+k%2*.05,Math.sin(k)*.08,['#e63946','#ffb703','#ffffff','#c77dff','#fb8500'][k]);L.sol(.4,.4,1.1)},{col:'#3f6f8f'});
F('clock','שעון עמידה','דקור',.5,.35,(L,c)=>{L.b(.5,2,.35,0,1,0,c);L.cy(.18,.18,.02,0,1.6,.18,'#f4f1ea');L.sol(.5,.35,2)},{col:'wood'});
// kitchen / dining
F('kitchen','מטבח (שורה)','מטבח',3.4,.65,(L,c,A)=>{L.b(3.4,.88,.62,0,.44,0,c);L.b(3.42,.04,.66,0,.9,0,A.top||'#2f3236');L.b(3.4,.72,.36,0,1.9,-.13,c);L.b(.5,.03,.4,-.8,.93,.05,'#9aa0a6');for(const dx of[-.13,.13])for(const dz of[-.12,.12])L.cy(.08,.08,.02,.6+dx,.93,dz,'#1a1a1a');L.b(.6,.35,.45,.6,1.62,-.08,'#b9bec2');L.b(.45,.3,.32,1.4,1.07,-.1,'#2b2d30');L.sol(3.4,.62,.9)},{col:'#e6e1d6'});
F('island','אי מטבח עם כסאות בר','מטבח',2.4,1.6,(L,c,A)=>{L.b(2.2,.9,.9,0,.45,-.3,c);L.b(2.3,.05,1.05,0,.92,-.25,A.top||'#e9e7e2');for(const x of[-.7,0,.7]){L.cy(.2,.18,.06,x,.75,.45,A.dark);L.cy(.03,.03,.72,x,.37,.45,'#888')}L.sol(2.2,.9,.95,0,-.3)},{col:'#f2efe9',sit:[[-.7,.45],[0,.45],[.7,.45]]});
F('fridge','מקרר','מטבח',.8,.75,(L,c)=>{L.b(.78,1.95,.72,0,.98,0,c);L.b(.02,1.3,.02,-.3,1.1,.37,'#9aa0a6');L.sol(.8,.75,1.95)},{col:'#d7dadd'});
F('dining6','שולחן אוכל ל־6','מטבח',2,1.9,(L,c,A)=>{L.b(1.9,.06,.95,0,.75,0,c);legs4(L,1.8,.85,.72,A.dark);for(const x of[-.62,0,.62])for(const s of[-1,1]){L.b(.44,.05,.44,x,.46,s*.7,c);L.b(.44,.5,.05,x,.74,s*.9,c);legs4({b:(w,h,d,lx,y,lz,cc)=>L.b(w,h,d,x+lx,y,s*.7+lz,cc)},.44,.44,.44,A.dark,.04)}L.cy(.18,.12,.1,0,.83,0,A.acc[0]);L.sol(1.9,.95,.8)},{col:'wood',sit:[[-.62,-.7],[0,-.7],[.62,-.7],[-.62,.7],[0,.7],[.62,.7]]});
F('dining4','שולחן אוכל ל־4','מטבח',1.4,1.8,(L,c,A)=>{L.b(1.2,.06,.85,0,.75,0,c);legs4(L,1.1,.75,.72,A.dark);for(const x of[-.3,.3])for(const s of[-1,1]){L.b(.42,.05,.42,x,.46,s*.65,c);L.b(.42,.5,.05,x,.74,s*.85,c)}L.sol(1.2,.85,.8)},{col:'wood',sit:[[-.3,-.65],[.3,-.65],[-.3,.65],[.3,.65]]});
F('bar','בר משקאות','בידור',2.2,1.2,(L,c,A)=>{L.b(2.2,1.05,.6,0,.52,0,c);L.b(2.3,.05,.7,0,1.08,0,'#2b2b2b');L.b(2.2,1.6,.3,0,1.6,-.75,A.dark);for(let k=0;k<10;k++)L.cy(.035,.035,.3,-.9+k*.2,1.48,-.72,['#6a994e','#c1121f','#e9c46a','#3a86ff'][k%4],6);for(const x of[-.6,.6])L.cy(.2,.18,.06,x,.8,.6,A.dark);L.sol(2.2,.6,1.1)},{col:'wood',sit:[[-.6,.6],[.6,.6]]});
F('winerack','מדף יין','בידור',1.2,.4,(L,c)=>{L.b(1.2,1.9,.4,0,.95,0,c);for(let i=0;i<6;i++)for(let k=0;k<5;k++)L.cy(.04,.04,.03,-.45+k*.22,.25+i*.28,.18,'#4a0f1a',6);L.sol(1.2,.4,1.9)},{col:'wood'});
// bedroom
F('bedDouble','מיטה זוגית','חדר שינה',1.7,2.1,(L,c,A)=>{L.b(1.65,.42,2,0,.21,0,'#e8e2d6');L.b(1.69,.16,1.95,0,.5,.02,c);L.b(1.75,1,.08,0,.6,-1.02,A.wood);for(const x of[-.4,.4])L.b(.6,.13,.36,x,.62,-.68,'#f4f1ea');L.sol(1.7,2.05,.7)},{col:'acc',sit:[[-.4,.2]],bed:1});
F('bedSingle','מיטת יחיד','חדר שינה',.95,2,(L,c,A)=>{L.b(.95,.38,1.95,0,.19,0,A.wood);L.b(.92,.14,1.9,0,.45,.02,c);L.b(.6,.12,.32,0,.58,-.73,'#f4f1ea');L.b(.98,.7,.06,0,.4,-.98,A.wood);L.sol(.95,1.95,.6)},{col:'acc',sit:[[0,.2]],bed:1});
F('bunk','מיטת קומותיים','ילדים',1,2,(L,c,A)=>{L.b(.95,.38,1.95,0,.19,0,A.wood);L.b(.92,.14,1.9,0,.45,0,c);L.b(.95,.08,1.95,0,1.55,0,A.wood);L.b(.92,.14,1.9,0,1.66,0,A.acc[1%A.acc.length]);for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]])L.b(.06,1.8,.06,a*.45,.9,b*.95,A.wood);for(let k=0;k<5;k++)L.b(.4,.04,.04,.25,.35+k*.3,.97,A.wood);L.sol(1,2,1.9)},{col:'#5dade2',sit:[[0,.2]],bed:1});
F('crib','עריסה','ילדים',.7,1.3,(L,c)=>{L.b(.7,.2,1.25,0,.45,0,c);for(let k=0;k<9;k++){L.b(.03,.6,.03,-.33,.75,-.6+k*.15,c);L.b(.03,.6,.03,.33,.75,-.6+k*.15,c)}L.b(.65,.1,1.2,0,.6,0,'#f4f1ea');L.sol(.7,1.25,1.05)},{col:'#ffffff'});
F('wardrobe','ארון בגדים','חדר שינה',1.8,.6,(L,c)=>{L.b(1.8,2.3,.6,0,1.15,0,c);L.b(.02,2.1,.02,0,1.15,.31,'#777');for(const x of[-.08,.08])L.b(.03,.3,.03,x,1.15,.32,'#999');L.sol(1.8,.6,2.3)},{col:'#e9e4da'});
F('dresser','שידה ומראה','חדר שינה',1.2,.45,(L,c)=>{L.b(1.2,.8,.45,0,.4,0,c);for(let i=0;i<3;i++)L.b(1.1,.02,.02,0,.2+i*.25,.23,'#777');L.b(.8,.9,.04,0,1.3,-.18,'#cfe3ee');L.sol(1.2,.45,.8)},{col:'wood'});
F('nightstand','שידת לילה','חדר שינה',.45,.4,(L,c)=>{L.b(.42,.48,.38,0,.24,0,c);L.cy(.1,.08,.28,0,.62,0,'#fff1d0',12,K_G(L));L.sol(.42,.38,.5)},{col:'wood'});
F('desk','שולחן עבודה ומחשב','משרד',1.3,.9,(L,c,A)=>{L.b(1.3,.05,.65,0,.74,-.12,c);for(const x of[-.6,.6])L.b(.05,.72,.6,x,.36,-.12,A.dark);L.g(.6,.36,.03,0,1.02,-.35,'#2b4a6e');L.b(.66,.4,.04,0,1.02,-.37,'#222');L.b(.5,.05,.5,0,.47,.4,'#2b2d30');L.b(.5,.5,.05,0,.75,.65,'#2b2d30');L.sol(1.3,.65,.8,0,-.12)},{col:'wood',sit:[[0,.4]],desk:1});
F('gamingdesk','עמדת גיימינג RGB','משרד',1.6,1,(L,c,A)=>{L.b(1.6,.05,.75,0,.74,-.12,'#111');for(const x of[-.75,.75])L.b(.05,.72,.7,x,.36,-.12,'#111');for(const x of[-.5,.5])L.g(.7,.4,.03,x,1.05,-.4,'#3a2a6e');L.g(1.6,.02,.02,0,.71,.26,c);L.b(.4,.45,.4,.62,.22,-.2,'#151515');L.g(.03,.4,.3,.83,.22,-.2,c);L.b(.6,.1,.6,0,.5,.45,'#1b1b1b');L.b(.6,.85,.12,0,.95,.72,c);L.sol(1.6,.75,.8,0,-.12)},{col:'#7c3aed',sit:[[0,.45]],desk:1});
// bath
F('bathtub','אמבטיה','אמבטיה',1.7,.78,(L,c)=>{L.b(1.7,.55,.76,0,.28,0,c);L.b(1.5,.06,.6,0,.52,0,'#9ad0e6');L.cy(.03,.03,.25,-.75,.7,0,'#c0c4c8');L.sol(1.7,.76,.55)},{col:'#f7f7f5'});
F('shower','מקלחון','אמבטיה',.95,.95,(L,c)=>{L.b(.95,.05,.95,0,.03,0,'#e8ecef');L.b(.02,2,.95,.47,1,0,c);L.b(.95,2,.02,0,1,.47,c);L.cy(.1,.1,.02,-.2,1.95,-.2,'#c0c4c8');L.sol(.95,.95,2)},{col:'#cfe3ee'});
F('toilet','אסלה','אמבטיה',.45,.7,(L,c)=>{L.b(.4,.42,.55,0,.21,.05,c);L.b(.4,.45,.16,0,.62,-.25,c);L.sol(.42,.65,.8)},{col:'#f7f7f5'});
F('sink','כיור ומראה','אמבטיה',.8,.5,(L,c)=>{L.b(.75,.8,.46,0,.4,0,c);L.b(.55,.05,.36,0,.82,.02,'#f7f7f5');L.b(.6,.7,.02,0,1.55,-.22,'#bcd6e0');L.sol(.75,.46,.85)},{col:'#ecebe7'});
F('washer','מכונת כביסה','אמבטיה',.6,.6,(L,c)=>{L.b(.6,.85,.6,0,.43,0,c);L.cy(.22,.22,.02,0,.48,.3,'#5a6066');L.sol(.6,.6,.85)},{col:'#f1f1f1'});
// fun / hobbies
F('pooltable','שולחן ביליארד','בידור',2.5,1.4,(L,c,A)=>{L.b(2.5,.18,1.4,0,.78,0,A.wood);L.b(2.26,.04,1.16,0,.88,0,c);legs4(L,2.3,1.2,.7,A.dark,.14);for(let k=0;k<7;k++)L.sp(.03,-.4+k*.12,.92,(k%3-1)*.1,['#ffffff','#e63946','#ffb703','#1d3557','#2a9d8f','#111111','#f77f00'][k]);L.sol(2.5,1.4,.9)},{col:'#1f7a3a'});
F('pingpong','שולחן טניס','בידור',2.7,1.5,(L,c)=>{L.b(2.74,.05,1.52,0,.76,0,c);L.b(.02,.15,1.6,0,.85,0,'#f4f4f2');legs4(L,2.4,1.3,.74,'#555');L.sol(2.74,1.52,.8)},{col:'#1d4e8c'});
F('treadmill','הליכון','כושר',.8,1.9,(L,c)=>{L.b(.75,.18,1.8,0,.12,0,'#1b1b1b');L.b(.6,.02,1.6,0,.22,0,c);for(const x of[-.35,.35])L.b(.05,1.2,.05,x,.7,-.8,'#333');L.b(.75,.25,.12,0,1.3,-.8,'#222');L.sol(.8,1.85,1.35)},{col:'#2b2b2b'});
F('weights','מתקן משקולות','כושר',1.4,1.4,(L,c)=>{L.b(.35,.45,1.2,0,.22,0,'#1b1b1b');for(const x of[-.6,.6]){L.b(.08,1.8,.08,x,.9,-.55,'#333');L.cy(.25,.25,.05,x*1.15,1.25,-.55,c)}L.b(1.4,.04,.04,0,1.25,-.55,'#999');L.sol(1.4,1.3,1.8)},{col:'#111111'});
F('drums','מערכת תופים','בידור',1.6,1.4,(L,c)=>{L.cy(.28,.28,.45,0,.32,0,c);for(const[x,z,r]of[[-.45,.25,.18],[.45,.25,.2],[-.25,-.2,.15],[.25,-.2,.15]])L.cy(r,r,.22,x,.62,z,c);for(const x of[-.7,.7]){L.cy(.01,.01,1.1,x,.55,-.1,'#bbb');L.cy(.25,.25,.01,x,1.1,-.1,'#d4af37')}L.cy(.17,.15,.45,0,.23,.6,'#222');L.sol(1.5,1.2,1)},{col:'#c1121f',sit:[[0,.6]]});
F('guitar','גיטרה על מעמד','בידור',.5,.4,(L,c)=>{L.b(.36,.45,.08,0,.45,0,c);L.b(.28,.3,.08,0,.78,0,c);L.b(.05,.6,.03,0,1.2,0,'#3a2a1e');L.b(.3,.04,.25,0,.12,0,'#222');L.sol(.4,.3,1.4)},{col:'#b5651d'});
F('easel','כן ציור','בידור',.9,.8,(L,c)=>{for(const x of[-.3,.3])L.b(.04,1.8,.04,x,.9,0,'#8a6a4a');L.b(.04,1.6,.04,0,.8,-.4,'#8a6a4a');L.b(.8,.6,.03,0,1.35,.03,'#f8f6f0');L.b(.5,.3,.01,0,1.38,.05,c);L.b(.2,.2,.01,.15,1.2,.05,'#1f4e8c');L.sol(.8,.6,1.8)},{col:'#c2412d'});
F('arcade','מכונת ארקייד','בידור',.75,.8,(L,c)=>{L.b(.7,1.8,.7,0,.9,0,c);L.g(.55,.42,.02,0,1.4,.33,'#39d0ff');L.b(.6,.1,.35,0,1.0,.42,'#111');L.sp(.03,-.15,1.07,.45,'#e63946');L.sol(.7,.75,1.8)},{col:'#7c3aed'});
F('hottub',"ג'קוזי",'בידור',2.2,2.2,(L,c)=>{L.b(2.2,.85,2.2,0,.42,0,c);L.g(1.9,.04,1.9,0,.86,0,'#5ec8e5');L.sol(2.2,2.2,.9)},{col:'#8a6a4a'});
F('workbench','שולחן מלאכה','בידור',1.8,.75,(L,c,A)=>{L.b(1.8,.08,.75,0,.9,0,c);legs4(L,1.75,.7,.86,A.dark,.08);L.b(1.8,1.1,.04,0,1.5,-.36,'#c9a173');for(let k=0;k<6;k++)L.b(.04,.25,.04,-.7+k*.28,1.6,-.33,['#c1121f','#333','#e9c46a'][k%3]);L.sol(1.8,.75,.95)},{col:'#a87b4f'});
F('toys','ארגז צעצועים','ילדים',1,.6,(L,c)=>{L.b(1,.5,.55,0,.25,0,c);for(let k=0;k<6;k++)L.sp(.1,-.35+k*.14,.55,(k%2-.5)*.2,['#e85d5d','#f6c945','#5dbb63','#3d8fd6'][k%4]);L.sol(1,.55,.6)},{col:'#f6c945'});
F('slide','מגלשה לילדים','ילדים',.9,2,(L,c)=>{L.b(.7,1.1,.6,0,.55,-.7,'#3d8fd6');L.b(.55,.05,1.5,0,.6,.2,c);L.K_.L[L.K_.L.length-1].m=TR(L.P(0,.2)[0],.6,L.P(0,.2)[1],-.55,L.r_,0);L.sol(.8,1.9,1.2)},{col:'#f6c945'});
F('cinema','מקרן ומסך קולנוע','בידור',3.4,.3,(L,c)=>{L.b(3.4,1.95,.03,0,1.6,0,'#f4f4f2');L.b(3.5,.12,.08,0,2.62,0,'#111');L.g(3.2,1.8,.01,0,1.6,.02,c);L.sol(3.4,.2,2.7)},{col:'#5d7fa8',flat:1});
F('stairs','מדרגות','מבנה',1.2,3.4,(L,c,A)=>{for(let k=0;k<12;k++)L.b(1.1,.24,.27,0,.12+k*.23,-1.5+k*.27,c);L.b(.04,.95,3.3,.58,1.9,0,'#c9ced2');L.sol(1.2,3.4,2.9)},{col:'#d4cfc4',fixed:1});
const K_G=L=>L.K_.G;
const CAT=['סלון','מטבח','חדר שינה','ילדים','אמבטיה','משרד','בידור','כושר','צמחים','תאורה','דקור'];
// ---------------------------------------------------------------- one level
const WH=2.95;
function drawItem(K,it,A){const f=FC[it.id];if(!f)return null;const L=LBX(K,it);L.K_=K;L.r_=it.r||0;const col=it.c||(f.col==='sofa'?A.sofa[0]:f.col==='wood'?A.wood:f.col==='dark'?A.dark:f.col==='acc'?A.acc[0]:f.col||'#cccccc');try{f.b(L,col,A)}catch(e){console.warn('item',it.id,e)}return L}
function drawLevel(K,M,lv,A,own){const W=lv.W,D=lv.D,x0=-W/2,x1=W/2,fn=FIN[lv.fl]||FIN.parquet;
  shell(K,x0,x1,0,D,WH,{floor:fn[0],rep:fn[1],fcol:fn[3],wc:lv.wc,stone:A.stone&&lv.lvl<=0,ceil:lv.lvl<0?'#d9d6cf':'#f4f2ee',hz0:[],hz1:[]});
  for(const z of lv.zones||[]){const f=FIN[z[4]]||FIN.tile;floorP(K,Math.max(x0,z[0]),Math.min(x1,z[2]),Math.max(0,z[1]),Math.min(D,z[3]),.005,f[0],f[1],f[3])}
  for(const w of lv.walls||[])wall(K,w[0],w[1],w[2],w[3],WH,w[4]||[],lv.wc);
  if(A.brick&&lv.lvl>=0){B(K,.04,WH,D,x0+.1,WH/2,D/2,'#9a5440');for(let y=.15;y<WH;y+=.16)B(K,.05,.012,D,x0+.11,y,D/2,'#cbb9a8')}
  if(A.wood2)for(let y=.1;y<1.1;y+=.14)B(K,W,.012,.03,0,y,D-.11,'#6b4a2e');
  if(lv.lvl>=0)for(const w of lv.wins||[])win(K,w[0],w[0]==='x0'?x0:w[0]==='x1'?x1:w[0]==='z1'?D:0,w[1],1.55,w[2],1.3);
  else for(let x=x0+2;x<x1-1;x+=3)B(K,.9,.12,.04,x,WH-.3,D-.12,'#fffaf0',0,K.G);
  for(let x=x0+2.2;x<x1-1;x+=3.6)for(let z=2;z<D-1;z+=3.6)lamp(K,x,WH-.02,z);
  const SP=[];for(const it of lv.items||[]){const L=drawItem(K,it,A);const f=FC[it.id];if(!L||!f)continue;for(const s of f.sit||[]){const[x,z]=L.P(s[0],s[1]);SP.push({x,z,h:(it.r||0),bed:f.bed,desk:f.desk})}}
  return SP}
// ---------------------------------------------------------------- generator
function gen(D,R){const A=ARCH[pkH(R,ARK)],key=Object.keys(ARCH).find(k=>ARCH[k]===A);const nF=Math.max(1,Math.min(4,D.floors|0||2)),big=(D.w||10)*(D.d||10)>140;
  const W=Math.max(9.5,Math.min(17,(D.w||11)*.92)),Dp=Math.max(8.5,Math.min(15,(D.d||10)*.92)),mir=R()<.5,sx=mir?-1:1;
  const M={v:1,st:key,levels:[],fam:null,name:''};const wc=pkH(R,A.wall);
  const lv=(lvl)=>({lvl,W,D:Dp,fl:lvl===0?A.fl:lvl<0?'concrete':A.up,wc:lvl<0?'#e4e1da':wc,walls:[],wins:[],zones:[],items:[]});
  const stairX=-sx*(W/2-.75),stairZ=Dp-2.0;const hasB=big&&R()<.35;
  // ---- ground floor: open living / kitchen / dining + a side strip of rooms; stairs in the back corner
  {const L=lv(0),sw=3+R()*.6,xs=sx*(W/2-sw),it=L.items;
    L.walls.push(['z',xs,0,Dp,[[1.1,.9,2.1],[3.6,.9,2.1],[Dp-2,.9,2.1]]]);L.walls.push(['x',2.2,Math.min(xs,sx*W/2),Math.max(xs,sx*W/2),[]]);L.walls.push(['x',Dp-3.6,Math.min(xs,sx*W/2),Math.max(xs,sx*W/2),[]]);
    const sc=xs+sx*sw/2;L.zones.push([Math.min(xs,sx*W/2),0,Math.max(xs,sx*W/2),2.2,'btile']);
    it.push({id:'toilet',x:sc+sx*.6,z:1.6,r:PI},{id:'sink',x:sc-sx*.6,z:1.9,r:PI});
    const side=pkH(R,['office','guest','mamad'].concat(A.rooms.slice(0,1)));roomItems(it,side,Math.min(xs,sx*W/2)+.2,2.4,Math.max(xs,sx*W/2)-.2,Dp-3.8,A,R,1);
    it.push({id:'washer',x:sc,z:Dp-.45,r:PI});
    const ow=W-sw,cx=-sx*W/2+sx*ow/2,cxl=cx-sx*.9;
    // kitchen along the back wall (fridge by the strip wall), island or a small table in front
    const kx=xs-sx*2.8;it.push({id:'kitchen',x:kx,z:Dp-.35,r:PI},{id:'fridge',x:xs-sx*.55,z:Dp-.45,r:PI});it.push(R()<.6?{id:'island',x:kx,z:Dp-2.3,r:0}:{id:'dining4',x:kx,z:Dp-2.4,r:0});
    it.push({id:R()<.5?'dining6':'dining4',x:kx+sx*.3,z:Math.max(4.75,Dp-4.7),r:0});
    // living toward the front, away from the door
    const sofa=R()<.5?'sofaL':'sofa3';it.push({id:sofa,x:cxl,z:3.2,r:PI},{id:'coffee',x:cxl,z:2.2,r:0,c:A.wood},{id:'rug',x:cxl,z:2.2,r:0,c:pkH(R,A.acc)},{id:key==='luxury'||key==='gamer'?'tvbig':key==='retro'?'tvold':'tvunit',x:cxl,z:.4,r:0});
    if(R()<.7)it.push({id:'armchair',x:cxl+sx*1.9,z:2.1,r:-sx*P2});
    it.push({id:'plant',x:-sx*(W/2-.35),z:.45,r:0},{id:'floorlamp',x:xs-sx*.35,z:.45,r:0});
    const slots=[[-sx*(W/2-.55),Math.min(Dp-4.2,5.2),sx*P2],[xs-sx*.9,Dp-4.6,-sx*P2]];
    A.sp.slice(0,2).forEach((s,i)=>{const id=s==='tvold'?'clock':s;if(FC[id]&&FC[id].cat!=='תאורה')it.push({id,x:slots[i][0],z:slots[i][1],r:slots[i][2]});else if(id==='chandelier')it.push({id,x:kx+sx*.3,z:Math.max(4.75,Dp-4.7),r:0})});
    it.push({id:'painting',x:cxl,z:Dp-.06,r:PI,c:pkH(R,A.acc)});
    if(nF>1||hasB)it.push({id:'stairs',x:stairX,z:stairZ,r:0});
    L.wins.push(['z0',cxl-sx*1.6,1.4],['z1',kx,1.4],[sx>0?'x0':'x1',2.6,1.6],[sx>0?'x0':'x1',Dp/2+.6,1.2]);
    M.levels.push(L)}
  // ---- upper floors: corridor along the middle, rooms in front and behind; the stairs keep their own nook at the back
  for(let f=1;f<nF;f++){const L=lv(f),it=L.items,zc0=Math.max(2.9,Dp/2-1.0),zc1=zc0+1.3;
    const pool=['master','kid','kid','bath'].concat(f>1?['guest']:[],A.rooms);for(let i=pool.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
    pool.splice(pool.indexOf('master'),1);pool.unshift('master');
    const b0=sx>0?-W/2+1.6:-W/2,b1=sx>0?W/2:W/2-1.6;let u=b0;const bw=[];while(u<b1-2.3&&pool.length){const t=pool.shift(),w=t==='bath'?2.4:t==='master'?4+R()*.6:3+R()*.6;bw.push([t,u,Math.min(b1,u+w)]);u+=w}
    if(bw.length)bw[bw.length-1][2]=b1;
    let fu=-W/2;const fr=[];while(fu<W/2-2.3&&pool.length){const t=pool.shift(),w=t==='bath'?2.3:3+R()*.5;fr.push([t,fu,Math.min(W/2,fu+w)]);fu+=w}
    if(fr.length)fr[fr.length-1][2]=Math.max(fr[fr.length-1][2],Math.min(W/2,fr[fr.length-1][2]+1.5));
    const holesB=[],holesF=[];
    for(const[t,a,b]of bw){if(a>-W/2+.1)L.walls.push(['z',a,zc1,Dp,[]]);holesB.push([(a+b)/2,.9,2.1]);roomItems(it,t,a+.2,zc1+.2,b-.2,Dp-.2,A,R,1);if(t==='bath')L.zones.push([a,zc1,b,Dp,'btile']);else L.wins.push(['z1',(a+b)/2,Math.min(1.6,b-a-1)])}
    if(sx<0)L.walls.push(['z',b1,zc1,Dp,[]]);
    for(const[t,a,b]of fr){if(a>-W/2+.1)L.walls.push(['z',a,0,zc0,[]]);holesF.push([(a+b)/2,.9,2.1]);roomItems(it,t,a+.2,.2,b-.2,zc0-.2,A,R,-1);if(t==='bath')L.zones.push([a,0,b,zc0,'btile']);else L.wins.push(['z0',(a+b)/2,Math.min(1.6,b-a-1)])}
    if(fr.length&&fr[fr.length-1][2]<W/2-.1)L.walls.push(['z',fr[fr.length-1][2],0,zc0,[]]);
    L.walls.push(['x',zc1,Math.min(b0,b1),Math.max(b0,b1),holesB]);if(fr.length)L.walls.push(['x',zc0,-W/2,W/2,holesF]);
    L.wins.push(['x0',zc0+.65,1.0],['x1',zc0+.65,1.0]);
    it.push({id:'stairs',x:stairX,z:stairZ,r:0},{id:'plant',x:0,z:zc0+.65,r:0});M.levels.push(L)}
  // ---- basement: one big room by theme + a storage room on the other side from the stairs
  if(hasB){const L=lv(-1),it=L.items,t=pkH(R,['cinema','gym','game','wine']),s0=sx*(W/2-3.2),s1=sx*W/2;L.walls.push(['x',Dp-3,Math.min(s0,s1),Math.max(s0,s1),[[(s0+s1)/2,.9,2.1]]]);L.walls.push(['z',s0,Dp-3,Dp,[]]);
    it.push({id:'workbench',x:(s0+s1)/2,z:Dp-.5,r:PI},{id:'winerack',x:s1-sx*.3,z:Dp-1.6,r:-sx*P2});
    roomItems(it,t==='game'?'gaming':t==='wine'?'winecellar':t,-W/2+.3+(sx>0?1.7:0),.3,W/2-.3-(sx<0?1.7:0),Dp-3.3,A,R,1);it.push({id:'stairs',x:stairX,z:stairZ,r:0});M.levels.push(L)}
  M.levels.sort((a,b)=>a.lvl-b.lvl);return M}
// room fit-outs (x0..x1, z0..z1 in level coords). side: +1 = doors toward -z (back row), -1 = doors toward +z (front row)
function roomItems(it,t,x0,z0,x1,z1,A,R,side){const cx=(x0+x1)/2,cz=(z0+z1)/2,w=x1-x0,d=z1-z0,far=side>0?z1:z0,near=side>0?z0:z1,rf=side>0?PI:0,rn=side>0?0:PI;
  const at=(id,x,z,r,c)=>it.push({id,x,z,r:r||0,c});
  switch(t){
    case'master':at('bedDouble',cx,far-side*1.1,rf+PI);at('nightstand',cx-1.15,far-side*.3,rf+PI);at('nightstand',cx+1.15,far-side*.3,rf+PI);at('wardrobe',x0+.95,near+side*.35,rn+PI);at('rug',cx,far-side*2.3,0,pkH(R,A.acc));if(w>3.8)at('dresser',x1-.7,near+side*.3,rn+PI);break;
    case'kid':if(R()<.4)at('bunk',x0+.6,far-side*1.05,rf+PI);else{at('bedSingle',x0+.55,far-side*1.0,rf+PI);if(R()<.5)at('bedSingle',x1-.55,far-side*1.0,rf+PI)}at('desk',x1-.75,near+side*.5,rn+PI);at('toys',cx,cz,0);at('rug',cx,cz,0,'#8fc4e8');if(R()<.25)at('crib',x1-.5,far-side*.8,0);break;
    case'bath':at('bathtub',cx,far-side*.42,0);at('toilet',x0+.35,near+side*.4,rn+PI);at('sink',x1-.45,near+side*.3,rn+PI);break;
    case'guest':at('bedSingle',cx,far-side*1.0,rf+PI);at('wardrobe',x1-.95,near+side*.35,rn+PI);break;
    case'mamad':at('bunk',x0+.6,far-side*1.05,rf+PI);at('desk',x1-.75,cz,-P2);break;
    case'office':at('desk',cx,far-side*.6,rf+PI);at('bookcase',x0+.85,near+side*.2,rn+PI);at('plant',x1-.35,near+side*.3);break;
    case'library':at('bookcase',cx-.85,far-side*.2,rf);at('bookcase',cx+.85,far-side*.2,rf);at('armchair',cx,cz,rn+PI);at('floorlamp',cx+.8,cz);break;
    case'gym':at('treadmill',x0+.6,cz,0);at('weights',x1-.9,cz,P2);at('mirror',cx,far-side*.06,rf);break;
    case'gaming':at('gamingdesk',cx,far-side*.55,rf+PI);at('arcade',x0+.5,near+side*.5,rn+PI);at('beanbag',cx+.8,cz);if(w>4)at('pooltable',cx,cz+side*.2,0);break;
    case'studio':at('easel',cx-.6,cz,rf+PI,pkH(R,A.acc));at('easel',cx+.8,cz-side*.4,rf+PI,pkH(R,A.acc));at('workbench',cx,far-side*.45,rf+PI);break;
    case'music':at('drums',cx,far-side*.9,rf+PI);at('guitar',x0+.35,cz);at('guitar',x0+.35,cz+.6);if(w>3.3)at('piano',x1-.8,near+side*.4,rn+PI);break;
    case'workshop':at('workbench',cx,far-side*.45,rf+PI);at('workbench',x0+.4,cz,P2);break;
    case'kidsplay':at('slide',cx,cz,0);at('toys',x0+.6,far-side*.4);at('beanbag',x1-.6,cz);at('rug',cx,cz,0,'#f6c945');break;
    case'zen':at('lowtable',cx,cz,0);at('bonsai',x1-.4,far-side*.3);at('plant',x0+.4,far-side*.3);break;
    case'cinema':at('cinema',cx,far-side*.1,rf+PI);at('sofaL',cx,cz+side*.2,rn+PI);at('sofa3',cx,near+side*.9,rn+PI);at('bar',x0+1.3,near+side*.7,rn+PI);break;
    case'winecellar':at('winerack',cx-1.3,far-side*.2,rf+PI);at('winerack',cx,far-side*.2,rf+PI);at('winerack',cx+1.3,far-side*.2,rf+PI);at('dining4',cx,cz,0);break;
    default:at('pooltable',cx,cz,0);at('bar',cx,far-side*.7,rf+PI);at('arcade',x1-.5,near+side*.5,rn+PI);at('pingpong',cx,near+side*1.3,0)}}
// ---------------------------------------------------------------- my home (localStorage)
let HOME=null;try{HOME=JSON.parse(localStorage.getItem('wc-home')||'null')}catch(e){}
const saveHome=()=>{try{localStorage.setItem('wc-home',JSON.stringify(HOME))}catch(e){toast('','לא הצלחתי לשמור את הבית',2)}};
const keyOf=D=>D.hk||(Math.round(D.tx*10)+','+Math.round(D.tz*10));
const isMine=D=>!!(HOME&&HOME.key===keyOf(D));
const famOfModel=(D,R)=>{const F=family(D,0,0);return F.M.map(m=>({name:m.name,r:m.r,s:m.s}))};
// ---------------------------------------------------------------- the scene
function hscene(K,R,D,V){const mine=isMine(D);const M=mine?HOME.M:gen(D,rngH(hsh(D.x*1.31,D.z*.77,3.3)));const A=ARCH[M.st]||ARCH.villa;
  const lvls=M.levels.map(l=>l.lvl),f=lvls.includes(V.f|0)?V.f|0:0,lv=M.levels.find(l=>l.lvl===f);
  const SP=drawLevel(K,M,lv,A,mine);
  // stairs: up / down between levels
  const st=lv.items.find(i=>i.id==='stairs');const up=lvls.includes(f+1),dn=lvls.includes(f-1);
  const lvlName=l=>l===0?'קומת הכניסה':l>0?'קומה '+l:(l===-1?'המרתף':'מרתף '+(-l));
  if(st){if(up)K.acts.push({x:st.x,z:st.z-2.0,r:1.4,go:1,t:'עלייה ל'+lvlName(f+1),f:()=>INT.enter(D,{f:f+1,st:1})});if(dn)K.acts.push({x:st.x+(st.x>0?-1.3:1.3),z:st.z-1.6,r:1.2,go:1,t:'ירידה ל'+lvlName(f-1),f:()=>INT.enter(D,{f:f-1,st:1})})}
  K.lights=[[-lv.W/4,2.5,lv.D/3],[lv.W/4,2.5,lv.D/3],[0,2.5,lv.D*.75]];K.li=.8;K.hemi=.34;K.env=.3;
  if(V.st&&st){const zc=f===0?st.z-2.6:Math.max(2.9,lv.D/2-1)+.65;K.spawn=[st.x+(st.x>0?-1.5:1.5),zc,st.x>0?-P2:P2]}else K.spawn=[0,1.5,0];
  if(f!==0){K.exit=[9999,9999]}else K.exit=[0,0];
  // the family
  const fam=mine?(M.fam||[]):famOfModel(D);if(!mine||true){const S_=sexLooks(),used=new Set();
    fam.forEach((m,i)=>{if(f!==((mine?m.lvl:0)|0)&&mine)return;if(!mine&&f!==0&&i%2===0)return;let s=SP.filter(q=>!used.has(q)&&!(m.r==='kid'&&!q.bed));s=s.length?pkH(R,s):null;
      const sit=!!s&&m.r!=='kid'&&!s.bed,x=s?s.x:(R()-.5)*3,z=s?s.z:2.2+R()*2;if(s)used.add(s);
      const n=sit?seatNPC(K,x,z,s.h):standNPC(K,x,z,R()*6);const lk=pkH(R,S_[m.s==='f'?'f':'m']),kid=m.r==='kid',teen=m.r==='teen',old=m.r==='grandpa'||m.r==='grandma';
      n.look={g:lk,k:kid?.6:teen?.86:old?.94:1};n.hk=kid?1.24:teen?1.06:1;
      const who=(ROLE[m.r]?ROLE[m.r]+' · ':'')+m.name;K.acts.push({n,r:1.45,t:'לדבר עם '+who,f:()=>{toast('',m.name+': '+pkH(Math.random,LINES[m.r]||LINES.man),3.2);try{n.h=Math.atan2(player.hum.x-n.x,player.hum.z-n.z)}catch(e){};if(!n.sit&&!n.emote)startEmote(n,'wave')}})})}
  const sur=mine?(HOME.name||'הבית שלי'):'משפחת '+(family(D,0,0).sur);
  K.name=(mine?'🏠 ':'')+sur+' · '+lvlName(f)+' · '+A.n+' · '+M.levels.length+(M.levels.length>1?' קומות':' קומה');
  if(f===0&&!mine&&D.k==='house')K.acts.push({x:1.7,z:2.4,r:1.2,t:'🏠 לאסוף את הבית (יהיה שלך)',f:()=>collect(D,M)});
  if(mine){K.acts.push({x:-1.7,z:2.4,r:1.2,t:'🛠️ לעצב את הבית',f:()=>ED.open()});ED.onEnter(K,lv,A,f)}
  return true}
function collect(D,M){M.fam=[];const nd={hk:D.hk,k:D.k,kind:D.k,x:D.x,z:D.z,tx:D.tx,tz:D.tz,nx:D.nx,nz:D.nz,y:D.y,w:D.w,d:D.d,floors:D.floors,seed:D.seed,name:D.name,ey:D.ey};
  HOME={key:keyOf(D),D:nd,M,name:'הבית שלי'};saveHome();toast('🏠 הבית שלך!','לחץ H כדי לחזור הביתה מכל מקום · 🛠️ לעיצוב',5);INT.enter(nd,{f:0})}
// v85.1: any house or flat you are standing in can be collected: a visible button (PC: H) instead of only a hidden E spot
const ipD=()=>{const I=window.__INP;return I&&I.inside&&I.cur&&I.cur.MODE!=='shop'?I.cur.D:null};
function canCollect(){if(!INTON&&ipD())return false;/* v144: DSG */if(!cur||!INTON||!cur.D)return false;const D=cur.D,V=cur.V||{};if(isMine(D))return false;
  if(D.k==='house')return true;if(D.k==='home'&&(V.a|0)>=0&&V.a!==undefined&&!V.mall)return true;return false}
function collectHere(){if(!canCollect())return false;if(!INTON&&ipD()){const D=ipD();collect(D,gen(D,rngH(hsh(D.x*1.31,D.z*.77,3.3))));return true}const D=cur.D,V=cur.V||{};
  if(D.k==='house'){collect(D,gen(D,rngH(hsh(D.x*1.31,D.z*.77,3.3))));return true}
  const f=V.f|0,a=V.a|0,R2=rngH(hsh(D.x*.91+f*3.1,D.z*1.13-a*2.7,7.7));R2();
  const D2=Object.assign({},D,{k:'house',kind:'house',floors:1,w:Math.max(9,(D.w||12)*.55),d:Math.max(8.5,(D.d||12)*.7),hk:keyOf(D)+'|'+f+'|'+a});
  collect(D2,gen(D2,R2));return true}
function goHome(){if(window.DSG&&!INTON){if(DSG.canOpen()){DSG.open();return true}if(DSG.homes().length)return DSG.go()}if(canCollect()){collectHere();return true}if(!HOME){toast('אין לך בית עדיין','היכנס לבית פרטי ולחץ E על "לאסוף את הבית"',4);return true}if(player.car||player.veh){toast('','צא מהרכב כדי לחזור הביתה',2);return true}
  INT.enter(HOME.D,{f:0});return true}
// apartments: about half the flats use a one-level model in one of the 12 styles
function flat2(K,R,D,f,a,num){const R2=rngH(hsh(D.x*.91+f*3.1,D.z*1.13-a*2.7,7.7));if(R2()<.48)return false;
  const D2=Object.assign({},D,{floors:1,w:Math.max(9,(D.w||12)*.55),d:Math.max(8.5,(D.d||12)*.7)});const M=gen(D2,R2);const A=ARCH[M.st];const lv=M.levels[0];lv.items=lv.items.filter(i=>i.id!=='stairs');
  const SP=drawLevel(K,M,lv,A,false);const F=family(D,f,a);const S_=sexLooks(),used=new Set();
  for(const m of F.M){let s=SP.filter(q=>!used.has(q));s=s.length?pkH(R2,s):null;if(s)used.add(s);const sit=!!s&&m.r!=='kid'&&!s.bed;const n=sit?seatNPC(K,s.x,s.z,s.h):standNPC(K,s?s.x:0,s?s.z:2.5,R2()*6);
    n.look={g:pkH(R2,S_[m.s]),k:m.r==='kid'?.6:m.r==='teen'?.86:1};n.hk=m.r==='kid'?1.24:1;const who=(ROLE[m.r]?ROLE[m.r]+' · ':'')+m.name;
    K.acts.push({n,r:1.45,t:'לדבר עם '+who,f:()=>{toast('',m.name+': '+pkH(Math.random,LINES[m.r]||LINES.man),3.2)}})}
  K.lights=[[-lv.W/4,2.5,lv.D/3],[lv.W/4,2.5,lv.D/3],[0,2.5,lv.D*.75]];K.li=.8;K.hemi=.34;K.env=.3;K.exit=[0,0];K.spawn=[0,1.5,0];
  K.name=famTitle(F)+(num?' · דירה '+num:'')+' · סגנון '+A.n;return true}
// ---------------------------------------------------------------- the home designer (only in my own house)
const ED=(()=>{let el=null,lv=null,A=null,fl=0,ghost=null,sel=null,tab=CAT[0];
  const SW=['#f6f6f3','#efe3cc','#e9eef5','#eef3ef','#f3d9d0','#d9e8d0','#cfd8e8','#2c2f3a','#9a5440','#e9c98f','#ffffff','#d6d0c4'];
  const IC=['#e63946','#f77f00','#ffb703','#2a9d8f','#3d8fd6','#7c3aed','#ec4899','#111111','#ffffff','#8a6a4a','#6f7479','#3f7a3a','#c9a24a','#1f2a3a'];
  const ROLES=[['dad','m','אבא'],['mom','f','אמא'],['kid','m','ילד'],['kid','f','ילדה'],['teen','m','נער'],['teen','f','נערה'],['grandpa','m','סבא'],['grandma','f','סבתא'],['man','m','בן זוג'],['woman','f','בת זוג'],['student','m','שותף'],['student','f','שותפה']];
  const lvlName=l=>l===0?'קומת הכניסה':l>0?'קומה '+l:(l===-1?'המרתף':'מרתף '+(-l));
  function onEnter(K,L,A_,f){lv=L;A=A_;fl=f;K.anim.push(tick);if(el&&el.style.display!=='none')render()}
  function rebuild(){saveHome();if(!cur)return;const h=player.hum,x=h.x,z=h.z,hh=h.h,D=cur.D,V=cur.V;if(ghost&&ghost.g.parent)ghost.g.parent.remove(ghost.g);clear();cur=build(D,V);cur.V=V;INTON=true;h.x=x;h.z=z;h.y=IY;h.h=hh;h.vx=h.vz=0;if(ghost&&cur)cur.G.add(ghost.g)}
  const stop=e=>e.stopPropagation();
  function css(){if(document.getElementById('wcedcss'))return;const s=document.createElement('style');s.id='wcedcss';s.textContent=
    '#wced{position:fixed;top:64px;right:10px;width:310px;max-height:78vh;overflow:auto;background:rgba(18,22,28,.9);color:#fff;font:13px/1.35 Arial,sans-serif;direction:rtl;border-radius:12px;padding:10px;z-index:70;box-shadow:0 6px 30px rgba(0,0,0,.5)}'+
    '#wced h3{margin:4px 0 6px;font-size:15px}#wced .r{display:flex;flex-wrap:wrap;gap:4px;margin:4px 0}#wced button{background:#2d3440;color:#fff;border:1px solid #455063;border-radius:7px;padding:5px 7px;font:12px Arial;cursor:pointer}'+
    '#wced button.on{background:#1f6f4a;border-color:#2fa36d}#wced input,#wced select{background:#11151b;color:#fff;border:1px solid #455063;border-radius:6px;padding:4px;font:12px Arial}#wced .sw{width:20px;height:20px;padding:0;border-radius:50%}'+
    '#wced .sec{border-top:1px solid #333b47;margin-top:8px;padding-top:6px}#wced .hint{opacity:.7;font-size:11px}@media (max-height:520px){#wced{top:6px;max-height:92vh;width:270px;font-size:12px}}';document.head.appendChild(s)}
  function open(){if(!HOME||!cur||!isMine(cur.D))return;css();if(document.exitPointerLock)try{document.exitPointerLock()}catch(e){}
    if(!el){el=document.createElement('div');el.id='wced';document.body.appendChild(el);for(const ev of['keydown','keyup','keypress','pointerdown','mousedown','touchstart','wheel'])el.addEventListener(ev,stop)}
    el.style.display='block';render()}
  function close(){if(el)el.style.display='none';drop()}
  const isOpen=()=>!!(el&&el.style.display!=='none');
  function drop(){if(ghost){if(ghost.g.parent)ghost.g.parent.remove(ghost.g);ghost.g.traverse(o=>{if(o.geometry)o.geometry.dispose()});ghost=null}sel=null}
  function mkGhost(){if(ghost){if(ghost.g.parent)ghost.g.parent.remove(ghost.g);ghost=null}if(!sel)return;const K2=newCtx();drawItem(K2,{id:sel.id,x:0,z:0,r:0,c:sel.c},A);const g=new THREE.Group();
    if(K2.L.length)g.add(new THREE.Mesh(merge(K2.L),M.furn));if(K2.G.length)g.add(new THREE.Mesh(merge(K2.G),M.glow));for(const m of K2.meshes)g.add(m);if(cur)cur.G.add(g);ghost={g}}
  function tick(){if(!ghost||!sel)return;const h=player.hum,f=Math.max(1.4,(FC[sel.id].d||1)/2+1);let x=h.x-IX+Math.sin(h.h)*f,z=h.z-IZ+Math.cos(h.h)*f;x=Math.round(x*4)/4;z=Math.round(z*4)/4;
    x=Math.max(-lv.W/2+.2,Math.min(lv.W/2-.2,x));z=Math.max(.2,Math.min(lv.D-.2,z));sel.x=x;sel.z=z;ghost.g.position.set(x,.01,z);ghost.g.rotation.y=sel.r||0}
  function pick(id){sel={id,r:Math.round((player.hum.h+PI)/(PI/4))*(PI/4),c:null};mkGhost();render()}
  function place(){if(!sel)return;lv.items.push({id:sel.id,x:sel.x,z:sel.z,r:sel.r||0,c:sel.c||undefined});const id=sel.id;drop();rebuild();toast('',FC[id].n+' הוצב',1.4);render()}
  function grab(){const h=player.hum;let best=-1,bd=2.6;lv.items.forEach((it,i)=>{const f=FC[it.id];if(!f||f.fixed)return;const d=Math.hypot(IX+it.x-h.x,IZ+it.z-h.z);if(d<bd){bd=d;best=i}});
    if(best<0){toast('','אין פריט קרוב — התקרב לרהיט',1.8);return}const it=lv.items.splice(best,1)[0];sel={id:it.id,r:it.r||0,c:it.c||null};rebuild();mkGhost();render()}
  function rot(d){if(!sel)return;sel.r=(sel.r||0)+d*PI/4;if(ghost)ghost.g.rotation.y=sel.r}
  function col(c){if(!sel)return;sel.c=c;mkGhost()}
  function stairPos(){for(const l of HOME.M.levels){const s=l.items.find(i=>i.id==='stairs');if(s)return[s.x,s.z]}return[-lv.W/2+.75,lv.D-2]}
  function addLevel(dir){const Ms=HOME.M,ls=Ms.levels.map(l=>l.lvl),nl=dir>0?Math.max(...ls)+1:Math.min(...ls)-1;if(dir>0&&nl>5||dir<0&&nl<-3){toast('','הגעת למקסימום קומות',2);return}
    const[sx_,sz]=stairPos(),ref=Ms.levels.find(l=>l.lvl===0);const edge=Ms.levels.find(l=>l.lvl===(dir>0?nl-1:nl+1));if(!edge.items.some(i=>i.id==='stairs'))edge.items.push({id:'stairs',x:sx_,z:sz,r:0});
    const L={lvl:nl,W:ref.W,D:ref.D,fl:dir>0?(A.up||'parquet'):'concrete',wc:dir>0?ref.wc:'#e4e1da',walls:[],wins:dir>0?[['z0',0,1.6],['z1',0,1.6],['x0',ref.D/2,1.4],['x1',ref.D/2,1.4]]:[],zones:[],items:[{id:'stairs',x:sx_,z:sz,r:0}]};
    Ms.levels.push(L);Ms.levels.sort((a,b)=>a.lvl-b.lvl);saveHome();toast('',(dir>0?'נוספה ':'נוסף ')+lvlName(nl)+' — עלה במדרגות',2.5);rebuild();render()}
  function delLevel(){const Ms=HOME.M,ls=Ms.levels.map(l=>l.lvl);if(fl===0){toast('','אי אפשר למחוק את קומת הכניסה',2);return}if(fl!==Math.max(...ls)&&fl!==Math.min(...ls)){toast('','אפשר למחוק רק את הקומה העליונה או המרתף התחתון',2.5);return}
    if(!confirm('למחוק את '+lvlName(fl)+' וכל מה שבה?'))return;Ms.levels=Ms.levels.filter(l=>l.lvl!==fl);for(const m of Ms.fam||[])if(m.lvl===fl)m.lvl=0;saveHome();drop();close();INT.enter(HOME.D,{f:fl>0?fl-1:fl+1,st:1})}
  function render(){if(!el)return;const Ms=HOME.M;let h='<h3>🛠️ עיצוב הבית <button id="ex" style="float:left">✕</button></h3>';
    h+='<div class="r">שם: <input id="hn" value="'+(HOME.name||'').replace(/"/g,'&quot;')+'" style="width:170px"></div>';
    h+='<div class="sec"><b>'+lvlName(fl)+'</b> · '+Ms.levels.length+' קומות<div class="r"><button id="au">➕ קומה למעלה</button><button id="ab">➕ מרתף</button><button id="dl">🗑 מחק קומה זו</button></div></div>';
    h+='<div class="sec">ריצוף: <select id="fl">'+Object.keys(FIN).map(k=>'<option value="'+k+'"'+(lv.fl===k?' selected':'')+'>'+FIN[k][2]+'</option>').join('')+'</select><div class="r">קירות: '+SW.map(c=>'<button class="sw" data-wc="'+c+'" style="background:'+c+'"></button>').join('')+'</div></div>';
    if(sel){h+='<div class="sec"><b>✋ '+FC[sel.id].n+'</b> <span class="hint">(הולך איתך — תזוז אליו)</span><div class="r"><button id="rl">⟲</button><button id="rr">⟳</button><button id="pl" class="on">✔ מקם כאן (Enter)</button><button id="dx">🗑 מחק</button></div><div class="r">'+IC.map(c=>'<button class="sw" data-ic="'+c+'" style="background:'+c+'"></button>').join('')+'</div></div>'}
    else h+='<div class="sec"><button id="gr">✋ הזז / מחק רהיט קרוב</button></div>';
    h+='<div class="sec"><b>קטלוג רהיטים</b><div class="r">'+CAT.map(c=>'<button data-tab="'+c+'" class="'+(c===tab?'on':'')+'">'+c+'</button>').join('')+'</div><div class="r">'+Object.values(FC).filter(f=>f.cat===tab).map(f=>'<button data-it="'+f.id+'">'+f.n+'</button>').join('')+'</div></div>';
    h+='<div class="sec"><b>👪 המשפחה שלי</b>';(Ms.fam||[]).forEach((m,i)=>{h+='<div class="r"><input data-fn="'+i+'" value="'+m.name.replace(/"/g,'&quot;')+'" style="width:90px"><select data-fr="'+i+'">'+ROLES.map((q,k)=>'<option value="'+k+'"'+(q[0]===m.r&&q[1]===m.s?' selected':'')+'>'+q[2]+'</option>').join('')+'</select><button data-fl="'+i+'" title="להעביר לקומה הזו">📍'+(m.lvl|0)+'</button><button data-fd="'+i+'">🗑</button></div>'});
    h+='<div class="r"><input id="nn" placeholder="שם" style="width:90px"><select id="nr">'+ROLES.map((q,k)=>'<option value="'+k+'">'+q[2]+'</option>').join('')+'</select><button id="na">➕ הוסף</button></div></div>';
    h+='<div class="hint sec">H — חזרה הביתה מכל מקום · R סיבוב · Enter מיקום · Delete מחיקה</div>';el.innerHTML=h;
    const $=id=>el.querySelector('#'+id),on=(id,f)=>{const e=$(id);if(e)e.onclick=f};
    on('ex',close);on('au',()=>addLevel(1));on('ab',()=>addLevel(-1));on('dl',delLevel);on('rl',()=>rot(-1));on('rr',()=>rot(1));on('pl',place);on('dx',()=>{drop();rebuild();render()});on('gr',grab);
    $('hn').onchange=e=>{HOME.name=e.target.value.slice(0,40)||'הבית שלי';saveHome()};$('fl').onchange=e=>{lv.fl=e.target.value;rebuild()};
    el.querySelectorAll('[data-wc]').forEach(b=>b.onclick=()=>{lv.wc=b.dataset.wc;rebuild()});el.querySelectorAll('[data-ic]').forEach(b=>b.onclick=()=>col(b.dataset.ic));
    el.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;render()});el.querySelectorAll('[data-it]').forEach(b=>b.onclick=()=>pick(b.dataset.it));
    const fam=()=>Ms.fam||(Ms.fam=[]);
    el.querySelectorAll('[data-fn]').forEach(b=>b.onchange=()=>{fam()[+b.dataset.fn].name=b.value.slice(0,24)||'בלי שם';rebuild()});
    el.querySelectorAll('[data-fr]').forEach(b=>b.onchange=()=>{const q=ROLES[+b.value],m=fam()[+b.dataset.fr];m.r=q[0];m.s=q[1];rebuild()});
    el.querySelectorAll('[data-fl]').forEach(b=>b.onclick=()=>{fam()[+b.dataset.fl].lvl=fl;rebuild();render()});
    el.querySelectorAll('[data-fd]').forEach(b=>b.onclick=()=>{fam().splice(+b.dataset.fd,1);rebuild();render()});
    on('na',()=>{const n=$('nn').value.trim();if(!n){toast('','כתוב שם',1.5);return}if(fam().length>=12){toast('','מקסימום 12 בני משפחה',2);return}const q=ROLES[+$('nr').value];fam().push({name:n.slice(0,24),r:q[0],s:q[1],lvl:fl});rebuild();render();toast('',n+' הצטרף/ה למשפחה!',2)})}
  function key(code){if(!isOpen())return false;if(code==='Escape'){close();return true}if(!sel)return false;if(code==='KeyR'){rot(1);return true}if(code==='Enter'||code==='NumpadEnter'){place();return true}if(code==='Delete'||code==='Backspace'){drop();rebuild();render();return true}return false}
  return{open,close,onEnter,key,isOpen}})();

setTimeout(()=>{try{if(!('ontouchstart' in window)||document.getElementById('wchomeb'))return;const b=document.createElement('div');b.id='wchomeb';b.textContent='🏠';
  b.style.cssText='position:fixed;left:10px;top:38%;width:46px;height:46px;border-radius:50%;background:rgba(20,24,30,.55);color:#fff;font:24px/46px Arial;text-align:center;z-index:30;user-select:none';
  b.addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();if(game.mode==='play'){if(cur&&HOME&&isMine(cur.D))ED.isOpen()?ED.close():ED.open();else goHome()}},{passive:false});document.body.appendChild(b)}catch(e){}},5000);
setInterval(()=>{try{let b=document.getElementById('wccol');const on=game.mode==='play'&&canCollect()&&!ED.isOpen();
  if(!b){if(!on)return;b=document.createElement('div');b.id='wccol';const T='ontouchstart' in window;
    b.innerHTML='🏠 לאסוף את הבית הזה'+(T?'':' <b style="background:#fff;color:#1d6b3a;border-radius:5px;padding:0 7px;margin-right:6px">H</b>');
    b.style.cssText='position:fixed;left:50%;top:64px;transform:translateX(-50%);padding:10px 18px;border-radius:24px;background:#1f9d55;color:#fff;font:bold 18px Arial;direction:rtl;z-index:40;cursor:pointer;box-shadow:0 3px 12px rgba(0,0,0,.4);user-select:none';
    const go=e=>{e.preventDefault();e.stopPropagation();collectHere()};b.addEventListener('touchstart',go,{passive:false});b.addEventListener('mousedown',go);document.body.appendChild(b)}
  b.style.display=on?'block':'none'}catch(e){}},300);
return{canCollect,collectHere,scene:hscene,flat2,goHome,collect,FC,LBX,ARCH,gen,get home(){return HOME},ED,key:c=>ED.key(c)}})();window.HOUSE2=HOUSE2;
