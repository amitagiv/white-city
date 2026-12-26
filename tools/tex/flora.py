#!/usr/bin/env python3
"""v180: the picture atlas of the garden plants (src/flora.js). 4 x 4 cells: 8 leaf sprigs grown from single scanned leaves (Poly Haven CC0: shrub_01, shrub_02,
shrub_04, periwinkle_plant, pachira_aquatica_01, celandine_01, flower_gazania, flower_ursinia; raw in data/raw/ph7) with the grower of sprigs.py, 8 cells of flowers drawn
petal by petal (white ones take the colour of their plant in the game).   python3 tools/tex/flora.py [cells] [--sheet out.jpg]
-> www/tex/ey/flora_c.webp + flora_n.webp (2048, colour+alpha / normal) and flora_c1.webp (1024, phones)."""
import sys,os,math,numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
sys.path.insert(0,os.path.dirname(__file__));import sprigs as G
from sprigs import Sp,cut,rgb,branchy,S
P='../ph7/';G.R='data/raw/ph5/'
CACHE='/tmp/flora_cells';os.makedirs(CACHE,exist_ok=True)
def L_(d,box=None,mn=1500,a='alpha'):return cut(f'{P}{d}/{d}_diff_1k.jpg',f'{P}{d}/{d}_{a}_1k.jpg',box,mn)
def green(L,hue=.5):# drop yellow, brown and sick leaves
    o=[]
    for q in L:
        a=np.asarray(q).astype(np.float32);m=a[...,3]>128;c=a[m][:,:3].mean(0)
        if c[1]>c[0]*1.02 and c[1]>c[2]*1.1:o.append(q)
    return o or L
# ---- petals: a picture of one petal, stalk end down
def petal(w,h,wide=.62,point=0,c0=(1,1,1),c1=(1,1,1),vein=.08,ruf=.0,notch=0,seed=1,cen=None):
    r=np.random.default_rng(seed);W,H=int(w),int(h);v,u=np.mgrid[0:H,0:W].astype(np.float32);v=1-v/(H-1);u=u/(W-1)*2-1
    x=np.clip(v,0,1);pr=np.sin(np.pi*np.clip(x,1e-4,1)**(1.1+1.1*wide))**(.62+.5*point);pr=np.where(x>.0,pr,0)*(.96+ruf*np.sin(v*23+seed)+ruf*.6*np.sin(v*41+seed*2));pr=np.maximum(pr,.10*(x<.3))
    d=pr-abs(u);top=1-notch*np.exp(-(u/.16)**2)+ruf*.35*np.sin(u*13+seed);A=np.clip(d*W/2/1.5,0,1)*np.clip((top-v)*H/1.5,0,1)
    ve=np.zeros_like(u)
    for k in range(-5,6):ve+=np.exp(-((u/np.maximum(pr,.05)*5.3-k+.25*np.sin(v*7+k))/.16)**2)*(1-.5*abs(k)/5)
    t=np.clip(v,0,1)[...,None]**.9;C=np.array(c0,np.float32)*(1-t)+np.array(c1,np.float32)*t;C=C*(1-vein*ve[...,None]*(1-.55*v[...,None]))*(.9+.13*np.clip(1-abs(u),0,1)[...,None])*(1+.05*nd.gaussian_filter(r.normal(0,3,(H,W)),3)[...,None])
    return Image.fromarray((np.dstack([np.clip(C,0,1),A])*255).astype(np.uint8),'RGBA')
def crop(s,pad=4):
    a=s.a>.05;y,x=np.nonzero(a);q=np.dstack([np.clip(s.c,0,1),s.a]);k=nd.distance_transform_edt(s.a<.5,return_indices=True)[1];q[...,:3]=q[...,:3][k[0],k[1]]
    return Image.fromarray((q[max(0,y.min()-pad):y.max()+pad,max(0,x.min()-pad):x.max()+pad]*255).astype(np.uint8),'RGBA')
