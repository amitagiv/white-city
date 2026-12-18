import sys
R=[
# Israeli roller shutters (תריסים) half-lowered on many of the Bauhaus ribbon windows
("a.fillStyle='rgba(226,232,232,.5)';a.fillRect(X+8,Y+37,50,20)}",
 "a.fillStyle='rgba(226,232,232,.5)';a.fillRect(X+8,Y+37,50,20)}\n        if(Math.random()<.42){const sc=['#cfcac0','#b9bdb8','#d8d2c4','#9fa7a3','#e2ddd2'][Math.floor(Math.random()*5)],sh=6+Math.random()*40,sw=Math.random()<.5?q:62,ox=sw<q&&Math.random()<.5?66:0;a.fillStyle=sc;a.fillRect(X+ox,Y+36,sw,sh);for(let k=3;k<sh;k+=4){a.fillStyle='rgba(0,0,0,.13)';a.fillRect(X+ox,Y+36+k,sw,1.4)}h.fillStyle='rgb(150,150,150)';h.fillRect(X+ox,Y+36,sw,sh);a.fillStyle='rgba(60,60,55,.5)';a.fillRect(X+ox,Y+36+sh-2,sw,2)}"),
]
for fn in sys.argv[1:]:
    s=open(fn).read()
    for a,b in R:
        c=s.count(a);assert c==1,(fn,c,a[:60]);s=s.replace(a,b)
    open(fn,'w').write(s)
print('build23 ok')
