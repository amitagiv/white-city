import sys
CJ=open('cars2.js').read()
R=[
("const carCols=[",CJ+"\nconst carCols=["),
("function carGeos(id){\n  const t=CT[id];if(t.geo)return t.geo;","function carGeos(id){\n  const t=CT[id];if(t.geo)return t.geo;id=t.like||id;"),
("cop:id==='police'||id==='swat'","cop:id==='police'||id==='swat'||!!t.cop"),
("const e=Math.random(),id=e<.06?'police':e<.12?'bus':e<.18?'truck':e<.26?'taxi':e<.46?'sedan':e<.68?'hatch':e<.78?'van':e<.9?'pickup':'sport';","const id=trafficPick();"),
("o.id=e<.36?'sedan':e<.66?'hatch':e<.78?'pickup':e<.88?'van':'sport'","o.id=parkPick(e)"),
("spick(['sedan','hatch','pickup','sport'])","spick(CIVIL)"),
("newCar(player.stars>=4&&Math.random()<.45?'swat':'police'","newCar(player.stars>=4&&Math.random()<.45?'swat':Math.random()<.4?'police2':'police'"),
("newCar(player.stars>=4&&s>0?'swat':'police'","newCar(player.stars>=4&&s>0?'swat':s>0?'police2':'police'"),
("let PEDS=34,TRAFFIC=20;","let PEDS=56,TRAFFIC=30;"),
("PEDS=24;TRAFFIC=14","PEDS=34;TRAFFIC=18"),
("const hl=boxy||id==='pickup'?.84:id==='sport'?.57:id==='hatch'?.75:.71","const hl=t.hl||(boxy||id==='pickup'?.84:id==='sport'?.57:id==='hatch'?.75:.71)"),
("{const gy=id==='sport'?.42:boxy?.62:id==='pickup'?.7:.55","{const gy=t.gy||(id==='sport'?.42:boxy?.62:id==='pickup'?.7:.55)"),
("const py=id==='sport'?.36:boxy?.45:.42","const py=t.pf||(id==='sport'?.36:boxy?.45:.42)"),
("{const ty=boxy?.95:id==='pickup'?.95:id==='sport'?.8:.82;","{const ty=t.ty||(boxy?.95:id==='pickup'?.95:id==='sport'?.8:.82);"),
("const py=boxy?.62:id==='pickup'?.66:id==='sport'?.5:.62","const py=t.pr||(boxy?.62:id==='pickup'?.66:id==='sport'?.5:.62)"),

]
for fn in sys.argv[1:]:
    s=open(fn).read()
    for a,b in R:
        c=s.count(a);assert c==1,(fn,c,a[:60]);s=s.replace(a,b)
    open(fn,'w').write(s)
print('build20 ok')