def bloom(seed,n=5,L=300,W=250,rings=1,cen=(.95,.85,.3),cr=26,**k):
    """a flower seen from the front, made of petals"""
    s=Sp(seed)
    for g in range(rings):
        f=1-.24*g;b=.9+.1*g/max(1,rings-1)
        for i in range(n):s.leaf(petal(W*f,L*f,seed=seed*9+i+g*31,**k),S/2,S/2,360/n*i+g*180/n+s.u(-7,7)*1.2,L*f*s.u(.92,1.06),1,b*s.u(.94,1.03))
    if cr:
        yy,xx=np.mgrid[0:S,0:S];d=np.hypot(xx-S/2,yy-S/2)+nd.gaussian_filter(s.r.normal(0,30,(S,S)),3);A=np.clip((cr-d)/2,0,1).astype(np.float32);sp=1+.35*nd.gaussian_filter(s.r.normal(0,3,(S,S)),1.6);s.layer(np.array(cen,np.float32)*np.clip(sp,.4,1.5)[...,None].astype(np.float32),A,np.dstack([0*A,0*A]),0,0,.35)
    return crop(s)
def put(s,q,x,y,size,ang=0,sq=1,br=1,tint=(1,1,1)):
    """a flower sprite with its middle at x,y"""
    r=math.radians(ang);h=size;s.leaf(q,x-math.sin(r)*h/2,y+math.cos(r)*h/2,ang,h,sq,br,tint)
def stems(s,x,y,col=(.25,.36,.12),x0=S/2,y0=S+6,w=9):s.twig([(x0+(x-x0)*t**1.6,y0+(y-y0)*t) for t in np.linspace(0,1,14)],w,w*.6,col)
def lin(s,mean):# linear mean colour of the cell
    m=s.a>.5;l=np.clip(s.c,0,1)**2.2;w=(l*m[...,None]).sum((0,1))/m.sum();q=np.array(mean)/w;s.c=np.clip(l*(q*.65+.35*np.dot(q,[.3,.6,.1])),0,1)**(1/2.2)
D={}
def cell(i):
    def f(g):D[i]=g;return g
    return f
@cell(0)
def oleander():
    s=Sp(101);L=[q for q in L_('shrub_02',(.15,0,1,1)) if np.asarray(q)[...,1][np.asarray(q)[...,3]>128].mean()>np.asarray(q)[...,0][np.asarray(q)[...,3]>128].mean()*1.02]
    def pl(s,t,b,main,L):
        n=len(t)
        for k in np.arange(4 if main else 1.4,n-.3,1.0):
            p=t[int(k)];o=s.u(0,30)
            for sd in(-1,1):s.leaf(L[s.r.integers(len(L))],p[0],p[1],p[2]+sd*s.u(20,52),s.u(230,320)*(1-.3*k/n),.95,b*s.u(.78,1.12),(.86,1.05,.8))
        p=t[-1]
        for a in(-24,18,0):s.leaf(L[s.r.integers(len(L))],p[0],p[1],p[2]+a,s.u(170,220),.8,b*1.12,(.95,1.1,.8))
    branchy(s,L,7,760,pl,13,(20,40),(260,360),(.42,.40,.24));lin(s,(.075,.135,.048));return s
@cell(1)
def hibiscus():
    s=Sp(111);L=green(L_('shrub_01',(0,0,1,.8)))
    def pl(s,t,b,main,L):
        n=len(t)
        for j,k in enumerate(np.arange(4 if main else 1.6,n-.3,1.0)):p=t[int(k)];sd=1 if j%2 else -1;s.leaf(L[s.r.integers(len(L))],p[0],p[1],p[2]+sd*s.u(34,76),s.u(170,255),.86,b*s.u(.75,1.1),(.62,.92,.62))
        p=t[-1];s.leaf(L[0],p[0],p[1],p[2],170,.85,b*1.15,(.75,1.02,.6))
    branchy(s,L,9,800,pl,13,(34,64),(270,370));lin(s,(.058,.115,.030));return s
