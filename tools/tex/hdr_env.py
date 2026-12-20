# v129: Poly Haven CC0 .hdr -> www/env/<name>_env.png (512x512: top = RGB mantissa, bottom = exponent in R, read by aoenv.js),
# rolled so the HDRI's sun sits at the game's sun azimuth (default: the 15.5 h start, dir (cos a, ., .45), three.js equirect u = atan2(z,x)/2pi + .5)
import sys,math,numpy as np
sys.path.insert(0,'tools/hdr')
from PIL import Image
from hdr2png import read_hdr  # noqa (module runs nothing on import without args)
src,out=sys.argv[1],sys.argv[2];hour=float(sys.argv[3]) if len(sys.argv)>3 else 15.5
rgb=read_hdr(src);h,w,_=rgb.shape
f=max(1,w//512);r=rgb[:h//f*f,:w//f*f].reshape(h//f,f,w//f,f,3).mean((1,3));h,w,_=r.shape
L=r.sum(-1);y,x=np.unravel_index(np.argmax(L[:h//2]),L[:h//2].shape)
a=(hour-6)/12*math.pi;ut=math.atan2(.45,math.cos(a))/(2*math.pi)+.5
r=np.roll(r,int(round(ut*w-x)),axis=1)
print('sun px',x,y,'elev',90-180*y/h,'-> col',int(ut*w),'max',r.max(),'mean',r.mean())
v=r.max(-1);m,e=np.frexp(v);sc=np.where(v>1e-32,m*256/np.maximum(v,1e-32),0)
top=np.clip(r*sc[...,None],0,255).astype(np.uint8);ex=np.where(v>1e-32,e+128,0).astype(np.uint8)
o=np.zeros((h*2,w,3),np.uint8);o[:h]=top;o[h:,:,0]=ex;o[h:,:,1]=ex;o[h:,:,2]=ex
Image.fromarray(o,'RGB').save(out,optimize=True)
