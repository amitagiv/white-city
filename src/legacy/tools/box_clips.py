import numpy as np,json,base64
src=open('mocap.py').read();pre=src.split('res={}')[0]
exec(pre)
# pull the action() helper definition out of the main section
a=src.index('def action(');b=src.index('\nfor nm,f,a,b_,N in',a);exec(src[a:b])
res={}
def T(f,t0,t1,nm,N):
    j,v,ft=parse(B+f);res[nm]=action(f,int(t0/ft),int(t1/ft),N);print(nm,res[nm]['per'],len(res[nm]['h']))
T('014/14_02.bvh',14.62,15.28,'upper',26)
T('017/17_10.bvh',17.55,18.38,'upper2',32)
T('014/14_02.bvh',40.88,41.55,'hook2',26)
T('086/86_06.bvh',26.6,27.45,'knee',30)
open('/home/claude/ext/box.js','w').write('const BOXMC='+json.dumps(res,separators=(',',':'))+';\n')
