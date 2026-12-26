"""v181: folds as a sculptor makes them. Studio photos of worn clothes show broad smooth cloth with FEW folds, each one a separate crease that starts where the cloth is
pulled or squashed (armpit, crotch, behind the knee, on the shoe) and runs out softly. Every fold here is one stroke on the garment: a curve in 3D with a width,
a height, one steep and one soft side and tapering ends. The same strokes bend the mesh and are evaluated again for every texel, so they stay sharp in the normal map."""
import numpy as np
from numba import njit,prange
@njit(cache=True,parallel=True)
def ev(P,A,B,M,W,H,T0,T1,sm):
    """P points; strokes as segments: A,B ends, M side direction, W width, H height, T0/T1 taper at the ends -> height (m), hollow beside the ridge (0..1)"""
    n=len(P);o=np.zeros(n);c=np.zeros(n);ns=len(A)
    for i in prange(n):
        s=0.;v=0.;j=0
        while j<ns:
            k=sm[j];bd=1e9;bj=j;bt=0.;bs=0.
            while j<ns and sm[j]==k:
                ax=P[i,0]-A[j,0];ay=P[i,1]-A[j,1];az=P[i,2]-A[j,2]
                if ax*ax+ay*ay+az*az<.030+9*W[j]*W[j]:
                    dx=B[j,0]-A[j,0];dy=B[j,1]-A[j,1];dz=B[j,2]-A[j,2];l=dx*dx+dy*dy+dz*dz+1e-12;t=(ax*dx+ay*dy+az*dz)/l;t=min(1.,max(0.,t));ex=ax-t*dx;ey=ay-t*dy;ez=az-t*dz;d=ex*ex+ey*ey+ez*ez
                    if d<bd:bd=d;bj=j;bt=t;bs=ex*M[j,0]+ey*M[j,1]+ez*M[j,2]
                j+=1
            if bd<1e8:
                tp=T0[bj]+(T1[bj]-T0[bj])*bt;w=W[bj]*(.55+.45*tp);q=bd**.5/w;k_=1.55 if bs>0 else .62;h=H[bj]*tp*np.exp(-q*q*k_);s+=h**2.2;v+=tp*np.exp(-((q-1.45)*(q-1.45))*2.4)*(1. if bs>0 else .45)
        o[i]=s**(1/2.2);c[i]=min(v,1.)
    return o,c
class Strokes:
    def __init__(s,X,N,seed=1):s.X=X;s.N=N;s.L=[];s.r=np.random.default_rng(seed*7+3)
    def at(s,ax,m,th,y):
        """the point of the cloth at angle th round the axis ax=(x,z) at height y (m = which vertices belong to this tube)"""
        X=s.X;t=np.arctan2(X[:,0]-ax[0],X[:,2]-ax[1]);d=np.abs((t-th+np.pi)%(2*np.pi)-np.pi)*.12;q=d*d+(X[:,1]-y)**2+np.where(m,0,9);i=int(np.argmin(q));return X[i],s.N[i]
    def add(s,pts,w,h,up=1.,t0=.25,t1=0.,peak=.35):
        """pts = [(point, normal)], up = which side is steep"""
        P=np.array([p for p,_ in pts]);N=np.array([n for _,n in pts])
        for _ in range(3):# round curve through the points
            Q=np.empty((2*len(P)-2+2,3));Q[0]=P[0];Q[-1]=P[-1];Q[1:-1:2]=P[:-1]*.75+P[1:]*.25;Q[2:-1:2]=P[:-1]*.25+P[1:]*.75;R=np.empty_like(Q);R[0]=N[0];R[-1]=N[-1];R[1:-1:2]=N[:-1]*.75+N[1:]*.25;R[2:-1:2]=N[:-1]*.25+N[1:]*.75;P,N=Q,R
        l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];u=l/max(l[-1],1e-6);tp=np.where(u<peak,t0+(1-t0)*np.sin(u/peak*np.pi/2),t1+(1-t1)*np.cos((u-peak)/(1-peak)*np.pi/2)**1.2);tp[-1]=max(t1,.0)
        D=np.diff(P,axis=0);M=np.cross(D,(N[1:]+N[:-1])/2)*up;M/=np.linalg.norm(M,axis=1,keepdims=True)+1e-9;s.L.append((P[:-1],P[1:],M,np.full(len(D),w),np.full(len(D),h),tp[:-1],tp[1:]))
    def pack(s):
        if not s.L:return None
        return [np.concatenate([q[k] for q in s.L]).astype(float) for k in range(7)]+[np.concatenate([np.full(len(q[0]),i) for i,q in enumerate(s.L)])]
def run(S,P):
    if S is None or not len(P):return np.zeros(len(P)),np.zeros(len(P))
    return ev(np.ascontiguousarray(P,float),*S)
