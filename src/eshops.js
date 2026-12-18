// ---------------------------------------------------------------- v67: walk-in shops of המרכז של קרסו and קניון אבן יהודה.
// Every real shop (OSM / Overture names) has its own door and a furnished interior by category: pizza, café, restaurant / bar, fast food,
// fish shop, deli, fashion, barber, bank, office (real estate / insurance / tutoring), florist, supermarket, cinema, books, clinic / dentist.
// Entry: LIVE entries {k:'eshop', sh:{cat,name,bg,fg,sub}} pushed by eyshops.js (EYC scope).
const ESHOP=(()=>{
const P2=Math.PI/2;
const pk=(R,a)=>a[Math.floor(R()*a.length)%a.length];
const sign=(K,t,bg,fg,w,h,x,y,z,ry,basic)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:signTex(t,bg,fg,1024,Math.min(1024,Math.max(64,Math.round(1024*h/w))))}));m.position.set(x,y,z);m.rotation.y=ry||0;K.meshes.push(m);return m};
const rot=(x,z,ry)=>{const s=Math.sin(ry),c=Math.cos(ry);return(u,v)=>[x+u*c+v*s,z-u*s+v*c]};
const Bq=(K,P,ry,w,h,d,u,y,v,c,list)=>{const[px,pz]=P(u,v);B(K,w,h,d,px,y,pz,c,ry,list)};
const solidR=(K,x,z,w,d,ry,h)=>{const sw=Math.abs(Math.sin(ry))>.5,W=sw?d:w,D=sw?w:d;solid(K,x-W/2,x+W/2,z-D/2,z+D/2,h)};
const glassM=(K,w,h,d,x,y,z,ry)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M.glass);m.position.set(x,y,z);m.rotation.y=ry||0;K.meshes.push(m)};
const PC=['#d62828','#f77f00','#fcbf49','#2a9d8f','#264653','#e9c46a','#8ab17d','#3a86ff','#ffffff','#6d597a','#b5838d','#3d405b','#81b29a','#f2cc8f','#e07a5f'];
// shelf unit: front faces local +z (direction ry); products are runs of similar boxes / bottles
function shelves(K,R,x,z,w,ry,o){o=o||{};const lv=o.lv||5,d=o.d||.45,h=o.h||(lv*.38+.3),P=rot(x,z,ry),fc=o.fc||'#e4e4e2',pal=o.pal||PC;
  Bq(K,P,ry,w,h,.04,0,h/2,-d/2,fc);for(const s of[-1,1])Bq(K,P,ry,.04,h,d,s*w/2,h/2,0,fc);Bq(K,P,ry,w,.12,d,0,.06,0,o.kick||'#3a3d40');
  for(let i=0;i<lv;i++){const y=.12+i*(h-.2)/lv;Bq(K,P,ry,w,.025,d,0,y,0,fc);if(o.empty)continue;
    let u=-w/2+.04,col=pk(R,pal),run=0;while(u<w/2-.1){const bw=o.books?.03+R()*.04:.07+R()*.13,bh=o.books?.2+R()*.12:Math.min((h-.2)/lv-.06,.1+R()*.22);if(u+bw>w/2-.03)break;
      if(run--<=0){col=pk(R,pal);run=2+Math.floor(R()*5)}
      if(o.bottles&&R()<.6){const[px,pz]=P(u+bw/2,0);CY(K,bw*.38,bw*.42,bh,px,y+bh/2+.015,pz,col,8)}else Bq(K,P,ry,bw-.01,bh,d*.78,u+bw/2,y+bh/2+.015,.02,col);
      if(!o.books&&!o.bottles&&R()<.5)Bq(K,P,ry,bw*.7,.04,.01,u+bw/2,y+bh*.55,d*.41,'#ffffff');u+=bw+(o.books?.002:.012)}
    Bq(K,P,ry,w,.035,.012,0,y-.01,d/2,o.tag||'#f6f6f2')}
  solidR(K,x,z,w,d,ry,h)}
// glass-door fridge with lit interior
function fridge(K,R,x,z,w,ry,o){o=o||{};const P=rot(x,z,ry),h=2.05,d=.7;Bq(K,P,ry,w+.1,h+.1,d,0,(h+.1)/2,-.02,'#2b2e31');
  Bq(K,P,ry,w-.08,h-.25,.04,0,h/2+.05,-d/2+.1,o.back||'#eef5f8',K.G);
  for(let i=0;i<5;i++){const y=.22+i*.37;Bq(K,P,ry,w-.1,.02,d-.15,0,y,0,'#c7ced2');let u=-w/2+.08;while(u<w/2-.1){const bw=.07+R()*.05,col=o.food?pk(R,['#f4f1e8','#fde68a','#93c5fd','#f9a8d4','#bbf7d0','#fca5a5']):pk(R,['#c1121f','#1d3557','#2a9d8f','#f4a261','#e9c46a','#ffffff','#6a994e']);
      const[px,pz]=P(u+bw/2,0);if(o.food)B(K,bw,.12+R()*.08,.2,px,y+.09,pz,col,ry);else CY(K,bw*.4,bw*.4,.24+R()*.06,px,y+.14,pz,col,8);u+=bw+.02}}
  const n=Math.max(1,Math.round(w/.75));for(let k=0;k<n;k++){const u=-w/2+(k+.5)*w/n,[px,pz]=P(u,d/2);glassM(K,w/n-.04,h-.15,.02,px,h/2+.05,pz,ry);const[hx,hz]=P(u+w/n/2-.1,d/2+.03);B(K,.03,.6,.03,hx,1.1,hz,'#d0d4d8',ry)}
  glowBox(K,w,.06,.04,...P(0,d/2-.01).slice(0,1),h+.02,P(0,d/2-.01)[1],o.lc||'#e6f4ff',ry);solidR(K,x,z,w+.1,d,ry,h)}
function chair(K,x,z,ry,col,leg){const P=rot(x,z,ry);Bq(K,P,ry,.44,.05,.44,0,.46,0,col);Bq(K,P,ry,.44,.46,.05,0,.7,-.2,col);for(const[a,b]of[[.19,.19],[-.19,.19],[.19,-.19],[-.19,-.19]]){const[px,pz]=P(a,b);B(K,.035,.46,.035,px,.23,pz,leg||'#2c2f31')}}
function stool(K,x,z,col){CY(K,.2,.2,.06,x,.78,z,col||'#2c2f31',12);CY(K,.025,.025,.76,x,.38,z,'#8d949b',6);CY(K,.18,.18,.02,x,.3,z,'#8d949b',12)}
function rtable(K,x,z,top,r){r=r||.42;CY(K,r,r,.04,x,.75,z,top||'#e8e4da',18);CY(K,.035,.035,.72,x,.37,z,'#2c2f31',6);CY(K,.24,.24,.03,x,.015,z,'#2c2f31',12);solid(K,x-r*.7,x+r*.7,z-r*.7,z+r*.7,.78)}
function sqtable(K,x,z,w,d,top,cloth){B(K,w,.04,d,x,.75,z,top||'#8a6a4a');if(cloth)B(K,w+.08,.25,d+.08,x,.64,z,cloth);for(const[a,b]of[[1,1],[-1,1],[1,-1],[-1,-1]])B(K,.05,.73,.05,x+a*(w/2-.06),.365,z+b*(d/2-.06),'#2c2f31');solid(K,x-w/2,x+w/2,z-d/2,z+d/2,.78)}
function set2(K,x,z,ry,top,col){rtable(K,x,z,top);const P=rot(x,z,ry);for(const s of[-1,1]){const[px,pz]=P(0,s*.72);chair(K,px,pz,s>0?ry+Math.PI:ry,col)}}
function set4(K,x,z,top,col,sq){if(sq)sqtable(K,x,z,1.1,.8,top);else rtable(K,x,z,top,.5);for(const[a,b,r]of[[0,.8,Math.PI],[0,-.8,0],[.85,0,-P2],[-.85,0,P2]])chair(K,x+a,z+b,r,col)}
function pend(K,x,z,H,col,len){len=len||1.1;CY(K,.006,.006,len,x,H-len/2,z,'#222',4);CY(K,.06,.24,.26,x,H-len-.1,z,col||'#2f3236',16);CY(K,.09,.09,.04,x,H-len-.22,z,'#fff3d6',10,K.G)}
function spot(K,x,z,H){CY(K,.05,.05,.06,x,H-.03,z,'#2f3236',6);CY(K,.06,.07,.16,x,H-.15,z,'#2f3236',10);CY(K,.05,.05,.02,x,H-.24,z,'#fff6e0',10,K.G)}
function till(K,x,y,z,ry){const P=rot(x,z,ry);Bq(K,P,ry,.38,.08,.32,0,y+.04,0,'#2b2e31');Bq(K,P,ry,.3,.22,.03,0,y+.24,.06,'#16181b');Bq(K,P,ry,.26,.17,.01,0,y+.24,.08,'#3a78c2',K.G);Bq(K,P,ry,.16,.05,.12,.3,y+.03,0,'#d9d9d9')}
function screen(K,x,y,z,w,h,ry,c){const P=rot(x,z,ry);Bq(K,P,ry,w+.06,h+.06,.05,0,y,0,'#111');Bq(K,P,ry,w,h,.01,0,y,.03,c||'#2b5d9b',K.G)}
function person(K,x,z,h,sit){return sit?seatNPC(K,x,z,h):standNPC(K,x,z,h)}
// common shell: shop window views either side of the entrance, brand sign over the back wall, spot lights
function room(K,sh,W,D,H,o){o=o||{};shell(K,-W/2,W/2,0,D,H,o);const ww=Math.min(3.2,W/2-1.25);if(ww>.6&&!o.noWin)for(const s of[-1,1])win(K,'z0',0,s*(.85+ww/2),1.55,ww,2.3);
  if(!o.noSign){const bw=Math.min(W*.55,5.2);B(K,bw+.2,.95,.06,0,H-.75,D-.12,sh.bg);sign(K,sh.name,sh.bg,sh.fg,bw,.75,0,H-.75,D-.16,Math.PI)}
  K.lights=[[0,H-.5,D*.3],[0,H-.5,D*.72]];K.exit=[0,0];K.spawn=[0,1.5,0];K.name=sh.name+(sh.sub?' · '+sh.sub:'')}
