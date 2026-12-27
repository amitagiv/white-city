"""v149: the wardrobe around the MakeHuman garments, all modelled here (own work, original designs, no brands):
  sneakers('court'|'runner'|'high'), sandals, cap, shades, watch, chain, crossbody bag, tote, backpack, hood + drawstrings
Every function returns parts: dict(P,F,U,W,maps,part,scale) in the game's rest pose (metres, y up, +z front, left = +x)."""
import numpy as np
from scipy import ndimage
from scipy.spatial import cKDTree,ConvexHull
from PIL import Image,ImageDraw
from mhchar import smooth,s2l,l2s,hexl,img,nfromh
nz=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-9)
BN=['hips','spine','chest','head','uL','fL','hL','uR','fR','hR','tL','sL','oL','tR','sR','oR']
def one(n,k):W=np.zeros((n,18));W[:,k]=1;return W
def grid(nu,nv,wrap=False,flip=False):
    i,j=np.meshgrid(np.arange(nu if wrap else nu-1),np.arange(nv-1),indexing='ij');a=(i*nv+j).ravel();b=((i+1)%nu*nv+j).ravel();F=np.r_[np.c_[a,b,b+1],np.c_[a,b+1,a+1]];return F[:,::-1] if flip else F
def maps(c,h=None,ro=.8,k=3.):
    """c linear colour (h,w,3), height field, roughness"""
    H,W=c.shape[:2];h=np.zeros((H,W)) if h is None else h;ro=np.broadcast_to(ro,(H,W));return dict(w=W,h=H,im=dict(c=img(l2s(np.clip(c,0,1))),n=nfromh(h,k),r=img(np.repeat(ro[...,None],3,2))))
def noise(H,W,s,seed=1):n=ndimage.gaussian_filter(np.random.default_rng(seed).random((H,W)),s,mode='wrap');return (n-n.mean())/n.std()
def plain(col,ro=.8,S=32,g=.03):return maps(hexl(col)*(1+g*noise(S,S,1.))[...,None],noise(S,S,.8)*.05,ro)
def part(P,F,U,W,m,pt=0,sc=1.):return dict(P=np.asarray(P,float),F=np.asarray(F,int),U=np.asarray(U,float),W=W,maps=m,part=pt,scale=sc)
def orient(P,F):
    """outward by signed volume (closed or nearly closed shapes)"""
    a,b,c=P[F[:,0]],P[F[:,1]],P[F[:,2]];q=P.mean(0);return F if ((a-q)*np.cross(b-q,c-q)).sum()>0 else F[:,::-1]
def tube(C,r,k=6,closed=False,W=None,m=None,sq=1.,up=None):
    """a cord along C; sq<1 flattens it"""
    C=np.asarray(C,float);n=len(C);t=nz(np.roll(C,-1,0)-np.roll(C,1,0)) if closed else nz(np.gradient(C,axis=0));u=np.asarray(up if up is not None else [0,1,.01]);u=np.broadcast_to(u,C.shape);a=nz(np.cross(t,u));b=np.cross(t,a);an=np.linspace(0,2*np.pi,k+1);P=C[:,None]+r*(a[:,None]*np.cos(an)[None,:,None]+b[:,None]*np.sin(an)[None,:,None]*sq);U=np.stack(np.meshgrid(np.linspace(.05,.95,n),np.linspace(.05,.95,k+1),indexing='ij'),-1).reshape(-1,2);P=P.reshape(-1,3);F=grid(n,k+1,closed);return P,orient(P,F),U,np.repeat(W,k+1,0) if W is not None else None
