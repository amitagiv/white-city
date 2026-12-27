"""fit the head model of scan.py to a real 3D head scan and find where each vertex lies on its skin photo -> scanphoto.npz, scanphoto.jpg
source: 3D Head Scan by Lee Perry-Smith (Infinite-Realities / triplegangers, CC BY 3.0), LeePerrySmith.glb + Map-COL.jpg of the three.js examples
python3 scanreal.py <scan.npz: V T U> <Map-COL.jpg> <output folder>"""
import sys
import numpy as np,scan
from scipy.spatial import cKDTree
from rendhead import view
from PIL import Image
d=np.load(sys.argv[1]);V=d['V'].astype(float);T=d['T'];U=d['U'];W=scan._T;f=lambda V,T:np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]])
def nr(V,T):n=np.zeros_like(V);[np.add.at(n,T[:,i],f(V,T)) for i in range(3)];return n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-12)
n=100;X0,E0=scan.head(np.zeros(n));cr=scan.D['on'];G=scan.G
nose=X0[np.argmax(X0[:,2]*(np.abs(X0[:,0])<.15)*(X0[:,1]>-1.2))];A=np.array([E0[0]+[0,0,scan.RE] if E0[0][0]>0 else E0[1]+[0,0,scan.RE],E0[1]+[0,0,scan.RE] if E0[0][0]>0 else E0[0]+[0,0,scan.RE],nose]);B=np.array([[.71,1.855,1.725],[-.71,1.855,1.725],[0,1.0,2.58]])
def ume(P,Q,w=None):
    w=np.ones(len(P)) if w is None else w;w=w/w.sum();p=(P*w[:,None]).sum(0);q=(Q*w[:,None]).sum(0);H=((P-p)*w[:,None]).T@(Q-q);u,s,vt=np.linalg.svd(H);D=np.diag([1,1,np.sign(np.linalg.det(vt.T@u.T))]);R=vt.T@D@u.T;k=np.trace(np.diag(s)@D)/(w*((P-p)**2).sum(1)).sum();return k,R,q-k*R@p
k,R,t=ume(B,A);V=k*V@R.T+t;print('scale',k,'nose',nose)
# denser target
bc=np.array([[1,1,1],[4,1,1],[1,4,1],[1,1,4]])/[[3],[6],[6],[6]]
def dense(V):N=nr(V,T);return np.concatenate([V]+[ (V[T]*b[None,:,None]).sum(1) for b in bc]),np.concatenate([N]+[(N[T]*b[None,:,None]).sum(1) for b in bc])
w=np.zeros(n);front=cr&(X0[:,2]>-.9)&(X0[:,1]>-2.0)&(X0[:,1]<1.5);eyes=np.min([np.hypot((X0[:,0]-e[0])/.42,(X0[:,1]-e[1])/.24) for e in E0],0)<1
for it in range(60):
    X=scan.head(w)[0];N=nr(X,W);Q,QN=dense(V);dd,j=cKDTree(Q).query(X[front],6);na=(QN[j]*N[front][:,None]).sum(2);dd=np.where(na>.5,dd,9);b=dd.argmin(1);i=np.arange(len(b));ok=dd[i,b]<(.5 if it<15 else .2);idx=np.where(front)[0][ok];q=Q[j[i,b]][ok];qn=QN[j[i,b]][ok];we=np.where(eyes[idx],.15,1.)
    k,R,t=ume(q,X[idx],we);V=k*V@R.T+t;q=k*q@R.T+t;qn=qn@R.T
    if it>8:# point to plane + a little point to point, ridge
        J=G[idx][...,1:];r=q-(X[idx]-(J@w));a=np.r_[(J*qn[:,:,None]).sum(1)*we[:,None],.25*(J*we[:,None,None]).reshape(-1,n)];y=np.r_[(r*qn).sum(1)*we,.25*(r*we[:,None]).ravel()];lam=.0004*len(idx)*(.0006 if it>25 else .02);w=np.linalg.solve(a.T@a+lam*np.eye(n),a.T@y)
