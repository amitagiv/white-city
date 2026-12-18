/* ---------- walk-in shops ---------- */
const KINDS={
  kiosk:{n:'קיוסק 24',cat:'store',sg:'#1d6f86',wall:'#dfe9ea',cash:[160,320],items:[['שתייה קרה','soda',8,12],['חטיף','bar',6,8]]},
  grocery:{n:'מכולת שושי',cat:'store',sg:'#2f7d4a',wall:'#eef0dc',cash:[220,420],items:[['שתייה קרה','soda',7,12],['כריך','sand',18,25]]},
  pharm:{n:'בית מרקחת',cat:'store',sg:'#e8f2ee',fg:'#1f8a5a',wall:'#f2f6f4',cash:[260,480],items:[['ערכת עזרה ראשונה','heal',80,100]]},
  electro:{n:'אלקטרו לייט',cat:'store',sg:'#22303c',wall:'#e2e6ea',cash:[420,800],items:[]},
  jewel:{n:'תכשיטי לבנה',cat:'store',sg:'#3a2440',fg:'#f2cf7a',wall:'#efe4d4',cash:[1200,2200],stars:3,items:[]},
  falafel:{n:'פלאפל מזל',cat:'food',sg:'#c8502c',wall:'#f7e6c4',cash:[120,260],items:[['פלאפל בפיתה','pita',22,35],['חומוס עם פיתה','bowl',30,45],['לימונדה','soda',10,12]]},
  pizza:{n:'פיצה הרציף',cat:'food',sg:'#a82a22',wall:'#f3ddc8',cash:[140,280],items:[['משולש פיצה','pizza',18,30],['פיצה משפחתית','pizza',60,100],['שתייה קרה','soda',9,12]]},
  cafe:{n:'קפה נמל',cat:'food',sg:'#5a3a24',wall:'#ead9c0',cash:[140,300],items:[['הפוך גדול','cup',15,18],['קרואסון','bar',16,22],['כריך טוסט','sand',32,45]]},
  ice:{n:'גלידה גל',cat:'food',sg:'#e58aa6',wall:'#f7e8ee',cash:[110,220],items:[['גלידה בגביע','cone',16,22],['גלידה ענקית','cone',28,40]]},
  burger:{n:'בורגר החוף',cat:'food',sg:'#d89a2a',fg:'#2a1a10',wall:'#f0dfc2',cash:[160,320],items:[['המבורגר','burger',38,50],['ארוחה כפולה','burger',70,100],['שייק','cup',20,20]]},
  gun:{n:'הכול בכלים',cat:'gun',sg:'#4b2f7a',wall:'#cfc6b6',cash:[500,900],stars:3,items:[]},
  clothes:{n:'בגדי הטיילת',cat:'wear',sg:'#c2527a',wall:'#f1e6e6',cash:[240,460],items:[]}
};
const SHOPDEF=[['kiosk',4,5,-1,1,-1,0],['falafel',3,5,1,-1,0,-1],['cafe',0,4,-1,-1,-1,0],['pizza',6,3,-1,1,0,1],['ice',0,2,-1,1,-1,0],['kiosk',6,1,1,1,1,0],['grocery',2,4,1,1,0,1],['jewel',3,2,1,1,1,0],['pharm',1,2,1,-1,0,-1],['electro',5,0,-1,1,0,1],['gun',2,3,1,1,1,0],['gun',5,5,1,1,1,0],['burger',6,6,1,-1,0,-1],['clothes',3,1,1,1,1,0]];
const SHOPS=[],shopAt={};SHOPDEF.forEach(([k,i,j,qx,qz,nx,nz])=>{(shopAt[i+','+j]=shopAt[i+','+j]||{})[qx+','+qz]={k,n:[nx,nz]}});
// shop signs (2 columns) and interior atlas
const KL=Object.keys(KINDS),shopSignTex=tex(1024,1024,g=>{KL.forEach((k,q)=>{const K=KINDS[k],x=(q%2)*512,y=Math.floor(q/2)*128;g.fillStyle=K.sg;g.fillRect(x,y,512,128);g.strokeStyle=K.fg||'#ffffff';g.globalAlpha=.6;g.lineWidth=5;g.strokeRect(x+10,y+10,492,108);g.globalAlpha=1;g.fillStyle=K.fg||'#fff';g.font='700 92px Karantina, "Arial Narrow", Arial';g.textAlign='center';g.textBaseline='middle';g.direction='rtl';g.fillText(K.n,x+256,y+70,460)})});
const ssUV=k=>{const q=KL.indexOf(k);return[(q%2)/2+.003,1-(Math.floor(q/2)+1)/8+.003,(q%2+1)/2-.003,1-Math.floor(q/2)/8-.003]};
const atlasTex=tex(1024,1024,g=>{
  const shelf=(x,y,w,h,cols,round)=>{g.fillStyle='#8f8a7e';g.fillRect(x,y,w,h);for(let r=0;r<5;r++){const by=y+h*(r+1)/5;g.fillStyle='#4d4a44';g.fillRect(x,by-h/5,w,h/5);for(let px=x+4;px<x+w-14;){const pw=12+sr()*18,ph=h/5*(.5+sr()*.35);g.fillStyle=spick(cols);if(round){g.beginPath();g.ellipse(px+pw/2,by-10-ph/2,pw/2,ph/2,0,0,7);g.fill()}else g.fillRect(px,by-8-ph,pw,ph);g.fillStyle='rgba(255,255,255,.55)';g.fillRect(px+2,by-8-ph*.6,pw-4,ph*.2);px+=pw+3}g.fillStyle='#d8d3c8';g.fillRect(x,by-8,w,8);for(let q=0;q<6;q++){g.fillStyle='#f4d04a';g.fillRect(x+10+q*w/6,by-7,22,6)}}};
  shelf(0,0,512,512,['#d9483b','#2b7f9e','#f2eee2','#e8b23f','#4f8a5f','#b06aa0','#ee8fa0','#1d2f38','#86c5d8']);          // 0 products
  shelf(512,0,256,512,['#f4f7f6','#cfe9de','#e7c7c7','#bcd6ea','#ffffff','#9bd0b4']);                                         // 1 pharmacy
  g.fillStyle='#20262c';g.fillRect(768,0,256,512);for(let r=0;r<3;r++)for(let q=0;q<2;q++){g.fillStyle='#0c0f12';g.fillRect(776+q*124,12+r*166,116,130);const gr=g.createLinearGradient(776+q*124,12+r*166,892+q*124,142+r*166);gr.addColorStop(0,spick(['#2f9ad0','#e8723c','#7a5ad0']));gr.addColorStop(1,spick(['#f2d45a','#3cc4a0','#d04f8a']));g.fillStyle=gr;g.fillRect(782+q*124,18+r*166,104,112);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(782+q*124,18+r*166,50,112)} // 2 tv wall
  const menu=(x,bg,t,l)=>{g.fillStyle=bg;g.fillRect(x,512,256,256);g.strokeStyle='#f3e2b4';g.lineWidth=5;g.strokeRect(x+9,521,238,238);g.fillStyle='#fff3d4';g.textAlign='center';g.direction='rtl';g.font='700 54px Karantina, Arial';g.fillText(t,x+128,576,220);g.font='600 25px Assistant, Arial';l.forEach((q,k)=>{g.textAlign='right';g.fillText(q[0],x+232,622+k*42,160);g.textAlign='left';g.fillText('₪'+q[2],x+24,622+k*42)})};
  ['falafel','pizza','cafe','burger'].forEach((k,q)=>menu(q*256,['#5a2a18','#4a1414','#33221a','#3a2a12'][q],KINDS[k].n,KINDS[k].items)); // 3..6 menus
  menu(0+0,'#5a2a18',KINDS.falafel.n,KINDS.falafel.items);
  g.fillStyle='#8a6b48';g.fillRect(0,768,512,256);for(let y=0;y<9;y++)for(let x=0;x<18;x++){g.fillStyle='rgba(30,18,8,.6)';g.beginPath();g.arc(14+x*28,782+y*28,3,0,7);g.fill()}g.strokeStyle='#5a4128';g.lineWidth=12;g.strokeRect(6,774,500,244); // 7 pegboard
  g.fillStyle='#2a1c30';g.fillRect(512,768,256,256);for(let i=0;i<70;i++){const x=522+sr()*236,y=778+sr()*236;g.fillStyle=spick(['#ffe9a8','#f4c84a','#e8f6ff','#9fe0ff','#ff9fb6']);g.beginPath();g.arc(x,y,2+sr()*4,0,7);g.fill();g.strokeStyle='#f4c84a';g.lineWidth=2;if(sr()<.4){g.beginPath();g.arc(x,y,9,0,7);g.stroke()}} // 8 jewels
  g.fillStyle='#e9dcd6';g.fillRect(768,768,256,256);for(let i=0;i<11;i++){g.fillStyle=spick(['#d9483b','#2b7f9e','#20313a','#e8b23f','#3d6b4f','#8a5aa8','#f2eee2','#ee8fa0']);const x=776+i*22;g.beginPath();g.moveTo(x,800);g.lineTo(x+18,800);g.lineTo(x+20,930+sr()*40);g.lineTo(x-2,930+sr()*40);g.fill()}g.fillStyle='#6b6f72';g.fillRect(772,792,248,6); // 9 clothes
});
const AUV={shelf:[0,.5,.5,1],pharm:[.5,.5,.75,1],tv:[.75,.5,1,1],m_falafel:[0,.25,.25,.5],m_pizza:[.25,.25,.5,.5],m_cafe:[.5,.25,.75,.5],m_burger:[.75,.25,1,.5],m_ice:[.5,.25,.75,.5],peg:[0,0,.5,.25],jewel:[.5,0,.75,.25],cloth:[.75,0,1,.25]};
const GH=4.3,SHW=17;
function shopBuilding(x,z,def,floors,style,tint){
  const k=def.k,K=KINDS[k],n=def.n,r=[n[1],-n[0]],along=n[0]!==0,H=SHW/2,Y=.15;
  const L=(a,b)=>[x+r[0]*a+n[0]*b,z+r[1]*a+n[1]*b];
  const bx=(B,a,y,b,wa,h,db,col,bot)=>{const p=L(a,b);B.box(p[0],Y+y,p[1],along?db:wa,h,along?wa:db,col,bot)};
  const so=(a,b,wa,db,h,y0,gl)=>{const p=L(a,b);return solidBox(p[0],p[1],along?db:wa,along?wa:db,Y+h,y0,gl)};
  const qd=(B,a,y,b,hw,hh,dir,uv,col,dbl)=>{const p=L(a,b),N=dir==='n'?n:dir==='b'?[-n[0],-n[1]]:dir==='r'?r:[-r[0],-r[1]],R=[N[1],-N[0]];B[dbl?'quad2':'quad']([p[0],Y+y,p[1]],[R[0]*hw,0,R[1]*hw],[0,hh,0],[N[0],0,N[1]],uv,col)};
  const wall=C(K.wall),wT=.3,BB=-2.4; // BB: back wall of the room
  // shell
  {const p=L(0,(-H+BB)/2);const w=SHW,d=BB+H;bFac[style].wall(p[0],Y,p[1],along?d:w,GH,along?w:d,tint,TILE,0,0,true);so(0,(-H+BB)/2,w,d,GH)}
  for(const s of[-1,1]){bx(bPlain,s*(H-wT/2),0,(BB+H)/2,wT,GH,H-BB,tint);so(s*(H-wT/2),(BB+H)/2,wT,H-BB,GH);qd(bInt,s*(H-wT-.01),GH/2,(BB+H)/2,(H-BB)/2,GH/2,s>0?'l':'r',[0,0,1,1],wall);qd(bInt,s*(H-wT-.02),.5,(BB+H)/2,(H-BB)/2,.5,s>0?'l':'r',[0,0,1,1],shade(wall,.6));
    bx(bPlain,s*(H-.5),0,H-wT/2,1,GH,wT,tint);so(s*(H-.5),H-wT/2,1,wT,GH);
    // window bay
    bx(bPlain,s*4.15,0,H-wT/2,5.7,.45,wT,C('#3b474c'));bx(bPlain,s*4.15,.45,H-.2,5.7,.05,.34,C('#6b767a'));
    for(const m of[1.3,4.15,7])bx(bPlain,s*m,0,H-wT/2,.14,3.35,wT*.8,C('#2d373b'));
    qd(bGlass,s*4.15,1.9,H-.12,2.85,1.45,'n',[0,0,1,1],WHITE);so(s*4.15,H-wT/2,5.7,wT,3.35,0,true);so(s*4.15,H-wT/2,5.7,wT,.5)}
  bx(bPlain,0,3.35,H-wT/2,SHW,GH-3.35,wT,C('#39444a'));so(0,H-wT/2,SHW,wT,GH,Y+3.35);
  bx(bPlain,0,3.4,H+.12,7.4,.86,.16,C('#1c2529'));qd(bShopSign,0,3.83,H+.215,3.55,.4,'n',ssUV(k),WHITE);
  const a=C(K.sg);for(const s of[-1,1])for(let q=0;q<8;q++){const p=L(s*4.15+(q-3.5)*.71,H+.62);bPlain.quad2([p[0],Y+3.12,p[1]],[r[0]*.355,0,r[1]*.355],[-n[0]*.6,.24,-n[1]*.6],[n[0]*.3,.95,n[1]*.3],[0,0,1,1],q%2?a:C('#f5f1e6'))}
  // floor, ceiling, back wall
  {const p=L(0,(BB+H)/2),w=along?H-BB:SHW-.6,d=along?SHW-.6:H-BB;(K.cat==='food'||K.cat==='wear'||K.cat==='gun'?bWood:bTile).top(p[0],Y+.012,p[1],w,d,k==='gun'?C('#9a8468'):WHITE,K.cat==='store'?2.4:3);
    bInt.quad([p[0],Y+GH-.16,p[1]],[w/2,0,0],[0,0,d/2],[0,-1,0],[0,0,1,1],C('#f4f2ea'));so(0,(BB+H)/2,SHW,H-BB,GH,Y+GH-.16);
    for(const u of[-4.6,0,4.6])for(const v of[0,4.6]){const q=L(u,v);bLum.quad([q[0],Y+GH-.18,q[1]],[.75,0,0],[0,0,.75],[0,-1,0],[0,0,1,1],C('#fff3da'))}}
  qd(bInt,0,GH/2,BB+.01,H-.3,GH/2,'n',[0,0,1,1],shade(wall,.94));
  // counter
  const cw=6.4;bx(bInt,0,0,-.25,cw,1.02,.75,C(K.cat==='food'?'#a5713f':K.cat==='gun'?'#4a3524':'#d6d2c6'));bx(bInt,0,1.02,-.25,cw+.2,.07,.95,C(K.cat==='gun'?'#2a2018':'#f0ece2'));bx(bInt,0,.2,.135,cw-.4,.55,.02,a);so(0,-.25,cw+.2,.95,1.15);
  bx(bInt,-1.6,1.09,-.25,.5,.3,.42,C('#2a3136'));bx(bInt,-1.6,1.39,-.15,.42,.26,.06,C('#1c2226'));qd(bLum,-1.6,1.52,-.115,.17,.1,'n',[0,0,1,1],C('#58d6c0'));
  const seats=[],wallQ=(aa,y,hw,hh,uv)=>qd(bAtlas,aa,y,BB+.05,hw,hh,'n',uv,WHITE);
  const sideShelf=(s,b,hw,uv)=>{bx(bInt,s*(H-.62),0,b,.6,2.3,hw*2,C('#e4e0d4'));qd(bAtlas,s*(H-.93),1.15,b,hw,1.1,s>0?'l':'r',uv,WHITE);so(s*(H-.62),b,.6,hw*2,2.3)};
  const gondola=(aa,b,hw,uv)=>{bx(bInt,aa,0,b,.8,1.5,hw*2,C('#e4e0d4'));qd(bAtlas,aa+.41,.78,b,hw,.7,'r',uv,WHITE);qd(bAtlas,aa-.41,.78,b,hw,.7,'l',uv,WHITE);so(aa,b,.8,hw*2,1.5)};
  if(K.cat==='store'&&k!=='jewel'){
    const uv=k==='pharm'?AUV.pharm:k==='electro'?AUV.tv:AUV.shelf;for(const s of[-1,1]){sideShelf(s,1.6,2.2,uv);sideShelf(s,6,1.9,uv);gondola(s*4.1,4,1.6,uv)}wallQ(0,2.1,4.6,1.5,uv);
    if(k==='kiosk'||k==='grocery')for(const s of[-1,1]){bx(bInt,s*6.2,0,BB+.5,2.6,2.4,.8,C('#c9d4d8'));qd(bLum,s*6.2,1.3,BB+.92,1.15,.95,'n',[0,0,1,1],C('#bfe6f2'));qd(bAtlas,s*6.2,1.3,BB+.93,1.1,.9,'n',AUV.shelf,WHITE);so(s*6.2,BB+.5,2.6,.8,2.4)}
  }else if(k==='jewel'){
    for(const s of[-1,1])for(const b of[1.6,5.2]){bx(bInt,s*5.6,0,b,1.1,.8,2.6,C('#4a2f3c'));qd(bAtlas,s*5.6,.0,b,.1,.1,'n',AUV.jewel,WHITE);const p=L(s*5.6,b);bAtlas.top(p[0],Y+.83,p[1],along?2.5:1,along?1:2.5,WHITE,1);{const u=bAtlas.u,o=u.length-8,J=AUV.jewel;u[o]=J[0];u[o+1]=J[1];u[o+2]=J[2];u[o+3]=J[1];u[o+4]=J[2];u[o+5]=J[3];u[o+6]=J[0];u[o+7]=J[3]}bx(bGlass,s*5.6,.82,b,1.1,.45,2.6,WHITE);so(s*5.6,b,1.1,2.6,1.3)}
    wallQ(0,2.1,3.6,1.2,AUV.jewel);
  }else if(K.cat==='food'){
    wallQ(0,2.6,1.7,1.25,AUV['m_'+k]||AUV.shelf);wallQ(4.6,1.6,1.6,1.2,AUV.shelf);
    bx(bInt,-4.2,0,BB+.5,2,1.9,.9,C('#5a6266'));qd(bLum,-4.2,1.1,BB+.96,.7,.25,'n',[0,0,1,1],C(k==='ice'?'#bfe6f2':'#ff9a4a'));so(-4.2,BB+.5,2,.9,1.9);
    if(k==='ice'||k==='cafe'){bx(bGlass,1.6,1.09,-.2,2.4,.5,.6,WHITE);for(let q=0;q<5;q++)bx(bInt,.65+q*.46,1.1,-.2,.36,.14,.4,C(['#f2a6bc','#f6e3b8','#8a5a3a','#a8d8b0','#f2f0ea'][q]))}
    for(const s of[-1,1])for(const b of[2.4,5.6])for(const u of[4.1,6.7]){
      if(u>6&&b>5)continue;bx(bInt,s*u,.02,b,.12,.72,.12,C('#33393c'));bx(bInt,s*u,.74,b,.95,.05,.95,C('#c79a62'));so(s*u,b,.75,.75,.8);
      for(const e of[-1,1]){bx(bInt,s*u,.44,b+e*.85,.44,.05,.44,C(K.sg));bx(bInt,s*u,.49,b+e*1.05,.44,.5,.05,C(K.sg));for(const g of[-.17,.17])bx(bInt,s*u+g,0,b+e*.85,.05,.44,.36,C('#33393c'));const p=L(s*u,b+e*.85);seats.push({x:p[0],z:p[1],h:Math.atan2(-n[0]*e,-n[1]*e)})}
      bx(bInt,s*u+.2,.79,b,.12,.12,.12,C('#e8e4da'))}
  }else if(k==='gun'){
    wallQ(0,2.3,4.8,1.35,AUV.peg);for(const s of[-1,1]){bx(bInt,s*(H-.4),.9,3.4,.1,2.2,6.5,C('#6d4f30'));for(let q=0;q<9;q++)qd(bAtlas,s*(H-.46),2,.6+q*.72,.34,1,s>0?'l':'r',AUV.peg,WHITE);gondola(s*4.2,4,1.5,AUV.shelf)}
    bx(bGlass,0,1.09,-.3,5.6,.28,.5,WHITE);
    bx(bInt,-6.6,0,7,.5,1.2,.5,C('#6b4c2c'));bx(bInt,6.6,0,7,.5,1.2,.5,C('#6b4c2c'));
  }else if(k==='clothes'){
    wallQ(0,2,4.6,1.4,AUV.cloth);for(const s of[-1,1]){qd(bAtlas,s*(H-.4),1.5,3,3,1.2,s>0?'l':'r',AUV.cloth,WHITE);bx(bInt,s*4.2,1.55,3.6,.05,.05,3.2,C('#4a5054'));for(const e of[-1.5,1.5])bx(bInt,s*4.2,0,3.6+e,.05,1.6,.05,C('#4a5054'));for(let q=0;q<9;q++)bx(bInt,s*4.2,.75,2.2+q*.35,.5,.78,.07,C(spick(['#d9483b','#2b7f9e','#20313a','#e8b23f','#3d6b4f','#8a5aa8','#f2eee2'])));so(s*4.2,3.6,.6,3.2,1.5)}
    bx(bInt,6.2,0,.2,1.6,2.3,.06,C('#9fb6bd'));
  }
  for(let q=0;q<2;q++){const p=L((q?1:-1)*7.3,7.2);bushes.push([p[0],Y+.8,p[1],.55]);bx(bInt,(q?1:-1)*7.3,0,7.2,.5,.5,.5,C('#b5654a'))}
  building(x,z,SHW,SHW,floors,style,tint,{base:GH,square:true,face:along?1:0});
  SHOPS.push({k,K,n,r,x,z,L,H,BB,id:SHOPS.length,seats,clerk:L(0,-1.25),ctr:L(0,.95),door:L(0,H+.1),out:L(0,H+1.7),inn:L(0,H-1.7),hc:Math.atan2(n[0],n[1]),open:0,cash:0,t:0,alarm:0,people:[],live:false,
    has:(px,pz,m)=>{const dx=px-x,dz=pz-z,A=dx*r[0]+dz*r[1],B=dx*n[0]+dz*n[1];return Math.abs(A)<H-.2+(m||0)&&B>BB-.1-(m||0)&&B<H-.15+(m||0)},
    loc:(px,pz)=>{const dx=px-x,dz=pz-z;return[dx*r[0]+dz*r[1],dx*n[0]+dz*n[1]]}});
}
