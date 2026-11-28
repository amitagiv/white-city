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
  if(x<350)h=.12;
  else{h=r1Y(x)+eHills(x,z);
    const az=Math.abs(z);if(x>545&&x<660)h=r1Y(x)+(h-r1Y(x))*smo(9,38,az);    // the Route 1 cut through the hills
    if(x>=JX0&&x<=JX1&&az<=JZ)h=.12+JH;
    if(az>355)h=h+(.12-h)*smo(355,398,az)}                                // north and south of the hills: the flat coastal plain                                   // the city itself is flat
  const f=smo(0,42,-o);h=.12+(h-.12)*f;if(o>0)h=.12-o*.07;
  const d=isleD(x,z),fb=d<292?.1:.1-(d-292)*.055;return Math.max(h,fb)}
