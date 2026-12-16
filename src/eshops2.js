// v84: interiors for the Even Yehuda shops on Amit's list (bakery / patisserie, Israeli grill & shawarma, wine & beer bar, photo & phone shop).
// Spliced into the ESHOP scope before function ESHOP (same helpers: room, B, SB, CY, glowBox, glassM, sign, person, …).
function bakery(K,R,sh){const pat=sh.v==='patis',W=pat?12:9,D=pat?13:11,H=3.8;room(K,sh,W,D,H,{floor:TX.terr,rep:2.2,fcol:'#efe6d8',wc:pat?'#f3ece2':'#ece2d0',ceil:'#f6f2ea'});
  const LO=['#c58a4a','#a8692f','#d9a35e','#8a5226','#e0b374','#6e3f1c'];
  // back wall: slatted wooden bread racks full of loaves, baguettes, challot, rye
  for(let s=0;s<3;s++){const x=-W/2+1.6+s*2.2;B(K,2.0,2.4,.42,x,1.2,D-.25,'#7a5232');for(let r=0;r<5;r++){const y=.4+r*.42;B(K,1.94,.03,.4,x,y,D-.3,'#a87b4f');
      for(let k=0;k<6;k++){const c=pk(R,LO),kind=R();if(kind<.4)K.L.push({g:new THREE.SphereGeometry(.13,10,7),m:TR(x-.8+k*.32,y+.08,D-.32,0,R(),0,1.3,.7,1),c:C(c)});
        else if(kind<.7)K.L.push({g:new THREE.CylinderGeometry(.045,.05,.6,8),m:TR(x-.8+k*.32,y+.06,D-.32,P2,0,P2*.15),c:C(c)});else B(K,.26,.14,.16,x-.8+k*.32,y+.08,D-.32,c)}}}
  if(pat)for(let k=0;k<6;k++)K.L.push({g:new THREE.CylinderGeometry(.06,.06,.7,8),m:TR(W/2-1.6+(k%3)*.15,1.4,D-.3+Math.floor(k/3)*-.1,.3,0,.05),c:C('#c58a4a')});
  // glass display counter: cakes, tarts, croissants, danish
  const cx=pat?-.5:0,cw=pat?6.4:5;SB(K,cw,.95,.8,cx,.475,D-2.3,'#f4efe6');B(K,cw+.05,.05,.86,cx,.97,D-2.3,'#d8d2c6');glowBox(K,cw-.2,.05,.6,cx,1.5,D-2.3,'#fff6e0');glassM(K,cw-.1,.5,.7,cx,1.25,D-2.3);
  const CK=['#f6e7c8','#5a2e17','#f4a5b6','#fff4dc','#f1c27d','#7b3f20','#e9d5a1'];for(let i=0;i<Math.round(cw/.45);i++){const x=cx-cw/2+.3+i*.45;
    if(i%3===0){CY(K,.17,.17,.14,x,1.08,D-2.15,pk(R,CK),18);CY(K,.17,.17,.02,x,1.16,D-2.15,'#ffffff',18);K.L.push({g:new THREE.SphereGeometry(.03,6,4),m:T_(x,1.19,D-2.15),c:C('#c1121f')})}
    else for(let q=0;q<3;q++)K.L.push({g:new THREE.SphereGeometry(.06,8,5),m:TR(x-.12+q*.12,1.06,D-2.45+(i%2)*.25,0,q,0,1.6,.6,.9),c:C(pk(R,['#d9a066','#b5651d','#f3d9a4']))})}
  till(K,cx+cw/2-.4,1.0,D-2.3,Math.PI);B(K,.9,.5,.6,cx-cw/2+.6,1.25,D-2.4,'#c0c4c8');CY(K,.05,.05,.12,cx-cw/2+.5,1.12,D-2.15,'#2b2e31',8);
  // oven with glowing window and a peel; flour sacks
  B(K,1.4,1.6,.9,W/2-.9,.8,D-3.8,'#9aa1a7');glowBox(K,.9,.35,.02,W/2-.9,1.0,D-4.26,'#ff8c42');B(K,1.2,.06,.02,W/2-.9,1.35,D-4.27,'#3a3d40');solid(K,W/2-1.6,W/2,D-4.3,D-3.3,1.6);
  for(let k=0;k<3;k++)K.L.push({g:new THREE.CylinderGeometry(.2,.24,.55,8),m:TR(W/2-.35,.28,D-5.4+k*.45,0,k,0,1,1,.7),c:C('#e9e2d0')});
  sign(K,pat?'קרואסון חמאה ₪14 · דניש ₪16\nפאי לימון ₪28 · טירמיסו ₪32\nארוחת בוקר כל היום':sh.name.includes('Haupt')?'לחם כוסמין מלא ₪32\nשיפון זיתים ₪34 · שיפון סלק ואגוזים ₪36\nבייגל וברצל ₪39':'לחמים מחמצת · מאפי בוקר\nעוגות ועוגיות של הבית','#2a2018','#f3e9d2',3.0,1.0,cx,2.55,D-.14,Math.PI);
  // seating: a few small marble tables by the windows (patisserie: full restaurant floor)
  const seats=pat?[[-3.8,2.4],[-3.8,4.6],[-1.2,2.4],[-1.2,4.6],[2.2,2.4],[2.2,4.6],[4.4,3.5],[-3.8,6.8],[2.2,6.8]]:[[-2.6,2.4],[2.6,2.4],[-2.6,4.6],[2.6,4.6]];
  for(const[x,z]of seats){if(pat)set4(K,x,z,'#f4f1ea','#6b8f71');else set2(K,x,z,0,'#f1efe9','#2f3236');pend(K,x,z,H,'#c8a46a',1.2)}
  plant(K,-W/2+.5,.6,1.1);if(pat){sofa(K,-W/2+.6,9.2,P2,'#6b8f71');picture(K,'x1',W/2,6,2.0,1.6,1,'#d8c3a5')}
  person(K,cx,D-1.6,Math.PI);person(K,cx+1.4,D-1.6,Math.PI);person(K,cx-.6,D-3.2,0);person(K,cx+.8,D-3.6,0);person(K,seats[0][0],seats[0][1]+.72,Math.PI,true);person(K,seats[1][0],seats[1][1]-.72,0,true);if(pat){person(K,seats[2][0]+.85,seats[2][1],-P2,true);person(K,seats[5][0]-.85,seats[5][1],P2,true)}walkNPC(K,-1,1.5,1,D-4.5)}