// ---------------------------------------------------------------- categories
function pizza(K,R,sh){const W=8,D=11,H=3.6;room(K,sh,W,D,H,{floor:TX.tile,rep:1.2,wc:'#f3e8d8'});
  for(const s of[-1,1])B(K,.05,1.15,D-.4,s*(W/2-.12),.58,D/2,'#b8432f');
  SB(K,5.4,1.02,.8,-.7,.51,6.3,'#7b3f20');B(K,5.5,.05,.9,-.7,1.05,6.3,'#262626');glassM(K,2.6,.4,.6,-1.6,1.28,6.3);
  for(let i=0;i<3;i++){const x=-2.5+i*.85;CY(K,.3,.3,.03,x,1.1,6.3,'#d99a3c',20);for(let k=0;k<6;k++){const a=k/6*6.283;CY(K,.04,.04,.012,x+Math.cos(a)*.16,1.12,6.3+Math.sin(a)*.16,i===1?'#7a1f1f':'#c0392b',8)}}
  till(K,1.3,1.07,6.3,Math.PI);
  SB(K,2.6,1.0,2.2,-2.3,.5,9.2,'#7d7a74');K.L.push({g:new THREE.SphereGeometry(1.15,18,10,0,Math.PI*2,0,Math.PI/2),m:T_(-2.3,1.0,9.3),c:C('#a9472b')});CY(K,.18,.2,H-2.2,-2.3,1.0+(H-1.0)/2+.5,9.3,'#3a3a3a',10);
  glowBox(K,.75,.42,.06,-2.3,1.25,8.13,'#ff6a00');B(K,1.0,.08,.3,-2.3,1.0,8.0,'#5a5753');B(K,.08,1.6,.08,-.9,1.8,8.4,'#6b4a2e');
  SB(K,3,.9,.8,2.2,.45,9.9,'#c9ccd0');for(let i=0;i<6;i++)B(K,.36,.1,.26,1.0+i*.45,.95,9.9,pk(R,['#c0392b','#f4d03f','#222','#e8d8b0','#4e8f3a','#f0e6d2']));
  for(let i=0;i<4;i++)K.L.push({g:new THREE.SphereGeometry(.09,10,8),m:T_(1.3+i*.3,.97,9.55),c:C('#f1e3c6')});
  fridge(K,R,W/2-.42,4.0,1.5,-P2);sign(K,'מרגריטה ₪49\nפטריות וזיתים ₪56\nפפרוני ₪59\nמשפחתית + שתייה ₪89','#1d1d1d','#ffd166',2.6,1.5,1.6,2.55,D-.13,Math.PI);
  set2(K,-2.7,2.4,P2,'#f0ebe0','#b8432f');set2(K,-2.7,4.3,P2,'#f0ebe0','#b8432f');B(K,3,.05,.5,2.5,1.05,1.0,'#6b4a2e');for(const x of[1.5,2.5,3.5])stool(K,x,1.6,'#b8432f');
  for(const x of[-2,0,2])for(const z of[2.5,6,9])spot(K,x,z,H);
  person(K,-.8,7.0,Math.PI);person(K,-2.3,7.6,0);person(K,1.2,7.0,Math.PI);person(K,-1.98,2.4,-P2,true);person(K,-.5,5.3,0);K.lights.push([-2.3,1.4,7.6])}
function cafe(K,R,sh){const W=10,D=11,H=3.7,dark=sh.v==='landwer';room(K,sh,W,D,H,{floor:TX.parquet,rep:1.6,fcol:dark?'#b49a80':'#ffffff',wc:dark?'#d8cab2':'#efe6d6',ceil:dark?'#3b3a36':'#f4f2ee'});
  SB(K,6.2,1.05,.78,-.8,.525,8.0,dark?'#1f3a2e':'#6b4a2e');B(K,6.3,.05,.86,-.8,1.07,8.0,'#ecebe6');for(let i=0;i<8;i++)B(K,.7,.9,.02,-3.6+i*.8,.5,7.6,dark?'#2b4b3c':'#5a3c24');
  B(K,.95,.48,.55,-2.6,1.33,8.15,'#bfc4c9');B(K,.95,.06,.55,-2.6,1.6,8.15,'#2b2e31');for(const dx of[-.3,0,.3])CY(K,.05,.05,.12,-2.6+dx,1.18,7.9,'#2b2e31',8);
  for(let i=0;i<5;i++)CY(K,.04,.035,.07,-2.9+i*.15,1.67,8.2,'#ffffff',8);CY(K,.09,.12,.4,-1.8,1.3,8.15,'#2b2e31',10);CY(K,.12,.05,.18,-1.8,1.59,8.15,'#e6e1d6',10);
  glowBox(K,1.7,.5,.6,.9,1.35,8.0,'#fff1d6');glassM(K,1.74,.54,.64,.9,1.35,8.0);for(let i=0;i<10;i++)K.L.push({g:new THREE.SphereGeometry(.07,8,6),m:TR(.2+(i%5)*.33,1.18+Math.floor(i/5)*.2,7.9+(i%2)*.15,0,0,0,1.6,.6,1),c:C(pk(R,['#d9a066','#b5651d','#f3d9a4','#7b3f20','#e8c07a']))});
  till(K,1.9,1.07,8.0,Math.PI);for(let i=0;i<3;i++){B(K,3.4,.04,.3,-1.8,1.9+i*.5,D-.3,dark?'#e8dcc4':'#6b4a2e');for(let k=0;k<9;k++)CY(K,.06,.06,.16+R()*.1,-3.3+k*.37,2.0+i*.5,D-.3,pk(R,['#7b3f20','#e9c46a','#ffffff','#2a9d8f','#c1121f']),8)}
  sign(K,'אספרסו 12 · הפוך 16\nכריך טוסט 42 · שקשוקה 58\nארוחת בוקר זוגית 138','#262626','#f4efe4',2.6,1.3,2.3,2.4,D-.13,Math.PI);
  sofa(K,-W/2+.6,2.6,P2,dark?'#2b4b3c':'#7a4b35');sofa(K,-W/2+.6,5.2,P2,dark?'#2b4b3c':'#7a4b35');for(const z of[2.6,5.2]){sqtable(K,-W/2+1.75,z,.9,1.3,'#3b2a20');chair(K,-W/2+2.6,z-.35,-P2,'#3b2a20');chair(K,-W/2+2.6,z+.35,-P2,'#3b2a20')}
  set4(K,2.6,2.8,'#ece6da',dark?'#1f3a2e':'#6b4a2e');set4(K,2.6,5.4,'#ece6da',dark?'#1f3a2e':'#6b4a2e');for(const x of[-3,-1,1])pend(K,x,8.0,H,dark?'#1f3a2e':'#c8a46a');
  for(const z of[2.4,5])pend(K,2.6,z,H,'#2f3236',1.3);plant(K,W/2-.5,.6,1.2);plant(K,-W/2+.5,7.0,1.1);picture(K,'x1',W/2,6.8,2.0,1.4,1,'#8b6a4a');
  if(sh.v==='stamp'){for(let i=0;i<4;i++){B(K,.3,.03,1.6,W/2-.2,1.0+i*.42,8.8,'#6b4a2e');for(let k=0;k<16;k++)B(K,.22,.18+R()*.1,.04,W/2-.22,1.12+i*.42,8.1+k*.09,pk(R,PC))}sign(K,'במושבה מאז 1998','#3b2a20','#f1e4c8',1.6,.4,W/2-.1,3.0,8.8,-P2)}
  if(dark)sign(K,'LANDWER · 1919','#1f3a2e','#f3e9d2',1.8,.45,-W/2+.1,2.9,4,P2);
  person(K,-2.6,8.8,Math.PI);person(K,1.9,8.8,Math.PI);person(K,0,6.6,0);person(K,-W/2+.75,2.6,P2,true);person(K,2.6,3.6,Math.PI,true);person(K,1.75,5.4,P2,true);walkNPC(K,-1,2,1,5)}
