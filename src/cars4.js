/* ---------- v78: more family cars (the cars you actually see on Israeli streets) ----------
   Each is a scaled copy of a parent profile (sedan / hatch / suv / minivan / wagon) with its own length, height, width, wheels and handling:
   compact sedan, family hatch, liftback hybrid, small crossover, crossover, 7-seat SUV, compact MPV, family estate, city car 5-door, small van.
   Traffic and parking now mostly use them (and the procedural sedan/hatch/suv/wagon/minivan); race and open-wheel cars stay on the showcase. */
const CAR4=(()=>{
  const sc=(P,kz,ky)=>P.map(([z,y])=>[z*kz,y*ky]);
  function fam(id,base,o){const B=CT[base],kz=o.L/B.L,ky=o.H/B.roof[1];
    CT[id]=Object.assign({},B,{like:B.like||base,n:o.n,L:o.L,W:o.W,wb:o.wb,wr:o.wr||B.wr,tw:o.tw||B.tw,rim:o.rim||B.rim,max:o.max||B.max,acc:o.acc||B.acc,
      grip:B.grip,m:o.m||B.m,hp:B.hp,seat:(B.seat||0)*kz,low:sc(B.low,kz,ky),cab:sc(B.cab,kz,ky),roof:[B.roof[0]*kz,o.H,B.roof[2]*kz],fam:1,
      hl:B.hl&&B.hl*ky,gy:B.gy&&B.gy*ky,pf:B.pf&&B.pf*ky,ty:B.ty&&B.ty*ky,pr:B.pr&&B.pr*ky,cal:undefined});
    if(o.cab0!==undefined){const c=CT[id].cab;c[1]=[c[1][0]+o.cab0,c[1][1]]}}
  fam('f_corolla','sedan',{n:'אורן',L:4.63,W:1.78,H:1.44,wb:2.70,wr:.32,rim:'twin5',max:40});
  fam('f_i30','hatch',{n:'תאנה',L:4.34,W:1.80,H:1.46,wb:2.65,wr:.33,rim:'ten',max:39});
  fam('f_prius','sedan',{n:'זית היברידית',L:4.60,W:1.78,H:1.43,wb:2.75,wr:.32,rim:'ten',max:40,cab0:-.25});
  fam('f_cross','suv',{n:'רימון קרוסאובר',L:4.37,W:1.80,H:1.58,wb:2.64,wr:.34,max:38});
  fam('f_tucson','suv',{n:'ארז',L:4.55,W:1.87,H:1.66,wb:2.76,wr:.36,max:39});
  fam('f_7seat','suv',{n:'אלון 7 מקומות',L:4.75,W:1.86,H:1.72,wb:2.85,wr:.36,rim:'six',max:37,m:1.55});
  fam('f_mpv','minivan',{n:'שקד',L:4.52,W:1.82,H:1.68,wb:2.79,wr:.33,max:37});
  fam('f_octavia','wagon',{n:'דקל סטיישן',L:4.69,W:1.83,H:1.47,wb:2.69,wr:.33,max:41});
  fam('f_city5','hatch',{n:'פרפר',L:4.05,W:1.72,H:1.48,wb:2.58,wr:.31,rim:'six',max:36});
  fam('f_caddy','minivan',{n:'מחסן קטן',L:4.50,W:1.79,H:1.82,wb:2.75,wr:.33,rim:'steel',max:34});
  const FAM=['f_corolla','f_corolla','f_i30','f_i30','f_prius','f_cross','f_cross','f_tucson','f_tucson','f_7seat','f_mpv','f_octavia','f_city5','f_city5','f_caddy'];
  // family-car colours: mostly white / silver / grey / black, like the street
  const COL=['#f4f5f6','#f4f5f6','#eef0f1','#b9bdc1','#a7abaf','#6d7276','#4a4f54','#1c1e21','#1c1e21','#7c1f1f','#1f3a66','#7a8a96','#d7d2c4'];
  const pickF=()=>FAM[Math.random()*FAM.length|0];
  if(window.__MT0==='1')return{FAM,COL,pickF};   // iOS memory diet (v75): no extra car types
  const tp=trafficPick,pp=parkPick;
  const ROAD={sedan:1,hatch:1,mini:1,suv:1,wagon:1,ev:1,minivan:1};
  trafficPick=function(){const t=tp();return (ROAD[t]||String(t).indexOf('r_')===0)&&Math.random()<.5?pickF():t};
  parkPick=function(e){const t=pp(e);return (ROAD[t]||String(t).indexOf('r_')===0)&&Math.random()<.55?pickF():t};
  return{FAM,COL,pickF}})();
window.__CAR4=CAR4;
