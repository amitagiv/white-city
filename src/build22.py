import sys
IJ=open('interiors.js').read()
R=[
("function groundY(x,z){\n  const ax=Math.abs(x),az=Math.abs(z);","let INTON=false;const INTB={x0:0,x1:0,z0:0,z1:0,y:60};\nfunction groundY(x,z){\n  if(INTON&&x>2900)return INTB.y;\n  const ax=Math.abs(x),az=Math.abs(z);"),
("function building(x,z,w,d,floors,style,tint,opt){","const DOORS=[];\nfunction building(x,z,w,d,floors,style,tint,opt){"),
("  if(opt.door)entrance(x,z,w,d,y,opt.door[0],opt.door[1]);\n}","  if(opt.door)entrance(x,z,w,d,y,opt.door[0],opt.door[1]);\n  if(!(opt.face!==undefined&&opt.base>4&&opt.base<4.6))DOORS.push({x,z,w,d,y,floors,style,shop:opt.shop||null,door:opt.door||null,ent:!!opt.door});\n}"),
("parkCars();ISR.park();initPicks();",IJ+"\nparkCars();ISR.park();INT.init();initPicks();"),
("  {const sp_=shopPrompt();if(sp_){prompt=sp_;return}}","  {const sp_=shopPrompt();if(sp_){prompt=sp_;return}}\n  {const ip=INT.prompt();if(ip){prompt=ip;return}}"),
("dist=aim?2.1:player.room?2.9:4.1","dist=aim?2.1:player.room||INTON?2.6:4.1"),
("const zoneName=(x,z)=>{const r=ISR.zone(x,z);","const zoneName=(x,z)=>{if(INTON)return INT.name;const r=ISR.zone(x,z);"),
("let tr=0;ISR.update(dt);","let tr=0;ISR.update(dt);INT.update(dt);"),
]
for fn in sys.argv[1:]:
    s=open(fn).read()
    for a,b in R:
        c=s.count(a);assert c==1,(fn,c,a[:60]);s=s.replace(a,b)
    open(fn,'w').write(s)
print('build22 ok')
