"""v190: real heads. scanhead.npz = our base head fitted onto the ICT-FaceKit face model (MIT, USC ICT): its average head plus 100 directions in which
the heads of scanned people differ, stored per vertex of our mesh (made by scanfit.py). A head = average + random amounts of those 100: a face with real human
proportions and asymmetry that belongs to nobody. people.py: scan=(seed, strength) or scan=((seed,part),(seed,part),..) = a mix."""
import os,numpy as np
from scipy.sparse import coo_matrix
from scipy.spatial import cKDTree
import mhchar as m
D=np.load(os.path.dirname(os.path.abspath(__file__))+'/scanhead.npz');HV=D['hv'].astype(int);G=D['G'].astype(np.float64);X0=D['X0'].astype(np.float64);C0=D['cM'];EY=D['eyes'].astype(np.float64);RE=float(D['r']);INS=D['ins']
_mi=cKDTree(X0).query(X0*[-1,1,1])[1]
# the outer ears (nothing grows there): what sticks out of the side of the skull
_u=X0-C0;EAR=HV[(np.abs(_u[:,0])>.70)&(_u[:,1]<.03)&(_u[:,1]>-.48)&(_u[:,2]<-.70)&(_u[:,2]>-1.08)]
_T=D['T'].astype(int);_n=len(X0);_A=coo_matrix((np.ones(len(_T)*6),(np.r_[_T.ravel(),_T[:,[1,2,0]].ravel()],np.r_[_T[:,[1,2,0]].ravel(),_T.ravel()])),(_n,_n)).tocsr();_A=(_A>0).astype(float);_dg=np.maximum(np.asarray(_A.sum(1)).ravel(),1);_f=lambda Y:np.cross(Y[_T[:,1]]-Y[_T[:,0]],Y[_T[:,2]]-Y[_T[:,0]]);_f0=_f(X0)
def calm(d):
    """the hidden inside of the mouth follows the lips round it; a triangle that turned over takes the average movement of its neighbours"""
    d=d.copy()
    for _ in range(300):d[INS]=(_A[INS]@d)/_dg[INS][:,None]
    m=np.zeros(_n,bool)
    for k in range(60):
        bad=(_f(X0+d)*_f0).sum(1)<.12*(_f0*_f0).sum(1)
        if not bad.any():break
        m[_T[bad].ravel()]=True;q=m.copy();q[(_A@m)>0]=True;d[q]+=((_A[q]@d)/_dg[q][:,None]-d[q])*.6;m*=k%8!=7
    return d
# a real person: the 3D head scan of Lee Perry-Smith (Infinite-Realities / triplegangers, CC BY 3.0) fitted with the same head model;
# uv = where every vertex of our head lies on the photo of his skin (scanphoto.jpg: brows, lids and lips taken out), so any face can use that skin
_d=os.path.dirname(os.path.abspath(__file__))
def photo(src,F,uv,S,raster):
    """the photographed skin laid on a face picture: (colour linear, weight)"""
    import scipy.ndimage as nd
    from PIL import Image
    d=np.load(_d+'/scanphoto.npz');t=np.zeros((max(src.max(),HV.max())+1,3),np.float32);t[HV]=np.c_[d['uv'],d['ok']];A,cov=raster(uv,F,t[src],S)
    im=np.asarray(Image.open(_d+'/scanphoto.jpg').convert('RGB'),np.float32)/255;im=np.where(im<=.04045,im/12.92,((im+.055)/1.055)**2.4);w=np.clip(A[...,2],0,1)*cov;xy=[(1-A[...,1])*1024-.5,A[...,0]*1024-.5]
    return np.dstack([nd.map_coordinates(im[...,i],xy,order=1,mode='nearest') for i in range(3)]),w
def amounts(s):
    if isinstance(s,str):return np.load(_d+'/scanphoto.npz')['w'].astype(float)   # 'real'
    s=(s,) if not isinstance(s[0],(tuple,list)) else s;return sum(np.random.default_rng(int(k)).normal(0,1,100)*a for k,a in s)
def head(w,even=.6):
    d=G[...,0]+G[...,1:]@w;d=d*(1-even/2)+d[_mi]*[-1,1,1]*(even/2);d=calm(d);X=X0-C0+d   # real faces are uneven, but only a little
    return X,np.array([e[:,0]+e[:,1:]@w for e in EY])   # skin, eyeball centres; origin between the eyes
def sph(X):c=np.linalg.lstsq(np.c_[2*X,np.ones(len(X))],(X**2).sum(1),rcond=None)[0];return c[:3],float(np.sqrt(c[3]+(c[:3]**2).sum()))
_r={}
def apply(b,P,sp):
    """P = the morphed body in decimetres; the head above the neck becomes the scanned shape, age and weight stay on top of it"""
    B=sp['body'];g=float(B['gender']>.5);k=(b,g);cau=dict(caucasian=1)
    if g not in _r:_r[g]=m.morph(b,dict(gender=g,age=.5,muscle=.55,weight=.5,race=cau),{})
    e=m.item(b,'low-poly');q=m.fit(e,P);cen=[sph(q[q[:,0]*s>0]) for s in(1,-1)];eye=(cen[0][0]+cen[1][0])/2
    keep={n:v for n,v in sp.get('face',{}).items() if n.startswith(('head/head-fat','neck/'))};dl=m.morph(b,{**B,'race':cau},keep)-_r[g];e0=[m.fit(e,_r[g]+d) for d in(0,dl)];de=e0[1].mean(0)-e0[0].mean(0)
    if not g:# the average head is half man, half woman: women lean to the soft side (jaw, brow, nose)
        M_=m.morph(b,dict(gender=1.,age=.5,muscle=.55,weight=.5,race=cau),{});f0=m.fit(e,M_).mean(0);f1=m.fit(e,_r[g]).mean(0);dl=dl+((_r[g]-f1)-(M_-f0))*sp.get('fem',.42)
    X,E=head(amounts(sp['scan']));X=X+eye+(dl[HV]-de)*sp.get('scank',.7);E=E+eye
    y=P[HV][:,1]-eye[1];t=m.smooth(y,-2.05,-1.35)[:,None];N=P.copy();N[HV]=P[HV]*(1-t)+X*t
    cub=np.unique(np.concatenate([np.atleast_1d(v) for v in b.rig['cubes'].values()]).astype(int));o=np.setdiff1d(np.where(P[:,1]>eye[1]-2.3)[0],np.r_[HV,cub]);d,j=cKDTree(P[HV]).query(P[o],8);w=1/(d+.004)**2;w/=w.sum(1,keepdims=True);N[o]+=((N[HV]-P[HV])[j]*w[...,None]).sum(1)
    for s,(c,r),Ec in zip((1,-1),cen,E):
        v=np.unique(e.r);v=v[(P[v][:,0]*s>0)];v=v[np.linalg.norm(P[v]-c,axis=1)<.35];v=np.setdiff1d(v,HV);N[v]=Ec+(P[v]-c)*(RE/r)
        cb=np.atleast_1d(b.rig['cubes']['joint-l-eye' if (P[b.rig['cubes']['joint-l-eye']][:,0].mean()*s>0) else 'joint-r-eye']);N[cb]=P[cb]-c+Ec
    return N