print('err mm',np.median(np.abs(((X[idx]-q)*qn).sum(1)))*10*10/ (10),len(idx),'w',np.abs(w).max(),w.std())
X=scan.head(w)[0];c=[0,-.35,0];ims=[]
for ya in(0,40,90):ims.append(np.concatenate([view(V,T,ya,330,420,130,c),view(X,W,ya,330,420,130,c)],0))
Image.fromarray(np.concatenate(ims,1)).save(sys.argv[3]+'/lf.jpg')
# where on the photo every vertex of the head lies
import scipy.ndimage as nd
def closest(P,V,T,N):
    C=V[T].mean(1);TN=f(V,T);TN/=np.linalg.norm(TN,axis=1,keepdims=True)+1e-12;j=cKDTree(C).query(P,24)[1];best=np.full(len(P),9.);uv=np.zeros((len(P),2))
    for c in range(24):
        t=T[j[:,c]];a,b,d_=V[t[:,0]],V[t[:,1]],V[t[:,2]];e1,e2,r=b-a,d_-a,P-a;d11,d12,d22=(e1*e1).sum(1),(e1*e2).sum(1),(e2*e2).sum(1);p1,p2=(r*e1).sum(1),(r*e2).sum(1);D=d11*d22-d12**2+1e-15
        v=np.clip((d22*p1-d12*p2)/D,0,1);w_=np.clip((d11*p2-d12*p1)/D,0,1);s=np.maximum(v+w_,1);v/=s;w_/=s;q=a+e1*v[:,None]+e2*w_[:,None];dd=np.linalg.norm(q-P,axis=1)+(( TN[j[:,c]]*N).sum(1)<.25)*1.;m=dd<best;best[m]=dd[m];uv[m]=(U[t[:,0]]*(1-v-w_)[:,None]+U[t[:,1]]*v[:,None]+U[t[:,2]]*w_[:,None])[m]
    return uv,best
uv,best=closest(X,V,T,nr(X,W));ok=np.clip((.12-best)/.08,0,1)*np.clip((X[:,2]+.75)/.3,0,1)*np.clip((X[:,1]+2.0)/.3,0,1)*np.clip((1.05-X[:,1])/.3,0,1);
# drop places where neighbours on the head land far apart on the photo, then let the weight fade out softly
e=np.concatenate([W[:,[0,1]],W[:,[1,2]],W[:,[2,0]]]);l3=np.linalg.norm(X[e[:,0]]-X[e[:,1]],axis=1);l2=np.linalg.norm(uv[e[:,0]]-uv[e[:,1]],axis=1);rr=l2/(l3+.004);md=np.median(rr[(ok[e]>.5).all(1)]);b_=(rr>md*2.1)|((rr<md*.3)&(l3>.02));cnt=np.zeros(len(X));np.add.at(cnt,e[b_].ravel(),1);ok=np.where(cnt>1,0,ok);print('ratio',md,'dropped',(cnt>1).sum())
# the jaw line and neck of the photo are full of stubble seen at a flat angle: only the front of the face is used
for _ in range(2):
    m_=ok.copy();np.minimum.at(m_,e[:,0],ok[e[:,1]]);np.minimum.at(m_,e[:,1],ok[e[:,0]]);ok=m_
for _ in range(6):
    su=np.zeros(len(X));nn=np.zeros(len(X));np.add.at(su,e[:,0],ok[e[:,1]]);np.add.at(su,e[:,1],ok[e[:,0]]);np.add.at(nn,e[:,0],1);np.add.at(nn,e[:,1],1);ok=np.minimum(ok,.5*ok+.5*su/np.maximum(nn,1))
print('ok',(ok>.5).sum(),len(X))
im=np.asarray(Image.open(sys.argv[2]).convert('RGB'),np.float32)/255;Y,Xx=np.mgrid[0:1024,0:1024]*900/1024
def el(x,y,a,b,r=0):c_,s_=np.cos(r),np.sin(r);u=(Xx-x)*c_+(Y-y)*s_;v=-(Xx-x)*s_+(Y-y)*c_;return (u/a)**2+(v/b)**2<1
bad=el(386,270,54,31)|el(513,270,54,31)|el(380,236,66,24,-.2)|el(520,236,66,24,.2)|el(448,236,30,11)|el(449,420,58,21)
out=im.copy()
for s in(40,22,12,6):
    k=nd.gaussian_filter((~bad).astype(np.float32),s);F_=np.dstack([nd.gaussian_filter(im[...,i]*~bad,s) for i in range(3)])/(k[...,None]+1e-4);q=np.clip(k*3,0,1)[...,None]*bad[...,None];out=out*(1-q)+F_*q
Image.fromarray((np.clip(out,0,1)*255).astype('uint8')).save(sys.argv[3]+'/scanphoto.jpg',quality=93)
np.savez_compressed(sys.argv[3]+'/scanphoto.npz',uv=uv.astype('f4'),ok=ok.astype('f4'),w=w.astype('f4'))
