import sys,base64
T='ext/tex/'
def b64(f,m):return 'data:%s;base64,'%m+base64.b64encode(open(T+f,'rb').read()).decode()
NTX='const NTX={bark:"%s",barkn:"%s",oak:"%s",ash:"%s"};\n'%(b64('bark_c.jpg','image/jpeg'),b64('bark_n.jpg','image/jpeg'),b64('oak_s.png','image/png'),b64('ash_s.png','image/png'))
EZ=open('ext/ezt.js').read()
NA=open('nature.js').read()
R=[
("/* ---------- instanced props ---------- */",NTX+EZ+'\n'+NA+"\n/* ---------- instanced props ---------- */"),
("bushes=[],umbrellas=[];","bushes=[],umbrellas=[],laundryBal=[],roofs=[];"),
("if(kind==='home'){const k=Math.max(1,Math.floor(w*d/58));","if(kind==='home'){const s0=solar.length,d0=dishes.length,b0=bushes.length;let pg=false;const k=Math.max(1,Math.floor(w*d/58));"),
("if(sr()<.4){const px=x-w*.25","if(pg=sr()<.4){const px=x-w*.25"),
("y+.5,z+(sr()<.5?1:-1)*(d/2-.9),srr(.35,.6)]);\n  }else for","y+.5,z+(sr()<.5?1:-1)*(d/2-.9),srr(.35,.6)]);\n    roofs.push({x,y,z,w,d,sol:solar.slice(s0),dish:dishes.slice(d0),bush:bushes.slice(b0),perg:pg});\n  }else for"),
("if(sr()<.3)for(let k=-1;k<=1;k++)bPlain.quad2([x+nx*(dep+.02)+rx*k*.62,y+.75,z+nz*(dep+.02)+rz*k*.62],[rx*.24,0,rz*.24],[0,.38,0],[nx,0,nz],[0,0,1,1],C(spick(['#e8e4da','#d9483b','#3f86a8','#e8b23f','#7aa56a'])));",
 "if(sr()<.3){const cs=[0,1,2].map(()=>spick(['#e8e4da','#d9483b','#3f86a8','#e8b23f','#7aa56a']));laundryBal.push([x,y,z,nx,nz,len,dep,cs,style])}"),
("inst(trunk,vc(),trees,f,true);const c=inst(foliage(44,1.75,3.75,.95,.82),leafMat,trees,f,true);c.customDepthMaterial=leafDepth;","NAT.trees(trees);"),
("leafMat,bushes,o=>TR(o[0],o[1],o[2],0,o[0]*5+o[2],0,o[3]),true).customDepthMaterial=leafDepth;","NAT.bushMat,bushes,o=>TR(o[0],o[1],o[2],0,o[0]*5+o[2],0,o[3]),true).customDepthMaterial=NAT.bushDepth;NAT.laundry();"),
("inst(merge([{g:new THREE.CylinderGeometry(.27,.23,.85,14)","NAT.props(merge([{g:new THREE.CylinderGeometry(.27,.23,.85,14)"),
(",vc(),bins,o=>T_(o[0],.15,o[1]),true);",",vc());"),
("updateActs(dt);updateShops(dt);updateAmbient(dt);","updateActs(dt);updateShops(dt);updateAmbient(dt);NAT.update(dt);"),
("audioFrame(dt);renderFrame();","NAT.frame(live?dt:0);audioFrame(dt);renderFrame();"),
("}else sfx('swing');return}","}else if(!NAT.hit(h,w))sfx('swing');return}"),
("shake=Math.max(shake,1-hyp(c.x-focus.x,c.z-focus.z)/50);","shake=Math.max(shake,1-hyp(c.x-focus.x,c.z-focus.z)/50);NAT.blast(c.x,c.z,9,14);"),
]
for fn in sys.argv[1:]:
  s=open(fn).read()
  for a,b in R:
    n=s.count(a)
    if n!=1: raise SystemExit('pattern count %d in %s: %s'%(n,fn,a[:70]))
    s=s.replace(a,b)
  open(fn,'w').write(s)
print('build4 ok')
