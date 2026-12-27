"""v141: real hair. Thousands of narrow strand cards grow from the scalp (the body's own head surface), each one follows a comb direction, bends with
gravity, stays outside the head / neck / shoulders and ends in fine tips. Cards carry a strand texture (alpha), the game shader adds the two shifted
highlights of real hair and a root-to-tip shade. A style = lengths by scalp region + a comb field + lift, clumping, curl."""
import numpy as np
from scipy.spatial import cKDTree
from scipy import ndimage
from PIL import Image
from mhchar import smooth,normals
nz=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-9)
S=dict
STY=dict(# len: metres on (top, front, sides, back, nape); lift: how far the hair stands off; comb: field name
 crop =S(len=(.040,.026,.015,.024,.010),lift=.42,comb='forward',n=2600,w=.0046,curl=.0012,mess=.24),
 quiff=S(len=(.056,.064,.016,.026,.010),lift=.62,comb='quiff',n=2700,w=.0046,curl=.0014,mess=.20),
 # v190: short faded sides, a loose uneven top that falls forward and to one side, thinner cards
 fade =S(len=(.048,.040,.0135,.016,.007),lift=.80,comb='forward',n=3850,w=.0031,curl=.0024,turns=.7,mess=.36),
 side =S(len=(.066,.072,.024,.034,.016),lift=.34,comb='side',n=2600,w=.0048,curl=.0008,mess=.13),
 buzz =S(len=(.012,.011,.007,.008,.005),lift=.7,comb='forward',n=3200,w=.0034,curl=0,mess=.22),
 back =S(len=(.075,.080,.026,.042,.026),lift=.34,comb='back',n=2600,w=.0048,curl=.0010,mess=.12),
 messy=S(len=(.070,.074,.036,.046,.026),lift=.55,comb='side',n=2700,w=.0050,curl=.0050,mess=.42),
 curly=S(len=(.055,.055,.026,.034,.018),lift=1.0,comb='out',n=2300,w=.0056,curl=.0065,turns=1.5,mess=.6),
 afro =S(len=(.058,.052,.046,.054,.034),lift=1.4,comb='out',n=2500,w=.0068,curl=.0075,turns=1.9,mess=.7),
 thin =S(len=(.030,.014,.022,.030,.014),lift=.28,comb='back',n=1900,w=.0040,curl=.0006,mess=.13,bald=.93),
 bob  =S(len=(.33,.33,.30,.28,.17),lift=.28,comb='part',n=1900,w=.0066,curl=.0014,mess=.09,cut=.105,inward=.6),
 bobb =S(len=(.33,.33,.30,.28,.17),lift=.28,comb='part',n=2000,w=.0066,curl=.0012,mess=.08,cut=.115,inward=.6,bangs=1),
 long =S(len=(.43,.43,.39,.37,.31),lift=.30,comb='part',n=2100,w=.0076,curl=.004,turns=1.3,mess=.13),
 wavy =S(len=(.41,.41,.37,.35,.29),lift=.42,comb='part',n=2100,w=.0078,curl=.010,turns=2.0,mess=.20),
 bang =S(len=(.41,.41,.37,.36,.30),lift=.26,comb='part',n=2200,w=.0070,curl=.0012,mess=.07,bangs=1),
 pony =S(len=(.16,.18,.13,.12,.10),lift=.16,comb='tie',n=2300,w=.0058,curl=.0008,mess=.05,tail=.30),
 bun  =S(len=(.16,.18,.13,.12,.10),lift=.20,comb='tie',n=2300,w=.0058,curl=.0010,mess=.09,bun=1),
 braid=S(len=(.16,.18,.13,.12,.10),lift=.16,comb='tie',n=2300,w=.0058,curl=.0008,mess=.05,braid=.34,low=1),
)
EARS=None
class Head:
    def __init__(s,P,F,N,eyeY,headW):
        """P = posed body (m), F = skin faces; scalp coordinates are relative to the skull centre"""
        s.P,s.F,s.N=P,F,N;u=np.unique(F[headW[F].min(1)>.85]);s.earV=None
        if EARS is not None:v=np.unique(F[headW[F].min(1)>.3]);s.VT=cKDTree(P[v]);s.earV=np.isin(v,EARS);H=P[u];s.top=H[:,1].max();s.c=np.array([0,s.top-.095,np.median(H[H[:,1]>s.top-.09][:,2])]);s.eye=eyeY
        k=H[:,1]>s.top-.10;s.rx=np.abs(H[k][:,0]).max();s.zf=H[k][:,2].max();s.zb=H[k][:,2].min()
        c=P[F].mean(1);m=(c[:,1]>s.eye-.35);s.T=cKDTree(np.r_[P[np.unique(F[m])],c[m]]);cn=nz(N[F].mean(1));s.TN=np.r_[N[np.unique(F[m])],cn[m]]
    def coords(s,p):
        """a = angle round the head: 0 face, 90 ear, 180 back; h = height over the eyes / head height over the eyes"""
        return np.degrees(np.abs(np.arctan2(p[:,0],p[:,2]-s.c[2]))),(p[:,1]-s.eye)/(s.top-s.eye)
    def ear(s,p):
        if s.earV is not None:return s.earV[s.VT.query(p)[1]]
        a,h=s.coords(p);x=np.abs(p[:,0]);return (a>72)&(a<128)&(((h<.14)&(x>s.rx*.90))|((h<.42)&(x>s.rx*1.0)))
    def line(s,a):
        """hairline height (h units) by angle: forehead, temples, in front of / behind the ear, nape"""
        return np.interp(a,[0,18,34,50,62,72,80,97,108,122,150,180],[.585,.60,.60,.54,.44,.30,.03,-.14,.0,-.30,-.70,-.78] if s.earV is not None else [.585,.60,.60,.52,.36,.06,-.13,-.16,.0,-.30,-.70,-.78])
    def out(s,p,d0,it=2):
        """keeps points at least d0 outside the skin"""
        for _ in range(it):
            d,i=s.T.query(p,3);w=1/(d+.003)**2;w/=w.sum(1,keepdims=True);q=(s.T.data[i]*w[...,None]).sum(1);n=nz((s.TN[i]*w[...,None]).sum(1));h=((p-q)*n).sum(1);m=(h<d0)&(d[:,0]<.06);p=np.where(m[:,None],p+n*(d0-h)[:,None],p)
        return p
