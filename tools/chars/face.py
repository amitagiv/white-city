"""v149: living faces and skin. Everything is painted by the position of each texel on the posed body (metres), so it fits every face shape:
  occlusion() real ambient occlusion (visibility from 72 directions): eye sockets, nostrils, lips, ears, under the chin and the collar
  paint()     blood under the skin (cheeks, nose, ears, chin, knuckles, elbows, knees), the darker thin skin round the eyes, mottling, moles,
              freckles, age spots, oily T-zone + moist lips in the roughness map, the soft base of the eyebrows
  iris()      fibres, collarette, dark limbal ring, pupil, veins; the upper lid's shadow on the eyeball
  brows() / beard()   short hairs that grow from the skin, added to the strand hair"""
import scan
import numpy as np
from numba import njit
from scipy import ndimage
from scipy.spatial import cKDTree
from PIL import Image
import cloth
from mhchar import smooth,s2l,l2s,hexl,LW,img,arr,nfromh
nz=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-9)
@njit(cache=True)
def zbuf(X,Y,Z,F,S,out):
    for t in range(len(F)):
        a,b,c=F[t];x0,y0,x1,y1,x2,y2=X[a],Y[a],X[b],Y[b],X[c],Y[c];D=(x1-x0)*(y2-y0)-(y1-y0)*(x2-x0)
        if abs(D)<1e-9:continue
        for y in range(max(0,int(min(y0,y1,y2)-.5)),min(S,int(max(y0,y1,y2)+1.5))):
            for x in range(max(0,int(min(x0,x1,x2)-.5)),min(S,int(max(x0,x1,x2)+1.5))):
                px=x+.5-x0;py=y+.5-y0;u=(px*(y2-y0)-py*(x2-x0))/D;v=(py*(x1-x0)-px*(y1-y0))/D
                if u<-.01 or v<-.01 or u+v>1.01:continue
                z=Z[a]*(1-u-v)+Z[b]*u+Z[c]*v
                if z>out[y,x]:out[y,x]=z
def occlusion(P,N,OP,OF,n=72,S=448,bias=.004,up=.35):
    """0..1 open sky per point; `up` = how much more the light from above counts"""
    i=np.arange(n)+.5;ph=np.arccos(1-2*i/n);th=np.pi*(1+5**.5)*i;D=np.c_[np.cos(th)*np.sin(ph),np.cos(ph),np.sin(th)*np.sin(ph)];s=np.zeros(len(P));w=np.zeros(len(P))
    lo,hi=P.min(0),P.max(0);c=(lo+hi)/2;r=np.linalg.norm(hi-lo)/2+.01;k=S/(2*r);Fc=OP[OF].mean(1);OF=OF[np.linalg.norm(Fc-c,axis=1)<r+.35].astype(np.int64)
    for d in D:
        a=nz(np.cross(d,[.31,.2,.93]));b=np.cross(d,a);q=OP-c;Z=np.full((S,S),-1e9);zbuf((q@a)*k+S/2,(q@b)*k+S/2,q@d,OF,S,Z);g=P-c;co=np.maximum(N@d,0)*(1+up*d[1]);x=np.clip(((g@a)*k+S/2).astype(int),0,S-1);y=np.clip(((g@b)*k+S/2).astype(int),0,S-1)
        s+=co*(g@d+N@d*.002>=Z[y,x]-bias);w+=co
    return s/np.maximum(w,1e-6)
def spread(v,F,n,it=2):
    e=np.r_[F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]];c=np.bincount(e[:,0],minlength=n)+1e-9
    for _ in range(it):v=.5*v+.5*np.bincount(e[:,0],v[e[:,1]],n)/c
    return v
def raster(uv,F,A,S):
    o=np.zeros((S,S,A.shape[1]));c=np.zeros((S,S),np.int8);cloth.raster(np.c_[uv[:,0]*S,(1-uv[:,1])*S].astype(np.float64),F.astype(np.int64),A.astype(np.float64),S,o,c);return o.astype(np.float32),c>0