@cell(2)
def glossy():
    s=Sp(121);L=[q for q in L_('periwinkle_plant',None,1500,'opacity') if np.asarray(q)[...,1][np.asarray(q)[...,3]>128].mean()>1.25*np.asarray(q)[...,0][np.asarray(q)[...,3]>128].mean()]
    def pl(s,t,b,main,L):
        n=len(t)
        for k in np.arange(3 if main else 1,n-.3,.62):
            p=t[int(k)]
            for sd in(-1,1):s.leaf(L[s.r.integers(len(L))],p[0],p[1],p[2]+sd*s.u(30,72),s.u(88,138)*(1-.2*k/n),.95,b*s.u(.75,1.15),(.85,1,.75))
        p=t[-1]
        for a in(-30,28,0):s.leaf(L[s.r.integers(len(L))],p[0],p[1],p[2]+a,88,.9,b*1.25,(1.1,1.12,.6))
    branchy(s,L,12,880,pl,12,(30,60),(290,390));lin(s,(.052,.100,.034));return s
@cell(3)
def lantana():
    s=Sp(131);L=green(L_('shrub_01',(0,0,1,.8)));N=green(L_('nettle_plant',(0,0,1,1),2500))
    def pl(s,t,b,main,L):
        n=len(t)
        for k in np.arange(3 if main else 1,n-.3,.8):
            p=t[int(k)]
            for sd in(-1,1):s.leaf(L[s.r.integers(len(L))],p[0],p[1],p[2]+sd*s.u(38,80),s.u(100,155)*(1-.2*k/n),.9,b*s.u(.72,1.12),(.8,.98,.72))
        p=t[-1]
        for a in(-34,30):s.leaf(L[s.r.integers(len(L))],p[0],p[1],p[2]+a,80,.9,b*1.2,(.95,1.05,.7))
    branchy(s,L,12,870,pl,11,(32,64),(290,390),(.40,.37,.24));lin(s,(.075,.125,.036));return s
@cell(4)
def sage():
    s=Sp(141);L=[q for q in L_('shrub_04',(0,0,.68,1),900) if np.asarray(q)[...,1][np.asarray(q)[...,3]>128].mean()>np.asarray(q)[...,0][np.asarray(q)[...,3]>128].mean()*1.01]
    def pl(s,t,b,main,L):
        n=len(t)
        for k in np.arange(3 if main else .8,n-.3,.55):
            p=t[int(k)]
            for sd in(-1,1):s.leaf(L[s.r.integers(len(L))],p[0],p[1],p[2]+sd*s.u(24,66),s.u(68,108)*(1-.25*k/n),.72,b*s.u(.75,1.15),(.95,1,.92))
        p=t[-1]
        for a in(-25,25,0):s.leaf(L[s.r.integers(len(L))],p[0],p[1],p[2]+a,66,.7,b*1.15)
    branchy(s,L,13,900,pl,9,(22,50),(290,400),(.55,.52,.42));lin(s,(.135,.165,.098));return s
@cell(5)
def needles():
    s=Sp(151);T=[]
    for i in range(15):x=S*.5+(i-7)*21+s.u(-10,10);T.append(s.path(x,S+6,(i-7)*3.4+s.u(-5,5),s.u(620,930)*(1-.028*abs(i-7)),s.u(-12,12),4,24))
    s.r.shuffle(T)
    for j,t in enumerate(T):
        s.twig([(p[0],p[1]) for p in t],8,3,(.42,.38,.27));im=Image.new('L',(S,S));d=ImageDraw.Draw(im);sh=Image.new('L',(S,S));e=ImageDraw.Draw(sh)
        for k in np.arange(2,len(t)-.02,.13):
            p=t[int(k)];q=t[min(len(t)-1,int(k)+1)];f=k-int(k);x,y=p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f
            for sd in(-1,1):a=math.radians(p[2]+sd*s.u(22,58));ln=s.u(34,58)*(1-.35*k/len(t));m=[(x,y),(x+math.sin(a)*ln,y-math.cos(a)*ln)];d.line(m,fill=255,width=6);e.line(m,fill=int(s.u(80,255)),width=7)
        A=nd.gaussian_filter(np.asarray(im).astype(np.float32)/255,.8);B=np.asarray(sh).astype(np.float32)/255;gx=s.u(-.3,.3)+nd.gaussian_filter(s.r.normal(0,16,(S,S)),10);s.layer(np.dstack([.32*B+.14,.40*B+.17,.27*B+.13])*(.7+.4*j/14),A,np.dstack([gx,gx*0+.15]).astype(np.float32),0,0,.45)
    lin(s,(.105,.145,.080));return s
