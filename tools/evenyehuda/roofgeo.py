import math,json,numpy as np
from PIL import Image,ImageDraw
Image.MAX_IMAGE_PIXELS=None
LON0,LAT0,XC,ZC=34.88128,32.2678,3400.0,-750.0
PHI=math.radians(LAT0)
KX=111412.84*math.cos(PHI)-93.5*math.cos(3*PHI);KZ=111132.954-559.822*math.cos(2*PHI)+1.175*math.cos(4*PHI)
SP='/tmp/claude-0/-home-user-white-city/c0bd1182-5f21-5956-910b-240b814a8822/scratchpad/'
z,X0,Y0=map(int,open(SP+'ey_full.txt').read().split());n=2**z
def g2p(x,zz,dx=0,dz=0):
  x+=dx;zz+=dz;lon=LON0+(x-XC)/KX;lat=LAT0-(zz-ZC)/KZ
  return ((lon+180)/360*n-X0)*256,((1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n-Y0)*256
import os
def load():return np.asarray(Image.open(os.environ.get('EYIMG',SP+'ey_full.png')).convert('RGB'))
BL=json.load(open('bl.json'))
# GovMap 2026: roofs lean off their footprints (relief displacement). Slide each footprint (in px) to sit on its roof:
# maximise the colour contrast between the footprint and a 3 px ring around it, minus the spread inside.
from scipy import ndimage as _nd
def align(A,P,R=10):
  xs=[p[0] for p in P];ys=[p[1] for p in P];M=R+5
  x0,y0=int(min(xs))-M,int(min(ys))-M;x1,y1=int(max(xs))+M+1,int(max(ys))+M+1
  H,W=A.shape[:2]
  if x0<0 or y0<0 or x1>W or y1>H:return 0,0
  sub=A[y0:y1,x0:x1].astype(np.float32);h,w=sub.shape[:2]
  m=Image.new('L',(w,h),0);ImageDraw.Draw(m).polygon([(p[0]-x0,p[1]-y0) for p in P],fill=1);m=np.asarray(m,bool)
  if m.sum()<12:return 0,0
  mi=_nd.binary_erosion(m) if m.sum()>40 else m;ring=_nd.binary_dilation(m,iterations=3)&~_nd.binary_dilation(m)
  def sc(dx,dy):
    a=np.roll(np.roll(mi,dy,0),dx,1);r=np.roll(np.roll(ring,dy,0),dx,1)
    I=sub[a];O=sub[r]
    if len(I)<6 or len(O)<6:return -1e9
    return float(np.linalg.norm(I.mean(0)-np.median(O,0))-.6*I.std(0).mean()-.4*math.hypot(dx,dy))
  best=(sc(0,0),0,0);b0=best[0]
  for dy in range(-R,R+1,2):
    for dx in range(-R,R+1,2):
      s=sc(dx,dy)
      if s>best[0]:best=(s,dx,dy)
  s,bx,by=best
  for dy in (-1,0,1):
    for dx in (-1,0,1):
      v=sc(bx+dx,by+dy)
      if v>best[0]:best=(v,bx+dx,by+dy)
  if best[0]<b0+4:return 0,0
  return best[1],best[2]
