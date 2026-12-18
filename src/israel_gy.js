/* ---------- the eastern mainland: Ben Gurion airport (LLBG), Route 1 up through the Judean hills (שער הגיא), and Jerusalem on its plateau ---------- */
const JH=16,JX0=640,JX1=835,JZ=235;            // Jerusalem plateau: height and extent
const OLDC={x0:770,x1:830,z0:-55,z1:55};      // Old City walls
const eCoastX=z=>890+6*Math.sin(z*.021+.5)+4*Math.sin(z*.057);
const eCoastN=x=>-(752+8*Math.sin(x*.027)+4*Math.sin(x*.061+1));
const eCoastS=x=>x<352?384+8*Math.sin(x*.023+2)+4*Math.sin(x*.07):752+8*Math.sin(x*.023+2)+4*Math.sin(x*.07);
const eCoastW=z=>357+7*Math.sin(z*.031);
const smo=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x)};
// distance outside the coastline (negative = inland)
function eOut(x,z){let o=Math.max(x-eCoastX(z),eCoastN(x)-z,z-eCoastS(x));if(x<350)o=Math.max(o,248-x,284-z);if(z<-350||z>395)o=Math.max(o,eCoastW(z)-x);return o}
const r1Y=x=>.12+JH*smo(545,640,x);           // Route 1 road surface height
function eHills(x,z){const az=Math.abs(z);
  const a1=x<548||x>638?0:26*Math.sin(PI*(x-548)/90),a2=x<600?0:14*smo(JZ,JZ+35,az)*(x>JX1?.6:1);
  const n=.5+.5*Math.sin(x*.045+z*.02)*Math.cos(z*.05-x*.012)+.25*Math.sin(x*.11+z*.083);
  return(a1+a2)*Math.max(0,n)+(x>548&&x<640?2.2*Math.sin(x*.08)*Math.cos(z*.07):0)}
function eastY(x,z){
  if(x<248||z>810||z<-810||x>930)return null;if(x<350&&z<262)return null;
  const o=eOut(x,z);if(o>45)return null;
  let h;
  h=.12;      // v71: no Judean hills or Jerusalem plateau: flat coastal plain east of the airport
  if(0){h=r1Y(x)+eHills(x,z);
    const az=Math.abs(z);if(x>545&&x<660)h=r1Y(x)+(h-r1Y(x))*smo(9,38,az);    // the Route 1 cut through the hills
    if(x>=JX0&&x<=JX1&&az<=JZ)h=.12+JH;
    if(az>355)h=h+(.12-h)*smo(355,398,az)}                                // north and south of the hills: the flat coastal plain                                   // the city itself is flat
  const f=smo(0,42,-o);h=.12+(h-.12)*f;if(o>0)h=.12-o*.07;
  const d=isleD(x,z),fb=d<292?.1:.1-(d-292)*.055;return Math.max(h,fb)}
/* ---------- far cities reached by air (or boat): חיפה in the north, אילת on the Red Sea in the south ---------- */
const HF={x0:120,x1:1020,z0:-3200,z1:-2300},EL={x0:300,x1:1120,z0:3680,z1:4620};
const hfCoastN=x=>-3110+22*Math.sin(x*.008),hfCoastW=z=>165+18*Math.sin(z*.011);
const elCoastS=x=>4420+16*Math.sin(x*.011+1);
function cityY(x,z){return null;   // v71: Haifa and Eilat are gone (the map is the Sharon around Even Yehuda)
  if(x>HF.x0-60&&x<HF.x1+60&&z>HF.z0-60&&z<HF.z1+60){const o=Math.max(hfCoastN(x)-z,hfCoastW(z)-x,x-1000,z+2330);if(o>45)return null;
    let h=.12+100*smo(-2962,-2700,z);if(z>-2955&&z<-2705)h+=2*Math.sin(x*.05)*Math.sin(z*.07)*smo(-2955,-2930,z)*smo(-2705,-2730,z);
    const f=smo(0,30,-o);h=.12+(h-.12)*f;if(o>0)h=.12-o*.07;return h}
  if(x>EL.x0-60&&x<EL.x1+60&&z>EL.z0-60&&z<EL.z1+60){const o=Math.max(z-elCoastS(x),EL.x0-x,x-1110,EL.z0-z);if(o>45)return null;
    if(x>700&&x<752&&z>4358)return -2.2;                                           // the marina
    const n=.5+.5*Math.sin(x*.06+z*.025)*Math.cos(z*.05-x*.02)+.3*Math.sin(x*.17+z*.11);
    let h=.12+Math.max(0,(510-x)/110)**1.3*70*(.65+.5*n)+Math.max(0,(3840-z)/120)**1.2*55*(.6+.5*n)*(1-smo(860,960,x));
    const f=smo(0,30,-o);h=.12+(h-.12)*f;if(o>0)h=.12-o*.07;return h}
  return null}