@cell(6)
def schefflera():
    s=Sp(161);d='pachira_aquatica_01';c=rgb(f'{P}{d}/{d}_leaves_diff_1k.jpg');a=rgb(f'{P}{d}/{d}_leaves_alpha_1k.jpg')[...,0];l,n=nd.label(nd.binary_dilation(a>.5,iterations=3));F=[]
    for i,o in enumerate(nd.find_objects(l)):
        m=(l[o]==i+1)&(a[o]>.4)
        if m.sum()<30000:continue
        k=nd.distance_transform_edt(~m,return_indices=True)[1];F.append(Image.fromarray((np.dstack([c[o][k[0],k[1]],nd.gaussian_filter(m.astype(np.float32),.7)])*255).astype(np.uint8),'RGBA'))
    F=[f for f in F if f.size[0]/f.size[1]<1.6][:4]
    for i,(x,y,z,an) in enumerate([(.5,.93,400,0),(.24,.72,430,-28),(.77,.70,430,30),(.5,.6,450,4),(.22,.40,430,-22),(.79,.40,420,26),(.5,.27,470,-3)]):
        X,Y=x*S,y*S;s.twig([(S/2+(X-S/2)*t**1.5,S+(Y-S)*t) for t in np.linspace(0,1,10)],10,7,(.40,.48,.22));put(s,F[i%len(F)],X,Y,z,an+s.u(-9,9),1,.72+.075*i)
    lin(s,(.050,.110,.030));return s
@cell(7)
def geranium():
    s=Sp(171);d='celandine_01';c=rgb(f'{P}{d}/{d}_diff_1k.jpg');a=rgb(f'{P}{d}/{d}_alpha_1k.jpg')[...,0];F=[]
    for x0,y0,x1,y1 in((.03,.0,.235,.235),(.435,.035,.59,.235),(.77,.12,.95,.305),(.565,.295,.71,.44)):
        o=(slice(int(y0*1024),int(y1*1024)),slice(int(x0*1024),int(x1*1024)));m=a[o]>.5;m=nd.binary_opening(m,iterations=9);l,n=nd.label(m);z=np.bincount(l.ravel());z[0]=0;m=nd.binary_dilation(l==z.argmax(),iterations=3)&(a[o]>.4);k=nd.distance_transform_edt(~m,return_indices=True)[1];F.append(Image.fromarray((np.dstack([c[o][k[0],k[1]],nd.gaussian_filter(m.astype(np.float32),.8)])*255).astype(np.uint8),'RGBA'))
    Q=[(s.u(.13,.87),s.u(.12,.9)) for _ in range(46)];Q.sort(key=lambda q:-q[1])
    for i,(x,y) in enumerate(Q):
        if abs(x-.5)>.42-.25*max(0,y-.6):continue
        X,Y=x*S,y*S;s.twig([(S/2+(X-S/2)*t,S+(Y-S)*t**.8) for t in np.linspace(0,1,8)],5,4,(.42,.46,.24));put(s,F[s.r.integers(len(F))],X,Y,s.u(135,215),s.u(-70,70),s.u(.6,1.05),.62+.45*i/46)
    lin(s,(.072,.140,.036));return s
