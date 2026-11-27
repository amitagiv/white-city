import sys
BJ=open('bus.js').read()
R=[
("  swat:{base:'van',","  bus:{n:'אוטובוס',L:12,W:2.55,max:24,acc:4.4,grip:6.3,m:6,hp:420,wr:.5,wb:6.1,seat:4.7,tw:.3,rim:'steel',col:'#eef0ef',\n    low:[[-6,.42],[-6.04,.9],[-6.02,1.24],[5.9,1.26],[6.02,1.12],[6.05,.42]],cab:[[-6.0,1.24],[-5.97,3.02],[5.82,3.06],[6.03,1.24]],roof:[0,3.06,11.4]},\n  truck:{n:'משאית',L:7.6,W:2.45,max:27,acc:5.2,grip:6.6,m:4.5,hp:360,wr:.48,wb:4.3,seat:2.55,tw:.3,rim:'steel',\n    low:[[-3.8,.5],[-3.82,1.12],[1.55,1.14],[2.95,1.2],[3.76,1.04],[3.8,.5]],cab:[[1.55,1.14],[1.66,2.72],[3.0,2.76],[3.74,1.2]],roof:[2.35,2.76,1.4]},\n  swat:{base:'van',"),
("boxy=id==='van'||id==='swat'","boxy=id==='van'||id==='swat'||id==='bus'||id==='truck'"),
("const off=c=>{const r=c.t.W/2,k=c.t.L/2-r;return[-k,0,k]};","const off=c=>{const t=c.t;if(t.offs)return t.offs;const r=t.W/2,k=t.L/2-r;if(k<=r*1.7)return t.offs=[-k,0,k];const n=Math.ceil(k/(r*.9)),a=[];for(let i=-n;i<=n;i++)a.push(k*i/n);return t.offs=a};"),
("const e=Math.random(),id=e<.07?'police':e<.17?'taxi':e<.42?'sedan':e<.68?'hatch':e<.78?'van':e<.9?'pickup':'sport';",
 "const e=Math.random(),id=e<.06?'police':e<.12?'bus':e<.18?'truck':e<.26?'taxi':e<.46?'sedan':e<.68?'hatch':e<.78?'van':e<.9?'pickup':'sport';"),
("const c=newCar(id,x,z,Math.atan2(d[0],d[1]),id==='van'?{col:'#f2c230'}:{});c.sleep=false;","const c=newCar(id,x,z,Math.atan2(d[0],d[1]),id==='van'?{col:'#f2c230'}:id==='truck'?{col:pick(TRUCKCOL)}:{});if(id==='bus')dressBus(c,Math.floor(Math.random()*3));if(id==='truck')dressTruck(c);c.sleep=false;"),
("function spawnTraffic(){",BJ+"\nfunction spawnTraffic(){"),
]
for fn in sys.argv[1:]:
    s=open(fn).read()
    for a,b in R:
        c=s.count(a);assert c==1,(fn,c,a[:60]);s=s.replace(a,b)
    open(fn,'w').write(s)
print('build18 ok')