function rest(K,R,sh){const W=11,D=13,H=3.9,fast=sh.v==='fast';room(K,sh,W,D,H,{floor:fast?TX.tile:TX.parquet,rep:fast?1.1:1.8,fcol:fast?'#ffffff':'#9c7b5c',wc:fast?'#fff4dc':'#d9cbb5',ceil:fast?'#f7f3ea':'#2b2a28'});
  if(fast){SB(K,6,1.05,.8,0,.525,8.6,sh.bg);B(K,6.1,.05,.9,0,1.07,8.6,'#f1f1f1');for(const x of[-2,0,2])till(K,x,1.09,8.6,Math.PI);
    for(let i=0;i<3;i++){screen(K,-2.6+i*2.6,2.05,D-.2,2.3,1.05,Math.PI,'#2a1a0a');sign(K,(sh.name.includes('פלאפל')?['פלאפל בפיתה ₪18\nפלאפל בלאפה ₪24','סביח ₪28\nצ\'יפס ₪14','שתייה ₪8\nלימונענע ₪12']:sh.name.includes('Starving')?['סמאש בורגר ₪54\nדאבל ₪68','צ\'יפס ₪18\nטבעות בצל ₪22','שתייה ₪10\nמילקשייק ₪24']:['שניצל ופירה ₪52\nקציצות של אמא ₪48','מרק עוף ₪28\nאורז ושעועית ₪16','שתייה ₪10\nעוגה של אמא ₪18'])[i],'#3a1d00','#ffd166',2.2,1.0,-2.6+i*2.6,2.05,D-.25,Math.PI)}
    B(K,6,.05,.8,0,.95,10.6,'#c9ccd0');glowBox(K,5.6,.05,.4,0,1.85,10.6,'#ffb347');for(let i=0;i<8;i++)B(K,.4,.12,.3,-2.4+i*.7,1.0,10.6,pk(R,['#d9a066','#7b3f20','#f3d9a4','#5c8a3a']));
    for(const[x,z]of[[-3.6,2.4],[-3.6,4.6],[3.6,2.4],[3.6,4.6],[-1.8,6],[1.8,6]])set4(K,x,z,'#f5f5f5',sh.bg,true);
    person(K,-2,9.4,Math.PI);person(K,0,9.4,Math.PI);person(K,0,11.2,0);person(K,-.4,7.4,0);person(K,.4,6.8,0);person(K,-3.6,3.2,Math.PI,true);person(K,3.6,1.6,0,true)}
  else{if(sh.v==='sushi'){SB(K,.7,1.0,6.5,-W/2+2.9,.5,6.5,'#1b1b1b');glowBox(K,.5,.3,6.2,-W/2+2.9,1.18,6.5,'#eaf6ff');glassM(K,.55,.35,6.3,-W/2+2.9,1.2,6.5);for(let i=0;i<24;i++){const z=3.6+i*.25;CY(K,.05,.05,.05,-W/2+2.85,1.08,z,pk(R,['#f08a5d','#ffffff','#e63946','#2b2b2b']),10)}sign(K,'סושי · רולים · ראמן','#111','#e63946',2.4,.42,-W/2+.12,2.8,6.5,P2)}
    SB(K,.8,1.1,6.5,-W/2+1.6,.55,6.5,'#3b2a20');B(K,.95,.05,6.6,-W/2+1.6,1.12,6.5,'#1b1b1b');for(let i=0;i<6;i++)stool(K,-W/2+2.45,4+i*1.0,'#8a6a4a');
    for(let i=0;i<4;i++){B(K,.3,.03,6.5,-W/2+.25,1.3+i*.45,6.5,'#5a3c24');for(let k=0;k<26;k++)CY(K,.04,.045,.26+R()*.1,-W/2+.25,1.45+i*.45,3.4+k*.24,pk(R,['#2d6a4f','#7b2d26','#d4a373','#1b263b','#e9edc9','#6d597a']),8)}
    glowBox(K,.04,1.9,6.5,-W/2+.12,2.1,6.5,'#ffcf8a');for(const z of[4,6.5,9])pend(K,-W/2+1.6,z,H,'#b08d57',.9);
    B(K,5,1.1,.3,2.0,.55,D-2.6,'#5a5753');B(K,5,.05,.6,2.0,1.12,D-2.6,'#c9ccd0');glowBox(K,4.6,.08,.3,2.0,2.1,D-2.6,'#ff8c42');for(let i=0;i<5;i++)K.L.push({g:new THREE.CylinderGeometry(.22,.22,.03,16),m:T_(.2+i*.9,1.16,D-2.6),c:C('#f4f1ea')});
    solid(K,-.5,4.5,D-2.75,D-2.45,1.2);B(K,5,H-2.6,.1,2.0,2.6+(H-2.6)/2,D-2.6,'#3b2a20');B(K,3.6,.62,.05,2.0,3.2,D-2.68,sh.bg);sign(K,sh.name,sh.bg,sh.fg,3.4,.52,2.0,3.2,D-2.72,Math.PI);
    for(const[x,z]of[[1.2,2.4],[3.6,2.4],[1.2,5.2],[3.6,5.2],[1.2,8],[3.6,8]]){set4(K,x,z,'#f4f2ec','#3b2a20',true);pend(K,x,z,H,'#c8a46a')}
    person(K,-W/2+.8,5,P2);person(K,-W/2+2.45,4,-P2,true);person(K,-W/2+2.45,6,-P2,true);person(K,2,D-1.6,Math.PI);person(K,1.2,1.6,0,true);person(K,3.6,6,Math.PI,true);person(K,2.8,9.6,0);walkNPC(K,-.2,3,-.2,9)}
  plant(K,W/2-.5,.6,1.2)}
function fish(K,R,sh){const W=7,D=9,H=3.4;room(K,sh,W,D,H,{floor:TX.btile,rep:1,wc:'#f4f8fa',ceil:'#f0f4f6'});for(const s of[-1,1])B(K,.04,1.6,D-.4,s*(W/2-.11),.8,D/2,'#cfe3ee');
  SB(K,5,.85,1.1,0,.425,5.4,'#e8ecef');B(K,5.1,.06,1.2,0,.88,5.4,'#9aa1a7');for(let i=0;i<40;i++)K.L.push({g:new THREE.SphereGeometry(.09,6,4),m:TR(-2.3+R()*4.6,.93,4.95+R()*.9,0,0,0,1,.5,1),c:C('#f7fbfd')});
  for(let i=0;i<14;i++){const x=-2.2+(i%7)*.66,z=5.05+Math.floor(i/7)*.5,k=R();K.L.push({g:new THREE.SphereGeometry(.12,10,6),m:TR(x,.99,z,0,.3,0,2.6,.55,1),c:C(k<.4?'#a9b4bd':k<.7?'#c8553d':'#f08a5d')});K.L.push({g:new THREE.ConeGeometry(.08,.14,4),m:TR(x+.36,.99,z,0,0,P2,1,1,.3),c:C(k<.4?'#8e99a2':'#b04432')});B(K,.12,.07,.01,x,1.05,z-.2,'#ffffff')}
  glassM(K,5,.45,.03,0,1.15,4.8);B(K,.4,.12,.3,2.1,1.12,6.2,'#d9d9d9');glowBox(K,.16,.06,.01,2.1,1.2,6.04,'#68e06f');
  SB(K,3.2,.9,.7,0,.45,D-.6,'#c9ccd0');B(K,1,.04,.5,-.6,.92,D-.6,'#efe9df');for(const x of[1.6])B(K,.6,.2,.5,x,1.0,D-.6,'#b8bfc5');fridge(K,R,-W/2+.42,2.4,1.4,P2,{food:1});
  sign(K,'דגים טריים כל יום\nפילה סלמון · דניס · לברק · מוסר ים','#0e3a5c','#ffffff',3,.8,0,2.6,D-.13,Math.PI);
  for(const x of[-1.5,0,1.5])for(const z of[2.5,5.4,7.5])spot(K,x,z,H);person(K,0,6.4,Math.PI);person(K,-1.2,7.9,0);person(K,.4,3.8,0)}