def box(c,s,R=np.eye(3),rnd=.25,n=7,p=5.):
    """rounded box (superellipsoid-like cube sphere), six uv faces side by side 3x2"""
    P=[];F=[];U=[];o=0;g=np.linspace(-1,1,n)
    for f in range(6):
        a,b=np.meshgrid(g,g,indexing='ij');q=np.zeros((n*n,3));ax=f//2;sg=1 if f%2==0 else -1;q[:,ax]=sg;q[:,(ax+1)%3]=a.ravel();q[:,(ax+2)%3]=b.ravel();d=np.linalg.norm(q,axis=1,ord=p,keepdims=True);q=q/d;P.append(c+(q*np.asarray(s)/2)@np.asarray(R).T);k=grid(n,n,flip=sg<0);F.append(k+o);o+=n*n
        # u to the right, v up on the four upright faces (x = axis 0, z = axis 2)
        if ax==0:u,v=(-b if sg>0 else b),a;u,v=u*1,v*1
        elif ax==1:u,v=b,-a*sg
        else:u,v=a*sg,b
        if ax==1:u,v=b.ravel(),a.ravel()
        U.append(np.c_[(np.ravel(u)*.46+.5+f%3)/3,(np.ravel(v)*.46+.5+f//3)/2])
    P=np.concatenate(P);F=np.concatenate(F);return P,orient(P,F),np.concatenate(U)
def loop(P,n,c,slab,K=48,off=.004,cen=None):
    """a strap pulled tight round the points near the plane (c, n)"""
    n=nz(np.asarray(n,float));m=np.abs((P-c)@n)<slab;q=P[m];e1=nz(np.cross(n,[.01,1,.02]));e2=np.cross(n,e1);x=np.c_[(q-c)@e1,(q-c)@e2];H=x[ConvexHull(x).vertices];o=H.mean(0) if cen is None else np.array([(cen-c)@e1,(cen-c)@e2]);th=np.linspace(0,2*np.pi,K,endpoint=False);D=np.c_[np.cos(th),np.sin(th)];r=np.full(K,1e9);A=H-o;B=np.roll(H,-1,0)-o
    for a,b in zip(A,B):
        e=b-a;den=D[:,0]*e[1]-D[:,1]*e[0];s=(a[0]*e[1]-a[1]*e[0])/np.where(np.abs(den)<1e-12,1e-12,den);u=(a[0]*D[:,1]-a[1]*D[:,0])/np.where(np.abs(den)<1e-12,1e-12,den);ok=(s>0)&(u>=-1e-6)&(u<=1+1e-6);r=np.where(ok,np.minimum(r,s),r)
    r=ndimage.gaussian_filter1d(r+off,.7,mode='wrap');return c+e1*(o[0]+D[:,:1]*r[:,None])+e2*(o[1]+D[:,1:]*r[:,None]),e1*D[:,:1]+e2*D[:,1:]
def band(C,No,n,w,th,U0=1.,taper=None):
    """closed flat strap: centre line C, outward No, width along n"""
    n=np.broadcast_to(nz(np.asarray(n,float)),C.shape);w=np.broadcast_to(w,len(C))[:,None]/2;R=np.stack([C-n*w,C-n*w+No*th,C+n*w+No*th,C+n*w,C-n*w],1);k=len(C);P=R.reshape(-1,3);u=np.linspace(0,U0,k)[:,None]*np.ones(5);v=np.tile([.02,.1,.9,.98,.02],(k,1));F=grid(k,5,True);return P,orient(P,F),np.stack([u,v],-1).reshape(-1,2)
# ---------------------------------------------------------------- shoes
_T=np.array([0,.012,.04,.09,.16,.25,.35,.45,.55,.65,.74,.82,.89,.945,.98,1.])
OUT=np.array([.0,.045,.078,.100,.112,.114,.117,.128,.146,.160,.162,.152,.128,.092,.05,.0]);INN=np.array([.0,.045,.076,.097,.106,.104,.099,.103,.122,.142,.150,.144,.124,.090,.05,.0])
def footframe(V,side):
    """heel, forward axis, outward axis, length of a bare foot"""
    q=V[V[:,1]<V[:,1].min()+.045];c=q[:,[0,2]]-q[:,[0,2]].mean(0);e=np.linalg.svd(c,full_matrices=False)[2][0];e=e*np.sign(e[1]);f=np.array([e[0],0,e[1]]);o=np.array([e[1],0,-e[0]])*side;t=q@f;s=q@o;L=t.max()-t.min();m=(t-t.min())/L;mid=[(s[(m>a)&(m<b)].max()+s[(m>a)&(m<b)].min())/2 for a,b in((.05,.25),(.55,.75))];ce=mid[0]*.5+mid[1]*.5;return f*t.min()+o*ce,f,o,L,(mid[1]-mid[0])
def shoe_tex(st):
    """512 x 512: upper (t right, v up) in the lower 3/4, the sole wall in the upper quarter"""
    S=512;H=384;c=np.zeros((S,S,3));h=np.zeros((S,S));ro=np.full((S,S),.62);y,x=np.mgrid[0:S,0:S];t=x/S;v=1-2*(S-1-y)/H;a=np.abs(v);up=(S-1-y)<H;kind=st['kind'];M,A,So,Li=[hexl(st[k]) for k in('main','accent','sole','lining')]
    c[:]=M;kn=noise(S,S,1.0,3);T=lambda f:np.clip(f*S/3+.5,0,1)
    line=lambda d,w=.004:np.exp(-(d/w)**2)
    # panels
    toe=t-(.80+.05*(1-a**2));eye=(np.abs(a-.30)<.075)&(t>.40)&(t<.70);vamp=(a<.23)&(t>.38)&(t<.72);heel=t-(.115-.05*a);side=(a>.38)&(t>.20)&(t<.62)
    if kind=='runner':
        me=np.sin(t*S*.9)*np.sin(v*H*.62);h+=me*.10*(~eye);c*=(1+.10*me*(~eye))[...,None];ov=np.clip((.62+.22*np.sin(t*7.5+.6)-a)*-30,0,1);c=c*(1-ov[...,None])+A*ov[...,None];h+=ov*.8;k=np.clip((.09-np.abs(t-.30-.16*a))*60,0,1)*(a>.34)*(a<.74);c=c*(1-k[...,None])+hexl(st.get('mark',st['accent']))*k[...,None];h+=k*.6
    elif kind=='court':
        h+=kn*.03;k=np.clip((.055-np.abs(t-.33-.20*(a-.4)))*70,0,1)*(a>.32)*(a<.86);c=c*(1-k[...,None]*.9)+A*k[...,None]*.9;h+=k*.5;m=np.clip(-heel*60,0,1);c=c*(1-m[...,None])+A*m[...,None];h+=m*.4;pf=((np.mod(t*S,13)-6.5)**2+(np.mod(v*H*.5,13)-6.5)**2<3.5)&(t>.80)&(t<.90)&(a<.4);h-=pf*.9;c*=(1-.45*pf)[...,None]
    else:
        we=np.sin(t*S*1.4)+np.sin(v*H*1.3);h+=we*.05;m=np.clip(toe*60,0,1);c=c*(1-m[...,None])+So*m[...,None];h+=m*.7;ro=np.where(m>.5,.45,.88)
    c=np.where(eye[...,None],c*.0+(A if kind!='court' else M),c);h+=eye*.7
    c=np.where(vamp[...,None],(M*.86 if kind!='runner' else A*.8+M*.2),c);h-=vamp*.5
    ho=np.zeros((S,S))
    for i in range(6):ho=np.maximum(ho,((t-(.43+.047*i))*S)**2+((a-.30)*H/2)**2<18)
    c*=(1-.8*ho)[...,None];h-=ho*1.2
    for d in(toe if kind!='runner' else toe+9,heel if kind!='high' else heel+9,(a-.225)*np.where((t>.38)&(t<.72),1,99),(a-.375)*np.where((t>.38)&(t<.72),1,99)):c*=(1-.38*line(d))[...,None];h-=line(d)*.9;sti=line(np.abs(d)-.0115,.0028)*(np.sin((t+v*.7)*S*.55)>-.2);c*=(1+.16*sti)[...,None];h+=sti*.5
    li=(a<.0)
    c*=(1-.10*np.clip(kn,-1,1)*.4-.22*smooth(a,.90,1.0))[...,None]
    # sole wall: u along, v bottom -> top
    s=~up;w=(H+S//4-1-(S-1-y)-0)/(S//4);w=np.clip(((S-1-y)-H)/(S//4),0,1);cs=np.ones((S,S,3))*So
    if kind=='runner':g=np.exp(-((w-.56-.10*np.sin(t*6.28*2))/.035)**2);cs=np.where((w<.20)[...,None],A*.8,cs)*(1-.35*g[...,None]);hs=-g*1.6+(w<.2)*np.sign(np.sin(t*S*.35))*.8
    elif kind=='high':g=np.exp(-((w-.70)/.05)**2);cs=cs*(1-g[...,None])+A*g[...,None];hs=(w<.35)*np.sign(np.sin(t*S*.6))*.3
    else:g=np.exp(-((w-.82)/.025)**2);cs=cs*(1-.35*g[...,None]);hs=-g+(w<.6)*(w>.45)*.3+kn*.04
    cs=cs*(1-.30*smooth(w,.25,0)*np.clip(1+kn*.5,0,2))[...,None];c=np.where(s[...,None],cs,c);h=np.where(s,hs,h);ro=np.where(s,.72,ro);return maps(c,h,ro,.9)
SHOE=dict(court=dict(kind='court',main='#f1efea',accent='#d9d5cc',sole='#ebe8e0',lining='#8d8a84'),runner=dict(kind='runner',main='#3a3f47',accent='#23262b',sole='#eceae4',lining='#1c1d20',mark='#d8643a'),high=dict(kind='high',main='#26282d',accent='#8c2f2f',sole='#efece2',lining='#b9b2a2'))
def sneakers(V,kind,over=None,lace=None):
    """V = {'L','R'} skin vertices of the feet"""
    st={**SHOE[kind],**(over or {})};st['lining']=(over or {}).get('lining') or st['accent'];m=shoe_tex(st);ml=plain(lace or ('#f4f2ec' if kind!='runner' else st['sole']),.85);mi=plain(st['lining'],.95);R=[];hi=1.42 if kind=='high' else 1.;sh=.026 if kind=='court' else .034 if kind=='runner' else .024
    for sd,bone in(('L',12),('R',15)):
        o0,f,o,L,tw=footframe(V[sd],1 if sd=='L' else -1);gy=V[sd][:,1].min()-.012;L_=L*1.095;o0=o0-f*L*.045;t=np.r_[0,.006,.02,.045,.08,.12,.17,.22,.28,.34,.40,.45,.50,.55,.60,.66,.72,.78,.84,.89,.93,.96,.982,.995,1.];n=len(t);wo=np.interp(t,_T,OUT)*L_*1.03;wi=np.interp(t,_T,INN)*L_*1.03;cl=tw*(smooth(t,.1,.7)-.5)-.010*smooth(t,.7,1.);spr=.011*smooth(t,.72,1.)**1.5+.003*smooth(t,.12,0)
        e=np.clip(np.minimum(t/.05,(1-t)/.07),0,1);wo=wo*np.sqrt(1-(1-e)**2)/np.maximum(np.interp(e,[0,1],[.6,1]),.6);wi=wi*np.sqrt(1-(1-e)**2)/np.maximum(np.interp(e,[0,1],[.6,1]),.6)
        at=lambda t_,x,y:o0+f*(np.asarray(t_)*L_)[...,None]+o*np.asarray(x)[...,None]+np.array([0,1,0.])*(gy+np.asarray(y))[...,None]
        # sole: a wall of four rings, outside then inside round the outline
        ri=[(t,wo),(t[::-1][1:-1],-wi[::-1][1:-1])];tt=np.r_[ri[0][0],ri[1][0]];ww=np.r_[wo,-wi[::-1][1:-1]];cc=np.interp(tt,t,cl);sp=np.interp(tt,t,spr);lev=[(0,.955),(.12,1.),(.55,1.012),(1.,.985)];N=len(tt);top=sh*(1+.25*smooth(tt,.35,.05)*(kind=='runner'))
        P=np.stack([at(.5+(tt-.5)*(1+.0*k),cc+ww*k,sp*(1-.15*q)+top*q) for q,k in lev],1).reshape(-1,3);per=np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.c_[tt*L_,ww],axis=0),axis=1))];per/=per[-1]*1.02;U=np.stack([np.repeat(per[:,None],4,1),np.tile([.765,.80,.88,.985],(N,1))],-1).reshape(-1,2);F=grid(N,4,True);R.append(part(P,orient(P,F),U,one(len(P),bone),m,0,1.3))
        cb=np.r_[at(np.array([.5]),np.array([0.]),np.array([0.004])),P[::4]];Fb=np.c_[np.zeros(N,int),1+np.arange(N),1+(np.arange(N)+1)%N];nb=np.cross(cb[Fb[0,1]]-cb[0],cb[Fb[0,2]]-cb[0]);R.append(part(cb,Fb if nb[1]<0 else Fb[:,::-1],np.full((N+1,2),.5),one(N+1,bone),plain('#4a4845',.9),0,.3))
        # upper
        nv=29;s_=np.linspace(-1,1,nv);h=np.interp(t,[0,.02,.06,.13,.24,.33,.41,.47,.58,.70,.80,.90,.97,1],np.array([.052,.070,.078,.074,.063,.061,.074,.082,.068,.053,.045,.037,.024,.004]))*(L_/.285);h=h*(1+(hi-1)*smooth(t,.52,.40));px=.62+.12*smooth(t,.2,.7)[:,None];qy=.80
        vo=np.interp(t,[0,.03,.08,.16,.30,.39,.46,1],[.42,.42,.56,.64,.64,.54,.42,.42])[:,None];as_=np.abs(s_)[None];v=np.sign(s_)[None]*np.where(as_<.5,as_*2*vo,vo+(as_-.5)*2*(1-vo));ph=v*np.pi/2;X=np.sign(v)*np.abs(np.sin(ph))**px;Y=np.maximum(np.cos(ph),0)**qy;W_=np.where(v>0,wo[:,None],wi[:,None])*.955;lean=1-.20*Y*smooth(t,.55,.10)[:,None]-.10*Y*smooth(t,.6,.8)[:,None];x=X*W_*lean+cl[:,None];y=(spr+np.interp(t,tt[:n],top[:n]))[:,None]*.86+h[:,None]*Y
        op=((t>.06)&(t<.43))[:,None];ins=op*np.clip((.5-as_)/.075,0,1)
        # the collar line itself: high at the heel, a dip under the ankle, rising to the laces
        yc=(spr+top[0]*.86)+np.interp(t,[0,.05,.12,.22,.30,.40,.5],[.058,.062,.056,.046,.045,.056,.066])*(L_/.285)*(1+(hi-1)*.95);w_=op*np.clip(1-np.abs(as_-.5)/.26,0,1)*(as_>=.5-1e-6);y=y*(1-w_)+yc[:,None]*w_;y=np.where(ins>0,yc[:,None]-ins*(.040*hi)*(L_/.285),y)
        P=at(np.repeat(t[:,None],nv,1),x,y).reshape(-1,3);U=np.stack([np.repeat(t[:,None]*.98+.01,nv,1),(v*.5+.5)*.735+.006],-1).reshape(-1,2);F=grid(n,nv);nn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);F=F if nn[:,1].sum()>0 else F[:,::-1];iu,iv=np.divmod(F,nv);tm=t[iu].mean(1);sm_=np.abs(s_[iv]).mean(1);q=(sm_<.5)&(tm>.05)&(tm<.45);R.append(part(P,F[~q],U,one(len(P),bone),m,0,1.3));R.append(part(P,F[q],U,one(len(P),bone),mi,0,.3))
        # collar roll, tongue, laces
        G=P.reshape(n,nv,3);ve=np.where(op[:,0])[0];jL,jR=int(round((nv-1)*.75)),int(round((nv-1)*.25));C=np.r_[G[ve,jL],G[ve[::-1],jR]];C=np.stack([ndimage.gaussian_filter1d(C[:,k],.8,mode='wrap') for k in range(3)],1);C[:,1]+=.0015;c_,F_,U_,_=tube(C,.0058,6,True);R.append(part(c_,F_,U_,one(len(c_),bone),plain(st['main' if kind!='court' else 'lining'],.9),0,.3))
        s=np.linspace(0,1,7);w=np.linspace(-1,1,5);ts=.52-.13*s;yt=np.interp(ts,t,y.max(1))+.004+.030*hi*s**1.4;tw_=(.031-.003*s)[:,None]*w[None];Pt=at(np.repeat(ts[:,None],5,1),tw_+np.interp(ts,t,cl)[:,None],yt[:,None]-.020*w[None]**2).reshape(-1,3);Pb=Pt-f*.0-np.array([0,.0045,0])+f*(-.004);Fg=grid(7,5);PP=np.r_[Pt,Pb];FF=np.r_[Fg,Fg[:,::-1]+35];nn=np.cross(PP[Fg[0,1]]-PP[Fg[0,0]],PP[Fg[0,2]]-PP[Fg[0,0]]);FF=FF if nn[1]>0 else FF[:,::-1];R.append(part(PP,FF,np.tile(np.stack(np.meshgrid(s,(w+1)/2,indexing='ij'),-1).reshape(-1,2),(2,1)),one(70,bone),plain(st['accent'] if kind=='runner' else st['main'],.85),0,.4))
        G=P.reshape(n,nv,3)
        for i in range(6):
            t0=.445+.046*i;i0=int(np.searchsorted(t,t0)-1);fr=(t0-t[i0])/(t[i0+1]-t[i0]);row=G[i0]*(1-fr)+G[i0+1]*fr;vr=v[i0]*(1-fr)+v[i0+1]*fr;vv=np.linspace(-.30,.30,9);C=np.stack([np.interp(vv,vr,row[:,k]) for k in range(3)],1);C[:,1]+=.0030+.0012*np.cos(vv/.3*1.57);C+=f*(np.linspace(-1,1,9)*.0035*(1 if i%2 else -1))[:,None];c_,F_,U_,_=tube(C,.0034,5,sq=.42);R.append(part(c_,F_,U_,one(len(c_),bone),ml,0,.25))
        a=at(np.array([.452]),np.array([np.interp(.452,t,cl)]),np.array([np.interp(.452,t,y.max(1))+.006]))[0]
        for sg in(1,-1):
            q=np.linspace(0,1,9);lp=a+o*(sg*(.004+.020*np.sin(q*np.pi)))[:,None]+f*(.012*(np.cos(q*np.pi)*-1+1)*.5*sg*.0+.010*np.sin(q*2*np.pi)*.8)[:,None]+np.array([0,1,0])*(-.004*np.sin(q*np.pi))[:,None];c_,F_,U_,_=tube(lp,.0024,4);R.append(part(c_,F_,U_,one(len(c_),bone),ml,0,.2));dr=a+o*(sg*(.004+.018*q))[:,None]+f*(.018*q)[:,None]-np.array([0,1,0])*(.016*q**1.6)[:,None];c_,F_,U_,_=tube(dr,.0020,4);R.append(part(c_,F_,U_,one(len(c_),bone),ml,0,.2))
    return R
