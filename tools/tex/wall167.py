"""v167: the three shared maps of the wall material (src/wallx.js), 1024 px, written to www/tex/ey/.
wx_pl.jpg  plaster grain   R,G = normal x,y (GL)  B = brightness of the grain around .5      (Poly Haven CC0: painted_plaster_wall + white_stucco_02)
wx_st.jpg  chipped stone   same layout, no joints: the shader draws the blocks                (Poly Haven CC0: sandstone_blocks_04 / white_sandstone_bricks_03)
wx_we.jpg  wear, own work  R = stains and tone, G = hairline cracks, B = rain streaks running down
usage: python3 tools/tex/wall167.py"""
import numpy as np
from PIL import Image
from scipy import ndimage as nd
R='data/raw/';O='www/tex/ey/';N=1024
def im(f,m='RGB'):return np.asarray(Image.open(R+f).convert(m).resize((N,N),3)).astype(np.float32)/255
g=lambda a,s:nd.gaussian_filter(a,s,mode='wrap')
def hp(l,s,amp):
    d=l-g(l,s);return np.clip(.5+d/ (d.std()+1e-6)*amp,0,1)
def nh(h,k):  # height -> GL normal xy
    x=(np.roll(h,1,1)-np.roll(h,-1,1))*k;y=(np.roll(h,-1,0)-np.roll(h,1,0))*k;return x,y
def put(f,x,y,l):
    a=np.stack([np.clip(x*.5+.5,0,1),np.clip(y*.5+.5,0,1),l],-1);Image.fromarray((a*255+.5).astype(np.uint8)).save(O+f,quality=82);print(f,a.std((0,1)).round(3))
def crop(f,m,x0,y0,s):  # a square of a scan made tileable by blending a shifted copy over the edges
    a=np.asarray(Image.open(R+f).convert(m)).astype(np.float32)/255;a=a[y0:y0+s,x0:x0+s];a=np.asarray(Image.fromarray((a*255).astype(np.uint8)).resize((N,N),3)).astype(np.float32)/255
    t=np.minimum(np.arange(N),N-1-np.arange(N))/(N*.16);w=np.clip(t,0,1);w=w*w*(3-2*w);W=np.minimum.outer(w,w)
    if a.ndim==3:W=W[...,None]
    b=np.roll(a,(N//2,N//2),(0,1));return a*W+b*(1-W)
# plaster: fine grain of the painted wall, a little of the coarse stucco under it
n1=im('ph6/painted_plaster_wall_2k_nor_gl.jpg')*2-1;n2=im('ph3/white_stucco_02_nor.jpg')*2-1
l1=hp(im('ph6/painted_plaster_wall_2k_Diffuse.jpg','L'),40,.11);l2=hp(im('ph3/white_stucco_02_diff.jpg','L'),30,.07)
s1=.22/max(n1[...,:2].std(),1e-3)
put('wx_pl.jpg',n1[...,0]*s1*.8+n2[...,0]*.35,n1[...,1]*s1*.8+n2[...,1]*.35,np.clip(l1+l2-.5,0,1))
# stone face
n=crop('ph6/sandstone_blocks_04_2k_nor_gl.jpg','RGB',250,350,1000)*2-1;l=crop('ph6/sandstone_blocks_04_2k_Diffuse.jpg','L',250,350,1000)
n3=crop('ph6/white_sandstone_bricks_03_2k_nor_gl.jpg','RGB',0,0,2048)*2-1
s=.26/max(n[...,:2].std(),1e-3);put('wx_st.jpg',n[...,0]*s,n[...,1]*s,hp(l,60,.15))
# wear: tile ~6 m
rng=np.random.default_rng(167)
def ns(sx,sy=None):
    a=g(rng.standard_normal((N,N)),0) if 0 else nd.gaussian_filter(rng.standard_normal((N,N)),(sy or sx,sx),mode='wrap');return (a-a.mean())/a.std()
blot=ns(60)*.5+ns(22)*.35+ns(8)*.3+ns(3)*.18;blot=np.clip(.5+blot*.17,0,1)
cr=np.zeros((N,N))
for k in range(46):  # cracks: random walks with branches
    st=[(rng.random()*N,rng.random()*N,rng.random()*6.28,rng.integers(90,420),1.)]
    while st:
        x,y,a,n_,w=st.pop()
        for i in range(n_):
            a+=rng.normal(0,.1)+.03*np.sin(2*(1.35-a))
            if rng.random()<.05:a+=rng.choice([-1,1])*rng.uniform(.3,.7)
            x+=np.cos(a);y+=np.sin(a);v=w*(1-i/n_)**.5
            xi,yi=int(x)%N,int(y)%N;cr[yi,xi]=max(cr[yi,xi],v)
            if rng.random()<.008 and w>.5:st.append((x,y,a+rng.choice([-1,1])*rng.uniform(.6,1.3),int((n_-i)*.6)+4,w*.7))
cr=np.clip(nd.gaussian_filter(cr,.75,mode='wrap')*3.1,0,1)
sr=np.clip((ns(2.2,95)*.6+ns(6,150)*.6-.55)*.55,0,1)*np.clip(.5+ns(30,60)*.5,0,1)+np.clip((ns(1.1,60)-1.4)*.5,0,1)*.6
a=np.stack([blot,cr,np.clip(sr,0,1)],-1);Image.fromarray((a*255+.5).astype(np.uint8)).save(O+'wx_we.jpg',quality=88,subsampling=0);print('wear',a.mean((0,1)).round(3))
