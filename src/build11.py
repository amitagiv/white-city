import sys
ISL=open('island.js').read()
GY="""function islShore(x,z){const a=Math.atan2(z+640,x);return 150+10*Math.sin(a*3)+6*Math.sin(a*7+1)}
function islandY(x,z){
  if(Math.abs(x)<7.2&&z<-284&&z>-496){const t=(-284-z)/212;return .15+6.5*Math.sin(PI*t)}
  const r=Math.hypot(x,z+640);if(r>185)return null;const sh=islShore(x,z);let h=r<sh-24?.18:r<sh?.12:.12-(r-sh)*.07;
  const dh=Math.hypot(x-60,z+700);if(dh<48)h+=13*.5*(1+Math.cos(PI*dh/48));return h}
"""
R=[
("  if(onPier(x,z))return .15;","  {const iy=islandY(x,z);if(iy!==null){const d=isleD(x,z);return Math.max(iy,d<292?.1:.1-(d-292)*.055)}}\n  if(onPier(x,z))return .15;"),
("function groundY(x,z){",GY+"function groundY(x,z){"),
("Batch.prototype.wall=function(x,y,z,w,h,d,col,tile,ou,ov,ao){","const LEDGES=[];Batch.prototype.wall=function(x,y,z,w,h,d,col,tile,ou,ov,ao){if(h>5&&bFac.includes(this))LEDGES.push({x,y,z,w,h,d,c:col});"),
("FAC.forEach(m=>weather(m,0));",ISL+"\nFAC.forEach(m=>weather(m,0));"),
("const MS=2,MR=400;","const MS=1.6,MR=820;"),
("    if(isleD(h.x,h.z)>340)drown();","    if(isleD(h.x,h.z)>340&&groundY(h.x,h.z)<-1.5&&h.y<-.3&&!player.veh)drown();"),
]
for fn in sys.argv[1:]:
  s=open(fn).read()
  for a,b in R:
    n=s.count(a)
    if n!=1: raise SystemExit('pattern count %d in %s: %s'%(n,fn,a[:70]))
    s=s.replace(a,b)
  open(fn,'w').write(s)
print('build11 ok')
