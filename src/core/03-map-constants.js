/* ---------- map constants ---------- */
const P=64,N=8,HALF=P*N/2,RH=8,LANE=3.2;
const roadC=i=>-HALF+i*P;
const CITY=[
 "BBBLBBPB",
 "BHBBTTBB",
 "BBPBTTTB",
 "GBWSTTBL",
 "BBBPTTCB",
 "JJBBBBBB",
 "JJLBBPBG",
 "JJJBBBBL"];
const blockType=(i,j)=>CITY[j][i], blockC=(i,j)=>({x:roadC(i)+P/2,z:roadC(j)+P/2});
const ISLE=262;
const isleD=(x,z)=>ISLE+hyp(Math.max(Math.abs(x)-ISLE,0),Math.max(Math.abs(z)-ISLE,0));
const PIER={x0:-372,x1:-270,z0:-5,z1:5};
const onPier=(x,z)=>x>PIER.x0&&x<PIER.x1&&z>PIER.z0&&z<PIER.z1;
const ramps=[
 {x:-281,z:-150,d:[0,1],L:11,W:6,H:2.7},{x:-281,z:170,d:[0,-1],L:11,W:6,H:2.7},
 {x:120,z:281,d:[1,0],L:11,W:6,H:2.7},{x:-100,z:-281,d:[1,0],L:11,W:6,H:2.7},{x:281,z:40,d:[0,-1],L:13,W:6,H:3.4}];
function rampH(x,z){for(const r of ramps){const a=(x-r.x)*r.d[0]+(z-r.z)*r.d[1],b=(x-r.x)*-r.d[1]+(z-r.z)*r.d[0];if(a>0&&a<r.L&&Math.abs(b)<r.W/2)return r.H*a/r.L}return 0}
function islShore(x,z){const a=Math.atan2(z+640,x);return 150+10*Math.sin(a*3)+6*Math.sin(a*7+1)}
function islandY(x,z){
  if(Math.abs(x)<7.2&&z<-284&&z>-496){const t=(-284-z)/212;return .15+6.5*Math.sin(PI*t)}
  const r=Math.hypot(x,z+640);if(r>185)return null;const sh=islShore(x,z);let h=r<sh-24?.18:r<sh?.12:.12-(r-sh)*.07;
  const dh=Math.hypot(x-60,z+700);if(dh<48)h+=13*.5*(1+Math.cos(PI*dh/48));return h}
const FRR=105,FRL={x:-35,z:640,r:30},FRH=[{x:45,z:628}];
function frShore(x,z){const a=Math.atan2(z-600,x);return 205+12*Math.sin(a*3+.7)+8*Math.sin(a*5+2)+5*Math.sin(a*11)}
function inTown(x,z,p){p=p||0;return x>-75-p&&x<75+p&&z>392-p&&z<492+p}
function forestY(x,z){
  if(Math.abs(x)<7.2&&z>284&&z<394){const t=(z-286)/106;return .15+6.5*Math.sin(PI*Math.min(1,Math.max(0,t)))}
  const r=Math.hypot(x,z-600);if(r>255)return null;const sh=frShore(x,z);let h=r<sh-20?.15:r<sh?.12:.12-(r-sh)*.07;
  let f=smooth(sh-22,sh-70,r);const tw=inTown(x,z,0)?1:inTown(x,z,24)?.6:0;f*=1-tw;if(Math.abs(x)<14&&z<500)f*=smooth(0,30,Math.abs(x)-6);
  const hn=Math.sin(x*.035)*Math.cos(z*.031)+.6*Math.sin(x*.071+z*.052+1.3);const dh=Math.hypot(x-FRH[0].x,z-FRH[0].z);
  h+=f*(Math.max(0,hn+.9)*1.6+(dh<62?9*.5*(1+Math.cos(PI*dh/62)):0));
  const ld=Math.hypot(x-FRL.x,z-FRL.z);if(ld<FRL.r+8){const t=Math.min(1,ld/FRL.r);const bed=-.75-2.6*(1-t*t);h=ld<FRL.r?bed:lerp(-.75,h,(ld-FRL.r)/8)}
  return h}
/*@include src/israel_gy.js*/let INTON=false,FPON=false;const INTB={x0:0,x1:0,z0:0,z1:0,y:60};
/*@include src/wild_gy.js*/
/*@include src/ext/eydata.js*//*@include src/ey_gy.js*/
/*@include src/ext/eyroofs.js*//*@include src/ext/eyroofc.js*//*@include src/eycal.js*/
/*@include src/preup.js*/
function groundY(x,z){
  if(INTON&&x>2900)return INTB.y;
  {const ig=window.__INPGY;if(ig){const r=ig(x,z);if(r!==null)return r}}
  {const mg=window.__MALLGY;if(mg){const r=mg(x,z);if(r!==null)return r}}
  {const kg=window.__KARGY;if(kg){const r=kg(x,z);if(r!==null)return r}}
  {const hg=window.__H8GY;if(hg){const r=hg(x,z);if(r>-99)return r}}
  {const sg=window.__STRIPGY;if(sg){const r=sg(x,z);if(r!==null)return r}}
  const ax=Math.abs(x),az=Math.abs(z);
  if(ax<HALF+RH&&az<HALF+RH){
    const u=((x+HALF)%P+P)%P,v=((z+HALF)%P+P)%P;
    return u>RH&&u<P-RH&&v>RH&&v<P-RH?.15:0;
  }
  if(ax<272&&az<272)return .15;
  if(x>286&&x<350&&z>-322&&z<322)return .12;
  {const hy=hwyY(x,z);if(hy!==null)return hy}
  {const eg=window.__EYGY;if(eg){const r=eg(x,z);if(r!==null)return r}}
  {const yy=EYG.y(x,z);if(yy!==null)return yy}
  {const wy=wildY(x,z);if(wy!==null){if(WLG.mg(x,z)){let m=wy;const ey=eastY(x,z);if(ey!==null&&ey>m)m=ey;const fy=forestY(x,z);if(fy!==null&&fy>m)m=fy;const cy=cityY(x,z);if(cy!==null&&cy>m)m=cy;return m}return wy}}
  {const ey=eastY(x,z);if(ey!==null)return ey}
  {const cy=cityY(x,z);if(cy!==null)return cy}
  {const iy=islandY(x,z);if(iy!==null){const d=isleD(x,z);return Math.max(iy,d<292?.1:.1-(d-292)*.055)}}
  {const fy=forestY(x,z);if(fy!==null){const d=isleD(x,z);return Math.max(fy,d<292?.1:.1-(d-292)*.055)}}
  if(onPier(x,z))return .15;
  const r=rampH(x,z);if(r>0)return r+.1;
  const d=isleD(x,z);return d<292?.1:.1-(d-292)*.055;
}

