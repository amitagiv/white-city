import sys
MJ=open('ext/moves.js').read()+open('moves.js').read()
R=[
("else if(mx||mz)h.h=wrap(h.h+wrap(Math.atan2(mx,mz)-h.h)*Math.min(1,dt*8));","else if(mx||mz){const dh=wrap(Math.atan2(mx,mz)-h.h),sp_=h.asp||0;h.h=wrap(h.h+dh*Math.min(1,dt*(Math.abs(dh)>2.3&&sp_<4.5?14:sp_>5.5?5.5:8.5)))}"),
("window.__EMP=Object.fromEntries(Object.entries(EM).map(([k,c])=>[k,c.per]));","window.__EMP=Object.fromEntries(Object.entries(EM).map(([k,c])=>[k,c.per]));\n"+MJ),
("emotePose(h,o.b,dt,c);if(o.hipOff)","emotePose(h,o.b,dt,c);movePose(h,o.b,dt,c);if(o.hipOff)"),
("m.position.set(h.x,h.y+(h.tilt?.14*Math.abs(Math.sin(h.tilt)):0)-(h.swim?.75:0),h.z)","m.position.set(h.x,h.y+(h.tilt?.14*Math.abs(Math.sin(h.tilt)):0),h.z)"),
("    const can=h.down<=0&&!h.hands;let mx=0,mz=0;","    const can=h.down<=0&&!h.hands&&!h.getS;let mx=0,mz=0;"),
("h.swim=groundY(h.x,h.z)<-1.35&&h.y<-1.1;","h.swim=groundY(h.x,h.z)<-1.25&&h.y<-.3;if(h.swim)h.crouch=false;"),
("let sp=aiming&&inp.aim?2.4:run?7:inp.walk?1.5:3.9;if(water)sp*=.5;","let sp=aiming&&inp.aim?2.4:run?7:inp.walk?1.5:3.9;if(h.crouch)sp=run?2.9:1.5;if(h.swim)sp=run?2.7:1.7;else if(water)sp*=.5;if(h.mv&&h.mv.k==='qstop'&&(mx||mz))h.mv.stop=true;"),
("g=h.onG?(h.down>0?3:","g=h.onG?(h.mv&&h.mv.k==='qstop'&&!mx&&!mz?2.4:h.down>0?3:"),
("    if(can&&h.onG&&(inp.k.Space||inp.tb.jump)&&!inp.jumpHeld){h.vy=5.6;h.onG=false}inp.jumpHeld=!!(inp.k.Space||inp.tb.jump);\n    moveHuman(h,dt);h.sp=hyp(h.vx,h.vz);",
 """    const jp=can&&h.onG&&!h.swim&&(inp.k.Space||inp.tb.jump)&&!inp.jumpHeld;inp.jumpHeld=!!(inp.k.Space||inp.tb.jump);
    if(h.mv&&h.mv.lock){moveCtl(h,dt,mx,mz,run,aiming);h.sp=h.mv&&h.mv.k==='diveroll'?2.5:0}
    else{if(jp){if(!tryParkour(h,mx,mz,run)){if((h.asp||0)>5.2&&!aiming){h.crouch=false;playMove(h,'diveroll',{lock:true,sp:1.3,sc:1.3})}
        else if(aiming&&inp.aim&&(mx||mz)){h.h=Math.atan2(mx,mz);playMove(h,'diveroll',{lock:true,sp:1.5,sc:.9,H:h.h})}else{h.vy=5.6;h.onG=false;h.crouch=false}}}
      if(!h.mv&&h.onG&&!h.crouch&&!h.swim&&(h.asp||0)>5&&!mx&&!mz)playMove(h,'qstop',{sp:1.05});
      if(!(h.mv&&h.mv.lock)){moveHuman(h,dt);if(h.swim){h.y=lerp(h.y,-.8+.05*Math.sin(game.time*1.3+h.x*.13),Math.min(1,dt*3));h.vy=0;h.onG=true}}h.sp=hyp(h.vx,h.vz);}"""),
("    if(isleD(h.x,h.z)>340&&groundY(h.x,h.z)<-1.5&&h.y<-.3&&!player.veh)drown();","    if(h.swim&&isleD(h.x,h.z)>1050){const l=hyp(h.x,h.z+200)||1;h.x-=h.x/l*dt*4;h.z-=(h.z+200)/l*dt*4;if(!h.farT||game.time-h.farT>6){h.farT=game.time;toast('','רחוק מדי — חזרו לחוף',1.6)}}"),
("  if(h.onG){if(h.y-gy>.45){h.onG=false;h.vy=0}else h.y=lerp(h.y,gy,Math.min(1,dt*18))}\n  if(!h.onG){","  if(pl_&&h.swim){h.onG=true;h.vy=0}else{if(h.onG){if(h.y-gy>.45){h.onG=false;h.vy=0}else h.y=lerp(h.y,gy,Math.min(1,dt*18))}}\n  if(!h.onG){"),
("if(h.y<=gy){if(h.vy<-4)h.land=1;","if(h.y<=gy){if(h.vy<-4)h.land=1;if(h.vy<-12.5&&h===player.hum&&!h.swim){hurtPlayer(Math.min(70,(-h.vy-12.5)*9));h.down=1.5;h.tiltT=-PI/2;h.vx*=.4;h.vz*=.4}"),
("const pl_=h===player.hum,fl_=pl_?-1.4:-99;let gy=Math.max(fl_,groundY(h.x,h.z));","const pl_=h===player.hum,fl_=pl_?-1.4:-99;let gy=Math.max(fl_,groundY(h.x,h.z),pl_?topAt(h.x,h.z,h.y):-99);"),
("  else if(code==='KeyC'){carZoom=","  else if(code==='KeyC'&&!player.car&&!player.veh){const h=player.hum;if(!h.swim){h.crouch=!h.crouch;toast('',h.crouch?'התכופפות / התגנבות':'עמידה',1)}}\n  else if(code==='KeyC'){carZoom="),
("py=h.y+(h.down>0?.8:1.52);","py=h.y+(h.down>0?.8:1.52-(h.cw||0)*.45);"),
("['Space','קפיצה, בלם יד ברכב'],","['Space','קפיצה · ליד קיר/גדר/רכב: טיפוס או קפיצה מעל · בלם יד ברכב'],['Shift+Space','צלילה וגלגול קדימה'],['Space + כיוון (קליק ימני)','גלגול קרבי'],['C','התכופפות / התגנבות'],['מים עמוקים','שחייה (Shift לשחייה מהירה)'],"),
]
for fn in sys.argv[1:]:
    s=open(fn).read()
    for a,b in R:
        c=s.count(a);assert c==1,(fn,c,a[:70]);s=s.replace(a,b)
    open(fn,'w').write(s)
print('build12 ok')
