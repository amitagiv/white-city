"""v190: fits our base head onto the ICT-FaceKit average head (landmarks, then closest points) and carries its 100 shape directions over. See ictload.py"""
from rendhead import *
import json,mhchar as m
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix,diags,vstack,csr_matrix
from scipy.sparse.linalg import factorized
b=m.load();P=m.morph(b,dict(gender=1,age=.5,muscle=.55,weight=.5,race=dict(caucasian=1)),{});F=b.src[b.idx].astype(np.int64)
e=m.item(b,'low-poly');Eq=m.fit(e,P);Er=np.unique(e.r);print('eye refs',len(Er),'in skin',np.isin(Er,np.unique(F)).sum());lash=m.item(b,'eyelashes01');print('lash refs in skin',np.isin(np.unique(lash.r),np.unique(F)).sum(),len(np.unique(lash.r)))
for s in(1,-1):
    X=Eq[Eq[:,0]*s>0];c=np.linalg.lstsq(np.c_[2*X,np.ones(len(X))],(X**2).sum(1),rcond=None)[0];print('mh eye',c[:3],np.sqrt(c[3]+(c[:3]**2).sum()))
D=np.load('ict.npz');V=D['V'];q=D['F'];IT=tri(q[:11144]) # face, head, neck
IE=V[21451:23020];ce=IE.mean(0)
def sph(X):c=np.linalg.lstsq(np.c_[2*X,np.ones(len(X))],(X**2).sum(1),rcond=None)[0];return c[:3],np.sqrt(c[3]+(c[:3]**2).sum())
print('ict eye',sph(V[21451:22221]),sph(V[23021:23791]))
cM=np.array([sph(Eq[Eq[:,0]*s>0])[0] for s in(1,-1)]).mean(0);cI=np.array([sph(V[21451:22221])[0],sph(V[23021:23791])[0]]).mean(0)
W=(V-cI)*.1+cM  # real centimetres -> decimetres
lm=json.load(open('r/FaceXModel/vertex_indices.json'))['idx_to_landmark_verts'];L=W[lm]
# picture buffers of the MakeHuman head from the front
S=900;k=500.;c0=cM+[0,-.35,0]
def buf(Vs,Ts):
    z=np.full((S,S),-1e9);o=np.zeros((S,S,6));N=np.c_[Vs,np.repeat(np.arange(len(Vs))[:,None],3,1)].astype(float);ras((Vs[:,0]-c0[0])*k+S/2,S/2-(Vs[:,1]-c0[1])*k,Vs[:,2],Ts,N,S,S,z,o);return z,o
hv=np.unique(F);hv=hv[P[hv][:,1]>cM[1]-2.2];Fh=F[(P[F][:,:,1]>cM[1]-2.0).all(1)]
z1,o1=buf(P,Fh);z2,_=buf(Eq,e.src[e.idx].astype(np.int64));vis=(z2>z1)&(z2>-1e8)
mk=np.asarray(Image.open(m.A+'masks/mask_lips.png').convert('RGBA').resize((2048,2048)),float);mk=mk[...,3] if mk[...,3].std()>1 else mk[...,0]
uvb=np.zeros((b.N,2));uvb[b.src]=b.uv;zz,ou=np.full((S,S),-1e9),np.zeros((S,S,6))
Vs=P[b.src];ras((Vs[:,0]-c0[0])*k+S/2,S/2-(Vs[:,1]-c0[1])*k,Vs[:,2],b.idx[(P[F][:,:,1]>cM[1]-2.0).all(1)].astype(np.int64),np.c_[Vs,b.uv,b.uv[:,:1]].astype(float),S,S,zz,ou)
lip=(mk[np.clip(((1-ou[...,4])*2048).astype(int),0,2047),np.clip((ou[...,3]*2048).astype(int),0,2047)]>100)&(zz>-1e8)
M={};pos=lambda y,x:o1[int(y),int(x),:3]
def outline(ma,sgn):
    ys,xs=np.nonzero(ma);x0,x1=xs.min(),xs.max();r={};
    r['a']=(np.median(ys[xs<=x0+1]),x0);r['b']=(np.median(ys[xs>=x1-1]),x1)
    for f in(.33,.67,.5):
        x=int(x0+f*(x1-x0));c=ys[xs==x];r['t%g'%f]=(c.min(),x);r['l%g'%f]=(c.max(),x)
    return r
