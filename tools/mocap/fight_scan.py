import numpy as np,sys
exec(open('mocap.py').read().split('res={}')[0])
def peaks(v,k=8,sep=50):
    v=np.convolve(v,np.ones(9)/9,'same');o=[];idx=np.argsort(-v)
    for i in idx:
        if all(abs(i-j)>sep for j in o):o.append(int(i))
        if len(o)>=k:break
    return sorted(o),v
for f,j in [('144/144_20.bvh',['LeftHand','RightHand']),('144/144_13.bvh',['LeftHand','RightHand']),('143/143_23.bvh',['LeftHand','RightHand']),('135/135_04.bvh',['RightFoot']),('124/124_07.bvh',['RightHand'])]:
    joints,vals,ft=parse(B+f);G,P=fk(joints,vals);ix={x['name']:k for k,x in enumerate(joints)}
    fw=np.array([G[i,0][:,2] for i in range(len(G))])
    for jn in j:
        p=P[:,ix[jn]];v=np.linalg.norm(np.diff(p,axis=0),axis=1)/ft;pk,vs=peaks(v)
        reach=[round(float(np.dot(p[i]-P[i,0],fw[i])),1) for i in pk];ht=[round(float(p[i,1]-P[i,0,1]),1) for i in pk]
        print(f,jn,list(zip(pk,[round(float(vs[i])) for i in pk],reach,ht)))