function deli(K,R,sh){const W=9,D=12,H=3.6;room(K,sh,W,D,H,{floor:TX.terr,rep:2,wc:'#efe9dc'});
  for(const x of[-1.6,1.6])for(const s of[-1,1])shelves(K,R,x+s*.24,6,4.2,s>0?P2:-P2,{lv:5,d:.45});
  for(let k=0;k<3;k++)fridge(K,R,-W/2+.42,3.2+k*1.6,1.5,P2,{food:k==1});
  SB(K,3.2,1.1,.9,2.5,.55,D-1.3,'#f1ede4');glowBox(K,3,.4,.7,2.5,1.0,D-1.35,'#fff3df');glassM(K,3.1,.5,.8,2.5,1.36,D-1.3);for(let i=0;i<9;i++)B(K,.3,.12,.3,1.3+(i%5)*.6,.85+Math.floor(i/5)*.16,D-1.4,pk(R,['#b23a48','#e9c46a','#f4f1de','#8d5524','#c97c5d']));
  SB(K,1.6,.95,.7,2.6,.475,1.8,'#6b4a2e');till(K,2.6,.97,1.8,-P2);for(let i=0;i<4;i++)B(K,.8,.5,.4,-3.4+i*.02,.25,1.2+i*.5,pk(R,['#e07a5f','#81b29a','#f2cc8f']));
  sign(K,'מעדנייה · גבינות · נקניקים · מאפים','#7b1e1e','#fff3df',3.2,.5,2.5,2.4,D-.13,Math.PI);for(const x of[-2,0,2])for(const z of[2.5,6,9.5])spot(K,x,z,H);
  person(K,2.5,D-.5,Math.PI);person(K,3.3,1.8,-P2);walkNPC(K,0,3,0,9);person(K,-3.2,5,-P2)}
function fashion(K,R,sh){const W=9,D=12,H=3.8,sport=sh.v==='sport';room(K,sh,W,D,H,{floor:TX.terr,rep:3,fcol:'#f1efe9',wc:sport?'#e9edf1':'#f6f2ec',ceil:'#fbfaf8'});
  const pal=sport?['#111','#1d4ed8','#dc2626','#f5f5f5','#16a34a','#f59e0b']:['#f1e3d3','#c9ada7','#9a8c98','#4a4e69','#22223b','#f2e9e4','#b5838d','#e5989b','#6b705c'];
  const rack=(x,z,ry)=>{const P=rot(x,z,ry);for(const s of[-1,1])Bq(K,P,ry,.04,1.55,.04,s*.8,.78,0,'#8d949b');Bq(K,P,ry,1.64,.03,.03,0,1.55,0,'#8d949b');Bq(K,P,ry,1.7,.04,.5,0,.05,0,'#8d949b');
    for(let i=0;i<12;i++){const c=pk(R,pal);Bq(K,P,ry,.04,.75+R()*.2,.46,-.7+i*.127,1.08,0,c);Bq(K,P,ry,.01,.08,.01,-.7+i*.127,1.5,0,'#c0c0c0')}solidR(K,x,z,1.7,.5,ry,1.6)};
  for(const z of[3,6.2])for(const x of[-2,2])rack(x,z,0);
  const manq=(x,z,ry,c)=>{CY(K,.2,.2,.03,x,.015,z,'#d8d8d8',14);CY(K,.02,.02,.9,x,.45,z,'#9aa1a7',6);K.L.push({g:new THREE.CylinderGeometry(.17,.13,.7,12),m:TR(x,1.25,z,0,ry,0,1,1,.7),c:C(c)});CY(K,.14,.17,.25,x,.95,z,pk(R,pal),12);
    K.L.push({g:new THREE.SphereGeometry(.11,12,10),m:T_(x,1.73,z),c:C('#f1ede6')});CY(K,.04,.04,.1,x,1.62,z,'#f1ede6',6);solid(K,x-.2,x+.2,z-.2,z+.2,1.8)};
  manq(-1.7,1.2,0,pk(R,pal));manq(1.7,1.2,0,pk(R,pal));manq(0,4.6,0,pk(R,pal));
  for(const x of[-1,1]){sqtable(K,x*1,8.6,1.3,.8,'#e9e3d8');for(let i=0;i<6;i++)B(K,.35,.05+i*.0,.28,x-.4+(i%3)*.4,.79+Math.floor(i/3)*.06,8.45+Math.floor(i/3)*.3,pk(R,pal))}
  for(let i=0;i<4;i++){B(K,.38,.03,D-6,W/2-.25,.9+i*.55,6.2,'#d9d4cc');for(let k=0;k<14;k++)B(K,.32,.1,.3,W/2-.25,.97+i*.55,3.6+k*.37,pk(R,pal))}
  for(let k=0;k<2;k++){const z=D-1.0-k*1.5;B(K,.05,2.2,1.4,-W/2+1.5,1.1,z,'#d9d4cc');B(K,1.4,.04,1.4,-W/2+.75,2.2,z,'#d9d4cc');B(K,.04,1.9,1.3,-W/2+1.55,1.15,z+.0,k?'#5c4d7d':'#8a5a44');solid(K,-W/2,-W/2+1.55,z-.7,z+.7,2.2)}
  B(K,.04,1.9,.7,-W/2+.13,1.1,4.6,'#8fa4ad');B(K,.08,2.0,.8,-W/2+.11,1.1,4.6,'#c0a878');
  SB(K,1.8,1.0,.7,2.4,.5,D-1.0,'#2b2b2b');B(K,1.9,.04,.8,2.4,1.02,D-1.0,'#d8d2c8');till(K,2.6,1.04,D-1.0,Math.PI);B(K,.3,.4,.12,1.9,1.24,D-1.0,sh.bg);
  for(const x of[-2.5,0,2.5])for(const z of[2,5,8,10.5])spot(K,x,z,H);if(sport){for(let i=0;i<6;i++)K.L.push({g:new THREE.SphereGeometry(.11,12,10),m:T_(-W/2+.35,.95+Math.floor(i/3)*.55,2.4+(i%3)*.3),c:C(i%2?'#ffffff':'#f97316')})}
  person(K,2.4,D-.4,Math.PI);walkNPC(K,-2.6,2,-2.6,9);walkNPC(K,0,3,0,9);person(K,2,4.4,P2)}
function barber(K,R,sh){const W=6.5,D=9,H=3.4;room(K,sh,W,D,H,{floor:TX.tile,rep:.8,fcol:'#9a9a9a',wc:'#2b2d30',ceil:'#1d1e20'});B(K,.04,1.2,D-.4,W/2-.11,.6,D/2,'#6b4a2e');
  for(let i=0;i<3;i++){const z=2.6+i*2.0,x=-W/2+1.3;CY(K,.28,.32,.1,x,.05,z,'#1b1b1b',16);CY(K,.06,.06,.38,x,.28,z,'#c0c0c0',8);B(K,.6,.14,.58,x,.52,z,'#7a1f1f');B(K,.14,.8,.58,x+.27,.98,z,'#7a1f1f');B(K,.12,.22,.58,x+.4,1.48,z,'#5a1515');
    for(const s of[-1,1])B(K,.5,.06,.08,x+.02,.78,z+s*.3,'#c0c0c0');B(K,.3,.05,.35,x-.55,.22,z,'#c0c0c0');solid(K,x-.4,x+.4,z-.35,z+.35,1.2);
    B(K,.05,1.15,.9,-W/2+.13,1.75,z,'#8fa4ad');for(const s of[-1,1])glowBox(K,.03,1.2,.04,-W/2+.15,1.75,z+s*.48,'#fff1d8');B(K,.32,.04,1.3,-W/2+.27,1.05,z,'#1b1b1b');
    for(let k=0;k<5;k++)CY(K,.03,.035,.1+R()*.08,-W/2+.27,1.13,z-.45+k*.22,pk(R,['#1d3557','#e63946','#f1faee','#a8dadc','#222']),8);person(K,x,z,-P2,true);if(i!==1)person(K,x+.65,z+.1,-P2)}
  for(let k=0;k<2;k++){const z=1.4+k*2.6;sofa(K,W/2-.6,z+1.2,-P2,'#3b2a20')}B(K,.5,.04,.5,W/2-1.3,.45,2.6,'#6b4a2e');
  SB(K,1.4,.9,.6,1.0,.45,D-.4,'#e9e9e9');CY(K,.25,.2,.15,1.0,.95,D-.45,'#ffffff',14);B(K,.6,1.0,.04,1.0,1.7,D-.13,'#8fa4ad');
  const pole=(x,z)=>{for(let i=0;i<9;i++)CY(K,.08,.08,.09,x,1.4+i*.09,z,['#c1121f','#ffffff','#1d4ed8'][i%3],12);CY(K,.1,.1,.06,x,1.37,z,'#c0c0c0',12);CY(K,.1,.1,.06,x,2.24,z,'#c0c0c0',12)};pole(W/2-.25,.4);
  for(const z of[2.6,4.6,6.6])pendLow(K,-W/2+1.6,z,H);person(K,W/2-1.0,3.0,-P2,true);K.lights[1]=[-1,H-.5,4.6]}
