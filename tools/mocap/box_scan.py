import numpy as np,sys
exec(open('mocap.py').read().split('res={}')[0])
def scan(f):
    joints,vals,ft=parse(B+f);G,P=fk(joints,vals);ix={x['name']:k for k,x in enumerate(joints)};n=len(vals)
    out=[]
    for jn in ['LeftHand','RightHand']:
        p=P[:,ix[jn]];v=np.r_[0,np.linalg.norm(np.diff(p,axis=0),axis=1)/ft];v=np.convolve(v,np.ones(7)/7,'same')
        used=[]
        for i in np.argsort(-v):
            if v[i]<120:break
            if i<40 or i>n-40 or any(abs(i-j)<int(.45/ft) for j in used):continue
            used.append(i);a=max(0,i-int(.18/ft));b=min(n-1,i+int(.08/ft))
            R=G[i,0];fw=R[:,2];fw=fw-np.array([0,fw[1],0]);fw/=np.linalg.norm(fw);up=np.array([0,1.,0]);lt=np.cross(up,fw)
            d=(p[b]-p[a])*.0254;hips=P[i,0];sh=P[i,ix['LeftArm' if jn[0]=='L' else 'RightArm']]
            out.append(dict(f=f,h=jn[0],i=int(i),t=round(i*ft,2),v=int(v[i]),fwd=round(float(d@fw),2),up=round(float(d@up),2),lat=round(float(d@lt),2),hy=round(float(p[b,1]-sh[1])*.0254,2)))
            if len(used)>=14:break
    return out
RR=[]
for f in sys.argv[1:]:RR+=scan(f)
for r in sorted(RR,key=lambda r:(r['f'],r['t'])):
    k='upper' if r['up']>.18 and r['up']>abs(r['fwd'])*.8 else 'hook' if abs(r['lat'])>abs(r['fwd'])*.9 else 'body' if r['hy']<-.3 else 'straight'
    print(k,r)