def sandals(V,strap='#4a3526',sole='#2b2724',slide=False):
    R=[];ms,mo=maps(hexl(strap)*(1+.05*noise(64,64,1.5))[...,None]*(1-.35*np.exp(-((np.abs(np.linspace(-1,1,64))-.78)/.05)**2))[:,None,None],noise(64,64,.8)*.12,.62),plain(sole,.85)
    for sd,bone in(('L',12),('R',15)):
        v=V[sd];o0,f,o,L,tw=footframe(v,1 if sd=='L' else -1);gy=v[:,1].min();L_=L*1.05;o0=o0-f*L*.025;t=np.r_[0,.02,.05,.1,.2,.32,.45,.58,.7,.8,.88,.94,.98,1.];wo=np.interp(t,_T,OUT)*L_*1.02;wi=np.interp(t,_T,INN)*L_*1.02;cl=tw*(smooth(t,.1,.7)-.5)-.008*smooth(t,.7,1.);tt=np.r_[t,t[::-1][1:-1]];ww=np.r_[wo,-wi[::-1][1:-1]];cc=np.interp(tt,t,cl);N=len(tt);at=lambda y,k:o0+f*(tt*L_)[:,None]+o*(cc+ww*k)[:,None]+np.array([0,1,0])*(gy+y)
        rg=[at(-.020,.95),at(-.012,1.),at(-.002,1.),at(.0008,.96)];P=np.stack(rg,1).reshape(-1,3);F=grid(N,4,True);U=np.full((len(P),2),.5);R.append(part(P,orient(P,F),U,one(len(P),bone),mo,0,.4));k=len(rg[0])
        for r_,up in((rg[3],1),(rg[0],-1)):
            q=np.r_[r_.mean(0)[None],r_];Fb=np.c_[np.zeros(N,int),1+np.arange(N),1+(np.arange(N)+1)%N];nb=np.cross(q[1]-q[0],q[2]-q[0]);R.append(part(q,Fb if nb[1]*up>0 else Fb[:,::-1],np.full((N+1,2),.5),one(N+1,bone),plain('#7a5c41' if up>0 else sole,.9),0,.4))
        for tc,w,tilt in(((.62,.052,.10),) if slide else ((.70,.022,.18),(.50,.022,-.12),(.10,.018,-1.05))):
            c=o0+f*(tc*L_)+np.array([0,gy+.03,0]);n=nz(f+np.array([0,1,0])*tilt+o*.10);C,No=loop(v,n,c,.012,36,.0025);C[:,1]=np.maximum(C[:,1],gy-.004);P,F,U=band(C,No,n,w,.0032,3.);R.append(part(P,F,U,one(len(P),bone),ms,0,.6))
    return R