function pendLow(K,x,z,H){pend(K,x,z,H,'#1b1b1b',.9)}
function bank(K,R,sh){const W=11,D=12,H=3.8;room(K,sh,W,D,H,{floor:TX.terr,rep:3,wc:'#f4f3f0',ceil:'#efeeea'});B(K,W-.4,.5,.04,0,H-.25,D-.12,sh.bg);
  for(let i=0;i<2;i++){const x=-W/2+.45;SB(K,.6,1.8,.9,x,.9,2.0+i*1.3,'#d9dcdf');B(K,.06,.34,.5,x+.31,1.45,2.0+i*1.3,'#111');B(K,.01,.28,.42,x+.35,1.45,2.0+i*1.3,'#3a78c2',K.G);B(K,.12,.08,.5,x+.34,1.05,2.0+i*1.3,'#2b2e31');B(K,.05,.3,.6,x+.3,1.95,2.0+i*1.3,sh.bg)}
  SB(K,W-2,1.05,.8,.5,.525,7.8,'#e8e4dc');B(K,W-1.9,.05,.9,.5,1.07,7.8,'#7a7f86');for(let i=0;i<5;i++){const x=-3.2+i*1.85;glassM(K,1.6,1.1,.02,x,1.65,7.42);B(K,.05,1.15,.05,x+.92,1.65,7.42,'#9aa1a7');glowBox(K,.5,.16,.02,x,2.35,7.4,i<3?'#e30613':'#1d1d1d');screen(K,x,1.32,7.95,.42,.28,Math.PI,'#2b5d9b');chair(K,x,8.6,Math.PI,'#2b2e31');if(i<3)person(K,x,8.6,Math.PI,true)}
  sign(K,'מספר 142 ← עמדה 2','#111111','#ff3b3b',2.2,.4,3.6,2.9,D-.25,Math.PI);
  for(let r=0;r<2;r++)for(let k=0;k<5;k++){const x=-1+k*.55,z=3.4+r*1.4;B(K,.48,.08,.48,x,.45,z,'#3d4b5c');B(K,.48,.45,.06,x,.7,z-.22,'#3d4b5c');B(K,.04,.42,.04,x,.21,z,'#9aa1a7')}solid(K,-1.3,1.4,3.1,5.1,.9);
  person(K,-.45,3.4,0,true);person(K,.65,4.8,0,true);person(K,2.2,6.6,0);person(K,1.2,1.0,Math.PI);
  B(K,.6,1.4,.3,W/2-.5,.7,2,'#d9dcdf');for(let i=0;i<6;i++)B(K,.22,.3,.04,W/2-.6+(i%2)*.24,.9+Math.floor(i/2)*.35,1.84,pk(R,[sh.bg,'#ffffff','#1d1d1d']));plant(K,-W/2+.6,.7,1.2);plant(K,W/2-.6,6.6,1.2);
  for(const x of[-3.5,0,3.5])for(const z of[2,5,9.5])lamp(K,x,H-.01,z)}
function office(K,R,sh){const W=8,D=10,H=3.4;room(K,sh,W,D,H,{floor:TX.carpet,rep:1.5,fcol:'#8a929b',wc:'#eef0f0',ceil:'#f1f2f2'});
  SB(K,2.4,1.05,.7,0,.525,3.4,'#f2f2f0');B(K,2.5,.05,.8,0,1.08,3.4,sh.bg);screen(K,.4,1.32,3.55,.5,.3,Math.PI);chair(K,0,4.1,Math.PI,'#2b2e31');person(K,0,4.1,Math.PI,true);
  for(const[x,z]of[[-2.4,6.2],[2.4,6.2],[-2.4,8.4],[2.4,8.4]]){sqtable(K,x,z,1.5,.75,'#f4f2ee');screen(K,x,1.08,z+.15,.55,.33,Math.PI);B(K,.4,.02,.15,x,.78,z-.15,'#1b1b1b');chair(K,x,z-.75,0,'#2b2e31');for(let k=0;k<3;k++)B(K,.22,.3,.03,x-.6+k*.05,.92,z+.25,pk(R,PC))}
  person(K,-2.4,5.45,0,true);person(K,2.4,7.65,0,true);person(K,2.4,5.45,0,true);
  const L=sh.v==='estate';for(let r=0;r<2;r++)for(let k=0;k<4;k++)picture(K,'x0',-W/2,2.0+k*1.9,1.4+r*.95,1.2,.75,L?pk(R,['#8ab17d','#a3c4dc','#e9c46a','#d4a373','#b7b7a4']):pk(R,['#3d405b','#81b29a','#f2cc8f']));
  if(L)for(let k=0;k<4;k++)B(K,1.1,.08,.02,-W/2+.13,1.05+0,2.0+k*1.9,'#ffffff');
  sofa(K,W/2-.6,2.0,-P2,'#4a5568');SB(K,.4,1.2,.4,W/2-.4,.6,4.4,'#e6eef2');CY(K,.16,.16,.42,W/2-.4,1.41,4.4,'#bfe2f2',12);plant(K,-W/2+.6,.6,1.1);plant(K,W/2-.6,D-.6,1.3);
  sign(K,sh.sub||'משרד','#ffffff','#333333',2.4,.35,0,2.4,D-.16,Math.PI);for(const x of[-2,2])for(const z of[2.5,6,8.6])lamp(K,x,H-.01,z);person(K,W/2-.9,2.6,-P2,true)}
function florist(K,R,sh){const W=6.5,D=8,H=3.4;room(K,sh,W,D,H,{floor:TX.terr,rep:2,fcol:'#bdb6ab',wc:'#f4efe9',ceil:'#f6f3ee'});
  const FL=['#e63946','#ffafcc','#ffc8dd','#fdf0d5','#ffb703','#fb8500','#c77dff','#ffffff','#d00000','#f4a261'];
  const bucket=(x,y,z)=>{CY(K,.17,.14,.32,x,y+.16,z,'#9aa1a7',10);const c=pk(R,FL);for(let k=0;k<9;k++){const a=k/9*6.28,r=.06+R()*.08;CY(K,.007,.007,.5,x+Math.cos(a)*r*.6,y+.45,z+Math.sin(a)*r*.6,'#3f7a3a',4);K.L.push({g:new THREE.SphereGeometry(.055+R()*.03,7,5),m:T_(x+Math.cos(a)*r,y+.7+R()*.12,z+Math.sin(a)*r),c:C(c)})}};
  for(let t=0;t<3;t++){B(K,3.6,.04,.55,-.4,.3+t*.35,2.4+t*.55,'#8a6a4a');for(let k=0;k<6;k++)bucket(-2.0+k*.62,.32+t*.35,2.4+t*.55)}solid(K,-2.2,1.4,2.1,4.0,1.3);
  fridge(K,R,W/2-.42,3.0,1.6,-P2,{back:'#f3fbf3',lc:'#ffffff'});for(let k=0;k<4;k++)bucket(W/2-.42,.3+(k%2)*.75,2.6+Math.floor(k/2)*.75);
  SB(K,2.6,.9,.8,-.6,.45,D-.9,'#6b4a2e');B(K,2.7,.04,.9,-.6,.92,D-.9,'#e8dcc4');CY(K,.08,.08,.9,.8,1.25,D-.6,'#f3e9dc',10);B(K,.8,.02,.5,-1.0,.95,D-.9,'#e7d9c2');till(K,-1.6,.94,D-.9,Math.PI);
  for(let i=0;i<4;i++){const x=-2.4+i*1.5;CY(K,.004,.004,.6,x,H-.3,1.4,'#333',4);CY(K,.16,.12,.2,x,H-.7,1.4,'#b5654a',10);K.L.push({g:new THREE.SphereGeometry(.24,8,6),m:TR(x,H-.85,1.4,0,0,0,1,1.3,1),c:C('#4f8a3a')})}
  plant(K,-W/2+.5,.6,1.3);plant(K,-W/2+.5,6.2,1.0);for(const x of[-1.5,1.5])for(const z of[2.5,5.5])spot(K,x,z,H);person(K,-.6,D-.2,Math.PI);person(K,.6,1.4,0)}
