#!/usr/bin/env python3
"""Interior surfaces of the houses from Poly Haven CC0 scans (data/raw/phm/t, see fetch.py) -> www/tex/home/<key>_{d,n}.webp
   'tint' keys become neutral (grey) with mean .80 so the game can multiply any colour on them; the others keep their own colour.
   python3 tools/home/tex.py [keys]"""
import os,sys,numpy as np
from PIL import Image
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../..');T=R+'/data/raw/phm/t/';O=R+'/www/tex/home/';os.makedirs(O,exist_ok=True)
# key: (scan, px, tint, contrast, lift gain)
K=dict(herr=('herringbone_parquet',1024,0,.9,1.15),diag=('diagonal_parquet',1024,0,.9,1.1),lam=('laminate_floor_02',1024,0,1,1.1),plank=('plank_flooring_04',1024,0,.8,1.7),marb=('marble_01',1024,1,1,1),terr=('terrazzo_tiles',1024,0,1,1.1),
 tile=('interior_tiles',1024,0,1,1.1),ftile=('floor_tiles_06',1024,0,.9,1.1),mor=('patterned_terracotta_tiling',1024,0,.9,1.35),cotto=('terracotta_floor_tiles',1024,0,.8,1.5),conc=('smooth_concrete_floor',768,1,.6,1),tata=('tatami_mat',768,0,.9,1.1),slate=('slate_floor',1024,0,.9,1.7),
 brick=('red_brick',1024,0,.85,1.2),wbrick=('whitewashed_brick',1024,0,.9,1.1),planks=('white_planks_clean',768,1,1,1),panel=('dark_paneled_wood',1024,0,.9,1.35),wconc=('concrete_wall_006',768,1,.7,1),metro=('long_white_tiles',768,1,1,1),mosa=('marble_mosaic_tiles',768,1,1,1),btile=('square_tiles_02',768,1,1,1),plas=('beige_wall_001',768,1,.6,1),
 linen=('rough_linen',512,1,.7,1),boucle=('wool_boucle',512,1,.8,1),velv=('velour_velvet',512,1,.8,1),leath=('brown_leather',512,1,.7,1),wood=('oak_veneer_01',768,1,.9,1),jacq=('quatrefoil_jacquard_fabric',512,1,.9,1),wool=('poly_wool_herringbone',512,1,.8,1),teddy=('curly_teddy_natural',512,1,.8,1))
for k,(n,px,tint,con,gain) in K.items():
    if len(sys.argv)>1 and k not in sys.argv[1:]:continue
    im=Image.open(T+n+'/diff.jpg').convert('RGB').resize((px,px),Image.LANCZOS);a=np.asarray(im).astype(np.float32)/255
    # remove large blotches so the repeat does not show
    from numpy.fft import rfft2,irfft2
    f=np.fft.fftfreq(px)[:,None]**2+np.fft.rfftfreq(px)[None]**2;lp=np.exp(-f*(px*.22)**2*2);low=np.stack([irfft2(rfft2(a[...,c])*lp,s=(px,px)) for c in range(3)],-1);a=a-(low-low.mean((0,1)))*.7
    m=a.mean((0,1));a=m+(a-m)*con
    if tint:
        g=a@np.array([.3,.59,.11],np.float32);a=(g/g.mean()*.8)[...,None]*np.ones(3);col=a
    else:col=a*gain
    Image.fromarray((np.clip(col,0,1)*255).astype(np.uint8)).save(O+k+'_d.webp',quality=80,method=5)
    if os.path.exists(T+n+'/nor.jpg'):Image.open(T+n+'/nor.jpg').convert('RGB').resize((512,512),Image.LANCZOS).save(O+k+'_n.webp',quality=78,method=5)
    print(k,np.round(col.mean((0,1)),2),os.path.getsize(O+k+'_d.webp')//1024,'KB',os.path.getsize(O+k+'_n.webp')//1024 if os.path.exists(O+k+'_n.webp') else 'no nor')