def roots(H,n,r,st):
    long_=max(st['len'])>.12
    t=H.P[H.F];c=t.mean(1);m=(c[:,1]>H.eye-.14)&(np.abs(c[:,0])<.12);a,h=H.coords(c);m&=h>H.line(a)-.12;m&=~H.ear(c);t=t[m];Nf=H.N[H.F[m]]
    ar=np.linalg.norm(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]),axis=1);k=r.choice(len(t),n*9,p=ar/ar.sum());u=r.random((n*9,2));f=u.sum(1)>1;u[f]=1-u[f];p=t[k,0]+(t[k,1]-t[k,0])*u[:,:1]+(t[k,2]-t[k,0])*u[:,1:];N=nz(Nf[k,0]*(1-u.sum(1))[:,None]+Nf[k,1]*u[:,:1]+Nf[k,2]*u[:,1:])
    a,h=H.coords(p);lo=H.line(a);w=.05 if H.earV is None else .028;keep=h>lo+r.normal(0,w,len(p))+.01
    if st.get('bald'):keep&=~((h>.62)&(a<150)&(r.random(len(p))<st['bald']))
    # not inside the ear
    keep&=~H.ear(p)
    if H.earV is None:keep&=~((a>76)&(a<108)&(h<.03)&(N[:,1]<-.3));keep&=~((h<.05)&(a>76)&(np.hypot(p[:,0],p[:,2]-H.c[2])<.056))
    if long_:keep&=~((a<76)&(h<.10))
    p,N=p[keep],N[keep]
    # even spacing: farthest-point style thinning on a grid of cells
    T=cKDTree(p);R=np.sqrt(ar.sum()/2/ n)*.62;o=np.ones(len(p),bool)
    for i in range(len(p)):
        if o[i]:q=T.query_ball_point(p[i],R);o[q]=False;o[i]=True
    p,N=p[o],N[o]
    if len(p)>n:q=r.permutation(len(p))[:n];p,N=p[q],N[q]
    return p,N
