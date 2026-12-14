/* ---------- v61 אבן יהודה: terrain of the real town (1:1, north up). EYD (src/ext/eydata.js) holds the real map: OpenStreetMap /
   Overture buildings, roads, land use and places, and elevation from AWS Terrain Tiles on a 20 m grid. The patch sits east of the open land
   (x 1650..5150, z -3950..2450); its west edge blends into השרון / הרי המזרח, the other sides fall to the sea. ---------- */
const EYG=(()=>{
  const D=EYD,B=D.box,dm=D.dem,S=dm.s,NX=dm.nx,NZ=dm.nz,X0=1600,XS=1900;
  const raw=atob(dm.d),H=new Float32Array(raw.length);for(let i=0;i<raw.length;i++)H[i]=dm.h0+raw.charCodeAt(i)*dm.q;
  const sm=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x)};
  const g=(i,j)=>H[(j<0?0:j>=NZ?NZ-1:j)*NX+(i<0?0:i>=NX?NX-1:i)];
  const cr=(p0,p1,p2,p3,t)=>p1+.5*t*(p2-p0+t*(2*p0-5*p1+4*p2-p3+t*(3*(p1-p2)+p3-p0)));
  function dem(x,z){const fi=(x-B[0])/S,fj=(z-B[2])/S,i=Math.floor(fi),j=Math.floor(fj),tx=fi-i,tz=fj-j;
    const r=k=>cr(g(i-1,j+k),g(i,j+k),g(i+1,j+k),g(i+2,j+k),tx);return cr(r(-1),r(0),r(1),r(2),tz)}
  // distance inside the east / north / south coast, with a wavy shoreline
  const coast=(x,z)=>Math.min(B[1]-x,z-B[2],B[3]-z)+Math.sin(x*.0047+1)*28+Math.sin(z*.0061)*22+Math.sin((x+z)*.013)*9;
  const nbC=new Map();
  function nb(z){const k=Math.round(z/4);let v=nbC.get(k);if(v===undefined){let w=null;try{w=wildY(X0,k*4)}catch(e){}v=w===null?-99:w;nbC.set(k,v)}return v}
  function y(x,z){if(x<X0||x>B[1]+80||z<B[2]-80||z>B[3]+80)return null;
    let h=dem(x,z),f=sm(-10,260,coast(x,z));
    if(x<XS){const n=nb(z);if(n>.5){h=n+(h-n)*sm(X0,XS,x)}else f=Math.min(f,sm(X0-10,XS,x))}
    return -4+(h+4)*f}
  const inBox=(x,z)=>x>B[0]&&x<B[1]&&z>B[2]&&z<B[3];
  return{y,dem,coast,inBox,B}
})();