FAB={'denim':(.95,.90),'woven':(.85,.90),'linen':(.72,1.0),'jersey':(1.,1.),'pique':(1.05,.95),'knit':(1.45,1.25),'photo':(1.,.8)}
def plan(X,N,part,J,tt,kind,skirt,long_sl,seed,k=1.):
    """the folds of one garment. kind = fabric, tt = how much a point belongs to a sleeve"""
    s=Strokes(X,N,seed);r=s.r;fw,fh=FAB.get(kind,(1.,1.));fh*=k;j=lambda a:r.uniform(-a,a);yh=X[:,1].min();yt=X[:,1].max();a=lambda ax,m,L:[s.at(ax,m,t,y) for t,y in L]
    tube=(0.,-.01);bod=tt<.35;hy=J['hips'][1]
    if part==2 or skirt:
        if skirt:
            n=11 if yh<.75 else 8;top=min(yt-.06,hy+.06) if part==2 else hy+.05
            for i in range(n):
                t=(i+.5+j(.30))*2*np.pi/n;y1=top-r.uniform(.05,.22);s.add(a(tube,bod,[(t+j(.10),yh-.0),(t+j(.08),(yh+y1)/2),(t+j(.12),y1)]),.026*fw*r.uniform(.8,1.3),.0100*fh*r.uniform(.5,1.2),r.choice([-1,1]),t0=1.,t1=0.,peak=.05)
        else:
            for sd in(1,-1):
                K='L' if sd>0 else 'R';m=X[:,0]*sd>0;kn=J['s'+K][1];an=J['o'+K][1];th=J['t'+K]
                ax=lambda y:(np.interp(y,[an,kn,th[1]],[J['o'+K][0],J['s'+K][0],th[0]]),np.interp(y,[an,kn,th[1]],[J['o'+K][2],J['s'+K][2],th[2]]))
                A=lambda L:[s.at(ax(y),m,t*sd,y) for t,y in L]
                cy=hy-.085
                for i in range(4 if kind!='knit' else 2):# whiskers from the crotch over the thigh
                    y=cy+.045-i*.030+j(.006);s.add(A([(-.95+j(.1),y-.012),(-.25,y+j(.006)),(.45+j(.2),y+.016+j(.012))]),.0085*fw,.0024*fh*r.uniform(.6,1.15),1,t0=.4,peak=.3)
                if yh<kn+.12:s.add(A([(1.25+j(.2),cy-.02+j(.03)),(.55,cy-.14),(-.35+j(.2),kn+.13+j(.03))]),.024*fw,.0030*fh*r.uniform(.6,1.1),r.choice([-1,1]),t0=.1,peak=.4)   # one long pull line over the thigh
                for i in range(2):y=cy-.045-i*.034+j(.006);s.add(A([(-2.0,y+.012),(-2.7,y-.006),(2.75-2*np.pi+.0,y),(-4.05,y+.016)]),.0100*fw,.0040*fh*r.uniform(.7,1.1),-1,t0=.3,peak=.45)   # under the seat
                if yh<kn-.06:
                    for i in range(4):y=kn+.045-i*.032+j(.006);t=j(.35);s.add(A([(-1.9+t,y+.012+j(.008)),(-2.75+t,y-.008),(-3.55+t,y-.002),(-4.25+t,y+.018+j(.01))]),.0095*fw,.0042*fh*r.uniform(.55,1.15),(-1)**i,t0=.1,peak=.5)   # behind the knee
                    for q in(1,-1):s.add(A([(1.35*q,kn+.03+j(.02)),(.75*q,kn-.035+j(.01)),(.15*q,kn-.055)]),.013*fw,.0026*fh*r.uniform(.5,1.),1,t0=.6,peak=.2)
                    s.add(A([(1.2*r.choice([-1,1]),kn-.12+j(.02)),(.3,kn-.20+j(.02)),(-.6,kn-.27)]),.020*fw,.0026*fh,r.choice([-1,1]),t0=.1,peak=.4)
                if yh<.16:# the leg stands on the shoe: two or three soft breaks, not a stack of rings
                    for i in range(4):
                        y=yh+.055+i*.034+j(.008);t=(.2,2.6,-1.3,1.2)[i]+j(.4);l=r.uniform(.8,1.35);s.add(A([(t-l,y+.020),(t-l*.3,y-.004),(t+l*.35,y-.002),(t+l,y+.022+j(.008))]),.0135*fw,.0056*fh*r.uniform(.6,1.1)*(1-.13*i),1,t0=.05,peak=.5)
    if part==1:
        ul=J['uL'];ay=ul[1]-.125
        for sd in(1,-1):
            A=lambda L:[s.at(tube,bod,t*sd,y) for t,y in L]
            for bk in(0,1):
                f=lambda t:np.pi-t if bk else t   # the same fan on the back
                n=2+int(r.random()<.5)
                for i in range(n):
                    l=r.uniform(.07,.17);t0=1.16-.07*i;y0=ay+.035-i*.030+j(.008);s.add(A([(f(t0),y0),(f(t0-.28-.12*i),y0-l*.40),(f(t0-.40-.20*i+j(.08)),y0-l)]),.0125*fw,.0040*fh*r.uniform(.55,1.1),r.choice([-1,1]),t0=.75,peak=.15)
                if not skirt:
                    y0=hy+.17+j(.03);s.add(A([(f(1.45),y0),(f(1.0),y0-.045),(f(.45+j(.15)),y0-.060+j(.02))]),.0150*fw,.0040*fh*r.uniform(.5,1.1),1,t0=.5,peak=.25)
                    if r.random()<.6:y0-=.055;s.add(A([(f(1.5),y0+.01),(f(1.1),y0-.02),(f(.7+j(.15)),y0-.022+j(.02))]),.0125*fw,.0034*fh*r.uniform(.5,1.),-1,t0=.4,peak=.3)
        if not skirt:
            for i in range(5 if kind!='knit' else 3):# soft pipes at the free hem
                t=(i+.5+j(.42))*2*np.pi/5;y1=yh+r.uniform(.08,.20);s.add(a(tube,bod,[(t,yh),(t+j(.05),(yh+y1)/2),(t+j(.12),y1)]),.022*fw,.0052*fh*r.uniform(.4,1.1),r.choice([-1,1]),t0=1.,peak=.05)
        for t in(2.55,-2.6):s.add(a(tube,bod,[(t+j(.1),ay+.10),(t+j(.15),ay-.05),(t*.97+j(.12),ay-.21)]),.024*fw,.0032*fh,r.choice([-1,1]),t0=.1,peak=.4)   # down from the shoulder blades
        # sleeves: axis from the shoulder over the elbow to the wrist
        for sd in(1,-1):
            K='L' if sd>0 else 'R';S,E,Hn=[np.array(J[q+K],float) for q in('u','f','h')];m=(X[:,0]*sd>0)&(tt>.45)
            if m.sum()<60:continue
            low=X[m][:,1].min()
            def B(L):
                o=[]
                for t,u in L:# u 0 shoulder .. 1 elbow .. 2 wrist; t = angle round the arm (0 front, + outside)
                    c=S+(E-S)*u if u<1 else E+(Hn-E)*(u-1);d=np.array([np.sin(t)*sd,0,np.cos(t)])*.055;v=X-(c+d);i=int(np.argmin((v**2).sum(1)+np.where(m,0,9)));o.append((X[i],N[i]))
                return o
            if low>E[1]-.03:
                for q in(1,-1):s.add(B([(-1.2*q if q>0 else -1.9,.40),(-.4 if q>0 else -2.7,.52),(.5 if q>0 else -3.6,.62+j(.05))]),.0125*fw,.0036*fh*r.uniform(.6,1.1),q,t0=.7,peak=.2)
                s.add(B([(1.7+j(.3),.92),(1.6,.70),(1.5+j(.3),.50)]),.018*fw,.0032*fh,1,t0=1.,peak=.05)
            else:
                for i in range(4):u=.86+i*.085+j(.02);t=j(.4);s.add(B([(-1.6+t,u+.03),(-.5+t,u),(.6+t,u+.005),(1.5+t,u+.05)]),.0105*fw,.0044*fh*r.uniform(.6,1.1),(-1)**i,t0=.1,peak=.45)
                for i in range(2):u=.42+i*.18;s.add(B([(-1.4,u),(-.1+j(.3),u+.10),(1.1,u+.20+j(.05))]),.0150*fw,.0034*fh*r.uniform(.6,1.),r.choice([-1,1]),t0=.4,peak=.3)
                for i in range(4):u=1.86-i*.115+j(.02);t=j(1.4)+(i%2)*np.pi*.8;s.add(B([(t-1.3,u-.035),(t-.3,u),(t+.6,u-.003),(t+1.4,u-.05)]),.0120*fw,.0050*fh*r.uniform(.6,1.1),1,t0=.05,peak=.5)
    if kind=='linen':# linen creases sharply and at random
        for i in range(26 if part==1 else 14):
            i0=int(r.integers(len(X)));p=X[i0]
            if part==1 and p[1]>yt-.12:continue
            n=N[i0];d=np.cross(n,r.normal(size=3));d/=np.linalg.norm(d)+1e-9;l=r.uniform(.025,.07);q=[]
            for u in(-1,0,1):v=p+d*l*u+np.array([0,j(.012),0]);i1=int(np.argmin(((X-v)**2).sum(1)));q.append((X[i1],N[i1]))
            s.add(q,.0060,.0015*r.uniform(.6,1.2),r.choice([-1,1]),t0=0.,peak=.5)
    return s.pack()
