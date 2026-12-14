# Trace every tree crown in Even Yehuda from aerial imagery (reference only; the imagery itself is never shipped).
# 1) mosaic Esri World Imagery z18 tiles to ey_full.png (+ ey_full.txt 'z X0 Y0'), 2) python trees.py, 3) node trees_filter.js eytrees.json -> src/ext/eytrees.js
import numpy as np,math,sys
from PIL import Image
from scipy import ndimage as nd
Image.MAX_IMAGE_PIXELS=None
LON0,LAT0,XC,ZC=34.88128,32.2678,3400.0,-750.0
PHI=math.radians(LAT0)
KX=111412.84*math.cos(PHI)-93.5*math.cos(3*PHI);KZ=111132.954-559.822*math.cos(2*PHI)+1.175*math.cos(4*PHI)
z,X0,Y0=map(int,open('ey_full.txt').read().split())
n=2**z
def p2g(px,py):
  lon=(px/256+X0)/n*360-180;lat=math.degrees(math.atan(math.sinh(math.pi*(1-2*(py/256+Y0)/n))))
  return XC+(lon-LON0)*KX, ZC-(lat-LAT0)*KZ
def g2p(x,zz):
  lon=LON0+(x-XC)/KX;lat=LAT0-(zz-ZC)/KZ
  return ((lon+180)/360*n-X0)*256,((1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n-Y0)*256
def mask(a):
  a=a.astype(np.float32);R,G,B=a[...,0],a[...,1],a[...,2]
  V=a.max(-1);exg=2*G-R-B
  # local texture
  L=a.mean(-1);m=nd.uniform_filter(L,5);sd=np.sqrt(np.maximum(nd.uniform_filter(L*L,5)-m*m,0))
  mn=a.min(-1);S=(V-mn)/np.maximum(V,1)
  veg=(exg>20)&(G>R*1.04)&(G>B*1.06)&(S>.2)
  tree=veg&(V<150)&((V<95)|(sd>11))
  tree=nd.binary_opening(tree,iterations=1);tree=nd.binary_closing(tree,iterations=1)
  lab,k=nd.label(tree);sz=nd.sum(tree,lab,range(1,k+1));keep=np.zeros(k+1,bool);keep[1:]=sz>=20;tree=keep[lab]
  return tree,veg

if __name__=='__main__':
  pass  # see extraction step used for v69 in the commit message: distance-transform peaks, greedy crown packing r 1.4..7.5 m