def umbel(seed,F,n,spread,size,cy=.36,leafy=False,stem=(.30,.38,.16)):
    s=Sp(seed);Q=[]
    for i in range(n):r=spread*math.sqrt((i+.5)/n);a=i*2.39996;Q.append((math.cos(a)*r,math.sin(a)*r*.8,r/spread))
    Q.sort(key=lambda q:-q[2]);s.twig([(S/2+math.sin(t*3)*8,S-(S-S*cy)*t) for t in np.linspace(0,1,12)],12,9,stem)
    for x,y,r in Q:s.twig([(S/2+x*t,S*cy+30*(1-t)+y*t) for t in np.linspace(0,1,6)],6,4,stem)
    for x,y,r in Q:a=math.degrees(math.atan2(x,-y));put(s,F[s.r.integers(len(F))],S/2+x,S*cy+y,size*s.u(.85,1.1),a,1-.38*r,1-.16*r+s.u(-.05,.05))
    return s
@cell(8)
def five():
    F=[bloom(201+i,5,300,265,wide=.95,c0=(.80,.74,.74),c1=(1,1,1),vein=.05,cen=(.93,.88,.62),cr=24) for i in range(4)];s=umbel(200,F,19,360,265,.43);return s
@cell(9)
def lantana_heads():
    s=Sp(211);mk=lambda i,c:bloom(220+i,5,270,250,wide=.9,c0=tuple(v*.85 for v in c),c1=c,vein=.03,cen=(.85,.42,.05),cr=34);Y=[mk(i,(1,.80,.16)) for i in range(2)];O=[mk(i+4,(.98,.48,.10)) for i in range(2)];R_=[mk(i+8,(.90,.26,.16)) for i in range(2)]
    for cx,cy,z in((.27,.58,.8),(.73,.50,.86),(.48,.24,1.)):
        X,Y0=cx*S,cy*S;s.twig([(S/2+(X-S/2)*t**1.4,S+(Y0-S)*t) for t in np.linspace(0,1,12)],8,7,(.34,.40,.18));Q=[]
        for i in range(30):r=205*z*math.sqrt((i+.5)/30);a=i*2.39996;Q.append((math.cos(a)*r,math.sin(a)*r*.82,r/(205*z)))
        Q.sort(key=lambda q:-q[2])
        for x,y,r in Q:T=R_ if r>.8 else O if r>.55 else Y;put(s,T[s.r.integers(2)],X+x,Y0+y,92*z*s.u(.9,1.1),math.degrees(math.atan2(x,-y)),1-.4*r*r,1.02-.2*r)
    return s
@cell(10)
def hibiscus_flower():
    s=Sp(231)
    for i in range(5):s.leaf(petal(420,470,wide=.98,c0=(.42,.30,.30),c1=(1,1,1),vein=.12,ruf=.035,seed=i+3),S/2,S*.52,72*i+8+s.u(-6,6),s.u(440,470),1.32,.86+.035*i)
    C=[(S/2,S*.52)]+[(S/2+20*k+k*k*2.2,S*.52-24*k-k*k*1.0) for k in range(1,10)];s.twig(C,20,11,(1,.86,.72))
    for i in range(46):k=s.u(4,9);x=S/2+20*k+k*k*2.2+s.u(-34,34);y=S*.52-24*k-k*k+s.u(-34,34);s.twig([(x,y),(x+2,y+2)],11,9,(1,.88,.35))
    return s
@cell(11)
def rose():
    s=Sp(241);s.twig([(S/2,S-(S*.52)*t) for t in np.linspace(0,1,8)],16,13,(.28,.36,.15))
    for g,(n,L,W,b,o) in enumerate([(6,430,440,.80,0),(6,370,390,.86,30),(5,300,330,.92,10),(5,235,270,.90,40),(4,170,210,.84,0),(3,115,150,.74,25),(3,70,100,.62,60)]):
        for i in range(n):s.leaf(petal(W,L,wide=1.,c0=(.55,.48,.48),c1=(1,1,1),vein=.03,ruf=.02,seed=g*7+i),S/2+s.u(-16,16),S*.47+s.u(-16,16),360/n*i+o+s.u(-24,24),L*s.u(.84,1.08),s.u(.95,1.2),b*s.u(.88,1.08))
        s.c*=np.array(1.0,np.float32)
    return s
