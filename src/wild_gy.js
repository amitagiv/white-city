/* ---------- v71 השרון: one landmass around Even Yehuda (GTA-style, condensed). Tel Aviv is the big city in the south; north of it lie
   Herzliya (coast), Ra'anana and Kfar Saba, then Even Yehuda (the real town, 1:1, moved to x 150..3650 / z -8750..-2350 by ey_gy.js),
   Netanya on the coastal cliffs to the north-west, Kadima, Tzoran, Tel Mond and Kfar Yona to the east, the Samaria hills with
   פסגת השומרון further east, and Nahal Alexander in the north. Route 2 (coast) and Route 4 (through Even Yehuda) make a loop.
   Four regions, each a height grid (S m; all origins on a 24 m lattice so shared edges match):
     RW  חוף השרון     x -1152..168,  z -9600..-2688   (west coast, Netanya)
     RN  נחל אלכסנדר   x 168..3624,   z -9600..-8736   (north of Even Yehuda)
     RE  הרי השומרון   x 3624..5472,  z -9600..-2688   (east: Kadima, Tel Mond, the hills)
     RA  השרון         x -744..5472,  z -2688..840     (between Tel Aviv and Even Yehuda, and east of Tel Aviv)
   Inside Even Yehuda's box the grids are hidden just under its own terrain (EYG blends its edges to these grids). ---------- */