# iBUG: 36 = viewer's left (negative x) outer corner, 37 38 upper, 39 inner, 40 41 lower; 42 inner, 43 44 upper, 45 outer, 46 47 lower
for s,ids in((-1,(36,37,38,39,40,41)),(1,(42,43,44,45,46,47))):
    ma=vis.copy();xx=np.arange(S);ma[:,(xx-S/2)*s<0]=False;r=outline(ma,s);off=2
    for i,(y,x) in zip(ids,(r['a'],r['t0.33'],r['t0.67'],r['b'],r['l0.67'],r['l0.33'])):
        dy=-off if i in(37,38,43,44) else off if i in(40,41,46,47) else 0;dx=-off if i in(36,42) else off if i in(39,45) else 0;M[i]=pos(y+dy,x+dx)
r=outline(lip,1);M[48]=pos(*r['a']);M[54]=pos(*r['b']);M[51]=pos(*r['t0.5']);M[57]=pos(*r['l0.5']);
x=int((c0[0]*0-c0[0])*k+S/2);col=o1[:,x,2].copy();col[z1[:,x]<-1e8]=-9;yt=int(np.argmax(col[S//2-220:S//2+80])+S//2-220);M[30]=pos(yt,x)
y0,y1=int(r['t0.5'][0])+4,int(r['l0.5'][0])-4;ys=y0+int(np.argmin(col[y0:y1]));M[62]=pos(ys-3,x);M[66]=pos(ys+3,x);
sub=yt+15+int(np.argmin(col[yt+15:int(r['t0.5'][0])-2]));M[33]=pos(sub,x)
yy=int(r['l0.5'][0]);sl=yy+int(np.argmin(col[yy:yy+60]));ch=sl+int(np.argmax(col[sl:sl+110]))
print({i:(np.round(v,2).tolist(),np.round(L[i],2).tolist()) for i,v in M.items()})
fr=(z1>-1e8)[...,None]*np.array([.6,.6,.6]);fr[vis]=[.2,.3,1];fr[lip]=[1,.4,.4]
for v in M.values():
    X_,Y_=int((v[0]-c0[0])*k+S/2),int(S/2-(v[1]-c0[1])*k);fr[Y_-3:Y_+3,X_-3:X_+3]=[0,1,0]
Image.fromarray((fr*255).astype(np.uint8)).save('/tmp/m/lm.png')
# ---- registration
def nrm(X,T):
    n=np.cross(X[T[:,1]]-X[T[:,0]],X[T[:,2]]-X[T[:,0]]);N=np.zeros_like(X)
    for i in range(3):np.add.at(N,T[:,i],n)
    return N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-12)
rng=np.random.default_rng(0);A=W[IT];ar=np.linalg.norm(np.cross(A[:,1]-A[:,0],A[:,2]-A[:,0]),axis=1);ns=400000;f=rng.choice(len(IT),ns,p=ar/ar.sum());u=rng.random((ns,2));g=u.sum(1)>1;u[g]=1-u[g];B=np.c_[1-u.sum(1),u];SP=(A[f]*B[...,None]).sum(1);NI=nrm(W,IT);SN=(NI[IT[f]]*B[...,None]).sum(1);SN/=np.linalg.norm(SN,axis=1,keepdims=True);KT=cKDTree(SP)
n=len(hv);ix=-np.ones(b.N,int);ix[hv]=np.arange(n);T=ix[F[(ix[F]>=0).all(1)]];X0=P[hv].copy();E=np.unique(np.sort(np.r_[T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]],1),axis=0)
K=coo_matrix((np.r_[np.ones(len(E)),-np.ones(len(E))],(np.r_[np.arange(len(E))]*1.0.__class__(1) if 0 else np.r_[np.arange(len(E)),np.arange(len(E))],np.r_[E[:,0],E[:,1]])),(len(E),n)).tocsr();LK=(K.T@K).tocsr();KK=LK@LK
tm=cKDTree(X0);lid=[];lt=[]
for i,v in M.items():lid.append(tm.query(v)[1]);lt.append(L[i])
lid=np.array(lid);lt=np.array(lt)
# skin seen from outside: not inside the mouth, nostrils or eye sockets
import face
ao=face.occlusion(X0,nrm(X0,T),X0,T,n=48,S=300,bias=.02);X=X0.copy()
bnd=np.zeros(n,bool);ear=(np.abs(X0[:,0])>.70)&(np.abs(X0[:,1]-cM[1]+.15)<.5)&(X0[:,2]<cM[2]-.55)
for it,(al,lwt,ga) in enumerate([(30,60,0)]*3+[(10,60,0)]*6+[(3,40,0)]*8+[(1,20,0)]*8+[(.35,10,0)]*10+[(.12,6,0)]*10):
    N=nrm(X,T);d,j=KT.query(X,12);dt=(SN[j]*N[:,None]).sum(2);cost=d+(1-dt)*.12;o=np.argmin(cost,1);r_=np.arange(n);tg=SP[j[r_,o]];ok=(dt[r_,o]>.55)&(ao>.18)&(d[r_,o]<(.6 if it<9 else .25 if it<20 else .12))&~ear&(X0[:,1]>cM[1]-1.75);w=ok*np.clip(ao*1.5,0,1);w=np.where(it<3,w*.1,w)
    lw=np.zeros(n);np.add.at(lw,lid,lwt);R=np.zeros((n,3));np.add.at(R,lid,lt*lwt);Am=(al*(KK+.02*LK)+diags(w+lw+1e-6)).tocsc();so=factorized(Am);disp=(w[:,None]*tg+R-(w+lw)[:,None]*X0);X=X0+np.stack([so(disp[:,i]) for i in range(3)],1)
    if it%8==0 or it>42:print(it,'fit mm',round(float(d[ok,0].mean()*100),2),'lm mm',round(float(np.linalg.norm(X[lid]-lt,axis=1).mean()*100),2),ok.sum(),n)
np.savez('reg.npz',hv=hv,X=X,X0=X0,cM=cM,cI=cI,T=T,ao=ao,ear=ear)
c=cM+[0,-.3,0];Image.fromarray(np.vstack([np.hstack([view(Y,Tt,y,420,480,150,c) for y in(0,35,80)]) for Y,Tt in((X0,T),(X,T),(W,IT))])).save('/tmp/m/reg.jpg')
# ---- correspondence: every outside vertex rides on a triangle of the scan model; the rest follows smoothly
A=W[IT];d,j=KT.query(X,40);N=nrm(X,T);dt=(SN[j]*N[:,None]).sum(2);o=np.argmin(d+(1-dt)*.05,1);r_=np.arange(n);jj=j[r_,o];on=(dt[r_,o]>.5)&(ao>.15)&(d[r_,o]<.06)&~ear&(X0[:,1]>cM[1]-1.7)
tv=IT[f[jj]];bw=B[jj];I=D['I'];Y=np.zeros((n,3,101))
eI=np.array([I[:,21451:22221].mean(1),I[:,23021:23791].mean(1)]).mean(0) # movement of the eyes per component
W0=np.einsum('nk,nkc->nc',bw,W[tv]);Y[:,:,0]=np.where(on[:,None],W0-X0,0);J=np.einsum('nk,cnkd->ndc',bw,I[:,tv]-eI[:,None,None])*.1;Y[:,:,1:]=J*on[:,None,None]
low=X0[:,1]<cM[1]-2.1;wt=on*40.+low*40.+1e-7;so=factorized((1.*(KK+.05*LK)+diags(wt)).tocsc());R=(Y*wt[:,None,None]).reshape(n,-1);G=np.stack([so(R[:,i]) for i in range(R.shape[1])],1).reshape(n,3,101)
G=np.where(on[:,None,None],Y,G)
eyes=[];
for s,(a_,b_) in enumerate(((21451,22221),(23021,23791))):
    c,r=sph(V[a_:b_]);eyes.append(np.c_[(c-cI)*.1,(I[:,a_:b_].mean(1)-eI).T*.1])
print('on',on.sum(),'maxdisp',np.abs(G[...,0]).max(),'eye r',r*.1)
np.savez_compressed('scanhead.npz',hv=hv.astype(np.uint16),X0=X0.astype(np.float32),G=G.astype(np.float16),cM=cM,ins=(~on)&(ao<.12)&((X0-cM)[:,1]<-.45)&((X0-cM)[:,1]>-1.35)&(np.abs(X0[:,0])<.6)&((X0-cM)[:,2]>-1.1),eyes=np.array(eyes).astype(np.float32),on=on,T=T.astype(np.uint16),r=r*.1)
# sheets
for nm,sd in(('s1',range(0,20)),('s2',range(20,40))):
    rows=[]
    for y in(0,38):
        for kk in(0,10):
            rr=[]
            for s in list(sd)[kk:kk+10]:
                w=np.random.default_rng(s).normal(0,1,100);Xw=X0+G[...,0]+G[...,1:]@w;rr.append(view(Xw,T,y,200,250,85,cM+[0,-.35,0]))
            rows.append(np.hstack(rr))
    Image.fromarray(np.vstack([rows[0],rows[2],rows[1],rows[3]])).save(f'/tmp/m/{nm}.jpg')
