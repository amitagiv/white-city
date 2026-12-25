#!/usr/bin/env python3
"""v171: our own surface textures, drawn from nothing (numpy + numba, seamless) and tuned until they match flattened patches of Amit's walk videos
(measured at real size: brightness contrast per detail size, hue, joint widths; the videos are reference only, none of their pixels are used).
Real sizes per picture: asph4 3 m, paver4 4 m, gpav4 2 m, hd/soil 3 m, hd/dry 2 m, hd/lawn 2.51 m, hd/sand 1.8 m, hd/red 2 m, wx_st 1.1 m, wx_pl 1.25 m, pv_face .6 m.
usage: python3 tools/tex/own171.py [names] [--out dir]      compare: node tools/tex/matbench.mjs, then python3 tools/tex/matscore.py"""
import os, sys, numpy as np
from PIL import Image, ImageFile
ImageFile.MAXBLOCK=1<<25
from numba import njit
from scipy import ndimage as nd
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));OUT=os.path.join(R,'www/tex/ey')
if '--out' in sys.argv: OUT=sys.argv[sys.argv.index('--out')+1]
os.makedirs(OUT+'/hd',exist_ok=True)
g=lambda a,s:nd.gaussian_filter(a,s,mode='wrap')
s2l=lambda c:np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
l2s=lambda c:np.where(c<=.0031308,c*12.92,1.055*np.clip(c,1e-9,None)**(1/2.4)-.055)
hexl=lambda h:s2l(np.array([int(h[i:i+2],16)/255 for i in(1,3,5)]))
nz=lambda a:(a-a.mean())/(a.std()+1e-9)
def ns(r,N,s,s2=None):  # one octave of seamless noise, blob size s px (s2 = other axis), mean 0, std 1
    f=max(1,int(min(s,s2 or s)/3));n=N//f if N%f==0 else N;f=N/n;a=nd.gaussian_filter(r.standard_normal((n,n)).astype(np.float32),((s2 or s)/f,s/f),mode='wrap')
    if n!=N:
        k=np.arange(N)/f;i=np.floor(k).astype(int);t=(k-i).astype(np.float32);t=t*t*(3-2*t);a=a[i]*(1-t)[:,None]+a[(i+1)%n]*t[:,None];a=a[:,i]*(1-t)+a[:,(i+1)%n]*t
    return nz(a)
def fb(r,N,s,o=5,k=.6):return nz(sum(ns(r,N,s/2**i)*k**i for i in range(o) if s/2**i>=.6))
def warp(a,dx,dy):
    N=a.shape[0];y,x=np.mgrid[0:N,0:N].astype(np.float32);return nd.map_coordinates(a,[y+dy,x+dx],order=1,mode='grid-wrap')
def nrm(h,ppm,k=1.):  # height in metres -> GL normal x,y in 0..1
    x=(np.roll(h,1,1)-np.roll(h,-1,1))*ppm*.5*k;y=(np.roll(h,-1,0)-np.roll(h,1,0))*ppm*.5*k;l=1/np.sqrt(1+x*x+y*y);return x*l*.5+.5,y*l*.5+.5,l
