/* Dumps the Even Yehuda road (RA) and sidewalk (SW) polygons from eydata.js to JSON (original coords) for the GovMap tools. Usage: node dumpra.js out.json */
const fs=require('fs');eval(fs.readFileSync('/home/user/white-city/src/ext/eydata.js','utf8')+';global.EYD=EYD');
const D=EYD,B=D.box;const dec=r=>{const o=[];let x=0,z=0;for(let i=0;i<r.length;i+=2){x+=r[i];z+=r[i+1];o.push([+(B[0]+x/10).toFixed(1),+(B[2]+z/10).toFixed(1)])}return o};
// each entry is one polygon = list of rings (outer + holes, even-odd)
const out=[];for(const p of D.RA){const pp=Array.isArray(p[0])?p:[p];try{out.push(pp.map(dec))}catch(e){}}
const sw=[];if(D.SW)for(const p of D.SW){const pp=Array.isArray(p[0])?p:[p];try{sw.push(pp.map(dec))}catch(e){}}
fs.writeFileSync(process.argv[2],JSON.stringify({ra:out,sw}));console.log(out.length,sw.length,Object.keys(D).join(','));
