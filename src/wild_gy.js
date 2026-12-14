/* ---------- v59/v60 open land. v59 ארץ הנחלים filled the sea south of Tel Aviv; v60 adds two more regions so the map is land everywhere
   except the western coast (Tel Aviv beach, the carrier, the showcase) and the southern sea (Eilat):
     S  ארץ הנחלים        x -700..1150,  z 720..3540   (two plateaus, three rivers, two waterfalls, a lake)
     N  השרון והכרמל       x -700..1750,  z -2420..-600 (joins the suburbs to Haifa: Sharon plain, רמת מנשה with a waterfall, a lake, the Carmel slope up to Haifa's Carmel plateau)
     E  הרי המזרח          x 880..1750,   z -600..3780  (east of the highways: hills, הר האלונים with a waterfall, down to the southern sea)
   Every region is a 4 m height grid (wildY is a bilinear lookup). Villages (moshavim) are flattened pads with straight streets; paved roads and
   dirt tracks are stamped across regions; farm fields are laid out around every village. ---------- */
const WLG=(()=>{
  const S=4,sm=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x)},sin=Math.sin,cos=Math.cos,hy=Math.hypot,TAU=Math.PI*2;
  const fbm=(x,z)=>sin(x*.0061+z*.0023)*cos(z*.0057-x*.0019)*.55+sin(x*.0133-z*.011+1.7)*.28+sin(x*.031+z*.027+.4)*cos(x*.023-z*.035)*.12+sin(x*.071-z*.063+2.1)*.05;
  const xEast=z=>1690+25*sin(z*.004+.7)+10*sin(z*.017);
  // flat ground next to highway decks and the 12/30 runway pad
  const FLR=HWYR.concat([[215,265,-1010,-395]]);
  const flatF=(x,z)=>{let d=1e9;for(const r of FLR){const dx=Math.max(r[0]-x,0,x-r[1]),dz=Math.max(r[2]-z,0,z-r[3]);const e=hy(dx,dz);if(e<d)d=e}return d>110?1:sm(6,110,d)};
  function mesa(P,x,z){const dx=x-P.x,dz=z-P.z,r=hy(dx,dz),a=Math.atan2(dz,dx),R=P.R*(1+.13*sin(3*a+P.x)+.08*sin(7*a+1));
    let ad=Math.abs(a-P.cd)%TAU;if(ad>Math.PI)ad=TAU-ad;const ew=8+150*sm(.25,1.1,ad);return P.h*sm(R+ew*.5,R-ew*.5,r)}
  function spline(P,step){const o=[];for(let i=0;i<P.length-1;i++){const p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(P.length-1,i+2)],L=hy(p2[0]-p1[0],p2[1]-p1[1]),n=Math.max(1,Math.ceil(L/step));
      for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t,f=(a,b,c,d)=>.5*(2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t2+(-a+3*b-3*c+d)*t3);o.push([f(p0[0],p1[0],p2[0],p3[0]),f(p0[1],p1[1],p2[1],p3[1])])}}
    o.push(P[P.length-1].slice());return o}
  // ---------------------------------------------------------------- region definitions
  const RS=(()=>{const xW=z=>-610+35*sin(z*.0042+1)+14*sin(z*.013),zS=x=>3440+45*sin(x*.0047)+15*sin(x*.019+2),zN=x=>{const zA=805+14*sin(x*.011)-65*sm(300,370,x);return zA+(596-zA)*sm(850,900,x)};
    return{n:'ארץ הנחלים',X0:-700,X1:1150,Z0:720,Z1:3540,out:(x,z)=>Math.max(xW(z)-x,z-zS(x),zN(x)-z),
      PL:[{x:820,z:2850,R:230,h:52,cd:-2.24,n:'רמת הנשרים',b:[30,220,1150]},{x:-260,z:2500,R:150,h:34,cd:-.81,n:'הר העופרים',b:[16,140,620]}],
      LK:{x:330,z:1880,L:5.5,n:'אגם הצבאים',r0:135},
      post:(x,z,h)=>x>930?.15+(h-.15)*sm(1141,930,x)**1.5:h,
      RIV:[{n:'נחל הלבנה',fall:'מפל הנשרים',w0:5.5,w1:15,D:1.05,lk:1,P:[[960,2990],[905,2935],[850,2880],[790,2800],[740,2740],[700,2690],[672,2660],[650,2635],[615,2580],[580,2500],[560,2420],[520,2330],[490,2240],[460,2150],[420,2050],[380,1960],[330,1880],[275,1790],[245,1680],[250,1560],[275,1440],[255,1310],[240,1190],[275,1070],[300,960],[290,860],[285,770]]},
        {n:'נחל העופרים',fall:'מפל העופרים',w0:5,w1:9,D:.95,lk:1,P:[[-330,2600],[-290,2545],[-240,2480],[-195,2430],[-160,2395],[-130,2360],[-80,2300],[-20,2230],[60,2140],[140,2060],[220,1980],[290,1925],[330,1880]]},
        {n:'נחל הדרום',fall:'',w0:5,w1:10,D:.9,P:[[560,3150],[520,3220],[470,3280],[420,3330],[380,3390],[350,3450],[330,3520]]}]}})();
  const RN=(()=>{const xW=z=>-600+30*sin(z*.005)+12*sin(z*.019),zN=x=>{const t=sm(70,150,x)*(1-sm(1040,1110,x));return -2250+20*sin(x*.01)+(-2500+2250-20*sin(x*.01))*t},
      zS=x=>{let z=-800+15*sin(x*.013);z=z+(-742-z)*sm(280,340,x);return z+(-400-z)*sm(880,900,x)};
    return{n:'השרון והכרמל',X0:-700,X1:1750,Z0:-2420,Z1:-600,out:(x,z)=>Math.max(xW(z)-x,x-xEast(z),zN(x)-z,z-zS(x)),
      PL:[{x:150,z:-1700,R:170,h:42,cd:Math.PI,n:'רמת מנשה',b:[14,170,600]}],
      LK:{x:720,z:-1380,L:5,n:'אגם השרון',r0:110},
      extra:(x,z,h)=>h+(99.98-h)*sm(-1950,-2380,z)*sm(100,220,x)*(1-sm(930,1010,x)),   // the Carmel slope rising to Haifa's 100 m plateau
      post:(x,z,h)=>.15+(h-.15)*flatF(x,z)**1.2,
      RIV:[{n:'נחל התנינים',fall:'מפל התנינים',w0:4.5,w1:9,D:.95,P:[[180,-1690],[120,-1695],[60,-1700],[10,-1700],[-30,-1695],[-90,-1680],[-170,-1650],[-260,-1620],[-360,-1590],[-460,-1555],[-560,-1530],[-640,-1520]]},
        {n:'נחל הכרמל',fall:'',w0:4,w1:7,D:.85,lk:1,P:[[940,-2200],[915,-2100],[890,-2000],[872,-1900],[850,-1760],[805,-1620],[765,-1500],[720,-1380]]}]}})();
  const RE=(()=>{const xW=z=>z<730?870:1171,zS=x=>3745+20*sin(x*.011)+8*sin(x*.037);
    return{n:'הרי המזרח',X0:880,X1:1750,Z0:-600,Z1:3780,out:(x,z)=>Math.max(xW(z)-x,x-xEast(z),z-zS(x)),
      PL:[{x:1560,z:2350,R:150,h:50,cd:Math.PI/2,n:'הר האלונים',b:[18,150,650]}],LK:null,
      extra:(x,z,h)=>h+14*sm(1250,1600,x)*(.5+.5*sin(z*.0031+1.2))*sm(-400,200,z),
      post:(x,z,h)=>{let f=flatF(x,z);if(x>930&&x<1142&&z>600)f=Math.min(f,sm(1141,930,x)**1.5);return .15+(h-.15)*f},
      RIV:[{n:'נחל האלונים',fall:'מפל האלונים',w0:4.5,w1:9,D:.95,P:[[1555,2300],[1560,2380],[1565,2460],[1572,2530],[1585,2600],[1605,2700],[1625,2800],[1650,2900],[1675,2980],[1700,3040],[1730,3080]]}]}})();
  // villages (moshavim): o=1 main street along z, o=0 along x; a cross street through the centre
  const VILS=[
    {n:'כפר הנחלים',x:650,z:1250,R:95,o:1},{n:'מושב העופרים',x:-120,z:1300,R:85,o:0},
    {n:'כפר השרון',x:480,z:-1000,R:100,o:1},{n:'עין הכרמל',x:720,z:-1950,R:95,o:0},{n:'מושב הבריכות',x:-250,z:-1150,R:85,o:0},{n:'נווה ההרים',x:1350,z:-1350,R:90,o:1},
    {n:'כפר הגפן',x:1300,z:200,R:95,o:1},{n:'כפר האלונים',x:1450,z:1700,R:100,o:0},{n:'מושב הערבה',x:1450,z:3350,R:90,o:1}];
  // roads: pv 1 = paved two-lane road, 0 = dirt track
  const ROADS=[
    {pv:0,P:[[1141,2002],[1080,2002],[1000,1995],[900,2040],[800,2100],[700,2130],[600,2140],[520,2200],[460,2260],[380,2290],[260,2330],[140,2370],[20,2420],[-80,2450],[-150,2560],[-230,2620],[-262,2585]]},
    {pv:0,P:[[476,728],[476,800],[460,900],[430,1000],[405,1120],[420,1260],[455,1400],[470,1540],[482,1680],[505,1800],[540,1920],[580,2030],[600,2140]]},
    {pv:0,P:[[716,728],[716,800],[740,900],[800,1060],[880,1240],[940,1450],[950,1650],[920,1850],[900,2040]]},
    {pv:0,P:[[900,2040],[960,2200],[1030,2380],[1040,2520],[990,2600],[1010,2680],[985,2780],[930,2860],[860,2850],[790,2770],[735,2700]]},
    {pv:0,P:[[1040,2520],[1062,2700],[1050,2900],[1000,3100],[900,3250],[760,3330],[600,3335],[450,3390],[300,3362],[150,3300],[0,3250],[-150,3150],[-300,3000],[-420,2850],[-470,2650],[-480,2400],[-430,2150],[-380,1900],[-330,1650],[-260,1400],[-180,1150],[-90,950],[-20,820],[0,707]]},
    {pv:0,P:[[-205,1300],[-250,1350],[-262,1400]]},
    {pv:0,P:[[150,-1065],[170,-1250],[190,-1420],[160,-1560]]},
    {pv:0,P:[[-335,-1150],[-450,-1250],[-520,-1500],[-540,-1800],[-520,-2100]]},
    {pv:0,P:[[815,-1950],[870,-1980],[960,-2050],[1000,-2200]]},
    {pv:0,P:[[1550,1700],[1600,1900],[1590,2100],[1565,2230]]},
    {pv:0,P:[[1540,3350],[1610,3150],[1640,2950]]},
    {pv:0,P:[[1395,200],[1500,300],[1600,150],[1620,-200],[1550,-450]]},
    {pv:1,n:'כביש 40',P:[[716,728],[712,800],[690,900],[668,1000],[655,1090],[650,1155]]},
    {pv:1,P:[[650,1345],[640,1450],[600,1560],[550,1680],[520,1760]]},
    {pv:1,P:[[-35,1300],[15,1200],[35,1050],[10,900],[0,780],[0,707]]},
    {pv:1,n:'כביש 4',P:[[476,-730],[478,-800],[480,-900]]},
    {pv:1,n:'כביש 4',P:[[480,-1100],[470,-1250],[480,-1450],[540,-1650],[600,-1800],[625,-1950]]},
    {pv:1,n:'מעלה הכרמל',P:[[720,-2017],[740,-2080],[820,-2130],[720,-2190],[620,-2230],[700,-2290],[600,-2340],[560,-2395]]},
    {pv:1,P:[[-165,-1150],[0,-1120],[150,-1065],[300,-1020],[410,-1000]]},
    {pv:1,P:[[1051,-1500],[950,-1520],[850,-1580],[700,-1610],[545,-1655]]},
    {pv:1,P:[[1082,-1500],[1140,-1480],[1210,-1420],[1287,-1350]]},
    {pv:1,n:'כביש 6',P:[[1350,-1260],[1360,-1050],[1390,-800],[1400,-550],[1380,-300],[1330,-50],[1300,105]]},
    {pv:1,P:[[1300,295],[1280,420],[1235,540],[1182,640]]},
    {pv:1,P:[[1172,2002],[1230,1960],[1300,1850],[1340,1760],[1350,1700]]},
    {pv:1,n:'כביש 6',P:[[1450,1630],[1440,1450],[1400,1100],[1360,800],[1330,500],[1300,295]]},
    {pv:1,n:'כביש 553',P:[[1330,500],[1420,528],[1520,558],[1604,578]]},
    {pv:1,n:'דרך אבן יהודה',P:[[1380,-300],[1470,-225],[1545,-130],[1604,-99]]},
    {pv:1,n:'כביש 6',P:[[1450,1770],[1480,2000],[1420,2300],[1350,2700],[1380,3000],[1450,3260]]}];
  for(const V of VILS){const c=Math.round(V.R*.7);V.main=V.o?[[V.x,V.z-V.R],[V.x,V.z+V.R]]:[[V.x-V.R,V.z],[V.x+V.R,V.z]];V.cross=V.o?[[V.x-c,V.z],[V.x+c,V.z]]:[[V.x,V.z-c],[V.x,V.z+c]];
    ROADS.push({pv:1,v:V,P:V.main},{pv:1,v:V,P:V.cross})}
  // ---------------------------------------------------------------- phase 1: height grid per region (base relief, rivers, lake, village pads)
  function region(C){
    const{X0,X1,Z0,Z1,out,PL,LK}=C,NX=Math.round((X1-X0)/S)+1,NZ=Math.round((Z1-Z0)/S)+1,NN=NX*NZ;
    const RL=LK?(a=>LK.r0+22*sin(2*a+1)+10*sin(5*a+.3)):null;
    function base(x,z){const o=out(x,z),f=fbm(x,z);
      let h=9+9*f+6*(1-Math.abs(sin(x*.0047+z*.0031+f*1.3)))*(.4+.6*sm(-.2,.6,f));
      for(const P of PL)h+=P.b[0]*(1-sm(P.b[1],P.b[2],hy(x-P.x,z-P.z)))+mesa(P,x,z);
      if(C.extra)h=C.extra(x,z,h);
      if(LK){const dl=hy(x-LK.x,z-LK.z),rl=RL(Math.atan2(z-LK.z,x-LK.x));h=Math.max(h,(LK.L+1.4)*sm(rl+100,rl+25,dl))}
      h=.12+h*sm(0,70,-o);if(C.post)h=C.post(x,z,h);
      return o>0?.12-o*.07:h}
    const H=new Float32Array(NN),B=new Float32Array(NN),LV=new Float32Array(NN).fill(NaN),RD=new Float32Array(NN).fill(1e9),RW=new Float32Array(NN),RDP=new Float32Array(NN),RID=new Uint8Array(NN),TD=new Float32Array(NN).fill(1e9);
    const PV=new Uint8Array(NN),VM=new Uint8Array(NN),FM=new Uint8Array(NN);
    for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=X0+i*S,z=Z0+j*S,k=j*NX+i;const o=out(x,z);B[k]=o>45?NaN:base(x,z)}
    const bAt=(x,z)=>{const i=Math.round((x-X0)/S),j=Math.round((z-Z0)/S);if(i<0||j<0||i>=NX||j>=NZ)return .12;const v=B[j*NX+i];return v!==v?-3:v};
    const RIV=C.RIV;
    for(let r=0;r<RIV.length;r++){const R=RIV[r],pts=spline(R.P,2);let s=0,lv=1e9,inLake=false,past=false;R.pts=[];const toLake=LK&&R.P[R.P.length-1][0]===LK.x;
      const total=pts.reduce((a,p,i)=>i?a+hy(p[0]-pts[i-1][0],p[1]-pts[i-1][1]):0,0);
      for(let i=0;i<pts.length;i++){const[x,z]=pts[i];if(i)s+=hy(x-pts[i-1][0],z-pts[i-1][1]);const t=s/total;
        if(LK){const dl=hy(x-LK.x,z-LK.z),rl=RL(Math.atan2(z-LK.z,x-LK.x));
          if(dl<rl-1){inLake=true;if(toLake)break;lv=LK.L;continue}
          if(inLake&&!past){past=true;lv=LK.L}}
        lv=Math.min(lv,bAt(x,z)-1.3);if(LK&&!past&&R.lk)lv=Math.max(lv,LK.L);lv=Math.max(lv,.25);
        const w=R.w0+(R.w1-R.w0)*t;R.pts.push({x,z,L:lv,w,D:R.D,s,t});if(out(x,z)>-4&&i>10)break}
      const P=R.pts;for(let i=0;i<P.length;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],ds=Math.max(.5,hy(b.x-a.x,b.z-a.z));P[i].sl=(a.L-b.L)/ds}
      R.falls=[];for(let i=0;i<P.length;i++){if(P[i].sl>.7){let j=i;while(j<P.length-1&&P[j+1].sl>.15)j++;let k=i;while(k>0&&P[k-1].sl>.15)k--;const lf=R.falls[R.falls.length-1];
          if(lf&&k-lf.i1<12){lf.i1=j;lf.bot=P[j]}else R.falls.push({i0:k,i1:j,top:P[k],bot:P[j]});i=j}}R.falls=R.falls.filter(f=>f.top.L-f.bot.L>6)}
    for(let r=0;r<RIV.length;r++)for(const p of RIV[r].pts){const W=p.w+30+p.w*.6,i0=Math.max(0,Math.floor((p.x-W-X0)/S)),i1=Math.min(NX-1,Math.ceil((p.x+W-X0)/S)),j0=Math.max(0,Math.floor((p.z-W-Z0)/S)),j1=Math.min(NZ-1,Math.ceil((p.z+W-Z0)/S));
      for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*NX+i,d=hy(X0+i*S-p.x,Z0+j*S-p.z);if(d<RD[k]&&d<W){RD[k]=d;LV[k]=p.L;RW[k]=p.w;RDP[k]=p.D;RID[k]=r+1}}}
    for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const k=j*NX+i,x=X0+i*S,z=Z0+j*S;let h=B[k];if(h!==h){H[k]=NaN;LV[k]=NaN;continue}const Hb=h;
      if(RD[k]<1e8){const d=RD[k],w=RW[k],L=LV[k],W=30+w*.6;const we=w+3.2;h=d<we?L-.12-RDP[k]*(1-(d/we)**2):(L+.35)+(Hb-(L+.35))*sm(we,we+W,d)-.47*(1-sm(we,we+2.5,d));if(d>w+1)LV[k]=NaN}
      if(LK){const dl=hy(x-LK.x,z-LK.z),rl=RL(Math.atan2(z-LK.z,x-LK.x));
        if(dl<rl+45){const hl=dl<rl?LK.L-.05-1.05*sm(0,28,rl-dl):(LK.L+.35)+(Hb-(LK.L+.35))*sm(0,45,dl-rl);h=RD[k]<1e8?Math.min(h,hl):hl;if(dl<rl+1){LV[k]=LK.L;RID[k]=9}}}
      const o=out(x,z);if(o>0)h=Math.min(h,.12-o*.07);
      H[k]=h}
    // village pads: level ground (kept off river banks and the lake shore)
    for(const V of VILS){if(V.x<X0||V.x>X1||V.z<Z0||V.z>Z1)continue;V.reg=C;let a=0,n=0;for(let dz=-8;dz<=8;dz+=4)for(let dx=-8;dx<=8;dx+=4){const i=Math.round((V.x+dx-X0)/S),j=Math.round((V.z+dz-Z0)/S),v=H[j*NX+i];if(v===v){a+=v;n++}}
      const hv=Math.max(1.2,n?a/n:2);V.y=hv;const E=V.R+45,i0=Math.max(0,Math.floor((V.x-E-X0)/S)),i1=Math.min(NX-1,Math.ceil((V.x+E-X0)/S)),j0=Math.max(0,Math.floor((V.z-E-Z0)/S)),j1=Math.min(NZ-1,Math.ceil((V.z+E-Z0)/S));
      for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*NX+i;if(H[k]!==H[k])continue;const x=X0+i*S,z=Z0+j*S,d=Math.max(Math.abs(x-V.x),Math.abs(z-V.z))*.6+hy(x-V.x,z-V.z)*.4;if(d>=E)continue;
        let wv=1-sm(V.R+6,E,d);if(RD[k]<1e8)wv*=sm(RW[k]+6,RW[k]+30,RD[k]);if(LK){const dl=hy(x-LK.x,z-LK.z),rl=RL(Math.atan2(z-LK.z,x-LK.x));wv*=sm(rl+5,rl+40,dl)}
        if(out(x,z)>-20)wv=0;H[k]+=(hv-H[k])*wv;if(d<V.R+8)VM[k]=1}}
    const hAt=(x,z)=>{const fx=(x-X0)/S,fz=(z-Z0)/S,i=Math.max(0,Math.min(NX-2,Math.floor(fx))),j=Math.max(0,Math.min(NZ-2,Math.floor(fz))),u=fx-i,v=fz-j,k=j*NX+i;
      const a=H[k],b=H[k+1],c=H[k+NX],d=H[k+NX+1];if(a!==a||b!==b||c!==c||d!==d)return NaN;return(a*(1-u)+b*u)*(1-v)+(c*(1-u)+d*u)*v};
    const cell=(x,z)=>{const i=Math.round((x-X0)/S),j=Math.round((z-Z0)/S);return i<0||j<0||i>=NX||j>=NZ?-1:j*NX+i};
    const wildY=(x,z)=>{if(x<X0||x>X1||z<Z0||z>Z1)return null;const h=hAt(x,z);return h!==h?null:h};
    return Object.assign(C,{X0,X1,Z0,Z1,S,NX,NZ,H,LV,RD,RW,RID,TD,PV,VM,FM,RIV,LK,RL,out,cell,hAt,wildY,P1:PL[0],P2:PL[1]||PL[0]})}
  const REG=[region(RS),region(RN),region(RE)];
  const regAt=(x,z)=>{for(const R of REG)if(x>=R.X0&&x<=R.X1&&z>=R.Z0&&z<=R.Z1){const k=R.cell(x,z);if(k>=0&&R.H[k]===R.H[k])return R}return null};
  // ---------------------------------------------------------------- phase 2: roads and tracks (profile = smoothed ground, fords through rivers), stamped into every region they cross
  for(const T of ROADS){const pts=spline(T.P,2),prof=[];
    for(const[x,z]of pts){const R=regAt(x,z);let h=R?R.hAt(x,z):NaN;if(h!==h)h=.15;let ford=false;
      if(R){const k=R.cell(x,z);if(k>=0&&R.RD[k]<R.RW[k]+6&&R.RD[k]<1e8){const L=R.RID[k]===9?R.LK.L:R.LV[k]===R.LV[k]?R.LV[k]:null;if(L!==null){h=L-.28;ford=true}}}
      prof.push({x,z,h,ford})}
    const q=T.pv?12:7,sm2=prof.map((p,i)=>{if(p.ford)return p.h;let a=0,n=0;for(let o=-q;o<=q;o++){const pp=prof[i+o];if(pp){a+=pp.h;n++}}return a/n});
    if(T.v)for(const p of prof)p.h=T.v.y;
    prof.forEach((p,i)=>p.p=T.v?T.v.y:Math.max(sm2[i],p.ford?p.h:-9));T.prof=prof}
  for(const R of REG){const{X0,X1,Z0,Z1,NX,NZ,H,TD,PV,out}=R;
    for(const T of ROADS){const W=T.pv?12:9,core=T.pv?4.6:3.4;
      for(const p of T.prof){if(p.x<X0-W||p.x>X1+W||p.z<Z0-W||p.z>Z1+W)continue;const i0=Math.max(0,Math.floor((p.x-W-X0)/S)),i1=Math.min(NX-1,Math.ceil((p.x+W-X0)/S)),j0=Math.max(0,Math.floor((p.z-W-Z0)/S)),j1=Math.min(NZ-1,Math.ceil((p.z+W-Z0)/S));
        for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*NX+i;if(H[k]!==H[k])continue;const d=hy(X0+i*S-p.x,Z0+j*S-p.z);if(d>=W)continue;const wg=1-sm(core,W,d);
          if(d<TD[k]){TD[k]=d;PV[k]=T.pv}if(wg>0&&out(X0+i*S,Z0+j*S)<0)H[k]=H[k]+(p.p-H[k])*wg}}}}
  // ---------------------------------------------------------------- phase 3: farm fields around every village (1 wheat, 2 green crop, 3 ploughed, 4 orchard, 5 vineyard, 6 flowers, 7 pasture)
  const FIELDS=[];{let s=4242;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647};
    const okCell=(x,z)=>{const R=regAt(x,z);if(!R)return null;const k=R.cell(x,z),h=R.H[k];if(h<.8||R.out(x,z)>-15||R.VM[k]||R.FM[k]||R.TD[k]<6.5||R.RD[k]<R.RW[k]+14||R.LV[k]===R.LV[k])return null;
      if(R.LK&&hy(x-R.LK.x,z-R.LK.z)<R.RL(Math.atan2(z-R.LK.z,x-R.LK.x))+25)return null;
      const i=Math.round((x-R.X0)/S),j=Math.round((z-R.Z0)/S);if(i<1||j<1||i>=R.NX-1||j>=R.NZ-1)return null;const NXr=R.NX,H=R.H;
      const gx=(H[k+1]-H[k-1])/8,gz=(H[k+NXr]-H[k-NXr])/8;if(!(Math.abs(gx)<.16&&Math.abs(gz)<.16))return null;return[R,k]};
    const TW=[[1,.2],[2,.16],[3,.1],[4,.14],[5,.1],[6,.1],[7,.2]],pickT=()=>{let r=rnd();for(const[t,w]of TW){r-=w;if(r<=0)return t}return 7};
    for(const V of VILS){let n=0;for(let tr=0;tr<90&&n<12;tr++){const a=rnd()*TAU,dd=V.R+30+rnd()*200,w=50+rnd()*65,d=40+rnd()*50,cx=V.x+cos(a)*dd,cz=V.z+sin(a)*dd;
        const x0=cx-w/2,x1=cx+w/2,z0=cz-d/2,z1=cz+d/2,cells=[];let ok=true;
        for(let z=z0;z<=z1&&ok;z+=4)for(let x=x0;x<=x1;x+=4){const c=okCell(x,z);if(!c){ok=false;break}cells.push(c)}
        if(!ok)continue;const t=pickT();for(const[R,k]of cells)R.FM[k]=t;FIELDS.push({x0,x1,z0,z1,t,v:V});n++}}}
  for(const R of REG)R.B=null;
  function wildY(x,z){for(let r=0;r<3;r++){const y=REG[r].wildY(x,z);if(y!==null)return y}return null}
  // where a region's edge meets other land, groundY takes the higher of the two (suburbs/mainland, the southern forest, Haifa's Carmel)
  const mg=(x,z)=>z<905&&z>590||z>-815&&z<-590||z<-2270||x<965&&z>-700&&z<730;
  return{REG,VILS,ROADS,FIELDS,regAt,wildY,mg,sm,fbm,spline}
})();
const WL=WLG.REG[0],wildY=WLG.wildY;
