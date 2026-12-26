"""v141: real clothes. Every garment is cut a little too big, refined to ~8 mm triangles and simulated (XPBD: stretch, bending, gravity, contact with
the body, the shoes and the layer below) in the game's rest pose, so it hangs, folds and stacks by itself. The game mesh is one level coarser; the finest
folds are baked into the normal map. Hems, collars and cuffs get thickness and a lining, and the maps get stitches, hem folds, rib collars and seams that
are placed by the real distance (metres) on the cloth."""
import os,hashlib
import numpy as np
from numba import njit
from scipy.spatial import cKDTree
from scipy import ndimage
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra,connected_components
import drape
from mhchar import normals,smooth,comp_labels
def split(F,S,ns):
    """1 -> 4 triangles on the uv vertices F; S = position vertex of every uv vertex. Returns new F, new S, pairs of uv vertices and of position vertices for the new ones"""
    e=np.r_[F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]];e=np.sort(e,1);u,iv=np.unique(e,axis=0,return_inverse=True);iv=iv.reshape(3,-1);n=len(S)
    se=np.sort(S[u],1);su,siv=np.unique(se,axis=0,return_inverse=True);siv=siv.reshape(-1)
    a,b,c=F.T;ab,bc,ca=iv+n;F2=np.r_[np.c_[a,ab,ca],np.c_[ab,b,bc],np.c_[ca,bc,c],np.c_[ab,bc,ca]]
    return F2,np.r_[S,siv+ns],u,su
def up(A,pairs):return np.r_[A,(A[pairs[:,0]]+A[pairs[:,1]])/2]
def bedges(F):
    e=np.r_[F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]];k=np.sort(e,1);u,iv,c=np.unique(k,axis=0,return_inverse=True,return_counts=True);return e[c[iv.reshape(-1)]==1]
def loops(E,n):
    if not len(E):return []
    l=connected_components(coo_matrix((np.ones(len(E)),(E[:,0],E[:,1])),(n,n)),False)[1];return [np.unique(E[l[E[:,0]]==k]) for k in np.unique(l[E[:,0]])]
@njit(cache=True)
def solve(x,p,E,L,k,it):
    for _ in range(it):
        for c in range(len(E)):
            i,j=E[c];dx=x[i,0]-x[j,0];dy=x[i,1]-x[j,1];dz=x[i,2]-x[j,2];d=(dx*dx+dy*dy+dz*dz)**.5+1e-12;s=k[c]*(d-L[c])/d
            if L[c]<0:continue
            wi=p[i];wj=p[j];w=wi+wj
            if w<=0:continue
            a=s*wi/w;b=s*wj/w;x[i,0]-=a*dx;x[i,1]-=a*dy;x[i,2]-=a*dz;x[j,0]+=b*dx;x[j,1]+=b*dy;x[j,2]+=b*dz
class Collider:
    """points + smooth normals per body region, so the inside of a sleeve never collides with the ribs"""
    def __init__(s):s.R={k:[[],[]] for k in range(5)};s.T=None
    @staticmethod
    def region(W):return np.c_[W[:,[0,1,2,3]].sum(1),W[:,4:7].sum(1),W[:,7:10].sum(1),W[:,10:13].sum(1),W[:,13:16].sum(1)]
    def add(s,P,N,F,W):
        used=np.unique(F);r=s.region(W);c=P[F].mean(1);cn=N[F].mean(1);cn/=np.linalg.norm(cn,axis=1,keepdims=True)+1e-9;cr=r[F].mean(1)
        A=np.r_[P[used],c];B=np.r_[N[used],cn];C=np.r_[r[used],cr]
        for k in range(5):m=C[:,k]>.12;s.R[k][0].append(A[m]);s.R[k][1].append(B[m])
        s.T=None
    def push(s,x,rg,th,x0,fr):
        if s.T is None:s.T=[(cKDTree(np.concatenate(p)),np.concatenate(n)) if p and sum(map(len,p)) else None for p,n in s.R.values()]
        for k in range(5):
            m=np.where(rg[:,k]>.2)[0]
            if s.T[k] is None or not len(m):continue
            T,N=s.T[k];d,i=T.query(x[m],4,distance_upper_bound=.09);ok=np.isfinite(d[:,0]);m=m[ok];d=d[ok];i=i[ok]
            if not len(m):continue
            i=np.where(np.isfinite(d),i,i[:,:1]);d=np.where(np.isfinite(d),d,1);w=1/(d+.004)**2;w/=w.sum(1,keepdims=True)
            c=(T.data[i]*w[...,None]).sum(1);n=(N[i]*w[...,None]).sum(1);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
            h=((x[m]-c)*n).sum(1);q=h<th;m=m[q];x[m]+=n[q]*(th-h[q])[:,None]*.9
            dx=x[m]-x0[m];t=dx-n[q]*(dx*n[q]).sum(1)[:,None];x[m]-=t*fr
def simulate(*a,**k):
    """SIMC=dir keeps finished simulations (same input = same cloth), so work on fabrics and folds does not wait for them"""
    c=os.environ.get('SIMC')
    if not c:return simulate_(*a,**k)
    col=a[5];h=hashlib.md5(repr([(q.shape,float(np.sum(q*1.37)),float(np.sum(q*q))) if isinstance(q,np.ndarray) else q for q in [*a[:5],*sorted(k.items(),key=lambda v:v[0])] for q in (q if isinstance(q,tuple) else (q,))]).encode());h.update(repr([[float(sum(np.sum(z) for z in s)) for s in r] for r in col.R.values()] if hasattr(col.R,'values') else 0).encode());f=c+'/'+h.hexdigest()+'.npy'
    if os.path.exists(f):return np.load(f)
    r=simulate_(*a,**k);os.makedirs(c,exist_ok=True);np.save(f,r);return r