function grill(K,R,sh){const W=10,D=12,H=3.6,shw=/שווארמה|החמישייה|אלוף/.test(sh.name);room(K,sh,W,D,H,{floor:TX.tile,rep:1.0,fcol:'#f4f1ec',wc:'#f6efe2',ceil:'#f5f2ec'});
  // white-tiled kitchen line behind a steel counter
  B(K,W-.4,2.2,.04,0,1.1,D-.12,'#ffffff');for(let i=0;i<24;i++)B(K,.01,2.2,.05,-W/2+.4+i*.4,1.1,D-.13,'#e6e6e6');
  SB(K,7.2,1.0,.85,0,.5,D-2.6,'#c9ccd0');B(K,7.3,.05,.95,0,1.02,D-2.6,'#e2e5e8');glassM(K,4.0,.35,.03,-1.4,1.3,D-3.0);
  // salad bar: colourful bowls under the sneeze glass
  const SAL=['#e63946','#2a9d8f','#f4a261','#e9c46a','#8ab17d','#9d4edd','#f1faee','#d62828','#6a994e','#ffb703'];for(let i=0;i<10;i++){const x=-3.1+(i%5)*.42,z=D-2.75+Math.floor(i/5)*.32;CY(K,.15,.12,.08,x,1.08,z,'#ffffff',12);CY(K,.13,.13,.03,x,1.12,z,SAL[i],12)}
  // shawarma spits (turning stacks of meat in front of glowing heaters) and a charcoal grill with skewers
  const nsp=shw?2:1;for(let s=0;s<nsp;s++){const x=1.6+s*1.3,z=D-1.4;B(K,.9,1.4,.15,x,1.45,z+.35,'#2b2e31');glowBox(K,.7,1.1,.02,x,1.45,z+.27,'#ff6a1a');CY(K,.015,.015,1.6,x,1.55,z,'#c0c4c8',6);
    K.L.push({g:new THREE.CylinderGeometry(.16,.28,.95,14),m:T_(x,1.45,z),c:C(s?'#c9853f':'#8b4a22')});for(let r=0;r<6;r++)K.L.push({g:new THREE.TorusGeometry(.22-r*.01,.02,4,14),m:TR(x,1.05+r*.15,z,P2,0,0),c:C('#6e3510')});B(K,.5,.04,.3,x,.82,z,'#9aa1a7')}
  {const x=-2.6,z=D-1.1;B(K,2.2,.9,.7,x,.45,z,'#3a3d40');B(K,2.1,.04,.6,x,.92,z,'#1b1b1b');glowBox(K,2.0,.02,.5,x,.9,z,'#ff4d00');for(let k=0;k<9;k++){B(K,.02,.02,.66,x-.9+k*.22,.97,z,'#c0c4c8');for(let q=0;q<4;q++)B(K,.06,.05,.06,x-.9+k*.22,.99,z-.2+q*.13,pk(R,['#7b2d12','#a0451f','#d98c4a']))}
    B(K,2.2,.8,.7,x,2.9,z,'#9aa1a7')}
  for(let i=0;i<3;i++)screen(K,-2.8+i*2.8,2.55,D-.18,2.4,.9,Math.PI,'#1c1c1c');
  const MN=shw?['שווארמה בפיתה ₪42\nבלאפה ₪48','מעורב ירושלמי ₪59\nקבב עוף ₪59','פלאפל ₪32\nסלטים ללא הגבלה']:['שיפודי פרגית ₪58\nקבב ₪56','צלעות כבש ₪89\nכבד עוף ₪52','חומוס ₪28\nסלטים ללא הגבלה'];
  for(let i=0;i<3;i++)sign(K,MN[i],'#1c1c1c','#ffd166',2.2,.8,-2.8+i*2.8,2.55,D-.23,Math.PI);
  // dining room: tables with pita baskets, chairs, a framed photo wall
  for(const[x,z]of[[-3.3,2.2],[-3.3,4.4],[-3.3,6.6],[0,2.6],[0,5.0],[3.3,2.2],[3.3,4.4],[3.3,6.6]]){set4(K,x,z,'#f4f1ea',sh.bg,true);B(K,.3,.08,.2,x,.81,z,'#c58a4a')}
  for(let k=0;k<4;k++)picture(K,'x0',-W/2,2+k*1.7,2.0,1.2,.85,pk(R,['#9c6644','#7f5539','#b08968','#6c584c']));fridge(K,R,W/2-.42,7.6,1.5,-P2);
  person(K,-1.4,D-1.9,Math.PI);person(K,1.6,D-1.9,Math.PI);person(K,-2.6,D-.6,Math.PI);person(K,0,D-3.5,0);person(K,.5,D-4.1,0);person(K,-3.3,1.4,0,true);person(K,-3.3,5.2,Math.PI,true);person(K,3.3,3.6,0,true);person(K,2.45,4.4,P2,true)}