# ---------------------------------------------------------------- head
def cap(H,skin,col='#2b3442',col2=None,back=False,seed=1):
    """six-panel cap; H = hair.Head. Returns parts and the test that keeps the hair under it"""
    c0=np.array([0,H.eye+.050,(H.zf+H.zb)/2+.002]);rx,rz=H.rx+.0105,(H.zf-H.zb)/2+.0125;ry=H.top-c0[1]+.016;nu,nv=48,12;th=np.linspace(0,2*np.pi,nu+1);s=np.linspace(0,1,nv);S=256;x=np.arange(S)/S;Y=np.linspace(1,0,S)[:,None]
    fr=np.cos(th)[:,None];y=s[None]**.92;r=(1-y**2.35)**(1/2.1);px=np.sin(th)[:,None]*rx*r;pz=np.cos(th)[:,None]*rz*r*(1+.03*fr*(1-y));py=ry*y+(-.012*(1-fr)*.5-.004)*(1-y);P=(c0+np.stack([px,py+0*px,pz],-1)).reshape(-1,3);U=np.stack([np.repeat(np.linspace(0,1,nu+1)[:,None],nv,1),np.tile(s*.97+.015,(nu+1,1))],-1).reshape(-1,2);F=grid(nu+1,nv);F=orient(P,F)
    A,B=hexl(col),hexl(col2 or col);se=np.abs(np.mod(x*6+.5,1)-.5)/6;w=.004/np.maximum(1-Y*.9,.12);c=np.ones((S,S,3))*A;c=np.where(((x<1/6)|(x>5/6))[None,:,None]&(Y[...,None]>0),B,c);ln=np.exp(-(se[None]/w)**2);sti=np.exp(-((np.abs(se[None]-w*2.2))/(w*.5))**2)*(np.sin(Y*S*.9)>-.2);tw=np.sin((np.arange(S)[None]+np.arange(S)[:,None])*1.3);h=-ln*1.2+sti*.4+tw*.06;c=c*(1-.4*ln+.10*sti+.03*tw)[...,None]*(1-.25*smooth(Y,.06,.0))[...,None]
    for k in range(6):q=((x[None]-(k+.5)/6)*S*(1-Y*.7))**2+((Y-.70)*S)**2;c*=(1-.75*(q<9))[...,None];h+=((q>9)&(q<26))*.8
    R=[part(P,F,U,one(len(P),3),maps(c,h,.88,1.2),0,1.)]
    # rim band inside, button, brim
    rim=P.reshape(nu+1,nv,3)[:-1,0];b=tube(rim,.0028,5,True);R.append(part(b[0],b[1],b[2],one(len(b[0]),3),plain(col,.9),0,.25));q=box(c0+[0,ry+.001,0],[.012,.006,.012],n=4,p=2.2);R.append(part(q[0],q[1],q[2],one(len(q[0]),3),plain(col,.9),0,.2))
    a=np.linspace(-1.12,1.12,19);l=np.linspace(0,1,7);sg=-1 if back else 1;e=np.interp(a*180/np.pi,th*180/np.pi,0*th);rx_,rz_=rx*1.0,rz*1.03;ex=.074*(np.cos(a/1.12*np.pi/2)**.55)[:,None]*l[None];X=np.sin(a)[:,None]*(rx_+ex*.10);Z=np.cos(a)[:,None]*rz_+ex;Yb=c0[1]+.0-.012*(1-np.cos(a))[:,None]*.5-.20*ex-.24*np.abs(X)**2/.075*(.35+l[None]*.65)
    top=np.stack([X,Yb+.0015,c0[2]+Z*sg if sg>0 else c0[2]-Z],-1).reshape(-1,3);bot=top-[0,.0034,0];Fg=grid(19,7);n0=np.cross(top[Fg[60,1]]-top[Fg[60,0]],top[Fg[60,2]]-top[Fg[60,0]]);Fg=Fg if n0[1]>0 else Fg[:,::-1];U=np.stack(np.meshgrid(np.linspace(0,1,19),l*.95+.02,indexing='ij'),-1).reshape(-1,2);S2=128;yy=np.linspace(1,0,S2)[:,None]*np.ones((1,S2));rows=np.exp(-((np.mod(yy*7,1)-.5)/.06)**2);cb=np.ones((S2,S2,3))*B*(1-.18*rows)[...,None];mb=maps(cb,-rows*.8,.88,1.2);R.append(part(top,Fg,U,one(len(top),3),mb,0,1.));R.append(part(bot,Fg[:,::-1],U,one(len(top),3),plain('#2a2c30' if A.mean()>.1 else col,.9),0,.3))
    edge=np.arange(19)*7+6;ee=np.r_[top[edge],bot[edge]];Fe=np.r_[[[i,i+1,i+20] for i in range(18)],[[i,i+20,i+19] for i in range(18)]];n0=np.cross(ee[Fe[9,1]]-ee[Fe[9,0]],ee[Fe[9,2]]-ee[Fe[9,0]]);Fe=np.array(Fe);Fe=Fe if n0[2]*sg>0 else Fe[:,::-1];R.append(part(ee,Fe,np.full((38,2),.5),one(38,3),plain(col2 or col,.9),0,.2))
    def under(C):
        """hair curves (n,K,3): everything over the rim is pressed inside the crown"""
        C=C.copy();lift=C[...,1]>c0[1]-.012;q=(C-c0)/np.array([rx-.0055,ry-.006,rz-.0055]);r_=np.linalg.norm(q*[1,1,1],axis=-1);k=np.where(lift&(r_>.93),.93/np.maximum(r_,1e-6),1.);C2=c0+(C-c0)*k[...,None];C2[...,1]=np.where(lift,np.maximum(C2[...,1],c0[1]-.012),C2[...,1]);return C2
    return R,under
