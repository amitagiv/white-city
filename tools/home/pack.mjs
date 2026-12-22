// Packs the downloaded Poly Haven furniture for the game: one mesh per model, simplified, 512 px (big) / 256 px (small) webp textures, quantised.
//   node tools/home/pack.mjs [out dir] [names…]      list + options in models.json
import {NodeIO,Document} from '@gltf-transform/core';import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {dedup,prune,weld,simplify,quantize,flatten,join,textureCompress,transformMesh,getBounds} from '@gltf-transform/functions';
import {MeshoptSimplifier} from 'meshoptimizer';import sharp from 'sharp';import {Logger} from '@gltf-transform/core';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const H=path.dirname(fileURLToPath(import.meta.url)),RAW=H+'/../../data/raw/phm/m',OUT=process.argv[2]||H+'/../../www/models/home',names=process.argv.slice(3);
const cfg=JSON.parse(fs.readFileSync(H+'/models.json','utf8'));fs.mkdirSync(OUT,{recursive:true});await MeshoptSimplifier.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);const meta=fs.existsSync(OUT+'/meta.json')?JSON.parse(fs.readFileSync(OUT+'/meta.json','utf8')):{};
for(const [n,o] of Object.entries(cfg)){if(names.length&&!names.includes(n))continue;try{
  const d=await io.read(`${RAW}/${n}/${n}.gltf`),root=d.getRoot();d.setLogger(new Logger(Logger.Verbosity.SILENT));
  // keep only the wanted parts of models that come as a set laid out side by side
  if(o.keep){const re=new RegExp(o.keep);for(const nd of root.listNodes())if(nd.getMesh()&&!re.test(nd.getName()))nd.setMesh(null)}
  if(o.parts){console.log(n,root.listNodes().filter(x=>x.getMesh()).map(x=>x.getName()).join(' '))}
  await d.transform(flatten(),dedup(),prune());
  let tr=0;for(const m of root.listMeshes())for(const p of m.listPrimitives()){for(const s of['TANGENT','TEXCOORD_1','TEXCOORD_2','COLOR_0'])if(p.getAttribute(s))p.setAttribute(s,null);tr+=(p.getIndices()||p.getAttribute('POSITION')).getCount()/3}
  const want=o.t||4000;await d.transform(join({keepNamed:false}),weld());
  if(tr>want)await d.transform(simplify({simplifier:MeshoptSimplifier,ratio:want/tr,error:o.e||.03,lockBorder:false}));
  // origin: centre of the footprint, on the floor (wall things: back on z=0, centre height; ceiling things: top at y=0)
  const b=getBounds(root.listScenes()[0]),c=[(b.min[0]+b.max[0])/2,0,(b.min[2]+b.max[2])/2];c[1]=o.on==='ceil'?b.max[1]:o.on==='wall'?(b.min[1]+b.max[1])/2:b.min[1];if(o.on==='wall')c[2]=o.back==='max'?b.max[2]:b.min[2];
  const s=o.s||1,r=(o.r||0)*Math.PI/180;
  for(const sc of root.listScenes()){const g=d.createNode('r').setScale([s,s,s]).setRotation([0,Math.sin(r/2),0,Math.cos(r/2)]);const cs=Math.cos(r),sn=Math.sin(r);g.setTranslation([-(c[0]*cs+c[2]*sn)*s,-c[1]*s,-(-c[0]*sn+c[2]*cs)*s]);for(const ch of sc.listChildren())g.addChild(ch);sc.addChild(g)}
  await d.transform(flatten(),join({keepNamed:false}));for(const nd of root.listNodes()){const m=nd.getMesh();if(m){transformMesh(m,nd.getMatrix());nd.setMatrix([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1])}}
  const px=o.px||512;for(const m of root.listMaterials()){m.setOcclusionTexture(null);if(o.nn)m.setNormalTexture(null);if(!o.mr){const mr=m.getMetallicRoughnessTexture();if(mr){const st=await sharp(Buffer.from(mr.getImage())).stats();m.setMetallicRoughnessTexture(null);m.setRoughnessFactor(Math.round((st.channels[1]||st.channels[0]).mean/2.55)/100);m.setMetallicFactor(st.channels[2]?Math.round(st.channels[2].mean/2.55)/100:0)}}}
  await d.transform(prune(),textureCompress({encoder:sharp,targetFormat:'webp',resize:[px,px],quality:78,effort:5}),quantize({quantizePosition:14,quantizeNormal:8,quantizeTexcoord:12}));
  const bb=getBounds(root.listScenes()[0]),buf=await io.writeBinary(d);fs.writeFileSync(`${OUT}/${n}.glb`,buf);let tt=0;for(const m of root.listMeshes())for(const p of m.listPrimitives())tt+=(p.getIndices()||p.getAttribute('POSITION')).getCount()/3;
  meta[n]={b:[...bb.min,...bb.max].map(x=>Math.round(x*1000)/1000)};console.log(n,'tris',tr|0,'->',tt|0,'prims',root.listMeshes().reduce((a,m)=>a+m.listPrimitives().length,0),(buf.length/1024|0)+'KB',bb.max.map((x,i)=>(x-bb.min[i]).toFixed(2)).join('x'))
 }catch(e){console.log('FAIL',n,e.message)}}
fs.writeFileSync(OUT+'/meta.json',JSON.stringify(meta));