function bar(K,R,sh){const W=11,D=13,H=3.9,wine=/יין|Wine/.test(sh.name);room(K,sh,W,D,H,{floor:TX.parquet,rep:1.4,fcol:'#6b4a35',wc:'#4a3a30',ceil:'#1c1a18'});
  // brick back wall with the lit bottle wall over a long dark-wood bar
  for(let r=0;r<12;r++)for(let c=0;c<14;c++)B(K,.76,.22,.04,-W/2+.45+c*.78+(r%2)*.39,.15+r*.24,D-.1,pk(R,['#7a3b2a','#8a4430','#6e3324','#934a35']));
  for(let i=0;i<4;i++){B(K,6.2,.03,.3,1.0,1.4+i*.5,D-.3,'#3b2a20');glowBox(K,6.2,.02,.02,1.0,1.42+i*.5,D-.17,'#ffb85c');for(let k=0;k<30;k++)CY(K,.035,.04,.3,-2.0+k*.205,1.57+i*.5,D-.3,pk(R,wine?['#2b0f14','#4a0d1a','#5d1a20','#e9d8a6','#1b3a2a']:['#5a3a10','#1b3a2a','#c9a227','#e9d8a6','#3b2a20','#7f1d1d']),8)}
  SB(K,6.6,1.1,.75,1.0,.55,D-2.2,'#3b2a20');B(K,6.8,.06,.95,1.0,1.13,D-2.2,'#1a1410');B(K,6.6,.05,.05,1.0,.18,D-1.8,'#b08d57');
  for(let k=0;k<5;k++){const x=-1.2+k*.5;B(K,.06,.4,.06,x,1.36,D-2.5,'#c0c4c8');B(K,.05,.16,.05,x,1.54,D-2.45,pk(R,['#e9c46a','#2a9d8f','#d62828','#1d3557','#f4a261']))}
  for(let k=0;k<7;k++)stool(K,-1.6+k*.85,D-3.0,'#3b2a20');for(let k=0;k<6;k++)pend(K,-1.3+k*.95,D-2.2,H,'#b08d57',.9);
  // barrels as standing tables, a chalkboard of the wines / beers on tap, warm string lights
  for(const[x,z]of[[-3.6,3.0],[-3.6,6.0],[-.6,4.2],[2.6,3.0],[3.8,6.2]]){CY(K,.38,.34,1.0,x,.5,z,'#6b4226',16);for(const y of[.18,.82])CY(K,.4,.4,.05,x,y,z,'#2b2b2b',16);CY(K,.46,.46,.04,x,1.02,z,'#3b2a20',16);solid(K,x-.4,x+.4,z-.4,z+.4,1.05);for(const a of[0,2.1,4.2])stool(K,x+Math.cos(a)*.75,z+Math.sin(a)*.75,'#2b2b2b')}
  sign(K,wine?'יין הבית — כוס ₪32 · בקבוק ₪120\nמרלו · קברנה · שרדונה · רוזה\nפלטת גבינות ₪68':'בירה מהחבית ₪28 / ₪34\nקוקטייל הבית ₪46 · שוט ₪20\nצ\'יפס כמהין ₪32 · כנפיים ₪48','#1a1a1a','#f5efe0',2.4,1.2,-W/2+.1,2.2,8.4,P2);
  for(let i=0;i<22;i++){const t=i/21;K.L.push({g:new THREE.SphereGeometry(.035,6,4),m:T_(-W/2+.6+t*(W-1.2),H-.35-Math.sin(t*Math.PI*3)*.12,1.2+Math.floor(i/22)*3),c:C('#ffd27a')},);}
  for(let i=0;i<22;i++){const t=i/21;K.G.push({g:new THREE.SphereGeometry(.03,6,4),m:T_(-W/2+.6+t*(W-1.2),H-.38-Math.sin(t*Math.PI*3)*.12,5.2),c:C('#ffd27a')})}
  sofa(K,W/2-.6,8.6,-P2,'#5a2a1d');sqtable(K,W/2-1.7,8.6,.8,1.2,'#2b2018');
  person(K,0,D-1.6,Math.PI);person(K,2.2,D-1.6,Math.PI);person(K,-.75,D-3.0,0,true);person(K,1.8,D-3.0,0,true);person(K,-3.6,2.3,0);person(K,-3.0,3.4,-2.2);person(K,2.6,3.8,Math.PI);person(K,3.8,5.5,0);person(K,W/2-.7,8.2,-P2,true);K.lights=[[0,H-.5,4],[1,H-.6,D-2.2]]}
