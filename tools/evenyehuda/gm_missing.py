# Candidate buildings on the GovMap 2026 mosaic that are not in the EY data: tile or bright flat roofs outside every
# (lean-shifted, dilated) footprint and outside roads/sidewalks. Output: candidates for review. Reference only.
import sys,json,math,numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
from scipy.spatial import cKDTree
Image.MAX_IMAGE_PIXELS=None
sys.path.insert(0,sys.argv[1]);from geogm import BL,g2p,LON0,LAT0,XC,ZC,KX,KZ,X0,Y0,n
S=sys.argv[1]+'/../'
A=np.asarray(Image.open(sys.argv[2]).convert('RGB'));H,W=A.shape[:2]
RAW=np.array(json.load(open(S+'shifts.json')),float);C=np.array([[np.mean([q[0] for q in b['P']]),np.mean([q[1] for q in b['P']])] for b in BL])
_,nb=cKDTree(C).query(C,15);SM=np.array([np.median(RAW[q],0) for q in nb])
occ=Image.new('L',(W,H),0);d=ImageDraw.Draw(occ)
for i,b in enumerate(BL):d.polygon([(p[0]+SM[i][0],p[1]+SM[i][1]) for p in [g2p(x,z) for x,z in b['P']]],fill=1);d.polygon([g2p(x,z) for x,z in b['P']],fill=1)
RA=json.load(open(S+'ra.json'))
occ=np.asarray(occ).copy();road=np.zeros((H,W),bool)
for PP in RA['ra']+RA['sw']:   # one polygon = outer ring + holes, filled even-odd
  rs=[np.array([g2p(x,z) for x,z in P]) for P in PP if len(P)>2]
  if not rs:continue
  q=np.vstack(rs);x0,y0=np.maximum(np.floor(q.min(0)).astype(int),0);x1,y1=np.minimum(np.ceil(q.max(0)).astype(int)+1,[W,H])
  if x1<=x0 or y1<=y0:continue
  acc=np.zeros((y1-y0,x1-x0),bool)
  for r in rs:
    im=Image.new('1',(x1-x0,y1-y0),0);ImageDraw.Draw(im).polygon([(a-x0,b-y0) for a,b in r],fill=1);acc^=np.asarray(im)
  road[y0:y1,x0:x1]|=acc
bld=nd.binary_dilation(occ==1,iterations=5)
tp=np.load(sys.argv[3])>127
a=A.astype(np.float32);R,G,B=a[...,0],a[...,1],a[...,2];V=a.max(-1);mn=a.min(-1);Sa=(V-mn)/np.maximum(V,1)
hh=np.where(V==R,((G-B)/np.maximum(V-mn,1e-3))%6,np.where(V==G,(B-R)/np.maximum(V-mn,1e-3)+2,(R-G)/np.maximum(V-mn,1e-3)+4))*60
del a
tile=(Sa>.22)&(V>70)&((hh<30)|(hh>345))&(R>G*1.14)
flat=(V>170)&(Sa<.13)
VV=V.astype(np.uint8)
del R,G,B,V,mn,Sa,hh
KD=cKDTree(C)
def p2g(px,py):
  lon=(px/256+X0)/n*360-180;lat=math.degrees(math.atan(math.sinh(math.pi*(1-2*(py/256+Y0)/n))))
  return XC+(lon-LON0)*KX, ZC-(lat-LAT0)*KZ
PX=156543.034*math.cos(math.radians(LAT0))/2**18
out=[]
for nm,m,amin in (('tile',tile,35),('flat',flat,45)):
  m0=m;m=m&~bld&~road&~tp;m=nd.binary_opening(m,iterations=2);m=nd.binary_closing(m,iterations=2);m=nd.binary_fill_holes(m)
  lab,k=nd.label(m);sl=nd.find_objects(lab)
  for i,s in enumerate(sl):
    reg=lab[s]==i+1;area=reg.sum()*PX*PX
    if area<amin or area>4000:continue
    h,w=reg.shape;fill=reg.sum()/(h*w)
    if fill<.55:continue
    # elongated thin strips (walls, kerbs) out
    if min(h,w)*PX<4:continue
    # a roof stands out from its surroundings: the ring around it must not be the same material (fields, soil, yards)
    y0,x0=max(0,s[0].start-8),max(0,s[1].start-8);y1,x1=min(H,s[0].stop+8),min(W,s[1].stop+8)
    big=np.zeros((y1-y0,x1-x0),bool);big[s[0].start-y0:s[0].stop-y0,s[1].start-x0:s[1].stop-x0]=reg
    ring=nd.binary_dilation(big,iterations=6)&~nd.binary_dilation(big,iterations=1)
    rf=m0[y0:y1,x0:x1][ring].mean()
    if rf>.3:continue
    # buildings cast a shadow to the east (afternoon sun from the west): compare the strips just east and west of the roof
    Vb=VV[y0:y1,x0:x1];e=np.roll(big,5,1)&~nd.binary_dilation(big,iterations=1);w_=np.roll(big,-5,1)&~nd.binary_dilation(big,iterations=1)
    if e.sum()<5 or w_.sum()<5:continue
    shr=float(np.median(Vb[e])/max(1,np.median(Vb[w_])))
    if shr>.8:continue
    yy,xx=np.nonzero(reg);cx,cy=s[1].start+xx.mean(),s[0].start+yy.mean()
    from shapely.geometry import MultiPoint
    q=_nb[0] if (_nb:=None) else None
    pts=MultiPoint([(s[1].start+x+.5,s[0].start+y+.5) for y,x in zip(yy[::3],xx[::3])]).minimum_rotated_rectangle
    _,bi=KD.query([p2g(cx,cy)]);sx,sy=SM[bi[0]]
    poly=[p2g(px-sx,py-sy) for px,py in list(pts.exterior.coords)[:4]]
    out.append([nm,round(area),round(float(cx)),round(float(cy)),s[1].start,s[0].start,w,h,round(fill,2),[[round(x,1),round(z,1)] for x,z in poly],round(shr,2)])
json.dump(out,open(S+'missing.json','w'));print(len(out),'candidates',sum(1 for o in out if o[0]=='tile'),'tile')
