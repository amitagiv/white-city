// v173: distance versions of the heavy parts of a car: node tools/models/carlod.mjs file.glb ...   Each gets a node "far_<name>" that shares the points of the
// full part and only has a shorter triangle list (realcars.js swaps the two by distance). Run after carinner.py; running it again replaces the old ones.
import fs from 'fs';import{createRequire}from'module';const q=createRequire(new URL('../chars/package.json',import.meta.url));const{MeshoptSimplifier:S}=await import(q.resolve('meshoptimizer'));await S.ready;
const CT={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},NC={SCALAR:1,VEC2:2,VEC3:3,VEC4:4};
for(const f of process.argv.slice(2)){const b=fs.readFileSync(f),n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n).toString());let bin=Buffer.from(b.subarray(28+n,28+n+j.buffers[0].byteLength));
  const lite=/_l\.glb$/.test(f);
  if(j.extras_far||j.extras&&j.extras.farN){const N=j.extras.farN;j.nodes.length=N[0];j.meshes.length=N[1];j.accessors.length=N[2];j.bufferViews.length=N[3];bin=bin.subarray(0,N[4]);j.scenes[0].nodes=j.scenes[0].nodes.filter(i=>i<N[0])}
  const base=[j.nodes.length,j.meshes.length,j.accessors.length,j.bufferViews.length,bin.length],add=[];let off=bin.length,t0=0,t1=0;
  const acc=(i,c)=>{const a=j.accessors[i],v=j.bufferViews[a.bufferView],T=CT[a.componentType],k=NC[a.type],st=v.byteStride||T.BYTES_PER_ELEMENT*k,o=(v.byteOffset||0)+(a.byteOffset||0),R=new Float32Array(a.count*c),dv=new DataView(bin.buffer,bin.byteOffset);const g={5120:'getInt8',5121:'getUint8',5122:'getInt16',5123:'getUint16',5125:'getUint32',5126:'getFloat32'}[a.componentType];
    for(let e=0;e<a.count;e++)for(let q=0;q<c;q++)R[e*c+q]=dv[g](o+e*st+q*T.BYTES_PER_ELEMENT,true);return R};
  for(const nd of j.nodes.slice(0,base[0])){if(nd.mesh===undefined||/^(far|brake|steer)/.test(nd.name))continue;const p=j.meshes[nd.mesh].primitives[0],I=Uint32Array.from(acc(p.indices,1)),nt=I.length/3;if(nt<(lite?700:1200))continue;
    const P=acc(p.attributes.POSITION,3),s=(nd.scale||[1,1,1]);for(let i=0;i<P.length;i++)P[i]*=s[i%3];const lamp=/lampx/.test(nd.name),inn=/^int/.test(nd.name),wh=/^wheel/.test(nd.name),paint=/paint/.test(nd.name);
    // points on one spot are one point for the simplifier (it keeps index numbers of the original points)
    const key=new Map(),rm=new Uint32Array(P.length/3);for(let i=0;i<rm.length;i++){const k=Math.round(P[i*3]*5000)+'_'+Math.round(P[i*3+1]*5000)+'_'+Math.round(P[i*3+2]*5000);const h=key.get(k);if(h===undefined){key.set(k,i);rm[i]=i}else rm[i]=h}
    const K=lamp?.08:inn?.22:wh?.3:paint?.42:.3,tg=Math.max(120,Math.floor(nt*K))*3,sz=P.reduce((m,v)=>Math.max(m,Math.abs(v)),0),er=(lamp?.02:inn?.03:wh?.012*.4:paint?.006:.018)/sz/2;let r;
    const NM=p.attributes.NORMAL!==undefined?acc(p.attributes.NORMAL,3):null;if(NM)for(let i=0;i<NM.length;i++)NM[i]/=127;
    r=NM&&!lamp?S.simplifyWithAttributes(I,P,3,NM,3,[.25,.25,.25],null,tg,er,['Prune'])[0]:S.simplifySloppy?S.simplifySloppy(I,P,3,null,tg,er*2)[0]:S.simplify(I,P,3,tg,er,['Prune'])[0];
    if(r.length>I.length*.75)continue;t0+=nt;t1+=r.length/3;const big=P.length/3>65535,d=big?Uint32Array.from(r):Uint16Array.from(r),B=Buffer.from(d.buffer),pad=(4-off%4)%4;if(pad){add.push(Buffer.alloc(pad));off+=pad}
    j.bufferViews.push({buffer:0,byteOffset:off,byteLength:B.length,target:34963});add.push(B);off+=B.length;j.accessors.push({bufferView:j.bufferViews.length-1,componentType:big?5125:5123,count:d.length,type:'SCALAR'});
    j.meshes.push({name:'far_'+nd.name,primitives:[{...p,indices:j.accessors.length-1}]});j.nodes.push({...nd,name:'far_'+nd.name,mesh:j.meshes.length-1});j.scenes[0].nodes.push(j.nodes.length-1)}
  j.extras={...(j.extras||{}),farN:base};const pad=(4-off%4)%4;if(pad){add.push(Buffer.alloc(pad));off+=pad}
  const out=Buffer.concat([bin,...add]);j.buffers[0].byteLength=out.length;let js=JSON.stringify(j);js+=' '.repeat((4-Buffer.byteLength(js)%4)%4);const J=Buffer.from(js),h=Buffer.alloc(20);h.write('glTF');h.writeUInt32LE(2,4);h.writeUInt32LE(28+J.length+out.length,8);h.writeUInt32LE(J.length,12);h.writeUInt32LE(0x4E4F534A,16);const h2=Buffer.alloc(8);h2.writeUInt32LE(out.length,0);h2.writeUInt32LE(0x004E4942,4);fs.writeFileSync(f,Buffer.concat([h,J,h2,out]));
  console.log(f.split('/').pop(),'near',t0,'far',t1,'+KB',(out.length-base[4])>>10)}