function photo(K,R,sh){const W=8,D=10,H=3.4;room(K,sh,W,D,H,{floor:TX.terr,rep:2,fcol:'#f2f2f2',wc:'#ffffff',ceil:'#fafafa'});
  // wall of phone cases and accessories on pegboards, framed photo prints, a print kiosk and a counter with cameras
  for(const s of[-1,1]){B(K,.04,2.0,6.8,s*(W/2-.08),1.4,4.8,'#e5e7eb');for(let r=0;r<7;r++)for(let c=0;c<16;c++)B(K,.03,.2,.11,s*(W/2-.13),.55+r*.27,1.6+c*.42,pk(R,['#111827','#e11d48','#2563eb','#f59e0b','#10b981','#f3f4f6','#a855f7','#9ca3af']))}
  for(let k=0;k<5;k++)picture(K,'z1',D,-2.8+k*1.4,2.5,1.1,.8,pk(R,['#7fb3d5','#f5cba7','#a9dfbf','#d7bde2','#f9e79f']));
  for(const z of[3.0,5.6]){SB(K,1.8,.85,.9,0,.425,z,'#f3f4f6');for(let k=0;k<6;k++){B(K,.08,.01,.16,-.6+k*.24,.87,z,'#111827');glowBox(K,.07,.005,.14,-.6+k*.24,.88,z,pk(R,['#60a5fa','#f472b6','#34d399']))}}
  SB(K,3,1.0,.7,1.0,.5,D-1.4,'#111827');B(K,3.1,.05,.8,1.0,1.02,D-1.4,'#e11d48');till(K,2.0,1.05,D-1.4,Math.PI);for(let k=0;k<3;k++){B(K,.22,.14,.12,.2+k*.4,1.12,D-1.4,'#1f2937');CY(K,.05,.05,.08,.2+k*.4,1.12,D-1.5,'#111',10)}
  B(K,.7,1.5,.5,-W/2+1.1,.75,D-1.0,'#e5e7eb');screen(K,-W/2+1.1,1.25,D-1.27,.45,.32,Math.PI,'#93c5fd');sign(K,'הדפסת תמונות ממכשיר · מסגרות · אלבומים','#e11d48','#ffffff',2.8,.4,0,2.55,D-.14,Math.PI);
  for(const x of[-1.5,1.5])for(const z of[2.5,5.5,8])lamp(K,x,H-.01,z);person(K,1.0,D-.8,Math.PI);person(K,0,4.2,0);person(K,-2.6,6,-P2);walkNPC(K,-1.5,2,1.5,7)}