@cell(12)
def bougainvillea():
    s=Sp(251);B=[petal(250,300,wide=.72,point=.5,c0=(.80,.76,.78),c1=(1,1,1),vein=.16,ruf=.015,seed=i) for i in range(5)];F=bloom(260,5,240,150,wide=.7,c0=(1,.97,.85),c1=(1,1,.95),vein=0,cen=(.9,.85,.5),cr=30);M=s.path(S/2,S+6,0,800,14,5,20);s.twig([(p[0],p[1]) for p in M],10,5,(.42,.33,.24));Q=[]
    for i in range(30):k=3+16.6*i/30;p=M[int(k)];a=math.radians(p[2]+(90 if i%2 else -90)*s.u(.5,1.1));r=s.u(20,250)*(1.1-.5*k/20);Q.append((p[0]+math.sin(a)*r,p[1]-math.cos(a)*r))
    s.r.shuffle(Q)
    for i,(x,y) in enumerate(Q):
        a0=s.u(0,120);z=s.u(115,160);b=.72+.3*i/30
        for j in range(3):s.leaf(B[s.r.integers(5)],x,y,a0+120*j+s.u(-14,14),z*s.u(.9,1.1),s.u(.75,1),b*s.u(.93,1.05))
        put(s,F,x,y,z*.42,a0,1,1)
    return s
@cell(13)
def lavender():
    s=Sp(261);n=9
    for i in range(n):
        x0=S*.5+(i-(n-1)/2)*26;t=s.path(x0,S+6,(i-(n-1)/2)*4.2+s.u(-3,3),s.u(700,900),s.u(-8,8),2,30);s.twig([(p[0],p[1]) for p in t],7,5,(.42,.48,.30))
        for k in np.arange(17.5,30,.62):
            p=t[min(29,int(k))];w=1-.55*(k-17)/13
            for a in np.linspace(-78,78,5):
                if s.r.random()<.12:continue
                b=s.u(.75,1.15);c=(.50*b,.36*b,.80*b) if s.r.random()<.7 else (.33*b,.24*b,.50*b);s.leaf(petal(40,60,wide=.7,c0=tuple(v*.6 for v in c),c1=c,vein=0,seed=int(k*7+a)),p[0],p[1],p[2]+a*.85+s.u(-10,10),s.u(38,52)*w,1,1)
    return s
def scan(d,box,al='alpha',f=None):
    c=rgb(f'{P}{d}/{d}_diff_1k.jpg');a=rgb(f'{P}{d}/{d}_{al}_1k.jpg')[...,0];o=(slice(int(box[1]*1024),int(box[3]*1024)),slice(int(box[0]*1024),int(box[2]*1024)));m=a[o]>.5;l,n=nd.label(m);z=np.bincount(l.ravel());z[0]=0;m=l==z.argmax();y,x=np.nonzero(m);q=(slice(y.min(),y.max()+1),slice(x.min(),x.max()+1));m=m[q];k=nd.distance_transform_edt(~m,return_indices=True)[1];col=c[o][q][k[0],k[1]]
    if f:col=f(col)
    return Image.fromarray((np.dstack([np.clip(col,0,1),nd.gaussian_filter(m.astype(np.float32),.6)])*255).astype(np.uint8),'RGBA')
@cell(14)
def daisies():
    s=Sp(271);gz=scan('flower_gazania',(.0,.64,.34,1.));wh=lambda c:np.where((c[...,:1]-c[...,2:]>.35)&(c[...,:1]>.55),np.clip(c.max(-1,keepdims=True)*np.array([1.02,1.02,.99])+.03,0,1),c*np.array([1.5,1.35,.6]));dz=scan('flower_ursinia',(.45,.2,.78,.5),f=wh)
    pw=scan('periwinkle_plant',(.27,.2,.53,.5),'opacity');vi=lambda c:np.dstack([c[...,0]*.50,c[...,1]*.55,np.clip(c[...,2]*1.12,0,1)]);pv=scan('periwinkle_plant',(.27,.2,.53,.5),'opacity',vi)
    for q,x,y in((gz,.25,.25),(dz,.75,.25),(pw,.25,.75),(pv,.75,.75)):put(s,q,x*S,y*S,S*.44,0)
    return s