const WLG=(()=>{
  const S=window.__LITE?8:6,sm=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x)},sin=Math.sin,cos=Math.cos,hy=Math.hypot,TAU=Math.PI*2;
  const fbm=(x,z)=>sin(x*.0061+z*.0023)*cos(z*.0057-x*.0019)*.55+sin(x*.0133-z*.011+1.7)*.28+sin(x*.031+z*.027+.4)*cos(x*.023-z*.035)*.12+sin(x*.071-z*.063+2.1)*.05;
  // Even Yehuda's box (EYD.box after the move) and the distance inside it (>0 inside)
  const EB=[150,3650,-8750,-2350],inB=(x,z)=>Math.min(x-EB[0],EB[1]-x,z-EB[2],EB[3]-z),outB=(x,z)=>hy(Math.max(EB[0]-x,0,x-EB[1]),Math.max(EB[2]-z,0,z-EB[3]));
  // coastlines: west (curving out to Netanya), north, east, and the south coast east of Tel Aviv
  const xW=z=>-620-330*sm(-3200,-7200,z)+30*sin(z*.005)+12*sin(z*.019),zNc=x=>-9420+25*sin(x*.006)+12*sin(x*.021),
    xEc=z=>5380+30*sin(z*.004+.7)+12*sin(z*.017),zSc=x=>790+18*sin(x*.011)+8*sin(x*.037);
  // the Tel Aviv mainland (city, suburbs, airport) is its own ground: the regions stop at its north edge (z≈-750) and east edge (x≈880)
  const taIn=(x,z)=>{let zs=-800+15*sin(x*.013);zs=zs+(-742-zs)*sm(280,340,x);return Math.min(880-x,z-zs)};
  const outC=(x,z)=>Math.max(xW(z)-x,zNc(x)-z,x-xEc(z),z-zSc(x),taIn(x,z));
  // kurkar cliffs above the beach at Netanya and Herzliya (Apollonia)
  const cliffK=(x,z)=>x<300?Math.max(sm(-6500,-6900,z)*sm(-9000,-8700,z),sm(-1500,-1800,z)*sm(-2900,-2600,z)):0;
  // the Samaria hills in the east, with פסגת השומרון (the summit) and two lower tops
  const PEAK={x:4900,z:-5600,n:'פסגת השומרון'};
  const hills=(x,z)=>{const e=sm(3700,5050,x);return e*(26+60*(.5+.5*fbm(x*.7+300,z*.7)))+250*Math.exp(-((x-PEAK.x)**2+(z-PEAK.z)**2)/(620*620))
    +95*Math.exp(-((x-4750)**2+(z+7900)**2)/(480*480))+80*Math.exp(-((x-4850)**2+(z+3500)**2)/(430*430))};
  // flat pads for the towns built by cities.js (level ground with a soft edge)
  const TOWNS=[{n:'נתניה',x0:-900,x1:-230,z0:-8620,z1:-6920},{n:'הרצליה',x0:-560,x1:300,z0:-2300,z1:-1160},
    {n:'רעננה',x0:690,x1:1990,z0:-2290,z1:-1240},{n:'כפר סבא',x0:2560,x1:3600,z0:-2290,z1:-1270}];
  function mesa(P,x,z){const dx=x-P.x,dz=z-P.z,r=hy(dx,dz),a=Math.atan2(dz,dx),R=P.R*(1+.13*sin(3*a+P.x)+.08*sin(7*a+1));
    let ad=Math.abs(a-P.cd)%TAU;if(ad>Math.PI)ad=TAU-ad;const ew=8+150*sm(.25,1.1,ad);return P.h*sm(R+ew*.5,R-ew*.5,r)}
  function spline(P,step){const o=[];for(let i=0;i<P.length-1;i++){const p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(P.length-1,i+2)],L=hy(p2[0]-p1[0],p2[1]-p1[1]),n=Math.max(1,Math.ceil(L/step));
      for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t,f=(a,b,c,d)=>.5*(2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t2+(-a+3*b-3*c+d)*t3);o.push([f(p0[0],p1[0],p2[0],p3[0]),f(p0[1],p1[1],p2[1],p3[1])])}}
    o.push(P[P.length-1].slice());return o}
  // ---------------------------------------------------------------- region definitions
  // shared relief: rolling Sharon plain (kurkar ridges parallel to the coast), rising toward Even Yehuda's plateau and into the hills
  const relief=(x,z,h)=>h+20*(1-sm(0,1700,outB(x,z)))+8*sm(-300,-1800,z)*(.5+.5*sin((x-xW(z))*.0045))+hills(x,z)*sm(0,420,-Math.max(x-xEc(z),zNc(x)-z));
  const mk=(n,X0,X1,Z0,Z1,o)=>Object.assign({n,X0,X1,Z0,Z1,out:outC,PL:[],LK:null,RIV:[],extra:relief},o||{});
  const RW=mk('חוף השרון',-1152,168,-9600,-2688);
  const RN=mk('נחל אלכסנדר',168,3624,-9600,-8736,{RIV:[{n:'נחל אלכסנדר',fall:'',w0:5,w1:12,D:1,P:[[3500,-9030],[3200,-9060],[2900,-9010],[2600,-9070],[2300,-9050],[2000,-9110],[1700,-9080],[1400,-9130],[1100,-9110],[800,-9170],[500,-9230],[250,-9290],[120,-9380],[60,-9460]]}]});
  const RE=mk('הרי השומרון',3624,5472,-9600,-2688,{PL:[{x:PEAK.x,z:PEAK.z,R:110,h:14,cd:Math.PI,n:PEAK.n,b:[0,1,2]}]});
  const RA=mk('השרון',-744,5472,-2688,840);
  // towns and villages (o=1 main street along z, o=0 along x; a cross street through the centre)
  const VILS=[
    {n:'קדימה',x:4000,z:-7250,R:130,o:0},{n:'צורן',x:4300,z:-6560,R:100,o:1},{n:'תל מונד',x:4100,z:-4450,R:130,o:0},{n:'כפר יונה',x:4280,z:-8700,R:110,o:1},
    {n:'הוד השרון',x:3050,z:-560,R:130,o:0},{n:'ראש העין',x:1950,z:220,R:130,o:1},{n:'כפר סירקין',x:1350,z:480,R:90,o:0}];
  // roads: pv 1 = paved two-lane road, 0 = dirt track. Ends that touch Even Yehuda's box meet its real roads (Route 4, 553, Herzl, Truman, Yitzhak Shamir).
  const ROADS=[
    {pv:1,n:'כביש 4',P:[[476,-730],[478,-800],[480,-900]]},
    {pv:1,n:'כביש 2',P:[[480,-900],[250,-960],[-60,-1060],[-220,-1190],[-235,-1500],[-235,-2000],[-235,-2500],[-228,-3100],[-200,-3700],[-170,-4216],[-150,-4800],[-140,-5600],[-130,-6400],[-120,-7000],[-120,-7608],[-130,-8300],[-80,-8880],[150,-9200],[700,-9290],[1500,-9300],[2400,-9250],[3100,-9160],[3450,-8960],[3580,-8722]]},
    {pv:1,n:'כביש 4',P:[[2368,-2382],[2355,-2100],[2300,-1700],[2150,-1300],[1850,-1000],[1400,-900],[900,-900],[480,-900]]},
    {pv:1,n:'כביש 553',P:[[182,-4216],[-170,-4216]]},
    {pv:1,n:'שדרות בן גוריון',P:[[182,-7608],[-120,-7608],[-230,-7608]]},
    {pv:1,n:'דרך רעננה',P:[[1130,-2382],[1130,-2290]]},
    {pv:1,n:'רחוב אחוזה',P:[[1990,-1760],[2150,-1760],[2310,-1760],[2560,-1760]]},
    {pv:1,n:'כביש 541',P:[[300,-1660],[500,-1662],[690,-1660]]},
    {pv:1,n:'דרך תל מונד',P:[[3618,-4447],[3800,-4450],[3970,-4450]]},
    {pv:1,n:'רחוב הרצל',P:[[3618,-7258],[3750,-7255],[3870,-7250]]},
    {pv:1,n:'דרך כפר יונה',P:[[3450,-8960],[3800,-8930],[4050,-8880],[4280,-8810]]},
    {pv:1,n:'דרך צורן',P:[[4130,-7250],[4250,-7000],[4300,-6660]]},
    {pv:1,n:'דרך הפסגה',P:[[4230,-4450],[4420,-4600],[4560,-4850],[4520,-5050],[4700,-5150],[4720,-5350],[4850,-5470],[4900,-5560]]},
    {pv:1,n:'כביש 444',P:[[642,0],[800,40],[1000,120],[1200,200],[1350,370],[1350,417]]},
    {pv:1,P:[[1440,480],[1650,380],[1859,220]]},
    {pv:1,n:'דרך הוד השרון',P:[[2310,-1700],[2500,-1300],[2800,-900],[2920,-560]]},
    {pv:1,P:[[3180,-560],[3400,-300],[3100,50],[2700,180],[2041,220]]},
    {pv:0,P:[[4100,-4320],[4200,-4000],[4500,-3700],[4800,-3500]]},
    {pv:0,P:[[4300,-6460],[4500,-6200],[4700,-6000],[4850,-5700]]},
    {pv:0,P:[[4300,-8590],[4500,-8300],[4700,-8000],[4750,-7900]]}];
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
      const ck=cliffK(x,z);h+=22*ck*(1-sm(60,520,-o));h=.12+h*sm(0,70-58*ck,-o-25*ck);if(C.post)h=C.post(x,z,h);
      return o>0?.12-o*.07:h}
    const H=new Float32Array(NN),B=new Float32Array(NN),LV=new Float32Array(NN).fill(NaN),RD=new Float32Array(NN).fill(1e9),RW=new Float32Array(NN),RDP=new Float32Array(NN),RID=new Uint8Array(NN),TD=new Float32Array(NN).fill(1e9);
    const PV=new Uint8Array(NN),VM=new Uint8Array(NN),FM=new Uint8Array(NN);
    for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=X0+i*S,z=Z0+j*S,k=j*NX+i;const o=out(x,z),hb=inB(x,z);B[k]=o>45||hb>16?NaN:base(x,z)-(hb>.5?1.5*sm(.5,6,hb):0)}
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
    // town pads: level ground with a 70 m soft edge
    for(const T of TOWNS){if(T.x1<X0||T.x0>X1||T.z1<Z0||T.z0>Z1)continue;if(T.y===undefined){let a=0,n=0;for(let z=T.z0;z<=T.z1;z+=40)for(let x=T.x0;x<=T.x1;x+=40){const o=out(x,z);if(o<-30){a+=base(x,z);n++}}T.y=Math.max(4,n?a/n:6)}
      const E=70,i0=Math.max(0,Math.floor((T.x0-E-X0)/S)),i1=Math.min(NX-1,Math.ceil((T.x1+E-X0)/S)),j0=Math.max(0,Math.floor((T.z0-E-Z0)/S)),j1=Math.min(NZ-1,Math.ceil((T.z1+E-Z0)/S));
      for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*NX+i;if(H[k]!==H[k])continue;const x=X0+i*S,z=Z0+j*S,d=hy(Math.max(T.x0-x,0,x-T.x1),Math.max(T.z0-z,0,z-T.z1));if(d>=E)continue;const o=out(x,z);if(o>-8)continue;
        H[k]+=(T.y-H[k])*(1-sm(0,E,d))*sm(-8,-40,o);if(d<4)VM[k]=1}}
    const wildY=(x,z)=>{if(x<X0||x>X1||z<Z0||z>Z1||inB(x,z)>.5)return null;const h=hAt(x,z);return h!==h?null:h};
    return Object.assign(C,{X0,X1,Z0,Z1,S,NX,NZ,H,LV,RD,RW,RID,TD,PV,VM,FM,RIV,LK,RL,out,cell,hAt,wildY,P1:PL[0],P2:PL[1]||PL[0]})}
  const REG=[region(RA),region(RW),region(RN),region(RE)];
  const regAt=(x,z)=>{if(inB(x,z)>0)return null;for(const R of REG)if(x>=R.X0&&x<=R.X1&&z>=R.Z0&&z<=R.Z1){const k=R.cell(x,z);if(k>=0&&R.H[k]===R.H[k])return R}return null};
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
      const gx=(H[k+1]-H[k-1])/(2*S),gz=(H[k+NXr]-H[k-NXr])/(2*S);if(!(Math.abs(gx)<.16&&Math.abs(gz)<.16))return null;return[R,k]};
    const TW=[[1,.2],[2,.16],[3,.1],[4,.14],[5,.1],[6,.1],[7,.2]],pickT=()=>{let r=rnd();for(const[t,w]of TW){r-=w;if(r<=0)return t}return 7};
    for(const V of VILS){let n=0;for(let tr=0;tr<90&&n<12;tr++){const a=rnd()*TAU,dd=V.R+30+rnd()*200,w=50+rnd()*65,d=40+rnd()*50,cx=V.x+cos(a)*dd,cz=V.z+sin(a)*dd;
        const x0=cx-w/2,x1=cx+w/2,z0=cz-d/2,z1=cz+d/2,cells=[];let ok=true;
        for(let z=z0;z<=z1&&ok;z+=4)for(let x=x0;x<=x1;x+=4){const c=okCell(x,z);if(!c){ok=false;break}cells.push(c)}
        if(!ok)continue;const t=pickT();for(const[R,k]of cells)R.FM[k]=t;FIELDS.push({x0,x1,z0,z1,t,v:V});n++}}}
  for(const R of REG)R.B=null;
  function wildY(x,z){for(let r=0;r<REG.length;r++){const y=REG[r].wildY(x,z);if(y!==null)return y}return null}
  // where a region's edge meets other land, groundY takes the higher of the two (suburbs/mainland, the southern forest, Haifa's Carmel)
  const mg=(x,z)=>z>-815&&z<-590||x<965&&z>-700&&z<840;
  return{REG,VILS,ROADS,FIELDS,TOWNS,PEAK,EB,inB,regAt,wildY,mg,sm,fbm,spline,S}
})();
const WL=WLG.REG[0],wildY=WLG.wildY;