def noise(p,f,r):
    """smooth 3D value noise at the texel positions"""
    q=p*f+r.uniform(0,50,3).astype(np.float32);i=np.floor(q).astype(np.int64);t=q-i;t=t*t*(3-2*t);T=r.random(65536).astype(np.float32);h=lambda a,b,c:T[(a*73856093^b*19349663^c*83492791)&65535];o=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1):o=o+h(i[...,0]+a,i[...,1]+b,i[...,2]+c)*(t[...,0] if a else 1-t[...,0])*(t[...,1] if b else 1-t[...,1])*(t[...,2] if c else 1-t[...,2])
    return o
class Land:
    """landmarks of this face"""
    def __init__(s,Q,Fs,W,J):
        v=np.unique(Fs[W[Fs][...,3].min(1)>.9]);H=Q[v];s.eL,s.eR=np.array(J['eL']),np.array(J['eR']);s.ey=(s.eL[1]+s.eR[1])/2;m=(np.abs(H[:,0])<.012)&(H[:,1]<s.ey-.012)&(H[:,1]>s.ey-.065);s.tip=H[m][np.argmax(H[m][:,2])]
        m=(np.abs(H[:,0])<.012)&(H[:,1]<s.tip[1]-.060)&(H[:,1]>s.tip[1]-.10);s.chin=H[m][np.argmax(H[m][:,2])];s.top=H[:,1].max();s.back=H[:,2].min()
def window(sm,uv,idx,S=1536):
    """the face cut out of the skin maps into a sharper square of its own: (maps, uv in that square)"""
    U=uv[idx].reshape(-1,2);a,b=U.min(0)-.006,U.max(0)+.006;d=(b-a).max();im={}
    for k,q in sm['im'].items():w,h=q.size;im[k]=q.convert('RGB').resize((S,S),Image.BICUBIC,(a[0]*w,(1-a[1]-d)*h,(a[0]+d)*w,(1-a[1])*h))
    return {**sm,'im':im,'w':S,'h':S},(uv-a)/d
