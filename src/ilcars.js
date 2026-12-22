/* ---------- v104/v137: the cars of Israeli streets (tools/models/ilcars2.py -> www/models/car_il_*.glb, CC0) ----------
   Seven generic modern bodies at (slightly wide) real sizes: city hatch, family hatch, sedan, electric fastback, crossover, small van,
   double-cab pickup. Each body is one smooth surface; glass, lamps, grille, shut lines and cladding are cut out of it, so nothing
   overlaps. Near the camera the real body is drawn; further away the procedural body of the same size (LOD).
   Most civilian traffic and parked cars become one of these, in street colours (white/silver/grey/black). */
const ILC=(()=>{
  if(window.__ULTRA)return null;   // ultra: keep the procedural cars. v137: iPhone/iPad get them too (no textures, ~1.2 MB each)
  const L=[['car_il_city','עירונית קטנה','mini',22],['car_il_hatch','האצ׳בק משפחתית','hatch',24],['car_il_sedan','סדאן משפחתית','sedan',18],
    ['car_il_ev','חשמלית','ev',14],['car_il_suv','קרוסאובר','suv',24],['car_il_van','מסחרית קטנה','van',7],['car_il_pickup','טנדר דאבל קבינה','pickup',5]];
  const IDS=[],W8=[],MAP={};
  const sc=(P,zlo,zhi,Lp,k)=>P.map(([z,y])=>[zlo+(z+Lp/2)/Lp*(zhi-zlo),y*k]);
  for(const[k,n,like,w]of L){const D=CAR3D[k],P=CT[like];if(!D||!P)continue;
    const id='il_'+k.slice(7),bb=D.bb,zlo=bb[2],zhi=bb[5],Lp=P.L,k2=D.H/P.roof[1];
    const tw=Math.max(.17,Math.min(.3,D.tw));
    CT[id]={like,n,L:D.L,W:D.W,max:like==='van'||like==='pickup'?38:42,acc:like==='mini'?9:10.5,grip:8.3,m:like==='pickup'?1.6:like==='suv'?1.4:1.2,hp:like==='pickup'?130:100,
      wr:Math.max(.24,Math.min(.42,D.wr)),wb:D.wb,tw,rim:P.rim||'ten',seat:Math.max(-.6,Math.min(.4,D.eye[2]+.08)),
      low:sc(P.low,zlo,zhi,Lp,k2),cab:sc(P.cab,zlo,zhi,Lp,k2),roof:[D.eye[2]-.15,Math.max(.9,D.H),P.roof[2]*D.L/Lp],real:k,cls:'s'};
    MAP[id]=[k];IDS.push(id);W8.push(w)}
  if(!IDS.length)return null;
  const TOT=W8.reduce((a,b)=>a+b,0);
  function rnd(){let r=Math.random()*TOT;for(let i=0;i<IDS.length;i++){r-=W8[i];if(r<=0)return IDS[i]}return IDS[0]}
  // street colours (Israeli registrations: white leads, then grey/silver and black; a few blue, red, beige)
  const COL=['#f3f4f2','#f3f4f2','#f3f4f2','#eceeec','#f6f6f3','#c3c7ca','#b2b6ba','#a5a9ad','#8c9196','#6b7075','#555a5f','#3f4448','#1b1d20','#1b1d20','#121315',
    '#24324d','#2e4a73','#7d1a1d','#a32a25','#cfc6b0','#7a8a95','#34383c'];
  let cf=0;const fixCols=()=>{if(cf)return;cf=1;try{carCols.splice(0,carCols.length,...COL)}catch(e){cf=0}};   // carCols is declared later in the page
  const SH=window.__LITE?.8:.86;   // share of the civilian street cars that become one of these
  const NOT={police:1,police2:1,bus:1,truck:1,taxi:1,swat:1,van:0};
  const sw=t=>!NOT[t]&&!(CT[t]&&(CT[t].cop||CT[t].custom))&&(String(t).indexOf('f_')===0||String(t).indexOf('r_')===0||{sedan:1,hatch:1,mini:1,suv:1,wagon:1,ev:1,minivan:1,van:1,pickup:1,jeep:1}[t]);
  const tp=trafficPick,pp=parkPick;
  trafficPick=function(){fixCols();const t=tp();if(!sw(t))return t;const D=String(t).indexOf('r_')===0&&CT[t]&&CT[t].cls!=='s';return !D&&Math.random()<SH?rnd():t};
  parkPick=function(e){fixCols();const t=pp(e);return sw(t)&&Math.random()<SH+.08?rnd():t};
  return{IDS,MAP,rnd,COL}})();
window.__ILC=ILC;
/* v137: every other car stands a little wider too (the real models are fitted to the track, so they widen with it) */
for(const id in CT){const t=CT[id];if(id.indexOf('il_')===0||id==='bus'||id==='truck'||id==='swat'||t.custom||t.geo)continue;t.W=Math.round(t.W*1.05*1000)/1000}
