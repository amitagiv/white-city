import numpy as np,json,base64
exec(open('stick.py').read().split('clips=sys.argv')[0])
M=json.loads(open('mocap.js').read()[len('const MOCAP='):].rstrip().rstrip(';'))
for k in ['walk','walk2','run','run2','sprint','idle']:
    c=M[k];q=np.frombuffer(base64.b64decode(c['q']),np.int16).astype(float).reshape(-1,16,4)/32767
    a=[];b=[]
    for i in range(len(q)):
        Pp,E=fkq(q[i],c['h'][i]);v=Pp['head']-Pp['hips'];a.append(np.degrees(np.arctan2(v[2],v[1])));w=Pp['head']-Pp['chest'];b.append(np.degrees(np.arctan2(w[2],w[1])))
    print(k,'torso lean deg',round(np.mean(a),1),'neck',round(np.mean(b),1))
