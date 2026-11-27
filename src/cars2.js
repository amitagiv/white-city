/* ---------- more cars: Israeli-street variety (city car, crossover, 4x4, EV fastback, estate, supercar, MPV, muscle, police SUV) ---------- */
// each type borrows the body-generator rules of a parent shape ("like") but has its own profile, size, wheels and handling
Object.assign(CT,{
  mini:{hl:.74,like:'hatch',n:'פיצי',L:3.55,W:1.66,max:31,acc:8.6,grip:8.6,m:.9,hp:85,wr:.3,wb:2.38,seat:-.22,tw:.185,rim:'six',
    low:[[-1.72,.32],[-1.77,.6],[-1.75,.95],[-1.62,1.07],[.62,1.05],[1.25,.95],[1.62,.8],[1.76,.58],[1.73,.32]],cab:[[-1.66,1.04],[-1.36,1.56],[.05,1.58],[.88,1.04]],roof:[-.65,1.56,1.5]},
  suv:{hl:.9,gy:.66,pf:.5,ty:.98,pr:.72,like:'hatch',n:'נמר',L:4.5,W:1.86,max:37,acc:9.6,grip:8,m:1.45,hp:115,wr:.37,wb:2.68,seat:.05,tw:.235,rim:'twin5',
    low:[[-2.2,.42],[-2.26,.72],[-2.24,1.08],[-2.08,1.2],[.95,1.18],[1.75,1.08],[2.12,.92],[2.27,.7],[2.24,.42]],cab:[[-2.12,1.17],[-1.86,1.7],[.25,1.73],[1.25,1.18]],roof:[-.8,1.71,2.0]},
  jeep:{hl:1.0,gy:.8,pf:.56,ty:1.0,pr:.72,like:'hatch',n:'סער 4X4',L:4.3,W:1.9,max:33,acc:9.2,grip:7.8,m:1.6,hp:140,wr:.41,wb:2.5,seat:.15,tw:.27,rim:'steel',
    low:[[-2.1,.5],[-2.16,.8],[-2.15,1.2],[-2.05,1.27],[1.15,1.26],[1.95,1.21],[2.12,1.05],[2.16,.8],[2.12,.5]],cab:[[-2.08,1.25],[-2.0,1.93],[.55,1.95],[1.05,1.26]],roof:[-.72,1.94,2.6]},
  ev:{like:'sedan',n:'ברק חשמלית',L:4.7,W:1.88,max:50,acc:14.5,grip:8.9,m:1.3,hp:100,wr:.35,wb:2.88,seat:-.15,tw:.235,rim:'ten',
    low:[[-2.32,.3],[-2.37,.6],[-2.33,.88],[-2.15,.98],[-1.1,1.0],[1.0,.96],[1.85,.84],[2.25,.66],[2.36,.48],[2.33,.3]],cab:[[-2.0,.98],[-1.05,1.42],[.15,1.44],[1.25,.96]],roof:[-.45,1.43,1.4]},
  wagon:{hl:.75,ty:.86,like:'hatch',n:'שיירה סטיישן',L:4.7,W:1.82,max:39,acc:10,grip:8.2,m:1.3,hp:100,wr:.33,wb:2.69,seat:-.12,tw:.225,rim:'twin5',
    low:[[-2.3,.32],[-2.36,.6],[-2.34,.94],[-2.2,1.04],[.95,1.03],[1.72,.92],[2.15,.78],[2.33,.58],[2.3,.32]],cab:[[-2.25,1.02],[-2.02,1.47],[.25,1.5],[1.2,1.02]],roof:[-.85,1.48,2.3]},
  super:{like:'sport',n:'שד',L:4.55,W:2.02,max:74,acc:20,grip:9.6,m:1.4,hp:90,wr:.36,wb:2.7,seat:-.3,tw:.3,rim:'ten',cal:'#f2c230',
    low:[[-2.22,.24],[-2.28,.5],[-2.26,.86],[-1.95,.92],[-.9,.86],[.9,.74],[1.65,.62],[2.12,.48],[2.28,.34],[2.24,.22]],cab:[[-1.75,.86],[-.75,1.13],[-.05,1.14],[1.05,.74]],roof:[-.4,1.13,.8]},
  minivan:{hl:.86,gy:.64,pf:.48,ty:.96,pr:.68,like:'hatch',n:'משפחתית',L:4.95,W:1.95,max:34,acc:8.6,grip:7.8,m:1.6,hp:115,wr:.35,wb:2.95,seat:.2,tw:.235,rim:'six',
    low:[[-2.42,.36],[-2.48,.68],[-2.46,1.06],[-2.32,1.12],[1.05,1.1],[1.8,.98],[2.3,.8],[2.48,.6],[2.45,.36]],cab:[[-2.38,1.1],[-2.25,1.84],[.6,1.86],[1.6,1.1]],roof:[-.85,1.85,2.8]},
  muscle:{like:'sport',n:'רעם',L:4.85,W:1.95,max:56,acc:15.5,grip:7.8,m:1.6,hp:110,wr:.36,wb:2.85,seat:-.2,tw:.27,rim:'twin5',cal:'#c4161c',
    low:[[-2.38,.3],[-2.43,.6],[-2.42,.9],[-2.2,.98],[-1.2,.99],[1.1,.95],[2.05,.9],[2.38,.8],[2.43,.55],[2.4,.3]],cab:[[-1.75,.98],[-1.1,1.33],[.2,1.35],[1.0,.96]],roof:[-.45,1.34,1.1]},
  police2:{hl:.9,gy:.66,pf:.5,ty:.98,pr:.72,like:'police',cop:true,n:'ניידת שטח',L:4.5,W:1.86,max:44,acc:12.5,grip:8,m:1.5,hp:160,wr:.37,wb:2.68,seat:.05,tw:.235,rim:'steel',col:'#f4f6f8',
    low:[[-2.2,.42],[-2.26,.72],[-2.24,1.08],[-2.08,1.2],[.95,1.18],[1.75,1.08],[2.12,.92],[2.27,.7],[2.24,.42]],cab:[[-2.12,1.17],[-1.86,1.7],[.25,1.73],[1.25,1.18]],roof:[-.8,1.71,2.0]}
});
const CIVIL=['sedan','hatch','mini','suv','jeep','ev','wagon','minivan','pickup','sport','muscle','super'];
// what Israeli streets actually look like: lots of small hatchbacks, crossovers and family cars, a few sporty ones
function trafficPick(){const e=Math.random();return e<.05?'police':e<.08?'police2':e<.13?'bus':e<.18?'truck':e<.25?'taxi':e<.35?'sedan':e<.45?'hatch':e<.53?'mini':e<.63?'suv':e<.69?'wagon':e<.74?'ev':e<.78?'jeep':e<.82?'minivan':e<.86?'van':e<.91?'pickup':e<.95?'sport':e<.98?'muscle':'super'}
function parkPick(e){return e<.2?'sedan':e<.36?'hatch':e<.48?'mini':e<.6?'suv':e<.67?'wagon':e<.73?'ev':e<.77?'jeep':e<.82?'minivan':e<.88?'pickup':e<.92?'van':e<.96?'sport':e<.985?'muscle':'super'}
window.__CT=CT;
