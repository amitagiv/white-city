"""v145: heal the wide repeated cracks of the asphalt scan (asph3_*): the 2x2-tiled scan had the same black crack every 3 m.
Cracks = blurred luminance well under its surroundings; they are replaced by asphalt from elsewhere in the same tile (seamless rolls), hairlines stay faint.
Run once: python3 tools/tex/asph_heal.py   (sources are kept in data/raw/old_tex/asph3_v144)"""
import numpy as np, os, shutil
from PIL import Image
from scipy import ndimage as nd
D='www/tex/ey/';O='data/raw/old_tex/asph3_v144/';os.makedirs(O,exist_ok=True)
N=['diff','nor','rough','disp']
for n in N:
    if not os.path.exists(O+f'asph3_{n}.jpg'): shutil.copy(D+f'asph3_{n}.jpg',O)
im={n:np.asarray(Image.open(O+f'asph3_{n}.jpg')).astype(np.float32) for n in N}
SZ={n:im[n].shape[0] for n in N};W=im['diff'].shape[0]
for n in N:
    if SZ[n]!=W: im[n]=np.repeat(np.repeat(im[n],W//SZ[n],0),W//SZ[n],1)
L=im['diff'].mean(2);s=L.shape[0]/2048
b=nd.gaussian_filter(L,3*s,mode='wrap');bg=nd.gaussian_filter(L,45*s,mode='wrap')
m=(bg-b)>7
lab,k=nd.label(m);sz=nd.sum(m,lab,range(1,k+1));keep=np.isin(lab,1+np.nonzero(sz>160*s*s)[0])
m0=nd.binary_dilation(keep,iterations=int(9*s));print('crack share',m0.mean())
out={n:im[n].copy() for n in N};left=m0.copy();rs=np.random.RandomState(3);H=L.shape[0]
sh=[(int(rs.randint(H)),int(rs.randint(H))) for _ in range(40)]
for dy,dx in sh:
    if left.sum()==0:break
    ok=left&~np.roll(m0,(dy,dx),(0,1))
    a=nd.gaussian_filter(ok.astype(np.float32),2.5*s,mode='wrap');a=np.where(ok,1,np.clip(a*2,0,1)*(~np.roll(m0,(dy,dx),(0,1))))
    for n in N:
        r=np.roll(im[n],(dy,dx),(0,1));low=lambda x:nd.gaussian_filter(x,(45*s,45*s)+(0,)*(x.ndim-2),mode='wrap')
        if n in('diff','disp'): r=r-low(r)+low(np.where((m0 if im[n].ndim==2 else m0[...,None]),low(im[n]),im[n]))
        w=a if r.ndim==2 else a[...,None];out[n]=out[n]*(1-w)+r*w
    left&=~ok
# break the 3 m repeat: each quadrant gets a slow brightness wave over the full 6 m
y,x=np.mgrid[0:H,0:H]/H*2*np.pi;w=1+.045*np.sin(x+1.3*np.sin(y))+.035*np.sin(y+2+np.sin(x))
out['diff']*=w[...,None]
for n in N:
    if SZ[n]!=W:
        q=W//SZ[n];o=out[n];out[n]=o.reshape(SZ[n],q,SZ[n],q,*o.shape[2:]).mean((1,3))
    Image.fromarray(np.clip(out[n]+.5,0,255).astype(np.uint8)).save(D+f'asph3_{n}.jpg',quality=88)
print(L.mean(),out['diff'].mean())