def paint(sm,sp,uv,idx,src,Q,N,W,J,ao,lm,browpts,seed,lum=None,close=False):
    Fs_=src[np.unique(idx)] if 0 else src[idx];S=sm['im']['c'].size[0];r=np.random.default_rng(seed*7+3);A,cov=raster(uv,idx,np.c_[Q,ao,W[:,3]][src],S);p=A[...,:3];o=np.clip(A[...,3],0,1);hd=A[...,4];g=lambda c,s:np.exp(-(((p-np.asarray(c,np.float32))/np.asarray(s,np.float32))**2).sum(-1)/2)
    X=np.array([-1,1,1.]);c_=[lm.tip[2]-.035,lm.ey-.036];z=c_[0];fr=hd>.5
    cheek=g([.040,c_[1],z],[.015,.014,.03])+g([-.040,c_[1],z],[.015,.014,.03]);nose=g(lm.tip-[0,-.004,.006],[.013,.011,.016]);chin=g(lm.chin,[.016,.011,.02])
    ear=fr*(np.abs(p[...,0])>.071)*smooth(p[...,2],lm.back+.05,lm.back+.075)*(1-smooth(p[...,2],lm.tip[2]-.07,lm.tip[2]-.05))*(np.abs(p[...,1]-lm.ey+.012)<.045);ear=ndimage.gaussian_filter(ear.astype(np.float32),5)
    sock=sum(g(e+[0,-.004,.012],[.0165,.011,.03]) for e in(lm.eL,lm.eR));bag=sum(g(e+[0,-.0165,.012],[.013,.0045,.03]) for e in(lm.eL,lm.eR));fore=g([0,lm.ey+.055,lm.tip[2]-.03],[.045,.022,.05]);nasol=g(lm.tip-[0,.006,.012],[.020,.008,.012])
    jo=lambda k,s,off=(0,0,0):g(np.array(J[k])+off,[s]*3);kn=sum(jo(k,.030,(0,-.085,.0)) for k in('hL','hR'));el=sum(jo(k,.035,(0,0,-.035)) for k in('fL','fR'));kne=sum(jo(k,.045,(0,0,.05)) for k in('sL','sR'));foot=(p[...,1]<.09)
    c=s2l(np.asarray(sm['im']['c'].convert('RGB'),np.float32)/255);lum=lum or (float(np.median((c@LW)[cov&fr])) if (cov&fr).any() else .3);lt=float(np.clip((lum-.05)/.28,.25,1));age=sp['body']['age'];old=float(np.clip((age-.6)/.2,0,1));fem=sp['sex']=='f'
    red=np.clip(cheek*(.85 if fem else .62)+nose*.75+nasol*.25+ear*.85+chin*.35+kn*.7+el*.55+kne*.5+foot*.35,0,1.2)*lt*sp.get('blush',1.)
    m1=noise(p,95,r)-.5;m2=noise(p,240,r)-.5;m3=noise(p,34,r)-.5;red=np.clip(red*(1+m1*.8)+np.maximum(m1+m3*.6,0)*.22*lt,0,1.3)
    c=c*(1+red[...,None]*np.array([.10,-.17,-.16],np.float32))*(1+(m2*.07+m3*.06+m1*.05)[...,None])
    if sp.get('photo') and close:# real photographed skin: redness, blotches, beard shadow, moles, relative to its own mean colour
        ph,pw=scan.photo(src,idx,uv,S,raster);pw=pw*smooth(p[...,1],lm.chin[1]-.006,lm.chin[1]+.010)*smooth(p[...,2],lm.tip[2]-.088,lm.tip[2]-.058);q=pw>.6;mean=np.median(ph[q],0);rt=np.clip(ph/mean,.25,1.9);y=(rt@LW)[...,None];rt=y**(.8 if lt>.6 else .55)*(rt/y);ps=float(sp['photo']);c=c*(1+(rt-1)*(pw*ps)[...,None]);red=red*(1-.6*ps)
    k=np.clip(sock*.34+bag*(.20+.45*old+sp.get('tired',0)),0,.75)[...,None];c=c*(1-k*np.array([.36,.50,.42],np.float32))
    c=c*(1+fore[...,None]*np.array([.05,.045,.0],np.float32)*lt)
    if not fem and sp.get('beardzone',1):# shaved skin is a little bluer and greyer
        bz=np.clip(g([0,lm.chin[1]+.012,lm.chin[2]-.035],[.052,.024,.05])*1.2-.15,0,1)*smooth(lm.tip[1]-p[...,1],.012,.026)*fr;c=c*(1-bz[...,None]*np.array([.15,.10,.055],np.float32))
    # moles, freckles, age spots: by position, so they are round on the skin
    head=lambda q:(q[:,1]>lm.chin[1]-.02)&(q[:,2]>lm.tip[2]-.09);body=lambda q:~head(q)
    F3=src[idx];ar=np.linalg.norm(np.cross(Q[F3[:,1]]-Q[F3[:,0]],Q[F3[:,2]]-Q[F3[:,0]]),axis=1);ct=Q[F3].mean(1)
    def spots(n,rad,dark,where):
        if where is body and close:return   # the face picture holds a sliver of the neck: all the moles of the body would land there
        w=ar*where(ct);w=np.nan_to_num(w)
        if w.sum()<=0 or n<1:return
        f=r.choice(len(F3),n,p=w/w.sum());u=r.random((n,2));q=u.sum(1)>1;u[q]=1-u[q];U=uv[idx[f]];b=np.c_[1-u.sum(1),u];xy=(U*b[...,None]).sum(1);e=np.sqrt(np.abs((U[:,1,0]-U[:,0,0])*(U[:,2,1]-U[:,0,1])-(U[:,1,1]-U[:,0,1])*(U[:,2,0]-U[:,0,0]))/np.maximum(ar[f],1e-12))*S
        for (x,y),pm in zip(xy,e):
            R=rad(r)*pm;x,y=x*S,(1-y)*S;R2=int(R*2.2)+2;x0,x1,y0,y1=max(0,int(x)-R2),min(S,int(x)+R2+1),max(0,int(y)-R2),min(S,int(y)+R2+1)
            if x1<=x0 or y1<=y0:continue
            Y_,X_=np.mgrid[y0:y1,x0:x1];d=np.hypot(X_+.5-x,Y_+.5-y)/max(R,.6);k=(1-smooth(d,.55,1.35))*dark*min(1,(R/.6)**2)*r.uniform(.6,1);c[y0:y1,x0:x1]*=1-k[...,None]*np.array([.62,.80,.88],np.float32)
    spots(int(r.integers(1,5)),lambda r:r.uniform(.0005,.0010),.5,head);spots(int(r.integers(7,17)),lambda r:r.uniform(.0009,.0019),.62,body)
    fk=sp.get('freck',0)
    if fk:spots(int(330*fk),lambda r:r.uniform(.0005,.0011),.30,lambda q:head(q)*np.exp(-((q[:,1]-lm.ey+.028)/.022)**2)*np.exp(-(q[:,0]/.05)**2));spots(int(420*fk),lambda r:r.uniform(.0008,.0016),.22,body)
    if old>.2:spots(int(50*old),lambda r:r.uniform(.0014,.0036),.20,head);spots(int(70*old),lambda r:r.uniform(.002,.005),.24,lambda q:~head(q)&(q[:,1]<1.2))
    if close and not fem and sp.get('stubble',0)>.15:
        st=lambda q:((q[:,1]<lm.tip[1]-.006)&(q[:,1]>lm.chin[1]-.03)&(np.abs(q[:,0])<.075))*np.clip(1.25-np.exp(-((q[:,0]/.024)**2+((q[:,1]-(lm.tip[1]-.027))/.0085)**2))*1.3-smooth(q[:,1],lm.tip[1]-.030+0*q[:,1],lm.tip[1]-.006)*(np.abs(q[:,0])>.032),0,1)*(1-smooth(np.degrees(np.arctan2(np.abs(q[:,0]),q[:,2]-lm.back-.075)),48.,76.));spots(int(5200*sp['stubble']),lambda r:r.uniform(.00013,.00026),.55,st)
    if close:g_=noise(p,900,r)-.5;c=c*(1+.05*g_)[...,None]
    # occlusion: shadows on skin are warm
    a=np.clip(.20+.80*np.clip(o*1.12,0,1),0,1)[...,None];c=c*(1-.80*(1-a**np.array([.62,.92,1.02],np.float32)))
    if (sp.get('sock') or sp.get('feet',('',))[0] in('court','runner','high')) and not close:
        y1,cs=sp.get('sock') or (.115 if sp['feet'][0]!='high' else .135,'#e9e6de');q=smooth(p[...,1],y1+.002,y1-.002)*cov;an_=np.arctan2(p[...,2]-.0,np.abs(p[...,0])-.10);rb_=np.cos(an_*46)*.5+.5;c=c*(1-q[...,None])+hexl(cs)*(.80+.16*rb_+.06*m2)[...,None]*q[...,None]
    # the soft base of the eyebrows
    if browpts is not None and len(browpts):
        q0=np.unique(Fs_);H=type('H',(),{})();H.T=cKDTree(Q[q0]);H.TN=N[q0];rb=np.random.default_rng(seed+5);bh=browpts[rb.permutation(len(browpts))[:int(1500*sp.get('browd',1.))]];C=brows(H,bh,sp,rb)[0];nh=len(C)
        T_=np.linspace(0,2.999,13);i_=T_.astype(int);f_=(T_-i_)[None,:,None];D=(C[:,i_]*(1-f_)+C[:,i_+1]*f_).reshape(-1,3);tp=np.tile(np.linspace(1,.35,13),nh)
        m=fr&(np.abs(p[...,1]-D[:,1].mean())<.030)&(p[...,2]>lm.tip[2]-.085)&cov;pm=p[m];D=pm[cKDTree(pm).query(D)[1]];t_=cKDTree(D);d,j=t_.query(pm);k=(1-smooth(d,.00013*tp[j]+.00004,.00013*tp[j]+.00026))*.74;soft=np.exp(-(t_.query(pm,14)[0].mean(1)/.0011)**2)*sp.get('browk',.40);f=np.zeros((S,S),np.float32);f[m]=1-(1-k)*(1-soft);f=np.clip(f,0,.9)[...,None];c=c*(1-f)+hexl(sp.get('browc') or sp['hairc'])*f*.9+c*f*.12
    sm['im']['c']=img(l2s(np.clip(c,0,1)))
    ro=np.asarray(sm['im']['r'].convert('L'),np.float32)/255;ro=ro-.13*np.clip(nose+fore*.8+chin*.5,0,1)-.05*np.clip(cheek,0,1)+.05*(1-fr)+.06*old+(m2*.10);sm['im']['r']=img(np.repeat(np.clip(ro,.30,.95)[...,None],3,2))
    # pores by region, finer lines with age
    n0=np.asarray(sm['im']['n'],np.float32)/127.5-1;hf=ndimage.gaussian_filter(r.random((S,S)),2.6 if close else 1.5);hf=(hf-hf.mean())/hf.std();pn=np.asarray(nfromh(-np.maximum(hf,0)*.012*np.clip(.35+nose+cheek*.9+fore*.4,0,1.3)*fr,9. if close else 5.),np.float32)/127.5-1
    k=1+.55*old+.15*(not fem);q=np.dstack([n0[...,0]*k+pn[...,0],n0[...,1]*k+pn[...,1],n0[...,2]]);sm['im']['n']=img(nz(q)*.5+.5);return lum
