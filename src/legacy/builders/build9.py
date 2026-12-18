import sys
EJ=open('ext/emotes.js').read()+open('emote.js').read()
R=[
("/* ---------- cars ---------- */",EJ+"\n/* ---------- cars ---------- */"),
("mocapPose(h,o.b,dt,c);if(o.hipOff)","mocapPose(h,o.b,dt,c);emotePose(h,o.b,dt,c);if(o.hipOff)"),
("const h=player.hum,[ax,ay]=axis();player.inv=Math.max(0,player.inv-dt);updateReload(dt);","const h=player.hum,[ax,ay]=axis();player.inv=Math.max(0,player.inv-dt);updateReload(dt);if(h.emote&&!h.emote.stop&&(ax||ay||inp.fire||inp.k.Space||player.car||inp.aim))stopEmote(h);"),
("    if(h.kind==='ped')ped++;","    if(h.kind==='ped')ped++;ambientEmote(h,dt);if(h.emote&&(h.sp||0)>.6)stopEmote(h);"),
("  else if(code==='KeyQ')cycleWeapon(1);","  else if(code==='KeyG'){EMUI.toggle()}\n  else if(code==='KeyQ')cycleWeapon(1);"),
("['X','הליכה / ריצה קלה'],","['X','הליכה / ריצה קלה'],['G','תפריט אנימציות (29 פעולות)'],"),
]
for fn in sys.argv[1:]:
  s=open(fn).read()
  for a,b in R:
    n=s.count(a)
    if n!=1: raise SystemExit('pattern count %d in %s: %s'%(n,fn,a[:70]))
    s=s.replace(a,b)
  open(fn,'w').write(s)
print('build9 ok')