def ao(h,ppm,s=(.004,.012)):return sum(np.clip((g(h,q*ppm)-h)/q,0,1) for q in s)/len(s)
def save(n,a,px=None,q=88,sub=0):
    im=Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8))
    if px and px!=im.size[0]:im=im.resize((px,px),Image.LANCZOS)
    p=os.path.join(OUT,n);im.save(p,quality=q,subsampling=sub,optimize=True);print(n,im.size[0],os.path.getsize(p)//1024,'kB',flush=True)
def tone(c,m):return c*(np.array(m)/c.reshape(-1,3).mean(0))
@njit(cache=True)
def stones(H,I,X,Y,A,B,T,Z,F,P,E):
    """irregular pebbles: half axes A,B px, turn T, height F, base Z, wobble phase P, edge sharpness E; H = height buffer, I = index of the top one"""
    N=H.shape[0]
    for k in range(len(X)):
        m=int(max(A[k],B[k])*1.4)+2;c=np.cos(T[k]);s=np.sin(T[k])
        for j in range(-m,m+1):
            for i in range(-m,m+1):
                x=int(X[k])+i;y=int(Y[k])+j;dx=x-X[k];dy=y-Y[k];u=(dx*c+dy*s)/A[k];v=(-dx*s+dy*c)/B[k];r=np.sqrt(u*u+v*v)
                if r>1.5:continue
                t=np.arctan2(v,u);r/=1+.16*np.sin(2*t+P[k])+.11*np.sin(3*t+P[k]*2.3)+.07*np.sin(5*t+P[k]*4.1)
                if r>=1:continue
                h=Z[k]+F[k]*(1-r**E[k]);x%=N;y%=N
                if h>H[y,x]:H[y,x]=h;I[y,x]=k
@njit(cache=True)
def blades(H,I,S,X,Y,L,W,T,C,F,G):
    """grass: curved strokes from X,Y, length L, width W px, heading T, curl C, height F at the middle, base G; S = place along the blade (0 root .. 1 tip) + side shade"""
    N=H.shape[0]
    for k in range(len(X)):
        n=int(L[k]*1.6)+2;x=X[k];y=Y[k];a=T[k];st=L[k]/n
        for i in range(n):
            t=i/n;a+=C[k]/n;x+=np.cos(a)*st;y+=np.sin(a)*st;w=W[k]*.5*min(1.,(1-t)*2.2)*(.75+.25*min(1.,t*5));nx=-np.sin(a);ny=np.cos(a);m=int(w*2)+1
            h=G[k]+F[k]*4*(t*.8+.06)*(1-t*.8)
            for j in range(-m,m+1):
                q=j/m
                xi=int(np.floor(x+nx*w*q))%N;yi=int(np.floor(y+ny*w*q))%N;hh=h-abs(q)*.0006
                if hh>H[yi,xi]:H[yi,xi]=hh;I[yi,xi]=k;S[yi,xi]=t+(.5 if q>0 else 0.)*.0
def scatter(r,n,N):return r.random(n)*N,r.random(n)*N
def pebbles(r,H,I,n,N,ppm,lo,hi,rise,sink=.5,pw=2.2,off=0):
    x,y=scatter(r,n,N);a=np.exp(np.log(lo)+r.random(n)**pw*(np.log(hi)-np.log(lo)))*ppm/2;b=a*r.uniform(.55,.95,n);f=(a+b)/ppm*rise;xi,yi=x.astype(int),y.astype(int)
    J=np.full(H.shape,-1,np.int32);stones(H,J,x,y,a,b,r.random(n)*6.28,H[yi,xi]-f*sink,f,r.random(n)*6.28,r.uniform(2,5,n));I[J>=0]=J[J>=0]+off;return n
def cracks(r,N,n,lo,hi,w):
    c=np.zeros((N,N),np.float32)
    for _ in range(n):
        st=[(r.random()*N,r.random()*N,r.random()*6.28,r.uniform(lo,hi),1.)]
        while st:
            x,y,a,l,v=st.pop();i=0
            while i<l:
                a+=r.normal(0,.16);
                if r.random()<.06:a+=r.choice([-1,1])*r.uniform(.3,.9)
                x+=np.cos(a);y+=np.sin(a);i+=1;q=v*max(0.,1-i/l)**.4*(.6+.4*r.random());c[int(y)%N,int(x)%N]=max(c[int(y)%N,int(x)%N],q)
                if r.random()<.009 and v>.4:st.append((x,y,a+r.choice([-1,1])*r.uniform(.6,1.4),(l-i)*.6,v*.7))
    return np.clip(g(c,w)*w*4.2,0,1)
# ------------------------------------------------------------------------------------------------ asphalt: worn binder, stones polished flat, pale flecks, pits
def asph():
    N=2048;S=3.;ppm=N/S;r=np.random.default_rng(1);H=(ns(r,N,3)*.0003+ns(r,N,26)*.0004).astype(np.float64);I=np.full((N,N),-1,np.int32)
    n0=pebbles(r,H,I,150000,N,ppm,.003,.012,.12,.75);n=n0+pebbles(r,H,I,15000,N,ppm,.011,.024,.09,.7,1.6,n0);wear=np.clip(.5+fb(r,N,170,4)*.28,0,1);top=np.percentile(H,93);H=np.minimum(H,top+(H-top)*.12)
    H-=np.clip(ns(r,N,5)-2.3-wear*.6,0,1)*.0025;hole=np.clip(fb(r,N,13,3)-2.45,0,1);H-=hole*.006;ex=np.clip(.45+fb(r,N,34,4)*.55,0,1.3)
    c=hexl('#6d6c69')*np.ones((N,N,1));cs=r.normal(0,1,n+1);b=np.where(I>=0,cs[I],0.);k=.2*b*(.35+ex);fl=(r.random(n+1)[I]<.03+.17*ex**2)&(I>=0);k=np.where(fl,.75+.3*b.clip(-1,1),k);dk=(r.random(n+1)<.08)[I]&(I>=0);k=np.where(dk,-.42,k)
    warm=(r.normal(0,1,n+1))[I]*(I>=0);v=1-.45*hole+.055*(ex-.5)+fb(r,N,9,3)*.055+k*(.55+.6*wear)+ns(r,N,1)*.07+ns(r,N,3)*.05+(wear-.5)*.12+fb(r,N,60,3)*.03
    v=1+(v-1)*1.5;v*=1-.55*ao(H,ppm,(.003,.007));cr=cracks(r,N,5,60,230,1.1);v*=1-.3*cr;H-=cr*.0015
    c=c*np.clip(v,.15,2)[...,None]*(1+np.stack([warm,warm*0,-warm],-1)*.035);return dict(c=tone(c,(.082,.08,.071)),h=H,ppm=ppm,nk=1.15)
# ------------------------------------------------------------------------------------------------ ground layers
def soil(red=0):
    N=2048;S=2. if red else 3.;ppm=N/S;r=np.random.default_rng(11+red);base=fb(r,N,ppm*.22,6,.55)*(.006 if red else .009);H=(base+ns(r,N,2)*.0004+fb(r,N,14,3)*.0008).astype(np.float64);I=np.full((N,N),-1,np.int32)
    cl=np.clip(.5+fb(r,N,ppm*.16,4)*.4,0,1)
    n1=pebbles(r,H,I,60000 if red else 90000,N,ppm,.0025,.012,.45,.35,2.6);n2=pebbles(r,H,I,900 if red else 2200,N,ppm,.01,.034,.45,.4,2.8,n1);n=n1+n2
    A,B,D=(hexl('#a86a47'),hexl('#c08a62'),hexl('#8a5436')) if red else (hexl('#8a7259'),hexl('#a48b6e'),hexl('#6b563f'))
    t=np.clip(.5+fb(r,N,ppm*.3,5)*.3,0,1)[...,None];c=D*(1-t)+B*t;c=c*.45+A*.55;q=r.normal(0,1,n+1);k=q[I]*(I>=0);stone=(I>=n1)
    c=c*(1+.075*k+ns(r,N,1)*.05+fb(r,N,9,3)*.045)[...,None];gs=hexl('#a89c8a')*np.ones(3);sc=np.where((r.random(n+1)<.55)[I],1,.0)*stone;c=c*(1-sc[...,None]*.8)+gs*(1+.16*k[...,None])*sc[...,None]*.8
    # litter: bits of straw and dry leaf pressed into the earth
    m=500 if red else 2600;x,y=scatter(r,m,N);J=np.full((N,N),-1,np.int32);T=np.zeros((N,N));G=H.copy();yi,xi=y.astype(int),x.astype(int);blades(G,J,T,x,y,r.uniform(.012,.05,m)*ppm,r.uniform(.0012,.003,m)*ppm,r.random(m)*6.28,r.normal(0,.7,m),r.uniform(.0006,.002,m),H[yi,xi]+.0008)
    lt=J>=0;sh=nd.shift(lt.astype(float),(2,2),order=0,mode='grid-wrap')*(~lt);sv=r.uniform(.75,1.3,m);c=np.where(lt[...,None],hexl('#b59d72')*sv[J][...,None],c*(1-.3*sh[...,None]));H=np.where(lt,G,H)
    c=c*np.clip(1-.95*ao(H,ppm),.1,1)[...,None];return dict(c=c,h=H,ppm=ppm,nk=1.)
def grass(dry=0):
    N=2048;S=2. if dry else 2.51;ppm=N/S;r=np.random.default_rng(21+dry);H=(fb(r,N,ppm*.12,4)*.004).astype(np.float64);H0=H.copy();I=np.full((N,N),-1,np.int32);T=np.zeros((N,N))
    n=230000 if dry else 330000;x,y=scatter(r,n,N);d=np.clip(.55+fb(r,N,ppm*.2,4)*.3,0,1);keep=r.random(n)<.25+d[y.astype(int),x.astype(int)];x,y=x[keep],y[keep];n=len(x);yi,xi=y.astype(int),x.astype(int)
    lay=ns(r,N,ppm*.1)[yi,xi]*1.3;L=np.exp(r.normal(np.log(.045 if dry else .034),.4,n))*ppm;W=r.uniform(.0014,.0034,n)*ppm;F=r.uniform(.003,.016,n)*(.6 if dry else 1);o=np.argsort(F)
    x,y,L,W,F,lay,yi,xi=[q[o] for q in(x,y,L,W,F,lay,yi,xi)];blades(H,I,T,x,y,L,W,r.random(n)*6.28*.75+lay,r.normal(0,1.1,n),F,H0[yi,xi])
    st=np.clip(.5+fb(r,N,ppm*.25,5)*.32,0,1);ps=(.86 if dry else .1)+(st[yi,xi]-.5)*(.25 if dry else .55);sr=r.random(n)<ps
    G=np.array([hexl(q) for q in('#5f6d2c','#73803a','#4d5c25','#87904a','#697634')]);Y=np.array([hexl(q) for q in('#b9a271','#a68e5e','#cbb789','#8f7850','#9c8a5c')]);col=np.where(sr[:,None],Y[r.integers(0,5,n)],G[r.integers(0,5,n)])*r.uniform(.8,1.22,n)[:,None]
    sc=hexl('#6a543c')*(1+fb(r,N,8,3)*.12+ns(r,N,1)*.07)[...,None];b=I>=0;tt=T[...,None];c=np.where(b[...,None],col[I]*(.72+.5*tt),sc)
    # each blade's own two sides, then the dark between them
    c=c*np.clip(1-1.15*ao(H,ppm,(.0025,.007,.016)),.12,1)[...,None];return dict(c=c,h=H,ppm=ppm,nk=.55)
def sand():
    N=1024;S=1.8;ppm=N/S;r=np.random.default_rng(31);H=(fb(r,N,ppm*.18,6,.55)*.006+ns(r,N,1)*.0004).astype(np.float64);I=np.full((N,N),-1,np.int32);n=pebbles(r,H,I,26000,N,ppm,.003,.011,.4,.4,3.)
    k=r.normal(0,1,n+1)[I]*(I>=0);c=hexl('#c2a883')*(1+.09*k+ns(r,N,1)*.06+fb(r,N,90,4)*.05)[...,None];c=c*np.clip(1-.8*ao(H,ppm),.2,1)[...,None];return dict(c=c,h=H,ppm=ppm,nk=1.)
# ------------------------------------------------------------------------------------------------ concrete pavers (IMG_0620: 20 cm squares in running bond; IMG_0675: herringbone)
def paver(herring=0):
    N=1024 if herring else 2048;S=2. if herring else 4.;ppm=N/S;r=np.random.default_rng(41+herring);y,x=(np.mgrid[0:N,0:N]+.5)/ppm*(10. if herring else 5.);n=int(round(S*(10 if herring else 5)))
    if herring:
        cx,cy=np.floor(x),np.floor(y);d=np.mod(cx-cy,4);ox=np.where((d>=1)&(d<2),cx-1,cx);oy=np.where((d>=2)&(d<3),cy-1,cy);w=np.where(d<2,2.,1.);h=np.where(d<2,1.,2.)
    else:
        oy=np.floor(y);s=np.mod(oy,2)*.5;ox=np.floor(x+s)-s;w=h=np.ones_like(x)
    lx,ly=x-ox,y-oy;u=1/(10. if herring else 5.);ex=np.minimum(lx,w-lx)*u;ey=np.minimum(ly,h-ly)*u;e=np.minimum(ex,ey)+ns(r,N,2)*.0005;ix=np.mod(np.round(ox*2),2*n).astype(int);iy=np.mod(np.round(oy*2),2*n).astype(int)
    R1=r.normal(0,1,(2*n,2*n));R2=r.normal(0,1,(2*n,2*n));R3=r.random((2*n,2*n));a,b,q=R1[iy,ix],R2[iy,ix],R3[iy,ix];j=np.clip(1-(e-(.0024 if herring else .0014))/(1.6/ppm),0,1)*(1. if herring else .62);bev=np.clip(1-e/.009,0,1)
    sandj=np.clip(.5+fb(r,N,ppm*.25,3)*.5,0,1)*(np.where(ex<ey,1.,.35) if not herring else .5);v=1+(.085 if herring else .05)*a+ns(r,N,1)*.03+fb(r,N,ppm*.05,4)*(.035 if herring else .02)+fb(r,N,ppm*.4,4)*(.085 if herring else .07)
    damp=np.clip(fb(r,N,ppm*.06,3)*.5+.6,0,1)*np.clip(e/.03,0,1)*(q>.88);v*=1-(.34 if herring else .2)*damp;v*=1-.13*np.clip(1-e/.012,0,1)
    c=(hexl('#a8a59f') if herring else hexl('#a59c8d'))*v[...,None]*(1+np.stack([b,b*0,-b],-1)*.014);jc=hexl('#4d463c')*(1-sandj[...,None])+hexl('#c9b79a')*sandj[...,None];c=c*(1-j[...,None])+jc*(.85+.15*ns(r,N,1)[...,None]).clip(.5,1.2)*j[...,None]
    H=-bev**2*(.0022 if herring else .0014)-j*.003+a*.0006+(lx/w-.5)*b*.0012+ns(r,N,1)*.00018+fb(r,N,12,3)*.00012
    return dict(c=tone(c,(.396,.343,.271)),h=H,ppm=ppm,nk=1.)
# ------------------------------------------------------------------------------------------------ shader maps: normal x, normal y, brightness round .5
def tri(n,h,l,ppm,k,px,q=86):
    x,y,_=nrm(h,ppm,k);save(n,np.stack([x,y,np.clip(l,0,1)],-1),px,q)
def stone():  # split face of the block walls (IMG_0889): broken ledges along the bed, hollows, sharp little breaks
    N=1024;S=1.1;ppm=N/S;r=np.random.default_rng(51);b=fb(r,N,46,5,.62);b2=nz(ns(r,N,74,17)+.75*ns(r,N,36,9)+.4*ns(r,N,16,5)+.18*ns(r,N,6,3));b2=warp(b2,b*9,ns(r,N,40)*8)
    led=np.floor(b2*2.1+b*.5);f=b2*2.1+b*.5-led;f=np.where(f>.72,(f-.72)/.28,0.);h=(led+f*f*(3-2*f))*.0034+b*.0016+fb(r,N,9,4)*.0005+ns(r,N,1)*.00022
    hol=np.clip(nz(ns(r,N,30,13)+.5*ns(r,N,9))-1.75,0,1.3);h-=hol*.011;a=ao(h,ppm,(.004,.01,.024));l=.5+.055*nz(b)+.03*ns(r,N,2)+.03*ns(r,N,1);l=l*(1-1.0*a);l=.5+(l-l.mean())*1.75;tri('wx_st.jpg',h,l,ppm,.8,1024)
def pits():   # R worm holes of the travertine blocks (IMG_0891), G fine sponge, B slanting chisel strokes of the sawn blocks (IMG_0675)
    N=512;S=1.1;r=np.random.default_rng(52);a=ns(r,N,4.2,2.4)+.45*ns(r,N,1.8,1.1);cl=np.clip(.5+ns(r,N,26,16)*.55,0,1);p=np.clip((nz(a)-1.15+cl*.75)*2.4,0,1);w=ns(r,N,9)
    s=warp(ns(r,N,15,1.1)+.5*ns(r,N,7,.8),w*0,np.mgrid[0:N,0:N][1]*.0+w*2);save('wx_pt.jpg',np.stack([p,.5+.15*nz(ns(r,N,1)+ns(r,N,2.4)),.5+.17*nz(s)],-1),512,88)
def plaster():  # sand-floated plaster: grains, the float's faint arcs, a few pinholes
    N=1024;S=1.25;ppm=N/S;r=np.random.default_rng(61);H=(ns(r,N,1)*.00012+fb(r,N,60,4)*.0005).astype(np.float64);I=np.full((N,N),-1,np.int32);n=pebbles(r,H,I,120000,N,ppm,.0018,.0042,.3,.5,1.4)
    arc=np.zeros((N,N));y,x=np.mgrid[0:N,0:N]
    for _ in range(70):
        cx,cy,R0=r.random()*N,r.random()*N,r.uniform(90,240);dx=(x-cx+N/2)%N-N/2;dy=(y-cy+N/2)%N-N/2;d=np.hypot(dx,dy);t=np.arctan2(dy,dx)-r.uniform(-3,3);t=(t+np.pi)%(2*np.pi)-np.pi;arc+=np.exp(-((d-R0)/r.uniform(5,14))**2)*np.exp(-(t/.55)**2)*r.normal(0,1)
    H+=g(arc,2)*.0002;pin=np.clip(ns(r,N,1.6)-3.1,0,1);H-=pin*.002;l=.5+.045*(r.normal(0,1,n+1)[I]*(I>=0))+.03*ns(r,N,1)+.035*fb(r,N,50,4)+.02*nz(arc)-.35*pin-.35*ao(H,ppm,(.002,.005));l+=.5-l.mean();tri('wx_pl.jpg',H,l,ppm,.9,1024)
def face():   # the face of a pressed concrete brick: sand skin, tiny pits, scuffs; B brightness
    N=512;S=.6;ppm=N/S;r=np.random.default_rng(71);H=(ns(r,N,1)*.0001+fb(r,N,20,4)*.00012).astype(np.float64);I=np.full((N,N),-1,np.int32);n=pebbles(r,H,I,42000,N,ppm,.0016,.0045,.16,.6,1.7);pit=np.clip(ns(r,N,1.3)-2.6,0,1);H-=pit*.0016
    l=.5+.06*(r.normal(0,1,n+1)[I]*(I>=0))+.045*ns(r,N,1)+.05*fb(r,N,34,4)-.45*pit;fl=(r.random(n+1)<.02)[I]&(I>=0);l+=fl*.16;l+=.5-l.mean();tri('pv_face.jpg',H,l,ppm,1.1,512)
def full(name,o,big=1,pxs=(2048,1024),hn=None):
    c,h=l2s(o['c']),o['h'];x,y,z=nrm(h,o['ppm'],o['nk'])
    if hn:lo,hi=np.percentile(h,.5),np.percentile(h,99.7);z=np.clip((h-lo)/(hi-lo),0,1)
    for px in pxs:
        s='2' if px==2048 else '';save(name+'_c'+s+'.jpg',c,px,86 if px>1024 else 88,2);(px<2048 or not name.endswith(('red','sand'))) and save(name+'_n'+s+'.jpg',np.stack([x,y,z],-1),px,84)
def curb():   # cast concrete kerb stones: grey sand and grit, air holes, worn edge tone comes from the shader
    N=1024;S=1.;ppm=N/S;r=np.random.default_rng(81);H=(ns(r,N,1)*.00012+fb(r,N,40,4)*.0004).astype(np.float64);I=np.full((N,N),-1,np.int32);n=pebbles(r,H,I,60000,N,ppm,.0018,.0065,.14,.65,1.9);pit=np.clip(ns(r,N,2.4)-2.35,0,1);H-=pit*.003
    k=r.normal(0,1,n+1)[I]*(I>=0);v=1+.07*k+.05*ns(r,N,1)+.09*fb(r,N,70,5)-.4*pit-.3*np.clip(fb(r,N,24,5)-1.05,0,1)-.35*cracks(r,N,7,80,260,1.);c=hexl('#a9a59b')*(v*np.clip(1-.7*ao(H,ppm,(.002,.006)),.2,1))[...,None];return dict(c=c,h=H,ppm=ppm,nk=1.)
def disp(n,o):h=o['h'];lo,hi=np.percentile(h,.3),np.percentile(h,99.7);save(n+'_d.jpg',np.clip((h-lo)/(hi-lo),0,1),1024,84)
def pv(n,o,pxs=(2048,1024)):full(n,o,1,pxs);disp(n,o)
def dirt():
    o=soil();t=s2l(np.asarray(Image.open(os.path.join(R,'data/raw/old_tex/hd170/dirt3_diff.jpg')).convert('RGB').resize((256,256),3))/255.).reshape(-1,3).mean(0);L=np.array([.3,.59,.11]);o['c']=o['c']*(t@L)/(o['c'].reshape(-1,3).mean(0)@L);full('dirt4',o,1,(1024,))
def layer(k,o,pxs=(2048,1024)):
    m=os.path.join(R,'data/raw/old_tex/hd170',k+'_c.jpg');t=s2l(np.asarray(Image.open(m).convert('RGB').resize((256,256),3))/255.).reshape(-1,3).mean(0);L=np.array([.3,.59,.11]);o['c']=o['c']*(t@L)/(o['c'].reshape(-1,3).mean(0)@L);print(k,'mean',np.round(o['c'].reshape(-1,3).mean(0),3));full('hd/'+k,o,1,pxs,1)   # the mean colour of the layer it replaces: the calibration to the aerial photo holds
J=dict(asph=lambda:full('asph4',asph()),paver=lambda:pv('paver4',paver()),gpav=lambda:pv('gpav4',paver(1),(1024,)),dirt=dirt,curb=lambda:full('curb4',curb(),pxs=(1024,)),soil=lambda:layer('soil',soil()),red=lambda:layer('red',soil(1)),lawn=lambda:layer('lawn',grass()),dry=lambda:layer('dry',grass(1)),sand=lambda:layer('sand',sand()),stone=stone,pits=pits,plaster=plaster,face=face)
if __name__=='__main__':
    a=[x for i,x in enumerate(sys.argv[1:],1) if not x.startswith('--') and sys.argv[i-1]!='--out']
    for k in a or J:J[k]()
