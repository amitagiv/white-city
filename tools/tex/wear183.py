#!/usr/bin/env python3
"""v183: the one picture behind src/surfx.js (own work, drawn in code, tiles on all sides).
R = moulded grain (leather / dashboard plastic), G = soft blotches of dust and fading, B = hairline scratches, A = dried drops and specks.
Every channel averages .5, so nothing it touches gets lighter or darker as a whole.  python3 tools/tex/wear183.py [out.webp]"""
import sys,numpy as np
from scipy.ndimage import gaussian_filter as gf,map_coordinates
from scipy.spatial import cKDTree
from PIL import Image
N=1024;r=np.random.default_rng(183)
def noise(s):return (lambda a:(a-a.mean())/a.std())(gf(r.standard_normal((N,N)),s,mode='wrap'))
def fit(a,k=.17):a=(a-np.median(a))/a.std();a=np.tanh(a*k*2.2)/2.2+0;return np.clip(a-a.mean()+.5,.02,.98)
Y,X=np.mgrid[:N,:N].astype(float)
# grain: irregular cells with soft tops and narrow valleys
n=62;g=(np.stack(np.meshgrid(np.arange(n),np.arange(n)),-1).reshape(-1,2)+r.uniform(-.42,.42,(n*n,2))+.5)*N/n
P=np.concatenate([g+[a*N,b*N] for a in(-1,0,1) for b in(-1,0,1)]);wx,wy=noise(7)*2.2,noise(7)*2.2
d,_=cKDTree(P).query(np.stack([X+wx,Y+wy],-1),k=2,workers=-1);e=d[...,1]-d[...,0]
R=np.clip(e/7,0,1)**.55;R=gf(R,.8,mode='wrap');R=np.clip(R-R.mean()+.5+noise(1.2)*.03,0,1)
# blotches: several sizes, broken edges
G=fit(noise(90)*.9+noise(38)*.7+noise(14)*.5+noise(5)*.3+noise(1.6)*.22,.42)
# scratches: long faint arcs in every direction, a few deeper
B=np.zeros((N,N))
for i in range(1100):
    L=int(r.uniform(40,420));a=r.uniform(0,2*np.pi);c=r.uniform(-1,1)*.004;t=np.arange(0,L,.5);th=a+c*t
    x=r.uniform(0,N)+np.cumsum(np.cos(th))*.5;y=r.uniform(0,N)+np.cumsum(np.sin(th))*.5;w=np.sin(np.pi*t/L)**.5*r.uniform(.1,1)**4
    np.maximum.at(B,(y.astype(int)%N,x.astype(int)%N),w)
B=gf(B,.55,mode='wrap')*1.5;B=np.clip(.5-B.mean()+B,0,1)
# dried drops: pale ring, thin inside; plus specks
A=np.zeros((N,N))
for i in range(520):
    R0=r.uniform(3,15)*r.uniform(.4,1);cx,cy=r.uniform(0,N,2);k=int(R0+5);yy,xx=np.mgrid[-k:k+1,-k:k+1]
    an=np.arctan2(yy,xx);rad=R0*(1+.09*np.sin(an*2+r.uniform(0,6))+.05*np.sin(an*3+r.uniform(0,6)));q=np.hypot(xx,yy)
    v=np.exp(-((q-rad)/1.3)**2)*r.uniform(.4,1)+.22*(q<rad);iy,ix=(yy+int(cy))%N,(xx+int(cx))%N;A[iy,ix]=np.maximum(A[iy,ix],v)
s=r.uniform(0,1,(N,N))>.9975;A=np.maximum(A,gf(s*1.,.9,mode='wrap')*5);A=np.clip(.5-A.mean()*.55+A*.55,0,1)
o=(np.stack([R,G,B,A],-1)*255).round().astype(np.uint8);out=sys.argv[1] if len(sys.argv)>1 else 'www/tex/ey/wear.webp'
Image.fromarray(o,'RGBA').save(out,quality=84,exact=True,method=6)
if len(sys.argv)>2:Image.fromarray(np.concatenate([np.concatenate([o[:512,:512,0],o[:512,:512,1]],1),np.concatenate([o[:512,:512,2],o[:512,:512,3]],1)],0)).save(sys.argv[2])
print(o.reshape(-1,4).mean(0)/255)