def grow(H,st,seed=1,dens=1.):
    r=np.random.default_rng(seed);n=int(st['n']*dens);p,N=roots(H,n,r,st);n=len(p);a,h=H.coords(p);long_=max(st['len'])>.12;sx=np.sign(p[:,0]);sx[sx==0]=1;c=H.c
    top=smooth(h,.45,.80);fr=np.clip(1-a/70,0,1)*smooth(h,.3,.6);bk=smooth(a,115,150);nape=bk*smooth(h,.05,-.35);side=(1-top)*(1-bk)*(1-fr)
    L=st['len'];W=np.c_[top*(1-fr),fr,side,(1-top)*bk*(1-nape),nape]+1e-6;W/=W.sum(1,keepdims=True);ln=(W*np.array(L)).sum(1)*r.uniform(.82,1.12,n)
    if not long_:ln=ln*(1-side*.45*smooth(h,.25,-.15))*(1 if H.earV is None else 1-.55*(1-smooth(h-H.line(a),.0,.16))*(1-fr))
    X=np.array([1,0,0.]);U=np.array([0,1,0.]);Z=np.array([0,0,1.]);comb=st['comb'];crown=np.array([.012,H.top-.02,c[2]-.055]);px=.022 # parting
    tn=lambda v:nz(v-N*(v*N).sum(1)[:,None])
    away=p-crown;away=nz(away+np.cross(U,away)*.6*np.exp(-(np.linalg.norm(away,axis=1)/.035)**2)[:,None]+r.normal(0,.004,(n,3)));down=-U
    if comb=='forward':d=tn(away*1.0+Z*(.9*top[:,None]+.55*fr[:,None])-U*(.9*(1-top)[:,None])+X*.18*top[:,None])
    elif comb=='quiff':d=tn(Z*(.2-1.0*fr-.5*top)[:,None]+U*(1.2*fr)[:,None]+X*(.35*top)[:,None]+away*.35-U*(1.0*(1-top)*(1-fr))[:,None]-Z*(.75*side)[:,None])
    elif comb=='side':sd=np.where(p[:,0]<.035,-1,1.);d=tn(X*(sd*(top+fr*.8)*1.0)[:,None]-Z*(.28*fr-.12*top)[:,None]+U*(.35*fr)[:,None]-U*(1-top)[:,None]-Z*(.75*side)[:,None])
    elif comb=='back':d=tn(-Z*1.0+U*(.35*fr)[:,None]-U*(.8*(1-top)*(1-fr))[:,None]+away*.2)
    elif comb=='out':d=nz(N+r.normal(0,.25,(n,3)))
    elif comb=='part':sd=np.where(p[:,0]>px,1,-1.);d=tn(X*(sd*(1.1*top+.8*fr))[:,None]-U*(1.0*(1-top)+.15)[:,None]-Z*(.35*fr+.25*side)[:,None])
    tie=np.array([0,H.top-(.135 if st.get('low') else .075),H.zb-.012])
    if st.get('low'):tie=np.array([0,H.eye-.045,H.zb+.018])
    if comb=='tie':d=tn(tie-p)
    bang=np.zeros(n,bool)
    if st.get('bangs'):bang=(a<(46 if H.earV is None else 54))&(h>.55)&(h<(1.02 if H.earV is None else 1.3))&(p[:,2]>c[2]+.02);d=np.where(bang[:,None],tn(Z*1.2-U*.6+X*(.25*np.sign(p[:,0]))[:,None]),d);ln=np.where(bang,(H.top-H.eye)*.35+np.linalg.norm(p-(np.array([0,H.eye+.030,H.zf])*[1,1,1]+p*[1,0,0]),axis=1)*1.02,ln)
    if comb=='part':# top hair starts further from the ends: equal height of the tips
        ln=np.where(bang,ln,ln*(1+.12*top))
    long=ln.max()>.12;K=17 if long else 12 if comb=='out' else 7;ph=r.uniform(0,6.283,n);lift=st['lift'];mess=st['mess'];lay=r.random(n)
    # clumps: neighbouring cards lean on a shared guide
    gi=r.permutation(n)[:max(20,n//11)];gd=cKDTree(p[gi]).query(p)[1];gdx=r.normal(0,1,(len(gi),3))
    d=nz(d+tn(gdx[gd])*mess*.55+tn(r.normal(0,1,(n,3)))*mess*.30)
    q=p-N*.0015;pts=[q.copy()];sg=ln/(K-1);flat=(1-.72*np.clip(side+bk*(1-top*.5)+.3*smooth(a,90,150),0,1)) if comb!='out' and not long else np.ones(n);edge=smooth(h-H.line(a),0,.13);dirv=nz(N*(lift*(.9 if not long else .75)*flat*(.35+.65*edge if comb!='out' else 1))[:,None]+d);cp=0
    sgx=np.where(p[:,0]>px,1.,-1.) if comb=='part' else None
    def face(q,bang):# parted hair frames the face: it never crosses the eyes, the cheeks or the throat
        zc=c[2]+.012;x,z=q[:,0],q[:,2]-zc;R=np.hypot(x,z);an=np.arctan2(np.abs(x),z)*np.where(x*sgx<0,-1,1);an=np.where(an<-1.6,an+6.2832,an);hh=(q[:,1]-H.eye)/(H.top-H.eye);y=q[:,1]-H.eye
        am=np.radians(np.interp(-y,[-.075,-.045,0,.06,.11,.16,.22,.30],[0,38,60,66,74,72,44,30]));am=am+lay*.16*(y<.03);m=(an<am)&~bang;an2=np.where(m,an+(am-an)*.75,an);R=np.where(m&(y<.05)&(y>-.12),np.maximum(R,H.rx*1.02),R);sh=smooth(y,-.12,-.24)*(~bang);back_=np.maximum(an2,np.radians(138)+lay*.35);frt=np.minimum(an2,np.radians(40));an2=an2*(1-sh*.45)+np.where(a>58+30*lay,back_,frt)*sh*.45;R=R-np.maximum(np.abs(np.sin(an2)*R)-(H.rx+.022+.012*lay),0)*.6*(~bang);return np.c_[np.sin(an2)*R*sgx,q[:,1],zc+np.cos(an2)*R]
    for k in range(1,K):
        t=k/(K-1)
        if comb=='tie':
            v=tie-q;dist=np.linalg.norm(v,axis=1);step=np.linalg.norm(p-tie,axis=1)*1.12/(K-1);q=q+nz(nz(v)*1.0+dirv*(1-t)*.5)*np.minimum(step,dist)[:,None];q=np.where((t>=1),tie+r.normal(0,.0055,(n,3)),q);q=H.out(q,.0035+.0075*lay*(1-t*.6),2)
        else:
            nn=H.TN[H.T.query(q)[1]]
            if comb=='out':g=.02+.10*(st['len'][0]<.06)
            elif long:g=np.full(n,.25+.6*t)
            else:g=.10+.30*t*(1-top*.6)
            hh=(q[:,1]-H.eye)/(H.top-H.eye);fall=smooth(hh,.78,.22)[:,None];tgt=d if not long else nz(nz(d-nn*(d*nn).sum(1)[:,None])*(1-fall)+down*(fall*2.6+.25*t))
            if comb!='out':tgt=nz(tgt-nn*np.minimum((tgt*nn).sum(1),0)[:,None]*1.0)
            hold=.55 if not long else .62;dirv=nz(dirv*(1-hold)+tgt*hold+down*(np.reshape(g,(-1,1)) if np.ndim(g) else g)*.35)
            if st.get('inward') and t>.6:cx=np.c_[-q[:,0]*0,q[:,0]*0,q[:,0]*0]-nz((q-c)*[1,0,1])*st['inward']*(t-.6)*1.3;dirv=nz(dirv+np.where(bang[:,None],0,cx))
            q=q+dirv*sg[:,None];tt_=np.minimum(1,t*2.2);q=H.out(q,np.minimum(.0045+(.013 if not long else .017)*lift*lay*flat*(1.15-t*.5),(ln*t*.75 if comb!='out' else 9)),2)
            if comb=='part':q=face(q,bang)
        pts.append(q.copy())
    C=np.stack(pts,1)
    if comb!='out' and not long:C[:,-1]+=nz(gdx[gd])*mess*.004
    cu=st.get('curl',0)
    if cu:
        tg=nz(np.gradient(C,axis=1));b1=nz(np.cross(tg,U+1e-3));b2=np.cross(tg,b1);T_=np.linspace(0,1,K)[None];w=st.get('turns',1.)*6.283*T_+(ph*.25+gd*2.4)[:,None];am=cu*smooth(T_,.08,.5)*(1 if comb=='out' else np.clip(ln/.055,0,1.2)[:,None]**2);C=C+b1*(np.cos(w)*am)[...,None]+b2*(np.sin(w)*am)[...,None]
        if long:C=np.stack([H.out(C[:,k],.003) for k in range(K)],1)
    if st.get('cut'):# blunt bob: every lock is cut where it crosses the line
        lo=H.eye-st['cut']+r.normal(0,.0035,n)-.012*smooth(a,60,160)*0;below=C[...,1]<lo[:,None];has=below.any(1)&~bang;f=np.argmax(below,1);i=np.arange(n);y0=C[i,np.maximum(f-1,0),1];y1=C[i,f,1];e=np.where(has,(np.maximum(f-1,0)+np.clip((y0-lo)/(y0-y1+1e-9),0,1))/(K-1),1.)
        Tq=np.linspace(0,1,K)[None]*e[:,None]*(K-1);k0=np.minimum(Tq.astype(int),K-2);w=(Tq-k0)[...,None];C=C[i[:,None],k0]*(1-w)+C[i[:,None],k0+1]*w
    wd=st['w']*(.85+.4*r.random(n))*(1 if long else np.clip(ln/.03,.55,1));wd=np.where(bang,wd*.9,wd)*(1 if comb=='out' else .42+.58*edge if H.earV is None else .30+.70*edge)
    if comb=='part':# no lock may cross the face
        x,y,z=C[...,0],C[...,1]-H.eye,C[...,2]-c[2];an_=np.abs(np.arctan2(x,z));mid=lambda q:(q[:,1:]+q[:,:-1])/2;am_=np.abs(np.arctan2(mid(x),mid(z)));ok=~((((an_<np.radians(57 if H.earV is None else 64))&(y<.052)&(y>-.115)).any(1)|((am_<np.radians(57 if H.earV is None else 64))&(mid(y)<.052)&(mid(y)>-.115)).any(1))&~bang);ok&=~((y<-.075)&(z>-.012)&(np.abs(x)<.056)).any(1);C,wd,p,N,lay=C[ok],wd[ok],p[ok],N[ok],lay[ok]
    if (not long and comb!='out' or comb=='tie') and H.earV is not None:
        e=H.P[np.isin(np.arange(len(H.P)),EARS)];te=cKDTree(e);ok=(te.query(C[:,1:].reshape(-1,3))[0].reshape(len(C),-1)>.004).all(1)&(te.query(p)[0]>(.011 if comb=='tie' else 0));C,wd,p,N,lay=C[ok],wd[ok],p[ok],N[ok],lay[ok]
    elif not long and comb!='out':# nothing hangs over the ears
        ok=~((C[...,1]<H.eye-.004)&(C[...,2]>c[2]-.045)&(C[...,2]<c[2]+.022)).any(1)&~((C[...,1]<H.eye+.012)&(np.abs(C[...,0])>H.rx*.96)&(C[...,2]>c[2]-.08)&(C[...,2]<c[2]+.022)).any(1);C,wd,p,N,lay=C[ok],wd[ok],p[ok],N[ok],lay[ok]
    out=[(C,wd,p,N,lay)]
    # ---- tail, bun, braid
    def tail(curve,m,spread,w,lenv=.25):
        T_=np.linspace(0,1,len(curve));o=r.normal(0,1,(m,3));o=nz(o)*(r.random((m,1))**.5);prof=spread*(np.sin(np.clip(T_*1.15+.18,0,1)*np.pi)**.6*.85+.25)[None,:,None];end=1-lenv*r.random((m,1))**2;C=np.stack([np.stack([np.interp(T_*e,T_,curve[:,k]) for k in range(3)],1) for e in end[:,0]]);w_=T_[None]*r.uniform(2,5,(m,1))+r.uniform(0,6.28,(m,1));C=C+o[:,None]*prof;C[...,0]+=np.sin(w_)*.004*T_;C[...,2]+=np.cos(w_)*.003*T_;return C,np.full(m,w),C[:,0],nz(o+[0,0,-.4]),r.random(m)
    if st.get('tail'):
        t=np.linspace(0,1,9);Lt=st['tail'];cv=np.c_[t*0,tie[1]+.012*np.sin(t*3.1)*(1-t)-Lt*t**1.35,tie[2]-.012-.045*np.sin(np.clip(t*1.5,0,1)*np.pi*.62)-.01*t];cv=H.out(cv,.02);out.append(tail(cv,int(300*dens**.7),.021,.0085))
    if st.get('bun') or st.get('tail') or st.get('braid'):# the band / wound bun
        m=int((260 if st.get('bun') else 70)*dens**.7);R=.030 if st.get('bun') else .0125;ct=tie+np.array([0,.0,-R*.75 if st.get('bun') else -.006]);ax=nz(r.normal(0,1,(m,3))*([1,1,.45] if st.get('bun') else [.1,.1,1]));e1=nz(np.cross(ax,U+.01));e2=np.cross(ax,e1);T_=np.linspace(0,1,8)[None]*(3.6 if st.get('bun') else 5.4)+r.uniform(0,6.28,(m,1));rr=R*(.86+.18*r.random((m,1)))[...,None];C=ct+(e1[:,None]*np.cos(T_)[...,None]+e2[:,None]*np.sin(T_)[...,None])*rr*[1,.92,.85]
        out.append((C,np.full(m,.0062),C[:,0],nz(C[:,4]-ct),r.random(m)))
    if st.get('braid'):
        Lb=st['braid'];t=np.linspace(0,1,34);bx=np.c_[t*0,tie[1]-Lb*t,tie[2]-.018-.02*np.sin(t*2.2)];bx=H.out(bx,.021);m=int(70*dens**.7)
        for j in range(3):
            w=t*2*np.pi*4.2+j*2.094;ce=bx+np.c_[np.sin(w)*.0135,t*0,np.sin(2*w)*.0065];R=.0105*(1-.55*t)
            for sgm in range(0,28,7):
                o=nz(r.normal(0,1,(m//2,3)))*(r.random((m//2,1))**.4);C=ce[None,sgm:sgm+8:1][:,:8]+o[:,None]*R[None,sgm:sgm+8,None][:,:8];K8=C.shape[1]
                if K8<8:continue
                out.append((C,np.full(len(C),.0058),C[:,0],nz(o+[0,0,-.3]),r.random(len(C))))
        end=bx[-1];cv=np.c_[t[:9]*0+end[0],end[1]-np.linspace(0,.05,9),np.full(9,end[2])];out.append(tail(cv,26,.008,.006))
    return out,dict(tie=tie)
def ribbons(H,groups,seg=None,tex=8,seed=1,wmul=1.):
    """strand curves -> camera-independent ribbons lying on the hair volume. uv.x picks one of `tex` strand columns, uv.y root -> tip"""
    r=np.random.default_rng(seed+5);runs=[];P=[];N=[];U=[];F=[];Tn=[];Sh=[];of=0
    for C,wd,p,Nr,lay in groups:
        n,K=C.shape[:2]
        # smooth curve through the grown points, more rows near the head where it bends most
        K2=seg or (11 if K>12 else 10 if K==12 else 7)
        if K2!=K:
            s_=np.linspace(0,1,K2)**(1.25 if K>12 else 1)*(K-1);i=np.minimum(s_.astype(int),K-2);u=(s_-i)[None,:,None];p0,p1,p2,p3=C[:,np.maximum(i-1,0)],C[:,i],C[:,i+1],C[:,np.minimum(i+2,K-1)];C=.5*(2*p1+(p2-p0)*u+(2*p0-5*p1+4*p2-p3)*u*u+(3*p1-p0-3*p2+p3)*u**3);K=K2
        runs.append((n,K));tg=nz(np.gradient(C,axis=1));ctr=H.c+[0,-.0,0];o=C-ctr;o[...,1]*=np.where(C[...,1]<H.c[1],.0,1.);nv=nz(o-tg*(o*tg).sum(-1,keepdims=True));nv=nz(nv*.75+Nr[:,None]*.25+r.normal(0,.30,(n,1,3)));nv=nz(nv-tg*(nv*tg).sum(-1,keepdims=True));b=np.cross(tg,nv)
        T_=np.linspace(0,1,K)**(1.25 if K==11 and not seg else 1);w=(wd[:,None]*wmul*np.interp(T_,[0,.15,.6,1],[.75,1.,1.,.55])[None])[...,None]/2;A,B=C-b*w,C+b*w;V=np.stack([A,B],2).reshape(-1,3);rn=nz(o*.8+nv*.35);P.append(V);N.append(np.repeat(rn[:,:,None],2,2).reshape(-1,3));Tn.append(np.repeat(tg[:,:,None],2,2).reshape(-1,3))
        col=r.integers(0,tex,n);fl=r.random(n)<.5;u0=(col+.04)/tex;u1=(col+.96)/tex;u0,u1=np.where(fl,u1,u0),np.where(fl,u0,u1);v0=np.clip((.030-np.linalg.norm(C[:,-1]-C[:,0],axis=1))/.030,0,1)*.40;vv=1-(v0[:,None]+T_[None]*(1-v0[:,None]*1.75))*.985-.0075;U.append(np.stack([np.stack([np.repeat(u0[:,None],K,1),vv],-1),np.stack([np.repeat(u1[:,None],K,1),vv],-1)],2).reshape(-1,2))
        Sh.append(np.repeat((lay[:,None]*.6+.4*T_[None])[:,:,None],2,2).reshape(-1));j=(np.arange(n)[:,None]*K*2+np.arange(K-1)[None]*2).reshape(-1)+of;F.append(np.r_[np.c_[j,j+1,j+3],np.c_[j,j+3,j+2]]);of+=n*K*2
    return dict(P=np.concatenate(P),N=np.concatenate(N),U=np.concatenate(U),F=np.concatenate(F),T=np.concatenate(Tn),S=np.concatenate(Sh),runs=runs)
def strands(W=1024,H=1024,cols=8,seed=4,ss=2,dens=1.):
    """alpha + brightness of `cols` locks of hair: single hairs, denser in the middle, wandering a little, ending at different lengths"""
    r=np.random.default_rng(seed);w,h=W*ss//cols,H;A=np.zeros((h,W*ss),np.float32);B=np.full((h,W*ss),.5,np.float32);y=np.arange(h)/h;x=np.arange(w)
    for c in range(cols):
        m=int(r.uniform(30,46)*dens);a=np.zeros((h,w),np.float32);b=np.full((h,w),.5,np.float32)
        for k in np.argsort(r.random(m)):
            x0=np.clip(r.normal(.5,.21),.05,.95)*w;x1=x0+(np.clip(r.normal(.5,.17),.06,.94)*w-x0)*r.uniform(.2,.9);end=1-abs(r.normal(0,.20));f=r.uniform(1,3.5);cx=x0+(x1-x0)*y**1.4+np.sin(y*6.28*f+r.uniform(0,6.28))*w*.018*y;wd=r.uniform(1.0,2.5)*ss*.75*np.clip((end-y)/.22,0,1)**.6
            g=np.clip(wd[:,None]*np.clip((y-r.uniform(0,.05))/.05,0,1)[:,None]-np.abs(x[None]-cx[:,None])+.5,0,1)*((y<end)&(y>.004))[:,None];sh=np.clip(1-((x[None]-cx[:,None])/(wd[:,None]+.6))**2,0,1)*.35+r.uniform(.30,.72);b=b*(1-g)+sh*g;a=np.maximum(a,g*r.uniform(.8,1))
        A[:,c*w:(c+1)*w]=a;B[:,c*w:(c+1)*w]=b
    f=lambda q:np.asarray(Image.fromarray(q).resize((W,H),Image.BOX));A,B=f(A),f(B)
    # brightness bled outside the hairs, so mip levels keep the colour
    k=ndimage.gaussian_filter(A,5);bl=ndimage.gaussian_filter(A*B,5)/np.maximum(k,1e-3);B=np.where(A>.3,B,np.where(k>1e-3,bl,.5));return A,B
