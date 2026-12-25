/* ---------- v104/v137: the cars of Israeli streets (tools/models/ilcars2.py -> www/models/car_il_*.glb, CC0) ----------
   Seven generic modern bodies at (slightly wide) real sizes: city hatch, family hatch, sedan, electric fastback, crossover, small van,
   double-cab pickup. Each body is one smooth surface; glass, lamps, grille, shut lines and cladding are cut out of it, so nothing
   overlaps. Near the camera the real body is drawn; further away the procedural body of the same size (LOD).
   Most civilian traffic and parked cars become one of these, in street colours (white/silver/grey/black). */
const ILC=(()=>{
  if(window.__ULTRA)return null;   // ultra: keep the procedural cars. v137: iPhone/iPad get them too (no textures, ~1.2 MB each)
  const L=[['car_il_city','עירונית קטנה','mini',3],['car_il_hatch','האצ׳בק משפחתית','hatch',4],['car_il_sedan','סדאן משפחתית','sedan',2],
    ['car_il_ev','חשמלית','ev',2],['car_il_suv','קרוסאובר','suv',9],['car_il_van','מסחרית קטנה','van',7],['car_il_pickup','טנדר דאבל קבינה','pickup',5]];
  // v168: real cars from the CARLA simulator (CC BY 4.0, tools/models/carla) with neutral names; the last number scales a model that is too big in the source
  L.push(['car_c_mini','קופר','mini',9,.87],['car_c_micra','עירונית עגולה','mini',15],['car_c_c3','קטנה גבוהה','hatch',15],['car_c_leon','האצ׳בק ספורטיבית','hatch',16],['car_c_prius','היברידית','sedan',5],['car_c_tesla','חשמלית ארוכת טווח','ev',15],
    ['car_c_mkz','סדאן מנהלים','sedan',15],['car_c_ccc','קופה יוקרתית','sedan',9],['car_c_charger','סדאן שרירים','sedan',6],['car_c_patrol','רכב שטח 7 מקומות','suv',11,.93],['car_c_pat0','ג׳יפ טיולים','suv',7],['car_c_jeep','ג׳יפ פתוח','jeep',4],['car_c_sprinter','מסחרית גדולה','van',6],['car_c_t2','קרוואן קלאסי','van',1.5],
    ['car_c_amb','אמבולנס','van',2,.94],['car_c_fire','כבאית','van',1]);
  const IDS=[],W8=[],MAP={},PK=[];
  const sc=(P,zlo,zhi,Lp,k)=>P.map(([z,y])=>[zlo+(z+Lp/2)/Lp*(zhi-zlo),y*k]);
  // size and far-away body of a car type from its real model
  const HV={van:1.9,pickup:1.6,suv:1.4},CA=k=>k.indexOf('car_c_')===0;
  function body(k,like,q){const D=CAR3D[k],P=CT[like];if(!D||!P)return null;q=q||1;const bb=D.bb.map(v=>v*q),zlo=bb[2],zhi=bb[5],L_=D.L*q,H=D.H*q,Lp=P.L,k2=H/P.roof[1],tw=Math.max(.17,Math.min(.36,D.tw*q));
    return{L:L_,W:CA(k)?Math.min(D.W*q,(D.tr*2+D.tw)*q+.1):D.W,wr:Math.max(.24,Math.min(.56,D.wr*q)),wb:D.wb*q,tw,seat:Math.max(-.6,Math.min(2.8,D.eye[2]*q+.08)),low:sc(P.low,zlo,zhi,Lp,k2),cab:sc(P.cab,zlo,zhi,Lp,k2),roof:[D.eye[2]*q-.15,Math.max(.9,H),P.roof[2]*L_/Lp]}}
  L.forEach(([k,n,like,w,q],i)=>{const B=body(k,like,q);if(!B)return;const P=CT[like],id=k.slice(4),big=k==='car_c_fire',sv=k==='car_c_amb'||big;
    CT[id]=Object.assign({like,n,max:big?28:sv?42:k==='car_c_charger'?56:k==='car_c_ccc'?52:k==='car_c_tesla'?52:like==='van'||like==='pickup'?38:42,acc:big?6:k==='car_c_charger'||k==='car_c_tesla'?14:k==='car_c_ccc'?12.5:like==='mini'?9:10.5,grip:big?6.8:8.3,m:big?4.5:HV[like]||1.2,hp:big?320:like==='pickup'?130:100,rim:P.rim||'ten',real:k,cls:'s'},B);
    if(k==='car_c_amb')CT[id].col='#f2f2f0';if(big)CT[id].col='#b0120e';if(k==='car_c_t2')CT[id].cols=['#4f93a8','#b5452c','#7f9a52','#d8a53a'];
    MAP[id]=[k];IDS.push(id);W8.push(w);PK.push(sv?0:1)});
  if(!IDS.length)return null;
  // v168: every other type of the game gets a real model with its own cabin too (before: the plain body with one borrowed cabin for all)
  const TW={suv:'c_patrol',wagon:'c_mkz',ev:'c_tesla',minivan:'il_van',van:'c_sprinter',pickup:'il_pickup',jeep:'c_jeep',taxi:'c_mkz',swat:'c_sprinter',police:'c_cop',police2:'c_copsuv',f_corolla:'c_mkz',f_i30:'c_leon',f_prius:'c_prius',f_cross:'c_pat0',f_tucson:'il_suv',f_7seat:'c_patrol',f_mpv:'il_van',f_octavia:'c_mkz',f_city5:'c_micra',f_caddy:'il_van'};
  for(const id in TW){const k='car_'+TW[id],T=CT[id];if(!T||!CAR3D[k])continue;const B=body(k,T.like||T.base||id,/patrol|copsuv/.test(k)?.93:1);if(!B)continue;Object.assign(T,B);MAP[id]=[k]}
  // only some of the kinds are on the road at a time, one is swapped every minute and a half: every kind turns up, and the memory stays that of a few (RCAR.evict)
  const NA=window.__LITE?8:15,ACT=[],draw=()=>{let t=0;const o=IDS.map((id,i)=>i).filter(i=>ACT.indexOf(i)<0);for(const i of o)t+=W8[i];let r=Math.random()*t;for(const i of o){r-=W8[i];if(r<=0)return i}return o[0]};
  let sw_=0;const act=()=>{while(ACT.length<Math.min(NA,IDS.length))ACT.push(draw());const n=performance.now();if(n-sw_>90000){if(sw_){const i=draw();ACT.shift();ACT.push(i)}sw_=n}return ACT};
  function rnd(pk){const A=act().filter(i=>!pk||PK[i]);let t=0;for(const i of A)t+=W8[i];let r=Math.random()*t;for(const i of A){r-=W8[i];if(r<=0)return IDS[i]}return IDS[0]}
  // street colours (Israeli registrations: white leads, then grey/silver and black; a few blue, red, beige)
  const COL=['#f3f4f2','#f3f4f2','#f3f4f2','#eceeec','#f6f6f3','#c3c7ca','#b2b6ba','#a5a9ad','#8c9196','#6b7075','#555a5f','#3f4448','#1b1d20','#1b1d20','#121315',
    '#24324d','#2e4a73','#7d1a1d','#a32a25','#cfc6b0','#7a8a95','#34383c'];
  let cf=0;const fixCols=()=>{if(cf)return;cf=1;try{carCols.splice(0,carCols.length,...COL)}catch(e){cf=0}};   // carCols is declared later in the page
  const SH=window.__LITE?.94:.96;   // share of the civilian street cars that become one of these
  const NOT={police:1,police2:1,bus:1,truck:1,taxi:1,swat:1,van:0};
  const sw=t=>!NOT[t]&&!(CT[t]&&(CT[t].cop||CT[t].custom))&&(String(t).indexOf('f_')===0||String(t).indexOf('r_')===0||{sedan:1,hatch:1,mini:1,suv:1,wagon:1,ev:1,minivan:1,van:1,pickup:1,jeep:1}[t]);
  const tp=trafficPick,pp=parkPick;
  trafficPick=function(){fixCols();const t=tp();if(!sw(t))return t;const D=String(t).indexOf('r_')===0&&CT[t]&&CT[t].cls!=='s';return !D&&Math.random()<SH?rnd():t};
  parkPick=function(e){fixCols();const t=pp(e);return sw(t)&&Math.random()<SH+.08?rnd(1):t};
  return{IDS,MAP,rnd,COL,ACT,CORE:['car_c_leon','car_c_micra','car_c_c3','car_c_mkz','car_c_tesla','car_il_suv']}})();
window.__ILC=ILC;
/* v137: every other car stands a little wider too (the real models are fitted to the track, so they widen with it) */
for(const id in CT){const t=CT[id];if(id.indexOf('il_')===0||id.indexOf('c_')===0||t.real||(window.__ILC&&__ILC.MAP[id])||id==='bus'||id==='truck'||id==='swat'||t.custom||t.geo)continue;t.W=Math.round(t.W*1.05*1000)/1000}