def iris(kind,uv,F,q,cen,seed=1,S=1024):
    """the whole eye texture: uv circles of the MakeHuman low-poly eye at (362,153) and (152,362) of 512, iris radius 58"""
    r=np.random.default_rng(seed);C={'brown':('#3c2110','#7a4a22'),'brownlight':('#5a3617','#a8763c'),'hazel':('#4c4a22','#a5803e'),'green':('#3c5236','#98a062'),'blue':('#3c5f7e','#93b4c8'),'grey':('#56646e','#a9b4b8'),'dark':('#20110a','#4a2a16')}[kind];lo,hi=hexl(C[0]),hexl(C[1])
    P,cov=raster(uv,F,np.c_[(q-cen)/np.linalg.norm(q-cen,axis=1).mean()],S);y=P[...,1];x=np.abs(P[...,0]);Y,X=np.mgrid[0:S,0:S]+.5
    n=ndimage.gaussian_filter(r.random((S,S)),6);n=(n-n.mean())/n.std();a=np.ones((S,S,3))*np.array([.56,.52,.49])*(1+.025*n[...,None])
    v=np.abs(ndimage.gaussian_filter(r.random((S,S)),3.2)-.5);v=np.exp(-(v/.0045)**2)
    ir=np.zeros((S,S));cx_=[(724,306),(304,724)];best=np.full((S,S),1e9);th=np.zeros((S,S))
    for cx,cy in cx_:d=np.hypot(X-cx,Y-cy);m=d<best;best[m]=d[m];th[m]=np.arctan2(Y-cy,X-cx)[m]
    R=116.;d=best/R;rim=smooth(d,1.15,2.3)[...,None];a=a*(1-rim*np.array([.05,.20,.20]))-(v*smooth(d,1.25,2.0)*.10)[...,None]*np.array([.2,1,1])
    A=2048;f1=ndimage.gaussian_filter1d(r.random((64,A)),2.2,1,mode='wrap');f1=ndimage.gaussian_filter1d(f1,7,0);f1=(f1-f1.mean())/f1.std();ti=((th/(2*np.pi)+.5)*A).astype(int)%A;f=f1[np.clip((d*50).astype(int),0,63),ti]
    t=np.clip(.44+.24*f+.32*np.exp(-((d-.47)/.12)**2)-.12*smooth(d,.6,.95),0,1.25)[...,None];c=lo*(1-t)+hi*t;c=c*(1-.82*smooth(d,.80,1.0))[...,None];pu=1-smooth(d,.335,.375);c=c*(1-pu[...,None])+.004*pu[...,None]
    k=(1-smooth(d,.95,1.06))[...,None];a=a*(1-k)+c*k
    lid=1-.62*smooth(y,.10,.62)-.30*smooth(-y,.28,.66)-.22*smooth(x,.62,.95);a=a*np.clip(lid,.12,1)[...,None]**np.array([.85,1,1]);return Image.fromarray((np.clip(l2s(np.clip(a,0,1)),0,1)*255).astype(np.uint8))
