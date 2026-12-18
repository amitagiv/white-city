import sys
DJ=open('dmg.js').read()
R=[
("['F ליד מטוס/סירה','כניסה · במטוס: Shift/Ctrl מצערת, W/S, A/D, Q/E, V מדפים']","['F ליד מטוס/מסוק/סירה','כניסה · במטוס: Shift/Ctrl מצערת, W/S, A/D, Q/E, V מדפים · במסוק: Shift עלייה, Ctrl ירידה, W/S/A/D תנועה, Q/E סיבוב']"),
("const heli={on:false,","\n"+DJ+"\nconst heli={on:false,"),
("function repaint(c,col){c.col=col;","function repaint(c,col){restoreCar(c);c.col=col;"),
("c.beam.visible=nightF>.1&&!c.dead&&c.onG&&used;","c.beam.visible=nightF>.1&&!c.dead&&c.onG&&used&&!c.headBroken;"),
("if(vn<-4.5){hurtCar(c,(-vn-4)*1.5);","if(vn<-4.5){hurtCar(c,(-vn-4)*1.5);dentCar(c,c.x+fx-r.nx*t.W/2,c.z+fz-r.nz*t.W/2,r.nx,r.nz,(-vn-4)*.04);"),
("if(vn<-3.5){const dm=(-vn-3)*1.35,","if(vn<-3.5){dentCar(A,A.x+ax+nx*A.t.W/2,A.z+az+nz*A.t.W/2,-nx,-nz,(-vn-3)*.055*mb/tot);dentCar(B,B.x+bx-nx*B.t.W/2,B.z+bz-nz*B.t.W/2,nx,nz,(-vn-3)*.055*ma/tot);const dm=(-vn-3)*1.35,"),
("function updateHeli(dt){\n  if(!heli.on){heli.rest-=dt;if(player.stars>=4&&heli.rest<=0)","function updateHeli(dt){\n  if(!heli.nm&&typeof VEH!=='undefined'&&VEH.heliModel){heli.nm=VEH.heliModel();for(const ch of heli.g.children)ch.visible=false;heli.nm.G.position.y=-1.45;heli.g.add(heli.nm.G);heli.r=heli.nm.mr}\n  if(!heli.on){heli.rest-=dt;if(player.stars>=3&&heli.rest<=0)"),
("heli.t+=dt;heli.g.visible=true;const leave=player.stars<4||heli.t>50;","heli.t+=dt;heli.g.visible=true;const leave=player.stars<3||heli.t>70;"),
("if(see){sawPlayer();heli.cd-=dt;if(heli.cd<=0){","if(see){sawPlayer();heli.cd-=dt;if(heli.cd<=0&&player.stars>=4){"),
("heli.g.position.set(heli.x,heli.y,heli.z);heli.g.rotation.set(clamp(sp*.012,0,.3),heli.h,0,'YXZ');heli.r.rotation.y+=dt*28;","heli.g.position.set(heli.x,heli.y,heli.z);heli.g.rotation.set(clamp(sp*.012,0,.3),heli.h,0,'YXZ');heli.r.rotation.y+=dt*40;"),
("  if(game.mode!=='menu')updateHeli(dt);","  if(game.mode!=='menu')updateHeli(dt);if(game.mode==='play')updateRoadblocks(dt);"),
]
for fn in sys.argv[1:]:
    s=open(fn).read()
    for a,b in R:
        c=s.count(a);assert c==1,(fn,c,a[:70]);s=s.replace(a,b,1)
    open(fn,'w').write(s)
print('build13 ok')
