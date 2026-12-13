/* ---------- v59 ארץ הנחלים: new land south of Tel Aviv, filling the sea between the southern forest, the southern suburbs and the
   Eilat highway (x -700..1150, z 720..3540). Rolling hills, two high plateaus with cliffs, three rivers with waterfalls, a lake, and dirt tracks.
   The whole height field is precomputed once into a 4 m grid (WL.H); wildY() is a bilinear lookup, so groundY stays cheap. ---------- */
const WL=(()=>{
  const X0=-700,X1=1150,Z0=720,Z1=3540,S=4,NX=Math.round((X1-X0)/S)+1,NZ=Math.round((Z1-Z0)/S)+1,NN=NX*NZ;
  const sm=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x)},sin=Math.sin,cos=Math.cos,hy=Math.hypot,TAU=Math.PI*2;
  // coastlines (distance outside: o>0 = sea). North edge sits inside the forest island / suburbs / under the z=600 highway so the lands join.
  const xW=z=>-610+35*sin(z*.0042+1)+14*sin(z*.013);
  const zS=x=>3440+45*sin(x*.0047)+15*sin(x*.019+2);
  const zN=x=>{const zA=805+14*sin(x*.011)-65*sm(300,370,x);return zA+(596-zA)*sm(850,900,x)};
  const out=(x,z)=>Math.max(xW(z)-x,z-zS(x),zN(x)-z);
  const fbm=(x,z)=>sin(x*.0061+z*.0023)*cos(z*.0057-x*.0019)*.55+sin(x*.0133-z*.011+1.7)*.28+sin(x*.031+z*.027+.4)*cos(x*.023-z*.035)*.12+sin(x*.071-z*.063+2.1)*.05;
  // plateaus: steep cliff on one side (where the waterfall drops), gentle slopes elsewhere
  const P1={x:820,z:2850,R:230,h:52,cd:-2.24,n:'רמת הנשרים'},P2={x:-260,z:2500,R:150,h:34,cd:-.81,n:'הר העופרים'};
  function mesa(P,x,z){const dx=x-P.x,dz=z-P.z,r=hy(dx,dz),a=Math.atan2(dz,dx),R=P.R*(1+.13*sin(3*a+P.x)+.08*sin(7*a+1));
    let ad=Math.abs(a-P.cd)%TAU;if(ad>Math.PI)ad=TAU-ad;const ew=8+150*sm(.25,1.1,ad);return P.h*sm(R+ew*.5,R-ew*.5,r)}
  const LK={x:330,z:1880,L:5.5,n:'אגם הצבאים'};
  const RL=a=>135+22*sin(2*a+1)+10*sin(5*a+.3);
  function base(x,z){const o=out(x,z);
    const r1=hy(x-P1.x,z-P1.z),r2=hy(x-P2.x,z-P2.z),f=fbm(x,z);
    let h=9+9*f+6*(1-Math.abs(sin(x*.0047+z*.0031+f*1.3)))*(.4+.6*sm(-.2,.6,f))+30*(1-sm(220,1150,r1))+16*(1-sm(140,620,r2))+mesa(P1,x,z)+mesa(P2,x,z);
    const dl=hy(x-LK.x,z-LK.z),rl=RL(Math.atan2(z-LK.z,x-LK.x));h=Math.max(h,6.9*sm(rl+100,rl+25,dl));
    h=.12+h*sm(0,70,-o);if(x>930)h=.15+(h-.15)*sm(1141,930,x)**1.5;
    return o>0?.12-o*.07:h}
  // ---- rivers: control points from the source down to the sea / the lake
  const RIV=[
    {n:'נחל הלבנה',fall:'מפל הנשרים',w0:5.5,w1:15,D:1.05,P:[[960,2990],[905,2935],[850,2880],[790,2800],[740,2740],[700,2690],[672,2660],[650,2635],[615,2580],[580,2500],[560,2420],[520,2330],[490,2240],[460,2150],[420,2050],[380,1960],[330,1880],[275,1790],[245,1680],[250,1560],[275,1440],[255,1310],[240,1190],[275,1070],[300,960],[290,860],[285,770]]},
    {n:'נחל העופרים',fall:'מפל העופרים',w0:5,w1:9,D:.95,P:[[-330,2600],[-290,2545],[-240,2480],[-195,2430],[-160,2395],[-130,2360],[-80,2300],[-20,2230],[60,2140],[140,2060],[220,1980],[290,1925],[330,1880]]},
    {n:'נחל הדרום',fall:'',w0:5,w1:10,D:.9,P:[[560,3150],[520,3220],[470,3280],[420,3330],[380,3390],[350,3450],[330,3520]]}];
  const TRK=[
    [[1141,2002],[1080,2002],[1000,1995],[900,2040],[800,2100],[700,2130],[600,2140],[520,2200],[460,2260],[380,2290],[260,2330],[140,2370],[20,2420],[-80,2450],[-150,2560],[-230,2620],[-262,2585]],
    [[476,728],[476,800],[460,900],[430,1000],[405,1120],[420,1260],[455,1400],[470,1540],[482,1680],[505,1800],[540,1920],[580,2030],[600,2140]],
    [[716,728],[716,800],[740,900],[800,1060],[880,1240],[940,1450],[950,1650],[920,1850],[900,2040]],
    [[900,2040],[960,2200],[1030,2380],[1040,2520],[990,2600],[1010,2680],[985,2780],[930,2860],[860,2850],[790,2770],[735,2700]],
    [[1040,2520],[1062,2700],[1050,2900],[1000,3100],[900,3250],[760,3330],[600,3335],[450,3390],[300,3362],[150,3300],[0,3250],[-150,3150],[-300,3000],[-420,2850],[-470,2650],[-480,2400],[-430,2150],[-380,1900],[-330,1650],[-260,1400],[-180,1150],[-90,950],[-20,820],[0,707]]];
  // Catmull-Rom through the control points, resampled every 2 m
  function spline(P,step){const o=[];for(let i=0;i<P.length-1;i++){const p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(P.length-1,i+2)],L=hy(p2[0]-p1[0],p2[1]-p1[1]),n=Math.max(1,Math.ceil(L/step));
      for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t,f=(a,b,c,d)=>.5*(2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t2+(-a+3*b-3*c+d)*t3);o.push([f(p0[0],p1[0],p2[0],p3[0]),f(p0[1],p1[1],p2[1],p3[1])])}}
    o.push(P[P.length-1].slice());return o}
  const H=new Float32Array(NN),B=new Float32Array(NN),LV=new Float32Array(NN).fill(NaN),RD=new Float32Array(NN).fill(1e9),RW=new Float32Array(NN),RDP=new Float32Array(NN),RID=new Uint8Array(NN),TD=new Float32Array(NN).fill(1e9);
  for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=X0+i*S,z=Z0+j*S,k=j*NX+i;const o=out(x,z);B[k]=base(x,z);if(o>45)B[k]=NaN}
  const bAt=(x,z)=>{const i=Math.round((x-X0)/S),j=Math.round((z-Z0)/S);if(i<0||j<0||i>=NX||j>=NZ)return .12;const v=B[j*NX+i];return v!==v?-3:v};
  // river levels: running minimum of the ground under the centre line (so a river always sits in its own valley), clamped to the lake level upstream of the lake
  for(let r=0;r<RIV.length;r++){const R=RIV[r],pts=spline(R.P,2);let s=0,lv=1e9,inLake=false,past=false;R.pts=[];const toLake=R.P[R.P.length-1][0]===LK.x;
    const total=pts.reduce((a,p,i)=>i?a+hy(p[0]-pts[i-1][0],p[1]-pts[i-1][1]):0,0);
    for(let i=0;i<pts.length;i++){const[x,z]=pts[i];if(i)s+=hy(x-pts[i-1][0],z-pts[i-1][1]);const t=s/total;
      const dl=hy(x-LK.x,z-LK.z),rl=RL(Math.atan2(z-LK.z,x-LK.x));
      if(dl<rl-1){inLake=true;if(toLake)break;lv=LK.L;continue}
      if(inLake&&!past){past=true;lv=LK.L}
      lv=Math.min(lv,bAt(x,z)-1.3);if(!past&&(r<2))lv=Math.max(lv,LK.L);lv=Math.max(lv,.25);
      const w=R.w0+(R.w1-R.w0)*t;R.pts.push({x,z,L:lv,w,D:R.D,s,t});if(out(x,z)>-4&&i>10)break}
    // slope per point → waterfalls
    const P=R.pts;for(let i=0;i<P.length;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],ds=Math.max(.5,hy(b.x-a.x,b.z-a.z));P[i].sl=(a.L-b.L)/ds}
    R.falls=[];for(let i=0;i<P.length;i++){if(P[i].sl>.7){let j=i;while(j<P.length-1&&P[j+1].sl>.15)j++;let k=i;while(k>0&&P[k-1].sl>.15)k--;const lf=R.falls[R.falls.length-1];
        if(lf&&k-lf.i1<12){lf.i1=j;lf.bot=P[j]}else R.falls.push({i0:k,i1:j,top:P[k],bot:P[j]});i=j}}R.falls=R.falls.filter(f=>f.top.L-f.bot.L>6)}
  // stamp the river centre lines into the grid (nearest point → level, width, depth)
  for(let r=0;r<RIV.length;r++)for(const p of RIV[r].pts){const W=p.w+30+p.w*.6,i0=Math.max(0,Math.floor((p.x-W-X0)/S)),i1=Math.min(NX-1,Math.ceil((p.x+W-X0)/S)),j0=Math.max(0,Math.floor((p.z-W-Z0)/S)),j1=Math.min(NZ-1,Math.ceil((p.z+W-Z0)/S));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*NX+i,d=hy(X0+i*S-p.x,Z0+j*S-p.z);if(d<RD[k]&&d<W){RD[k]=d;LV[k]=p.L;RW[k]=p.w;RDP[k]=p.D;RID[k]=r+1}}}
  // carve
  for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const k=j*NX+i,x=X0+i*S,z=Z0+j*S;let h=B[k];if(h!==h){H[k]=NaN;LV[k]=NaN;continue}const Hb=h;
    if(RD[k]<1e8){const d=RD[k],w=RW[k],L=LV[k],W=30+w*.6;const we=w+3.2;h=d<we?L-.12-RDP[k]*(1-(d/we)**2):(L+.35)+(Hb-(L+.35))*sm(we,we+W,d)-.47*(1-sm(we,we+2.5,d));if(d>w+1)LV[k]=NaN}
    const dl=hy(x-LK.x,z-LK.z),rl=RL(Math.atan2(z-LK.z,x-LK.x));
    if(dl<rl+45){const hl=dl<rl?LK.L-.05-1.05*sm(0,28,rl-dl):(LK.L+.35)+(Hb-(LK.L+.35))*sm(0,45,dl-rl);h=RD[k]<1e8?Math.min(h,hl):hl;if(dl<rl+1){LV[k]=LK.L;RID[k]=9}}
    const o=out(x,z);if(o>0)h=Math.min(h,.12-o*.07);
    H[k]=h}
  const hAt=(x,z)=>{const fx=(x-X0)/S,fz=(z-Z0)/S,i=Math.max(0,Math.min(NX-2,Math.floor(fx))),j=Math.max(0,Math.min(NZ-2,Math.floor(fz))),u=fx-i,v=fz-j,k=j*NX+i;
    const a=H[k],b=H[k+1],c=H[k+NX],d=H[k+NX+1];if(a!==a||b!==b||c!==c||d!==d)return NaN;return(a*(1-u)+b*u)*(1-v)+(c*(1-u)+d*u)*v};
  // tracks: profile = smoothed ground under the centre line, fords where they cross a river (shallow, drive-through water)
  const TR=[];for(const T of TRK){const pts=spline(T,2),prof=[];
    for(const[x,z]of pts){let h=hAt(x,z);if(h!==h)h=.15;const i=Math.round((x-X0)/S),j=Math.round((z-Z0)/S);let ford=false;
      if(i>=0&&j>=0&&i<NX&&j<NZ){const k=j*NX+i;if(RD[k]<RW[k]+6&&RD[k]<1e8){const L=RID[k]===9?LK.L:LV[k]===LV[k]?LV[k]:null;if(L!==null){h=L-.28;ford=true}}}
      prof.push({x,z,h,ford})}
    const sm2=prof.map((p,i)=>{if(p.ford)return p.h;let a=0,n=0;for(let q=-7;q<=7;q++){const pp=prof[i+q];if(pp){a+=pp.h;n++}}return a/n});
    prof.forEach((p,i)=>p.p=Math.max(sm2[i],p.ford?p.h:-9));TR.push(prof)}
  for(const prof of TR)for(const p of prof){const W=9,i0=Math.max(0,Math.floor((p.x-W-X0)/S)),i1=Math.min(NX-1,Math.ceil((p.x+W-X0)/S)),j0=Math.max(0,Math.floor((p.z-W-Z0)/S)),j1=Math.min(NZ-1,Math.ceil((p.z+W-Z0)/S));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*NX+i;if(H[k]!==H[k])continue;const d=hy(X0+i*S-p.x,Z0+j*S-p.z);if(d>=W)continue;const wg=1-sm(3.4,W,d);
      if(d<TD[k])TD[k]=d;if(wg>0){const o=out(X0+i*S,Z0+j*S);if(o<0)H[k]=H[k]+(p.p-H[k])*wg}}}
  function wildY(x,z){if(x<X0||x>X1||z<Z0||z>Z1)return null;const h=hAt(x,z);return h!==h?null:h}
  const cell=(x,z)=>{const i=Math.round((x-X0)/S),j=Math.round((z-Z0)/S);return i<0||j<0||i>=NX||j>=NZ?-1:j*NX+i};
  return{X0,X1,Z0,Z1,S,NX,NZ,H,LV,RD,RW,RID,TD,RIV,TR,LK,RL,P1,P2,out,cell,hAt,wildY,sm,fbm}
})();
const wildY=WL.wildY;