def cards(t,q,im,n,r):
    """points on the opaque parts of a cut-out card mesh"""
    al=np.asarray(im.convert('RGBA'),np.float32)[...,3]/255;F=t.src[t.idx];ar=np.linalg.norm(np.cross(q[F[:,1]]-q[F[:,0]],q[F[:,2]]-q[F[:,0]]),axis=1);f=r.choice(len(F),n*12,p=ar/ar.sum());u=r.random((n*12,2));k=u.sum(1)>1;u[k]=1-u[k];b=np.c_[1-u.sum(1),u];p=(q[F[f]]*b[...,None]).sum(1);U=(t.uv[t.idx[f]]*b[...,None]).sum(1)
    al=ndimage.gaussian_filter(al,al.shape[0]/300);h,w=al.shape;v=al[np.clip(((1-U[:,1])*h).astype(int),0,h-1),np.clip((U[:,0]*w).astype(int),0,w-1)];return p[v>r.uniform(.18,.6,len(v))][:n]
def onskin(H,p,off):
    d,i=H.T.query(p,4);w=1/(d+.0015)**2;w/=w.sum(1,keepdims=True);q=(H.T.data[i]*w[...,None]).sum(1);n=nz((H.TN[i]*w[...,None]).sum(1));return p+n*(off-((p-q)*n).sum(1))[:,None],n