function superm(K,R,sh){const W=18,D=26,H=4.4;room(K,sh,W,D,H,{floor:TX.terr,rep:2.5,fcol:'#f1efe9',wc:'#f3f3f0',ceil:'#e9e9e6',noWin:true});
  for(const s of[-1,1])win(K,'z0',0,s*4.5,1.6,6.5,2.6);
  const SN=['חלב וביצים · גבינות','שתייה · מים · מיצים','חטיפים · ממתקים','פסטה · אורז · שימורים','ניקיון · טואלטיקה','דגני בוקר · קפה · תה'];
  for(let a=0;a<5;a++){const x=-6+a*3.1;for(const s of[-1,1])for(const z of[9,13.4,17.8])shelves(K,R,x+s*.25,z,4.3,s>0?P2:-P2,{lv:5,d:.46,h:1.9});
    const m=sign(K,SN[a%SN.length],sh.bg,'#ffffff',2.2,.42,x,3.2,13.4,P2);const m2=sign(K,SN[a%SN.length],sh.bg,'#ffffff',2.2,.42,x,3.2,13.4,-P2);CY(K,.006,.006,.9,x,H-.45,13.4,'#666',4)}
  for(let k=0;k<7;k++)fridge(K,R,-7.6+k*2.2,D-.45,2.1,Math.PI,{food:k%2==0});for(let k=0;k<4;k++)fridge(K,R,W/2-.45,8+k*2.2,2.1,-P2,{food:k>1});
  const FR=['#e63946','#ffb703','#8ac926','#fb8500','#6a4c93','#f4d35e','#2b9348','#9d0208'];
  for(let k=0;k<6;k++){const x=-W/2+1.4+(k%3)*1.7,z=3.4+Math.floor(k/3)*1.7,c=pk(R,FR);B(K,1.4,.7,1.0,x,.35,z,'#8a6a4a');B(K,1.3,.08,.9,x,.74,z,'#5a3c24');for(let i=0;i<22;i++)K.L.push({g:new THREE.SphereGeometry(.07,7,5),m:T_(x-.55+(i%6)*.22,.82+Math.floor(i/6)*.03,z-.35+Math.floor(i/6)*.22),c:C(c)});solid(K,x-.7,x+.7,z-.5,z+.5,.9);B(K,.5,.18,.02,x,1.0,z-.5,'#ffd60a')}
  sign(K,'פירות וירקות טריים','#2b9348','#ffffff',3,.5,-W/2+3.1,3.0,2.1,0);
  for(let k=0;k<3;k++){const x=1.6+k*2.6;B(K,.7,.85,2.4,x,.425,4.0,'#2b2e31');B(K,.5,.04,2.0,x,.87,4.0,'#111');glowBox(K,.24,.02,.2,x,.88,3.2,'#ff3030');till(K,x-.55,.87,4.4,-P2);solid(K,x-.35,x+.35,2.8,5.2,.9);
    chair(K,x-.75,4.4,P2,'#2b2e31');person(K,x-.75,4.4,P2,true);B(K,.12,1.4,.12,x+.3,.7+1.4/2,2.9,'#9aa1a7');sign(K,'קופה '+(k+1),sh.bg,'#ffffff',.6,.3,x+.3,2.3,2.84,Math.PI);person(K,x+.6,3.6,Math.PI)}
  const cart=(x,z)=>{B(K,.55,.4,.85,x,.75,z,'#c0c4c8');B(K,.5,.36,.8,x,.77,z,'#9aa1a7');B(K,.55,.03,.03,x,1.05,z-.46,sh.bg);for(const[a,b]of[[.22,.36],[-.22,.36],[.22,-.36],[-.22,-.36]])CY(K,.05,.05,.04,x+a,.05,z+b,'#222',8)};
  for(let k=0;k<5;k++)cart(-1.0,1.2+k*.25);
  for(let a=0;a<5;a++)walkNPC(K,-6+a*3.1+1.55,8,-6+a*3.1+1.55,19);walkNPC(K,-W/2+1,3,-W/2+5,6);person(K,-5,22.3,Math.PI);person(K,6,22.3,Math.PI);
  for(let x=-7;x<=7;x+=3.5)for(let z=3;z<=23;z+=4)lamp(K,x,H-.01,z);K.lights=[[0,H-.5,6],[0,H-.5,14],[0,H-.5,21]];K.bright=true}
function cinema(K,R,sh){const W=12,D=9,H=4.2;room(K,sh,W,D,H,{floor:TX.carpet,rep:1.2,fcol:'#a83a48',wc:'#6e4a55',ceil:'#3a2a30',hz1:[[0,2.4,2.8]],noSign:true});for(const x of[-4,0,4])for(const z of[2,5,7.5])lamp(K,x,H-.01,z);
  sign(K,'קולנוע לב','#141414','#e2231a',3.4,.7,0,3.5,D-.16,Math.PI);
  SB(K,2.8,1.1,.8,-3.6,.55,4.6,'#3b2a2a');B(K,2.9,.05,.9,-3.6,1.12,4.6,'#c0a878');glassM(K,2.8,.9,.03,-3.6,1.6,4.25);screen(K,-3.0,1.35,4.75,.4,.26,Math.PI);person(K,-3.6,5.4,Math.PI);sign(K,'קופות','#e2231a','#ffffff',1.2,.35,-3.6,2.5,4.22,0);
  SB(K,3.4,1.05,.8,3.4,.525,6.0,'#7a1f1f');B(K,3.5,.05,.9,3.4,1.07,6.0,'#1b1b1b');B(K,.9,1.0,.6,2.4,1.6,6.1,'#c1121f');glowBox(K,.78,.6,.5,2.4,1.68,6.1,'#ffe08a');for(let i=0;i<14;i++)K.L.push({g:new THREE.SphereGeometry(.035,5,4),m:T_(2.1+R()*.6,1.44+R()*.1,6.0+R()*.25),c:C('#fff6d5')});
  for(let k=0;k<3;k++){B(K,.3,.55,.35,3.5+k*.4,1.37,6.2,'#2b2e31');glowBox(K,.22,.12,.02,3.5+k*.4,1.5,6.02,['#e63946','#ffb703','#3a86ff'][k])}person(K,3.4,6.8,Math.PI);
  sign(K,'פופקורן ₪24 · שתייה ₪16 · נאצ\'וס ₪28','#111','#ffd166',3.4,.45,3.4,2.6,D-.18,Math.PI);
  const PT=[['הים הלבן','#0b3d91','#f8f4e3'],['קיץ במושבה','#d9822b','#2b1d0e'],['מרדף בתל אביב','#111','#ff3b3b'],['כוכבים מעל הכרמל','#2d1b4e','#ffd166']];
  for(let k=0;k<4;k++){const s=k<2?-1:1,z=1.6+(k%2)*2.0,x=s*(W/2-.1);B(K,.06,1.5,1.06,x,1.75,z,'#c0a878');glowBox(K,.04,1.42,.98,x-s*.03,1.75,z,'#ffffff');const t=PT[k];sign(K,t[0]+'\n\nבקרוב',t[1],t[2],.92,1.36,x-s*.06,1.75,z,s<0?P2:-P2)}
  // the hall behind the lobby
  const z0=D,z1=D+17,WW=14,HH=6.5;floorP(K,-WW/2,WW/2,z0,z1,.002,TX.carpet,1.2,'#3a2830');B(K,WW,.2,z1-z0,0,HH+.1,(z0+z1)/2,'#120e12');solid(K,-WW/2,WW/2,z0,z1,HH+.2,HH);
  wall(K,'x',z1,-WW/2-.09,WW/2+.09,HH,[],'#1c1519');wall(K,'z',-WW/2,z0,z1,HH,[],'#2a1d22');wall(K,'z',WW/2,z0,z1,HH,[],'#2a1d22');wall(K,'x',z0,-WW/2,-W/2,HH,[],'#2a1d22');wall(K,'x',z0,W/2,WW/2,HH,[],'#2a1d22');B(K,W,HH-H,.18,0,H+(HH-H)/2,z0,'#2a1d22');
  const sc=new THREE.Mesh(new THREE.PlaneGeometry(11,4.6),new THREE.MeshBasicMaterial({map:cv(1024,428,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#f6b26b');gr.addColorStop(.55,'#ffd9a0');gr.addColorStop(.56,'#2f6f8f');gr.addColorStop(1,'#123a52');g.fillStyle=gr;g.fillRect(0,0,w,h);
    g.fillStyle='#fff1c1';g.beginPath();g.arc(w*.62,h*.5,46,0,6.283);g.fill();g.fillStyle='#1a1a1a';g.fillRect(0,h*.47,w*.3,h*.09);for(let i=0;i<6;i++)g.fillRect(w*.03+i*45,h*.3,30,h*.17);g.font='bold 40px Arial';g.textAlign='center';g.fillStyle='#fff';g.fillText('הים הלבן',w/2,h*.9)})}));
  sc.position.set(0,3.6,z1-.2);sc.rotation.y=Math.PI;K.meshes.push(sc);for(const s of[-1,1])B(K,1.2,5.4,.3,s*6.2,2.9,z1-.4,'#7a1f1f');B(K,13,.6,.3,0,6.0,z1-.4,'#5a1515');
  for(let r=0;r<8;r++){const z=z0+2.0+r*1.15,y=r*0;for(let k=-6;k<=6;k++){if(Math.abs(k)<1)continue;const x=k*.62;B(K,.52,.12,.5,x,.48,z,'#b3122e');B(K,.52,.65,.1,x,.8,z-.25,'#8e0e24');B(K,.06,.35,.5,x+.29,.55,z,'#1b1b1b')}solid(K,-WW/2+.5,-.5,z-.3,z+.3,.9);solid(K,.5,WW/2-.5,z-.3,z+.3,.9)}
  for(let r=0;r<8;r++)for(const s of[-1,1])glowBox(K,.06,.04,.12,s*.62,.05,z0+2.0+r*1.15,'#ffb347');
  for(const s of[-1,1])for(let k=0;k<4;k++)glowBox(K,.06,.3,.18,s*(WW/2-.12),3.0,z0+2+k*4,'#ff9a5a');glowBox(K,.7,.25,.04,WW/2-1.5,2.5,z0+.12,'#21c55d');
  for(const[x,r]of[[-3.1,1],[-1.2,2],[2.5,2],[3.7,3],[-2.5,4],[1.9,5],[-4.3,6],[3.1,6]])person(K,x,z0+2.0+r*1.15,0,true);
  K.lights=[[0,H-.5,3],[0,5.5,z0+5],[0,4,z1-3]];K.exit=[0,0];K.spawn=[0,1.5,0];K.name=sh.name}
