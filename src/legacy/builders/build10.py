import sys
AJ=open('air.js').read()
R=[
("/* ---------- cars ---------- */",AJ+"\n/* ---------- cars ---------- */"),
("function syncFocus(){const o=player.car||player.hum;","function syncFocus(){const o=player.veh?player.veh.p:(player.car||player.hum);"),
("  if(player.car&&carZoom===3){cockpitCam(dt,moved);return}","  if(player.veh){VEH.camera(dt,moved);return}\n  if(player.car&&carZoom===3){cockpitCam(dt,moved);return}"),
("updateReload(dt);if(h.emote","updateReload(dt);if(player.veh){VEH.control(dt);syncFocus();return}if(h.emote"),
("function act(code){","function act(code){if(VEH.act(code))return;"),
("updateAmbient(dt);NAT.update(dt);","updateAmbient(dt);NAT.update(dt);VEH.update(dt);"),
("MP.send(dt);MP.frame();","MP.send(dt);MP.frame();VEH.frame(live?dt:0);"),
("  if(onPier(x,z))return .15;","  if(x>286&&x<350&&z>-322&&z<322)return .12;\n  if(onPier(x,z))return .15;"),
("function respawn(){","function respawn(){if(player.veh){const V=player.veh;player.veh=null;V.driver=false;V.m.pil.visible=false;player.hum.hide=false}"),
("['G','תפריט אנימציות (29 פעולות)'],","['G','תפריט אנימציות (29 פעולות)'],['F ליד מטוס/סירה','כניסה · במטוס: Shift/Ctrl מצערת, W/S, A/D, Q/E, V מדפים'],"),
("  return l}\nconst mini=","  VEH.blips(l);return l}\nconst mini="),
("b.position.set(-366,-.9,-8);b.castShadow=true;scene.add(b);game.boat=b}","b.position.set(-366,-.9,-8);b.visible=false;game.boat=b}"),
]
for fn in sys.argv[1:]:
  s=open(fn).read()
  for a,b in R:
    n=s.count(a)
    if n!=1: raise SystemExit('pattern count %d in %s: %s'%(n,fn,a[:70]))
    s=s.replace(a,b)
  open(fn,'w').write(s)
print('build10 ok')