def shades(J,H,lm,style='way',col='#15161a',lens='#0b0d10',clear=False):
    """sunglasses: bent lenses, solid rims, bridge, temples to the ears"""
    R=[];ey=lm.ey-.001;zf=max(lm.eL[2],lm.eR[2])+.0245;ipd=(lm.eL[0]-lm.eR[0])/2;mf=plain(col,.28,32,.0);ml=maps(hexl(lens)*np.ones((64,64,3))*(np.linspace(.55,1.9,64)[:,None,None]),None,.05);hw,hh=(.0245,.0195) if style=='way' else (.0235,.0215) if style=='round' else (.0265,.0175);ex=2.0 if style=='round' else 3.4
    # v190: noses and brows differ: the frame slides forward until rims and bridge lie on the skin, never in it
    hp=H.P[(H.P[:,2]>H.c[2]+.04)&(np.abs(H.P[:,1]-ey)<.05)];q=np.linspace(0,2*np.pi,40);cx=max(ipd,.0305);tst=np.r_[np.c_[cx+np.cos(q)*hw,ey+np.sin(q)*hh-.002],np.c_[-cx+np.cos(q)*hw,ey+np.sin(q)*hh-.002],np.c_[np.linspace(-1,1,9)*(cx-hw),np.full(9,ey+.005)]]
    from scipy.spatial import cKDTree;need=[]
    for (x_,y_),(d_,i_) in zip(tst,zip(*cKDTree(hp[:,:2]).query(tst,5))):w_=1/(d_+.001);need.append((hp[i_,2]*w_).sum()/w_.sum()+.0030+1.98*x_*x_)
    zf=float(np.clip(max(need),zf-.002,zf+.013))
    bend=lambda x:zf-.9*np.abs(x)**2*2.2
    for sg in(1,-1):
        cx=sg*max(ipd,.0305);th=np.linspace(0,2*np.pi,33)[:-1];c_,s_=np.cos(th),np.sin(th);x=np.sign(c_)*np.abs(c_)**(2/ex)*hw;y=np.sign(s_)*np.abs(s_)**(2/ex)*hh;y=np.where(y>0,y*(1+.10*sg*x/hw),y*(1-.10*np.abs(x)/hw)) if style!='round' else y;Xr=cx+x;Yr=ey+y-.002;C=np.c_[Xr,Yr,bend(Xr)];r=(.0016 if clear else .0024) if style!='wire' else .0011;b=tube(C,r,6,True,up=[0,0,1.]);R.append(part(b[0],b[1],b[2],one(len(b[0]),3),mf,0,.4))
        k=np.linspace(0,1,5);P=np.concatenate([np.c_[cx+x*q,ey+y*q-.002,bend(cx+x*q)+.0012*(1-q*q)*2] for q in k]);F=grid(5,32);F=np.r_[F,[[i*32+31,(i+1)*32+31,(i+1)*32] for i in range(4)],[[i*32+31,(i+1)*32,i*32] for i in range(4)]];nn=np.cross(P[F[40,1]]-P[F[40,0]],P[F[40,2]]-P[F[40,0]]);F=F if nn[2]>0 else F[:,::-1];U=np.concatenate([np.c_[.5+x/hw*.45*q,.5+y/hh*.42*q] for q in k]);R+=[] if clear else [part(P,F,U,one(len(P),3),ml,0,.6)]
        x0=cx+sg*hw;s=np.linspace(0,1,9);ear=np.array([sg*(H.rx+.001),lm.ey-.004,H.c[2]-.002]);C=np.array([x0,ey+hh*.55,bend(x0)])*(1-s[:,None])+(ear+[0,.010,0])*s[:,None];C[:,0]+=sg*.004*np.sin(s*np.pi);C[-1]+=[-sg*.002,-.012,-.008];b=tube(C,.0026,6,sq=.6);R.append(part(b[0],b[1],b[2],one(len(b[0]),3),mf,0,.3))
    x=np.linspace(-1,1,7)*(max(ipd,.0305)-hw+.001);C=np.c_[x,ey+.006-.004*(x/.01)**2*.3,bend(x)+.0008];b=tube(C,.0021,6);R.append(part(b[0],b[1],b[2],one(len(b[0]),3),mf,0,.3));return R