function books(K,R,sh){const W=8,D=11,H=3.6;room(K,sh,W,D,H,{floor:TX.parquet,rep:1.6,wc:'#efe7d6'});
  for(let k=0;k<4;k++)shelves(K,R,-W/2+.3,1.9+k*1.95,1.9,P2,{lv:6,d:.32,h:2.4,books:1,fc:'#7a5232',kick:'#5a3c24'});for(let k=0;k<4;k++)shelves(K,R,W/2-.3,1.9+k*1.95,1.9,-P2,{lv:6,d:.32,h:2.4,books:1,fc:'#7a5232',kick:'#5a3c24'});
  for(let k=0;k<3;k++)shelves(K,R,-2.4+k*2.4,D-.3,2.3,Math.PI,{lv:6,d:.32,h:2.4,books:1,fc:'#7a5232',kick:'#5a3c24'});
  for(const z of[3.2,6.2]){sqtable(K,0,z,1.6,1.0,'#8a6a4a');for(let i=0;i<8;i++){const x=-.6+(i%4)*.4,zz=z-.25+Math.floor(i/4)*.5;for(let k=0;k<3+Math.floor(R()*3);k++)B(K,.28,.04,.36,x,.79+k*.045,zz,pk(R,PC))}}
  CY(K,1.0,1.0,.02,-2.0,.01,8.4,'#f4a261',24);for(let k=0;k<3;k++)shelves(K,R,-2.0+(k-1)*.9,9.4,.8,Math.PI,{lv:2,d:.3,h:.8,books:1,fc:'#e9c46a'});
  sofa(K,2.4,8.4,-P2,'#6d597a');SB(K,1.6,.95,.7,1.6,.475,1.6,'#5a3c24');B(K,1.7,.04,.8,1.6,.97,1.6,'#e8dcc4');till(K,1.8,.99,1.6,-P2);
  sign(K,'רבי מכר · ספרי ילדים · מבצע 4 ב־100','#ffffff','#7a1f1f',2.8,.4,0,2.3,4.7,0);CY(K,.006,.006,1,0,H-.5,4.7,'#666',4);
  for(const x of[-1.5,1.5])for(const z of[2.5,5.5,8.5])pend(K,x,z,H,'#c8a46a',.7);person(K,2.4,1.6,-P2);walkNPC(K,-2.6,2,-2.6,8);person(K,0,7.4,Math.PI);person(K,2.4,8.6,-P2,true)}
function clinic(K,R,sh){const W=8,D=11,H=3.3;room(K,sh,W,D,H,{floor:TX.terr,rep:2,fcol:'#eef2f2',wc:'#f3f8f8',ceil:'#f6f8f8'});
  SB(K,2.4,1.05,.7,2.2,.525,3.4,'#ffffff');B(K,2.5,.05,.8,2.2,1.08,3.4,'#5fb3b3');screen(K,2.5,1.32,3.55,.5,.3,Math.PI);chair(K,2.2,4.1,Math.PI,'#2b2e31');person(K,2.2,4.1,Math.PI,true);
  for(let k=0;k<5;k++){B(K,.48,.08,.48,-W/2+.45,.45,1.4+k*.6,'#5fb3b3');B(K,.06,.45,.48,-W/2+.25,.7,1.4+k*.6,'#5fb3b3')}solid(K,-W/2,-W/2+.7,1.1,4.3,.9);person(K,-W/2+.45,2.0,P2,true);person(K,-W/2+.45,3.8,P2,true);
  B(K,1.2,.7,.45,-1.6,1.35,5.2,'#1b1b1b');glowBox(K,1.12,.62,.4,-1.6,1.35,5.15,'#4fc3f7');for(let i=0;i<6;i++)K.L.push({g:new THREE.SphereGeometry(.04,6,4),m:TR(-2.1+R(),1.2+R()*.4,5.1,0,0,0,1.8,1,1),c:C(pk(R,['#ff9f1c','#ffbf69','#e63946']))});SB(K,1.2,1.0,.45,-1.6,.5,5.2,'#eef2f2');
  wall(K,'x',5.6,-W/2,W/2,H,[[1.8,1.1,2.2]],'#e3f0f0');
  const z=8.2;CY(K,.3,.35,.4,0,.2,z,'#e8eef0',16);B(K,.7,.14,1.0,0,.55,z,'#4fb0c6');B(K,.62,.12,.7,0,.82,z+.75,'#4fb0c6');K.L.push({g:new THREE.BoxGeometry(.62,.12,.7),m:TR(0,.85,z-.75,-.35,0,0),c:C('#4fb0c6')});solid(K,-.4,.4,z-1.1,z+1.1,1);
  CY(K,.04,.04,1.6,1.0,1.4,z+.9,'#d9d9d9',8);B(K,.04,.04,1.2,.5,2.2,z+.4,'#d9d9d9');B(K,.4,.12,.2,.0,2.1,z-.1,'#e8eef0');glowBox(K,.3,.02,.14,0,2.03,z-.1,'#ffffff');
  B(K,.6,.04,.4,-.9,1.0,z+.2,'#f4f4f4');CY(K,.04,.04,.9,-.9,.5,z+.2,'#9aa1a7',6);SB(K,3,.9,.6,0,.45,D-.35,'#ffffff');B(K,3.1,.04,.7,0,.92,D-.35,'#cfe3e8');B(K,3,.7,.35,0,2.1,D-.25,'#f4f8f8');
  glowBox(K,.8,.6,.04,-2.8,1.8,D-.15,'#e8f4ff');person(K,.9,z-.3,-P2);person(K,0,z,Math.PI,true);
  for(const x of[-2,2])for(const z_ of[2,4.5,8,10])lamp(K,x,H-.01,z_);K.lights=[[0,H-.4,3],[0,H-.4,8.4]]}
