import sys
# v41: first-person fixes — vehicle model synced to physics before the camera is placed (no lag/jitter at speed),
# car cockpit view locked to the car (no swimming when turning)
R = [
 ("function camera_(dt,moved){", "function camera_(dt,moved){place(player.veh);player.veh.m.G.updateMatrixWorld(true);"),
 ("if(moved>1.1){camYaw=wrap(camYaw+wrap(c.h-camYaw)*Math.min(1,dt*7));camPitch=lerp(camPitch,-.07,Math.min(1,dt*4))}\n  else{const rel=wrap(camYaw-c.h);if(Math.abs(rel)>2.1)camYaw=wrap(c.h+Math.sign(rel)*2.1);camPitch=clamp(camPitch,-.7,.35)}",
  "if(c._fh===undefined)c._fh=c.h;let rel=wrap(camYaw-c._fh);if(moved>1.1){rel*=Math.exp(-dt*5);camPitch=lerp(camPitch,-.07,Math.min(1,dt*4))}rel=clamp(rel,-2.1,2.1);camYaw=wrap(c.h+rel);c._fh=c.h;camPitch=clamp(camPitch,-.7,.35);"),
 ("גרסה 40 · ", "גרסה 41 · מטוסי קרב חדשים · תיקון גוף ראשון · "),
]
for fn in sys.argv[1:]:
    s = open(fn).read()
    for a, b in R:
        c = s.count(a); assert c == 1, (fn, c, a[:60]); s = s.replace(a, b)
    open(fn, 'w').write(s)
print('build31 ok')
