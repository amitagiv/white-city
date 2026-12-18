# Trace tree crowns from the GovMap 2026 tree probability (gm_trees_mask.py): green + leafy texture filter,
# distance-transform greedy crown packing (r 1.4..7.5 m), lean correction from the smoothed roof shifts.
# Writes eytrees.json {t:[[x,z,r]],b:[[x,z,r]]} in EY data coords for trees_filter.js. Reference only.
import sys,json,math,numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.spatial import cKDTree
Image.MAX_IMAGE_PIXELS=None
sys.path.insert(0,sys.argv[4]);from geogm import BL,g2p,LON0,LAT0,XC,ZC,KX,KZ,X0,Y0,n
PX=156543.034*math.cos(math.radians(LAT0))/2**18   # m per px
g=np.asarray(Image.open(sys.argv[1]).convert('RGB'));p=np.load(sys.argv[2]);H,W=p.shape
T=np.zeros((H,W),bool)
for y in range(0,H,1024):
  y0=max(0,y-12);y1=min(H,y+1024+12);a=g[y0:y1].astype(np.float32);R,G,B=a[...,0],a[...,1],a[...,2];L=a.mean(-1)
  m=nd.uniform_filter(L,7);sd=np.sqrt(np.maximum(nd.uniform_filter(L*L,7)-m*m,0))
  t=(p[y0:y1]>127)&(nd.uniform_filter(2*G-R-B,5)>6)&(nd.uniform_filter(G-B,5)>8)&(sd>9)
  T[y:min(H,y+1024)]=t[y-y0:y-y0+min(1024,H-y)]
T=nd.binary_opening(T,iterations=1);T=nd.binary_closing(T,iterations=2);T=nd.binary_fill_holes(T)
lab,k=nd.label(T);sz=nd.sum(T,lab,range(1,k+1));print('components',k)
# lean field from the roof shifts (smoothed per building), nearest building
RAW=np.array(json.load(open(sys.argv[3])),float);C=np.array([[np.mean([q[0] for q in b['P']]),np.mean([q[1] for q in b['P']])] for b in BL])
kd=cKDTree(C);_,nb=kd.query(C,15);SM=np.array([np.median(RAW[q],0) for q in nb])
def p2g(px,py):
  lon=(px/256+X0)/n*360-180;lat=math.degrees(math.atan(math.sinh(math.pi*(1-2*(py/256+Y0)/n))))
  return XC+(lon-LON0)*KX, ZC-(lat-LAT0)*KZ
DT=nd.distance_transform_edt(T)
rmin,rmax=1.4/PX,7.5/PX;trees=[];bush=[]
sl=nd.find_objects(lab)
for i,s in enumerate(sl):
  if s is None:continue
  area=sz[i]*PX*PX
  y0,x0=s[0].start,s[1].start;d=DT[s].copy()*(lab[s]==i+1)
  if area<5:continue
  if d.max()<rmin:   # small leafy blob: a bush
    yy,xx=np.nonzero(lab[s]==i+1);bush.append((x0+xx.mean(),y0+yy.mean(),max(.6,math.sqrt(area/math.pi))));continue
  while True:
    j=d.argmax();v=d.flat[j]
    if v<rmin:break
    cy,cx=divmod(j,d.shape[1]);r=min(v,rmax);trees.append((x0+cx,y0+cy,r*PX))
    Y,X=np.ogrid[:d.shape[0],:d.shape[1]];d[(Y-cy)**2+(X-cx)**2<=(r*1.15)**2]=0
def tog(L):
  out=[]
  for px,py,r in L:
    gx,gz=p2g(px+.5,py+.5);_,q=kd.query([gx,gz]);sx,sy=SM[q]
    gx,gz=p2g(px+.5-sx*.8,py+.5-sy*.8)   # crowns lean like (slightly lower than) the houses
    out.append([round(gx,2),round(gz,2),round(r,2)])
  return out
J={'t':tog(trees),'b':tog(bush)};json.dump(J,open(sys.argv[5],'w'));print('trees',len(J['t']),'bushes',len(J['b']))