def simulate_(x0,rest,F,pin,rg,col,steps=170,ease=1.05,bend=.06,th=.0045,grav=4.,floor=None,start=None,it=14,aw=None,tether=0.):
    """x0 start (posed), rest = metre positions the cloth was cut from; pin 0 free .. 1 held at x0"""
    n=len(x0);e=np.sort(np.r_[F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]],1);E,iv=np.unique(e,axis=0,return_inverse=True);iv=iv.reshape(-1);es=ease[E].mean(1) if np.ndim(ease) else ease
    # cut: sleeves and shoulders from the arms-out pose (extra cloth under the arm when it hangs), the rest from the posed shape; more ease round the body than along it
    ka=np.clip(aw[E].mean(1)*3,0,1);vt=np.abs((x0[E[:,0]]-x0[E[:,1]])[:,1])/(np.linalg.norm(x0[E[:,0]]-x0[E[:,1]],axis=1)+1e-9);es=1+(es-1)*(1-.8*vt**2)
    L=(np.linalg.norm(rest[E[:,0]]-rest[E[:,1]],axis=1)*ka+np.linalg.norm(x0[E[:,0]]-x0[E[:,1]],axis=1)*(1-ka))*es
    opp=np.r_[F[:,2],F[:,0],F[:,1]];o=np.argsort(iv,kind='stable');s=iv[o];two=np.where(s[1:]==s[:-1])[0];B=np.c_[opp[o[two]],opp[o[two+1]]];be=E[s[two]]
    # flat rest shape across the shared edge: the distance the two far corners have when the pair lies flat
    def hgt(v,ed,rest):a,b_=rest[ed[:,0]],rest[ed[:,1]];d=b_-a;t=((rest[v]-a)*d).sum(1)/((d*d).sum(1)+1e-12);return t,np.linalg.norm(rest[v]-a-t[:,None]*d,axis=1),np.linalg.norm(d,axis=1)
    LB=0
    for R_,k_ in((rest,ka[s[two]]),(x0,1-ka[s[two]])):t1,h1,l=hgt(B[:,0],be,R_);t2,h2,_=hgt(B[:,1],be,R_);LB=LB+np.sqrt((h1+h2)**2+((t1-t2)*l)**2)*k_
    LB=LB*(es[s[two]] if np.ndim(es) else es)
    EE=np.r_[E,B].astype(np.int64);LL=np.r_[L,LB];kk=np.r_[np.full(len(E),.9),np.full(len(B),bend)];r=np.random.default_rng(1).permutation(len(EE));EE,LL,kk=EE[r],LL[r],kk[r]
    x=x0+normals(x0,F)*(.028*(1-pin)*(1-.6*np.clip(aw,0,1)))[:,None] if start is None else start.copy();v=np.zeros_like(x);im=1-pin**2*.995;dt=1/90
    if start is None:x+=np.random.default_rng(2).normal(0,.0008,x.shape)*(1-pin)[:,None]
    for q in range(steps):
        xp=x.copy();v[:,1]-=grav*dt;x=x+v*dt*im[:,None];solve(x,im,EE,LL,kk,it)
        x+=(x0-x)*(pin**2*.6)[:,None]
        if start is not None:x+=(start-x)*tether
        if q%2==0 or q>steps-12:col.push(x,rg,th,xp,.5)
        if floor is not None:x[:,1]=np.maximum(x[:,1],floor)
        v=(x-xp)/dt*(.97 if q<steps*.7 else .85);s_=np.linalg.norm(v,axis=1);v*=np.minimum(1,1.2/np.maximum(s_,1e-6))[:,None]
    e_=np.linalg.norm(x[E[:,0]]-x[E[:,1]],axis=1)/np.maximum(L,1e-6);dq=np.abs((x0[E[:,0]]-x0[E[:,1]])[:,1])>.9*np.linalg.norm(x0[E[:,0]]-x0[E[:,1]],axis=1);print('   sim',n,'y %.2f %.2f vert %.3f'%(x0[:,1].min(),x[:,1].min(),np.median(e_[dq])),'stretch %.3f p95 %.3f'%(np.median(e_),np.percentile(e_,95)),flush=True)
    return x
def lap(x,F,n,pin):
    """n rounds of neighbour averaging (pinned vertices move less)"""
    from scipy.sparse import coo_matrix as cm,diags
    e=np.unique(np.sort(np.r_[F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]],1),axis=0);k=len(x);A=cm((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),(k,k)).tocsr();A=diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A;f=(.5*(1-pin))[:,None];x=x.copy()
    for _ in range(n):x+=(A@x-x)*f
    return x
def calm(x,F,pin,X,crisp=.14,wide=(.25,1.35)):
    """cloth folds in a few broad waves, not in many thin ones: thin ripples fade, the broad ones stay strong in some places and vanish in others"""
    a=lap(x,F,26,pin);b_=lap(a,F,110,pin);m=smooth(fbm(X,4.2,11),.25,.75)[:,None];r=b_+(a-b_)*(wide[0]+(wide[1]-wide[0])*m)+(x-a)*crisp;N=normals(a,F);d=r-x;k=(d*N).sum(1)[:,None]*N;return x+k+(d-k)*.12   # moves in and out only, so ribs and seams keep their line
def geo(x,F,src):
    e=np.r_[F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]];w=np.linalg.norm(x[e[:,0]]-x[e[:,1]],axis=1);n=len(x);G=coo_matrix((w+1e-9,(e[:,0],e[:,1])),(n,n)).tocsr()
    d,_,s=dijkstra(G,False,src,min_only=True,return_predecessors=True);return d,s
@njit(cache=True)
def raster(U,F,A,S,out,cov):
    """attributes A at the uv vertices -> S x S map (texel centres, 1.5 texel overdraw so no seams show)"""
    na=A.shape[1]
    for t in range(len(F)):
        a,b,c=F[t];x0,y0,x1,y1,x2,y2=U[a,0],U[a,1],U[b,0],U[b,1],U[c,0],U[c,1];D=(x1-x0)*(y2-y0)-(y1-y0)*(x2-x0)
        if abs(D)<1e-9:continue
        l=max(((x1-x0)**2+(y1-y0)**2)**.5,((x2-x0)**2+(y2-y0)**2)**.5,((x2-x1)**2+(y2-y1)**2)**.5);ep=-1.6*l/abs(D)
        for y in range(max(0,int(min(y0,y1,y2))-2),min(S,int(max(y0,y1,y2))+3)):
            for x in range(max(0,int(min(x0,x1,x2))-2),min(S,int(max(x0,x1,x2))+3)):
                px=x+.5-x0;py=y+.5-y0;u=(px*(y2-y0)-py*(x2-x0))/D;v=(py*(x1-x0)-px*(y1-y0))/D;w=1-u-v;m=min(u,v,w)
                if m<ep:continue
                q=2 if m>=-1e-6 else 1
                if cov[y,x]>=q:continue
                cov[y,x]=q
                for k in range(na):out[y,x,k]=A[a,k]*w+A[b,k]*u+A[c,k]*v
class Cut:pass
def _axis(y,J,side):
    """centre line of a trouser leg (side +1/-1): x, z at height y"""
    k='L' if side>0 else 'R';a,b,c=J['t'+k],J['s'+k],J['o'+k];Y=[c[1],b[1],a[1]];return np.interp(y,Y,[c[0],b[0],a[0]]),np.interp(y,Y,[c[2]+.004,b[2],a[2]])
