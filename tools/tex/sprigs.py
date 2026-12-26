#!/usr/bin/env python3
"""v163: leaf sprigs for the trees, put together from single scanned leaves (Poly Haven CC0: searsia_lucida, island_tree_01, jacaranda_tree; raw in
data/raw/ph5, get.py there). Every sprig is a small branch grown by rule: twigs, leaves in the species' own order, back leaves darker, a soft shadow under
each leaf, and a normal per leaf (tilt + curl) so the leaves catch the light one by one.  python3 tools/tex/sprigs.py [names]
-> src/ext/tex/sp_<name>.webp (colour + alpha) and sp_<name>_n.webp (normal xy)."""
import sys,math,numpy as np
from PIL import Image,ImageFilter,ImageDraw
from scipy import ndimage as nd
R='data/raw/ph5/';S=1024
def rgb(f):return np.asarray(Image.open(R+f).convert('RGB')).astype(np.float32)/255
def cut(diff,alpha,box=None,mn=1500):
    c=rgb(diff);a=rgb(alpha)[...,0]
    if box:x0,y0,x1,y1=[int(v*1024) for v in box];c=c[y0:y1,x0:x1];a=a[y0:y1,x0:x1]
    l,n=nd.label(nd.binary_opening(a>.6,iterations=3));o=[]
    for i,s in enumerate(nd.find_objects(l)):
        m=l[s]==i+1
        if m.sum()<mn:continue
        m=nd.binary_dilation(m,iterations=2)&(a[s]>.5);ys,xs=np.nonzero(m);cx,cy=xs.mean(),ys.mean();C=np.cov(xs-cx,ys-cy);w,v=np.linalg.eigh(C);d=v[:,1];ang=math.degrees(math.atan2(d[1],d[0]))
        # spread the leaf colour outwards, so that no black halo is mixed in
        k=nd.distance_transform_edt(~nd.binary_erosion(m,iterations=2),return_indices=True)[1];col=c[s][k[0],k[1]]
        im=Image.fromarray((np.dstack([col,nd.gaussian_filter(m.astype(np.float32),.7)])*255).astype(np.uint8),'RGBA')
        p=int(max(im.size)*.8);q=Image.new('RGBA',(im.size[0]+2*p,im.size[1]+2*p));q.paste(Image.fromarray((np.dstack([np.broadcast_to(col.mean((0,1)),col.shape),np.zeros(m.shape)])*255).astype(np.uint8),'RGBA').resize(q.size));q.paste(im,(p,p))
        q=q.rotate(ang-90,resample=Image.BICUBIC,center=(p+cx,p+cy));A=np.asarray(q)[...,3]>40;yy,xx=np.nonzero(A);q=q.crop((xx.min(),yy.min(),xx.max()+1,yy.max()+1))
        # the stalk end (narrow) goes down
        A=np.asarray(q)[...,3]>40;h=A.shape[0];
        if A[:h//5].sum()<A[-(h//5):].sum():q=q.transpose(Image.FLIP_TOP_BOTTOM)
        A=np.asarray(q)[...,3]>40;h,w=A.shape;asp=h/w;fill=A.mean()
        if fill<.5 or asp<1.35 or A[h//2].sum()<w*.55:continue
        o.append(q)
    return o
class Sp:
    def __init__(s,seed):
        s.r=np.random.default_rng(seed);s.c=np.zeros((S,S,3),np.float32);s.a=np.zeros((S,S),np.float32);s.n=np.zeros((S,S,2),np.float32)
    def u(s,a,b):return float(s.r.uniform(a,b))
    def layer(s,L,A,N,x,y,sh=.42):
        h,w=A.shape;x0,y0=int(x),int(y);X0,Y0,X1,Y1=max(0,x0),max(0,y0),min(S,x0+w),min(S,y0+h)
        if X1<=X0 or Y1<=Y0:return
        # soft shadow of this leaf on what is already there
        g=nd.gaussian_filter(np.pad(A,24),9);gx,gy=x0-24+5,y0-24+11;a0,b0,a1,b1=max(0,gx),max(0,gy),min(S,gx+g.shape[1]),min(S,gy+g.shape[0])
        if a1>a0 and b1>b0:s.c[b0:b1,a0:a1]*=(1-sh*g[b0-gy:b1-gy,a0-gx:a1-gx])[...,None]
        q=(slice(Y0,Y1),slice(X0,X1));t=(slice(Y0-y0,Y1-y0),slice(X0-x0,X1-x0));k=A[t][...,None];s.c[q]=s.c[q]*(1-k)+L[t]*k;s.n[q]=s.n[q]*(1-k)+N[t]*k;s.a[q]=np.maximum(s.a[q],A[t])
    def leaf(s,im,x,y,ang,ln,wd=1,br=1,tint=(1,1,1),bend=0):
        """stalk at x,y; ang = direction it points (0 up, + right); ln = length in px"""
        w0,h0=im.size;h=max(6,int(ln));w=max(3,int(ln*w0/h0*wd));q=im.resize((w,h),Image.LANCZOS)
        if s.r.random()<.5:q=q.transpose(Image.FLIP_LEFT_RIGHT)
        A=np.asarray(q).astype(np.float32)/255
        # curl: normals across the blade (gutter) and a tilt of the whole leaf; then turned with the leaf
        u=np.linspace(-1,1,w)[None,:]*np.ones((h,1));v=np.linspace(1,-1,h)[:,None]*np.ones((1,w));tx,ty=s.u(-.42,.42),s.u(-.3,.42);cl=s.u(.15,.45);nx=tx-cl*np.sign(u)*(.35+.65*abs(u));ny=ty+.25*v
        # the two halves of the blade catch different light, the midrib is pale
        mid=np.exp(-(u*w/2.2)**2/2)*.12;lit=1+.13*(-np.sign(u))*np.clip(abs(u)*4,0,1)*(1 if tx>0 else -1)
        L=np.clip(A[...,:3]*br*lit[...,None]+mid[...,None]*A[...,3:4],0,1)*np.array(tint,np.float32)
        big=int(math.hypot(w,h))+8;D=[]
        for ch in(L[...,0],L[...,1],L[...,2],nx,ny,A[...,3]):
            P=np.zeros((2*big,2*big),np.float32);P[big-h:big,big-w//2:big-w//2+w]=ch if ch is A[...,3] else ch
            D.append(P)
        # edge colours outside the blade: keep the mean, not black
        m=D[5]>.02
        for i in range(3):D[i][~m]=float((D[i]*D[5]).sum()/max(D[5].sum(),1e-3))
        D=[np.asarray(Image.fromarray(P).rotate(-ang,resample=Image.BILINEAR)) for P in D];r=math.radians(ang);N=np.dstack([D[3]*math.cos(r)+D[4]*math.sin(r),-D[3]*math.sin(r)+D[4]*math.cos(r)])
        s.layer(np.dstack(D[:3]),np.clip(D[5],0,1),N,x-big,y-big)
    def twig(s,P,w0,w1,col):
        n=len(P);im=Image.new('L',(S,S));d=ImageDraw.Draw(im)
        for i in range(n-1):d.line([P[i],P[i+1]],fill=255,width=max(1,int(w0+(w1-w0)*i/n)));e=(w0+(w1-w0)*i/n)/2;d.ellipse([P[i][0]-e,P[i][1]-e,P[i][0]+e,P[i][1]+e],fill=255)
        A=nd.gaussian_filter(np.asarray(im).astype(np.float32)/255,.8);G=nd.gaussian_filter(np.asarray(im).astype(np.float32)/255,2.5);gx=nd.sobel(G,1);L=np.array(col,np.float32)*(1-.8*np.clip(gx,-1,1))[...,None]*(.85+.3*nd.gaussian_filter(s.r.random((S,S)),2)[...,None]);s.layer(L,A,np.dstack([-gx*2,0*gx]).astype(np.float32),0,0,.2)
    def path(s,x,y,a,ln,curl=0,wob=6,n=14):
        P=[(x,y,a)]
        for i in range(n):a+=curl/n+s.u(-wob,wob);r=math.radians(a);x+=math.sin(r)*ln/n;y-=math.cos(r)*ln/n;P.append((x,y,a))
        return P
    def save(s,name,mean):
        a=s.a;m=a>.5
        # same mean colour as the leaf picture it replaces: all tints in the game stay right
        lin=s.c**2.2;w=(lin*m[...,None]).sum((0,1))/m.sum();lin*=(np.array(mean)/w*.6+.4*np.mean(mean)/w.mean());k=nd.distance_transform_edt(~m,return_indices=True)[1];c=np.clip(lin,0,1)**(1/2.2);c=c[k[0],k[1]];n=s.n[k[0],k[1]]
        im=Image.fromarray((np.dstack([c,a])*255).astype(np.uint8),'RGBA')
        r=[Image.fromarray((np.clip(q,0,1)*255).astype(np.uint8)).resize((512,512),Image.LANCZOS) for q in(c[...,0],c[...,1],c[...,2],a)];Image.merge('RGBA',r).save(f'src/ext/tex/sp_{name}.webp',quality=84,alpha_quality=70,method=6,exact=True)
        l=np.maximum(1,np.hypot(n[...,0],n[...,1])/.85);N=np.dstack([n[...,0]/l*.5+.5,n[...,1]/l*.5+.5,np.ones((S,S))]);Image.fromarray((np.clip(N,0,1)*255).astype(np.uint8)).resize((512,512),Image.LANCZOS).save(f'src/ext/tex/sp_{name}_n.webp',quality=80,method=6);print(name,'cover %.2f'%m.mean())
def mean_of(f):
    a=np.asarray(Image.open(f).convert('RGBA')).astype(np.float32)/255;m=a[...,3]>.5;return ((a[...,:3]**2.2)*m[...,None]).sum((0,1))/m.sum()
OAK=mean_of('src/legacy/tex/oak_s.png');ASH=mean_of('src/legacy/tex/ash_s.png')
WOOD=(.36,.31,.25)
def branchy(s,leaves,nside,lnm,place,w=13,sp=(30,58),L1=(230,330),wood=WOOD):
    """main stem from the bottom middle, side twigs left and right, back to front"""
    M=s.path(S/2,S+6,s.u(-5,5),lnm,s.u(-16,16),4,20);T=[]
    for i in range(nside):
        f=.2+.72*i/max(1,nside-1);q=M[int(f*20)];sd=1 if i%2 else -1;T.append(s.path(q[0],q[1],q[2]+sd*s.u(*sp),s.u(*L1)*(1.05-.5*f),-sd*s.u(5,26),5,10))
    T.sort(key=lambda _:s.r.random());K=[(t,.72+.36*i/max(1,len(T)-1)) for i,t in enumerate(T)];K.insert(len(K)//2,(M,.95))
    for t,b in K:
        s.twig([(p[0],p[1]) for p in t],w if t is M else w*.45,w*.3,wood);place(s,t,b,t is M,leaves)
def ficus():
    s=Sp(5);L=cut('searsia_lucida/searsia_lucida_diff_1k.jpg','searsia_lucida/searsia_lucida_alpha_1k.jpg',(0,.05,.62,.42))
    def pl(s,t,b,main,L):
        n=len(t);ks=np.arange(6 if main else 1.5,n-.5,.62)
        for j,k in enumerate(ks):
            i=int(k);p=t[i];sd=1 if j%2 else -1;s.leaf(L[s.r.integers(len(L))],p[0],p[1],p[2]+sd*s.u(32,78),s.u(74,112)*(1-.25*k/n),s.u(.85,1.1),b*s.u(.82,1.15),(s.u(.92,1.06),1,s.u(.8,1)))
        p=t[-1];s.leaf(L[0],p[0],p[1],p[2],92,1,b*1.12)
    branchy(s,L,12,880,pl,13,(34,66),(300,420));s.save('fic',OAK)
def olive():
    s=Sp(11);L=cut('island_tree_01/island_tree_01_leaves_diff_1k.jpg','island_tree_01/island_tree_01_leaves_alpha_1k.jpg')
    def pl(s,t,b,main,L):
        n=len(t)
        for k in np.arange(4 if main else 1,n-.3,.5):
            p=t[int(k)]
            for sd in(-1,1):s.leaf(L[s.r.integers(len(L))],p[0],p[1],p[2]+sd*s.u(18,52),s.u(62,98),.5,b*s.u(.75,1.05),(1,1.08,1.35) if s.r.random()<.7 else (1.35,1.42,2.1))
        p=t[-1];s.leaf(L[0],p[0],p[1],p[2],80,.5,b)
    branchy(s,L,12,900,pl,10,(34,60),(300,420));s.save('olv',OAK)
def citrus():
    s=Sp(23);L=cut('island_tree_01/island_tree_01_leaves_diff_1k.jpg','island_tree_01/island_tree_01_leaves_alpha_1k.jpg');L=[L[i] for i in range(len(L))]
    def pl(s,t,b,main,L):
        n=len(t)
        for j,k in enumerate(np.arange(5 if main else 1.5,n-.4,.85)):p=t[int(k)];sd=1 if j%2 else -1;s.leaf(L[s.r.integers(len(L))],p[0],p[1],p[2]+sd*s.u(28,72),s.u(108,158),1.05,b*s.u(.8,1.1),(.72,1.05,.72))
        p=t[-1];s.leaf(L[1],p[0],p[1],p[2],140,1,b*1.1,(.8,1.08,.75))
    branchy(s,L,9,840,pl,12,(36,64),(280,380));s.save('cit',ASH)
def euc():
    s=Sp(31);L=cut('island_tree_01/island_tree_01_leaves_diff_1k.jpg','island_tree_01/island_tree_01_leaves_alpha_1k.jpg')
    def pl(s,t,b,main,L):
        n=len(t)
        for j,k in enumerate(np.arange(4 if main else 1,n-.4,.7)):p=t[int(k)];sd=1 if j%2 else -1;s.leaf(L[s.r.integers(len(L))],p[0],p[1],p[2]+sd*s.u(12,44),s.u(170,240),.42,b*s.u(.8,1.12),(.95,1.05,1.15))
    branchy(s,L,9,800,pl,10,(26,52),(250,350),(.45,.33,.25));s.save('euc',ASH)
def pine():
    s=Sp(41);M=s.path(S/2,S+6,0,820,6,3,20);T=[M]
    for i in range(9):f=.15+.8*i/8;q=M[int(f*20)];sd=1 if i%2 else -1;T.append(s.path(q[0],q[1],q[2]+sd*s.u(30,52),s.u(190,300)*(1.1-.5*f),-sd*15,4,10))
    for t in T:s.twig([(p[0],p[1]) for p in t],9 if t is M else 5,3,(.34,.27,.2))
    for lay in range(3):
        im=Image.new('L',(S,S));d=ImageDraw.Draw(im);sh=Image.new('L',(S,S));e=ImageDraw.Draw(sh)
        for t in T:
            for k in np.arange(3 if t is M else 1,len(t)-.02,.045):
                p=t[int(k)];q=t[min(len(t)-1,int(k)+1)];f=k-int(k);x,y=p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f;a=math.radians(p[2]+s.u(-62,62));ln=s.u(58,112);m=[(x,y),(x+math.sin(a)*ln*.55+s.u(-3,3),y-math.cos(a)*ln*.55),(x+math.sin(a+.12)*ln,y-math.cos(a+.12)*ln)];d.line(m,fill=255,width=3);e.line(m,fill=int(s.u(90,255)),width=4)
        A=nd.gaussian_filter(np.asarray(im).astype(np.float32)/255,.7);B=np.asarray(sh).astype(np.float32)/255;gx=s.u(-.3,.3)+nd.gaussian_filter(s.r.normal(0,14,(S,S)),14);s.layer(np.dstack([.30*B+.08,.40*B+.1,.2*B+.05])*(.65+.2*lay),A,np.dstack([gx,gx*0+.2]).astype(np.float32),0,0,.5)
    s.save('pin',ASH)
def jac():
    c=rgb('jacaranda_tree/jacaranda_tree_leaves_diff_1k.jpg');a=rgb('jacaranda_tree/jacaranda_tree_leaves_alpha_1k.jpg')[...,0];n=rgb('jacaranda_tree/jacaranda_tree_leaves_nor_gl_1k.jpg');s=Sp(7)
    F=[((.16,.02,1,.48),90,(.0,.45)),((.0,.32,.43,.7),90,(0,.48)),((.24,.58,1,1),-90,(1,.55))];C=[]
    for(x0,y0,x1,y1),rot,_ in F:
        q=(slice(int(y0*1024),int(y1*1024)),slice(int(x0*1024),int(x1*1024)));A=a[q];l,k=nd.label(nd.binary_dilation(A>.4,iterations=5));z=np.bincount(l.ravel());z[0]=0;A=A*(l==z.argmax());I=nd.distance_transform_edt(A<.5,return_indices=True)[1];col=c[q][I[0],I[1]];C.append(Image.fromarray((np.dstack([col,A])*255).astype(np.uint8),'RGBA').rotate(rot,expand=True))
    # whole fronds on a stalk, the longest behind
    M=s.path(S/2,S+6,0,430,0,3,10);s.twig([(p[0],p[1]) for p in M],14,8,WOOD);p=M[-1];q0=M[4]
    for i,(an,ln,b,src) in enumerate([(-62,560,.74,q0),(60,560,.78,q0),(-36,640,.86,p),(38,640,.9,p),(-82,470,.96,p),(80,480,.96,p),(2,640,1.08,p)]):s.leaf(C[i%3],src[0],src[1],an,ln,1.0,b)
    s.save('jac',ASH)
D=dict(fic=ficus,olv=olive,cit=citrus,euc=euc,pin=pine,jac=jac)
if __name__=="__main__":
    for k in(sys.argv[1:] or D):D[k]()
