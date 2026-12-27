"""small software renderer used by scanfit.py to look at heads"""
import numpy as np,sys
from PIL import Image
from numba import njit
@njit(cache=True)
def ras(X,Y,Z,F,N,S,H,z,o):
    for t in range(len(F)):
        a,b,c=F[t];x0,y0,x1,y1,x2,y2=X[a],Y[a],X[b],Y[b],X[c],Y[c];D=(x1-x0)*(y2-y0)-(y1-y0)*(x2-x0)
        if abs(D)<1e-9:continue
        for y in range(max(0,int(min(y0,y1,y2))),min(H,int(max(y0,y1,y2))+2)):
            for x in range(max(0,int(min(x0,x1,x2))),min(S,int(max(x0,x1,x2))+2)):
                px=x+.5-x0;py=y+.5-y0;u=(px*(y2-y0)-py*(x2-x0))/D;v=(py*(x1-x0)-px*(y1-y0))/D
                if u<0 or v<0 or u+v>1:continue
                q=Z[a]*(1-u-v)+Z[b]*u+Z[c]*v
                if q>z[y,x]:z[y,x]=q;o[y,x]=N[a]*(1-u-v)+N[b]*u+N[c]*v
def tri(F):
    F=np.asarray(F);t=[F[:,[0,1,2]]]
    if F.shape[1]>3:m=F[:,3]>=0;t.append(F[m][:,[0,2,3]])
    return np.concatenate(t).astype(np.int64)
def view(V,T,yaw=0,S=300,H=400,k=None,c=None,col=None):
    r=np.radians(yaw);R=np.array([[np.cos(r),0,-np.sin(r)],[0,1,0],[np.sin(r),0,np.cos(r)]]);Q=V@R.T;n=np.cross(V[T[:,1]]-V[T[:,0]],V[T[:,2]]-V[T[:,0]]);N=np.zeros_like(V)
    for i in range(3):np.add.at(N,T[:,i],n)
    N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9;N=N@R.T;c=V.mean(0) if c is None else np.array(c);c=R@c;A=np.c_[N,np.ones((len(V),3)) if col is None else col]
    z=np.full((H,S),-1e9);o=np.zeros((H,S,6));k=k or 14.;ras((Q[:,0]-c[0])*k+S/2,H/2-(Q[:,1]-c[1])*k,Q[:,2],T,A,S,H,z,o)
    n=o[...,:3];n=n/(np.linalg.norm(n,axis=2,keepdims=True)+1e-9);l=np.array([.45,.5,.74]);s=np.clip(n@l,0,1)*.8+np.clip(n@[-.7,.2,.5],0,1)*.15+.12;im=o[...,3:]*s[...,None]*.85;im[z<-1e8]=.25;return (np.clip(im,0,1)**(1/2.2)*255).astype(np.uint8)
