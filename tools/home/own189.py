#!/usr/bin/env python3
"""v189: surfaces of the homes drawn in code (own work, no photos), measured by eye against the walk video of אירוס הארגמן 8.
   python3 tools/home/own189.py [names] -> www/tex/home/<name>_{d,n}.webp   (d: colour, neutral ones have mean .80 so any colour can be multiplied; n: GL normal, z in blue)
   wood  walnut / oak veneer, .9 m, grain runs up       cord  wide corduroy, .16 m      crum  crumpled cotton, .9 m      plas  rolled wall paint, 1.5 m
   gres  cloudy concrete-look porcelain, 3 m             weav  basket weave, .2 m        pile  short rug pile, .3 m       leat  grained leather, .3 m"""
import os,sys,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G,map_coordinates
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../www/tex/home/')
def noise(n,scale,seed,ax=1.0,oct=1,gain=.5):
    """periodic gaussian noise, scale = feature size in px (rows, cols stretched by ax along rows)"""
    r=np.random.default_rng(seed);out=np.zeros((n,n))
    for o in range(oct):
        a=G(r.standard_normal((n,n)),(scale*ax/2**o,scale/2**o),mode='wrap');out+=a/(a.std()+1e-9)*gain**o
    return out/out.std()
def nor(h,mpp,k=1.):
    """h in metres, mpp metres a pixel"""
    dy=(np.roll(h,-1,0)-np.roll(h,1,0))/(2*mpp)*k;dx=(np.roll(h,-1,1)-np.roll(h,1,1))/(2*mpp)*k
    n=np.stack([-dx,dy,np.ones_like(h)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True);return ((n*.5+.5)*255).round().astype(np.uint8)
def warp(a,dx,dy):
    n=a.shape[0];y,x=np.mgrid[0:n,0:n];return map_coordinates(a,[(y+dy)%n,(x+dx)%n],order=1,mode='grid-wrap')
def save(k,d,n=None,neutral=True,q=82,nq=80,npx=None):
    if d.ndim==2:d=np.repeat(d[...,None],3,-1)
    if neutral:d=d/d.mean()*.8
    Image.fromarray((np.clip(d,0,1)*255).round().astype(np.uint8)).save(O+k+'_d.webp',quality=q,method=5);s=[os.path.getsize(O+k+'_d.webp')//1024]
    if n is not None:
        i=Image.fromarray(n);i=i.resize((npx,npx),Image.LANCZOS) if npx else i;i.save(O+k+'_n.webp',quality=nq,method=5);s.append(os.path.getsize(O+k+'_n.webp')//1024)
    print(k,d.shape,'std %.3f'%d.std(),s,'KB')
def wood():
    n=1024;y,x=np.mgrid[0:n,0:n]/n
    # leaves of veneer 1/5 wide, every second one mirrored (book matched), each with a cathedral in its middle
    W=5;d=np.zeros((n,n));wob=noise(n,60,1,6)*.010+noise(n,18,2,9)*.0035
    for i in range(W+1):
        r=np.random.default_rng(40+i%W);u=((x*W-i+.5)%W)-.5;m=(np.abs(u)<=.5);uu=u+wob*W;c=r.uniform(-.16,.16)
        ph=np.sin((y+r.uniform())*2*np.pi)*.5+np.sin((y*2+r.uniform())*2*np.pi)*.22
        t=np.hypot((uu-c)*1.0,.09+.05*ph)*r.uniform(24,34)+ph*1.2;d[m]=t[m]
    s=d+noise(n,30,3,8)*.28;f=s%1.;ring=np.where(f<.72,f/.72,1-(f-.72)/.28)**1.6      # slow spring wood, sharp dark late wood
    fine=noise(n,1.1,4,22);mid=noise(n,5,5,26)
    r=np.random.default_rng(6);p=(r.random((n,n))>.9965).astype(float);p=G(p,(9,.55),mode='wrap');p=np.clip(p/p.max()*2.4,0,1)*(.45+.55*ring)      # pores: short dark dashes in the late wood
    tone=np.zeros((n,n));
    for i in range(W+1):
        m=np.abs(((x*W-i+.5)%W)-.5)<=.5;tone[m]=np.random.default_rng(90+i%W).uniform(-.045,.045)
    v=.86-.135*ring+.022*fine+.03*mid-.30*p+tone+noise(n,120,7,2)*.018
    col=v[...,None]*(1+np.array([.03,0,-.035])*(1-v[...,None]*1.1)*2)
    save('wood',col,nor(-.00016*p-.00003*ring+.000012*fine,.9/n),q=84,npx=1024)
def cord():
    n=512;y,x=np.mgrid[0:n,0:n]/n;R=14;w=noise(n,40,1,2)*.05;u=(x*R+w)%1.;rib=np.sqrt(np.clip(1-(2*u-1)**2/.86,0,1))        # 14 ribs in .16 m
    f=noise(n,1.0,2,1.6);lay=noise(n,30,3,1.4,3,.6);b=noise(n,5,4,.5)
    h=rib*.0022*(1+.05*b)+f*.00005
    v=.42+.50*rib**.8+f*.03*(.4+rib)+lay*.014+b*.02
    save('cord',v,nor(h,.16/n,.9))
def fold(n,seed,num,lo,hi,sh=.35):
    """folds of cloth: bent strokes, steep on one side, tapered at both ends, on a periodic plane"""
    r=np.random.default_rng(seed);H=np.zeros((n,n));y,x=np.mgrid[0:n,0:n].astype(float)
    wx,wy=noise(n,90,seed+1)*16,noise(n,90,seed+2)*16
    AN=noise(n,150,77)
    for k in range(num):
        cx,cy=r.uniform(0,n,2);a=1.7*np.tanh(AN[int(cy),int(cx)])+r.uniform(-.35,.35);L=r.uniform(.16,.44)*n;w=r.uniform(lo,hi)
        dx=(x+wx-cx+n/2)%n-n/2;dy=(y+wy-cy+n/2)%n-n/2;t=(dx*np.cos(a)+dy*np.sin(a))/L;s=-dx*np.sin(a)+dy*np.cos(a)+(t*t-.3)*r.uniform(-.25,.25)*L
        env=np.clip(1-t*t,0,1)**1.5;ww=w*(1+np.tanh(s/w*2)*r.uniform(-.55,.55));H+=env*np.exp(-(s/ww)**2)*w*r.uniform(.5,1.)
    return H
def crum():
    n=1024;h=fold(n,11,52,12,30)+fold(n,31,34,5,11)*.7+G(noise(n,46,5),2,mode='wrap')*4;h=G(h,1.1,mode='wrap');low=G(h,34,mode='wrap')
    y,x=np.mgrid[0:n,0:n];wv=(np.sin(x*2*np.pi/4)*np.sin(y*2*np.pi/4))*.05
    sl=G((np.roll(h,-3,0)-np.roll(h,3,0))*.8+(np.roll(h,3,1)-np.roll(h,-3,1))*.6,1.5,mode='wrap');ao=np.clip((h-low)/22,-1,.45);v=.80+.05*ao+.085*np.tanh(sl/5.)+noise(n,.8,8)*.012+noise(n,60,9)*.012
    save('crum',v,nor((h+wv)*.9/n*.42,.9/n),q=80)
def plas():
    n=1024;a=noise(n,3.2,1,1,3,.6);b=noise(n,9,2,2.2);h=(np.clip(a,-1.2,2.2)*.8+b*.35)*.00007                # nap of the roller
    r=np.random.default_rng(3);sc=np.zeros((n,n))
    for k in range(26):                                                                                                   # a few faint scuffs and filled spots
        cx,cy=r.integers(0,n,2);l=r.integers(8,60);t=r.uniform(-.5,.5)
        for j in range(l):sc[int(cy+j*t)%n,(cx+j)%n]+=r.uniform(-1,1)*np.sin(np.pi*j/l)
    sc=G(sc,.9,mode='wrap');v=.80+a*.0065+noise(n,150,4,1.6)*.0075+noise(n,40,5,3)*.004+sc*.03
    save('plas',v,nor(h,1.5/n),nq=78)
def gres():
    n=2048;cl=noise(n,210,1,1,5,.62);tr=noise(n,60,2,.35,4,.6);tr2=noise(n,60,3,2.6,4,.6)                              # clouds and the drag of the float in two directions
    wx=noise(n,120,4)*46;wy=noise(n,120,5)*46;c=warp(cl,wx,wy);v=.80+.036*np.tanh(c*.9)+.013*tr+.011*tr2+noise(n,1.2,6)*.009
    r=np.random.default_rng(7);p=G((r.random((n,n))>.99985).astype(float),1.6,mode='wrap');v-=np.clip(p*10,0,1)*.045
    vein=np.exp(-(warp(noise(n,150,8),wx*1.6,wy*1.6)/.05)**2)*np.clip(noise(n,200,9),0,1);v+=vein*.022
    col=v[...,None]*np.array([1.004,1.,.991]);col=col+(np.tanh(cl)*.004)[...,None]*np.array([.5,.1,-.6]);im=np.clip(col/col.mean()*.8,0,1)
    small=Image.fromarray((im*255).astype(np.uint8)).resize((1536,1536),Image.LANCZOS);save('gres',np.asarray(small)/255.,None,q=80)
def weav():
    n=512;y,x=np.mgrid[0:n,0:n]/n;N=10;u=x*N;v_=y*N*2;j=np.floor(v_).astype(int);i=np.floor(u+.5*(j%2)).astype(int);fu=(u+.5*(j%2))%1.;fv=v_%1.
    s=np.sqrt(np.clip(1-(2*fv-1)**2,0,1))*(.45+.55*np.sin(np.pi*fu));tw=np.sin((fu*3+fv*1.2)*2*np.pi)*.5+.5;r=np.random.default_rng(2);tn=r.uniform(-.07,.07,(2*N+1,N+2))[j%(2*N),i%N]
    v=.34+.62*s+tw*.06*s+tn+noise(n,1.2,3,1)*.03;save('weav',v,nor(s*.0032+tw*s*.0003,.2/n,.8))
def pile():
    n=512;a=noise(n,1.5,1,1.3,2);b=noise(n,5,2,1.1);r=noise(n,30,3);y,x=np.mgrid[0:n,0:n]/n;row=np.sin(y*64*2*np.pi)*.5
    save('pile',.80+a*.055+b*.03+row*.025+r*.018,nor((a*.5+b*.5+row*.4)*.00035,.3/n))
def leat():
    from scipy.spatial import cKDTree
    n=512;r=np.random.default_rng(5);P=r.random((2600,2));Q=np.concatenate([P+[i,j] for i in(-1,0,1) for j in(-1,0,1)]);y,x=np.mgrid[0:n,0:n]/n
    d,_=cKDTree(Q).query(np.stack([y+noise(n,9,1)*.002,x+noise(n,9,2)*.002],-1),k=2);e=np.clip((d[...,1]-d[...,0])*n/4.2,0,1)**.6;c=G(fold(n,61,16,3,7),1,mode='wrap')
    save('leat',.70+.13*e+noise(n,40,3)*.022+noise(n,1,4)*.01-c*.006,nor(e*.00016+c*.00002,.3/n))
if __name__=='__main__':
    for k in sys.argv[1:] or ['wood','cord','crum','plas','gres','weav','pile','leat']:globals()[k]()
