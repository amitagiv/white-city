import re
s=open('index.html').read()
a=s.index('/* ---------- cars ---------- */');b=s.index('const fwd=h=>[Math.sin(h),Math.cos(h)];')
s=s[:a]+open('cars.js').read().replace('BK(','BKt(').replace('BKtt(','BKt(')+'\n'+s[b:]
open('index.html','w').write(s)
t=open('test.html').read()
a=t.index('/* ---------- cars ---------- */');b=t.index('const fwd=h=>[Math.sin(h),Math.cos(h)];')
t=t[:a]+s[s.index('/* ---------- cars ---------- */'):s.index('const fwd=h=>[Math.sin(h),Math.cos(h)];')]+t[b:]
open('test.html','w').write(t)
open('../www/index.html','w').write(t.replace('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js','three.min.js'))
i=s.index('use strict');a=s.rindex('<script>',0,i)+8;j=s.index('</script>',i);open('../dist/_check.js','w').write(s[a:j])