@cell(15)
def skins():
    s=Sp(281);r=s.r;h=S//2;yy,xx=np.mgrid[0:S,0:h]
    st=nd.gaussian_filter(r.normal(0,1,(S,h)),(60,1.6))*9+nd.gaussian_filter(r.normal(0,1,(S,h)),(90,6))*22;bl=nd.gaussian_filter(r.normal(0,1,(S,h)),14)*9;L=np.clip(.82+.10*np.clip(st,-1.5,1.5)+.05*bl,.4,1);s.c[:,:h]=np.dstack([L,L,L]);gx=nd.sobel(nd.gaussian_filter(L,1.2),1);s.n[:,:h,0]=np.clip(-gx*1.6,-.6,.6)
    B=.80+.05*nd.gaussian_filter(r.normal(0,1,(S,h)),20)*16+.05*nd.gaussian_filter(r.normal(0,1,(S,h)),3)*5;C=np.dstack([B,B,B]);j=0
    for y in range(-30,S+40,86):
        j+=1
        for x in range(-30+(j%2)*43,h+40,86):
            d=np.hypot(xx-x-r.uniform(-7,7),yy-y-r.uniform(-7,7));k=np.exp(-(d/8)**2)[...,None];C=C*(1-.3*np.exp(-(d/20)**2))[...,None];C=C*(1-k)+k*np.array([1,.86,.55])
    s.c[:,h:]=np.clip(C,0,1);s.a[:]=1;return s
def main():
    A=sys.argv[1:];sh=None
    if '--sheet' in A:i=A.index('--sheet');sh=A[i+1];del A[i:i+2]
    for i in([int(a) for a in A] or sorted(D)):
        s=D[i]();m=s.a>.5;k=nd.distance_transform_edt(~m,return_indices=True)[1];np.savez_compressed(f'{CACHE}/{i}.npz',c=(np.clip(s.c[k[0],k[1]],0,1)*255).astype(np.uint8),a=(s.a*255).astype(np.uint8),n=np.clip(s.n[k[0],k[1]]*127+128,0,255).astype(np.uint8));print(i,D[i].__name__,'cover %.2f'%m.mean(),flush=True)
    if not all(os.path.exists(f'{CACHE}/{i}.npz') for i in range(16)):return
    C=np.zeros((2048,2048,4),np.uint8);N=np.zeros((2048,2048,3),np.uint8);N[...,2]=255
    for i in range(16):
        z=np.load(f'{CACHE}/{i}.npz');y,x=i//4*512,i%4*512;e=0 if i==15 else 8;R=lambda a:np.asarray(Image.fromarray(a).resize((512-2*e,512-2*e),Image.LANCZOS))
        c=np.dstack([R(z['c'][...,q]) for q in range(3)]);a=R(z['a']);n=np.dstack([R(z['n'][...,q]) for q in range(2)])
        c=np.pad(c,((e,e),(e,e),(0,0)),'edge');a=np.pad(a,e);n=np.pad(n,((e,e),(e,e),(0,0)),'edge')
        if i!=15:a[-e:]=a[-e-1]# the stalk reaches the edge
        C[y:y+512,x:x+512,:3]=c;C[y:y+512,x:x+512,3]=a;N[y:y+512,x:x+512,:2]=n
    I=Image.fromarray(C,'RGBA');O='www/tex/ey/flora_';I.save(O+'c.webp',quality=84,alpha_quality=75,method=6,exact=True);I.resize((1024,1024),Image.LANCZOS).save(O+'c1.webp',quality=84,alpha_quality=75,method=6,exact=True);Image.fromarray(N).save(O+'n.webp',quality=78,method=6)
    for f in('c','c1','n'):print(f,os.path.getsize(O+f+'.webp')//1024,'KB')
    if sh:b=Image.new('RGB',I.size,(120,125,140));b.paste(I,(0,0),I);b.resize((1600,1600),Image.LANCZOS).save(sh,quality=88)
main()
