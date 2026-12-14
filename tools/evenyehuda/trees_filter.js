const fs=require('fs');eval(fs.readFileSync('/home/user/white-city/src/ext/eydata.js','utf8')+';global.EYD=EYD');
const D=EYD,B=D.box;
const dec=r=>{const o=[];let x=0,z=0;for(let i=0;i<r.length;i+=2){x+=r[i];z+=r[i+1];o.push([B[0]+x/10,B[2]+z/10])}return o};
const pip=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
const EYR=dec(D.EY[0][0]);
// 1 m raster of buildings + roads
const MR=1,MW=Math.ceil((B[1]-B[0])/MR),MH=Math.ceil((B[3]-B[2])/MR),M=new Uint8Array(MW*MH);
function fill(P,bit){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const q of P){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1])}
  for(let z=Math.floor(z0);z<=z1;z++)for(let x=Math.floor(x0);x<=x1;x++)if(pip(P,x+.5,z+.5)){const i=x-B[0],j=z-B[2];if(i>=0&&j>=0&&i<MW&&j<MH)M[j*MW+i]|=bit}}
for(const b of D.B)fill(dec(b[8]),4);
const polysOf=a=>a.map(p=>p.map(dec));
let nr=0;for(const p of D.RA){const pp=Array.isArray(p[0])?p:[p];for(const r of pp){try{fill(dec(r),1);nr++}catch(e){}}}
const mk=(x,z)=>{const i=Math.floor(x-B[0]),j=Math.floor(z-B[2]);return i<0||j<0||i>=MW||j>=MH?0:M[j*MW+i]};
const T=JSON.parse(fs.readFileSync(process.argv[2]));
const out=[],bo=[];let skip={out:0,road:0,bld:0};
for(const[x,z,r]of T.t){if(!pip(EYR,x,z)){skip.out++;continue}const m=mk(x,z);if(m&4){skip.bld++;continue}if(m&1){if(r<3){skip.road++;continue}}out.push(Math.round(x*10-B[0]*10),Math.round(z*10-B[2]*10),Math.round(r*10))}
for(const[x,z,r]of T.b){if(!pip(EYR,x,z))continue;const m=mk(x,z);if(m&5)continue;bo.push(Math.round(x*10-B[0]*10),Math.round(z*10-B[2]*10),Math.round(r*10))}
console.log('roads',nr,'trees',out.length/3,'bushes',bo.length/3,skip);
fs.writeFileSync('/home/user/white-city/src/ext/eytrees.js','/* Even Yehuda tree crowns (x,z,radius in dm, relative to EYD.box) traced from aerial imagery by tools/evenyehuda/trees.py: position and crown size of every tree in town. */\nconst EYTR={t:['+out.join(',')+'],b:['+bo.join(',')+']};\n');
