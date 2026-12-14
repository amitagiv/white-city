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
def load():return np.asarray(Image.open(SP+'ey_full.png').convert('RGB'))
BL=json.load(open('bl.json'))
