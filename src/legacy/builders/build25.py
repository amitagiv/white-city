import sys
FJ=open('facade3d.js').read()
R=[
("const DOORS=[];",FJ+"\nconst DOORS=[];"),
("Batch.prototype.wall=function(x,y,z,w,h,d,col,tile,ou,ov,ao){","Batch.prototype.wall=function(x,y,z,w,h,d,col,tile,ou,ov,ao){{const st_=bFac.indexOf(this);if(st_===0||st_===1||st_===3||st_===4)FAC3.wall(x,y,z,w,h,d,st_)}"),
("Batch.prototype.ring=function(p,y0,y1,col,tile,ou,ov,k0,inward){","Batch.prototype.ring=function(p,y0,y1,col,tile,ou,ov,k0,inward){{const st_=bFac.indexOf(this);if((st_===0||st_===1||st_===4)&&!inward&&tile===TILE)FAC3.ring(p,y0,y1,st_,ov)}"),
("function balcony(x,y,z,nx,nz,len,dep,style,tint){\n  const w=nx?dep:len,","function balcony(x,y,z,nx,nz,len,dep,style,tint){FAC3.balcony(x,y,z,nx,nz,len);\n  const w=nx?dep:len,"),
("for(let k=0;k<n;k++){const pos=-wl/2+.6+st*(k+.5),cx=x+nx*w/2+rx*pos,cz=z+nz*d/2+rz*pos,h=st*.44,v=Math.floor(sr()*3.6);","for(let k=0;k<n;k++){const pos=-wl/2+.6+st*(k+.5),cx=x+nx*w/2+rx*pos,cz=z+nz*d/2+rz*pos,h=st*.44,v=Math.floor(sr()*3.6);FAC3.shop(cx+nx*.06,y+.06,cz+nz*.06,nx,nz,h*2);"),
("parkCars();ISR.park();INT.init();initPicks();","parkCars();ISR.park();INT.init();FAC3.init();initPicks();"),
("INT.update(dt);","INT.update(dt);FAC3.update(dt);"),
]
for fn in sys.argv[1:]:
    s=open(fn).read()
    for a,b in R:
        c=s.count(a);assert c==1,(fn,c,a[:60]);s=s.replace(a,b)
    open(fn,'w').write(s)
print('build25 ok')
