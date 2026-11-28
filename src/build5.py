import sys
RB=open('rbload.js').read();RG=open('rbgame.js').read()
R=[
("/* ---------- cars ---------- */",RB+"\n"+RG+"\n/* ---------- cars ---------- */"),
("m.visible=true;const LL=LOOKS[look.g],g=d<15*15?hiGeo(LL):LL.lo;if(m.geometry!==g)m.geometry=g;",
 "m.visible=true;const LL=LOOKS[look.g],A=rbLook(LL),g=A?A.geo:d<15*15?hiGeo(LL):LL.lo;if(m.geometry!==g){m.geometry=g;m.material=A?A.mats:PM;rbSkel(o,A)}"),
("m.scale.setScalar(look.k*(LOOKS[look.g].def.sex==='f'?.93:1));","m.scale.setScalar(look.k*(A?1:LOOKS[look.g].def.sex==='f'?.93:1));"),
("applyPose(o.b,h.pose);mocapPose(h,o.b,dt,c);","applyPose(o.b,h.pose);mocapPose(h,o.b,dt,c);if(o.hipOff)o.b[0].position.y+=o.hipOff;"),
("  for(let k=n;k<MAXB;k++)pool[k].m.visible=false;\n}","  for(let k=n;k<MAXB;k++)pool[k].m.visible=false;\n  rbSweep();\n}"),
("ey=clamp(wrap(a-h.h-h.pose[NY]),-.55,.55);","m.updateMatrixWorld(true);const he=o.b[3].matrixWorld.elements,hy=Math.atan2(he[8],he[10]);ey=clamp(wrap(a-hy),-.5,.5);"),
("let sp=aiming&&inp.aim?2.4:run?7:3.9;","let sp=aiming&&inp.aim?2.4:run?7:inp.walk?1.5:3.9;"),
("  else if(code==='KeyC'){","  else if(code==='KeyX'){inp.walk=!inp.walk;toast('',inp.walk?'הליכה':'ריצה קלה',1.2)}\n  else if(code==='KeyC'){"),
("['Shift','ריצה'],","['Shift','ספרינט'],['X','הליכה / ריצה קלה'],"),
("const tvx=mx*sp,tvz=mz*sp,g=h.onG?(h.down>0?3:13):1.6;","const tvx=mx*sp,tvz=mz*sp,g=h.onG?(h.down>0?3:(Math.hypot(tvx,tvz)>Math.hypot(h.vx,h.vz)+.3?(sp>5?2.6:4.5):7.5)):1.6;"),
("else if(mx||mz)h.h=wrap(h.h+wrap(Math.atan2(mx,mz)-h.h)*Math.min(1,dt*12));","else if(mx||mz)h.h=wrap(h.h+wrap(Math.atan2(mx,mz)-h.h)*Math.min(1,dt*8));"),
]
for fn in sys.argv[1:]:
  s=open(fn).read()
  s=s.replace('</body>','<div id="buildtag" style="position:fixed;left:8px;bottom:6px;font:12px sans-serif;color:#fff;background:#0008;padding:2px 6px;border-radius:4px;z-index:99999;pointer-events:none">גרסה 35 · שכונות חדשות: רמת גן, פתח תקווה, סביון, מודיעין · מאות בתים חדשים · תריסים</div></body>',1)
  for a,b in R:
    n=s.count(a)
    if n!=1: raise SystemExit('pattern count %d in %s: %s'%(n,fn,a[:70]))
    s=s.replace(a,b)
  open(fn,'w').write(s)
print('build5 ok')
