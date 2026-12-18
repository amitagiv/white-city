# Stitch GovMap 1:2000 viewer screenshots (data/raw/govmap/v11/v_X_Y.png, X/Y = ITM centre given in the URL)
# into the web-mercator z18 frame of ey_full.png. The viewer draws web-mercator z18 pixels 1:1 (measured from
# neighbouring views: 700 m ITM = 1385.1 px = merc delta 1385.08 px), centred on the URL point at (800,600).
# Reference only: the imagery is never shipped.
import sys,glob,re,math,numpy as np
from PIL import Image
from pyproj import Transformer
Image.MAX_IMAGE_PIXELS=None
SRC,OUT=sys.argv[1],sys.argv[2]
z,X0,Y0,W,H=18,156457,106208,8960,7424;n=2**z
CX,CY=800,600;UX0,UX1,UY0,UY1=90,1510,95,1075   # usable part of each screenshot (UI cropped)
t=Transformer.from_crs(2039,4326,always_xy=True)
def mp(X,Y):
  lo,la=t.transform(X,Y);return ((lo+180)/360*n-X0)*256,((1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*n-Y0)*256
out=np.zeros((H,W,3),np.uint8);wt=np.full((H,W),1e9,np.float32)
for f in sorted(glob.glob(SRC+'/v_*.png')):
  m=re.search(r'v_(\d+)_(\d+)\.png',f);px,py=mp(int(m[1]),int(m[2]))
  ox,oy=int(round(px-CX)),int(round(py-CY))
  A=np.asarray(Image.open(f).convert('RGB'))[UY0:UY1,UX0:UX1];h,w=A.shape[:2]
  y0,x0=oy+UY0,ox+UX0;ys,xs=max(0,y0),max(0,x0);ye,xe=min(H,y0+h),min(W,x0+w)
  if ye<=ys or xe<=xs:continue
  sub=A[ys-y0:ye-y0,xs-x0:xe-x0]
  yy,xx=np.mgrid[ys:ye,xs:xe];d=np.maximum(abs(xx-(ox+CX))/(w/2),abs(yy-(oy+CY))/(h/2)).astype(np.float32)  # prefer pixels near a view's centre
  better=d<wt[ys:ye,xs:xe];out[ys:ye,xs:xe][better]=sub[better];wt[ys:ye,xs:xe][better]=d[better]
Image.fromarray(out).save(OUT);print('saved',OUT,'coverage',float((wt<1e9).mean()))