// ---- v39: causeway highways (and the railway beside them) from the inland suburbs to Haifa (north) and Eilat (south): axis-aligned deck rectangles at y .15
const HWYR=[],HWYR0=[[855,1068,-608,-592],[1052,1081,-2998,-592],[940,1068,-2998,-2982],[1052,1090,-690,-600],[1052,1090,-3000,-2935],
            [855,1158,592,608],[1142,1171,592,3858],[952,1158,3842,3858],[952,968,3842,3910],[1142,1180,600,690],[1142,1180,3780,3858]];
function hwyY(x,z){{const my=milY(x,z);if(my!==null)return my}if(x<850||x>1185)return null;for(const r of HWYR)if(x>=r[0]&&x<=r[1]&&z>=r[2]&&z<=r[3])return .15;return null}
// ---- v40: aircraft carrier (flight deck 18 m above the sea, bow towards -x) and the "Nevatim" island airbase
const CV={x0:-1365,x1:-1035,z0:880,z1:921,y:18,ax:-1040,az:884,bx:-1250,bz:851,hw:14};
const AB={x0:-2470,x1:-1330,z0:-1580,z1:-700,y:.5};const SHOW={x0:-1000,x1:-400,z0:-120,z1:120,y:3,rl:60,ry:.15};const FOLP={x0:-966,x1:-510,z0:236,z1:526,y:3,bx:-900,bw:12};const FOL0=0;function folY(x,z){if(x<FOLP.x0-1||x>FOLP.x1+1||z<SHOW.z1-2||z>FOLP.z1+1)return null;if(x>=FOLP.x0&&x<=FOLP.x1&&z>=FOLP.z0&&z<=FOLP.z1)return FOLP.y;if(Math.abs(x-FOLP.bx)<=FOLP.bw/2+.3&&z>=SHOW.z1-1&&z<FOLP.z0)return FOLP.y;return null}
// ---- v53: LLBG's new runways stand on reclaimed land: flat concrete pads (08/26, the link to the main runway, 12/30, the remote apron)
const RWYPADS=[[25,462,-394,-346],[285,352,-346,-322],[214,266,-1006,-394],[266,362,-640,-394]];
function rwyY(x,z){if(x<25||x>462||z<-1006||z>-322)return null;for(const p of RWYPADS)if(x>=p[0]&&x<=p[1]&&z>=p[2]&&z<=p[3])return .13;return null}
function milY(x,z){{const r=rwyY(x,z);if(r!==null)return r}{const f=folY(x,z);if(f!==null)return f}if(x>SHOW.x0-1&&x<SHOW.x1+SHOW.rl&&z>SHOW.z0-1&&z<SHOW.z1+1){if(x<=SHOW.x1)return z>=SHOW.z0&&z<=SHOW.z1?SHOW.y:null;if(Math.abs(z)<=8)return SHOW.y+(x-SHOW.x1)/SHOW.rl*(SHOW.ry-SHOW.y);return null}
  if(x>-1400&&x<-1000&&z>820&&z<960){if(x>=CV.x0&&x<=CV.x1&&z>=CV.z0&&z<=CV.z1)return CV.y;
    const dx=CV.bx-CV.ax,dz=CV.bz-CV.az,L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L,px=x-CV.ax,pz=z-CV.az,t=px*ux+pz*uz,n=-px*uz+pz*ux;if(t>=-2&&t<=L&&Math.abs(n)<=CV.hw)return CV.y;return null}
  if(x>AB.x0-40&&x<AB.x1+40&&z>AB.z0-40&&z<AB.z1+40){const o=Math.max(AB.x0-x,x-AB.x1,AB.z0-z,z-AB.z1);if(o<=0)return AB.y;return AB.y-o*.09}
  return null}
