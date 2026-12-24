// reads a binary batch [n]{nv,nt,target,err(f32) , pos f32*3, attr f32*5 (normal, uv), idx u32}, writes the simplified index lists (meshoptimizer keeps texture seams closed)
import fs from 'fs';import{createRequire}from'module';const q=createRequire(new URL('../../chars/package.json',import.meta.url));const{MeshoptSimplifier:S}=await import(q.resolve('meshoptimizer'));await S.ready;
const b=fs.readFileSync(process.argv[2]),B=b.buffer.slice(b.byteOffset,b.byteOffset+b.length);let o=0;const n=new Uint32Array(B,0,1)[0];o=4;const out=[];
for(let i=0;i<n;i++){const[nv,nt,tg]=new Uint32Array(B,o,3),er=new Float32Array(B,o+12,1)[0];o+=16;const P=new Float32Array(B,o,nv*3);o+=nv*12;const A=new Float32Array(B,o,nv*5);o+=nv*20;const I=new Uint32Array(B,o,nt*3);o+=nt*12;
let r=I;if(tg<nt){r=S.simplifyWithAttributes(I,P,3,A,5,[.35,.35,.35,.6,.6],null,tg*3,er,['Prune'])[0]}
out.push(Buffer.from(new Uint32Array([r.length/3]).buffer),Buffer.from(r.buffer,r.byteOffset,r.byteLength))}
fs.writeFileSync(process.argv[3],Buffer.concat(out));