def brows(H,p,sp,r):
    """hairs of the brow: up at the inner end, sweeping outwards along the arch, a little down at the tail"""
    k=sp.get('browt',1.);sx=np.sign(p[:,0]);x=np.abs(p[:,0]);x0,x1=np.percentile(x,2),np.percentile(x,98);t=np.clip((x-x0)/(x1-x0),0,1);my=np.interp(x,*(lambda b:(b[0],b[1]))(np.array([[v,np.median(p[:,1][np.abs(x-v)<.004])] for v in np.linspace(x0,x1,9)]).T));p=p.copy();p[:,1]=my+(p[:,1]-my)*k
    p,n=onskin(H,p,.0002);d=np.c_[sx*(.35+.75*smooth(t,0,.35)),1.05*(1-smooth(t,0,.45))+.28-.62*smooth(t,.45,1)-np.sign(p[:,1]-my)*.22,np.zeros(len(p))]+r.normal(0,.13,(len(p),3));d=nz(d-n*(d*n).sum(1)[:,None]);L=(.0052+.0026*np.sin(np.clip(t,0,1)*3.1))*r.uniform(.75,1.2,len(p))*(.7+.3*k);T=np.linspace(0,1,4);C=np.stack([p+d*(L*s)[:,None]+n*(.0011*np.sin(s*2.6))+np.c_[0*sx,-.0009*s*s*(t>.3),0*sx] for s in T],1)
    for j in range(4):C[:,j]=onskin(H,C[:,j],0)[0]+n*(.0007+.0006*np.sin(T[j]*2.6))
    return (C,np.full(len(p),.00115),p,n,r.random(len(p)))
def beard(H,uvp,sp,r):
    """uvp = (points, normals, mask weight) on the beard area; sp['beard'] = length in metres"""
    p,n,w=uvp;Lb=sp['beard'];ey=H.eye;d=np.c_[np.sign(p[:,0])*-.10,np.full(len(p),-1.),np.full(len(p),.18)]+r.normal(0,.22,(len(p),3));d=nz(d-n*(d*n).sum(1)[:,None]*.8+n*.28);L=Lb*r.uniform(.7,1.1,len(p))*(.35+.65*w)*(1+.5*smooth(ey-.085-p[:,1],0,.03));T=np.linspace(0,1,5);cu=r.uniform(0,6.28,len(p));g=np.array([0,-1,0.]);C=[p-n*.0008];v=d
    for j in range(1,5):v=nz(v+g*.18+np.c_[np.cos(cu+j*1.4),0*cu,np.sin(cu+j*1.4)]*.16);C.append(H.out(C[-1]+v*(L/4)[:,None],.0010+.0008*j,1))
    return (np.stack(C,1),np.full(len(p),.0040),p,n,r.random(len(p)))
