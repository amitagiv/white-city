import fs from 'fs';import {MeshoptSimplifier as S} from 'meshoptimizer';
const d=process.argv[2],m=JSON.parse(fs.readFileSync(d+'/m.json')),f=(n,T)=>{const b=fs.readFileSync(d+'/'+n);return new T(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))};
await S.ready;const P=f('p',Float32Array),A=f('a',Float32Array),I=f('i',Uint32Array),out=[],G=[];
for(const[s,c,k]of m.G){const ix=I.slice(s,s+c),n=m.mats[k],r=n==='head'?m.ratio[0]:n==='body'?m.ratio[1]:m.ratio[2];
  const [o]=r>=1?[ix]:S.simplifyWithAttributes(ix,P,3,A,5,n==='head'?[.5,.5,.5,.35,.35]:[.35,.35,.35,1.2,1.2],null,Math.floor(c*r/3)*3,m.err,[]);G.push([out.length,o.length,k]);for(const v of o)out.push(v)}
fs.writeFileSync(d+'/o',Buffer.from(new Uint32Array(out).buffer));fs.writeFileSync(d+'/g.json',JSON.stringify(G));
