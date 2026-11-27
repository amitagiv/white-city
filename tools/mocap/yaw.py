import numpy as np,json,base64
exec(open('stick.py').read().split('clips=sys.argv')[0])
M=json.loads(open('mocap.js').read()[len('const MOCAP='):].rstrip().rstrip(';'))
for k in M:
    c=M[k];q=np.frombuffer(base64.b64decode(c['q']),np.int16).astype(float).reshape(-1,16,4)/32767
    hy=[];cy=[];fy=[]
    for i in range(len(q)):
        Mh=q2m(q[i,0]);f=Mh@np.array([0,0,1.]);hy.append(np.degrees(np.arctan2(f[0],f[2])))
        Mc=Mh@q2m(q[i,1])@q2m(q[i,2]);f=Mc@np.array([0,0,1.]);cy.append(np.degrees(np.arctan2(f[0],f[2])))
        Pp,E=fkq(q[i],c['h'][i]);fy.append(np.degrees(np.arctan2(*(E['oL']-Pp['oL'])[[0,2]])))
    print(f"{k:8s} hips yaw {np.mean(hy):6.1f}  chest yaw {np.mean(cy):6.1f}  Lfoot yaw {np.mean(fy):6.1f}")
