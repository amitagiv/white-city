import sys
MPJS=open('net.js').read()+'\n'+open('mp.js').read()
R=[
("/* ---------- cars ---------- */",MPJS+"\n/* ---------- cars ---------- */"),
("const h=humans[k];if(h===player.hum)continue;const d=pd(h);","const h=humans[k];if(h===player.hum)continue;if(h.remote){MP.step(h,dt);continue}const d=pd(h);"),
("for(const c of cars.slice()){if(c.gone)continue;","for(const c of cars.slice()){if(c.gone)continue;if(c.remote)continue;"),
("if(c.dead||!(p||c.ai&&c.ai.crew!==0)||c.hideDrv)continue;","if(c.dead||!(p||c.remote||c.ai&&c.ai.crew!==0)||c.hideDrv)continue;"),
("function nearestCar(r){let best=null,bd=r;for(const c of cars){if(c.dead||c.driver===player)continue;","function nearestCar(r){let best=null,bd=r;for(const c of cars){if(c.dead||c.remote||c.driver===player)continue;"),
("hurtHuman(best,w==='bat'?42:h.kick?28:20,'player',dx*2.4,dz*2.4,w==='bat'?Math.random()<.6:h.kick||Math.random()<.15)","(best.remote?MP.hit(best,w==='bat'?42:h.kick?28:20,dx*2.4,dz*2.4,w==='bat'||h.kick):0),hurtHuman(best,w==='bat'?42:h.kick?28:20,'player',dx*2.4,dz*2.4,w==='bat'?Math.random()<.6:h.kick||Math.random()<.15)"),
("NAT.frame(live?dt:0);audioFrame(dt);renderFrame();","NAT.frame(live?dt:0);MP.send(dt);MP.frame();audioFrame(dt);renderFrame();"),
]
for fn in sys.argv[1:]:
  s=open(fn).read()
  for a,b in R:
    n=s.count(a)
    if n!=1: raise SystemExit('pattern count %d in %s: %s'%(n,fn,a[:70]))
    s=s.replace(a,b)
  open(fn,'w').write(s)
print('build8 ok')