# ---------------------------------------------------------------- body
def near(T,W,P,k=6):
    d,i=T.query(P,k);w=1/(d+.004)**2;w/=w.sum(1,keepdims=True);return (W[i]*w[...,None]).sum(1)
def watch(Q,W,J,side='L',strap='#1d1e21',case='#c9ccd1',face='#101215',kind='watch'):
    """on the wrist: follows the skin"""
    f,h=np.array(J['f'+side]),np.array(J['h'+side]);n=nz(h-f);c=h-n*.030;b=5 if side=='L' else 8;arm=W[:,b]+W[:,b+1]>.6;C,No=loop(Q[arm],n,c,.009,30,.0012);R=[];sg=1 if side=='L' else -1
    if kind=='beads':
        k=np.linspace(0,len(C),23)[:-1];q=np.stack([np.interp(k,np.arange(len(C)+1),np.r_[C[:,i],C[0,i]]) for i in range(3)],1);Wb=one(1,b)
        for j,p in enumerate(q):x=box(p+0*n,[.0078]*3,n=4,p=2.);R.append(part(*x[:3],one(len(x[0]),b),plain(strap if j%5 else case,.4),0,.15))
        return R
    P,F,U=band(C,No,n,.019,.0026,4.);S=64;y=np.linspace(-1,1,S)[:,None]*np.ones((1,S));R.append(part(P,F,U,one(len(P),b),maps(hexl(strap)*(1-.35*np.exp(-((np.abs(y)-.75)/.07)**2)+.04*noise(S,S,1.2))[...,None],noise(S,S,1.)*.1,.6),0,.6))
    d=nz(np.array([sg*1.,0,.15])-n*(np.array([sg*1.,0,.15])@n));i=np.argmax(No@d);p=C[i]+No[i]*.0045;u=nz(No[i]-n*(No[i]@n));w=np.cross(n,u);Rm=np.c_[w,n,u]
    x=box(p,[.036,.038,.0095],Rm,n=8,p=3.4);S=192;a=np.ones((S*2//3,S,3))*hexl(case);cell=S//3;im=Image.new('RGB',(cell,cell),tuple(int(v*255) for v in l2s(hexl(face))));D=ImageDraw.Draw(im);
    for k in range(12):q=k*np.pi/6;D.line([(cell/2+np.sin(q)*cell*.36,cell/2-np.cos(q)*cell*.36),(cell/2+np.sin(q)*cell*.30,cell/2-np.cos(q)*cell*.30)],fill=(220,220,214),width=2)
    for q,l in((.9,.2),(5.4,.28)):D.line([(cell/2,cell/2),(cell/2+np.sin(q)*cell*l,cell/2-np.cos(q)*cell*l)],fill=(235,235,230),width=2)
    fa=s2l(np.asarray(im,np.float32)/255);yy,xx=np.mgrid[0:cell,0:cell];m=(np.hypot(xx-cell/2,yy-cell/2)<cell*.40)[...,None];a[0:cell,cell:2*cell]=np.where(m,fa,a[0:cell,cell:2*cell]);ro=np.full(a.shape[:2],.28);ro[0:cell,cell:2*cell]=np.where(m[...,0],.08,.28);R.append(part(*x[:3],one(len(x[0]),b),maps(a,None,ro),0,.8));return R
def chain(Ct,J,W,T,col='#d9b75a',drop=.115,r=.0017,pend=True):
    """Ct = surface of skin and clothes near the neck (points, normals)"""
    P,N=Ct;yn=J['head'][1]-.030;c=np.array([0,yn,J['head'][2]+.004]);th=np.linspace(0,2*np.pi,72,endpoint=False);fr=(np.cos(th)+1)/2;y=yn+.018-(drop+.018)*fr**1.6;C=np.zeros((72,3));kt=cKDTree(P)
    for i,a in enumerate(th):
        d=np.array([np.sin(a),0,np.cos(a)]);s=np.linspace(.03,.24,85);q=np.array([0,y[i],c[2]])+d*s[:,None];di,ix=kt.query(q);h=((q-P[ix])*N[ix]).sum(1);k=np.argmax((h>.002)|(di>.03));C[i]=q[k]+N[ix[k]]*.0
    C=ndimage.gaussian_filter1d(C,1.4,axis=0,mode='wrap');di,ix=kt.query(C);h=((C-P[ix])*N[ix]).sum(1);C+=N[ix]*np.clip(.0022-h,0,.01)[:,None];w=near(T,W,C);b=tube(C,r,5,True);R=[part(b[0],b[1],b[2]*[24,1],np.repeat(w,6,0),maps(np.ones((16,64,3))*hexl(col)*(.75+.45*np.cos(np.linspace(0,2*np.pi,64))[None,:,None]),None,.24),0,.3)]
    if pend:x=box(C[0]+[0,-.010,.002],[.011,.015,.003],n=5,p=2.6);R.append(part(*x[:3],np.repeat(w[:1],len(x[0]),0),plain(col,.22),0,.2))
    return R
def leather(col,S=192,lines=True,label=None):
    """3 x 2 faces of a bag: seams near every edge, a zip on the front (+z = cell 4)"""
    H=S*2//3;c=hexl(col)*(1+.05*noise(H,S,2.2))[...,None];h=noise(H,S,.9)*.10;e=S//3;y,x=np.mgrid[0:H,0:S];u=np.abs((x%e)/e-.5)*2;v=np.abs((y%e)/e-.5)*2;m=np.maximum(u,v);s=np.exp(-((m-.84)/.018)**2);c*=(1-.35*s)[...,None];h-=s*.8
    if lines:yy=(y%e)/e;z=np.exp(-((yy-.36)/.022)**2)*(u<.74);c*=(1-.65*z)[...,None];h+=z*np.sin(x*2.2)*.8
    return maps(c,h,.62,1.4)
def crossbody(Pt,T,W,side=1,col='#22242a',strap=None,size=(.21,.145,.065)):
    """Pt = torso surface (cloth), strap over the shoulder opposite to `side`"""
    sh=np.array([-side*.105,1.43,0.]);hp=np.array([side*.17,.93,.0]);d=nz(hp-sh);n=nz(np.cross(d,[0,0,1.]));c=(sh+hp)/2;c[2]=np.median(Pt[:,2]);C,No=loop(Pt,n,c,.020,64,.0045);P,F,U=band(C,No,n,.030,.0024,10.);S=64;y=np.linspace(-1,1,S)[:,None]*np.ones((1,S));w=near(T,W,P);R=[part(P,F,U,w,maps(hexl(strap or col)*(1-.3*np.exp(-((np.abs(y)-.8)/.06)**2))[...,None],np.sin(np.arange(S)*1.6)[None]*np.ones((S,1))*.15,.85),0,.6)]
    lo=np.argsort(C[:,1])[:7];p=C[lo].mean(0);o=nz(No[lo].mean(0)*[1,0,1]);o=nz(o+np.array([0,0,.55]));u=np.array([0,1,0.]);r=np.cross(u,o);Rm=np.c_[r,u,o];q=p+o*(size[2]/2+.006)+u*.012;x=box(q,size,Rm,n=8,p=6.);R.append(part(*x[:3],np.repeat(near(T,W,q[None])*0+one(1,0),len(x[0]),0),leather(col),0,1.));return R
def backpack(Pt,T,W,col='#2c3a4a',col2='#1d2026',size=(.29,.43,.15)):
    R=[];b=Pt[(np.abs(Pt[:,0])<.12)&(Pt[:,1]>1.0)&(Pt[:,1]<1.40)];zb=np.percentile(b[:,2],2);yc=1.205;wc=np.zeros((1,18));wc[0,2]=.75;wc[0,1]=.25;c=np.array([0,yc,zb-size[2]/2-.004]);x=box(c,size,n=10,p=4.2);P=x[0];P[:,2]=np.where(P[:,2]>c[2],P[:,2],c[2]+(P[:,2]-c[2])*(1-.35*smooth(P[:,1],yc+.02,yc+size[1]/2)));R.append(part(P,x[1],x[2],np.repeat(wc,len(P),0),leather(col,240),0,1.1))
    x=box(c+[0,-.075,-size[2]/2-.012],[size[0]*.80,size[1]*.44,.05],n=8,p=4.5);R.append(part(*x[:3],np.repeat(wc,len(x[0]),0),leather(col,192),0,.8));C=np.c_[np.linspace(-1,1,9)*.035,c[1]+size[1]/2+.022*np.sqrt(np.maximum(1-np.linspace(-1,1,9)**2,0))-.004,np.full(9,c[2]+.045)];q=tube(C,.0055,6,sq=.6);R.append(part(q[0],q[1],q[2],np.repeat(wc,len(q[0]),0),plain(col2,.85),0,.2))
    for s in(1,-1):
        cx=np.array([s*.098,1.20,np.median(b[:,2])+.06]);n=nz(np.array([1.,0,-s*.16+0.]));m=Pt[Pt[:,1]>1.02];C,No=loop(m,n,cx,.022,72,.006);zm=np.median(b[:,2])
        # over the shoulder, down the chest, then a thinner webbing back under the arm to the foot of the pack
        up_=np.where(C[:,1]>1.19)[0];g=np.where(np.diff(np.r_[up_,up_[0]+len(C)])>1)[0];up_=np.roll(up_,-(g[0]+1)) if len(g) else up_;C,No=C[up_],No[up_]
        if C[0,2]>C[-1,2]:C,No=C[::-1],No[::-1]
        a0=np.arctan2(s*C[-1,0],C[-1,2]-zm);a1=np.pi-.45;k=18;a=np.linspace(a0,a1,k+1)[1:];ya=C[-1,1]-.02-(C[-1,1]-.02-1.045)*smooth(a,a0-.1,a1);T_=Pt[Pt[:,1]>.98];at_=np.arctan2(s*T_[:,0],T_[:,2]-zm);rt=np.hypot(T_[:,0],T_[:,2]-zm);ra=np.array([rt[(np.abs(at_-q)<.10)&(np.abs(T_[:,1]-yy)<.03)].max(initial=.12) for q,yy in zip(a,ya)]);ra=ndimage.gaussian_filter1d(np.r_[np.hypot(C[-1,0],C[-1,2]-zm),ra],1.)[1:]+.007;D=np.c_[s*np.sin(a),0*a,np.cos(a)];A=np.c_[D[:,0]*ra,ya,zm+D[:,2]*ra]
        C=np.r_[C,A];No=np.r_[No,D];tg=nz(np.gradient(C,axis=0));nn=nz(np.cross(tg,No));nn*=np.sign((nn[2]*n).sum()) or 1;n=np.stack([ndimage.gaussian_filter1d(nn[:,j],1.2) for j in range(3)],1);n/=np.linalg.norm(n,axis=1,keepdims=True);P,F,U=band(C,No,n[0],.03,.0065,8.);wd=(np.where(np.arange(len(C))<len(C)-k-1,.052,.024))[:,None]/2;P=np.stack([C-n*wd,C-n*wd+No*.0065,C+n*wd+No*.0065,C+n*wd,C-n*wd],1).reshape(-1,3);F=orient(P,F);y=np.linspace(-1,1,64)[:,None]*np.ones((1,64));R.append(part(P,F,U,near(T,W,P),maps(hexl(col2)*(1.+.5*np.exp(-((np.abs(y)-.62)/.05)**2))[...,None],noise(64,64,.8)*.12,.88),0,.6))
    return R
def tote(J,W,side='L',col='#e6dcc4',text=None):
    h=np.array(J['h'+side]);b=6 if side=='L' else 9;sg=1 if side=='L' else -1;c=h+[sg*.030,-.36,.0];x=box(c,[.050,.36,.33],n=10,p=5.);P=x[0];P[:,0]+=sg*.006*np.sin(P[:,1]*31+P[:,2]*17);R=[part(P,x[1],x[2],one(len(P),b),leather(col,240,False),0,1.)]
    for z in(-.0,):
        for d in(-.016,.016):q=np.linspace(-1,1,15);C=np.c_[np.full(15,c[0]+d),c[1]+.165+.17*np.sqrt(np.maximum(1-q**2,0))**.8,c[2]+q*.085];C[:,0]=C[:,0]*(1-(1-q**2)**.5*.75)+(h[0]+sg*.012)*((1-q**2)**.5*.75);w=tube(C,.0085,5,sq=.25,up=[0,0,1.]);R.append(part(w[0],w[1],w[2],one(len(w[0]),b),plain(col,.92),0,.2))
    return R
def hood(Ct,J,W,T,col,seed=1,neck=None):
    """a hood lying on the shoulders, with drawstrings; takes the colour of the top (part 1)"""
    P,N=Ct;r=np.random.default_rng(seed);kt=cKDTree(P);cz=J['head'][2]-.006;yn=J['head'][1]-.052;nu,nv=56,13;th=np.linspace(0,2*np.pi,nu+1);bk=((1-np.cos(th))/2)[:,None];s=np.linspace(0,1,nv)[None];fr=1-bk
    if neck is not None:   # the garment's own neckline: height and radius in every direction
        an=np.arctan2(neck[:,0],neck[:,2]-cz);R_=np.hypot(neck[:,0],neck[:,2]-cz);ys=[];rs=[]
        for a in th[:-1]:
            k=np.where((np.abs((an-a+np.pi)%(2*np.pi)-np.pi)<.22)&(R_<.125))[0]
            if len(k)<2:ys.append(np.nan);rs.append(np.nan);continue
            top=neck[k,1].max();e=k[neck[k,1]>top-.012];ys.append(top);rs.append(R_[e].mean())
        ys,rs=[np.interp(np.arange(nu),np.where(~np.isnan(v))[0],v[~np.isnan(v)],period=nu) for v in map(np.array,(ys,rs))];ys,rs=[ndimage.gaussian_filter1d(v,2.2,mode='wrap')[np.r_[0:nu,0]][:,None] for v in(ys,rs)]
    rin=.066+.004*bk+.002*fr;ph=s*np.pi;wd=.020+.044*bk**1.5+.006*np.sin(th*1)[:,None]**2;hi=.012+.036*bk**1.6;dn=.030+.165*bk**2.0+.020*fr**4;fold=(.0055*np.sin(th*5+r.uniform(0,6))+.004*np.sin(th*9+r.uniform(0,6)))[:,None]*np.sin(ph)*(.4+bk)
    rin=rin if neck is None else rs-.002;yb=yn+.012*bk-.034*fr**3 if neck is None else ys-.014;rad=rin+wd*(1-np.cos(ph))*.72+fold;y=yb+np.where(s<.5,hi*np.sin(ph),hi*np.sin(ph)-dn*((s-.5)*2)**1.3)+fold*.6;X=np.sin(th)[:,None]*rad*1.06;Z=cz+np.cos(th)[:,None]*rad*1.02-.022*bk;Q=np.stack([X,y,Z],-1).reshape(-1,3)
    for _ in range(4):d,i=kt.query(Q,3);w=1/(d+.004)**2;w/=w.sum(1,keepdims=True);q=(P[i]*w[...,None]).sum(1);n=nz((N[i]*w[...,None]).sum(1));h=((Q-q)*n).sum(1);Q=Q+n*np.where(d[:,0]<.07,np.clip(.0075-h,0,.05),0)[:,None]
    if 0:print('hood',yn,cz,np.round(Q.reshape(nu+1,nv,3)[nu//2],3).tolist(),'neck back',np.round([[yy,P[(np.abs(P[:,0])<.02)&(np.abs(P[:,1]-yy)<.012)][:,2].min()] for yy in np.arange(1.36,1.58,.02)],3).tolist())
    G=Q.reshape(nu+1,nv,3);G[-1]=G[0];G=np.stack([ndimage.gaussian_filter1d(G[:-1,:,k],.8,axis=0,mode='wrap') for k in range(3)],-1);G=np.r_[G,G[:1]];Q=G.reshape(-1,3);F=grid(nu+1,nv);cc=np.array([0,yn,cz]);a,b,c=Q[F[:,0]],Q[F[:,1]],Q[F[:,2]];rim=a-cc;F=F if (np.cross(b-a,c-a)[(F%nv>6).all(1)]*(rim*[1,0,1])[(F%nv>6).all(1)]).sum()>0 else F[:,::-1];U=np.stack([np.repeat(np.linspace(0,1,nu+1)[:,None],nv,1),np.tile(s*.96+.02,(nu+1,1))],-1).reshape(-1,2);S=128;kn=np.sin(np.arange(S)*1.5)[None]*np.ones((S,1));yy=np.linspace(1,0,S)[:,None];hem=np.exp(-((yy-.10)/.012)**2);m=maps(hexl(col)*(1+.04*kn-.3*hem+.04*noise(S,S,3))[...,None],kn*.12-hem,.92);w=near(T,W,Q);R=[part(Q,F,U,w,m,1,1.1)]
    for sg in(1,-1):
        L=.15+.03*r.random();q=np.linspace(0,1,14);C=np.c_[sg*(.030-.006*q),yn-.040-L*q,np.full(14,.3)]
        for i in range(14):d=np.linspace(.02,.30,140);p=np.c_[np.full(140,C[i,0]),np.full(140,C[i,1]),d];di,ix=kt.query(p);hh=((p-P[ix])*N[ix]).sum(1);C[i,2]=d[np.argmax((hh>.004)&(d>.02))]
        C[:,2]=ndimage.gaussian_filter1d(C[:,2],1.)+.001;b=tube(C,.0026,5);R.append(part(b[0],b[1],b[2],np.repeat(near(T,W,C),6,0),plain('#e9e6de',.9),0,.2));x=box(C[-1]-[0,.006,0],[.006,.014,.006],n=3,p=3.);R.append(part(*x[:3],np.repeat(near(T,W,C[-1:]),len(x[0]),0),plain('#b9bcc0',.3),0,.15))
    return R