function pharm(K,R,sh){const W=10,D=13,H=3.6;room(K,sh,W,D,H,{floor:TX.terr,rep:3,fcol:'#f4f4f2',wc:'#f7f7f5',ceil:'#f2f2f0'});const PP=['#ffffff','#f9a8d4','#93c5fd','#fde68a','#d1131f','#a7f3d0','#e5e7eb','#c4b5fd'];
  for(const x of[-2.4,0,2.4])for(const s of[-1,1])shelves(K,R,x+s*.24,6.2,4.6,s>0?P2:-P2,{lv:5,d:.42,h:1.7,pal:PP});
  for(let k=0;k<3;k++)shelves(K,R,-W/2+.3,3+k*2.4,2.3,P2,{lv:6,d:.35,h:2.2,pal:PP});glowBox(K,.04,.08,7.2,-W/2+.12,2.35,5.4,'#ffffff');
  SB(K,4,1.05,.8,1.5,.525,D-1.6,'#ffffff');B(K,4.1,.05,.9,1.5,1.07,D-1.6,sh.fg);for(let k=0;k<3;k++)shelves(K,R,.2+k*1.3,D-.3,1.25,Math.PI,{lv:6,d:.3,h:2.3,pal:['#ffffff','#e5e7eb','#bfdbfe']});
  glowBox(K,.5,.5,.06,-1.4,2.6,D-.15,'#16a34a');sign(K,'מרשמים',sh.fg,'#ffffff',1.4,.4,1.5,2.7,D-1.25,Math.PI);till(K,1.0,1.09,D-1.6,Math.PI);till(K,2.2,1.09,D-1.6,Math.PI);person(K,1.0,D-1.0,Math.PI);person(K,2.2,D-1.0,Math.PI);
  SB(K,1.8,.95,.7,3.6,.475,1.6,sh.fg);till(K,3.6,.97,1.6,-P2);person(K,4.3,1.6,-P2);walkNPC(K,-1.2,3,-1.2,9);walkNPC(K,1.2,3,1.2,9);person(K,1.5,D-2.4,0);
  for(const x of[-3,0,3])for(const z of[2.5,6,9.5])lamp(K,x,H-.01,z)}
function gym(K,R,sh){const W=16,D=20,H=4.6;room(K,sh,W,D,H,{floor:TX.carpet,rep:1,fcol:'#3a3d40',wc:'#e8e8e6',ceil:'#232528',noWin:true});for(const s of[-1,1])win(K,'z0',0,s*4.5,1.7,5.5,2.6);
  B(K,.04,2.2,D-6,W/2-.12,1.3,D/2+2,'#8fa4ad');B(K,W-.4,.5,.04,0,H-.35,D-.13,sh.fg);
  for(let k=0;k<6;k++){const x=-6+k*1.6,z=4.2;B(K,.8,.25,1.9,x,.12,z,'#1b1b1b');B(K,.6,.03,1.6,x,.26,z,'#333');for(const s of[-1,1])B(K,.05,1.2,.05,x+s*.36,.8,z-.85,'#9aa1a7');B(K,.8,.35,.12,x,1.4,z-.9,'#1b1b1b');B(K,.5,.25,.02,x,1.45,z-.83,'#3a78c2',K.G);solid(K,x-.4,x+.4,z-1,z+1,1.5);if(k%2==0)person(K,x,z,PI);}
  for(let k=0;k<2;k++){const x=-5+k*3.2,z=10;for(const s of[-1,1])B(K,.1,2.4,.1,x+s*.6,1.2,z,'#c6ff00');B(K,1.9,.05,.05,x,1.5,z-.1,'#c0c0c0');for(const s of[-1,1])CY(K,.22,.22,.05,x+s*.85,1.5,z-.1,'#111',14);B(K,1.6,.04,1.6,x,.02,z,'#2b2b2b');solid(K,x-.7,x+.7,z-.2,z+.2,2.4)}
  B(K,3.6,.7,.5,4,.35,D-1,'#2b2e31');for(let k=0;k<10;k++)for(const y of[.45,.82])CY(K,.07,.07,.32,2.4+k*.35,y,D-1,'#1b1b1b',10);solid(K,2.2,5.8,D-1.3,D-.7,1);
  for(let k=0;k<3;k++){const x=2.5+k*1.6,z=8.5;B(K,.7,.35,2.3,x,.18,z,'#d8d2c8');B(K,.6,.1,.6,x,.4,z-.3,'#1b1b1b');B(K,.6,.04,.04,x,.9,z+1.05,'#9aa1a7');solid(K,x-.35,x+.35,z-1.15,z+1.15,.45)}
  sign(K,'בר רפורמר · פילאטיס · יוגה','#0d0d0d',sh.fg,2.8,.4,4,2.6,6.9,0);
  SB(K,3,1.05,.7,-5.5,.525,D-1.3,'#2b2e31');B(K,3.1,.05,.8,-5.5,1.07,D-1.3,sh.fg);B(K,.6,.4,.4,-6.4,1.3,D-1.3,'#c0c4c8');for(const x of[-6.4,-5.2,-4.2])stool(K,x,D-2.3,'#c6ff00');sign(K,'LIFT CAFE · שייקים · קפה','#0d0d0d',sh.fg,2.6,.4,-5.5,2.4,D-.16,Math.PI);person(K,-5.5,D-.7,Math.PI);person(K,-5.2,D-2.3,PI,true);
  walkNPC(K,-6,13,4,15);person(K,-5,10.6,PI);person(K,4.1,8.2,0);for(let x=-6;x<=6;x+=3)for(let z=3;z<=18;z+=5)lamp(K,x,H-.01,z);K.lights=[[0,H-.5,5],[0,H-.5,13],[-5,H-.5,D-2]];K.bright=true}
function laundry(K,R,sh){const W=7,D=10,H=3.3;room(K,sh,W,D,H,{floor:TX.btile,rep:.8,fcol:'#e8eef0',wc:'#f3f7f9',ceil:'#f2f5f6'});
  for(let k=0;k<6;k++){const z=2.2+k*1.05;for(const st of[0,1]){const y=.45+st*.95;B(K,.85,.9,.95,-W/2+.5,y,z,'#f4f6f7');K.L.push({g:new THREE.CylinderGeometry(.3,.3,.05,20),m:TR(-W/2+.95,y+.05,z,0,0,P2),c:C('#9aa1a7')});K.L.push({g:new THREE.CylinderGeometry(.24,.24,.06,20),m:TR(-W/2+.96,y+.05,z,0,0,P2),c:C('#2b3a44')});glowBox(K,.02,.06,.16,-W/2+.94,y+.38,z+.25,'#68e06f')}solid(K,-W/2,-W/2+.95,z-.5,z+.5,1.9)}
  sqtable(K,1.8,4.5,1.2,2.4,'#e8e4da');for(let i=0;i<6;i++)B(K,.4,.08,.35,1.6+(i%2)*.4,.8+Math.floor(i/2)*.08,3.8+i*.25,pk(R,PC));
  B(K,1.6,.45,.45,W/2-.5,.23,7.6,'#3d4b5c');for(let k=0;k<2;k++)person(K,W/2-.5,7.3+k*.6,-P2,true);
  SB(K,2,1.0,.7,1.2,.5,D-1,'#ffffff');till(K,1.5,1.02,D-1,Math.PI);person(K,1.2,D-.4,Math.PI);for(let k=0;k<8;k++)B(K,.5,1.2,.05,W/2-.4,1.6,4.4+k*.3,pk(R,['#1d3557','#e5e7eb','#9ca3af','#111']));B(K,.04,.04,2.6,W/2-.4,2.25,5.45,'#9aa1a7');solid(K,W/2-.7,W/2,4.2,6.8,2.3);
  for(const x of[-1.5,1.5])for(const z of[2.5,5.5,8.5])lamp(K,x,H-.01,z);person(K,-1,3,PI)}
/*@include src/eshops2.js*/
function ESHOP(K,R,D){const sh=D.sh||{cat:'office',name:D.name||'חנות',bg:'#333',fg:'#fff'};
  const f={pizza,cafe,rest,fish,deli,fashion,barber,bank,office,florist,super:superm,cinema,books,clinic,pharm,gym,laundry,bakery,grill,bar,photo}[sh.cat]||office;f(K,R,sh)}
return ESHOP})();
