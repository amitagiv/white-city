/* ---------- v61 אבן יהודה: terrain of the real town (1:1, north up). EYD (src/ext/eydata.js) holds the real map: OpenStreetMap /
   Overture buildings, roads, land use and places, and elevation from AWS Terrain Tiles on a 20 m grid.
   v71: the whole real map is moved by EYSH (north of Tel Aviv, the centre of the new map): box x 150..3650, z -8750..-2350.
   Every coordinate decoded from EYD is relative to the box, so moving the box moves the town. The edges blend over 300 m into the
   surrounding Sharon land (WLG regions). ---------- */
const EYSH=[-1500,-4800];
const EYG=(()=>{
  const D=EYD;D.box=[D.box[0]+EYSH[0],D.box[1]+EYSH[0],D.box[2]+EYSH[1],D.box[3]+EYSH[1]];
  const B=D.box,dm=D.dem,S=dm.s,NX=dm.nx,NZ=dm.nz;
  const raw=atob(dm.d),H=new Float32Array(raw.length);for(let i=0;i<raw.length;i++)H[i]=dm.h0+raw.charCodeAt(i)*dm.q;{const sg=1.2,r=3,w=[];// v108: the real relief (light blur of the 20 m DEM only; v99 kept 10 % of it)
  for(let k=-r;k<=r;k++)w.push(Math.exp(-k*k/(2*sg*sg)));const T=new Float32Array(H.length);for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){let s=0,ws=0;for(let k=-r;k<=r;k++){const ii=i+k;if(ii<0||ii>=NX)continue;s+=H[j*NX+ii]*w[k+r];ws+=w[k+r]}T[j*NX+i]=s/ws}for(let i=0;i<NX;i++)for(let j=0;j<NZ;j++){let s=0,ws=0;for(let k=-r;k<=r;k++){const jj=j+k;if(jj<0||jj>=NZ)continue;s+=T[jj*NX+i]*w[k+r];ws+=w[k+r]}const L=s/ws;H[j*NX+i]=L}}
  const sm=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x)};
  const g=(i,j)=>H[(j<0?0:j>=NZ?NZ-1:j)*NX+(i<0?0:i>=NX?NX-1:i)];
  const cr=(p0,p1,p2,p3,t)=>p1+.5*t*(p2-p0+t*(2*p0-5*p1+4*p2-p3+t*(3*(p1-p2)+p3-p0)));
  function dem(x,z){const fi=(x-B[0])/S,fj=(z-B[2])/S,i=Math.floor(fi),j=Math.floor(fj),tx=fi-i,tz=fj-j;
    const r=k=>cr(g(i-1,j+k),g(i,j+k),g(i+1,j+k),g(i+2,j+k),tx);return cr(r(-1),r(0),r(1),r(2),tz)}
  // no sea inside the box any more (kept for the land-use texture's beach pass)
  const coast=()=>1e9;
  // the land just outside each edge (sampled every 6 m, cached)
  const EC=new Map(),BL=300;
  const KP=[4119+EYSH[0],-998+EYSH[1],48,40,null];
  function edge(e,t){const k=e*1e6+Math.round(t/6);let v=EC.get(k);if(v===undefined){const q=Math.round(t/6)*6;let w=null;
      try{w=e===0?wildY(B[0]-8,q):e===1?wildY(B[1]+8,q):e===2?wildY(q,B[2]-8):wildY(q,B[3]+8)}catch(x){}
      v=w===null?NaN:w;EC.set(k,v)}return v}
  const eAt=(e,t)=>{const a=Math.floor(t/6)*6,f=(t-a)/6,v0=edge(e,a),v1=edge(e,a+6);return v0!==v0?v1:v1!==v1?v0:v0+(v1-v0)*f};
  function y(x,z){if(x<B[0]||x>B[1]||z<B[2]||z>B[3])return null;
    let h=dem(x,z);const d=[x-B[0],B[1]-x,z-B[2],B[3]-z];
    for(let e=0;e<4;e++){if(d[e]>=BL)continue;const t=eAt(e,e<2?z:x);if(t!==t)continue;h+=(t-h)*(1-sm(0,BL,d[e]))}
    // v80: מרכז קרסו stands on a levelled site (the DEM drops ~4 m across it): flat pad at the mean ground of the footprint, blended over 28 m
    {const dx=Math.abs(x-KP[0])-KP[2],dz=Math.abs(z-KP[1])-KP[3],d=Math.max(dx,dz);if(d<28){if(KP[4]===null){let s=0,n=0;for(let u=-32;u<=32;u+=2)for(let v=-25;v<=25;v+=2){s+=dem(KP[0]+u,KP[1]+v);n++}KP[4]=s/n}h=KP[4]+(h-KP[4])*sm(0,28,d)}}
    // v146: כפר הנוער הדסים: the lower path and the class yard are level, and the ground beside the brick path falls to the foot of its steps
    if(x>2215&&x<2300&&z>-7740&&z<-7640){const o=Math.max(2242-x,x-2274,-7714-z,z+7696,0);if(o<18)h=45.35+(h-45.35)*sm(0,18,o);
      if(z>-7696){const dx=Math.abs(x-2269.6),t=z>-7670?47.2+(z+7670)*.03:z>-7680?45.95+(z+7680)*.125:z>-7690?45.5+(z+7690)*.045:45.35+(z+7700)*.015,w=(1-sm(5,14,dx))*(1-sm(-7662,-7650,z));h+=(t-h)*w}}
    if(window.__EYAP){const a=window.__EYAP(x,z);if(a>h)h=a}
    return h}
  const inBox=(x,z)=>x>B[0]&&x<B[1]&&z>B[2]&&z<B[3];
  return{y,dem,coast,inBox,B}
})();