def hang(x,cx,cz,on,y1,slope,NT=72,dy=.01):
    """v152: cloth falls straight down from the widest point above it (chest, belly, seat, thigh) instead of following the body back in; returns the outward shift"""
    th=np.arctan2(x[:,0]-cx,x[:,2]-cz);r=np.hypot(x[:,0]-cx,x[:,2]-cz);y=x[:,1];y0=y[on].min();ny=max(3,int((y1-y0)/dy)+2);j=np.clip(((y1-y)/dy).round().astype(int),0,ny-1);i=((th/(2*np.pi)*NT).round().astype(int))%NT;m=on&(y<=y1+dy)
    if m.sum()<50:return np.zeros(len(x)),th
    g=np.full((ny,NT),-1.);np.maximum.at(g,(j[m],i[m]),r[m]);bad=g<0;g=np.pad(g,((0,0),(NT//2,NT//2)),mode='wrap');b=np.pad(bad,((0,0),(NT//2,NT//2)),mode='wrap');q=ndimage.distance_transform_edt(b,return_distances=False,return_indices=True);g=g[tuple(q)][:,NT//2:-(NT//2)]
    g=ndimage.gaussian_filter(g,(1.2,1.6),mode=('nearest','wrap'));e=g.copy()
    for k in range(1,ny):e[k]=np.maximum(g[k],e[k-1]-slope*dy)
    e=ndimage.gaussian_filter(e,(2.,3.),mode=('nearest','wrap'));d=np.maximum(e-g,0);v=ndimage.map_coordinates(d,[(y1-y)/dy,(th/(2*np.pi)*NT)%NT],order=1,mode='grid-wrap');return np.where(y<=y1,v,0)*on,th
def _rdg(u,s=1.5):return (.5+.5*np.cos(2*np.pi*u))**s
def even(x,F,n=10):
    """sewn edges run in a clean line: open edges are smoothed along themselves (without shrinking) and the cloth next to them follows"""
    b=bedges(F);v=np.unique(b);A=coo_matrix((np.ones(len(b)*2),(np.r_[b[:,0],b[:,1]],np.r_[b[:,1],b[:,0]])),(len(x),len(x))).tocsr();c=np.maximum(np.asarray(A.sum(1)).ravel(),1)[:,None];e=x.copy()
    for i in range(n*2):e[v]+=((A@e)/c-e)[v]*(.5 if i%2==0 else -.53)
    for i in range(2):e[v]+=((A@e)/c-e)[v]*.5
    d=np.zeros_like(x);d[v]=e[v]-x[v];p=np.zeros(len(x));p[v]=1.;return x+lap(d,F,10,p)
def flatn(x,F,n,pin):
    """smoother cloth: points only move in and out, never along the cloth (that would bend every sewn line); open edges are smoothed along themselves"""
    b=bedges(F);v=np.unique(b);A=coo_matrix((np.ones(len(b)*2),(np.r_[b[:,0],b[:,1]],np.r_[b[:,1],b[:,0]])),(len(x),len(x))).tocsr();c=np.maximum(np.asarray(A.sum(1)).ravel(),1)[:,None];e=x.copy()
    for _ in range(n*2):e[v]+=((A@e)/c-e)[v]*.5*(1-np.reshape(pin,(-1,1))[v] if np.ndim(pin) else 1)
    N=normals(lap(x,F,4,0*pin),F);y=x.copy();y[v]=e[v];p=np.array(pin,float).copy();p[v]=1.;a=lap(y,F,n,p);d=a-x;r=x+(d*N).sum(1)[:,None]*N;r[v]=e[v];return r
def folds(x,part,J,tt,yh,sp,sl_d,long_sl):
    """v152: the folds every tailor knows, where the body makes them: whiskers from the crotch, bunching behind and below the knee, stacks on the shoe, pull lines from the
    armpit, blousing at the waist, cones at a free hem, crumples in the elbow and above the cuff. Outward only, broken up by noise; metres."""
    y=x[:,1];n1=fbm(x,7.,21);n2=fbm(x,13.,5);n3=fbm(x[:,[1,0,2]],9.,33);h=np.zeros(len(x));bell=lambda d,w:np.exp(-(d/w)**2);k=1.25 if sp['fab'][0]=='knit' else 1.
    if part==2:
        for sd in(1,-1):
            m=x[:,0]*sd>0;K='L' if sd>0 else 'R';cx,cz=_axis(y,J,sd);th=np.arctan2((x[:,0]-cx)*sd,x[:,2]-cz);kn=J['s'+K][1];fr=smooth(np.cos(th),-.1,.7);bk_=smooth(-np.cos(th),-.1,.7);a=np.zeros(len(x))
            if yh<.2:
                q=(1-smooth(y,yh+.03,yh+.25));a+=.0085*q*_rdg((y+.020*np.cos(th+sd*.6)+.030*n1)/.047,1.3)*(.25+.95*n3);a+=.0035*q*_rdg((y-.05*np.sin(th)+.03*n2)/.031)*n2
            if yh<kn-.05:
                a+=.0075*bell(y-kn,.075)*bk_*_rdg((y+.012*np.cos(th*2)+.02*n1)/.036,1.2)*(.4+.8*n2);a+=.0050*bell(y-kn+.05,.085)*(.35+.65*(1-fr))*_rdg((y+.055*np.abs(np.sin(th))+.03*n1)/.052)*(.3+.9*n3)
                a+=.0042*bell(y-(kn-.18),.09)*_rdg((y*.8+.045*np.sin(th+1.1)+.05*n1)/.075)*n3
            a+=.0045*bell(y-(kn+.18),.10)*_rdg((y*.55+.052*th+.05*n1)/.085,1.4)*n3
            h+=np.where(m,a,0)
        cy=J['hips'][1]-.075;dx=np.abs(x[:,0])+.004;dy=y-cy;d=np.hypot(dx,dy);ph=np.arctan2(dy,dx);r=smooth(d,.035,.075)*(1-smooth(d,.12,.23));fz=smooth(x[:,2],.0,.05)
        h+=.0072*r*fz*_rdg(ph/(np.pi/6.2)+.55*n1,1.6)*(.35+.8*n2)*smooth(ph,-1.2,-.7)
        h+=.0068*(1-fz)*bell(y-(J['hips'][1]-.12),.055)*_rdg((y-.10*dx+.02*n1)/.040,1.2)*(.4+.7*n2)
    else:
        bo=1-smooth(tt,.05,.35);th=np.arctan2(x[:,0],x[:,2]+.01)
        for sd in(1,-1):
            S=J['uL' if sd>0 else 'uR'];c=np.array([S[0]-sd*.052,S[1]-.105]);dx=(c[0]-x[:,0])*sd;dy=y-c[1];d=np.hypot(dx,dy);ph=np.arctan2(dy,np.maximum(dx,.001));a=smooth(d,.018,.045)*(1-smooth(d,.075,.155))*(dx>-.02);h+=.0052*k*a*bo*_rdg(ph/(np.pi/5.4)+.6*n1,1.6)*(.4+.75*n2)*smooth(np.abs(x[:,2]+.02),.02,.06)
            E=J['fL' if sd>0 else 'fR'];w=J['hL' if sd>0 else 'hR'];s_=(x[:,0]*sd>.1)*smooth(tt,.3,.8);a=0
            if long_sl:a=.0062*k*bell(y-E[1],.055)*(.30+.70*smooth(x[:,2]-E[2],-.02,.03))*_rdg((y+.30*(x[:,2]-E[2])*sd+.060*n1)/(.037*k),1.3)*(.05+1.3*n2**1.5)+.0052*k*(1-smooth(sl_d,.03,.17))*_rdg((y+.55*(x[:,2]-w[2])+.35*(x[:,0]-w[0])+.075*n1)/(.045*k),1.3)*(.05+1.4*n3**1.6)+.003*_rdg((y*.6+.3*(x[:,2]-E[2])+.05*n1)/.07)*n3
            else:a=.0048*k*_rdg((y*.75+.55*(x[:,2]-S[2])+.05*n1)/.062)*(.2+.8*n3)*(1-smooth(y,S[1]-.05,S[1]))
            h+=a*s_
        yw=J['spine'][1]+.03
        if yh<yw-.03:
            h+=.0078*k*bo*bell(y-yw,.085)*(.45+.55*smooth(-np.cos(th),-.7,.6))*_rdg((y+.018*np.abs(((th*1.5/np.pi+n1)%2)-1)*2+.02*n2)/(.050*k),1.3)*(.25+.9*n3)
            f=(1-smooth(y,yh,yh+.34));h+=.0110*k*bo*f*_rdg(th*(8.5 if yh>.7 else 11)/(2*np.pi)+.9*n1+.25*y,1.5)*(.3+.8*n2);h+=.0050*bo*bell(y-(yw+.17),.10)*_rdg((x[:,0]*np.sign(x[:,0])*.9+y*.75+.06*n1)/.080)*n3
    return h*1.6*sp.get('fold',1.)
def straight(x,l,an,src,d,wd=.045):
    """a sewn edge is a clean curve: the height of every open edge follows a smooth line round the body"""
    A=np.c_[np.ones(len(l)),np.cos(an[l]),np.sin(an[l]),np.cos(2*an[l]),np.sin(2*an[l])];q=np.linalg.lstsq(A,x[l,1],rcond=None)[0];e=np.zeros(len(x));e[l]=A@q-x[l,1];x=x.copy();x[:,1]+=np.clip(e[src],-.07,.07)*np.exp(-(d/wd)**2);return x
def garment(t,apose,q,W,parts,col,spec,shoes_y=.0):
    """t = the MakeHuman item (src, uv, idx), apose = its fitted A-pose positions in metres, q = posed, W = game weights (18) at the position verts.
    Returns the new garment (one subdivision, simulated) with everything the maps need from the finer level."""
    F0,S0=t.idx,t.src;n0=len(q);F1,S1,u1,s1=split(F0,S0,n0);F2,S2,u2,s2=split(F1,S1,n0+len(s1))
    U=lambda A:up(up(A,s1),s2);x=U(q);r=U(apose);w=U(W);pt=np.rint(np.r_[parts]);pt2=U(parts.astype(float)).round().astype(int);uv=up(up(t.uv,u1),u2);P2=S2[F2];n=len(x)
    loose=np.zeros(n);dist=np.full(n,9.);arc=np.zeros(n);rad=np.zeros(n);kind=np.zeros(n);rg=Collider.region(w);out=x.copy();base_=x.copy();strk={};tors=w[:,[0,1,2]].sum(1);arm=w[:,4:10].sum(1);leg=w[:,10:16].sum(1)
    lab=comp_labels(P2,n)
    order=[2,1] if not spec.get('tuck') else [1,2]
    for part in order:
        fm=pt2[P2[:,0]]==part
        if not fm.any():continue
        Fp=P2[fm];cl=np.unique(lab[Fp[:,0]],return_counts=True);big=cl[0][np.argmax(cl[1])];rest_=lab[Fp[:,0]]!=big
        if rest_.any():# inner layers of an outfit (the tee under a jacket) stay put and hold the outer one
            Fi=Fp[rest_];col.add(x,normals(x,Fi),Fi,w);Fp=Fp[~rest_]
        vs=np.unique(Fp);m=np.zeros(n,int);m[vs]=np.arange(len(vs));F=m[Fp];X,R=x[vs],r[vs];be=bedges(F);Ls=[l for l in loops(be,len(vs)) if len(l)>8]
        y=np.array([X[l][:,1].mean() for l in Ls]);tt=arm[vs];pin=np.zeros(len(vs));ea=np.full(len(vs),1.)
        D={}
        for i,l in enumerate(Ls):D[i]=geo(X,F,l)
        if part==1:
            sl=[i for i,l in enumerate(Ls) if tt[l].mean()>.45 or abs(X[l][:,0].mean())>.12];ce=[i for i in range(len(Ls)) if i not in sl]
            neck=max(ce,key=lambda i:y[i]) if ce else None;hem=min(ce,key=lambda i:y[i]) if ce else None
            nd=D[neck][0] if neck is not None else np.full(len(vs),9.);pin=1-smooth(nd,.012,.055)
            if spec.get('collar'):pin=np.maximum(pin,smooth(X[:,1],X[:,1].max()-spec['collar']-.03,X[:,1].max()-spec['collar']))
            for i in sl:# a long sleeve is held by its cuff at the wrist
                if w[vs][Ls[i]][:,[5,6,8,9]].sum(1).mean()>.55:pin=np.maximum(pin,(1-smooth(D[i][0],.015,.07))*.9)
            if spec.get('straps'):pin=np.maximum(pin,smooth(X[:,1],spec['straps']-.10,spec['straps']))
            yh=X[:,1].min();sk=smooth(X[:,1],.98,.86)*0 if yh>.8 else 1-smooth(X[:,1],.84,1.0)
            ea=1+(spec.get('ease',1.06)-1)*smooth(nd,.03,.16);ea+=sk*(spec.get('skirt',1.05)-1)
            if spec.get('tuck') and hem is not None:pin=np.maximum(pin,1-smooth(D[hem][0],.02,.09))
            lo=smooth(nd,.18,.55)*(1-tt)
            if yh<.8:lo=np.maximum(lo*.4,1-smooth(X[:,1],yh,.95))
            for i in sl:lo=np.maximum(lo,(1-smooth(D[i][0],0,.18))*.6*np.clip(tt*1.5,0,1))
            if spec.get('tuck'):lo*=.3
            if spec.get('straps'):lo*=1-smooth(X[:,1],spec['straps']-.32,spec['straps']-.10)
        else:
            top=int(np.argmax(y)) if len(y) else 0;wd=D[top][0] if D else np.full(len(vs),9.);pin=1-smooth(wd,.03,.09);ea=1+(spec.get('ease2',1.045)-1)*smooth(wd,.08,.3)
            lo=np.zeros(len(vs))
            for i in range(len(Ls)):
                if i!=top:lo=np.maximum(lo,(1-smooth(D[i][0],0,.30))*.45)
        ea=1+(ea-1)*(.55+.9*fbm(X,5.5,7)+.45*smooth(X[:,1],1.3,1.0)*(part==1))
        ea=1+(ea-1)*(1-.55*smooth(tt,.25,.7))   # sleeves: room comes from the cut, a long loose tube would fold through the arm
        if not spec.get('stiff'):
            # coarse to fine: the big shape settles on the original triangles, each finer level adds smaller folds
            bd=spec.get('bend',.05) if part==1 else spec.get('bend2',.10);cur=None
            for lv,(Fl,Sl,cnt,stp,it) in enumerate(((F0,S0,n0,260,40),(F1,S1,n0+len(s1),130,30),(F2,S2,n,60,20))):
                fs=Sl[Fl];ok=np.isin(fs,vs).all(1);fs=fs[ok];vl=np.unique(fs);mm=np.full(cnt,-1);mm[vl]=np.arange(len(vl));loc=m[vl]
                # faces of the other shells never share these vertices, so the vertex test is enough
                st0=None if cur is None else cur[vl];r_=simulate(X[loc],R[loc],mm[fs],pin[loc],rg[vs][loc],col,steps=stp,ease=ea[loc],bend=min(.95,bd*(1.6,1,.6)[lv]),floor=shoes_y+.012,start=st0,it=it,aw=arm[vs][loc],tether=(0,.05,.10)[lv],grav=(4.,1.5,.6)[lv])
                full=X.copy() if False else None;base=x[:cnt].copy();base[vl]=r_
                if lv<2:cur=np.r_[base,(base[(s1,s2)[lv][:,0]]+base[(s1,s2)[lv][:,1]])/2]
                else:
                    X2=calm(base[vs],F,pin,X,*spec.get('calm',(.14,(.25,1.35))));dv=X2-X;dl=np.linalg.norm(dv,axis=1);fa=np.where(tt>.02,np.minimum(1,(.016+.05*(1-smooth(tt,.05,.7)))/np.maximum(dl,1e-6)),1.);X2=X+lap(dv*fa[:,None],F,6,np.where(tt>.3,0.,1.));col.push(X2,rg[vs],.004,X2.copy(),0);X2=fit152(X2,X,F,part,pin,tt,Ls,D,sl if part==1 else [i for i in range(len(Ls)) if i!=top],hem if part==1 else None,spec,rg[vs],col,w[vs])
        else:
            X2=X.copy()
            if not spec.get('tailored'):col.push(X2,rg[vs],.004,X.copy(),0)   # a tailored jacket keeps its own layers in order
        if not spec.get('stiff') and spec.get('J'):
            yh=X2[:,1].min();kd=smooth(tt,.35,.05)
            if part==2:
                spec['_low']=(X2.copy(),w[vs].copy())
                if yh<.2:# the front of the cuff rides on the shoe
                    for a_,b_ in((11,12),(14,15)):t_=w[vs][:,a_]*.35*(1-smooth(X2[:,1],.07,.17));w[vs,b_]+=t_;w[vs,a_]-=t_
            elif yh>.62 and spec.get('_low') is not None:# a shirt that hangs over the trousers moves with the thighs under it
                Pl,Wl=spec['_low'];dd,ii=cKDTree(Pl).query(X2,8);q_=1/(dd+.01)**2;q_/=q_.sum(1,keepdims=True);wl=(Wl[ii]*q_[...,None]).sum(1);hy=spec['J']['hips'][1];a_=((1-smooth(X2[:,1],hy-.02,hy+.13))*kd)[:,None];wn=w[vs]*(1-a_)+wl*a_;wn=lap(wn,F,14,1-a_[:,0]);w[vs]=wn/wn.sum(1,keepdims=True)
            lo=np.maximum(lo,spec.get('air',.0))
        if not spec.get('stiff'):X2=even(X2,F)
        base_[vs]=X2;Nb_=normals(X2,F);sl_=part==1 and any(X2[l][:,1].mean()<spec['J']['fL'][1]-.08 and tt[l].mean()>.45 for l in Ls);stf=bool(spec.get('stiff'))
        S_=strk[part]=drape.plan(X2,Nb_,part,spec['J'],tt,spec.get('cloth',{}).get(part,'jersey'),part==1 and X2[:,1].min()<.80 or part==2 and sum(1 for i,l in enumerate(Ls) if X2[l][:,1].mean()<X2[:,1].max()-.1)<2,sl_,spec.get('seed',1)+part,(.45 if stf else spec.get('fold',1.)))
        if not stf:
            hh=drape.run(S_,X2)[0];hh=lap(hh[:,None],F,1,0*pin)[:,0]*(1-.85*pin);X2=even(X2+Nb_*hh[:,None],F)
            for _ in range(2):col.push(X2,rg[vs],.0048,X2.copy(),0)   # never through the skin, whatever was smoothed
        out[vs]=X2;loose[vs]=lo*(spec.get('swing',1.))
        for i,l in enumerate(Ls):
            d=D[i][0];c=d<dist[vs];sset=D[i][1]
            # arc length along the loop from the angle round its centre: enough for the rhythm of stitches and ribs
            C=X[l].mean(0);nr=np.linalg.svd(X[l]-C)[2][2];e1=np.cross(nr,[0,0,1.] if abs(nr[2])<.8 else [1.,0,0]);e1/=np.linalg.norm(e1);e2=np.cross(nr,e1);an=np.zeros(len(vs));an[l]=np.arctan2((X[l]-C)@e2,(X[l]-C)@e1);rad[vs[c]]=np.linalg.norm(X[l]-C,axis=1).mean()
            k=(1 if part==1 and i==neck else 2 if part==1 and i in sl else 3) if part==1 else (5 if i==top else 4)
            dist[vs[c]]=d[c];arc[vs[c]]=an[sset[c]];kind[vs[c]]=k
        col.add(out,normals(out,Fp),Fp,w)
    N2=normals(out,P2)
    # ---- the game mesh: level 1, thick edges with a lining
    n1=n0+len(s1);Q=out[:n1];Fk=F1;N1=normals(Q,S1[Fk]);g=Cut();g.uv=up(t.uv,u1);g.src=S1;g.idx=Fk;g.q=Q;g.W=w[:n1];g.loose=loose[:n1];g.N=N1;g.part=pt2[:n1][S1];g.t=t
    g.fine=dict(F=F2,S=S2,uv=uv,x=out,N=N2,dist=dist,arc=arc,rad=rad,kind=kind,part=pt2,W=w,xb=base_,Nb=normals(base_,P2),strk=strk);g.orig=(F0,S0)
    return g
def fit152(x,X,F,part,pin,tt,Ls,D,free,hem,sp,rg,col,w):
    J=sp.get('J')
    if J is None:return x
    ez=sp.get('ease',1.06) if part==1 else sp.get('ease2',1.05);room=float(np.clip((ez-1.015)/.06,0,1.15))*sp.get('room',1.);yh=x[:,1].min();free=[i for i in free]+([hem] if hem is not None else [])
    for i in free:
        l=Ls[i];C=x[l].mean(0);nr=np.linalg.svd(x[l]-C)[2][2]
        if abs(nr[1])<.75 or sp.get('straps') and part==1 and i!=hem:continue
        an=np.arctan2(x[:,0]-C[0],x[:,2]-C[2]);x=straight(x,l,an,D[i][1],D[i][0])
    keep=(1-pin);y=x[:,1]
    if part==2 and len(free)<2:# a skirt: one tube, soft cones to the hem
        th=np.arctan2(x[:,0],x[:,2]);h=.0060*(1-smooth(y,yh,yh+.32))*_rdg(th*9/(2*np.pi)+.9*fbm(x,7.,21),1.4)*(.3+.8*fbm(x,13.,5))*keep;x=x+normals(lap(x,F,8,0*pin),F)*h[:,None];col.push(x,rg,.005,x.copy(),0);return x
    if room>0:
        if part==2:
            for sd in(1,-1):
                on=x[:,0]*sd>0;cx,cz=_axis(y,J,sd);v,th=hang(x,cx,cz,on,J['hips'][1]-.10,sp.get('taper',.10));side=np.sin(th)*sd;v=np.clip(v,0,.034)*(1-.75*smooth(-side,.2,.9))*room*keep;x=x+np.c_[np.sin(th)*v,0*v,np.cos(th)*v]
        else:
            on=tt<.3;v,th=hang(x,0*y,0*y-.01,on,J['uL'][1]-.13,.035 if yh>.7 else .02);v=np.clip(v,0,.060)*(1-.8*np.sin(th)**2)*room*keep*smooth(tt,.3,.1)*(.25 if sp.get('tuck') else 1);x=x+np.c_[np.sin(th)*v,0*v,np.cos(th)*v]
    if sp.get('fold',1.)>0:
        sd=np.full(len(x),9.)
        for i in free:
            if part==1 and i!=hem:sd=np.minimum(sd,D[i][0])
        ls=part==1 and any(x[Ls[i]][:,1].mean()<J['fL'][1]-.08 and tt[Ls[i]].mean()>.45 for i in free);crt=(np.exp(-(x[:,0]/.035)**2-((y-J['hips'][1]+.09)/.07)**2) if part==2 else 0*pin);x=flatn(x,F,16,np.maximum(.15*pin,crt))   # v181: broad smooth cloth first (what the photos show), folds come as strokes
    if part==2 and sp.get('shoe') and yh<.2:# the cuff breaks over the shoe: never narrower than the shoe inside it
        for sd,P in((1,sp['shoe'][0]),(-1,sp['shoe'][1])):
            on=np.where((x[:,0]*sd>0)&(x[:,1]<.40))[0];cx,cz=_axis(np.array([.12]),J,sd);fr=smooth(np.cos(np.arctan2(x[on,0]-cx,x[on,2]-cz)),-.1,1.);x[on,1]+=.006*fr*(1-smooth(x[on,1],yh,yh+.13));NT=60;Y=np.arange(yh-.004,.42,.006);tp=np.arctan2(P[:,0]-cx,P[:,2]-cz);rp=np.hypot(P[:,0]-cx,P[:,2]-cz);g=np.zeros((len(Y),NT));k=((P[:,1]-Y[0])/.006).round().astype(int);m=(k>=0)&(k<len(Y));np.maximum.at(g,(k[m],((tp[m]/(2*np.pi)*NT).round().astype(int))%NT),rp[m])
            g=ndimage.maximum_filter(g,(3,5),mode=('nearest','wrap'))
            for q in range(len(Y)-2,-1,-1):g[q]=np.maximum(g[q],g[q+1]-.0010)      # upwards: whatever sticks out below also shapes the cloth just above it
            for q in range(1,len(Y)):g[q]=np.maximum(g[q],g[q-1]-.0026)
            g=ndimage.gaussian_filter(g,(3,2.6),mode=('nearest','wrap'));v=x[on];th=np.arctan2(v[:,0]-cx,v[:,2]-cz);r=np.hypot(v[:,0]-cx,v[:,2]-cz);R=ndimage.map_coordinates(g,[(v[:,1]-Y[0])/.006,(th/(2*np.pi)*NT)%NT],order=1,mode='grid-wrap')+.0075;dr=np.clip(R-r,0,.045);x[on]+=np.c_[np.sin(th)*dr,0*dr,np.cos(th)*dr]
    if part==2:x=flatn(x,F,10,np.maximum(pin,crt if sp.get('fold',1.)>0 else 0))
    col.push(x,rg,.0055,x.copy(),0);x=flatn(x,F,3,.6+.4*pin);col.push(x,rg,.0035,x.copy(),0)
    if part==2 and yh<J['hips'][1]-.17:# where the legs meet the cloth is one smooth saddle
        k=np.exp(-(x[:,0]/.045)**4-((x[:,1]-J['hips'][1]+.095)/.055)**4);x=x+(lap(x,F,60,1-np.clip(k*1.6,0,1))-x)*np.clip(k*1.6,0,1)[:,None]
    return x
def hems(g,idx,th=.0032,deep=.028):
    """folded edges: from every open edge the cloth turns inside by its thickness and runs back as a lining"""
    S=g.src;P=S[idx];B=bedges(P);lb=comp_labels(P,len(g.q));sz=np.bincount(lb[P[:,0]],minlength=lb.max()+1);B=B[sz[lb[B[:,0]]]>600] if len(B) else B;
    if not len(B):return g.uv,S,idx,g.q,g.W,g.loose,g.N,np.arange(len(S))
    n=len(g.q);e=np.r_[idx[:,[0,1]],idx[:,[1,2]],idx[:,[2,0]]];o=np.r_[idx[:,2],idx[:,0],idx[:,1]];key=lambda a:a[:,0].astype(np.int64)*(n+1)+a[:,1];m=np.isin(key(S[e]),key(B));e=e[m];o=o[m]
    v=np.unique(S[e]);r=np.zeros(n,int)-1;r[v]=np.arange(len(v));inn=np.zeros((len(v),3));cn=np.zeros(len(v))
    for k in(0,1):np.add.at(inn,r[S[e[:,k]]],g.q[S[o]]-(g.q[S[e[:,0]]]+g.q[S[e[:,1]]])/2);np.add.at(cn,r[S[e[:,k]]],1)
    inn/=np.linalg.norm(inn,axis=1,keepdims=True)+1e-9;Nn=g.N[v];inn-=Nn*(inn*Nn).sum(1)[:,None];inn/=np.linalg.norm(inn,axis=1,keepdims=True)+1e-9
    for _ in range(3):# smooth direction along the edge
        a=np.zeros_like(inn);np.add.at(a,r[S[e[:,0]]],inn[r[S[e[:,1]]]]);np.add.at(a,r[S[e[:,1]]],inn[r[S[e[:,0]]]]);inn=inn+a;inn/=np.linalg.norm(inn,axis=1,keepdims=True)+1e-9
    p0=g.q[v];r1=p0-Nn*th*.6-inn*th*.5;r2=p0-Nn*th*1.5+inn*.004;r3=p0-Nn*(th*1.5+.001)+inn*np.where(p0[:,1]>1.18,min(.009,deep),deep)[:,None];k=len(v)
    # v181: the turned-in part is a copy of the cloth right above the edge, moved to its inner side, so it can never cut through a fold
    from scipy.spatial import cKDTree
    uq=np.unique(P);loc=np.zeros(n,int)-1;loc[uq]=np.arange(len(uq));dg=geo(g.q[uq],loc[P],loc[v])[0]
    for lb_ in np.unique(lb[v]):
        iv=np.where(lb[v]==lb_)[0];dp=np.where(p0[iv][:,1]>1.18,min(.009,deep),deep).max();ca=uq[(lb[uq]==lb_)&(dg>dp*.55)&(dg<dp*1.25)]
        if len(ca)<20:continue
        c_=ca[cKDTree(g.q[ca]).query(p0[iv])[1]];tg=g.q[c_]-g.N[c_]*th*1.25
        for _ in range(4):# even along the edge
            a=np.zeros((n,3));m_=np.zeros(n);a[v[iv]]=tg;m_[v[iv]]=1;s_=np.zeros((n,3));cn_=np.zeros(n);E0,E1=S[e[:,0]],S[e[:,1]];np.add.at(s_,E0,a[E1]);np.add.at(s_,E1,a[E0]);np.add.at(cn_,E0,m_[E1]);np.add.at(cn_,E1,m_[E0]);k_=cn_[v[iv]]>0;tg[k_]=tg[k_]*.6+.4*s_[v[iv]][k_]/cn_[v[iv]][k_][:,None]
        ok=np.linalg.norm(tg-p0[iv],axis=1)<dp*1.7;iv=iv[ok];tg=tg[ok]   # coarse patterns have no point that near: they keep the plain fold
        r3[iv]=tg;r2[iv]=p0[iv]*.86+tg*.14-Nn[iv]*th*1.0;r1[iv]=p0[iv]-Nn[iv]*th*.6+(p0[iv]-tg)/(np.linalg.norm(p0[iv]-tg,axis=1,keepdims=True)+1e-9)*th*.45
    q=np.r_[g.q,r1,r2,r3];W=np.r_[g.W,g.W[v],g.W[v],g.W[v]];L=np.r_[g.loose,g.loose[v],g.loose[v],g.loose[v]];NN=np.r_[g.N,-inn*.8+Nn*.2,-Nn*.8-inn*.3,-Nn]
    # uv: the uv vertices of the edge, duplicated per ring
    uvv=np.unique(e);ru=np.zeros(len(S),int);ru[uvv]=np.arange(len(uvv));m0=len(S);K=len(uvv);uv=np.r_[g.uv,g.uv[uvv],g.uv[uvv],g.uv[uvv]];src=np.r_[S,n+r[S[uvv]],n+k+r[S[uvv]],n+2*k+r[S[uvv]]]
    a,b=e[:,0],e[:,1];ring=lambda x,j:x if j==0 else m0+(j-1)*K+ru[x];T=[]
    for j in range(3):T+= [np.c_[ring(b,j),ring(a,j),ring(a,j+1)],np.c_[ring(b,j),ring(a,j+1),ring(b,j+1)]]
    return uv,src,np.r_[idx,*T],q,W,L,NN/np.linalg.norm(NN,axis=1,keepdims=True),np.r_[np.arange(m0),uvv,uvv,uvv]
def bake(g,S):
    """texture-space fields of the fine garment: the fold normal in the frame of the coarse game mesh, hollows, distance to the edge, arc length, seams"""
    f=g.fine;F,S2,uv=f['F'],f['S'],f['uv'];U=np.c_[uv[:,0]*S,(1-uv[:,1])*S];x,N=f['x'],f['N'];s=S2
    # coarse normal at the fine vertices (what the game interpolates)
    S1=g.src;_,_,u2,s2=split(g.idx,S1,len(g.N));Nc=up(g.N,s2);Nc/=np.linalg.norm(Nc,axis=1,keepdims=True)
    e=np.r_[F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]];sm=np.sort(s[e],1);sm=np.unique(sm,axis=0);cv=np.zeros(len(x));cn=np.zeros(len(x));d=x[sm[:,1]]-x[sm[:,0]];l=np.linalg.norm(d,axis=1)+1e-9
    np.add.at(cv,sm[:,0],(d*N[sm[:,0]]).sum(1)/l/l);np.add.at(cv,sm[:,1],-(d*N[sm[:,1]]).sum(1)/l/l);np.add.at(cn,sm[:,0],1);np.add.at(cn,sm[:,1],1);cv/=np.maximum(cn,1)
    for _ in range(3):a=np.zeros(len(x));np.add.at(a,sm[:,0],cv[sm[:,1]]);np.add.at(a,sm[:,1],cv[sm[:,0]]);cv=.4*cv+.6*a/np.maximum(cn,1)
    wide=cv.copy()   # only the creases are darker, not a whole hollow of the chest
    for _ in range(26):a=np.zeros(len(x));np.add.at(a,sm[:,0],wide[sm[:,1]]);np.add.at(a,sm[:,1],wide[sm[:,0]]);wide=.3*wide+.7*a/np.maximum(cn,1)
    cv=cv-.9*wide
    # tangent frame per triangle from the uv gradient
    a,b,c=F.T;du1,du2=uv[b]-uv[a],uv[c]-uv[a];p1,p2=x[s[b]]-x[s[a]],x[s[c]]-x[s[a]];det=du1[:,0]*du2[:,1]-du1[:,1]*du2[:,0];ok=np.abs(det)>1e-14;det=np.where(ok,det,1);T=(p1*du2[:,1:2]-p2*du1[:,1:2])/det[:,None];Bt=(p2*du1[:,:1]-p1*du2[:,:1])/det[:,None]
    Tv=np.zeros((len(uv),3));Bv=np.zeros((len(uv),3));ln=lambda q:q/(np.linalg.norm(q,axis=1,keepdims=True)+1e-12)
    for k in range(3):np.add.at(Tv,F[:,k],ln(T));np.add.at(Bv,F[:,k],ln(Bt))
    nc=Nc[s];Tv=ln(Tv-nc*(Tv*nc).sum(1)[:,None]);Bv=ln(Bv-nc*(Bv*nc).sum(1)[:,None]);nf=N[s];tn=np.c_[(nf*Tv).sum(1),(nf*Bv).sum(1),(nf*nc).sum(1)]
    W=f['W'];um=np.unique(np.c_[s,np.round(uv,5)],axis=0);sv=np.where(np.bincount(um[:,0].astype(int),minlength=len(x))>1)[0];ee=s[F];ee=np.r_[ee[:,:2],ee[:,1:],ee[:,[2,0]]];iv=np.zeros(len(x),bool);iv[sv]=True;ee=ee[iv[ee].all(1)];cc=comp_labels(ee[:,[0,1,1]],len(x)) if len(ee) else np.arange(len(x));sv=sv[np.bincount(cc)[cc[sv]]>40];arm=geo(x,s[F],sv)[0] if len(sv) else np.full(len(x),9.);arm=np.minimum(arm,9.);tex=np.sqrt(np.abs(du1[:,0]*du2[:,1]-du1[:,1]*du2[:,0])/(np.linalg.norm(np.cross(p1,p2),axis=1)+1e-12));tx=np.zeros(len(uv));ct=np.zeros(len(uv))
    for k in range(3):np.add.at(tx,F[:,k],tex);np.add.at(ct,F[:,k],1)
    xb,Nb=f['xb'],f['Nb']
    A=np.c_[tn,cv[s],f['dist'][s],np.cos(f['arc'][s]),f['kind'][s],arm[s],x[s],f['part'][s],N[s],tx/np.maximum(ct,1)*S,np.sin(f['arc'][s]),f['rad'][s],W[:,4:10].sum(1)[s],xb[s],Nb[s],nc,Tv,Bv]
    o=np.zeros((S,S,A.shape[1]));cov=np.zeros((S,S),np.int8);raster(U,F.astype(np.int64),A,S,o,cov);m=cov>0;pt_=np.rint(o[...,11]);q=lambda i:o[...,i:i+3];nz=lambda v:v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-9);xb,Nb,Nc_,T_,B_=q(19),nz(q(22)),nz(q(25)),q(28),q(31);T_=nz(T_-Nb*(T_*Nb).sum(-1,keepdims=True));B_=nz(B_-Nb*(B_*Nb).sum(-1,keepdims=True));H_=np.zeros((S,S));V_=np.zeros((S,S));gT=np.zeros((S,S));gB=np.zeros((S,S));e_=.0012
    for part,st in f['strk'].items():
        i=m&(pt_==part);P=xb[i]
        fl=lambda P_:drape.run(st,P_)[0]+.0011*fbm(P_,12.,71)+.0005*fbm(P_,31.,72)
        h_,v_=drape.run(st,P);H_[i]=h_;V_[i]=v_;h0=fl(P);gT[i]=(fl(P+T_[i]*e_)-h0)/e_;gB[i]=(fl(P+B_[i]*e_)-h0)/e_
    iy_,ix_=ndimage.distance_transform_edt(~m,return_distances=False,return_indices=True);nf_=nz(Nb-T_*gT[...,None]-B_*gB[...,None]);T0=nz(q(28)-Nc_*(q(28)*Nc_).sum(-1,keepdims=True));B0=nz(q(31)-Nc_*(q(31)*Nc_).sum(-1,keepdims=True));o[...,:3]=np.dstack([(nf_*T0).sum(-1),(nf_*B0).sum(-1),(nf_*Nc_).sum(-1)])
    return dict(ix=(iy_,ix_),H=H_,V=V_,J=getattr(g,'J',None),n=o[...,:3],cv=o[...,3],d=o[...,4],s=np.arctan2(o[...,16],o[...,5])*o[...,17],k=np.rint(o[...,6]),seam=o[...,7],p=o[...,8:11],part=np.rint(o[...,11]),N=o[...,12:15],px=o[...,15],arm=o[...,18],m=cov>0)

def fbm(p,f,seed=0):
    r=np.random.default_rng(seed);T=r.random((64,64)).astype(np.float32);u=p*f;return ndimage.map_coordinates(T,[(u[...,0]*1.7+u[...,2])%64,(u[...,1]+u[...,2]*.6)%64],order=1,mode='wrap')
def finish(a,nm,ro,bk,fab,keep=.35):
    """a = colour (sRGB 0..1), nm = weave normal (-1..1), ro = roughness; adds the simulated folds, hems, stitches, ribs, seams"""
    S=a.shape[0];d,s,k,sd,p,pt,px=bk['d'],bk['s'],bk['k'],bk['seam'],bk['p'],bk['part'],np.maximum(bk['px'],1);h=np.zeros((S,S));c=np.ones((S,S));m=bk['m'];w=1/px
    st=lambda x,x0,u,pitch=.0052,wd=.00085:np.clip((wd+w*.45-np.abs(x-x0))/(w*.9),0,1)*(np.clip(np.sin(u*2*np.pi/pitch)*1.6+.7,0,1)*np.clip(1.6-w/.0022,0,1)+.55*np.clip(w/.0022-.6,0,1))
    step=lambda x,x0:1/(1+np.exp(np.clip((x-x0)/np.maximum(w*.6,.0004),-30,30)))
    top=pt==1;thr=np.zeros((S,S))
    F1,F2=fab
    for lay,fb in((top,F1),(pt==2,F2)):
        if fb in(None,'photo'):continue
        for kd,wdt in((1,.017 if fb!='woven' else .006),(2,.021),(3,.022 if fb!='woven' else .012),(4,.024 if fb!='denim' else .014),(5,.036)):
            q=lay&(k==kd)&(d<.07)
            if not q.any():continue
            rib=(fb in('jersey','pique') and kd==1) or (fb=='knit' and kd in(1,2,3))
            if fb=='knit':wdt={1:.03,2:.045,3:.05}.get(kd,wdt)
            h+=q*step(d,wdt)*.0011
            c*=1-q*.30*np.exp(-((d-wdt-.0012)/(.0011+w*.7))**2)              # shadow line under the folded edge
            c*=1-q*.16*np.exp(-(d/(.0016+w))**2)
            if rib:pr=.0042 if fb!='knit' else .0075;rb=np.cos(s*2*np.pi/pr)*np.clip(1.5-w/(pr*.35),0,1);h+=q*step(d,wdt)*rb*.0005;c*=1+q*step(d,wdt)*rb*.07
            if not(fb=='knit'):
                for o in((-.0022,) if rib else (-.002,-.0065) if fb in('jersey','denim') else (-.002,)):thr=np.maximum(thr,q*st(d,wdt+o,s))
        # seams between the pattern pieces
        q=lay&(d>.03)&~bk.get('noseam',np.zeros((S,S),bool));c*=1-q*.34*np.exp(-(sd/(.0009+w*.6))**2);h-=q*.0008*np.exp(-(sd/(.0012+w*.6))**2);thr=np.maximum(thr,q*st(sd,.0062,p[...,1]+p[...,0]*.7)*(1 if fb!='knit' else 0)*.8)
    h+=thr*.0005;c*=1+thr*.16
    cv=bk['cv'];e=np.percentile(np.abs(cv[m]),96)+1e-9;cv=np.clip(cv/e,-1,1);c*=1-.20*bk['V']*(pt>0)
    # broad wear and dye variation, so no surface is one flat colour
    n=fbm(p,9,1)*.5+fbm(p,31,2)*.3+fbm(p,90,3)*.2;c*=1+(n-.5)*.035*(pt>0)
    h=h[bk['ix']];gx=(np.roll(h,-1,1)-np.roll(h,1,1))/2*px;gy=(np.roll(h,1,0)-np.roll(h,-1,0))/2*px
    b=bk['n'];b=np.where(m[...,None]&(pt>0)[...,None],b,[0,0,1.]);b=b/np.maximum(np.linalg.norm(b,axis=2,keepdims=True),1e-6);z=np.maximum(b[...,2],.25)
    N=np.dstack([b[...,0]/z*1.12-gx*1.3+nm[...,0]*np.where(pt>0,keep,1),b[...,1]/z*1.12-gy*1.3+nm[...,1]*np.where(pt>0,keep,1),np.ones((S,S))]);N/=np.linalg.norm(N,axis=2,keepdims=True)
    return np.clip(a*np.where(m,c,1)[...,None]**.75,0,1),N,ro-thr*.1
