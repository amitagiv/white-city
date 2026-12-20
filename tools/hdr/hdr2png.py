import sys,numpy as np
from PIL import Image
def read_hdr(path):
    d=open(path,'rb').read();i=d.index(b'\n\n')+2;j=d.index(b'\n',i);dims=d[i:j].split();H=int(dims[1]);W=int(dims[3]);p=j+1
    img=np.zeros((H,W,4),np.uint8)
    for y in range(H):
        if d[p]==2 and d[p+1]==2:
            p+=4
            for c in range(4):
                x=0
                while x<W:
                    n=d[p];p+=1
                    if n>128:n-=128;img[y,x:x+n,c]=d[p];p+=1
                    else:img[y,x:x+n,c]=np.frombuffer(d[p:p+n],np.uint8);p+=n
                    x+=n
        else: raise SystemExit('flat hdr unsupported')
    m=img[...,3].astype(np.int32);f=np.where(m>0,np.ldexp(1.0,m-136),0)
    return img[...,:3].astype(np.float32)*f[...,None]
def to_rgbe(rgb):
    v=rgb.max(-1);m,e=np.frexp(v);sc=np.where(v>1e-32,m*256/np.maximum(v,1e-32),0)
    out=np.zeros(rgb.shape[:2]+(4,),np.uint8);out[...,:3]=np.clip(rgb*sc[...,None],0,255);out[...,3]=np.where(v>1e-32,e+128,0);return out
if __name__=='__main__':
    for name in sys.argv[1:]:
        rgb=read_hdr(name+'.hdr');print(name,rgb.shape,rgb.max(),rgb.mean())
        # downsample 2x (area) to 512x256
        h,w,_=rgb.shape;r=rgb.reshape(h//2,2,w//2,2,3).mean((1,3))
        Image.fromarray(to_rgbe(r),'RGBA').save(name+'_rgbe.png',optimize=True)
