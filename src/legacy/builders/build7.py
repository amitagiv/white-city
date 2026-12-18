import sys
W=open('weather.js').read()
R=[
("function addMesh(g,m,cast,recv){",W+"\nfunction addMesh(g,m,cast,recv){"),
("bFac.forEach((b,k)=>b.i.length&&addMesh(b.geo(),FAC[k],true));\naddMesh(bPlain.geo(),vc(),true);","FAC.forEach(m=>weather(m,0));bFac.forEach((b,k)=>b.i.length&&addMesh(b.geo(),FAC[k],true));\naddMesh(bPlain.geo(),weather(vc(),3),true);"),
("addMesh(bPave.geo(),vc({map:gPave.map,normalMap:gPave.normalMap}));","addMesh(bPave.geo(),weather(vc({map:gPave.map,normalMap:gPave.normalMap}),1));"),
("addMesh(bLot.geo(),vc({map:gAsphalt.map,normalMap:gAsphalt.normalMap}));","addMesh(bLot.geo(),weather(vc({map:gAsphalt.map,normalMap:gAsphalt.normalMap}),2));"),
("addMesh(b.geo(),vc({map:gAsphalt.map,normalMap:gAsphalt.normalMap,roughness:.8}))","addMesh(b.geo(),weather(vc({map:gAsphalt.map,normalMap:gAsphalt.normalMap,roughness:.8}),2))"),
]
for fn in sys.argv[1:]:
  s=open(fn).read()
  for a,b in R:
    n=s.count(a)
    if n!=1: raise SystemExit('pattern count %d in %s: %s'%(n,fn,a[:70]))
    s=s.replace(a,b)
  open(fn,'w').write(s)
print('build7 ok')
