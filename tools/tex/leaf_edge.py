"""v145: the leaf cut-outs (src/ext/tex/oak_s.png, ash_s.png) had a white halo in their half-transparent edge pixels: far leaves looked frosted.
Every pixel that is not fully opaque takes the colour of the nearest opaque leaf pixels. Safe to run again."""
import numpy as np
from PIL import Image
from scipy import ndimage as nd
for n in('oak_s','ash_s'):
    p=f'src/ext/tex/{n}.png';a=np.asarray(Image.open(p).convert('RGBA')).astype(np.float32);A=a[...,3];ok=nd.binary_erosion(A>=250)
    sat=a[...,1]-a[...,2];ok&=(sat>18)
    i=nd.distance_transform_edt(~ok,return_distances=False,return_indices=True);f=a[i[0],i[1],:3]
    w=ok[...,None].astype(np.float32);s=lambda x:nd.gaussian_filter(x,(2,2,0))
    f=np.where(ok[...,None],a[...,:3],s(f));m=(A>=250)&(sat>18);f=np.where(m[...,None],a[...,:3],f)
    Image.fromarray(np.dstack([f,A]).clip(0,255).astype(np.uint8),'RGBA').save(p,optimize=True)
